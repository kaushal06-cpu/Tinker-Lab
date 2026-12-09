import type { SimDef } from '../types/sim';
import { P, T, f, fm, plot } from '../utils/canvasHelpers';
import { EL, G, PL, PN, Q } from '../utils/simLogic';

export const SIMS_EX_2: SimDef[] = [
  {
    id: 'quad',
    topic: 'Mathematics',
    lvl: 'Beginner',
    name: 'Quadratic graphs',
    blurb: 'Change a, b and c and watch the parabola move, flip and cross the axis.',
    btn: 'Trace the curve',
    dur: 4.5,
    snd: { w: 'sine', a: 261, b: 523, l: 1, d: 4, n: [523, 659] },
    vars: [
      ['a', 'a (curve strength)', -5, 5, 0.5, 1, ''],
      ['b', 'b (tilt)', -10, 10, 0.5, 0, ''],
      ['c', 'c (height)', -10, 10, 0.5, -4, ''],
    ],
    calc(s) {
      const disc = s.b * s.b - 4 * s.a * s.c;
      let roots: number[] = [];
      if (s.a) {
        if (disc >= 0) {
          const q = Math.sqrt(disc);
          roots = disc === 0 ? [-s.b / (2 * s.a)] : [(-s.b - q) / (2 * s.a), (-s.b + q) / (2 * s.a)];
        }
      } else if (s.b) roots = [-s.c / s.b];
      return { disc, roots, vx: s.a ? -s.b / (2 * s.a) : 0 };
    },
    formula: (s, c) => `Δ = b² − 4ac = ${s.b}² − 4(${s.a})(${s.c}) = ${f(c.disc, 1)}`,
    main: (c) => ['Roots found', c.roots.length, ''],
    read: (c) => [
      ['Discriminant', f(c.disc, 1)],
      ['Roots', c.roots.length ? c.roots.map((r: number) => f(r)).join(', ') : 'none'],
      ['Vertex x', f(c.vx)],
    ],
    idea: (s, c) =>
      `y = ax² + bx + c. The discriminant b² − 4ac = ${f(c.disc, 1)} decides the roots: positive means two crossings, zero means one touch, negative means none. ${s.a > 0 ? 'Since a > 0 it opens upward.' : s.a < 0 ? 'Since a < 0 it opens downward.' : 'With a = 0 it is a straight line.'}`,
    goal: G(
      'Make the parabola touch the x-axis at exactly one point.',
      ['Keep a away from zero.', 'Change b and c until discriminant reads 0.0.', 'Press Trace the curve to verify.'],
      ['One root means b² = 4ac.', 'Try a = 1 and b = 4.', 'Then c must be 4.'],
      (s, c) => s.a !== 0 && c.disc === 0,
      (s, c) => `Discriminant is ${f(c.disc, 1)}. Need 0 with a ≠ 0.`
    ),
    predict: Q('Make a negative. The parabola…', ['Opens upward', 'Opens downward', 'Becomes flat'], 1, 'Negative a flips the parabola upside down.'),
    quiz: [
      Q('y = x² − 4 crosses the x-axis at…', ['x = ±2', 'x = ±4', 'x = 4 only'], 0, 'x² = 4 gives x = 2 or −2.'),
      Q('If the discriminant is negative, the parabola…', ['Has two roots', 'Never crosses the x-axis', 'Touches once'], 1, 'No real square root means no crossing.'),
    ],
    draw(x, s, c, k) {
      const g = plot(x, k, 54, 24, 294, 276, -10, 10, -10, 10, { xLabel: 'x (input)', yLabel: 'y (height)' });
      const y = (v: number) => s.a * v * v + s.b * v + s.c;
      g.area(y, k.ac, 0.10);
      g.line(y, k.ac);
      c.roots.forEach((r: number) => g.labelDot(r, 0, k.am, `root ${f(r, 1)}`));
      if (s.a && Math.abs(c.vx) <= 10 && Math.abs(y(c.vx)) <= 10) {
        g.labelDot(c.vx, y(c.vx), k.ok, s.a > 0 ? 'Bottom' : 'Top');
      }
      const xv = k.t0 == null ? 0 : -10 + 20 * k.p;
      const yv = y(xv);
      const yc = Math.max(-10, Math.min(10, yv));
      const hit = c.roots.some((r: number) => Math.abs(r - xv) < 0.35);
      x.setLineDash([4, 4]);
      x.strokeStyle = yv >= 0 ? k.ok : k.no;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(g.X(xv), g.Y(0));
      x.lineTo(g.X(xv), g.Y(yc));
      x.stroke();
      x.setLineDash([]);
      g.dot(xv, yc, yv >= 0 ? k.ok : k.no);
      T(x, `y = ${s.a}x² ${s.b < 0 ? '− ' : '+ '}${Math.abs(s.b)}x ${s.c < 0 ? '− ' : '+ '}${Math.abs(s.c)}`, 376, 40, k.ink, 17, 'left', 'bold ');
      T(x, s.a > 0 ? 'Shape: opens UP like a bowl (U)' : s.a < 0 ? 'Shape: opens DOWN like an arch (∩)' : 'Shape: straight line (a = 0)', 376, 68, k.ac, 12.5, 'left', 'bold ');
      T(x, k.t0 == null ? 'Press Trace the curve to move along it' : `At x = ${f(xv, 1)} → height y = ${f(yv, 1)}`, 376, 102, k.mu, 13);
      T(x, `y = ${f(yv, 1)}`, 376, 140, yv >= 0 ? k.ok : k.no, 22, 'left', 'bold ');
      T(x, hit ? 'Root! Curve crosses y = 0 here.' : yv >= 0 ? 'Above zero line (positive)' : 'Below zero line (negative)', 376, 170, hit ? k.am : k.mu, 13, 'left', 'bold ');
      T(x, 'Amber = roots (y = 0) · Green = turning peak', 376, 286, k.mu, 11.5);
    },
  },
  {
    id: 'gas',
    topic: 'Chemistry',
    lvl: 'Beginner',
    name: 'Gas laws',
    blurb: 'Heat a gas, squeeze it or add more, and watch the pressure respond.',
    btn: 'Measure pressure',
    dur: 4,
    snd: { w: 'sawtooth', a: 300, b: 340, l: 40, d: 3, n: [330, 247] },
    vars: [
      ['n', 'Amount of gas', 0.1, 2, 0.1, 1, 'mol'],
      ['T', 'Temperature', 200, 600, 10, 300, 'K'],
      ['V', 'Container volume', 1, 10, 0.5, 5, 'L'],
    ],
    calc: (s) => ({ P: (s.n * 8.314 * s.T) / s.V }),
    formula: (s, c) => `P = nRT/V = (${s.n} × 8.314 × ${s.T}) / ${s.V} = ${f(c.P, 0)} kPa`,
    main: (c) => ['Pressure', c.P, 'kPa'],
    read: (c) => [
      ['Pressure', f(c.P, 0) + ' kPa'],
      ['In atmospheres', f(c.P / 101.3) + ' atm'],
    ],
    idea: (s, c) => `PV = nRT gives P = ${f(c.P, 0)} kPa. Hotter particles move faster and hit the walls harder. More moles or smaller volume raises collisions per second.`,
    goal: G(
      'Get the pressure to about 200 kPa (±5).',
      ['Adjust container volume.', 'Fine-tune temperature.', 'Press Measure pressure.'],
      ['Lower T or larger V drops pressure.', 'Try 10 L and 240 K.', 'P = n × 8.314 × T ÷ V.'],
      (s, c) => Math.abs(c.P - 200) <= 5,
      (s, c) => `Pressure is ${f(c.P, 0)} kPa. Target is 200 kPa.`
    ),
    predict: Q('Halve the volume (same n and T). Pressure…', ['Halves', 'Doubles', 'Stays the same'], 1, 'PV is constant at fixed n and T.'),
    quiz: [
      Q('Heating gas in a rigid box makes pressure…', ['Fall', 'Rise', 'Stay same'], 1, 'Faster particles hit walls harder.'),
      Q('At absolute zero (0 K) particles…', ['Move fastest', 'Barely move', 'Disappear'], 1, 'Minimal kinetic energy.'),
    ],
    draw(x, s, c, k) {
      const w = 60 + s.V * 28, hh = 230, ox = 30, oy = 50, np = Math.round(s.n * 30), sp = Math.sqrt(s.T) / 17;
      const tri = (u: number) => {
        u = ((u % 2) + 2) % 2;
        return u < 1 ? u : 2 - u;
      };
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(ox, oy, w, hh);
      x.fillStyle = k.ac;
      for (let i = 0; i < np; i++) {
        const a = (i * 0.618034) % 1, b = (i * 0.381966 + 0.17) % 1;
        const vx = (0.6 + ((i * 7) % 5) / 5) * sp, vy = (0.6 + ((i * 3) % 5) / 5) * sp;
        x.beginPath();
        x.arc(ox + 6 + tri(a * 2 + vx * k.runClock) * (w - 12), oy + 6 + tri(b * 2 + vy * k.runClock) * (hh - 12), 4, 0, 2 * P);
        x.fill();
      }
      const gx = ox + w + 40, ph = Math.min(c.P / 1000, 1) * hh;
      x.strokeRect(gx, oy, 26, hh);
      x.fillStyle = k.am;
      x.fillRect(gx, oy + hh - ph, 26, ph);
      T(x, f(c.P, 0) + ' kPa', gx + 13, oy + hh + 20, k.ink, 13, 'center', 'bold ');
      T(x, 'Pressure', gx + 13, oy - 8, k.mu, 12, 'center');
      T(x, `${s.T} K · ${s.V} L · ${s.n} mol`, ox, 32, k.ink, 14, 'left', 'bold ');
      T(x, k.t0 == null ? 'Press Measure pressure to release gas particles.' : k.done ? 'Measurement complete.' : 'Particles colliding with walls…', ox, oy + hh + 44, k.mu, 12);
    },
  },
  {
    id: 'pop',
    topic: 'Biology',
    lvl: 'Beginner',
    name: 'Population growth',
    blurb: 'Watch rabbits multiply in a field and see why growth speeds up, slows down, then stops.',
    btn: 'Start the clock',
    dur: 5,
    snd: { w: 'triangle', a: 200, b: 600, l: 7, d: 5, n: [392, 494, 587] },
    vars: [
      ['r', 'Growth rate', 0.05, 1, 0.05, 0.3, ''],
      ['K', 'Carrying capacity', 300, 2000, 50, 1000, 'rabbits'],
      ['P0', 'Starting rabbits', 5, 200, 5, 10, ''],
    ],
    calc: (s) => ({
      th: Math.log((s.K - s.P0) / s.P0) / s.r,
      p30: s.K / (1 + ((s.K - s.P0) / s.P0) * Math.exp(-s.r * 30)),
      dbl: Math.LN2 / s.r,
    }),
    formula: (s, c) => `P(30) = K / (1 + ((K−P₀)/P₀)·e^(−30r)) = ${fm(c.p30)} rabbits`,
    main: (c) => ['Day half full', c.th, 'days'],
    read: (c) => [
      ['Half full on day', f(c.th, 0)],
      ['Rabbits on day 30', fm(c.p30)],
      ['Initial doubling time', f(c.dbl, 1) + ' days'],
    ],
    idea: (s, c) => `Starting with ${s.P0} rabbits, logistic growth first doubles every ${f(c.dbl, 1)} days, then slows as food runs low, leveling at ${s.K}. Half capacity is reached on day ${f(c.th, 0)}.`,
    goal: G(
      'Make the field half full on day 10 (±1 day).',
      ['Watch "Half full on day".', 'Adjust growth rate until it reads ~10.', 'Press Start the clock to verify.'],
      ['Faster rate fills sooner.', 'Try rate ≈ 0.45.', 't = ln((K − P₀)/P₀) ÷ r.'],
      (s, c) => Math.abs(c.th - 10) <= 1,
      (s, c) => `Half full on day ${f(c.th, 0)}. Target is day 10.`
    ),
    predict: Q('Double the field capacity K. Early growth in the first days is…', ['About the same', 'Twice as fast', 'Half as fast'], 0, 'Early on food is abundant so K does not limit yet.'),
    quiz: [
      Q('Population levels off because…', ['Food and space run out', 'Time stops', 'Rabbits vanish'], 0, 'Limited carrying capacity slows growth.'),
      Q('Higher growth rate fills the field…', ['Sooner', 'Later', 'Never'], 0, 'Faster reproduction reaches K earlier.'),
    ],
    draw(x, s, c, k) {
      const lg = (u: number) => s.K / (1 + ((s.K - s.P0) / s.P0) * Math.exp(-s.r * u));
      const t = k.p * 30;
      const Pt = lg(t);
      const fr = Pt / s.K;
      const N = Math.max(1, Math.round(fr * 64));
      const tri = (u: number) => {
        u = ((u % 2) + 2) % 2;
        return u < 1 ? u : 2 - u;
      };
      const st = fr < 0.35 ? 0 : fr < 0.8 ? 1 : 2;
      x.fillStyle = k.gr;
      x.beginPath();
      x.roundRect(16, 54, 346, 206, 10);
      x.fill();
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.stroke();
      for (let i = 0; i < N; i++) {
        const a = (i * 0.618034) % 1;
        const b = (i * 0.381966 + 0.3) % 1;
        const sp = 0.25 + (i % 5) * 0.07;
        T(x, '🐇', 32 + tri(a * 2 + sp * k.runClock) * 310, 80 + tri(b * 2 + sp * 0.8 * k.runClock) * 168, k.ink, 17, 'center');
      }
      T(x, `Day ${f(t, 0)} · ${Math.round(Pt)} rabbits (cap ${s.K})`, 16, 36, k.ink, 17, 'left', 'bold ');
      T(x, 'Each icon ≈ ' + Math.max(1, Math.round(s.K / 64)) + ' rabbits', 16, 282, k.mu, 12);
      x.fillStyle = k.gr;
      x.beginPath();
      x.roundRect(16, 292, 346, 12, 6);
      x.fill();
      x.fillStyle = fr < 0.8 ? k.ok : k.no;
      x.beginPath();
      x.roundRect(16, 292, 346 * (1 - fr), 12, 6);
      x.fill();
      T(x, 'Grass & clover left in meadow', 16, 322, k.mu, 12);

      // Visual capacity & stage readout panel instead of abstract curve chart
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 1.6;
      x.beginPath();
      x.roundRect(382, 54, 240, 250, 10);
      x.fill();
      x.stroke();
      T(x, 'Meadow Carrying Capacity', 502, 78, k.ink, 13, 'center', 'bold ');
      const meterW = 196;
      x.fillStyle = k.gr;
      x.beginPath();
      x.roundRect(404, 92, meterW, 24, 6);
      x.fill();
      x.fillStyle = fr < 0.35 ? k.ok : fr < 0.8 ? k.am : k.no;
      x.beginPath();
      x.roundRect(404, 92, Math.max(8, meterW * fr), 24, 6);
      x.fill();
      T(x, `${Math.round(fr * 100)}% full (${Math.round(Pt)}/${s.K})`, 502, 134, k.ink, 12.5, 'center', 'bold ');

      ['1  Plenty of grass → rapid breeding', '2  Crowded field → slows down', '3  Field full → balanced at K'].forEach((tx, j) => {
        const py = 162 + j * 42;
        const active = j === st;
        x.fillStyle = active ? k.ac + '1E' : k.gr + '55';
        x.strokeStyle = active ? k.ac : k.ln;
        x.lineWidth = active ? 1.8 : 1;
        x.beginPath();
        x.roundRect(398, py, 208, 32, 6);
        x.fill();
        x.stroke();
        T(x, (active ? '▶ ' : '') + tx, 408, py + 20, active ? k.ink : k.mu, 11.5, 'left', active ? 'bold ' : '');
      });
    },
  },
  {
    id: 'newton',
    topic: 'Mechanics',
    lvl: 'Beginner',
    name: 'Newton’s second law: the cart',
    blurb: 'Push a cart with different forces and masses and watch it speed up.',
    btn: 'Push the cart',
    dur: 3.5,
    snd: { w: 'sawtooth', a: 70, b: 200, l: 7, d: 3, n: [330, 392] },
    vars: [
      ['F', 'Push force', 1, 50, 1, 10, 'N'],
      ['m', 'Cart mass', 1, 20, 1, 5, 'kg'],
    ],
    calc: (s) => ({ a: s.F / s.m }),
    formula: (s, c) => `a = F / m = ${s.F} / ${s.m} = ${f(c.a)} m/s²`,
    main: (c) => ['Acceleration', c.a, 'm/s²'],
    read: (c) => [
      ['Acceleration', f(c.a) + ' m/s²'],
      ['Speed after 3 s', f(c.a * 3, 1) + ' m/s'],
    ],
    idea: (s, c) => `Newton’s second law: a = F ÷ m = ${s.F} ÷ ${s.m} = ${f(c.a)} m/s². Bigger push increases acceleration; larger mass resists acceleration.`,
    goal: G(
      'Make the cart accelerate at 4 m/s² (±0.2).',
      ['Choose a force.', 'Adjust mass until a reads 4 m/s².', 'Press Push the cart.'],
      ['m = F ÷ a.', 'With 20 N use 5 kg.', 'Any pair with F = 4 × m works.'],
      (s, c) => Math.abs(c.a - 4) <= 0.2,
      (s, c) => `Acceleration is ${f(c.a)} m/s². Target is 4 m/s².`
    ),
    predict: Q('Double push force (same mass). Acceleration…', ['Doubles', 'Halves', 'Stays same'], 0, 'a = F ÷ m.'),
    quiz: [
      Q('10 kg cart pushed with 50 N. Acceleration is…', ['5 m/s²', '0.2 m/s²', '500 m/s²'], 0, '50 ÷ 10 = 5 m/s².'),
      Q('Same push, double mass. Acceleration…', ['Doubles', 'Halves', 'Stays same'], 1, 'More inertia halves acceleration.'),
    ],
    draw(x, s, c, k) {
      const el = k.runClock;
      const d = Math.min(0.5 * c.a * 28 * el * el, 330);
      const cx = 130 + d, w = 50 + s.m * 2.5, y = 215;
      x.fillStyle = k.gr;
      x.fillRect(20, y + 34, 600, 10);
      x.strokeStyle = k.mu;
      x.lineWidth = 2;
      for (let i = 0; i < 28; i++) {
        const px = 20 + (((i * 22 - d) % 600) + 600) % 600;
        x.beginPath();
        x.moveTo(px, y + 44);
        x.lineTo(px, y + 52);
        x.stroke();
      }
      x.fillStyle = k.ac;
      x.fillRect(cx, y - 30, w, 56);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(cx, y - 30, w, 56);
      T(x, s.m + ' kg', cx + w / 2, y, k.sf, 13, 'center', 'bold ');
      x.fillStyle = k.ink;
      for (const wx of [cx + 12, cx + w - 12]) {
        x.beginPath();
        x.arc(wx, y + 30, 9, 0, 2 * P);
        x.fill();
      }
      const L = 8 + s.F * 1.6;
      x.strokeStyle = x.fillStyle = k.am;
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(cx - L - 6, y - 2);
      x.lineTo(cx - 8, y - 2);
      x.stroke();
      x.beginPath();
      x.moveTo(cx - 2, y - 2);
      x.lineTo(cx - 14, y - 12);
      x.lineTo(cx - 14, y + 8);
      x.fill();
      T(x, s.F + ' N', cx - L / 2 - 6, y - 14, k.ink, 13, 'center', 'bold ');
      T(x, `a = ${s.F} ÷ ${s.m} = ${f(c.a)} m/s²`, 20, 32, k.ink, 16, 'left', 'bold ');
      T(x, 'Speed: ' + f(Math.min(c.a * el, Math.sqrt((2 * c.a * 330) / 28)), 1) + ' m/s', 20, 56, k.mu, 14);
    },
  },
  {
    id: 'wave',
    topic: 'Waves & Light',
    lvl: 'Beginner',
    name: 'Waves: frequency and wavelength',
    blurb: 'Shake a rope and see how speed, frequency and wavelength fit together.',
    btn: 'Send a wave',
    dur: 5,
    snd: { w: 'sine', a: 220, b: 330, l: 4, d: 4.5, n: [440, 554] },
    vars: [
      ['A', 'Amplitude', 1, 10, 1, 5, 'cm'],
      ['f', 'Frequency', 0.5, 4, 0.25, 1, 'Hz'],
      ['v', 'Wave speed', 2, 10, 0.5, 4, 'm/s'],
    ],
    calc: (s) => ({ L: s.v / s.f, T: 1 / s.f }),
    formula: (s, c) => `λ = v / f = ${s.v} / ${s.f} = ${f(c.L)} m`,
    main: (c) => ['Wavelength', c.L, 'm'],
    read: (c) => [
      ['Wavelength', f(c.L) + ' m'],
      ['Period', f(c.T) + ' s'],
    ],
    idea: (s, c) => `v = f × λ, so wavelength λ = ${s.v} ÷ ${s.f} = ${f(c.L)} m. Each crest passes every ${f(c.T)} s; amplitude adds energy without changing speed.`,
    goal: G(
      'Make a wave with wavelength 2.0 m (±0.1 m).',
      ['Pick a wave speed.', 'Tune frequency until wavelength reads 2.0 m.', 'Press Send a wave to watch it travel.'],
      ['λ = v ÷ f.', 'At 4 m/s use 2 Hz.', 'Any pair with v = 2 × f works.'],
      (s, c) => Math.abs(c.L - 2) <= 0.1,
      (s, c) => `Wavelength is ${f(c.L)} m. Target is 2.0 m.`
    ),
    predict: Q('Double the frequency (same speed). Wavelength…', ['Doubles', 'Halves', 'Stays same'], 1, 'v = f × λ.'),
    quiz: [
      Q('Wave at 6 m/s with f = 3 Hz has λ =…', ['2 m', '18 m', '0.5 m'], 0, '6 ÷ 3 = 2 m.'),
      Q('Larger amplitude means more…', ['Energy', 'Speed', 'Frequency'], 0, 'Energy scales with A².'),
    ],
    draw(x, s, c, k) {
      const sc = 30, lp = c.L * sc, amp = s.A * 9, mid = 170, t = k.runClock, x0 = 20, W = 600;
      const y = (u: number) => mid - amp * Math.sin(2 * P * (u / lp - s.f * t));
      const gx = 150, cr: number[] = [];
      x.strokeStyle = k.gr;
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(x0, mid);
      x.lineTo(x0 + W, mid);
      x.stroke();
      x.strokeStyle = k.ac;
      x.lineWidth = 4;
      x.beginPath();
      for (let u = 0; u <= W; u += 3) u ? x.lineTo(x0 + u, y(u)) : x.moveTo(x0, y(0));
      x.stroke();
      for (let j = Math.ceil(-(s.f * t + 0.25)); ; j++) {
        const u = lp * (s.f * t + 0.25 + j);
        if (u > W) break;
        if (u >= 0) cr.push(u);
      }
      cr.forEach((u) => {
        x.fillStyle = k.am;
        x.strokeStyle = k.ink;
        x.lineWidth = 2;
        x.beginPath();
        x.arc(x0 + u, mid - amp, 7, 0, 2 * P);
        x.fill();
        x.stroke();
      });
      const near = cr.reduce((b, u) => (Math.abs(u - gx) < Math.abs(b - gx) ? u : b), 1e9);
      const hit = k.active && Math.abs(near - gx) < 9;
      x.setLineDash([5, 5]);
      x.strokeStyle = hit ? k.am : k.ac;
      x.lineWidth = hit ? 4 : 2;
      x.beginPath();
      x.moveTo(x0 + gx, 70);
      x.lineTo(x0 + gx, 265);
      x.stroke();
      x.setLineDash([]);
      T(x, 'GATE: crests passed = ' + Math.floor(s.f * t), x0 + gx, 62, k.ac, 13, 'center', 'bold ');
      const pr = cr.filter((u) => u > 260);
      if (pr.length > 1) {
        const a = x0 + pr[0], b = x0 + pr[1], by = mid + amp + 30;
        x.strokeStyle = k.am;
        x.lineWidth = 3;
        x.beginPath();
        x.moveTo(a, by);
        x.lineTo(b, by);
        x.moveTo(a, by - 7);
        x.lineTo(a, by + 7);
        x.moveTo(b, by - 7);
        x.lineTo(b, by + 7);
        x.stroke();
        T(x, 'wavelength ' + f(c.L) + ' m', (a + b) / 2, by + 20, k.ink, 13, 'center', 'bold ');
      }
      T(x, k.t0 == null ? 'Press Send a wave to propagate crests across the gate.' : k.done ? 'Wave pulse finished.' : 'Wave travelling at ' + s.v + ' m/s…', 20, 326, k.mu, 12, 'left', 'bold ');
    },
  },
  {
    id: 'refr',
    topic: 'Waves & Light',
    lvl: 'Intermediate',
    name: 'Refraction of light',
    blurb: 'Shine a ray between two materials and watch it bend or bounce back.',
    btn: 'Shine the ray',
    dur: 3.5,
    snd: { w: 'triangle', a: 700, b: 1100, l: 9, d: 3, n: [880, 1175] },
    vars: [
      ['a', 'Angle of incidence', 0, 89, 1, 40, '°'],
      ['n1', 'Top material index', 1, 2.4, 0.05, 1, ''],
      ['n2', 'Bottom material index', 1, 2.4, 0.05, 1.5, ''],
    ],
    calc(s) {
      const q = (s.n1 * Math.sin((s.a * P) / 180)) / s.n2;
      const tir = q > 1;
      return { tir, t2: tir ? 0 : (Math.asin(q) * 180) / P, crit: s.n1 > s.n2 ? (Math.asin(s.n2 / s.n1) * 180) / P : 0 };
    },
    formula: (s, c) => (c.tir ? `TIR! sinθ_c = ${s.n2}/${s.n1} → θ_c = ${f(c.crit, 1)}°` : `${s.n1}·sin(${s.a}°) = ${s.n2}·sin(${f(c.t2, 1)}°)`),
    main: (c) => ['Refracted angle', c.t2, '°'],
    read: (c) => [
      ['Refracted angle', c.tir ? 'none' : f(c.t2, 1) + '°'],
      ['Result', c.tir ? 'Total internal reflection' : 'Light bends'],
      ['Critical angle', c.crit ? f(c.crit, 1) + '°' : 'none'],
    ],
    idea: (s, c) =>
      c.tir
        ? `Past critical angle (${f(c.crit, 1)}°), all light reflects back inside!`
        : `Snell’s law bends light from ${s.a}° to ${f(c.t2, 1)}° as speed changes between n₁=${s.n1} and n₂=${s.n2}.`,
    goal: G(
      'Bend the ray so the refracted angle is 30° (±1°).',
      ['Keep top n₁ = 1.0 (air) and bottom n₂ = 1.5 (glass).', 'Adjust incidence angle until refracted reads 30°.', 'Press Shine the ray.'],
      ['Try about 49°.', 'sin θ₁ = 1.5 × sin 30° = 0.75.', '48.6° works.'],
      (s, c) => !c.tir && Math.abs(c.t2 - 30) <= 1,
      (s, c) => (c.tir ? 'Total internal reflection — lower incidence angle.' : `Refracted angle is ${f(c.t2, 1)}°. Target is 30°.`)
    ),
    predict: Q('Ray goes from air into glass. It bends…', ['Toward the normal', 'Away from the normal', 'Not at all'], 0, 'Light slows down in glass.'),
    quiz: [
      Q('Total internal reflection requires going from…', ['Denser to less dense past critical angle', 'Air to glass', '0° incidence'], 0, 'Only when n₁ > n₂.'),
      Q('Higher refractive index means light travels…', ['Slower', 'Faster', 'Same speed'], 0, 'n = c / v.'),
    ],
    draw(x, s, c, k) {
      const cx = 320, cy = 170, L = 150, r1 = (s.a * P) / 180, r2 = (c.t2 * P) / 180;
      const A = [cx - L * Math.sin(r1), cy - L * Math.cos(r1)];
      const B = c.tir ? [cx + L * Math.sin(r1), cy - L * Math.cos(r1)] : [cx + L * Math.sin(r2), cy + L * Math.cos(r2)];
      const C = [cx, cy];
      x.globalAlpha = 0.16;
      x.fillStyle = k.ac;
      x.fillRect(20, cy, 600, 160);
      x.globalAlpha = 1;
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(20, cy);
      x.lineTo(620, cy);
      x.stroke();
      x.setLineDash([5, 5]);
      x.strokeStyle = k.mu;
      x.beginPath();
      x.moveTo(cx, cy - 165);
      x.lineTo(cx, cy + 155);
      x.stroke();
      x.setLineDash([]);
      if (!c.tir) {
        x.globalAlpha = 0.35;
        x.strokeStyle = k.am;
        x.lineWidth = 3;
        x.beginPath();
        x.moveTo(cx, cy);
        x.lineTo(cx + L * Math.sin(r1), cy - L * Math.cos(r1));
        x.stroke();
        x.globalAlpha = 1;
      }
      x.strokeStyle = k.am;
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(A[0], A[1]);
      x.lineTo(cx, cy);
      x.lineTo(B[0], B[1]);
      x.stroke();
      const u = k.t0 == null ? 0 : k.p;
      const pt = u < 0.5 ? [A[0] + (C[0] - A[0]) * u * 2, A[1] + (C[1] - A[1]) * u * 2] : [C[0] + (B[0] - C[0]) * (u - 0.5) * 2, C[1] + (B[1] - C[1]) * (u - 0.5) * 2];
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.beginPath();
      x.arc(pt[0], pt[1], 8, 0, 2 * P);
      x.fill();
      x.stroke();
      T(x, 'n₁ = ' + s.n1 + ' (top)', 28, cy - 12, k.ink, 13, 'left', 'bold ');
      T(x, 'n₂ = ' + s.n2 + ' (bottom)', 28, cy + 22, k.ink, 13, 'left', 'bold ');
      T(x, 'θ₁ = ' + s.a + '°', cx - 100, cy - 70, k.ink, 14, 'right', 'bold ');
      T(x, c.tir ? 'Total internal reflection' : 'θ₂ = ' + f(c.t2, 1) + '°', cx + 30, cy + 110, k.ink, 14, 'left', 'bold ');
      T(x, k.t0 == null ? 'Press Shine the ray to send a photon.' : k.done ? 'Ray traced.' : 'Photon travelling…', 20, 328, k.mu, 12);
    },
  },
  {
    id: 'atom',
    topic: 'Chemistry',
    lvl: 'Beginner',
    name: 'Build an atom',
    blurb: 'Add protons, neutrons and electrons and see which element you build.',
    btn: 'Spin the electrons',
    dur: 4,
    snd: { w: 'sine', a: 300, b: 600, l: 12, d: 3, n: [523, 784] },
    vars: [
      ['p', 'Protons (atomic number)', 1, 118, 1, 1, ''],
      ['nn', 'Neutrons', 0, 180, 1, 0, ''],
      ['e', 'Electrons', 0, 120, 1, 1, ''],
    ],
    calc: (s) => ({ sym: EL[s.p - 1][0], nm: EL[s.p - 1][1], mass: s.p + s.nn, ch: s.p - s.e }),
    formula: (s, c) => `Mass A = ${s.p}p + ${s.nn}n = ${c.mass} · Charge = ${s.p} − ${s.e} = ${c.ch >= 0 ? '+' + c.ch : c.ch}`,
    main: (c) => ['Mass number', c.mass, ''],
    read: (c) => [
      ['Element', `${c.nm} (${c.sym})`],
      ['Mass number', c.mass],
      ['Charge', c.ch ? (c.ch > 0 ? '+' : '') + c.ch : 'Neutral'],
    ],
    idea: (s, c) => `${s.p} protons define ${c.nm}. Protons + neutrons = mass number ${c.mass}. Electrons fill shells (2, 8, 18…).`,
    goal: G(
      'Build a neutral carbon-12 atom: 6 protons, 6 neutrons, 6 electrons.',
      ['Set protons to 6.', 'Add 6 neutrons.', 'Set electrons to 6.'],
      ['Carbon is element #6.', 'Neutral means e = p.', 'Try 6, 6, 6.'],
      (s) => s.p === 6 && s.nn === 6 && s.e === 6,
      (s) => `You have ${s.p}p, ${s.nn}n, ${s.e}e. Aim for 6 of each.`
    ),
    predict: Q('Add one proton with no new electron. The atom becomes…', ['A new element & positive ion', 'Negative ion', 'Unchanged'], 0, 'Proton count sets the element and adds +1 charge.'),
    quiz: [
      Q('Protons decide…', ['Which element it is', 'Its colour', 'Only charge'], 0, 'Atomic number = protons.'),
      Q('8 protons and 10 electrons give charge…', ['−2', '+2', '0'], 0, 'Two extra negative electrons.'),
    ],
    draw(x, s, c, k) {
      const cx = 200, cy = 170, tot = s.p + s.nn, CAP = [2, 8, 18, 32, 32, 18, 8], RS = [28, 48, 68, 88, 108, 128, 148];
      const g = Math.min(4.2, 20 / Math.sqrt(Math.max(tot, 1))), nr = Math.min(6, Math.max(1.6, g * 0.75)), sh: number[] = [];
      RS.forEach((r) => {
        x.strokeStyle = k.gr;
        x.lineWidth = 1.5;
        x.beginPath();
        x.arc(cx, cy, r, 0, 2 * P);
        x.stroke();
      });
      for (let i = 0; i < tot; i++) {
        const a = i * 2.4, r = g * Math.sqrt(i);
        x.fillStyle = i < s.p ? k.no : k.mu;
        x.strokeStyle = k.sf;
        x.lineWidth = 0.8;
        x.beginPath();
        x.arc(cx + r * Math.cos(a), cy + r * Math.sin(a), nr, 0, 2 * P);
        x.fill();
        x.stroke();
      }
      let left = s.e;
      CAP.concat([8]).forEach((cap, si) => {
        const n = Math.min(cap, left);
        left -= n;
        if (n) sh.push(n);
        const R2 = RS[Math.min(si, 6)] + (si > 6 ? 10 : 0), er = n > 20 ? 3 : n > 10 ? 4 : 5.5;
        for (let i = 0; i < n; i++) {
          const a = (2 * P * i) / n + k.runClock * (1.4 - si * 0.18) * (si % 2 ? -1 : 1);
          x.fillStyle = k.ac;
          x.beginPath();
          x.arc(cx + R2 * Math.cos(a), cy + R2 * Math.sin(a), er, 0, 2 * P);
          x.fill();
        }
      });
      T(x, `${c.nm} (${c.sym})`, 385, 50, k.ink, 20, 'left', 'bold ');
      T(x, 'Atomic number ' + s.p, 385, 76, k.mu, 13);
      T(x, 'Mass number ' + c.mass, 385, 98, k.ink, 15, 'left', 'bold ');
      T(x, c.ch ? 'Ion, charge ' + (c.ch > 0 ? '+' : '') + c.ch : 'Neutral atom', 385, 122, c.ch ? k.no : k.ok, 15, 'left', 'bold ');
      T(x, 'Shells: ' + (sh.length ? sh.join(', ') : 'none'), 385, 162, k.ink, 14, 'left', 'bold ');
      T(x, 'Red: protons · Grey: neutrons · Blue: electrons', 385, 224, k.mu, 12);
    },
  },
  {
    id: 'trig',
    topic: 'Mathematics',
    lvl: 'Intermediate',
    name: 'Sine and cosine: the unit circle',
    blurb: 'Spin a point around a circle and watch sine and cosine appear as shadows.',
    btn: 'Spin the point',
    dur: 3,
    snd: { w: 'sine', a: 330, b: 660, l: 3, d: 3, n: [523, 659] },
    vars: [['t', 'Angle', 0, 360, 5, 30, '°']],
    calc: (s) => {
      const r = (s.t * P) / 180;
      return { sn: Math.sin(r), cs: Math.cos(r), tn: Math.abs(Math.cos(r)) < 1e-9 ? null : Math.tan(r) };
    },
    formula: (s, c) => `sin(${s.t}°) = ${f(c.sn)} · cos(${s.t}°) = ${f(c.cs)}`,
    main: (c) => ['sin θ', c.sn, ''],
    read: (c) => [
      ['sin θ (height)', f(c.sn)],
      ['cos θ (across)', f(c.cs)],
      ['tan θ', c.tn == null ? 'undefined' : f(c.tn)],
    ],
    idea: (s, c) => `At ${s.t}° on a unit circle, height = sin θ = ${f(c.sn)} and horizontal = cos θ = ${f(c.cs)}.`,
    goal: G(
      'Find the first-quadrant angle where sin θ equals cos θ.',
      ['Slide angle between 0° and 90°.', 'Match amber and blue lengths.', 'Stop at 45°.'],
      ['Halfway between 0° and 90°.', 'Try 45°.', 'Both equal 0.71.'],
      (s) => s.t === 45,
      (s, c) => `At ${s.t}° sin=${f(c.sn)}, cos=${f(c.cs)}.`
    ),
    predict: Q('At 90°, sin θ equals…', ['0', '1', '−1'], 1, 'Height is 1 at the top.'),
    quiz: [
      Q('cos 60° equals…', ['0.5', '0.87', '1'], 0, 'cos 60° = 1/2.'),
      Q('Sine is negative when the point is…', ['Below x-axis', 'Left of y-axis', 'Above x-axis'], 0, 'Sine is vertical height.'),
    ],
    draw(x, s, c, k) {
      const ang = k.t0 == null ? s.t : k.p * s.t;
      const r = (ang * P) / 180, cx = 150, cy = 170, R = 110;
      const px = cx + R * Math.cos(r), py = cy - R * Math.sin(r);
      x.strokeStyle = k.mu;
      x.lineWidth = 1.5;
      x.beginPath();
      x.moveTo(cx - R - 14, cy);
      x.lineTo(cx + R + 14, cy);
      x.moveTo(cx, cy - R - 14);
      x.lineTo(cx, cy + R + 14);
      x.stroke();
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.beginPath();
      x.arc(cx, cy, R, 0, 2 * P);
      x.stroke();
      x.strokeStyle = k.ac;
      x.lineWidth = 3;
      x.beginPath();
      x.arc(cx, cy, 28, 0, -r, true);
      x.stroke();
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(cx, cy);
      x.lineTo(px, py);
      x.stroke();
      x.strokeStyle = k.am;
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(px, cy);
      x.lineTo(px, py);
      x.stroke();
      x.strokeStyle = k.ac;
      x.beginPath();
      x.moveTo(cx, cy);
      x.lineTo(px, cy);
      x.stroke();
      x.fillStyle = k.am;
      x.beginPath();
      x.arc(px, py, 8, 0, 2 * P);
      x.fill();
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.stroke();
      T(x, 'Height = sin', (cx + px) / 2 + 6, (cy + py) / 2, k.am, 11, 'left', 'bold ');
      T(x, 'Width = cos', (cx + px) / 2, cy + 16, k.ac, 11, 'center', 'bold ');
      const g = plot(x, k, 354, 62, 256, 206, 0, 360, -1, 1, { xLabel: 'Angle θ (0° to 360°)', yLabel: 'Value' });
      g.line((u) => Math.cos((u * P) / 180), k.ac);
      g.line((u) => Math.sin((u * P) / 180), k.am);
      g.labelDot(ang, Math.sin(r), k.am, `sin ${f(Math.sin(r), 2)}`);
      g.labelDot(ang, Math.cos(r), k.ac, `cos ${f(Math.cos(r), 2)}`);
      T(x, 'θ = ' + f(ang, 0) + '°', 20, 28, k.ink, 16, 'left', 'bold ');
      T(x, 'Vertical height: sin = ' + f(Math.sin(r)), 20, 52, k.am, 13, 'left', 'bold ');
      T(x, 'Horizontal width: cos = ' + f(Math.cos(r)), 20, 72, k.ac, 13, 'left', 'bold ');
      T(x, 'Amber wave = Height (sin) · Blue wave = Width (cos)', 350, 40, k.ink, 11.5, 'left', 'bold ');
    },
  },
  {
    id: 'bin',
    topic: 'Computer science',
    lvl: 'Beginner',
    name: 'Binary numbers',
    blurb: 'Flip eight lamps to see how computers write any number with 0s and 1s.',
    btn: 'Count it up',
    dur: 5,
    snd: { w: 'square', a: 300, b: 900, l: 16, p: 8, d: 3, n: [659, 880] },
    vars: [['v', 'Decimal number', 0, 255, 1, 37, '']],
    calc: (s) => ({ bits: [7, 6, 5, 4, 3, 2, 1, 0].map((i) => (s.v >> i) & 1), one: s.v.toString(2).split('1').length - 1 }),
    main: (c) => ['Bits switched on', c.one, ''],
    read: (c) => [
      ['Binary', c.bits.join('')],
      ['Bits switched on', c.one],
    ],
    idea: (s, c) => `Each lamp doubles: 128, 64, 32, 16, 8, 4, 2, 1. Lit lamps sum to ${s.v}: ${[128, 64, 32, 16, 8, 4, 2, 1].filter((w, i) => c.bits[i]).join(' + ') || '0'}.`,
    goal: G(
      'Make the number 100 using the bits.',
      ['Slide number to 100.', 'See lit lamps.', 'Press Count it up.'],
      ['100 = 64 + 32 + 4.', 'Look for 01100100.', 'Set v = 100.'],
      (s) => s.v === 100,
      (s) => `You have ${s.v}. Target is 100.`
    ),
    predict: Q('What is 11111111 in decimal?', ['255', '256', '128'], 0, '128+64+32+16+8+4+2+1 = 255.'),
    quiz: [
      Q('Binary 1010 equals…', ['10', '12', '5'], 0, '8 + 2 = 10.'),
      Q('Each extra bit makes storable values…', ['Double', 'Add one', 'Halve'], 0, 'n bits store 2ⁿ values.'),
    ],
    draw(x, s, c, k) {
      const W = [128, 64, 32, 16, 8, 4, 2, 1], on = k.t0 != null;
      const cnt = on ? Math.round(k.p * s.v) : s.v;
      const bits = [7, 6, 5, 4, 3, 2, 1, 0].map((i) => (cnt >> i) & 1);
      const fin = cnt === s.v;
      T(x, on && !fin ? 'Counting up from 0…' : 'The number', 20, 28, k.mu, 14, 'left', 'bold ');
      T(x, String(cnt), 20, 86, k.ink, 56, 'left', 'bold ');
      T(x, 'in binary:  ' + bits.join(''), 190, 84, k.ink, 30, 'left', 'bold ');
      bits.forEach((b, i) => {
        const px = 34 + i * 72;
        x.save();
        if (b) {
          x.shadowColor = k.am;
          x.shadowBlur = 18;
        }
        x.fillStyle = b ? k.am : k.gr;
        x.beginPath();
        x.arc(px + 28, 166, 28, 0, 2 * P);
        x.fill();
        x.restore();
        x.strokeStyle = k.ink;
        x.lineWidth = 2;
        x.beginPath();
        x.arc(px + 28, 166, 28, 0, 2 * P);
        x.stroke();
        T(x, b ? 'ON' : 'off', px + 28, 172, k.ink, 15, 'center', 'bold ');
        T(x, '+' + W[i], px + 28, 218, b ? k.ink : k.mu, 16, 'center', 'bold ');
      });
      T(x, (W.filter((w, i) => bits[i]).reverse().join(' + ') || '0') + ' = ' + cnt, 20, 296, k.ink, 22, 'left', 'bold ');
      T(x, on && !fin ? 'Counting: 1, 10, 11, 100…' : 'Press Count it up to watch binary count from 0.', 20, 326, k.mu, 12);
    },
  },
  {
    id: 'orbit',
    topic: 'Earth & Space',
    lvl: 'Intermediate',
    name: 'The solar system',
    blurb: 'All eight planets orbit the Sun at their real relative speeds. Tick the ones you want to watch.',
    btn: 'Start time',
    dur: 6,
    chk: PN,
    init: { sel: PL.map((p) => p[0]) },
    snd: { w: 'sine', a: 110, b: 220, l: 0.6, d: 5.5, n: [196, 262, 330] },
    vars: [['sp', 'Time speed', 0.05, 2, 0.05, 0.5, 'Earth years / s']],
    calc: (s) => ({ sel: s.sel || [], sp: s.sp }),
    main: (c) => ['Planets shown', c.sel.length, ''],
    read: (c) =>
      c.sel.length
        ? c.sel.map((q: string) => {
            const p = PL.find((z) => z[0] === q)!;
            return [p[1] + ' · 1 year', (p[3] < 1 ? f(p[3], 2) : p[3] < 10 ? f(p[3], 1) : f(p[3], 0)) + ' Earth yrs'];
          })
        : [['Planets', 'none ticked']],
    idea: (s) => `At ${s.sp} Earth years/s, Mercury zooms in 88 days while Neptune needs ~165 Earth years for one orbit.`,
    goal: G(
      'Tick Earth and run time at 1.0 Earth year per second.',
      ['Make sure Earth is ticked.', 'Set speed to 1.', 'Press Start time.'],
      ['Earth takes 1 Earth year.', 'Set sp = 1.0.', 'Watch Earth complete 1 lap per second.'],
      (s) => (s.sel || []).includes('earth') && Math.abs(s.sp - 1) <= 0.05,
      (s) => ((s.sel || []).includes('earth') ? `Speed is ${s.sp}. Set to 1.` : 'Tick Earth first.')
    ),
    predict: Q('Which planet has the longest year?', ['Mercury', 'Earth', 'Neptune'], 2, 'Neptune is farthest and slowest.'),
    quiz: [
      Q('Which orbits fastest?', ['Mercury', 'Jupiter', 'Neptune'], 0, 'Mercury moves ~47.4 km/s.'),
      Q('One Earth year is…', ['~365 days', '88 days', '165 years'], 0, '365.25 days.'),
    ],
    draw(x, s, c, k) {
      const cx = 185;
      const cy = 172;
      const yrs = k.t0 == null ? 0 : k.runClock * s.sp;
      const sel: string[] = Array.isArray(s.sel) ? s.sel : [];
      const R = (a: number) => 24 + 130 * Math.pow((a - 0.387) / (30.07 - 0.387), 0.38);

      // Sun with soft corona
      x.fillStyle = k.am;
      x.save();
      x.shadowColor = k.am;
      x.shadowBlur = 26;
      x.beginPath();
      x.arc(cx, cy, 13, 0, 2 * P);
      x.fill();
      x.restore();
      T(x, 'Sun', cx, cy + 25, k.am, 10, 'center', 'bold ');

      PL.forEach((p) => {
        const on = sel.includes(p[0]);
        const rad = R(p[2]);
        x.save();
        x.globalAlpha = on ? 0.95 : 0.14;
        x.strokeStyle = on ? p[5] : k.gr;
        x.lineWidth = on ? 1.8 : 1;
        if (!on) x.setLineDash([3, 4]);
        x.beginPath();
        x.arc(cx, cy, rad, 0, 2 * P);
        x.stroke();
        x.setLineDash([]);

        if (on) {
          const a = -P / 2 + (2 * P * yrs) / p[3];
          const px = cx + rad * Math.cos(a);
          const py = cy + rad * Math.sin(a);

          // Glowing orbit trail arc
          if (k.t0 != null) {
            x.strokeStyle = p[5];
            x.globalAlpha = 0.45;
            x.lineWidth = 3;
            x.beginPath();
            x.arc(cx, cy, rad, a - 0.45, a);
            x.stroke();
          }

          x.globalAlpha = 1;
          if (p[0] === 'saturn') {
            x.strokeStyle = '#FDE68A';
            x.lineWidth = 2;
            x.beginPath();
            x.ellipse(px, py, p[6] + 6, 3.2, -0.35, 0, 2 * P);
            x.stroke();
          }
          x.fillStyle = p[5];
          x.strokeStyle = k.ink;
          x.lineWidth = 1.6;
          x.beginPath();
          x.arc(px, py, p[6] + 1.5, 0, 2 * P);
          x.fill();
          x.stroke();
          T(x, p[1], px + p[6] + 5, py + 4, k.ink, 11, 'left', 'bold ');
        }
        x.restore();
      });

      if (sel.length === 0) {
        T(x, 'Tick one or more planets below (or click Select all)', cx, 304, k.no, 12, 'center', 'bold ');
      }

      T(x, 'Planet', 392, 24, k.mu, 11, 'left', 'bold ');
      T(x, 'Year', 474, 24, k.mu, 11, 'left', 'bold ');
      T(x, 'Speed', 536, 24, k.mu, 11, 'left', 'bold ');
      T(x, 'Laps', 632, 24, k.mu, 11, 'right', 'bold ');
      PL.forEach((p, i) => {
        const on = sel.includes(p[0]);
        const y = 50 + i * 32;
        x.globalAlpha = on ? 1 : 0.25;
        x.fillStyle = p[5];
        x.beginPath();
        x.arc(398, y - 4, 6, 0, 2 * P);
        x.fill();
        T(x, p[1], 410, y, on ? k.ink : k.mu, 13, 'left', on ? 'bold ' : '');
        T(x, (p[3] < 1 ? f(p[3], 2) : p[3] < 10 ? f(p[3], 1) : f(p[3], 0)) + ' yr', 474, y, k.ink, 12);
        T(x, p[4] + ' km/s', 536, y, k.ink, 12);
        T(x, on ? f(yrs / p[3], 1) : '—', 632, y, on ? k.ac : k.mu, 13, 'right', 'bold ');
        x.globalAlpha = 1;
      });
      T(
        x,
        k.t0 == null ? `Ready (${sel.length} selected) — press Start time.` : k.done ? 'Time span complete.' : 'Orbiting Sun…',
        16,
        330,
        k.mu,
        12
      );
    },
  },
  {
    id: 'market',
    topic: 'Economics',
    lvl: 'Beginner',
    name: 'Supply and demand',
    blurb: 'Buyers want cheap apples, sellers want high prices. Watch the price settle where both agree.',
    btn: 'Let the market adjust',
    dur: 5,
    snd: { w: 'triangle', a: 250, b: 500, l: 5, p: 4, d: 4.5, n: [392, 523] },
    vars: [
      ['P', 'Price of one apple', 1, 20, 0.5, 5, '$'],
      ['d', 'Buyer demand', 1, 10, 1, 5, ''],
      ['u', 'Seller supply', 1, 10, 1, 5, ''],
    ],
    calc: (s) => {
      const ps = (110 + 10 * (s.d - 5)) / (5 + s.u);
      return { ps, qd: Math.max(0, 100 + 10 * (s.d - 5) - 5 * s.P), qs: Math.max(0, s.u * s.P - 10) };
    },
    formula: (s, c) => `Equilibrium P* = (110+10(d−5))/(5+u) = $${f(c.ps, 1)}`,
    main: (c) => ['Buyers − apples', c.qd - c.qs, ''],
    read: (c) => [
      ['Buyers wanting apples', f(c.qd, 0)],
      ['Apples for sale', f(c.qs, 0)],
      ['State', c.qd > c.qs + 2 ? 'Shortage' : c.qs > c.qd + 2 ? 'Surplus' : 'Balanced'],
      ['Fair price', '$' + f(c.ps, 1)],
    ],
    idea: (s, c) => `At $${s.P}, ${f(c.qd, 0)} buyers meet ${f(c.qs, 0)} apples. Fair equilibrium price is $${f(c.ps, 1)}.`,
    goal: G(
      'Set price where buyers and apples match (±$0.5).',
      ['Compare buyers and apples.', 'Raise price on shortage, lower on surplus.', 'Press Let the market adjust.'],
      ['Default fair price is $11.', 'Check Fair price readout.', 'Set P near P*.'],
      (s, c) => Math.abs(s.P - c.ps) <= 0.5,
      (s, c) => `At $${s.P}, ${c.qd > c.qs ? 'shortage' : 'surplus'}. Adjust price.`
    ),
    predict: Q('Price is too low. Market has…', ['A shortage', 'A surplus', 'Balance'], 0, 'Low prices draw excess buyers.'),
    quiz: [
      Q('Demand rises. Fair price…', ['Rises', 'Falls', 'Stays same'], 0, 'Higher competition raises price.'),
      Q('A surplus means…', ['More apples than buyers', 'More buyers than apples', 'Prices rise'], 0, 'Unsold supply pushes prices down.'),
    ],
    draw(x, s, c, k) {
      const pp = k.t0 == null ? s.P : c.ps + (s.P - c.ps) * Math.exp(-k.runClock * 0.7);
      const qd = Math.max(0, 100 + 10 * (s.d - 5) - 5 * pp), qs = Math.max(0, s.u * pp - 10);
      const nb = Math.min(24, Math.round(qd / 4)), na = Math.min(24, Math.round(qs / 4));
      const st = qd > qs + 2 ? 0 : qs > qd + 2 ? 1 : 2;
      x.fillStyle = k.gr;
      x.fillRect(16, 50, 250, 190);
      x.fillRect(374, 50, 250, 190);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(16, 50, 250, 190);
      x.strokeRect(374, 50, 250, 190);
      T(x, 'Buyers: ' + f(qd, 0), 16, 40, k.ink, 14, 'left', 'bold ');
      T(x, 'Apples: ' + f(qs, 0), 624, 40, k.ink, 14, 'right', 'bold ');
      for (let i = 0; i < nb; i++) T(x, '🙋', 36 + (i % 6) * 40, 90 + Math.floor(i / 6) * 40, k.ink, 24, 'center');
      for (let i = 0; i < na; i++) T(x, '🍎', 394 + (i % 6) * 40, 90 + Math.floor(i / 6) * 40, k.ink, 24, 'center');
      x.fillStyle = k.am;
      x.fillRect(282, 96, 76, 70);
      x.strokeStyle = k.ink;
      x.strokeRect(282, 96, 76, 70);
      T(x, 'price', 320, 116, k.ink, 12, 'center', 'bold ');
      T(x, '$' + f(pp, 1), 320, 148, k.ink, 22, 'center', 'bold ');
      T(x, st === 0 ? '⬆ rises' : st === 1 ? '⬇ falls' : '✔ balanced', 320, 190, k.ink, 13, 'center', 'bold ');
      T(x, st === 0 ? 'SHORTAGE' : st === 1 ? 'SURPLUS' : 'BALANCED AT EQUILIBRIUM', 20, 274, st === 2 ? k.ok : k.no, 16, 'left', 'bold ');
      T(x, 'Higher price → fewer buyers, more sellers.', 20, 318, k.mu, 12);
    },
  },
];
