import type { SimDef } from '../types/sim';
import { P, T, arrow, captionBanner, f, flow, plot, stepTag } from '../utils/canvasHelpers';
import { G, Q } from '../utils/simLogic';

export const SIMS_EX_4: SimDef[] = [
  {
    id: 'green',
    topic: 'Environment',
    lvl: 'Beginner',
    name: 'The greenhouse effect',
    blurb: 'See how carbon dioxide traps heat and warms the planet.',
    btn: 'Switch on the Sun',
    dur: 5,
    snd: { w: 'triangle', a: 180, b: 150, l: 18, d: 4.5, n: [294, 220] },
    vars: [['C', 'Carbon dioxide', 280, 800, 20, 420, 'ppm']],
    calc: (s) => {
      const dT = 3 * Math.log2(s.C / 280);
      return { dT, frac: Math.min(0.9, 0.15 + ((s.C - 280) / 800) * 1.1) };
    },
    formula: (s, c) => `ΔT = 3 × log₂(${s.C}/280) = +${f(c.dT, 1)} °C`,
    main: (c) => ['Extra warming', c.dT, '°C'],
    read: (c) => [
      ['Extra warming', '+' + f(c.dT, 1) + ' °C'],
      ['Avg. temperature', f(14 + c.dT, 1) + ' °C'],
      ['Heat trapped', f(c.frac * 100, 0) + '%'],
    ],
    idea: (s, c) => `Sunlight warms the ground, which radiates infrared heat upward. CO₂ traps ${f(c.frac * 100, 0)}% of that heat at ${s.C} ppm, adding +${f(c.dT, 1)} °C.`,
    goal: G(
      'Find the CO₂ level that warms Earth by +2.0 °C (±0.2 °C).',
      ['Slide CO₂ level.', 'Watch more heat bounce back.', 'Press Switch on the Sun.'],
      ['Try 440 ppm.', 'Every doubling adds 3 °C.', '440–450 ppm works.'],
      (s, c) => Math.abs(c.dT - 2) <= 0.2,
      (s, c) => `Extra warming is +${f(c.dT, 1)} °C. Target +2.0 °C.`
    ),
    predict: Q('More CO₂ makes Earth’s surface…', ['Warmer', 'Colder', 'No different'], 0, 'CO₂ traps escaping infrared heat.'),
    quiz: [
      Q('Greenhouse gases trap…', ['Heat leaving Earth', 'Sunlight arriving', 'Rain'], 0, 'Infrared radiation from ground.'),
      Q('Doubling CO₂ from 280 to 560 ppm warms Earth by…', ['3 °C', '30 °C', '0.3 °C'], 0, 'Climate sensitivity ~3 °C per doubling.'),
    ],
    draw(x, s, c, k) {
      const gy = 268, b1 = 112, b2 = 168, N = 10, tr = Math.round(c.frac * N), now = k.runClock;
      T(x, '☀️', 34, 52, k.ink, 40, 'center');
      T(x, 'Sunlight in (amber)', 74, 22, k.ink, 12, 'left', 'bold ');
      if (k.t0 != null) {
        for (let i = 0; i < 5; i++) {
          const p = (now * 0.4 + i / 5) % 1;
          x.fillStyle = k.am;
          x.beginPath();
          x.arc(100 + i * 80, 30 + p * (gy - 30), 6, 0, 2 * P);
          x.fill();
        }
      }
      x.fillStyle = k.ok;
      x.fillRect(20, gy, 440, 24);
      T(x, 'Ground', 30, gy + 17, k.sf, 12, 'left', 'bold ');
      x.globalAlpha = 0.25;
      x.fillStyle = k.mu;
      x.fillRect(20, b1, 440, b2 - b1);
      x.globalAlpha = 1;
      x.strokeStyle = k.mu;
      x.lineWidth = 2;
      x.strokeRect(20, b1, 440, b2 - b1);
      T(x, 'CO₂ blanket', 28, b1 + 14, k.ink, 12, 'left', 'bold ');
      for (let i = 0; i < Math.round(s.C / 16); i++) T(x, 'CO₂', 50 + ((i * 53) % 380) + ((i * 29) % 17), b1 + 32 + (i % 3) * 14, k.ink, 10, 'center');
      if (k.t0 != null) {
        for (let i = 0; i < N; i++) {
          const p = (now * 0.32 + i / N) % 1, b = i < tr;
          const y = b ? (p < 0.5 ? gy - (gy - b2) * 2 * p : b2 + (gy - b2) * (p - 0.5) * 2) : gy - (gy - 24) * p;
          x.fillStyle = k.no;
          x.beginPath();
          x.arc(48 + i * 40, y, 7, 0, 2 * P);
          x.fill();
        }
      }
      T(x, 'Red = infrared heat from ground', 270, 22, k.no, 12, 'left', 'bold ');
      const tx = 500, fr = Math.max(0, Math.min(1, (14 + c.dT - 10) / 12));
      x.fillStyle = k.gr;
      x.fillRect(tx, 60, 30, 240);
      x.fillStyle = k.no;
      x.fillRect(tx, 300 - 240 * fr, 30, 240 * fr);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(tx, 60, 30, 240);
      T(x, f(14 + c.dT, 1) + ' °C', tx + 15, 48, k.ink, 16, 'center', 'bold ');
      T(x, k.t0 == null ? 'Press Switch on the Sun to send sunlight in.' : `${N - tr}/10 escape · ${tr}/10 trapped`, 20, 326, k.ink, 13, 'left', 'bold ');
    },
  },
  {
    id: 'queue',
    topic: 'Computer science',
    lvl: 'Beginner',
    name: 'Stack vs queue',
    blurb: 'Add items to a stack and a queue, then take them out. Which comes out first?',
    btn: 'Add and remove',
    dur: 6,
    snd: { w: 'square', a: 220, b: 330, l: 6, p: 2, d: 5, n: [392, 330, 262] },
    vars: [['n', 'Items', 3, 8, 1, 5, '']],
    calc: (s) => ({ n: s.n }),
    main: (c) => ['Items', c.n, ''],
    read: (c) => [
      ['Stack pops first', 'item ' + c.n],
      ['Queue serves first', 'item 1'],
    ],
    idea: (s) => `Stack is LIFO (last in, first out — pops ${s.n} first); Queue is FIFO (first in, first out — serves 1 first).`,
    goal: G(
      'Run with 6 items and compare exit order.',
      ['Set items to 6.', 'Press Add and remove.', 'Compare outputs.'],
      ['Stack gives 6 first.', 'Queue gives 1 first.', 'Set n = 6.'],
      (s) => s.n === 6,
      (s) => `You have ${s.n} items. Set to 6.`
    ),
    predict: Q('Add A, B, C to a stack and pop one. You get…', ['C', 'A', 'B'], 0, 'LIFO pops the newest item.'),
    quiz: [
      Q('A queue gives back…', ['Oldest item first', 'Newest item first', 'Random item'], 0, 'FIFO.'),
      Q('Undo button works like…', ['A stack', 'A queue', 'A sorted list'], 0, 'Most recent action undone first.'),
    ],
    draw(x, s, c, k) {
      const n = s.n, K = k.t0 == null ? 0 : Math.min(2 * n, Math.floor(k.p * 2 * n) + (k.p > 0 ? 1 : 0));
      const st: number[] = [], q: number[] = [], so: number[] = [], qo: number[] = [];
      for (let i = 0; i < K; i++) {
        if (i < n) {
          st.push(i + 1);
          q.push(i + 1);
        } else {
          so.push(st.pop()!);
          qo.push(q.shift()!);
        }
      }
      const box = (i: number, px: number, py: number, w: number, h: number) => {
        x.fillStyle = `hsl(${i * 47},70%,62%)`;
        x.fillRect(px, py, w, h);
        x.strokeStyle = k.ink;
        x.lineWidth = 2;
        x.strokeRect(px, py, w, h);
        T(x, i, px + w / 2, py + h - 6, '#111', 14, 'center', 'bold ');
      };
      T(x, 'STACK: LIFO', 20, 28, k.ink, 15, 'left', 'bold ');
      T(x, 'QUEUE: FIFO', 340, 28, k.ink, 15, 'left', 'bold ');
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(60, 50);
      x.lineTo(60, 250);
      x.lineTo(150, 250);
      x.lineTo(150, 50);
      x.stroke();
      st.forEach((v, i) => box(v, 68, 224 - i * 24, 74, 22));
      x.beginPath();
      x.moveTo(340, 110);
      x.lineTo(620, 110);
      x.moveTo(340, 150);
      x.lineTo(620, 150);
      x.stroke();
      q.forEach((v, i) => box(v, 346 + i * 34, 114, 30, 32));
      T(x, K === 0 ? 'Press Add and remove.' : K <= n ? `Adding item ${K}` : 'Removing…', 20, 282, k.mu, 13, 'left', 'bold ');
      T(x, 'Stack out: ' + so.join(', '), 20, 312, k.ink, 14, 'left', 'bold ');
      T(x, 'Queue out: ' + qo.join(', '), 340, 312, k.ink, 14, 'left', 'bold ');
    },
  },
  {
    id: 'float',
    topic: 'Mechanics',
    lvl: 'Beginner',
    name: 'Floating and sinking',
    blurb: 'Drop an object in water and find out why some things float and others sink.',
    btn: 'Drop it in',
    dur: 3.5,
    snd: { w: 'sine', a: 400, b: 200, l: 6, d: 3, n: [392, 330] },
    vars: [['dn', 'Object density', 200, 2500, 50, 700, 'kg/m³']],
    calc: (s) => ({
      fr: Math.min(1, s.dn / 1000),
      res: s.dn < 1000 ? 'Floats' : s.dn === 1000 ? 'Hovers' : 'Sinks',
      ex: s.dn < 300 ? 'cork' : s.dn < 800 ? 'wood' : s.dn < 1000 ? 'ice' : s.dn === 1000 ? 'water' : s.dn < 2000 ? 'sand' : 'rock/metal',
    }),
    formula: (s, c) => `Submerged = min(1, ρ_obj/ρ_water) = ${s.dn}/1000 = ${f(c.fr * 100, 0)}%`,
    main: (c) => ['Submerged', c.fr * 100, '%'],
    read: (c) => [
      ['Result', c.res],
      ['Submerged', f(c.fr * 100, 0) + '%'],
      ['Water density', '1000 kg/m³'],
    ],
    idea: (s, c) => `Objects denser than 1000 kg/m³ sink; lighter objects float with ρ/1000 (${f(c.fr * 100, 0)}%) submerged.`,
    goal: G(
      'Make object float with ~50% submerged (±5%).',
      ['Slide density.', 'Watch submerged percentage.', 'Press Drop it in.'],
      ['50% of 1000.', 'Try 500 kg/m³.', 'Wood/ice density range.'],
      (s, c) => c.fr < 1 && Math.abs(c.fr - 0.5) <= 0.05,
      (s, c) => `${f(c.fr * 100, 0)}% submerged. Target 50%.`
    ),
    predict: Q('Solid steel sinks, steel ship floats because…', ['Ship overall density < water', 'Steel gets lighter', 'Salt holds it'], 0, 'Hollow hull contains air.'),
    quiz: [
      Q('Ice floats because it is…', ['Less dense than water', 'More dense', 'Colder'], 0, '~920 kg/m³.'),
      Q('Density 1500 kg/m³ in water will…', ['Sink', 'Float', 'Hover'], 0, 'Denser than water.'),
    ],
    draw(x, s, c, k) {
      const el = k.runClock, wl = 150, ty = s.dn < 1000 ? wl - (1 - c.fr) * 80 : 300 - 80;
      const y = k.t0 == null ? 40 : 40 + (ty - 40) * (1 - Math.exp(-el * 2.2)) + (s.dn < 1000 && k.active && el > 1.8 ? Math.sin(el * 4) * 3 : 0);
      x.fillStyle = k.ac;
      x.globalAlpha = 0.25;
      x.fillRect(100, wl, 260, 160);
      x.globalAlpha = 1;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(100, 60);
      x.lineTo(100, 310);
      x.lineTo(360, 310);
      x.lineTo(360, 60);
      x.stroke();
      x.fillStyle = k.am;
      x.fillRect(190, y, 80, 80);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(190, y, 80, 80);
      T(x, s.dn + ' kg/m³', 230, y + 46, k.ink, 13.5, 'center', 'bold ');
      // Clear opposing force arrows: Gravity vs Upward Buoyancy
      const gravLen = 28 + Math.min(40, s.dn / 55);
      const buoyLen = s.dn < 1000 ? gravLen : 38;
      arrow(x, 168, y + 40, 168, y + 40 + gravLen, k.no, 3);
      T(x, 'Weight', 162, y + 54, k.no, 11, 'right', 'bold ');
      if (y + 80 > wl) {
        arrow(x, 292, y + 45, 292, y + 45 - buoyLen, k.ok, 3);
        T(x, 'Buoyancy', 298, y + 38, k.ok, 11, 'left', 'bold ');
      }
      T(x, 'Water = 1000 kg/m³', 110, wl - 8, k.ac, 11.5, 'left', 'bold ');
      T(x, c.res.toUpperCase(), 420, 108, c.res === 'Floats' ? k.ok : k.no, 24, 'left', 'bold ');
      T(x, f(c.fr * 100, 0) + '% under water', 420, 138, k.ink, 15, 'left', 'bold ');
      T(x, 'Like ' + c.ex, 420, 164, k.mu, 14);
      captionBanner(
        x,
        k,
        s.dn < 1000
          ? `Lighter than water (${s.dn} < 1000): upward buoyancy balances weight at ${f(c.fr * 100, 0)}% submerged.`
          : `Denser than water (${s.dn} > 1000): gravity beats max buoyancy, so it sinks!`,
        312
      );
    },
  },
  {
    id: 'emag',
    topic: 'Electricity',
    lvl: 'Intermediate',
    name: 'Electromagnet',
    blurb: 'Wrap wire round a nail, add current and see how many paperclips it can lift.',
    btn: 'Switch on',
    dur: 3.5,
    snd: { w: 'sawtooth', a: 60, b: 120, l: 50, d: 3, n: [440, 330] },
    vars: [
      ['N', 'Turns of wire', 5, 100, 5, 20, ''],
      ['I', 'Current', 0.5, 5, 0.5, 1, 'A'],
    ],
    calc: (s) => ({ st: s.N * s.I, clips: Math.min(12, Math.floor((s.N * s.I) / 10)) }),
    formula: (s, c) => `NI = ${s.N} × ${s.I} A = ${c.st} A-turns → lifts ${c.clips} clips`,
    main: (c) => ['Paperclips lifted', c.clips, ''],
    read: (c) => [
      ['Magnet strength', c.st],
      ['Clips lifted', c.clips + ' of 12'],
    ],
    idea: (s, c) => `Strength scales with turns × current (${c.st}), lifting ${c.clips} clips.`,
    goal: G(
      'Lift at least 8 paperclips.',
      ['Raise turns and current.', 'Reach strength ≥ 80.', 'Press Switch on.'],
      ['Try 40 turns and 2 A.', 'N × I ≥ 80.', 'Both increase the field.'],
      (s, c) => c.clips >= 8,
      (s, c) => `Only ${c.clips} clips. Need strength ≥ 80.`
    ),
    predict: Q('Double current (same coil). Magnet becomes…', ['Stronger', 'Weaker', 'Same'], 0, 'Field is proportional to current.'),
    quiz: [
      Q('An electromagnet turns off by…', ['Stopping current', 'Cutting nail', 'Adding clips'], 0, 'No current, no field.'),
      Q('More turns make magnet…', ['Stronger', 'Weaker', 'Same'], 0, 'Each turn adds magnetic flux.'),
    ],
    draw(x, s, c, k) {
      const on = k.t0 != null, lift = on ? Math.min(c.clips, Math.floor(k.runClock * 4)) : 0, nx = 200;
      x.fillStyle = k.mu;
      x.fillRect(nx - 9, 50, 18, 130);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(nx - 9, 50, 18, 130);
      x.strokeStyle = on ? k.am : k.ink;
      x.lineWidth = 3;
      const turns = Math.round(s.N / 5);
      for (let i = 0; i < turns; i++) {
        const y = 60 + i * (110 / Math.max(1, turns));
        x.beginPath();
        x.ellipse(nx, y, 22, 6, 0, 0, 2 * P);
        x.stroke();
      }
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(nx + 22, 60);
      x.lineTo(380, 60);
      x.lineTo(380, 100);
      x.moveTo(nx + 22, 160);
      x.lineTo(380, 160);
      x.lineTo(380, 140);
      x.stroke();
      x.fillStyle = on ? k.ok : k.gr;
      x.fillRect(360, 100, 40, 40);
      x.strokeRect(360, 100, 40, 40);
      T(x, on ? 'ON' : 'OFF', 380, 126, k.ink, 13, 'center', 'bold ');
      if (on) {
        x.save();
        x.strokeStyle = k.ac;
        x.setLineDash([4, 4]);
        x.lineWidth = 1.5;
        for (let r = 1; r <= 2; r++) {
          x.beginPath();
          x.ellipse(nx, 115, 28 + r * 22, 72 + r * 12, 0, 0, 2 * P);
          x.stroke();
        }
        x.restore();
      }
      for (let i = 0; i < 12; i++) {
        if (i < lift) T(x, '📎', nx + (k.active ? Math.sin(k.runClock * 5 + i) * 3 : 0), 200 + i * 8, k.ink, 22, 'center');
        else T(x, '📎', 60 + (i - lift) * 36, 294, k.ink, 22, 'center');
      }
      T(x, 'Strength = ' + c.st + ' A-turns', 20, 26, k.ink, 15, 'left', 'bold ');
      stepTag(x, k, 1, `${s.I} A current`, 422, 60, k.am);
      stepTag(x, k, 2, `${s.N} wire coils`, 422, 92, k.ac);
      stepTag(x, k, 3, `Lifts ${on ? lift : 0} clips`, 422, 124, k.ok);
      captionBanner(
        x,
        k,
        on
          ? `Coil + current turns iron nail magnetic (blue field loops), lifting ${lift} of 12 paperclips.`
          : 'Press Switch on: electric current around the iron nail creates an instant magnet!',
        312
      );
    },
  },
  {
    id: 'gate',
    topic: 'Computer science',
    lvl: 'Beginner',
    name: 'Logic gates (all 7 gates)',
    blurb: 'Switch instantly between AND, OR, NOT, NAND, NOR, XOR, and XNOR and watch truth tables & current light up.',
    btn: 'Sweep truth table',
    dur: 4.8,
    lab: (v) => 'Gate: ' + ['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'XNOR'][v.g || 0],
    act: (v) => {
      v.g = v.g || 0;
      return 1;
    },
    click(px, py, v) {
      // Top canvas gate chips bar (7 clickable gates)
      if (py >= 8 && py <= 34) {
        const chipW = 62;
        const startX = 18;
        const idx = Math.floor((px - startX) / (chipW + 6));
        if (idx >= 0 && idx < 7 && px >= startX + idx * (chipW + 6) && px <= startX + idx * (chipW + 6) + chipW) {
          v.g = idx;
          return 1;
        }
      }
      if (px >= 24 && px <= 106) {
        if (py >= 56 && py <= 110) {
          v.a = 1 - v.a;
          return 1;
        }
        if (py >= 196 && py <= 250 && (v.g || 0) !== 2) {
          v.b = 1 - v.b;
          return 1;
        }
      }
      return 0;
    },
    snd: { w: 'square', a: 440, b: 660, l: 6, d: 2, n: [659, 784] },
    vars: [
      ['a', 'Input A (0/1)', 0, 1, 1, 0, ''],
      ['b', 'Input B (0/1)', 0, 1, 1, 0, ''],
    ],
    calc: (s) => {
      const g = Math.max(0, Math.min(6, s.g || 0));
      const A = s.a ? 1 : 0;
      const B = s.b ? 1 : 0;
      const evalGate = (gi: number, a: number, b: number) =>
        [a & b, a | b, 1 - a, 1 - (a & b), 1 - (a | b), a ^ b, 1 - (a ^ b)][gi];
      const names = ['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'XNOR'];
      return { g, nm: names[g], out: evalGate(g, A, B) };
    },
    main: (c) => ['Output', c.out, ''],
    read: (c) => [
      ['Gate', c.nm],
      ['Output', c.out ? 'ON (1)' : 'off (0)'],
    ],
    idea: (s, c) =>
      c.nm === 'NOT'
        ? `NOT inverts Input A=${s.a ? 1 : 0} to ${c.out}.`
        : `${c.nm} with A=${s.a ? 1 : 0}, B=${s.b ? 1 : 0} outputs ${c.out}. Millions of logic gates power every CPU.`,
    goal: G(
      'Make the current gate output ON (1).',
      ['Pick any gate above or toggle inputs A and B.', 'Light the output bulb.'],
      ['AND needs 1,1.', 'NOT inverts 0 → 1.', 'XOR needs inputs to differ; XNOR needs them to match.'],
      (s, c) => c.out === 1,
      (s, c) => `${c.nm} outputs 0 for A=${s.a ? 1 : 0}, B=${s.b ? 1 : 0}.`
    ),
    predict: Q('AND gate with A=1, B=0 outputs…', ['0 (off)', '1 (on)', 'Depends'], 0, 'Both must be 1.'),
    quiz: [
      Q('NAND gate outputs 0 ONLY when…', ['Both inputs are 1', 'Both are 0', 'Inputs differ'], 0, 'NAND = NOT (A AND B).'),
      Q('XNOR outputs 1 when…', ['Both inputs match (0,0 or 1,1)', 'Inputs differ', 'Only when both are 1'], 0, 'XNOR is the equality gate.'),
    ],
    draw(x, s, c, k) {
      const gates = ['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'XNOR'];
      const evalGate = (gi: number, a: number, b: number) =>
        [a & b, a | b, 1 - a, 1 - (a & b), 1 - (a | b), a ^ b, 1 - (a ^ b)][gi];
      const isNot = c.g === 2;
      const sweep = k.active;
      const ix = isNot ? Math.min(1, Math.floor(k.runClock / 2.2)) : Math.min(3, Math.floor(k.runClock / 1.2));
      const A = sweep ? (isNot ? [0, 1][ix] : [0, 0, 1, 1][ix]) : s.a ? 1 : 0;
      const B = sweep ? (isNot ? 0 : [0, 1, 0, 1][ix]) : s.b ? 1 : 0;
      const out = evalGate(c.g, A, B);

      // Top clickable 7-gate selector bar inside canvas
      gates.forEach((gn, gi) => {
        const bx = 18 + gi * 68;
        const act = c.g === gi;
        x.fillStyle = act ? k.ink : k.sf;
        x.strokeStyle = act ? k.ink : k.ln;
        x.lineWidth = 1.5;
        x.beginPath();
        x.roundRect(bx, 10, 62, 24, 6);
        x.fill();
        x.stroke();
        T(x, gn, bx + 31, 26, act ? k.sf : k.ink, 11.5, 'center', 'bold ');
      });

      const sw = (y: number, v: number, l: string, disabled = false) => {
        x.save();
        x.globalAlpha = disabled ? 0.25 : 1;
        x.fillStyle = v ? k.ok : k.gr;
        x.beginPath();
        x.roundRect(30, y, 70, 34, 6);
        x.fill();
        x.strokeStyle = k.ink;
        x.lineWidth = 2;
        x.stroke();
        x.fillStyle = k.sf;
        x.beginPath();
        x.roundRect(v ? 66 : 34, y + 4, 30, 26, 4);
        x.fill();
        T(x, disabled ? `Input ${l} (unused)` : `Input ${l}: ${v ? 'ON (1)' : 'OFF (0)'}`, 30, y - 8, k.ink, 12.5, 'left', 'bold ');
        const ty = isNot ? 170 : y < 120 ? 142 : 198;
        const pts: Array<[number, number]> = [[100, y + 17], [190, y + 17], [190, ty], [232, ty]];
        x.strokeStyle = !disabled && v ? k.am : k.mu;
        x.lineWidth = 4;
        x.beginPath();
        pts.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])));
        x.stroke();
        if (!disabled && v && k.active) flow(x, k.runClock, pts, 0.5, k.ink, 7, 1);
        x.restore();
      };
      sw(72, A, 'A');
      sw(210, B, 'B', isNot);

      // Authentic IEEE/ANSI Gate Body
      const gx = 232;
      const gy = 115;
      const gw = 104;
      const gh = 110;
      const isInverted = c.g === 2 || c.g === 3 || c.g === 4 || c.g === 6;
      const hasXor = c.g === 5 || c.g === 6;
      const isAnd = c.g === 0 || c.g === 3;
      const isOrLike = c.g === 1 || c.g === 4 || c.g === 5 || c.g === 6;

      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      if (isNot) {
        x.beginPath();
        x.moveTo(gx, gy + 12);
        x.lineTo(gx + gw - 16, gy + gh / 2);
        x.lineTo(gx, gy + gh - 12);
        x.closePath();
        x.fill();
        x.stroke();
      } else if (isAnd) {
        x.beginPath();
        x.moveTo(gx, gy);
        x.lineTo(gx + gw * 0.45, gy);
        x.arc(gx + gw * 0.45, gy + gh / 2, gh / 2, -P / 2, P / 2);
        x.lineTo(gx, gy + gh);
        x.closePath();
        x.fill();
        x.stroke();
      } else if (isOrLike) {
        if (hasXor) {
          x.beginPath();
          x.moveTo(gx - 12, gy);
          x.quadraticCurveTo(gx + 8, gy + gh / 2, gx - 12, gy + gh);
          x.stroke();
        }
        x.beginPath();
        x.moveTo(gx, gy);
        x.quadraticCurveTo(gx + gw * 0.55, gy, gx + gw - 8, gy + gh / 2);
        x.quadraticCurveTo(gx + gw * 0.55, gy + gh, gx, gy + gh);
        x.quadraticCurveTo(gx + 22, gy + gh / 2, gx, gy);
        x.closePath();
        x.fill();
        x.stroke();
      }

      if (isInverted) {
        x.fillStyle = k.sf;
        x.beginPath();
        x.arc(gx + gw - (isNot ? 8 : 0), gy + gh / 2, 7.5, 0, 2 * P);
        x.fill();
        x.stroke();
      }

      T(x, c.nm, gx + (isNot ? 28 : 48), gy + gh / 2 + 7, k.ac, 18, 'center', 'bold ');

      const outStart = gx + gw + (isInverted ? 8 : 0);
      x.strokeStyle = out ? k.am : k.mu;
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(outStart, 170);
      x.lineTo(400, 170);
      x.stroke();
      if (out && k.active) flow(x, k.runClock, [[outStart, 170], [400, 170]], 0.6, k.ink, 3, 1);

      x.save();
      if (out) {
        x.shadowColor = k.am;
        x.shadowBlur = 28;
      }
      x.fillStyle = out ? k.am : k.gr;
      x.beginPath();
      x.arc(430, 170, 28, 0, 2 * P);
      x.fill();
      x.restore();
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.beginPath();
      x.arc(430, 170, 28, 0, 2 * P);
      x.stroke();
      T(x, out ? 'ON' : 'off', 430, 176, out ? '#fff' : k.ink, 15, 'center', 'bold ');

      T(x, 'Truth table: ' + c.nm, 474, 70, k.ink, 13, 'left', 'bold ');
      const rows = isNot ? [[0, 0], [1, 0]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
      rows.forEach(([a, b], i) => {
        const o = evalGate(c.g, a, b);
        const y = 96 + i * 28;
        const on = isNot ? a === A : a === A && b === B;
        if (on) {
          x.fillStyle = k.am;
          x.globalAlpha = 0.25;
          x.beginPath();
          x.roundRect(468, y - 16, 156, 24, 5);
          x.fill();
          x.globalAlpha = 1;
        }
        T(x, isNot ? `A=${a} → ${o}` : `A=${a} B=${b} → ${o}`, 476, y, k.ink, 13, 'left', on ? 'bold ' : '');
      });
      const rules = [
        'AND: ON only if BOTH inputs are 1',
        'OR: ON if AT LEAST ONE input is 1',
        'NOT: Flips input (0 → 1, 1 → 0)',
        'NAND: OFF only when BOTH inputs are 1',
        'NOR: ON only when BOTH inputs are 0',
        'XOR: ON only when A and B DIFFER',
        'XNOR: ON only when A and B MATCH',
      ];
      stepTag(x, k, '!', 'Click A/B or any gate chip above', 24, 272, k.ac);
      captionBanner(x, k, `${rules[c.g]}  (Output = ${out})`, 312, out ? k.ok : k.mu);
    },
  },
  {
    id: 'pyth',
    topic: 'Mathematics',
    lvl: 'Intermediate',
    name: 'Pythagoras: squares on a triangle',
    blurb: 'Build squares on the sides of a right triangle and see how their areas add up.',
    btn: 'Show the squares',
    dur: 3.5,
    snd: { w: 'triangle', a: 300, b: 600, l: 3, d: 3, n: [392, 523] },
    vars: [
      ['a', 'Short side a', 1, 12, 1, 3, ''],
      ['b', 'Short side b', 1, 12, 1, 4, ''],
    ],
    calc: (s) => ({ c: Math.sqrt(s.a * s.a + s.b * s.b) }),
    formula: (s, c) => `c = √(${s.a}² + ${s.b}²) = √${s.a * s.a + s.b * s.b} = ${f(c.c, 2)}`,
    main: (c) => ['Long side c', c.c, ''],
    read: (c) => [
      ['Hypotenuse c', f(c.c, 2)],
      ['Whole number?', Number.isInteger(+f(c.c, 6)) ? 'Yes' : 'No'],
    ],
    idea: (s, c) => `${s.a}² + ${s.b}² = ${s.a * s.a + s.b * s.b}, so hypotenuse c = ${f(c.c, 2)}.`,
    goal: G(
      'Make long side exactly 13.',
      ['Adjust a and b.', 'Check hypotenuse readout.', 'Press Show the squares.'],
      ['a² + b² = 169.', 'Try 5 and 12.', '5-12-13 triangle.'],
      (s, c) => Math.abs(c.c - 13) < 1e-9,
      (s, c) => `c = ${f(c.c, 2)}. Target 13.`
    ),
    predict: Q('Square on longest side equals…', ['Sum of other two squares', 'Difference', 'Product'], 0, 'a² + b² = c².'),
    quiz: [
      Q('Legs 6 and 8 give hypotenuse…', ['10', '14', '12'], 0, '36 + 64 = 100 → 10.'),
      Q('Theorem holds for…', ['Right-angled triangles', 'Any triangle', 'Equilateral only'], 0, 'Needs a 90° angle.'),
    ],
    draw(x, s, c, k) {
      const u = 7, x0 = 170, y0 = 190, el = k.t0 == null ? 0 : k.runClock;
      const A = Math.min(1, el), B = Math.min(1, Math.max(0, el - 1)), C = Math.min(1, Math.max(0, el - 2));
      const a = s.a * u, b = s.b * u;
      x.fillStyle = k.gr;
      x.beginPath();
      x.moveTo(x0, y0);
      x.lineTo(x0 + b, y0);
      x.lineTo(x0, y0 - a);
      x.closePath();
      x.fill();
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.stroke();
      x.strokeRect(x0, y0 - 12, 12, 12);
      const sq = (pts: Array<[number, number]>, col: string, al: number, txt: string, cx: number, cy: number) => {
        x.globalAlpha = 0.15 + 0.5 * al;
        x.fillStyle = col;
        x.beginPath();
        pts.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])));
        x.closePath();
        x.fill();
        x.globalAlpha = 1;
        x.strokeStyle = col;
        x.lineWidth = 3;
        x.stroke();
        T(x, txt, cx, cy, k.ink, 14, 'center', 'bold ');
      };
      sq([[x0, y0 - a], [x0 - a, y0 - a], [x0 - a, y0], [x0, y0]], k.ac, A, 'a²=' + s.a * s.a, x0 - a / 2, y0 - a / 2 + 5);
      sq([[x0, y0], [x0 + b, y0], [x0 + b, y0 + b], [x0, y0 + b]], k.ok, B, 'b²=' + s.b * s.b, x0 + b / 2, y0 + b / 2 + 5);
      sq([[x0, y0 - a], [x0 + b, y0], [x0 + b + a, y0 - b], [x0 + a, y0 - a - b]], k.am, C, 'c²=' + (s.a * s.a + s.b * s.b), x0 + (b + a) / 2, y0 - a / 2 - b / 2 + 5);
      T(x, `${s.a * s.a} + ${s.b * s.b} = ${s.a * s.a + s.b * s.b}`, 470, 150, k.ink, 22, 'left', 'bold ');
      T(x, 'c = ' + f(c.c, 2), 470, 184, k.ink, 16, 'left', 'bold ');
    },
  },
  {
    id: 'state',
    topic: 'Chemistry',
    lvl: 'Beginner',
    name: 'States of matter',
    blurb: 'Heat or cool water and watch its particles change from solid to liquid to gas.',
    btn: 'Check the state',
    dur: 4,
    snd: { w: 'sine', a: 300, b: 700, l: 25, d: 3.5, n: [440, 554] },
    vars: [['T', 'Temperature', -40, 140, 5, 20, '°C']],
    calc: (s) => ({
      st: s.T <= 0 ? 'Solid (ice)' : s.T < 100 ? 'Liquid water' : 'Gas (steam)',
      mo: s.T <= 0 ? 'Vibrate in place' : s.T < 100 ? 'Slide past each other' : 'Fly freely',
    }),
    main: () => ['Temperature', 0, ''],
    read: (c) => [
      ['State', c.st],
      ['Particles', c.mo],
    ],
    idea: (s, c) => `At ${s.T} °C water is ${c.st.toLowerCase()}: ${c.mo.toLowerCase()}.`,
    goal: G(
      'Turn water into steam (≥100 °C).',
      ['Raise temperature.', 'Watch particles spread out.', 'Stop ≥100 °C.'],
      ['Water boils at 100 °C.', 'Try 110 °C.', 'Particles fly freely.'],
      (s) => s.T >= 100,
      (s, c) => `At ${s.T} °C it is ${c.st.toLowerCase()}. Heat further.`
    ),
    predict: Q('Heat a liquid. Its particles…', ['Move faster and spread', 'Stop', 'Grow larger'], 0, 'Thermal energy increases motion.'),
    quiz: [
      Q('Water freezes at…', ['0 °C', '100 °C', '50 °C'], 0, '0 °C.'),
      Q('In gas, particles are…', ['Far apart & fast', 'Locked in lattice', 'Stationary'], 0, 'Weak intermolecular forces at high T.'),
    ],
    draw(x, s, c, k) {
      const tri = (u: number) => {
        u = ((u % 2) + 2) % 2;
        return u < 1 ? u : 2 - u;
      };
      const sp = Math.sqrt(s.T + 273) / 17, m = s.T <= 0 ? 0 : s.T < 100 ? 1 : 2;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(20, 60, 320, 250);
      for (let i = 0; i < 36; i++) {
        const a = (i * 0.618034) % 1, b = (i * 0.381966 + 0.3) % 1;
        let px: number, py: number;
        if (m === 0) {
          px = 60 + (i % 6) * 44 + 3 * Math.sin(k.runClock * 9 + i);
          py = 110 + Math.floor(i / 6) * 40 + 3 * Math.cos(k.runClock * 8 + i);
        } else if (m === 1) {
          px = 34 + tri(a * 2 + sp * 0.5 * k.runClock) * 292;
          py = 170 + tri(b * 2 + sp * 0.4 * k.runClock) * 126;
        } else {
          px = 34 + tri(a * 2 + sp * 1.3 * k.runClock) * 292;
          py = 74 + tri(b * 2 + sp * 1.1 * k.runClock) * 226;
        }
        x.fillStyle = k.ac;
        x.strokeStyle = k.sf;
        x.lineWidth = 1.5;
        x.beginPath();
        x.arc(px, py, 9, 0, 2 * P);
        x.fill();
        x.stroke();
      }
      T(x, ['🧊', '💧', '☁️'][m], 480, 120, k.ink, 56, 'center');
      T(x, c.st, 480, 170, k.ink, 20, 'center', 'bold ');
      T(x, s.T + ' °C', 480, 202, k.ink, 26, 'center', 'bold ');
      T(x, c.mo, 480, 232, k.mu, 14, 'center', 'bold ');
    },
  },
  {
    id: 'rgb',
    topic: 'Waves & Light',
    lvl: 'Beginner',
    name: 'Mixing coloured light',
    blurb: 'Mix red, green and blue light the way a screen does and see every colour appear.',
    btn: 'Shine the lights',
    dur: 3,
    snd: { w: 'sine', a: 440, b: 880, l: 3, d: 3, n: [523, 659, 784] },
    vars: [
      ['R', 'Red', 0, 255, 5, 255, ''],
      ['G', 'Green', 0, 255, 5, 200, ''],
      ['B', 'Blue', 0, 255, 5, 0, ''],
    ],
    calc: (s) => ({
      hex: '#' + [s.R, s.G, s.B].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase(),
      br: (s.R + s.G + s.B) / 7.65,
    }),
    main: (c) => ['Brightness', c.br, '%'],
    read: (c) => [
      ['Hex code', c.hex],
      ['Brightness', f(c.br, 0) + '%'],
    ],
    idea: (s, c) => `Additive light mixes RGB to produce ${c.hex}. Full red + green = yellow; all three = white.`,
    goal: G(
      'Make pure yellow (#FFFF00).',
      ['Set Red to 255.', 'Set Green to 255.', 'Set Blue to 0.'],
      ['Red + green light = yellow.', 'Blue = 0.', 'RGB(255,255,0).'],
      (s) => s.R === 255 && s.G === 255 && s.B === 0,
      (s, c) => `Colour is ${c.hex}. Target #FFFF00.`
    ),
    predict: Q('Red + green light makes…', ['Yellow', 'Brown', 'Purple'], 0, 'Additive mixing.'),
    quiz: [
      Q('Full R, G, B light makes…', ['White', 'Black', 'Grey'], 0, 'All wavelengths combine into white.'),
      Q('Screens create colours using…', ['Red, green, blue light', 'Paint', 'Cyan only'], 0, 'RGB subpixels.'),
    ],
    draw(x, s, c, k) {
      const e = k.t0 == null ? 1 : 1 - (1 - k.p) ** 3;
      x.fillStyle = '#000';
      x.fillRect(20, 40, 330, 270);
      x.globalCompositeOperation = 'lighter';
      ([[60, 90, 130, 130, s.R, 'R'], [310, 90, 240, 130, s.G, 'G'], [185, 285, 185, 225, s.B, 'B']] as Array<[number, number, number, number, number, string]>).forEach(
        ([sx, sy, fx, fy, v, ch]) => {
          const cx = sx + (fx - sx) * e, cy = sy + (fy - sy) * e;
          x.fillStyle = ch === 'R' ? `rgb(${v},0,0)` : ch === 'G' ? `rgb(0,${v},0)` : `rgb(0,0,${v})`;
          x.beginPath();
          x.arc(cx, cy, 85, 0, 2 * P);
          x.fill();
        }
      );
      x.globalCompositeOperation = 'source-over';
      x.fillStyle = `rgb(${s.R},${s.G},${s.B})`;
      x.fillRect(400, 80, 200, 120);
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(400, 80, 200, 120);
      T(x, c.hex, 500, 230, k.ink, 22, 'center', 'bold ');
      T(x, `rgb(${s.R}, ${s.G}, ${s.B})`, 500, 256, k.mu, 14, 'center');
    },
  },
  {
    id: 'gravj',
    topic: 'Earth & Space',
    lvl: 'Beginner',
    name: 'Jumping on other worlds',
    blurb: 'Change gravity and see how high the same jump goes on the Moon, Mars or Jupiter.',
    btn: 'Jump!',
    dur: 3.5,
    snd: { w: 'triangle', a: 150, b: 300, l: 0.8, d: 3.5, n: [330, 262] },
    vars: [['g', 'Gravity', 1, 26, 0.2, 9.8, 'm/s²']],
    calc: (s) => ({ h: 4.5 / s.g, t: 6 / s.g, w: 60 * s.g }),
    formula: (s, c) => `h = v₀²/(2g) = 9/(2 × ${s.g}) = ${f(c.h, 2)} m`,
    main: (c) => ['Jump height', c.h, 'm'],
    read: (c) => [
      ['Jump height', f(c.h, 2) + ' m'],
      ['Air time', f(c.t, 2) + ' s'],
      ['60 kg weight', f(c.w, 0) + ' N'],
    ],
    idea: (s, c) => `With 3 m/s takeoff, peak height is 4.5 ÷ ${s.g} = ${f(c.h, 2)} m.`,
    goal: G(
      'Find gravity where jump reaches ~2.0 m (±0.2 m).',
      ['Lower gravity.', 'Watch Jump height.', 'Press Jump!'],
      ['h = 4.5 ÷ g.', 'Try ~2.2 m/s².', '2.1–2.4 m/s² works.'],
      (s, c) => Math.abs(c.h - 2) <= 0.2,
      (s, c) => `Jump height is ${f(c.h, 2)} m. Target 2.0 m.`
    ),
    predict: Q('On the Moon, the same jump is…', ['Higher', 'Lower', 'Same'], 0, 'Weak gravity pulls down slower.'),
    quiz: [
      Q('Your mass on the Moon vs Earth is…', ['The same', 'Smaller', 'Zero'], 0, 'Mass is invariant.'),
      Q('Jupiter gravity (~25 m/s²) gives…', ['Very low jumps', 'Giant jumps', 'Same'], 0, 'Strong gravity pulls fast.'),
    ],
    draw(x, s, c, k) {
      const gy = 290, sc = 70, T0 = c.t;
      const tt = k.t0 == null ? 0 : Math.min(T0, k.p * T0);
      const yy = tt < T0 ? 3 * tt - 0.5 * s.g * tt * tt : 0, eh = 0.4592;
      x.fillStyle = k.ok;
      x.fillRect(20, gy, 600, 20);
      x.setLineDash([5, 5]);
      x.strokeStyle = k.mu;
      x.lineWidth = 1.5;
      x.beginPath();
      x.moveTo(20, gy - eh * sc - 60);
      x.lineTo(400, gy - eh * sc - 60);
      x.stroke();
      x.setLineDash([]);
      T(x, 'Earth jump = ' + f(eh, 2) + ' m', 404, gy - eh * sc - 56, k.mu, 12, 'left', 'bold ');
      x.globalAlpha = 0.25;
      T(x, '🧍', 200, gy - eh * sc - 4, k.ink, 56, 'center');
      x.globalAlpha = 1;
      T(x, '🧍', 300, gy - yy * sc - 4, k.ink, 56, 'center');
      T(x, `Gravity ${s.g} m/s² · Height ${f(c.h, 2)} m`, 20, 34, k.ink, 18, 'left', 'bold ');
    },
  },
  {
    id: 'echo',
    topic: 'Music & Sound',
    lvl: 'Beginner',
    name: 'Echoes',
    blurb: 'Shout at a wall and time how long the echo takes to come back.',
    btn: 'Shout!',
    dur: (s, c) => Math.max(1.2, c.dl + 0.6),
    snd: { w: 'sine', a: 520, b: 260, l: 2, d: 3, n: [523, 523, 392] },
    vars: [['d', 'Distance to wall', 5, 300, 5, 85, 'm']],
    calc: (s) => ({ dl: (2 * s.d) / 343 }),
    formula: (s, c) => `t = 2d/v = 2×${s.d}/343 = ${f(c.dl, 2)} s`,
    main: (c) => ['Echo delay', c.dl, 's'],
    read: (c) => [
      ['Echo delay', f(c.dl, 2) + ' s'],
      ['Speed of sound', '343 m/s'],
    ],
    idea: (s, c) => `Sound travels 2 × ${s.d} m = ${2 * s.d} m round-trip at 343 m/s, returning in ${f(c.dl, 2)} s.`,
    goal: G(
      'Find distance for 1.00 s echo delay (±0.05 s).',
      ['Move the wall farther.', 'Watch Echo delay.', 'Press Shout!'],
      ['2d = 343 m.', 'Try ~170 m.', '171.5 m is exact.'],
      (s, c) => Math.abs(c.dl - 1) <= 0.05,
      (s, c) => `Delay is ${f(c.dl, 2)} s. Target 1.00 s.`
    ),
    predict: Q('Stand twice as far. Echo takes…', ['Twice as long', 'Half as long', 'Same'], 0, 'Double round-trip distance.'),
    quiz: [
      Q('Speed of sound in air is…', ['~343 m/s', '3 m/s', '300,000 km/s'], 0, '343 m/s at 20 °C.'),
      Q('An echo is…', ['Sound reflecting off a surface', 'Wall making noise', 'Volume boost'], 0, 'Reflected sound wave.'),
    ],
    draw(x, s, c, k) {
      const run = k.t0 != null, ph = k.runClock, wx = 560, sx = 80, half = c.dl / 2;
      let px = sx, vis = false;
      if (run && ph < c.dl) {
        vis = true;
        px = ph < half ? sx + (wx - sx) * (ph / half) : wx - (wx - sx) * ((ph - half) / half);
      }
      T(x, '🗣️', sx - 10, 170, k.ink, 44, 'center');
      x.fillStyle = k.mu;
      x.fillRect(wx, 90, 26, 160);
      T(x, 'wall', wx + 13, 272, k.mu, 12, 'center', 'bold ');
      x.strokeStyle = k.gr;
      x.lineWidth = 3;
      x.setLineDash([6, 6]);
      x.beginPath();
      x.moveTo(sx + 30, 200);
      x.lineTo(wx, 200);
      x.stroke();
      x.setLineDash([]);
      T(x, s.d + ' m', (sx + wx) / 2, 222, k.ink, 13, 'center', 'bold ');
      if (vis) {
        const back = ph >= half;
        for (let j = 0; j < 3; j++) {
          x.strokeStyle = back ? k.am : k.ac;
          x.globalAlpha = 1 - j * 0.3;
          x.lineWidth = 4;
          x.beginPath();
          x.arc(px - (back ? -1 : 1) * j * 14, 170, 14, -1, 1);
          x.stroke();
        }
        x.globalAlpha = 1;
      }
      T(x, 'Echo delay: ' + f(c.dl, 2) + ' s', 20, 34, k.ink, 18, 'left', 'bold ');
      T(x, !run ? 'Press Shout!' : vis ? (ph < half ? 'Travelling to wall…' : 'Echo returning…') : 'ECHO heard!', 20, 60, k.mu, 13, 'left', 'bold ');
    },
  },
  {
    id: 'coaster',
    topic: 'Mechanics',
    lvl: 'Intermediate',
    name: 'Roller coaster energy',
    blurb: 'Release a cart from the top of a hill and watch height energy turn into motion.',
    btn: 'Release the cart',
    dur: 4,
    snd: { w: 'sawtooth', a: 80, b: 240, l: 8, d: 3.5, n: [262, 330] },
    vars: [
      ['h', 'Hill height', 5, 60, 1, 30, 'm'],
      ['l', 'Friction loss', 0, 60, 5, 0, '%'],
    ],
    calc: (s) => ({ v: Math.sqrt(2 * 9.8 * s.h * (1 - s.l / 100)) }),
    formula: (s, c) => `v = √(2·9.8·${s.h}·${f(1 - s.l / 100)}) = ${f(c.v, 1)} m/s`,
    main: (c) => ['Bottom speed', c.v * 3.6, 'km/h'],
    read: (c) => [
      ['Bottom speed', f(c.v * 3.6, 0) + ' km/h'],
      ['In m/s', f(c.v, 1) + ' m/s'],
    ],
    idea: (s, c) => `Potential energy mgh turns into kinetic ½mv², reaching ${f(c.v * 3.6, 0)} km/h at the bottom.`,
    goal: G(
      'Reach ~72 km/h (20 m/s) at bottom (±3 km/h).',
      ['Keep friction at 0%.', 'Tune hill height.', 'Press Release the cart.'],
      ['v² = 2 × 9.8 × h.', 'Try ~20 m.', '400 ÷ 19.6 ≈ 20.4 m.'],
      (s, c) => Math.abs(c.v * 3.6 - 72) <= 3,
      (s, c) => `Speed is ${f(c.v * 3.6, 0)} km/h. Target 72 km/h.`
    ),
    predict: Q('Start from twice the height. Bottom speed is…', ['~1.4× bigger', '2× bigger', 'Same'], 0, 'v ∝ √h.'),
    quiz: [
      Q('At top of hill energy is mostly…', ['Potential (height)', 'Kinetic', 'Heat'], 0, 'Stored gravitational potential.'),
      Q('Friction turns mechanical energy into…', ['Heat', 'Height', 'Gravity'], 0, 'Thermal dissipation.'),
    ],
    draw(x, s, c, k) {
      const gy = 292, hp = s.h * 3.5, p = k.t0 == null ? 0 : k.p;
      const X = (q: number) => (q < 0.4 ? 40 + (q / 0.4) * 220 : 260 + ((q - 0.4) / 0.6) * 340);
      const Y = (q: number) => (q < 0.4 ? gy - hp * Math.cos((P / 2) * (q / 0.4)) : gy);
      x.strokeStyle = k.ink;
      x.lineWidth = 4;
      x.beginPath();
      for (let i = 0; i <= 60; i++) {
        const q = i / 60;
        i ? x.lineTo(X(q), Y(q)) : x.moveTo(X(q), Y(q));
      }
      x.stroke();
      const cx = X(p), cy = Y(p), hh = (gy - cy) / hp, pe = hh, ke = (1 - hh) * (1 - s.l / 100);
      x.fillStyle = k.am;
      x.fillRect(cx - 16, cy - 20, 32, 16);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(cx - 16, cy - 20, 32, 16);
      ([['Potential energy', pe, k.ac], ['Kinetic energy', ke, k.am], ['Lost as heat', 1 - pe - ke, k.no]] as Array<[string, number, string]>).forEach(
        ([l, v, col], i) => {
          const y = 70 + i * 54;
          x.fillStyle = k.gr;
          x.fillRect(430, y, 180, 22);
          x.fillStyle = col;
          x.fillRect(430, y, 180 * Math.max(0, v), 22);
          x.strokeStyle = k.ink;
          x.lineWidth = 2;
          x.strokeRect(430, y, 180, 22);
          T(x, l, 430, y - 6, k.ink, 12, 'left', 'bold ');
        }
      );
      T(x, 'Bottom speed: ' + f(c.v * 3.6, 0) + ' km/h', 20, 28, k.ink, 16, 'left', 'bold ');
    },
  },
];
