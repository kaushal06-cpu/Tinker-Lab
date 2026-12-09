import React, { useState } from 'react';
import { GraduationCap, Copy, Check, ExternalLink } from 'lucide-react';
import type { SimDef } from '../types/sim';

interface TeacherPanelProps {
  sims: SimDef[];
  currentSimId: string;
  onPreviewAssignment: (simId: string, note: string) => void;
}

export const TeacherPanel: React.FC<TeacherPanelProps> = ({ sims, currentSimId, onPreviewAssignment }) => {
  const [selectedId, setSelectedId] = useState(currentSimId);
  const [note, setNote] = useState('Experiment with the variables, pin Snapshot A & B, and explain your finding in Lab Notes.');
  const [autoStart, setAutoStart] = useState(false);
  const [copied, setCopied] = useState(false);

  const selectedSim = sims.find((s) => s.id === selectedId) || sims[0];

  const shareUrl = (() => {
    if (typeof window === 'undefined') return '';
    const u = new URL(window.location.href);
    u.search = '';
    u.searchParams.set('sim', selectedSim.id);
    if (note.trim()) u.searchParams.set('a', note.trim());
    if (autoStart) u.searchParams.set('autostart', '1');
    return u.toString();
  })();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-5">
        <h1 className="text-2xl font-bold text-[var(--ink)] flex items-center gap-2.5">
          <GraduationCap className="w-6 h-6 text-[var(--ac)]" />
          Teacher Assignment Studio
        </h1>
        <p className="text-sm text-[var(--mu)] mt-1">
          Choose any of the {sims.length} labs, attach a custom prompt, and generate a direct classroom link.
        </p>
      </div>

      <div className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-5 space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="teacher-sim" className="block text-sm font-semibold text-[var(--ink)]">
            Simulation Lab
          </label>
          <select
            id="teacher-sim"
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)]"
          >
            {sims.map((s) => (
              <option key={s.id} value={s.id}>
                [{s.topic}] {s.name} ({s.lvl})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="teacher-note" className="block text-sm font-semibold text-[var(--ink)]">
            Instructions shown to student
          </label>
          <textarea
            id="teacher-note"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full p-3 text-sm rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)]"
          />
        </div>

        <label className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink)] cursor-pointer">
          <input
            type="checkbox"
            checked={autoStart}
            onChange={(e) => setAutoStart(e.target.checked)}
            className="w-4 h-4 accent-[var(--ac)]"
          />
          <span>Auto-open straight into the assigned simulation</span>
        </label>

        <div className="p-3 rounded-lg border border-[var(--ln)] bg-[var(--bg)] space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--mu)]">Shareable Assignment URL</div>
          <div className="font-mono-num text-xs text-[var(--ink)] break-all">{shareUrl}</div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="px-4 py-2 rounded-lg bg-[var(--ac)] text-[var(--onac)] text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied link' : 'Copy link'}</span>
          </button>

          <button
            type="button"
            onClick={() => onPreviewAssignment(selectedSim.id, note)}
            className="px-4 py-2 rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] text-sm font-semibold flex items-center gap-1.5 hover:border-[var(--ac)] cursor-pointer"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Preview as student</span>
          </button>
        </div>
      </div>
    </div>
  );
};
