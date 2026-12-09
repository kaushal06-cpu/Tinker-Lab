import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);

interface ChatHistoryTurn {
  role: 'user' | 'model';
  text: string;
}

interface SimContextPayload {
  id?: string;
  name?: string;
  topic?: string;
  lvl?: string;
  blurb?: string;
  formula?: string;
  goal?: string;
  vars?: Array<{ label: string; value: string }>;
  readouts?: Array<[string, string]>;
}

type TutorPersona = 'standard' | 'eli5' | 'steps' | 'socratic';

interface TutorRequestBody {
  question?: unknown;
  history?: unknown;
  simContext?: unknown;
  persona?: unknown;
}

function getGenAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 22000,
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

function formatSimContext(raw: unknown): string {
  if (!raw || typeof raw !== 'object') return 'No active simulation selected.';
  const ctx = raw as SimContextPayload;
  const lines: string[] = [];
  if (ctx.name) lines.push(`Active Lab: ${ctx.name} (${ctx.topic || 'General'} · ${ctx.lvl || ''})`);
  if (ctx.blurb) lines.push(`Summary: ${ctx.blurb}`);
  if (ctx.formula) lines.push(`Live Formula: ${ctx.formula}`);
  if (ctx.goal) lines.push(`Lab Challenge Goal: ${ctx.goal}`);
  if (Array.isArray(ctx.vars) && ctx.vars.length > 0) {
    lines.push(`Current Sliders: ${ctx.vars.map((v) => `${v.label}=${v.value}`).join(', ')}`);
  }
  if (Array.isArray(ctx.readouts) && ctx.readouts.length > 0) {
    lines.push(`Current Readouts: ${ctx.readouts.map(([k, v]) => `${k}: ${v}`).join(' | ')}`);
  }
  return lines.join('\n') || 'No active simulation selected.';
}

function buildTutorSystemInstruction(simContext: unknown, personaRaw: unknown): string {
  const persona: TutorPersona =
    personaRaw === 'eli5' || personaRaw === 'steps' || personaRaw === 'socratic' ? personaRaw : 'standard';

  const personaGuide: Record<TutorPersona, string> = {
    standard:
      'Teaching Style: Clear, balanced explanation. Start with vivid 1–2 sentence intuition, connect to the student’s live lab slider numbers or formula when relevant, and use clean headings, bullets, or tables if comparing ideas.',
    eli5:
      'Teaching Style (Explain Like I’m 10): Use a super concrete everyday analogy (kitchen, playground, water hose, bikes) and warm, simple sentences with zero dense jargon walls.',
    steps:
      'Teaching Style (Step-by-Step Coach): Break the reasoning or lab goal into crisp numbered steps (1., 2., 3.) using concrete numbers from the active simulation so the student can follow along immediately.',
    socratic:
      'Teaching Style (Socratic Tutor): Do NOT spoil the final answer immediately! Give one helpful clue rooted in the physical setup and ask 1 short guiding question that nudges the student to reason out the next step.',
  };

  return [
    'You are the Tinker Lab AI Study Tutor — a brilliant, warm, patient STEM, coding, and general-learning mentor.',
    'You can answer ANY question a student asks: active simulation behavior, physics/chemistry/biology/earth science, mathematics, algorithms/code (use fenced ```code blocks when showing code), homework help, or real-world applications.',
    personaGuide[persona],
    'Formatting rules: Write crisp Markdown (paragraphs, numbered lists, bullet points, compact tables, fenced code blocks). Use clean Unicode math symbols (v², ×, ÷, √, ≈, ≤, ≥, π, Δ, °) — NEVER output raw LaTeX delimiters like $...$, $$...$$, \\text{}, or \\mathbf{}.',
    '',
    '--- CURRENT LAB CONTEXT ---',
    formatSimContext(simContext),
  ].join('\n');
}

function sanitizeHistory(raw: unknown): ChatHistoryTurn[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is ChatHistoryTurn =>
        Boolean(item) &&
        typeof item === 'object' &&
        ((item as ChatHistoryTurn).role === 'user' || (item as ChatHistoryTurn).role === 'model') &&
        typeof (item as ChatHistoryTurn).text === 'string' &&
        (item as ChatHistoryTurn).text.trim().length > 0
    )
    .slice(-12);
}

function mapGeminiErrorStatus(msg: string): number {
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) return 429;
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) return 403;
  return 502;
}

function isAuthError(msg: string): boolean {
  return msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403');
}

function modelConfigFor(model: string, baseConfig: Record<string, unknown>): Record<string, unknown> {
  return baseConfig;
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`${label} timed out after ${Math.round(ms / 1000)}s`)), ms);
    }),
  ]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

async function generateWithRetry(
  ai: GoogleGenAI,
  contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }>,
  config: Record<string, unknown>
) {
  const candidates = ['gemini-2.5-flash', 'gemini-3.1-flash-lite'];
  let lastErr: unknown;
  for (let i = 0; i < candidates.length; i++) {
    const model = candidates[i];
    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model,
          contents,
          config: modelConfigFor(model, config),
        }),
        20000,
        `Model ${model}`
      );
      return response.text || '';
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`[Gemini] ${model} generateContent failed:`, msg);
      if (isAuthError(msg) || i === candidates.length - 1) throw err;
      await new Promise((r) => setTimeout(r, 250));
    }
  }
  throw lastErr;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const hasKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY');
    res.json({ ok: true, tutorReady: hasKey });
  });

  app.post('/api/tutor/stream', async (req: Request, res: Response) => {
    const body = (req.body || {}) as TutorRequestBody;
    const question = typeof body.question === 'string' ? body.question.trim() : '';
    if (!question) {
      res.status(400).json({ error: 'Please enter a question for the AI Tutor.' });
      return;
    }
    if (question.length > 4000) {
      res.status(400).json({ error: 'Question is too long (maximum 4,000 characters).' });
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
    const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [
      ...safeHistory.map((turn) => ({
        role: turn.role,
        parts: [{ text: turn.text.slice(0, 3000) }],
      })),
      { role: 'user', parts: [{ text: question }] },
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
    }, 3000);

    const sendEvent = (payload: Record<string, unknown>) => {
      if (!clientClosed && !res.writableEnded) {
        res.write(`data: ${JSON.stringify(payload)}\n\n`);
      }
    };

    const models = ['gemini-2.5-flash', 'gemini-3.1-flash-lite'];
    let streamedAny = false;
    let lastError: unknown = null;

    try {
      for (let i = 0; i < models.length; i++) {
        if (clientClosed) break;
        const model = models[i];
        try {
          const stream = await withTimeout(
            ai.models.generateContentStream({
              model,
              contents,
              config: modelConfigFor(model, { systemInstruction }),
            }),
            15000,
            `Stream init (${model})`
          );

          const iterator = stream[Symbol.asyncIterator]();
          while (!clientClosed) {
            const step = await withTimeout(iterator.next(), 15000, `Stream chunk (${model})`);
            if (step.done) break;
            const delta = step.value?.text || '';
            if (delta) {
              streamedAny = true;
              sendEvent({ delta });
            }
          }
          if (streamedAny) {
            lastError = null;
            break;
          }
          lastError = new Error(`Model ${model} closed without returning text.`);
        } catch (err) {
          lastError = err;
          const msg = err instanceof Error ? err.message : String(err);
          console.error(`[Gemini] ${model} stream error:`, msg);
          if (streamedAny || isAuthError(msg) || i === models.length - 1) {
            break;
          }
          await new Promise((r) => setTimeout(r, 200));
        }
      }

      if (lastError) {
        const msg = lastError instanceof Error ? lastError.message : 'Unable to reach AI Tutor right now.';
        sendEvent({ error: msg });
      } else if (!streamedAny && !clientClosed) {
        sendEvent({ error: 'Received an empty response from the tutor. Please try rephrasing.' });
      } else {
        sendEvent({ done: true });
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
      const body = (req.body || {}) as TutorRequestBody;
      const question = typeof body.question === 'string' ? body.question.trim() : '';
      if (!question) {
        res.status(400).json({ error: 'Please enter a question for the Lab Assistant.' });
        return;
      }
      if (question.length > 4000) {
        res.status(400).json({ error: 'Question is too long (maximum 4,000 characters).' });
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
      const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [
        ...safeHistory.map((turn) => ({
          role: turn.role,
          parts: [{ text: turn.text.slice(0, 3000) }],
        })),
        { role: 'user', parts: [{ text: question }] },
      ];

      const answer = await generateWithRetry(ai, contents, { systemInstruction });
      if (!answer.trim()) {
        res.status(502).json({ error: 'Received an empty response from the assistant. Please try rephrasing.' });
        return;
      }
      res.json({ answer: answer.trim() });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach the Lab Assistant right now.';
      res.status(mapGeminiErrorStatus(msg)).json({ error: msg });
    }
  });

  app.post('/api/quiz/generate', async (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as {
        topic?: unknown;
        difficulty?: unknown;
        count?: unknown;
        nonce?: unknown;
      };
      const topic = typeof body.topic === 'string' && body.topic.trim() ? body.topic.trim().slice(0, 120) : 'STEM & Natural Science';
      const difficulty = typeof body.difficulty === 'string' ? body.difficulty.trim() : 'Mixed';
      const rawCount = typeof body.count === 'number' ? body.count : 5;
      const count = Math.min(10, Math.max(3, Math.round(rawCount)));
      const nonce = typeof body.nonce === 'string' || typeof body.nonce === 'number' ? String(body.nonce) : String(Date.now());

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

      const rawText = (
        await generateWithRetry(ai, [{ role: 'user', parts: [{ text: prompt }] }], {
          responseMimeType: 'application/json',
        })
      ).trim();
      const parsed = JSON.parse(rawText) as Array<{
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
      const msg = err instanceof Error ? err.message : 'Unable to generate quiz questions right now.';
      res.status(mapGeminiErrorStatus(msg)).json({ error: msg });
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Tinker Lab server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
