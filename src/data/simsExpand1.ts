import type { SimDef } from '../types/sim';
import { f, fm, makeExpLab } from './expLabFactory';
import { G, Q } from '../utils/simLogic';

export const SIMS_EXPAND_1: SimDef[] = [
  // ===== Mechanics (+2 -> 20) =====
  makeExpLab({
    id: 'ballistic_pendulum',
    topic: 'Mechanics',
    lvl: 'Intermediate',
    name: 'Ballistic pendulum impact',
    blurb: 'Fire a dart into a heavy wooden block and measure swing height to calculate hidden dart speed.',
    btn: 'Launch dart',
    vars: [
      ['mDart', 'Dart mass', 20, 120, 10, 50, 'g'],
      ['vDart', 'Dart speed', 20, 120, 5, 60, 'm/s'],
    ],
    calc: (s) => {
      const m1 = s.mDart / 1000;
      const m2 = 1.0;
      const vBlock = (m1 * s.vDart) / (m1 + m2);
      const heightM = (vBlock * vBlock) / (2 * 9.81);
      return { vBlock, heightCm: heightM * 100 };
    },
    formula: (s, c) => `Block speed = ${f(c.vBlock, 2)} m/s → Swing rise h = ${f(c.heightCm, 1)} cm`,
    main: (c) => ['Swing height', c.heightCm, 'cm'],
    read: (c) => [
      ['Combined speed after hit', `${f(c.vBlock, 2)} m/s`],
      ['Peak rise height', `${f(c.heightCm, 1)} cm`],
    ],
    idea: (s, c) =>
      `Momentum (m·v) is conserved during the sticky impact, then kinetic energy ½(m₁+m₂)v² lifts the block ${f(c.heightCm, 1)} cm high.`,
    goal: G(
      'Lift the catcher block at least 20.0 cm high.',
      ['Increase dart mass or launch speed.', 'Press Launch dart.'],
      ['Try dart mass ≥ 80 g and speed ≥ 80 m/s.'],
      (_s, c) => c.heightCm >= 20,
      (_s, c) => `Height is ${f(c.heightCm, 1)} cm — raise dart speed or mass to pass 20 cm.`
    ),
    predict: Q('Why is kinetic energy NOT conserved right during a sticky collision?', ['Heat and sound absorb mechanical energy during deformation', 'Gravity disappears', 'Mass vanishes'], 0, 'Momentum is conserved, while energy converts partly to heat/sound.'),
    quiz: [
      Q('Doubling dart speed before hitting the same block makes swing height…', ['4× higher', '2× higher', 'Half as high'], 0, 'Height scales as v²!'),
      Q('Which law governs the exact instant dart meets block?', ['Conservation of linear momentum', 'Ohm’s law', 'Snell’s law'], 0, 'No external horizontal impulse acts during the brief hit.'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'arc',
      angleRad: Math.min(1.25, 0.35 + c.heightCm / 80),
      radiusPct: Math.min(1, 0.35 + c.heightCm / 70),
      speedScale: s.vDart / 60,
      emoji: '🎯',
      centerLabel: `Rise ${f(c.heightCm, 1)} cm`,
      step1: `Dart ${s.mDart} g @ ${s.vDart} m/s`,
      step2: `Rise ${f(c.heightCm, 1)} cm`,
      banner: 'Momentum transfers on impact → block swings upward by v²/2g!',
    }),
  }),
  makeExpLab({
    id: 'doppler_wheel_roll',
    topic: 'Mechanics',
    lvl: 'Intermediate',
    name: 'Rolling hoop vs solid cylinder race',
    blurb: 'Race a solid disc against a hollow ring down a ramp—see rotational inertia steal downhill speed!',
    btn: 'Race down ramp',
    vars: [
      ['slope', 'Ramp height h', 1.0, 6.0, 0.5, 3.0, 'm'],
      ['hoop', 'Shape (0=Solid disc, 1=Hollow hoop)', 0, 1, 1, 0, ''],
    ],
    calc: (s) => {
      const kFactor = s.hoop ? 1.0 : 0.5;
      const vBottom = Math.sqrt((2 * 9.81 * s.slope) / (1 + kFactor));
      const rotShare = (kFactor / (1 + kFactor)) * 100;
      return { vBottom, rotShare };
    },
    formula: (s, c) => `${s.hoop ? 'Hollow hoop' : 'Solid disc'} bottom speed = ${f(c.vBottom, 2)} m/s (${f(c.rotShare, 0)}% spin energy)`,
    main: (c) => ['Finish speed', c.vBottom, 'm/s'],
    read: (c) => [
      ['Linear finish speed', `${f(c.vBottom, 2)} m/s`],
      ['Energy locked in spin', `${f(c.rotShare, 0)}%`],
    ],
    idea: (_s, c) =>
      `A hollow hoop stores ALL its mass on the outer rim, locking 50% of ramp energy into spinning instead of moving forward—so solid discs reach ${f(c.vBottom, 2)} m/s faster!`,
    goal: G(
      'Win the race with a solid disc reaching at least 8.0 m/s.',
      ['Pick Solid disc (0).', 'Raise ramp height h.', 'Press Race down ramp.'],
      ['Solid disc at h ≥ 5.0 m tops 8.0 m/s!'],
      (s, c) => s.hoop === 0 && c.vBottom >= 8.0,
      (_s, c) => `Speed is ${f(c.vBottom, 2)} m/s. Pick Solid disc and raise ramp height.`
    ),
    predict: Q('Which reaches the bottom of a hill FIRST (same mass & radius)?', ['Solid sphere or disc', 'Hollow bicycle rim', 'Exact tie'], 0, 'Less mass near the outer rim leaves more energy for forward motion.'),
    quiz: [
      Q('Does making a solid cylinder 10× heavier make it roll faster down a frictionless-air slope?', ['No — mass cancels out completely', 'Yes, 10× faster', 'It stops rolling'], 0, 'Both mgh and ½mv²+½Iω² scale linearly with mass!'),
      Q('Why do racing bicycle wheels minimize outer rim weight?', ['Lower rotational inertia speeds up every acceleration', 'Heavier tires hold more air', 'Rim mass boosts gravity'], 0, 'Rim mass costs double energy per speed increase!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'spin',
      angleRad: 0.5,
      radiusPct: s.hoop ? 1.0 : 0.55,
      speedScale: c.vBottom / 6,
      emoji: s.hoop ? '⭕' : '🛞',
      centerLabel: s.hoop ? 'Hollow Hoop (50% spin)' : 'Solid Disc (33% spin)',
      step1: s.hoop ? 'Outer mass = slower launch' : 'Center mass = faster launch',
      step2: `${f(c.vBottom, 2)} m/s finish`,
      banner: 'More outer-rim mass means more energy spent spinning instead of sliding ahead!',
    }),
  }),

  // ===== Electricity (+5 -> 20) =====
  makeExpLab({
    id: 'kirchhoff_junction',
    topic: 'Electricity',
    lvl: 'Beginner',
    name: 'Kirchhoff current junction law',
    blurb: 'Split electric current across two parallel branches and verify total amps entering ALWAYS equals total exiting!',
    btn: 'Split current',
    vars: [
      ['iIn', 'Total incoming current', 1.0, 12.0, 0.5, 6.0, 'A'],
      ['splitPct', 'Top branch share', 10, 90, 5, 65, '%'],
    ],
    calc: (s) => {
      const i1 = (s.iIn * s.splitPct) / 100;
      const i2 = s.iIn - i1;
      return { i1, i2, diff: Math.abs(s.iIn - (i1 + i2)) };
    },
    formula: (s, c) => `I_in (${f(s.iIn, 1)} A) = I₁ (${f(c.i1, 2)} A) + I₂ (${f(c.i2, 2)} A)`,
    main: (c) => ['Top branch I₁', c.i1, 'A'],
    read: (c) => [
      ['Top branch I₁', `${f(c.i1, 2)} A`],
      ['Bottom branch I₂', `${f(c.i2, 2)} A`],
    ],
    idea: (s, c) =>
      `Charge cannot vanish at a wire fork: every amp arriving (${f(s.iIn, 1)} A) divides cleanly into ${f(c.i1, 2)} A + ${f(c.i2, 2)} A.`,
    goal: G(
      'Balance both branches equally at 4.00 A each from an 8.0 A supply.',
      ['Set incoming current to 8.0 A.', 'Set top branch share to 50%.', 'Press Split current.'],
      ['50% of 8.0 A sends 4.0 A down each wire!'],
      (s, c) => s.iIn === 8 && Math.abs(c.i1 - 4) < 0.1,
      (_s, c) => `Branch 1 = ${f(c.i1, 2)} A, Branch 2 = ${f(c.i2, 2)} A. Target 4.0 A each.`
    ),
    predict: Q('If 5 A enters a T-junction and 3 A leaves through Wire A, Wire B carries…', ['2 A', '8 A', '5 A'], 0, 'Charge conservation: I_in = Σ I_out.'),
    quiz: [
      Q('Kirchhoff’s Current Law is simply conservation of…', ['Electric charge', 'Mass only', 'Voltage'], 0, 'Electrons neither pile up nor disappear at a node.'),
      Q('Which branch draws more current in parallel?', ['The lower-resistance branch', 'The longer insulated wire', 'Zero current enters'], 0, 'I = V/R favors easier paths.'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: `In ${f(s.iIn, 1)} A`,
      loadLbl: `Out ${f(c.i1 + c.i2, 1)} A`,
      flowSpeed: 0.12 + s.iIn * 0.025,
      dotCount: Math.round(4 + s.iIn),
      gaugePct: s.splitPct / 100,
      step1: `Top branch: ${f(c.i1, 2)} A`,
      step2: `Bottom branch: ${f(c.i2, 2)} A`,
      banner: 'Amps entering a wire junction strictly equal total amps leaving!',
    }),
  }),
  makeExpLab({
    id: 'ac_rms_power',
    topic: 'Electricity',
    lvl: 'Intermediate',
    name: 'AC peak vs RMS household voltage',
    blurb: 'See why a 170 V oscillating AC wave warms a heater like steady 120 V DC (RMS average)!',
    btn: 'Cycle AC wave',
    vars: [
      ['vPeak', 'AC peak amplitude V_peak', 50, 340, 10, 170, 'V'],
      ['hz', 'Grid frequency', 20, 100, 10, 60, 'Hz'],
    ],
    calc: (s) => {
      const vRms = s.vPeak / Math.SQRT2;
      const p10Ohm = (vRms * vRms) / 10;
      return { vRms, p10Ohm };
    },
    formula: (s, c) => `V_RMS = V_peak / √2 = ${s.vPeak} × 0.707 = ${f(c.vRms, 1)} V`,
    main: (c) => ['Effective V_RMS', c.vRms, 'V'],
    read: (c) => [
      ['RMS voltage', `${f(c.vRms, 1)} V`],
      ['Heater power (10 Ω)', `${fm(c.p10Ohm)} W`],
    ],
    idea: (s, c) =>
      `Because alternating voltage crosses zero 120 times a second, a ±${s.vPeak} V peak delivers steady heating equivalent to ${f(c.vRms, 1)} V DC.`,
    goal: G(
      'Match standard 230 V European outlet RMS power (~226–235 V RMS).',
      ['Tune AC peak amplitude near 325 V.', 'Press Cycle AC wave.'],
      ['325 V ÷ √2 ≈ 229.8 V RMS!'],
      (_s, c) => c.vRms >= 226 && c.vRms <= 235,
      (_s, c) => `V_RMS is ${f(c.vRms, 1)} V. Adjust V_peak near 325 V!`
    ),
    predict: Q('Wall outlets in North America are called "120 V AC". What peak voltage do they hit twice every cycle?', ['~170 V (120 × √2)', '120 V max', '60 V'], 0, 'V_peak = √2 × V_RMS ≈ 1.414 × 120 = 170 V.'),
    quiz: [
      Q('Multiplying AC peak voltage by 0.707 gives…', ['RMS effective voltage', 'Frequency', 'Short circuit'], 0, '1/√2 ≈ 0.7071 computes average heating power.'),
      Q('Changing grid AC from 50 Hz to 60 Hz changes V_RMS…', ['Not at all', 'Doubles V_RMS', 'Zeroes power'], 0, 'RMS amplitude depends only on peak height, not cycle speed.'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: s.hz / 30,
      amp: 14 + (s.vPeak / 340) * 52,
      speed: 5 + s.hz / 15,
      unitTag: `RMS = ${f(c.vRms, 0)} V`,
      step1: `Peak ±${s.vPeak} V @ ${s.hz} Hz`,
      step2: `Heating = ${f(c.vRms, 1)} V DC`,
      banner: 'AC waves hit higher peaks to match steady DC RMS power!',
    }),
  }),
  makeExpLab({
    id: 'battery_internal_r',
    topic: 'Electricity',
    lvl: 'Intermediate',
    name: 'Battery internal resistance sag',
    blurb: 'Pull heavy starter motor amps from a cell—watch terminal voltage sag as internal ohms waste power as heat!',
    btn: 'Crank load',
    vars: [
      ['rLoad', 'External load R', 1, 30, 1, 8, 'Ω'],
      ['rInt', 'Battery internal r_int', 0.2, 4.0, 0.2, 1.0, 'Ω'],
    ],
    calc: (s) => {
      const emf = 12.0;
      const cur = emf / (s.rLoad + s.rInt);
      const vTerm = cur * s.rLoad;
      const eff = (s.rLoad / (s.rLoad + s.rInt)) * 100;
      return { cur, vTerm, eff };
    },
    formula: (s, c) => `I = 12 / (${s.rLoad}+${s.rInt}) = ${f(c.cur, 2)} A · Terminal = ${f(c.vTerm, 2)} V`,
    main: (c) => ['Terminal volts', c.vTerm, 'V'],
    read: (c) => [
      ['Battery terminal V', `${f(c.vTerm, 2)} V`],
      ['Load current', `${f(c.cur, 2)} A`],
      ['Energy to load', `${f(c.eff, 0)}%`],
    ],
    idea: (s, c) =>
      `A real 12 V battery drops to ${f(c.vTerm, 2)} V under heavy current because internal resistance (${s.rInt} Ω) acts like a hidden resistor inside the cell!`,
    goal: G(
      'Deliver at least 90% of 12 V battery voltage cleanly while drawing ≥ 1.0 A.',
      ['Keep internal r_int very low (≤ 0.4 Ω).', 'Adjust external load around 8–10 Ω.', 'Press Crank load.'],
      ['Try r_int = 0.2 Ω and R = 8 Ω → 11.7 V terminal & 1.46 A!'],
      (_s, c) => c.vTerm >= 10.8 && c.cur >= 1.0,
      (_s, c) => `Terminal=${f(c.vTerm, 2)} V, I=${f(c.cur, 2)} A. Lower internal resistance!`
    ),
    predict: Q('Why do car headlights dim right when you turn the starter key?', ['Heavy starter amps create a voltage drop across the battery’s internal resistance', 'Lights use petrol', 'Wires shrink'], 0, 'V_term = EMF − I·r_int sags under big I!'),
    quiz: [
      Q('An old dying AA battery reads 1.5 V with nothing connected, then fails in a camera because…', ['Its internal resistance climbed huge, crashing terminal voltage under load', 'Electrons froze', 'Camera weighs more'], 0, 'Zero load current means I·r_int = 0, hiding high internal wear!'),
      Q('Power transfers MAXIMUM watts into load R when…', ['R matches battery internal resistance r_int', 'R is infinite', 'R is zero'], 0, 'Maximum Power Transfer Theorem: R_load = r_int gives 50% efficiency & peak load watts.'),
    ],
    viz: (_s, c) => ({
      kind: 'flowCircuit',
      srcLbl: `12V (r_int)`,
      loadLbl: `${f(c.vTerm, 1)}V Load`,
      flowSpeed: 0.1 + c.cur * 0.06,
      gaugePct: c.vTerm / 12,
      step1: `Current: ${f(c.cur, 2)} A`,
      step2: `Delivered: ${f(c.eff, 0)}%`,
      banner: 'Internal resistance eats volts before electricity even exits the battery!',
    }),
  }),
  makeExpLab({
    id: 'max_power_thevenin',
    topic: 'Electricity',
    lvl: 'Advanced',
    name: 'Maximum power transfer matching',
    blurb: 'Sweep speaker impedance against an amp—find the exact resistance sweet spot maximizing output wattage!',
    btn: 'Sweep speaker ohms',
    vars: [
      ['rSrc', 'Amplifier output R_s', 2, 16, 2, 8, 'Ω'],
      ['rLoad', 'Speaker load R_L', 1, 32, 1, 4, 'Ω'],
    ],
    calc: (s) => {
      const v = 24;
      const i = v / (s.rSrc + s.rLoad);
      const pLoad = i * i * s.rLoad;
      const pMax = (v * v) / (4 * s.rSrc);
      return { pLoad, pMax, pctMax: (pLoad / pMax) * 100 };
    },
    formula: (s, c) => `R_L=${s.rLoad} Ω on ${s.rSrc} Ω source → ${f(c.pLoad, 1)} W (${f(c.pctMax, 0)}% of peak)`,
    main: (c) => ['Speaker power', c.pLoad, 'W'],
    read: (c) => [
      ['Speaker watts', `${f(c.pLoad, 1)} W`],
      ['Peak possible watts', `${f(c.pMax, 1)} W`],
    ],
    idea: (s, c) =>
      `Too tiny R_L wastes power inside the amp; too huge R_L chokes current. Matching R_L = R_s = ${s.rSrc} Ω hits 100% peak power (${f(c.pMax, 1)} W)!`,
    goal: G(
      'Tune speaker impedance R_L to hit ≥ 98% of peak possible wattage.',
      ['Match R_L exactly equal to source R_s.', 'Press Sweep speaker ohms.'],
      ['If R_s = 8 Ω, set speaker load R_L = 8 Ω!'],
      (_s, c) => c.pctMax >= 98,
      (_s, c) => `Currently at ${f(c.pctMax, 0)}% peak watts. Match R_L = R_s!`
    ),
    predict: Q('For a 24 V source with 8 Ω internal resistance, peak load power occurs at R_L =…', ['8 Ω', '0 Ω', '100 Ω'], 0, 'Peak load transfer happens at impedance match R_L = R_s.'),
    quiz: [
      Q('At exact impedance match (R_L = R_s), circuit power efficiency is…', ['50%', '100%', '10%'], 0, 'Half the power warms R_s, half drives R_L.'),
      Q('Audio amplifiers, antennas, and transmission lines match impedances mainly to…', ['Maximize signal transfer and eliminate reflections', 'Double battery size', 'Melt cables'], 0, 'Impedance matching prevents bounced signal losses.'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 1,
      xMax: 32,
      yMin: 0,
      yMax: Math.max(25, Math.ceil(c.pMax * 1.15)),
      xLabel: 'Speaker Load Resistance R_L (Ω)',
      yLabel: 'Output Power (Watts)',
      fn: (r) => {
        const cur = 24 / (s.rSrc + r);
        return cur * cur * r;
      },
      curX: s.rLoad,
      curLabel: `R_L=${s.rLoad}Ω (${f(c.pLoad, 1)}W)`,
      targetY: c.pMax,
      targetLabel: `Peak when R_L=${s.rSrc}Ω`,
      step1: `R_s = ${s.rSrc} Ω vs R_L = ${s.rLoad} Ω`,
      step2: `${f(c.pctMax, 0)}% Peak Transfer`,
      banner: 'Maximum watts hit the load right when R_L matches source R_s!',
    }),
  }),
  makeExpLab({
    id: 'rlc_resonance_tuner',
    topic: 'Electricity',
    lvl: 'Intermediate',
    name: 'LC radio station tuner circuit',
    blurb: 'Adjust coil inductance L and capacitor C to lock resonant frequency onto your target radio station!',
    btn: 'Tune radio dial',
    vars: [
      ['ind', 'Coil inductance L', 10, 200, 10, 50, 'µH'],
      ['cap', 'Tuning capacitor C', 10, 200, 10, 50, 'pF'],
    ],
    calc: (s) => {
      const lH = s.ind * 1e-6;
      const cF = s.cap * 1e-12;
      const fMhz = 1 / (2 * Math.PI * Math.sqrt(lH * cF)) / 1e6;
      return { fMhz };
    },
    formula: (s, c) => `f₀ = 1/(2π√LC) = ${f(c.fMhz, 2)} MHz (L=${s.ind}µH, C=${s.cap}pF)`,
    main: (c) => ['Tuned frequency', c.fMhz, 'MHz'],
    read: (c) => [
      ['Resonant frequency', `${f(c.fMhz, 2)} MHz`],
      ['Band', c.fMhz > 10 ? 'Shortwave' : c.fMhz > 1.7 ? 'AM/SW' : 'AM Broadcast'],
    ],
    idea: (_s, c) =>
      `An inductor + capacitor trades magnetic and electric energy back and forth at natural frequency f₀ = ${f(c.fMhz, 2)} MHz—amplifying ONLY that radio channel!`,
    goal: G(
      'Tune the LC radio dial cleanly to 5.0 MHz (±0.3 MHz).',
      ['Adjust L and C together.', 'Bigger L·C lowers frequency; smaller L·C raises it.', 'Press Tune radio dial.'],
      ['L·C ≈ 1013 µH·pF hits ~5.0 MHz (e.g., L=50 µH, C=20 pF → 5.03 MHz!).'],
      (_s, c) => Math.abs(c.fMhz - 5.0) <= 0.3,
      (_s, c) => `Currently tuned to ${f(c.fMhz, 2)} MHz. Aim for 5.0 ± 0.3 MHz!`
    ),
    predict: Q('Increasing capacitor plate area (raising C) shifts resonant frequency…', ['Lower', 'Higher', 'Unchanged'], 0, 'f₀ = 1/(2π√LC) drops as C grows.'),
    quiz: [
      Q('Turning the tuning dial on a vintage AM radio actually rotates…', ['Interleaved plates of a variable capacitor C', 'A speaker magnet', 'Battery poles'], 0, 'Changing overlap area adjusts C smoothly.'),
      Q('At exact resonance in a series RLC circuit, inductive and capacitive reactances…', ['Cancel out completely', 'Turn infinite', 'Drop resistance to negative'], 0, 'X_L = X_C lets signal current surge cleanly.'),
    ],
    viz: (_s, c) => ({
      kind: 'wave',
      freq: Math.min(8, Math.max(0.8, c.fMhz / 1.5)),
      amp: 46,
      speed: 4 + c.fMhz * 0.6,
      unitTag: `${f(c.fMhz, 2)} MHz`,
      step1: `f₀ = ${f(c.fMhz, 2)} MHz`,
      step2: Math.abs(c.fMhz - 5) <= 0.3 ? 'STATION LOCKED ✓' : 'Scanning band',
      banner: 'Inductor magnetic bounce + capacitor electric bounce select one pure channel!',
    }),
  }),

  // ===== Computer science (+2 -> 20) =====
  makeExpLab({
    id: 'trie_autocomplete',
    topic: 'Computer science',
    lvl: 'Intermediate',
    name: 'Prefix Trie autocomplete speed',
    blurb: 'Compare searching a million dictionary words sequentially vs jumping letter-by-letter down a Trie tree!',
    btn: 'Type search prefix',
    vars: [
      ['dictK', 'Dictionary size', 10, 1000, 50, 200, 'K words'],
      ['prefLen', 'Typed prefix length', 1, 10, 1, 4, 'chars'],
    ],
    calc: (s) => {
      const scanOps = s.dictK * 1000;
      const trieOps = s.prefLen;
      const speedup = scanOps / trieOps;
      return { scanOps, trieOps, speedup };
    },
    formula: (s, c) => `Linear Scan: ${c.scanOps.toLocaleString()} steps vs Trie: ONLY ${s.prefLen} steps!`,
    main: (c) => ['Trie steps', c.trieOps, 'hops'],
    read: (c) => [
      ['Trie path hops', `${c.trieOps} letter jumps`],
      ['Speedup factor', `${Math.round(c.speedup).toLocaleString()}× faster`],
    ],
    idea: (s, c) =>
      `A Prefix Trie follows one edge per typed character—so looking up a ${s.prefLen}-letter prefix takes strictly ${c.trieOps} hops whether the dictionary holds 100 or 1,000,000 words!`,
    goal: G(
      'Demonstrate > 100,000× speedup over scanning across a 600K-word dictionary.',
      ['Raise dictionary size ≥ 600 K words.', 'Keep prefix ≤ 6 chars.', 'Press Type search prefix.'],
      ['600,000 ÷ 5 chars = 120,000× faster!'],
      (_s, c) => c.speedup >= 100000,
      (_s, c) => `Speedup is ${Math.round(c.speedup).toLocaleString()}×. Grow dictionary or shorten prefix!`
    ),
    predict: Q('In Big-O notation, looking up a L-letter word in a Prefix Trie takes…', ['O(L) independent of dictionary size N', 'O(N²)', 'O(N log N)'], 0, 'One node hop per character!'),
    quiz: [
      Q('Where do Prefix Tries shine every single day?', ['Search-bar autocomplete & spellcheckers', 'Video decoding', 'Heating CPUs'], 0, 'Every keystroke moves one node deeper to instant suggestions.'),
      Q('Why do Trie branches share prefixes like "pre-" across many words?', ['Saves memory and keeps common prefixes together', 'Randomizes order', 'Deletes vowels'], 0, 'Shared prefix paths avoid storing duplicates.'),
    ],
    viz: (s, c) => ({
      kind: 'neuralGrid',
      nodes: ['Root', 'Char 1', 'Char 2', 'Char 3', `${s.prefLen} Matches`],
      activeNodes: Math.min(5, Math.max(2, Math.ceil(s.prefLen / 2))),
      signalSpeed: 1.4,
      step1: `O(${s.prefLen}) Trie hops`,
      step2: `${Math.round(c.speedup).toLocaleString()}× speedup`,
      banner: 'Trie complexity depends only on word length—NOT how millions of words sit inside!',
    }),
  }),
  makeExpLab({
    id: 'toposort_dag',
    topic: 'Computer science',
    lvl: 'Intermediate',
    name: 'Topological task scheduling (DAG)',
    blurb: 'Order college courses & build pipelines respecting prerequisites—detect deadlocks if a cycle forms!',
    btn: 'Schedule tasks',
    vars: [
      ['tasks', 'Build stages', 4, 12, 1, 6, 'steps'],
      ['workers', 'Parallel CPU threads', 1, 4, 1, 2, 'cores'],
    ],
    calc: (s) => {
      const chainLen = Math.ceil(s.tasks / s.workers) + 1;
      const waves = Math.min(s.tasks, chainLen);
      return { waves, savedWaves: s.tasks - waves };
    },
    formula: (s, c) => `${s.tasks} DAG steps on ${s.workers} cores → ${c.waves} execution waves`,
    main: (c) => ['Minimum waves', c.waves, 'waves'],
    read: (c) => [
      ['Execution waves', `${c.waves}`],
      ['Steps saved in parallel', `${c.savedWaves}`],
    ],
    idea: (_s, c) =>
      `Package managers (npm, compilers, course planners) sort dependency graphs (DAGs) so every prerequisite finishes first, running independent nodes together in ${c.waves} waves!`,
    goal: G(
      'Compress a 10-task build into ≤ 4 waves using parallel CPU workers.',
      ['Set build stages to 10.', 'Raise parallel cores.', 'Press Schedule tasks.'],
      ['10 tasks across 4 cores cuts execution waves down cleanly!'],
      (s, c) => s.tasks >= 10 && c.waves <= 4,
      (s, c) => `${s.tasks} tasks taking ${c.waves} waves. Target ≥10 tasks in ≤4 waves!`
    ),
    predict: Q('What stops a Topological Sort from ordering a task list?', ['A circular dependency cycle (A needs B needs A)', 'Too many cores', 'Short task names'], 0, 'Cycles make it impossible to start anywhere without violating prerequisites!'),
    quiz: [
      Q('Kahn’s algorithm always starts by picking nodes with…', ['Zero unmet prerequisites (in-degree = 0)', 'Highest number of children', 'Random edges'], 0, 'Ready-to-run tasks have in-degree 0!'),
      Q('DAG stands for…', ['Directed Acyclic Graph', 'Dynamic Array Generator', 'Double Access Grid'], 0, 'Directed arrows with zero cycles.'),
    ],
    viz: (s, c) => ({
      kind: 'neuralGrid',
      nodes: ['Init', 'Parse', 'Compile', 'Link', 'Done'],
      activeNodes: Math.min(5, Math.max(2, s.workers + 1)),
      signalSpeed: 0.9 + s.workers * 0.25,
      step1: `${s.tasks} DAG tasks · ${s.workers} cores`,
      step2: `${c.waves} waves finish`,
      banner: 'Ready tasks with 0 pending prerequisites launch together wave by wave!',
    }),
  }),

  // ===== Mathematics (+6 -> 20) =====
  makeExpLab({
    id: 'monty_hall_3doors',
    topic: 'Mathematics',
    lvl: 'Beginner',
    name: 'Monty Hall 3-door probability',
    blurb: 'Test why switching after the host reveals a goat DOUBLES your prize-winning odds from 33% to 67%!',
    btn: 'Open the doors',
    vars: [
      ['doors', 'Total prize doors', 3, 20, 1, 3, 'doors'],
      ['sw', 'Switch strategy (0=Stay, 1=Switch)', 0, 1, 1, 1, ''],
    ],
    calc: (s) => {
      const stayWin = (1 / s.doors) * 100;
      const switchWin = ((s.doors - 1) / s.doors) * 100;
      const winPct = s.sw ? switchWin : stayWin;
      return { stayWin, switchWin, winPct };
    },
    formula: (s, c) => `${s.sw ? 'SWITCH' : 'STAY'} across ${s.doors} doors → ${f(c.winPct, 1)}% win chance!`,
    main: (c) => ['Win probability', c.winPct, '%'],
    read: (c) => [
      ['Stay odds', `${f(c.stayWin, 1)}%`],
      ['Switch odds', `${f(c.switchWin, 1)}%`],
    ],
    idea: (s, c) =>
      `Your first pick only had a 1/${s.doors} (${f(c.stayWin, 1)}%) chance. When the host intentionally opens all empty doors EXCEPT one, the entire remaining ${f(c.switchWin, 1)}% probability concentrates onto that single switch door!`,
    goal: G(
      'Demonstrate > 90% winning odds with 10+ doors by always switching.',
      ['Pick at least 10 doors.', 'Turn Switch strategy ON (1).', 'Press Open the doors.'],
      ['With 10 doors, host removes 8 empty doors leaving a 90% switch door!'],
      (_s, c) => c.winPct >= 90,
      (_s, c) => `Win rate is ${f(c.winPct, 1)}%. Increase doors ≥ 10 and enable Switch!`
    ),
    predict: Q('In the classic 3-door game, switching after 1 goat is revealed wins…', ['2/3 (66.7%) of the time', '50% always', '1/3'], 0, 'Host’s reveal transfers the 2/3 outside pool onto the remaining door.'),
    quiz: [
      Q('Why isn’t switching 50/50?', ['Host KNOWS where the car hides and never opens the car door', 'Doors stick', 'Maths ignores goats'], 0, 'Informed filtering isn’t random chance!'),
      Q('With 100 doors (you pick 1, host opens 98 goats), switching wins…', ['99% of the time!', '1%', '50%'], 0, 'Seeing 98 wrong doors removed makes the 100-door paradox crystal clear!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Stay odds', value: c.stayWin, max: 100, text: `${f(c.stayWin, 1)}%` },
        { label: 'Switch odds', value: c.switchWin, max: 100, text: `${f(c.switchWin, 1)}%` },
      ],
      dialPct: c.winPct / 100,
      dialTitle: s.sw ? 'SWITCHING' : 'STAYING',
      dialText: `${f(c.winPct, 0)}%`,
      step1: `${s.doors} Doors Game`,
      step2: `${s.sw ? 'Switch' : 'Stay'} = ${f(c.winPct, 1)}%`,
      banner: 'Imagine 100 doors — switching captures ALL 99% chance outside your first guess!',
    }),
  }),
  makeExpLab({
    id: 'fibonacci_ratio_lim',
    topic: 'Mathematics',
    lvl: 'Beginner',
    name: 'Fibonacci sequence & golden limit φ',
    blurb: 'Watch consecutive Fibonacci rabbit pairs divide closer and closer to the golden ratio 1.61803…',
    btn: 'Advance sequence',
    vars: [['term', 'Sequence step n', 2, 16, 1, 7, 'terms']],
    calc: (s) => {
      let a = 1, b = 1;
      for (let i = 2; i < s.term; i++) {
        const next = a + b;
        a = b;
        b = next;
      }
      const ratio = b / a;
      const err = Math.abs(ratio - 1.6180339887);
      return { cur: b, prev: a, ratio, err };
    },
    formula: (_s, c) => `F(n)/F(n−1) = ${c.cur} / ${c.prev} = ${f(c.ratio, 4)} (φ ≈ 1.6180)`,
    main: (c) => ['Ratio Fₙ / Fₙ₋₁', c.ratio, ''],
    read: (c) => [
      ['Current number', `${c.cur}`],
      ['Distance to φ', f(c.err, 5)],
    ],
    idea: (_s, c) =>
      `Adding the previous two numbers produces 1, 1, 2, 3, 5, 8, 13, 21… Dividing neighbors (${c.cur}/${c.prev} = ${f(c.ratio, 4)}) spirals smoothly toward Golden Ratio φ = 1.61803!`,
    goal: G(
      'Lock within 0.001 of the true golden ratio φ = 1.6180.',
      ['Advance sequence term n higher.', 'Press Advance sequence.'],
      ['Step n ≥ 11 hits 89/55 = 1.61818 (err < 0.0002)!'],
      (_s, c) => c.err <= 0.001,
      (_s, c) => `Ratio=${f(c.ratio, 4)} (off by ${f(c.err, 4)}). Advance term n ≥ 10!`
    ),
    predict: Q('After 8, 13, 21, the next Fibonacci number is…', ['34', '29', '42'], 0, '13 + 21 = 34.'),
    quiz: [
      Q('Pinecones, sunflower spirals, and nautilus ratios frequently match…', ['Adjacent Fibonacci numbers', 'Prime squares only', 'Powers of 10'], 0, 'Optimal packing produces Fibonacci spirals naturally.'),
      Q('What golden-ratio property satisfies φ² = φ + 1?', ['1.618…', '2.0', '3.1416'], 0, '(1 + √5)/2 is the positive root of x² − x − 1 = 0.'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 2,
      xMax: 16,
      yMin: 0.9,
      yMax: 2.1,
      xLabel: 'Fibonacci Step n',
      yLabel: 'Ratio F(n) ÷ F(n−1)',
      fn: (n) => {
        let a = 1, b = 1;
        const t = Math.max(2, Math.round(n));
        for (let i = 2; i < t; i++) { const nxt = a + b; a = b; b = nxt; }
        return b / a;
      },
      curX: s.term,
      curLabel: `n=${s.term}: ${f(c.ratio, 3)}`,
      targetY: 1.618,
      targetLabel: 'Golden φ = 1.618',
      step1: `F(${s.term}) = ${c.cur}`,
      step2: `Ratio = ${f(c.ratio, 4)}`,
      banner: 'Fibonacci ratios zigzag tighter around Golden Ratio φ = 1.61803!',
    }),
  }),
  makeExpLab({
    id: 'geometric_series_zeno',
    topic: 'Mathematics',
    lvl: 'Intermediate',
    name: 'Infinite geometric series & Zeno walk',
    blurb: 'Keep taking fractional steps (½ + ¼ + ⅛ + …) and watch infinitely many jumps add up to ONE finite destination!',
    btn: 'Take infinite steps',
    vars: [
      ['r', 'Step shrink ratio r', 0.2, 0.9, 0.05, 0.5, ''],
      ['steps', 'Jumps taken n', 2, 12, 1, 6, 'steps'],
    ],
    calc: (s) => {
      const partial = (1 - Math.pow(s.r, s.steps)) / (1 - s.r);
      const infLimit = 1 / (1 - s.r);
      return { partial, infLimit, pctLimit: (partial / infLimit) * 100 };
    },
    formula: (s, c) => `Sum = ${f(c.partial, 3)} → Infinite limit 1/(1−${s.r}) = ${f(c.infLimit, 2)}`,
    main: (c) => ['Current sum', c.partial, ''],
    read: (c) => [
      ['Partial sum after n', f(c.partial, 3)],
      ['Infinite limit', f(c.infLimit, 2)],
    ],
    idea: (s, c) =>
      `Even infinite terms stay finite when each shrinks by r < 1! With r = ${s.r}, taking infinite steps reaches exactly 1/(1 − ${s.r}) = ${f(c.infLimit, 2)}.`,
    goal: G(
      'Design a geometric series whose infinite ceiling equals exactly 4.00 and reach 95% of it.',
      ['Choose ratio r so 1/(1−r) = 4 (hint: r = 0.75).', 'Take enough steps n.', 'Press Take infinite steps.'],
      ['Try r = 0.75 and steps ≥ 11!'],
      (s, c) => Math.abs(c.infLimit - 4) <= 0.1 && c.pctLimit >= 95,
      (_s, c) => `Limit=${f(c.infLimit, 2)}, Progress=${f(c.pctLimit, 0)}%. Set r=0.75 & steps ≥ 11!`
    ),
    predict: Q('What does ½ + ¼ + ⅛ + 1/16 + … converge to forever?', ['1.0', 'Infinity', '0.75'], 0, 'With first term ½ and r=½, sum = ½ / (1 − ½) = 1!'),
    quiz: [
      Q('For an infinite geometric series a·rⁿ to converge to a finite number…', ['|r| must be strictly less than 1', 'r must be greater than 2', 'r must be 10'], 0, 'Terms must shrink toward zero rapidly.'),
      Q('At ratio r = 0.9, 1 + 0.9 + 0.81 + … approaches…', ['10.0', '2.0', 'Infinity'], 0, '1 / (1 − 0.9) = 1 / 0.1 = 10!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 1,
      xMax: 12,
      yMin: 0,
      yMax: Math.max(2.5, Math.ceil(c.infLimit * 1.15)),
      xLabel: 'Jumps Taken (n)',
      yLabel: 'Cumulative Distance',
      fn: (x) => (1 - Math.pow(s.r, Math.max(1, x))) / (1 - s.r),
      curX: s.steps,
      curLabel: `n=${s.steps}: ${f(c.partial, 2)}`,
      targetY: c.infLimit,
      targetLabel: `Wall = ${f(c.infLimit, 2)}`,
      step1: `Ratio r = ${s.r}`,
      step2: `${f(c.pctLimit, 1)}% of infinite limit`,
      banner: 'Infinitely many shrinking steps converge cleanly against a finite wall!',
    }),
  }),
  makeExpLab({
    id: 'polar_rose_petals',
    topic: 'Mathematics',
    lvl: 'Intermediate',
    name: 'Polar coordinates & sine oscillations',
    blurb: 'Control wave petal multiplier k to fold simple circles into geometric flower symmetry!',
    btn: 'Trace polar curve',
    vars: [
      ['petals', 'Frequency k', 1, 8, 1, 4, 'k'],
      ['amp', 'Radius scale a', 1, 5, 0.5, 3, ''],
    ],
    calc: (s) => {
      const petalCount = s.petals % 2 === 1 ? s.petals : 2 * s.petals;
      const area = (s.petals % 2 === 1 ? 0.25 : 0.5) * Math.PI * s.amp * s.amp;
      return { petalCount, area };
    },
    formula: (s, c) => `r = ${s.amp}·cos(${s.petals}θ) → ${c.petalCount} petals · Area = ${f(c.area, 1)}`,
    main: (c) => ['Symmetry petals', c.petalCount, 'petals'],
    read: (c) => [
      ['Total petals', `${c.petalCount}`],
      ['Enclosed area', f(c.area, 2)],
    ],
    idea: (s, c) =>
      `Even k produces 2k petals (${s.petals} → ${c.petalCount}) because negative radii mirror cleanly; odd k traces each petal twice yielding k petals!`,
    goal: G(
      'Create an 8-petal polar rose with area exceeding 35 square units.',
      ['Pick k = 4 (even frequency yields 2×4 = 8 petals).', 'Set radius scale a ≥ 4.8 (try 5.0).', 'Press Trace polar curve.'],
      ['a = 5.0 and k = 4 gives 8 petals and Area = 39.3!'],
      (_s, c) => c.petalCount === 8 && c.area >= 35,
      (_s, c) => `Petals=${c.petalCount}, Area=${f(c.area, 1)}. Pick k=4 and a=5.0!`
    ),
    predict: Q('Why does r = cos(2θ) draw 4 petals while r = cos(3θ) draws only 3?', ['For k=3 odd, negative r regions overlap the existing 3 petals cleanly', 'Cosine breaks at 2', 'Angles stop at 90°'], 0, 'Odd k overlays itself while even k lands in empty quadrants.'),
    quiz: [
      Q('In polar coordinates (r, θ), what two numbers pinpoint every location?', ['Distance r from origin and angle θ', 'Two slopes', 'X and Z heights'], 0, 'Radial distance + direction angle.'),
      Q('Setting k = 1 in r = a·cos(θ) draws…', ['A single circle', 'A triangle', 'A straight line'], 0, 'Polar circle tangent to origin!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'spin',
      angleRad: 0.6,
      radiusPct: s.amp / 5,
      speedScale: s.petals / 2,
      emoji: '🌸',
      centerLabel: `${c.petalCount}-Petal Polar Rose`,
      step1: `k = ${s.petals} (${c.petalCount} petals)`,
      step2: `Area = ${f(c.area, 1)}`,
      banner: 'Spinning radius r = a·cos(kθ) weaves crisp polar flowers!',
    }),
  }),
  makeExpLab({
    id: 'conic_eccentricity',
    topic: 'Mathematics',
    lvl: 'Intermediate',
    name: 'Conic sections & eccentricity e',
    blurb: 'Slide eccentricity e from 0.0 upward to stretch a perfect circle into ellipses, parabolas, and escape hyperbolas!',
    btn: 'Stretch conic shape',
    vars: [['ecc', 'Eccentricity e', 0.0, 1.5, 0.1, 0.5, 'e']],
    calc: (s) => {
      const shape = s.ecc === 0 ? 'Circle' : s.ecc < 1 ? 'Ellipse' : s.ecc === 1 ? 'Parabola' : 'Hyperbola';
      const bRatio = s.ecc < 1 ? Math.sqrt(1 - s.ecc * s.ecc) : 0;
      return { shape, bRatio };
    },
    formula: (s, c) => `Eccentricity e = ${f(s.ecc, 1)} → ${c.shape}`,
    main: (c) => ['Minor/Major b/a', c.bRatio, ''],
    read: (c) => [
      ['Conic curve', c.shape],
      ['Squash ratio b/a', f(c.bRatio, 2)],
    ],
    idea: (s, c) =>
      `Slicing a cone at steeper angles alters eccentricity e: e=0 gives circles, 0<e<1 bound ellipses, e=1 exact parabolic escape, and e>1 open hyperbolas (here ${c.shape}).`,
    goal: G(
      'Transform the curve cleanly into an open hyperbolic escape trajectory (e ≥ 1.2).',
      ['Raise eccentricity past 1.0.', 'Press Stretch conic shape.'],
      ['e ≥ 1.2 traces a hyperbolic path!'],
      (s) => s.ecc >= 1.2,
      (s, c) => `Currently e=${f(s.ecc, 1)} (${c.shape}). Push e ≥ 1.2!`
    ),
    predict: Q('Earth’s nearly circular orbit around the Sun has eccentricity around…', ['0.017 (almost 0)', '0.99', '2.5'], 0, 'Planetary orbits are gentle near-circular ellipses!'),
    quiz: [
      Q('Interstellar comets like ‘Oumuamua that never return follow which conic path?', ['Hyperbola (e > 1)', 'Circle (e = 0)', 'Flat triangle'], 0, 'Excess escape speed yields e > 1.'),
      Q('Every parabola has eccentricity strictly equal to…', ['1.0', '0.5', '0.0'], 0, 'Exact borderline between closed ellipses and open hyperbolas.'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'orbit',
      angleRad: 0.5,
      radiusPct: Math.min(1.0, 0.4 + s.ecc * 0.4),
      speedScale: 0.7 + s.ecc * 0.5,
      emoji: '☄️',
      centerLabel: c.shape,
      step1: `e = ${f(s.ecc, 1)}`,
      step2: c.shape,
      banner: 'e=0 Circle · 0<e<1 Ellipse · e=1 Parabola · e>1 Hyperbola!',
    }),
  }),
  makeExpLab({
    id: 'bayes_odds_update',
    topic: 'Mathematics',
    lvl: 'Intermediate',
    name: 'Bayesian evidence odds multiplier',
    blurb: 'Watch starting belief odds jump dynamically as strong positive test evidence multiplies the Bayes factor!',
    btn: 'Update odds',
    vars: [
      ['prior', 'Starting chance %', 5, 80, 5, 20, '%'],
      ['bf', 'Evidence Bayes factor', 1, 15, 1, 5, '×'],
    ],
    calc: (s) => {
      const priorOdds = s.prior / (100 - s.prior);
      const postOdds = priorOdds * s.bf;
      const postPct = (postOdds / (1 + postOdds)) * 100;
      return { priorOdds, postOdds, postPct };
    },
    formula: (s, c) => `Odds ${f(c.priorOdds, 2)} × ${s.bf} = ${f(c.postOdds, 2)} → ${f(c.postPct, 1)}% Belief`,
    main: (c) => ['Updated belief', c.postPct, '%'],
    read: (c) => [
      ['Updated certainty', `${f(c.postPct, 1)}%`],
      ['Posterior odds', `${f(c.postOdds, 2)} : 1`],
    ],
    idea: (s, c) =>
      `Bayes’ rule in odds form is pure multiplication: Prior Odds × Evidence Strength = New Odds! Starting at ${s.prior}%, ×${s.bf} evidence updates confidence to ${f(c.postPct, 1)}%.`,
    goal: G(
      'Update a skeptical 10% starting hunch past 60% certainty using strong evidence.',
      ['Set starting chance to 10%.', 'Raise Bayes factor high enough to top 60%.', 'Press Update odds.'],
      ['Prior odds = 1:9; ×14 Bayes factor = 14:9 → 60.9%!'],
      (s, c) => s.prior <= 10 && c.postPct >= 60,
      (s, c) => `Starting ${s.prior}% → Updated ${f(c.postPct, 1)}%. Keep start ≤10% and raise factor!`
    ),
    predict: Q('When two independent clues each carry a ×3 Bayes factor, combined evidence multiplies prior odds by…', ['9×', '6×', '3×'], 0, 'Independent clues multiply sequentially!'),
    quiz: [
      Q('If an event starts at 50% (1:1 odds) and sees a ×4 Bayes factor, posterior odds become…', ['4:1 (80% certainty)', '200%', '54%'], 0, '4 / (4+1) = 80%.'),
      Q('Why can’t a Bayes factor = 1 change your belief?', ['It happens equally whether true or false', 'Math fails at 1', 'Prior turns zero'], 0, 'Neutral evidence carries zero discriminating clue.'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Prior %', value: s.prior, max: 100, text: `${s.prior}%` },
        { label: 'Updated %', value: c.postPct, max: 100, text: `${f(c.postPct, 1)}%` },
      ],
      dialPct: c.postPct / 100,
      dialTitle: 'POSTERIOR',
      dialText: `${f(c.postPct, 0)}%`,
      step1: `Prior ${s.prior}% × ${s.bf} Factor`,
      step2: `Updated ${f(c.postPct, 1)}%`,
      banner: 'New belief simply multiplies starting odds by evidence strength!',
    }),
  }),

  // ===== Chemistry (+4 -> 20) =====
  makeExpLab({
    id: 'le_chatelier_shift',
    topic: 'Chemistry',
    lvl: 'Intermediate',
    name: 'Le Chatelier chemical equilibrium',
    blurb: 'Squeeze high pressure onto ammonia reactor gases (N₂ + 3H₂ ⇌ 2NH₃) and watch nature shift yield to relieve stress!',
    btn: 'Compress reactor',
    vars: [
      ['press', 'Reactor pressure', 10, 300, 10, 100, 'atm'],
      ['tempC', 'Temperature', 200, 700, 25, 450, '°C'],
    ],
    calc: (s) => {
      const pBoost = Math.pow(s.press / 50, 0.35);
      const tPenalty = Math.exp(-(s.tempC - 250) / 380);
      const nh3Yield = Math.min(88, Math.max(4, 24 * pBoost * tPenalty));
      return { nh3Yield };
    },
    formula: (s, c) => `P=${s.press} atm, T=${s.tempC}°C → Equilibrium Ammonia NH₃ Yield = ${f(c.nh3Yield, 1)}%`,
    main: (c) => ['Ammonia yield', c.nh3Yield, '%'],
    read: (c) => [
      ['Product NH₃ share', `${f(c.nh3Yield, 1)}%`],
      ['Gas moles ratio', '4 reactants → 2 product'],
    ],
    idea: (_s, c) =>
      `Whenever you stress an equilibrium, it pushes back! Squeezing N₂ + 3H₂ (4 gas molecules) → 2NH₃ (2 molecules) forces equilibrium right (${f(c.nh3Yield, 1)}% yield) to shrink crowd pressure!`,
    goal: G(
      'Push equilibrium ammonia production past 50% yield!',
      ['Crank reactor pressure high.', 'Keep temperature moderate (exothermic reaction hates overheating!).', 'Press Compress reactor.'],
      ['Try Pressure ≥ 250 atm and Temp ≤ 325 °C!'],
      (_s, c) => c.nh3Yield >= 50,
      (_s, c) => `Yield is ${f(c.nh3Yield, 1)}%. Raise pressure & cool temperature!`
    ),
    predict: Q('Cranking pressure UP on N₂ + 3H₂ ⇌ 2NH₃ pushes equilibrium toward…', ['Ammonia (2 moles occupies less crowded gas volume than 4 moles)', 'Reactants (4 moles)', 'Freezes forever'], 0, 'Le Chatelier relieves excess pressure by favoring fewer gas moles.'),
    quiz: [
      Q('Since ammonia synthesis releases heat (exothermic), raising temperature to 700 °C…', ['Lowers equilibrium yield (though speeds up reaction rate)', 'Raises yield to 100%', 'Turns nitrogen liquid'], 0, 'That’s why engineers pick a balanced ~450°C with iron catalyst!'),
      Q('Adding a catalyst to an equilibrium system…', ['Reaches equilibrium faster without shifting final yield %', 'Shifts equilibrium right', 'Reverses chemistry'], 0, 'Catalysts speed forward and reverse rates equally.'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: 'Reactants (N₂+3H₂)',
      rightLbl: 'Product (NH₃)',
      leftVal: 100 - c.nh3Yield,
      rightVal: c.nh3Yield,
      unit: '%',
      tiltDeg: ((c.nh3Yield - 50) / 50) * 14,
      step1: `P=${s.press} atm · T=${s.tempC}°C`,
      step2: `NH₃ Yield: ${f(c.nh3Yield, 1)}%`,
      banner: 'Higher pressure squeezes 4 gas moles into 2 compact NH₃ molecules!',
    }),
  }),
  makeExpLab({
    id: 'graham_effusion',
    topic: 'Chemistry',
    lvl: 'Intermediate',
    name: 'Graham’s gas effusion speed',
    blurb: 'Watch tiny Helium molecules escape a pinhole 2.8× faster than heavy Oxygen molecules at the exact same temp!',
    btn: 'Open pinhole leak',
    vars: [['molar', 'Gas molar mass M (4=He..44=CO₂)', 2, 44, 2, 4, 'g/mol']],
    calc: (s) => {
      const relSpeed = Math.sqrt(32 / s.molar); // relative to O2 (32)
      const ms = 480 * relSpeed;
      return { relSpeed, ms };
    },
    formula: (s, c) => `Speed vs O₂ = √(32 ÷ ${s.molar}) = ${f(c.relSpeed, 2)}× (${f(c.ms, 0)} m/s)`,
    main: (c) => ['Molecular speed', c.ms, 'm/s'],
    read: (c) => [
      ['Mean speed', `${f(c.ms, 0)} m/s`],
      ['Leak rate vs O₂', `${f(c.relSpeed, 2)}×`],
    ],
    idea: (_s, c) =>
      `At the same temperature, ALL gas molecules share equal average kinetic energy ½mv²—so lighter gases must zoom much faster (${f(c.ms, 0)} m/s) and leak out of party balloons quickly!`,
    goal: G(
      'Escape through the pinhole at least 2.80× faster than oxygen (O₂).',
      ['Select a super-light gas molar mass.', 'Press Open pinhole leak.'],
      ['Helium (M = 4 g/mol) moves √(32/4) = 2.83× faster than O₂!'],
      (_s, c) => c.relSpeed >= 2.8,
      (_s, c) => `Speed vs O₂ = ${f(c.relSpeed, 2)}×. Lower molar mass ≤ 4 g/mol!`
    ),
    predict: Q('Why does a Helium balloon deflate in 2 days while a heavy CO₂ balloon stays full far longer?', ['Lighter He molecules bounce against latex pores ~3.3× more often', 'Helium eats rubber', 'Gravity pulls He up'], 0, 'Graham’s Law: effusion rate ∝ 1/√M.'),
    quiz: [
      Q('Hydrogen gas (M=2) effuses compared to Oxygen (M=32)…', ['4× faster (√16 = 4)', '16× faster', 'Half as fast'], 0, '√(32/2) = √16 = 4×.'),
      Q('At equal room temperature, which gas has HIGHER average kinetic energy per molecule: H₂ or CO₂?', ['Exact same kinetic energy', 'CO₂ has 22× more', 'H₂ has more'], 0, 'Temperature IS average molecular kinetic energy!'),
    ],
    viz: (s, c) => ({
      kind: 'particles',
      count: 20,
      speedScale: Math.min(2.6, c.relSpeed * 0.7),
      chamberLbl: `Gas Mass = ${s.molar} g/mol`,
      hotness: Math.min(1, c.relSpeed / 4),
      step1: `Speed: ${f(c.ms, 0)} m/s`,
      step2: `${f(c.relSpeed, 2)}× Oxygen speed`,
      banner: 'Light molecules zoom fast at equal temperature → leak out pores rapidly!',
    }),
  }),
  makeExpLab({
    id: 'beers_law_absorb',
    topic: 'Chemistry',
    lvl: 'Intermediate',
    name: 'Beer-Lambert spectroscopy absorption',
    blurb: 'Shine colored light through blue dye cuvettes—watch light fade exponentially as concentration & path grow!',
    btn: 'Pass light through dye',
    vars: [
      ['conc', 'Dye concentration c', 0.1, 2.0, 0.1, 0.6, 'mol/L'],
      ['path', 'Cuvette width b', 0.5, 3.0, 0.5, 1.0, 'cm'],
    ],
    calc: (s) => {
      const eps = 0.85;
      const abs = eps * s.path * s.conc;
      const transPct = Math.pow(10, -abs) * 100;
      return { abs, transPct };
    },
    formula: (s, c) => `A = ε·b·c = ${f(c.abs, 2)} → Transmitted Light = ${f(c.transPct, 1)}%`,
    main: (c) => ['Light transmitted', c.transPct, '%'],
    read: (c) => [
      ['Absorbance A', f(c.abs, 2)],
      ['Light passing out', `${f(c.transPct, 1)}%`],
    ],
    idea: (_s, c) =>
      `Each millimeter of colored solution absorbs a fixed fraction of remaining photons. That makes absorbance linear (A = εbc = ${f(c.abs, 2)}) while transmitted light fades to ${f(c.transPct, 1)}%!`,
    goal: G(
      'Attenuate the beam cleanly so only 10%–20% of light passes through (A ≈ 0.70–1.00).',
      ['Adjust concentration and cuvette path length.', 'Press Pass light through dye.'],
      ['Try path = 1.0 cm and conc ≈ 0.9–1.1 mol/L!'],
      (_s, c) => c.transPct >= 10 && c.transPct <= 20,
      (_s, c) => `Transmitted = ${f(c.transPct, 1)}%. Aim between 10% and 20%!`
    ),
    predict: Q('Doubling dye concentration inside a 1 cm cuvette changes Absorbance A by…', ['Doubling A linearly', 'Cutting A in half', 'Squaring A'], 0, 'Absorbance A = ε·b·c is directly proportional to concentration!'),
    quiz: [
      Q('Biochemists measure DNA or protein purity in tiny drops using…', ['UV-Vis spectrophotometry (Beer-Lambert Law)', 'Kitchen scales', 'Barometers'], 0, '260 nm / 280 nm absorbance instantly tells concentration!'),
      Q('If Absorbance A = 2.0, what % of light survives through the liquid?', ['1% (10⁻²)', '50%', '0%'], 0, 'Every +1.0 absorbance cuts light 10× further!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 18,
      outDeg: 18,
      transmitPct: c.transPct,
      mediumLbl: `Dye ${s.conc} M × ${s.path} cm`,
      step1: `Absorbance A = ${f(c.abs, 2)}`,
      step2: `${f(c.transPct, 1)}% Passes Out`,
      banner: 'Each extra layer absorbs the same % → intensity drops exponentially!',
    }),
  }),
  makeExpLab({
    id: 'boil_point_salt',
    topic: 'Chemistry',
    lvl: 'Beginner',
    name: 'Salt water boiling elevation & antifreeze',
    blurb: 'Dissolve ions into pure water to see how salt molecules crowd the surface—raising boiling point & lowering freezing point!',
    btn: 'Dissolve salt ions',
    vars: [['molal', 'Salt molality m (NaCl)', 0, 5, 0.5, 2, 'mol/kg']],
    calc: (s) => {
      const iFactor = 2; // Na+ and Cl-
      const boilC = 100 + iFactor * 0.51 * s.molal;
      const freezeC = 0 - iFactor * 1.86 * s.molal;
      return { boilC, freezeC, liquidSpan: boilC - freezeC };
    },
    formula: (_s, c) => `Freezes at ${f(c.freezeC, 1)}°C · Boils at ${f(c.boilC, 1)}°C (Span: ${f(c.liquidSpan, 1)}°C)`,
    main: (c) => ['Liquid span', c.liquidSpan, '°C'],
    read: (c) => [
      ['New freezing point', `${f(c.freezeC, 1)} °C`],
      ['New boiling point', `${f(c.boilC, 1)} °C`],
    ],
    idea: (_s, c) =>
      `Each dissolved NaCl splits into 2 ions (Na⁺ + Cl⁻) that hinder water from locking into ice OR escaping into steam—widening liquid range to ${f(c.freezeC, 1)}°C..${f(c.boilC, 1)}°C!`,
    goal: G(
      'Keep water liquid all the way down to −15.0 °C like highway winter brine!',
      ['Dissolve enough salt molality.', 'Press Dissolve salt ions.'],
      ['4.5 mol/kg salt drops freezing point to −16.7 °C!'],
      (_s, c) => c.freezeC <= -15,
      (_s, c) => `Freezes at ${f(c.freezeC, 1)} °C. Add salt until ≤ −15 °C!`
    ),
    predict: Q('Why do winter road crews spread salt BEFORE snowstorms?', ['Dissolved salt lowers water’s freezing point below 0°C so ice melts', 'Salt emits chemical fire', 'Salt makes roads bouncy'], 0, 'Colligative freezing-point depression melts black ice!'),
    quiz: [
      Q('Which lowers ice’s freezing point MORE per mole dissolved: Sugar (1 molecule) or CaCl₂ (splits into 3 ions)?', ['CaCl₂ (3× ions per mole!)', 'Sugar', 'Identical'], 0, 'Colligative effects count TOTAL dissolved particles!'),
      Q('Car engine coolant mixes water + antifreeze mainly to…', ['Both lower freezing point AND raise boiling point', 'Turn radiator green', 'Make fuel heavier'], 0, 'Wider liquid window protects engines in both winter and summer.'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Freezing (°C)', value: Math.abs(c.freezeC), max: 20, text: `${f(c.freezeC, 1)} °C` },
        { label: 'Boiling (°C)', value: c.boilC, max: 110, text: `${f(c.boilC, 1)} °C` },
        { label: 'Liquid span', value: c.liquidSpan, max: 130, text: `${f(c.liquidSpan, 1)} °C` },
      ],
      dialPct: c.liquidSpan / 128,
      dialTitle: 'LIQUID SPAN',
      dialText: `${f(c.liquidSpan, 0)}°C`,
      step1: `NaCl = ${s.molal} mol/kg (2 ions)`,
      step2: `${f(c.freezeC, 1)}°C..${f(c.boilC, 1)}°C`,
      banner: 'Dissolved ions widen water’s liquid span at BOTH ends!',
    }),
  }),

  // ===== Biology (+6 -> 20) =====
  makeExpLab({
    id: 'mitosis_stages',
    topic: 'Biology',
    lvl: 'Beginner',
    name: 'Cell division & mitosis duplication',
    blurb: 'Multiply single cells exponentially across division cycles—watch 1 parent cell explode into tissue millions!',
    btn: 'Divide cells',
    vars: [['cycles', 'Cell division cycles', 1, 14, 1, 6, 'cycles']],
    calc: (s) => {
      const cells = Math.pow(2, s.cycles);
      return { cells };
    },
    formula: (s, c) => `1 cell × 2^${s.cycles} divisions = ${c.cells.toLocaleString()} identical daughter cells`,
    main: (c) => ['Total cells', c.cells, 'cells'],
    read: (c) => [
      ['Cell count (2ⁿ)', c.cells.toLocaleString()],
      ['DNA accuracy', 'Identical diploid copies'],
    ],
    idea: (s, c) =>
      `Before every split (PMAT: Prophase, Metaphase, Anaphase, Telophase), the cell duplicates 100% of DNA so after ${s.cycles} cycles it yields ${c.cells.toLocaleString()} identical healing cells!`,
    goal: G(
      'Grow a skin patch of at least 4,096 cells from a single stem cell.',
      ['Increase cell division cycles.', 'Press Divide cells.'],
      ['2¹² = 4,096 cells!'],
      (_s, c) => c.cells >= 4096,
      (_s, c) => `${c.cells.toLocaleString()} cells grown. Run ≥ 12 cycles!`
    ),
    predict: Q('Starting from 1 cell, after 4 complete mitosis cycles you have…', ['16 cells', '8 cells', '4 cells'], 0, '2⁴ = 2×2×2×2 = 16.'),
    quiz: [
      Q('Which mitosis phase lines doubled chromosomes neatly along the cell’s middle equator?', ['Metaphase ("M for Middle")', 'Anaphase', 'Cytokinesis'], 0, 'Metaphase aligns chromosomes before spindle fibers pull sister chromatids apart.'),
      Q('Unlike meiosis (which makes 4 half-DNA gametes), mitosis creates…', ['2 genetically identical diploid body cells', '1 mutated cell', '6 red cells'], 0, 'Mitosis repairs skin, bone, and tissues identically.'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 1,
      xMax: 14,
      yMin: 0,
      yMax: 17000,
      xLabel: 'Division Cycles (n)',
      yLabel: 'Total Cells (2ⁿ)',
      fn: (x) => Math.pow(2, Math.max(0, x)),
      curX: s.cycles,
      curLabel: `Cycle ${s.cycles}: ${c.cells.toLocaleString()}`,
      targetY: 4096,
      targetLabel: '4,096 Cells',
      step1: `2^${s.cycles} Mitosis Splits`,
      step2: `${c.cells.toLocaleString()} cells`,
      banner: 'Each doubling doubles the whole crowd → explosive geometric tissue repair!',
    }),
  }),
  makeExpLab({
    id: 'mrna_codon_decode',
    topic: 'Biology',
    lvl: 'Intermediate',
    name: 'Ribosome mRNA to protein translation',
    blurb: 'Feed mRNA nucleotides through a cellular ribosome—every 3 bases (codon) snaps in one amino acid!',
    btn: 'Translate protein',
    vars: [['bases', 'mRNA sequence length', 30, 600, 30, 150, 'bases']],
    calc: (s) => {
      const codons = Math.floor(s.bases / 3);
      const aminoAcids = Math.max(0, codons - 1); // minus STOP codon
      return { codons, aminoAcids };
    },
    formula: (s, c) => `${s.bases} bases ÷ 3 − 1 stop = ${c.aminoAcids} amino acids linked`,
    main: (c) => ['Amino acids built', c.aminoAcids, 'aa'],
    read: (c) => [
      ['3-base codons', `${c.codons}`],
      ['Protein chain length', `${c.aminoAcids} amino acids`],
    ],
    idea: (s, c) =>
      `Cells speak in 3-letter molecular words called codons! Reading ${s.bases} mRNA bases three at a time builds a folded ${c.aminoAcids}-unit protein until hitting a STOP codon.`,
    goal: G(
      'Translate a hormone protein chain of at least 150 amino acids.',
      ['Lengthen the mRNA transcript.', 'Press Translate protein.'],
      ['150 amino acids + 1 STOP = 151 codons × 3 = 453+ bases (set ≥ 480 bases)!'],
      (_s, c) => c.aminoAcids >= 150,
      (_s, c) => `Built ${c.aminoAcids} amino acids. Raise mRNA bases ≥ 480!`
    ),
    predict: Q('How many RNA nucleotide letters code for ONE amino acid?', ['3 letters (one triplet codon)', '1 letter', '10 letters'], 0, '4³ = 64 triplet combinations cover all 20 amino acids cleanly!'),
    quiz: [
      Q('Where inside the cell do ribosomes translate mRNA code into 3D proteins?', ['Cytoplasm / Rough ER', 'Inside mitochondria wall only', 'Outside the cell'], 0, 'mRNA exits nucleus pores to meet ribosomes in cytoplasm.'),
      Q('Which RNA base replaces Thymine (T) when DNA transcribes into mRNA?', ['Uracil (U)', 'Cytosine (C)', 'Guanine (G)'], 0, 'DNA uses A-T-C-G; RNA uses A-U-C-G.'),
    ],
    viz: (s, c) => ({
      kind: 'neuralGrid',
      nodes: ['DNA Gene', 'mRNA Copy', 'Ribosome', 'tRNA Match', `${c.aminoAcids} aa Protein`],
      activeNodes: Math.min(5, Math.max(2, Math.ceil(s.bases / 120))),
      signalSpeed: 1.2,
      step1: `${s.bases} mRNA bases`,
      step2: `${c.aminoAcids} amino acids folded`,
      banner: 'Central Dogma: DNA → mRNA triplet codons → 3D protein machine!',
    }),
  }),
  makeExpLab({
    id: 'blood_type_abo',
    topic: 'Biology',
    lvl: 'Beginner',
    name: 'ABO blood transfusion compatibility',
    blurb: 'Match donor red blood cells with recipient plasma antibodies—avoid fatal clumping agglutination!',
    btn: 'Crossmatch blood',
    vars: [
      ['donor', 'Donor (0=O, 1=A, 2=B, 3=AB)', 0, 3, 1, 0, ''],
      ['recip', 'Recipient (0=O, 1=A, 2=B, 3=AB)', 0, 3, 1, 3, ''],
    ],
    calc: (s) => {
      const names = ['Type O', 'Type A', 'Type B', 'Type AB'];
      const hasA = s.donor === 1 || s.donor === 3;
      const hasB = s.donor === 2 || s.donor === 3;
      const antiA = s.recip === 0 || s.recip === 2;
      const antiB = s.recip === 0 || s.recip === 1;
      const safe = !(hasA && antiA) && !(hasB && antiB);
      return { safe, dName: names[s.donor], rName: names[s.recip], safeNum: safe ? 1 : 0 };
    },
    formula: (_s, c) => `${c.dName} → ${c.rName}: ${c.safe ? 'SAFE TRANSFUSION ✓' : 'CLUMPS / AGGLUTINATES ✕'}`,
    main: (c) => ['Compatibility', c.safeNum, 'ok'],
    read: (c) => [
      ['Donor → Recipient', `${c.dName} → ${c.rName}`],
      ['Immune verdict', c.safe ? 'No antibody clash ✓' : 'Dangerous clumping!'],
    ],
    idea: (_s, c) =>
      `Type O cells carry zero A/B surface markers—making Type O the Universal Donor! Type AB plasma carries zero anti-A/anti-B antibodies—making Type AB the Universal Recipient. (${c.dName} → ${c.rName}: ${c.safe ? 'Safe' : 'Clumps'}).`,
    goal: G(
      'Demonstrate why Type A blood fails in a Type B recipient, then fix it with Universal Donor Type O!',
      ['First observe Type A (1) → Type B (2) clashes.', 'Switch donor to Universal Donor Type O (0) for safe transfusion.', 'Press Crossmatch blood.'],
      ['Set Donor = 0 (Type O) and Recipient = 2 (Type B)!'],
      (s, c) => s.donor === 0 && s.recip === 2 && c.safe,
      (_s, c) => `Current: ${c.dName} → ${c.rName}. Try Type O (0) donating to Type B (2)!`
    ),
    predict: Q('Why is Type O-negative emergency blood kept ready in ambulances?', ['Its red cells lack surface antigens so recipient antibodies don’t attack it', 'It has twice the oxygen', 'It never freezes'], 0, 'Universal red cell donor!'),
    quiz: [
      Q('Which blood group carries BOTH A and B surface markers and NO plasma antibodies?', ['Type AB (universal red-cell recipient)', 'Type O', 'Type A'], 0, 'Type AB safely accepts O, A, B, or AB red cells.'),
      Q('What happens when recipient antibodies lock onto mismatched donor blood antigens?', ['Clumping (agglutination) blocks capillaries dangerously', 'Blood turns green', 'Oxygen doubles'], 0, 'Crossmatching prevents fatal immune clumping.'),
    ],
    viz: (_s, c) => ({
      kind: 'flowCircuit',
      srcLbl: `Donor ${c.dName}`,
      loadLbl: `${c.rName} (${c.safe ? 'SAFE ✓' : 'CLUMP ✕'})`,
      flowSpeed: c.safe ? 0.28 : 0.06,
      col: c.safe ? '#059669' : '#dc2626',
      gaugePct: c.safe ? 1 : 0.15,
      step1: `${c.dName} → ${c.rName}`,
      step2: c.safe ? 'Smooth flow ✓' : 'Antibody clumping ✕',
      banner: 'Matching surface markers keeps emergency transfusions flowing smoothly!',
    }),
  }),
  makeExpLab({
    id: 'antibody_vaccine_boost',
    topic: 'Biology',
    lvl: 'Intermediate',
    name: 'Memory B-cells & secondary immune surge',
    blurb: 'Compare sluggish first-exposure antibodies against explosive 100× faster memory-cell defense on repeat exposure!',
    btn: 'Trigger immune defense',
    vars: [['dose', 'Exposure (1=First infection, 2=Memory boost)', 1, 2, 1, 2, 'dose']],
    calc: (s) => {
      const peakAb = s.dose === 2 ? 1200 : 120;
      const lagDays = s.dose === 2 ? 2 : 10;
      return { peakAb, lagDays };
    },
    formula: (s, c) => `${s.dose === 2 ? 'Memory Boost' : 'First Exposure'} → Peak ${c.peakAb} units in ${c.lagDays} days`,
    main: (c) => ['Antibody peak', c.peakAb, 'units'],
    read: (c) => [
      ['Reaction delay', `${c.lagDays} days`],
      ['Peak antibody titer', `${c.peakAb} units`],
    ],
    idea: (s, c) =>
      `The first time a germ enters, naïve B-cells take ~10 days to invent matching antibodies. Memory cells stored afterward react in just ${c.lagDays} days at ${c.peakAb} units—stopping illness before symptoms start!`,
    goal: G(
      'Activate a rapid 2-day memory antibody surge exceeding 1,000 units.',
      ['Switch to Exposure #2 (Memory boost).', 'Press Trigger immune defense.'],
      ['Set Exposure = 2!'],
      (s, c) => s.dose === 2 && c.peakAb >= 1000,
      (_s, c) => `Lag=${c.lagDays}d, Peak=${c.peakAb}. Switch to Exposure = 2!`
    ),
    predict: Q('How do harmless vaccines protect against real dangerous pathogens later?', ['They train Memory B & T cells in advance without causing severe disease', 'Vaccines act as antibiotics', 'They paint viruses'], 0, 'Immune memory turns slow primary defense into instant secondary eradication!'),
    quiz: [
      Q('On second exposure to the same pathogen, antibody levels climb…', ['Faster AND 10× higher than the first encounter', 'Slower and lower', 'Never again'], 0, 'Long-lived memory cells multiply rapidly.'),
      Q('Antibiotics kill bacteria; how do vaccines fight viruses?', ['By priming human immune antibodies and killer T-cells ahead of time', 'By dissolving cell walls with bleach', 'By warming blood'], 0, 'Vaccines train your adaptive immune memory.'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 0,
      xMax: 24,
      yMin: 0,
      yMax: 1350,
      xLabel: 'Days After Exposure',
      yLabel: 'Antibody Concentration',
      fn: (t) => {
        const center = s.dose === 2 ? 6 : 14;
        const amp = s.dose === 2 ? 1200 : 120;
        const w = s.dose === 2 ? 3.5 : 4.5;
        return amp * Math.exp(-Math.pow((t - center) / w, 2));
      },
      curX: s.dose === 2 ? 6 : 14,
      curLabel: `Peak ${c.peakAb}`,
      targetY: 1000,
      targetLabel: 'Rapid Immunity Shield',
      step1: s.dose === 2 ? 'Memory B-cells active' : 'First encounter (slow)',
      step2: `Peak ${c.peakAb} in ${c.lagDays}d`,
      banner: 'Trained immune memory neutralizes repeat invaders 10× stronger and 5× faster!',
    }),
  }),
  makeExpLab({
    id: 'sarcomere_atp',
    topic: 'Biology',
    lvl: 'Intermediate',
    name: 'Muscle sarcomere myosin contraction',
    blurb: 'Feed Calcium Ca²⁺ and ATP fuel to myosin motor heads pulling actin filaments inward to contract muscles!',
    btn: 'Flex muscle fiber',
    vars: [
      ['ca', 'Calcium signal Ca²⁺', 0, 100, 10, 80, '%'],
      ['atp', 'ATP cellular energy', 0, 100, 10, 80, '%'],
    ],
    calc: (s) => {
      const activePct = (s.ca * s.atp) / 100;
      const forceN = Math.round(activePct * 4.5);
      return { activePct, forceN };
    },
    formula: (_s, c) => `Ca²⁺ unlock × ATP strokes → ${f(c.activePct, 0)}% contraction (${c.forceN} N pull)`,
    main: (c) => ['Muscle pull', c.forceN, 'N'],
    read: (c) => [
      ['Cross-bridge activity', `${f(c.activePct, 0)}%`],
      ['Tension force', `${c.forceN} N`],
    ],
    idea: (_s, c) =>
      `Nerve signals release Calcium Ca²⁺ to uncover binding sites on actin; then ATP powers myosin oars to pull (${c.forceN} N) AND lets myosin detach to relax!`,
    goal: G(
      'Generate at least 360 N strong muscle fiber contraction.',
      ['Boost both Calcium signal and ATP energy ≥ 90%.', 'Press Flex muscle fiber.'],
      ['90% Ca²⁺ × 90% ATP = 81% active → 365 N!'],
      (_s, c) => c.forceN >= 360,
      (_s, c) => `Force is ${c.forceN} N. Both Calcium AND ATP must be high!`
    ),
    predict: Q('Why do muscles stiffen permanently in rigor mortis after ATP runs completely out?', ['ATP is required to DETACH myosin heads from actin so the muscle can relax', 'Calcium evaporates', 'Bones lock together'], 0, 'ATP both cocks the myosin head AND releases its grip!'),
    quiz: [
      Q('Which ion acts as the "key" unlocking binding sites along actin filaments?', ['Calcium (Ca²⁺)', 'Sodium (Na⁺)', 'Iron (Fe²⁺)'], 0, 'Ca²⁺ binds troponin to shift tropomyosin out of the way.'),
      Q('During contraction, the muscle protein filaments actin and myosin…', ['Slide past each other without shortening individually', 'Dissolve completely', 'Shrink by melting'], 0, 'Sliding Filament Theory!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Calcium (Unlock)', value: s.ca, max: 100, text: `${s.ca}%` },
        { label: 'ATP Fuel (Stroke)', value: s.atp, max: 100, text: `${s.atp}%` },
        { label: 'Muscle Pull', value: c.forceN, max: 450, text: `${c.forceN} N` },
      ],
      dialPct: c.activePct / 100,
      dialTitle: 'CONTRACTION',
      dialText: `${c.forceN} N`,
      step1: `Ca²⁺ ${s.ca}% · ATP ${s.atp}%`,
      step2: `${c.forceN} N Pull`,
      banner: 'Nerve Ca²⁺ unlocks actin tracks; ATP cycles myosin ratchets!',
    }),
  }),
  makeExpLab({
    id: 'keystone_trophic',
    topic: 'Biology',
    lvl: 'Intermediate',
    name: 'Keystone predator & trophic cascade',
    blurb: 'Remove wolves/sea otters from a balanced food web—watch unchecked grazers strip kelp forests bare!',
    btn: 'Simulate ecosystem',
    vars: [['pred', 'Keystone predator population', 0, 100, 10, 60, '%']],
    calc: (s) => {
      const grazer = Math.max(10, 100 - s.pred * 0.75);
      const kelp = Math.min(100, Math.max(8, 100 - grazer * 0.88));
      const biodiv = Math.round(kelp * 0.9);
      return { grazer, kelp, biodiv };
    },
    formula: (s, c) => `Predator ${s.pred}% → Grazers ${f(c.grazer, 0)}% → Kelp Forest ${f(c.kelp, 0)}%`,
    main: (c) => ['Forest canopy', c.kelp, '%'],
    read: (c) => [
      ['Grazer population', `${f(c.grazer, 0)}%`],
      ['Plant / kelp cover', `${f(c.kelp, 0)}%`],
      ['Biodiversity index', `${c.biodiv}/100`],
    ],
    idea: (_s, c) =>
      `A keystone predator protects plants by keeping urchins/deer in check! Without predators, grazers explode (${f(c.grazer, 0)}%) and overgraze vegetation down toward barren desert.`,
    goal: G(
      'Restore healthy kelp/forest cover past 60% via balanced keystone predators.',
      ['Maintain keystone predators ≥ 60%.', 'Press Simulate ecosystem.'],
      ['Predators ≥ 60% hold grazers ≤ 55% so canopy thrives > 60%!'],
      (_s, c) => c.kelp >= 60,
      (_s, c) => `Forest cover is ${f(c.kelp, 0)}%. Restore predator count ≥ 60%!`
    ),
    predict: Q('When wolves returned to Yellowstone Park, why did willow trees and songbirds rebound?', ['Wolves reduced elk overgrazing along riverbanks (a trophic cascade)', 'Wolves planted trees', 'Wolves stopped rain'], 0, 'Top-down trophic cascade restores whole habitats!'),
    quiz: [
      Q('Removing sea otters from Pacific reefs turns lush kelp forests into "urchin barrens" because…', ['Sea urchins multiply unchecked and mow down giant kelp holdfasts', 'Kelp misses otter fur', 'Water turns acidic overnight'], 0, 'Classic Robert Paine / James Estes keystone experiment!'),
      Q('Keystone species have an impact that is…', ['Disproportionately huge relative to their small population count', 'Strictly microscopic', 'Zero outside winter'], 0, 'Holding the whole arch together just like an architectural keystone.'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `Keystone Predators: ${s.pred}%`,
      midLbl: `Herbivore Grazers: ${f(c.grazer, 0)}%`,
      botLbl: `Kelp / Forest Canopy: ${f(c.kelp, 0)}%`,
      passPct: c.kelp / 100,
      step1: `Predators ${s.pred}%`,
      step2: `Canopy ${f(c.kelp, 0)}%`,
      banner: 'Predators keep grazers balanced so plants and dozens of species flourish!',
    }),
  }),
];
