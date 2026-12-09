import type { SimDef } from '../types/sim';
import { P, T, arrow, f, fm } from '../utils/canvasHelpers';
import { G, Q, calcHearingLimit } from '../utils/simLogic';

export const SIMS_EX_7: SimDef[] = [
  {
    id: 'balance',
    topic: 'Chemistry',
    lvl: 'Intermediate',
    name: 'Balancing equations',
    blurb: 'React hydrogen and oxygen to make water without losing or inventing a single atom.',
    btn: 'React!',
    dur: 3.5,
    snd: { w: 'sine', a: 300, b: 500, l: 6, d: 3, n: [523, 659, 784] },
    vars: [
      ['a', 'Hydrogen (H₂)', 1, 6, 1, 1, ''],
      ['b', 'Oxygen (O₂)', 1, 6, 1, 1, ''],
      ['c', 'Water (H₂O)', 1, 6, 1, 1, ''],
    ],
    calc: (s) => ({ hl: 2 * s.a, hr: 2 * s.c, ol: 2 * s.b, or: s.c, ok: 2 * s.a === 2 * s.c && 2 * s.b === s.c }),
    formula: (s, c) => `${s.a} H₂ + ${s.b} O₂ → ${s.c} H₂O (H: ${c.hl}→${c.hr}, O: ${c.ol}→${c.or})`,
    main: (c) => ['Balanced?', c.ok ? 1 : 0, ''],
    read: (c) => [
      ['H atoms', `left ${c.hl} · right ${c.hr}`],
      ['O atoms', `left ${c.ol} · right ${c.or}`],
      ['Equation', c.ok ? 'Balanced ✓' : 'Unbalanced'],
    ],
    idea: (s, c) => `Reactions conserve atoms. Here H is ${c.hl}→${c.hr} and O is ${c.ol}→${c.or}. ${c.ok ? 'Every atom matches!' : 'Adjust coefficients until both match.'}`,
    goal: G(
      'Balance the reaction.',
      ['Count H and O on each side.', 'Adjust coefficients to match.', 'Press React! to animate molecules.'],
      ['One O₂ provides 2 O atoms.', 'Each H₂O needs 1 O atom.', 'Try 2 H₂ + 1 O₂ → 2 H₂O.'],
      (s, c) => c.ok,
      (s, c) => `H: ${c.hl}→${c.hr}, O: ${c.ol}→${c.or}. Balance both.`
    ),
    predict: Q('In a balanced equation, atom counts on left vs right are…', ['Equal', 'Double', 'Zero'], 0, 'Conservation of mass.'),
    quiz: [
      Q('Why must chemical equations balance?', ['Atoms are conserved', 'Symmetry', 'Weight gain'], 0, 'Mass conservation.'),
      Q('In 2H₂ + O₂ → 2H₂O, how many H atoms per side?', ['4', '2', '1'], 0, '2 × 2 = 4.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0 : k.p;
      const at = (px: number, py: number, r: number, col: string, dashed = false) => {
        x.save();
        if (dashed) x.setLineDash([3, 3]);
        x.fillStyle = dashed ? 'transparent' : col;
        x.beginPath();
        x.arc(px, py, r, 0, 2 * P);
        if (!dashed) x.fill();
        x.strokeStyle = k.ink;
        x.lineWidth = 1.6;
        x.stroke();
        x.restore();
      };
      const H2 = (px: number, py: number, gap = 8) => {
        at(px - gap, py, 8, k.sf);
        at(px + gap, py, 8, k.sf);
      };
      const O2 = (px: number, py: number, gap = 11) => {
        at(px - gap, py, 12, k.no);
        at(px + gap, py, 12, k.no);
      };
      const H2O = (px: number, py: number, alpha = 1) => {
        x.save();
        x.globalAlpha = alpha;
        at(px, py, 12, k.no);
        at(px - 12, py + 12, 7, k.sf);
        at(px + 12, py + 12, 7, k.sf);
        x.restore();
      };

      T(x, 'Reactants', 130, 28, k.ink, 14, 'center', 'bold ');
      T(x, 'Chamber', 320, 28, k.mu, 13, 'center', 'bold ');
      T(x, 'Products', 510, 28, k.ink, 14, 'center', 'bold ');

      if (p < 0.35) {
        // Phase 1: reactants slide toward reaction chamber
        const t = p / 0.35;
        for (let i = 0; i < s.a; i++) H2(54 + (i % 3) * 48 + t * 140, 70 + Math.floor(i / 3) * 36);
        for (let i = 0; i < s.b; i++) O2(54 + (i % 3) * 56 + t * 140, 196 + Math.floor(i / 3) * 42);
        if (k.t0 == null) {
          for (let i = 0; i < s.c; i++) H2O(435 + (i % 3) * 58, 90 + Math.floor(i / 3) * 56, 0.25);
        }
      } else if (p < 0.7) {
        // Phase 2: bonds break into glowing reacting atoms in chamber
        const t = (p - 0.35) / 0.35;
        const spread = Math.sin(t * P) * 16;
        for (let i = 0; i < c.hl; i++) {
          const ang = (2 * P * i) / Math.max(1, c.hl) + t * 2;
          at(310 + Math.cos(ang) * (35 + spread), 120 + Math.sin(ang) * 28, 8, k.sf);
        }
        for (let i = 0; i < c.ol; i++) {
          const ang = (2 * P * i) / Math.max(1, c.ol) - t * 2;
          at(320 + Math.cos(ang) * (28 + spread), 195 + Math.sin(ang) * 24, 12, k.no);
        }
        T(x, 'Breaking bonds & rearranging…', 320, 260, k.am, 13, 'center', 'bold ');
      } else {
        // Phase 3: products emerge cleanly; show exact leftover/missing atoms if unbalanced
        const t = Math.min(1, (p - 0.7) / 0.3);
        const formed = Math.min(s.c, Math.floor(c.hl / 2), c.ol);
        for (let i = 0; i < s.c; i++) {
          const px = 425 + (i % 3) * 60 - (1 - t) * 90;
          const py = 85 + Math.floor(i / 3) * 58;
          if (i < formed) {
            H2O(px, py, 1);
          } else {
            // Missing atoms ghost outline for unformed target H2O
            at(px, py, 12, k.no, true);
            at(px - 12, py + 12, 7, k.sf, true);
            at(px + 12, py + 12, 7, k.sf, true);
          }
        }
        const remH = Math.max(0, c.hl - formed * 2);
        const remO = Math.max(0, c.ol - formed);
        if (remH > 0 || remO > 0) {
          T(x, 'Leftover:', 355, 224, k.no, 12, 'left', 'bold ');
          for (let i = 0; i < Math.min(remH, 8); i++) at(370 + i * 20, 246, 7, k.sf);
          for (let i = 0; i < Math.min(remO, 6); i++) at(370 + i * 26, 274, 11, k.no);
        }
      }

      arrow(x, 220, 150, 270, 150, k.ink, 3);
      T(x, `H atoms: ${c.hl} → ${c.hr}`, 20, 304, c.hl === c.hr ? k.ok : k.no, 14, 'left', 'bold ');
      T(x, `O atoms: ${c.ol} → ${c.or}`, 20, 326, c.ol === c.or ? k.ok : k.no, 14, 'left', 'bold ');
      T(x, k.t0 == null ? 'Press React! to animate reaction.' : c.ok ? 'Balanced reaction ✓' : 'Unbalanced: mismatched atoms shown.', 240, 326, c.ok ? k.ok : k.no, 14, 'left', 'bold ');
    },
  },
  {
    id: 'collide',
    topic: 'Mechanics',
    lvl: 'Intermediate',
    name: 'Collisions and momentum',
    blurb: 'Crash one cart into another at rest and see where momentum goes.',
    btn: 'Crash!',
    dur: 4,
    snd: { w: 'sawtooth', a: 90, b: 200, l: 6, d: 3, n: [220, 294] },
    vars: [
      ['m1', 'Cart 1 mass', 1, 10, 1, 4, 'kg'],
      ['v1', 'Cart 1 speed', 1, 10, 1, 5, 'm/s'],
      ['m2', 'Cart 2 mass', 1, 10, 1, 2, 'kg'],
    ],
    calc: (s) => ({ u1: ((s.m1 - s.m2) / (s.m1 + s.m2)) * s.v1, u2: ((2 * s.m1) / (s.m1 + s.m2)) * s.v1, p0: s.m1 * s.v1 }),
    formula: (s, c) => `p₀ = ${s.m1}×${s.v1} = ${c.p0} kg·m/s → v₁'=${f(c.u1, 1)}, v₂'=${f(c.u2, 1)}`,
    main: (c) => ['Cart 2 speed after', c.u2, 'm/s'],
    read: (c) => [
      ['Cart 1 after', f(c.u1, 1) + ' m/s'],
      ['Cart 2 after', f(c.u2, 1) + ' m/s'],
      ['Momentum', f(c.p0, 0) + ' kg·m/s'],
    ],
    idea: (s, c) => `Elastic collision conserves momentum (${c.p0} kg·m/s) and kinetic energy: Cart 1→${f(c.u1, 1)} m/s, Cart 2→${f(c.u2, 1)} m/s.`,
    goal: G(
      'Make cart 1 stop dead after impact.',
      ['Make cart masses equal.', 'Press Crash!'],
      ['Equal masses swap speeds.', 'Set both masses equal, e.g. 4 kg.', 'm1 = m2.'],
      (s) => s.m1 === s.m2,
      (s, c) => `Cart 1 moves at ${f(c.u1, 1)} m/s after. Equalize masses.`
    ),
    predict: Q('Equal-mass elastic hit (second at rest). Cart 1…', ['Stops dead', 'Bounces back', 'Keeps going'], 0, 'Velocities exchange.'),
    quiz: [
      Q('Momentum equals…', ['Mass × velocity', 'Mass + velocity', 'Force'], 0, 'p = m·v.'),
      Q('Total momentum in isolated crash…', ['Stays constant', 'Is lost', 'Doubles'], 0, 'Conserved.'),
    ],
    draw(x, s, c, k) {
      const y = 230, w1 = 30 + s.m1 * 6, w2 = 30 + s.m2 * 6, x20 = 360, sp = 26;
      const tc = (x20 - w1 - 40) / (s.v1 * sp), el = k.runClock;
      let x1 = 40, x2 = x20;
      if (k.t0 != null) {
        if (el < tc) x1 = 40 + s.v1 * sp * el;
        else {
          const d = el - tc;
          x1 = x20 - w1 + c.u1 * sp * d;
          x2 = x20 + c.u2 * sp * d;
        }
      }
      x.fillStyle = k.gr;
      x.fillRect(20, y + 30, 600, 10);
      ([[x1, w1, s.m1, k.ac], [x2, w2, s.m2, k.am]] as Array<[number, number, number, string]>).forEach(([px, w, m, col]) => {
        x.fillStyle = col;
        x.fillRect(px, y - 30, w, 56);
        x.strokeStyle = k.ink;
        x.lineWidth = 2;
        x.strokeRect(px, y - 30, w, 56);
        T(x, m + ' kg', px + w / 2, y, k.ink, 13, 'center', 'bold ');
        x.fillStyle = k.ink;
        [8, w - 8].forEach((o) => {
          x.beginPath();
          x.arc(px + o, y + 30, 7, 0, 2 * P);
          x.fill();
        });
      });
      T(x, `After: Cart 1 ${f(c.u1, 1)} m/s · Cart 2 ${f(c.u2, 1)} m/s`, 20, 44, k.ink, 15, 'left', 'bold ');
    },
  },
  {
    id: 'rle',
    txt: 'Type letters, like AAAABBBCCD',
    init: { msg: 'AAAABBBCCD' },
    topic: 'Computer science',
    lvl: 'Beginner',
    name: 'Compression: run-length encoding',
    blurb: 'Squash repeated letters into short codes, the idea behind zip files and images.',
    btn: 'Compress it',
    dur: 3.5,
    snd: { w: 'square', a: 400, b: 250, l: 8, p: 6, d: 3.5, n: [523, 392] },
    vars: [],
    calc(s) {
      const raw = String(s.text ?? s.msg ?? '');
      const M = raw.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 24) || 'A';
      const g: Array<[string, number]> = [];
      for (const ch of M) {
        if (g.length && g[g.length - 1][0] === ch) g[g.length - 1][1]++;
        else g.push([ch, 1]);
      }
      const e = g.map((q) => q[1] + q[0]).join('');
      return { M, g, e, sv: Math.round((1 - e.length / M.length) * 100) };
    },
    main: (c) => ['Space saved', c.sv, '%'],
    read: (c) => [
      ['Original', c.M.length + ' chars'],
      ['Compressed', `${c.e} (${c.e.length} chars)`],
      ['Saved', c.sv + '%'],
    ],
    idea: (s, c) => `RLE shrinks "${c.M}" (${c.M.length} chars) to "${c.e}" (${c.e.length} chars), saving ${c.sv}%.`,
    goal: G(
      'Compress ≥12 letters down to ≤4 characters.',
      ['Edit text box.', 'Use a long identical run.', 'Press Compress it.'],
      ['Try AAAAAAAAAAAA.', '12 A’s → 12A (3 chars).', 'Avoid mixed letters.'],
      (s, c) => c.M.length >= 12 && c.e.length <= 4,
      (s, c) => `${c.M.length} chars → ${c.e.length}. Use fewer unique runs.`
    ),
    predict: Q('RLE works best on…', ['Long identical runs', 'All unique letters', 'Random noise'], 0, 'Count+symbol collapses runs.'),
    quiz: [
      Q('AAAABB encodes to…', ['4A2B', 'A4B2', '6AB'], 0, 'Count before symbol.'),
      Q('Zip and PNG use…', ['Data compression', 'Deletion', 'Blurring'], 0, 'Redundant patterns encoded compactly.'),
    ],
    draw(x, s, c, k) {
      const totalGroups = c.g.length;
      const rev = k.t0 == null ? totalGroups : Math.min(totalGroups, Math.floor(k.p * totalGroups) + 1);
      const w = Math.min(34, 600 / Math.max(1, c.M.length));
      T(x, 'Original typed runs: ' + c.M.length + ' chars', 20, 30, k.ink, 14, 'left', 'bold ');
      let pos = 0;
      const groupPalette = ['#93C5FD', '#FDBA74', '#86EFAC', '#F9A8D4'];
      c.g.forEach(([ch, n]: [string, number], gi: number) => {
        const on = gi < rev;
        const activeGrp = gi === rev - 1 && k.active;
        const col = groupPalette[gi % 4];
        for (let j = 0; j < n; j++) {
          const px = 20 + (pos + j) * w;
          x.fillStyle = on ? col : k.gr;
          x.beginPath();
          x.roundRect(px, 46, Math.max(10, w - 2), 38, 5);
          x.fill();
          x.strokeStyle = activeGrp ? k.ac : k.ink;
          x.lineWidth = activeGrp ? 2.2 : 1.3;
          x.stroke();
          T(x, ch, px + Math.max(10, w - 2) / 2, 71, '#0F172A', Math.min(18, Math.max(10, w - 6)), 'center', 'bold ');
        }
        const midX = 20 + (pos + n / 2) * w;
        if (on) {
          x.strokeStyle = k.ac;
          x.lineWidth = 2;
          x.beginPath();
          x.moveTo(20 + pos * w + 2, 92);
          x.lineTo(20 + (pos + n) * w - 4, 92);
          x.moveTo(midX, 92);
          x.lineTo(midX, 112);
          x.stroke();
          T(x, n + ch, midX, 134, k.ink, 20, 'center', 'bold ');
        }
        pos += n;
      });
      if (k.t0 != null) {
        const scanX = 20 + k.p * (pos * w);
        x.strokeStyle = k.ac;
        x.lineWidth = 2.5;
        x.beginPath();
        x.moveTo(scanX, 40);
        x.lineTo(scanX, 94);
        x.stroke();
      }
      T(
        x,
        'Compressed: ' + c.g.slice(0, rev).map((q: [string, number]) => q[1] + q[0]).join(''),
        20,
        204,
        k.ink,
        22,
        'left',
        'bold '
      );
      T(
        x,
        rev >= totalGroups ? `Space saved: ${c.sv}% (${c.M.length} → ${c.e.length} chars)` : `Compressing run ${rev} of ${totalGroups}…`,
        20,
        244,
        k.ok,
        16,
        'left',
        'bold '
      );
    },
  },
  {
    id: 'quake',
    topic: 'Geography',
    lvl: 'Intermediate',
    name: 'Earthquake waves',
    blurb: 'P and S shock waves race outward. Their arrival gap reveals distance.',
    btn: 'Shake the Earth',
    dur: 4.5,
    snd: { w: 'sawtooth', a: 50, b: 90, l: 9, d: 4, n: [196, 262] },
    vars: [['d', 'Quake distance', 50, 2000, 50, 600, 'km']],
    calc: (s) => ({ tp: s.d / 6, ts: s.d / 3.5, lag: s.d / 3.5 - s.d / 6 }),
    formula: (s, c) => `Δt = ${s.d}/3.5 − ${s.d}/6 = ${f(c.lag, 0)} s`,
    main: (c) => ['S–P wave gap', c.lag, 's'],
    read: (c) => [
      ['P wave arrival', f(c.tp, 0) + ' s'],
      ['S wave arrival', f(c.ts, 0) + ' s'],
      ['Gap', f(c.lag, 0) + ' s'],
    ],
    idea: (s, c) => `Fast P waves (6 km/s) arrive at ${f(c.tp, 0)} s; slower S waves (3.5 km/s) at ${f(c.ts, 0)} s — gap ${f(c.lag, 0)} s reveals distance.`,
    goal: G(
      'Find distance where S−P gap is 60 s (±3 s).',
      ['Adjust distance.', 'Watch Gap readout.', 'Press Shake the Earth.'],
      ['Try ~500 km.', '504 km gives 60 s exactly.', 'Gap = d × (1/3.5 − 1/6).'],
      (s, c) => Math.abs(c.lag - 60) <= 3,
      (s, c) => `Gap is ${f(c.lag, 0)} s. Target 60 s.`
    ),
    predict: Q('Which wave arrives first?', ['P wave', 'S wave', 'Simultaneous'], 0, 'Primary (compression) waves are faster.'),
    quiz: [
      Q('P–S arrival gap reveals…', ['Epicenter distance', 'Quake colour', 'Time of day'], 0, 'Proportional to distance.'),
      Q('S waves travel…', ['Slower than P waves', 'Faster', 'Same'], 0, '3.5 km/s vs 6 km/s.'),
    ],
    draw(x, s, c, k) {
      const tmax = c.ts + 40, t = k.t0 == null ? 0 : k.p * tmax, sc = 0.28, ex = 40, ey = 100, sx = ex + s.d * sc * 0.28;
      x.fillStyle = k.gr;
      x.fillRect(20, 50, 600, 100);
      ([[6, k.ac], [3.5, k.no]] as Array<[number, string]>).forEach(([v, col]) => {
        const r = v * t * sc * 0.28;
        if (r > 0) {
          x.strokeStyle = col;
          x.lineWidth = 3;
          x.beginPath();
          x.arc(ex, ey, Math.min(r, 600), -1.2, 1.2);
          x.stroke();
        }
      });
      T(x, '💥', ex, ey + 10, k.ink, 30, 'center');
      T(x, '📍', sx, ey + 10, k.ink, 26, 'center');
      T(x, s.d + ' km', (ex + sx) / 2, ey - 10, k.ink, 12, 'center', 'bold ');
      const gx = 40, gw = 560, gy = 250, tx = (q: number) => gx + (q / tmax) * gw;
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(gx, gy);
      x.lineTo(gx + gw, gy);
      x.stroke();
      x.strokeStyle = k.ac;
      x.lineWidth = 2;
      x.beginPath();
      for (let px = 0; px <= Math.min(gw, (t / tmax) * gw); px += 2) {
        const tt = (px / gw) * tmax;
        const a = tt < c.tp ? 2 : tt < c.ts ? 10 * Math.exp(-(tt - c.tp) / 200) : 45 * Math.exp(-(tt - c.ts) / 60);
        px ? x.lineTo(gx + px, gy + Math.sin(tt * 1.7) * a) : x.moveTo(gx, gy);
      }
      x.stroke();
      T(x, 'P wave', tx(c.tp), gy - 62, k.ac, 12, 'center', 'bold ');
      T(x, 'S wave', tx(c.ts), gy - 78, k.no, 12, 'center', 'bold ');
      T(x, 'Seismograph time: ' + f(t, 0) + ' s', 20, 334, k.mu, 12);
    },
  },
  {
    id: 'dna',
    txt: 'Type DNA letters (A, T, G, C)',
    init: { msg: 'ATGCCA' },
    topic: 'Biology',
    lvl: 'Beginner',
    name: 'DNA base pairs',
    blurb: 'Type a strand of DNA and watch complementary pairing and mRNA transcription.',
    btn: 'Copy the strand',
    dur: 3.5,
    snd: { w: 'triangle', a: 330, b: 440, l: 5, p: 3, d: 3.5, n: [392, 494] },
    vars: [],
    calc(s) {
      const raw = String(s.text ?? s.msg ?? '');
      const M = [...raw.toUpperCase()].filter((ch) => 'ATGC'.includes(ch)).slice(0, 12).join('') || 'ATG';
      const cp: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G' };
      const rn: Record<string, string> = { A: 'U', T: 'A', G: 'C', C: 'G' };
      return { M, pair: [...M].map((b) => cp[b]).join(''), rna: [...M].map((b) => rn[b]).join('') };
    },
    main: (c) => ['Bases', c.M.length, ''],
    read: (c) => [
      ['Template DNA', c.M],
      ['Complementary DNA', c.pair],
      ['RNA copy', c.rna],
    ],
    idea: (s, c) => `A pairs with T, G with C (${c.M} → ${c.pair}). RNA substitutes U for T (${c.rna}).`,
    goal: G(
      'Enter a DNA strand with ≥8 bases.',
      ['Edit text box.', 'Use A, T, G, C.', 'Press Copy the strand.'],
      ['Try ATGCATGC.', 'Only A/T/G/C kept.', '8–12 bases.'],
      (s, c) => c.M.length >= 8,
      (s, c) => `${c.M.length} bases entered. Need ≥ 8.`
    ),
    predict: Q('In DNA, A always pairs with…', ['T', 'G', 'C'], 0, 'Adenine–Thymine.'),
    quiz: [
      Q('The four DNA bases are…', ['A, T, G, C', 'A, B, C, D', '1, 2, 3, 4'], 0, 'Adenine, thymine, guanine, cytosine.'),
      Q('G always pairs with…', ['C', 'A', 'T'], 0, 'Guanine–Cytosine.'),
    ],
    draw(x, s, c, k) {
      const rev = k.t0 == null ? c.M.length : Math.min(c.M.length, Math.floor(k.p * c.M.length) + 1);
      const col: Record<string, string> = { A: k.ok, T: k.no, G: k.am, C: k.ac };
      const w = Math.min(52, 600 / Math.max(1, c.M.length));
      T(x, `Template DNA (${c.M})`, 20, 34, k.ink, 13, 'left', 'bold ');
      T(x, 'Complementary DNA pair (A↔T, G↔C)', 20, 184, k.ink, 13, 'left', 'bold ');
      T(x, 'mRNA Transcript (U replaces T)', 20, 260, k.ink, 13, 'left', 'bold ');
      [...c.M].forEach((b: string, i: number) => {
        const px = 20 + i * w;
        const on = i < rev;
        const activeBase = i === rev - 1 && k.active;
        const boxW = Math.max(22, w - 5);
        x.fillStyle = col[b];
        x.beginPath();
        x.roundRect(px, 46, boxW, 42, 6);
        x.fill();
        x.strokeStyle = activeBase ? k.ink : k.ln;
        x.lineWidth = activeBase ? 2.5 : 1.5;
        x.stroke();
        T(x, b, px + boxW / 2, 74, '#ffffff', Math.min(22, boxW - 4), 'center', 'bold ');

        // Hydrogen bond ladder rungs
        x.strokeStyle = on ? k.ink : k.gr;
        x.lineWidth = on ? 2.5 : 1.5;
        const bonds = b === 'G' || b === 'C' ? 3 : 2;
        for (let r = 0; r < bonds; r++) {
          const rx = px + boxW / 2 + (r - (bonds - 1) / 2) * 5;
          x.beginPath();
          x.moveTo(rx, 90);
          x.lineTo(rx, 122);
          x.stroke();
        }

        x.fillStyle = on ? col[c.pair[i]] : k.gr;
        x.beginPath();
        x.roundRect(px, 124, boxW, 42, 6);
        x.fill();
        x.strokeStyle = activeBase ? k.ink : k.ln;
        x.stroke();
        T(x, on ? c.pair[i] : '?', px + boxW / 2, 152, on ? '#ffffff' : k.mu, Math.min(22, boxW - 4), 'center', 'bold ');

        x.fillStyle = on ? col[c.rna[i] === 'U' ? 'T' : c.rna[i]] : k.gr;
        x.beginPath();
        x.roundRect(px, 270, boxW, 38, 6);
        x.fill();
        x.stroke();
        T(x, on ? c.rna[i] : '?', px + boxW / 2, 296, on ? '#ffffff' : k.mu, Math.min(20, boxW - 4), 'center', 'bold ');
      });
    },
  },
  {
    id: 'kaleido',
    topic: 'Art & Design',
    lvl: 'Beginner',
    name: 'Symmetry and kaleidoscopes',
    blurb: 'Add mirrors and watch one simple shape turn into a snowflake or flower.',
    btn: 'Spin the pattern',
    dur: 4,
    snd: { w: 'sine', a: 300, b: 600, l: 3, d: 3.5, n: [523, 659, 784] },
    vars: [
      ['n', 'Mirror folds', 2, 16, 1, 4, ''],
      ['w', 'Wiggle', 1, 10, 1, 5, ''],
      ['hue', 'Colour', 0, 350, 10, 200, ''],
    ],
    calc: (s) => ({ ang: 360 / s.n }),
    main: (c) => ['Mirror angle', c.ang, '°'],
    read: (c) => [
      ['Mirror angle', f(c.ang, 1) + '°'],
      ['Symmetry', Math.round(360 / c.ang) + '-fold'],
    ],
    idea: (s, c) => `${s.n} radial mirror folds repeat every ${f(c.ang, 1)}°, creating geometric symmetry like snowflakes (6-fold).`,
    goal: G(
      'Create 6-fold snowflake symmetry.',
      ['Set mirror folds to 6.', 'Try wiggle 3–4.', 'Press Spin the pattern.'],
      ['Ice crystals are hexagonal.', 'n = 6.', '360° ÷ 6 = 60°.'],
      (s) => s.n === 6,
      (s) => `You have ${s.n} folds. Snowflakes use 6.`
    ),
    predict: Q('More mirror folds make patterns…', ['More intricate & circular', 'Plainer', 'Square'], 0, 'More angular repetitions.'),
    quiz: [
      Q('Lines of symmetry of a square:', ['4', '2', '1'], 0, '2 midlines + 2 diagonals.'),
      Q('Snowflakes show…', ['6-fold symmetry', '5-fold', 'None'], 0, 'Hexagonal water ice lattice.'),
    ],
    draw(x, s, c, k) {
      const cx = 320, cy = 178, rot = k.runClock * 0.6;
      x.save();
      x.translate(cx, cy);
      x.rotate(rot);
      for (let i = 0; i < s.n; i++) {
        x.save();
        x.rotate((2 * P * i) / s.n);
        for (const m of [1, -1]) {
          x.save();
          x.scale(1, m);
          x.fillStyle = `hsl(${(s.hue + i * 6) % 360},70%,${m > 0 ? '60%' : '72%'})`;
          x.globalAlpha = 0.55;
          x.beginPath();
          x.moveTo(0, 0);
          for (let j = 0; j <= 40; j++) {
            const th = (j / 40) * (P / s.n);
            const r = 70 + 45 * Math.sin(s.w * th * s.n * 1.3 + k.runClock * 0.9) + 20 * Math.cos(th * s.n * 3 + k.runClock * 0.5);
            x.lineTo(r * Math.cos(th), r * Math.sin(th));
          }
          x.closePath();
          x.fill();
          x.globalAlpha = 1;
          x.strokeStyle = k.ink;
          x.lineWidth = 1.2;
          x.stroke();
          x.restore();
        }
        x.restore();
      }
      x.restore();
      T(x, `${s.n} folds · mirrors every ${f(c.ang, 1)}°`, 20, 30, k.ink, 15, 'left', 'bold ');
    },
  },
  {
    id: 'spiral',
    topic: 'Art & Design',
    lvl: 'Intermediate',
    name: 'The golden ratio',
    blurb: 'Build Fibonacci squares and watch neighbour ratios settle on φ ≈ 1.618.',
    btn: 'Grow the squares',
    dur: 4,
    snd: { w: 'sine', a: 262, b: 523, l: 2, d: 3.5, n: [523, 659] },
    vars: [['n', 'Squares', 2, 12, 1, 5, '']],
    calc(s) {
      const F = [1, 1];
      for (let i = 2; i < 14; i++) F.push(F[i - 1] + F[i - 2]);
      return { F, r: F[s.n - 1] / F[s.n - 2] };
    },
    formula: (s, c) => `F_${s.n}/F_${s.n - 1} = ${c.F[s.n - 1]}/${c.F[s.n - 2]} = ${f(c.r, 4)}`,
    main: (c) => ['Ratio', c.r, ''],
    read: (c) => [
      ['Latest ratio', f(c.r, 4)],
      ['Golden ratio φ', '1.6180'],
    ],
    idea: (s, c) => `Fibonacci ratios approach φ = 1.6180… With ${s.n} squares, ratio = ${f(c.r, 4)}.`,
    goal: G(
      'Get ratio within 0.01 of 1.618.',
      ['Increase number of squares.', 'Watch ratio converge.', 'Press Grow the squares.'],
      ['Try ≥ 7 squares.', '8 squares gives 1.619.', 'Fibonacci sequence converges fast.'],
      (s, c) => Math.abs(c.r - 1.618034) < 0.01,
      (s, c) => `Ratio ${f(c.r, 3)}. Add more squares.`
    ),
    predict: Q('Adjacent Fibonacci ratio approaches…', ['1.618 (golden ratio)', '2', '1'], 0, 'φ = (1 + √5)/2.'),
    quiz: [
      Q('After 5 and 8 comes…', ['13', '12', '16'], 0, '5 + 8 = 13.'),
      Q('Golden ratio appears in…', ['Shells, plants & design', 'Only textbooks', 'Nowhere'], 0, 'Natural growth spirals.'),
    ],
    draw(x, s, c, k) {
      const m = k.t0 == null ? s.n : Math.max(1, Math.min(s.n, Math.round(k.p * s.n)));
      const U = { x: 0, y: 0, w: 1, h: 1 };
      const sq = [{ x: 0, y: 0, s: 1 }];
      for (let i = 1; i < s.n; i++) {
        const d = (i - 1) % 4, F = c.F[i];
        let q: { x: number; y: number; s: number };
        if (d === 0) {
          q = { x: U.x + U.w, y: U.y, s: F };
          U.w += F;
        } else if (d === 1) {
          q = { x: U.x, y: U.y - F, s: F };
          U.y -= F;
          U.h += F;
        } else if (d === 2) {
          q = { x: U.x - F, y: U.y, s: F };
          U.x -= F;
          U.w += F;
        } else {
          q = { x: U.x, y: U.y + U.h, s: F };
          U.h += F;
        }
        sq.push(q);
      }
      const sc = Math.min(340 / U.w, 270 / U.h), ox = 20 + (340 - U.w * sc) / 2 - U.x * sc, oy = 44 + (270 - U.h * sc) / 2 - U.y * sc;
      sq.slice(0, m).forEach((q, i) => {
        x.fillStyle = `hsl(${i * 40},65%,75%)`;
        x.fillRect(ox + q.x * sc, oy + q.y * sc, q.s * sc, q.s * sc);
        x.strokeStyle = k.ink;
        x.lineWidth = 2;
        x.strokeRect(ox + q.x * sc, oy + q.y * sc, q.s * sc, q.s * sc);
        if (q.s * sc > 14) T(x, c.F[i], ox + (q.x + q.s / 2) * sc, oy + (q.y + q.s / 2) * sc + 5, k.ink, Math.min(20, (q.s * sc) / 2), 'center', 'bold ');
      });
      const rr = c.F[m - 1] / (m > 1 ? c.F[m - 2] : 1);
      T(x, `${c.F[m - 1]} ÷ ${m > 1 ? c.F[m - 2] : 1} =`, 400, 100, k.ink, 16, 'left', 'bold ');
      T(x, f(rr, 4), 400, 150, k.ink, 44, 'left', 'bold ');
      T(x, 'Golden ratio: 1.6180', 400, 184, k.ok, 15, 'left', 'bold ');
    },
  },
  {
    id: 'wifi',
    topic: 'Technology',
    lvl: 'Beginner',
    name: 'Wi-Fi signal strength',
    blurb: 'Walk away from the router and add walls to see why the signal fades.',
    btn: 'Send the signal',
    dur: 3.5,
    snd: { w: 'triangle', a: 700, b: 1000, l: 12, p: 6, d: 3, n: [784, 988] },
    vars: [
      ['d', 'Distance from router', 1, 40, 1, 8, 'm'],
      ['w', 'Walls between', 0, 5, 1, 1, ''],
    ],
    calc(s) {
      const dbm = -30 - 20 * Math.log10(s.d) - 8 * s.w;
      const bars = dbm > -55 ? 4 : dbm > -65 ? 3 : dbm > -75 ? 2 : dbm > -85 ? 1 : 0;
      return { dbm, bars, mb: [0, 5, 25, 80, 200][bars] };
    },
    main: (c) => ['Signal bars', c.bars, 'of 4'],
    read: (c) => [
      ['Signal', f(c.dbm, 0) + ' dBm'],
      ['Bars', c.bars + ' of 4'],
      ['Est. speed', c.mb + ' Mbps'],
    ],
    idea: (s, c) => `Radio waves weaken by inverse-square distance and wall attenuation (~8 dB/wall): ${f(c.dbm, 0)} dBm (${c.bars} bars).`,
    goal: G(
      'Get full 4 bars of signal.',
      ['Move closer to router.', 'Remove walls.', 'Press Send the signal.'],
      ['Try 5 m with 0 walls.', 'Need > −55 dBm.', 'Walls absorb 8 dB each.'],
      (s, c) => c.bars === 4,
      (s, c) => `Only ${c.bars} bars. Reduce distance or walls.`
    ),
    predict: Q('Double distance from router. Signal…', ['Weakens', 'Strengthens', 'Same'], 0, 'Waves spread over 4× area.'),
    quiz: [
      Q('Walls make Wi-Fi…', ['Weaker', 'Stronger', 'Faster'], 0, 'Absorption/reflection.'),
      Q('Wi-Fi uses…', ['Radio waves', 'Sound waves', 'Water waves'], 0, 'Electromagnetic radiation.'),
    ],
    draw(x, s, c, k) {
      const rx = 50, px = Math.min(580, rx + s.d * 13.5);
      x.fillStyle = k.gr;
      x.fillRect(20, 50, 600, 200);
      for (let i = 1; i <= s.w; i++) {
        const wx = rx + ((px - rx) * i) / (s.w + 1);
        x.fillStyle = '#B5654A';
        x.fillRect(wx - 6, 60, 12, 180);
        x.strokeStyle = k.ink;
        x.lineWidth = 2;
        x.strokeRect(wx - 6, 60, 12, 180);
      }
      if (k.active) {
        for (let j = 0; j < 5; j++) {
          const u = (k.runClock * 0.6 + j / 5) % 1, r = u * (px - rx + 40);
          let a = 1 - u;
          for (let i = 1; i <= s.w; i++) if (rx + ((px - rx) * i) / (s.w + 1) < rx + r) a *= 0.55;
          x.globalAlpha = Math.max(0.05, a * 0.8);
          x.strokeStyle = k.ac;
          x.lineWidth = 3;
          x.beginPath();
          x.arc(rx, 150, r, -0.9, 0.9);
          x.stroke();
        }
        x.globalAlpha = 1;
      }
      T(x, '📡', rx, 160, k.ink, 36, 'center');
      T(x, '📱', px, 160, k.ink, 36, 'center');
      for (let i = 0; i < 4; i++) {
        x.fillStyle = i < c.bars ? k.ok : k.gr;
        x.fillRect(450 + i * 24, 300 - i * 14 - 10, 16, 10 + i * 14);
        x.strokeStyle = k.ink;
        x.lineWidth = 1.5;
        x.strokeRect(450 + i * 24, 300 - i * 14 - 10, 16, 10 + i * 14);
      }
      T(x, `${c.bars}/4 bars · ${c.mb} Mbps`, 20, 300, k.ink, 16, 'left', 'bold ');
    },
  },
  {
    id: 'battery',
    topic: 'Technology',
    lvl: 'Beginner',
    name: 'Phone battery life',
    blurb: 'Brightness and heavy apps drain the battery. See how long a charge lasts.',
    btn: 'Run the battery down',
    dur: 5,
    snd: { w: 'sine', a: 500, b: 250, l: 4, d: 4.5, n: [392, 330] },
    vars: [
      ['br', 'Brightness', 10, 100, 10, 60, '%'],
      ['gm', 'Heavy game', 0, 1, 1, 1, ''],
    ],
    calc(s) {
      const pw = 0.6 + (s.br / 100) * 1.4 + s.gm * 2;
      return { pw, life: 15 / pw };
    },
    formula: (s, c) => `Life = 15 Wh / ${f(c.pw, 2)} W = ${f(c.life, 1)} hours`,
    main: (c) => ['Battery life', c.life, 'h'],
    read: (c) => [
      ['Power draw', f(c.pw, 1) + ' W'],
      ['Battery lasts', f(c.life, 1) + ' h'],
    ],
    idea: (s, c) => `15 Wh ÷ ${f(c.pw, 1)} W = ${f(c.life, 1)} hours. Lower brightness or closing games cuts draw dramatically.`,
    goal: G(
      'Stretch battery life to ≥8 hours.',
      ['Lower brightness.', 'Turn off heavy game.', 'Press Run the battery down.'],
      ['Turn game slider to 0.', 'Need ≤ 1.87 W.', 'Game alone draws 2 W.'],
      (s, c) => c.life >= 8,
      (s, c) => `Lasts ${f(c.life, 1)} h. Target ≥ 8 h.`
    ),
    predict: Q('Lower brightness makes battery last…', ['Longer', 'Shorter', 'Same'], 0, 'Less power drawn.'),
    quiz: [
      Q('Battery life = capacity ÷…', ['Power draw', 'Voltage', 'Price'], 0, 'Wh ÷ W = h.'),
      Q('Highest power draw:', ['3D game', 'Standby', 'Airplane mode'], 0, 'CPU + GPU + bright screen.'),
    ],
    draw(x, s, c, k) {
      const fr = k.t0 == null ? 1 : Math.max(0, 1 - k.p);
      const hrs = (1 - fr) * c.life;
      x.strokeStyle = k.ink;
      x.lineWidth = 4;
      x.strokeRect(60, 90, 300, 150);
      x.fillStyle = k.ink;
      x.fillRect(360, 140, 16, 50);
      x.fillStyle = fr > 0.3 ? k.ok : k.no;
      x.fillRect(66, 96, 288 * fr, 138);
      T(x, Math.round(fr * 100) + '%', 210, 178, k.ink, 40, 'center', 'bold ');
      T(x, '📱', 470, 150, k.ink, 60, 'center');
      T(x, s.gm ? '🎮 game running' : 'no heavy apps', 470, 214, k.ink, 13, 'center', 'bold ');
      T(x, `Battery lasts ${f(c.life, 1)} h · Elapsed: ${f(hrs, 1)} h`, 20, 36, k.ink, 18, 'left', 'bold ');
    },
  },
  {
    id: 'sugar',
    topic: 'Nutrition',
    lvl: 'Beginner',
    name: 'Hidden sugar in drinks',
    blurb: 'Count sugar cubes hiding in drinks and compare with daily health limits.',
    btn: 'Count the cubes',
    dur: 3.5,
    snd: { w: 'triangle', a: 500, b: 300, l: 4, p: 2, d: 3.5, n: [330, 392] },
    vars: [
      ['ml', 'Drink size', 100, 1000, 50, 330, 'ml'],
      ['sg', 'Sugar/100 ml', 0, 15, 0.5, 10.5, 'g'],
    ],
    calc(s) {
      const g = (s.ml / 100) * s.sg;
      return { g, cubes: g / 4, pct: (g / 25) * 100 };
    },
    main: (c) => ['Total sugar', c.g, 'g'],
    read: (c) => [
      ['Total sugar', f(c.g, 0) + ' g'],
      ['Sugar cubes', f(c.cubes, 1)],
      ['Daily limit share', f(c.pct, 0) + '%'],
    ],
    idea: (s, c) => `${s.ml} ml at ${s.sg} g/100 ml packs ${f(c.g, 0)} g sugar (~${f(c.cubes, 1)} cubes) = ${f(c.pct, 0)}% of 25 g daily guide.`,
    goal: G(
      'Choose a drink with < 25 g sugar total.',
      ['Shrink size or lower sugar.', 'Check total grams.', 'Press Count the cubes.'],
      ['250 ml × 5 g/100ml = 12.5 g.', 'Keep below 25 g.', 'Smaller bottle helps.'],
      (s, c) => c.g < 25,
      (s, c) => `Drink holds ${f(c.g, 0)} g. Keep under 25 g.`
    ),
    predict: Q('330 ml cola has about…', ['9 sugar cubes', '1 cube', '0'], 0, '~35 g sugar.'),
    quiz: [
      Q('One sugar cube weighs about…', ['4 g', '40 g', '0.4 g'], 0, '~1 teaspoon.'),
      Q('Daily added sugar guideline:', ['~25 g', '100 g', '5 g'], 0, '~6 teaspoons.'),
    ],
    draw(x, s, c, k) {
      const n = Math.min(Math.ceil(c.cubes), 24), shown = k.t0 == null ? 0 : Math.min(n, Math.round(k.p * n));
      T(x, '🥤', 80, 170, k.ink, 100, 'center');
      for (let i = 0; i < shown; i++) {
        const px = 170 + (i % 6) * 46, py = 250 - Math.floor(i / 6) * 40, part = i + 1 > c.cubes ? c.cubes - i : 1;
        x.fillStyle = k.sf;
        x.fillRect(px, py, 40 * Math.max(0.3, part), 34);
        x.strokeStyle = k.ink;
        x.lineWidth = 2;
        x.strokeRect(px, py, 40 * Math.max(0.3, part), 34);
        T(x, '4g', px + 20, py + 22, k.mu, 12, 'center', 'bold ');
      }
      T(x, `${f(c.g, 0)} g sugar = ${f(c.cubes, 1)} cubes`, 170, 34, k.ink, 18, 'left', 'bold ');
      x.fillStyle = k.gr;
      x.fillRect(170, 50, 400, 18);
      x.fillStyle = c.pct > 100 ? k.no : k.ok;
      x.fillRect(170, 50, Math.min(400, c.pct * 4 * 0.5), 18);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(170, 50, 400, 18);
      x.fillStyle = k.ink;
      x.fillRect(170 + 200 - 2, 44, 4, 30);
      T(x, 'daily limit 25 g', 370, 88, k.ink, 11, 'center', 'bold ');
    },
  },
  {
    id: 'hearing',
    topic: 'Human Body',
    lvl: 'Beginner',
    name: 'How high can you hear?',
    blurb: 'Hearing high pitches fades with age. Play real frequencies and test your upper limit.',
    btn: 'Play the pitch',
    dur: 2.8,
    snd: { real: 1, a: (s) => s.fr, b: (s) => s.fr, d: 2.8 },
    vars: [
      ['age', 'Age', 10, 80, 5, 20, 'years'],
      ['fr', 'Pitch frequency', 500, 20000, 500, 8000, 'Hz'],
    ],
    calc(s) {
      const lim = calcHearingLimit(s.age);
      return { lim, ok: s.fr <= lim };
    },
    formula: (s, c) => `Limit(age ${s.age}) ≈ ${Math.round(c.lim / 100) * 100} Hz · Playing ${s.fr} Hz`,
    main: (c) => ['Highest pitch heard', c.lim, 'Hz'],
    read: (c) => [
      ['Highest pitch', '~' + Math.round(c.lim / 100) * 100 + ' Hz'],
      ['Audible at age?', c.ok ? 'Yes' : 'No'],
    ],
    idea: (s, c) => `Cochlear hair cells for high pitches wear down with age. At age ${s.age}, limit ≈ ${Math.round(c.lim / 100) * 100} Hz; tone plays at true ${s.fr} Hz.`,
    goal: G(
      'Find a pitch (<18,000 Hz) too high for a 60-year-old.',
      ['Set age ≥ 50.', 'Raise frequency above limit.', 'Stop when readout says No.'],
      ['At age 60, limit is ~8,000 Hz.', 'Try 12,000 Hz.', 'Click Play the pitch to hear frequency change.'],
      (s, c) => s.age >= 50 && !c.ok && s.fr <= 18000,
      (s, c) => (s.age < 50 ? 'Set age ≥ 50.' : c.ok ? 'Still audible — raise pitch.' : 'Keep pitch ≤ 18,000 Hz.')
    ),
    predict: Q('With age, highest audible pitch…', ['Drops', 'Rises', 'Stays same'], 0, 'Presbycusis reduces high-frequency hearing.'),
    quiz: [
      Q('Young human hearing range:', ['20–20,000 Hz', '1–100 Hz', '1,000–2,000 Hz'], 0, '20 Hz to 20 kHz.'),
      Q('Unit of pitch frequency:', ['Hertz (Hz)', 'Metre', 'Watt'], 0, 'Cycles per second.'),
    ],
    draw(x, s, c, k) {
      const bx = 40, bw = 560, X = (v: number) => bx + (v / 20000) * bw;
      T(x, '👂', 70, 120, k.ink, 70, 'center');
      if (k.active) {
        for (let j = 0; j < 5; j++) {
          const u = (k.runClock * (0.6 + s.fr / 8000) + j / 5) % 1;
          x.globalAlpha = (1 - u) * (c.ok ? 0.85 : 0.2);
          x.strokeStyle = c.ok ? k.ac : k.mu;
          x.lineWidth = 3;
          x.beginPath();
          x.arc(120, 120, 16 + u * 90, -0.8, 0.8);
          x.stroke();
        }
        x.globalAlpha = 1;
      }
      x.fillStyle = k.gr;
      x.fillRect(bx, 230, bw, 26);
      x.fillStyle = k.ok;
      x.fillRect(bx, 230, X(c.lim) - bx, 26);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(bx, 230, bw, 26);
      const mx = X(s.fr);
      x.fillStyle = c.ok ? k.ink : k.no;
      x.beginPath();
      x.moveTo(mx, 226);
      x.lineTo(mx - 8, 210);
      x.lineTo(mx + 8, 210);
      x.fill();
      T(x, s.fr + ' Hz', mx, 202, k.ink, 13, 'center', 'bold ');
      T(x, 'Age ' + s.age + ': hears up to ~' + Math.round(c.lim / 100) * 100 + ' Hz', 230, 60, k.ink, 18, 'left', 'bold ');
      T(x, c.ok ? 'You CAN hear this pitch' : 'Too high for this age', 230, 92, c.ok ? k.ok : k.no, 18, 'left', 'bold ');
    },
  },
  {
    id: 'decomp',
    topic: 'Environment',
    lvl: 'Beginner',
    name: 'How long does rubbish last?',
    blurb: 'Fast-forward through centuries to see what decomposes and what persists.',
    btn: 'Fast-forward time',
    dur: 4.5,
    snd: { w: 'sine', a: 200, b: 150, l: 3, d: 4, n: [262, 196] },
    vars: [['yr', 'Years elapsed', 0, 500, 5, 250, '']],
    calc(s) {
      const it: Array<[string, string, number]> = [
        ['🍎', 'Apple core', 0.1],
        ['📰', 'Newspaper', 0.5],
        ['👕', 'Cotton shirt', 1],
        ['🥫', 'Tin can', 50],
        ['🛍️', 'Plastic bag', 200],
        ['🧴', 'Plastic bottle', 450],
        ['🍾', 'Glass bottle', 1e6],
      ];
      return { it, gone: it.filter((q) => s.yr >= q[2]).length };
    },
    main: (c) => ['Items gone', c.gone, 'of 7'],
    read: (c) => [
      ['Broken down', c.gone + ' of 7'],
      ['Remaining', 7 - c.gone + ' of 7'],
    ],
    idea: (s, c) => `Organic matter decays in months; plastic bottles take ~450 years; glass lasts up to a million. At year ${s.yr}, ${c.gone}/7 have decayed.`,
    goal: G(
      'Fast-forward until the plastic bottle breaks down (450 yr).',
      ['Slide years ≥ 450.', 'Press Fast-forward time.', 'Watch items fade.'],
      ['Set years ≥ 450.', 'Glass remains.', 'Reduce & recycle!'],
      (s) => s.yr >= 450,
      (s) => `Year ${s.yr}: plastic bottle remains. Go to 450+.`
    ),
    predict: Q('Which lasts longest?', ['Glass bottle', 'Apple core', 'Newspaper'], 0, 'Up to 1,000,000 years.'),
    quiz: [
      Q('Plastic bottles last roughly…', ['450 years', '4 days', '4 months'], 0, 'Fragments into microplastics.'),
      Q('Best waste strategy:', ['Reduce, reuse, recycle', 'Bury it', 'Litter'], 0, 'Prevent waste first.'),
    ],
    draw(x, s, c, k) {
      const yr = k.t0 == null ? 0 : k.p * s.yr;
      c.it.forEach(([em, nm, t]: [string, string, number], i: number) => {
        const px = 50 + i * 88, gone = yr >= t;
        x.globalAlpha = gone ? 0.12 : 1;
        T(x, em, px, 150, k.ink, 52, 'center');
        x.globalAlpha = 1;
        T(x, nm, px, 190, k.ink, 12, 'center', 'bold ');
        T(x, gone ? 'gone ✓' : t >= 1e5 ? '1M yr' : t < 1 ? '~' + Math.round(t * 12) + ' mo' : t + ' yr', px, 212, gone ? k.ok : k.mu, 12, 'center', 'bold ');
      });
      T(x, 'Years from now: ' + f(yr, 0), 20, 40, k.ink, 22, 'left', 'bold ');
      x.fillStyle = k.gr;
      x.fillRect(20, 260, 600, 16);
      x.fillStyle = k.ok;
      x.fillRect(20, 260, 600 * Math.min(1, yr / 500), 16);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(20, 260, 600, 16);
    },
  },
];
