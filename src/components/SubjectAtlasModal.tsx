import React, { useEffect, useMemo, useState } from 'react';
import { LayoutGrid, Search, X } from 'lucide-react';
import type { SimDef } from '../types/sim';
import { SUBJECT_COLORS, SUBJECTS } from '../data/simsRegistry';
import { SubjectBadge } from './SubjectBadge';

interface SubjectAtlasModalProps {
  open: boolean;
  onClose: () => void;
  sims: SimDef[];
  doneMap: Record<string, boolean>;
  onSelectSubject: (topic: string) => void;
}

export const SubjectAtlasModal: React.FC<SubjectAtlasModalProps> = ({
  open,
  onClose,
  sims,
  doneMap,
  onSelectSubject,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [open, onClose]);

  const byTopic = useMemo(() => {
    const map: Record<string, { items: SimDef[]; done: number }> = {};
    for (const s of sims) {
      if (!map[s.topic]) map[s.topic] = { items: [], done: 0 };
      map[s.topic].items.push(s);
      map[s.topic].done +=
        (doneMap[`${s.id}:p`] ? 1 : 0) +
        (doneMap[`${s.id}:goal`] ? 1 : 0) +
        (doneMap[`${s.id}:q`] ? 1 : 0);
    }
    return map;
  }, [sims, doneMap]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const visibleSubjects = SUBJECTS.filter((topic) => {
    if (!q) return true;
    if (topic.toLowerCase().includes(q)) return true;
    const entry = byTopic[topic];
    return entry ? entry.items.some((s) => s.name.toLowerCase().includes(q)) : false;
  });

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Visual Subject Atlas"
      onClick={onClose}
    >
      <div
        data-testid="subject-atlas-modal"
        className="w-full max-w-5xl max-h-[86vh] bg-[var(--sf)] border border-[var(--ln)] rounded-xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[var(--ln)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--ink)] flex items-center gap-2">
              <LayoutGrid className="w-5 h-5 text-[var(--ac)]" aria-hidden="true" />
              Visual Subject Atlas ({SUBJECTS.length} Disciplines · {sims.length} Labs)
            </h2>
            <p className="text-xs sm:text-sm text-[var(--mu)] mt-0.5">
              Select any scientific or engineering discipline below to open its interactive simulations immediately.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-[var(--mu)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter subjects…"
                aria-label="Filter subjects in Atlas"
                className="pl-8 pr-3 py-1.5 text-xs sm:text-sm rounded-md border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] placeholder:text-[var(--mu)] focus:outline-none focus:border-[var(--ac)]"
              />
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Subject Atlas"
              className="p-1.5 rounded-md border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-[var(--bg)]/50">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {visibleSubjects.map((topic) => {
              const entry = byTopic[topic] || { items: [], done: 0 };
              const items = entry.items;
              const total = items.length * 3;
              const pct = total ? Math.round((entry.done / total) * 100) : 0;
              const color = SUBJECT_COLORS[topic] || 'var(--ac)';
              return (
                <button
                  key={topic}
                  type="button"
                  data-testid={`atlas-subject-${topic}`}
                  onClick={() => onSelectSubject(topic)}
                  className="group text-left bg-[var(--sf)] border border-[var(--ln)] hover:border-[var(--ac)] rounded-xl p-3.5 space-y-2.5 transition-all cursor-pointer shadow-2xs hover:shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2.5 font-bold text-sm text-[var(--ink)] min-w-0">
                      <SubjectBadge topic={topic} size={18} showFrame />
                      <span className="truncate">{topic}</span>
                    </span>
                    <span className="font-mono-num text-xs text-[var(--mu)] shrink-0">{items.length} labs</span>
                  </div>
                  <div className="text-[11px] text-[var(--mu)] truncate">
                    {items.slice(0, 2).map((s) => s.name).join(' · ')}
                  </div>
                  <div className="w-full h-1.5 bg-[var(--gr)] rounded-full overflow-hidden">
                    <div className="h-full transition-all duration-300" style={{ width: `${pct}%`, backgroundColor: color }} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubjectAtlasModal;
