import React from 'react';
import { ChevronDown, ChevronUp, GraduationCap, Maximize2, Minimize2, Plus, X } from 'lucide-react';
import type { SimDef } from '../../types/sim';
import { SubjectBadge } from '../SubjectBadge';

interface TutorHeaderProps {
  sim: SimDef;
  vals: Record<string, any>;
  formulaStr: string;
  hasMessages: boolean;
  wide: boolean;
  showContext: boolean;
  onNewChat: () => void;
  onToggleWide: () => void;
  onClose: () => void;
  onToggleContext: () => void;
}

export const TutorHeader: React.FC<TutorHeaderProps> = ({
  sim,
  vals,
  formulaStr,
  hasMessages,
  wide,
  showContext,
  onNewChat,
  onToggleWide,
  onClose,
  onToggleContext,
}) => (
  <>
    <div className="px-4 py-3 border-b border-[var(--ln)] bg-[var(--sf)] text-[var(--ink)] flex items-center justify-between gap-2 shrink-0">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="w-8 h-8 rounded-lg bg-[#18181B] text-white flex items-center justify-center shrink-0">
          <GraduationCap className="w-4 h-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="font-display font-bold text-sm sm:text-base tracking-tight truncate">
            Lab Mentor &amp; Study Tutor
          </h2>
          <p className="text-[11px] text-[var(--mu)] truncate">
            Ask any question · Photo, voice &amp; live lab help
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        {hasMessages && (
          <button
            type="button"
            onClick={onNewChat}
            title="New conversation"
            aria-label="New conversation"
            className="px-2 py-1.5 rounded-md border border-[var(--ln)] bg-[var(--bg)] hover:border-[var(--ac)] text-xs font-semibold text-[var(--ink)] inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">New</span>
          </button>
        )}
        <button
          type="button"
          onClick={onToggleWide}
          aria-pressed={wide}
          title={wide ? 'Narrow sidebar' : 'Expand study view'}
          aria-label={wide ? 'Narrow sidebar' : 'Expand study view'}
          className="hidden sm:flex p-1.5 rounded-md border border-[var(--ln)] bg-[var(--bg)] hover:border-[var(--ac)] text-[var(--ink)] cursor-pointer"
        >
          {wide ? <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" /> : <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />}
        </button>
        <button
          type="button"
          onClick={onClose}
          title="Close AI Tutor (Esc)"
          aria-label="Close Study Assistant"
          className="p-1.5 rounded-md border border-[var(--ln)] bg-[var(--bg)] hover:border-[var(--ac)] text-[var(--ink)] cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>

    <div className="border-b border-[var(--ln)] bg-[var(--bg)] px-4 py-2 shrink-0">
      <button
        type="button"
        aria-expanded={showContext}
        onClick={onToggleContext}
        className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
      >
        <span className="flex items-center gap-2 min-w-0">
          <SubjectBadge topic={sim.topic} size={15} />
          <span className="text-xs font-bold text-[var(--ink)] truncate">{sim.name}</span>
          <span className="text-[11px] font-mono-num text-[var(--mu)] hidden sm:inline">· {sim.topic}</span>
        </span>
        {showContext ? (
          <ChevronUp className="w-3.5 h-3.5 text-[var(--mu)] shrink-0" aria-hidden="true" />
        ) : (
          <ChevronDown className="w-3.5 h-3.5 text-[var(--mu)] shrink-0" aria-hidden="true" />
        )}
      </button>

      {showContext && (
        <div className="mt-1.5 pt-1.5 border-t border-[var(--ln)]/70 space-y-1">
          <div className="font-mono-num text-[11px] text-[var(--ac)] font-medium break-words">
            {formulaStr}
          </div>
          {sim.vars.length > 0 && (
            <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] font-mono-num text-[var(--mu)]">
              {sim.vars.map(([k, lbl, , , , , unit]) => (
                <span key={k}>
                  {lbl}:{' '}
                  <strong className="text-[var(--ink)]">
                    {vals[k]}
                    {unit ? ' ' + unit : ''}
                  </strong>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  </>
);
