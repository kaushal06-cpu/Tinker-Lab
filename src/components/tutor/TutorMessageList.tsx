import React from 'react';
import {
  AlertCircle,
  BookmarkPlus,
  Check,
  Copy,
  ExternalLink,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GroundingSource, TutorMessage } from '../LabAssistant';
import { MarkdownBlockRenderer } from './MarkdownRenderer';

const TutorEmblem: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v16H6.5A2.5 2.5 0 0 0 4 21.5z" />
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H19" />
    <path d="M9 8h6" />
    <path d="M9 12h4" />
  </svg>
);

export function isSafeHttpLink(uri: string): boolean {
  return /^https?:\/\//i.test(uri.trim());
}

interface TutorMessageListProps {
  scrollRef: React.RefObject<HTMLDivElement | null>;
  messages: TutorMessage[];
  streaming: boolean;
  error: string | null;
  simName: string;
  personaLabel: string;
  starterPrompts: string[];
  followUpSuggestions: string[];
  copiedIdx: number | null;
  savedIdx: number | null;
  speakingIdx: number | null;
  hasSpeechSynthesis: boolean;
  hasLabNotes: boolean;
  onSend: (q: string) => void;
  onCopy: (text: string, idx: number) => void;
  onToggleSpeak: (text: string, idx: number) => void;
  onRegenerate: () => void;
  onSaveToNotes: (text: string, idx: number) => void;
}

export const TutorMessageList: React.FC<TutorMessageListProps> = ({
  scrollRef,
  messages,
  streaming,
  error,
  simName,
  personaLabel,
  starterPrompts,
  followUpSuggestions,
  copiedIdx,
  savedIdx,
  speakingIdx,
  hasSpeechSynthesis,
  hasLabNotes,
  onSend,
  onCopy,
  onToggleSpeak,
  onRegenerate,
  onSaveToNotes,
}) => (
  <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-[var(--bg)]/50">
    {messages.length === 0 ? (
      <div className="space-y-4 pt-1">
        <div className="p-4 rounded-xl border border-[var(--ln)] bg-[var(--sf)] space-y-1.5">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--ac)]">
            Ask anything · Full STEM &amp; general mentor
          </div>
          <p className="text-xs sm:text-sm text-[var(--ink)] leading-relaxed">
            Ask any question — homework math, coding bugs, general science, history, or{' '}
            <strong>{simName}</strong>. You can also paste or attach an image of any problem or speak via mic.
          </p>
        </div>

        <div className="space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--mu)]">
            Quick starters ({personaLabel})
          </div>
          {starterPrompts.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => onSend(q)}
              className="w-full text-left px-3.5 py-2.5 rounded-xl border border-[var(--ln)] bg-[var(--sf)] text-xs sm:text-[13px] font-medium text-[var(--ink)] hover:border-[var(--ac)] hover:bg-[var(--sf-muted)]/35 transition-colors cursor-pointer flex items-center justify-between gap-2"
            >
              <span>{q}</span>
              <span className="text-[var(--ac)] font-mono-num text-xs shrink-0" aria-hidden="true">
                →
              </span>
            </button>
          ))}
        </div>
      </div>
    ) : (
      <>
        {messages.map((m, i) => {
          const isLastModel = m.role === 'model' && i === messages.length - 1;
          return (
            <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
              {m.role === 'user' ? (
                <div className="max-w-[85%] space-y-1.5 flex flex-col items-end">
                  {m.imagePreview && (
                    <img
                      src={m.imagePreview}
                      alt="Uploaded study visual"
                      className="max-h-44 rounded-xl border border-[var(--ln)] object-contain bg-[var(--sf)]"
                    />
                  )}
                  <div className="px-4 py-2.5 rounded-2xl rounded-br-sm bg-[var(--ink)] text-[var(--bg)] text-xs sm:text-sm font-medium leading-relaxed shadow-xs">
                    {m.text}
                  </div>
                </div>
              ) : (
                <div className="w-full flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-md bg-[#18181B] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <TutorEmblem className="w-3.5 h-3.5" />
                  </span>
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="p-3.5 rounded-2xl rounded-tl-sm bg-[var(--sf)] border border-[var(--ln)] shadow-2xs">
                      <MarkdownBlockRenderer text={m.text} streaming={streaming && isLastModel} />

                      {m.sources && m.sources.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-[var(--ln)] flex flex-wrap gap-1.5">
                          {(m.sources as GroundingSource[])
                            .filter((src) => isSafeHttpLink(src.uri))
                            .map((src) => (
                              <a
                                key={src.uri}
                                href={src.uri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[var(--ln)] bg-[var(--bg)] hover:border-[var(--ac)] text-[11px] font-medium text-[var(--ac)] max-w-[220px] truncate"
                              >
                                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                                <span className="truncate">{src.title}</span>
                              </a>
                            ))}
                        </div>
                      )}
                    </div>

                    {!(streaming && isLastModel) && m.text.trim().length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pl-1">
                        <button
                          type="button"
                          onClick={() => onCopy(m.text, i)}
                          className="px-2 py-1 rounded-md border border-[var(--ln)] bg-[var(--sf)] text-[11px] font-semibold text-[var(--mu)] hover:text-[var(--ink)] inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiedIdx === i ? (
                            <Check className="w-3 h-3 text-[var(--ok)]" aria-hidden="true" />
                          ) : (
                            <Copy className="w-3 h-3" aria-hidden="true" />
                          )}
                          {copiedIdx === i ? 'Copied' : 'Copy'}
                        </button>
                        {hasSpeechSynthesis && (
                          <button
                            type="button"
                            aria-pressed={speakingIdx === i}
                            onClick={() => onToggleSpeak(m.text, i)}
                            className="px-2 py-1 rounded-md border border-[var(--ln)] bg-[var(--sf)] text-[11px] font-semibold text-[var(--mu)] hover:text-[var(--ink)] inline-flex items-center gap-1 cursor-pointer"
                          >
                            {speakingIdx === i ? (
                              <VolumeX className="w-3 h-3 text-[var(--no)]" aria-hidden="true" />
                            ) : (
                              <Volume2 className="w-3 h-3" aria-hidden="true" />
                            )}
                            {speakingIdx === i ? 'Stop' : 'Listen'}
                          </button>
                        )}
                        {isLastModel && (
                          <button
                            type="button"
                            onClick={onRegenerate}
                            className="px-2 py-1 rounded-md border border-[var(--ln)] bg-[var(--sf)] text-[11px] font-semibold text-[var(--mu)] hover:text-[var(--ink)] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" aria-hidden="true" />
                            Regenerate
                          </button>
                        )}
                        {hasLabNotes && (
                          <button
                            type="button"
                            onClick={() => onSaveToNotes(m.text, i)}
                            className="px-2 py-1 rounded-md border border-[var(--ln)] bg-[var(--sf)] text-[11px] font-semibold text-[var(--ink)] hover:border-[var(--ac)] inline-flex items-center gap-1 cursor-pointer"
                          >
                            {savedIdx === i ? (
                              <Check className="w-3 h-3 text-[var(--ok)]" aria-hidden="true" />
                            ) : (
                              <BookmarkPlus className="w-3 h-3 text-[var(--ac)]" aria-hidden="true" />
                            )}
                            {savedIdx === i ? 'Saved' : 'Save to Notes'}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {!streaming && messages[messages.length - 1]?.role === 'model' && (
          <div className="pt-1 flex flex-wrap gap-1.5">
            {followUpSuggestions.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => onSend(chip)}
                className="text-left px-2.5 py-1.5 rounded-lg border border-[var(--ln)] bg-[var(--sf)] hover:border-[var(--ac)] text-[11.5px] font-medium text-[var(--ink)] cursor-pointer transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>
        )}
      </>
    )}

    {error && (
      <div
        role="alert"
        className="p-3 rounded-lg border border-[var(--no)]/40 bg-[var(--no)]/10 text-xs text-[var(--no)] flex items-start justify-between gap-2"
      >
        <div className="flex items-start gap-2 min-w-0">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span className="break-words">{error}</span>
        </div>
        {messages.some((m) => m.role === 'user') && !streaming && (
          <button
            type="button"
            onClick={onRegenerate}
            className="px-2 py-1 rounded border border-[var(--no)]/40 bg-[var(--sf)] text-[var(--ink)] font-semibold shrink-0 cursor-pointer hover:border-[var(--ink)]"
          >
            Retry
          </button>
        )}
      </div>
    )}
  </div>
);
