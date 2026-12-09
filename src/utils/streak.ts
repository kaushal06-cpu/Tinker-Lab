export const DAILY_GOAL = 3;

export interface StreakState {
  streak: number;
  bestStreak: number;
  lastDay: string;
  todayCount: number;
  xp: number;
  activeDates: Record<string, number>;
}

export interface ScientistRank {
  title: string;
  nextTitle: string | null;
  minXp: number;
  nextXp: number | null;
  progressPct: number;
}

export function todayIso(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

export function diffIsoDays(fromIso: string, toIso: string): number {
  const a = new Date(`${fromIso}T00:00:00Z`).getTime();
  const b = new Date(`${toIso}T00:00:00Z`).getTime();
  return Math.round((b - a) / 86400000);
}

export function reconcileStreakForToday(state: StreakState, today = todayIso()): StreakState {
  if (!state.lastDay) {
    return {
      ...state,
      streak: Math.max(1, state.streak || 1),
      bestStreak: Math.max(1, state.bestStreak || 1),
      lastDay: today,
      todayCount: state.activeDates[today] || 0,
    };
  }
  if (state.lastDay === today) {
    return {
      ...state,
      todayCount: state.activeDates[today] ?? state.todayCount ?? 0,
      bestStreak: Math.max(state.bestStreak || 1, state.streak || 1),
    };
  }
  const gap = diffIsoDays(state.lastDay, today);
  const nextStreak = gap === 1 ? state.streak + 1 : 1;
  return {
    ...state,
    streak: nextStreak,
    bestStreak: Math.max(state.bestStreak || 1, nextStreak),
    lastDay: today,
    todayCount: state.activeDates[today] || 0,
  };
}

export function recordStreakAction(
  prev: StreakState,
  opts: { xpDelta: number; countStep?: number; today?: string }
): { next: StreakState; dailyGoalJustReached: boolean } {
  const today = opts.today || todayIso();
  const base = reconcileStreakForToday(prev, today);
  const step = opts.countStep ?? 1;
  const prevTodayCount = base.todayCount;
  const nextTodayCount = prevTodayCount + step;
  const dailyGoalJustReached = prevTodayCount < DAILY_GOAL && nextTodayCount >= DAILY_GOAL;
  const bonusXp = dailyGoalJustReached ? 30 : 0;

  const trimmedDates: Record<string, number> = { ...base.activeDates, [today]: nextTodayCount };
  const keys = Object.keys(trimmedDates).sort();
  if (keys.length > 35) {
    for (const oldKey of keys.slice(0, keys.length - 35)) {
      delete trimmedDates[oldKey];
    }
  }

  const nextStreak = Math.max(1, base.streak);
  return {
    dailyGoalJustReached,
    next: {
      streak: nextStreak,
      bestStreak: Math.max(base.bestStreak, nextStreak),
      lastDay: today,
      todayCount: nextTodayCount,
      xp: base.xp + opts.xpDelta + bonusXp,
      activeDates: trimmedDates,
    },
  };
}

export function getScientistRank(xp: number): ScientistRank {
  const tiers: Array<[number, string]> = [
    [0, 'Lab Apprentice'],
    [150, 'Field Researcher'],
    [450, 'Senior Investigator'],
    [1000, 'Principal Scientist'],
    [2000, 'Fellow of the Lab'],
  ];
  let idx = 0;
  for (let i = 0; i < tiers.length; i++) {
    if (xp >= tiers[i][0]) idx = i;
  }
  const [minXp, title] = tiers[idx];
  const nextTier = tiers[idx + 1] || null;
  const nextXp = nextTier ? nextTier[0] : null;
  const progressPct = nextXp
    ? Math.min(100, Math.max(0, Math.round(((xp - minXp) / (nextXp - minXp)) * 100)))
    : 100;

  return {
    title,
    nextTitle: nextTier ? nextTier[1] : null,
    minXp,
    nextXp,
    progressPct,
  };
}

export function getLast7Days(activeDates: Record<string, number>, today = todayIso()) {
  const base = new Date(`${today}T00:00:00Z`);
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const out: Array<{ date: string; label: string; count: number; metGoal: boolean; isToday: boolean }> = [];
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(base.getTime() - offset * 86400000);
    const iso = d.toISOString().slice(0, 10);
    const count = activeDates[iso] || 0;
    out.push({
      date: iso,
      label: dayNames[d.getUTCDay()],
      count,
      metGoal: count >= DAILY_GOAL,
      isToday: offset === 0,
    });
  }
  return out;
}
