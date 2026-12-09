import type { SimDef } from '../types/sim';
import { P, T, captionBanner, flow, f, fm, plot, stepTag } from '../utils/canvasHelpers';
import { G, Q } from '../utils/simLogic';

export const SIMS_EX_8: SimDef[] = [
  {
    id: 'pulley',
    topic: 'Mechanics',
    lvl: 'Beginner',
    name: 'Pulleys: lifting with less effort',
    blurb: 'Share a heavy load between several ropes and see how the pull gets easier.',
    btn: 'Lift the load',
    dur: 4,
    snd: { w: 'sawtooth', a: 90, b: 180, l: 6, d: 4, n: [262, 330] },
    vars: [
      ['m', 'Load', 5, 100, 5, 40, 'kg'],
      ['n', 'Ropes holding the load', 1, 6, 1, 2, ''],
    ],
    calc: (s) => ({ ef: (s.m * 9.8) / s.n, n: s.n }),
    formula: (s, c) => `Pull = (${s.m} kg × 9.8) ÷ ${s.n} ropes = ${f(c.ef, 0)} N · Rope pulled = ${s.n} × lift`,
    main: (c) => ['Pull needed', c.ef, 'N'],
    read: (c) => [
      ['Pull needed', `${f(c.ef, 0)} N`],
      ['Rope to pull for a 1 m lift', `${c.n} m`],
    ],
    idea: (s, c) =>
      `The load weighs ${f(s.m * 9.8, 0)} N. With ${s.n} rope${s.n > 1 ? 's' : ''} sharing it, each rope carries ${f(c.ef, 0)} N, so that is how hard you pull. The catch: to lift the load 1 m you must pull ${s.n} m of rope. You trade distance for force, and the work done stays the same.`,
    goal: G(
      'Lift the load with a pull of 100 N or less.',
      ['Look at the pull needed.', 'Add ropes until it drops under 100 N.', 'Press Lift the load to watch the rope.'],
      ['More supporting ropes share the weight.', 'Divide the weight by the ropes.', 'Try 4 ropes with a 40 kg load.'],
      (_s, c) => c.ef <= 100,
      (_s, c) => `You must pull ${f(c.ef, 0)} N. Aim for 100 N or less.`
    ),
    predict: Q(
      'Double the number of supporting ropes. The pull needed…',
      ['Halves', 'Doubles', 'Stays the same'],
      0,
      'The weight is shared between more ropes.'
    ),
    quiz: [
      Q('The price of an easier pull is…', ['Pulling more rope', 'A heavier load', 'Nothing'], 0, 'You pull farther with less force.'),
      Q(
        'The work done lifting a load is…',
        ['The same with or without pulleys', 'Smaller with pulleys', 'Bigger with pulleys'],
        0,
        'Force × distance stays equal.'
      ),
    ],
    draw(x, s, c, k) {
      const up = k.t0 == null ? 0 : k.p * 90;
      const top = 50;
      const by = 210 - up;
      x.fillStyle = k.mu;
      x.fillRect(150, top - 20, 200, 16);
      for (let i = 0; i < s.n; i++) {
        const px = 170 + i * (160 / Math.max(1, s.n - 1 || 1)) * (s.n > 1 ? 1 : 0) + (s.n === 1 ? 80 : 0);
        x.strokeStyle = k.ink;
        x.lineWidth = 3;
        x.beginPath();
        x.moveTo(px, top - 4);
        x.lineTo(px, by);
        x.stroke();
        x.fillStyle = k.sf;
        x.beginPath();
        x.arc(px, top + 6, 9, 0, 2 * P);
        x.fill();
        x.stroke();
      }
      x.fillStyle = k.am;
      x.fillRect(190, by, 120, 60);
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(190, by, 120, 60);
      T(x, `${s.m} kg`, 250, by + 36, k.ink, 16, 'center', 'bold ');
      const pl = Math.min(150, c.ef / 3);
      x.strokeStyle = k.no;
      x.fillStyle = k.no;
      x.lineWidth = 6;
      x.beginPath();
      x.moveTo(430, 120);
      x.lineTo(430, 120 + pl);
      x.stroke();
      x.beginPath();
      x.moveTo(430, 126 + pl);
      x.lineTo(420, 112 + pl);
      x.lineTo(440, 112 + pl);
      x.fill();
      T(x, 'You pull with', 430, 100, k.ink, 13, 'center', 'bold ');
      T(x, `${f(c.ef, 0)} N`, 430, 130 + pl + 26, k.ink, 22, 'center', 'bold ');
      T(
        x,
        `${s.n} rope${s.n > 1 ? 's' : ''} share the load · pull ${f((up / 90) * s.n, 1)} m of rope for a ${f(up / 90, 2)} m lift`,
        20,
        334,
        k.mu,
        12,
        'left',
        'bold '
      );
    },
  },

  {
    id: 'transformer',
    topic: 'Electricity',
    lvl: 'Intermediate',
    name: 'Transformers',
    blurb: 'Change the turns on two coils to step a voltage up or down.',
    btn: 'Switch on the AC',
    dur: 4,
    snd: { w: 'sawtooth', a: 100, b: 120, l: 50, d: 3, n: [440, 330] },
    vars: [
      ['np', 'Turns on the input coil', 50, 500, 50, 100, ''],
      ['ns', 'Turns on the output coil', 50, 500, 50, 200, ''],
      ['vp', 'Input voltage', 5, 240, 1, 12, 'V'],
    ],
    calc: (s) => {
      const vs = (s.vp * s.ns) / s.np;
      return {
        vs,
        ty: vs > s.vp ? 'Step-up (more voltage)' : vs < s.vp ? 'Step-down (less voltage)' : 'Same voltage',
      };
    },
    formula: (s, c) => `V_out = ${s.vp} V × (${s.ns} ÷ ${s.np}) = ${f(c.vs, 1)} V`,
    main: (c) => ['Output voltage', c.vs, 'V'],
    read: (c) => [
      ['Output voltage', `${f(c.vs, 1)} V`],
      ['Type', c.ty],
    ],
    idea: (s, c) =>
      `A transformer has two coils wound on an iron core. The alternating current in the input coil makes a changing magnetic field in the core, which pushes a voltage in the output coil. Output voltage = input voltage × output turns ÷ input turns = ${s.vp} × ${s.ns} ÷ ${s.np} = ${f(c.vs, 1)} V. More output turns make a step-up transformer, fewer make a step-down one. It only works with alternating current.`,
    goal: G(
      'Step 12 V up to 24 V (give or take 0.5 V).',
      ['Keep the input at 12 V.', 'Choose the turns on each coil.', 'Press Switch on the AC and compare the waves.'],
      ['Output ÷ input voltage = output turns ÷ input turns.', 'You need twice as many output turns.', 'Try 100 turns in and 200 turns out.'],
      (_s, c) => Math.abs(c.vs - 24) <= 0.5,
      (_s, c) => `The output is ${f(c.vs, 1)} V. The target is 24 V.`
    ),
    predict: Q(
      'More turns on the output coil than the input coil gives…',
      ['A higher output voltage', 'A lower output voltage', 'No change'],
      0,
      'The voltages follow the turns ratio.'
    ),
    quiz: [
      Q('Transformers only work with…', ['Alternating current (AC)', 'Direct current (DC)', 'No current'], 0, 'A steady DC makes no changing field.'),
      Q(
        'Power stations use step-up transformers to…',
        ['Send electricity far with less loss', 'Make it safe to touch', 'Make fuel cheaper'],
        0,
        'Higher voltage means lower current and less heat in the wires.'
      ),
    ],
    draw(x, s, c, k) {
      const idle = k.t0 == null;
      const ampScale = idle ? 0 : 1;
      const phase = k.runClock * 1.4;
      const w1 = Math.min(46, s.vp / 5 + 8);
      const w2 = Math.min(46, c.vs / 5 + 8);
      x.strokeStyle = k.mu;
      x.lineWidth = 18;
      x.strokeRect(250, 90, 140, 170);

      const coil = (cx: number, n: number, col: string) => {
        x.strokeStyle = col;
        x.lineWidth = 3;
        for (let i = 0; i < n; i++) {
          const y = 100 + i * (150 / Math.max(1, n));
          x.beginPath();
          x.ellipse(cx, y, 24, 6, 0, 0, 2 * P);
          x.stroke();
        }
      };
      coil(250, Math.round(s.np / 50), k.ac);
      coil(390, Math.round(s.ns / 50), k.no);

      const panels: Array<[number, number, string, string]> = [
        [40, w1, k.ac, `Input ${s.vp} V`],
        [500, w2, k.no, `Output ${f(c.vs, 1)} V`],
      ];
      panels.forEach(([ox, am, col, l]) => {
        x.strokeStyle = k.gr;
        x.lineWidth = 1;
        x.beginPath();
        x.moveTo(ox, 175);
        x.lineTo(ox + 110, 175);
        x.stroke();
        x.strokeStyle = col;
        x.lineWidth = 3;
        x.beginPath();
        for (let u = 0; u <= 110; u += 2) {
          const y = 175 - am * ampScale * Math.sin(2 * P * (u / 55 - phase));
          if (u) x.lineTo(ox + u, y);
          else x.moveTo(ox, y);
        }
        x.stroke();
        T(x, l, ox + 55, 262, k.ink, 13, 'center', 'bold ');
      });

      if (!idle) {
        flow(
          x,
          k.runClock,
          [
            [262, 102],
            [378, 102],
            [378, 248],
            [262, 248],
          ],
          0.35,
          k.am,
          8
        );
      }
      stepTag(x, k, 1, `In: ${s.np} turns`, 18, 52, k.ac);
      stepTag(x, k, 2, 'Iron core flux', 246, 52, k.am);
      stepTag(x, k, 3, `Out: ${s.ns} turns`, 474, 52, k.no);
      T(
        x,
        `${c.vs > s.vp ? 'STEP-UP' : c.vs < s.vp ? 'STEP-DOWN' : '1:1 RATIO'} (×${f(s.ns / s.np, 2)})`,
        320,
        28,
        k.ink,
        16,
        'center',
        'bold '
      );
      captionBanner(
        x,
        k,
        idle
          ? 'Switch on AC: changing input voltage sends magnetic loops through the core to boost or lower output!'
          : `Turns ratio ${s.ns}/${s.np} = ${f(s.ns / s.np, 2)}× transforms ${s.vp} V AC into ${f(c.vs, 1)} V AC.`,
        312
      );
    },
  },

  {
    id: 'cellsize',
    topic: 'Biology',
    lvl: 'Intermediate',
    name: 'Why cells are tiny',
    blurb: 'Grow a cell and see why a big cell cannot feed itself through its surface.',
    btn: 'Feed the cell',
    dur: 4,
    snd: { w: 'sine', a: 260, b: 400, l: 5, d: 4, n: [330, 392] },
    vars: [['sd', 'Side length of the cell', 1, 10, 1, 2, 'µm']],
    calc: (s) => ({ sa: 6 * s.sd * s.sd, v: s.sd ** 3, r: 6 / s.sd }),
    formula: (s, c) => `SA/V = (6 × ${s.sd}²) ÷ ${s.sd}³ = ${c.sa} ÷ ${c.v} = ${f(c.r, 2)} µm⁻¹`,
    main: (c) => ['Surface area ÷ volume', c.r, ''],
    read: (c) => [
      ['Surface area', `${c.sa} µm²`],
      ['Volume', `${c.v} µm³`],
      ['Surface ÷ volume', f(c.r, 2)],
    ],
    idea: (s, c) =>
      `Food and oxygen enter a cell through its surface, but the whole inside needs feeding. For a cube of side ${s.sd}, the surface is 6 × ${s.sd}² = ${c.sa} and the volume is ${s.sd}³ = ${c.v}. The ratio is ${f(c.r, 2)}. When the cell doubles in size, its volume grows 8 times but its surface only 4 times, so big cells starve. That is why living things are made of many tiny cells.`,
    goal: G(
      'Find a cell whose surface area to volume ratio is at least 3.',
      ['Make the cell smaller.', 'Watch the ratio number.', 'Press Feed the cell to see materials entering.'],
      ['Ratio = 6 ÷ side.', 'You need a side of 2 or less.', 'Try side length 2.'],
      (_s, c) => c.r >= 3,
      (_s, c) => `The ratio is ${f(c.r, 2)}. You need 3 or more.`
    ),
    predict: Q(
      'As a cell gets bigger, its surface area compared with its volume…',
      ['Shrinks', 'Grows', 'Stays the same'],
      0,
      'Volume grows faster than surface area.'
    ),
    quiz: [
      Q(
        'Why are cells so small?',
        ['Big cells cannot get enough materials through the surface', 'They are shy', 'Big cells weigh too much'],
        0,
        'The surface-to-volume ratio falls as size grows.'
      ),
      Q('A cube of side 2 has a surface area to volume ratio of…', ['3', '6', '1'], 0, '6 ÷ 2 = 3.'),
    ],
    draw(x, s, c, k) {
      const sz = 24 + s.sd * 20;
      const cx = 180;
      const cy = 170;
      const hungry = c.r < 1.2;
      x.fillStyle = hungry ? k.no : k.ok;
      x.globalAlpha = 0.35;
      x.fillRect(cx - sz / 2, cy - sz / 2, sz, sz);
      x.globalAlpha = 1;
      x.strokeStyle = k.ink;
      x.lineWidth = 4;
      x.strokeRect(cx - sz / 2, cy - sz / 2, sz, sz);

      const n = Math.min(60, Math.round(c.sa / 10) + 4);
      const feedTravel = k.t0 == null ? 0 : k.p;
      const reachFrac = hungry ? 0.35 : 0.85;
      for (let i = 0; i < n; i++) {
        const pCycle = k.t0 == null ? 0 : Math.min(1, feedTravel * 1.4 - (i % 5) * 0.08);
        const p = Math.max(0, pCycle);
        const side = i % 4;
        const t = (i * 0.37) % 1;
        const distFromMembrane = -26 + p * (26 + (sz / 2) * reachFrac);
        const off = sz / 2 - distFromMembrane;
        const px = side === 0 ? cx - sz / 2 + t * sz : side === 1 ? cx + off : side === 2 ? cx - sz / 2 + t * sz : cx - off;
        const py = side === 0 ? cy - off : side === 1 ? cy - sz / 2 + t * sz : side === 2 ? cy + off : cy - sz / 2 + t * sz;
        x.fillStyle = k.am;
        x.beginPath();
        x.arc(px, py, 4, 0, 2 * P);
        x.fill();
      }
      T(
        x,
        k.t0 == null
          ? 'Press Feed the cell to diffuse nutrients inward'
          : hungry
          ? 'The middle is starving!'
          : 'Food reaches the whole cell',
        cx,
        cy + sz / 2 + 50,
        hungry ? k.no : k.ok,
        14,
        'center',
        'bold '
      );
      const mx = Math.max(c.sa, c.v);
      const bars: Array<[string, number, string]> = [
        ['Surface area', c.sa, k.am],
        ['Volume (needs feeding)', c.v, k.ac],
      ];
      bars.forEach(([l, v, col], i) => {
        const y = 70 + i * 70;
        x.fillStyle = k.gr;
        x.fillRect(380, y, 230, 24);
        x.fillStyle = col;
        x.fillRect(380, y, (230 * v) / mx, 24);
        x.strokeStyle = k.ink;
        x.lineWidth = 2;
        x.strokeRect(380, y, 230, 24);
        T(x, `${l}: ${v}`, 380, y - 6, k.ink, 13, 'left', 'bold ');
      });
      T(x, `Ratio: ${f(c.r, 2)}`, 380, 240, k.ink, 24, 'left', 'bold ');
      T(x, 'Amber dots are food and oxygen entering through the surface.', 20, 334, k.mu, 12);
    },
  },

  {
    id: 'pupil',
    topic: 'Human Body',
    lvl: 'Beginner',
    name: 'Your pupil and light',
    blurb: 'Turn the room lights up and down and watch the pupil of the eye react.',
    btn: 'Change the light',
    dur: 3,
    snd: { w: 'sine', a: 300, b: 500, l: 3, d: 3, n: [392, 494] },
    vars: [['lx', 'Brightness of the room', 0, 10, 1, 5, '']],
    calc: (s) => {
      const d = 8 - (6 * s.lx) / 10;
      return { d, light: Math.pow(d / 8, 2) * 100 };
    },
    formula: (s, c) => `Pupil diameter = 8 − 0.6 × ${s.lx} = ${f(c.d, 1)} mm · Area ratio = ${f(c.light, 0)}%`,
    main: (c) => ['Pupil width', c.d, 'mm'],
    read: (c) => [
      ['Pupil width', `${f(c.d, 1)} mm`],
      ['Light let in', `${f(c.light, 0)}% of the maximum`],
    ],
    idea: (s, c) =>
      `The pupil is the black hole that lets light into the eye, and the iris around it is a ring of muscle that changes its size. In a bright room (${s.lx}/10) the pupil shrinks to ${f(c.d, 1)} mm to protect the retina. In the dark it widens to about 8 mm to gather as much light as possible, letting in ${f(c.light, 0)}% of the maximum.`,
    goal: G(
      'Make the pupil 3 mm wide or smaller.',
      ['Raise the brightness.', 'Watch the pupil shrink.', 'Press Change the light.'],
      ['Bright light makes the pupil small.', 'You need a very bright room.', 'Try brightness 9 or 10.'],
      (_s, c) => c.d <= 3,
      (_s, c) => `The pupil is ${f(c.d, 1)} mm. Make the room brighter.`
    ),
    predict: Q(
      'In a dark room your pupils…',
      ['Get bigger', 'Get smaller', 'Stay the same'],
      0,
      'They open up to collect more light.'
    ),
    quiz: [
      Q('The pupil is…', ['The hole that lets light in', 'The coloured ring', 'The eyelid'], 0, 'The iris is the coloured ring.'),
      Q('Pupils shrink in bright light to…', ['Protect the retina', 'See better in the dark', 'Look pretty'], 0, 'Too much light could damage it.'),
    ],
    draw(x, s, c, k) {
      const start = 8;
      const pd = k.t0 == null ? c.d : c.d + (start - c.d) * Math.exp(-k.runClock * 1.4);
      const cx = 250;
      const cy = 175;
      x.fillStyle = '#fff';
      x.beginPath();
      x.ellipse(cx, cy, 150, 100, 0, 0, 2 * P);
      x.fill();
      x.strokeStyle = k.ink;
      x.lineWidth = 4;
      x.stroke();
      x.fillStyle = '#3B7DD8';
      x.beginPath();
      x.arc(cx, cy, 72, 0, 2 * P);
      x.fill();
      x.strokeStyle = '#1d3f78';
      x.lineWidth = 2;
      for (let i = 0; i < 24; i++) {
        const a = (i * P) / 12;
        x.beginPath();
        x.moveTo(cx + Math.cos(a) * (pd * 8), cy + Math.sin(a) * (pd * 8));
        x.lineTo(cx + Math.cos(a) * 70, cy + Math.sin(a) * 70);
        x.stroke();
      }
      x.fillStyle = '#000';
      x.beginPath();
      x.arc(cx, cy, pd * 8, 0, 2 * P);
      x.fill();
      x.fillStyle = '#fff';
      x.beginPath();
      x.arc(cx - 12, cy - 12, 6, 0, 2 * P);
      x.fill();

      for (let i = 0; i < s.lx; i++) {
        x.strokeStyle = k.am;
        x.lineWidth = 3;
        x.beginPath();
        x.moveTo(430, 40 + i * 6);
        x.lineTo(390, 60 + i * 6);
        x.stroke();
      }
      T(x, 'Light', 450, 36, k.ink, 13, 'left', 'bold ');
      T(x, `Pupil: ${f(pd, 1)} mm`, 20, 34, k.ink, 18, 'left', 'bold ');
      T(x, 'The iris muscle changes the size of the pupil.', 20, 334, k.mu, 12);
    },
  },

  {
    id: 'pipe',
    topic: 'Music & Sound',
    lvl: 'Intermediate',
    name: 'Organ pipes',
    blurb: 'Make a pipe longer or shorter and hear how its note changes.',
    btn: 'Blow the pipe',
    dur: 3,
    snd: { real: 1, a: (_s, c) => c.fr, b: (_s, c) => c.fr, d: 2.8 },
    vars: [['L', 'Pipe length', 0.1, 3, 0.01, 1, 'm']],
    calc: (s) => ({ fr: 343 / (2 * s.L) }),
    formula: (s, c) => `f = 343 m/s ÷ (2 × ${s.L} m) = ${f(c.fr, 0)} Hz`,
    main: (c) => ['Note frequency', c.fr, 'Hz'],
    read: (c) => [
      ['Note frequency', `${f(c.fr, 0)} Hz`],
      ['Wavelength of the sound', `${f(343 / c.fr, 2)} m`],
    ],
    idea: (s, c) =>
      `Blowing across an open pipe makes the air inside vibrate in a standing wave. The wave fits exactly half a wavelength into the pipe, so the pitch is f = speed of sound ÷ (2 × length) = 343 ÷ (2 × ${s.L}) = ${f(c.fr, 0)} Hz. A long pipe makes a deep note and a short pipe makes a high one, which is why organs have pipes of many lengths.`,
    goal: G(
      'Make a pipe that plays concert A (440 Hz, give or take 10 Hz).',
      ['Shorten the pipe.', 'Watch the note frequency.', 'Press Blow the pipe and listen.'],
      ['Frequency = 343 ÷ (2 × length).', 'You need a length near 0.39 m.', 'Try 0.39 m.'],
      (_s, c) => Math.abs(c.fr - 440) <= 10,
      (_s, c) => `The pipe plays ${f(c.fr, 0)} Hz. The target is 440 Hz.`
    ),
    predict: Q(
      'A longer pipe plays a…',
      ['Lower note', 'Higher note', 'The same note'],
      0,
      'A longer air column vibrates more slowly.'
    ),
    quiz: [
      Q(
        'Organ pipes make sound by…',
        ['Air vibrating inside the pipe', 'Strings', 'Drums'],
        0,
        'The air column is the vibrating part.'
      ),
      Q('Halve the pipe length and the pitch…', ['Doubles', 'Halves', 'Stays the same'], 0, 'f is inversely proportional to length.'),
    ],
    draw(x, s, c, k) {
      const len = Math.min(560, s.L * 190);
      const x0 = 40;
      const cy = 170;
      const osc = k.active ? Math.cos(k.runClock * 12) : k.done ? 0.85 : 0;
      x.fillStyle = k.gr;
      x.fillRect(x0, cy - 34, len, 68);
      x.strokeStyle = k.ink;
      x.lineWidth = 4;
      x.strokeRect(x0, cy - 34, len, 68);

      if (k.t0 == null) {
        x.setLineDash([5, 5]);
        x.strokeStyle = k.mu;
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(x0, cy);
        x.lineTo(x0 + len, cy);
        x.stroke();
        x.setLineDash([]);
      } else {
        x.strokeStyle = k.ac;
        x.lineWidth = 4;
        x.beginPath();
        for (let u = 0; u <= len; u += 3) {
          const y = cy - 30 * Math.sin((P * u) / len) * osc;
          if (u) x.lineTo(x0 + u, y);
          else x.moveTo(x0 + u, y);
        }
        x.stroke();
        x.strokeStyle = k.ac;
        x.globalAlpha = 0.4;
        x.beginPath();
        for (let u = 0; u <= len; u += 3) {
          const y = cy + 30 * Math.sin((P * u) / len) * osc;
          if (u) x.lineTo(x0 + u, y);
          else x.moveTo(x0 + u, y);
        }
        x.stroke();
        x.globalAlpha = 1;
      }

      T(x, `Pipe ${s.L} m  →  ${f(c.fr, 0)} Hz`, 20, 40, k.ink, 20, 'left', 'bold ');
      T(
        x,
        k.t0 == null
          ? 'Press Blow the pipe to excite the standing sound wave inside.'
          : 'Half a wavelength fits in the pipe. The air swings most in the middle.',
        20,
        260,
        k.mu,
        13
      );
      T(x, 'Long pipe = deep note. Short pipe = high note.', 20, 334, k.mu, 12);
    },
  },

  {
    id: 'wind',
    topic: 'Environment',
    lvl: 'Intermediate',
    name: 'Wind turbines',
    blurb: 'See how wind speed and blade length decide how much clean power a turbine makes.',
    btn: 'Let the wind blow',
    dur: 4,
    snd: { w: 'sine', a: 120, b: 220, l: 4, p: 3, d: 4, n: [262, 330] },
    vars: [
      ['v', 'Wind speed', 2, 25, 1, 6, 'm/s'],
      ['r', 'Blade length', 10, 60, 5, 30, 'm'],
    ],
    calc: (s) => {
      const pw = 0.5 * 1.225 * P * s.r * s.r * s.v ** 3 * 0.4;
      return { mw: pw / 1e6, homes: pw / 1200 };
    },
    formula: (s, c) => `P = ½ × 1.225 × π(${s.r}²) × ${s.v}³ × 0.4 = ${f(c.mw, 2)} MW`,
    main: (c) => ['Power', c.mw, 'MW'],
    read: (c) => [
      ['Power made', `${f(c.mw, 2)} MW`],
      ['Homes powered', fm(c.homes)],
    ],
    idea: (s, c) =>
      `The power in wind is P = ½ × air density × swept area × speed³, and a turbine captures about 40% of it. The speed is cubed: double the wind and the power grows 8 times. Longer blades sweep a bigger circle (area grows with the square of the length). At ${s.v} m/s with ${s.r} m blades it makes ${f(c.mw, 2)} MW, enough for about ${fm(c.homes)} homes.`,
    goal: G(
      'Power at least 500 homes.',
      ['Raise the wind speed or the blade length.', 'Watch the homes powered.', 'Press Let the wind blow to spin the turbine.'],
      ['Wind speed matters most because it is cubed.', 'You need about 0.6 MW.', 'Try 10 m/s with 30 m blades.'],
      (_s, c) => c.homes >= 500,
      (_s, c) => `The turbine powers ${fm(c.homes)} homes. Aim for 500.`
    ),
    predict: Q(
      'The wind speed doubles. The power available becomes…',
      ['8 times bigger', '2 times bigger', '4 times bigger'],
      0,
      'Power depends on speed cubed.'
    ),
    quiz: [
      Q('Power from wind depends most on…', ['Wind speed (cubed)', 'Colour of the blades', 'Time of day'], 0, 'Double the speed, eight times the power.'),
      Q('Longer blades sweep…', ['A bigger area, so more power', 'Less air', 'The same power'], 0, 'Area grows with length squared.'),
    ],
    draw(x, s, c, k) {
      const a0 = k.t0 == null ? -P / 2 : -P / 2 + k.runClock * (s.v * 0.35);
      const cx = 250;
      const cy = 120;
      const bl = 40 + s.r * 1.4;
      x.fillStyle = k.mu;
      x.fillRect(cx - 8, cy, 16, 200);
      x.fillStyle = k.gr;
      x.fillRect(20, 300, 600, 20);
      for (let i = 0; i < 3; i++) {
        const a = a0 + (i * 2 * P) / 3;
        x.strokeStyle = k.ink;
        x.lineWidth = 8;
        x.beginPath();
        x.moveTo(cx, cy);
        x.lineTo(cx + bl * Math.cos(a), cy + bl * Math.sin(a));
        x.stroke();
        x.strokeStyle = k.sf;
        x.lineWidth = 4;
        x.beginPath();
        x.moveTo(cx, cy);
        x.lineTo(cx + bl * Math.cos(a), cy + bl * Math.sin(a));
        x.stroke();
      }
      x.fillStyle = k.ink;
      x.beginPath();
      x.arc(cx, cy, 9, 0, 2 * P);
      x.fill();
      for (let i = 0; i < 10; i++) {
        const p = k.t0 == null ? (i * 0.13) % 1 : (k.runClock * (0.2 + s.v / 25) + i / 10) % 1;
        x.strokeStyle = k.ac;
        x.globalAlpha = k.t0 == null ? 0.3 : 0.7;
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(20 + p * 200, 60 + i * 22);
        x.lineTo(50 + p * 200, 60 + i * 22);
        x.stroke();
        x.globalAlpha = 1;
      }
      T(x, `${f(c.mw, 2)} MW`, 480, 90, k.ink, 34, 'center', 'bold ');
      T(x, `${fm(c.homes)} homes powered`, 480, 122, k.ok, 16, 'center', 'bold ');
      x.fillStyle = k.gr;
      x.fillRect(400, 150, 160, 18);
      x.fillStyle = k.ok;
      x.fillRect(400, 150, Math.min(160, c.mw * 20), 18);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(400, 150, 160, 18);
      T(x, `Wind ${s.v} m/s · blades ${s.r} m`, 20, 334, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'lemon',
    topic: 'Economics',
    lvl: 'Intermediate',
    name: 'Break-even: the lemonade stand',
    blurb: 'Run a lemonade stand and find how many cups you must sell before you make a profit.',
    btn: 'Open the stand',
    dur: 4,
    snd: { w: 'triangle', a: 400, b: 600, l: 5, p: 3, d: 4, n: [392, 523] },
    vars: [
      ['pr', 'Price per cup', 1, 5, 0.25, 2, '$'],
      ['cost', 'Cost to make a cup', 0.25, 2, 0.25, 0.75, '$'],
      ['fx', 'Stall costs for the day', 10, 60, 5, 30, '$'],
    ],
    calc: (s) => {
      const m = s.pr - s.cost;
      return { m, be: m > 0 ? Math.ceil(s.fx / m) : Infinity };
    },
    formula: (s, c) =>
      isFinite(c.be) ? `Break-even = $${s.fx} ÷ ($${s.pr} − $${s.cost}) = ${c.be} cups` : `Margin ≤ $0 (never breaks even)`,
    main: (c) => ['Cups to break even', isFinite(c.be) ? c.be : 0, 'cups'],
    read: (c) => [
      ['Profit on each cup', `$${f(c.m, 2)}`],
      ['Break-even point', isFinite(c.be) ? `${c.be} cups` : 'never'],
    ],
    idea: (s, c) =>
      isFinite(c.be)
        ? `Each cup earns $${f(c.m, 2)} after the lemons and sugar ($${s.pr} − $${s.cost}). But the stall itself costs $${s.fx} however many you sell. Break-even is when the cups have paid off the stall: $${s.fx} ÷ $${f(c.m, 2)} = ${c.be} cups. Sell more than that and you make a profit.`
        : `Each cup costs as much to make as it sells for, so the stall never pays off. Raise the price or cut the cost.`,
    goal: G(
      'Break even by selling 20 cups or fewer.',
      ['Raise the price or cut the cost per cup.', 'Watch the break-even point.', 'Press Open the stand to watch the profit line.'],
      ['A bigger profit on each cup pays off the stall faster.', 'Break-even = stall costs ÷ profit per cup.', 'Try a price of $2.50.'],
      (_s, c) => isFinite(c.be) && c.be <= 20,
      (_s, c) => (isFinite(c.be) ? `You need ${c.be} cups. Aim for 20 or fewer.` : 'You make no profit per cup. Raise the price.')
    ),
    predict: Q(
      'Raise the price (same costs). Break-even needs…',
      ['Fewer cups', 'More cups', 'The same number'],
      0,
      'Each cup earns more toward the fixed cost.'
    ),
    quiz: [
      Q('Break-even means…', ['Income equals costs', 'Maximum profit', 'A loss'], 0, 'No profit and no loss.'),
      Q('Profit on each cup is…', ['Price minus cost to make', 'Price plus cost', 'Price times cost'], 0, 'What is left after the ingredients.'),
    ],
    draw(x, s, c, k) {
      const g = plot(x, k, 70, 48, 330, 222, 0, 100, -60, 120, { xLabel: 'Cups sold today', yLabel: 'Net profit ($)' });
      const run = k.t0 != null;
      const cups = run ? Math.min(100, Math.floor(k.p * 100)) : 0;
      const pf = (q: number) => q * c.m - s.fx;
      g.area((q) => Math.max(0, pf(q)), k.ok, 0.16, 0);
      g.area((q) => Math.min(0, pf(q)), k.no, 0.14, 0);
      g.line(pf, k.ac);
      T(x, 'PROFIT ZONE (+)', 390, 68, k.ok, 10.5, 'right', 'bold ');
      T(x, 'LOSS ZONE (−)', 80, 258, k.no, 10.5, 'left', 'bold ');
      if (isFinite(c.be) && c.be <= 100) {
        g.labelDot(c.be, 0, k.ok, `Even @ ${c.be}`);
      }
      if (run) g.dot(cups, Math.max(-60, Math.min(120, pf(cups))), k.am);
      const pr = pf(cups);
      T(x, `Cups sold: ${cups}`, 430, 90, k.ink, 20, 'left', 'bold ');
      T(x, `${pr >= 0 ? 'Profit $' : 'Loss $'}${f(Math.abs(pr), 2)}`, 430, 126, pr >= 0 ? k.ok : k.no, 22, 'left', 'bold ');
      T(x, '🍋', 480, 200, k.ink, 50, 'center');
      T(x, `Starts at −$${s.fx} stall cost; rises $${f(c.m, 2)} every cup you sell.`, 20, 330, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'rect',
    topic: 'Mathematics',
    lvl: 'Beginner',
    name: 'Fixed fence, biggest field',
    blurb: 'You have 40 m of fence. Which rectangle gives the biggest field?',
    btn: 'Fence it',
    dur: 1.4,
    snd: { w: 'sine', a: 300, b: 500, l: 2, d: 3, n: [523, 659] },
    vars: [['w', 'Width', 1, 19, 1, 4, 'm']],
    calc: (s) => ({ h: 20 - s.w, a: s.w * (20 - s.w) }),
    formula: (s, c) => `Area = ${s.w} m × (20 − ${s.w}) m = ${s.w} × ${c.h} = ${c.a} m²`,
    main: (c) => ['Area', c.a, 'm²'],
    read: (c) => [
      ['Height', `${c.h} m`],
      ['Area', `${c.a} m²`],
      ['Fence used', '40 m'],
    ],
    idea: (s, c) =>
      `The fence is 40 m, so width + height = 20. With width ${s.w} the height is ${c.h} and the area is ${s.w} × ${c.h} = ${c.a} m². Try other widths: the area rises, peaks, then falls again. The biggest area, 100 m², comes from a square (10 by 10). A long thin rectangle wastes fence.`,
    goal: G(
      'Find the rectangle with the biggest area.',
      ['Slide the width.', 'Watch the area readout and the bars.', 'Stop at the biggest area.'],
      ['The area goes up then down.', 'The best shape is perfectly even.', 'Try a width of 10.'],
      (s) => s.w === 10,
      (_s, c) => `The area is ${c.a} m². Keep looking for the peak.`
    ),
    predict: Q(
      'For a fixed fence length, which rectangle has the most area?',
      ['A square', 'A long thin one', 'They are all equal'],
      0,
      'The square is the most efficient.'
    ),
    quiz: [
      Q('A 10 by 10 square with 40 m of fence has area…', ['100 m²', '80 m²', '40 m²'], 0, '10 × 10.'),
      Q('A 2 by 18 rectangle also uses 40 m of fence. Its area is…', ['36 m²', '100 m²', '40 m²'], 0, '2 × 18 = 36.'),
    ],
    draw(x, s, c, k) {
      const u = 12;
      const ox = 30;
      const oy = 60;
      const gr = k.t0 == null ? 1 : k.p;
      x.fillStyle = k.ok;
      x.globalAlpha = 0.35;
      x.fillRect(ox, oy, s.w * u * gr, c.h * u);
      x.globalAlpha = 1;
      x.strokeStyle = k.ink;
      x.lineWidth = 4;
      x.strokeRect(ox, oy, s.w * u * gr, c.h * u);
      T(x, `${s.w} m`, ox + (s.w * u * gr) / 2, oy - 8, k.ink, 13, 'center', 'bold ');
      T(x, `${c.h} m`, ox + s.w * u * gr + 6, oy + (c.h * u) / 2, k.ink, 13, 'left', 'bold ');
      for (let w = 1; w <= 19; w++) {
        const a = w * (20 - w);
        const bh = (a / 100) * 200;
        const px = 330 + (w - 1) * 15;
        x.fillStyle = w === s.w ? k.am : k.gr;
        x.fillRect(px, 290 - bh, 13, bh);
        x.strokeStyle = k.ink;
        x.lineWidth = 1.5;
        x.strokeRect(px, 290 - bh, 13, bh);
      }
      T(x, 'Area for every width (amber = yours)', 330, 62, k.ink, 13, 'left', 'bold ');
      T(x, `Area ${c.a} m²`, 20, 300, k.ink, 22, 'left', 'bold ');
      T(x, 'Best: 100 m² at width 10', 330, 310, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'eclipse',
    topic: 'Earth & Space',
    lvl: 'Intermediate',
    name: 'Solar eclipse',
    blurb: 'Slide the Moon in front of the Sun and see when daytime goes dark.',
    btn: 'Move the Moon in',
    dur: 3,
    snd: { w: 'sine', a: 180, b: 120, l: 0.5, d: 3, n: [196, 262] },
    vars: [['off', 'Moon’s offset from the Sun', 0, 0.5, 0.025, 0.3, '°']],
    calc: (s) => {
      const r = 0.25;
      const d = s.off;
      const fr = d >= 2 * r ? 0 : (2 * r * r * Math.acos(d / (2 * r)) - (d / 2) * Math.sqrt(4 * r * r - d * d)) / (P * r * r);
      return { fr, ty: fr >= 0.99 ? 'Total eclipse' : fr > 0 ? 'Partial eclipse' : 'No eclipse' };
    },
    formula: (s, c) => `Moon offset = ${s.off}° · Sun blocked = ${f(c.fr * 100, 0)}% (${c.ty})`,
    main: (c) => ['Sun covered', c.fr * 100, '%'],
    read: (c) => [
      ['Sun covered', `${f(c.fr * 100, 0)}%`],
      ['Type', c.ty],
    ],
    idea: (s, c) =>
      `A solar eclipse happens when the Moon passes between the Earth and the Sun. By a lucky coincidence the Moon looks almost exactly as big in the sky as the Sun, because it is 400 times smaller but also 400 times closer. With the Moon ${s.off}° off centre it covers ${f(c.fr * 100, 0)}% of the Sun: ${c.ty.toLowerCase()}. Never look at the Sun directly without proper eclipse glasses.`,
    goal: G(
      'Make a total eclipse (the Moon covers the whole Sun).',
      ['Slide the Moon toward the centre.', 'Watch the percentage covered.', 'Press Move the Moon in to watch it arrive.'],
      ['The Moon must line up exactly.', 'Set the offset to 0.', 'Try 0°.'],
      (_s, c) => c.fr >= 0.99,
      (_s, c) => `The Sun is ${f(c.fr * 100, 0)}% covered. Line the Moon up exactly.`
    ),
    predict: Q(
      'A solar eclipse happens when the…',
      ['Moon passes between the Sun and Earth', 'Earth passes between the Sun and Moon', 'Sun goes out'],
      0,
      'The Moon blocks the sunlight.'
    ),
    quiz: [
      Q(
        'Looking straight at the Sun during an eclipse is…',
        ['Dangerous without special glasses', 'Safe', 'Good for your eyes'],
        0,
        'It can burn the retina.'
      ),
      Q(
        'Total eclipses are possible because…',
        ['The Moon and Sun look almost the same size', 'The Sun is small', 'The Moon is hot'],
        0,
        'It is a cosmic coincidence.'
      ),
    ],
    draw(x, s, _c, k) {
      const pos = k.t0 == null ? s.off : s.off + (1 - k.p) * 0.5;
      const r = 0.25;
      const fr = pos >= 2 * r ? 0 : (2 * r * r * Math.acos(pos / (2 * r)) - (pos / 2) * Math.sqrt(4 * r * r - pos * pos)) / (P * r * r);
      const R = 80;
      const cx = 320;
      const cy = 170;
      const mx = cx + pos * 360;
      x.fillStyle = '#10152e';
      x.globalAlpha = 0.25 + 0.55 * fr;
      x.fillRect(20, 40, 600, 260);
      x.globalAlpha = 1;
      if (fr > 0.95) {
        x.save();
        x.shadowColor = '#fff';
        x.shadowBlur = 40;
        x.strokeStyle = '#fff';
        x.lineWidth = 6;
        x.beginPath();
        x.arc(cx, cy, R + 4, 0, 2 * P);
        x.stroke();
        x.restore();
      }
      x.fillStyle = k.am;
      x.beginPath();
      x.arc(cx, cy, R, 0, 2 * P);
      x.fill();
      x.fillStyle = '#161a2c';
      x.beginPath();
      x.arc(mx, cy, R, 0, 2 * P);
      x.fill();
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.stroke();
      T(x, `Sun covered: ${f(fr * 100, 0)}%`, 20, 30, k.ink, 18, 'left', 'bold ');
      T(
        x,
        fr >= 0.99 ? 'TOTAL ECLIPSE: day turns to twilight' : fr > 0 ? 'Partial eclipse' : 'No eclipse yet',
        20,
        334,
        fr >= 0.99 ? k.ok : k.mu,
        13,
        'left',
        'bold '
      );
    },
  },

  {
    id: 'illusion',
    topic: 'Brain & Mind',
    lvl: 'Beginner',
    name: 'Optical illusion: the two lines',
    blurb: 'Two lines with different arrow tips. Your eyes say one is longer. Let a ruler decide.',
    btn: 'Measure with a ruler',
    dur: 1.5,
    snd: { w: 'triangle', a: 440, b: 660, l: 3, d: 3, n: [523, 659] },
    vars: [['a', 'Length of the bottom line (compared with the top)', 60, 140, 1, 80, '%']],
    calc: (s) => ({ eq: s.a === 100, a: s.a }),
    formula: (s) => `Top line = 100% · Bottom line = ${s.a}% (${s.a === 100 ? 'Identical' : s.a < 100 ? 'Shorter' : 'Longer'})`,
    main: (c) => ['Equal?', c.eq ? 1 : 0, ''],
    read: (c) => [
      ['Top line', '100%'],
      ['Bottom line', `${c.a}%`],
      ['In truth', c.a === 100 ? 'Exactly equal' : c.a < 100 ? 'Bottom is shorter' : 'Bottom is longer'],
    ],
    idea: (s) =>
      `This is the Müller-Lyer illusion. The top line has fins pointing outward and the bottom line has fins pointing inward. Most people see the top one as longer, even when they are exactly the same. Your brain treats the fins like the corners of a room, using them as clues about distance, and it misjudges the length. At ${s.a}% the bottom line is ${s.a === 100 ? 'exactly equal to the top' : s.a < 100 ? 'shorter than the top' : 'longer than the top'}.`,
    goal: G(
      'Find the setting where the two lines are truly the same length.',
      ['Look: which line seems longer?', 'Slide the bottom line until you think they match.', 'Press Measure with a ruler to check with guide lines.'],
      ['The right answer is surprising.', 'The fins fool your brain.', 'Try 100%.'],
      (_s, c) => c.eq,
      (s) => `The bottom line is ${s.a}% of the top. Use the ruler to check.`
    ),
    predict: Q(
      'Two lines look different. In reality they are…',
      ['Exactly the same length', 'Different lengths', 'Moving'],
      0,
      'That is what makes it an illusion.'
    ),
    quiz: [
      Q(
        'Optical illusions show that…',
        ['Our brain interprets what we see and can be fooled', 'Eyes are broken', 'Pictures are moving'],
        0,
        'Seeing is partly a guess by the brain.'
      ),
      Q('The brain uses angled lines as clues about…', ['Depth and distance', 'Colour', 'Sound'], 0, 'Like the corners of a room.'),
    ],
    draw(x, s, c, k) {
      const run = k.t0 != null;
      const gp = run ? k.p : 0;
      const L = 300;
      const x0 = 170;
      const L2 = (L * s.a) / 100;
      const fin = (px: number, py: number, dir: number, out: boolean) => {
        x.strokeStyle = k.ink;
        x.lineWidth = 4;
        [-1, 1].forEach((sg) => {
          x.beginPath();
          x.moveTo(px, py);
          x.lineTo(px + (out ? -dir : dir) * 26, py + sg * 20);
          x.stroke();
        });
      };
      x.strokeStyle = k.ac;
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(x0, 110);
      x.lineTo(x0 + L, 110);
      x.stroke();
      fin(x0, 110, 1, true);
      fin(x0 + L, 110, -1, true);
      x.strokeStyle = k.no;
      x.beginPath();
      x.moveTo(x0, 210);
      x.lineTo(x0 + L2, 210);
      x.stroke();
      fin(x0, 210, 1, false);
      fin(x0 + L2, 210, -1, false);
      if (run) {
        x.setLineDash([6, 6]);
        x.strokeStyle = k.ink;
        x.lineWidth = 2;
        [x0, x0 + L].forEach((px) => {
          x.beginPath();
          x.moveTo(px, 100);
          x.lineTo(px, 100 + 170 * gp);
          x.stroke();
        });
        x.setLineDash([]);
      }
      T(x, 'Top line (fins out)', 20, 106, k.ink, 12, 'left', 'bold ');
      T(x, 'Bottom line (fins in)', 20, 206, k.ink, 12, 'left', 'bold ');
      T(
        x,
        run && gp >= 1
          ? c.eq
            ? 'The lines are exactly equal. Your eyes were fooled!'
            : `The guide lines show the bottom line is ${s.a < 100 ? 'shorter' : 'longer'}.`
          : 'Which line looks longer?',
        20,
        330,
        run && gp >= 1 && c.eq ? k.ok : k.ink,
        15,
        'left',
        'bold '
      );
    },
  },

  {
    id: 'sprint',
    topic: 'Sports Science',
    lvl: 'Beginner',
    name: 'Pace and speed',
    blurb: 'Runners talk about pace (minutes per km). Turn it into speed and race the track.',
    btn: 'On your marks',
    dur: 4,
    snd: { w: 'triangle', a: 200, b: 400, l: 6, p: 3, d: 4, n: [392, 523] },
    vars: [['pace', 'Pace', 3, 10, 0.25, 8, 'min/km']],
    calc: (s) => ({ v: 60 / s.pace, t5: 5 * s.pace, t10: 10 * s.pace }),
    formula: (s, c) => `Speed = 60 ÷ ${s.pace} min/km = ${f(c.v, 1)} km/h`,
    main: (c) => ['Speed', c.v, 'km/h'],
    read: (c) => [
      ['Speed', `${f(c.v, 1)} km/h`],
      ['5 km takes', `${f(c.t5, 0)} min`],
      ['10 km takes', `${f(c.t10, 0)} min`],
    ],
    idea: (s, c) =>
      `Pace is the time for one kilometre; speed is the distance in one hour. A pace of ${s.pace} min/km means ${s.pace} minutes per km, so in 60 minutes you cover 60 ÷ ${s.pace} = ${f(c.v, 1)} km. A smaller pace number means a faster runner. At this speed 5 km takes ${f(c.t5, 0)} minutes and 10 km takes ${f(c.t10, 0)} minutes.`,
    goal: G(
      'Run at 12 km/h (give or take 0.5).',
      ['Choose a pace.', 'Watch the speed in km/h.', 'Press On your marks to see the runner go.'],
      ['Speed = 60 ÷ pace.', 'You need a pace of 5 min/km.', 'Try a pace of 5.'],
      (_s, c) => Math.abs(c.v - 12) <= 0.5,
      (_s, c) => `Your speed is ${f(c.v, 1)} km/h. The target is 12.`
    ),
    predict: Q(
      'A pace of 5 min/km means you run 1 km in…',
      ['5 minutes', '50 minutes', '0.5 minutes'],
      0,
      'Pace is minutes per kilometre.'
    ),
    quiz: [
      Q('A 6 min/km pace is a speed of…', ['10 km/h', '6 km/h', '60 km/h'], 0, '60 ÷ 6 = 10.'),
      Q('A smaller pace number means…', ['Faster running', 'Slower running', 'No change'], 0, 'Fewer minutes per km is quicker.'),
    ],
    draw(x, s, c, k) {
      const cx = 210;
      const cy = 165;
      const rx = 160;
      const ry = 80;
      const sp = c.v / 8;
      // Stationary at start line (angle 0) until On your marks clicked; runs cleanly during k.dur and stops at finish
      const ang = k.t0 == null ? 0 : k.runClock * sp * 0.9;
      x.strokeStyle = k.ink;
      x.lineWidth = 18;
      x.globalAlpha = 0.25;
      x.beginPath();
      x.ellipse(cx, cy, rx, ry, 0, 0, 2 * P);
      x.stroke();
      x.globalAlpha = 1;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.ellipse(cx, cy, rx + 9, ry + 9, 0, 0, 2 * P);
      x.stroke();
      x.beginPath();
      x.ellipse(cx, cy, rx - 9, ry - 9, 0, 0, 2 * P);
      x.stroke();

      // Start / Finish line marker
      x.strokeStyle = k.ok;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(cx + rx - 12, cy);
      x.lineTo(cx + rx + 12, cy);
      x.stroke();

      T(x, '🏃', cx + rx * Math.cos(ang), cy + ry * Math.sin(ang) + 10, k.ink, 34, 'center');
      const benchmarks: Array<[string, number, string]> = [
        ['You', c.v, k.ok],
        ['Jogger', 8, k.gr],
        ['Cyclist', 25, k.ac],
        ['Sprinter', 37, k.no],
      ];
      benchmarks.forEach(([l, v, col], i) => {
        const y = 60 + i * 50;
        x.fillStyle = k.gr;
        x.fillRect(420, y, 190, 22);
        x.fillStyle = col;
        x.fillRect(420, y, 190 * Math.min(1, v / 40), 22);
        x.strokeStyle = k.ink;
        x.lineWidth = 2;
        x.strokeRect(420, y, 190, 22);
        T(x, `${l} ${f(v, 1)} km/h`, 420, y - 6, k.ink, 12, 'left', 'bold ');
      });
      T(x, `Speed: ${f(c.v, 1)} km/h`, 20, 34, k.ink, 20, 'left', 'bold ');
      T(
        x,
        k.t0 == null ? `Poised at start line · Pace ${s.pace} min/km` : `Pace ${s.pace} min per km`,
        20,
        334,
        k.mu,
        12,
        'left',
        'bold '
      );
    },
  },
];
