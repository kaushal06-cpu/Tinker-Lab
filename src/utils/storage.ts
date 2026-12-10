import {
  reconcileStreakForToday,
  todayIso,
  type StreakState,
} from './streak';

export const STORAGE_KEY = 'tinker_lab_v3_state';
const LEGACY_STORAGE_KEY = 'tinker_lab_v2_state';
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export type StudioTheme = 'paper' | 'atelier' | 'blueprint';

export interface StoredMeta {
  done: Record<string, boolean>;
  fav: Record<string, boolean>;
  notes: Record<string, string>;
  quizAnswers: Record<string, number>;
  streakState: StreakState;
  studioTheme: StudioTheme;
  muted: boolean;
  fontScale: number;
  challengeMode: boolean;
  captionsEnabled: boolean;
}

export function sanitizePlainObject<T>(input: T, depth = 0): T {
  if (depth > 12 || input === null || typeof input !== 'object') {
    return input;
  }
  if (Array.isArray(input)) {
    return input.map((item) => sanitizePlainObject(item, depth + 1)) as unknown as T;
  }
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(k)) continue;
    clean[k] = sanitizePlainObject(v, depth + 1);
  }
  return clean as T;
}

function sanitizeBoolMap(raw: unknown): Record<string, boolean> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(k) || k.length > 120) continue;
    if (typeof v === 'boolean' && v) out[k] = true;
  }
  return out;
}

function sanitizeStringMap(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(k) || k.length > 120) continue;
    if (typeof v === 'string') out[k] = v.slice(0, 8000);
  }
  return out;
}

function sanitizeNumberMap(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(k) || k.length > 120) continue;
    if (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v < 100) {
      out[k] = Math.trunc(v);
    }
  }
  return out;
}

export function getDefaultStoredMeta(today = todayIso()): StoredMeta {
  return {
    done: {},
    fav: {},
    notes: {},
    quizAnswers: {},
    streakState: {
      streak: 1,
      bestStreak: 1,
      lastDay: today,
      todayCount: 0,
      xp: 0,
      activeDates: {},
    },
    studioTheme: 'paper',
    muted: false,
    fontScale: 1,
    challengeMode: false,
    captionsEnabled: true,
  };
}

export function parseStoredMeta(rawJson: string | null, today = todayIso()): StoredMeta {
  const fallback = getDefaultStoredMeta(today);
  if (!rawJson) return fallback;
  try {
    const rawParsed = sanitizePlainObject(JSON.parse(rawJson)) as Record<string, unknown>;
    if (!rawParsed || typeof rawParsed !== 'object') return fallback;

    const done = sanitizeBoolMap(rawParsed.done);
    const fav = sanitizeBoolMap(rawParsed.fav);
    const notes = sanitizeStringMap(rawParsed.notes);
    const quizAnswers = sanitizeNumberMap(rawParsed.quizAnswers);

    const rawStreak = rawParsed.streakState as Partial<StreakState> | undefined;
    const legacyStreak = typeof rawParsed.streak === 'number' ? rawParsed.streak : 1;
    const legacyLastDay = typeof rawParsed.lastDay === 'string' ? rawParsed.lastDay : today;
    const baseStreak: StreakState =
      rawStreak && typeof rawStreak === 'object'
        ? {
            streak: typeof rawStreak.streak === 'number' ? rawStreak.streak : 1,
            bestStreak: typeof rawStreak.bestStreak === 'number' ? rawStreak.bestStreak : 1,
            lastDay: typeof rawStreak.lastDay === 'string' ? rawStreak.lastDay : today,
            todayCount: typeof rawStreak.todayCount === 'number' ? rawStreak.todayCount : 0,
            xp: typeof rawStreak.xp === 'number' ? rawStreak.xp : 0,
            activeDates:
              rawStreak.activeDates && typeof rawStreak.activeDates === 'object'
                ? (sanitizeNumberMap(rawStreak.activeDates) as Record<string, number>)
                : {},
          }
        : {
            streak: legacyStreak,
            bestStreak: legacyStreak,
            lastDay: legacyLastDay,
            todayCount: 0,
            xp: Object.keys(done).length * 20,
            activeDates: {},
          };

    const validStudio: StudioTheme =
      rawParsed.studioTheme === 'paper' ||
      rawParsed.studioTheme === 'atelier' ||
      rawParsed.studioTheme === 'blueprint'
        ? rawParsed.studioTheme
        : 'paper';

    const rawScale = typeof rawParsed.fontScale === 'number' ? rawParsed.fontScale : 1;
    const fontScale = Number.isFinite(rawScale) ? Math.min(1.25, Math.max(0.9, rawScale)) : 1;

    return {
      done,
      fav,
      notes,
      quizAnswers,
      streakState: reconcileStreakForToday(baseStreak, today),
      studioTheme: validStudio,
      muted: Boolean(rawParsed.muted),
      fontScale,
      challengeMode: Boolean(rawParsed.challengeMode),
      captionsEnabled: rawParsed.captionsEnabled === undefined ? true : Boolean(rawParsed.captionsEnabled),
    };
  } catch {
    return fallback;
  }
}

export function loadStoredMeta(): StoredMeta {
  if (typeof window === 'undefined') return getDefaultStoredMeta();
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem(LEGACY_STORAGE_KEY);
    return parseStoredMeta(raw);
  } catch {
    return getDefaultStoredMeta();
  }
}

export function saveStoredMeta(meta: StoredMeta): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage quota errors
  }
}

export function sanitizeAssignmentNote(raw: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim().slice(0, 500);
  return trimmed || undefined;
}
