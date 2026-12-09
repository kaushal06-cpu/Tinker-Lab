import type { SimDef, SimGoal, Difficulty, SimQuiz, SimVarTuple, DrawContext } from '../types/sim';
import { P, T, arrow, captionBanner, drawInstrumentCard, f, fm, flow, plot, stepTag } from '../utils/canvasHelpers';

export type VizSpec =
  | {
      kind: 'wave';
      freq: number;
      amp: number;
      speed?: number;
      col?: string;
      col2?: string;
      secondWaveFreq?: number;
      step1: string;
      step2: string;
      banner: string;
      unitTag?: string;
    }
  | {
      kind: 'flowCircuit';
      srcLbl: string;
      loadLbl: string;
      flowSpeed: number;
      dotCount?: number;
      col?: string;
      gaugePct: number;
      step1: string;
      step2: string;
      banner: string;
    }
  | {
      kind: 'curve';
      xMin: number;
      xMax: number;
      yMin: number;
      yMax: number;
      xLabel: string;
      yLabel: string;
      fn: (x: number) => number;
      fn2?: (x: number) => number;
      curX: number;
      curLabel: string;
      targetY?: number;
      targetLabel?: string;
      col?: string;
      step1: string;
      step2: string;
      banner: string;
    }
  | {
      kind: 'trajectory';
      mode: 'orbit' | 'arc' | 'spin';
      angleRad: number;
      radiusPct: number;
      speedScale: number;
      emoji: string;
      centerLabel: string;
      col?: string;
      step1: string;
      step2: string;
      banner: string;
    }
  | {
      kind: 'balance';
      leftLbl: string;
      rightLbl: string;
      leftVal: number;
      rightVal: number;
      unit: string;
      tiltDeg: number;
      step1: string;
      step2: string;
      banner: string;
    }
  | {
      kind: 'particles';
      count: number;
      speedScale: number;
      chamberLbl: string;
      hotness: number; // 0..1
      col?: string;
      step1: string;
      step2: string;
      banner: string;
    }
  | {
      kind: 'beamOptics';
      inDeg: number;
      outDeg: number;
      transmitPct: number;
      mediumLbl: string;
      col?: string;
      step1: string;
      step2: string;
      banner: string;
    }
  | {
      kind: 'meterBars';
      bars: Array<{ label: string; value: number; max: number; text: string; col?: string }>;
      dialPct: number;
      dialTitle: string;
      dialText: string;
      step1: string;
      step2: string;
      banner: string;
    }
  | {
      kind: 'layers';
      topLbl: string;
      midLbl: string;
      botLbl: string;
      passPct: number;
      colTop?: string;
      colMid?: string;
      colBot?: string;
      step1: string;
      step2: string;
      banner: string;
    }
  | {
      kind: 'neuralGrid';
      nodes: string[];
      activeNodes: number;
      signalSpeed: number;
      col?: string;
      step1: string;
      step2: string;
      banner: string;
    };

export interface ExpLabConfig {
  id: string;
  topic: string;
  lvl: Difficulty;
  name: string;
  blurb: string;
  btn: string;
  dur?: number;
  vars: SimVarTuple[];
  calc: (s: Record<string, number>) => Record<string, any>;
  formula: (s: Record<string, number>, c: Record<string, any>) => string;
  main: (c: Record<string, any>) => [string, number, string];
  read: (c: Record<string, any>) => Array<[string, string]>;
  idea: (s: Record<string, number>, c: Record<string, any>) => string;
  goal: SimGoal;
  predict: SimQuiz;
  quiz: [SimQuiz, SimQuiz];
  viz: (s: Record<string, number>, c: Record<string, any>) => VizSpec;
}

function drawViz(x: CanvasRenderingContext2D, v: VizSpec, k: DrawContext): void {
  const p = k.t0 == null ? 1 : k.p;
  const clk = k.t0 == null ? 0 : k.runClock;

  if (v.kind === 'wave') {
    const col = v.col || k.ac;
    drawInstrumentCard(x, k, 28, 56, 584, 224, col);
    const phase = clk * (v.speed ?? 6.5);
    const cy = 168;
    const ampPx = Math.max(8, Math.min(68, v.amp));
    // Axis baseline
    x.strokeStyle = k.ln;
    x.lineWidth = 1.5;
    x.beginPath();
    x.moveTo(54, cy);
    x.lineTo(586, cy);
    x.stroke();

    if (v.secondWaveFreq != null) {
      x.strokeStyle = v.col2 || k.am;
      x.lineWidth = 2.2;
      x.beginPath();
      for (let i = 0; i <= 140; i++) {
        const px = 56 + (i / 140) * 528;
        const u = (i / 140) * 2 * P * v.secondWaveFreq;
        const py = cy - ampPx * 0.6 * Math.sin(u - phase * 0.8);
        if (i === 0) x.moveTo(px, py);
        else x.lineTo(px, py);
      }
      x.stroke();
    }

    x.strokeStyle = col;
    x.lineWidth = 3.5;
    x.beginPath();
    for (let i = 0; i <= 160; i++) {
      const px = 56 + (i / 160) * 528;
      const u = (i / 160) * 2 * P * Math.max(0.5, v.freq);
      const py = cy - ampPx * Math.sin(u - phase);
      if (i === 0) x.moveTo(px, py);
      else x.lineTo(px, py);
    }
    x.stroke();

    // Travelling crest highlight dot
    const dotX = 56 + ((p * 0.8 + 0.1) % 1) * 528;
    const dotU = ((dotX - 56) / 528) * 2 * P * Math.max(0.5, v.freq);
    const dotY = cy - ampPx * Math.sin(dotU - phase);
    x.fillStyle = k.ok;
    x.beginPath();
    x.arc(dotX, dotY, 7, 0, 2 * P);
    x.fill();
    if (v.unitTag) T(x, v.unitTag, 574, 82, col, 12.5, 'right', 'bold ');
  } else if (v.kind === 'flowCircuit') {
    const col = v.col || k.ac;
    drawInstrumentCard(x, k, 40, 62, 560, 214, col);
    const pts: Array<[number, number]> = [
      [130, 114],
      [510, 114],
      [510, 224],
      [130, 224],
    ];
    x.strokeStyle = k.mu;
    x.lineWidth = 4;
    x.strokeRect(130, 114, 380, 110);

    // Moving carrier dots along path
    const nDots = Math.max(4, Math.min(20, v.dotCount ?? 12));
    flow(x, clk, pts, Math.max(0.06, v.flowSpeed), col, nDots, 0);

    // Source badge left & load badge right
    x.fillStyle = k.sf;
    x.strokeStyle = col;
    x.lineWidth = 2.5;
    x.beginPath();
    x.roundRect(66, 134, 128, 70, 10);
    x.fill();
    x.stroke();
    T(x, v.srcLbl, 130, 174, col, 13, 'center', 'bold ');

    x.fillStyle = k.sf;
    x.strokeStyle = k.ok;
    x.beginPath();
    x.roundRect(446, 134, 128, 70, 10);
    x.fill();
    x.stroke();
    T(x, v.loadLbl, 510, 174, k.ok, 13, 'center', 'bold ');

    // Active gauge strip center
    const barW = 200;
    const pct = Math.max(0.05, Math.min(1, v.gaugePct)) * p;
    x.fillStyle = k.gr;
    x.fillRect(220, 158, barW, 18);
    x.fillStyle = col;
    x.fillRect(220, 158, barW * pct, 18);
    T(x, `${f(Math.min(100, v.gaugePct * 100), 0)}% Active Flow`, 320, 196, k.ink, 12, 'center', 'bold ');
  } else if (v.kind === 'curve') {
    const col = v.col || k.ac;
    const g = plot(x, k, 74, 56, 510, 204, v.xMin, v.xMax, v.yMin, v.yMax, {
      xLabel: v.xLabel,
      yLabel: v.yLabel,
    });
    g.area(v.fn, col, 0.1);
    if (v.fn2) g.line(v.fn2, k.gr);
    if (v.targetY != null) g.hLine(v.targetY, k.ok, v.targetLabel);
    g.line((vx) => (k.t0 == null || vx <= v.xMin + (v.xMax - v.xMin) * p ? v.fn(vx) : NaN), col);
    const sx = v.xMin + (v.curX - v.xMin) * p;
    const sy = Math.max(v.yMin, Math.min(v.yMax, v.fn(sx)));
    g.labelDot(sx, sy, k.am, v.curLabel);
  } else if (v.kind === 'trajectory') {
    const col = v.col || k.ac;
    drawInstrumentCard(x, k, 36, 56, 568, 224, col);
    if (v.mode === 'orbit') {
      const cx = 240;
      const cy = 172;
      const rPx = 42 + Math.min(82, v.radiusPct * 78);
      x.strokeStyle = k.ln;
      x.setLineDash([5, 4]);
      x.lineWidth = 2;
      x.beginPath();
      x.arc(cx, cy, rPx, 0, 2 * P);
      x.stroke();
      x.setLineDash([]);
      x.fillStyle = k.am;
      x.beginPath();
      x.arc(cx, cy, 18, 0, 2 * P);
      x.fill();
      T(x, v.centerLabel, cx, cy + 32, k.ink, 11.5, 'center', 'bold ');
      const ang = -P / 2 + clk * (1.2 + v.speedScale * 1.4);
      const bx = cx + rPx * Math.cos(ang);
      const by = cy + rPx * Math.sin(ang);
      T(x, v.emoji, bx, by + 8, k.ink, 24, 'center');
      arrow(x, bx, by, bx - Math.sin(ang) * 34, by + Math.cos(ang) * 34, k.ok, 2.5);
      T(x, v.step2, 470, 168, col, 15, 'center', 'bold ');
    } else if (v.mode === 'spin') {
      const cx = 240;
      const cy = 172;
      const rPx = 56 + v.radiusPct * 28;
      const rot = clk * (1.5 + v.speedScale * 4);
      x.strokeStyle = col;
      x.lineWidth = 4;
      x.beginPath();
      x.arc(cx, cy, rPx, 0, 2 * P);
      x.stroke();
      for (let i = 0; i < 4; i++) {
        const a = rot + (i * P) / 2;
        x.beginPath();
        x.moveTo(cx, cy);
        x.lineTo(cx + rPx * Math.cos(a), cy + rPx * Math.sin(a));
        x.stroke();
      }
      T(x, v.emoji, cx, cy + 8, k.ink, 24, 'center');
      T(x, v.centerLabel, cx, 266, k.ink, 12, 'center', 'bold ');
      T(x, v.step2, 470, 168, col, 15, 'center', 'bold ');
    } else {
      // arc mode
      const sx = 86;
      const sy = 242;
      const dx = 340 * Math.max(0.25, Math.min(1, v.radiusPct));
      const apex = 115 * Math.sin(Math.max(0.2, Math.min(1.4, v.angleRad)));
      x.strokeStyle = k.ln;
      x.setLineDash([4, 4]);
      x.beginPath();
      x.moveTo(sx, sy);
      x.quadraticCurveTo(sx + dx / 2, sy - apex * 2, sx + dx, sy);
      x.stroke();
      x.setLineDash([]);
      const u = p;
      const px = (1 - u) * (1 - u) * sx + 2 * (1 - u) * u * (sx + dx / 2) + u * u * (sx + dx);
      const py = (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * (sy - apex * 2) + u * u * sy;
      T(x, v.emoji, px, py + 6, k.ink, 26, 'center');
      T(x, v.centerLabel, sx + dx / 2, 264, k.ink, 12, 'center', 'bold ');
      T(x, v.step2, 515, 168, col, 14.5, 'center', 'bold ');
    }
  } else if (v.kind === 'balance') {
    drawInstrumentCard(x, k, 34, 56, 572, 224, k.ac);
    const cx = 320;
    const cy = 198;
    x.fillStyle = k.mu;
    x.beginPath();
    x.moveTo(cx, cy);
    x.lineTo(cx - 24, cy + 56);
    x.lineTo(cx + 24, cy + 56);
    x.closePath();
    x.fill();

    const wobble = k.t0 == null ? 0 : Math.sin(p * P * 3) * (1 - p) * 4;
    const curTilt = ((v.tiltDeg * p + wobble) * P) / 180;
    x.save();
    x.translate(cx, cy);
    x.rotate(curTilt);
    x.fillStyle = k.ac;
    x.fillRect(-190, -6, 380, 12);
    x.fillStyle = k.ok;
    x.fillRect(-164, -Math.min(72, 18 + (v.leftVal / Math.max(1, v.leftVal + v.rightVal)) * 75), 54, Math.min(72, 18 + (v.leftVal / Math.max(1, v.leftVal + v.rightVal)) * 75));
    x.fillStyle = k.am;
    x.fillRect(110, -Math.min(72, 18 + (v.rightVal / Math.max(1, v.leftVal + v.rightVal)) * 75), 54, Math.min(72, 18 + (v.rightVal / Math.max(1, v.leftVal + v.rightVal)) * 75));
    T(x, `${v.leftLbl}: ${f(v.leftVal, 1)} ${v.unit}`, -137, 28, k.ok, 12.5, 'center', 'bold ');
    T(x, `${v.rightLbl}: ${f(v.rightVal, 1)} ${v.unit}`, 137, 28, k.am, 12.5, 'center', 'bold ');
    x.restore();
  } else if (v.kind === 'particles') {
    const col = v.col || (v.hotness > 0.65 ? k.no : v.hotness > 0.35 ? k.am : k.ac);
    drawInstrumentCard(x, k, 46, 56, 548, 224, col);
    x.fillStyle = col + '14';
    x.fillRect(62, 82, 340, 180);
    x.strokeStyle = k.ink;
    x.lineWidth = 2.5;
    x.strokeRect(62, 82, 340, 180);
    T(x, v.chamberLbl, 232, 74, k.ink, 12.5, 'center', 'bold ');

    const n = Math.max(4, Math.min(36, Math.round(v.count)));
    const spd = 0.6 + v.speedScale * 2.4;
    for (let i = 0; i < n; i++) {
      const px = 76 + (0.5 + 0.5 * Math.sin(i * 1.9 + clk * spd * (1 + (i % 3) * 0.25))) * 312;
      const py = 96 + (0.5 + 0.5 * Math.cos(i * 2.7 + clk * spd * (1.1 + (i % 4) * 0.2))) * 152;
      x.fillStyle = i % 3 === 0 ? k.ok : col;
      x.beginPath();
      x.arc(px, py, 5.5, 0, 2 * P);
      x.fill();
    }
    T(x, v.step1, 502, 146, col, 14, 'center', 'bold ');
    T(x, v.step2, 502, 182, k.ink, 13, 'center', 'bold ');
  } else if (v.kind === 'beamOptics') {
    const col = v.col || k.am;
    drawInstrumentCard(x, k, 32, 56, 576, 224, col);
    // Optical interface vertical divider
    x.fillStyle = k.ac + '22';
    x.fillRect(320, 74, 260, 190);
    x.strokeStyle = k.ink;
    x.lineWidth = 2.5;
    x.beginPath();
    x.moveTo(320, 74);
    x.lineTo(320, 264);
    x.stroke();
    T(x, v.mediumLbl, 450, 96, k.ac, 12.5, 'center', 'bold ');

    const r1 = (v.inDeg * P) / 180;
    const r2 = (v.outDeg * P) / 180;
    const ix = 320 - Math.cos(r1) * 165;
    const iy = 170 - Math.sin(r1) * 95;
    arrow(x, ix, iy, 320, 170, col, 3.5);
    if (k.t0 != null) flow(x, clk, [[ix, iy], [320, 170]], 0.28, col, 3, 1);

    // Transmitted vs reflected rays
    if (v.transmitPct > 5) {
      const tx = 320 + Math.cos(r2) * 170;
      const ty = 170 + Math.sin(r2) * 95;
      arrow(x, 320, 170, tx, ty, k.ok, 3);
      if (k.t0 != null) flow(x, clk, [[320, 170], [tx, ty]], 0.28, k.ok, 3, 1);
    }
    if (v.transmitPct < 98) {
      const rx = 320 - Math.cos(r1) * 140;
      const ry = 170 + Math.sin(r1) * 85;
      arrow(x, 320, 170, rx, ry, k.no, 2.5);
      if (k.t0 != null) flow(x, clk, [[320, 170], [rx, ry]], 0.26, k.no, 2, 1);
    }
  } else if (v.kind === 'meterBars') {
    drawInstrumentCard(x, k, 28, 56, 584, 224, k.ac);
    v.bars.slice(0, 3).forEach((b, i) => {
      const y = 86 + i * 62;
      const frac = Math.max(0.04, Math.min(1, (b.value / Math.max(0.001, b.max)) * p));
      T(x, b.label, 48, y + 18, k.ink, 12.5, 'left', 'bold ');
      x.fillStyle = k.gr;
      x.fillRect(190, y, 220, 26);
      x.fillStyle = b.col || (i === 0 ? k.ac : i === 1 ? k.ok : k.am);
      x.fillRect(190, y, 220 * frac, 26);
      T(x, b.text, 418, y + 18, k.ink, 12.5, 'left', 'bold ');
    });
    // Live Radial Gauge Right
    const gx = 536;
    const gy = 166;
    x.strokeStyle = k.gr;
    x.lineWidth = 10;
    x.beginPath();
    x.arc(gx, gy, 44, P * 0.75, P * 2.25);
    x.stroke();
    x.strokeStyle = k.ok;
    x.beginPath();
    x.arc(gx, gy, 44, P * 0.75, P * (0.75 + 1.5 * Math.max(0.03, Math.min(1, v.dialPct)) * p));
    x.stroke();
    T(x, v.dialText, gx, gy + 5, k.ink, 14, 'center', 'bold ');
    T(x, v.dialTitle, gx, gy + 64, k.mu, 11.5, 'center', 'bold ');
  } else if (v.kind === 'layers') {
    drawInstrumentCard(x, k, 32, 56, 576, 224, k.ac);
    x.fillStyle = v.colTop || '#bae6fd';
    x.fillRect(58, 78, 360, 56);
    x.fillStyle = v.colMid || '#fef3c7';
    x.fillRect(58, 134, 360, 56);
    x.fillStyle = v.colBot || '#dcfce7';
    x.fillRect(58, 190, 360, 62);
    x.strokeStyle = k.ink;
    x.lineWidth = 2;
    x.strokeRect(58, 78, 360, 174);
    T(x, v.topLbl, 238, 110, k.ink, 13, 'center', 'bold ');
    T(x, v.midLbl, 238, 166, k.ink, 13, 'center', 'bold ');
    T(x, v.botLbl, 238, 226, k.ink, 13, 'center', 'bold ');

    // Crossing droplets/arrows proportional to passPct
    const yEnd = 104 + Math.max(0.1, Math.min(1, v.passPct)) * 124;
    flow(x, clk, [[120, 86], [120, yEnd]], 0.25, k.ac, 4, 1);
    flow(x, clk, [[356, 86], [356, yEnd]], 0.25, k.ok, 4, 1);
    T(x, `${f(Math.min(100, v.passPct * 100), 0)}% Transfer`, 510, 164, k.ac, 16, 'center', 'bold ');
  } else if (v.kind === 'neuralGrid') {
    const col = v.col || k.ac;
    drawInstrumentCard(x, k, 28, 56, 584, 224, col);
    const list = v.nodes.slice(0, 5);
    const active = k.t0 == null ? list.length : Math.max(1, Math.ceil(p * v.activeNodes));
    const xs = list.map((_, i) => 96 + (i * 448) / Math.max(1, list.length - 1));
    for (let i = 0; i < list.length - 1; i++) {
      arrow(x, xs[i] + 24, 168, xs[i + 1] - 24, 168, i < active - 1 ? k.ok : k.ln, 3);
      if (k.t0 != null && i < active - 1) {
        flow(x, clk, [[xs[i] + 24, 168], [xs[i + 1] - 24, 168]], 0.25 * (v.signalSpeed || 1), col, 2, 1);
      }
    }
    list.forEach((lbl, i) => {
      const lit = i < active;
      if (lit && k.t0 != null) {
        const pulseR = 27 + Math.sin(clk * 4 + i) * 3;
        x.strokeStyle = col + '55';
        x.lineWidth = 2;
        x.beginPath();
        x.arc(xs[i], 168, pulseR, 0, 2 * P);
        x.stroke();
      }
      x.fillStyle = lit ? col : k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.arc(xs[i], 168, 24, 0, 2 * P);
      x.fill();
      x.stroke();
      T(x, String(i + 1), xs[i], 173, lit ? '#fff' : k.ink, 14, 'center', 'bold ');
      T(x, lbl, xs[i], 216, k.ink, 11.5, 'center', 'bold ');
    });
  }

  stepTag(x, k, 1, v.step1, 16, 16, k.ac);
  stepTag(x, k, 2, v.step2, 320, 16, k.ok);
  captionBanner(x, k, v.banner, 312, k.ac);
}

export function makeExpLab(cfg: ExpLabConfig): SimDef {
  return {
    id: cfg.id,
    topic: cfg.topic,
    lvl: cfg.lvl,
    name: cfg.name,
    blurb: cfg.blurb,
    btn: cfg.btn,
    dur: cfg.dur ?? 3.0,
    snd: { w: 'sine', a: 320, b: 600, d: 1.0 },
    vars: cfg.vars,
    calc: cfg.calc,
    formula: cfg.formula,
    main: cfg.main,
    read: cfg.read,
    idea: cfg.idea,
    goal: cfg.goal,
    predict: cfg.predict,
    quiz: cfg.quiz,
    draw(x, s, c, k) {
      drawViz(x, cfg.viz(s, c), k);
    },
  };
}

export { f, fm };
