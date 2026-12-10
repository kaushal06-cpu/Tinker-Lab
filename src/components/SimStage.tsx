import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Captions,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FunctionSquare,
  Lock,
  MousePointerClick,
  Pause,
  Pin,
  Play,
  RotateCcw,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import type { DrawContext, SimDef, SnapshotRecord } from '../types/sim';
import type { StudioTheme } from '../utils/storage';
import { computeAnimState } from '../utils/simLogic';
import { f } from '../utils/canvasHelpers';
import { getLatestAudioCaption, subscribeAudioCaptions } from '../utils/audio';
import { SweepChart } from './SweepChart';
import { SnapshotCompare } from './SnapshotCompare';
import { StageToolbar } from './stage/StageToolbar';
import { StageControls } from './stage/StageControls';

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
        (!pausedRef.current &&
          (anim.active || Boolean(curSim.continuous) || (Boolean(curSim.idleAnim) && t0Ref.current == null)));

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
        <StageToolbar
          sim={sim}
          challengeMode={challengeMode}
          captionsEnabled={captionsEnabled}
          fullscreen={fullscreen}
          isFav={isFav}
          muted={muted}
          fontScale={fontScale}
          studioTheme={studioTheme}
          onToggleChallengeMode={onToggleChallengeMode}
          onOpenTutor={onOpenTutor}
          onToggleCaptions={onToggleCaptions}
          onToggleFullscreen={() => setFullscreen((fs) => !fs)}
          onToggleFav={onToggleFav}
          onToggleMute={onToggleMute}
          onCycleFontScale={onCycleFontScale}
          onSelectTheme={onSelectTheme}
          onOpenHelp={onOpenHelp}
        />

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

      <StageControls
        sim={sim}
        vals={vals}
        mainLabel={mainLabel}
        mainValue={mainValue}
        mainUnit={mainUnit}
        readouts={readouts}
        onChangeVar={onChangeVar}
        onCommitVar={onCommitVar}
        onChangeChk={onChangeChk}
        onSelectAllChk={onSelectAllChk}
        onSelectGate={onSelectGate}
        onChangeTxt={onChangeTxt}
        onApplyPreset={applyPreset}
        onReset={onReset}
      />
    </div>
  );
};
