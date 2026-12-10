import type { SimDef } from '../types/sim';

let AC: AudioContext | null = null;
let mute = false;
let activeNodes: AudioScheduledSourceNode[] | null = null;
let compressor: DynamicsCompressorNode | null = null;

type CaptionListener = (caption: string) => void;
const captionListeners = new Set<CaptionListener>();
let latestAudioCaption = '';

export function subscribeAudioCaptions(listener: CaptionListener): () => void {
  captionListeners.add(listener);
  return () => {
    captionListeners.delete(listener);
  };
}

export function getLatestAudioCaption(): string {
  return latestAudioCaption;
}

export function emitAudioCaption(caption: string): void {
  const trimmed = caption.trim();
  if (!trimmed) return;
  latestAudioCaption = trimmed;
  captionListeners.forEach((fn) => fn(trimmed));
}

export function setMuted(m: boolean): void {
  mute = m;
  if (mute) stopAudio();
}

export function isMuted(): boolean {
  return mute;
}

function getAC(): AudioContext | null {
  if (mute || typeof window === 'undefined') return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!AC) {
      AC = new AudioCtx();
      compressor = AC.createDynamicsCompressor();
      compressor.threshold.value = -12;
      compressor.ratio.value = 6;
      compressor.connect(AC.destination);
    }
    if (AC.state === 'suspended') {
      void AC.resume();
    }
    return AC;
  } catch {
    return null;
  }
}

function getDest(ctx: AudioContext): AudioNode {
  return compressor || ctx.destination;
}

export function computeGainForSim(
  snd: SimDef['snd'],
  s: Record<string, any>,
  c: Record<string, any>
): number {
  if (snd.vol) {
    return Math.max(0.001, Math.min(0.45, snd.vol(s, c)));
  }
  if (typeof s.db === 'number') {
    if (s.db <= 0) return 0.001;
    const norm = Math.max(0, Math.min(1, s.db / 140));
    return 0.002 + 0.36 * Math.pow(norm, 2.1);
  }
  if (typeof s.A === 'number') {
    const norm = Math.max(0.1, Math.min(1, s.A / 10));
    return 0.015 + 0.22 * Math.pow(norm, 1.5);
  }
  return 0.08;
}

export function describeSimSound(
  sim: Pick<SimDef, 'name' | 'snd'>,
  s: Record<string, any>,
  c: Record<string, any>
): string {
  const w0 = sim.snd;
  if (!w0) return '';
  const evalVal = (q: number | ((s0: Record<string, any>, c0: Record<string, any>) => number)) =>
    typeof q === 'function' ? q(s, c) : q;
  const startHz = Math.round(Math.max(20, Math.min(20000, evalVal(w0.a))));
  const endHz = Math.round(Math.max(20, Math.min(20000, evalVal(w0.b))));
  const durSec = Math.max(0.3, evalVal(w0.d)).toFixed(1);
  const trend =
    Math.abs(endHz - startHz) < 8
      ? `steady ${startHz} Hz tone`
      : endHz > startHz
        ? `rising pitch (${startHz} Hz → ${endHz} Hz)`
        : `falling pitch (${startHz} Hz → ${endHz} Hz)`;
  return `${sim.name}: ${trend} over ${durSec}s${mute ? ' [muted]' : ''}`;
}

function ping(
  ctx: AudioContext,
  freq: number,
  t: number,
  len = 0.4,
  v = 0.1,
  ty: OscillatorType = 'triangle'
): OscillatorNode {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = ty;
  o.frequency.value = Math.max(20, Math.min(20000, freq));
  g.gain.setValueAtTime(0.0005, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.001, v), t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0005, t + len);
  o.connect(g);
  g.connect(getDest(ctx));
  o.start(t);
  o.stop(t + len + 0.05);
  return o;
}

export function stopAudio(): void {
  if (activeNodes) {
    activeNodes.forEach((o) => {
      try {
        o.stop();
      } catch {
        // already stopped
      }
    });
    activeNodes = null;
  }
}

export function playSimSound(sim: SimDef, s: Record<string, any>, c: Record<string, any>): void {
  if (!sim.snd) return;
  emitAudioCaption(describeSimSound(sim, s, c));
  const ctx = getAC();
  if (!ctx) return;
  stopAudio();
  try {
    const w0 = sim.snd;
    const evalVal = (q: number | ((s0: Record<string, any>, c0: Record<string, any>) => number)) =>
      typeof q === 'function' ? q(s, c) : q;

    const d = Math.max(0.3, evalVal(w0.d));
    const a = Math.max(20, Math.min(20000, evalVal(w0.a)));
    const b = Math.max(20, Math.min(20000, evalVal(w0.b)));
    const vol = computeGainForSim(w0, s, c);

    const n = ctx.currentTime;
    const nodes: AudioScheduledSourceNode[] = [];
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = w0.real ? 'sine' : w0.w || 'sine';
    o.frequency.setValueAtTime(a, n);
    if (w0.real) {
      o.frequency.linearRampToValueAtTime(b, n + d);
    } else {
      o.frequency.exponentialRampToValueAtTime(b, n + d);
    }

    if (w0.l && !w0.real) {
      const l = ctx.createOscillator();
      const lg = ctx.createGain();
      l.frequency.value = w0.l;
      lg.gain.value = Math.min(a, b) * 0.18;
      l.connect(lg);
      lg.connect(o.frequency);
      l.start(n);
      l.stop(n + d);
      nodes.push(l);
    }

    if (w0.p) {
      const m = ctx.createOscillator();
      const mg = ctx.createGain();
      m.frequency.value = w0.p;
      mg.gain.value = vol * 0.7;
      m.connect(mg);
      mg.connect(g.gain);
      m.start(n);
      m.stop(n + d);
      nodes.push(m);
    }

    g.gain.setValueAtTime(0.0005, n);
    g.gain.exponentialRampToValueAtTime(vol, n + 0.06);
    g.gain.setValueAtTime(vol, n + Math.max(0.08, d - 0.08));
    g.gain.exponentialRampToValueAtTime(0.0005, n + d);
    o.connect(g);
    g.connect(getDest(ctx));
    o.start(n);
    o.stop(n + d + 0.05);
    nodes.push(o);

    (w0.n || []).forEach((f0, i) => {
      nodes.push(ping(ctx, f0, n + d + i * 0.11, 0.45, Math.min(0.12, vol * 1.1)));
    });
    activeNodes = nodes;
  } catch {
    // ignore WebAudio failures
  }
}

export function playBeatSound(f1: number, f2: number, dur = 3): void {
  const beatHz = Math.abs(f1 - f2);
  emitAudioCaption(
    `Acoustic beats: ${Math.round(f1)} Hz + ${Math.round(f2)} Hz (${beatHz.toFixed(1)} Hz pulse rate)${mute ? ' [muted]' : ''}`
  );
  const ctx = getAC();
  if (!ctx) return;
  stopAudio();
  try {
    const n = ctx.currentTime;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, n);
    g.gain.exponentialRampToValueAtTime(0.08, n + 0.05);
    g.gain.setValueAtTime(0.08, n + dur - 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, n + dur);
    g.connect(getDest(ctx));

    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.frequency.value = Math.max(40, Math.min(4000, f1));
    o2.frequency.value = Math.max(40, Math.min(4000, f2));
    o1.connect(g);
    o2.connect(g);
    o1.start(n);
    o2.start(n);
    o1.stop(n + dur + 0.04);
    o2.stop(n + dur + 0.04);
    activeNodes = [o1, o2];
  } catch {
    // ignore
  }
}

export function playWinChime(): void {
  emitAudioCaption(`Goal achieved chime (ascending major arpeggio)${mute ? ' [muted]' : ''}`);
  const ctx = getAC();
  if (!ctx) return;
  const n = ctx.currentTime;
  [523, 659, 784, 1047].forEach((f0, i) => ping(ctx, f0, n + i * 0.1, 0.45, 0.05, 'sine'));
}

export function playCorrectSound(): void {
  emitAudioCaption(`Correct answer chime (rising interval)${mute ? ' [muted]' : ''}`);
  const ctx = getAC();
  if (!ctx) return;
  const n = ctx.currentTime;
  ping(ctx, 587, n, 0.25, 0.05, 'sine');
  ping(ctx, 784, n + 0.09, 0.35, 0.05, 'sine');
}

export function playWrongSound(): void {
  emitAudioCaption(`Incorrect cue (descending tone)${mute ? ' [muted]' : ''}`);
  const ctx = getAC();
  if (!ctx) return;
  const n = ctx.currentTime;
  ping(ctx, 330, n, 0.22, 0.04, 'sine');
  ping(ctx, 262, n + 0.11, 0.3, 0.04, 'sine');
}

export function playTick(): void {
  const ctx = getAC();
  if (!ctx) return;
  ping(ctx, 660, ctx.currentTime, 0.06, 0.02, 'sine');
}

export function sanitizeTranscriptOutput(raw: string): string {
  let cleaned = raw
    .trim()
    .replace(/^["'`]+|["'`]+$/g, '')
    .trim();
  if (!cleaned) return '';

  const timestampToken = /^(?:\d{1,2}:)?\d{1,2}:\d{2}(?:\.\d+)?(?:\s*[-–—]\s*(?:\d{1,2}:)?\d{1,2}:\d{2}(?:\.\d+)?)?\s*/;
  const noiseToken = /^[\[(]\s*(?:silence|silent|no speech|no audio|inaudible|blank_audio|blank audio|music|noise|background noise|unintelligible|pause)\s*[\])]\s*/i;

  let prev = '';
  while (cleaned && cleaned !== prev) {
    prev = cleaned;
    cleaned = cleaned.replace(timestampToken, '').replace(noiseToken, '').trim();
  }
  return cleaned;
}
