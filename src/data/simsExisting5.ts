import type { SimDef } from '../types/sim';
import { P, T, f, fm } from '../utils/canvasHelpers';
import { EL, G, PCAT, Q } from '../utils/simLogic';

export const SIMS_EX_5: SimDef[] = [
  {
    id: 'cipher',
    txt: 'Type any word or sentence (letters only)',
    init: { msg: 'HELLO WORLD' },
    topic: 'Computer science',
    lvl: 'Beginner',
    name: 'Secret codes: Caesar cipher',
    blurb: 'Type any message and shift the alphabet to scramble it the way Julius Caesar did.',
    btn: 'Scramble it',
    dur: 3.5,
    snd: { w: 'square', a: 300, b: 600, l: 10, p: 5, d: 3, n: [523, 659] },
    vars: [['k', 'Shift', 0, 25, 1, 1, 'letters']],
    calc(s) {
      const raw = String(s.text ?? s.msg ?? '');
      const M = raw.toUpperCase().replace(/[^A-Z ]/g, '').slice(0, 16) || 'HI';
      const e = [...M].map((ch) => (ch === ' ' ? ' ' : String.fromCharCode(((ch.charCodeAt(0) - 65 + s.k) % 26) + 65))).join('');
      return { M, e };
    },
    main: () => ['Shift', 0, ''],
    read: (c) => [
      ['Plaintext', c.M],
      ['Ciphertext', c.e],
    ],
    idea: (s, c) => `Caesar shift moves every letter ${s.k} places forward: ${c.M} → ${c.e}. Only 25 shifts exist, so computers crack it instantly.`,
    goal: G(
      'Use Caesar’s classic shift of 3.',
      ['Slide shift to 3.', 'Inspect coded alphabet.', 'Press Scramble it.'],
      ['Shift = 3.', 'A → D.', 'HELLO → KHOOR.'],
      (s) => s.k === 3,
      (s) => `Shift is ${s.k}. Caesar used 3.`
    ),
    predict: Q('With shift 1, letter A becomes…', ['B', 'Z', 'A'], 0, 'Next letter in alphabet.'),
    quiz: [
      Q('To decode shift-5 you shift…', ['Back by 5', 'Forward by 5', 'Zero'], 0, 'Inverse shift.'),
      Q('With 25 possible shifts, Caesar cipher is…', ['Easy to crack', 'Unbreakable', 'Quantum safe'], 0, 'Brute force tries all 25.'),
    ],
    draw(x, s, c, k) {
      const run = k.t0 != null;
      const sa = run ? Math.round(Math.min(1, k.p * 1.8) * s.k) : s.k;
      const rev = run ? Math.max(1, Math.ceil(k.p * c.M.length)) : c.M.length;
      const activeIdx = run && k.active ? Math.min(c.M.length - 1, Math.floor(k.p * c.M.length)) : -1;
      const activeChar = activeIdx >= 0 ? c.M[activeIdx] : '';

      T(x, 'Plain alphabet', 20, 32, k.ink, 13, 'left', 'bold ');
      T(x, `Coded alphabet (shifted by +${sa})`, 20, 108, k.ink, 13, 'left', 'bold ');
      for (let i = 0; i < 26; i++) {
        const chPlain = String.fromCharCode(65 + i);
        const isHi = activeChar === chPlain;
        const px = 16 + i * 23.6;
        x.fillStyle = isHi ? k.ac : k.gr;
        x.beginPath();
        x.roundRect(px, 42, 21.5, 28, 4);
        x.fill();
        x.fillStyle = isHi ? k.ok : k.am;
        x.beginPath();
        x.roundRect(px, 118, 21.5, 28, 4);
        x.fill();
        x.strokeStyle = isHi ? k.ink : k.ln;
        x.lineWidth = isHi ? 2 : 1;
        x.strokeRect(px, 42, 21.5, 28);
        x.strokeRect(px, 118, 21.5, 28);
        T(x, chPlain, px + 10.8, 61, isHi ? '#fff' : k.ink, 13.5, 'center', 'bold ');
        T(x, String.fromCharCode(65 + ((i + sa) % 26)), px + 10.8, 137, '#fff', 13.5, 'center', 'bold ');
      }

      T(x, `Your typed message (${c.M.length} chars)`, 20, 184, k.ink, 13, 'left', 'bold ');
      T(x, 'Scrambled letter by letter', 20, 260, k.ink, 13, 'left', 'bold ');
      const stepW = Math.min(38, 600 / Math.max(1, c.M.length));
      const boxW = Math.max(18, stepW - 6);
      [...c.M].forEach((ch: string, i: number) => {
        const px = 20 + i * stepW;
        const isCur = i === activeIdx;
        T(x, ch, px + boxW / 2, 216, isCur ? k.ac : k.ink, Math.min(26, boxW), 'center', 'bold ');
        if (ch !== ' ') {
          const done = i < rev;
          x.strokeStyle = done ? k.ac : k.gr;
          x.lineWidth = 2;
          x.beginPath();
          x.moveTo(px + boxW / 2, 224);
          x.lineTo(px + boxW / 2, 266);
          x.stroke();

          x.fillStyle = isCur ? k.ok : done ? k.am : k.gr;
          x.beginPath();
          x.roundRect(px, 268, boxW, 38, 6);
          x.fill();
          x.strokeStyle = k.ink;
          x.lineWidth = isCur ? 2.4 : 1.3;
          x.stroke();
          T(x, done ? c.e[i] : '?', px + boxW / 2, 295, done ? '#fff' : k.mu, Math.min(22, boxW - 2), 'center', 'bold ');
        }
      });
    },
  },
  {
    id: 'frac',
    topic: 'Mathematics',
    lvl: 'Beginner',
    name: 'Fractions with pizza',
    blurb: 'Cut a pizza into slices, take some, and see fraction, decimal and percent.',
    btn: 'Take the slices',
    dur: 3,
    snd: { w: 'triangle', a: 350, b: 700, l: 4, d: 3, n: [523, 659, 784] },
    vars: [
      ['n', 'Slices taken', 0, 12, 1, 3, ''],
      ['d', 'Total slices', 1, 12, 1, 8, ''],
    ],
    calc(s) {
      const n = Math.min(s.n, s.d);
      return { n, d: s.d, v: n / s.d };
    },
    main: (c) => ['Share', c.v * 100, '%'],
    read: (c) => [
      ['Fraction', `${c.n} / ${c.d}`],
      ['Decimal', f(c.v, 2)],
      ['Percent', f(c.v * 100, 0) + '%'],
    ],
    idea: (s, c) => `${c.n}/${s.d} = ${f(c.v, 2)} = ${f(c.v * 100, 0)}% of the whole pizza.`,
    goal: G(
      'Show three quarters (3/4).',
      ['Set total slices to 4.', 'Set taken to 3.', 'Press Take the slices.'],
      ['3 out of 4.', 'd = 4, n = 3.', '75%.'],
      (s, c) => s.d === 4 && c.n === 3,
      (s, c) => `You have ${c.n}/${s.d}. Aim for 3/4.`
    ),
    predict: Q('2/4 equals…', ['1/2', '1/4', '3/4'], 0, 'Half the pizza.'),
    quiz: [
      Q('4 out of 8 slices is…', ['One half', 'One quarter', 'Three quarters'], 0, '4/8 = 1/2.'),
      Q('Cutting into more slices makes each slice…', ['Smaller', 'Bigger', 'Same'], 0, 'Same pizza divided more ways.'),
    ],
    draw(x, s, c, k) {
      const cx = 170, cy = 175, R = 110, d = s.d, take = k.t0 == null ? 0 : Math.min(c.n, Math.round(k.p * c.n));
      for (let i = 0; i < d; i++) {
        const a0 = -P / 2 + (2 * P * i) / d, a1 = -P / 2 + (2 * P * (i + 1)) / d, tk = i < take, mid = (a0 + a1) / 2;
        const ox = tk ? Math.cos(mid) * 30 : 0, oy = tk ? Math.sin(mid) * 30 : 0;
        x.fillStyle = tk ? k.am : '#E8B65F';
        x.beginPath();
        x.moveTo(cx + ox, cy + oy);
        x.arc(cx + ox, cy + oy, R, a0, a1);
        x.closePath();
        x.fill();
        x.strokeStyle = k.ink;
        x.lineWidth = 2.5;
        x.stroke();
      }
      T(x, String(take), 470, 150, k.ink, 64, 'center', 'bold ');
      x.fillStyle = k.ink;
      x.fillRect(430, 162, 80, 5);
      T(x, String(d), 470, 224, k.ink, 64, 'center', 'bold ');
      T(x, `= ${f(take / d, 2)} = ${f((take / d) * 100, 0)}%`, 470, 270, k.ink, 22, 'center', 'bold ');
    },
  },
  {
    id: 'ptable',
    topic: 'Chemistry',
    lvl: 'Beginner',
    name: 'The periodic table',
    blurb: 'Find any of the 118 elements on the table and see its family.',
    btn: 'Count up the table',
    dur: 4,
    snd: { w: 'sine', a: 400, b: 800, l: 5, d: 3.5, n: [523, 659] },
    vars: [['z', 'Atomic number', 1, 118, 1, 6, '']],
    calc: (s) => ({ z: s.z, sym: EL[s.z - 1][0], nm: EL[s.z - 1][1], cat: PCAT(s.z) }),
    main: (c) => ['Atomic number', c.z, ''],
    read: (c) => [
      ['Element', `${c.nm} (${c.sym})`],
      ['Family', c.cat],
    ],
    idea: (s, c) => `${c.nm} (${c.sym}) has ${s.z} protons and belongs to the ${c.cat.toLowerCase()} family.`,
    goal: G(
      'Find Gold (atomic number 79).',
      ['Slide atomic number.', 'Look for Au.', 'Stop on 79.'],
      ['Symbol Au.', 'Transition metal.', 'Number 79.'],
      (s) => s.z === 79,
      (s, c) => `That is ${c.nm}. Gold is 79.`
    ),
    predict: Q('Elements in the same column have…', ['Similar chemical behaviour', 'Same mass', 'Same colour'], 0, 'Same outer electron count.'),
    quiz: [
      Q('Periodic table is ordered by…', ['Atomic number', 'Alphabet', 'Colour'], 0, 'Protons.'),
      Q('Noble gases sit on…', ['Far right', 'Far left', 'Middle'], 0, 'Group 18.'),
    ],
    draw(x, s, c, k) {
      const zz = k.t0 == null ? s.z : Math.max(1, Math.min(s.z, Math.round(k.p * s.z)));
      const H: Record<string, number> = {
        'Alkali metal': 0,
        'Alkaline earth metal': 28,
        'Transition metal': 52,
        'Post-transition metal': 130,
        Metalloid: 165,
        Nonmetal: 195,
        Halogen: 235,
        'Noble gas': 275,
        Lanthanide: 315,
        Actinide: 345,
      };
      const pos = (z: number) =>
        z === 1 ? [0, 0] : z === 2 ? [0, 17] : z < 5 ? [1, z - 3] : z < 11 ? [1, z - 5 + 12] : z < 13 ? [2, z - 11] : z < 19 ? [2, z - 13 + 12] : z < 37 ? [3, z - 19] : z < 55 ? [4, z - 37] : z < 57 ? [5, z - 55] : z < 71 ? [7, z - 57 + 2] : z < 87 ? [5, z - 71 + 2] : z < 89 ? [6, z - 87] : z < 103 ? [8, z - 89 + 2] : [6, z - 103 + 2];
      const tx = 14, ty = 26, w = 34.5, h = 29;
      for (let z = 1; z <= 118; z++) {
        const [r, q] = pos(z), px = tx + q * w, py = ty + r * h + (r > 6 ? 10 : 0), cat = PCAT(z);
        x.fillStyle = `hsl(${H[cat]},55%,${z <= zz ? '72%' : '90%'})`;
        x.fillRect(px, py, w - 2, h - 2);
        x.strokeStyle = z === zz ? k.ink : 'rgba(0,0,0,.25)';
        x.lineWidth = z === zz ? 3 : 1;
        x.strokeRect(px, py, w - 2, h - 2);
        T(x, EL[z - 1][0], px + (w - 2) / 2, py + 18, '#111', 11, 'center', z === zz ? 'bold ' : '');
      }
      x.fillStyle = k.sf;
      x.fillRect(tx + 2 * w, ty, 10 * w - 2, 3 * h - 2);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(tx + 2 * w, ty, 10 * w - 2, 3 * h - 2);
      T(x, String(zz), tx + 2 * w + 12, ty + 24, k.mu, 16, 'left', 'bold ');
      T(x, EL[zz - 1][0], tx + 2 * w + 62, ty + 62, k.ink, 50, 'left', 'bold ');
      T(x, EL[zz - 1][1], tx + 2 * w + 150, ty + 36, k.ink, 20, 'left', 'bold ');
      T(x, PCAT(zz), tx + 2 * w + 150, ty + 62, k.mu, 13, 'left', 'bold ');
    },
  },
  {
    id: 'mirror',
    topic: 'Waves & Light',
    lvl: 'Beginner',
    name: 'Reflection in a mirror',
    blurb: 'Bounce a ray off a mirror and discover the law of reflection.',
    btn: 'Shine the ray',
    dur: 3,
    snd: { w: 'triangle', a: 800, b: 600, l: 7, d: 3, n: [880, 1047] },
    vars: [
      ['a', 'Ray angle', 0, 70, 1, 35, '°'],
      ['t', 'Mirror tilt', -30, 30, 1, 0, '°'],
    ],
    calc: (s) => ({ inn: s.a + s.t, out: s.a + s.t, dir: 2 * s.t + s.a }),
    formula: (s, c) => `θ_in = θ_out = ${c.inn}° · Outgoing angle = ${c.dir}°`,
    main: (c) => ['Reflection angle', c.out, '°'],
    read: (c) => [
      ['Angle in', c.inn + '°'],
      ['Angle out', c.out + '°'],
      ['Ray direction', c.dir + '°'],
    ],
    idea: (s, c) => `Angle of incidence (${c.inn}°) equals angle of reflection (${c.out}°). Tilting the mirror by ${s.t}° rotates the reflected ray by ${2 * s.t}°.`,
    goal: G(
      'Bounce the ray at 40° to hit the star (±2°).',
      ['Set ray angle.', 'Tilt mirror to steer.', 'Press Shine the ray.'],
      ['Direction = ray + 2×tilt.', 'Try ray=40, tilt=0.', 'Or ray=30, tilt=5.'],
      (s, c) => Math.abs(c.dir - 40) <= 2,
      (s, c) => `Reflected ray leaves at ${c.dir}°. Star is at 40°.`
    ),
    predict: Q('Light hits flat mirror at 30° to normal. Leaves at…', ['30° on other side', '60°', '0°'], 0, 'Angle in = angle out.'),
    quiz: [
      Q('The normal is…', ['Perpendicular to mirror', 'Along mirror', 'Parallel to ray'], 0, '90° reference line.'),
      Q('Tilting mirror by 10° turns reflected ray by…', ['20°', '10°', '5°'], 0, 'Turns twice the mirror tilt.'),
    ],
    draw(x, s, c, k) {
      const cx = 250, cy = 210, L = 150, dg = P / 180;
      const ang = (a: number): [number, number] => [cx + L * Math.sin(a * dg), cy - L * Math.cos(a * dg)];
      const A = ang(-s.a), B = ang(c.dir), N = ang(s.t), u = k.t0 == null ? 0 : k.p;
      x.save();
      x.translate(cx, cy);
      x.rotate(s.t * dg);
      x.fillStyle = k.gr;
      x.fillRect(-110, 0, 220, 14);
      x.strokeStyle = k.ink;
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(-110, 0);
      x.lineTo(110, 0);
      x.stroke();
      x.restore();
      x.setLineDash([5, 5]);
      x.strokeStyle = k.mu;
      x.lineWidth = 1.5;
      x.beginPath();
      x.moveTo(cx, cy);
      x.lineTo(N[0], N[1]);
      x.stroke();
      x.setLineDash([]);
      T(x, 'normal', N[0] + 4, N[1] - 4, k.mu, 11, 'left', 'bold ');
      x.strokeStyle = k.am;
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(A[0], A[1]);
      x.lineTo(cx, cy);
      x.lineTo(B[0], B[1]);
      x.stroke();
      const tg = ang(40);
      T(x, '⭐', tg[0], tg[1] + 8, k.ink, 26, 'center');
      const pt = u < 0.5 ? [A[0] + (cx - A[0]) * u * 2, A[1] + (cy - A[1]) * u * 2] : [cx + (B[0] - cx) * (u - 0.5) * 2, cy + (B[1] - cy) * (u - 0.5) * 2];
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.beginPath();
      x.arc(pt[0], pt[1], 8, 0, 2 * P);
      x.fill();
      x.stroke();
      T(x, `Angle in = ${c.inn}°`, 420, 100, k.ink, 18, 'left', 'bold ');
      T(x, `Angle out = ${c.out}°`, 420, 130, k.ink, 18, 'left', 'bold ');
      T(x, k.t0 == null ? 'Press Shine the ray.' : k.done ? 'Ray reached target.' : 'Photon bouncing…', 20, 332, k.mu, 12);
    },
  },
  {
    id: 'lungs',
    topic: 'Human Body',
    lvl: 'Beginner',
    name: 'Breathing and lungs',
    blurb: 'Watch the lungs fill and empty and work out how much air you breathe in a minute.',
    btn: 'Take a breath',
    dur: 5,
    snd: { w: 'sine', a: 200, b: 260, l: 0.4, p: 0.3, d: 4.5, n: [262, 330] },
    vars: [
      ['br', 'Breaths / min', 6, 40, 1, 12, ''],
      ['dp', 'Air / breath', 200, 1000, 50, 450, 'mL'],
    ],
    calc: (s) => ({ v: (s.br * s.dp) / 1000, o2: (s.br * s.dp * 0.21) / 1000 }),
    formula: (s, c) => `Ventilation = ${s.br} × ${s.dp} mL = ${f(c.v, 1)} L/min`,
    main: (c) => ['Air per minute', c.v, 'L'],
    read: (c) => [
      ['Air / minute', f(c.v, 1) + ' L'],
      ['Oxygen / min', f(c.o2, 1) + ' L'],
    ],
    idea: (s, c) => `Moving ${s.dp} mL × ${s.br}/min = ${f(c.v, 1)} L of air per minute (~21% oxygen).`,
    goal: G(
      'Move ~6.0 L of air per minute (±0.3 L).',
      ['Pick breathing rate.', 'Tune mL per breath.', 'Press Take a breath.'],
      ['12 × 500 mL = 6 L.', 'Product ≈ 6000.', 'Watch L/min box.'],
      (s, c) => Math.abs(c.v - 6) <= 0.3,
      (s, c) => `Ventilation is ${f(c.v, 1)} L/min. Target 6.0 L.`
    ),
    predict: Q('During exercise you breathe…', ['Faster and deeper', 'Slower', 'Same'], 0, 'More oxygen demand.'),
    quiz: [
      Q('Which gas enters blood from lungs?', ['Oxygen', 'Helium', 'Methane'], 0, 'O₂ diffuses into blood.'),
      Q('12 breaths of 500 mL move…', ['6 L/min', '60 L/min', '0.6 L/min'], 0, '12 × 500 mL = 6,000 mL = 6 L.'),
    ],
    draw(x, s, c, k) {
      const f0 = s.br / 60, run = k.t0 != null, ph = run ? (k.runClock * f0) % 1 : 0;
      const inh = ph < 0.5, infl = run ? 0.5 - 0.5 * Math.cos(2 * P * ph) : 0;
      const sc = 0.8 + 0.4 * (s.dp / 1000) * infl * 2.2;
      x.strokeStyle = k.ink;
      x.lineWidth = 8;
      x.beginPath();
      x.moveTo(250, 50);
      x.lineTo(250, 130);
      x.moveTo(250, 130);
      x.lineTo(190, 170);
      x.moveTo(250, 130);
      x.lineTo(310, 170);
      x.stroke();
      [185, 315].forEach((lx) => {
        x.fillStyle = k.no;
        x.globalAlpha = 0.5;
        x.beginPath();
        x.ellipse(lx, 230, 50 * sc, 75 * sc, 0, 0, 2 * P);
        x.fill();
        x.globalAlpha = 1;
        x.strokeStyle = k.ink;
        x.lineWidth = 3;
        x.stroke();
      });
      T(x, !run ? 'Lungs resting — press Take a breath' : inh ? '⬇ Breathe IN' : '⬆ Breathe OUT', 250, 30, !run ? k.mu : inh ? k.ok : k.ac, 16, 'center', 'bold ');
      T(x, 'Breaths completed: ' + (run ? Math.floor(k.runClock * f0) : 0), 20, 330, k.ink, 14, 'left', 'bold ');
      ([[s.br, 'breaths/min', k.ac], [s.dp, 'mL/breath', k.no], [f(c.v, 1), 'L/min', k.ok]] as Array<[string | number, string, string]>).forEach(
        ([v, l, col], i) => {
          const py = 60 + i * 84;
          x.globalAlpha = 0.18;
          x.fillStyle = col;
          x.fillRect(430, py, 190, 70);
          x.globalAlpha = 1;
          x.strokeStyle = col;
          x.lineWidth = 3;
          x.strokeRect(430, py, 190, 70);
          T(x, v, 525, py + 38, k.ink, 28, 'center', 'bold ');
          T(x, l, 525, py + 58, k.ink, 12, 'center', 'bold ');
        }
      );
    },
  },
  {
    id: 'infl',
    topic: 'Economics',
    lvl: 'Beginner',
    name: 'Inflation: shrinking money',
    blurb: 'Prices creep up every year. See how much less the same $100 can buy.',
    btn: 'Fast-forward the years',
    dur: 4,
    snd: { w: 'triangle', a: 500, b: 300, l: 3, d: 3.5, n: [392, 330] },
    vars: [
      ['r', 'Annual inflation', 1, 15, 1, 4, '%'],
      ['y', 'Years', 1, 40, 1, 10, ''],
    ],
    calc: (s) => {
      const p = 5 * (1 + s.r / 100) ** s.y;
      return { p, buy: Math.floor(100 / p), left: (1 + s.r / 100) ** -s.y };
    },
    formula: (s, c) => `$5 × (1 + ${s.r}/100)^${s.y} = $${f(c.p, 2)}`,
    main: (c) => ['Bars $100 buys', c.buy, ''],
    read: (c) => [
      ['$5 bar future cost', '$' + f(c.p, 2)],
      ['Bars $100 buys', c.buy],
      ['Buying power left', f(c.left * 100, 0) + '%'],
    ],
    idea: (s, c) => `At ${s.r}% inflation over ${s.y} years, a $5 item rises to $${f(c.p, 2)}, leaving ${f(c.left * 100, 0)}% buying power.`,
    goal: G(
      'Halve buying power (45%–55%).',
      ['Pick inflation rate.', 'Adjust years.', 'Press Fast-forward.'],
      ['Rule of 72: years × rate ≈ 72.', 'Try 7% for 10 years.', 'Or 4% for 18 years.'],
      (s, c) => c.left >= 0.45 && c.left <= 0.55,
      (s, c) => `Buying power is ${f(c.left * 100, 0)}%. Aim for ~50%.`
    ),
    predict: Q('3% inflation: a $5 bar next year costs…', ['$5.15', '$8', '$5.03'], 0, '$5 × 1.03 = $5.15.'),
    quiz: [
      Q('Inflation means…', ['Prices rise over time', 'Prices fall', 'Cash multiplies'], 0, 'Each dollar buys less.'),
      Q('If prices rise, same $100 buys…', ['Less', 'More', 'Same'], 0, 'Purchasing power erodes.'),
    ],
    draw(x, s, c, k) {
      const yy = k.t0 == null ? 0 : k.p * s.y;
      const p = 5 * (1 + s.r / 100) ** yy, n = Math.floor(100 / p);
      T(x, 'Today: $100 buys 20 bars at $5', 20, 32, k.ink, 15, 'left', 'bold ');
      for (let i = 0; i < 20; i++) T(x, '🍫', 34 + (i % 10) * 34, 66 + Math.floor(i / 10) * 34, k.ink, 24, 'center');
      T(x, `Year ${f(yy, 0)}: bar costs $${f(p, 2)}`, 20, 172, k.ink, 15, 'left', 'bold ');
      for (let i = 0; i < 20; i++) {
        x.globalAlpha = i < n ? 1 : 0.12;
        T(x, '🍫', 34 + (i % 10) * 34, 206 + Math.floor(i / 10) * 34, k.ink, 24, 'center');
      }
      x.globalAlpha = 1;
      T(x, `Buys ${n} bars`, 400, 230, k.no, 24, 'left', 'bold ');
      T(x, `Buying power: ${f((1 + s.r / 100) ** -yy * 100, 0)}%`, 400, 262, k.ink, 16, 'left', 'bold ');
    },
  },
  {
    id: 'solar',
    topic: 'Environment',
    lvl: 'Beginner',
    name: 'Solar panels',
    blurb: 'Cover a roof with solar panels and see how many homes it can power.',
    btn: 'Let the sun shine',
    dur: 4,
    snd: { w: 'sine', a: 300, b: 500, l: 2, d: 3.5, n: [392, 523] },
    vars: [
      ['A', 'Panel area', 1, 40, 1, 10, 'm²'],
      ['h', 'Sunny hours/day', 1, 12, 1, 4, 'h'],
    ],
    calc: (s) => ({ kwh: s.A * 0.2 * s.h, homes: (s.A * 0.2 * s.h) / 10 }),
    formula: (s, c) => `E = ${s.A} m² × 0.20 × ${s.h} h = ${f(c.kwh, 1)} kWh/day`,
    main: (c) => ['Energy per day', c.kwh, 'kWh'],
    read: (c) => [
      ['Daily energy', f(c.kwh, 1) + ' kWh'],
      ['Homes powered', f(c.homes, 1)],
      ['Phone charges', fm(c.kwh * 83)],
    ],
    idea: (s, c) => `20% efficient panels over ${s.A} m² for ${s.h} h produce ${f(c.kwh, 1)} kWh/day.`,
    goal: G(
      'Power one whole home (≥10 kWh/day).',
      ['Adjust panel area.', 'Adjust sunny hours.', 'Press Let the sun shine.'],
      ['Area × 0.2 × hours ≥ 10.', 'Try 20 m² and 5 h.', '20 × 0.2 × 5 = 20 kWh.'],
      (s, c) => c.kwh >= 10,
      (s, c) => `Making ${f(c.kwh, 1)} kWh. Need ≥ 10 kWh.`
    ),
    predict: Q('Double panel area. Daily energy…', ['Doubles', 'Halves', 'Same'], 0, 'Catches twice as much sunlight.'),
    quiz: [
      Q('Solar panels convert…', ['Sunlight to electricity', 'Wind to electricity', 'Heat to gas'], 0, 'Photovoltaic effect.'),
      Q('On cloudy days output is…', ['Lower', 'Higher', 'Same'], 0, 'Less irradiance reaches panel.'),
    ],
    draw(x, s, c, k) {
      const fill = k.p * Math.min(1, c.kwh / 40);
      T(x, '☀️', 70, 70, k.ink, 56, 'center');
      if (k.active) {
        for (let i = 0; i < 6; i++) {
          const p = (k.runClock * 0.6 + i / 6) % 1;
          x.fillStyle = k.am;
          x.beginPath();
          x.arc(110 + p * 130, 80 + p * 110, 5, 0, 2 * P);
          x.fill();
        }
      }
      x.save();
      x.translate(250, 230);
      x.rotate(-0.3);
      x.fillStyle = k.ac;
      x.fillRect(-70, -8, 140, 16);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(-70, -8, 140, 16);
      x.restore();
      T(x, s.A + ' m² panels', 250, 270, k.ink, 13, 'center', 'bold ');
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(400, 70, 60, 150);
      x.fillStyle = k.ok;
      x.fillRect(400, 220 - 150 * fill, 60, 150 * fill);
      T(x, 'Battery', 430, 60, k.ink, 12, 'center', 'bold ');
      T(x, f(c.kwh * k.p, 1) + ' kWh', 430, 246, k.ink, 14, 'center', 'bold ');
      for (let i = 0; i < 8; i++) {
        x.globalAlpha = i < Math.min(8, c.homes * k.p + 0.001) ? 1 : 0.2;
        T(x, '🏠', 480 + (i % 4) * 38, 110 + Math.floor(i / 4) * 44, k.ink, 30, 'center');
      }
      x.globalAlpha = 1;
      T(x, f(c.homes, 1) + ' homes powered', 480, 196, k.ink, 14, 'left', 'bold ');
    },
  },
  {
    id: 'pixel',
    topic: 'Technology',
    lvl: 'Beginner',
    name: 'Pixels and pictures',
    blurb: 'Every picture on a screen is a grid of tiny coloured squares.',
    btn: 'Zoom into pixels',
    dur: 4.5,
    snd: { w: 'square', a: 600, b: 900, l: 12, p: 10, d: 3, n: [659, 784] },
    vars: [['b', 'Pixel block size', 1, 16, 1, 2, '']],
    calc: (s) => ({ n: Math.ceil(48 / s.b) ** 2 }),
    main: (c) => ['Pixels', c.n, ''],
    read: (c) => [
      ['Pixels', fm(c.n)],
      ['Bytes (3/pixel)', fm(c.n * 3)],
    ],
    idea: (s, c) => `With block size ${s.b}, this 48×48 grid uses ${fm(c.n)} pixels (${fm(c.n * 3)} RGB bytes).`,
    goal: G(
      'Make a picture with fewer than 100 pixels.',
      ['Increase block size.', 'Watch smiley become blocky.', 'Stop below 100 pixels.'],
      ['Pixels = (48 ÷ block)².', 'Try block size ≥ 5.', 'Try 6.'],
      (s, c) => c.n < 100,
      (s, c) => `${fm(c.n)} pixels. Need < 100.`
    ),
    predict: Q('Bigger pixel blocks mean…', ['Fewer pixels & less detail', 'More pixels', 'Brighter colours'], 0, 'Coarser sampling.'),
    quiz: [
      Q('A pixel is…', ['Smallest dot of a digital image', 'A lens', 'A colour name'], 0, 'Picture element.'),
      Q('1000×1000 image has…', ['1,000,000 pixels', '2,000 pixels', '10,000 pixels'], 0, '1000 × 1000 = 1 MP.'),
    ],
    draw(x, s, c, k) {
      const b = k.t0 == null ? s.b : Math.max(s.b, 16 - Math.floor(k.p * (16 - s.b)));
      const N = 48, u = 6, ox = 20, oy = 34;
      const col = (px: number, py: number) => {
        const dx = px - 24, dy = py - 24, d = Math.hypot(dx, dy);
        if (d > 22) return [255, 243, 196];
        if (Math.hypot(px - 16, py - 18) < 3.5 || Math.hypot(px - 32, py - 18) < 3.5) return [40, 40, 60];
        if (py > 28 && Math.abs(d - 13) < 2.2 && dy > 3) return [40, 40, 60];
        return [255, 205, 60];
      };
      const blk = (bx: number, by: number) => {
        let r = 0, g = 0, l = 0, n = 0;
        for (let yy = by; yy < Math.min(N, by + b); yy++) {
          for (let xx = bx; xx < Math.min(N, bx + b); xx++) {
            const q = col(xx, yy);
            r += q[0];
            g += q[1];
            l += q[2];
            n++;
          }
        }
        return [Math.round(r / n), Math.round(g / n), Math.round(l / n)];
      };
      const cols = Math.ceil(N / b), tot = cols * cols;
      for (let by = 0; by < N; by += b) {
        for (let bx = 0; bx < N; bx += b) {
          x.fillStyle = `rgb(${blk(bx, by).join(',')})`;
          x.fillRect(ox + bx * u, oy + by * u, (Math.min(N, bx + b) - bx) * u, (Math.min(N, by + b) - by) * u);
          if (b >= 3) {
            x.strokeStyle = 'rgba(0,0,0,.18)';
            x.lineWidth = 1;
            x.strokeRect(ox + bx * u, oy + by * u, b * u, b * u);
          }
        }
      }
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(ox, oy, N * u, N * u);
      T(x, fm(tot) + ' pixels', 340, 70, k.ink, 30, 'left', 'bold ');
      T(x, k.t0 == null ? 'Press Zoom into pixels to sharpen & scan.' : k.done ? 'Scan complete ✓' : 'Sharpening grid…', 340, 120, k.ink, 14, 'left', 'bold ');
    },
  },
  {
    id: 'water',
    topic: 'Geography',
    lvl: 'Beginner',
    name: 'The water cycle',
    blurb: 'Follow water from sea to clouds, down as rain, and back to the sea.',
    btn: 'Start the cycle',
    dur: 5,
    snd: { w: 'sine', a: 250, b: 350, l: 6, d: 4.5, n: [330, 392, 494] },
    vars: [['sun', 'Sunshine', 1, 10, 1, 5, '']],
    calc: (s) => ({ ev: s.sun * 10, per: Math.round(40 / s.sun) }),
    main: (c) => ['Evaporation', c.ev, 'units'],
    read: (c) => [
      ['Evaporation speed', c.ev + ' units'],
      ['Loop time', c.per + ' s'],
    ],
    idea: (s) => `Sunshine (${s.sun}) drives evaporation from sea → condensation in clouds → precipitation over mountains → river collection.`,
    goal: G(
      'Speed up cycle with sunshine ≥ 8.',
      ['Raise sunshine.', 'Press Start the cycle.', 'Watch droplets speed up.'],
      ['Try 8, 9, or 10.', 'More heat evaporates faster.', 'Set sun ≥ 8.'],
      (s) => s.sun >= 8,
      (s) => `Sunshine is ${s.sun}. Raise to ≥ 8.`
    ),
    predict: Q('More sunshine makes evaporation…', ['Faster', 'Slower', 'Same'], 0, 'Heat energizes water molecules.'),
    quiz: [
      Q('Clouds form when vapour…', ['Cools and condenses', 'Boils', 'Turns to rock'], 0, 'Condensation.'),
      Q('Rain is…', ['Precipitation', 'Evaporation', 'Condensation only'], 0, 'Water falling back to land/sea.'),
    ],
    draw(x, s, c, k) {
      const sp = s.sun / 10, t = k.runClock;
      const tri = (u: number) => {
        u = ((u % 2) + 2) % 2;
        return u < 1 ? u : 2 - u;
      };
      x.fillStyle = k.ac;
      x.globalAlpha = 0.3;
      x.fillRect(20, 270, 300, 60);
      x.globalAlpha = 1;
      x.fillStyle = k.ok;
      x.beginPath();
      x.moveTo(330, 330);
      x.lineTo(450, 150);
      x.lineTo(600, 330);
      x.closePath();
      x.fill();
      T(x, 'Sea', 60, 305, k.ink, 13, 'left', 'bold ');
      T(x, 'Mountain', 450, 310, k.sf, 13, 'center', 'bold ');
      T(x, '☀️', 60, 60, k.ink, 44, 'center');
      if (k.t0 != null) {
        for (let i = 0; i < 12; i++) {
          const p = (t * 0.25 * (0.4 + sp) + i / 12) % 1;
          x.fillStyle = k.am;
          x.globalAlpha = 1 - p * 0.4;
          x.beginPath();
          x.arc(40 + i * 24 + tri(p * 3 + i) * 8, 270 - p * 170, 4, 0, 2 * P);
          x.fill();
        }
        x.globalAlpha = 1;
        for (let i = 0; i < 14; i++) {
          const p = (t * 0.3 * (0.4 + sp) + i / 14) % 1;
          x.fillStyle = k.ac;
          x.beginPath();
          x.arc(380 + i * 14 + p * 30, 120 + p * 160, 4, 0, 2 * P);
          x.fill();
        }
      }
      T(x, '☁️', 220, 90, k.ink, 70, 'center');
      T(x, '☁️', 290, 80, k.ink, 60, 'center');
      x.strokeStyle = k.ac;
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(470, 200);
      x.lineTo(400, 296);
      x.lineTo(330, 300);
      x.stroke();
      T(x, k.t0 == null ? 'Press Start the cycle to follow evaporation and rain.' : '1 Evaporation → 2 Condensation → 3 Rain → 4 River', 20, 334, k.mu, 12);
    },
  },
  {
    id: 'static',
    topic: 'Electricity',
    lvl: 'Beginner',
    name: 'Static electricity: the balloon',
    blurb: 'Rub a balloon on your hair and see how it pulls paper bits toward it.',
    btn: 'Bring it close',
    dur: 3,
    snd: { w: 'sawtooth', a: 200, b: 900, l: 30, d: 2.5, n: [659, 523] },
    vars: [
      ['r', 'Rubs on hair', 0, 20, 1, 5, ''],
      ['d', 'Distance', 1, 10, 0.5, 4, 'cm'],
    ],
    calc: (s) => {
      const fo = (s.r / (s.d * s.d)) * 10;
      return { fo, lift: Math.min(10, Math.floor(fo / 0.6)) };
    },
    main: (c) => ['Paper lifted', c.lift, ''],
    read: (c) => [
      ['Electric pull', f(c.fo, 1)],
      ['Paper lifted', c.lift + ' of 10'],
    ],
    idea: (s, c) => `Electrostatic force scales as charge ÷ distance². ${s.r} rubs at ${s.d} cm lift ${c.lift} of 10 paper bits.`,
    goal: G(
      'Lift all 10 paper bits.',
      ['Rub balloon more.', 'Move closer.', 'Press Bring it close.'],
      ['Try 20 rubs at 5 cm.', 'Need pull ≥ 6.', 'Inverse-square distance effect.'],
      (s, c) => c.lift >= 10,
      (s, c) => `Only ${c.lift} bits lifted. Rub more or reduce distance.`
    ),
    predict: Q('Move balloon twice as close. Pull becomes…', ['4× stronger', '2× stronger', 'Weaker'], 0, '1 ÷ d².'),
    quiz: [
      Q('Rubbing balloon transfers…', ['Electrons', 'Protons', 'Neutrons'], 0, 'Outer electrons move.'),
      Q('Charged balloon sticks to neutral wall by…', ['Inducing charge shift in wall', 'Glue', 'Gravity'], 0, 'Electrostatic polarization.'),
    ],
    draw(x, s, c, k) {
      const rise = k.t0 == null ? 0 : k.p, bx = 400 - s.d * 28 - 40;
      x.fillStyle = k.gr;
      x.fillRect(20, 270, 600, 14);
      x.fillStyle = k.no;
      x.beginPath();
      x.ellipse(bx, 150, 42, 52, 0, 0, 2 * P);
      x.fill();
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.stroke();
      for (let i = 0; i < 10; i++) {
        const up = i < c.lift ? rise * 110 : 0;
        x.fillStyle = k.am;
        x.fillRect(380 + i * 22, 262 - up, 16, 6);
        x.strokeStyle = k.ink;
        x.lineWidth = 1.5;
        x.strokeRect(380 + i * 22, 262 - up, 16, 6);
      }
      T(x, `Charge: ${s.r} negative charges · Distance: ${s.d} cm`, 20, 34, k.ink, 15, 'left', 'bold ');
    },
  },
  {
    id: 'photo',
    topic: 'Biology',
    lvl: 'Beginner',
    name: 'Photosynthesis: the limiting factor',
    blurb: 'A leaf needs light and carbon dioxide. See which one holds it back.',
    btn: 'Start the leaf',
    dur: 5,
    snd: { w: 'sine', a: 300, b: 600, l: 7, d: 4.5, n: [392, 494] },
    vars: [
      ['l', 'Light intensity', 0, 10, 1, 6, ''],
      ['co', 'Carbon dioxide', 0, 10, 1, 3, ''],
    ],
    calc: (s) => ({
      r: Math.min(s.l, s.co),
      lim: s.l < s.co ? 'Light' : s.co < s.l ? 'Carbon dioxide' : 'Both equal',
    }),
    main: (c) => ['Photosynthesis speed', c.r * 10, '%'],
    read: (c) => [
      ['Speed', c.r * 10 + '%'],
      ['Limiting factor', c.lim],
    ],
    idea: (s, c) => `Rate equals min(Light=${s.l}, CO₂=${s.co}) → ${c.r * 10}%. ${c.lim} is the bottleneck.`,
    goal: G(
      'Reach ≥80% photosynthesis speed.',
      ['Find limiting factor.', 'Raise both light and CO₂ ≥ 8.', 'Press Start the leaf.'],
      ['min(Light, CO₂) ≥ 8.', 'Try 8 and 8.', 'Slowest factor controls rate.'],
      (s, c) => c.r >= 8,
      (s, c) => `Speed ${c.r * 10}%. ${c.lim} holds it back.`
    ),
    predict: Q('CO₂ is limiting. Adding more light makes rate…', ['No faster', 'Faster', 'Zero'], 0, 'Limiting factor caps speed.'),
    quiz: [
      Q('Photosynthesis produces…', ['Sugar and oxygen', 'CO₂ and heat', 'Nitrogen'], 0, 'Glucose + O₂.'),
      Q('Ingredient in shortest supply is the…', ['Limiting factor', 'Catalyst', 'Average'], 0, 'Sets the ceiling.'),
    ],
    draw(x, s, c, k) {
      const sp = k.t0 == null ? 0 : c.r;
      x.fillStyle = k.ok;
      x.beginPath();
      x.ellipse(250, 200, 130, 60, -0.3, 0, 2 * P);
      x.fill();
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.stroke();
      x.beginPath();
      x.moveTo(130, 226);
      x.lineTo(370, 174);
      x.stroke();
      T(x, '☀️', 60, 60, k.ink, 34 + s.l * 3, 'center');
      if (k.active) {
        for (let i = 0; i < s.l; i++) {
          const p = (k.runClock * 0.5 + i / 10) % 1;
          x.fillStyle = k.am;
          x.beginPath();
          x.arc(90 + p * 130 + i * 4, 80 + p * 90, 4, 0, 2 * P);
          x.fill();
        }
        for (let i = 0; i < s.co; i++) {
          const p = (k.runClock * 0.4 + i / 10) % 1;
          T(x, 'CO₂', 500 - p * 210, 100 + i * 10 + p * 60, k.ink, 11, 'center', 'bold ');
        }
        for (let i = 0; i < sp * 1.5; i++) {
          const p = (k.runClock * 0.45 + i / (sp * 1.5 + 0.01)) % 1;
          x.strokeStyle = k.ac;
          x.lineWidth = 2;
          x.beginPath();
          x.arc(230 + i * 12, 170 - p * 130, 5, 0, 2 * P);
          x.stroke();
        }
      }
      ([['Light', s.l], ['CO₂', s.co]] as Array<[string, number]>).forEach(([l, v], i) => {
        const y = 262 + i * 30, lim = l === 'Light' ? s.l <= s.co : s.co <= s.l;
        x.fillStyle = k.gr;
        x.fillRect(100, y, 200, 18);
        x.fillStyle = lim ? k.no : k.ok;
        x.fillRect(100, y, v * 20, 18);
        x.strokeStyle = k.ink;
        x.lineWidth = 2;
        x.strokeRect(100, y, 200, 18);
        T(x, l, 92, y + 14, k.ink, 12, 'right', 'bold ');
      });
      T(x, 'Speed: ' + c.r * 10 + '%', 420, 250, k.ink, 26, 'left', 'bold ');
      T(x, 'Limit: ' + c.lim, 420, 282, k.no, 15, 'left', 'bold ');
    },
  },
  {
    id: 'daylen',
    topic: 'Earth & Space',
    lvl: 'Intermediate',
    name: 'Day length and the seasons',
    blurb: 'Pick a place and date and see how many hours of daylight it gets.',
    btn: 'Run the day',
    dur: 5,
    snd: { w: 'sine', a: 200, b: 300, l: 0.5, d: 4.5, n: [330, 392] },
    vars: [
      ['lat', 'Latitude', -65, 65, 5, 40, '°'],
      ['day', 'Day of year', 1, 365, 1, 172, ''],
    ],
    calc(s) {
      const dec = 23.44 * Math.sin((2 * P * (s.day - 81)) / 365);
      const ch = -Math.tan((s.lat * P) / 180) * Math.tan((dec * P) / 180);
      const H = ch >= 1 ? 0 : ch <= -1 ? P : Math.acos(ch);
      return { dec, hrs: (H * 24) / P };
    },
    main: (c) => ['Daylight', c.hrs, 'h'],
    read: (c) => [
      ['Daylight', f(c.hrs, 1) + ' h'],
      ['Night', f(24 - c.hrs, 1) + ' h'],
      ['Sun declination', f(c.dec, 1) + '°'],
    ],
    idea: (s, c) => `Earth’s 23.4° axial tilt gives ${f(c.hrs, 1)} h of daylight at latitude ${s.lat}° on day ${s.day}.`,
    goal: G(
      'At 40° latitude, find ~12 hours of daylight (±0.2 h).',
      ['Set latitude to 40°.', 'Slide day of year.', 'Stop near 12 hours.'],
      ['Equinoxes have equal day and night.', 'Try day 80 or day 266.', 'Spring/autumn equinox.'],
      (s, c) => s.lat === 40 && Math.abs(c.hrs - 12) <= 0.2,
      (s, c) => (s.lat !== 40 ? 'Set latitude to 40° first.' : `${f(c.hrs, 1)} h daylight. Aim for 12 h.`)
    ),
    predict: Q('At the equator, day length all year is…', ['~12 hours', 'Extreme swings', 'Zero'], 0, 'Sun passes nearly overhead year-round.'),
    quiz: [
      Q('Seasons happen because…', ['Earth’s axis is tilted', 'Distance to Sun varies', 'Sun cools'], 0, '23.4° tilt.'),
      Q('When north has long summer days, south has…', ['Short winter days', 'Long days', 'Same'], 0, 'Opposite tilt.'),
    ],
    draw(x, s, c, k) {
      const t = k.t0 == null ? 12 : k.p * 24, half = c.hrs / 2, day = Math.abs(t - 12) <= half;
      const u = half > 0 ? (t - (12 - half)) / c.hrs : -1, cx = 320, hy = 220, R = 190;
      x.fillStyle = day ? '#9EDBFF' : '#1C2A55';
      x.globalAlpha = 0.55;
      x.fillRect(20, 30, 600, hy - 30);
      x.globalAlpha = 1;
      x.fillStyle = k.ok;
      x.fillRect(20, hy, 600, 24);
      x.strokeStyle = k.mu;
      x.lineWidth = 2;
      x.setLineDash([5, 6]);
      x.beginPath();
      x.arc(cx, hy, R, P, 2 * P);
      x.stroke();
      x.setLineDash([]);
      if (day && u >= 0 && u <= 1) T(x, '☀️', cx - R * Math.cos(P * u), hy - R * Math.sin(P * u) * Math.min(1, 0.4 + c.hrs / 24), k.ink, 36, 'center');
      else T(x, '🌙', 320, 90, k.ink, 34, 'center');
      x.fillStyle = k.gr;
      x.fillRect(20, 280, 600, 22);
      x.fillStyle = k.am;
      x.fillRect(20 + ((12 - half) / 24) * 600, 280, (c.hrs / 24) * 600, 22);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(20, 280, 600, 22);
      x.fillStyle = k.ink;
      x.fillRect(20 + (t / 24) * 600 - 2, 274, 4, 34);
      T(x, `Daylight: ${f(c.hrs, 1)} h · Night: ${f(24 - c.hrs, 1)} h · Time ${f(t, 1)} h`, 20, 26, k.ink, 15, 'left', 'bold ');
    },
  },
];
