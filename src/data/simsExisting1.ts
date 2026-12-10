import type { SimDef } from '../types/sim';
import { P, T, captionBanner, f, fm, flow, grid, plot, stepTag } from '../utils/canvasHelpers';
import { ALG, G, NAMES, Q, SD, SN, SRCH, earth } from '../utils/simLogic';

export const SIMS_EX_1: SimDef[] = [
  {
    id: 'proj',
    topic: 'Mechanics',
    lvl: 'Beginner',
    name: 'Projectile motion',
    blurb: 'Throw a ball and make it land exactly where you want.',
    btn: 'Launch',
    dur: (s, c) => Math.max(1.2, Math.min(c.T, 3.5)),
    snd: { w: 'sine', a: 300, b: 900, l: 14, d: (s, c) => Math.max(1.2, Math.min(c.T, 3.5)), n: [392, 262] },
    vars: [
      ['v', 'Launch speed', 5, 50, 1, 25, 'm/s'],
      ['a', 'Launch angle', 5, 85, 1, 45, '°'],
      ['g', 'Gravity', 1, 25, 0.1, 9.8, 'm/s²'],
      ['D', 'Target distance', 10, 150, 1, 60, 'm'],
    ],
    calc(s) {
      const r = (s.a * P) / 180;
      const vx = s.v * Math.cos(r);
      const vy = s.v * Math.sin(r);
      const T0 = (2 * vy) / s.g;
      return { vx, vy, T: T0, R: vx * T0, H: (vy * vy) / (2 * s.g) };
    },
    formula: (s, c) => `R = v²·sin(2θ)/g = ${s.v}²·sin(${2 * s.a}°)/${s.g} = ${f(c.R, 1)} m`,
    main: (c) => ['Range', c.R, 'm'],
    read: (c) => [
      ['Range', f(c.R, 1) + ' m'],
      ['Peak height', f(c.H, 1) + ' m'],
      ['Flight time', f(c.T) + ' s'],
    ],
    idea: (s, c) =>
      `Your ${s.v} m/s throw splits into ${f(c.vx, 1)} m/s sideways and ${f(c.vy, 1)} m/s upward. Gravity steals upward speed, so the ball stays in the air for ${f(c.T)} s and lands at ${f(c.R, 1)} m.`,
    goal: G(
      'Land the ball on the flag (give or take 3 m) on Earth.',
      ['Keep gravity at 9.8 m/s².', 'Tune angle and speed until the path reaches the flag.', 'Press Launch to check.'],
      ['Fix angle at 45° and tune speed.', 'v = √(distance × 9.8).', 'Complementary angles like 30° and 60° give the same range.'],
      (s, c) => earth(s) && Math.abs(c.R - s.D) <= 3,
      (s, c) => (earth(s) ? `Landed at ${f(c.R, 1)} m — target is ${s.D} m.` : 'Set gravity back to 9.8 m/s² first.')
    ),
    predict: Q('If you double the launch speed (same angle), the range becomes…', ['2× as far', '4× as far', 'The same'], 1, 'Range grows with speed squared.'),
    quiz: [
      Q('With no air resistance on flat ground, which angle throws farthest?', ['30°', '45°', '60°'], 1, 'Range ∝ sin(2θ), which peaks at 45°.'),
      Q('The same throw on the Moon (gravity ≈ 1.6 m/s²) lands…', ['Closer', 'At the same spot', 'Farther'], 2, 'Weaker gravity gives a longer flight.'),
    ],
    draw(x, s, c, k) {
      const W = 640, H = 340, ox = 34, oy = H - 28;
      const xm = Math.max(100, c.R * 1.1, s.D * 1.15);
      const ym = Math.max(25, c.H * 1.25);
      const sc = Math.min((W - ox - 14) / xm, (oy - 14) / ym);
      const st = xm > 800 ? 200 : xm > 300 ? 50 : xm > 120 ? 20 : 10;
      grid(x, k, ox, oy, W, st, sc);
      const px = (t: number) => ox + c.vx * t * sc;
      const py = (t: number) => oy - (c.vy * t - 0.5 * s.g * t * t) * sc;
      x.strokeStyle = k.ac;
      x.lineWidth = 2;
      x.setLineDash([6, 6]);
      x.beginPath();
      for (let i = 0; i <= 80; i++) {
        const t = (c.T * i) / 80;
        i ? x.lineTo(px(t), py(t)) : x.moveTo(px(t), py(t));
      }
      x.stroke();
      x.setLineDash([]);
      const fx = ox + s.D * sc;
      x.fillStyle = k.am;
      x.fillRect(ox + (s.D - 3) * sc, oy - 4, 6 * sc, 8);
      x.strokeStyle = k.ink;
      x.beginPath();
      x.moveTo(fx, oy);
      x.lineTo(fx, oy - 34);
      x.stroke();
      x.fillStyle = k.am;
      x.beginPath();
      x.moveTo(fx, oy - 34);
      x.lineTo(fx + 20, oy - 28);
      x.lineTo(fx, oy - 22);
      x.fill();
      const fr = k.t0 == null ? 0 : k.rm ? 1 : k.p;
      const t = fr * c.T;
      x.fillStyle = k.ink;
      x.beginPath();
      x.arc(px(t), py(t), 7, 0, 2 * P);
      x.fill();
      if (fr >= 1) T(x, f(c.R, 1) + ' m', px(c.T), oy - 14, k.ink, 13, 'center', 'bold ');
    },
  },
  {
    id: 'ohm',
    topic: 'Electricity',
    lvl: 'Beginner',
    name: 'Ohm’s law circuit',
    blurb: 'Close the switch, then change voltage and resistance and watch the current respond.',
    btn: 'Close switch',
    continuous: true,
    lab: (v) => (v.on ? 'Open switch' : 'Close switch'),
    act: (v) => {
      v.on = v.on ? 0 : 1;
      return v.on;
    },
    snd: { w: 'sawtooth', a: 90, b: 110, l: 50, d: 3, n: [523, 659] },
    vars: [
      ['V', 'Battery voltage', 1, 12, 0.5, 6, 'V'],
      ['R', 'Resistance', 1, 100, 1, 20, 'Ω'],
    ],
    calc: (s) => {
      const I = s.on ? s.V / s.R : 0;
      return { I, P: s.V * I };
    },
    formula: (s, c) => (s.on ? `I = V / R = ${s.V} / ${s.R} = ${f(c.I)} A` : 'Switch open · I = 0.00 A'),
    main: (c) => ['Current', c.I, 'A'],
    read: (c) => [
      ['Current', f(c.I) + ' A'],
      ['Bulb power', f(c.P) + ' W'],
    ],
    idea: (s, c) =>
      !s.on
        ? `The switch is open, so no current can flow. Close the switch to complete the circuit.`
        : `Current = voltage ÷ resistance: ${s.V} V ÷ ${s.R} Ω = ${f(c.I)} A (${f(c.P)} W).`,
    goal: G(
      'Make the circuit carry 0.50 A (give or take 0.02 A).',
      ['Choose any battery voltage.', 'Adjust resistance until current reads 0.50 A.', 'Close the switch to verify.'],
      ['R = V ÷ I.', 'At 6 V you need 12 Ω.', 'Any pair with R = 2 × V works.'],
      (s, c) => !!s.on && Math.abs(c.I - 0.5) <= 0.02,
      (s, c) => (!s.on ? 'Close the switch first.' : `Current is ${f(c.I)} A. Target is 0.50 A.`)
    ),
    predict: Q('Keep voltage fixed and double resistance. Current…', ['Doubles', 'Halves', 'Stays the same'], 1, 'I = V ÷ R.'),
    quiz: [
      Q('A 12 V battery drives 4 A through a resistor. Resistance is…', ['3 Ω', '8 Ω', '48 Ω'], 0, 'R = 12 ÷ 4 = 3 Ω.'),
      Q('At 6 V, which resistor makes the bulb brightest?', ['5 Ω', '20 Ω', '50 Ω'], 0, 'Smaller resistance allows more current.'),
    ],
    draw(x, s, c, k) {
      const x0 = 70, y0 = 60, x1 = 370, y1 = 270;
      x.lineWidth = 3;
      x.strokeStyle = k.mu;
      x.strokeRect(x0, y0, x1 - x0, y1 - y0);
      x.fillStyle = k.sf;
      x.fillRect(x0 - 14, 140, 28, 40);
      x.fillRect(160, y0 - 12, 120, 24);
      x.fillRect(190, y1 - 26, 60, 52);
      x.strokeStyle = k.ink;
      x.beginPath();
      x.moveTo(x0 - 16, 148);
      x.lineTo(x0 + 16, 148);
      x.moveTo(x0 - 8, 162);
      x.lineTo(x0 + 8, 162);
      x.stroke();
      T(x, s.V + ' V', x0 + 22, 160, k.ink, 14, 'left', 'bold ');
      x.beginPath();
      x.moveTo(160, y0);
      for (let i = 0; i < 8; i++) x.lineTo(168 + i * 14, y0 + (i % 2 ? 10 : -10));
      x.lineTo(280, y0);
      x.stroke();
      T(x, s.R + ' Ω', 220, y0 - 22, k.ink, 14, 'center', 'bold ');
      x.fillStyle = k.sf;
      x.fillRect(x1 - 12, 130, 24, 70);
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(x1, 135);
      x.lineTo(s.on ? x1 : x1 + 28, s.on ? 195 : 166);
      x.stroke();
      T(x, 'switch ' + (s.on ? 'closed' : 'open'), x1 - 14, 170, k.ink, 13, 'right', 'bold ');
      const gl = 1 - Math.exp(-c.I);
      x.save();
      x.shadowColor = k.am;
      x.shadowBlur = 36 * gl;
      x.globalAlpha = 0.15 + 0.85 * gl;
      x.fillStyle = k.am;
      x.beginPath();
      x.arc(220, y1, 18, 0, 2 * P);
      x.fill();
      x.restore();
      x.strokeStyle = k.ink;
      x.beginPath();
      x.arc(220, y1, 18, 0, 2 * P);
      x.stroke();
      const simActive = Boolean(s.on) || k.active;
      const chargeSpeed = s.on ? 0.03 + (0.07 * Math.min(c.I, 3)) / 3 : 0.04;
      if (s.on) {
        flow(x, k.clock, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], chargeSpeed, k.ac, 16);
      } else if (k.t0 != null) {
        // Animate test voltage pulse gently pushing against the open gap
        flow(x, k.runClock, [[x0, y0], [x1 - 8, y0]], 0.14, k.am, 6, 1);
      }
      const gx = 440, gy = 290, gw = 180, gh = 230, ym = 2.5;
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(gx, gy - gh);
      x.lineTo(gx, gy);
      x.lineTo(gx + gw, gy);
      x.stroke();
      T(x, 'Voltage (V)', gx + gw / 2, gy + 18, k.mu, 11, 'center', 'bold ');
      T(x, 'Current (A)', gx + 8, gy - gh + 10, k.mu, 10.5, 'left', 'bold ');
      const xe = Math.min(12, ym * s.R);
      x.strokeStyle = k.ac;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(gx, gy);
      x.lineTo(gx + (xe / 12) * gw, gy - (Math.min(xe / s.R, ym) / ym) * gh);
      x.stroke();
      x.fillStyle = k.am;
      x.beginPath();
      x.arc(gx + (s.V / 12) * gw, gy - (Math.min(c.I, ym) / ym) * gh, simActive ? 7.5 : 7, 0, 2 * P);
      x.fill();
      x.stroke();
      T(x, `${f(c.I, 2)} A`, gx + (s.V / 12) * gw, gy - (Math.min(c.I, ym) / ym) * gh - 12, k.ink, 11, 'center', 'bold ');
    },
  },
  {
    id: 'pend',
    topic: 'Mechanics',
    lvl: 'Intermediate',
    name: 'Pendulum',
    blurb: 'Find out what really sets the beat of a swinging pendulum.',
    btn: 'Release',
    dur: 5,
    snd: { w: 'triangle', a: 220, b: 196, l: 2, p: 1, d: 4, n: [330, 262] },
    vars: [
      ['L', 'String length', 0.2, 3, 0.05, 1, 'm'],
      ['g', 'Gravity', 1, 25, 0.1, 9.8, 'm/s²'],
      ['m', 'Bob mass', 0.1, 5, 0.1, 1, 'kg'],
      ['A', 'Swing angle', 5, 30, 1, 15, '°'],
    ],
    calc: (s) => ({ T: 2 * P * Math.sqrt(s.L / s.g), vb: Math.sqrt(2 * s.g * s.L * (1 - Math.cos((s.A * P) / 180))) }),
    formula: (s, c) => `T = 2π·√(L / g) = 2π·√(${s.L} / ${s.g}) = ${f(c.T)} s`,
    main: (c) => ['Period', c.T, 's'],
    read: (c) => [
      ['Period', f(c.T) + ' s'],
      ['Swings per second', f(1 / c.T)],
      ['Speed at bottom', f(c.vb) + ' m/s'],
    ],
    idea: (s, c) => `Period depends only on length and gravity: T = 2π√(L ÷ g) = ${f(c.T)} s. Mass cancels out.`,
    goal: G(
      'Make the pendulum swing with a period of 2.0 s (give or take 0.05 s) on Earth.',
      ['Keep gravity at 9.8 m/s².', 'Adjust string length until period reads 2.0 s.', 'Press Release to check.'],
      ['Longer string swings slower.', 'Try about 1 m.', 'L ≈ 0.99 m gives T = 2.0 s.'],
      (s, c) => earth(s) && Math.abs(c.T - 2) <= 0.05,
      (s, c) => (earth(s) ? `Period is ${f(c.T)} s. Target is 2.0 s.` : 'Set gravity to 9.8 m/s² first.')
    ),
    predict: Q('Triple the mass of the bob. The period…', ['Gets longer', 'Gets shorter', 'Stays the same'], 2, 'Mass cancels out.'),
    quiz: [
      Q('To double the period, the string must become…', ['2× longer', '4× longer', 'Half as long'], 1, 'T ∝ √L.'),
      Q('The same pendulum on the Moon swings…', ['Faster', 'Slower', 'At the same pace'], 1, 'Weaker gravity means a longer period.'),
    ],
    draw(x, s, c, k) {
      const px0 = 190, py0 = 28, len = 40 + s.L * 66;
      const th0 = (s.A * P) / 180;
      const th = k.t0 == null ? th0 : k.done ? 0 : th0 * Math.cos((2 * P * k.runClock) / c.T);
      const r = 8 + s.m * 3;
      x.strokeStyle = k.mu;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(60, py0);
      x.lineTo(320, py0);
      x.stroke();
      const bx = px0 + len * Math.sin(th), by = py0 + len * Math.cos(th);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(px0, py0);
      x.lineTo(bx, by);
      x.stroke();
      x.fillStyle = k.ac;
      x.beginPath();
      x.arc(bx, by, r, 0, 2 * P);
      x.fill();
      x.stroke();
      const gx = 400, gw = 220, mid = 170, am = (s.A / 30) * 90;
      x.strokeStyle = k.gr;
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(gx, mid);
      x.lineTo(gx + gw, mid);
      x.stroke();
      x.strokeStyle = k.ac;
      x.lineWidth = 3;
      x.beginPath();
      for (let i = 0; i <= 120; i++) {
        const u = (i / 120) * 6, yy = mid - am * Math.cos((2 * P * u) / c.T);
        i ? x.lineTo(gx + (u / 6) * gw, yy) : x.moveTo(gx + (u / 6) * gw, yy);
      }
      x.stroke();
      const u = k.runClock % 6;
      x.fillStyle = k.am;
      x.beginPath();
      x.arc(gx + (u / 6) * gw, mid - am * Math.cos((2 * P * u) / c.T), 6, 0, 2 * P);
      x.fill();
      x.stroke();
      T(x, k.t0 == null ? 'Held at ' + s.A + '° — press Release to swing.' : k.done ? 'Swing complete.' : 'Swinging…', 20, 326, k.mu, 12);
    },
  },
  {
    id: 'sort',
    topic: 'Computer science',
    lvl: 'Intermediate',
    name: 'Sorting algorithms race',
    blurb: 'Tick any algorithms (one to six) and watch them sort the same list side by side.',
    btn: 'Run the race',
    dur: 6,
    chk: NAMES,
    init: { sel: ['bubble', 'insertion', 'merge'] },
    snd: { w: 'square', a: 200, b: 700, l: 12, d: 5, n: [523, 659, 784] },
    vars: [
      ['n', 'Items to sort', 8, 40, 1, 24, ''],
      ['d', 'Disorder', 0, 100, 5, 60, '%'],
    ],
    calc(s) {
      const key = s.n + ',' + s.d;
      if ((this as any)._k !== key) {
        let z = 7;
        const r = () => (z = (z * 16807) % 2147483647) / 2147483647;
        const a = [...Array(s.n).keys()];
        for (let i = 0, m = Math.round((s.d / 100) * s.n); i < m; i++) {
          const p = Math.floor(r() * s.n), q = Math.floor(r() * s.n);
          [a[p], a[q]] = [a[q], a[p]];
        }
        const ops: Record<string, number[][]> = {}, cmp: Record<string, number> = {}, mv: Record<string, number> = {};
        for (const k in ALG) {
          ops[k] = ALG[k](a.slice());
          cmp[k] = ops[k].filter((e) => !e[0]).length;
          mv[k] = ops[k].length - cmp[k];
        }
        (this as any)._k = key;
        (this as any)._v = { a, ops, cmp, mv };
      }
      const sel: string[] = s.sel || [], v = (this as any)._v;
      return { ...v, sel, best: sel.length ? Math.min(...sel.map((k) => v.cmp[k])) : 0 };
    },
    main: (c) => ['Fewest comparisons', c.best, ''],
    read: (c) => (c.sel.length ? c.sel.map((k: string) => [NAMES[k] + ' · comparisons', c.cmp[k]]) : [['Algorithms', 'none ticked']]),
    idea: (s, c) => {
      if (!c.sel.length) return 'Tick at least one algorithm below the sliders to start.';
      const b = c.sel.reduce((p: string, q: string) => (c.cmp[q] < c.cmp[p] ? q : p));
      return `${NAMES[b]} needs the fewest comparisons (${c.cmp[b]}). O(n log n) sorts scale vastly better than O(n²) sorts as n grows.`;
    },
    goal: G(
      'Make insertion sort need less than half the comparisons of selection sort.',
      ['Tick Insertion sort and Selection sort.', 'Lower the disorder.', 'Press Run the race.'],
      ['Selection sort always scans everything.', 'Insertion sort excels on nearly sorted data.', 'Try disorder ≤ 20%.'],
      (s, c) => s.sel.includes('insertion') && s.sel.includes('selection') && c.cmp.insertion * 2 < c.cmp.selection,
      (s, c) => (s.sel.includes('insertion') && s.sel.includes('selection') ? `Insertion: ${c.cmp.insertion}, Selection: ${c.cmp.selection}. Lower disorder.` : 'Tick both Insertion and Selection sort.')
    ),
    predict: Q('The list is already sorted. Which needs the fewest comparisons?', ['Selection sort', 'Insertion sort', 'Quick sort'], 1, 'Insertion sort does n − 1 checks.'),
    quiz: [
      Q('Which is an O(n log n) sort?', ['Bubble sort', 'Merge sort', 'Insertion sort'], 1, 'Merge sort divides and merges in n log n.'),
      Q('Which does the same comparisons regardless of order?', ['Selection sort', 'Insertion sort', 'Bubble sort'], 0, 'Selection always scans all remaining items.'),
    ],
    draw(x, s, c, k) {
      const ks: string[] = c.sel || [];
      const m = ks.length;
      if (!m) {
        T(x, 'Tick one or more sorting algorithms below (or click Select all).', 320, 170, k.mu, 14, 'center', 'bold ');
        return;
      }
      const cols = m === 1 ? 1 : m <= 4 ? 2 : 3;
      const rows = Math.ceil(m / cols);
      const padX = 12;
      const padY = 10;
      const gapX = 10;
      const gapY = 10;
      const cw = (640 - padX * 2 - gapX * (cols - 1)) / cols;
      const ch = (340 - padY * 2 - gapY * (rows - 1)) / rows;
      const maxOps = Math.max(1, ...ks.map((q) => (c.ops[q] ? c.ops[q].length : 1)));

      ks.forEach((q, pi) => {
        const o = c.ops[q] || [];
        const a = c.a.slice();
        const K = k.t0 == null ? 0 : k.rm ? o.length : Math.min(o.length, Math.floor(k.p * maxOps));
        let cu: number[] | null = null;
        let cc = 0;
        for (let i = 0; i < K; i++) {
          const e = o[i];
          if (e[0] === 1) [a[e[1]], a[e[2]]] = [a[e[2]], a[e[1]]];
          else if (e[0] === 2) a[e[1]] = e[2];
          else cc++;
          cu = e;
        }
        const fin = k.t0 != null && K >= o.length;
        const ox = padX + (pi % cols) * (cw + gapX);
        const oy = padY + Math.floor(pi / cols) * (ch + gapY);

        x.save();
        x.fillStyle = k.sf;
        x.strokeStyle = fin ? k.ok : k.ln;
        x.lineWidth = fin ? 1.8 : 1.2;
        x.beginPath();
        x.roundRect(ox, oy, cw, ch, 8);
        x.fill();
        x.stroke();
        x.restore();

        const bw = (cw - 16) / s.n;
        const bh = Math.max(30, ch - 46);
        a.forEach((v: number, i: number) => {
          x.fillStyle = fin ? k.ok : cu && (i === cu[1] || (cu[0] < 2 && i === cu[2])) ? k.am : k.ac;
          const h = ((v + 1) / s.n) * bh;
          x.fillRect(ox + 8 + i * bw + 0.5, oy + 24 + bh - h, Math.max(bw - 1.2, 1.5), h);
        });
        T(x, NAMES[q] || q, ox + 9, oy + 16, k.ink, cols === 3 ? 12 : 13, 'left', 'bold ');
        T(
          x,
          (fin ? '✓ ' : '') + cc + ' / ' + c.cmp[q] + ' checks',
          ox + 9,
          oy + ch - 7,
          fin ? k.ok : k.mu,
          cols === 3 ? 10.5 : 11.5,
          'left',
          fin ? 'bold ' : ''
        );
      });
    },
  },
  {
    id: 'ramp',
    topic: 'Mechanics',
    lvl: 'Intermediate',
    name: 'Inclined plane and friction',
    blurb: 'Tilt a ramp and see when a block starts to slide.',
    btn: 'Release block',
    dur: 3.5,
    snd: { w: 'sawtooth', a: 80, b: 260, l: 6, d: 3, n: [220, 330] },
    vars: [
      ['m', 'Block mass', 1, 20, 1, 5, 'kg'],
      ['t', 'Slope angle', 0, 60, 1, 25, '°'],
      ['u', 'Friction (μ)', 0, 1, 0.05, 0.3, ''],
    ],
    calc: (s) => {
      const r = (s.t * P) / 180, d = 9.8 * Math.sin(r), fr = s.u * 9.8 * Math.cos(r);
      return { d, fr, a: Math.max(0, d - fr), N: s.m * 9.8 * Math.cos(r) };
    },
    formula: (s, c) => `a = g(sin${s.t}° − ${s.u}·cos${s.t}°) = ${f(c.a)} m/s²`,
    main: (c) => ['Acceleration', c.a, 'm/s²'],
    read: (c) => [
      ['Acceleration', f(c.a) + ' m/s²'],
      ['Normal force', f(c.N, 1) + ' N'],
      ['Result', c.a > 0 ? 'Slides' : 'Friction holds'],
    ],
    idea: (s, c) => `Gravity pulls with g·sinθ = ${f(c.d)} m/s² while friction resists with ${f(c.fr)} m/s².`,
    goal: G(
      'Make the block slide with an acceleration of 2.0 m/s² (±0.1).',
      ['Raise the angle.', 'Tune friction.', 'Press Release block.'],
      ['a = g(sinθ − μ·cosθ).', 'Try μ = 0.3 and angle ≈ 28°.', 'Mass cancels out.'],
      (s, c) => Math.abs(c.a - 2) <= 0.1,
      (s, c) => `Acceleration is ${f(c.a)} m/s². Target is 2.0.`
    ),
    predict: Q('Triple the mass. Acceleration…', ['Triples', 'Stays the same', 'Drops to a third'], 1, 'Mass cancels out.'),
    quiz: [
      Q('With μ = 0.5, sliding starts near…', ['27°', '45°', '60°'], 0, 'arctan(0.5) ≈ 27°.'),
      Q('On a frictionless 30° slope, a is…', ['9.8 m/s²', '4.9 m/s²', '0'], 1, '9.8 × sin30° = 4.9.'),
    ],
    draw(x, s, c, k) {
      const r = (s.t * P) / 180, Bx = 560, By = 300, Tx = Bx - 300 * Math.cos(r), Ty = By - 300 * Math.sin(r);
      const el = k.t0 == null ? 0 : k.rm ? 9 : k.runClock, d = Math.min(0.5 * c.a * 60 * el * el, 240);
      x.fillStyle = k.gr;
      x.beginPath();
      x.moveTo(Tx, Ty);
      x.lineTo(Bx, By);
      x.lineTo(Tx, By);
      x.closePath();
      x.fill();
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.stroke();
      x.save();
      x.translate(Tx + (d + 30) * Math.cos(r) + 23 * Math.sin(r), Ty + (d + 30) * Math.sin(r) - 23 * Math.cos(r));
      x.rotate(r);
      x.fillStyle = k.ac;
      x.fillRect(-23, -23, 46, 46);
      x.strokeRect(-23, -23, 46, 46);
      x.restore();
      T(x, s.t + '°', Bx - 80, By - 8, k.ink, 14, 'left', 'bold ');
      T(x, c.a > 0 ? 'Sliding at ' + f(c.a) + ' m/s²' : 'Friction holds the block', 20, 28, k.ink, 14, 'left', 'bold ');
    },
  },
  {
    id: 'sp',
    topic: 'Electricity',
    lvl: 'Intermediate',
    name: 'Series and parallel circuits',
    blurb: 'Rewire two resistors and compare the current in each part.',
    btn: 'Rewire as parallel',
    continuous: true,
    lab: (v) => (v.p ? 'Rewire as series' : 'Rewire as parallel'),
    act: (v) => {
      v.p = v.p ? 0 : 1;
      return 1;
    },
    snd: { w: 'sawtooth', a: 100, b: 130, l: 60, d: 4, n: [440, 550] },
    vars: [
      ['V', 'Battery voltage', 1, 12, 0.5, 6, 'V'],
      ['R1', 'Resistor R1', 1, 50, 1, 10, 'Ω'],
      ['R2', 'Resistor R2', 1, 50, 1, 10, 'Ω'],
    ],
    calc: (s) => {
      const Rq = s.p ? (s.R1 * s.R2) / (s.R1 + s.R2) : s.R1 + s.R2;
      const I = s.V / Rq;
      return { p: s.p ? 1 : 0, Rq, I, I1: s.p ? s.V / s.R1 : I, I2: s.p ? s.V / s.R2 : I };
    },
    formula: (s, c) => (c.p ? `R_eq = (R₁·R₂)/(R₁+R₂) = ${f(c.Rq)} Ω` : `R_eq = R₁ + R₂ = ${f(c.Rq)} Ω`),
    main: (c) => ['Total current', c.I, 'A'],
    read: (c) => [
      ['Wiring', c.p ? 'Parallel' : 'Series'],
      ['Equivalent resistance', f(c.Rq) + ' Ω'],
      ['Total current', f(c.I) + ' A'],
    ],
    idea: (s, c) => (c.p ? `Parallel gives each branch full ${s.V} V, lowering total resistance to ${f(c.Rq)} Ω.` : `Series forces one current through both resistors: ${f(c.Rq)} Ω total.`),
    goal: G(
      'Wire in parallel so total current exceeds 1.5 A.',
      ['Press Rewire as parallel.', 'Raise voltage or lower R1/R2.', 'Check Total current > 1.5 A.'],
      ['Parallel lowers resistance.', '12 V across two 10 Ω resistors gives 2.4 A.', 'Lower resistance increases current.'],
      (s, c) => !!s.p && c.I > 1.5,
      (s, c) => (s.p ? `Current is ${f(c.I)} A. Need > 1.5 A.` : 'Rewire as parallel first.')
    ),
    predict: Q('Two equal resistors rewired from series to parallel. Current…', ['Quadruples', 'Halves', 'Stays same'], 0, 'Resistance drops 4× so current quadruples.'),
    quiz: [
      Q('Two 6 Ω resistors in parallel equal…', ['12 Ω', '6 Ω', '3 Ω'], 2, 'Two equal 6 Ω resistors in parallel divide total resistance in half to 3 Ω.'),
      Q('In series, one bulb breaks. The other…', ['Stays on', 'Goes out', 'Brightens'], 1, 'Single path breaks.'),
    ],
    draw(x, s, c, k) {
      const x0 = 70, y0 = 60, x1 = 370, y1 = 270;
      const zz = (a: number, b: number, y: number, l: string) => {
        x.fillStyle = k.sf;
        x.fillRect(a - 4, y - 14, b - a + 8, 28);
        x.strokeStyle = k.ink;
        x.lineWidth = 3;
        x.beginPath();
        x.moveTo(a, y);
        for (let i = 0; i < 6; i++) x.lineTo(a + 6 + i * 8, y + (i % 2 ? 9 : -9));
        x.lineTo(b, y);
        x.stroke();
        T(x, l, (a + b) / 2, y - 20, k.ink, 13, 'center', 'bold ');
      };
      x.lineWidth = 3;
      x.strokeStyle = k.mu;
      x.strokeRect(x0, y0, x1 - x0, y1 - y0);
      x.fillStyle = k.sf;
      x.fillRect(x0 - 14, 195, 28, 40);
      x.strokeStyle = k.ink;
      x.beginPath();
      x.moveTo(x0 - 16, 205);
      x.lineTo(x0 + 16, 205);
      x.moveTo(x0 - 8, 219);
      x.lineTo(x0 + 8, 219);
      x.stroke();
      T(x, s.V + ' V', x0 + 22, 217, k.ink, 13, 'left', 'bold ');
      if (s.p) {
        x.strokeStyle = k.mu;
        x.beginPath();
        x.moveTo(x0, 165);
        x.lineTo(x1, 165);
        x.stroke();
        zz(190, 250, y0, 'R1 ' + s.R1 + ' Ω');
        zz(190, 250, 165, 'R2 ' + s.R2 + ' Ω');
      } else {
        zz(130, 190, y0, 'R1 ' + s.R1 + ' Ω');
        zz(240, 300, y0, 'R2 ' + s.R2 + ' Ω');
      }
      const fs = (u: number) => 0.015 + (0.06 * Math.min(u, 2.5)) / 2.5;
      const sq: Array<[number, number]> = [[70, 60], [370, 60], [370, 270], [70, 270]];
      if (s.p) {
        flow(x, k.clock, sq, fs(c.I1), k.am);
        flow(x, k.clock, [[70, 165], [370, 165], [370, 270], [70, 270]], fs(c.I2), k.ac);
      } else flow(x, k.clock, sq, fs(c.I), k.am);
      ([['R1', c.I1, k.ac], ['R2', c.I2, k.ac], ['Total', c.I, k.am]] as Array<[string, number, string]>).forEach(([l, v, col], i) => {
        const y = 100 + i * 50, w = Math.max(2, (v / Math.max(c.I, c.I1, c.I2, 0.01)) * 110);
        x.fillStyle = col;
        x.fillRect(450, y, w, 28);
        T(x, l, 442, y + 19, k.ink, 13, 'right', 'bold ');
        T(x, f(v) + ' A', 454 + w, y + 19, k.ink, 13, 'left', 'bold ');
      });
    },
  },
  {
    id: 'bsearch',
    topic: 'Computer science',
    lvl: 'Beginner',
    name: 'Searching algorithms',
    blurb: 'Tick any search methods and watch each one hunt for the same number in a sorted list.',
    btn: 'Run searches',
    dur: 5.5,
    chk: SN,
    init: { sel: ['linear', 'binary', 'jump'] },
    snd: { w: 'triangle', a: 400, b: 800, l: 5, p: 3, d: 5, n: [523, 659] },
    vars: [
      ['n', 'List size', 8, 32, 1, 24, 'items'],
      ['t', 'Target position', 1, 100, 1, 70, '% along'],
    ],
    calc: (s) => {
      const idx = Math.max(1, Math.round((s.t / 100) * s.n)), R = SRCH(s.n, idx), sel: string[] = s.sel || [];
      return { idx, tv: idx * 3, R, sel, best: sel.length ? Math.min(...sel.map((q) => R[q].length)) : 0 };
    },
    main: (c) => ['Fewest checks', c.best, ''],
    read: (c) => (c.sel.length ? c.sel.map((q: string) => [SN[q] + ' · checks', c.R[q].length]) : [['Methods', 'none ticked']]),
    idea: (s, c) =>
      c.sel.length
        ? `Hunting for ${c.tv}: ` + c.sel.map((q: string) => SD[q]).join(' ')
        : 'Tick at least one search method.',
    goal: G(
      'Make binary search need at least 4× fewer checks than linear search.',
      ['Tick Linear and Binary search.', 'Increase list size and target position.', 'Press Run searches.'],
      ['Try 32 items with target at 100%.', 'Binary uses ≤ 5 checks.', 'Linear uses up to 32.'],
      (s, c) => s.sel.includes('linear') && s.sel.includes('binary') && c.R.linear.length / c.R.binary.length >= 4,
      (s, c) => (s.sel.includes('linear') && s.sel.includes('binary') ? `Ratio is ${f(c.R.linear.length / c.R.binary.length, 1)}×. Need 4×.` : 'Tick Linear and Binary.')
    ),
    predict: Q('Double the list size. Binary search needs…', ['Twice as many', 'One more check', 'Same'], 1, 'Halving each step adds 1 check when doubled.'),
    quiz: [
      Q('Binary search requires the list to be…', ['Short', 'Sorted', 'Numbers'], 1, 'Must be sorted.'),
      Q('Which guesses position from value?', ['Interpolation', 'Linear', 'Jump'], 0, 'Interpolation search.'),
    ],
    draw(x, s, c, k) {
      const n = s.n;
      const ks: string[] = c.sel || [];
      const m = ks.length;
      const bx = 20;
      const w = 600 / n;
      const cw = Math.min(w - 2, 34);
      T(x, `Find ${c.tv} in a sorted ${n}-item list`, bx, 22, k.ink, 15, 'left', 'bold ');
      if (!m) {
        T(x, 'Tick one or more search algorithms below (or click Select all).', 320, 175, k.mu, 14, 'center', 'bold ');
        return;
      }
      const rh = Math.min(88, Math.floor(294 / m));
      const ch = Math.max(16, Math.min(32, rh - 22));
      const maxSteps = Math.max(1, ...ks.map((q) => (c.R[q] ? c.R[q].length : 1)));

      ks.forEach((q, ri) => {
        const A = c.R[q] || [];
        const oy = 34 + ri * rh;
        const sn = k.t0 == null ? 0 : k.rm ? A.length : Math.min(A.length, Math.floor(k.p * maxSteps) + 1);
        const en = sn ? A[sn - 1] : null;
        const seen = A.slice(0, Math.max(0, sn - 1)).map((e: any) => e[0]);
        const doneRow = k.t0 != null && sn >= A.length;
        T(
          x,
          `${SN[q] || q}: ${en ? en[3] : 'ready'} (${sn}/${A.length})`,
          bx,
          oy + 12,
          doneRow ? k.ok : k.ink,
          m >= 5 ? 11 : 12,
          'left',
          'bold '
        );
        for (let i = 1; i <= n; i++) {
          const px = bx + (i - 1) * w;
          const out = en && (i < en[1] || i > en[2]);
          const cur = en && i === en[0];
          const found = cur && sn === A.length && i === c.idx;
          x.globalAlpha = out ? 0.25 : 1;
          x.fillStyle = found ? k.ok : cur ? k.am : seen.includes(i) ? k.gr : k.sf;
          x.fillRect(px, oy + 16, cw, ch);
          x.strokeStyle = found ? k.ok : k.ink;
          x.lineWidth = found ? 2.5 : 1;
          x.strokeRect(px, oy + 16, cw, ch);
          x.globalAlpha = 1;
          if (cw > 13 && ch >= 16) {
            T(
              x,
              i * 3,
              px + cw / 2,
              oy + 16 + ch / 2 + 4,
              found ? '#ffffff' : k.ink,
              cw > 22 && ch >= 20 ? 11.5 : 9,
              'center',
              found ? 'bold ' : ''
            );
          }
        }
      });
    },
  },
  {
    id: 'spring',
    topic: 'Mechanics',
    lvl: 'Intermediate',
    name: 'Springs and Hooke’s law',
    blurb: 'Hang a mass on a spring. See how far it stretches and how fast it bounces.',
    btn: 'Release and bounce',
    dur: 4.5,
    snd: { w: 'sine', a: 180, b: 140, l: 8, d: 4, n: [294, 392] },
    vars: [
      ['k', 'Spring stiffness', 10, 200, 5, 50, 'N/m'],
      ['m', 'Hanging mass', 0.1, 5, 0.1, 1, 'kg'],
    ],
    calc: (s) => ({ ext: (s.m * 9.8) / s.k, F: s.m * 9.8, T: 2 * P * Math.sqrt(s.m / s.k) }),
    formula: (s, c) => `x = F/k = (${s.m}×9.8)/${s.k} = ${f(c.ext * 100, 1)} cm`,
    main: (c) => ['Stretch', c.ext * 100, 'cm'],
    read: (c) => [
      ['Stretch', f(c.ext * 100, 1) + ' cm'],
      ['Bounce period', f(c.T) + ' s'],
      ['Weight', f(c.F, 1) + ' N'],
    ],
    idea: (s, c) => `Hooke’s law: x = mg ÷ k = ${f(c.ext, 3)} m. Bounce period T = ${f(c.T)} s.`,
    goal: G(
      'Make the spring stretch 10 cm (±0.5 cm).',
      ['Pick a stiffness.', 'Change mass until stretch reads 10 cm.', 'Press Release and bounce.'],
      ['x = m×9.8÷k.', '1 kg on 98 N/m.', 'Try k = 100, m = 1.'],
      (s, c) => Math.abs(c.ext * 100 - 10) <= 0.5,
      (s, c) => `Stretch is ${f(c.ext * 100, 1)} cm. Target is 10 cm.`
    ),
    predict: Q('Double the hanging mass. Stretch…', ['Doubles', 'Halves', 'Stays same'], 0, 'x = mg/k.'),
    quiz: [
      Q('Stiffer spring stretches…', ['More', 'Less', 'Same'], 1, 'Bigger k gives smaller x.'),
      Q('Quadruple mass. Bounce period…', ['Doubles', 'Quadruples', 'Halves'], 0, 'T ∝ √m.'),
    ],
    draw(x, s, c, k) {
      const el = k.runClock, ex = Math.min(c.ext, 1) * 170, top = 24, cx = 200, ye = top + 60 + ex;
      const ml = ye + (!k.active || k.rm ? 0 : -20 * Math.cos((2 * P * el * 0.6) / c.T) * Math.exp(-el * 0.45));
      x.fillStyle = k.ink;
      x.fillRect(cx - 60, top - 8, 120, 8);
      x.setLineDash([4, 4]);
      x.strokeStyle = k.mu;
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(cx - 80, ye);
      x.lineTo(cx + 80, ye);
      x.stroke();
      x.setLineDash([]);
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(cx, top);
      for (let i = 0; i <= 12; i++) x.lineTo(cx + (i % 2 && i < 12 ? 14 : i > 0 && i < 12 ? -14 : 0), top + 8 + ((ml - top - 8) * i) / 12);
      x.stroke();
      const r = 14 + s.m * 4;
      x.fillStyle = k.ac;
      x.fillRect(cx - r, ml, 2 * r, 2 * r);
      x.strokeRect(cx - r, ml, 2 * r, 2 * r);
      T(x, s.m + ' kg', cx, ml + r + 5, k.sf, 12, 'center', 'bold ');
      T(x, 'Weight = ' + f(c.F, 1) + ' N', 340, 70, k.ink, 15, 'left', 'bold ');
      T(x, s.k + ' N/m × ' + f(c.ext, 3) + ' m = ' + f(s.k * c.ext, 1) + ' N', 340, 110, k.ink, 14);
    },
  },
  {
    id: 'rc',
    topic: 'Electricity',
    lvl: 'Intermediate',
    name: 'Capacitor charging (RC)',
    blurb: 'Charge a capacitor through a resistor and see how the time constant shapes the curve.',
    btn: 'Start charging',
    dur: 4,
    snd: { w: 'sine', a: 150, b: 900, l: 3, d: 4, n: [587, 784] },
    vars: [
      ['V', 'Battery voltage', 1, 12, 0.5, 9, 'V'],
      ['R', 'Resistance', 1, 100, 1, 20, 'kΩ'],
      ['C', 'Capacitance', 1, 1000, 1, 100, 'µF'],
    ],
    calc: (s) => ({ tau: s.R * s.C }),
    formula: (s, c) => `τ = R × C = ${s.R} kΩ × ${s.C} µF = ${fm(c.tau)} ms`,
    main: (c) => ['Time constant', c.tau, 'ms'],
    read: (c) => [
      ['Time constant τ', fm(c.tau) + ' ms'],
      ['99% charged after', fm(4.6 * c.tau) + ' ms'],
    ],
    idea: (s, c) => `τ = R × C = ${fm(c.tau)} ms. After 1τ it reaches 63% of ${s.V} V; after 5τ it is full.`,
    goal: G(
      'Set the time constant to 0.5 s (±50 ms).',
      ['Pick any voltage.', 'Adjust R and C until τ ≈ 500 ms.', 'Press Start charging.'],
      ['kΩ × µF = ms.', 'Try 5 kΩ and 100 µF.', 'R × C = 500.'],
      (s, c) => Math.abs(c.tau - 500) <= 50,
      (s, c) => `τ is ${fm(c.tau)} ms. Target is 500 ms.`
    ),
    predict: Q('Double capacitance. Charging becomes…', ['Twice as fast', 'Twice as slow', 'Same'], 1, 'Bigger C holds more charge.'),
    quiz: [
      Q('After 1τ, voltage reaches…', ['37%', '63%', '100%'], 1, '1 − e⁻¹ ≈ 63%.'),
      Q('After 5τ, capacitor is…', ['Half charged', 'Nearly full', 'Empty'], 1, '99.3% charged.'),
    ],
    draw(x, s, c, k) {
      const xb = Math.max(500, 5 * c.tau), on = k.t0 != null, t = k.p * xb, i = on ? Math.exp(-t / c.tau) : 0, vc = on ? s.V * (1 - i) : 0, fr = on ? 1 - i : 0;
      const x0 = 40, y0 = 70, x1 = 290, y1 = 260;
      x.lineWidth = 3;
      x.strokeStyle = k.mu;
      x.strokeRect(x0, y0, x1 - x0, y1 - y0);
      x.fillStyle = k.sf;
      x.fillRect(x0 - 16, 140, 32, 46);
      x.fillRect(110, y0 - 16, 100, 32);
      x.fillRect(x1 - 22, 132, 44, 60);
      x.strokeStyle = k.ink;
      x.beginPath();
      x.moveTo(x0 - 16, 150);
      x.lineTo(x0 + 16, 150);
      x.moveTo(x0 - 8, 166);
      x.lineTo(x0 + 8, 166);
      x.stroke();
      x.lineWidth = 5;
      x.strokeStyle = fr > 0.02 ? k.am : k.ink;
      x.beginPath();
      x.moveTo(x1 - 20, 152);
      x.lineTo(x1 + 20, 152);
      x.stroke();
      x.strokeStyle = fr > 0.02 ? k.ac : k.ink;
      x.beginPath();
      x.moveTo(x1 - 20, 172);
      x.lineTo(x1 + 20, 172);
      x.stroke();
      if (k.active) flow(x, k.runClock, [[x1, 192], [x1, y1], [x0, y1], [x0, y0], [x1, y0], [x1, 132]], 0.004 + 0.05 * i, k.ac, 16, 1);
      T(x, 'Capacitor: ' + f(vc) + ' V (' + f(fr * 100, 0) + '% full)', 20, 26, k.ink, 15, 'left', 'bold ');
      stepTag(x, k, 1, 'Battery pushes', 14, 272, k.ac);
      stepTag(x, k, 2, 'Resistor slows flow', 145, 42, k.am);
      stepTag(x, k, 3, 'Plates store + / -', 210, 272, k.ok);
      T(x, '+ ' + s.V + 'V', x0 - 24, 155, k.ac, 11, 'right', 'bold ');
      T(x, s.R + 'kΩ', 160, y0 - 22, k.am, 11, 'center', 'bold ');
      T(x, '+', x1 + 26, 156, k.am, 14, 'left', 'bold ');
      T(x, '−', x1 + 26, 178, k.ac, 14, 'left', 'bold ');
      const g = plot(x, k, 372, 58, 238, 184, 0, xb, 0, s.V, { xLabel: 'Time (ms)', yLabel: 'Volts (V)' });
      g.area((u) => s.V * (1 - Math.exp(-u / c.tau)), k.ac, 0.12);
      g.line((u) => s.V * (1 - Math.exp(-u / c.tau)), k.ac);
      g.line((u) => s.V * Math.exp(-u / c.tau), k.am);
      if (on) {
        g.labelDot(t, vc, k.ac, `${f(vc, 1)} V`);
        g.dot(t, s.V * i, k.am);
      } else {
        T(x, 'Voltage ↑', 515, 76, k.ac, 11, 'right', 'bold ');
        T(x, 'Current ↓', 515, 224, k.am, 11, 'right', 'bold ');
      }
      T(x, 'Blue: capacitor voltage · Amber: charging current', 366, 38, k.ink, 11.5, 'left', 'bold ');
      captionBanner(
        x,
        k,
        !on
          ? 'Press Start charging: high current rushes in at first, then tapers off as plates fill.'
          : fr < 0.63
          ? `Charging fast (${f(fr * 100, 0)}%) — plates still have plenty of room for charge.`
          : `Approaching full (${f(fr * 100, 0)}%) — back-pressure slows current nearly to zero.`,
        312
      );
    },
  },
  {
    id: 'bigo',
    topic: 'Computer science',
    lvl: 'Beginner',
    name: 'Big-O: how work grows',
    blurb: 'See why some algorithms stay fast on big inputs and others explode.',
    btn: 'Compare growth',
    dur: 6,
    snd: { w: 'square', a: 100, b: 1000, l: 2, d: 5, n: [262, 330, 392] },
    vars: [['n', 'Input size (n)', 2, 50, 1, 10, 'items']],
    calc: (s) => ({ l: Math.log2(s.n), n: s.n, nl: s.n * Math.log2(s.n), q: s.n * s.n, e: 2 ** s.n }),
    main: (c) => ['Steps for O(n²)', c.q, ''],
    read: (c) => [
      ['O(log n)', fm(c.l)],
      ['O(n)', fm(c.n)],
      ['O(n log n)', fm(c.nl)],
      ['O(n²)', fm(c.q)],
      ['O(2ⁿ)', fm(c.e)],
    ],
    idea: (s, c) => `For ${s.n} items, binary search needs ${fm(c.l)} steps while O(2ⁿ) needs ${fm(c.e)}.`,
    goal: G(
      'Find the first n where O(2ⁿ) passes 1,000,000.',
      ['Slide n up.', 'Stop just past 1,000,000.', 'Press Compare growth.'],
      ['2¹⁰ ≈ 1,000.', '2²⁰ ≈ 1,000,000.', 'Try n = 20.'],
      (s, c) => c.e > 1e6 && s.n <= 21,
      (s, c) => (c.e > 1e6 ? 'Find the FIRST n past 1,000,000.' : `Only ${fm(c.e)} steps. Go higher.`)
    ),
    predict: Q('Double n. An O(n²) algorithm does…', ['2× work', '4× work', 'Same'], 1, '(2n)² = 4n².'),
    quiz: [
      Q('Which grows slowest?', ['O(n²)', 'O(n)', 'O(log n)'], 2, 'Logarithms grow very slowly.'),
      Q('10× items in O(n²) gives…', ['10×', '100×', '1000×'], 1, '10² = 100.'),
    ],
    draw(x, s, c, k) {
      const on = k.t0 != null;
      const items: Array<[string, number, string]> = [
        ['O(log n)', c.l, k.ok],
        ['O(n)', c.n, k.ac],
        ['O(n log n)', c.nl, k.am],
        ['O(n²)', c.q, k.mu],
        ['O(2ⁿ)', c.e, k.no],
      ];
      // Freeze timer cleanly the moment all bars finish OR animation completes
      const R = Math.max(5, c.q / 4.5);
      const maxTimeNeeded = Math.min(
        k.dur,
        Math.max(...items.slice(0, 4).map(([, v]) => v / R), Math.min(c.e, R * k.dur) / R)
      );
      const displayElapsed = !on ? 0 : k.done || k.runClock >= maxTimeNeeded ? maxTimeNeeded : k.runClock;
      const raceFinished = on && (k.done || k.runClock >= maxTimeNeeded);

      T(
        x,
        on ? `⏱ ${f(displayElapsed, 1)} s${raceFinished ? ' · Complete ✓' : ''}` : `Compare work for n = ${s.n} items`,
        20,
        24,
        raceFinished ? k.ok : k.ink,
        15,
        'left',
        'bold '
      );
      const tags = ['Instant (dict lookup)', 'Scales evenly', 'Fast sorting', 'Gets sluggish', 'Explodes!'];
      items.forEach(([l, v, col], i) => {
        const y = 38 + i * 53;
        const d = on ? Math.min(v, Math.floor(displayElapsed * R)) : 0;
        const fl = raceFinished && i === 4 ? Math.min(1, Math.max(d / v, 1)) : Math.min(1, d / Math.max(1, v));
        const visualFill = !on ? 0 : i === 4 && c.e > R * k.dur ? Math.min(1, displayElapsed / maxTimeNeeded) : fl;
        const barDone = on && (d >= v || (i === 4 && raceFinished));
        x.fillStyle = k.gr;
        x.beginPath();
        x.roundRect(145, y, 420, 22, 5);
        x.fill();
        x.fillStyle = col;
        x.beginPath();
        x.roundRect(145, y, Math.max(visualFill > 0 ? 6 : 0, visualFill * 420), 22, 5);
        x.fill();
        T(x, l, 136, y + 16, k.ink, 13.5, 'right', 'bold ');
        T(
          x,
          (!on ? fm(v) + ' steps' : barDone ? `Done ✓ (${fm(v)})` : fm(d) + ' / ' + fm(v)) + ' — ' + tags[i],
          145,
          y + 38,
          barDone ? col : k.mu,
          11.5,
          'left',
          barDone ? 'bold ' : ''
        );
      });
      captionBanner(x, k, `For n = ${s.n}: O(log n) needs only ${fm(c.l)} checks, while O(2ⁿ) explodes to ${fm(c.e)}!`, 312);
    },
  },
];
