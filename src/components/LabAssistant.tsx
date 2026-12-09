import React, { useEffect, useRef, useState } from 'react';
import {
  Send,
  Square,
  X,
  Plus,
  AlertCircle,
  Copy,
  Check,
  BookmarkPlus,
  Maximize2,
  Minimize2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  GraduationCap,
} from 'lucide-react';
import type { SimDef } from '../types/sim';
import { SubjectBadge } from './SubjectBadge';

/**
 * Bespoke human-crafted Lab Notebook + Mentor Nib mark (replaces generic AI sparkles).
 */
const TutorEmblem: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v16H6.5A2.5 2.5 0 0 0 4 21.5z" />
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H19" />
    <path d="M9 8h6" />
    <path d="M9 12h4" />
  </svg>
);

export type TutorPersona = 'standard' | 'eli5' | 'steps' | 'socratic';

export interface TutorMessage {
  role: 'user' | 'model';
  text: string;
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

function cleanReadableText(raw: string): string {
  return raw
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\mathbf\{([^}]*)\}/g, '$1')
    .replace(/\\mathrm\{([^}]*)\}/g, '$1')
    .replace(/\\times/g, '×')
    .replace(/\\cdot/g, '·')
    .replace(/\\approx/g, '≈')
    .replace(/\\le/g, '≤')
    .replace(/\\ge/g, '≥')
    .replace(/\\%/g, '%')
    .replace(/\$\$([^$]+)\$\$/g, '`$1`')
    .replace(/\$([^$]+)\$/g, '`$1`');
}

function renderInlineTokens(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={i} className="font-bold text-[var(--ink)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 mx-0.5 rounded border border-[var(--ln)] bg-[var(--bg)] font-mono-num text-[0.88em] text-[var(--ac)]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={i} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

const CodeFenceBlock: React.FC<{ lang: string; code: string }> = ({ lang, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
  };

  return (
    <div className="my-2 rounded-lg border border-[var(--ln)] bg-[#0f172a] text-[#f8fafc] overflow-hidden">
      <div className="px-3 py-1.5 bg-[#1e293b] border-b border-white/10 flex items-center justify-between text-[11px] font-mono-num text-slate-300">
        <span>{lang || 'code'}</span>
        <button
          type="button"
          onClick={handleCopyCode}
          className="inline-flex items-center gap-1 text-slate-200 hover:text-white cursor-pointer"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-3 text-xs font-mono-num overflow-x-auto leading-relaxed whitespace-pre">
        <code>{code}</code>
      </pre>
    </div>
  );
};

const MarkdownBlockRenderer: React.FC<{ text: string; streaming?: boolean }> = ({ text, streaming }) => {
  const cleaned = cleanReadableText(text);
  // Split into alternating prose and fenced ```code blocks
  const segments = cleaned.split(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g);

  const renderProseChunk = (chunk: string, keyPrefix: string) => {
    const lines = chunk.split('\n');
    const nodes: React.ReactNode[] = [];
    let idx = 0;

    while (idx < lines.length) {
      const line = lines[idx].trim();
      if (!line) {
        nodes.push(<div key={`${keyPrefix}-sp-${idx}`} className="h-0.5" />);
        idx++;
        continue;
      }

      // Compact markdown table block (| a | b |)
      if (line.startsWith('|') && line.includes('|', 1)) {
        const tableLines: string[] = [];
        while (idx < lines.length && lines[idx].trim().startsWith('|')) {
          tableLines.push(lines[idx].trim());
          idx++;
        }
        const rows = tableLines
          .filter((r) => !/^\|[\s:-]+\|/.test(r))
          .map((r) =>
            r
              .split('|')
              .slice(1, -1)
              .map((cell) => cell.trim())
          );
        if (rows.length > 0) {
          const [head, ...body] = rows;
          nodes.push(
            <div key={`${keyPrefix}-tbl-${idx}`} className="overflow-x-auto my-2 rounded-lg border border-[var(--ln)]">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="bg-[var(--bg)] border-b border-[var(--ln)] font-semibold text-[var(--ink)]">
                  <tr>
                    {head.map((h, ci) => (
                      <th key={ci} className="px-2.5 py-1.5">
                        {renderInlineTokens(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ln)]/60">
                  {body.map((r, ri) => (
                    <tr key={ri}>
                      {r.map((cell, ci) => (
                        <td key={ci} className="px-2.5 py-1.5 text-[var(--ink)]">
                          {renderInlineTokens(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
          continue;
        }
      }

      const numMatch = line.match(/^(\d+)\.\s+(.*)$/);
      if (numMatch) {
        nodes.push(
          <div key={`${keyPrefix}-num-${idx}`} className="flex items-start gap-2.5 pl-0.5">
            <span className="font-mono-num text-[11px] font-bold px-1.5 py-0.5 rounded bg-[var(--sf-muted)] text-[var(--ac)] shrink-0 mt-0.5">
              {numMatch[1]}
            </span>
            <span className="flex-1">{renderInlineTokens(numMatch[2])}</span>
          </div>
        );
        idx++;
        continue;
      }

      const bulMatch = line.match(/^[-*•]\s+(.*)$/);
      if (bulMatch) {
        nodes.push(
          <div key={`${keyPrefix}-bul-${idx}`} className="flex items-start gap-2 pl-1">
            <span className="text-[var(--ac)] font-bold mt-0.5 shrink-0">›</span>
            <span className="flex-1">{renderInlineTokens(bulMatch[1])}</span>
          </div>
        );
        idx++;
        continue;
      }

      const quoteMatch = line.match(/^>\s+(.*)$/);
      if (quoteMatch) {
        nodes.push(
          <blockquote
            key={`${keyPrefix}-qt-${idx}`}
            className="pl-3 py-1 border-l-2 border-[var(--ac)] text-[var(--mu)] italic"
          >
            {renderInlineTokens(quoteMatch[1])}
          </blockquote>
        );
        idx++;
        continue;
      }

      const headMatch = line.match(/^#{1,3}\s+(.*)$/);
      if (headMatch) {
        nodes.push(
          <div key={`${keyPrefix}-hd-${idx}`} className="font-display font-bold text-sm text-[var(--ink)] pt-1.5">
            {renderInlineTokens(headMatch[1])}
          </div>
        );
        idx++;
        continue;
      }

      nodes.push(<p key={`${keyPrefix}-p-${idx}`}>{renderInlineTokens(line)}</p>);
      idx++;
    }
    return nodes;
  };

  return (
    <div className="space-y-1.5 text-[13.5px] leading-relaxed text-[var(--ink)]">
      {segments.map((seg, idx) => {
        const mod = idx % 3;
        if (mod === 0) {
          return <React.Fragment key={idx}>{renderProseChunk(seg, `seg-${idx}`)}</React.Fragment>;
        }
        if (mod === 1) {
          const lang = seg;
          const code = segments[idx + 1] ?? '';
          return <CodeFenceBlock key={idx} lang={lang} code={code.replace(/\n$/, '')} />;
        }
        return null;
      })}
      {streaming && (
        <span
          aria-hidden="true"
          className="inline-block w-2 h-4 ml-1 align-middle bg-[var(--ac)] animate-pulse rounded-[1px]"
        />
      )}
    </div>
  );
};

export const LabAssistant: React.FC<LabAssistantProps> = ({
  sim,
  vals,
  calc,
  formulaStr,
  open,
  onToggleOpen,
  onAppendLabNote,
}) => {
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wide, setWide] = useState(false);
  const [showContext, setShowContext] = useState(true);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [savedIdx, setSavedIdx] = useState<number | null>(null);
  const [persona, setPersona] = useState<TutorPersona>('standard');
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 70);
    }
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streaming]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const buildSimContext = () => ({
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
  });

  const streamAnswer = async (question: string, baseHistory: TutorMessage[]) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setError(null);
    setStreaming(true);

    // Optimistic empty model bubble that fills incrementally token by token
    const withUserAndPlaceholder: TutorMessage[] = [...baseHistory, { role: 'user', text: question }, { role: 'model', text: '' }];
    setMessages(withUserAndPlaceholder);

    try {
      const res = await fetch('/api/tutor/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          question,
          history: baseHistory,
          simContext: buildSimContext(),
          persona,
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

      const processLine = (rawLine: string) => {
        const line = rawLine.trim();
        if (!line.startsWith('data:')) return;
        const jsonStr = line.slice(5).trim();
        if (!jsonStr) return;
        const evt = JSON.parse(jsonStr) as { delta?: string; done?: boolean; error?: string };
        if (evt.error) {
          throw new Error(evt.error);
        }
        if (evt.delta) {
          assembled += evt.delta;
          setMessages((prev) => {
            if (prev.length === 0) return prev;
            const next = [...prev];
            next[next.length - 1] = { role: 'model', text: assembled };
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

        for (const rawLine of lines) {
          processLine(rawLine);
        }
      }

      if (buffer.trim()) {
        processLine(buffer);
      }

      if (!assembled.trim()) {
        // Automatic single-shot fallback if stream closed with no tokens
        const chatRes = await fetch('/api/tutor/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            question,
            history: baseHistory,
            simContext: buildSimContext(),
            persona,
          }),
        });
        const chatJson = (await chatRes.json().catch(() => ({}))) as { answer?: string; error?: string };
        if (!chatRes.ok || !chatJson.answer?.trim()) {
          throw new Error(chatJson.error || 'Assistant returned an empty response. Please try again.');
        }
        assembled = chatJson.answer.trim();
        setMessages((prev) => {
          if (prev.length === 0) return prev;
          const next = [...prev];
          next[next.length - 1] = { role: 'model', text: assembled };
          return next;
        });
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          if (last?.role === 'model' && !last.text.trim()) {
            return prev.slice(0, -1);
          }
          return prev;
        });
      } else {
        setError(err instanceof Error ? err.message : 'Unable to reach AI Tutor right now.');
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          if (last?.role === 'model' && !last.text.trim()) {
            return prev.slice(0, -1);
          }
          return prev;
        });
      }
    } finally {
      setStreaming(false);
    }
  };

  const handleSend = (rawText: string) => {
    const question = rawText.trim();
    if (!question || streaming) return;
    setInput('');
    void streamAnswer(question, messages);
  };

  const handleStop = () => {
    abortRef.current?.abort();
  };

  const handleRegenerate = () => {
    if (streaming || messages.length === 0) return;
    // Find the last user turn and strip any trailing model turn
    let lastUserIdx = -1;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'user') {
        lastUserIdx = i;
        break;
      }
    }
    if (lastUserIdx < 0) return;
    const question = messages[lastUserIdx].text;
    const priorHistory = messages.slice(0, lastUserIdx);
    void streamAnswer(question, priorHistory);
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
        `Give me a real-world engineering example of ${sim.topic}`,
      ],
    },
    eli5: {
      label: 'ELI5',
      prompts: [
        `Explain "${sim.name}" using an everyday toy or kitchen analogy`,
        'Why does moving the first slider change what happens?',
        'What is the single most surprising takeaway here?',
      ],
    },
    steps: {
      label: 'Step-by-Step',
      prompts: [
        `Walk me step by step through "${formulaStr}" with my current slider values`,
        `Show exact steps to solve the goal: "${sim.goal.text}"`,
        'Help me verify a calculation on this experiment',
      ],
    },
    socratic: {
      label: 'Socratic Coach',
      prompts: [
        `Quiz me gently on "${sim.name}" — give hints, don’t spoil the answer!`,
        'Ask me a tricky prediction question about my current setup',
        'Help me think through why this outcome happens',
      ],
    },
  };

  const followUpSuggestions = [
    `Try a "what if" prediction with higher slider values in ${sim.name}`,
    'Test me with a 1-question check to see if I got it',
    'Compare this to something in everyday life',
  ];

  if (!open) return null;

  return (
    <aside
      data-testid="tutor-drawer"
      aria-label="AI Lab Tutor"
      className={`fixed top-0 sm:top-14 right-0 bottom-0 z-50 w-full ${
        wide ? 'sm:w-[680px]' : 'sm:w-[460px]'
      } bg-[var(--sf)] border-l border-[var(--ln)] shadow-2xl flex flex-col transition-all duration-200`}
    >
      {/* Clean Conversational Header */}
      <div className="px-4 py-3 border-b border-[var(--ln)] bg-[var(--sf)] text-[var(--ink)] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-lg bg-[#18181B] text-white flex items-center justify-center shrink-0">
            <GraduationCap className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <h2 className="font-display font-bold text-sm sm:text-base tracking-tight truncate">
              Lab Mentor &amp; Study Tutor
            </h2>
            <p className="text-[11px] text-[var(--mu)] truncate">
              Live explanations · Synced to your experiment
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                abortRef.current?.abort();
                setMessages([]);
                setError(null);
              }}
              title="New conversation"
              aria-label="New conversation"
              className="px-2 py-1.5 rounded-md border border-[var(--ln)] bg-[var(--bg)] hover:border-[var(--ac)] text-xs font-semibold text-[var(--ink)] inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">New</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setWide((w) => !w)}
            title={wide ? 'Narrow sidebar' : 'Expand study view'}
            aria-label={wide ? 'Narrow sidebar' : 'Expand study view'}
            className="hidden sm:flex p-1.5 rounded-md border border-[var(--ln)] bg-[var(--bg)] hover:border-[var(--ac)] text-[var(--ink)] cursor-pointer"
          >
            {wide ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={onToggleOpen}
            title="Close AI Tutor"
            aria-label="Close Study Assistant"
            className="p-1.5 rounded-md border border-[var(--ln)] bg-[var(--bg)] hover:border-[var(--ac)] text-[var(--ink)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Synced Lab Telemetry Strip */}
      <div className="border-b border-[var(--ln)] bg-[var(--bg)] px-4 py-2 shrink-0">
        <button
          type="button"
          onClick={() => setShowContext((c) => !c)}
          className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
        >
          <span className="flex items-center gap-2 min-w-0">
            <SubjectBadge topic={sim.topic} size={15} />
            <span className="text-xs font-bold text-[var(--ink)] truncate">{sim.name}</span>
            <span className="text-[11px] font-mono-num text-[var(--mu)] hidden sm:inline">· {sim.topic}</span>
          </span>
          {showContext ? (
            <ChevronUp className="w-3.5 h-3.5 text-[var(--mu)] shrink-0" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-[var(--mu)] shrink-0" />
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
                    {lbl}: <strong className="text-[var(--ink)]">{vals[k]}{unit ? ' ' + unit : ''}</strong>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Persona Style Selector */}
      <div className="px-3.5 py-2 border-b border-[var(--ln)] bg-[var(--sf-muted)]/40 grid grid-cols-4 gap-1 shrink-0">
        {(Object.keys(personaConfig) as TutorPersona[]).map((mode) => {
          const active = persona === mode;
          return (
            <button
              key={mode}
              type="button"
              onClick={() => setPersona(mode)}
              className={`py-1.5 px-1.5 text-[11.5px] font-semibold rounded-md transition-colors cursor-pointer truncate ${
                active
                  ? 'bg-[var(--ink)] text-[var(--bg)] shadow-xs'
                  : 'text-[var(--mu)] hover:text-[var(--ink)]'
              }`}
            >
              {personaConfig[mode].label}
            </button>
          );
        })}
      </div>

      {/* ChatGPT-Style Conversation Stream */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-[var(--bg)]/50">
        {messages.length === 0 ? (
          <div className="space-y-4 pt-1">
            <div className="p-4 rounded-xl border border-[var(--ln)] bg-[var(--sf)] space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--ac)]">
                Ask anything · Live synced
              </div>
              <p className="text-xs sm:text-sm text-[var(--ink)] leading-relaxed">
                Ask about <strong>{sim.name}</strong>, homework equations, coding bugs, or everyday science. Replies stream in real time using your live slider numbers.
              </p>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--mu)]">
                Try asking ({personaConfig[persona].label})
              </div>
              {personaConfig[persona].prompts.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSend(q)}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl border border-[var(--ln)] bg-[var(--sf)] text-xs sm:text-[13px] font-medium text-[var(--ink)] hover:border-[var(--ac)] hover:bg-[var(--sf-muted)]/35 transition-colors cursor-pointer flex items-center justify-between gap-2"
                >
                  <span>{q}</span>
                  <span className="text-[var(--ac)] font-mono-num text-xs shrink-0">→</span>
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
                    <div className="max-w-[85%] px-4 py-2.5 rounded-2xl rounded-br-sm bg-[var(--ink)] text-[var(--bg)] text-xs sm:text-sm font-medium leading-relaxed shadow-xs">
                      {m.text}
                    </div>
                  ) : (
                    <div className="w-full flex items-start gap-2.5">
                      <span className="w-6 h-6 rounded-md bg-[#18181B] text-white flex items-center justify-center shrink-0 mt-0.5">
                        <TutorEmblem className="w-3.5 h-3.5" />
                      </span>
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="p-3.5 rounded-2xl rounded-tl-sm bg-[var(--sf)] border border-[var(--ln)] shadow-2xs">
                          <MarkdownBlockRenderer text={m.text} streaming={streaming && isLastModel} />
                        </div>

                        {!(streaming && isLastModel) && m.text.trim().length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 pl-1">
                            <button
                              type="button"
                              onClick={() => handleCopy(m.text, i)}
                              className="px-2 py-1 rounded-md border border-[var(--ln)] bg-[var(--sf)] text-[11px] font-semibold text-[var(--mu)] hover:text-[var(--ink)] inline-flex items-center gap-1 cursor-pointer"
                            >
                              {copiedIdx === i ? <Check className="w-3 h-3 text-[var(--ok)]" /> : <Copy className="w-3 h-3" />}
                              {copiedIdx === i ? 'Copied' : 'Copy'}
                            </button>
                            {isLastModel && (
                              <button
                                type="button"
                                onClick={handleRegenerate}
                                className="px-2 py-1 rounded-md border border-[var(--ln)] bg-[var(--sf)] text-[11px] font-semibold text-[var(--mu)] hover:text-[var(--ink)] inline-flex items-center gap-1 cursor-pointer"
                              >
                                <RotateCcw className="w-3 h-3" />
                                Regenerate
                              </button>
                            )}
                            {onAppendLabNote && (
                              <button
                                type="button"
                                onClick={() => handleSaveToNotes(m.text, i)}
                                className="px-2 py-1 rounded-md border border-[var(--ln)] bg-[var(--sf)] text-[11px] font-semibold text-[var(--ink)] hover:border-[var(--ac)] inline-flex items-center gap-1 cursor-pointer"
                              >
                                {savedIdx === i ? (
                                  <Check className="w-3 h-3 text-[var(--ok)]" />
                                ) : (
                                  <BookmarkPlus className="w-3 h-3 text-[var(--ac)]" />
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
                    onClick={() => handleSend(chip)}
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
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="break-words">{error}</span>
            </div>
            {messages.some((m) => m.role === 'user') && !streaming && (
              <button
                type="button"
                onClick={handleRegenerate}
                className="px-2 py-1 rounded border border-[var(--no)]/40 bg-[var(--sf)] text-[var(--ink)] font-semibold shrink-0 cursor-pointer hover:border-[var(--ink)]"
              >
                Retry
              </button>
            )}
          </div>
        )}
      </div>

      {/* Multiline Composer with Streaming Stop Button */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(input);
        }}
        className="p-3 border-t border-[var(--ln)] bg-[var(--sf)] shrink-0 space-y-1.5"
      >
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend(input);
              }
            }}
            placeholder="Ask AI Lab Tutor anything… (Enter to send)"
            aria-label="Ask AI Lab Tutor any question"
            className="flex-1 min-h-[42px] max-h-28 px-3 py-2.5 text-sm rounded-xl border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] placeholder:text-[var(--mu)] focus:outline-none focus:border-[var(--ac)] resize-none"
          />
          {streaming ? (
            <button
              type="button"
              onClick={handleStop}
              aria-label="Stop generating"
              className="px-3.5 py-2.5 rounded-xl bg-[var(--ink)] text-[var(--bg)] font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Stop</span>
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send question"
              className="px-3.5 py-2.5 rounded-xl bg-[var(--ac)] text-[var(--onac)] font-semibold text-xs inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          )}
        </div>
      </form>
    </aside>
  );
};
