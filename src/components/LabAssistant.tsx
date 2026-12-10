import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookmarkPlus,
  Brain,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Globe,
  GraduationCap,
  ImagePlus,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Plus,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Square,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import type { SimDef } from '../types/sim';
import { SubjectBadge } from './SubjectBadge';
import { MarkdownBlockRenderer } from './tutor/MarkdownRenderer';
import { cleanReadableText, markersToPlainText } from '../utils/tutorFormat';
import {
  blobToBase64,
  compressImageFile,
  encodeWavBase64,
  type ImageAttachment,
} from '../utils/mediaCapture';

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

interface SpeechRecognitionResultLike {
  [idx: number]: { transcript?: string } | undefined;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorLike {
  error?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((evt: SpeechRecognitionErrorLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const CHAT_STORAGE_KEY = 'tl_tutor_messages_v2';

function isSafeHttpLink(uri: string): boolean {
  return /^https?:\/\//i.test(uri.trim());
}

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
  const [listening, setListening] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [voiceLevel, setVoiceLevel] = useState(0);
  const [recordSecs, setRecordSecs] = useState(0);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const meterRafRef = useRef<number | null>(null);
  const recTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pcmChunksRef = useRef<Float32Array[]>([]);
  const interimTextRef = useRef<string>('');
  const prefixInputRef = useRef<string>('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const persistable = messages
          .slice(-20)
          .map((m) => ({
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
      try {
        recognitionRef.current?.stop?.();
      } catch {
        // Ignore cleanup errors
      }
      if (meterRafRef.current != null) cancelAnimationFrame(meterRafRef.current);
      if (recTimerRef.current) clearInterval(recTimerRef.current);
      mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
      audioCtxRef.current?.close?.().catch(() => {});
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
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

  const streamAnswer = async (
    question: string,
    baseHistory: TutorMessage[],
    img: ImageAttachment | null = null
  ) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setError(null);
    setStreaming(true);

    const userMsg: TutorMessage = {
      role: 'user',
      text: question,
      imagePreview: img?.previewUrl,
    };
    setMessages([...baseHistory, userMsg, { role: 'model', text: '' }]);

    const apiHistory = baseHistory.map((m) => ({ role: m.role, text: m.text }));
    const imagePayload = img ? { mimeType: img.mimeType, data: img.data } : undefined;

    try {
      const res = await fetch('/api/tutor/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          question,
          history: apiHistory,
          simContext: buildSimContext(),
          persona,
          mode,
          webSearch,
          image: imagePayload,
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
        if (evt.error) {
          throw new Error(evt.error);
        }
        if (evt.sources && Array.isArray(evt.sources)) {
          receivedSources = evt.sources.filter((s) => s && isSafeHttpLink(String(s.uri || '')));
        }
        if (evt.model) {
          receivedModel = evt.model;
        }
        if (typeof evt.replace === 'string') {
          assembled = evt.replace;
        } else if (evt.delta) {
          assembled += evt.delta;
        }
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

        for (const rawLine of lines) {
          processLine(rawLine);
        }
      }

      if (buffer.trim()) {
        processLine(buffer);
      }

      if (!assembled.trim()) {
        const chatRes = await fetch('/api/tutor/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            question,
            history: apiHistory,
            simContext: buildSimContext(),
            persona,
            mode,
            webSearch,
            image: imagePayload,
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
        if (last?.role === 'model' && !last.text.trim()) {
          return prev.slice(0, -1);
        }
        return prev;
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
    void streamAnswer(finalQuestion, messages, currentImg);
  };

  const handleStop = () => {
    abortRef.current?.abort();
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
    const question = messages[lastUserIdx].text;
    const priorHistory = messages.slice(0, lastUserIdx);
    void streamAnswer(question, priorHistory, null);
  };

  const handleImageFile = async (file: File | null | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    try {
      setError(null);
      const compressed = await compressImageFile(file);
      setAttachment(compressed);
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

  const cleanupRecordingHardware = () => {
    if (meterRafRef.current != null) {
      cancelAnimationFrame(meterRafRef.current);
      meterRafRef.current = null;
    }
    if (recTimerRef.current) {
      clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    try {
      recognitionRef.current?.stop?.();
    } catch {
      // Ignore stop errors
    }
    recognitionRef.current = null;
    mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    mediaStreamRef.current = null;
    audioCtxRef.current?.close?.().catch(() => {});
    audioCtxRef.current = null;
    setVoiceLevel(0);
    setRecordSecs(0);
  };

  const transcribeAudioPayload = async (mimeType: string, data: string) => {
    setTranscribing(true);
    try {
      const res = await fetch('/api/tutor/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audio: { mimeType, data },
          simContext: buildSimContext(),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { transcript?: string; error?: string };
      if (!res.ok) {
        throw new Error(json.error || 'Could not transcribe voice clip.');
      }
      const text = (json.transcript || '').trim() || interimTextRef.current.trim();
      if (!text) {
        setError('No clear speech detected — speak a little closer to the mic and try again.');
        return;
      }
      const prefix = prefixInputRef.current.trim();
      setInput(prefix ? `${prefix} ${text}` : text);
      window.setTimeout(() => inputRef.current?.focus(), 40);
    } catch (err) {
      const fallbackText = interimTextRef.current.trim();
      if (fallbackText) {
        const prefix = prefixInputRef.current.trim();
        setInput(prefix ? `${prefix} ${fallbackText}` : fallbackText);
      } else {
        setError(err instanceof Error ? err.message : 'Voice transcription failed. Please try again.');
      }
    } finally {
      setTranscribing(false);
    }
  };

  const stopMicCapture = () => {
    setListening(false);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        cleanupRecordingHardware();
      }
      return;
    }
    const chunks = pcmChunksRef.current;
    const rate = audioCtxRef.current?.sampleRate || 16000;
    cleanupRecordingHardware();
    if (chunks.length > 0) {
      pcmChunksRef.current = [];
      const b64 = encodeWavBase64(chunks, rate);
      void transcribeAudioPayload('audio/wav', b64);
    }
  };

  const startSpeechRecognitionFallback = (): boolean => {
    const Win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SR = Win.SpeechRecognition || Win.webkitSpeechRecognition;
    if (!SR) return false;

    const rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = true;
    rec.continuous = true;
    rec.maxAlternatives = 3;
    prefixInputRef.current = input.trim();
    interimTextRef.current = '';

    rec.onresult = (event) => {
      let full = '';
      for (let i = 0; i < event.results.length; i++) {
        full += event.results[i]?.[0]?.transcript || '';
      }
      if (full.trim()) {
        interimTextRef.current = full.trim();
        const prefix = prefixInputRef.current;
        setInput(prefix ? `${prefix} ${full.trim()}` : full.trim());
      }
    };
    rec.onerror = (evt) => {
      setListening(false);
      if (evt?.error === 'not-allowed' || evt?.error === 'service-not-allowed') {
        setError(
          'Microphone access was blocked. Allow microphone permission in your browser site settings and tap the mic again.'
        );
      } else if (evt?.error && evt.error !== 'no-speech' && evt.error !== 'aborted') {
        setError('Voice recognition hit a snag. Please tap the mic again or type your question.');
      }
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
    return true;
  };

  const handleToggleMic = async () => {
    if (transcribing || streaming) return;
    if (listening) {
      stopMicCapture();
      return;
    }

    setError(null);
    prefixInputRef.current = input.trim();
    interimTextRef.current = '';
    pcmChunksRef.current = [];

    if (!navigator.mediaDevices?.getUserMedia) {
      if (!startSpeechRecognitionFallback()) {
        setError('Microphone capture is not supported in this browser context.');
      }
      return;
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
        },
      });
    } catch {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (err) {
        const name = (err as Error)?.name || '';
        const isHardError =
          name === 'NotAllowedError' ||
          name === 'PermissionDeniedError' ||
          name === 'NotFoundError' ||
          name === 'DevicesNotFoundError' ||
          name === 'NotReadableError' ||
          name === 'TrackStartError';

        if (!isHardError && startSpeechRecognitionFallback()) return;

        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          setError(
            'Microphone permission is blocked. Click the lock/mic icon in your browser address bar to allow microphone access, then try again.'
          );
        } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          setError('No microphone device was found on your system.');
        } else if (name === 'NotReadableError' || name === 'TrackStartError') {
          setError('Your microphone is currently busy in another tab or app. Close other mic sessions and try again.');
        } else {
          setError('Could not open microphone. Check browser mic permissions and try again.');
        }
        return;
      }
    }

    mediaStreamRef.current = stream;
    setListening(true);
    setRecordSecs(0);
    const startedAt = Date.now();
    recTimerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      setRecordSecs(elapsed);
      if (elapsed >= 45) {
        stopMicCapture();
      }
    }, 250);

    const hasMediaRecorder = typeof MediaRecorder !== 'undefined';
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        if (ctx.state === 'suspended') {
          void ctx.resume();
        }
        audioCtxRef.current = ctx;
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);

        if (!hasMediaRecorder) {
          const proc = ctx.createScriptProcessor(4096, 1, 1);
          proc.onaudioprocess = (ev) => {
            pcmChunksRef.current.push(new Float32Array(ev.inputBuffer.getChannelData(0)));
          };
          src.connect(proc);
          proc.connect(ctx.destination);
        }

        const buf = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteTimeDomainData(buf);
          let peak = 0;
          for (let i = 0; i < buf.length; i++) {
            const v = Math.abs(buf[i] - 128) / 128;
            if (v > peak) peak = v;
          }
          setVoiceLevel(Math.min(100, Math.round(peak * 220)));
          meterRafRef.current = requestAnimationFrame(tick);
        };
        meterRafRef.current = requestAnimationFrame(tick);
      }
    } catch {
      // Visualizer optional
    }

    if (!hasMediaRecorder) return;

    const mimeCandidates = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4',
      'audio/ogg;codecs=opus',
      'audio/ogg',
    ];
    const chosenMime = mimeCandidates.find((m) => {
      try {
        return MediaRecorder.isTypeSupported(m);
      } catch {
        return false;
      }
    });

    try {
      const recorder = chosenMime ? new MediaRecorder(stream, { mimeType: chosenMime }) : new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      recorder.onerror = () => {
        cleanupRecordingHardware();
        setListening(false);
        setError('Audio recorder interrupted. Please tap the mic again.');
      };
      recorder.onstop = () => {
        const recordedMime = recorder.mimeType || chosenMime || 'audio/webm';
        cleanupRecordingHardware();
        mediaRecorderRef.current = null;
        const blob = new Blob(chunks, { type: recordedMime });
        if (blob.size < 400) {
          if (!interimTextRef.current.trim()) {
            setError('Recording was too short — hold or speak a second longer before tapping stop.');
          }
          return;
        }
        void blobToBase64(blob).then((b64) => transcribeAudioPayload(recordedMime, b64));
      };
      mediaRecorderRef.current = recorder;
      recorder.start(250);
    } catch {
      cleanupRecordingHardware();
      setListening(false);
      if (!startSpeechRecognitionFallback()) {
        setError('Could not start voice recording in this browser.');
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

  const followUpSuggestions = [
    'Quiz me with a practice problem on this',
    'Give me a real-world example or analogy',
    'Summarize key takeaways into 3 bullet points',
  ];

  if (!open) return null;

  return (
    <aside
      data-testid="tutor-drawer"
      aria-label="AI Lab Tutor"
      className={`fixed top-0 sm:top-14 right-0 bottom-0 z-50 w-full ${
        wide ? 'sm:w-[700px]' : 'sm:w-[470px]'
      } bg-[var(--sf)] border-l border-[var(--ln)] shadow-2xl flex flex-col transition-all duration-200`}
    >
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
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">New</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setWide((w) => !w)}
            aria-pressed={wide}
            title={wide ? 'Narrow sidebar' : 'Expand study view'}
            aria-label={wide ? 'Narrow sidebar' : 'Expand study view'}
            className="hidden sm:flex p-1.5 rounded-md border border-[var(--ln)] bg-[var(--bg)] hover:border-[var(--ac)] text-[var(--ink)] cursor-pointer"
          >
            {wide ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={onToggleOpen}
            title="Close AI Tutor (Esc)"
            aria-label="Close Study Assistant"
            className="p-1.5 rounded-md border border-[var(--ln)] bg-[var(--bg)] hover:border-[var(--ac)] text-[var(--ink)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="border-b border-[var(--ln)] bg-[var(--bg)] px-4 py-2 shrink-0">
        <button
          type="button"
          aria-expanded={showContext}
          onClick={() => setShowContext((c) => !c)}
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
                    {lbl}: <strong className="text-[var(--ink)]">{vals[k]}{unit ? ' ' + unit : ''}</strong>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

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

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-[var(--bg)]/50">
        {messages.length === 0 ? (
          <div className="space-y-4 pt-1">
            <div className="p-4 rounded-xl border border-[var(--ln)] bg-[var(--sf)] space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--ac)]">
                Ask anything · Full STEM &amp; general mentor
              </div>
              <p className="text-xs sm:text-sm text-[var(--ink)] leading-relaxed">
                Ask any question — homework math, coding bugs, general science, history, or{' '}
                <strong>{sim.name}</strong>. You can also paste or attach an image of any problem or speak via mic.
              </p>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--mu)]">
                Quick starters ({personaConfig[persona].label})
              </div>
              {personaConfig[persona].prompts.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSend(q)}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl border border-[var(--ln)] bg-[var(--sf)] text-xs sm:text-[13px] font-medium text-[var(--ink)] hover:border-[var(--ac)] hover:bg-[var(--sf-muted)]/35 transition-colors cursor-pointer flex items-center justify-between gap-2"
                >
                  <span>{q}</span>
                  <span className="text-[var(--ac)] font-mono-num text-xs shrink-0" aria-hidden="true">→</span>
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
                              {m.sources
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
                              onClick={() => void handleCopy(m.text, i)}
                              className="px-2 py-1 rounded-md border border-[var(--ln)] bg-[var(--sf)] text-[11px] font-semibold text-[var(--mu)] hover:text-[var(--ink)] inline-flex items-center gap-1 cursor-pointer"
                            >
                              {copiedIdx === i ? (
                                <Check className="w-3 h-3 text-[var(--ok)]" aria-hidden="true" />
                              ) : (
                                <Copy className="w-3 h-3" aria-hidden="true" />
                              )}
                              {copiedIdx === i ? 'Copied' : 'Copy'}
                            </button>
                            {typeof window !== 'undefined' && 'speechSynthesis' in window && (
                              <button
                                type="button"
                                aria-pressed={speakingIdx === i}
                                onClick={() => handleToggleSpeak(m.text, i)}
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
                                onClick={handleRegenerate}
                                className="px-2 py-1 rounded-md border border-[var(--ln)] bg-[var(--sf)] text-[11px] font-semibold text-[var(--mu)] hover:text-[var(--ink)] inline-flex items-center gap-1 cursor-pointer"
                              >
                                <RotateCcw className="w-3 h-3" aria-hidden="true" />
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
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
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

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(input);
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
              onClick={() => setAttachment(null)}
              aria-label="Remove attached image"
              className="p-1 rounded hover:bg-[var(--sf-muted)] text-[var(--mu)] hover:text-[var(--ink)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleImageFile(file);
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
                onClick={stopMicCapture}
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
            onClick={() => {
              void handleToggleMic();
            }}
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
            onChange={(e) => setInput(e.target.value)}
            onPaste={handlePaste}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend(input);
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
              onClick={handleStop}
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
    </aside>
  );
};

export default LabAssistant;
