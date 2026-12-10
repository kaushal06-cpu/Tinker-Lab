import React, { useMemo } from 'react';
import { CheckCircle2, Flame, LayoutGrid, Search, Star } from 'lucide-react';
import type { Difficulty, SimDef } from '../types/sim';
import { SUBJECTS } from '../data/simsRegistry';
import { SubjectBadge } from './SubjectBadge';

interface LibrarySidebarProps {
  sims: SimDef[];
  currentId: string;
  onSelectSim: (id: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  subjectFilter: string;
  onSubjectFilterChange: (topic: string) => void;
  levelFilter: Difficulty | '';
  onLevelFilterChange: (lvl: Difficulty | '') => void;
  favourites: Record<string, boolean>;
  onToggleFavourite: (id: string) => void;
  doneMap: Record<string, boolean>;
  streakDays: number;
  todayCount: number;
  dailyGoal: number;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onOpenAtlas: () => void;
  inDrawer?: boolean;
}

export const LibrarySidebar: React.FC<LibrarySidebarProps> = ({
  sims,
  currentId,
  onSelectSim,
  searchQuery,
  onSearchChange,
  subjectFilter,
  onSubjectFilterChange,
  levelFilter,
  onLevelFilterChange,
  favourites,
  onToggleFavourite,
  doneMap,
  streakDays,
  todayCount,
  dailyGoal,
  searchInputRef,
  onOpenAtlas,
  inDrawer = false,
}) => {
  const totalTasks = sims.length * 3;
  const completedTasks = useMemo(
    () => Object.values(doneMap).filter(Boolean).length,
    [doneMap]
  );
  const favCount = useMemo(
    () => Object.values(favourites).filter(Boolean).length,
    [favourites]
  );
  const pct = totalTasks ? Math.min(100, Math.round((completedTasks / totalTasks) * 100)) : 0;

  const topicCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of sims) {
      counts[s.topic] = (counts[s.topic] || 0) + 1;
    }
    return counts;
  }, [sims]);

  const grouped = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    const out: Record<string, SimDef[]> = {};
    for (const s of sims) {
      if (qLower && !(s.name + ' ' + s.topic + ' ' + s.blurb).toLowerCase().includes(qLower)) {
        continue;
      }
      if (levelFilter && s.lvl !== levelFilter) continue;
      if (subjectFilter === '★') {
        if (!favourites[s.id]) continue;
      } else if (subjectFilter && s.topic !== subjectFilter) {
        continue;
      }
      if (!out[s.topic]) out[s.topic] = [];
      out[s.topic].push(s);
    }
    return out;
  }, [sims, searchQuery, levelFilter, subjectFilter, favourites]);

  const levels: Array<{ val: Difficulty | ''; label: string }> = [
    { val: '', label: 'All levels' },
    { val: 'Beginner', label: 'Beginner' },
    { val: 'Intermediate', label: 'Intermediate' },
    { val: 'Advanced', label: 'Advanced' },
  ];

  return (
    <aside
      aria-label="Experiment Library"
      className={
        inDrawer
          ? 'bg-[var(--sf)] flex flex-col flex-1 min-h-0 overflow-hidden'
          : 'bg-[var(--sf)] border border-[var(--ln)] rounded-xl flex flex-col overflow-hidden lg:sticky lg:top-[72px] lg:max-h-[calc(100vh-88px)]'
      }
    >
      <div className="p-3.5 border-b border-[var(--ln)] bg-[var(--sf-muted)]/40 space-y-2 shrink-0">
        <div className="flex items-center justify-between text-xs font-semibold text-[var(--ink)]">
          <span className="font-mono-num">
            {completedTasks} / {totalTasks} tasks ({pct}%)
          </span>
          <span className="flex items-center gap-1 text-[var(--am)] font-mono-num">
            <Flame className="w-3.5 h-3.5" aria-hidden="true" />
            {streakDays}d · {Math.min(todayCount, dailyGoal)}/{dailyGoal} today
          </span>
        </div>
        <div
          className="w-full h-1.5 bg-[var(--gr)] rounded-full overflow-hidden"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall curriculum completion"
        >
          <div className="h-full bg-[var(--ok)] transition-all duration-300" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="p-3 border-b border-[var(--ln)] space-y-2.5 shrink-0">
        <div className="relative">
          <Search
            className="w-4 h-4 text-[var(--mu)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={`Search ${sims.length} labs… (press /)`}
            aria-label="Search simulations"
            className="w-full pl-8 pr-3 py-1.5 text-sm rounded-md border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] placeholder:text-[var(--mu)] focus:outline-none focus:border-[var(--ac)]"
          />
        </div>

        <div className="grid grid-cols-1 gap-2">
          <div className="flex items-center gap-1.5">
            <select
              value={subjectFilter}
              onChange={(e) => onSubjectFilterChange(e.target.value)}
              aria-label="Filter by subject"
              className="flex-1 min-w-0 px-2.5 py-1.5 text-sm font-medium rounded-md border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] focus:outline-none focus:border-[var(--ac)]"
            >
              <option value="">All {SUBJECTS.length} Subjects ({sims.length})</option>
              <option value="★">★ Favourites ({favCount})</option>
              {SUBJECTS.map((topic) => (
                <option key={topic} value={topic}>
                  {topic} ({topicCounts[topic] || 0})
                </option>
              ))}
            </select>
            <button
              type="button"
              data-testid="open-atlas-btn"
              onClick={onOpenAtlas}
              title={`Browse all ${SUBJECTS.length} subjects in Visual Atlas`}
              aria-label="Open Visual Subject Atlas"
              className="px-2.5 py-1.5 text-xs font-semibold rounded-md border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)] flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[var(--ac)]" aria-hidden="true" />
              <span>Atlas</span>
            </button>
          </div>

          <div className="grid grid-cols-4 gap-1" role="group" aria-label="Filter by difficulty level">
            {levels.map((lv) => {
              const active = levelFilter === lv.val;
              return (
                <button
                  key={lv.label}
                  type="button"
                  data-testid={`level-btn-${lv.val || 'all'}`}
                  aria-pressed={active}
                  onClick={() => onLevelFilterChange(lv.val)}
                  className={`py-1 px-1 text-[11px] font-semibold rounded border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--ink)] text-[var(--sf)] border-[var(--ink)] shadow-xs'
                      : 'bg-[var(--bg)] text-[var(--mu)] border-[var(--ln)] hover:text-[var(--ink)]'
                  }`}
                >
                  {lv.label === 'All levels' ? 'All' : lv.label.slice(0, 5)}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className={`flex-1 overflow-y-auto p-2.5 space-y-4 ${inDrawer ? 'min-h-0' : 'max-h-[380px] lg:max-h-none'}`}>
        {Object.keys(grouped).length === 0 ? (
          <p className="text-sm text-[var(--mu)] text-center py-8 px-3">
            No matching simulations found. Clear search or filters to browse all {sims.length} labs.
          </p>
        ) : (
          Object.entries(grouped).map(([topic, items]) => (
            <div key={topic}>
              <div className="flex items-center justify-between px-2 pb-1.5 mb-1 border-b border-[var(--ln)]">
                <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--ink)] min-w-0">
                  <SubjectBadge topic={topic} size={14} showFrame />
                  <span className="truncate">{topic}</span>
                </span>
                <span className="text-[11px] font-mono-num text-[var(--mu)] shrink-0">{items.length}</span>
              </div>
              <div className="space-y-1">
                {items.map((sim) => {
                  const isCurrent = sim.id === currentId;
                  const doneCount =
                    (doneMap[`${sim.id}:p`] ? 1 : 0) +
                    (doneMap[`${sim.id}:goal`] ? 1 : 0) +
                    (doneMap[`${sim.id}:q`] ? 1 : 0);
                  const isFav = Boolean(favourites[sim.id]);
                  return (
                    <div
                      key={sim.id}
                      className={`flex items-stretch rounded-lg border transition-colors ${
                        isCurrent
                          ? 'bg-[var(--sf-muted)] border-[var(--ac)]'
                          : 'bg-transparent border-transparent hover:bg-[var(--sf-muted)]/60 hover:border-[var(--ln)]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectSim(sim.id)}
                        aria-current={isCurrent ? 'page' : undefined}
                        className="flex-1 text-left px-2.5 py-2 min-w-0 cursor-pointer"
                      >
                        <div className="text-sm font-semibold text-[var(--ink)] truncate">{sim.name}</div>
                        <div className="flex items-center gap-2 text-[11px] text-[var(--mu)] mt-0.5 font-mono-num">
                          <span>{sim.lvl}</span>
                          <span>·</span>
                          <span className={doneCount === 3 ? 'text-[var(--ok)] font-semibold flex items-center gap-0.5' : ''}>
                            {doneCount === 3 && <CheckCircle2 className="w-3 h-3 inline" aria-hidden="true" />}
                            {doneCount}/3
                          </span>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleFavourite(sim.id)}
                        aria-pressed={isFav}
                        aria-label={isFav ? `Unfavourite ${sim.name}` : `Favourite ${sim.name}`}
                        className="px-2 flex items-center justify-center text-[var(--mu)] hover:text-[var(--am)] cursor-pointer"
                      >
                        <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-[var(--am)] text-[var(--am)]' : ''}`} aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </aside>
  );
};
