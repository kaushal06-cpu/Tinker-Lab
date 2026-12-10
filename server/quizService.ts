import type { GoogleGenAI } from '@google/genai';
import { escapePromptInput, generateWithRetry } from './tutorService.ts';

export interface GeneratedQuizItem {
  q: string;
  o: string[];
  a: number;
  w: string;
  subtopic: string;
}

export interface QuizRequestInput {
  topic: string;
  difficulty: string;
  count: number;
  nonce: string;
}

/**
 * Generates and strictly validates structured multiple-choice STEM quiz items.
 */
export async function generateStructuredQuiz(
  ai: GoogleGenAI,
  input: QuizRequestInput
): Promise<GeneratedQuizItem[]> {
  const safeTopic = escapePromptInput(input.topic, 120);
  const safeDiff = escapePromptInput(input.difficulty, 30);
  const safeNonce = escapePromptInput(input.nonce, 48);

  const prompt = [
    `Generate ${input.count} brand-new, diverse multiple-choice science/STEM/reasoning questions about: "${safeTopic}".`,
    `Target level: ${safeDiff}. Randomization seed: ${safeNonce}.`,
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

  const parsed = JSON.parse(rawText.trim()) as unknown;
  if (!Array.isArray(parsed)) {
    throw new Error('INVALID_QUIZ_FORMAT');
  }

  return parsed
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .filter(
      (item) =>
        typeof item.q === 'string' &&
        item.q.trim().length > 4 &&
        Array.isArray(item.o) &&
        item.o.length >= 2 &&
        item.o.every((x) => typeof x === 'string' && x.trim().length > 0) &&
        typeof item.a === 'number' &&
        Number.isInteger(item.a) &&
        item.a >= 0 &&
        item.a < item.o.length
    )
    .map((item) => ({
      q: String(item.q).trim(),
      o: (item.o as string[]).map((s) => s.trim()),
      a: Number(item.a),
      w: typeof item.w === 'string' && item.w.trim() ? item.w.trim() : 'Verified concept.',
      subtopic:
        typeof item.subtopic === 'string' && item.subtopic.trim() ? item.subtopic.trim() : safeTopic,
    }));
}
