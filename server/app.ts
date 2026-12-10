import { createHash } from 'node:crypto';
import type { GoogleGenAI } from '@google/genai';
import express from 'express';
import type { Express, Request, Response } from 'express';
import { sanitizeTranscriptOutput } from '../src/utils/audio.ts';
import { LruTtlCache } from './cache.ts';
import { generateStructuredQuiz } from './quizService.ts';
import {
  apiNoStoreMiddleware,
  createApiRateLimiter,
  createCompressionMiddleware,
  createOriginGuard,
  isPlainObject,
  safeErrorMiddleware,
  securityHeadersMiddleware,
  stripUnsafeKeys,
} from './security.ts';
import {
  buildModelConfig,
  buildTutorSystemInstruction,
  canUseSearch,
  extractGroundingSources,
  fenceStudentQuestion,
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
} from './tutorService.ts';

export interface AppDependencies {
  /** Overrides Gemini client creation (used for deterministic HTTP tests without network calls). */
  getAiClient?: () => GoogleGenAI | null;
  /** Rate limit threshold per minute for AI endpoints (defaults to 40). */
  rateLimitMax?: number;
  /** Rate limit window duration in ms (defaults to 60,000). */
  rateLimitWindowMs?: number;
  /** Set false when server.ts mounts Vite/static middleware before safeErrorMiddleware. */
  mountErrorHandler?: boolean;
}

interface CachedTutorAnswer {
  answer: string;
  model: string;
  sources: GroundingSource[];
}

function buildTutorCacheKey(
  question: string,
  simContext: unknown,
  persona: unknown,
  mode: TutorMode
): string {
  const payload = JSON.stringify({
    q: question.toLowerCase(),
    ctx: formatSimContext(simContext),
    p: typeof persona === 'string' ? persona : 'standard',
    m: mode,
  });
  return createHash('sha256').update(payload).digest('hex');
}

/**
 * Constructs the configured Express application with security, caching, rate limits, and AI routes.
 */
export function createApp(deps: AppDependencies = {}): Express {
  const app = express();
  const resolveAiClient = deps.getAiClient ?? getGenAIClient;
  const tutorCache = new LruTtlCache<CachedTutorAnswer>({ maxEntries: 64, ttlMs: 120_000 });

  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(securityHeadersMiddleware);
  app.use(createCompressionMiddleware());
  app.use('/api', apiNoStoreMiddleware);
  app.use('/api', createOriginGuard());
  app.use(express.json({ limit: '10mb' }));

  const aiRateLimiter = createApiRateLimiter({
    windowMs: deps.rateLimitWindowMs ?? 60_000,
    maxRequests: deps.rateLimitMax ?? 40,
  });
  app.use('/api/tutor', aiRateLimiter.middleware);
  app.use('/api/quiz', aiRateLimiter.middleware);

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, tutorReady: Boolean(resolveAiClient()) });
  });

  app.post('/api/tutor/stream', async (req: Request, res: Response) => {
    if (!isPlainObject(req.body)) {
      res.status(400).json({ error: 'Request body must be a JSON object.' });
      return;
    }
    const body = stripUnsafeKeys(req.body as TutorRequestBody & { skipCache?: unknown });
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

    const ai = resolveAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Assistant is waiting for GEMINI_API_KEY in environment secrets.',
      });
      return;
    }

    const safeHistory = sanitizeHistory(body.history);
    const webSearch = body.webSearch === true;
    const allowSearch = webSearch && canUseSearch();
    const mode: TutorMode = body.mode === 'fast' || body.mode === 'deep' ? body.mode : 'smart';
    const cacheEligible = !image && safeHistory.length === 0 && !webSearch && body.skipCache !== true;
    const cacheKey = cacheEligible ? buildTutorCacheKey(question, body.simContext, body.persona, mode) : '';

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();
    res.write(': connected\n\n');

    if (cacheEligible) {
      const hit = tutorCache.get(cacheKey);
      if (hit) {
        res.write(`data: ${JSON.stringify({ delta: hit.answer })}\n\n`);
        if (hit.sources.length > 0) {
          res.write(`data: ${JSON.stringify({ sources: hit.sources })}\n\n`);
        }
        res.write(`data: ${JSON.stringify({ done: true, model: hit.model, cached: true })}\n\n`);
        res.end();
        return;
      }
    }

    const systemInstruction = buildTutorSystemInstruction(body.simContext, body.persona);
    const userParts: Array<Record<string, unknown>> = [];
    if (image) {
      userParts.push({ inlineData: { mimeType: image.mimeType, data: image.data } });
    }
    userParts.push({ text: fenceStudentQuestion(question) });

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
    let assembled = '';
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
              assembled += delta;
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

      if (
        lastError &&
        streamedAny &&
        !clientClosed &&
        !isAuthError(lastError instanceof Error ? lastError.message : '')
      ) {
        try {
          const recovered = await generateWithRetry(ai, contents, { systemInstruction }, mode, webSearch);
          if (recovered.text.trim()) {
            lastError = null;
            assembled = recovered.text.trim();
            usedModel = recovered.modelUsed;
            sendEvent({
              replace: assembled,
              ...(recovered.sources.length > 0 ? { sources: recovered.sources } : {}),
              model: usedModel,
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
        if (cacheEligible && assembled.trim()) {
          tutorCache.set(cacheKey, {
            answer: assembled.trim(),
            model: usedModel,
            sources: allSources.slice(0, 5),
          });
        }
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
      if (!isPlainObject(req.body)) {
        res.status(400).json({ error: 'Request body must be a JSON object.' });
        return;
      }
      const body = stripUnsafeKeys(req.body as TutorRequestBody & { skipCache?: unknown });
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

      const ai = resolveAiClient();
      if (!ai) {
        res.status(503).json({
          error: 'Assistant is waiting for GEMINI_API_KEY in environment secrets.',
        });
        return;
      }

      const safeHistory = sanitizeHistory(body.history);
      const webSearch = body.webSearch === true;
      const mode: TutorMode = body.mode === 'fast' || body.mode === 'deep' ? body.mode : 'smart';
      const cacheEligible = !image && safeHistory.length === 0 && !webSearch && body.skipCache !== true;
      const cacheKey = cacheEligible ? buildTutorCacheKey(question, body.simContext, body.persona, mode) : '';

      if (cacheEligible) {
        const hit = tutorCache.get(cacheKey);
        if (hit) {
          res.json({ answer: hit.answer, sources: hit.sources, model: hit.model, cached: true });
          return;
        }
      }

      const systemInstruction = buildTutorSystemInstruction(body.simContext, body.persona);
      const userParts: Array<Record<string, unknown>> = [];
      if (image) {
        userParts.push({ inlineData: { mimeType: image.mimeType, data: image.data } });
      }
      userParts.push({ text: fenceStudentQuestion(question) });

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
      const answer = result.text.trim();
      if (cacheEligible) {
        tutorCache.set(cacheKey, { answer, model: result.modelUsed, sources: result.sources });
      }
      res.json({ answer, sources: result.sources, model: result.modelUsed });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      res.status(mapGeminiErrorStatus(msg)).json({ error: formatReadableGeminiError(err) });
    }
  });

  app.post('/api/quiz/generate', async (req: Request, res: Response) => {
    try {
      if (!isPlainObject(req.body)) {
        res.status(400).json({ error: 'Request body must be a JSON object.' });
        return;
      }
      const body = stripUnsafeKeys(
        req.body as {
          topic?: unknown;
          difficulty?: unknown;
          count?: unknown;
          nonce?: unknown;
        }
      );
      const topic =
        typeof body.topic === 'string' && body.topic.trim()
          ? body.topic.trim().slice(0, 120)
          : 'STEM & Natural Science';
      const difficulty =
        typeof body.difficulty === 'string' && body.difficulty.trim()
          ? body.difficulty.trim().slice(0, 30)
          : 'Mixed';
      const rawCount = typeof body.count === 'number' && Number.isFinite(body.count) ? body.count : 5;
      const count = Math.min(10, Math.max(3, Math.round(rawCount)));
      const nonce =
        typeof body.nonce === 'string' || typeof body.nonce === 'number'
          ? String(body.nonce).slice(0, 48)
          : String(Date.now());

      const ai = resolveAiClient();
      if (!ai) {
        res.status(503).json({
          error: 'Custom AI quiz generation is waiting for GEMINI_API_KEY in environment secrets.',
        });
        return;
      }

      const questions = await generateStructuredQuiz(ai, { topic, difficulty, count, nonce });
      if (questions.length === 0) {
        res.status(502).json({ error: 'No valid questions returned. Try another topic or procedural sprint.' });
        return;
      }
      res.json({ questions });
    } catch (err) {
      if (err instanceof Error && err.message === 'INVALID_QUIZ_FORMAT') {
        res.status(502).json({ error: 'Quiz generator returned unexpected format. Please try again.' });
        return;
      }
      const msg = err instanceof Error ? err.message : '';
      res.status(mapGeminiErrorStatus(msg)).json({ error: formatReadableGeminiError(err) });
    }
  });

  app.post('/api/tutor/transcribe', async (req: Request, res: Response) => {
    try {
      if (!isPlainObject(req.body)) {
        res.status(400).json({ error: 'Request body must be a JSON object.' });
        return;
      }
      const body = stripUnsafeKeys(
        req.body as {
          audio?: unknown;
          simContext?: unknown;
        }
      );
      const audio = sanitizeAudioAttachment(body.audio);

      if (!audio) {
        res.status(400).json({ error: 'Invalid or empty audio recording. Please try speaking again.' });
        return;
      }

      const ai = resolveAiClient();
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

  // Explicit 405 Method Not Allowed on POST-only API endpoints
  app.all(['/api/tutor/stream', '/api/tutor/chat', '/api/tutor/transcribe', '/api/quiz/generate'], (_req, res) => {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed. Use POST.' });
  });

  // Explicit 404 for unknown API endpoints
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (deps.mountErrorHandler !== false) {
    app.use(safeErrorMiddleware);
  }

  return app;
}
