import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';
import { sanitizeTranscriptOutput } from './src/utils/audio.ts';
import {
  createApiRateLimiter,
  safeErrorMiddleware,
  securityHeadersMiddleware,
  stripUnsafeKeys,
} from './server/security.ts';
import {
  buildModelConfig,
  buildTutorSystemInstruction,
  canUseSearch,
  extractGroundingSources,
  formatReadableGeminiError,
  formatSimContext,
  generateWithRetry,
  getGenAIClient,
  isAuthError,
  isRateLimitError,
  mapGeminiErrorStatus,
  markModelCooldown,
  markSearchCooldown,
  resolveCandidateModels,
  sanitizeAudioAttachment,
  sanitizeHistory,
  sanitizeImageAttachment,
  withTimeout,
  type GroundingSource,
  type TutorMode,
  type TutorRequestBody,
} from './server/tutorService.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(securityHeadersMiddleware);
  app.use(express.json({ limit: '10mb' }));

  const aiRateLimiter = createApiRateLimiter({ windowMs: 60_000, maxRequests: 40 });
  app.use('/api/tutor', aiRateLimiter.middleware);
  app.use('/api/quiz', aiRateLimiter.middleware);

  app.get('/api/health', (_req: Request, res: Response) => {
    const hasKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY');
    res.json({ ok: true, tutorReady: hasKey });
  });

  app.post('/api/tutor/stream', async (req: Request, res: Response) => {
    const body = stripUnsafeKeys((req.body || {}) as TutorRequestBody);
    const rawQuestion = typeof body.question === 'string' ? body.question.trim() : '';
    const image = sanitizeImageAttachment(body.image);
    const question = rawQuestion || (image ? 'Please analyze this image and explain it clearly step by step.' : '');

    if (!question) {
      res.status(400).json({ error: 'Please enter a question or attach an image for the AI Tutor.' });
      return;
    }
    if (question.length > 6000) {
      res.status(400).json({ error: 'Question is too long (maximum 6,000 characters).' });
      return;
    }

    const ai = getGenAIClient();
    if (!ai) {
      res.status(503).json({
        error: 'Assistant is waiting for GEMINI_API_KEY in environment secrets.',
      });
      return;
    }

    const safeHistory = sanitizeHistory(body.history);
    const systemInstruction = buildTutorSystemInstruction(body.simContext, body.persona);
    const webSearch = body.webSearch === true;
    const allowSearch = webSearch && canUseSearch();
    const mode: TutorMode = body.mode === 'fast' || body.mode === 'deep' ? body.mode : 'smart';

    const userParts: Array<Record<string, unknown>> = [];
    if (image) {
      userParts.push({ inlineData: { mimeType: image.mimeType, data: image.data } });
    }
    userParts.push({ text: question });

    const contents: Array<{ role: 'user' | 'model'; parts: Array<Record<string, unknown>> }> = [
      ...safeHistory.map((turn) => ({
        role: turn.role,
        parts: [{ text: turn.text.slice(0, 3500) }],
      })),
      { role: 'user', parts: userParts },
    ];

    let clientClosed = false;
    res.on('close', () => {
      if (!res.writableEnded) {
        clientClosed = true;
      }
    });

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();
    res.write(': connected\n\n');

    const heartbeat = setInterval(() => {
      if (!clientClosed && !res.writableEnded) {
        res.write(': ping\n\n');
      }
    }, 2000);

    const sendEvent = (payload: Record<string, unknown>) => {
      if (!clientClosed && !res.writableEnded) {
        res.write(`data: ${JSON.stringify(payload)}\n\n`);
      }
    };

    const candidates = resolveCandidateModels(mode);
    const streamAttempts = [
      { ...candidates[0], useSearch: allowSearch },
      allowSearch
        ? { model: 'gemini-3.5-flash-lite', timeoutMs: 14000, useSearch: false }
        : { ...candidates[1], useSearch: false },
    ];

    let streamedAny = false;
    let lastError: unknown = null;
    const allSources: GroundingSource[] = [];
    const seenUris = new Set<string>();
    let usedModel = '';

    try {
      for (let i = 0; i < streamAttempts.length; i++) {
        if (clientClosed) break;
        const entry = streamAttempts[i];
        try {
          const stream = await withTimeout(
            ai.models.generateContentStream({
              model: entry.model,
              contents,
              config: buildModelConfig({ systemInstruction }, entry.thinkingLevel, entry.useSearch),
            }),
            entry.timeoutMs,
            `Stream init (${entry.model})`
          );

          const iterator = stream[Symbol.asyncIterator]();
          let finishReason: string | undefined;
          while (!clientClosed) {
            const step = await withTimeout(iterator.next(), entry.timeoutMs, `Stream chunk (${entry.model})`);
            if (step.done) break;
            const chunk = step.value;
            const fr = chunk?.candidates?.[0]?.finishReason;
            if (fr) finishReason = String(fr);
            const delta = chunk?.text || '';
            if (delta) {
              streamedAny = true;
              usedModel = entry.model;
              sendEvent({ delta });
            }
            for (const src of extractGroundingSources(chunk)) {
              if (!seenUris.has(src.uri)) {
                seenUris.add(src.uri);
                allSources.push(src);
              }
            }
          }
          if (finishReason && finishReason !== 'STOP') {
            lastError = new Error(`Stream finished early (${finishReason})`);
            break;
          }
          if (streamedAny) {
            lastError = null;
            break;
          }
          lastError = new Error(`Model ${entry.model} closed without returning text.`);
        } catch (err) {
          lastError = err;
          const msg = err instanceof Error ? err.message : String(err);
          if (entry.useSearch && (isRateLimitError(msg) || msg.includes('400'))) {
            markSearchCooldown();
          } else {
            markModelCooldown(entry.model, msg);
          }
          if (streamedAny || isAuthError(msg) || i === streamAttempts.length - 1) {
            break;
          }
          await new Promise((r) => setTimeout(r, 250));
        }
      }

      if (lastError && streamedAny && !clientClosed && !isAuthError(lastError instanceof Error ? lastError.message : '')) {
        try {
          const recovered = await generateWithRetry(ai, contents, { systemInstruction }, mode, webSearch);
          if (recovered.text.trim()) {
            lastError = null;
            usedModel = recovered.modelUsed;
            sendEvent({
              replace: recovered.text.trim(),
              ...(recovered.sources.length > 0 ? { sources: recovered.sources } : {}),
              model: recovered.modelUsed,
            });
          }
        } catch (recErr) {
          lastError = recErr;
        }
      }

      if (lastError) {
        sendEvent({ error: formatReadableGeminiError(lastError) });
      } else if (!streamedAny && !clientClosed) {
        sendEvent({ error: 'Received an empty response from the tutor. Please try rephrasing.' });
      } else {
        if (allSources.length > 0) {
          sendEvent({ sources: allSources.slice(0, 5) });
        }
        sendEvent({ done: true, model: usedModel });
      }
    } finally {
      clearInterval(heartbeat);
      if (!res.writableEnded) {
        res.end();
      }
    }
  });

  app.post('/api/tutor/chat', async (req: Request, res: Response) => {
    try {
      const body = stripUnsafeKeys((req.body || {}) as TutorRequestBody);
      const rawQuestion = typeof body.question === 'string' ? body.question.trim() : '';
      const image = sanitizeImageAttachment(body.image);
      const question = rawQuestion || (image ? 'Please analyze this image and explain it clearly step by step.' : '');

      if (!question) {
        res.status(400).json({ error: 'Please enter a question for the Lab Assistant.' });
        return;
      }
      if (question.length > 6000) {
        res.status(400).json({ error: 'Question is too long (maximum 6,000 characters).' });
        return;
      }

      const ai = getGenAIClient();
      if (!ai) {
        res.status(503).json({
          error: 'Assistant is waiting for GEMINI_API_KEY in environment secrets.',
        });
        return;
      }

      const safeHistory = sanitizeHistory(body.history);
      const systemInstruction = buildTutorSystemInstruction(body.simContext, body.persona);
      const webSearch = body.webSearch === true;
      const mode: TutorMode = body.mode === 'fast' || body.mode === 'deep' ? body.mode : 'smart';

      const userParts: Array<Record<string, unknown>> = [];
      if (image) {
        userParts.push({ inlineData: { mimeType: image.mimeType, data: image.data } });
      }
      userParts.push({ text: question });

      const contents: Array<{ role: 'user' | 'model'; parts: Array<Record<string, unknown>> }> = [
        ...safeHistory.map((turn) => ({
          role: turn.role,
          parts: [{ text: turn.text.slice(0, 3500) }],
        })),
        { role: 'user', parts: userParts },
      ];

      const result = await generateWithRetry(ai, contents, { systemInstruction }, mode, webSearch);
      if (!result.text.trim()) {
        res.status(502).json({ error: 'Received an empty response from the assistant. Please try rephrasing.' });
        return;
      }
      res.json({ answer: result.text.trim(), sources: result.sources, model: result.modelUsed });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      res.status(mapGeminiErrorStatus(msg)).json({ error: formatReadableGeminiError(err) });
    }
  });

  app.post('/api/quiz/generate', async (req: Request, res: Response) => {
    try {
      const body = stripUnsafeKeys(
        (req.body || {}) as {
          topic?: unknown;
          difficulty?: unknown;
          count?: unknown;
          nonce?: unknown;
        }
      );
      const topic = typeof body.topic === 'string' && body.topic.trim() ? body.topic.trim().slice(0, 120) : 'STEM & Natural Science';
      const difficulty = typeof body.difficulty === 'string' ? body.difficulty.trim().slice(0, 30) : 'Mixed';
      const rawCount = typeof body.count === 'number' && Number.isFinite(body.count) ? body.count : 5;
      const count = Math.min(10, Math.max(3, Math.round(rawCount)));
      const nonce =
        typeof body.nonce === 'string' || typeof body.nonce === 'number'
          ? String(body.nonce).slice(0, 48)
          : String(Date.now());

      const ai = getGenAIClient();
      if (!ai) {
        res.status(503).json({
          error: 'Custom AI quiz generation is waiting for GEMINI_API_KEY in environment secrets.',
        });
        return;
      }

      const prompt = [
        `Generate ${count} brand-new, diverse multiple-choice science/STEM/reasoning questions about: "${topic}".`,
        `Target level: ${difficulty}. Randomization seed: ${nonce}.`,
        'Avoid trivial repeats; vary between intuitive physical reasoning, real-world scenarios, and concrete mental calculations.',
        'Return strictly a JSON array of objects, each with exact keys:',
        '- "q": question string (1-2 clear sentences)',
        '- "o": array of 3 or 4 concise distinct answer option strings (NO "A." prefix)',
        '- "a": 0-based integer index of the single correct option',
        '- "w": 1-sentence explanation of why that answer is right',
        '- "subtopic": short subject label',
      ].join('\n');

      const { text: rawText } = await generateWithRetry(
        ai,
        [{ role: 'user', parts: [{ text: prompt }] }],
        { responseMimeType: 'application/json' },
        'fast',
        false
      );
      const parsed = JSON.parse(rawText.trim()) as Array<{
        q?: unknown;
        o?: unknown;
        a?: unknown;
        w?: unknown;
        subtopic?: unknown;
      }>;

      if (!Array.isArray(parsed)) {
        res.status(502).json({ error: 'Quiz generator returned unexpected format. Please try again.' });
        return;
      }

      const clean = parsed
        .filter(
          (item) =>
            item &&
            typeof item.q === 'string' &&
            Array.isArray(item.o) &&
            item.o.length >= 2 &&
            item.o.every((x) => typeof x === 'string') &&
            typeof item.a === 'number' &&
            item.a >= 0 &&
            item.a < item.o.length
        )
        .map((item) => ({
          q: String(item.q).trim(),
          o: (item.o as string[]).map((s) => s.trim()),
          a: Number(item.a),
          w: typeof item.w === 'string' && item.w.trim() ? item.w.trim() : 'Verified concept.',
          subtopic: typeof item.subtopic === 'string' && item.subtopic.trim() ? item.subtopic.trim() : topic,
        }));

      if (clean.length === 0) {
        res.status(502).json({ error: 'No valid questions returned. Try another topic or procedural sprint.' });
        return;
      }

      res.json({ questions: clean });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      res.status(mapGeminiErrorStatus(msg)).json({ error: formatReadableGeminiError(err) });
    }
  });

  app.post('/api/tutor/transcribe', async (req: Request, res: Response) => {
    try {
      const body = stripUnsafeKeys(
        (req.body || {}) as {
          audio?: unknown;
          simContext?: unknown;
        }
      );
      const audio = sanitizeAudioAttachment(body.audio);

      if (!audio) {
        res.status(400).json({ error: 'Invalid or empty audio recording. Please try speaking again.' });
        return;
      }

      const ai = getGenAIClient();
      if (!ai) {
        res.status(503).json({
          error: 'Voice transcription is waiting for GEMINI_API_KEY in environment secrets.',
        });
        return;
      }

      const ctxSummary = formatSimContext(body.simContext);
      const prompt = [
        'Transcribe the spoken audio accurately into clean, natural text.',
        'The recording may contain clear, rough, quiet, muffled, noisy, accented, rapid, or unclear speech.',
        'Infer any rough or unclear words carefully from context and fix phonetic slips cleanly without inventing unrelated sentences.',
        'Preserve science, math, engineering, and coding terms accurately.',
        ctxSummary !== 'No active simulation selected.' ? `Active topic context (hint only if relevant): ${ctxSummary}` : '',
        'Return ONLY the final transcribed text with proper punctuation.',
        'Never output timestamps like 00:00 or bracketed labels like [silence]; if no intelligible speech is present, return an empty string.',
      ]
        .filter(Boolean)
        .join('\n');

      const audioPart = {
        inlineData: {
          mimeType: audio.mimeType,
          data: audio.data,
        },
      };

      const transcribeModels = ['gemini-3.5-transcribe', 'gemini-3.5-flash-lite'];
      let transcript = '';
      let lastErr: unknown;

      for (let i = 0; i < transcribeModels.length; i++) {
        const model = transcribeModels[i];
        try {
          const response = await withTimeout(
            ai.models.generateContent({
              model,
              contents: { parts: [audioPart, { text: prompt }] },
            }),
            20000,
            `Transcribe (${model})`
          );
          transcript = sanitizeTranscriptOutput(response.text || '');
          lastErr = null;
          break;
        } catch (err) {
          lastErr = err;
          const msg = err instanceof Error ? err.message : '';
          if (isAuthError(msg) || i === transcribeModels.length - 1) {
            break;
          }
          await new Promise((r) => setTimeout(r, 200));
        }
      }

      if (lastErr && !transcript) {
        const msg = lastErr instanceof Error ? lastErr.message : '';
        res.status(mapGeminiErrorStatus(msg)).json({ error: formatReadableGeminiError(lastErr) });
        return;
      }

      res.json({ transcript });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      res.status(mapGeminiErrorStatus(msg)).json({ error: formatReadableGeminiError(err) });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.use(safeErrorMiddleware);

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Tinker Lab server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
