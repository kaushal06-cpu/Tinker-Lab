import React from 'react';
import { ImagePlus, Mic, MicOff, Send, Square, X } from 'lucide-react';
import type { ImageAttachment } from '../../utils/mediaCapture';

interface TutorComposerProps {
  input: string;
  attachment: ImageAttachment | null;
  streaming: boolean;
  listening: boolean;
  transcribing: boolean;
  voiceLevel: number;
  recordSecs: number;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onChangeInput: (val: string) => void;
  onPaste: (e: React.ClipboardEvent<HTMLTextAreaElement>) => void;
  onSend: (text: string) => void;
  onStopStream: () => void;
  onClearAttachment: () => void;
  onSelectImageFile: (file: File | undefined) => void;
  onToggleMic: () => void;
  onStopMic: () => void;
}

export const TutorComposer: React.FC<TutorComposerProps> = ({
  input,
  attachment,
  streaming,
  listening,
  transcribing,
  voiceLevel,
  recordSecs,
  inputRef,
  fileInputRef,
  onChangeInput,
  onPaste,
  onSend,
  onStopStream,
  onClearAttachment,
  onSelectImageFile,
  onToggleMic,
  onStopMic,
}) => (
  <form
    onSubmit={(e) => {
      e.preventDefault();
      onSend(input);
    }}
    className="p-3 border-t border-[var(--ln)] bg-[var(--sf)] shrink-0 space-y-2"
  >
    {attachment && (
      <div className="flex items-center gap-2 p-2 rounded-lg border border-[var(--ln)] bg-[var(--bg)]">
        <img
          src={attachment.previewUrl}
          alt="Attached image preview"
          className="w-11 h-11 rounded object-cover border border-[var(--ln)] shrink-0"
        />
        <span className="text-xs text-[var(--ink)] font-medium flex-1 truncate">
          Image attached — ask anything about it
        </span>
        <button
          type="button"
          onClick={onClearAttachment}
          aria-label="Remove attached image"
          className="p-1 rounded hover:bg-[var(--sf-muted)] text-[var(--mu)] hover:text-[var(--ink)] cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    )}

    <input
      ref={fileInputRef}
      type="file"
      aria-label="Upload homework or problem image"
      accept="image/png,image/jpeg,image/webp,image/gif"
      className="hidden"
      onChange={(e) => {
        const file = e.target.files?.[0];
        if (file) onSelectImageFile(file);
        e.target.value = '';
      }}
    />

    {(listening || transcribing) && (
      <div
        role="status"
        aria-live="polite"
        className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-[var(--ac)]/35 bg-[var(--ac)]/5 text-xs"
      >
        <div className="flex items-center gap-2 min-w-0">
          {listening ? (
            <div className="flex items-end gap-0.5 h-4 shrink-0" aria-hidden="true">
              {[0.35, 0.7, 1, 0.65, 0.4].map((scale, bi) => {
                const h = Math.max(22, Math.min(100, Math.round(voiceLevel * scale + (bi % 2) * 18)));
                return (
                  <span
                    key={bi}
                    style={{ height: `${h}%` }}
                    className="w-1 rounded-full bg-[var(--no)] transition-all duration-75"
                  />
                );
              })}
            </div>
          ) : (
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--ac)] animate-pulse shrink-0" aria-hidden="true" />
          )}
          <span className="font-semibold text-[var(--ink)] truncate">
            {listening
              ? `Listening (${Math.floor(recordSecs / 60)}:${String(recordSecs % 60).padStart(2, '0')}) — clear or rough speech welcome`
              : 'Understanding your voice…'}
          </span>
        </div>
        {listening && (
          <button
            type="button"
            onClick={onStopMic}
            className="px-2 py-1 rounded-md bg-[var(--no)] text-white font-semibold text-[11px] shrink-0 cursor-pointer"
          >
            Done
          </button>
        )}
      </div>
    )}

    <div className="flex items-end gap-1.5">
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={streaming || transcribing}
        title="Attach image or homework screenshot"
        aria-label="Attach image"
        className="p-2.5 rounded-xl border border-[var(--ln)] bg-[var(--bg)] hover:border-[var(--ac)] text-[var(--mu)] hover:text-[var(--ink)] disabled:opacity-40 cursor-pointer shrink-0"
      >
        <ImagePlus className="w-4 h-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        aria-pressed={listening}
        onClick={onToggleMic}
        disabled={streaming || transcribing}
        title={listening ? 'Stop recording and transcribe' : 'Speak clearly or roughly — voice input'}
        aria-label={listening ? 'Stop voice input' : 'Voice input'}
        className={`p-2.5 rounded-xl border cursor-pointer shrink-0 transition-colors disabled:opacity-40 ${
          listening
            ? 'border-[var(--no)] bg-[var(--no)]/15 text-[var(--no)] animate-pulse'
            : 'border-[var(--ln)] bg-[var(--bg)] hover:border-[var(--ac)] text-[var(--mu)] hover:text-[var(--ink)]'
        }`}
      >
        {listening ? <MicOff className="w-4 h-4" aria-hidden="true" /> : <Mic className="w-4 h-4" aria-hidden="true" />}
      </button>

      <textarea
        ref={inputRef}
        rows={1}
        value={input}
        onChange={(e) => onChangeInput(e.target.value)}
        onPaste={onPaste}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            onSend(input);
          }
        }}
        placeholder={
          listening
            ? 'Listening… tap Done when finished'
            : transcribing
              ? 'Transcribing speech…'
              : 'Ask any question…'
        }
        aria-label="Ask AI Lab Tutor any question"
        className="flex-1 min-h-[42px] max-h-28 px-3 py-2.5 text-sm rounded-xl border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] placeholder:text-[var(--mu)] focus:outline-none focus:border-[var(--ac)] resize-none"
      />

      {streaming ? (
        <button
          type="button"
          onClick={onStopStream}
          aria-label="Stop generating"
          className="px-3.5 py-2.5 rounded-xl bg-[var(--ink)] text-[var(--bg)] font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
          <span>Stop</span>
        </button>
      ) : (
        <button
          type="submit"
          disabled={!input.trim() && !attachment}
          aria-label="Send question"
          className="px-3.5 py-2.5 rounded-xl bg-[var(--ac)] text-[var(--onac)] font-semibold text-xs inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer shrink-0"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Send</span>
        </button>
      )}
    </div>
  </form>
);
