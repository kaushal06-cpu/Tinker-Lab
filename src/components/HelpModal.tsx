import React, { useEffect } from 'react';
import { Keyboard } from 'lucide-react';

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [open, onClose]);

  if (!open) return null;

  const shortcuts: Array<[string, string]> = [
    ['R', 'Reset current simulation parameters & stage'],
    ['P', 'Pause or resume active animation'],
    [', / .', 'Previous / Next simulation'],
    ['/', 'Focus search bar'],
    ['C', 'Toggle live visual & audio captions'],
    ['?', 'Open or close this shortcuts guide'],
    ['Esc', 'Close open panels or modals'],
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard shortcuts"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-5 space-y-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--ink)] flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-[var(--ac)]" aria-hidden="true" />
            Keyboard Shortcuts
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close keyboard shortcuts"
            className="px-2.5 py-1 text-xs font-semibold rounded border border-[var(--ln)] text-[var(--ink)] cursor-pointer hover:border-[var(--ac)]"
          >
            Close
          </button>
        </div>
        <div className="divide-y divide-[var(--ln)] border border-[var(--ln)] rounded-lg overflow-hidden">
          {shortcuts.map(([key, desc]) => (
            <div key={key} className="px-3.5 py-2.5 flex items-center justify-between gap-4 text-sm bg-[var(--bg)]">
              <span className="text-[var(--ink)]">{desc}</span>
              <kbd className="px-2 py-0.5 rounded border border-[var(--ln)] bg-[var(--sf)] font-mono-num text-xs font-bold text-[var(--ink)]">
                {key}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HelpModal;
