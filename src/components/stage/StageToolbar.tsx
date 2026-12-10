import React from 'react';
import {
  Captions,
  HelpCircle,
  Maximize2,
  MessageSquare,
  Minimize2,
  ShieldCheck,
  Star,
  Type,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { SimDef } from '../../types/sim';
import type { StudioTheme } from '../../utils/storage';
import { SubjectBadge } from '../SubjectBadge';

interface StageToolbarProps {
  sim: SimDef;
  challengeMode: boolean;
  captionsEnabled: boolean;
  fullscreen: boolean;
  isFav: boolean;
  muted: boolean;
  fontScale: number;
  studioTheme: StudioTheme;
  onToggleChallengeMode: () => void;
  onOpenTutor: () => void;
  onToggleCaptions: () => void;
  onToggleFullscreen: () => void;
  onToggleFav: () => void;
  onToggleMute: () => void;
  onCycleFontScale: () => void;
  onSelectTheme: (t: StudioTheme) => void;
  onOpenHelp: () => void;
}

export const StageToolbar: React.FC<StageToolbarProps> = ({
  sim,
  challengeMode,
  captionsEnabled,
  fullscreen,
  isFav,
  muted,
  fontScale,
  studioTheme,
  onToggleChallengeMode,
  onOpenTutor,
  onToggleCaptions,
  onToggleFullscreen,
  onToggleFav,
  onToggleMute,
  onCycleFontScale,
  onSelectTheme,
  onOpenHelp,
}) => (
  <div className="px-4 sm:px-5 py-3.5 border-b border-[var(--ln)] flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--mu)] mb-1">
        <SubjectBadge topic={sim.topic} size={15} showFrame />
        <span>{sim.topic}</span>
        <span aria-hidden="true">·</span>
        <span>{sim.lvl}</span>
      </div>
      <h1 className="text-xl sm:text-2xl font-bold text-[var(--ink)] leading-tight">{sim.name}</h1>
      <p className="text-sm text-[var(--mu)] mt-1">{sim.blurb}</p>
    </div>

    <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
      <button
        type="button"
        data-testid="challenge-mode-btn"
        aria-pressed={challengeMode}
        onClick={onToggleChallengeMode}
        title="Predict outcomes before running simulations"
        className={`px-2.5 py-2 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
          challengeMode
            ? 'border-[var(--am)] bg-[var(--am)]/15 text-[var(--ink)] shadow-xs'
            : 'border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--am)]'
        }`}
      >
        <ShieldCheck
          className={`w-3.5 h-3.5 ${challengeMode ? 'text-[var(--am)]' : 'text-[var(--mu)]'}`}
          aria-hidden="true"
        />
        <span>Challenge{challengeMode ? ': ON' : ''}</span>
      </button>

      <button
        type="button"
        onClick={onOpenTutor}
        title="Ask Study Assistant about this lab"
        className="px-2.5 py-2 rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)] cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
      >
        <MessageSquare className="w-3.5 h-3.5 text-[var(--ac)]" aria-hidden="true" />
        <span className="hidden sm:inline">Ask Tutor</span>
      </button>

      <button
        type="button"
        data-testid="captions-toggle-btn"
        aria-pressed={captionsEnabled}
        onClick={onToggleCaptions}
        aria-label={captionsEnabled ? 'Hide live captions' : 'Show live captions'}
        title="Toggle live visual & audio captions (C)"
        className={`p-2 rounded-lg border cursor-pointer transition-colors ${
          captionsEnabled
            ? 'border-[var(--ac)] bg-[var(--ac)]/10 text-[var(--ac)]'
            : 'border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)]'
        }`}
      >
        <Captions className="w-4 h-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        aria-pressed={fullscreen}
        onClick={onToggleFullscreen}
        aria-label={fullscreen ? 'Exit fullscreen stage' : 'Fullscreen stage'}
        title={fullscreen ? 'Exit fullscreen' : 'Fullscreen stage'}
        className="p-2 rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)] cursor-pointer"
      >
        {fullscreen ? <Minimize2 className="w-4 h-4" aria-hidden="true" /> : <Maximize2 className="w-4 h-4" aria-hidden="true" />}
      </button>

      <button
        type="button"
        aria-pressed={isFav}
        onClick={onToggleFav}
        aria-label={isFav ? 'Remove from favourites' : 'Save to favourites'}
        title="Toggle favourite"
        className="p-2 rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)] cursor-pointer"
      >
        <Star className={`w-4 h-4 ${isFav ? 'fill-[var(--am)] text-[var(--am)]' : ''}`} aria-hidden="true" />
      </button>

      <button
        type="button"
        aria-pressed={muted}
        onClick={onToggleMute}
        aria-label={muted ? 'Unmute audio' : 'Mute audio'}
        title={muted ? 'Unmute audio' : 'Mute audio'}
        className="p-2 rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)] cursor-pointer"
      >
        {muted ? <VolumeX className="w-4 h-4 text-[var(--no)]" aria-hidden="true" /> : <Volume2 className="w-4 h-4" aria-hidden="true" />}
      </button>

      <button
        type="button"
        onClick={onCycleFontScale}
        aria-label={`Cycle text size (currently ${Math.round(fontScale * 100)}%)`}
        title={`Text size (${Math.round(fontScale * 100)}%)`}
        className="p-2 rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)] cursor-pointer flex items-center gap-0.5 text-xs font-semibold"
      >
        <Type className="w-3.5 h-3.5" aria-hidden="true" />
      </button>

      <div
        role="group"
        aria-label="Studio surface theme"
        className="flex items-center rounded-lg border border-[var(--ln)] bg-[var(--bg)] p-0.5 text-[11px] font-semibold"
      >
        {(
          [
            { id: 'paper', label: 'Paper' },
            { id: 'atelier', label: 'Atelier' },
            { id: 'blueprint', label: 'Blueprint' },
          ] as const
        ).map((opt) => {
          const active = studioTheme === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              data-testid={`theme-btn-${opt.id}`}
              onClick={() => onSelectTheme(opt.id)}
              className={`px-2 py-1 rounded transition-colors cursor-pointer whitespace-nowrap ${
                active ? 'bg-[var(--ac)] text-[var(--onac)] shadow-xs' : 'text-[var(--mu)] hover:text-[var(--ink)]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onOpenHelp}
        aria-label="Keyboard shortcuts and help"
        title="Shortcuts & guide (?)"
        className="p-2 rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)] cursor-pointer"
      >
        <HelpCircle className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  </div>
);
