import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Captions,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FunctionSquare,
  HelpCircle,
  Lock,
  Maximize2,
  MessageSquare,
  Minimize2,
  MousePointerClick,
  Pause,
  Pin,
  Play,
  RotateCcw,
  ShieldCheck,
  Star,
  TrendingUp,
  Type,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import type { DrawContext, SimDef, SnapshotRecord } from '../types/sim';
import type { StudioTheme } from '../utils/storage';
import { computeAnimState } from '../utils/simLogic';
import { f } from '../utils/canvasHelpers';
import { getLatestAudioCaption, subscribeAudioCaptions } from '../utils/audio';
import { SubjectBadge } from './SubjectBadge';
import { SweepChart } from './SweepChart';
import { SnapshotCompare } from './SnapshotCompare';

const LOGIC_GATES = ['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'XNOR'];

interface ThemePalette {
  ink: string;
  mu: string;
  ac: string;
  am: string;
  gr: string;
  sf: string;
  ok: string;
  no: string;
  ln: string;
}

function readThemePaletteFromDom(theme: StudioTheme): ThemePalette {
  const isBlueprint = theme === 'blueprint';
  if (typeof window === 'undefined') {
    return {
      ink: isBlueprint ? '#F0F6FF' : '#0F172A',
      mu: isBlueprint ? '#ADC4E4' : '#475569',
      ac: isBlueprint ? '#38BDF8' : '#1D4ED8',
      am: isBlueprint ? '#FBBF24' : '#B45309',
      gr: isBlueprint ? '#294270' : '#DCE4EE',
      sf: isBlueprint ? '#1B2C4F' : '#FFFFFF',
      ok: isBlueprint ? '#34D399' : '#047857',
      no: isBlueprint ? '#FB7185' : '#DC2626',
      ln: isBlueprint ? '#314C7E' : '#D8E0EB',
    };
  }
  const style = getComputedStyle(document.documentElement);
  const get = (v: string, fallback: string) => style.getPropertyValue(v).trim() || fallback;
  return {
    ink: get('--ink', isBlueprint ? '#F0F6FF' : '#0F172A'),
    mu: get('--mu', isBlueprint ? '#ADC4E4' : '#475569'),
    ac: get('--ac', isBlueprint ? '#38BDF8' : '#1D4ED8'),
    am: get('--am', isBlueprint ? '#FBBF24' : '#B45309'),
    gr: get('--gr', isBlueprint ? '#294270' : '#DCE4EE'),
    sf: get('--sf', isBlueprint ? '#1B2C4F' : '#FFFFFF'),
    ok: get('--ok', isBlueprint ? '#34D399' : '#047857'),
    no: get('--no', isBlueprint ? '#FB7185' : '#DC2626'),
    ln: get('--ln', isBlueprint ? '#314C7E' : '#D8E0EB'),
  };
}

interface SimStageProps {
  sim: SimDef;
  vals: Record<string, any>;
  calc: Record<string, any>;
  onChangeVar: (key: string, val: number) => void;
  onCommitVar: (key: string, val: number) => void;
  onChangeChk: (key: string, checked: boolean) => void;
  onSelectAllChk: (selectAll: boolean) => void;
  onSelectGate: (gateIdx: number) => void;
  onChangeTxt: (text: string) => void;
  onPrimaryAction: () => void;
  onCanvasClickAction: (px: number, py: number) => void;
  onReset: () => void;
  onPrev: () => void;
  onNext: () => void;
  runTrigger: number;
  resetTrigger: number;
  paused: boolean;
  onTogglePause: () => void;
  studioTheme: StudioTheme;
  onSelectTheme: (t: StudioTheme) => void;
  muted: boolean;
  onToggleMute: () => void;
  captionsEnabled: boolean;
  onToggleCaptions: () => void;
  fontScale: number;
  onCycleFontScale: () => void;
  isFav: boolean;
  onToggleFav: () => void;
  onOpenHelp: () => void;
  onOpenTutor: () => void;
  onAnimationDone: () => void;
  snapA: SnapshotRecord | null;
  snapB: SnapshotRecord | null;
  onSetSnapA: (s: SnapshotRecord | null) => void;
  onSetSnapB: (s: SnapshotRecord | null) => void;
  challengeMode: boolean;
  onToggleChallengeMode: () => void;
  challengeAlert: boolean;
  predictChoice?: number;
  onAnswerPredict: (choiceIdx: number, correct: boolean) => void;
}

export const SimStage: React.FC<SimStageProps> = ({
  sim,
  vals,
  calc,
  onChangeVar,
  onCommitVar,
  onChangeChk,
  onSelectAllChk,
  onSelectGate,
  onChangeTxt,
  onPrimaryAction,
  onCanvasClickAction,
  onReset,
  onPrev,
  onNext,
  runTrigger,
  resetTrigger,
  paused,
  onTogglePause,
  studioTheme,
  onSelectTheme,
  muted,
  onToggleMute,
  captionsEnabled,
  onToggleCaptions,
  fontScale,
  onCycleFontScale,
  isFav,
  onToggleFav,
  onOpenHelp,
  onOpenTutor,
  onAnimationDone,
  snapA,
  snapB,
  onSetSnapA,
  onSetSnapB,
  challengeMode,
  onToggleChallengeMode,
  challengeAlert,
  predictChoice,
  onAnswerPredict,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const progressLabelRef = useRef<HTMLSpanElement | null>(null);
  const progressPctRef = useRef<HTMLSpanElement | null>(null);

  const [speed, setSpeed] = useState<number>(1);
  const [fullscreen, setFullscreen] = useState(false);
  const [showSweep, setShowSweep] = useState(false);
  const [sweepKey, setSweepKey] = useState<string>('');
  const [animUiState, setAnimUiState] = useState<'idle' | 'running' | 'paused' | 'complete'>('idle');
  const [audioCaption, setAudioCaption] = useState<string>(() => getLatestAudioCaption());

  const clockRef = useRef(0);
  const t0Ref = useRef<number | null>(null);
  const doneFiredRef = useRef(false);
  const dirtyFrameRef = useRef(true);
  const lastProgressRef = useRef<{ pct: number; state: 'idle' | 'running' | 'paused' | 'complete' }>({
    pct: -1,
    state: 'idle',
  });
  const paletteRef = useRef<ThemePalette>(readThemePaletteFromDom(studioTheme));
  const reducedMotionRef = useRef<boolean>(false);

  const valsRef = useRef(vals);
  const calcRef = useRef(calc);
  const pausedRef = useRef(paused);
  const speedRef = useRef(speed);
  const simRef = useRef(sim);
  const onDoneRef = useRef(onAnimationDone);

  valsRef.current = vals;
  calcRef.current = calc;
  pausedRef.current = paused;
  speedRef.current = speed;
  simRef.current = sim;
  onDoneRef.current = onAnimationDone;

  // Cache theme palette whenever studioTheme changes (avoids 60fps getComputedStyle thrash)
  useEffect(() => {
    paletteRef.current = readThemePaletteFromDom(studioTheme);
    dirtyFrameRef.current = true;
  }, [studioTheme]);

  // Mark frame dirty whenever inputs, simulation, or pause state change
  useEffect(() => {
    dirtyFrameRef.current = true;
  }, [sim.id, vals, calc, paused]);

  // Subscribe to live sound captions for visual & hearing accessibility
  useEffect(() => {
    return subscribeAudioCaptions((cap) => setAudioCaption(cap));
  }, []);

  // Track user's OS prefers-reduced-motion preference
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
      dirtyFrameRef.current = true;
    };
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Reset stage clock when switching simulation or clicking Reset
  useEffect(() => {
    clockRef.current = 0;
    t0Ref.current = null;
    doneFiredRef.current = false;
    dirtyFrameRef.current = true;
    setAnimUiState('idle');
    setAudioCaption('');
    if (progressBarRef.current) {
      progressBarRef.current.style.width = '0%';
      progressBarRef.current.classList.remove('bg-[var(--ok)]');
      progressBarRef.current.classList.add('bg-[var(--ac)]');
    }
    if (progressLabelRef.current) progressLabelRef.current.textContent = 'Ready';
    if (progressPctRef.current) progressPctRef.current.textContent = '0%';
    if (canvasRef.current) canvasRef.current.dataset.animState = 'idle';
  }, [sim.id, resetTrigger]);

  useEffect(() => {
    setSweepKey(sim.vars[0]?.[0] || '');
  }, [sim.id, sim.vars]);

  useEffect(() => {
    if (!fullscreen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [fullscreen]);

  // Trigger animation run when primary CTA or text change triggers
  useEffect(() => {
    if (runTrigger === 0) return;
    t0Ref.current = clockRef.current;
    doneFiredRef.current = false;
    dirtyFrameRef.current = true;
  }, [runTrigger]);

  // Crisp HiDPI Canvas Animation Loop (skips hidden/static idle frames and eliminates 60fps React setState)
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const onVisibility = () => {
      if (!document.hidden) {
        lastTs = performance.now();
        dirtyFrameRef.current = true;
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (document.hidden) {
        lastTs = now;
        return;
      }

      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      if (!pausedRef.current) {
        clockRef.current += dt * speedRef.current;
      }

      const curSim = simRef.current;
      const curVals = valsRef.current;
      const curCalc = calcRef.current;
      const rawDur = typeof curSim.dur === 'function' ? curSim.dur(curVals, curCalc) : curSim.dur ?? 4;
      const dur = Math.max(0.5, rawDur);
      const anim = computeAnimState(clockRef.current, t0Ref.current, dur, Boolean(curSim.continuous));

      if (anim.done && !doneFiredRef.current) {
        doneFiredRef.current = true;
        dirtyFrameRef.current = true;
        onDoneRef.current();
      }

      const nextPct = t0Ref.current == null ? 0 : Math.round(anim.p * 100);
      const nextState: 'idle' | 'running' | 'paused' | 'complete' =
        t0Ref.current == null
          ? 'idle'
          : pausedRef.current
            ? 'paused'
            : anim.done
              ? 'complete'
              : 'running';

      const prevProg = lastProgressRef.current;
      if (prevProg.pct !== nextPct || prevProg.state !== nextState) {
        lastProgressRef.current = { pct: nextPct, state: nextState };
        if (progressBarRef.current) {
          progressBarRef.current.style.width = `${nextPct}%`;
          if (nextState === 'complete') {
            progressBarRef.current.classList.remove('bg-[var(--ac)]');
            progressBarRef.current.classList.add('bg-[var(--ok)]');
          } else {
            progressBarRef.current.classList.remove('bg-[var(--ok)]');
            progressBarRef.current.classList.add('bg-[var(--ac)]');
          }
        }
        if (progressPctRef.current) {
          progressPctRef.current.textContent = `${nextPct}%`;
        }
        if (progressLabelRef.current) {
          progressLabelRef.current.textContent =
            nextState === 'idle'
              ? 'Ready'
              : nextState === 'paused'
                ? 'Paused'
                : nextState === 'complete'
                  ? 'Complete'
                  : 'Running';
        }
        if (canvasRef.current) {
          canvasRef.current.dataset.animState = nextState;
        }
        if (prevProg.state !== nextState) {
          setAnimUiState(nextState);
          dirtyFrameRef.current = true;
        }
      }

      const shouldDraw =
        dirtyFrameRef.current ||
        (!pausedRef.current && (anim.active || Boolean(curSim.continuous)));

      if (!shouldDraw) return;
      dirtyFrameRef.current = false;

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(2.5, Math.max(2, window.devicePixelRatio || 1));
        const wLog = 640;
        const hLog = 340;
        const targetW = Math.round(wLog * dpr);
        const targetH = Math.round(hLog * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.clearRect(0, 0, wLog, hLog);
          const drawCtx: DrawContext = {
            clock: clockRef.current,
            t0: t0Ref.current,
            el: anim.el,
            dur,
            runClock: anim.runClock,
            p: anim.p,
            active: anim.active,
            done: anim.done,
            rm: reducedMotionRef.current,
            ...paletteRef.current,
          };
          curSim.draw(ctx, curVals, curCalc, drawCtx);
          ctx.restore();
        }
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!sim.click || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 640;
    const py = ((e.clientY - rect.top) / rect.height) * 340;
    onCanvasClickAction(px, py);
  };

  const handleCanvasKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (!sim.click) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onCanvasClickAction(320, 170);
    }
  };

  const captureSnapshot = (slot: 'A' | 'B') => {
    const varsSummary: Record<string, string> = {};
    sim.vars.forEach(([key, label, , , , , unit]) => {
      varsSummary[label] = `${vals[key]}${unit ? ' ' + unit : ''}`;
    });
    const rec: SnapshotRecord = {
      label: `${slot} (${sim.main(calc)[0]}: ${f(sim.main(calc)[1], 2)} ${sim.main(calc)[2]})`,
      vars: varsSummary,
      readouts: sim.read(calc),
    };
    if (slot === 'A') onSetSnapA(rec);
    else onSetSnapB(rec);
  };

  const applyPreset = (mode: 'low' | 'mid' | 'peak') => {
    sim.vars.forEach(([key, , min, max, step, def]) => {
      let nextVal = def;
      if (mode === 'low') nextVal = min;
      else if (mode === 'peak') nextVal = max;
      else {
        const raw = (min + max) / 2;
        nextVal = Math.round(raw / step) * step;
        nextVal = Number(Math.min(max, Math.max(min, nextVal)).toFixed(4));
      }
      onChangeVar(key, nextVal);
      onCommitVar(key, nextVal);
    });
  };

  const [mainLabel, mainValue, mainUnit] = sim.main(calc);
  const readouts = sim.read(calc);
  const formulaStr = sim.formula
    ? sim.formula(vals, calc)
    : `${mainLabel} = ${f(mainValue, 2)} ${mainUnit}`.trim();

  const isMultiSelectChk = Boolean(sim.chk && (Array.isArray(vals.sel) || Array.isArray(sim.init?.sel)));
  const selectedKeysCount = sim.chk
    ? Object.keys(sim.chk).filter((key) =>
        isMultiSelectChk ? Array.isArray(vals.sel) && vals.sel.includes(key) : Boolean(vals[key])
      ).length
    : 0;
  const totalChkCount = sim.chk ? Object.keys(sim.chk).length : 0;

  const predictionLocked = challengeMode && predictChoice === undefined;

  const activeSweepVar = sim.vars.find(([k]) => k === sweepKey) || sim.vars[0];
  const sweepData = useMemo(() => {
    if (!showSweep || !activeSweepVar) return null;
    const [kVar, label, min, max, , , unit] = activeSweepVar;
    const pts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= 24; i++) {
      const xVal = min + ((max - min) * i) / 24;
      const cSim = sim.calc({ ...vals, [kVar]: xVal });
      const [, yRaw] = sim.main(cSim);
      pts.push({ x: xVal, y: Number.isFinite(yRaw) ? yRaw : 0 });
    }
    const ys = pts.map((pt) => pt.y);
    const yMin = Math.min(...ys);
    const yMax = Math.max(...ys);
    const curX = Number(vals[kVar] ?? min);
    const curY = Number.isFinite(mainValue) ? mainValue : yMin;
    return { kVar, label, min, max, unit, pts, yMin, yMax, curX, curY };
  }, [showSweep, activeSweepVar, sim, vals, mainValue]);

  const formattedMain = `${Number.isFinite(mainValue) ? f(mainValue, Math.abs(mainValue) >= 100 ? 1 : 2) : '∞'}${
    mainUnit ? ' ' + mainUnit : ''
  }`;
  const stateWord =
    animUiState === 'idle'
      ? 'Ready'
      : animUiState === 'paused'
        ? 'Paused'
        : animUiState === 'complete'
          ? 'Experiment Complete'
          : 'Simulation Running';
  const liveVisualCaption = `${stateWord} · ${mainLabel}: ${formattedMain}${
    audioCaption ? ` · Audio: ${audioCaption}` : ''
  }`;

  return (
    <div className="space-y-4">
      <div
        className={`bg-[var(--sf)] border border-[var(--ln)] overflow-hidden ${
          fullscreen
            ? 'fixed inset-2 sm:inset-4 z-50 rounded-xl shadow-2xl flex flex-col overflow-y-auto'
            : 'rounded-xl'
        }`}
      >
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
              onClick={() => setFullscreen((fs) => !fs)}
              aria-label={fullscreen ? 'Exit fullscreen stage' : 'Fullscreen stage'}
              title={fullscreen ? 'Exit fullscreen' : 'Fullscreen stage'}
              className="p-2 rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)] cursor-pointer"
            >
              {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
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
              {muted ? <VolumeX className="w-4 h-4 text-[var(--no)]" /> : <Volume2 className="w-4 h-4" />}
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
                      active
                        ? 'bg-[var(--ac)] text-[var(--onac)] shadow-xs'
                        : 'text-[var(--mu)] hover:text-[var(--ink)]'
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

        {challengeMode && (
          <div
            data-testid="challenge-mode-panel"
            className={`px-4 sm:px-5 py-3.5 border-b border-[var(--ln)] transition-colors ${
              challengeAlert
                ? 'bg-[var(--am)]/15'
                : predictChoice !== undefined
                  ? predictChoice === sim.predict.a
                    ? 'bg-[var(--ok)]/10'
                    : 'bg-[var(--am)]/10'
                  : 'bg-[var(--sf-muted)]/65'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
                {predictionLocked ? (
                  <Lock className="w-3.5 h-3.5 text-[var(--am)]" aria-hidden="true" />
                ) : predictChoice === sim.predict.a ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--ok)]" aria-hidden="true" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 text-[var(--am)]" aria-hidden="true" />
                )}
                <span>
                  {predictionLocked
                    ? 'Challenge Mode — Predict Before Running'
                    : predictChoice === sim.predict.a
                      ? 'Prediction Locked & Verified ✓'
                      : 'Prediction Locked — Watch How Reality Compares!'}
                </span>
              </div>
              <span className="text-[11px] font-mono-num font-semibold text-[var(--mu)]">
                {predictionLocked ? '+20 Bonus Challenge XP' : 'Simulation Unlocked'}
              </span>
            </div>

            <p className="text-sm font-semibold text-[var(--ink)] mb-2">{sim.predict.q}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {sim.predict.o.map((opt, idx) => {
                const picked = predictChoice === idx;
                const answered = predictChoice !== undefined;
                const isRight = idx === sim.predict.a;
                let cls =
                  'text-left px-3 py-2 text-xs sm:text-sm rounded-lg border font-medium transition-colors cursor-pointer ';
                if (answered) {
                  if (isRight) cls += 'border-[var(--ok)] bg-[var(--ok)]/15 text-[var(--ink)] font-semibold';
                  else if (picked) cls += 'border-[var(--no)] bg-[var(--no)]/15 text-[var(--ink)]';
                  else cls += 'border-[var(--ln)] bg-[var(--sf)] text-[var(--mu)] opacity-70';
                } else {
                  cls += 'border-[var(--ln)] bg-[var(--sf)] text-[var(--ink)] hover:border-[var(--ac)]';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    data-testid={`challenge-opt-${idx}`}
                    disabled={answered}
                    onClick={() => onAnswerPredict(idx, isRight)}
                    className={cls}
                  >
                    <span className="font-mono-num text-xs text-[var(--mu)] mr-1.5">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    {opt}
                  </button>
                );
              })}
            </div>
            {predictChoice !== undefined && (
              <p className="text-xs text-[var(--mu)] mt-2 font-medium">{sim.predict.w}</p>
            )}
          </div>
        )}

        <div className="bg-[var(--bg)]/60 p-3 sm:p-4 flex flex-col items-center">
          <div className="w-full max-w-[740px] rounded-lg border border-[var(--ln)] bg-[var(--sf)] overflow-hidden shadow-xs relative">
            <canvas
              ref={canvasRef}
              data-testid="sim-canvas"
              data-sim-id={sim.id}
              data-anim-state={animUiState}
              tabIndex={sim.click ? 0 : undefined}
              onClick={handleCanvasClick}
              onKeyDown={handleCanvasKeyDown}
              role={sim.click ? 'button' : 'img'}
              aria-label={
                sim.click
                  ? `${sim.name} interactive stage (${formattedMain}). Press Enter or Space or click canvas to interact.`
                  : `${sim.name} simulation visualization (${formattedMain})`
              }
              className={`w-full aspect-[640/340] block focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ac)] ${
                sim.click ? 'cursor-crosshair' : ''
              }`}
            />
          </div>

          {!sim.continuous && (
            <div className="w-full max-w-[740px] mt-2.5 flex items-center gap-2.5 text-xs text-[var(--mu)]">
              <span
                ref={progressLabelRef}
                className="font-mono-num uppercase tracking-wider font-semibold min-w-[68px]"
              >
                Ready
              </span>
              <div className="flex-1 h-1.5 bg-[var(--gr)] rounded-full overflow-hidden">
                <div
                  ref={progressBarRef}
                  className="h-full transition-[width] duration-75 bg-[var(--ac)]"
                  style={{ width: '0%' }}
                />
              </div>
              <span ref={progressPctRef} className="font-mono-num w-9 text-right">
                0%
              </span>
            </div>
          )}

          {captionsEnabled && (
            <div
              data-testid="live-captions-bar"
              role="status"
              aria-live="polite"
              className="w-full max-w-[740px] mt-2 px-3 py-1.5 rounded-lg border border-[var(--ln)] bg-[var(--sf)] text-xs text-[var(--ink)] flex items-center justify-between gap-2"
            >
              <span className="flex items-start gap-1.5 min-w-0">
                <Captions className="w-3.5 h-3.5 text-[var(--ac)] shrink-0 mt-0.5" aria-hidden="true" />
                <span className="font-medium leading-snug break-words">{liveVisualCaption}</span>
              </span>
              {sim.click && (
                <button
                  type="button"
                  onClick={() => onCanvasClickAction(320, 170)}
                  className="px-2 py-0.5 rounded border border-[var(--ln)] bg-[var(--bg)] hover:border-[var(--ac)] text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <MousePointerClick className="w-3 h-3 text-[var(--ac)]" aria-hidden="true" />
                  <span>Trigger Stage</span>
                </button>
              )}
            </div>
          )}
        </div>

        <div className="px-4 sm:px-5 py-3 border-t border-[var(--ln)] bg-[var(--sf)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="primary-action-btn"
              onClick={onPrimaryAction}
              className={`px-4 py-2 rounded-lg font-semibold text-sm flex items-center gap-1.5 transition-opacity cursor-pointer ${
                predictionLocked
                  ? 'bg-[var(--am)] text-[#111827] hover:opacity-95'
                  : 'bg-[var(--ac)] text-[var(--onac)] hover:opacity-90'
              }`}
            >
              {predictionLocked ? (
                <Lock className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              )}
              <span>{predictionLocked ? 'Predict Above to Unlock' : sim.lab ? sim.lab(vals) : sim.btn}</span>
            </button>

            <button
              type="button"
              aria-pressed={paused}
              onClick={onTogglePause}
              title="Pause / Resume (P)"
              className="px-3 py-2 rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] text-sm font-semibold flex items-center gap-1.5 hover:border-[var(--ac)] cursor-pointer"
            >
              {paused ? <Play className="w-3.5 h-3.5" aria-hidden="true" /> : <Pause className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{paused ? 'Resume' : 'Pause'}</span>
            </button>

            <button
              type="button"
              onClick={onReset}
              title="Reset parameters & canvas (R)"
              className="px-3 py-2 rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] text-sm font-semibold flex items-center gap-1.5 hover:border-[var(--ac)] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div
              className="flex items-center rounded-lg border border-[var(--ln)] bg-[var(--bg)] p-0.5 text-xs font-mono-num"
              role="group"
              aria-label="Simulation playback speed"
            >
              {[0.5, 1, 2].map((sp) => (
                <button
                  key={sp}
                  type="button"
                  aria-pressed={speed === sp}
                  onClick={() => setSpeed(sp)}
                  className={`px-2 py-1 rounded font-semibold cursor-pointer ${
                    speed === sp ? 'bg-[var(--ac)] text-[var(--onac)]' : 'text-[var(--mu)] hover:text-[var(--ink)]'
                  }`}
                >
                  {sp}×
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous simulation"
                title="Previous (,)"
                className="p-2 rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Next simulation"
                title="Next (.)"
                className="p-2 rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div className="px-4 sm:px-5 py-2.5 border-t border-[var(--ln)] bg-[var(--sf-muted)]/60 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-start gap-2 text-xs sm:text-sm min-w-0">
            <FunctionSquare className="w-4 h-4 text-[var(--ac)] shrink-0 mt-0.5" aria-hidden="true" />
            <span className="font-mono-num font-medium text-[var(--ink)] break-words">{formulaStr}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs flex-wrap">
            {sim.vars.length > 0 && (
              <button
                type="button"
                aria-pressed={showSweep}
                onClick={() => setShowSweep((s) => !s)}
                className={`px-2.5 py-1 rounded border font-semibold flex items-center gap-1 cursor-pointer ${
                  showSweep
                    ? 'border-[var(--ac)] bg-[var(--ac)] text-[var(--onac)]'
                    : 'border-[var(--ln)] bg-[var(--sf)] text-[var(--ink)] hover:border-[var(--ac)]'
                }`}
              >
                <TrendingUp className="w-3 h-3" aria-hidden="true" />
                Sweep Chart
              </button>
            )}
            <button
              type="button"
              onClick={() => captureSnapshot('A')}
              className="px-2.5 py-1 rounded border border-[var(--ln)] bg-[var(--sf)] text-[var(--ink)] font-semibold hover:border-[var(--ac)] flex items-center gap-1 cursor-pointer"
            >
              <Pin className="w-3 h-3 text-[var(--ac)]" aria-hidden="true" />
              Pin A
            </button>
            <button
              type="button"
              onClick={() => captureSnapshot('B')}
              className="px-2.5 py-1 rounded border border-[var(--ln)] bg-[var(--sf)] text-[var(--ink)] font-semibold hover:border-[var(--ac)] flex items-center gap-1 cursor-pointer"
            >
              <Pin className="w-3 h-3 text-[var(--am)]" aria-hidden="true" />
              Pin B
            </button>
            {(snapA || snapB) && (
              <button
                type="button"
                onClick={() => {
                  onSetSnapA(null);
                  onSetSnapB(null);
                }}
                className="px-2 py-1 text-[var(--mu)] hover:text-[var(--no)] font-semibold cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {sweepData && (
        <SweepChart
          sweepData={sweepData}
          mainLabel={mainLabel}
          mainUnit={mainUnit}
          vars={sim.vars}
          onChangeSweepKey={setSweepKey}
        />
      )}

      <SnapshotCompare snapA={snapA} snapB={snapB} readouts={readouts} vars={sim.vars} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--mu)]">Parameters</h2>
            <div className="flex items-center gap-1.5 flex-wrap">
              {sim.vars.length > 0 && (
                <div className="flex items-center rounded-md border border-[var(--ln)] bg-[var(--bg)] p-0.5 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => applyPreset('low')}
                    title="Jump all parameters to minimum bounds"
                    className="px-2 py-0.5 rounded text-[var(--mu)] hover:text-[var(--ink)] hover:bg-[var(--sf)] cursor-pointer"
                  >
                    Min
                  </button>
                  <button
                    type="button"
                    onClick={onReset}
                    title="Restore standard experiment preset"
                    className="px-2 py-0.5 rounded text-[var(--mu)] hover:text-[var(--ink)] hover:bg-[var(--sf)] cursor-pointer"
                  >
                    Default
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset('peak')}
                    title="Push all parameters to peak maximums"
                    className="px-2 py-0.5 rounded text-[var(--mu)] hover:text-[var(--ink)] hover:bg-[var(--sf)] cursor-pointer"
                  >
                    Peak
                  </button>
                </div>
              )}
              {sim.lab && <span className="text-xs font-semibold text-[var(--ac)]">{sim.lab(vals)}</span>}
            </div>
          </div>

          {sim.id === 'gate' && (
            <div className="space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--mu)]">
                Select Any Logic Gate
              </div>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Logic gate selector">
                {LOGIC_GATES.map((gName, idx) => {
                  const active = (vals.g || 0) === idx;
                  return (
                    <button
                      key={gName}
                      type="button"
                      aria-pressed={active}
                      data-testid={`gate-btn-${gName}`}
                      onClick={() => onSelectGate(idx)}
                      className={`px-3 py-1.5 rounded-md border text-xs font-mono-num font-bold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--ink)] text-[var(--sf)] border-[var(--ink)] shadow-xs'
                          : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--ln)] hover:border-[var(--ac)]'
                      }`}
                    >
                      {gName}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {sim.vars.map(([key, label, min, max, step, , unit]) => {
            const val = Number(vals[key] ?? min);
            return (
              <div key={key} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <label htmlFor={`var-${sim.id}-${key}`} className="font-semibold text-[var(--ink)]">
                    {label}
                  </label>
                  <span className="font-mono-num font-bold text-[var(--ac)]">
                    {val}
                    {unit ? ` ${unit}` : ''}
                  </span>
                </div>
                <input
                  id={`var-${sim.id}-${key}`}
                  data-var-key={key}
                  type="range"
                  min={min}
                  max={max}
                  step={step}
                  value={val}
                  aria-valuetext={`${val}${unit ? ' ' + unit : ''}`}
                  onChange={(e) => onChangeVar(key, parseFloat(e.target.value))}
                  onMouseUp={(e) => onCommitVar(key, parseFloat((e.target as HTMLInputElement).value))}
                  onTouchEnd={(e) => onCommitVar(key, parseFloat((e.target as HTMLInputElement).value))}
                  onKeyUp={(e) => onCommitVar(key, parseFloat((e.target as HTMLInputElement).value))}
                  className="lab-slider"
                />
                <div className="flex justify-between text-[11px] font-mono-num text-[var(--mu)]">
                  <span>
                    {min}
                    {unit ? ` ${unit}` : ''}
                  </span>
                  <span>
                    {max}
                    {unit ? ` ${unit}` : ''}
                  </span>
                </div>
              </div>
            );
          })}

          {sim.chk && (
            <div className="space-y-2.5 pt-1 border-t border-[var(--ln)]/60">
              {totalChkCount > 1 && (
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--mu)]">
                    Options ({selectedKeysCount}/{totalChkCount} selected)
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      data-testid="chk-select-all"
                      onClick={() => onSelectAllChk(true)}
                      className="px-2.5 py-1 text-xs font-semibold rounded border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)] cursor-pointer"
                    >
                      Select all
                    </button>
                    <button
                      type="button"
                      data-testid="chk-clear-all"
                      onClick={() => onSelectAllChk(false)}
                      className="px-2.5 py-1 text-xs font-semibold rounded border border-[var(--ln)] bg-[var(--bg)] text-[var(--mu)] hover:text-[var(--ink)] cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-x-4 gap-y-2">
                {Object.entries(sim.chk).map(([key, lbl]) => {
                  const isChecked = isMultiSelectChk
                    ? Array.isArray(vals.sel) && vals.sel.includes(key)
                    : Boolean(vals[key]);
                  return (
                    <label
                      key={key}
                      className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink)] cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        data-testid={`chk-${key}`}
                        checked={isChecked}
                        onChange={(e) => onChangeChk(key, e.target.checked)}
                        className="w-4 h-4 accent-[var(--ac)] rounded cursor-pointer"
                      />
                      <span>{lbl}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {sim.txt && (
            <div className="space-y-1.5 pt-1">
              <label htmlFor={`txt-${sim.id}`} className="block text-sm font-semibold text-[var(--ink)]">
                {sim.txt}
              </label>
              <input
                id={`txt-${sim.id}`}
                data-testid={`txt-input-${sim.id}`}
                type="text"
                maxLength={24}
                value={String(vals.text ?? vals.msg ?? '')}
                onChange={(e) => onChangeTxt(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono-num rounded-md border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] focus:outline-none focus:border-[var(--ac)]"
              />
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-4 flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--mu)] mb-3">Live Readouts</h2>
            <div className="p-3.5 rounded-lg border border-[var(--ln)] bg-[var(--bg)] mb-3">
              <div className="text-xs font-semibold text-[var(--mu)]">{mainLabel}</div>
              <div className="text-2xl sm:text-3xl font-bold font-mono-num text-[var(--ink)] mt-0.5">
                {Number.isFinite(mainValue) ? f(mainValue, Math.abs(mainValue) >= 100 ? 1 : 2) : '∞'}
                {mainUnit && <span className="text-base font-semibold text-[var(--mu)] ml-1.5">{mainUnit}</span>}
              </div>
            </div>

            <div className="divide-y divide-[var(--ln)] border border-[var(--ln)] rounded-lg overflow-hidden">
              {readouts.map(([label, value]) => (
                <div key={label} className="px-3 py-2 flex items-center justify-between gap-2 text-sm bg-[var(--sf)]">
                  <span className="text-[var(--mu)]">{label}</span>
                  <span className="font-mono-num font-semibold text-[var(--ink)] text-right">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {sim.click && (
            <p className="text-xs text-[var(--mu)]">
              Tip: Click inside the stage—or focus the canvas and press Enter/Space—to interact with this experiment.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
