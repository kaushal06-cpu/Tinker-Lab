import type { SimDef } from '../types/sim';
import { P, T, arrow, captionBanner, f, flow, plot, stepTag } from '../utils/canvasHelpers';
import { G, Q } from '../utils/simLogic';

export const SIMS_NEW_1: SimDef[] = [
  {
    id: 'ang_mom',
    topic: 'Mechanics',
    lvl: 'Intermediate',
    name: 'Angular momentum: spinning skater',
    blurb: 'Pull the skater’s arms inward and watch spin speed surge without pushing off the ice.',
    btn: 'Spin the skater',
    dur: 4,
    snd: { w: 'sine', a: 260, b: (_s, c) => Math.min(900, 260 + c.w * 20), l: 5, d: 3.5, n: [523, 659] },
    vars: [
      ['r0', 'Starting arm reach', 0.4, 1.0, 0.05, 0.9, 'm'],
      ['r1', 'Tucked arm reach', 0.15, 0.8, 0.05, 0.25, 'm'],
      ['w0', 'Initial spin speed', 1, 5, 0.5, 2, 'rev/s'],
    ],
    calc: (s) => {
      const i0 = 2 + 6 * s.r0 * s.r0;
      const i1 = 2 + 6 * s.r1 * s.r1;
      const w = s.w0 * (i0 / i1);
      return { i0, i1, w, ratio: i0 / i1 };
    },
    formula: (s, c) => `ω_tucked = ${s.w0} × (I₀ ${f(c.i0, 2)} ÷ I₁ ${f(c.i1, 2)}) = ${f(c.w, 2)} rev/s`,
    main: (c) => ['Final spin speed', c.w, 'rev/s'],
    read: (c) => [
      ['Tucked spin speed', `${f(c.w, 2)} rev/s`],
      ['Speed multiplier', `${f(c.ratio, 2)}×`],
      ['Inertia change', `${f(c.i0, 2)} → ${f(c.i1, 2)} kg·m²`],
    ],
    idea: (s, c) =>
      `Angular momentum L = I × ω stays conserved on frictionless ice. Extending arms spreads mass out (I₀ = ${f(c.i0, 2)}), while tucking arms shrinks inertia to I₁ = ${f(c.i1, 2)}. To keep L constant, spin speed jumps ${f(c.ratio, 2)}× to ${f(c.w, 2)} rev/s.`,
    goal: G(
      'Reach a tucked spin speed of at least 6.0 rev/s.',
      ['Start with wide arms (high starting reach).', 'Pull the tucked arm reach tight.', 'Press Spin the skater to watch the tuck.'],
      ['Larger starting reach gives higher initial angular momentum.', 'Smaller tucked reach lowers rotational inertia.', 'Try starting reach 0.9 m, tucked 0.2 m, initial spin 2.5 rev/s.'],
      (_s, c) => c.w >= 6,
      (_s, c) => `Tucked speed is ${f(c.w, 2)} rev/s. Aim for 6.0 rev/s or higher.`
    ),
    predict: Q(
      'When an ice skater pulls their arms close to their body, their spin rate…',
      ['Increases', 'Decreases', 'Drops to zero'],
      0,
      'Rotational inertia shrinks while angular momentum is conserved.'
    ),
    quiz: [
      Q('Rotational inertia increases most when mass is placed…', ['Farther from the spin axis', 'Closer to the centre', 'Higher up only'], 0, 'Inertia scales with radius squared (r²).'),
      Q('Angular momentum equals…', ['Rotational inertia × angular speed', 'Mass × gravity', 'Force ÷ radius'], 0, 'L = I × ω.'),
    ],
    draw(x, s, c, k) {
      const tuck = k.t0 == null ? 0 : Math.min(1, Math.max(0, (k.p - 0.2) / 0.5));
      const rNow = s.r0 + (s.r1 - s.r0) * tuck;
      const wNow = s.w0 * ((2 + 6 * s.r0 * s.r0) / (2 + 6 * rNow * rNow));
      const theta = k.t0 == null ? 0 : k.runClock * wNow * P * 0.9;
      const cx = 220;
      const cy = 180;

      // Ice ring
      x.strokeStyle = k.gr;
      x.lineWidth = 3;
      x.beginPath();
      x.ellipse(cx, cy + 70, 140, 28, 0, 0, 2 * P);
      x.stroke();

      // Overhead top-down spin gauge on right
      const gx = 480;
      const gy = 140;
      x.strokeStyle = k.gr;
      x.lineWidth = 2;
      x.beginPath();
      x.arc(gx, gy, 72, 0, 2 * P);
      x.stroke();
      const armPx = 22 + rNow * 55;
      x.strokeStyle = k.ac;
      x.lineWidth = 6;
      x.beginPath();
      x.moveTo(gx - armPx * Math.cos(theta), gy - armPx * Math.sin(theta));
      x.lineTo(gx + armPx * Math.cos(theta), gy + armPx * Math.sin(theta));
      x.stroke();
      x.fillStyle = k.am;
      x.beginPath();
      x.arc(gx - armPx * Math.cos(theta), gy - armPx * Math.sin(theta), 9, 0, 2 * P);
      x.arc(gx + armPx * Math.cos(theta), gy + armPx * Math.sin(theta), 9, 0, 2 * P);
      x.fill();
      x.fillStyle = k.ink;
      x.beginPath();
      x.arc(gx, gy, 14, 0, 2 * P);
      x.fill();
      T(x, 'Top-down view', gx, gy + 94, k.mu, 12, 'center', 'bold ');

      // Front view skater
      const spread = 16 + rNow * 85;
      x.strokeStyle = k.ink;
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(cx, cy - 35);
      x.lineTo(cx, cy + 25);
      x.moveTo(cx, cy + 25);
      x.lineTo(cx - 14, cy + 68);
      x.moveTo(cx, cy + 25);
      x.lineTo(cx + 14, cy + 68);
      x.stroke();
      // Arms rotating visually in perspective
      const projX = spread * Math.cos(theta);
      x.strokeStyle = k.ac;
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(cx - projX, cy - 22);
      x.lineTo(cx + projX, cy - 22);
      x.stroke();
      x.fillStyle = k.am;
      x.beginPath();
      x.arc(cx, cy - 54, 16, 0, 2 * P);
      x.fill();
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.stroke();

      T(x, `Spin: ${f(wNow, 2)} rev/s`, 20, 36, k.ink, 22, 'left', 'bold ');
      T(x, `Arm reach: ${f(rNow, 2)} m · L = ${f(c.i0 * s.w0, 1)} kg·m²/s`, 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'torque_w',
    topic: 'Mechanics',
    lvl: 'Beginner',
    name: 'Torque & wrench leverage',
    blurb: 'Apply force at different handle lengths and pull angles to loosen a stubborn bolt.',
    btn: 'Pull the wrench',
    dur: 2.5,
    snd: { w: 'triangle', a: 140, b: 280, l: 4, d: 2, n: [330, 440] },
    vars: [
      ['F', 'Force applied', 20, 200, 10, 80, 'N'],
      ['L', 'Handle length', 0.1, 0.8, 0.05, 0.3, 'm'],
      ['ang', 'Pull angle', 15, 90, 5, 90, '°'],
    ],
    calc: (s) => {
      const tq = s.F * s.L * Math.sin((s.ang * P) / 180);
      return { tq, loose: tq >= 45 };
    },
    formula: (s, c) => `τ = ${s.F} N × ${s.L} m × sin(${s.ang}°) = ${f(c.tq, 1)} N·m`,
    main: (c) => ['Torque', c.tq, 'N·m'],
    read: (c) => [
      ['Torque produced', `${f(c.tq, 1)} N·m`],
      ['Bolt threshold (45 N·m)', c.loose ? 'Loosened ✓' : 'Stuck'],
    ],
    idea: (s, c) =>
      `Torque measures turning power: τ = Force × Length × sin(angle). Pulling straight perpendicular (90°) uses 100% of your push, while a longer handle multiplies leverage. Here τ = ${f(c.tq, 1)} N·m.`,
    goal: G(
      'Generate at least 45 N·m of torque to crack the bolt loose.',
      ['Increase handle length or force.', 'Keep pull angle close to 90°.', 'Press Pull the wrench to turn the bolt.'],
      ['sin(90°) = 1 gives maximum turning effect.', 'Doubling handle length doubles torque.', 'Try 100 N at 0.5 m and 90°.'],
      (_s, c) => c.loose,
      (_s, c) => `Torque is ${f(c.tq, 1)} N·m. You need at least 45 N·m.`
    ),
    predict: Q(
      'Which pull angle on a wrench creates the greatest torque?',
      ['90° (perpendicular)', '30°', '0° (along the handle)'],
      0,
      'sin(90°) = 1 is the maximum.'
    ),
    quiz: [
      Q('Doubling the wrench length while pulling with the same force…', ['Doubles the torque', 'Halves the torque', 'Changes nothing'], 0, 'τ = F × r × sin(θ).'),
      Q('Why do mechanics slide a pipe over a short wrench?', ['To increase the lever arm length', 'To reduce friction', 'To cool the bolt'], 0, 'Longer radius produces more torque for the same push.'),
    ],
    draw(x, s, c, k) {
      const bx = 210;
      const by = 185;
      const turn = k.t0 == null ? 0 : c.loose ? k.p * 0.55 : k.p * 0.08 * Math.sin(k.p * P * 4);
      const lenPx = 70 + s.L * 240;

      x.save();
      x.translate(bx, by);
      x.rotate(-turn);
      // Wrench handle
      x.fillStyle = k.gr;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.fillRect(0, -11, lenPx, 22);
      x.strokeRect(0, -11, lenPx, 22);
      // Hex bolt head
      x.fillStyle = c.loose ? k.ok : k.am;
      x.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * P) / 3;
        const px = 22 * Math.cos(a);
        const py = 22 * Math.sin(a);
        if (i === 0) x.moveTo(px, py);
        else x.lineTo(px, py);
      }
      x.closePath();
      x.fill();
      x.stroke();

      // Force arrow at end of handle
      const rad = (s.ang * P) / 180;
      const fLen = 30 + s.F * 0.38;
      arrow(x, lenPx, 0, lenPx + fLen * Math.cos(rad), -fLen * Math.sin(rad), k.no, 4);
      x.restore();

      // Gauge bar
      x.fillStyle = k.gr;
      x.fillRect(460, 80, 140, 22);
      x.fillStyle = c.loose ? k.ok : k.ac;
      x.fillRect(460, 80, Math.min(140, (c.tq / 80) * 140), 22);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(460, 80, 140, 22);
      const threshX = 460 + (45 / 80) * 140;
      x.strokeStyle = k.no;
      x.beginPath();
      x.moveTo(threshX, 74);
      x.lineTo(threshX, 108);
      x.stroke();
      T(x, '45 N·m needed', threshX, 68, k.no, 11, 'center', 'bold ');
      T(x, `Torque: ${f(c.tq, 1)} N·m`, 20, 36, k.ink, 22, 'left', 'bold ');
      T(x, c.loose && k.t0 != null ? 'Bolt cracked loose!' : `Handle ${s.L} m · Force ${s.F} N · Angle ${s.ang}°`, 20, 332, c.loose ? k.ok : k.mu, 13, 'left', 'bold ');
    },
  },

  {
    id: 'v_divider',
    topic: 'Electricity',
    lvl: 'Intermediate',
    name: 'Voltage divider',
    blurb: 'Split an input voltage using two resistors to create a custom sensor output level.',
    btn: 'Measure node voltage',
    dur: 2,
    snd: { w: 'sine', a: 280, b: (_s, c) => 220 + c.vout * 30, d: 1.8, n: [440] },
    vars: [
      ['vin', 'Supply voltage', 3, 24, 1, 12, 'V'],
      ['r1', 'Top resistor R₁', 100, 2000, 100, 1000, 'Ω'],
      ['r2', 'Bottom resistor R₂', 100, 2000, 100, 1000, 'Ω'],
    ],
    calc: (s) => {
      const vout = (s.vin * s.r2) / (s.r1 + s.r2);
      const i = (s.vin / (s.r1 + s.r2)) * 1000;
      return { vout, i };
    },
    formula: (s, c) => `V_out = ${s.vin} × ${s.r2} ÷ (${s.r1} + ${s.r2}) = ${f(c.vout, 2)} V`,
    main: (c) => ['V_out', c.vout, 'V'],
    read: (c) => [
      ['Output voltage', `${f(c.vout, 2)} V`],
      ['Current draw', `${f(c.i, 2)} mA`],
    ],
    idea: (s, c) =>
      `In series, current flows through both R₁ and R₂ equally. Voltage splits in direct proportion to resistance: R₂ holds ${f((s.r2 / (s.r1 + s.r2)) * 100, 0)}% of the total resistance, so V_out = ${f(c.vout, 2)} V.`,
    goal: G(
      'Create an output voltage of 4.0 V (±0.2 V) from a 12 V supply.',
      ['Keep supply voltage at 12 V.', 'Adjust R₁ and R₂ so R₂ is one-third of the total resistance.', 'Press Measure node voltage.'],
      ['4 V out of 12 V is 1/3.', 'You need R₁ = 2 × R₂.', 'Try R₁ = 1000 Ω and R₂ = 500 Ω.'],
      (s, c) => Math.abs(s.vin - 12) <= 0.1 && Math.abs(c.vout - 4) <= 0.2,
      (s, c) => `Vin is ${s.vin} V and Vout is ${f(c.vout, 2)} V. Aim for Vin = 12 V, Vout = 4.0 V.`
    ),
    predict: Q(
      'If R₁ equals R₂ in a voltage divider, V_out is…',
      ['Half of V_in', 'Zero', 'Equal to V_in'],
      0,
      'Equal resistances split voltage equally.'
    ),
    quiz: [
      Q('Making R₂ much bigger than R₁ causes V_out to…', ['Rise toward V_in', 'Drop to 0 V', 'Reverse polarity'], 0, 'More resistance takes a larger share of voltage.'),
      Q('If R₁ = 300 Ω and R₂ = 100 Ω with V_in = 8 V, V_out equals…', ['2 V', '6 V', '4 V'], 0, '8 × 100 ÷ 400 = 2 V.'),
    ],
    draw(x, s, c, k) {
      const pulse = k.t0 == null ? 0 : k.p;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      // Circuit vertical ladder
      x.beginPath();
      x.moveTo(160, 60);
      x.lineTo(260, 60);
      x.lineTo(260, 100);
      x.moveTo(260, 160);
      x.lineTo(260, 195);
      x.moveTo(260, 255);
      x.lineTo(260, 290);
      x.lineTo(160, 290);
      x.stroke();

      // Vout tap
      x.strokeStyle = k.ac;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(260, 178);
      x.lineTo(390, 178);
      x.stroke();

      // Resistors
      [
        [100, `R₁ = ${s.r1} Ω`, k.am],
        [195, `R₂ = ${s.r2} Ω`, k.ok],
      ].forEach(([ry, lbl, col]) => {
        x.fillStyle = col as string;
        x.fillRect(236, ry as number, 48, 60);
        x.strokeStyle = k.ink;
        x.lineWidth = 2.5;
        x.strokeRect(236, ry as number, 48, 60);
        T(x, lbl as string, 224, (ry as number) + 35, k.ink, 13, 'right', 'bold ');
      });

      T(x, `V_in = ${s.vin} V`, 148, 64, k.ink, 15, 'right', 'bold ');
      T(x, 'GND 0 V', 148, 294, k.mu, 13, 'right', 'bold ');

      // Voltmeter box
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.fillRect(390, 128, 200, 100);
      x.strokeRect(390, 128, 200, 100);
      T(x, 'V_out Probe', 490, 156, k.mu, 12, 'center', 'bold ');
      const shownV = k.t0 == null ? c.vout : c.vout * Math.min(1, pulse * 1.4);
      T(x, `${f(shownV, 2)} V`, 490, 196, k.ac, 28, 'center', 'bold ');
      T(x, `Current = ${f(c.i, 2)} mA`, 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'rectifier',
    topic: 'Electricity',
    lvl: 'Advanced',
    name: 'Diode rectifier & smoothing',
    blurb: 'Convert wall AC into steady DC using diodes and a smoothing capacitor.',
    btn: 'Power the rectifier',
    dur: 3.5,
    snd: { w: 'sawtooth', a: 120, b: 120, d: 2, n: [330, 440] },
    vars: [
      ['vac', 'AC peak voltage', 5, 20, 1, 12, 'V'],
      ['cap', 'Smoothing capacitor', 0, 100, 10, 40, 'µF'],
      ['bridge', 'Full-wave bridge (0=half, 1=full)', 0, 1, 1, 1, ''],
    ],
    calc: (s) => {
      const ripple = s.cap === 0 ? s.vac : s.vac / (1 + (s.cap / 15) * (s.bridge ? 2 : 1));
      const vdc = Math.max(0, s.vac - ripple * 0.45);
      return { ripple, vdc };
    },
    formula: (s, c) => `${s.bridge ? 'Full-wave' : 'Half-wave'} · V_DC ≈ ${f(c.vdc, 1)} V · Ripple = ${f(c.ripple, 1)} V`,
    main: (c) => ['Average DC', c.vdc, 'V'],
    read: (c) => [
      ['Average DC', `${f(c.vdc, 1)} V`],
      ['Voltage ripple', `${f(c.ripple, 1)} V`],
    ],
    idea: (s, c) =>
      `Diodes act like one-way valves for current. A full-wave bridge flips negative halves upward, and a capacitor stores charge between peaks to flatten ripple down to ${f(c.ripple, 1)} V.`,
    goal: G(
      'Produce smooth DC with ripple of 1.5 V or less.',
      ['Enable the full-wave bridge (set to 1).', 'Increase the smoothing capacitor.', 'Press Power the rectifier to trace the waveform.'],
      ['Full-wave gives twice as many peaks per second.', 'Larger capacitors hold voltage up between peaks.', 'Try Full-wave = 1 and Capacitor ≥ 80 µF.'],
      (_s, c) => c.ripple <= 1.5,
      (_s, c) => `Ripple is ${f(c.ripple, 1)} V. Aim for 1.5 V or less.`
    ),
    predict: Q(
      'Adding a larger capacitor to a rectifier circuit…',
      ['Reduces voltage ripple', 'Increases negative voltage', 'Blocks DC completely'],
      0,
      'The capacitor fills in the valleys between peaks.'
    ),
    quiz: [
      Q('A diode allows current to flow…', ['In one direction only', 'In both directions equally', 'Only at 0 V'], 0, 'Diodes are one-way current valves.'),
      Q('Compared with a half-wave rectifier, a full-wave bridge…', ['Uses both halves of the AC cycle', 'Halves the frequency', 'Eliminates all diodes'], 0, 'It flips the negative half positive.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.5 : k.p;
      // Diode bridge / half-wave rectifier circuit bench -> Capacitor -> Output Light Bulb + Mini ripple strip
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(42, 74, 340, 206, 12);
      x.fill();
      x.stroke();

      // AC Source left
      x.strokeStyle = k.ac;
      x.lineWidth = 3;
      x.beginPath();
      x.arc(92, 176, 26, 0, 2 * P);
      x.stroke();
      T(x, '~ AC', 92, 181, k.ac, 12, 'center', 'bold ');
      T(x, `${s.vac} V`, 92, 218, k.mu, 11, 'center', 'bold ');

      // Diode Block
      x.fillStyle = k.ac + '1E';
      x.fillRect(156, 134, 86, 84);
      x.strokeStyle = k.ac;
      x.strokeRect(156, 134, 86, 84);
      T(x, s.bridge ? '4-Diode' : '1-Diode', 199, 170, k.ink, 12, 'center', 'bold ');
      T(x, s.bridge ? 'Full Bridge' : 'Half-Wave', 199, 188, k.ac, 11, 'center', 'bold ');

      // Capacitor plates
      x.strokeStyle = s.cap > 0 ? k.ok : k.mu;
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(298, 138);
      x.lineTo(298, 168);
      x.moveTo(282, 168);
      x.lineTo(314, 168);
      x.moveTo(282, 184);
      x.lineTo(314, 184);
      x.moveTo(298, 184);
      x.lineTo(298, 214);
      x.stroke();
      T(x, `${s.cap} µF`, 298, 232, s.cap > 0 ? k.ok : k.mu, 11.5, 'center', 'bold ');

      if (k.t0 != null) {
        flow(x, k.runClock * 1.1, [[118, 176], [156, 176], [242, 176], [382, 176]], 0.8, k.ok, 8, 1);
      }

      // DC Bulb glow right showing flicker vs steady glow!
      const wavePhase = k.t0 == null ? 0.5 : k.runClock * 6;
      const flicker = s.cap > 40 ? 1 : 0.35 + 0.65 * Math.abs(Math.sin(wavePhase));
      x.fillStyle = `rgba(250, 204, 21, ${Math.min(1, 0.25 + 0.75 * flicker)})`;
      x.strokeStyle = c.ripple <= 1.5 ? k.ok : k.am;
      x.lineWidth = 3;
      x.beginPath();
      x.arc(492, 152, 46, 0, 2 * P);
      x.fill();
      x.stroke();
      T(x, `${f(c.vdc, 1)} V`, 492, 158, k.ink, 17, 'center', 'bold ');
      T(x, c.ripple <= 1.5 ? 'Steady DC Glow ✓' : `Flicker ±${f(c.ripple, 1)}V`, 492, 224, c.ripple <= 1.5 ? k.ok : k.am, 12.5, 'center', 'bold ');

      stepTag(x, k, 1, s.bridge ? 'Full-wave bridge ON' : 'Half-wave (misses 50%)', 16, 16, k.ac);
      stepTag(x, k, 2, `Ripple = ${f(c.ripple, 1)} V`, 16, 44, c.ripple <= 1.5 ? k.ok : k.am);
      captionBanner(x, k, `Diodes flip AC positive and ${s.cap} µF capacitor smooths ripple to ${f(c.ripple, 1)} V!`, 312, c.ripple <= 1.5 ? k.ok : k.ac);
    },
  },

  {
    id: 'hash_col',
    topic: 'Computer science',
    lvl: 'Intermediate',
    name: 'Hash tables & collisions',
    blurb: 'Drop keys into buckets using modulo hashing and watch when collisions pile up.',
    btn: 'Insert keys',
    dur: 3,
    snd: { w: 'square', a: 320, b: 560, d: 2, n: [523] },
    vars: [
      ['m', 'Number of buckets', 4, 16, 1, 8, ''],
      ['n', 'Number of keys', 4, 24, 1, 10, ''],
    ],
    calc: (s) => {
      const keys = Array.from({ length: s.n }, (_, i) => (i * 7 + 11) % 97);
      const counts = Array(s.m).fill(0);
      keys.forEach((v) => {
        counts[v % s.m]++;
      });
      const cols = counts.reduce((acc, cnt) => acc + Math.max(0, cnt - 1), 0);
      const maxChain = Math.max(...counts);
      return { keys, counts, cols, maxChain, load: s.n / s.m };
    },
    formula: (s, c) => `bucket = key mod ${s.m} · Load α = ${f(c.load, 2)} · Collisions = ${c.cols}`,
    main: (c) => ['Collisions', c.cols, ''],
    read: (c) => [
      ['Total collisions', c.cols],
      ['Load factor (n/m)', f(c.load, 2)],
      ['Longest bucket chain', `${c.maxChain} items`],
    ],
    idea: (s, c) =>
      `A hash function maps any key to a bucket index (key mod ${s.m}) in O(1) time. When two keys land in the same bucket, a collision occurs (${c.cols} here). Keeping the load factor α ≤ 0.75 keeps lookup fast.`,
    goal: G(
      'Insert at least 10 keys with 2 or fewer collisions.',
      ['Set keys to 10 or more.', 'Increase the number of buckets to spread them out.', 'Press Insert keys to watch buckets fill.'],
      ['More buckets lowers the load factor n/m.', 'Try 10 keys and 15 or 16 buckets.'],
      (s, c) => s.n >= 10 && c.cols <= 2,
      (s, c) => `${s.n} keys caused ${c.cols} collisions. Increase buckets or adjust table size.`
    ),
    predict: Q(
      'If you insert more keys than there are buckets (load > 1), collisions are…',
      ['Guaranteed by the pigeonhole principle', 'Impossible', 'Always zero'],
      0,
      'More items than boxes forces at least one box to share.'
    ),
    quiz: [
      Q('Ideal hash table lookup time (with low load factor) is…', ['O(1) constant', 'O(n²)', 'O(n log n)'], 0, 'Direct index computation skips scanning.'),
      Q('Chaining handles a hash collision by…', ['Storing colliding items in a list inside that bucket', 'Deleting the old key', 'Stopping the program'], 0, 'Each bucket holds a small linked list/array.'),
    ],
    draw(x, s, c, k) {
      const shown = k.t0 == null ? s.n : Math.floor(k.p * s.n);
      const bw = Math.min(48, 560 / s.m - 6);
      const counts = Array(s.m).fill(0);
      for (let i = 0; i < shown; i++) {
        counts[c.keys[i] % s.m]++;
      }
      for (let b = 0; b < s.m; b++) {
        const px = 34 + b * (580 / s.m);
        x.strokeStyle = k.ink;
        x.lineWidth = 2;
        x.strokeRect(px, 240, bw, 32);
        T(x, b, px + bw / 2, 261, k.ink, 12, 'center', 'bold ');
        for (let d = 0; d < counts[b]; d++) {
          x.fillStyle = d === 0 ? k.ok : k.no;
          x.fillRect(px + 4, 212 - d * 24, bw - 8, 20);
          x.strokeStyle = k.ink;
          x.lineWidth = 1.5;
          x.strokeRect(px + 4, 212 - d * 24, bw - 8, 20);
        }
      }
      T(x, `Placed ${shown}/${s.n} keys · Collisions: ${c.cols}`, 20, 36, k.ink, 18, 'left', 'bold ');
      T(x, 'Green = first item in bucket · Red = collision chain', 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'dijkstra',
    topic: 'Computer science',
    lvl: 'Advanced',
    name: 'Dijkstra’s shortest path',
    blurb: 'Watch a weighted graph explorer avoid mud traps to find the lowest-cost route.',
    btn: 'Find shortest path',
    dur: 3.5,
    snd: { w: 'triangle', a: 300, b: 600, d: 2.5, n: [523, 659, 784] },
    vars: [['mud', 'Cost of middle bridge', 1, 15, 1, 8, 'cost']],
    calc: (s) => {
      const topRoute = 4 + 3 + 2; // A->B(4)->D(3)->Goal(2) = 9
      const midRoute = 2 + s.mud + 2; // A->C(2)->D(mud)->Goal(2) = 4+mud
      const best = Math.min(topRoute, midRoute);
      const viaMid = midRoute < topRoute;
      return { topRoute, midRoute, best, viaMid };
    },
    formula: (s, c) => `Top path = 9 · Bridge path = 2 + ${s.mud} + 2 = ${c.midRoute} → Best = ${c.best}`,
    main: (c) => ['Lowest cost', c.best, ''],
    read: (c) => [
      ['Lowest path cost', c.best],
      ['Top detour cost', c.topRoute],
      ['Middle bridge cost', c.midRoute],
    ],
    idea: (s, c) =>
      `Dijkstra’s algorithm always expands the cheapest unvisited node next. When the middle bridge costs ${s.mud}, the bridge route totals ${c.midRoute} vs ${c.topRoute} via the top detour, so it picks ${c.viaMid ? 'the bridge' : 'the top detour'}.`,
    goal: G(
      'Make the middle bridge cheap enough that the shortest path total drops to 7 or less.',
      ['Lower the middle bridge cost.', 'Compare bridge path vs top detour.', 'Press Find shortest path to trace the winning route.'],
      ['Bridge path = 2 + bridge + 2.', 'You need 4 + bridge ≤ 7.', 'Set bridge cost to 3 or less.'],
      (_s, c) => c.best <= 7,
      (_s, c) => `Lowest cost is ${c.best}. Make the middle bridge cheaper.`
    ),
    predict: Q(
      'Dijkstra’s algorithm is guaranteed to find the shortest path when all edge weights are…',
      ['Non-negative (≥ 0)', 'Negative cycles', 'Infinite'],
      0,
      'Non-negative weights ensure an already-settled shortest node never gets cheaper later.'
    ),
    quiz: [
      Q('Dijkstra’s algorithm picks the next node to explore based on…', ['Smallest known distance from start', 'Largest edge cost', 'Alphabetical order'], 0, 'Greedy selection of minimum cumulative distance.'),
      Q('Unlike Breadth-First Search, Dijkstra accounts for…', ['Different edge weights/costs', 'Only unweighted hops', 'Random guesses'], 0, 'Edges can represent time, tolls, or distance.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0 : k.p;
      const nodes: Array<[string, number, number]> = [
        ['Start', 90, 175],
        ['North', 250, 80],
        ['Bridge', 250, 260],
        ['Hub', 430, 175],
        ['Goal', 560, 175],
      ];
      const edges: Array<[number, number, number, boolean]> = [
        [0, 1, 4, !c.viaMid],
        [1, 3, 3, !c.viaMid],
        [0, 2, 2, c.viaMid],
        [2, 3, s.mud, c.viaMid],
        [3, 4, 2, true],
      ];
      edges.forEach(([a, b, w, win]) => {
        const [ , ax, ay] = nodes[a];
        const [ , bx, by] = nodes[b];
        x.strokeStyle = win && p > 0.4 ? k.ok : k.gr;
        x.lineWidth = win && p > 0.4 ? 6 : 3;
        x.beginPath();
        x.moveTo(ax, ay);
        x.lineTo(bx, by);
        x.stroke();
        T(x, `cost ${w}`, (ax + bx) / 2, (ay + by) / 2 - 8, win && p > 0.4 ? k.ok : k.mu, 12, 'center', 'bold ');
      });
      nodes.forEach(([nm, nx, ny], idx) => {
        const lit = k.t0 != null && p >= idx * 0.2;
        x.fillStyle = lit ? k.ac : k.sf;
        x.strokeStyle = k.ink;
        x.lineWidth = 3;
        x.beginPath();
        x.arc(nx, ny, 24, 0, 2 * P);
        x.fill();
        x.stroke();
        T(x, nm, nx, ny + 4, lit ? '#fff' : k.ink, 12, 'center', 'bold ');
      });
      T(x, `Optimal path: ${c.viaMid ? 'Start → Bridge → Hub → Goal' : 'Start → North → Hub → Goal'} (cost ${c.best})`, 20, 36, k.ink, 16, 'left', 'bold ');
      T(x, 'Green highlight marks the minimum-cost path discovered.', 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'amdahl',
    topic: 'Computer science',
    lvl: 'Intermediate',
    name: 'Amdahl’s law: parallel limits',
    blurb: 'See why throwing 64 CPU cores at a program still stalls on its non-parallel fraction.',
    btn: 'Benchmark cores',
    dur: 2,
    snd: { w: 'sine', a: 220, b: 520, d: 1.5, n: [523] },
    vars: [
      ['par', 'Parallelizable code', 10, 99, 1, 75, '%'],
      ['cores', 'CPU cores', 1, 64, 1, 8, 'cores'],
    ],
    calc: (s) => {
      const pFrac = s.par / 100;
      const serial = 1 - pFrac;
      const speedup = 1 / (serial + pFrac / s.cores);
      const maxSpeedup = 1 / serial;
      return { speedup, maxSpeedup, serialPct: 100 - s.par };
    },
    formula: (s, c) => `Speedup = 1 ÷ (${f(1 - s.par / 100, 2)} + ${f(s.par / 100, 2)}/${s.cores}) = ${f(c.speedup, 2)}×`,
    main: (c) => ['Speedup', c.speedup, '×'],
    read: (c) => [
      ['Current speedup', `${f(c.speedup, 2)}×`],
      ['Infinite-core ceiling', `${f(c.maxSpeedup, 1)}×`],
      ['Serial bottleneck', `${c.serialPct}%`],
    ],
    idea: (s, c) =>
      `Even with infinite cores, the ${c.serialPct}% serial part cannot be split up, capping maximum possible speedup at ${f(c.maxSpeedup, 1)}×. With ${s.cores} cores you get ${f(c.speedup, 2)}×.`,
    goal: G(
      'Achieve at least an 8.0× speedup.',
      ['Raise the parallelizable percentage above 90%.', 'Add enough CPU cores.', 'Press Benchmark cores to compare serial vs parallel time.'],
      ['If 20% is serial, speedup can never exceed 5×.', 'Try 95% parallel and 16 cores.'],
      (_s, c) => c.speedup >= 8,
      (_s, c) => `Current speedup is ${f(c.speedup, 2)}× (ceiling ${f(c.maxSpeedup, 1)}×). Aim for 8.0×.`
    ),
    predict: Q(
      'If half of a program (50%) must run serially, infinite CPU cores give a maximum speedup of…',
      ['2×', '50×', 'Infinite'],
      0,
      '1 ÷ 0.50 = 2×.'
    ),
    quiz: [
      Q('What ultimately caps parallel speedup in Amdahl’s Law?', ['The serial portion that cannot run in parallel', 'Screen size', 'Keyboard speed'], 0, 'Serial work runs sequentially regardless of core count.'),
      Q('If 90% of a task is parallelizable, the theoretical maximum speedup is…', ['10×', '90×', '100×'], 0, '1 ÷ (1 − 0.90) = 10×.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const pFrac = s.par / 100;
      const serial = 1 - pFrac;

      // Baseline 1-Core total timeline bar at top
      T(x, '1 Core Serial Baseline (100% Time):', 46, 86, k.ink, 12, 'left', 'bold ');
      x.fillStyle = k.no;
      x.fillRect(46, 94, 520 * serial, 24);
      x.fillStyle = k.ac;
      x.fillRect(46 + 520 * serial, 94, 520 * pFrac, 24);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(46, 94, 520, 24);

      // Multi-Core Parallel Race below
      T(x, `${s.cores} CPU Cores Execution:`, 46, 144, k.ink, 12, 'left', 'bold ');
      const serialW = 520 * serial;
      const parW = (520 * pFrac) / s.cores;
      const curSerialW = Math.min(serialW, p * (serialW + parW));
      const curParW = Math.max(0, Math.min(parW, p * (serialW + parW) - serialW));

      // Serial gate bottle-neck (red)
      x.fillStyle = k.no;
      x.fillRect(46, 154, curSerialW, 84);
      T(x, `${c.serialPct}% Serial`, 46 + serialW / 2, 200, '#fff', 11, 'center', 'bold ');

      // Parallel worker lanes stacked inside green block
      const lanesShown = Math.min(8, s.cores);
      const laneH = Math.max(6, Math.floor(84 / lanesShown));
      for (let i = 0; i < lanesShown; i++) {
        x.fillStyle = i % 2 === 0 ? k.ok : '#16a34a';
        x.fillRect(46 + serialW, 154 + i * laneH, curParW, Math.max(4, laneH - 2));
      }
      x.strokeStyle = k.ink;
      x.strokeRect(46, 154, serialW + parW, 84);

      T(x, `Speedup = ${f(c.speedup, 2)}× (Ceiling: ${f(c.maxSpeedup, 1)}×)`, 46, 268, k.ink, 16, 'left', 'bold ');
      stepTag(x, k, 1, `Red = ${c.serialPct}% Serial bottleneck`, 16, 16, k.no);
      stepTag(x, k, 2, `${s.cores} cores split parallel phase`, 260, 16, k.ok);
      captionBanner(x, k, `Even with ${s.cores} cores, the ${c.serialPct}% un-splittable serial stage caps speedup at ${f(c.speedup, 2)}×!`, 312, c.speedup >= 8 ? k.ok : k.ac);
    },
  },

  {
    id: 'norm_dist',
    topic: 'Mathematics',
    lvl: 'Intermediate',
    name: 'Normal distribution bell curve',
    blurb: 'Shift the mean and spread (σ) to see how probabilities pack inside the bell curve.',
    btn: 'Sample the population',
    dur: 2.5,
    snd: { w: 'sine', a: 330, b: 495, d: 1.5, n: [523] },
    vars: [
      ['mu', 'Mean (μ)', -3, 3, 0.5, 0, ''],
      ['sd', 'Std deviation (σ)', 0.5, 2.5, 0.1, 1, ''],
    ],
    calc: (s) => {
      const peak = 1 / (s.sd * Math.sqrt(2 * P));
      return { peak, range1: [s.mu - s.sd, s.mu + s.sd] };
    },
    formula: (s, c) => `68% between [${f(s.mu - s.sd, 1)}, ${f(s.mu + s.sd, 1)}] · Peak density = ${f(c.peak, 2)}`,
    main: (c) => ['Peak height', c.peak, ''],
    read: (c) => [
      ['Peak density', f(c.peak, 2)],
      ['±1σ band (68%)', `${f(c.range1[0], 1)} to ${f(c.range1[1], 1)}`],
    ],
    idea: (s, c) =>
      `In a normal distribution, total area under the curve always equals 1. Making σ smaller squeezes the curve narrower and taller (peak ${f(c.peak, 2)}), packing 68% of values inside [${f(c.range1[0], 1)}, ${f(c.range1[1], 1)}].`,
    goal: G(
      'Make a tall, tight bell curve with peak density at least 0.65.',
      ['Lower the standard deviation (σ).', 'Watch the peak rise automatically to keep area = 1.', 'Press Sample the population.'],
      ['Smaller σ narrows the spread and boosts height.', 'Set σ ≤ 0.6.'],
      (_s, c) => c.peak >= 0.65,
      (_s, c) => `Peak density is ${f(c.peak, 2)}. Decrease σ until peak ≥ 0.65.`
    ),
    predict: Q(
      'If standard deviation (σ) gets smaller while keeping total area 1, the bell curve peak…',
      ['Becomes taller and narrower', 'Becomes flatter and wider', 'Disappears'],
      0,
      'Conservation of total probability (area = 1) forces the peak upward.'
    ),
    quiz: [
      Q('About what percent of data falls within ±1 standard deviation of the mean?', ['68%', '10%', '99.9%'], 0, 'The empirical rule: 68–95–99.7.'),
      Q('Changing the mean μ moves the bell curve…', ['Left or right without changing its shape', 'Upside down', 'Taller only'], 0, 'Mean shifts the center; σ controls the spread.'),
    ],
    draw(x, s, c, k) {
      const g = plot(x, k, 68, 44, 532, 224, -6, 6, 0, 0.9, { xLabel: 'Value (standard scale)', yLabel: 'How common' });
      const pdf = (v: number) => Math.exp(-0.5 * Math.pow((v - s.mu) / s.sd, 2)) / (s.sd * Math.sqrt(2 * P));
      const reveal = k.t0 == null ? 1 : k.p;

      // Shaded ±1σ band
      x.fillStyle = k.ac;
      x.globalAlpha = 0.25 * reveal;
      x.beginPath();
      x.moveTo(g.X(s.mu - s.sd), g.Y(0));
      for (let i = 0; i <= 40; i++) {
        const vx = s.mu - s.sd + ((2 * s.sd) * i) / 40;
        x.lineTo(g.X(vx), g.Y(pdf(vx)));
      }
      x.lineTo(g.X(s.mu + s.sd), g.Y(0));
      x.closePath();
      x.fill();
      x.globalAlpha = 1;

      g.line(pdf, k.ac);
      g.labelDot(s.mu, c.peak, k.am, `Average μ=${s.mu}`);
      if (k.t0 != null) {
        const sx = s.mu - 3 * s.sd + k.p * (6 * s.sd);
        if (sx >= -6 && sx <= 6) {
          g.dot(sx, pdf(sx), k.ok);
        }
      }
      T(x, 'Shaded middle zone = 68% of all values fall within ±1 spread step (σ) of average', 20, 328, k.ink, 12, 'left', 'bold ');
    },
  },

  {
    id: 'vec_dot',
    topic: 'Mathematics',
    lvl: 'Intermediate',
    name: 'Vector dot product',
    blurb: 'Rotate two vectors to see when they align, cross at right angles, or oppose each other.',
    btn: 'Project vectors',
    dur: 2,
    snd: { w: 'triangle', a: 260, b: 390, d: 1.5, n: [440] },
    vars: [
      ['aLen', 'Vector A length', 1, 5, 0.5, 4, ''],
      ['bLen', 'Vector B length', 1, 5, 0.5, 3, ''],
      ['ang', 'Angle between A and B', 0, 180, 5, 60, '°'],
    ],
    calc: (s) => {
      const dot = s.aLen * s.bLen * Math.cos((s.ang * P) / 180);
      return { dot, proj: s.aLen * Math.cos((s.ang * P) / 180) };
    },
    formula: (s, c) => `A · B = ${s.aLen} × ${s.bLen} × cos(${s.ang}°) = ${f(c.dot, 2)}`,
    main: (c) => ['Dot product', c.dot, ''],
    read: (c) => [
      ['Dot product A · B', f(c.dot, 2)],
      ['Shadow of A on B', f(c.proj, 2)],
    ],
    idea: (s, c) =>
      `The dot product A · B = |A||B|cos(θ) measures how strongly two vectors point in the same direction. At 0° it is maximal; at 90° (perpendicular) it equals 0; past 90° it turns negative (${f(c.dot, 2)} here).`,
    goal: G(
      'Make the two vectors orthogonal so their dot product equals 0.00.',
      ['Rotate the angle slider.', 'Watch the dashed shadow drop onto Vector B.', 'Press Project vectors when the dot product hits 0.'],
      ['cos(90°) = 0.', 'Set the angle to 90°.'],
      (_s, c) => Math.abs(c.dot) < 0.05,
      (_s, c) => `Dot product is ${f(c.dot, 2)}. Make the vectors perpendicular.`
    ),
    predict: Q(
      'When two non-zero vectors are at 90° (perpendicular), their dot product is…',
      ['0', 'Positive', 'Negative'],
      0,
      'cos(90°) = 0.'
    ),
    quiz: [
      Q('When two vectors point in opposite directions (180°), A · B is…', ['Negative', 'Zero', 'Maximal positive'], 0, 'cos(180°) = −1.'),
      Q('Game engines use the dot product between light rays and surface normals to compute…', ['Lighting brightness', 'File size', 'Audio volume'], 0, 'Surfaces facing the light have a large positive dot product.'),
    ],
    draw(x, s, c, k) {
      const ox = 250;
      const oy = 215;
      const sc = 36;
      const bx = ox + s.bLen * sc;
      const rad = (s.ang * P) / 180;
      const ax = ox + s.aLen * sc * Math.cos(rad);
      const ay = oy - s.aLen * sc * Math.sin(rad);
      const px = ox + c.proj * sc;

      // Baseline
      x.strokeStyle = k.gr;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(80, oy);
      x.lineTo(540, oy);
      x.stroke();

      // Shadow projection
      if (k.t0 == null || k.p > 0.1) {
        const drop = k.t0 == null ? 1 : Math.min(1, k.p * 1.6);
        x.setLineDash([4, 4]);
        x.strokeStyle = k.mu;
        x.beginPath();
        x.moveTo(ax, ay);
        x.lineTo(ax + (px - ax) * drop, ay + (oy - ay) * drop);
        x.stroke();
        x.setLineDash([]);
        x.strokeStyle = k.ok;
        x.lineWidth = 6;
        x.beginPath();
        x.moveTo(ox, oy);
        x.lineTo(ox + (px - ox) * drop, oy);
        x.stroke();
      }

      arrow(x, ox, oy, bx, oy, k.ac, 4);
      arrow(x, ox, oy, ax, ay, k.am, 4);
      T(x, 'B', bx + 10, oy + 5, k.ac, 14, 'left', 'bold ');
      T(x, 'A', ax + 8, ay - 6, k.am, 14, 'left', 'bold ');
      T(x, `A · B = ${f(c.dot, 2)}`, 20, 36, k.ink, 22, 'left', 'bold ');
      T(x, 'Green line shows A projected along B.', 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'half_life',
    topic: 'Chemistry',
    lvl: 'Intermediate',
    name: 'Radioactive half-life decay',
    blurb: 'Watch unstable nuclei decay by half every half-life interval—never by a fixed constant count.',
    btn: 'Start decay clock',
    dur: 4,
    snd: { w: 'sine', a: 440, b: 180, d: 2.5, n: [262] },
    vars: [
      ['hl', 'Half-life', 1, 10, 1, 4, 'h'],
      ['t', 'Elapsed time', 0, 24, 1, 8, 'h'],
    ],
    calc: (s) => {
      const n0 = 100;
      const rem = n0 * Math.pow(0.5, s.t / s.hl);
      return { n0, rem, halves: s.t / s.hl };
    },
    formula: (s, c) => `N(t) = 100 × (½)^(${s.t}/${s.hl}) = ${f(c.rem, 1)} atoms left`,
    main: (c) => ['Remaining', c.rem, '%'],
    read: (c) => [
      ['Atoms remaining', `${f(c.rem, 1)}%`],
      ['Half-lives elapsed', f(c.halves, 2)],
    ],
    idea: (s, c) =>
      `Each half-life (${s.hl} h) cuts remaining undecayed atoms by 50%. After ${f(c.halves, 2)} half-lives, ${f(c.rem, 1)}% of the original sample remains.`,
    goal: G(
      'Find a time and half-life where exactly 25% (±1%) of the sample remains.',
      ['Remember two half-lives leaves ½ × ½ = ¼ = 25%.', 'Adjust half-life and elapsed time.', 'Press Start decay clock to watch nuclei flip.'],
      ['You need Elapsed time = 2 × Half-life.', 'Try half-life 4 h and time 8 h.'],
      (_s, c) => Math.abs(c.rem - 25) <= 1,
      (_s, c) => `${f(c.rem, 1)}% remains. Target is 25%.`
    ),
    predict: Q(
      'If 100 g of a substance has a 5-hour half-life, how much remains after 10 hours?',
      ['25 g', '0 g', '50 g'],
      0,
      '10 hours is 2 half-lives: 100 → 50 → 25 g.'
    ),
    quiz: [
      Q('After 3 half-lives, what fraction of original nuclei remains?', ['1/8 (12.5%)', '1/3', '0%'], 0, '(1/2)³ = 1/8.'),
      Q('Radioactive half-life depends on…', ['The isotope’s nuclear stability only', 'Room temperature', 'Air pressure'], 0, 'Nuclear decay is unaffected by chemical conditions.'),
    ],
    draw(x, s, _c, k) {
      const tCur = k.t0 == null ? s.t : s.t * k.p;
      const remFrac = Math.pow(0.5, tCur / s.hl);
      const aliveCount = Math.round(64 * remFrac);

      // 8x8 grid of nuclei on left
      for (let i = 0; i < 64; i++) {
        const col = i % 8;
        const row = Math.floor(i / 8);
        const alive = ((i * 29 + 7) % 64) < aliveCount;
        x.fillStyle = alive ? k.am : k.gr;
        x.beginPath();
        x.arc(54 + col * 28, 76 + row * 26, 9.5, 0, 2 * P);
        x.fill();
        x.strokeStyle = k.ink;
        x.lineWidth = 1.5;
        x.stroke();
      }

      // Twin Isotope Beaker Cylinders + Analog Geiger Counter dial right!
      const barH = 160;
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.fillRect(326, 92, 54, barH);
      x.strokeRect(326, 92, 54, barH);
      x.fillStyle = k.am;
      x.fillRect(328, 92 + barH * (1 - remFrac), 50, barH * remFrac);
      T(x, 'Parent', 353, 270, k.am, 11.5, 'center', 'bold ');

      x.fillStyle = k.sf;
      x.fillRect(404, 92, 54, barH);
      x.strokeRect(404, 92, 54, barH);
      x.fillStyle = k.mu;
      x.fillRect(406, 92 + barH * remFrac, 50, barH * (1 - remFrac));
      T(x, 'Daughter', 431, 270, k.mu, 11.5, 'center', 'bold ');

      // Analog Geiger meter
      const gx = 532;
      const gy = 178;
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.beginPath();
      x.arc(gx, gy, 54, P, 0);
      x.closePath();
      x.fill();
      x.stroke();
      const ang = P + remFrac * P;
      arrow(x, gx, gy, gx + Math.cos(ang) * 44, gy + Math.sin(ang) * 44, k.no, 3);
      T(x, 'Geiger Rate', gx, 202, k.ink, 11.5, 'center', 'bold ');
      T(x, `${f(remFrac * 100, 1)}% left`, gx, 224, k.am, 13, 'center', 'bold ');

      stepTag(x, k, 1, `Time ${f(tCur, 1)} h · ${f(tCur / s.hl, 2)} half-lives`, 16, 16, k.ac);
      captionBanner(x, k, `Every ${s.hl} h halves remaining amber atoms — never linear subtraction!`, 312, k.am);
    },
  },

  {
    id: 'enzyme_k',
    topic: 'Biology',
    lvl: 'Intermediate',
    name: 'Enzymes & temperature',
    blurb: 'Speed up biochemical reactions with warmth until excessive heat unravels the enzyme.',
    btn: 'Run reaction',
    dur: 3,
    snd: { w: 'sine', a: 280, b: 440, d: 2, n: [392, 523] },
    vars: [
      ['temp', 'Temperature', 5, 75, 1, 37, '°C'],
      ['opt', 'Enzyme optimal temp', 25, 55, 5, 37, '°C'],
    ],
    calc: (s) => {
      const rate =
        s.temp <= s.opt
          ? 100 * Math.exp(-Math.pow((s.temp - s.opt) / 16, 2))
          : 100 * Math.exp(-Math.pow((s.temp - s.opt) / 7.5, 2));
      const denatured = s.temp > s.opt + 14;
      return { rate, denatured };
    },
    formula: (s, c) => `T = ${s.temp}°C (opt ${s.opt}°C) → Rate = ${f(c.rate, 0)}%`,
    main: (c) => ['Reaction rate', c.rate, '%'],
    read: (c) => [
      ['Catalysis rate', `${f(c.rate, 0)}%`],
      ['Enzyme state', c.denatured ? 'Denatured (unfolded)' : 'Active fold ✓'],
    ],
    idea: (s, c) =>
      `Heat gives molecules more kinetic energy to collide, boosting catalysis up to ${s.opt}°C. Beyond that, thermal vibration breaks weak bonds holding the active site’s 3D shape, causing rapid denaturation (${f(c.rate, 0)}% rate).`,
    goal: G(
      'Demonstrate thermal denaturation where rate drops below 15% from overheating.',
      ['Keep optimal temperature around 37°C.', 'Raise temperature high above optimal.', 'Press Run reaction to see the folded vs denatured enzyme.'],
      ['Enzymes unfold when heated well past their optimum.', 'Set Temperature ≥ 55°C with optimal 37°C.'],
      (s, c) => s.temp > s.opt && c.rate < 15,
      (_s, c) => `Rate is ${f(c.rate, 0)}% (or too cold rather than overheated). Heat above optimum until rate < 15%.`
    ),
    predict: Q(
      'Heating an enzyme far above its optimal temperature causes the reaction rate to…',
      ['Crash sharply as the enzyme denatures', 'Keep rising forever', 'Freeze into ice'],
      0,
      'Heat disrupts the 3D active site.'
    ),
    quiz: [
      Q('Enzymes speed up chemical reactions by…', ['Lowering activation energy', 'Raising body weight', 'Adding radioactive energy'], 0, 'Their lock-and-key active site stabilizes the transition state.'),
      Q('Why is the rate curve asymmetrical (steeper drop on the hot side)?', ['Heat permanently breaks the folded shape', 'Cold molecules evaporate', 'Enzymes freeze'], 0, 'Denaturation destroys active sites abruptly.'),
    ],
    draw(x, s, c, k) {
      const tAnim = k.t0 == null ? 0.5 : k.runClock;
      // Left: Experimental Test-Tube Vial over Heater + Thermometer + Bubbling Green Products!
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(76, 86, 150, 176, 18);
      x.fill();
      x.stroke();
      x.fillStyle = s.temp > s.opt + 14 ? k.no + '22' : k.ac + '1E';
      x.fillRect(80, 122, 142, 136);

      // Burner glow at bottom
      if (s.temp > 25) {
        x.fillStyle = s.temp > 50 ? k.no : k.am;
        x.beginPath();
        x.arc(151, 272, 16, P, 0);
        x.fill();
      }
      T(x, `${s.temp}°C (Opt ${s.opt}°C)`, 151, 108, k.ink, 12, 'center', 'bold ');

      // Product spheres rising proportionally to catalytic rate
      const nBubbles = Math.max(1, Math.round((c.rate / 100) * 14));
      for (let i = 0; i < nBubbles; i++) {
        const bx = 98 + ((i * 29) % 106);
        const speed = 15 + c.rate * 0.7;
        const by = 248 - ((tAnim * speed + i * 24) % 116);
        x.fillStyle = c.denatured ? k.no : k.ok;
        x.beginPath();
        x.arc(bx, by, 5, 0, 2 * P);
        x.fill();
      }
      T(x, `Rate: ${f(c.rate, 0)}%`, 151, 290, c.denatured ? k.no : k.ok, 14, 'center', 'bold ');

      // Enzyme lock-and-key graphic on right
      const ex = 438;
      const ey = 164;
      const deform = c.denatured ? 20 : 0;
      x.fillStyle = c.denatured ? k.no : k.ok;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.arc(ex, ey, 54, 0.35 + deform * 0.02, 2 * P - 0.35);
      x.lineTo(ex + 10, ey - deform * 0.4);
      x.closePath();
      x.fill();
      x.stroke();

      const subShift = k.t0 == null ? 0 : Math.sin(k.p * P) * (c.denatured ? 10 : 42);
      x.fillStyle = k.am;
      x.fillRect(ex + 56 - subShift, ey - 14, 28, 28);
      x.strokeRect(ex + 56 - subShift, ey - 14, 28, 28);

      T(x, c.denatured ? 'Active site warped!' : 'Lock-and-key fit', ex, 244, c.denatured ? k.no : k.ok, 14, 'center', 'bold ');
      stepTag(x, k, 1, `Vial temp = ${s.temp}°C`, 16, 16, k.ac);
      stepTag(x, k, 2, c.denatured ? 'Heat melted slot!' : 'Molecule clicks in', 410, 46, c.denatured ? k.no : k.ok);
      captionBanner(
        x,
        k,
        c.denatured
          ? `Too hot (${s.temp}°C)! Thermal shaking breaks the enzyme's shape so molecules no longer fit.`
          : `At ${s.temp}°C, enzyme speed is ${f(c.rate, 0)}% — warmer speeds collisions up to ${s.opt}°C.`,
        312,
        c.denatured ? k.no : k.ok
      );
    },
  },
];
