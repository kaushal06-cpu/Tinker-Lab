import type { SimDef, SnapshotRecord } from '../types/sim';
import { f } from './canvasHelpers';

/**
 * Builds the plain-text export of all user-authored lab notes across simulations.
 */
export function buildNotesExportText(
  sims: readonly SimDef[],
  notesMap: Record<string, string>,
  timestamp = new Date().toLocaleString()
): string {
  const entries = sims
    .filter((s) => (notesMap[s.id] || '').trim().length > 0)
    .map((s) => `## ${s.name} (${s.topic} · ${s.lvl})\n${notesMap[s.id].trim()}\n`);

  return entries.length > 0
    ? `# Tinker Lab Notes\nExported ${timestamp}\n\n${entries.join('\n')}`
    : `# Tinker Lab Notes\nNo personal lab notes saved yet. Write observations in any simulation's Lab Notes box first!`;
}

/**
 * Builds a structured Markdown lab report for the active experiment, including optional A/B snapshots.
 */
export function buildLabReportMarkdown(params: {
  sim: SimDef;
  vals: Record<string, any>;
  calc: Record<string, any>;
  formulaStr: string;
  userNote: string;
  snapA?: SnapshotRecord | null;
  snapB?: SnapshotRecord | null;
  timestamp?: string;
}): string {
  const { sim, vals, calc, formulaStr, userNote, snapA, snapB, timestamp = new Date().toLocaleString() } = params;
  const [mLbl, mVal, mUnit] = sim.main(calc);
  const reads = sim.read(calc);
  const goalOk = sim.goal.ok(vals, calc);

  const lines: string[] = [
    `# Tinker Lab Report — ${sim.name}`,
    `- **Subject**: ${sim.topic} (${sim.lvl})`,
    `- **Generated**: ${timestamp}`,
    `- **Goal**: ${sim.goal.text} (${goalOk ? 'Achieved ✓' : 'In progress'})`,
    `- **Live Equation**: \`${formulaStr}\``,
    '',
    '## Current Experiment Configuration',
    ...sim.vars.map(([k, lbl, , , , , unit]) => `- **${lbl}**: ${vals[k]}${unit ? ' ' + unit : ''}`),
    `- **Primary Metric (${mLbl})**: ${f(mVal, 2)} ${mUnit}`.trim(),
    ...reads.map(([rl, rv]) => `- **${rl}**: ${rv}`),
    '',
  ];

  if (snapA || snapB) {
    lines.push(
      '## Snapshot A/B Experiment Comparison',
      '| Metric / Parameter | Snapshot A | Snapshot B |',
      '|---|---|---|'
    );
    reads.forEach(([lbl]) => {
      const aVal = snapA?.readouts.find(([l]) => l === lbl)?.[1] ?? '—';
      const bVal = snapB?.readouts.find(([l]) => l === lbl)?.[1] ?? '—';
      lines.push(`| ${lbl} | ${aVal} | ${bVal} |`);
    });
    sim.vars.forEach(([, lbl]) => {
      lines.push(`| ${lbl} | ${snapA?.vars[lbl] ?? '—'} | ${snapB?.vars[lbl] ?? '—'} |`);
    });
    lines.push('');
  }

  lines.push('## Observations & Lab Notes', userNote.trim() || '_No personal observations entered yet._', '');
  return lines.join('\n');
}

/**
 * Triggers a client-side file download from an in-memory string.
 */
export function downloadTextFile(filename: string, content: string, mimeType = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
