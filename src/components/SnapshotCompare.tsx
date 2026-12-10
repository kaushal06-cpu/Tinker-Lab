import React from 'react';
import { Pin } from 'lucide-react';
import type { SimVarTuple, SnapshotRecord } from '../types/sim';

interface SnapshotCompareProps {
  snapA: SnapshotRecord | null;
  snapB: SnapshotRecord | null;
  readouts: Array<[string, string | number]>;
  vars: SimVarTuple[];
}

export const SnapshotCompare: React.FC<SnapshotCompareProps> = ({
  snapA,
  snapB,
  readouts,
  vars,
}) => {
  if (!snapA && !snapB) return null;

  return (
    <section
      className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-4"
      aria-label="Snapshot A and B experiment comparison"
    >
      <h3 className="text-sm font-bold text-[var(--ink)] mb-2.5 flex items-center gap-2">
        <Pin className="w-4 h-4 text-[var(--ac)]" aria-hidden="true" />
        Snapshot A/B Experiment Compare
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-xs sm:text-sm text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--ln)] text-[var(--mu)]">
              <th scope="col" className="py-1.5 pr-4 font-semibold">
                Metric / Variable
              </th>
              <th scope="col" className="py-1.5 px-4 font-semibold text-[var(--ac)]">
                Snapshot A
              </th>
              <th scope="col" className="py-1.5 pl-4 font-semibold text-[var(--am)]">
                Snapshot B
              </th>
            </tr>
          </thead>
          <tbody className="font-mono-num divide-y divide-[var(--ln)]/60">
            {readouts.map(([label]) => (
              <tr key={`r-${label}`}>
                <td className="py-1.5 pr-4 font-sans text-[var(--ink)] font-medium">{label}</td>
                <td className="py-1.5 px-4 text-[var(--ink)]">
                  {snapA?.readouts.find(([l]) => l === label)?.[1] ?? '—'}
                </td>
                <td className="py-1.5 pl-4 text-[var(--ink)]">
                  {snapB?.readouts.find(([l]) => l === label)?.[1] ?? '—'}
                </td>
              </tr>
            ))}
            {vars.map(([, label]) => (
              <tr key={`v-${label}`}>
                <td className="py-1.5 pr-4 font-sans text-[var(--mu)]">{label}</td>
                <td className="py-1.5 px-4 text-[var(--mu)]">{snapA?.vars[label] ?? '—'}</td>
                <td className="py-1.5 pl-4 text-[var(--mu)]">{snapB?.vars[label] ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
