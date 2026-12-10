import React, { useMemo } from 'react';
import { Award, BarChart3, Download, Flame } from 'lucide-react';
import type { SimDef } from '../../types/sim';
import { SUBJECT_COLORS, SUBJECTS } from '../../data/simsRegistry';
import { DAILY_GOAL, getLast7Days, getScientistRank, type StreakState } from '../../utils/streak';
import { SubjectBadge } from '../SubjectBadge';

interface MasteryViewProps {
  sims: SimDef[];
  doneMap: Record<string, boolean>;
  notesMap: Record<string, string>;
  streakState: StreakState;
  onExportNotes: () => void;
  onSelectSubjectInExplore: (topic: string) => void;
}

export const MasteryView: React.FC<MasteryViewProps> = ({
  sims,
  doneMap,
  notesMap,
  streakState,
  onExportNotes,
  onSelectSubjectInExplore,
}) => {
  const totalTasks = sims.length * 3;
  const doneCount = useMemo(() => Object.values(doneMap).filter(Boolean).length, [doneMap]);
  const notesCount = useMemo(
    () => Object.values(notesMap).filter((n) => n.trim().length > 0).length,
    [notesMap]
  );
  const rank = useMemo(() => getScientistRank(streakState.xp), [streakState.xp]);
  const last7 = useMemo(() => getLast7Days(streakState.activeDates), [streakState.activeDates]);

  const subjectStats = useMemo(() => {
    const map: Record<string, { count: number; done: number }> = {};
    for (const s of sims) {
      if (!map[s.topic]) map[s.topic] = { count: 0, done: 0 };
      map[s.topic].count += 1;
      map[s.topic].done +=
        (doneMap[`${s.id}:p`] ? 1 : 0) +
        (doneMap[`${s.id}:goal`] ? 1 : 0) +
        (doneMap[`${s.id}:q`] ? 1 : 0);
    }
    return map;
  }, [sims, doneMap]);

  return (
    <div className="space-y-5">
      <div className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--ink)] flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-[var(--ok)]" aria-hidden="true" />
            Mastery &amp; Streak Dashboard
          </h1>
          <p className="text-sm text-[var(--mu)] mt-1">
            Track daily goals, XP rank, predictions, goals, quizzes, and lab notes across all {SUBJECTS.length} subjects.
          </p>
        </div>
        <button
          type="button"
          onClick={onExportNotes}
          className="px-4 py-2 rounded-lg bg-[var(--ac)] text-[var(--onac)] text-sm font-semibold flex items-center gap-2 hover:opacity-90 cursor-pointer"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Export Lab Notes ({notesCount})
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
              <Award className="w-4 h-4 text-[var(--ac)]" aria-hidden="true" />
              <span>{rank.title}</span>
            </div>
            <span className="font-mono-num text-sm font-bold text-[var(--ac)]">{streakState.xp} XP</span>
          </div>
          <div
            className="w-full h-2 bg-[var(--gr)] rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={rank.progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Rank progress"
          >
            <div className="h-full bg-[var(--ac)] transition-all duration-300" style={{ width: `${rank.progressPct}%` }} />
          </div>
          <div className="flex justify-between text-xs text-[var(--mu)] font-mono-num">
            <span>Today: {streakState.todayCount}/{DAILY_GOAL} milestones</span>
            <span>{rank.nextTitle ? `Next: ${rank.nextTitle} (${rank.nextXp} XP)` : 'Top Rank Achieved!'}</span>
          </div>
        </div>

        <div className="lg:col-span-7 bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
              <Flame className="w-4 h-4 text-[var(--am)]" aria-hidden="true" />
              <span>7-Day Lab Streak</span>
            </div>
            <span className="font-mono-num text-xs font-bold text-[var(--am)]">
              Current {streakState.streak}d · Best {streakState.bestStreak}d
            </span>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {last7.map((d) => (
              <div
                key={d.date}
                className={`py-2 px-1 rounded-lg border text-center ${
                  d.metGoal
                    ? 'border-[var(--ok)] bg-[var(--ok)]/15 text-[var(--ok)]'
                    : d.count > 0
                      ? 'border-[var(--am)] bg-[var(--am)]/10 text-[var(--am)]'
                      : d.isToday
                        ? 'border-[var(--ac)] bg-[var(--bg)] text-[var(--ink)]'
                        : 'border-[var(--ln)] bg-[var(--bg)] text-[var(--mu)]'
                }`}
              >
                <div className="text-[11px] font-bold">{d.label}</div>
                <div className="text-xs font-mono-num mt-0.5 font-semibold">{d.count}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--mu)]">Total Milestones</div>
          <div className="text-3xl font-bold font-mono-num text-[var(--ink)] mt-1">
            {doneCount} / {totalTasks}
          </div>
        </div>
        <div className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--mu)]">Study Streak</div>
          <div className="text-3xl font-bold font-mono-num text-[var(--am)] mt-1">
            {streakState.streak} {streakState.streak === 1 ? 'day' : 'days'}
          </div>
        </div>
        <div className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--mu)]">Saved Lab Notes</div>
          <div className="text-3xl font-bold font-mono-num text-[var(--ac)] mt-1">
            {notesCount} {notesCount === 1 ? 'entry' : 'entries'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {SUBJECTS.map((topic) => {
          const st = subjectStats[topic] || { count: 0, done: 0 };
          const total = st.count * 3;
          const pct = total ? Math.round((st.done / total) * 100) : 0;
          const color = SUBJECT_COLORS[topic] || 'var(--ac)';
          return (
            <button
              key={topic}
              type="button"
              onClick={() => onSelectSubjectInExplore(topic)}
              className="group text-left bg-[var(--sf)] border border-[var(--ln)] hover:border-[var(--ac)] rounded-xl p-4 space-y-2.5 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 font-bold text-sm text-[var(--ink)] min-w-0">
                  <SubjectBadge topic={topic} size={16} showFrame />
                  <span className="truncate">{topic}</span>
                </span>
                <span className="font-mono-num text-xs text-[var(--mu)] shrink-0">{st.count} labs</span>
              </div>
              <div className="w-full h-1.5 bg-[var(--gr)] rounded-full overflow-hidden">
                <div className="h-full transition-all duration-300" style={{ width: `${pct}%`, backgroundColor: color }} />
              </div>
              <div className="flex justify-between text-xs font-mono-num text-[var(--mu)]">
                <span>
                  {st.done}/{total} tasks
                </span>
                <span>{pct}%</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MasteryView;
