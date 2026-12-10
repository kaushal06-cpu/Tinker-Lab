import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Brain, Globe, SlidersHorizontal, Zap } from 'lucide-react';
import type { SimDef } from '../types/sim';
import { cleanReadableText, markersToPlainText } from '../utils/tutorFormat';
import { compressImageFile, type ImageAttachment } from '../utils/mediaCapture';
import { useVoiceDictation } from '../hooks/useVoiceDictation';
import { TutorHeader } from './tutor/TutorHeader';
import { isSafeHttpLink, TutorMessageList } from './tutor/TutorMessageList';
import { TutorComposer } from './tutor/TutorComposer';

export type TutorPersona = 'standard' | 'eli5' | 'steps' | 'socratic';
export type TutorMode = 'smart' | 'fast' | 'deep';

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface TutorMessage {
  role: 'user' | 'model';
  text: string;
  imagePreview?: string;
  sources?: GroundingSource[];
  modelUsed?: string;
}

interface LabAssistantProps {
  sim: SimDef;
  vals: Record<string, any>;
  calc: Record<string, any>;
  formulaStr: string;
  open: boolean;
  onToggleOpen: () => void;
  onAppendLabNote?: (snippet: string) => void;
}

const CHAT_STORAGE_KEY = 'tl_tutor_messages_v2';

function stripMarkdownForSpeech(raw: string): string {
  return markersToPlainText(cleanReadableText(raw))
    .replace(/```[\s\S]*?```/g, ' code snippet omitted. ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^[-*_]{3,}$/gm, '')
    .replace(/\|/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const LabAssistant: React.FC<LabAssistantProps> = ({
  sim,
  vals,
  calc,
  formulaStr,
  open,
  onToggleOpen,
  onAppendLabNote,
}) => {
  const [messages, setMessages] = useState<TutorMessage[]>(() => {
    try {
      const raw = localStorage.getItem(CHAT_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.slice(-24) : [];
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wide, setWide] = useState(false);
  const [showContext, setShowContext] = useState(true);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [savedIdx, setSavedIdx] = useState<number | null>(null);
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const [persona, setPersona] = useState<TutorPersona>('standard');
  const [mode, setMode] = useState<TutorMode>('smart');
  const [webSearch, setWebSearch] = useState(false);
  const [attachment, setAttachment] = useState<ImageAttachment | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const buildSimContext = useCallback(
    () => ({
      id: sim.id,
      name: sim.name,
      topic: sim.topic,
      lvl: sim.lvl,
      blurb: sim.blurb,
      formula: formulaStr,
      goal: sim.goal.text,
      vars: sim.vars.map(([k, label, , , , , unit]) => ({
        label,
        value: `${vals[k]}${unit ? ' ' + unit : ''}`,
      })),
      readouts: sim.read(calc),
    }),
    [sim, formulaStr, vals, calc]
  );

  const { listening, transcribing, voiceLevel, recordSecs, stopMicCapture, handleToggleMic } =
    useVoiceDictation({
      input,
      setInput,
      setError,
      disabled: streaming,
      buildSimContext,
      onFocusInput: () => inputRef.current?.focus(),
    });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const persistable = messages.slice(-20).map((m) => ({
          role: m.role,
          text: m.text,
          sources: m.sources,
          modelUsed: m.modelUsed,
        }));
        localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(persistable));
      } catch {
        // Ignore quota errors
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [messages]);

  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 70);
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onToggleOpen();
    };
    window.addEventListener('keydown', onEsc);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onEsc);
    };
  }, [open, onToggleOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streaming]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const streamAnswer = async (
    question: string,
    baseHistory: TutorMessage[],
    img: ImageAttachment | null = null,
    skipCache = false
  ) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setError(null);
    setStreaming(true);

    const userMsg: TutorMessage = { role: 'user', text: question, imagePreview: img?.previewUrl };
    setMessages([...baseHistory, userMsg, { role: 'model', text: '' }]);

    const apiHistory = baseHistory.map((m) => ({ role: m.role, text: m.text }));
    const imagePayload = img ? { mimeType: img.mimeType, data: img.data } : undefined;
    const simCtx = buildSimContext();

    try {
      const res = await fetch('/api/tutor/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          question,
          history: apiHistory,
          simContext: simCtx,
          persona,
          mode,
          webSearch,
          image: imagePayload,
          skipCache,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !res.body || !contentType.includes('text/event-stream')) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errData.error || `Tutor request failed (${res.status})`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let assembled = '';
      let receivedSources: GroundingSource[] | undefined;
      let receivedModel: string | undefined;

      const processLine = (rawLine: string) => {
        const line = rawLine.trim();
        if (!line.startsWith('data:')) return;
        const jsonStr = line.slice(5).trim();
        if (!jsonStr) return;
        const evt = JSON.parse(jsonStr) as {
          delta?: string;
          replace?: string;
          done?: boolean;
          error?: string;
          sources?: GroundingSource[];
          model?: string;
        };
        if (evt.error) throw new Error(evt.error);
        if (Array.isArray(evt.sources)) {
          receivedSources = evt.sources.filter((s) => s && isSafeHttpLink(String(s.uri || '')));
        }
        if (evt.model) receivedModel = evt.model;
        if (typeof evt.replace === 'string') assembled = evt.replace;
        else if (evt.delta) assembled += evt.delta;

        if (typeof evt.replace === 'string' || evt.delta || evt.sources || evt.done) {
          setMessages((prev) => {
            if (prev.length === 0) return prev;
            const next = [...prev];
            next[next.length - 1] = {
              role: 'model',
              text: assembled,
              sources: receivedSources,
              modelUsed: receivedModel,
            };
            return next;
          });
        }
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';
        for (const rawLine of lines) processLine(rawLine);
      }
      if (buffer.trim()) processLine(buffer);

      if (!assembled.trim()) {
        const chatRes = await fetch('/api/tutor/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            question,
            history: apiHistory,
            simContext: simCtx,
            persona,
            mode,
            webSearch,
            image: imagePayload,
            skipCache,
          }),
        });
        const chatJson = (await chatRes.json().catch(() => ({}))) as {
          answer?: string;
          error?: string;
          sources?: GroundingSource[];
          model?: string;
        };
        if (!chatRes.ok || !chatJson.answer?.trim()) {
          throw new Error(chatJson.error || 'Assistant returned an empty response. Please try again.');
        }
        assembled = chatJson.answer.trim();
        const safeSources = Array.isArray(chatJson.sources)
          ? chatJson.sources.filter((s) => s && isSafeHttpLink(String(s.uri || '')))
          : undefined;
        setMessages((prev) => {
          if (prev.length === 0) return prev;
          const next = [...prev];
          next[next.length - 1] = {
            role: 'model',
            text: assembled,
            sources: safeSources,
            modelUsed: chatJson.model,
          };
          return next;
        });
      }
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        setError(err instanceof Error ? err.message : 'Unable to reach AI Tutor right now.');
      }
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        return last?.role === 'model' && !last.text.trim() ? prev.slice(0, -1) : prev;
      });
    } finally {
      setStreaming(false);
    }
  };

  const handleSend = (rawText: string) => {
    const trimmed = rawText.trim();
    if ((!trimmed && !attachment) || streaming) return;
    const finalQuestion = trimmed || 'Please inspect this image and explain the solution step by step.';
    const currentImg = attachment;
    setInput('');
    setAttachment(null);
    void streamAnswer(finalQuestion, messages, currentImg, false);
  };

  const handleRegenerate = () => {
    if (streaming || messages.length === 0) return;
    let lastUserIdx = -1;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'user') {
        lastUserIdx = i;
        break;
      }
    }
    if (lastUserIdx < 0) return;
    void streamAnswer(messages[lastUserIdx].text, messages.slice(0, lastUserIdx), null, true);
  };

  const handleImageFile = async (file: File | null | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    try {
      setError(null);
      setAttachment(await compressImageFile(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not attach image.');
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.startsWith('image/')) {
        const file = items[i].getAsFile();
        if (file) {
          e.preventDefault();
          void handleImageFile(file);
          return;
        }
      }
    }
  };

  const handleToggleSpeak = (text: string, idx: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingIdx === idx) {
      window.speechSynthesis.cancel();
      setSpeakingIdx(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(stripMarkdownForSpeech(text));
    utter.rate = 1.02;
    utter.onend = () => setSpeakingIdx(null);
    utter.onerror = () => setSpeakingIdx(null);
    setSpeakingIdx(idx);
    window.speechSynthesis.speak(utter);
  };

  const handleCopy = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSaveToNotes = (text: string, idx: number) => {
    if (!onAppendLabNote) return;
    onAppendLabNote(text);
    setSavedIdx(idx);
    setTimeout(() => setSavedIdx(null), 2000);
  };

  const personaConfig: Record<TutorPersona, { label: string; prompts: string[] }> = {
    standard: {
      label: 'Balanced',
      prompts: [
        `Break down "${sim.name}" intuition and live numbers`,
        `How can I hit this goal: "${sim.goal.text}"?`,
        'Solve a real-world math, physics, or coding question for me',
      ],
    },
    eli5: {
      label: 'ELI5',
      prompts: [
        `Explain "${sim.name}" using an everyday toy or kitchen analogy`,
        'Why does moving the first slider change what happens?',
        'Explain black holes, DNA, or electricity like I am 10',
      ],
    },
    steps: {
      label: 'Step-by-Step',
      prompts: [
        `Walk me step by step through "${formulaStr}" with my current slider values`,
        `Show exact steps to solve the goal: "${sim.goal.text}"`,
        'Show step-by-step code or equation solving for a homework problem',
      ],
    },
    socratic: {
      label: 'Socratic',
      prompts: [
        `Quiz me gently on "${sim.name}" — give hints, don’t spoil the answer!`,
        'Ask me a tricky prediction question about my current setup',
        'Test my knowledge on any science or coding subject',
      ],
    },
  };

  if (!open) return null;

  return (
    <aside
      data-testid="tutor-drawer"
      aria-label="AI Lab Tutor"
      className={`fixed top-0 sm:top-14 right-0 bottom-0 z-50 w-full ${
        wide ? 'sm:w-[700px]' : 'sm:w-[470px]'
      } bg-[var(--sf)] border-l border-[var(--ln)] shadow-2xl flex flex-col transition-all duration-200`}
    >
      <TutorHeader
        sim={sim}
        vals={vals}
        formulaStr={formulaStr}
        hasMessages={messages.length > 0}
        wide={wide}
        showContext={showContext}
        onNewChat={() => {
          abortRef.current?.abort();
          setMessages([]);
          setError(null);
        }}
        onToggleWide={() => setWide((w) => !w)}
        onClose={onToggleOpen}
        onToggleContext={() => setShowContext((c) => !c)}
      />

      <div className="border-b border-[var(--ln)] bg-[var(--sf-muted)]/35 px-3.5 py-2 space-y-1.5 shrink-0">
        <div className="grid grid-cols-4 gap-1" role="group" aria-label="Tutor explanation style">
          {(Object.keys(personaConfig) as TutorPersona[]).map((m) => {
            const active = persona === m;
            return (
              <button
                key={m}
                type="button"
                aria-pressed={active}
                onClick={() => setPersona(m)}
                className={`py-1.5 px-1.5 text-[11px] font-semibold rounded-md transition-colors cursor-pointer truncate ${
                  active ? 'bg-[var(--ink)] text-[var(--bg)] shadow-xs' : 'text-[var(--mu)] hover:text-[var(--ink)]'
                }`}
              >
                {personaConfig[m].label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2 text-[11px]">
          <div
            className="inline-flex items-center rounded-md border border-[var(--ln)] bg-[var(--sf)] p-0.5 gap-0.5"
            role="group"
            aria-label="Tutor response speed and depth"
          >
            {(
              [
                { id: 'fast', label: 'Fast', icon: Zap },
                { id: 'smart', label: 'Balanced', icon: SlidersHorizontal },
                { id: 'deep', label: 'Deep Solve', icon: Brain },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMode(id)}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded font-semibold cursor-pointer transition-colors ${
                    active ? 'bg-[var(--ac)] text-[var(--onac)]' : 'text-[var(--mu)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Icon className="w-3 h-3" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-pressed={webSearch}
            onClick={() => setWebSearch((w) => !w)}
            title="Search the live web when answering current events or facts"
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border font-semibold cursor-pointer transition-colors ${
              webSearch
                ? 'border-[var(--ac)] bg-[var(--ac)]/10 text-[var(--ac)]'
                : 'border-[var(--ln)] bg-[var(--sf)] text-[var(--mu)] hover:text-[var(--ink)]'
            }`}
          >
            <Globe className="w-3 h-3" aria-hidden="true" />
            <span>Web {webSearch ? 'On' : 'Off'}</span>
          </button>
        </div>
      </div>

      <TutorMessageList
        scrollRef={scrollRef}
        messages={messages}
        streaming={streaming}
        error={error}
        simName={sim.name}
        personaLabel={personaConfig[persona].label}
        starterPrompts={personaConfig[persona].prompts}
        followUpSuggestions={[
          'Quiz me with a practice problem on this',
          'Give me a real-world example or analogy',
          'Summarize key takeaways into 3 bullet points',
        ]}
        copiedIdx={copiedIdx}
        savedIdx={savedIdx}
        speakingIdx={speakingIdx}
        hasSpeechSynthesis={typeof window !== 'undefined' && 'speechSynthesis' in window}
        hasLabNotes={Boolean(onAppendLabNote)}
        onSend={handleSend}
        onCopy={(t, idx) => void handleCopy(t, idx)}
        onToggleSpeak={handleToggleSpeak}
        onRegenerate={handleRegenerate}
        onSaveToNotes={handleSaveToNotes}
      />

      <TutorComposer
        input={input}
        attachment={attachment}
        streaming={streaming}
        listening={listening}
        transcribing={transcribing}
        voiceLevel={voiceLevel}
        recordSecs={recordSecs}
        inputRef={inputRef}
        fileInputRef={fileInputRef}
        onChangeInput={setInput}
        onPaste={handlePaste}
        onSend={handleSend}
        onStopStream={() => abortRef.current?.abort()}
        onClearAttachment={() => setAttachment(null)}
        onSelectImageFile={(file) => void handleImageFile(file)}
        onToggleMic={() => void handleToggleMic()}
        onStopMic={stopMicCapture}
      />
    </aside>
  );
};

export default LabAssistant;
