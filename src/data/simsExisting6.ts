import type { SimDef } from '../types/sim';
import { P, T, f, plot } from '../utils/canvasHelpers';
import { G, MSH, Q, calcLens } from '../utils/simLogic';

export const SIMS_EX_6: SimDef[] = [
  {
    id: 'db',
    topic: 'Music & Sound',
    lvl: 'Beginner',
    name: 'Decibels: how loud is too loud',
    blurb: 'Slide through the loudness scale and hear real volume changes while checking safe listening time.',
    btn: 'Play the sound',
    dur: 2.8,
    snd: { w: 'sine', a: 260, b: 260, real: 1, d: 2.8 },
    vars: [['db', 'Loudness', 0, 140, 5, 60, 'dB']],
    calc(s) {
      const hrs = s.db <= 85 ? 24 : 8 * 2 ** ((85 - s.db) / 3);
      const t =
        hrs >= 24
          ? 'all day'
          : hrs >= 1
          ? f(hrs, 1) + ' hours'
          : hrs * 60 >= 1
          ? Math.round(hrs * 60) + ' minutes'
          : hrs * 3600 >= 1
          ? Math.round(hrs * 3600) + ' seconds'
          : 'instant damage';
      const ex =
        s.db < 20
          ? 'rustling leaves'
          : s.db < 40
          ? 'a whisper'
          : s.db < 60
          ? 'a quiet library'
          : s.db < 70
          ? 'normal talking'
          : s.db < 85
          ? 'busy traffic'
          : s.db < 100
          ? 'a lawn mower'
          : s.db < 110
          ? 'a motorbike'
          : s.db < 120
          ? 'a rock concert'
          : s.db < 130
          ? 'a jet engine up close'
          : 'a rocket launch';
      return { t, ex, hrs };
    },
    formula: (s, c) => `L = ${s.db} dB · Safe = ${c.t} · Power = 10^(${f(s.db / 10, 1)}) × I₀`,
    main: (c) => ['Safe listening', c.hrs, 'h'],
    read: (c) => [
      ['Safe listening', c.t],
      ['Like', c.ex],
    ],
    idea: (s, c) => `Every +10 dB multiplies sound power by 10. ${s.db} dB (${c.ex}) allows ${c.t} safely. Audio volume responds directly to the slider.`,
    goal: G(
      'Find loudness where safe time drops to 15 minutes.',
      ['Slide above 85 dB.', 'Watch safe time halve every +3 dB.', 'Stop at 15 minutes.'],
      ['8 hours → 15 min is 5 halvings.', '85 + 5×3 = 100 dB.', 'Set db = 100.'],
      (s) => s.db === 100,
      (s, c) => `${s.db} dB gives ${c.t}. Look for 15 minutes.`
    ),
    predict: Q('A sound is 10 dB louder. It has…', ['10× the power', '2× the power', '10 more W'], 0, 'Logarithmic scale.'),
    quiz: [
      Q('Normal conversation is about…', ['60 dB', '20 dB', '120 dB'], 0, 'Safe all day.'),
      Q('Above 85 dB, safe time…', ['Halves every 3 dB', 'Doubles', 'Stays same'], 0, 'Rapidly becomes unsafe.'),
    ],
    draw(x, s, c, k) {
      const lv = s.db / 140, zone = s.db < 70 ? k.ok : s.db < 85 ? k.am : s.db < 100 ? '#E0701F' : k.no;
      T(x, '🔊', 80, 150, k.ink, 50 + lv * 40, 'center');
      if (k.active) {
        for (let j = 0; j < 5; j++) {
          const u = (k.runClock * (0.6 + lv) + j / 5) % 1;
          x.globalAlpha = (1 - u) * 0.85;
          x.strokeStyle = zone;
          x.lineWidth = 2 + lv * 6;
          x.beginPath();
          x.arc(110, 150, 26 + u * (40 + lv * 130), -0.8, 0.8);
          x.stroke();
        }
        x.globalAlpha = 1;
      }
      for (let i = 0; i < 28; i++) {
        x.fillStyle = i < 14 ? k.ok : i < 17 ? k.am : i < 20 ? '#E0701F' : k.no;
        x.globalAlpha = i * 5 <= s.db ? 1 : 0.2;
        x.fillRect(500, 300 - i * 9, 50, 8);
      }
      x.globalAlpha = 1;
      const my = 300 - (s.db / 5) * 9;
      x.fillStyle = k.ink;
      x.beginPath();
      x.moveTo(494, my + 4);
      x.lineTo(478, my - 4);
      x.lineTo(478, my + 12);
      x.fill();
      T(x, s.db + ' dB', 470, my + 8, k.ink, 16, 'right', 'bold ');
      T(x, 'Like ' + c.ex, 260, 70, k.ink, 18, 'left', 'bold ');
      T(x, 'Safe listening: ' + c.t, 260, 110, zone, 22, 'left', 'bold ');
      T(x, k.t0 == null ? 'Press Play the sound to test loudness.' : k.done ? 'Sound finished.' : 'Playing at ' + s.db + ' dB…', 260, 154, k.mu, 13);
    },
  },
  {
    id: 'gears',
    topic: 'Mechanics',
    lvl: 'Beginner',
    name: 'Gears',
    blurb: 'Link two gears together and see how teeth change the speed.',
    btn: 'Turn the gears',
    dur: 4,
    snd: { w: 'sawtooth', a: 100, b: 300, l: 15, d: 3.5, n: [262, 330] },
    vars: [
      ['t1', 'Gear 1 teeth (driver)', 8, 40, 1, 20, ''],
      ['t2', 'Gear 2 teeth', 8, 40, 1, 20, ''],
      ['rpm', 'Gear 1 speed', 10, 120, 5, 30, 'rpm'],
    ],
    calc: (s) => ({ out: (s.rpm * s.t1) / s.t2, ratio: s.t1 / s.t2 }),
    formula: (s, c) => `ω₂ = ω₁ × (N₁/N₂) = ${s.rpm} × (${s.t1}/${s.t2}) = ${f(c.out, 0)} rpm`,
    main: (c) => ['Gear 2 speed', c.out, 'rpm'],
    read: (c) => [
      ['Gear 2 speed', f(c.out, 0) + ' rpm'],
      ['Gear ratio', f(c.ratio, 2) + ' : 1'],
      ['Torque', c.ratio > 1 ? 'Gear 2 less' : c.ratio < 1 ? 'Gear 2 more' : 'Equal'],
    ],
    idea: (s, c) => `Gear 2 spins at ${s.rpm} × ${s.t1} ÷ ${s.t2} = ${f(c.out, 0)} rpm. Fewer teeth spin faster.`,
    goal: G(
      'Make gear 2 spin twice as fast as gear 1.',
      ['Pick teeth on gear 1.', 'Give gear 2 half as many teeth.', 'Press Turn the gears.'],
      ['Ratio 2 : 1.', 'Try 20 and 10 teeth.', 't1 = 2 × t2.'],
      (s) => s.t1 === 2 * s.t2,
      (s, c) => `Ratio is ${f(c.ratio, 2)} : 1. Need 2 : 1.`
    ),
    predict: Q('Small gear drives big gear. Big gear turns…', ['Slower', 'Faster', 'Same'], 0, 'More teeth take longer per revolution.'),
    quiz: [
      Q('20-tooth at 30 rpm drives 10-tooth gear. Speed is…', ['60 rpm', '15 rpm', '30 rpm'], 0, '30 × 20 ÷ 10 = 60.'),
      Q('Low bicycle gears give…', ['More torque, less speed', 'More speed', 'No change'], 0, 'Mechanical advantage.'),
    ],
    draw(x, s, c, k) {
      const r1 = s.t1 * 3, r2 = s.t2 * 3, x1 = 60 + r1, x2 = x1 + r1 + r2 - 2, cy = 190, w = (s.rpm / 60) * 2 * P * 0.2;
      const gear = (cx: number, r: number, n: number, a: number, col: string) => {
        x.fillStyle = col;
        x.beginPath();
        for (let i = 0; i < n * 2; i++) {
          const rr = i % 2 ? r - 7 : r + 5, ang = a + (i * P) / n;
          x.lineTo(cx + rr * Math.cos(ang), cy + rr * Math.sin(ang));
        }
        x.closePath();
        x.fill();
        x.strokeStyle = k.ink;
        x.lineWidth = 2;
        x.stroke();
        x.fillStyle = k.sf;
        x.beginPath();
        x.arc(cx, cy, 9, 0, 2 * P);
        x.fill();
        x.stroke();
        x.strokeStyle = k.ink;
        x.beginPath();
        x.moveTo(cx, cy);
        x.lineTo(cx + (r - 14) * Math.cos(a), cy + (r - 14) * Math.sin(a));
        x.stroke();
      };
      gear(x1, r1, s.t1, k.runClock * w, k.ac);
      gear(x2, r2, s.t2, (-k.runClock * w * s.t1) / s.t2 + P / s.t2, k.am);
      T(x, `Gear 1: ${s.t1} teeth · ${s.rpm} rpm`, 20, 30, k.ink, 15, 'left', 'bold ');
      T(x, `Gear 2: ${s.t2} teeth · ${f(c.out, 0)} rpm`, 620, 30, k.ink, 15, 'right', 'bold ');
      T(x, k.t0 == null ? 'Gears stationary — press Turn the gears.' : k.done ? 'Rotation cycle finished.' : 'Gears meshing…', 20, 334, k.mu, 12);
    },
  },
  {
    id: 'diffuse',
    topic: 'Chemistry',
    lvl: 'Beginner',
    name: 'Diffusion: why smells spread',
    blurb: 'Drop dye into cold and warm water and see which one spreads faster.',
    btn: 'Add the dye',
    dur: 5,
    snd: { w: 'sine', a: 300, b: 450, l: 20, d: 4.5, n: [392, 494] },
    vars: [['T', 'Water temperature', 5, 100, 5, 40, '°C']],
    calc: (s) => ({ sp: (s.T + 10) / 15, cold: 1 }),
    main: (c) => ['Spread speed', c.sp, '× cold'],
    read: (c) => [
      ['Spread speed', f(c.sp, 1) + '× cold water'],
      ['Cold reference', '5 °C'],
    ],
    idea: (s, c) => `Warmer water (${s.T} °C) makes molecules jiggle faster, spreading dye ${f(c.sp, 1)}× quicker than 5 °C water.`,
    goal: G(
      'Make dye spread at least 3× faster than cold water.',
      ['Raise temperature.', 'Compare both beakers.', 'Press Add the dye.'],
      ['Speed = (T + 10) ÷ 15.', 'Need T ≥ 35 °C.', 'Try 40 °C+.'],
      (s, c) => c.sp >= 3,
      (s, c) => `Speed is ${f(c.sp, 1)}×. Aim for ≥ 3×.`
    ),
    predict: Q('Dye spreads in hot water…', ['Faster than cold', 'Slower', 'Same speed'], 0, 'Higher thermal velocity.'),
    quiz: [
      Q('Diffusion moves particles from…', ['High to low concentration', 'Low to high', 'Nowhere'], 0, 'Random walk equalizes density.'),
      Q('Hotter particles move…', ['Faster', 'Slower', 'Same'], 0, 'Temperature measures average kinetic energy.'),
    ],
    draw(x, s, c, k) {
      const el = k.runClock;
      const tri = (u: number) => {
        u = ((u % 2) + 2) % 2;
        return u < 1 ? u : 2 - u;
      };
      ([[20, 'Cold water 5 °C', 1], [340, `Your water ${s.T} °C`, c.sp]] as Array<[number, string, number]>).forEach(([ox, l, sp]) => {
        x.fillStyle = k.ac;
        x.globalAlpha = 0.15;
        x.fillRect(ox, 60, 280, 240);
        x.globalAlpha = 1;
        x.strokeStyle = k.ink;
        x.lineWidth = 3;
        x.strokeRect(ox, 60, 280, 240);
        T(x, l, ox + 140, 50, k.ink, 14, 'center', 'bold ');
        const R = k.t0 == null ? 6 : Math.min(130, sp * 22 * Math.sqrt(el + 0.05));
        for (let i = 0; i < 60; i++) {
          const a = (i * 2.399) % (2 * P), u = Math.sqrt((i * 0.618) % 1), rr = u * R + (k.active ? tri(i + el * sp * 0.7) * 4 : 0);
          x.fillStyle = k.no;
          x.beginPath();
          x.arc(Math.max(ox + 8, Math.min(ox + 272, ox + 140 + Math.cos(a) * rr)), Math.max(68, Math.min(292, 150 + Math.sin(a) * rr)), 4, 0, 2 * P);
          x.fill();
        }
      });
      T(x, k.t0 == null ? 'Dye droplet ready — press Add the dye.' : k.done ? 'Diffusion cycle finished.' : 'Spreading through water…', 20, 326, k.mu, 12, 'left', 'bold ');
    },
  },
  {
    id: 'line',
    topic: 'Mathematics',
    lvl: 'Beginner',
    name: 'Straight lines: y = mx + c',
    blurb: 'Change the slope and intercept and watch the line move.',
    btn: 'Trace the line',
    dur: 4,
    snd: { w: 'sine', a: 300, b: 600, l: 1, d: 3.5, n: [523, 659] },
    vars: [
      ['m', 'Slope m', -5, 5, 0.5, 1, ''],
      ['c', 'Intercept c', -5, 5, 0.5, 1, ''],
    ],
    calc: (s) => ({ y3: 3 * s.m + s.c, m: s.m, c0: s.c }),
    formula: (s, c) => `y(3) = ${s.m}(3) + ${s.c} = ${c.y3}`,
    main: (c) => ['y when x = 3', c.y3, ''],
    read: (c) => [
      ['Slope m', c.m],
      ['Intercept c', c.c0],
      ['y at x=3', c.y3],
    ],
    idea: (s, c) => `y = ${s.m}x + ${s.c}. Each +1 in x rises by ${s.m}; line crosses y-axis at ${s.c}. At x=3, y=${c.y3}.`,
    goal: G(
      'Make line pass through (2, 5).',
      ['Pick slope m.', 'Adjust c so y(2) = 5.', 'Press Trace the line.'],
      ['2m + c = 5.', 'Try m = 2, c = 1.', 'Or m = 1, c = 3.'],
      (s) => Math.abs(2 * s.m + s.c - 5) < 1e-9,
      (s) => `At x=2, y=${2 * s.m + s.c}. Target 5.`
    ),
    predict: Q('Line with slope 0 is…', ['Horizontal', 'Vertical', 'Steepest'], 0, 'Zero rise per run.'),
    quiz: [
      Q('In y = 2x + 1, when x = 3, y =…', ['7', '6', '5'], 0, '2(3) + 1 = 7.'),
      Q('Constant c represents…', ['y-intercept', 'Slope', 'x-intercept'], 0, 'Height at x = 0.'),
    ],
    draw(x, s, _c, k) {
      const g = plot(x, k, 54, 24, 294, 276, -10, 10, -10, 10, { xLabel: 'Input (x)', yLabel: 'Height (y)' });
      const y = (v: number) => s.m * v + s.c;
      g.area(y, k.ac, 0.08);
      g.line(y, k.ac);
      g.labelDot(0, s.c, k.ok, `Start c=${s.c}`);
      const xv = k.t0 == null ? 0 : -10 + 20 * k.p;
      g.dot(xv, Math.max(-10, Math.min(10, y(xv))), k.am);
      x.strokeStyle = k.no;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(g.X(1), g.Y(y(1)));
      x.lineTo(g.X(2), g.Y(y(1)));
      x.lineTo(g.X(2), g.Y(y(2)));
      x.stroke();
      T(x, 'Run +1', g.X(1.5), g.Y(y(1)) + 15, k.no, 10.5, 'center', 'bold ');
      T(x, `Rise ${s.m >= 0 ? '+' : ''}${s.m}`, g.X(2) + 8, (g.Y(y(1)) + g.Y(y(2))) / 2 + 4, k.no, 10.5, 'left', 'bold ');
      T(x, `y = ${s.m}x ${s.c < 0 ? '− ' : '+ '}${Math.abs(s.c)}`, 376, 48, k.ink, 21, 'left', 'bold ');
      T(x, `1. Start at y = ${s.c} when x = 0`, 376, 86, k.ok, 13.5, 'left', 'bold ');
      T(x, `2. Step right +1 → climb ${s.m >= 0 ? '+' : ''}${s.m}`, 376, 114, k.no, 13.5, 'left', 'bold ');
      T(x, s.m === 0 ? 'Slope 0 = perfectly flat line' : s.m > 0 ? 'Positive slope climbs uphill ↗' : 'Negative slope slides downhill ↘', 376, 146, k.mu, 12.5);
      T(x, `Now: x = ${f(xv, 1)} → y = ${f(y(xv), 1)}`, 376, 198, k.ac, 15, 'left', 'bold ');
    },
  },
  {
    id: 'piggy',
    topic: 'Economics',
    lvl: 'Beginner',
    name: 'Saving up',
    blurb: 'Save a little each week and watch the piggy bank fill up to your goal.',
    btn: 'Start saving',
    dur: 4.5,
    snd: { w: 'sine', a: 500, b: 1100, l: 9, p: 4, d: 4, n: [784, 988] },
    vars: [
      ['price', 'Goal price', 20, 500, 10, 120, '$'],
      ['per', 'Saved/week', 1, 50, 1, 8, '$'],
    ],
    calc: (s) => ({ wk: Math.ceil(s.price / s.per) }),
    formula: (s, c) => `Weeks = ⌈${s.price} / ${s.per}⌉ = ${c.wk} weeks`,
    main: (c) => ['Weeks to save', c.wk, 'weeks'],
    read: (c) => [
      ['Weeks to save', c.wk],
      ['Months approx', f(c.wk / 4.35, 1) + ' months'],
    ],
    idea: (s, c) => `Saving $${s.per}/week reaches $${s.price} in ${c.wk} weeks (${f(c.wk / 4.35, 1)} months).`,
    goal: G(
      'Reach goal in 12 weeks or fewer.',
      ['Increase weekly saving or lower goal.', 'Watch weeks readout.', 'Press Start saving.'],
      ['Try $10/week for $120.', 'price ÷ per ≤ 12.', 'Regular saving adds up.'],
      (s, c) => c.wk <= 12,
      (s, c) => `Takes ${c.wk} weeks. Aim for ≤ 12.`
    ),
    predict: Q('Save twice as much weekly. Time needed…', ['Halves', 'Doubles', 'Same'], 0, 'Weeks = goal ÷ weekly.'),
    quiz: [
      Q('$200 saved at $20/week takes…', ['10 weeks', '20 weeks', '5 weeks'], 0, '200 ÷ 20 = 10.'),
      Q('Regular saving works because…', ['Small deposits accumulate', 'Money grows on trees', 'Prices fall'], 0, 'Consistent addition.'),
    ],
    draw(x, s, c, k) {
      const wk = k.t0 == null ? 0 : Math.min(c.wk, Math.round(k.p * c.wk));
      const sv = Math.min(s.price, wk * s.per);
      T(x, '🐖', 150, 190, k.ink, 110, 'center');
      const cy = k.active ? (k.runClock * 1.8) % 1 : 0;
      if (k.active && wk < c.wk) T(x, '🪙', 150, 40 + cy * 70, k.ink, 28, 'center');
      x.fillStyle = k.gr;
      x.fillRect(300, 100, 300, 34);
      x.fillStyle = k.ok;
      x.fillRect(300, 100, (300 * sv) / s.price, 34);
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(300, 100, 300, 34);
      T(x, `$${sv} of $${s.price}`, 450, 92, k.ink, 16, 'center', 'bold ');
      T(x, `Week ${wk} of ${c.wk}`, 300, 176, k.ink, 22, 'left', 'bold ');
      T(x, k.t0 == null ? 'Press Start saving to deposit weekly.' : wk >= c.wk ? 'Goal reached! 🎉' : `+$${s.per} each week…`, 300, 208, k.mu, 14, 'left', 'bold ');
    },
  },
  {
    id: 'ascii',
    txt: 'Type a short word (up to 6 characters)',
    init: { msg: 'HI' },
    topic: 'Computer science',
    lvl: 'Beginner',
    name: 'How computers store text',
    blurb: 'Type a word and see ASCII codes and 8-bit binary bytes for each letter.',
    btn: 'Show the bits',
    dur: 3.5,
    snd: { w: 'square', a: 300, b: 800, l: 16, p: 8, d: 3.5, n: [659, 880] },
    vars: [],
    calc(s) {
      const raw = String(s.text ?? s.msg ?? '');
      const M = [...raw].filter((ch) => ch.charCodeAt(0) >= 32 && ch.charCodeAt(0) < 127).slice(0, 8).join('') || 'HI';
      return { M, codes: [...M].map((ch) => ch.charCodeAt(0)) };
    },
    main: (c) => ['Bits used', c.M.length * 8, ''],
    read: (c) => [
      ['Text', c.M],
      ['ASCII codes', c.codes.join(' ')],
      ['Total bits', c.M.length * 8],
    ],
    idea: (s, c) => `"${c.M}" uses ASCII codes ${c.codes.join(', ')}, stored as ${c.M.length * 8} bits (1 byte per character).`,
    goal: G(
      'Type a 4-character word.',
      ['Edit the text box.', 'Enter 4 characters.', 'Press Show the bits.'],
      ['4 chars × 8 bits = 32 bits.', 'Try CODE.', 'Any 4 printable characters.'],
      (s, c) => c.M.length === 4,
      (s, c) => `${c.M.length} chars entered. Need 4.`
    ),
    predict: Q('Letter A is stored as…', ['Number 65 in binary', 'A tiny drawing', 'A sound'], 0, 'ASCII character encoding.'),
    quiz: [
      Q('One ASCII character takes…', ['8 bits (1 byte)', '1 bit', '100 bits'], 0, '8 bits per byte.'),
      Q('ASCII code for capital A is…', ['65', '1', 'A'], 0, '01000001 = 65.'),
    ],
    draw(x, s, c, k) {
      const totalBits = c.M.length * 8;
      const rev = k.t0 == null ? totalBits : Math.min(totalBits, Math.floor(k.p * totalBits) + 1);
      const colW = Math.min(94, 590 / Math.max(1, c.M.length));
      const startX = 320 - (c.M.length * colW) / 2;

      T(x, `Character → Decimal ASCII → 8-bit Binary Byte (${totalBits} bits)`, 20, 26, k.ink, 14, 'left', 'bold ');
      [...c.M].forEach((ch: string, i: number) => {
        const px = startX + i * colW;
        const cxCol = px + colW / 2;
        const code = c.codes[i];
        const bits = code.toString(2).padStart(8, '0');
        T(x, ch === ' ' ? '␣' : ch, cxCol, 68, k.ink, 38, 'center', 'bold ');
        T(x, `#${code}`, cxCol, 94, k.ac, 14, 'center', 'bold ');
        bits.split('').forEach((b: string, j: number) => {
          const idx = i * 8 + j;
          const on = idx < rev;
          const curBit = idx === rev - 1 && k.active;
          const y = 122 + j * 24;
          x.fillStyle = curBit ? k.ok : on && b === '1' ? k.am : k.gr;
          x.beginPath();
          x.arc(cxCol, y, 9.5, 0, 2 * P);
          x.fill();
          x.strokeStyle = curBit ? k.ink : k.ln;
          x.lineWidth = curBit ? 2 : 1.3;
          x.stroke();
          T(x, on ? b : '?', cxCol, y + 4, on && b === '1' ? '#fff' : k.ink, 11, 'center', 'bold ');
        });
      });
    },
  },
  {
    id: 'react',
    topic: 'Human Body',
    lvl: 'Beginner',
    name: 'Reaction time',
    blurb: 'Click the box the instant it turns green to measure eye-brain-hand response time.',
    btn: 'Start the test',
    continuous: true,
    lab: (v) => (v.rs === 'wait' ? 'Waiting for green…' : 'Start the test'),
    act: (v) => {
      v.rs = 'wait';
      v.tg = performance.now() + 1000 + Math.random() * 2600;
      v.rt = 0;
      return 1;
    },
    click(_px, _py, v) {
      const n = performance.now();
      if (v.rs === 'go' && v.ts) {
        v.rt = Math.max(50, Math.round(n - v.ts));
        v.rs = 'done';
        v.best = v.best ? Math.min(v.best, v.rt) : v.rt;
        return 1;
      }
      if (v.rs === 'wait') {
        if (v.tg && n >= v.tg) {
          v.rt = Math.max(50, Math.round(n - v.tg));
          v.rs = 'done';
          v.best = v.best ? Math.min(v.best, v.rt) : v.rt;
          return 1;
        }
        v.rs = 'early';
        return 1;
      }
      return 0;
    },
    snd: { w: 'triangle', a: 500, b: 900, l: 6, d: 0.6, n: [659] },
    vars: [],
    calc: (s) => ({ rt: s.rt || 0, best: s.best || 0 }),
    main: (c) => ['Reaction time', c.rt, 'ms'],
    read: (c) => [
      ['Last reaction', c.rt ? c.rt + ' ms' : '—'],
      ['Best', c.best ? c.best + ' ms' : '—'],
      ['Human average', '~250 ms'],
    ],
    idea: (s, c) => `Visual stimulus → brain decision → finger movement takes ~250 ms. ${c.rt ? `Your reaction: ${c.rt} ms.` : 'Press Start the test to try.'}`,
    goal: G(
      'React faster than 300 ms.',
      ['Press Start the test.', 'Wait until it turns green.', 'Click immediately.'],
      ['Do not anticipate early.', 'Keep eyes focused.', '< 300 ms succeeds.'],
      (s, c) => c.rt > 0 && c.rt <= 300,
      () => 'Wait for green then click quickly under 300 ms.'
    ),
    predict: Q('Reaction time measures…', ['Eye → brain → muscle delay', 'Heart rate', 'Muscle mass'], 0, 'Full neural signal loop.'),
    quiz: [
      Q('Average human reaction time is…', ['~250 ms', '2 s', '2 ms'], 0, 'Quarter of a second.'),
      Q('Fatigue makes reaction time…', ['Slower', 'Faster', 'Unchanged'], 0, 'Slower neural processing.'),
    ],
    draw(x, s, _c, k) {
      const st = s.rs || 'idle';
      const col = st === 'wait' ? k.no : st === 'go' ? k.ok : st === 'early' ? k.am : st === 'done' ? k.ac : k.gr;
      const msg =
        st === 'idle'
          ? 'Press Start the test below'
          : st === 'wait'
          ? 'Wait for GREEN…'
          : st === 'go'
          ? 'CLICK NOW!'
          : st === 'early'
          ? 'Too soon! Press Start the test again'
          : `${s.rt} ms`;

      x.fillStyle = col;
      x.beginPath();
      x.roundRect(24, 34, 592, 224, 14);
      x.fill();
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.stroke();

      if (st === 'wait' || st === 'go') {
        const pulseR = 64 + ((performance.now() * (st === 'go' ? 0.14 : 0.05)) % 46);
        x.save();
        x.strokeStyle = 'rgba(255,255,255,0.38)';
        x.lineWidth = 3;
        x.beginPath();
        x.arc(320, 146, pulseR, 0, 2 * P);
        x.stroke();
        x.restore();
      }

      T(x, msg, 320, st === 'done' ? 148 : 154, st === 'idle' ? k.ink : '#ffffff', st === 'done' ? 58 : 30, 'center', 'bold ');
      if (st === 'done' && s.rt) {
        T(x, `Personal best: ${s.best || s.rt} ms  ·  Press Start the test to retry`, 320, 194, '#ffffff', 14, 'center', 'bold ');
      } else if (st === 'go' && s.ts) {
        const liveMs = Math.max(0, Math.round(performance.now() - s.ts));
        T(x, `Live clock: ${liveMs} ms`, 320, 196, '#ffffff', 15, 'center', 'bold ');
      }

      const bx = (v: number) => 44 + ((Math.max(100, Math.min(600, v)) - 100) / 500) * 552;
      x.fillStyle = k.gr;
      x.beginPath();
      x.roundRect(44, 286, 552, 12, 6);
      x.fill();
      x.fillStyle = k.ok;
      x.fillRect(bx(150), 286, bx(300) - bx(150), 12);
      x.strokeStyle = k.ink;
      x.lineWidth = 1.6;
      x.beginPath();
      x.roundRect(44, 286, 552, 12, 6);
      x.stroke();
      T(x, '100 ms (fast)', 44, 318, k.mu, 11.5, 'left', 'bold ');
      T(x, '250 ms human avg', bx(250), 318, k.mu, 11.5, 'center', 'bold ');
      T(x, '600 ms', 596, 318, k.mu, 11.5, 'right', 'bold ');
      if (s.rt) {
        const px = bx(s.rt);
        x.fillStyle = k.ink;
        x.beginPath();
        x.moveTo(px, 284);
        x.lineTo(px - 7, 270);
        x.lineTo(px + 7, 270);
        x.closePath();
        x.fill();
      }
    },
  },
  {
    id: 'energy',
    topic: 'Nutrition',
    lvl: 'Beginner',
    name: 'Energy in, energy out',
    blurb: 'Balance daily food calories against energy burned.',
    btn: 'Weigh it up',
    dur: 3,
    snd: { w: 'triangle', a: 250, b: 400, l: 4, d: 3, n: [392, 330] },
    vars: [
      ['eat', 'Food eaten/day', 1500, 3500, 100, 2800, 'kcal'],
      ['burn', 'Energy used/day', 1500, 3500, 100, 2500, 'kcal'],
    ],
    calc(s) {
      const d = s.eat - s.burn;
      return { d, kg: (d * 30) / 7700 };
    },
    formula: (s, c) => `Balance = ${s.eat} − ${s.burn} = ${c.d >= 0 ? '+' + c.d : c.d} kcal/day`,
    main: (c) => ['Monthly change', c.kg, 'kg'],
    read: (c) => [
      ['Daily balance', (c.d > 0 ? '+' : '') + c.d + ' kcal'],
      ['Monthly change', f(c.kg, 1) + ' kg'],
      ['Trend', c.d > 100 ? 'Gaining' : c.d < -100 ? 'Losing' : 'Steady'],
    ],
    idea: (s, c) => `Net ${c.d >= 0 ? '+' : ''}${c.d} kcal/day ≈ ${f(c.kg, 1)} kg/month (7700 kcal ≈ 1 kg).`,
    goal: G(
      'Keep weight steady (within ±100 kcal/day).',
      ['Match intake and burn.', 'Watch daily balance.', 'Press Weigh it up.'],
      ['eat ≈ burn.', 'Try 2500 and 2500.', 'Difference ≤ 100.'],
      (s, c) => Math.abs(c.d) <= 100,
      (s, c) => `Daily balance is ${c.d} kcal. Get within ±100.`
    ),
    predict: Q('Consistently eating more than burning leads to…', ['Weight gain', 'Weight loss', 'No change'], 0, 'Surplus stored.'),
    quiz: [
      Q('Food energy is measured in…', ['Kilocalories (kcal)', 'Kilograms', 'Litres'], 0, 'Dietary calories.'),
      Q('Exercise affects balance by…', ['Increasing energy burned', 'Adding calories', 'Zero effect'], 0, 'Raises expenditure.'),
    ],
    draw(x, s, c, k) {
      const tg = Math.max(-16, Math.min(16, c.d / 40));
      const ang = ((k.t0 == null ? 0 : tg * (1 - Math.exp(-k.runClock * 2.5))) * P) / 180;
      const cx = 320, cy = 160;
      x.fillStyle = k.mu;
      x.beginPath();
      x.moveTo(cx, cy);
      x.lineTo(cx - 30, cy + 120);
      x.lineTo(cx + 30, cy + 120);
      x.fill();
      x.fillStyle = k.gr;
      x.fillRect(120, cy + 120, 400, 8);
      x.save();
      x.translate(cx, cy);
      x.rotate(-ang);
      x.fillStyle = k.ac;
      x.fillRect(-180, -6, 360, 12);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(-180, -6, 360, 12);
      T(x, '🍎', -150, -14, k.ink, 44, 'center');
      T(x, 'Food in', -150, 36, k.ink, 13, 'center', 'bold ');
      T(x, '🏃', 150, -14, k.ink, 44, 'center');
      T(x, 'Energy used', 150, 36, k.ink, 13, 'center', 'bold ');
      x.restore();
      T(x, `Eating ${s.eat} kcal`, 20, 40, k.ink, 16, 'left', 'bold ');
      T(x, `Using ${s.burn} kcal`, 620, 40, k.ink, 16, 'right', 'bold ');
      T(x, `${c.d > 0 ? '+' : ''}${c.d} kcal/day = ${f(c.kg, 1)} kg/mo`, 320, 300, c.d > 100 ? k.no : c.d < -100 ? k.ac : k.ok, 18, 'center', 'bold ');
    },
  },
  {
    id: 'lens',
    topic: 'Waves & Light',
    lvl: 'Intermediate',
    name: 'Lenses and images',
    blurb: 'Explore all six convex & concave lens image types — every ray and generated image scales right into view.',
    btn: 'Trace the rays',
    dur: 3.5,
    snd: { w: 'triangle', a: 600, b: 900, l: 5, d: 3, n: [784, 988] },
    vars: [
      ['u', 'Object distance u', 3, 30, 1, 15, 'cm'],
      ['f', 'Focal length f', 4, 12, 1, 6, 'cm'],
      ['concave', 'Lens (0 convex · 1 concave)', 0, 1, 1, 0, ''],
    ],
    calc(s) {
      return calcLens(s.u, s.f, !!s.concave);
    },
    formula: (s, c) =>
      c.atInfinity
        ? `1/v = 1/${s.f} − 1/${s.u} = 0 → v = ∞ (parallel rays)`
        : `1/v = 1/${s.concave ? -s.f : s.f} − 1/${s.u} → v = ${f(c.v, 1)} cm · m = ${f(c.m, 2)}×`,
    main: (c) => ['Image distance v', Number.isFinite(c.v) ? c.v : 999, Number.isFinite(c.v) ? 'cm' : '∞'],
    read: (c) => [
      ['Nature', c.nature],
      ['Orientation', c.orientation],
      ['Size', c.sizeDesc],
      ['Image distance v', Number.isFinite(c.v) ? f(c.v, 1) + ' cm' : '∞ (parallel)'],
      ['Magnification', Number.isFinite(c.m) ? '×' + f(Math.abs(c.m), 2) : '∞'],
    ],
    idea: (s, c) => `${c.caseName}. Slide u across 2f, f, and inside f — or switch to Concave (1) — to inspect every possible thin-lens image.`,
    goal: G(
      'Make a real image the exact same size as the object (×1.00).',
      ['Keep convex lens (0).', 'Place object at u = 2f.', 'Press Trace the rays.'],
      ['Try f = 6 cm and u = 12 cm.', 'm = −1.00 at u = 2f.', 'Real, inverted, same size.'],
      (s, c) => !s.concave && c.nature === 'Real' && Math.abs(Math.abs(c.m) - 1) < 0.02,
      (s, c) => (s.concave ? 'Switch to convex lens (0).' : `Current case: ${c.sizeDesc} (×${Number.isFinite(c.m) ? f(Math.abs(c.m), 2) : '∞'}). Try u = 2f.`)
    ),
    predict: Q('Move object closer to a convex lens (outside f). The real image becomes…', ['Bigger & farther away', 'Smaller', 'Disappears'], 0, 'As u → f, v and magnification grow.'),
    quiz: [
      Q('A magnifying glass forms an upright virtual image when object is…', ['Inside focal length f', 'Beyond 2f', 'At 2f'], 0, 'Diverging refracted rays trace back virtually.'),
      Q('A concave lens always produces an image that is…', ['Virtual, upright, diminished', 'Real and inverted', 'Magnified'], 0, 'Diverging lenses never form real images of real objects.'),
    ],
    draw(x, s, c, k) {
      const ax = 186, lx = 320;
      const vFinite = Number.isFinite(c.v) ? c.v : s.f * 3.5;
      const maxX = Math.max(s.u * 1.15, Math.abs(vFinite) * 1.15, s.f * 2.4, 24);
      const sc = Math.min(12, 265 / maxX);
      const maxMag = Number.isFinite(c.m) ? Math.max(1, Math.abs(c.m)) : 1.5;
      const ho = Math.min(54, Math.max(20, 108 / maxMag));
      const xo = lx - s.u * sc, tip = ax - ho;
      const f1 = lx - s.f * sc, f2 = lx + s.f * sc;
      const prog = k.t0 == null ? 0 : k.p;

      // Principal axis
      x.strokeStyle = k.mu;
      x.lineWidth = 1.5;
      x.beginPath();
      x.moveTo(24, ax);
      x.lineTo(616, ax);
      x.stroke();

      // Lens shape (convex vs concave)
      x.fillStyle = k.ac;
      x.globalAlpha = 0.28;
      x.beginPath();
      if (!s.concave) {
        x.ellipse(lx, ax, 11, 95, 0, 0, 2 * P);
      } else {
        x.moveTo(lx - 14, ax - 95);
        x.quadraticCurveTo(lx - 2, ax, lx - 14, ax + 95);
        x.lineTo(lx + 14, ax + 95);
        x.quadraticCurveTo(lx + 2, ax, lx + 14, ax - 95);
        x.closePath();
      }
      x.fill();
      x.globalAlpha = 1;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.stroke();

      // Focal & 2F points
      [
        [f1, 'F'],
        [f2, "F'"],
        [lx - 2 * s.f * sc, '2F'],
        [lx + 2 * s.f * sc, "2F'"],
      ].forEach(([fx, lb]) => {
        const px = Number(fx);
        if (px > 26 && px < 614) {
          x.fillStyle = k.no;
          x.beginPath();
          x.arc(px, ax, 3.5, 0, 2 * P);
          x.fill();
          T(x, String(lb), px, ax + 16, k.no, 11, 'center', 'bold ');
        }
      });

      // Object arrow
      x.strokeStyle = k.ok;
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(xo, ax);
      x.lineTo(xo, tip);
      x.stroke();
      x.fillStyle = k.ok;
      x.beginPath();
      x.moveTo(xo, tip - 6);
      x.lineTo(xo - 6, tip + 6);
      x.lineTo(xo + 6, tip + 6);
      x.fill();
      T(x, 'Object', xo, ax + 32, k.ok, 11, 'center', 'bold ');

      const drawSegs = (pts: Array<[number, number]>, col: string, dashed = false) => {
        if (prog <= 0) return;
        let tot = 0;
        const lens: number[] = [];
        for (let i = 1; i < pts.length; i++) {
          const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
          lens.push(d);
          tot += d;
        }
        let rem = prog * tot;
        x.save();
        if (dashed) x.setLineDash([5, 4]);
        x.strokeStyle = col;
        x.lineWidth = dashed ? 2 : 2.5;
        x.beginPath();
        x.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length && rem > 0; i++) {
          const d = lens[i - 1];
          const u = Math.min(1, rem / (d || 1));
          const px = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u;
          const py = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u;
          x.lineTo(px, py);
          rem -= d;
        }
        x.stroke();
        x.restore();
      };

      if (c.atInfinity) {
        const ex = 602;
        const slope = (ax - tip) / (lx - xo);
        drawSegs([[xo, tip], [lx, tip], [ex, tip + (ex - lx) * (ho / (s.f * sc))]], k.am);
        drawSegs([[xo, tip], [lx, ax], [ex, ax + (ex - lx) * slope]], k.no);
        if (prog > 0.7) T(x, 'Parallel rays → Image at ∞', 460, 74, k.am, 13, 'center', 'bold ');
      } else {
        const xi = lx + c.v * sc;
        const yi = ax - c.m * ho;
        if (!c.isVirtual) {
          // Real image on right
          drawSegs([[xo, tip], [lx, tip], [xi, yi]], k.am);
          drawSegs([[xo, tip], [lx, ax], [xi, yi]], k.no);
          if (prog > 0.75) {
            x.strokeStyle = k.ac;
            x.lineWidth = 5;
            x.beginPath();
            x.moveTo(xi, ax);
            x.lineTo(xi, yi);
            x.stroke();
            x.fillStyle = k.ac;
            x.beginPath();
            x.moveTo(xi, yi + 6);
            x.lineTo(xi - 6, yi - 6);
            x.lineTo(xi + 6, yi - 6);
            x.fill();
            T(x, `Real Image (×${f(Math.abs(c.m), 2)})`, xi, Math.min(314, Math.max(ax + 34, yi + 22)), k.ac, 11, 'center', 'bold ');
          }
        } else {
          // Virtual image on left (convex u<f or concave)
          const ex = 602;
          const slope1 = !s.concave ? ho / (s.f * sc) : -ho / (s.f * sc);
          const slope2 = (ax - tip) / (lx - xo);
          drawSegs([[xo, tip], [lx, tip], [ex, tip + (ex - lx) * slope1]], k.am);
          drawSegs([[xo, tip], [lx, ax], [ex, ax + (ex - lx) * slope2]], k.no);
          if (prog > 0.45) {
            drawSegs([[lx, tip], [xi, yi]], k.am, true);
            drawSegs([[lx, ax], [xi, yi]], k.no, true);
          }
          if (prog > 0.75) {
            x.save();
            x.setLineDash([4, 3]);
            x.strokeStyle = k.ac;
            x.lineWidth = 4;
            x.beginPath();
            x.moveTo(xi, ax);
            x.lineTo(xi, yi);
            x.stroke();
            x.restore();
            T(x, `Virtual Image (×${f(Math.abs(c.m), 2)})`, xi, yi - 12, k.ac, 11, 'center', 'bold ');
          }
        }
      }

      T(x, c.caseName, 20, 26, k.ink, 13, 'left', 'bold ');
      T(x, k.t0 == null ? 'Press Trace the rays to animate refraction & image formation.' : k.done ? 'Ray diagram complete.' : 'Tracing light rays…', 20, 332, k.mu, 12);
    },
  },
  {
    id: 'chain',
    topic: 'Environment',
    lvl: 'Beginner',
    name: 'Food chains and energy',
    blurb: 'Follow energy up a food chain and see why top predators are rare.',
    btn: 'Pass the energy on',
    dur: 4,
    snd: { w: 'sine', a: 250, b: 400, l: 4, d: 3.5, n: [330, 392] },
    vars: [
      ['E', 'Plant energy', 1000, 10000, 500, 5000, 'kJ'],
      ['p', 'Transfer/step', 5, 20, 1, 10, '%'],
    ],
    calc(s) {
      const e = [s.E];
      for (let i = 0; i < 3; i++) e.push((e[i] * s.p) / 100);
      return { e };
    },
    formula: (s, c) => `Top = ${s.E} × (${s.p}/100)³ = ${f(c.e[3], 1)} kJ`,
    main: (c) => ['Top predator energy', c.e[3], 'kJ'],
    read: (c) => [
      ['Herbivores', f(c.e[1], 0) + ' kJ'],
      ['Small predators', f(c.e[2], 0) + ' kJ'],
      ['Top predator', f(c.e[3], 1) + ' kJ'],
    ],
    idea: (s, c) => `Only ~${s.p}% passes per trophic level; top predator receives ${f(c.e[3], 1)} kJ from ${s.E} kJ.`,
    goal: G(
      'Deliver ≥50 kJ to the top predator.',
      ['Raise plant energy.', 'Raise transfer %.', 'Press Pass the energy on.'],
      ['Try 10,000 kJ and 20%.', '10000 × 0.2³ = 80 kJ.', 'Raise p%.'],
      (s, c) => c.e[3] >= 50,
      (s, c) => `Top gets ${f(c.e[3], 1)} kJ. Target ≥ 50 kJ.`
    ),
    predict: Q('Typical transfer per trophic step is…', ['~10%', '90%', '100%'], 0, '90% lost as heat and movement.'),
    quiz: [
      Q('Why are top predators rare?', ['Less energy reaches top', 'They sleep', 'Plants repel them'], 0, 'Trophic energy pyramid.'),
      Q('Most energy at each step becomes…', ['Heat', 'Stored forever', 'Sunlight'], 0, 'Metabolic respiration.'),
    ],
    draw(x, s, c, k) {
      const lv: Array<[string, string]> = [['🌱', 'Plants'], ['🐛', 'Herbivores'], ['🐸', 'Small predators'], ['🦅', 'Top predator']];
      lv.forEach(([em, nm], i) => {
        const y = 270 - i * 68, w = 40 + (Math.log10(Math.max(1, c.e[i])) / 4) * 320;
        const sh = k.t0 == null ? 0.35 : Math.min(1, Math.max(0.25, (k.runClock - i * 0.7) / 0.8));
        x.globalAlpha = sh;
        x.fillStyle = k.ok;
        x.fillRect(240 - w / 2, y, w, 46);
        x.strokeStyle = k.ink;
        x.lineWidth = 2;
        x.strokeRect(240 - w / 2, y, w, 46);
        x.globalAlpha = 1;
        T(x, em, 60, y + 34, k.ink, 34, 'center');
        T(x, `${nm}: ${f(c.e[i], i > 1 && c.e[i] < 100 ? 1 : 0)} kJ`, 240, y + 30, k.ink, 14, 'center', 'bold ');
        if (i < 3 && k.active) {
          for (let j = 0; j < 4; j++) {
            const p = (k.runClock * 0.6 + j / 4) % 1;
            x.fillStyle = k.am;
            x.beginPath();
            x.arc(240 + (j - 1.5) * 12, y - p * 22, 4, 0, 2 * P);
            x.fill();
          }
        }
      });
      T(x, 'Amber dots: energy transferred up · ~90% lost as heat', 20, 334, k.mu, 12);
    },
  },
  {
    id: 'moth',
    topic: 'Biology',
    lvl: 'Intermediate',
    name: 'Natural selection: the moths',
    blurb: 'Birds eat moths they can see. Watch the population evolve over generations.',
    btn: 'Let the birds hunt',
    dur: 5,
    snd: { w: 'triangle', a: 220, b: 330, l: 5, d: 4.5, n: [330, 392, 494] },
    vars: [
      ['bg', 'Bark darkness', 0, 10, 1, 2, ''],
      ['g', 'Generations', 1, 20, 1, 10, ''],
    ],
    calc: (s) => ({ sh: MSH(s.bg, s.g) }),
    main: (c) => ['Dark moths', c.sh * 100, '%'],
    read: (c) => [
      ['Start dark', '50%'],
      ['Final dark', f(c.sh * 100, 0) + '%'],
      ['Final light', f((1 - c.sh) * 100, 0) + '%'],
    ],
    idea: (s, c) => `Camouflaged moths survive predation and reproduce: on bark darkness ${s.bg} after ${s.g} generations, ${f(c.sh * 100, 0)}% are dark.`,
    goal: G(
      'Make dark moths > 80% after ≥10 generations.',
      ['Darken the tree bark.', 'Set ≥10 generations.', 'Press Let the birds hunt.'],
      ['Try bark darkness 8+.', 'At least 10 generations.', 'Dark moths hide on dark bark.'],
      (s, c) => c.sh >= 0.8 && s.g >= 10,
      (s, c) => `Dark share is ${f(c.sh * 100, 0)}%. Make bark darker.`
    ),
    predict: Q('On dark bark, birds eat more…', ['Light moths', 'Dark moths', 'Neither'], 0, 'Light moths stand out visually.'),
    quiz: [
      Q('Natural selection means…', ['Better camouflaged survive & reproduce', 'Moths grow bigger', 'Random magic'], 0, 'Differential survival.'),
      Q('Peppered moths darkened due to…', ['Soot on trees', 'Cold air', 'Cats'], 0, 'Industrial melanism.'),
    ],
    draw(x, s, c, k) {
      const g = k.t0 == null ? 0 : Math.min(s.g, Math.round(k.p * s.g));
      const sh = MSH(s.bg, g), nd = Math.round(sh * 40);
      x.fillStyle = `hsl(30,25%,${85 - s.bg * 7.5}%)`;
      x.fillRect(20, 40, 420, 270);
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(20, 40, 420, 270);
      for (let i = 0; i < 40; i++) {
        const px = 50 + (i % 8) * 50 + ((i * 13) % 17), py = 70 + Math.floor(i / 8) * 50 + ((i * 7) % 13);
        const dark = i < nd;
        x.fillStyle = dark ? '#222' : '#F4F1E6';
        x.strokeStyle = k.ink;
        x.lineWidth = 1.5;
        x.beginPath();
        x.ellipse(px, py, 14, 8, (((i * 37) % 20) - 10) / 20, 0, 2 * P);
        x.fill();
        x.stroke();
      }
      T(x, 'Generation ' + g, 470, 80, k.ink, 22, 'left', 'bold ');
      T(x, 'Dark: ' + f(sh * 100, 0) + '%', 470, 116, k.ink, 18, 'left', 'bold ');
      T(x, 'Light: ' + f((1 - sh) * 100, 0) + '%', 470, 144, k.ink, 16);
      x.fillStyle = k.gr;
      x.fillRect(470, 170, 150, 18);
      x.fillStyle = '#222';
      x.fillRect(470, 170, 150 * sh, 18);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(470, 170, 150, 18);
    },
  },
  {
    id: 'tide',
    topic: 'Earth & Space',
    lvl: 'Intermediate',
    name: 'Tides: Moon and Sun',
    blurb: 'Find out why the sea rises and falls, and when spring tides happen.',
    btn: 'Run the month',
    dur: 5,
    snd: { w: 'sine', a: 150, b: 250, l: 0.4, d: 4.5, n: [262, 330] },
    vars: [['d', 'Day of lunar month', 0, 29.5, 0.5, 7, '']],
    calc(s) {
      const fa = 1 + 0.45 * Math.cos((4 * P * s.d) / 29.5);
      return { fa, nm: fa > 1.3 ? 'Spring tide (big)' : fa < 0.7 ? 'Neap tide (small)' : 'In between' };
    },
    main: (c) => ['Tide size', c.fa, '× avg'],
    read: (c) => [
      ['Tide size', '×' + f(c.fa, 2)],
      ['Type', c.nm],
    ],
    idea: (s, c) => `Moon and Sun gravity align at New/Full Moon for big spring tides (×${f(c.fa, 2)} on day ${s.d}).`,
    goal: G(
      'Find a spring tide (≥ ×1.40).',
      ['Slide day of month.', 'Line up Sun, Earth, Moon.', 'Stop ≥ ×1.40.'],
      ['New Moon = day 0.', 'Full Moon = day 14.5.', 'Alignments double up pulls.'],
      (s, c) => c.fa >= 1.4,
      (s, c) => `Tide is ×${f(c.fa, 2)}. Target ≥ ×1.40.`
    ),
    predict: Q('Tides are biggest when Sun, Earth, Moon are…', ['In a line', 'At 90°', 'Far apart'], 0, 'Gravitational pulls reinforce.'),
    quiz: [
      Q('High tides per day:', ['About 2', '1', '4'], 0, 'Near bulge + opposite bulge.'),
      Q('Smallest tides are called…', ['Neap tides', 'Spring tides', 'Dry tides'], 0, 'Quarter Moon alignment.'),
    ],
    draw(x, s, c, k) {
      const dd = (s.d + k.p * 29.5) % 29.5, fa = 1 + 0.45 * Math.cos((4 * P * dd) / 29.5);
      const ph = (2 * P * dd) / 29.5, th = P + ph, cx = 320, cy = 180, R = 70, bu = 18 * fa;
      const mx = cx + 170 * Math.cos(th), my = cy - 170 * Math.sin(th);
      x.save();
      x.translate(cx, cy);
      x.rotate(-th);
      x.fillStyle = k.ac;
      x.globalAlpha = 0.45;
      x.beginPath();
      x.ellipse(0, 0, R + bu, R, 0, 0, 2 * P);
      x.fill();
      x.globalAlpha = 1;
      x.strokeStyle = k.ac;
      x.lineWidth = 3;
      x.stroke();
      x.restore();
      x.fillStyle = k.ok;
      x.beginPath();
      x.arc(cx, cy, R - 6, 0, 2 * P);
      x.fill();
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.stroke();
      T(x, 'Earth', cx, cy + 4, k.sf, 12, 'center', 'bold ');
      x.fillStyle = '#F4EFC8';
      x.beginPath();
      x.arc(mx, my, 16, 0, 2 * P);
      x.fill();
      x.stroke();
      T(x, 'Moon', mx, my + 32, k.ink, 12, 'center', 'bold ');
      T(x, 'Tide ×' + f(fa, 2), 470, 60, k.ink, 20, 'left', 'bold ');
      T(x, fa > 1.3 ? 'Spring tide: BIG' : fa < 0.7 ? 'Neap tide: small' : 'In between', 470, 92, fa > 1.3 ? k.no : k.ac, 15, 'left', 'bold ');
    },
  },
];
