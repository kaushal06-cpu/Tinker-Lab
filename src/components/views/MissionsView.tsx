import React from 'react';
import { ArrowRight, CheckCircle2, Trophy } from 'lucide-react';
import { MISSIONS } from '../../data/missions';
import { SIM_BY_ID, SUBJECTS } from '../../data/simsRegistry';
import { SubjectBadge } from '../SubjectBadge';

interface MissionsViewProps {
  doneMap: Record<string, boolean>;
  onOpenSim: (id: string) => void;
}

export const MissionsView: React.FC<MissionsViewProps> = ({ doneMap, onOpenSim }) => {
  return (
    <div className="space-y-5">
      <div className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-5">
        <h1 className="text-2xl font-bold text-[var(--ink)] flex items-center gap-2.5">
          <Trophy className="w-6 h-6 text-[var(--am)]" aria-hidden="true" />
          Guided Learning Missions
        </h1>
        <p className="text-sm text-[var(--mu)] mt-1">
          Curated 4-lab paths connecting core ideas across all {SUBJECTS.length} STEM, computing, photonics,
          thermodynamics, and data science tracks.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MISSIONS.map((m) => {
          const completedSteps = m.simIds.filter((id) => doneMap[`${id}:goal`]).length;
          return (
            <section
              key={m.id}
              className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-4 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h2 className="text-lg font-bold text-[var(--ink)]">{m.title}</h2>
                  <span className="font-mono-num text-xs font-bold text-[var(--ok)]">
                    {completedSteps}/{m.simIds.length} goals
                  </span>
                </div>
                <p className="text-sm text-[var(--mu)] mb-3">{m.summary}</p>
                <div className="space-y-1.5">
                  {m.simIds.map((id, idx) => {
                    const sim = SIM_BY_ID[id];
                    if (!sim) return null;
                    const goalDone = Boolean(doneMap[`${id}:goal`]);
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onOpenSim(id)}
                        className="w-full px-3 py-2 rounded-lg border border-[var(--ln)] bg-[var(--bg)] hover:border-[var(--ac)] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                      >
                        <div className="min-w-0 flex items-center gap-2">
                          <SubjectBadge topic={sim.topic} size={14} />
                          <span className="font-mono-num text-xs text-[var(--mu)]">{idx + 1}.</span>
                          <span className="text-sm font-semibold text-[var(--ink)] truncate">{sim.name}</span>
                        </div>
                        {goalDone ? (
                          <CheckCircle2 className="w-4 h-4 text-[var(--ok)] shrink-0" aria-label="Completed" />
                        ) : (
                          <ArrowRight className="w-4 h-4 text-[var(--mu)] shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div
                className="w-full h-1.5 bg-[var(--gr)] rounded-full overflow-hidden"
                role="progressbar"
                aria-valuenow={completedSteps}
                aria-valuemin={0}
                aria-valuemax={m.simIds.length}
                aria-label={`${m.title} progress`}
              >
                <div
                  className="h-full bg-[var(--ok)] transition-all duration-300"
                  style={{ width: `${(completedSteps / m.simIds.length) * 100}%` }}
                />
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};

export default MissionsView;
