import type { DrawContext } from '../types/sim';

export const P = Math.PI;

export function f(n: number, d = 2): string {
  if (!Number.isFinite(n)) return '—';
  return n.toFixed(d);
}

export function fm(v: number): string {
  if (!Number.isFinite(v)) return '∞';
  return v < 1e6 ? Math.round(v).toLocaleString() : v.toExponential(1);
}

export function T(
  x: CanvasRenderingContext2D,
  t: string | number,
  a: number,
  b: number,
  c: string,
  z = 13,
  al: CanvasTextAlign = 'left',
  w = ''
): void {
  x.fillStyle = c;
  x.font = `${w}${z}px "Atkinson Hyperlegible", system-ui, sans-serif`;
  x.textAlign = al;
  x.fillText(String(t), a, b);
}

export function grid(
  x: CanvasRenderingContext2D,
  k: DrawContext,
  ox: number,
  oy: number,
  W: number,
  st: number,
  sc: number
): void {
  x.lineWidth = 1;
  x.font = '11px "Atkinson Hyperlegible", system-ui, sans-serif';
  x.fillStyle = k.mu;
  x.strokeStyle = k.gr;
  x.textAlign = 'center';
  for (let m = 0; ox + m * sc <= W - 8; m += st) {
    x.beginPath();
    x.moveTo(ox + m * sc, oy);
    x.lineTo(ox + m * sc, 10);
    x.stroke();
    x.fillText(String(m), ox + m * sc, oy + 16);
  }
  for (let m = st; oy - m * sc >= 10; m += st) {
    x.beginPath();
    x.moveTo(ox, oy - m * sc);
    x.lineTo(W - 8, oy - m * sc);
    x.stroke();
  }
  x.strokeStyle = k.ink;
  x.lineWidth = 2;
  x.beginPath();
  x.moveTo(ox, oy);
  x.lineTo(W - 8, oy);
  x.stroke();
}

export interface PlotOptions {
  xLabel?: string;
  yLabel?: string;
  showMid?: boolean;
}

export function plot(
  x: CanvasRenderingContext2D,
  k: DrawContext,
  gx: number,
  gy: number,
  gw: number,
  gh: number,
  xa: number,
  xb: number,
  ya: number,
  yb: number,
  opts: PlotOptions = {}
) {
  const X = (v: number) => gx + ((v - xa) / (xb - xa || 1)) * gw;
  const Y = (v: number) => gy + gh - ((v - ya) / (yb - ya || 1)) * gh;

  // Soft crisp drafting card behind plot for instant clarity
  x.save();
  x.fillStyle = k.sf;
  x.strokeStyle = k.ln;
  x.lineWidth = 1.5;
  x.beginPath();
  x.roundRect(gx, gy, gw, gh, 6);
  x.fill();
  x.stroke();

  // Gentle gridlines with midpoint markers
  x.strokeStyle = k.gr;
  x.lineWidth = 1;
  for (let i = 1; i <= 3; i++) {
    const a = gx + (gw * i) / 4;
    const b = gy + (gh * i) / 4;
    x.beginPath();
    x.moveTo(a, gy);
    x.lineTo(a, gy + gh);
    x.moveTo(gx, b);
    x.lineTo(gx + gw, b);
    x.stroke();
  }

  // Emphasized zero origin lines for easy intuition
  x.strokeStyle = k.mu;
  x.lineWidth = 1.4;
  if (ya < 0 && yb > 0) {
    x.beginPath();
    x.moveTo(gx, Y(0));
    x.lineTo(gx + gw, Y(0));
    x.stroke();
    T(x, '0', gx - 5, Y(0) + 4, k.mu, 10, 'right', 'bold ');
  }
  if (xa < 0 && xb > 0) {
    x.beginPath();
    x.moveTo(X(0), gy);
    x.lineTo(X(0), gy + gh);
    x.stroke();
    T(x, '0', X(0), gy + gh + 14, k.mu, 10, 'center', 'bold ');
  }

  const fmtTick = (val: number) => (Math.abs(val) >= 100 ? String(Math.round(val)) : String(+val.toFixed(1)));
  T(x, fmtTick(yb), gx - 6, gy + 10, k.mu, 10.5, 'right', 'bold ');
  T(x, fmtTick(ya), gx - 6, gy + gh, k.mu, 10.5, 'right', 'bold ');
  T(x, fmtTick(xa), gx + 2, gy + gh + 14, k.mu, 10.5, 'left', 'bold ');
  T(x, fmtTick(xb), gx + gw - 2, gy + gh + 14, k.mu, 10.5, 'right', 'bold ');

  if (opts.showMid !== false) {
    const xMid = (xa + xb) / 2;
    const yMid = (ya + yb) / 2;
    if (!(xa < 0 && xb > 0 && Math.abs(xMid) < (xb - xa) * 0.08)) {
      T(x, fmtTick(xMid), gx + gw / 2, gy + gh + 14, k.mu, 9.5, 'center');
    }
    if (!(ya < 0 && yb > 0 && Math.abs(yMid) < (yb - ya) * 0.08)) {
      T(x, fmtTick(yMid), gx - 6, gy + gh / 2 + 3, k.mu, 9.5, 'right');
    }
  }

  if (opts.xLabel) {
    T(x, opts.xLabel, gx + gw / 2, gy + gh + 27, k.ink, 11, 'center', 'bold ');
  }
  if (opts.yLabel) {
    x.save();
    x.translate(Math.max(12, gx - 34), gy + gh / 2);
    x.rotate(-P / 2);
    T(x, opts.yLabel, 0, 0, k.ink, 11, 'center', 'bold ');
    x.restore();
  }
  x.restore();

  return {
    X,
    Y,
    area(fn: (v: number) => number, col: string, alpha = 0.14, yBase = Math.max(ya, Math.min(yb, 0))) {
      x.save();
      x.fillStyle = col;
      x.globalAlpha = alpha;
      x.beginPath();
      const basePy = Math.max(gy, Math.min(gy + gh, Y(yBase)));
      let started = false;
      let lastX = gx;
      for (let i = 0; i <= 120; i++) {
        const v = xa + ((xb - xa) * i) / 120;
        const pyRaw = Y(fn(v));
        if (!Number.isFinite(pyRaw)) continue;
        const px = X(v);
        const py = Math.max(gy, Math.min(gy + gh, pyRaw));
        if (!started) {
          x.moveTo(px, basePy);
          x.lineTo(px, py);
          started = true;
        } else {
          x.lineTo(px, py);
        }
        lastX = px;
      }
      if (started) {
        x.lineTo(lastX, basePy);
        x.closePath();
        x.fill();
      }
      x.restore();
    },
    hLine(yVal: number, col: string, label?: string) {
      if (yVal < ya || yVal > yb) return;
      const py = Y(yVal);
      x.save();
      x.setLineDash([5, 4]);
      x.strokeStyle = col;
      x.lineWidth = 1.6;
      x.beginPath();
      x.moveTo(gx, py);
      x.lineTo(gx + gw, py);
      x.stroke();
      x.setLineDash([]);
      if (label) {
        T(x, label, gx + gw - 6, Math.max(gy + 12, py - 5), col, 10.5, 'right', 'bold ');
      }
      x.restore();
    },
    line(fn: (v: number) => number, col: string) {
      x.save();
      x.strokeStyle = col;
      x.lineWidth = 3.2;
      x.lineCap = 'round';
      x.lineJoin = 'round';
      x.beginPath();
      let on = false;
      for (let i = 0; i <= 160; i++) {
        const v = xa + ((xb - xa) * i) / 160;
        const py = Y(fn(v));
        if (!Number.isFinite(py) || py < gy - 2 || py > gy + gh + 2) {
          on = false;
          continue;
        }
        if (on) x.lineTo(X(v), py);
        else x.moveTo(X(v), py);
        on = true;
      }
      x.stroke();
      x.restore();
    },
    dot(v: number, y: number, col: string) {
      x.save();
      x.shadowColor = col;
      x.shadowBlur = 8;
      x.fillStyle = col;
      x.strokeStyle = k.sf;
      x.lineWidth = 2.5;
      x.beginPath();
      x.arc(X(v), Y(y), 6.5, 0, 2 * P);
      x.fill();
      x.stroke();
      x.restore();
    },
    labelDot(v: number, y: number, col: string, label: string) {
      const px = X(v);
      const py = Y(y);
      x.save();
      x.shadowColor = col;
      x.shadowBlur = 8;
      x.fillStyle = col;
      x.strokeStyle = k.sf;
      x.lineWidth = 2.5;
      x.beginPath();
      x.arc(px, py, 6.5, 0, 2 * P);
      x.fill();
      x.stroke();
      x.shadowBlur = 0;
      const boxY = py - 26 < gy + 2 ? py + 10 : py - 24;
      x.font = 'bold 10.5px "Atkinson Hyperlegible", system-ui, sans-serif';
      const w = x.measureText(label).width + 12;
      const boxX = Math.max(gx + 3, Math.min(gx + gw - w - 3, px - w / 2));
      x.fillStyle = k.sf;
      x.strokeStyle = col;
      x.lineWidth = 1.4;
      x.beginPath();
      x.roundRect(boxX, boxY, w, 17, 4);
      x.fill();
      x.stroke();
      T(x, label, boxX + w / 2, boxY + 12, col, 10.5, 'center', 'bold ');
      x.restore();
    },
  };
}

export function flow(
  x: CanvasRenderingContext2D,
  phaseClock: number,
  pts: Array<[number, number]>,
  sp: number,
  col: string,
  n = 14,
  open = 0
): void {
  const m = open ? pts.length - 1 : pts.length;
  const L: number[] = [];
  let tot = 0;
  for (let i = 0; i < m; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    L.push(d);
    tot += d;
  }
  if (tot <= 0) return;
  x.fillStyle = col;
  for (let q = 0; q < n; q++) {
    let d = (((q / n + phaseClock * sp) % 1) + 1) % 1 * tot;
    let i = 0;
    while (i < m - 1 && d > L[i]) {
      d -= L[i];
      i++;
    }
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const u = L[i] > 0 ? d / L[i] : 0;
    x.beginPath();
    x.arc(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 4, 0, 2 * P);
    x.fill();
  }
}

export function arrow(
  x: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  col: string,
  lw = 3
): void {
  x.save();
  x.strokeStyle = col;
  x.fillStyle = col;
  x.lineWidth = lw;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(x1, y1);
  x.lineTo(x2, y2);
  x.stroke();
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hl = 8 + lw;
  x.beginPath();
  x.moveTo(x2, y2);
  x.lineTo(x2 - hl * Math.cos(ang - 0.42), y2 - hl * Math.sin(ang - 0.42));
  x.lineTo(x2 - hl * Math.cos(ang + 0.42), y2 - hl * Math.sin(ang + 0.42));
  x.closePath();
  x.fill();
  x.restore();
}

export function stepTag(
  x: CanvasRenderingContext2D,
  k: DrawContext,
  num: string | number,
  label: string,
  px: number,
  py: number,
  col: string
): void {
  x.save();
  x.font = 'bold 11.5px "Atkinson Hyperlegible", system-ui, sans-serif';
  const tw = x.measureText(label).width;
  const w = tw + 30;
  const h = 23;
  x.shadowColor = 'rgba(15, 23, 42, 0.08)';
  x.shadowBlur = 6;
  x.shadowOffsetY = 2;
  x.fillStyle = k.sf;
  x.strokeStyle = col;
  x.lineWidth = 1.5;
  x.beginPath();
  x.roundRect(px, py, w, h, 6);
  x.fill();
  x.shadowBlur = 0;
  x.shadowOffsetY = 0;
  x.stroke();

  x.fillStyle = col;
  x.beginPath();
  x.roundRect(px + 2.5, py + 2.5, 18, h - 5, 4);
  x.fill();

  x.fillStyle = '#ffffff';
  x.textAlign = 'center';
  x.fillText(String(num), px + 11.5, py + 15.5);

  x.fillStyle = k.ink;
  x.textAlign = 'left';
  x.fillText(label, px + 25, py + 15.5);
  x.restore();
}

export function captionBanner(
  x: CanvasRenderingContext2D,
  k: DrawContext,
  text: string,
  y = 312,
  col?: string
): void {
  x.save();
  x.shadowColor = 'rgba(15, 23, 42, 0.06)';
  x.shadowBlur = 6;
  x.shadowOffsetY = 1;
  x.fillStyle = k.sf;
  x.strokeStyle = col || k.ln;
  x.lineWidth = 1.5;
  x.beginPath();
  x.roundRect(14, y, 612, 23, 6);
  x.fill();
  x.shadowBlur = 0;
  x.shadowOffsetY = 0;
  x.stroke();
  T(x, text, 320, y + 15.5, col || k.ink, 11.5, 'center', 'bold ');
  x.restore();
}

/**
 * Dimensional glass card / instrument housing for modern high-clarity experiment scenes.
 */
export function drawInstrumentCard(
  x: CanvasRenderingContext2D,
  k: DrawContext,
  px: number,
  py: number,
  w: number,
  h: number,
  accent?: string
): void {
  x.save();
  x.shadowColor = 'rgba(15, 23, 42, 0.10)';
  x.shadowBlur = 12;
  x.shadowOffsetY = 3;
  x.fillStyle = k.sf;
  x.strokeStyle = accent || k.ln;
  x.lineWidth = 1.6;
  x.beginPath();
  x.roundRect(px, py, w, h, 10);
  x.fill();
  x.shadowBlur = 0;
  x.shadowOffsetY = 0;
  x.stroke();
  x.restore();
}
