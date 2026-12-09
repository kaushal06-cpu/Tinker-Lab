import type { SimDef } from '../types/sim';
import { P, T, arrow, captionBanner, f, fm, flow, plot, stepTag } from '../utils/canvasHelpers';
import { G, Q } from '../utils/simLogic';

export const SIMS_NEW_11: SimDef[] = [
  // 3. Electricity
  {
    id: 'hall_effect_sensor',
    topic: 'Electricity',
    lvl: 'Intermediate',
    name: 'Hall-effect magnetic field sensor',
    blurb: 'Pass current through a flat silicon strip inside a magnetic field—watch Lorentz force push electrons sideways to create Hall voltage!',
    btn: 'Apply magnetic B',
    dur: 3.0,
    snd: { w: 'sine', a: 440, b: 620, d: 1.0 },
    vars: [
      ['curr', 'Drive current I', 1, 10, 1, 5, 'A'],
      ['bfield', 'Magnetic field B', 0.0, 2.0, 0.1, 1.0, 'T'],
    ],
    calc: (s) => {
      const kHall = 12.5; // mV / (A * T)
      const vHall = kHall * s.curr * s.bfield;
      return { vHall, detected: vHall >= 30 };
    },
    formula: (s, c) => `V_H ∝ I × B → ${f(c.vHall, 1)} mV (I=${s.curr} A, B=${s.bfield} T)`,
    main: (c) => ['Hall voltage V_H', c.vHall, 'mV'],
    read: (c) => [
      ['Transverse electron push', 'F_B = q(v × B)'],
      ['Magnet trigger (>=30 mV)', c.detected ? 'DETECTED ✓' : 'Below threshold'],
    ],
    idea: (s, c) =>
      `Phones detect closing laptop lids, e-bike throttles sense twist angle, and brushless motors track rotor spin using the Hall Effect! Passing current I=${s.curr} A through a perpendicular magnetic field B=${s.bfield} T deflects moving charges to one edge, generating ${f(c.vHall, 1)} mV crosswise!`,
    goal: G(
      'Trigger the proximity threshold (V_H ≥ 125 mV) with a moderate 7 A drive current.',
      ['Set Drive current I = 7 A.', 'Bring a strong magnet close (B ≥ 1.5 T).', 'Press Apply magnetic B.'],
      ['12.5 × 7 × 1.5 = 131.3 mV ≥ 125 mV!'],
      (s, c) => s.curr <= 7 && c.vHall >= 125,
      (s, c) => `I=${s.curr} A, B=${s.bfield} T → V_H=${f(c.vHall, 1)} mV. Keep I ≤ 7 A and boost B!`
    ),
    predict: Q(
      'What happens to the Hall voltage V_H if you flip the magnet upside down (reversing North & South poles)?',
      ['Hall voltage flips to the exact opposite negative sign (−V_H)', 'It doubles positively', 'It stays identical'],
      0,
      'Reversing B reverses the Lorentz v × B sideways push!'
    ),
    quiz: [
      Q('Where do engineers use Hall-effect sensors every day?', ['Laptop sleep-lid switches, EV speed sensors, and contactless current clamps', 'Heating water kettles', 'Mechanical egg timers'], 0, 'Zero moving contacts means zero mechanical wear!'),
      Q('If magnetic field B = 0 T, what is the sideways Hall voltage across a uniform strip?', ['0 mV — electrons drift straight down the center', '12.5 mV', 'Infinite voltage'], 0, 'Without magnetic Lorentz force, charge stays centered.'),
    ],
    draw(x, s, c, k) {
      // Silicon Hall strip center
      x.fillStyle = k.ac + '1f';
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.fillRect(140, 120, 360, 100);
      x.strokeRect(140, 120, 360, 100);

      // Magnetic field B dots/arrows
      if (s.bfield > 0) {
        for (let i = 0; i < 6; i++) {
          const bx = 180 + i * 56;
          x.strokeStyle = k.ok;
          x.lineWidth = 1.8;
          x.beginPath();
          x.arc(bx, 170, 9, 0, 2 * P);
          x.stroke();
          x.fillStyle = k.ok;
          x.beginPath();
          x.arc(bx, 170, 2.5, 0, 2 * P);
          x.fill();
        }
      }

      // Electrons flowing & curving toward bottom/top edge under B
      const anim = k.t0 == null ? 0 : k.runClock * (0.4 + s.curr * 0.12);
      const deflect = (s.bfield / 2.0) * 34;
      for (let i = 0; i < 10; i++) {
        const u = ((i / 10 + anim) % 1 + 1) % 1;
        const ex = 152 + u * 336;
        const ey = 170 + Math.sin(u * P) * deflect;
        x.fillStyle = k.am;
        x.beginPath();
        x.arc(ex, ey, 4.5, 0, 2 * P);
        x.fill();
      }

      // Hall voltage meter leads top-bottom
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(320, 120);
      x.lineTo(320, 82);
      x.moveTo(320, 220);
      x.lineTo(320, 258);
      x.stroke();
      T(x, `V_H = ${f(c.vHall, 1)} mV`, 320, 70, c.detected ? k.ok : k.ink, 15, 'center', 'bold ');
      T(x, `I = ${s.curr} A →`, 84, 174, k.ac, 13, 'center', 'bold ');

      stepTag(x, k, 1, `Drive I = ${s.curr} A · B = ${s.bfield} T`, 16, 16, k.ac);
      stepTag(x, k, 2, `Lorentz curve → ${f(c.vHall, 1)} mV`, 16, 44, c.detected ? k.ok : k.am);
      captionBanner(
        x,
        k,
        s.bfield === 0 ? 'B = 0 T: charges flow straight with 0 mV Hall voltage.' : `Magnetic force bends charges sideways, building ${f(c.vHall, 1)} mV!`,
        312,
        c.detected ? k.ok : k.ac
      );
    },
  },

  // 4. Electricity
  {
    id: 'lc_tank_ring',
    topic: 'Electricity',
    lvl: 'Advanced',
    name: 'LC tank resonance oscillator',
    blurb: 'Watch electric energy bounce endlessly between a capacitor’s plates and an inductor’s magnetic field!',
    btn: 'Pulse LC circuit',
    dur: 4.0,
    snd: { w: 'sine', a: 440, b: 780, d: 1.4 },
    vars: [
      ['L', 'Inductance L', 10, 100, 5, 40, 'mH'],
      ['C', 'Capacitance C', 10, 100, 5, 40, 'μF'],
    ],
    calc: (s) => {
      const f0 = 1 / (2 * P * Math.sqrt(s.L * 1e-3 * s.C * 1e-6));
      const periodMs = 1000 / f0;
      return { f0, periodMs };
    },
    formula: (s, c) => `f₀ = 1 / (2π√(LC)) = ${f(c.f0, 1)} Hz (T = ${f(c.periodMs, 2)} ms)`,
    main: (c) => ['Resonant freq', c.f0, 'Hz'],
    read: (c) => [
      ['Oscillation period', `${f(c.periodMs, 2)} ms`],
      ['Energy analogy', 'Electric E ↔ Magnetic B'],
    ],
    idea: (s, c) =>
      `An LC tank is the electrical twin of a frictionless pendulum. Charged capacitor plates push current through the inductor coil; once plates hit zero voltage, the coil’s collapsing magnetic field keeps pushing current to charge the plates backward! Resonant frequency here is ${f(c.f0, 1)} Hz.`,
    goal: G(
      'Tune the LC radio tuner to resonate at ~250 Hz (between 235 and 265 Hz).',
      ['Notice f₀ = 1/(2π√LC). Lower L or C raises frequency.', 'Try L = 20 mH and C = 20 μF (or 10 mH & 40 μF).', 'Press Pulse LC circuit.'],
      ['L×C around 400 (mH·μF) hits ~251 Hz!'],
      (s, c) => c.f0 >= 235 && c.f0 <= 265,
      (s, c) => `Current f₀ = ${f(c.f0, 1)} Hz. Adjust L and C until f₀ lands between 235–265 Hz.`
    ),
    predict: Q(
      'At the instant current through the inductor peaks at maximum, how much charge remains on the capacitor?',
      ['Zero — all energy is temporarily stored in the inductor’s magnetic field', 'Maximum charge', 'Half the initial charge'],
      0,
      'Just like a pendulum at the bottom of its swing: 100% kinetic (magnetic), 0% potential (electric)!'
    ),
    quiz: [
      Q('How do AM/FM radios lock onto one station and ignore all others?', ['An LC tank circuit tuned so f₀ matches that station’s carrier wave', 'An aluminum mirror', 'Changing battery voltage'], 0, 'Resonance amplifies the target frequency by orders of magnitude.'),
      Q('To DOUBLE resonant frequency f₀, you must shrink the product L×C by…', ['4× (because of the square root)', '2×', '8×'], 0, '√(1/4) = 1/2 period → 2× frequency.'),
    ],
    draw(x, s, c, k) {
      const ph = k.t0 == null ? 0 : k.runClock * (c.f0 / 50);
      const qFrac = Math.cos(ph); // capacitor charge -1..1
      const iFrac = Math.sin(ph); // inductor current -1..1

      // Circuit loop
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(105, 86, 230, 165);

      // Left: Capacitor plates
      x.fillStyle = k.sf;
      x.fillRect(88, 134, 34, 68);
      x.strokeStyle = k.ac;
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(82, 152);
      x.lineTo(128, 152);
      x.moveTo(82, 184);
      x.lineTo(128, 184);
      x.stroke();
      T(x, `C=${s.C}μF`, 72, 174, k.ac, 11.5, 'right', 'bold ');

      // Right: Inductor coil loops
      x.fillStyle = k.sf;
      x.fillRect(322, 128, 28, 82);
      x.strokeStyle = k.am;
      x.lineWidth = 3.5;
      for (let i = 0; i < 4; i++) {
        x.beginPath();
        x.arc(335, 138 + i * 19, 10, -P / 2, P / 2);
        x.stroke();
      }
      T(x, `L=${s.L}mH`, 356, 174, k.am, 11.5, 'left', 'bold ');

      // Current arrows when running
      if (k.t0 != null && Math.abs(iFrac) > 0.1) {
        const dir = iFrac > 0 ? 1 : -1;
        arrow(x, 220 - dir * 32, 86, 220 + dir * 32, 86, k.ok, 3);
      }

      // Energy transfer bars on right
      const eCap = qFrac * qFrac;
      const eInd = iFrac * iFrac;
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 1.5;
      x.beginPath();
      x.roundRect(428, 82, 194, 172, 8);
      x.fill();
      x.stroke();
      T(x, 'Energy Swap', 525, 104, k.ink, 12.5, 'center', 'bold ');

      T(x, 'Electric (Cap)', 444, 132, k.ac, 11, 'left', 'bold ');
      x.fillStyle = k.gr;
      x.fillRect(444, 140, 160, 16);
      x.fillStyle = k.ac;
      x.fillRect(444, 140, 160 * eCap, 16);

      T(x, 'Magnetic (Coil)', 444, 182, k.am, 11, 'left', 'bold ');
      x.fillStyle = k.gr;
      x.fillRect(444, 190, 160, 16);
      x.fillStyle = k.am;
      x.fillRect(444, 190, 160 * eInd, 16);

      T(x, `f₀ = ${f(c.f0, 1)} Hz`, 525, 236, k.ok, 13, 'center', 'bold ');

      stepTag(x, k, 1, '1. Cap discharges into Inductor', 16, 16, k.ac);
      stepTag(x, k, 2, '2. Magnetic field recharges Cap', 16, 44, k.am);
      captionBanner(x, k, `Total energy stays constant — swapping between E-field (${Math.round(eCap * 100)}%) and B-field (${Math.round(eInd * 100)}%).`, 312, k.ac);
    },
  },

  // 7. Chemistry
  {
    id: 'titration_curve',
    topic: 'Chemistry',
    lvl: 'Intermediate',
    name: 'Acid-base titration & equivalence cliff',
    blurb: 'Drip NaOH base drop-by-drop into HCl acid—watch pH stay low, then rocket vertically across pH 7!',
    btn: 'Drip titrant',
    dur: 3.6,
    snd: { w: 'sine', a: 400, b: 820, d: 1.2 },
    vars: [
      ['vol', 'Base added (NaOH)', 0, 40, 0.5, 25, 'mL'],
      ['mAcid', 'Acid strength (Molarity)', 0.5, 1.5, 0.1, 1.0, 'M'],
    ],
    calc: (s) => {
      const vEq = 25 * s.mAcid;
      const calcPh = (v: number) => {
        const diff = (v - vEq) * 0.1 / (25 + v);
        if (Math.abs(diff) < 1e-7) return 7.0;
        if (diff < 0) return Math.max(0.4, -Math.log10(-diff));
        return Math.min(13.6, 14 + Math.log10(diff));
      };
      const ph = calcPh(s.vol);
      return { ph, vEq, calcPh, eqDone: Math.abs(s.vol - vEq) <= 1.0 };
    },
    formula: (s, c) => `pH = ${f(c.ph, 2)} at ${s.vol} mL NaOH (Equivalence at ${f(c.vEq, 1)} mL)`,
    main: (c) => ['Flask pH', c.ph, 'pH'],
    read: (c) => [
      ['Equivalence point', `${f(c.vEq, 1)} mL`],
      ['Indicator hue', c.ph < 6 ? 'Clear acid' : c.ph < 8.4 ? 'Faint pink endpoint!' : 'Deep magenta base'],
    ],
    idea: (s, c) =>
      `In an acid-base titration, each OH⁻ ion neutralizes one H⁺ ion. Because pH is logarithmic, adding base barely nudges pH at first—then right as moles match at ${f(c.vEq, 1)} mL, a single drop sends pH catapulting from 3 to 11!`,
    goal: G(
      'Nail the faint-pink phenolphthalein endpoint right around pH 7 (±1.2) for 1.2 M acid.',
      ['Set Acid Molarity to 1.2 M.', 'Calculate equivalence volume = 25 × 1.2 = 30 mL and slide NaOH to 30 mL.', 'Press Drip titrant.'],
      ['At equivalence, moles H+ equal moles OH− → V_eq = 25 × M_acid.'],
      (s, c) => Math.abs(s.mAcid - 1.2) <= 0.05 && Math.abs(c.ph - 7) <= 1.2,
      (s, c) => `Acid=${s.mAcid} M, NaOH=${s.vol} mL (pH=${f(c.ph, 2)}). Set 1.2M & hit equivalence!`
    ),
    predict: Q(
      'Why must chemists slow down to one drop at a time near the equivalence point?',
      ['Because pH shoots upward almost vertically — a single extra drop overshoots from acidic to strongly basic', 'Because glassware gets fragile', 'Because water evaporates'],
      0,
      'Zero excess H+ left means the next tiny drop flips concentration by orders of magnitude.'
    ),
    quiz: [
      Q('What pH is neutral water at the equivalence point of a strong acid + strong base titration?', ['pH 7.0', 'pH 1.0', 'pH 14.0'], 0, 'All H+ and OH− cancel into pure H2O + neutral salt.'),
      Q('If 25 mL of 1.0 M HCl is titrated with 1.0 M NaOH, where is equivalence?', ['25 mL', '12.5 mL', '50 mL'], 0, 'Equal concentrations neutralize at equal volumes!'),
    ],
    draw(x, s, c, k) {
      const shownV = k.t0 == null ? s.vol : s.vol * k.p;
      const curPh = c.calcPh(shownV);
      // Burette + Erlenmeyer flask left
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.strokeRect(112, 34, 24, 96);
      x.fillStyle = k.ac + '55';
      const colH = Math.max(8, 86 * (1 - shownV / 45));
      x.fillRect(114, 128 - colH, 20, colH);
      if (k.t0 != null && k.active) {
        x.fillStyle = k.ac;
        x.beginPath();
        x.arc(124, 144 + ((k.runClock * 140) % 44), 4, 0, 2 * P);
        x.fill();
      }

      // Flask
      const flaskCol = curPh < 6.5 ? '#bae6fd' : curPh < 8.5 ? '#f9a8d4' : '#db2777';
      x.fillStyle = flaskCol;
      x.beginPath();
      x.moveTo(88, 265);
      x.lineTo(160, 265);
      x.lineTo(140, 210);
      x.lineTo(108, 210);
      x.closePath();
      x.fill();
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.moveTo(110, 185);
      x.lineTo(110, 210);
      x.lineTo(84, 268);
      x.lineTo(164, 268);
      x.lineTo(138, 210);
      x.lineTo(138, 185);
      x.stroke();
      T(x, `pH ${f(curPh, 1)}`, 124, 248, k.ink, 13, 'center', 'bold ');

      // Titration S-curve plot right
      const pl = plot(x, k, 248, 62, 366, 206, 0, 40, 0, 14, {
        xLabel: 'Base Added (mL NaOH)',
        yLabel: 'Flask pH',
      });
      pl.hLine(7, k.ok, 'Neutral pH 7');
      pl.line(c.calcPh, k.ac);
      pl.labelDot(shownV, curPh, curPh >= 6.5 && curPh <= 8.5 ? k.ok : k.am, `pH ${f(curPh, 1)}`);

      stepTag(x, k, 1, `Equivalence cliff at ${f(c.vEq, 1)} mL`, 16, 16, k.ac);
      stepTag(x, k, 2, `Flask pH = ${f(curPh, 2)}`, 242, 22, curPh < 6.5 ? k.ac : k.ok);
      captionBanner(x, k, `Added ${f(shownV, 1)} mL NaOH → ${curPh < 6.5 ? 'Acidic' : curPh <= 8.5 ? 'PINK ENDPOINT!' : 'Basic magenta'}.`, 312, k.ac);
    },
  },

  // 8. Chemistry
  {
    id: 'galvanic_cell',
    topic: 'Chemistry',
    lvl: 'Intermediate',
    name: 'Galvanic battery & electron flow',
    blurb: 'Pair two metals in electrolyte beakers—watch electrons race through the wire and light the voltmeter!',
    btn: 'Connect circuit',
    dur: 3.5,
    snd: { w: 'sine', a: 420, b: 620, d: 1.2 },
    vars: [
      ['eAn', 'Anode E° (Zn=-0.76, Mg=-2.37)', -2.4, 0.0, 0.05, -0.76, 'V'],
      ['eCat', 'Cathode E° (Cu=+0.34, Ag=+0.80)', 0.1, 1.0, 0.05, 0.34, 'V'],
    ],
    calc: (s) => {
      const eCell = s.eCat - s.eAn;
      return { eCell, spontaneous: eCell > 0 };
    },
    formula: (s, c) => `E°_cell = E°_cathode − E°_anode = ${f(s.eCat, 2)} − (${f(s.eAn, 2)}) = ${f(c.eCell, 2)} V`,
    main: (c) => ['Cell voltage', c.eCell, 'V'],
    read: (c) => [
      ['Electron direction', 'Anode → Wire → Cathode'],
      ['Salt bridge duty', 'Balances ion charge'],
      ['Battery power', c.eCell >= 2.0 ? 'High-voltage pack!' : 'Standard cell ✓'],
    ],
    idea: (s, c) =>
      `Batteries run on chemical tug-of-war! The metal with lower reduction potential (E° = ${f(s.eAn, 2)} V) eagerly oxidizes and donates electrons through the external wire toward the higher-potential cathode (+${f(s.eCat, 2)} V), producing ${f(c.eCell, 2)} V.`,
    goal: G(
      'Engineer a high-voltage galvanic cell delivering at least 2.80 V.',
      ['Pick a very reactive anode like Magnesium (≤ −2.2 V).', 'Pair it with a noble cathode like Silver (≥ +0.75 V).', 'Press Connect circuit.'],
      ['E_cell = E_cathode − E_anode. Make E_an negative and E_cat positive!'],
      (s, c) => c.eCell >= 2.8,
      (s, c) => `E_cell = ${f(c.eCell, 2)} V. Widen the gap between anode and cathode to reach ≥ 2.80 V.`
    ),
    predict: Q(
      'What happens immediately if you yank the salt bridge out of a working battery?',
      ['Voltage drops to zero immediately because charge buildup halts electron flow', 'Voltage doubles', 'The beakers freeze'],
      0,
      'Without ions migrating through the salt bridge, electrical neutrality breaks instantly!'
    ),
    quiz: [
      Q('At which electrode does oxidation (losing electrons) happen?', ['The Anode ("An Ox")', 'The Cathode ("Red Cat")', 'Inside the salt bridge'], 0, 'Anode = Oxidation, Cathode = Reduction!'),
      Q('A classic Zn–Cu Daniell cell produces what standard voltage?', ['1.10 V (+0.34 − (−0.76))', '0.42 V', '12.0 V'], 0, '0.34 + 0.76 = 1.10 V.'),
    ],
    draw(x, s, c, k) {
      // Left beaker (Anode) & Right beaker (Cathode)
      for (const [bx, col, lbl] of [
        [100, '#93c5fd', `Anode (${f(s.eAn, 2)}V)`],
        [400, '#a7f3d0', `Cathode (+${f(s.eCat, 2)}V)`],
      ] as Array<[number, string, string]>) {
        x.fillStyle = col + '55';
        x.fillRect(bx, 168, 140, 108);
        x.strokeStyle = k.ink;
        x.lineWidth = 2.5;
        x.strokeRect(bx, 146, 140, 130);
        T(x, lbl, bx + 70, 294, k.ink, 12, 'center', 'bold ');
      }

      // Metal electrodes
      x.fillStyle = '#94a3b8';
      x.fillRect(142, 114, 24, 130);
      x.fillStyle = '#d97706';
      x.fillRect(474, 114, 24, 130);

      // U-tube Salt Bridge
      x.strokeStyle = k.am;
      x.lineWidth = 18;
      x.beginPath();
      x.moveTo(212, 210);
      x.lineTo(212, 132);
      x.lineTo(428, 132);
      x.lineTo(428, 210);
      x.stroke();
      T(x, 'Salt Bridge (K⁺ / NO₃⁻)', 320, 122, k.am, 11, 'center', 'bold ');

      // Top wire + voltmeter
      const wire: Array<[number, number]> = [
        [154, 114],
        [154, 62],
        [486, 62],
        [486, 114],
      ];
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(...wire[0]);
      wire.slice(1).forEach((p) => x.lineTo(...p));
      x.stroke();

      if (k.t0 != null) {
        flow(x, k.runClock * (0.25 + c.eCell * 0.2), wire, 1, k.ac, 10, 1);
      }

      // Voltmeter box center
      x.fillStyle = k.sf;
      x.strokeStyle = k.ok;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(265, 36, 110, 48, 8);
      x.fill();
      x.stroke();
      T(x, `${f(c.eCell, 2)} V`, 320, 66, k.ok, 17, 'center', 'bold ');

      stepTag(x, k, 1, 'Anode donates e⁻', 16, 16, k.ac);
      stepTag(x, k, 2, 'Salt bridge balances ions', 432, 16, k.am);
      captionBanner(x, k, `Potential gap ${f(c.eCell, 2)} V pushes electrons smoothly from Anode → Cathode!`, 312, k.ok);
    },
  },

  // 9. Biology
  {
    id: 'crispr_edit',
    topic: 'Biology',
    lvl: 'Intermediate',
    name: 'CRISPR-Cas9 molecular scissors',
    blurb: 'Guide Cas9 with matching RNA along DNA—watch it skip wrong bases, lock onto PAM, and snip the target gene!',
    btn: 'Scan & edit DNA',
    dur: 3.6,
    snd: { w: 'triangle', a: 380, b: 640, d: 1.1 },
    vars: [
      ['match', 'Guide RNA match bases', 12, 20, 1, 20, 'bp'],
      ['pam', 'PAM motif NGG present (0/1)', 0, 1, 1, 1, ''],
    ],
    calc: (s) => {
      const cuts = s.pam === 1 && s.match >= 18;
      const specificity = Math.round((s.match / 20) * 100);
      return { cuts, specificity };
    },
    formula: (s, c) => `Match = ${s.match}/20 bp · PAM = ${s.pam ? 'NGG ✓' : 'Missing ✗'} → ${c.cuts ? 'Clean Double-Strand Cut!' : 'No Edit'}`,
    main: (c) => ['Guide specificity', c.specificity, '%'],
    read: (c) => [
      ['Cas9 cleavage', c.cuts ? 'ACTIVE — Gene edited ✓' : 'LOCKED — Rejected'],
      ['Off-target safety', c.specificity >= 95 ? 'High precision' : 'Risk of mismatch'],
    ],
    idea: (s, c) =>
      `CRISPR-Cas9 doesn’t cut randomly! First the protein scans DNA for a short 3-letter landmark called PAM (NGG). Only if PAM is present AND all ~18–20 RNA guide letters base-pair cleanly does Cas9 snap shut and snip both DNA strands!`,
    goal: G(
      'Perform a safe, zero-mismatch CRISPR gene cut.',
      ['Make sure PAM motif NGG = 1.', 'Set Guide RNA match = 20/20 bp.', 'Press Scan & edit DNA.'],
      ['Cas9 demands both a valid PAM site and ≥18 matching bases.'],
      (s, c) => c.cuts && s.match === 20,
      (s, c) => `PAM=${s.pam}, Match=${s.match}/20. Set PAM=1 and match=20 bp.`
    ),
    predict: Q(
      'What happens if your guide RNA matches a gene 20/20, but the DNA next to it lacks a PAM sequence?',
      ['Cas9 glides straight past and refuses to cut (preventing self-destruction!)', 'It cuts twice as deep', 'It converts DNA into protein'],
      0,
      'Bacteria use PAM to distinguish foreign viral DNA from their own CRISPR archive!'
    ),
    quiz: [
      Q('Who originally evolved CRISPR-Cas9 in nature?', ['Bacteria defending against invading viruses (bacteriophages)', 'Human white blood cells', 'Deep-sea whales'], 0, 'Microbes store viral snippets as immune memory!'),
      Q('After Cas9 snips the defective DNA, what fixes the break?', ['The cell’s own DNA repair machinery (NHEJ or template repair)', 'A laser microscope', 'Ribosomes'], 0, 'Cas9 makes the cut; cellular repair writes the new edit.'),
    ],
    draw(x, s, c, k) {
      const scanX = k.t0 == null ? 90 : 90 + Math.min(1, k.p * 1.15) * 320;
      const cutDone = k.t0 != null && k.p > 0.72 && c.cuts;

      // Double-stranded DNA rails
      const bases = ['A', 'T', 'G', 'C', 'G', 'A', 'T', 'C', 'A', 'G', 'G', 'C', 'T', 'A'];
      for (let i = 0; i < bases.length; i++) {
        const bx = 54 + i * 38;
        const splitGap = cutDone && i >= 9 ? 24 : 0;
        x.fillStyle = i >= 10 && i <= 12 && s.pam ? k.am : k.ac;
        x.fillRect(bx + splitGap, 134, 18, 22);
        x.fillStyle = k.ok;
        x.fillRect(bx + splitGap, 182, 18, 22);
        T(x, bases[i], bx + 9 + splitGap, 150, '#fff', 11, 'center', 'bold ');
      }
      x.strokeStyle = k.ink;
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(40, 134);
      x.lineTo(cutDone ? 390 : 596, 134);
      x.moveTo(40, 204);
      x.lineTo(cutDone ? 390 : 596, 204);
      x.stroke();
      if (cutDone) {
        x.beginPath();
        x.moveTo(420, 134);
        x.lineTo(612, 134);
        x.moveTo(420, 204);
        x.lineTo(612, 204);
        x.stroke();
      }
      if (s.pam) T(x, 'PAM: NGG', 475, 118, k.am, 11.5, 'center', 'bold ');

      // Cas9 protein shell gliding
      x.fillStyle = (c.cuts ? k.ok : k.mu) + '28';
      x.strokeStyle = c.cuts ? k.ok : k.mu;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(scanX - 48, 102, 130, 130, 24);
      x.fill();
      x.stroke();
      T(x, 'Cas9 + sgRNA', scanX + 17, 250, k.ink, 11.5, 'center', 'bold ');

      stepTag(x, k, 1, `1. Scan for PAM (${s.pam ? 'Found ✓' : 'Missing ✗'})`, 16, 16, s.pam ? k.ok : k.no);
      stepTag(x, k, 2, `2. Guide match: ${s.match}/20 bp`, 16, 44, c.cuts ? k.ok : k.am);
      captionBanner(
        x,
        k,
        cutDone ? 'Target matched + PAM verified → Double-strand cut complete!' : 'Scanning DNA strand with RNA guide template…',
        312,
        cutDone ? k.ok : k.ac
      );
    },
  },

  // 10. Waves & Light
  {
    id: 'standing_string',
    topic: 'Waves & Light',
    lvl: 'Beginner',
    name: 'Standing wave harmonics & nodes',
    blurb: 'Excite a vibrating string at integer harmonics—spot rock-still nodes vs booming antinodes!',
    btn: 'Excite harmonic',
    dur: 3.5,
    snd: { w: 'sine', a: 220, b: 660, d: 1.5 },
    vars: [
      ['n', 'Harmonic number n', 1, 5, 1, 3, ''],
      ['f1', 'Fundamental freq f1', 110, 440, 10, 220, 'Hz'],
    ],
    calc: (s) => {
      const freq = s.n * s.f1;
      const nodes = s.n + 1;
      const antinodes = s.n;
      return { freq, nodes, antinodes };
    },
    formula: (s, c) => `f_${s.n} = ${s.n} × f₁ = ${c.freq} Hz (${c.nodes} nodes, ${c.antinodes} loops)`,
    main: (c) => ['Harmonic freq', c.freq, 'Hz'],
    read: (c) => [
      ['Stationary nodes', `${c.nodes} points (zero motion)`],
      ['Max-swing antinodes', `${c.antinodes} loops`],
    ],
    idea: (s, c) =>
      `A standing wave forms when waves bouncing off both ends interfere cleanly! Only whole half-wavelengths fit (n = ${s.n}), trapping ${c.nodes} completely motionless Nodes while ${c.antinodes} Antinodes swing furiously at ${c.freq} Hz.`,
    goal: G(
      'Dial in the 4th harmonic at 880 Hz (5 stationary nodes, 4 antinode loops).',
      ['Keep fundamental f1 = 220 Hz.', 'Set harmonic n = 4.', 'Press Excite harmonic.'],
      ['4 × 220 Hz = 880 Hz.'],
      (s, c) => s.n === 4 && c.freq === 880,
      (s, c) => `Current: n=${s.n}, freq=${c.freq} Hz. Try n=4 and f1=220 Hz!`
    ),
    predict: Q(
      'If you lightly touch a guitar string right at its exact 50% midpoint while plucking it, which harmonics survive?',
      ['Even harmonics (n=2, 4, 6...) that already have a silent Node at the center', 'Only n=1 fundamental', 'Zero sound can ever exist'],
      0,
      'Pinning the center forces a Node there—producing shimmering chime-like "natural harmonics"!'
    ),
    quiz: [
      Q('How many stationary nodes (including both pinned ends) does the 3rd harmonic (n=3) have?', ['4 nodes', '3 nodes', '2 nodes'], 0, 'Nodes always equal n + 1!'),
      Q('What determines the fundamental pitch f1 of a tightened violin string?', ['Length, tension, and string thickness/mass per meter', 'Color of the rosin', 'Room lighting'], 0, 'Shorter or tighter strings vibrate faster → higher f1.'),
    ],
    draw(x, s, c, k) {
      const L = 520;
      const ox = 60;
      const oy = 175;
      const amp = 78;
      const phase = k.t0 == null ? 0.35 : Math.cos(k.runClock * (4 + s.n * 1.5));

      // Ghost envelope top & bottom
      for (const sign of [-1, 1]) {
        x.strokeStyle = k.gr;
        x.lineWidth = 2;
        x.beginPath();
        for (let i = 0; i <= 100; i++) {
          const u = i / 100;
          const y = oy + sign * amp * Math.sin(s.n * P * u);
          if (i === 0) x.moveTo(ox + u * L, y);
          else x.lineTo(ox + u * L, y);
        }
        x.stroke();
      }

      // Live oscillating string
      x.strokeStyle = k.ac;
      x.lineWidth = 4;
      x.beginPath();
      for (let i = 0; i <= 120; i++) {
        const u = i / 120;
        const y = oy + phase * amp * Math.sin(s.n * P * u);
        if (i === 0) x.moveTo(ox + u * L, y);
        else x.lineTo(ox + u * L, y);
      }
      x.stroke();

      // Highlight nodes
      for (let j = 0; j <= s.n; j++) {
        const nx = ox + (j / s.n) * L;
        x.fillStyle = k.no;
        x.beginPath();
        x.arc(nx, oy, 6, 0, 2 * P);
        x.fill();
        if (j < s.n) {
          const ax = ox + ((j + 0.5) / s.n) * L;
          T(x, 'Antinode', ax, oy - amp - 10, k.ok, 10.5, 'center', 'bold ');
        }
      }

      stepTag(x, k, 1, `Harmonic n = ${s.n} (${c.freq} Hz)`, 16, 16, k.ac);
      stepTag(x, k, 2, `Red dots = ${c.nodes} zero-motion Nodes`, 16, 44, k.no);
      captionBanner(x, k, `${s.n} resonant loops fit cleanly between both fixed bridge pins!`, 312, k.ac);
    },
  },

  // 12. Earth & Space
  {
    id: 'seismic_p_s',
    topic: 'Earth & Space',
    lvl: 'Intermediate',
    name: 'Seismic P & S wave triangulation',
    blurb: 'Watch fast P-waves outrace slower S-waves—turn the seismogram arrival lag into exact epicenter distance!',
    btn: 'Trigger quake',
    dur: 3.6,
    snd: { w: 'sawtooth', a: 75, b: 140, d: 1.5 },
    vars: [
      ['dist', 'Epicenter distance', 40, 480, 20, 240, 'km'],
      ['mag', 'Quake Magnitude (Mw)', 4.0, 8.0, 0.5, 6.0, 'Mw'],
    ],
    calc: (s) => {
      const vp = 6.0;
      const vs = 3.5;
      const tP = s.dist / vp;
      const tS = s.dist / vs;
      const lag = tS - tP;
      return { tP, tS, lag };
    },
    formula: (s, c) => `S−P Lag = ${f(c.lag, 1)} s (P arrives ${f(c.tP, 1)} s, S arrives ${f(c.tS, 1)} s)`,
    main: (c) => ['S − P Arrival Lag', c.lag, 's'],
    read: (c) => [
      ['P-wave speed (6.0 km/s)', `${f(c.tP, 1)} s arrival`],
      ['S-wave speed (3.5 km/s)', `${f(c.tS, 1)} s arrival`],
      ['Early warning window', `${f(c.lag, 1)} s before shaking`],
    ],
    idea: (s, c) =>
      `Earthquakes broadcast two seismic waves at once: fast compressional P-waves (6.0 km/s) and destructive shear S-waves (3.5 km/s). Because they drift apart over distance, measuring the ${f(c.lag, 1)}-second S−P lag tells geologists the exact distance (${s.dist} km) and powers shake-alert warnings!`,
    goal: G(
      'Give city residents at least 40 seconds of P-wave early warning before S-waves strike.',
      ['Notice lag = d × (1/3.5 − 1/6.0) ≈ 0.119·d.', 'Increase epicenter distance ≥ 340 km.', 'Press Trigger quake.'],
      ['At 340 km, lag = 40.5 seconds!'],
      (s, c) => c.lag >= 40,
      (s, c) => `Current warning lag = ${f(c.lag, 1)} s. Move epicenter distance ≥ 340 km.`
    ),
    predict: Q(
      'How many separate seismic stations do geologists need to pinpoint an exact earthquake epicenter on a map?',
      ['3 stations (their 3 distance circles intersect at one unique spot)', '1 station is enough', '12 stations'],
      0,
      '1 gives a circle, 2 gives two spots, 3 triangulates the exact epicenter!'
    ),
    quiz: [
      Q('Which wave travels through BOTH solid rock AND Earth’s liquid outer core?', ['Compressional P-waves (Primary)', 'Shear S-waves (Secondary)', 'Ocean tsunamis'], 0, 'Liquids cannot support sideways shear, blocking S-waves completely!'),
      Q('If S−P lag doubles at Station B compared to Station A, Station B is…', ['Twice as far from the epicenter', 'Half as far', 'Directly on top'], 0, 'Lag grows linearly with distance.'),
    ],
    draw(x, s, c, k) {
      const ox = 86;
      const sx = 540;
      const trackY = 128;

      x.strokeStyle = k.ln;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(ox, trackY);
      x.lineTo(sx, trackY);
      x.stroke();

      const tMax = c.tS + 10;
      const tSim = k.t0 == null ? 0 : k.p * tMax;
      const pPos = Math.min(1, tSim / c.tP);
      const sPos = Math.min(1, tSim / c.tS);

      // Wavefronts
      x.fillStyle = k.no;
      x.beginPath();
      x.arc(ox, trackY, 8, 0, 2 * P);
      x.fill();
      T(x, 'Epicenter', ox, trackY - 16, k.no, 11.5, 'center', 'bold ');

      x.fillStyle = k.ink;
      x.fillRect(sx - 10, trackY - 22, 20, 32);
      T(x, `Station (${s.dist}km)`, sx, trackY - 30, k.ink, 11.5, 'center', 'bold ');

      if (k.t0 != null) {
        const px = ox + (sx - ox) * pPos;
        const rx = ox + (sx - ox) * sPos;
        x.strokeStyle = k.ac;
        x.lineWidth = 3;
        x.beginPath();
        x.arc(px, trackY, 10, -0.8, 0.8);
        x.stroke();
        T(x, 'P', px, trackY + 26, k.ac, 12, 'center', 'bold ');

        x.strokeStyle = k.no;
        x.lineWidth = 4;
        x.beginPath();
        x.arc(rx, trackY, 12, -0.8, 0.8);
        x.stroke();
        T(x, 'S', rx, trackY - 18, k.no, 12, 'center', 'bold ');
      }

      // Seismograph trace strip below
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 1.5;
      x.strokeRect(60, 178, 520, 110);
      T(x, 'Live Seismograph Trace (time →)', 72, 196, k.mu, 11, 'left', 'bold ');
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.beginPath();
      const maxTrace = k.t0 == null ? 0 : k.p;
      for (let i = 0; i <= Math.round(140 * maxTrace); i++) {
        const u = i / 140;
        const tx = 70 + u * 500;
        const tAt = u * tMax;
        let amp = 0;
        if (tAt >= c.tP && tAt < c.tP + 8) amp = Math.sin(tAt * 18) * 14 * (s.mag / 6);
        if (tAt >= c.tS && tAt < c.tS + 14) amp = Math.sin(tAt * 11) * 32 * (s.mag / 6);
        const ty = 236 + amp;
        if (i === 0) x.moveTo(tx, ty);
        else x.lineTo(tx, ty);
      }
      x.stroke();

      stepTag(x, k, 1, `P arrives @ ${f(c.tP, 1)} s · S arrives @ ${f(c.tS, 1)} s`, 16, 16, k.ac);
      stepTag(x, k, 2, `Early Warning Lag = ${f(c.lag, 1)} s`, 16, 44, k.ok);
      captionBanner(x, k, `P-wave hits first as a gentle jolt; S−P lag (${f(c.lag, 1)} s) reveals ${s.dist} km distance!`, 312, k.ac);
    },
  },
];
