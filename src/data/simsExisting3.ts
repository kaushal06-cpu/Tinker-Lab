import type { SimDef } from '../types/sim';
import { P, T, arrow, f, fm, plot } from '../utils/canvasHelpers';
import { G, MN, Q } from '../utils/simLogic';

export const SIMS_EX_3: SimDef[] = [
  {
    id: 'circ',
    topic: 'Mechanics',
    lvl: 'Intermediate',
    name: 'Circular motion',
    blurb: 'Whirl a ball on a string, then cut the string to see which way it flies.',
    btn: 'Cut the string',
    dur: 3.5,
    idleAnim: true,
    snd: { w: 'sawtooth', a: 110, b: 220, l: 5, d: 3.5, n: [262, 392] },
    vars: [
      ['m', 'Ball mass', 1, 10, 1, 2, 'kg'],
      ['r', 'String length', 0.5, 5, 0.1, 2, 'm'],
      ['v', 'Speed', 1, 15, 0.5, 4, 'm/s'],
    ],
    calc: (s) => ({ a: (s.v * s.v) / s.r, F: (s.m * s.v * s.v) / s.r, T: (2 * P * s.r) / s.v }),
    formula: (s, c) => `F = m·v²/r = ${s.m}·${s.v}²/${s.r} = ${f(c.F, 1)} N`,
    main: (c) => ['String tension', c.F, 'N'],
    read: (c) => [
      ['Inward accel.', f(c.a) + ' m/s²'],
      ['String tension', f(c.F, 1) + ' N'],
      ['Time per lap', f(c.T) + ' s'],
    ],
    idea: (s, c) => `Centripetal force F = mv²/r = ${f(c.F, 1)} N pulls inward. Cut the string and it flies straight along the tangent.`,
    goal: G(
      'Make string tension 50 N (±2 N).',
      ['Pick mass and radius.', 'Adjust speed until tension ≈ 50 N.', 'Press Cut the string.'],
      ['v = √(F × r ÷ m).', 'Try 2 kg, 2 m, 7 m/s.', 'Doubling speed quadruples tension.'],
      (s, c) => Math.abs(c.F - 50) <= 2,
      (s, c) => `Tension is ${f(c.F, 1)} N. Target is 50 N.`
    ),
    predict: Q('Double speed (same radius). Force needed…', ['Doubles', 'Quadruples', 'Stays same'], 1, 'F ∝ v².'),
    quiz: [
      Q('When cut, the ball flies…', ['Along the tangent', 'Toward centre', 'Straight outward'], 0, 'Newton’s first law.'),
      Q('Smaller radius at same speed needs…', ['More force', 'Less force', 'Same force'], 0, 'F = mv² ÷ r.'),
    ],
    draw(x, s, c, k) {
      const cx = 300;
      const cy = 172;
      const R = Math.min(116, 28 + s.r * 17.5);
      const w = Math.min(Math.max(0.45, (s.v / Math.max(0.5, s.r)) * 0.45), 3.6);
      const cut = k.t0 != null;
      const th = cut ? k.t0! * w : k.clock * w;
      const tx = -Math.sin(th);
      const ty = Math.cos(th);
      const sp = Math.max(38, w * R);
      const bx = cx + R * Math.cos(th);
      const by = cy + R * Math.sin(th);

      let flyDist = cut ? sp * k.runClock : 0;
      let hitEdge = false;
      if (cut && flyDist > 0) {
        const minX = 30;
        const maxX = 610;
        const minY = 50;
        const maxY = 294;
        let maxDist = Infinity;
        if (tx > 1e-4) maxDist = Math.min(maxDist, (maxX - bx) / tx);
        else if (tx < -1e-4) maxDist = Math.min(maxDist, (minX - bx) / tx);
        if (ty > 1e-4) maxDist = Math.min(maxDist, (maxY - by) / ty);
        else if (ty < -1e-4) maxDist = Math.min(maxDist, (minY - by) / ty);
        maxDist = Math.max(0, maxDist);
        if (flyDist >= maxDist) {
          flyDist = maxDist;
          hitEdge = true;
        }
      }

      const X = bx + tx * flyDist;
      const Y = by + ty * flyDist;

      // Dashed circular orbit path
      x.strokeStyle = k.gr;
      x.lineWidth = 2;
      x.setLineDash([5, 5]);
      x.beginPath();
      x.arc(cx, cy, R, 0, 2 * P);
      x.stroke();
      x.setLineDash([]);

      // Center anchor pin
      x.fillStyle = k.ink;
      x.beginPath();
      x.arc(cx, cy, 7, 0, 2 * P);
      x.fill();

      if (!cut) {
        // Attached taut string + inward centripetal acceleration vector
        x.strokeStyle = k.ink;
        x.lineWidth = 2.5;
        x.beginPath();
        x.moveTo(cx, cy);
        x.lineTo(X, Y);
        x.stroke();
        const L = Math.min(c.a * 3, Math.max(24, R - 14));
        arrow(x, X, Y, X + ((cx - X) / R) * L, Y + ((cy - Y) / R) * L, k.ac, 4);
      } else {
        // Snapped string stub from center + release point marker + dotted tangent flight trail
        x.strokeStyle = k.mu;
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(cx, cy);
        x.lineTo(cx + (bx - cx) * 0.45, cy + (by - cy) * 0.45);
        x.stroke();

        x.fillStyle = k.no;
        x.beginPath();
        x.arc(bx, by, 4, 0, 2 * P);
        x.fill();

        x.strokeStyle = k.am;
        x.lineWidth = 2.2;
        x.setLineDash([5, 4]);
        x.beginPath();
        x.moveTo(bx, by);
        x.lineTo(X, Y);
        x.stroke();
        x.setLineDash([]);
      }

      // Tangential velocity vector
      const vLen = hitEdge ? 22 : Math.min(s.v * 7, 92);
      arrow(x, X, Y, X + tx * vLen, Y + ty * vLen, k.am, 4);

      const ballR = 8 + s.m * 1.4;
      x.fillStyle = k.ac;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.4;
      x.beginPath();
      x.arc(X, Y, ballR, 0, 2 * P);
      x.fill();
      x.stroke();
      T(x, `${s.m} kg`, X, Y + 3.5, '#ffffff', 9.5, 'center', 'bold ');

      T(
        x,
        cut
          ? 'String cut! Zero inward force → ball flies straight along tangent'
          : 'Orbiting continuously · Blue: inward pull · Amber: tangent velocity',
        16,
        26,
        k.ink,
        12.5,
        'left',
        'bold '
      );
      T(
        x,
        `Tension = ${f(c.F, 1)} N   |   Speed = ${s.v} m/s   |   Radius = ${s.r} m`,
        16,
        326,
        k.ink,
        13.5,
        'left',
        'bold '
      );
    },
  },
  {
    id: 'hanoi',
    topic: 'Computer science',
    lvl: 'Intermediate',
    name: 'Recursion: Tower of Hanoi',
    blurb: 'Move a tower of discs one at a time. Watch each disc lift, slide and land.',
    btn: 'Solve it',
    dur: (s, c) => Math.max(1.5, (c.total * 1.1) / s.sp),
    snd: { w: 'triangle', a: 200, b: 400, l: 3, d: 4, n: [392, 523, 659] },
    vars: [
      ['n', 'Number of discs', 1, 6, 1, 3, ''],
      ['sp', 'Speed', 1, 5, 1, 2, ''],
    ],
    calc(s) {
      const mv: Array<[number, number]> = [];
      const h = (n: number, a: number, b: number, c: number) => {
        if (!n) return;
        h(n - 1, a, c, b);
        mv.push([a, c]);
        h(n - 1, b, a, c);
      };
      h(s.n, 0, 1, 2);
      return { mv, total: mv.length };
    },
    formula: (s, c) => `Moves = 2ⁿ − 1 = 2^${s.n} − 1 = ${c.total}`,
    main: (c) => ['Moves needed', c.total, ''],
    read: (c) => [
      ['Minimum moves', c.total],
      ['With 20 discs', fm(2 ** 20 - 1)],
      ['With 64 discs', fm(2 ** 64 - 1)],
    ],
    idea: (s, c) => `Move n−1 to spare, move bottom disc, move n−1 back: 2ⁿ − 1 = ${c.total} moves.`,
    goal: G(
      'Find how many moves 5 discs need.',
      ['Set discs to 5.', 'Press Solve it.', 'Read the move count.'],
      ['2⁵ − 1.', '32 − 1.', '31 moves.'],
      (s) => s.n === 5,
      (s) => `You set ${s.n} discs. Try 5.`
    ),
    predict: Q('Add one more disc. Minimum moves…', ['Roughly doubles', 'Goes up by 1', 'Stays same'], 0, '2ⁿ − 1 roughly doubles.'),
    quiz: [
      Q('Minimum moves for 4 discs…', ['15', '8', '16'], 0, '2⁴ − 1 = 15.'),
      Q('Solving via smaller copies of itself is…', ['Recursion', 'Sorting', 'Hashing'], 0, 'Recursion.'),
    ],
    draw(x, s, c, k) {
      const pace = 1.1 / s.sp, run = k.t0 != null, el = k.runClock;
      const K = run ? Math.min(c.total, Math.floor(el / pace)) : 0, fr = (el / pace) % 1;
      const pg: number[][] = [[...Array(s.n).keys()].reverse(), [], []];
      const mv = run && K < c.total ? c.mv[K] : null;
      const PN = ['left', 'middle', 'right'];
      for (let i = 0; i < K; i++) {
        const m = c.mv[i];
        pg[m[1]].push(pg[m[0]].pop()!);
      }
      let fly: [number, number, number] | null = null;
      if (mv) {
        const d = pg[mv[0]].pop()!;
        const sx = 120 + mv[0] * 200, tx = 120 + mv[1] * 200, top = 84;
        const h0 = 270 - pg[mv[0]].length * 24, h1 = 270 - pg[mv[1]].length * 24;
        let px: number, py: number;
        if (fr < 0.3) {
          px = sx;
          py = h0 + ((top - h0) * fr) / 0.3;
        } else if (fr < 0.7) {
          px = sx + ((tx - sx) * (fr - 0.3)) / 0.4;
          py = top;
        } else {
          px = tx;
          py = top + ((h1 - top) * (fr - 0.7)) / 0.3;
        }
        fly = [d, px, py];
      }
      x.fillStyle = k.gr;
      x.fillRect(30, 290, 580, 10);
      const disc = (d: number, px: number, py: number, col: string) => {
        const w = 30 + d * 22;
        x.fillStyle = col;
        x.fillRect(px - w / 2, py, w, 20);
        x.strokeStyle = k.ink;
        x.lineWidth = 1.5;
        x.strokeRect(px - w / 2, py, w, 20);
      };
      for (let p = 0; p < 3; p++) {
        const px = 120 + p * 200;
        x.fillStyle = k.mu;
        x.fillRect(px - 4, 110, 8, 180);
        pg[p].forEach((d, i) => disc(d, px, 270 - i * 24, k.ac));
        T(x, PN[p] + ' peg', px, 316, k.mu, 12, 'center');
      }
      if (fly) disc(fly[0], fly[1], fly[2], k.am);
      T(
        x,
        mv ? `Move ${K + 1} of ${c.total}` : run && K >= c.total ? `Solved in ${c.total} moves!` : 'Press Solve it to move the tower.',
        20,
        30,
        k.ink,
        14,
        'left',
        'bold '
      );
    },
  },
  {
    id: 'coin',
    topic: 'Mathematics',
    lvl: 'Beginner',
    name: 'Probability: flipping coins',
    blurb: 'Flip a coin over and over. Watch luck settle into a pattern.',
    btn: 'Flip the coins',
    dur: 5,
    init: { seed: 0.42 },
    lab: (v) => (v.ran ? 'Flip again' : 'Flip the coins'),
    act: (v) => {
      v.seed = Math.random();
      v.ran = 1;
      return 1;
    },
    snd: { w: 'square', a: 800, b: 500, l: 11, p: 3, d: 4, n: [523, 659] },
    vars: [
      ['n', 'Number of flips', 10, 1000, 10, 100, ''],
      ['p', 'Chance of heads', 0.1, 0.9, 0.1, 0.5, ''],
    ],
    calc(s) {
      let z = Math.floor((s.seed || 0.42) * 2147483646) + 1, h = 0;
      const r = () => (z = (z * 16807) % 2147483647) / 2147483647;
      const fl: number[] = [], pr: number[] = [];
      for (let i = 0; i < s.n; i++) {
        const hd = r() < s.p ? 1 : 0;
        h += hd;
        fl.push(hd);
        pr.push(h / (i + 1));
      }
      return { fl, pr, h, ran: s.ran };
    },
    main: (c) => ['Heads', c.h, ''],
    read: (c) => (c.ran ? [['Heads', c.h], ['Tails', c.fl.length - c.h], ['Heads %', f((c.h / c.fl.length) * 100, 1) + '%']] : [['Press', 'Flip the coins']]),
    idea: (s, c) => (c.ran ? `In ${s.n} flips you got ${c.h} heads (${f((c.h / s.n) * 100, 1)}%). More flips pull averages close to ${f(s.p * 100, 0)}%.` : 'Press Flip the coins to run a random trial.'),
    goal: G(
      'Flip a fair coin (0.5) ≥500 times and land within 3% of 50%.',
      ['Set p = 0.5.', 'Set n ≥ 500.', 'Press Flip the coins.'],
      ['Try 1000 flips.', 'Need 47%–53% heads.', 'Law of large numbers.'],
      (s, c) => s.p === 0.5 && s.n >= 500 && Math.abs(c.h / s.n - 0.5) <= 0.03,
      (s, c) => (s.p !== 0.5 ? 'Set chance to 0.5.' : s.n < 500 ? 'Use ≥500 flips.' : `Got ${f((c.h / s.n) * 100, 1)}%. Flip again for 47%–53%.`)
    ),
    predict: Q('Flip fair coin 10 times. You get exactly 5 heads…', ['Every time', 'Sometimes', 'Never'], 1, 'Small samples vary widely.'),
    quiz: [
      Q('More flips make share of heads…', ['Closer to true chance', 'Exactly 50%', 'More erratic'], 0, 'Law of large numbers.'),
      Q('0.8 chance coin flipped 1000 times gives ~…', ['800 heads', '500 heads', '200 heads'], 0, '1000 × 0.8 = 800.'),
    ],
    draw(x, s, c, k) {
      const n = s.n, run = k.t0 != null, r = run ? Math.min(n, Math.floor(k.p * n)) : 0;
      const h = c.fl.slice(0, r).reduce((a: number, b: number) => a + b, 0);
      const cur = r > 0 ? c.fl[r - 1] : -1, pct = r ? h / r : 0.5;
      const cx = 95, cy = 105, sc = k.active ? Math.max(0.1, Math.abs(Math.cos(k.runClock * 6 * P))) : 1;
      x.save();
      x.translate(cx, cy);
      x.scale(sc, 1);
      x.fillStyle = cur === 1 ? k.am : cur === 0 ? k.gr : k.sf;
      x.beginPath();
      x.arc(0, 0, 52, 0, 2 * P);
      x.fill();
      x.strokeStyle = k.ink;
      x.lineWidth = 4;
      x.stroke();
      x.restore();
      T(x, cur < 0 ? '?' : cur ? 'H' : 'T', cx, cy + 14, k.ink, 44, 'center', 'bold ');
      T(x, cur < 0 ? 'Press Flip the coins' : r < n ? `Flip #${r}` : `Done: ${n} flips`, cx, cy + 82, k.ink, 14, 'center', 'bold ');
      const tw = 260, hx = 20, ty = 225;
      x.fillStyle = k.gr;
      x.fillRect(hx, ty, tw, 28);
      if (r) {
        x.fillStyle = k.am;
        x.fillRect(hx, ty, tw * pct, 28);
      }
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(hx, ty, tw, 28);
      x.beginPath();
      x.moveTo(hx + tw * s.p, ty - 6);
      x.lineTo(hx + tw * s.p, ty + 34);
      x.stroke();
      T(x, `Heads ${h} (${f(pct * 100, 0)}%)`, hx, ty - 12, k.ink, 14, 'left', 'bold ');
      const g = plot(x, k, 356, 62, 254, 184, 0, n, 0, 1, { xLabel: 'Flips completed', yLabel: 'Heads share' });
      g.hLine(s.p, k.mu, `Target ${Math.round(s.p * 100)}%`);
      if (r > 0) {
        x.strokeStyle = k.ac;
        x.lineWidth = 3;
        x.beginPath();
        for (let i = 0; i < r; i += Math.max(1, Math.floor(n / 200))) {
          i ? x.lineTo(g.X(i), g.Y(c.pr[i])) : x.moveTo(g.X(0), g.Y(c.pr[0]));
        }
        x.stroke();
        g.labelDot(r - 1, c.pr[r - 1], k.ac, `${f(c.pr[r - 1] * 100, 0)}%`);
      }
      T(x, 'Blue line settles toward dashed target!', 483, 40, k.ink, 11.5, 'center', 'bold ');
    },
  },
  {
    id: 'ph',
    topic: 'Chemistry',
    lvl: 'Beginner',
    name: 'The pH scale',
    blurb: 'Slide from acid to base and watch the colour and ions change.',
    btn: 'Add indicator',
    dur: 3,
    snd: { w: 'sine', a: 500, b: 300, l: 20, d: 3, n: [587, 440] },
    vars: [['h', 'pH', 0, 14, 0.5, 7, '']],
    calc: (s) => ({
      h: s.h,
      conc: 10 ** -s.h,
      kind: s.h < 7 ? 'Acid' : s.h > 7 ? 'Base' : 'Neutral',
      ex: s.h < 1.5 ? 'battery acid' : s.h < 3.5 ? 'lemon juice' : s.h < 5.5 ? 'coffee' : s.h < 6.5 ? 'milk' : s.h < 7.5 ? 'pure water' : s.h < 9 ? 'baking soda' : s.h < 11.5 ? 'soap' : s.h < 13 ? 'ammonia' : 'bleach',
    }),
    formula: (s, c) => `[H⁺] = 10^(−${s.h}) = ${c.conc.toExponential(1)} mol/L`,
    main: (c) => ['pH', c.h, ''],
    read: (c) => [
      ['Type', c.kind],
      ['[H⁺]', c.conc.toExponential(1) + ' mol/L'],
      ['Like', c.ex],
    ],
    idea: (s, c) => `Each pH unit is 10× concentration: at pH ${s.h} (${c.ex}), [H⁺] = ${c.conc.toExponential(1)} mol/L.`,
    goal: G(
      'Make a solution like lemon juice (pH 2.0 ± 0.5).',
      ['Slide pH into the acid range.', 'Watch red H⁺ ions multiply.', 'Press Add indicator.'],
      ['Acids are below 7.', 'Try pH 2.', 'pH 1.5–2.5 works.'],
      (s) => Math.abs(s.h - 2) <= 0.5,
      (s) => `pH is ${s.h}. Target is 2.`
    ),
    predict: Q('pH 3 has how much more H⁺ than pH 4?', ['10 times', '2 times', 'Same'], 0, 'Logarithmic scale.'),
    quiz: [
      Q('Pure water has pH…', ['7', '0', '14'], 0, 'Neutral.'),
      Q('Bleach (pH 13) is…', ['Strong base', 'Strong acid', 'Neutral'], 0, 'High pH = basic.'),
    ],
    draw(x, s, c, k) {
      const hue = (s.h / 14) * 280, col = `hsl(${hue},80%,55%)`;
      const hn = s.h < 7 ? Math.round((7 - s.h) * 5) + 2 : 2, on = s.h > 7 ? Math.round((s.h - 7) * 5) + 2 : 2;
      const tri = (u: number) => {
        u = ((u % 2) + 2) % 2;
        return u < 1 ? u : 2 - u;
      };
      x.globalAlpha = k.t0 == null ? 0.25 : 0.25 + 0.75 * k.p;
      x.fillStyle = k.t0 == null ? k.gr : col;
      x.fillRect(90, 130, 200, 160);
      x.globalAlpha = 1;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(90, 70);
      x.lineTo(90, 290);
      x.lineTo(290, 290);
      x.lineTo(290, 70);
      x.stroke();
      for (let i = 0; i < hn + on; i++) {
        const a = (i * 0.618034) % 1, b = (i * 0.381966 + 0.2) % 1, sp = 0.3 + (i % 4) * 0.1, h = i < hn;
        x.fillStyle = h ? k.no : k.ac;
        x.strokeStyle = k.sf;
        x.lineWidth = 1.5;
        x.beginPath();
        x.arc(98 + tri(a * 2 + sp * k.runClock) * 184, 138 + tri(b * 2 + sp * 0.8 * k.runClock) * 146, 6, 0, 2 * P);
        x.fill();
        x.stroke();
      }
      for (let i = 0; i < 28; i++) {
        x.fillStyle = `hsl(${(i / 28) * 280},80%,55%)`;
        x.fillRect(340 + i * 9.6, 120, 9.8, 30);
      }
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(340, 120, 270, 30);
      const mx = 340 + (s.h / 14) * 270;
      x.fillStyle = k.ink;
      x.beginPath();
      x.moveTo(mx, 158);
      x.lineTo(mx - 8, 172);
      x.lineTo(mx + 8, 172);
      x.fill();
      T(x, 'pH ' + s.h, mx, 192, k.ink, 16, 'center', 'bold ');
      T(x, `${c.kind} · like ${c.ex}`, 340, 260, k.ink, 15, 'left', 'bold ');
    },
  },
  {
    id: 'doppler',
    topic: 'Waves & Light',
    lvl: 'Intermediate',
    name: 'The Doppler effect',
    blurb: 'Send a moving siren past you and see why its pitch rises and falls.',
    btn: 'Send the siren',
    dur: 4.5,
    snd: { real: 1, a: (s, c) => Math.min(c.front, 2400), b: (s, c) => c.back, d: 3.5 },
    vars: [
      ['M', 'Source speed (× sound)', 0, 0.8, 0.05, 0.3, ''],
      ['f', 'Siren frequency', 200, 600, 10, 400, 'Hz'],
    ],
    calc: (s) => ({ front: s.f / (1 - s.M), back: s.f / (1 + s.M) }),
    formula: (s, c) => `f_ahead = ${s.f}/(1−${s.M}) = ${f(c.front, 0)} Hz · f_behind = ${f(c.back, 0)} Hz`,
    main: (c) => ['Pitch ahead', c.front, 'Hz'],
    read: (c) => [
      ['Heard ahead', f(c.front, 0) + ' Hz'],
      ['Heard behind', f(c.back, 0) + ' Hz'],
    ],
    idea: (s, c) => `Moving at ${s.M}× sound speed bunches waves ahead (${f(c.front, 0)} Hz) and stretches them behind (${f(c.back, 0)} Hz).`,
    goal: G(
      'Make pitch ahead 800 Hz (±20 Hz) from a 400 Hz siren.',
      ['Keep siren at 400 Hz.', 'Raise source speed.', 'Watch Heard ahead readout.'],
      ['f_ahead = f ÷ (1 − M).', 'Need 1 − M = 0.5.', 'Set M = 0.5.'],
      (s, c) => s.f === 400 && Math.abs(c.front - 800) <= 20,
      (s, c) => (s.f !== 400 ? 'Set siren to 400 Hz.' : `Ahead pitch is ${f(c.front, 0)} Hz. Target 800 Hz.`)
    ),
    predict: Q('Siren moves toward you. Pitch heard is…', ['Higher', 'Lower', 'Unchanged'], 0, 'Wavefronts arrive closer together.'),
    quiz: [
      Q('An ambulance passes you. Its pitch…', ['Drops', 'Rises', 'Never changes'], 0, 'Approaching higher → receding lower.'),
      Q('Wavefronts bunch up…', ['In front of moving source', 'Behind it', 'All around'], 0, 'Source chases its own waves.'),
    ],
    draw(x, s, c, k) {
      const now = k.runClock, SP = 70, sp = s.M * SP, LX = 40, RX = 600;
      const row = (cy: number, mv: boolean, title: string) => {
        const v = mv ? sp : 0;
        const pos = (t: number) => 200 + t * v;
        const hz = [mv ? c.back : s.f, mv ? c.front : s.f];
        let hl = 0, hr = 0;
        x.save();
        x.beginPath();
        x.rect(0, cy - 70, 640, 140);
        x.clip();
        if (k.t0 != null) {
          for (let j = 0; j < 14; j++) {
            const te = Math.floor(now / 0.45 - j) * 0.45;
            if (te < 0) continue;
            const rad = SP * (now - te), cx = pos(te);
            x.strokeStyle = k.ac;
            x.globalAlpha = Math.max(0.12, 1 - rad / 300);
            x.lineWidth = 2.5;
            x.beginPath();
            x.arc(cx, cy, rad, 0, 2 * P);
            x.stroke();
            if (Math.abs(Math.abs(LX - cx) - rad) < 5) hl = 1;
            if (Math.abs(Math.abs(RX - cx) - rad) < 5) hr = 1;
          }
        }
        x.globalAlpha = 1;
        x.restore();
        T(x, '🚑', pos(now), cy + 10, k.ink, 30, 'center');
        ([[LX, hl, hz[0], 10, 'left'], [RX, hr, hz[1], 630, 'right']] as Array<[number, number, number, number, CanvasTextAlign]>).forEach(
          ([px, h, fq, tx, al]) => {
            x.fillStyle = h ? k.am : k.gr;
            x.beginPath();
            x.arc(px, cy, h ? 22 : 16, 0, 2 * P);
            x.fill();
            x.strokeStyle = k.ink;
            x.lineWidth = 2;
            x.stroke();
            T(x, '🧍', px, cy + 7, k.ink, 20, 'center');
            T(x, 'hears ' + f(fq, 0) + ' Hz', tx, cy + 54, k.ink, 13, al, 'bold ');
          }
        );
        T(x, title, 320, cy - 58, k.ink, 13, 'center', 'bold ');
      };
      row(84, false, '1. Siren standing still: equal pitch');
      row(244, true, '2. Siren moving right: bunched ahead, stretched behind');
      T(x, k.t0 == null ? 'Parked — press Send the siren.' : k.done ? 'Pass complete.' : 'Siren passing…', 20, 334, k.mu, 11);
    },
  },
  {
    id: 'moon',
    topic: 'Earth & Space',
    lvl: 'Beginner',
    name: 'Phases of the Moon',
    blurb: 'Watch the Moon orbit Earth and see why its shape seems to change.',
    btn: 'Orbit the Moon',
    dur: 5,
    snd: { w: 'sine', a: 200, b: 400, l: 0.5, d: 4.5, n: [330, 262] },
    vars: [['d', 'Day of lunar month', 0, 29.5, 0.5, 7, '']],
    calc: (s) => ({ fr: (1 - Math.cos((2 * P * s.d) / 29.5)) / 2, nm: MN(s.d) }),
    main: (c) => ['Lit part seen', c.fr * 100, '%'],
    read: (c) => [
      ['Phase', c.nm],
      ['Lit part', f(c.fr * 100, 0) + '%'],
    ],
    idea: (s, c) => `The Sun always lights half the Moon. On day ${s.d} (${c.nm}), we see ${f(c.fr * 100, 0)}% of the lit side.`,
    goal: G(
      'Find Full Moon (±1 day).',
      ['Slide day through month.', 'Watch view from Earth.', 'Stop when fully lit.'],
      ['Halfway round 29.5 days.', 'Try ~14.5 or 15.', 'Day 14.75.'],
      (s) => Math.abs(s.d - 14.75) <= 1,
      (s, c) => `Day ${s.d} is ${c.nm}. Look for Full Moon.`
    ),
    predict: Q('At New Moon, the Moon is…', ['Between Earth and Sun', 'Behind Earth', 'Beside Earth'], 0, 'We see its dark side.'),
    quiz: [
      Q('Half the Moon is lit always because…', ['Sunlight lights one half', 'Moon glows', 'Earth shadow'], 0, 'Phases are changing viewing angles.'),
      Q('A lunar month lasts…', ['29.5 days', '7 days', '365 days'], 0, 'Synodic month.'),
    ],
    draw(x, s, c, k) {
      const dd = (s.d + k.p * 29.5) % 29.5;
      const ph = (2 * P * dd) / 29.5, th = P + ph, cx = 170, cy = 175, R = 105;
      const mx = cx + R * Math.cos(th), my = cy - R * Math.sin(th);
      x.strokeStyle = x.fillStyle = k.am;
      x.lineWidth = 3;
      for (let i = 0; i < 5; i++) {
        const y = cy - 80 + i * 40;
        x.beginPath();
        x.moveTo(8, y);
        x.lineTo(44, y);
        x.stroke();
      }
      T(x, 'Sunlight', 8, cy - 98, k.mu, 12);
      x.setLineDash([4, 5]);
      x.strokeStyle = k.gr;
      x.lineWidth = 2;
      x.beginPath();
      x.arc(cx, cy, R, 0, 2 * P);
      x.stroke();
      x.setLineDash([]);
      x.fillStyle = k.ac;
      x.beginPath();
      x.arc(cx, cy, 26, 0, 2 * P);
      x.fill();
      T(x, 'Earth', cx, cy + 4, k.sf, 12, 'center', 'bold ');
      x.fillStyle = k.gr;
      x.beginPath();
      x.arc(mx, my, 14, 0, 2 * P);
      x.fill();
      x.fillStyle = '#F4EFC8';
      x.beginPath();
      x.arc(mx, my, 14, P / 2, (3 * P) / 2, false);
      x.fill();
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.beginPath();
      x.arc(mx, my, 14, 0, 2 * P);
      x.stroke();
      const mc = 480, m2 = 165, r2 = 80, w = ph > P, pp = w ? 2 * P - ph : ph, cs = Math.cos(pp);
      x.fillStyle = k.gr;
      x.beginPath();
      x.arc(mc, m2, r2, 0, 2 * P);
      x.fill();
      x.save();
      if (w) {
        x.translate(2 * mc, 0);
        x.scale(-1, 1);
      }
      x.fillStyle = '#F4EFC8';
      x.beginPath();
      x.arc(mc, m2, r2, -P / 2, P / 2, false);
      x.ellipse(mc, m2, Math.max(0.01, r2 * Math.abs(cs)), r2, 0, P / 2, -P / 2, cs > 0);
      x.closePath();
      x.fill();
      x.restore();
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.arc(mc, m2, r2, 0, 2 * P);
      x.stroke();
      T(x, MN(dd) + ' · day ' + f(dd, 1), mc, m2 + r2 + 44, k.ink, 16, 'center', 'bold ');
    },
  },
  {
    id: 'interest',
    topic: 'Economics',
    lvl: 'Beginner',
    name: 'Compound interest',
    blurb: 'See how savings snowball when interest earns interest.',
    btn: 'Grow the savings',
    dur: 4,
    snd: { w: 'sine', a: 600, b: 1400, l: 10, p: 5, d: 4, n: [784, 1047] },
    vars: [
      ['P', 'Savings', 100, 10000, 100, 1000, '$'],
      ['r', 'Interest rate', 1, 20, 1, 7, '%'],
      ['y', 'Years', 1, 40, 1, 20, ''],
    ],
    calc: (s) => ({ comp: s.P * (1 + s.r / 100) ** s.y, simp: s.P * (1 + (s.r / 100) * s.y) }),
    formula: (s, c) => `A = ${s.P} × (1 + ${s.r}/100)^${s.y} = $${fm(c.comp)}`,
    main: (c) => ['Final amount', c.comp, '$'],
    read: (c) => [
      ['Compound interest', '$' + fm(c.comp)],
      ['Simple interest', '$' + fm(c.simp)],
      ['Snowball bonus', '$' + fm(c.comp - c.simp)],
    ],
    idea: (s, c) => `Compound interest pays interest on prior interest: $${fm(c.comp)} vs $${fm(c.simp)} simple. Rule of 72 doubles money every ~${f(72 / s.r, 1)} yrs.`,
    goal: G(
      'Grow savings to at least $4,000.',
      ['Tune savings, rate and years.', 'Watch Final amount.', 'Press Grow the savings.'],
      ['Try 8% for 20 years on $1,000.', 'Raises compound exponentially.', 'Reach $4,000+.'],
      (s, c) => c.comp >= 4000,
      (s, c) => `You reach $${fm(c.comp)}. Target $4,000.`
    ),
    predict: Q('Over many years, compound vs simple interest is…', ['Much bigger', 'Same', 'Smaller'], 0, 'Interest earns interest.'),
    quiz: [
      Q('At 6%, money roughly doubles in…', ['12 years', '6 years', '72 years'], 0, '72 ÷ 6 = 12.'),
      Q('Compound interest pays on…', ['Savings + earned interest', 'Savings only', 'Fees'], 0, 'Snowball effect.'),
    ],
    draw(x, s, c, k) {
      const Y = s.y, ky = k.t0 == null ? Y : Math.min(Y, Math.floor(k.p * Y));
      const W = 540, bw = W / Y, gx = 60, gy = 46, gh = 226, mx = c.comp * 1.05;
      const hh = (v: number) => (v / mx) * gh, cp = (t: number) => s.P * (1 + s.r / 100) ** t;
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(gx, gy);
      x.lineTo(gx, gy + gh);
      x.lineTo(gx + W, gy + gh);
      x.stroke();
      for (let t = 1; t <= ky; t++) {
        const si = ((s.P * s.r) / 100) * t, bx = gx + (t - 1) * bw + 1, w = Math.max(bw - 2, 1);
        x.fillStyle = k.ac;
        x.fillRect(bx, gy + gh - hh(s.P), w, hh(s.P));
        x.fillStyle = k.am;
        x.fillRect(bx, gy + gh - hh(s.P + si), w, hh(si));
        x.fillStyle = k.ok;
        x.fillRect(bx, gy + gh - hh(cp(t)), w, hh(cp(t) - s.P - si));
      }
      T(x, `Year ${ky}: $${fm(ky ? cp(ky) : s.P)}`, gx, 30, k.ink, 17, 'left', 'bold ');
      [[k.ac, 'Principal'], [k.am, 'Simple interest'], [k.ok, 'Compound snowball']].forEach(([col, tx], i) => {
        x.fillStyle = col;
        x.fillRect(gx + 10, gy + 8 + i * 20, 14, 14);
        T(x, tx, gx + 30, gy + 20 + i * 20, k.ink, 12, 'left', 'bold ');
      });
    },
  },
  {
    id: 'heart',
    topic: 'Human Body',
    lvl: 'Beginner',
    name: 'Heartbeat and blood flow',
    blurb: 'See how heart rate and beat size add up to cardiac output.',
    btn: 'Check the pulse',
    dur: 4.5,
    snd: { w: 'sine', a: 60, b: 50, l: 1.3, p: 1.2, d: 4.5, n: [196] },
    vars: [
      ['b', 'Heart rate', 40, 180, 5, 60, 'bpm'],
      ['sv', 'Stroke volume', 40, 120, 5, 60, 'mL'],
    ],
    calc: (s) => ({ co: (s.b * s.sv) / 1000, day: s.b * 1440, per: 60 / s.b }),
    formula: (s, c) => `CO = HR × SV = ${s.b} × ${s.sv} mL = ${f(c.co, 1)} L/min`,
    main: (c) => ['Blood pumped', c.co, 'L/min'],
    read: (c) => [
      ['Blood pumped', f(c.co, 1) + ' L/min'],
      ['Beat period', f(c.per, 2) + ' s'],
      ['Beats/day', fm(c.day)],
    ],
    idea: (s, c) => `At ${s.b} bpm and ${s.sv} mL/beat, cardiac output = ${f(c.co, 1)} L/min.`,
    goal: G(
      'Pump 5.0 L/min (±0.3 L/min).',
      ['Pick heart rate.', 'Adjust mL/beat until 5.0 L/min.', 'Press Check the pulse.'],
      ['HR × SV ≈ 5000.', 'Try 80 bpm and 60 mL.', 'Or 100 bpm and 50 mL.'],
      (s, c) => Math.abs(c.co - 5) <= 0.3,
      (s, c) => `Pumping ${f(c.co, 1)} L/min. Target 5.0.`
    ),
    predict: Q('During hard exercise your heart…', ['Beats faster and harder', 'Beats slower', 'Stops'], 0, 'Muscles demand more oxygen.'),
    quiz: [
      Q('60 bpm equals how many beats per hour?', ['3,600', '600', '60'], 0, '60 × 60 = 3,600.'),
      Q('Cardiac output equals…', ['Rate × stroke volume', 'Rate + volume', 'Rate ÷ volume'], 0, 'Product of rate and beat size.'),
    ],
    draw(x, s, c, k) {
      const f0 = s.b / 60, run = k.t0 != null, ph = run ? (k.runClock * f0) % 1 : 0;
      const pulse = run ? Math.exp(-(((ph - 0.03) / 0.1) ** 2)) : 0, beats = run ? Math.floor(k.runClock * f0) : 0;
      const nd = Math.max(2, Math.round(s.sv / 15));
      T(x, '❤️', 80, 112, k.ink, 60 + 26 * pulse, 'center');
      T(x, 'Beats: ' + beats, 80, 184, k.mu, 13, 'center');
      x.strokeStyle = k.gr;
      x.lineWidth = 22;
      x.beginPath();
      x.moveTo(150, 110);
      x.lineTo(500, 110);
      x.stroke();
      if (run) {
        for (let j = 0; j < 8; j++) {
          const bt = beats - j, age = k.runClock - bt / f0;
          if (bt < 0 || age > 3) continue;
          for (let q = 0; q < nd; q++) {
            x.fillStyle = k.no;
            x.beginPath();
            x.arc(150 + age * 115 + q * 9, 110 + (q % 2 ? 5 : -5), 5, 0, 2 * P);
            x.fill();
          }
        }
      }
      T(x, '🧍', 545, 122, k.ink, 46, 'center');
      ([[s.b, 'bpm', k.ac], [s.sv, 'mL/beat', k.no], [f(c.co, 1), 'L/min', k.ok]] as Array<[string | number, string, string]>).forEach(
        ([v, l, col], i) => {
          const px = 24 + i * 212;
          x.globalAlpha = 0.18;
          x.fillStyle = col;
          x.fillRect(px, 210, 170, 70);
          x.globalAlpha = 1;
          x.strokeStyle = col;
          x.lineWidth = 3;
          x.strokeRect(px, 210, 170, 70);
          T(x, v, px + 85, 247, k.ink, 30, 'center', 'bold ');
          T(x, l, px + 85, 270, k.ink, 12, 'center', 'bold ');
        }
      );
    },
  },
  {
    id: 'pitch',
    topic: 'Music & Sound',
    lvl: 'Beginner',
    name: 'Pitch and loudness',
    blurb: 'Hear a pure tone: frequency sets the pitch and amplitude sets the loudness.',
    btn: 'Play the tone',
    dur: 2.5,
    snd: { real: 1, a: (s) => s.f, b: (s) => s.f, d: 2.5 },
    vars: [
      ['f', 'Pitch (frequency)', 100, 1000, 10, 260, 'Hz'],
      ['A', 'Loudness', 1, 10, 1, 5, ''],
    ],
    calc(s) {
      const n = Math.round(12 * Math.log2(s.f / 440) + 69);
      const NM = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
      return { per: 1000 / s.f, note: NM[((n % 12) + 12) % 12] + (Math.floor(n / 12) - 1) };
    },
    formula: (s, c) => `T = 1/f = ${f(c.per, 2)} ms · Note ≈ ${c.note}`,
    main: (c) => ['Period', c.per, 'ms'],
    read: (c) => [
      ['Period', f(c.per, 2) + ' ms'],
      ['Nearest note', c.note],
    ],
    idea: (s, c) => `Frequency ${s.f} Hz sets pitch (nearest ${c.note}); amplitude ${s.A} sets loudness.`,
    goal: G(
      'Tune to concert A: 440 Hz (±5 Hz).',
      ['Slide pitch up.', 'Watch Nearest note.', 'Press Play the tone.'],
      ['Concert A = 440 Hz.', 'Look for A4.', 'Set f = 440.'],
      (s) => Math.abs(s.f - 440) <= 5,
      (s) => `Pitch is ${s.f} Hz. Target is 440 Hz.`
    ),
    predict: Q('Double the frequency. Pitch rises by…', ['One octave', 'One semitone', 'Nothing'], 0, '2:1 ratio is an octave.'),
    quiz: [
      Q('Higher frequency sounds…', ['Higher pitched', 'Louder', 'Lower pitched'], 0, 'Frequency = pitch.'),
      Q('Concert A is…', ['440 Hz', '100 Hz', '1000 Hz'], 0, 'Standard orchestra tuning.'),
    ],
    draw(x, s, c, k) {
      const am = s.A * 7, mid = 130, cyc = s.f / 60, ph = k.runClock * 2, cx = 70, cy = 130;
      const vib = k.active ? Math.sin(k.runClock * 30) * s.A * 0.5 : 0;
      const fx = (v: number) => 40 + Math.log10(v / 100) * 560;
      if (k.active) {
        x.strokeStyle = k.ac;
        x.lineWidth = 3;
        for (let j = 0; j < 6; j++) {
          const u = (k.runClock * (0.8 + s.f / 250) + j / 6) % 1;
          x.globalAlpha = (1 - u) * 0.12 * (s.A + 1);
          x.beginPath();
          x.arc(cx + 16, cy, 18 + u * 90, -0.9, 0.9);
          x.stroke();
        }
        x.globalAlpha = 1;
      }
      T(x, '🔊', cx + vib, cy + 16, k.ink, 40 + s.A * 2, 'center');
      x.strokeStyle = k.gr;
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(170, mid);
      x.lineTo(620, mid);
      x.stroke();
      x.strokeStyle = k.ac;
      x.lineWidth = 4;
      x.beginPath();
      for (let u = 0; u <= 450; u += 2) {
        const y = mid - am * Math.sin(2 * P * ((cyc * u) / 450 - ph));
        u ? x.lineTo(170 + u, y) : x.moveTo(170, y);
      }
      x.stroke();
      for (let i = 0; i < 40; i++) {
        x.fillStyle = `hsl(${220 + (i / 40) * 130},75%,60%)`;
        x.fillRect(40 + i * 14, 252, 14.2, 16);
      }
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(40, 252, 560, 16);
      const X = fx(s.f);
      x.fillStyle = k.ink;
      x.beginPath();
      x.moveTo(X, 250);
      x.lineTo(X - 8, 236);
      x.lineTo(X + 8, 236);
      x.fill();
      T(x, s.f + ' Hz · ' + c.note, X, 228, k.ink, 14, 'center', 'bold ');
      T(x, k.t0 == null ? 'Press Play the tone.' : k.done ? 'Tone ended.' : 'Playing…', 20, 318, k.mu, 12);
    },
  },
  {
    id: 'string',
    topic: 'Music & Sound',
    lvl: 'Intermediate',
    name: 'Guitar string',
    blurb: 'Pluck a string. Change length, tension and thickness and hear the note change.',
    btn: 'Pluck the string',
    dur: 3,
    snd: { real: 1, a: (s, c) => c.fr, b: (s, c) => c.fr, d: 2.8 },
    vars: [
      ['L', 'String length', 0.2, 1, 0.02, 0.65, 'm'],
      ['T', 'Tension', 20, 200, 5, 100, 'N'],
      ['u', 'Thickness', 0.5, 5, 0.1, 1, 'g/m'],
    ],
    calc: (s) => ({ fr: Math.sqrt(s.T / (s.u / 1000)) / (2 * s.L) }),
    formula: (s, c) => `f = (1/2L)·√(T/μ) = ${f(c.fr, 0)} Hz`,
    main: (c) => ['Pitch', c.fr, 'Hz'],
    read: (c) => [
      ['Pitch', f(c.fr, 0) + ' Hz'],
      ['vs concert A', f(c.fr / 440, 2) + '×'],
    ],
    idea: (s, c) => `String vibrates at f = (1/2L)√(T/μ) = ${f(c.fr, 0)} Hz. Shorter, tighter, or thinner raises pitch.`,
    goal: G(
      'Tune string to ~330 Hz (E4, ±5 Hz).',
      ['Keep tension 100 N and thickness 1 g/m.', 'Adjust length until ~330 Hz.', 'Press Pluck the string.'],
      ['Shorter raises pitch.', 'Try L ≈ 0.48 m.', '330 Hz = E4.'],
      (s, c) => Math.abs(c.fr - 330) <= 5,
      (s, c) => `Pitch is ${f(c.fr, 0)} Hz. Target 330 Hz.`
    ),
    predict: Q('Shorten the string (same tension). Note becomes…', ['Higher', 'Lower', 'Same'], 0, 'Shorter vibrates faster.'),
    quiz: [
      Q('Tightening string makes pitch…', ['Higher', 'Lower', 'Same'], 0, 'Higher tension = faster wave.'),
      Q('Thick bass strings play…', ['Lower notes', 'Higher notes', 'Same'], 0, 'Greater mass vibrates slower.'),
    ],
    draw(x, s, c, k) {
      const amp = !k.active ? 0 : 38 * Math.exp(-k.runClock * 1.1);
      const len = Math.min(560, s.L * 560), x0 = 40, mid = 170, w = Math.min(c.fr / 60, 14);
      x.fillStyle = k.mu;
      x.fillRect(x0 - 8, mid - 40, 8, 80);
      x.fillRect(x0 + len, mid - 40, 8, 80);
      x.strokeStyle = k.ac;
      x.lineWidth = s.u * 1.2 + 1;
      x.beginPath();
      for (let u = 0; u <= len; u += 3) {
        const y = mid - amp * Math.sin((P * u) / len) * Math.cos(2 * P * w * 0.3 * k.runClock);
        u ? x.lineTo(x0 + u, y) : x.moveTo(x0, y);
      }
      x.stroke();
      T(x, f(c.fr, 0) + ' Hz', 20, 30, k.ink, 22, 'left', 'bold ');
      T(x, `Length ${s.L} m · tension ${s.T} N · thickness ${s.u} g/m`, 20, 56, k.mu, 13);
      T(x, k.t0 == null ? 'String at rest — press Pluck the string.' : k.done ? 'Vibration damped.' : 'Vibrating…', 20, 326, k.mu, 12);
    },
  },
  {
    id: 'lever',
    topic: 'Mechanics',
    lvl: 'Beginner',
    name: 'Levers and the seesaw',
    blurb: 'Put weights on a seesaw and find out what makes it balance.',
    btn: 'Release the seesaw',
    dur: 3,
    snd: { w: 'sawtooth', a: 120, b: 90, l: 4, d: 2.5, n: [262, 196] },
    vars: [
      ['m1', 'Left weight', 1, 10, 1, 4, 'kg'],
      ['d1', 'Left distance', 1, 5, 0.5, 2, 'm'],
      ['m2', 'Right weight', 1, 10, 1, 2, 'kg'],
      ['d2', 'Right distance', 1, 5, 0.5, 3, 'm'],
    ],
    calc: (s) => ({ tl: s.m1 * s.d1, tr: s.m2 * s.d2 }),
    formula: (s, c) => `τ_L = ${s.m1}×${s.d1} = ${c.tl} vs τ_R = ${s.m2}×${s.d2} = ${c.tr}`,
    main: (c) => ['Left torque', c.tl, 'kg·m'],
    read: (c) => [
      ['Left torque', c.tl],
      ['Right torque', c.tr],
      ['Result', c.tl === c.tr ? 'Balanced' : c.tl > c.tr ? 'Left tilts down' : 'Right tilts down'],
    ],
    idea: (s, c) => `Turning effect = weight × distance. Left ${c.tl}, right ${c.tr}. Equal torques balance!`,
    goal: G(
      'Balance the seesaw.',
      ['Compare turning effects.', 'Match left and right.', 'Press Release the seesaw.'],
      ['Left is 4 × 2 = 8.', 'Make right equal 8.', 'Try 2 kg at 4 m.'],
      (s, c) => c.tl === c.tr,
      (s, c) => `Left ${c.tl} vs right ${c.tr}.`
    ),
    predict: Q('Heavy near middle, light far out. Can it balance?', ['Yes, if weight×distance matches', 'Never', 'Only equal weights'], 0, 'Distance multiplies torque.'),
    quiz: [
      Q('4 kg at 3 m balances how many kg at 6 m?', ['2 kg', '4 kg', '8 kg'], 0, '4×3 = 2×6.'),
      Q('Doubling distance from pivot…', ['Doubles turning effect', 'Halves it', 'No effect'], 0, 'Torque = force × distance.'),
    ],
    draw(x, s, c, k) {
      const tg = Math.max(-18, Math.min(18, (c.tl - c.tr) * 1.5));
      const ang = ((k.t0 == null ? 0 : tg * (1 - Math.exp(-k.runClock * 2.5))) * P) / 180;
      const cx = 320, cy = 215, H = 240;
      x.fillStyle = k.mu;
      x.beginPath();
      x.moveTo(cx, cy);
      x.lineTo(cx - 34, cy + 70);
      x.lineTo(cx + 34, cy + 70);
      x.fill();
      x.fillStyle = k.gr;
      x.fillRect(20, cy + 70, 600, 8);
      x.save();
      x.translate(cx, cy);
      x.rotate(-ang);
      x.fillStyle = k.ac;
      x.fillRect(-H, -8, 2 * H, 16);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(-H, -8, 2 * H, 16);
      [[-1, s.m1, s.d1], [1, s.m2, s.d2]].forEach(([sg, m, d]) => {
        const w = 18 + m * 4, px = sg * d * 44;
        x.fillStyle = k.am;
        x.fillRect(px - w / 2, -8 - w, w, w);
        x.strokeRect(px - w / 2, -8 - w, w, w);
        T(x, m + ' kg', px, -8 - w / 2 + 4, k.ink, 11, 'center', 'bold ');
      });
      x.restore();
      T(x, `Left: ${c.tl}`, 20, 36, k.ink, 15, 'left', 'bold ');
      T(x, `Right: ${c.tr}`, 620, 36, k.ink, 15, 'right', 'bold ');
      T(x, c.tl === c.tr ? 'BALANCED' : c.tl > c.tr ? 'Left goes down' : 'Right goes down', 320, 74, c.tl === c.tr ? k.ok : k.no, 18, 'center', 'bold ');
    },
  },
];
