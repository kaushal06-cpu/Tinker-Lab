import type { SimDef } from '../types/sim';
import { P, T, captionBanner, flow, f, stepTag } from '../utils/canvasHelpers';
import { G, Q } from '../utils/simLogic';

export const SIMS_NEW_3: SimDef[] = [
  {
    id: 'ppf_curve',
    topic: 'Economics',
    lvl: 'Beginner',
    name: 'Opportunity cost (PPF curve)',
    blurb: 'Shift workers between food and laptops to see the hidden trade-off cost of every choice.',
    btn: 'Allocate workers',
    dur: 2,
    snd: { w: 'triangle', a: 300, b: 440, d: 1.5, n: [523] },
    vars: [['food', 'Tons of food produced', 0, 100, 5, 60, 't']],
    calc: (s) => {
      const laps = Math.round(100 * Math.sqrt(Math.max(0, 1 - Math.pow(s.food / 100, 2))));
      const nextLaps = Math.round(100 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.min(100, s.food + 10) / 100, 2))));
      return { laps, oppCost: laps - nextLaps };
    },
    formula: (s, c) => `Food = ${s.food} t → Max laptops = ${c.laps} · Next +10 t food costs ${c.oppCost} laptops`,
    main: (c) => ['Laptops built', c.laps, ''],
    read: (c) => [
      ['Laptops built', c.laps],
      ['Cost of +10 t food', `${c.oppCost} laptops`],
    ],
    idea: (s, c) =>
      `Resources are scarce: making ${s.food} tons of food leaves capacity for ${c.laps} laptops. The bowed PPF curve shows increasing opportunity cost as you specialize to extremes.`,
    goal: G(
      'Balance production so you make at least 75 tons of food AND at least 60 laptops.',
      ['Slide food production near the curved sweet spot.', 'Press Allocate workers to plot the point.'],
      ['Try 75 or 80 tons of food.'],
      (s, c) => s.food >= 75 && c.laps >= 60,
      (s, c) => `Making ${s.food} t food and ${c.laps} laptops. Reach ≥75 food and ≥60 laptops.`
    ),
    predict: Q(
      'Moving along a Production Possibilities Frontier (PPF) shows that getting more of good A requires…',
      ['Giving up some of good B (opportunity cost)', 'Printing free factories', 'Zero trade-off'],
      0,
      'Scarcity forces trade-offs.'
    ),
    quiz: [
      Q('Points strictly INSIDE the PPF curve represent…', ['Inefficient or unemployed resources', 'Impossible miracles', 'Zero waste'], 0, 'The economy could make more of both without extra cost.'),
      Q('Why does the PPF usually bow outward?', ['Some workers/land suit one good better than the other', 'Math errors', 'Prices change randomly'], 0, 'Shifting specialized resources incurs rising opportunity costs.'),
    ],
    draw(x, s, c, k) {
      const anim = k.t0 == null ? 1 : k.p;
      const fd = Math.round(s.food * anim);
      const lp = Math.round(100 * Math.sqrt(Math.max(0, 1 - Math.pow(fd / 100, 2))));

      // Dual Factory Floor: Top conveyor = Food Crates, Bottom conveyor = Laptops
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(42, 62, 556, 212, 12);
      x.fill();
      x.stroke();

      // Food Factory Belt
      T(x, `Farm Output: ${fd} tons`, 64, 96, k.ok, 15, 'left', 'bold ');
      x.fillStyle = k.gr;
      x.fillRect(64, 106, 360, 24);
      const foodBoxes = Math.max(0, Math.round((fd / 100) * 10));
      const beltShift = k.t0 == null ? 0 : (k.runClock * 40) % 34;
      for (let i = 0; i < foodBoxes; i++) {
        x.fillStyle = k.ok;
        x.fillRect(70 + i * 34 + (i < 9 ? beltShift * 0.4 : 0), 110, 24, 16);
      }

      // Laptop Factory Belt
      T(x, `Tech Factory Output: ${lp} laptops`, 64, 180, k.ac, 15, 'left', 'bold ');
      x.fillStyle = k.gr;
      x.fillRect(64, 190, 360, 24);
      const lapBoxes = Math.max(0, Math.round((lp / 100) * 10));
      for (let i = 0; i < lapBoxes; i++) {
        x.fillStyle = k.ac;
        x.fillRect(70 + i * 34 + (i < 9 ? beltShift * 0.4 : 0), 194, 24, 16);
      }

      // Worker Allocation Meter on right
      T(x, 'Workforce Split', 514, 96, k.ink, 13, 'center', 'bold ');
      x.fillStyle = k.ok;
      x.fillRect(466, 112, 96, (fd / 100) * 120);
      x.fillStyle = k.ac;
      x.fillRect(466, 112 + (fd / 100) * 120, 96, 120 - (fd / 100) * 120);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(466, 112, 96, 120);
      T(x, `Cost +10t = −${c.oppCost} 💻`, 514, 254, k.no, 12, 'center', 'bold ');

      T(x, 'Shifting limited workers onto food reduces laptop output (Opportunity Cost).', 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'rule72',
    topic: 'Economics',
    lvl: 'Beginner',
    name: 'Rule of 72: money doubling time',
    blurb: 'Estimate instantly how many years an investment takes to double at any interest rate.',
    btn: 'Grow investment',
    dur: 3,
    snd: { w: 'sine', a: 280, b: 560, d: 2, n: [523, 659] },
    vars: [
      ['r', 'Annual interest rate', 1, 18, 0.5, 6, '%'],
      ['p0', 'Starting deposit', 100, 2000, 100, 1000, '$'],
    ],
    calc: (s) => {
      const ruleYears = 72 / s.r;
      const exactYears = Math.log(2) / Math.log(1 + s.r / 100);
      return { ruleYears, exactYears, atDoubling: s.p0 * Math.pow(1 + s.r / 100, ruleYears) };
    },
    formula: (s, c) => `72 ÷ ${s.r}% = ${f(c.ruleYears, 1)} yr (exact: ${f(c.exactYears, 1)} yr)`,
    main: (c) => ['Doubling time', c.ruleYears, 'yr'],
    read: (c) => [
      ['Rule of 72 estimate', `${f(c.ruleYears, 1)} years`],
      ['Exact doubling time', `${f(c.exactYears, 1)} years`],
    ],
    idea: (s, c) =>
      `Divide 72 by the annual percentage rate to find doubling time in seconds: 72 ÷ ${s.r} = ${f(c.ruleYears, 1)} years (exact math gives ${f(c.exactYears, 1)} years).`,
    goal: G(
      'Make your deposit double in 9 years or less.',
      ['Raise the interest rate.', 'Watch 72 ÷ rate drop below 9 years.', 'Press Grow investment to watch compounding cross 2×.'],
      ['72 ÷ 8 = 9 years.', 'Set rate to 8% or higher.'],
      (_s, c) => c.ruleYears <= 9,
      (_s, c) => `Doubles in ${f(c.ruleYears, 1)} years. Raise rate until ≤ 9 years.`
    ),
    predict: Q(
      'Using the Rule of 72, money growing at 9% a year doubles in about…',
      ['8 years', '72 years', '18 years'],
      0,
      '72 ÷ 9 = 8 years.'
    ),
    quiz: [
      Q('At 3% interest, money takes roughly how long to double?', ['24 years', '3 years', '12 years'], 0, '72 ÷ 3 = 24.'),
      Q('Why does doubling happen faster later on in compounding?', ['You earn interest on prior interest too', 'Banks pay bonuses', 'Inflation vanishes'], 0, 'Exponential growth feeds on itself.'),
    ],
    draw(x, s, c, k) {
      const maxY = Math.max(12, Math.ceil(c.exactYears * 1.35));
      const anim = k.t0 == null ? 1 : k.p;
      const curYr = anim * maxY;
      const curVal = s.p0 * Math.pow(1 + s.r / 100, curYr);

      // Animated Compounding Vault Stacks over milestones
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(42, 62, 556, 214, 12);
      x.fill();
      x.stroke();

      const steps = 6;
      const baseLine = 248;
      const goalY = baseLine - (2 / 2.8) * 150;
      x.save();
      x.setLineDash([5, 5]);
      x.strokeStyle = k.am;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(64, goalY);
      x.lineTo(576, goalY);
      x.stroke();
      x.restore();
      T(x, `2× Doubled Goal = $${s.p0 * 2}`, 74, goalY - 8, k.am, 12, 'left', 'bold ');

      for (let i = 0; i <= steps; i++) {
        const yr = (i / steps) * maxY;
        if (yr > curYr + 0.05 && k.t0 != null) continue;
        const val = s.p0 * Math.pow(1 + s.r / 100, yr);
        const barH = Math.min(165, (val / (s.p0 * 2.8)) * 150);
        const bx = 76 + i * 74;
        const doubled = val >= s.p0 * 2;
        x.fillStyle = doubled ? k.ok : k.ac;
        x.fillRect(bx, baseLine - barH, 46, barH);
        x.strokeStyle = k.ink;
        x.lineWidth = 2;
        x.strokeRect(bx, baseLine - barH, 46, barH);
        T(x, `Yr ${f(yr, 0)}`, bx + 23, baseLine + 16, k.ink, 11, 'center', 'bold ');
        T(x, `$${f(val, 0)}`, bx + 23, baseLine - barH - 6, doubled ? k.ok : k.ink, 11, 'center', 'bold ');
      }

      T(x, `Year ${f(curYr, 1)} Balance: $${f(curVal, 0)} (${s.r}%/yr)`, 20, 36, k.ink, 18, 'left', 'bold ');
      T(x, `Rule of 72: 72 ÷ ${s.r}% ≈ ${f(c.ruleYears, 1)} years to double (exact: ${f(c.exactYears, 1)} yr)`, 20, 332, k.ink, 12, 'left', 'bold ');
    },
  },

  {
    id: 'blood_flow',
    topic: 'Human Body',
    lvl: 'Intermediate',
    name: 'Blood flow & artery radius (r⁴)',
    blurb: 'Narrow an artery slightly and discover why blood flow drops dramatically by the 4th power.',
    btn: 'Pump blood',
    dur: 3,
    snd: { w: 'sine', a: 90, b: 140, p: 2, d: 2.5, n: [220] },
    vars: [['r', 'Open artery radius', 40, 100, 5, 100, '%']],
    calc: (s) => {
      const flowPct = Math.pow(s.r / 100, 4) * 100;
      const pressureNeed = 100 / Math.max(0.02, Math.pow(s.r / 100, 4));
      return { flowPct, pressureNeed };
    },
    formula: (s, c) => `Flow = (${s.r / 100})⁴ = ${f(c.flowPct, 1)}% of normal`,
    main: (c) => ['Blood flow', c.flowPct, '%'],
    read: (c) => [
      ['Flow rate', `${f(c.flowPct, 1)}%`],
      ['Effort to keep normal flow', `${f(c.pressureNeed / 100, 1)}× pressure`],
    ],
    idea: (s, c) =>
      `Poiseuille’s Law states fluid flow through a tube scales with radius to the 4th power (r⁴). Shrinking open radius to ${s.r}% slashes flow all the way down to ${f(c.flowPct, 1)}%!`,
    goal: G(
      'See how cutting radius in half reduces flow to just ~6% (≤ 10%).',
      ['Reduce open artery radius to 50% or less.', 'Watch the 4th-power drop.', 'Press Pump blood.'],
      ['(0.5)⁴ = 0.0625 = 6.25%.', 'Set radius to 50%.'],
      (s, c) => s.r <= 55 && c.flowPct <= 10,
      (_s, c) => `Flow is ${f(c.flowPct, 1)}%. Narrow radius further to see ≤ 10% flow.`
    ),
    predict: Q(
      'If plaque cuts an artery’s open radius in half (50%), blood flow drops to…',
      ['1/16 (6.25%)', '1/2 (50%)', '1/4 (25%)'],
      0,
      '(1/2)⁴ = 1/16!'
    ),
    quiz: [
      Q('In Poiseuille’s Law, flow rate depends on vessel radius raised to the…', ['4th power', '1st power', 'Square root'], 0, 'Doubling radius boosts flow 16×.'),
      Q('Why does slight arterial plaque strain the heart so much?', ['The heart must push far harder to maintain flow through narrowed vessels', 'Blood turns solid', 'Lungs stop working'], 0, 'Resistance scales as 1/r⁴.'),
    ],
    draw(x, s, c, k) {
      const halfH = 60 * (s.r / 100);
      const cy = 170;
      // Outer artery wall
      x.fillStyle = '#fca5a5';
      x.fillRect(40, cy - 66, 560, 132);
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(40, cy - 66, 560, 132);

      // Plaque buildup
      x.fillStyle = k.am;
      x.fillRect(40, cy - 66, 560, 60 - halfH);
      x.fillRect(40, cy + halfH, 560, 60 - halfH);

      // Open channel
      x.fillStyle = '#dc2626';
      x.fillRect(40, cy - halfH, 560, halfH * 2);

      if (k.t0 != null) {
        const speed = 0.1 + 0.8 * (c.flowPct / 100);
        flow(
          x,
          k.runClock,
          [
            [50, cy],
            [590, cy],
          ],
          speed,
          '#ffffff',
          14,
          1
        );
      }
      T(x, `Open radius: ${s.r}%  →  Flow: ${f(c.flowPct, 1)}%`, 20, 34, k.ink, 18, 'left', 'bold ');
      if (s.r < 95) {
        stepTag(x, k, 1, `Plaque blocks ${100 - s.r}%`, 42, 68, k.am);
      }
      stepTag(x, k, 2, `Heart pressure: ${f(c.pressureNeed / 100, 1)}×`, 390, 68, s.r <= 60 ? k.no : k.ok);
      captionBanner(
        x,
        k,
        `Poiseuille's r⁴ rule: cutting opening to ${s.r}% slashes flow to (${s.r / 100})⁴ = ${f(c.flowPct, 1)}%!`,
        312,
        s.r <= 60 ? k.no : k.ink
      );
    },
  },

  {
    id: 'cal_burn',
    topic: 'Human Body',
    lvl: 'Beginner',
    name: 'Metabolic rate & activity',
    blurb: 'Compare resting metabolism with walking, cycling, and sprinting energy burn.',
    btn: 'Start workout',
    dur: 3,
    snd: { w: 'triangle', a: 180, b: 300, d: 2, n: [392] },
    vars: [
      ['mass', 'Body mass', 40, 110, 5, 70, 'kg'],
      ['met', 'Intensity (1.2=rest, 8=run)', 1.2, 12, 0.4, 6.0, 'MET'],
      ['mins', 'Duration', 10, 90, 5, 30, 'min'],
    ],
    calc: (s) => {
      const kcal = ((s.met * 3.5 * s.mass) / 200) * s.mins;
      const watts = (kcal * 4184) / (s.mins * 60);
      return { kcal, watts };
    },
    formula: (s, c) => `kcal = (${s.met} × 3.5 × ${s.mass} ÷ 200) × ${s.mins} min = ${f(c.kcal, 0)} kcal`,
    main: (c) => ['Energy burned', c.kcal, 'kcal'],
    read: (c) => [
      ['Calories burned', `${f(c.kcal, 0)} kcal`],
      ['Average power output', `${f(c.watts, 0)} W`],
    ],
    idea: (s, c) =>
      `Even resting quietly burns ~1 MET (~${f((3.5 * s.mass) / 200, 1)} kcal/min) to power your brain and heart. Exercise raises METs proportionally, burning ${f(c.kcal, 0)} kcal in ${s.mins} min.`,
    goal: G(
      'Burn at least 400 kcal in a single workout session.',
      ['Raise intensity (MET) or duration.', 'Press Start workout to fill the energy gauge.'],
      ['Try 8+ METs for 45+ minutes.'],
      (_s, c) => c.kcal >= 400,
      (_s, c) => `Burned ${f(c.kcal, 0)} kcal. Aim for 400 kcal or more.`
    ),
    predict: Q(
      'A person exercising at 8 METs burns energy roughly how many times faster than sitting quietly (1 MET)?',
      ['8 times faster', 'Same speed', 'Half speed'],
      0,
      'MET stands for Metabolic Equivalent of Task relative to resting.'
    ),
    quiz: [
      Q('What is a food Calorie (kcal) in physics terms?', ['Energy needed to heat 1 kg of water by 1°C', 'Grams of fat', 'Heartbeats per minute'], 0, '1 kcal = 4,184 joules of energy.'),
      Q('Heavier bodies burn slightly more kcal for the same movement because…', ['Moving more mass takes more mechanical work', 'Air is thicker', 'Gravity doubles'], 0, 'Work scales with mass.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0 : k.p;
      const burned = c.kcal * p;
      // Gauge bar
      x.fillStyle = k.gr;
      x.fillRect(60, 110, 520, 42);
      x.fillStyle = burned >= 400 ? k.ok : k.am;
      x.fillRect(60, 110, Math.min(520, (burned / 600) * 520), 42);
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(60, 110, 520, 42);

      // 400 kcal target line
      const gx = 60 + (400 / 600) * 520;
      x.strokeStyle = k.no;
      x.beginPath();
      x.moveTo(gx, 96);
      x.lineTo(gx, 166);
      x.stroke();
      T(x, '400 kcal', gx, 88, k.no, 12, 'center', 'bold ');

      T(x, `${f(burned, 0)} / ${f(c.kcal, 0)} kcal burned`, 60, 200, k.ink, 24, 'left', 'bold ');
      T(x, `Human engine output: ${f(c.watts, 0)} W (${s.met} METs)`, 60, 232, k.ac, 16, 'left', 'bold ');
      T(x, 'MET compares active energy burn to resting baseline.', 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'harmonics',
    topic: 'Music & Sound',
    lvl: 'Intermediate',
    name: 'Harmonics & timbre',
    blurb: 'Mix fundamental, 2nd, and 3rd harmonics to see why a violin sounds richer than a pure sine beep.',
    btn: 'Sound wave mix',
    dur: 2.5,
    snd: { real: 1, a: 220, b: 220, d: 2 },
    vars: [
      ['h2', '2nd harmonic strength', 0, 100, 10, 50, '%'],
      ['h3', '3rd harmonic strength', 0, 100, 10, 25, '%'],
    ],
    calc: (s) => ({ richness: s.h2 + s.h3 }),
    formula: (s) => `y(t) = sin(ωt) + ${f(s.h2 / 100, 1)}·sin(2ωt) + ${f(s.h3 / 100, 1)}·sin(3ωt)`,
    main: (c) => ['Overtone mix', c.richness, '%'],
    read: (c) => [
      ['1st (fundamental)', '100%'],
      ['Combined overtones', `${c.richness}%`],
    ],
    idea: (s) =>
      `Real instruments never vibrate at one pure frequency—they add 2×, 3×, 4× integer overtones. Adding ${s.h2}% 2nd and ${s.h3}% 3rd harmonic sculpts a bright waveform timbre without changing the pitch!`,
    goal: G(
      'Sculpt a bright rich timbre with combined overtones of at least 120%.',
      ['Raise both 2nd and 3rd harmonic sliders.', 'Watch the wave crest sharpen away from a plain sine.', 'Press Sound wave mix.'],
      ['Make h2 + h3 ≥ 120%.'],
      (_s, c) => c.richness >= 120,
      (_s, c) => `Overtone total is ${c.richness}%. Aim for 120% or higher.`
    ),
    predict: Q(
      'Why do a flute and trumpet playing the exact same note (440 Hz) sound different?',
      ['Different mixes of harmonic overtones (timbre)', 'Different speeds of sound', 'Air weight changes'],
      0,
      'Relative harmonic amplitudes shape each instrument’s tone color.'
    ),
    quiz: [
      Q('If the fundamental note is 200 Hz, the 3rd harmonic is…', ['600 Hz', '203 Hz', '400 Hz'], 0, '3 × 200 Hz = 600 Hz.'),
      Q('A pure sine wave has…', ['Zero overtones (fundamental only)', 'Infinite overtones', 'Random pitch'], 0, 'Sine waves contain a single frequency.'),
    ],
    draw(x, s, _c, k) {
      const cy = 172;
      const ph = k.t0 == null ? 0 : k.runClock * 4;
      x.strokeStyle = k.gr;
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(30, cy);
      x.lineTo(610, cy);
      x.stroke();

      // Faint fundamental
      x.save();
      x.setLineDash([4, 4]);
      x.strokeStyle = k.mu;
      x.beginPath();
      for (let u = 0; u <= 560; u += 3) {
        const y = cy - 55 * Math.sin(2 * P * ((2 * u) / 560) - ph);
        if (u === 0) x.moveTo(40 + u, y);
        else x.lineTo(40 + u, y);
      }
      x.stroke();
      x.restore();

      // Combined waveform
      x.strokeStyle = k.ac;
      x.lineWidth = 3.5;
      x.beginPath();
      for (let u = 0; u <= 560; u += 2) {
        const th = 2 * P * ((2 * u) / 560) - ph;
        const val = Math.sin(th) + (s.h2 / 100) * Math.sin(2 * th) + (s.h3 / 100) * Math.sin(3 * th);
        const y = cy - 42 * val;
        if (u === 0) x.moveTo(40 + u, y);
        else x.lineTo(40 + u, y);
      }
      x.stroke();
      T(x, 'Dashed = pure 1st harmonic · Blue solid = combined instrument wave', 20, 332, k.ink, 12, 'left', 'bold ');
    },
  },

  {
    id: 'chords',
    topic: 'Music & Sound',
    lvl: 'Beginner',
    name: 'Musical chords & ratios',
    blurb: 'Explore why simple frequency ratios like 3:2 (fifth) and 5:4 (major third) sound harmonious.',
    btn: 'Pluck interval',
    dur: 2.5,
    snd: { w: 'triangle', a: 262, b: (_s, c) => c.f2, d: 2, n: [523] },
    vars: [['ratioIdx', 'Interval (1=unison, 2=min3, 3=maj3, 4=fifth, 5=octave)', 1, 5, 1, 4, '']],
    calc: (s) => {
      const table: Record<number, [string, string, number, number]> = {
        1: ['Unison', '1:1', 1, 1],
        2: ['Minor third', '6:5', 6, 5],
        3: ['Major third', '5:4', 5, 4],
        4: ['Perfect fifth', '3:2', 3, 2],
        5: ['Octave', '2:1', 2, 1],
      };
      const [name, ratio, num, den] = table[s.ratioIdx] || table[4];
      const f2 = (262 * num) / den;
      return { name, ratio, num, den, f2 };
    },
    formula: (_s, c) => `${c.name} (${c.ratio}) → 262 Hz & ${f(c.f2, 0)} Hz`,
    main: (c) => ['Upper note', c.f2, 'Hz'],
    read: (c) => [
      ['Interval', c.name],
      ['Frequency ratio', c.ratio],
      ['Upper note', `${f(c.f2, 0)} Hz`],
    ],
    idea: (_s, c) =>
      `Our ears love simple whole-number ratios! A ${c.name} locks waves together every ${c.den} cycles in a neat ${c.ratio} ratio (${f(c.f2, 0)} Hz against 262 Hz).`,
    goal: G(
      'Dial in the bright Perfect Fifth interval (3:2 ratio).',
      ['Select interval 4 (Perfect fifth).', 'Watch the two waves align every 2 cycles vs 3 cycles.', 'Press Pluck interval.'],
      ['Choose index 4.'],
      (s) => s.ratioIdx === 4,
      (_s, c) => `Currently playing ${c.name} (${c.ratio}). Switch to Perfect fifth (3:2).`
    ),
    predict: Q(
      'An octave higher always has what frequency ratio to the starting note?',
      ['2 : 1 (double)', '3 : 1', '1.5 : 1'],
      0,
      'Octave doubles the frequency.'
    ),
    quiz: [
      Q('Pythagoras found musical harmony is governed by…', ['Simple whole-number ratios', 'Loudness only', 'Air humidity'], 0, 'Small integer ratios align wave crests cleanly.'),
      Q('A 3:2 frequency ratio above 200 Hz is…', ['300 Hz', '400 Hz', '250 Hz'], 0, '200 × 1.5 = 300 Hz.'),
    ],
    draw(x, _s, c, k) {
      const ph = k.t0 == null ? 0 : k.runClock * 4;
      const drawW = (y0: number, mult: number, col: string, lbl: string) => {
        x.strokeStyle = col;
        x.lineWidth = 3;
        x.beginPath();
        for (let u = 0; u <= 540; u += 2) {
          const y = y0 - 28 * Math.sin(2 * P * ((2 * mult * u) / 540) - ph);
          if (u === 0) x.moveTo(50 + u, y);
          else x.lineTo(50 + u, y);
        }
        x.stroke();
        T(x, lbl, 50, y0 - 38, col, 13, 'left', 'bold ');
      };
      drawW(105, 1, k.ac, 'Base note: 262 Hz (C₄)');
      drawW(225, c.num / c.den, k.ok, `${c.name} (${c.ratio}): ${f(c.f2, 0)} Hz`);
      T(x, `Waves align cleanly every ${c.den} base cycles.`, 20, 332, k.ink, 12, 'left', 'bold ');
    },
  },

  {
    id: 'carbon_bud',
    topic: 'Environment',
    lvl: 'Intermediate',
    name: 'Global carbon budget',
    blurb: 'Balance yearly emissions against forest & ocean absorption to hold warming below 1.5°C.',
    btn: 'Simulate 20 years',
    dur: 3,
    snd: { w: 'sine', a: 220, b: 180, d: 2, n: [262] },
    vars: [
      ['emit', 'Annual CO₂ emissions', 5, 50, 5, 35, 'Gt/yr'],
      ['sink', 'Natural forest/ocean sinks', 5, 25, 5, 15, 'Gt/yr'],
    ],
    calc: (s) => {
      const net = s.emit - s.sink;
      const tot20 = net * 20;
      const ppmRise = tot20 * 0.128;
      return { net, tot20, ppmRise, safe: net <= 0 };
    },
    formula: (s, c) => `Net CO₂ = ${s.emit} − ${s.sink} = ${c.net} Gt/yr → +${f(c.ppmRise, 0)} ppm in 20 yr`,
    main: (c) => ['Net yearly CO₂', c.net, 'Gt/yr'],
    read: (c) => [
      ['Net atmospheric addition', `${c.net} Gt/yr`],
      ['20-year CO₂ rise', `${c.ppmRise >= 0 ? '+' : ''}${f(c.ppmRise, 0)} ppm`],
      ['Status', c.safe ? 'Net zero / drawdown ✓' : 'CO₂ accumulating'],
    ],
    idea: (s, c) =>
      `Like a bathtub with a drain, atmospheric CO₂ rises whenever emissions (${s.emit} Gt/yr) exceed sinks (${s.sink} Gt/yr). Reaching net zero (${c.net} ≤ 0 Gt/yr) stops further buildup.`,
    goal: G(
      'Reach net-zero emissions so atmospheric CO₂ stops rising.',
      ['Cut annual emissions or grow sinks until Net CO₂ ≤ 0.', 'Press Simulate 20 years.'],
      ['Make emissions ≤ natural sinks.'],
      (_s, c) => c.safe,
      (_s, c) => `Net CO₂ is +${c.net} Gt/yr. Cut emissions or increase sinks until ≤ 0.`
    ),
    predict: Q(
      'To stabilize atmospheric CO₂ concentration, human emissions must…',
      ['Drop down to match or fall below natural sinks (net zero)', 'Stay slightly above sinks forever', 'Double every decade'],
      0,
      'Any positive net inflow keeps filling the atmospheric bathtub.'
    ),
    quiz: [
      Q('What are Earth’s two biggest natural carbon sinks?', ['Oceans and forests/soils', 'Deserts and glaciers', 'Concrete highways'], 0, 'Oceans and plants absorb billions of tons annually.'),
      Q('If emissions equal 20 Gt/yr and sinks absorb 15 Gt/yr, net atmospheric buildup is…', ['+5 Gt/yr', '35 Gt/yr', '0 Gt/yr'], 0, '20 − 15 = +5 Gt/yr.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const level = Math.max(0.05, Math.min(0.95, 0.45 + (c.ppmRise / 180) * p));
      // Bathtub
      x.strokeStyle = k.ink;
      x.lineWidth = 4;
      x.strokeRect(180, 95, 280, 175);
      x.fillStyle = c.net <= 0 ? k.ok : k.no;
      x.globalAlpha = 0.45;
      const fh = 175 * level;
      x.fillRect(182, 270 - fh, 276, fh);
      x.globalAlpha = 1;

      T(x, `Emissions in: ${s.emit} Gt/yr`, 160, 130, k.no, 14, 'right', 'bold ');
      T(x, `Sinks out: ${s.sink} Gt/yr`, 480, 235, k.ok, 14, 'left', 'bold ');
      T(x, `Net: ${c.net >= 0 ? '+' : ''}${c.net} Gt/yr`, 320, 188, k.ink, 22, 'center', 'bold ');
      T(x, 'Atmosphere CO₂ bathtub model over 20 years.', 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'ocean_ph',
    topic: 'Environment',
    lvl: 'Intermediate',
    name: 'Ocean acidification',
    blurb: 'Dissolve excess CO₂ into seawater and watch ocean pH drop and coral skeletons thin.',
    btn: 'Dissolve CO₂',
    dur: 3,
    snd: { w: 'sine', a: 300, b: 220, d: 2, n: [262] },
    vars: [['co2', 'Atmospheric CO₂', 280, 900, 20, 420, 'ppm']],
    calc: (s) => {
      const ph = 8.2 - 0.35 * Math.log2(s.co2 / 280);
      const acidityPct = (Math.pow(10, 8.2 - ph) - 1) * 100;
      return { ph, acidityPct, stress: ph < 8.0 };
    },
    formula: (s, c) => `CO₂ ${s.co2} ppm → Seawater pH ${f(c.ph, 2)} (+${f(c.acidityPct, 0)}% H⁺ ions)`,
    main: (c) => ['Ocean pH', c.ph, ''],
    read: (c) => [
      ['Seawater pH', f(c.ph, 2)],
      ['Acidity rise vs 1800', `+${f(c.acidityPct, 0)}%`],
      ['Shell health', c.stress ? 'Corroding / Stressed' : 'Healthy ✓'],
    ],
    idea: (s, c) =>
      `CO₂ reacting with seawater forms carbonic acid, lowering pH to ${f(c.ph, 2)} (+${f(c.acidityPct, 0)}% more H⁺ ions than pre-industrial 8.2). Lower pH strips carbonate ions needed by coral and shellfish.`,
    goal: G(
      'Keep seawater healthy at pH 8.10 or above.',
      ['Lower atmospheric CO₂ toward pre-industrial levels.', 'Press Dissolve CO₂.'],
      ['Pre-industrial CO₂ was 280 ppm (pH 8.20).', 'Keep CO₂ ≤ 340 ppm.'],
      (_s, c) => c.ph >= 8.1,
      (_s, c) => `Ocean pH is ${f(c.ph, 2)}. Reduce CO₂ to keep pH ≥ 8.10.`
    ),
    predict: Q(
      'Even a small pH drop from 8.2 to 8.1 means hydrogen ion acidity jumped by about…',
      ['26% (pH is logarithmic)', '1%', '0%'],
      0,
      'Each 0.1 drop is ~26% more H⁺ ions.'
    ),
    quiz: [
      Q('CO₂ dissolving in ocean water forms…', ['Carbonic acid', 'Pure oxygen bubbles', 'Liquid gold'], 0, 'CO₂ + H₂O ⇌ H₂CO₃.'),
      Q('Ocean acidification directly threatens shell-builders by reducing available…', ['Carbonate ions (CO₃²⁻)', 'Sunlight', 'Salt'], 0, 'Extra H⁺ binds carbonate ions shells rely on.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const phNow = 8.2 + (c.ph - 8.2) * p;
      x.fillStyle = '#0284c7';
      x.globalAlpha = 0.25;
      x.fillRect(60, 70, 520, 200);
      x.globalAlpha = 1;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(60, 70, 520, 200);

      // Shell / Coral thickness visual
      const thick = Math.max(4, (phNow - 7.5) * 28);
      x.strokeStyle = c.stress ? k.no : '#f8fafc';
      x.lineWidth = thick;
      x.beginPath();
      x.arc(220, 200, 44, P, 2 * P);
      x.stroke();
      T(x, 'Shell / Coral', 220, 240, k.ink, 13, 'center', 'bold ');

      T(x, `pH ${f(phNow, 2)}`, 440, 155, c.stress ? k.no : k.ok, 32, 'center', 'bold ');
      T(x, `+${f(c.acidityPct * p, 0)}% acidity`, 440, 190, k.ink, 15, 'center', 'bold ');
      T(x, `CO₂ = ${s.co2} ppm`, 20, 36, k.ink, 18, 'left', 'bold ');
      T(x, 'Logarithmic pH: small drops heavily thin calcium shells.', 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'parity_bit',
    topic: 'Technology',
    lvl: 'Beginner',
    name: 'Error detection: parity bits',
    blurb: 'Add a smart check bit to a byte of data so computers instantly catch cosmic-ray bit flips.',
    btn: 'Transmit packet',
    dur: 2.5,
    snd: { w: 'square', a: 440, b: (_s, c) => (c.caught ? 260 : 660), d: 1.5, n: [523] },
    vars: [
      ['val', '7-bit payload value', 0, 127, 1, 85, ''],
      ['flip', 'Corrupt bit # (0 = clean)', 0, 8, 1, 3, ''],
    ],
    calc: (s) => {
      const bits: number[] = Number(s.val).toString(2).padStart(7, '0').split('').map(Number);
      const ones = bits.reduce((a: number, b: number) => a + b, 0);
      const parity = ones % 2; // even parity
      const tx = [...bits, parity];
      const rx = tx.slice();
      if (s.flip > 0) rx[s.flip - 1] = 1 - rx[s.flip - 1];
      const rxOnes = rx.reduce((a: number, b: number) => a + b, 0);
      const caught = rxOnes % 2 === 1;
      return { tx, rx, parity, caught };
    },
    formula: (_s, c) => `Parity bit = ${c.parity} · Received 1s = ${c.rx.reduce((a: number, b: number) => a + b, 0)} (${c.caught ? 'ERROR CAUGHT!' : 'Valid ✓'})`,
    main: (c) => ['Error caught?', c.caught ? 1 : 0, ''],
    read: (c) => [
      ['Added parity bit', c.parity],
      ['Status at receiver', c.caught ? 'Bit flip detected ✓' : 'Packet clean ✓'],
    ],
    idea: (_s, c) =>
      `Even parity sets the 8th bit so total 1s is always even. When a stray bit flips (${c.caught ? 'caught!' : 'clean'}), the receiver counts an odd number of 1s and requests retransmission.`,
    goal: G(
      'Trigger a single-bit noise error and verify the parity check catches it.',
      ['Pick any bit 1–8 in the corruption slider.', 'Press Transmit packet to watch the corrupted bit alert.'],
      ['Set Corrupt bit # to anything from 1 to 8.'],
      (s, c) => s.flip > 0 && c.caught,
      () => 'Set Corrupt bit # between 1 and 8 to test error detection.'
    ),
    predict: Q(
      'With even parity, if a single bit flips during transmission, the total count of 1s becomes…',
      ['Odd (error detected)', 'Even', 'Negative'],
      0,
      'Flipping one bit changes parity from even to odd.'
    ),
    quiz: [
      Q('What happens if TWO bits flip at the exact same time under a single parity bit?', ['Total 1s stays even—parity misses it', 'Parity catches both automatically', 'The computer melts'], 0, 'Double flips preserve even parity; stronger codes like CRC/ECC catch multi-bit errors.'),
      Q('For data bits 1011001 (four 1s), the even parity bit is…', ['0', '1', '2'], 0, 'Four is already even, so add 0.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const drawRow = (bits: number[], y: number, label: string, highlightIdx = -1) => {
        T(x, label, 30, y - 10, k.ink, 13, 'left', 'bold ');
        bits.forEach((b, i) => {
          const isPar = i === 7;
          const isErr = i === highlightIdx;
          x.fillStyle = isErr ? k.no : isPar ? k.am : k.sf;
          x.fillRect(30 + i * 72, y, 60, 46);
          x.strokeStyle = k.ink;
          x.lineWidth = isErr ? 3.5 : 2;
          x.strokeRect(30 + i * 72, y, 60, 46);
          T(x, b, 60 + i * 72, y + 31, isErr ? '#fff' : k.ink, 20, 'center', 'bold ');
        });
      };
      drawRow(c.tx, 74, 'Sent (7 data bits + amber parity bit):');
      if (p > 0.35) {
        drawRow(c.rx, 178, 'Received after channel noise:', s.flip > 0 ? s.flip - 1 : -1);
      }
      T(
        x,
        c.caught ? 'ALERT: Odd number of 1s → bit flip caught!' : 'Even number of 1s → transmission valid.',
        30,
        295,
        c.caught ? k.no : k.ok,
        16,
        'left',
        'bold '
      );
      T(x, 'Simple 1-bit checksum catches every single-bit error.', 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'grid_solar',
    topic: 'Technology',
    lvl: 'Intermediate',
    name: 'Solar + battery microgrid',
    blurb: 'Size solar panels and battery storage to keep a neighbourhood powered 24 hours a day.',
    btn: 'Run 24h cycle',
    dur: 4,
    snd: { w: 'sine', a: 260, b: 440, d: 2, n: [523] },
    vars: [
      ['panels', 'Solar array peak', 5, 40, 5, 15, 'kW'],
      ['bat', 'Battery bank', 10, 120, 10, 40, 'kWh'],
    ],
    calc: (s) => {
      // 24h hourly simulation: load 6 kW day / 4 kW night
      let soc = s.bat * 0.5;
      let blackouts = 0;
      const trace: number[] = [];
      for (let h = 0; h < 24; h++) {
        const sun = Math.max(0, Math.sin(((h - 6) * P) / 12)) * s.panels;
        const load = h >= 17 && h <= 22 ? 9 : 4.5;
        soc = Math.min(s.bat, soc + (sun - load));
        if (soc < 0) {
          blackouts++;
          soc = 0;
        }
        trace.push(soc);
      }
      return { blackouts, minSoc: Math.min(...trace), trace };
    },
    formula: (s, c) => `Solar ${s.panels} kW + Battery ${s.bat} kWh → ${c.blackouts} blackout hours`,
    main: (c) => ['Blackout hours', c.blackouts, 'h'],
    read: (c) => [
      ['Hours without power', `${c.blackouts} / 24 h`],
      ['Grid reliability', c.blackouts === 0 ? '24/7 reliable ✓' : 'Needs larger array/battery'],
    ],
    idea: (s, c) =>
      `Solar peaks at noon while evening demand peaks after sunset. At ${s.panels} kW solar and ${s.bat} kWh storage, you suffer ${c.blackouts} blackout hours overnight.`,
    goal: G(
      'Power the neighbourhood for all 24 hours with 0 blackout hours.',
      ['Balance daytime solar surplus with overnight battery size.', 'Press Run 24h cycle to watch battery charge rise and fall.'],
      ['You need enough solar to refill the battery plus ≥ 60 kWh storage.', 'Try 20 kW solar and 70 kWh battery.'],
      (_s, c) => c.blackouts === 0,
      (_s, c) => `Experienced ${c.blackouts} blackout hours. Grow solar/battery until 0 blackouts.`
    ),
    predict: Q(
      'Why isn’t daytime solar peak power alone enough for a 24-hour electrical grid?',
      ['Evening peak load happens after sunset, requiring storage', 'Sunlight disappears only once a year', 'Batteries make electricity heavier'],
      0,
      'Supply peaks at noon while demand peaks in the evening.'
    ),
    quiz: [
      Q('Battery capacity is measured in…', ['Kilowatt-hours (kWh)', 'Volts per second', 'Lumens'], 0, 'Power × time = stored energy.'),
      Q('A microgrid controller prevents blackouts overnight by…', ['Charging batteries during midday surplus', 'Turning off the Sun', 'Deleting evening clocks'], 0, 'Time-shifting clean energy bridges dark hours.'),
    ],
    draw(x, s, c, k) {
      const h = k.t0 == null ? 12 : Math.min(23, Math.floor(k.p * 23));
      const sunVal = Math.max(0, Math.sin(((h - 6) * P) / 12));
      const isDay = h >= 6 && h <= 18;
      const soc = c.trace[h];
      const blackoutNow = soc <= 0.01 && sunVal * s.panels < 4.5;

      // Sky backdrop for hour h
      x.fillStyle = isDay ? '#e0f2fe' : '#0f172a';
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(42, 62, 336, 214, 12);
      x.fill();
      x.stroke();

      // Arcing Sun / Moon
      const arcAngle = isDay ? ((h - 6) / 12) * P : (((h + 6) % 24) / 12) * P;
      const celX = 210 - Math.cos(arcAngle) * 125;
      const celY = 160 - Math.sin(arcAngle) * 78;
      x.fillStyle = isDay ? '#f59e0b' : '#e2e8f0';
      x.beginPath();
      x.arc(celX, celY, 16, 0, 2 * P);
      x.fill();

      // House with rooftop solar array
      x.fillStyle = isDay ? '#cbd5e1' : '#334155';
      x.fillRect(140, 178, 140, 82);
      x.strokeStyle = k.ink;
      x.strokeRect(140, 178, 140, 82);
      // Roof + Solar panels
      x.fillStyle = '#1e3a8a';
      x.beginPath();
      x.moveTo(126, 178);
      x.lineTo(210, 134);
      x.lineTo(294, 178);
      x.closePath();
      x.fill();
      x.stroke();
      // Lit windows (go dark if blackout!)
      x.fillStyle = blackoutNow ? '#1e293b' : '#fde047';
      x.fillRect(160, 202, 32, 30);
      x.fillRect(228, 202, 32, 30);
      if (blackoutNow) {
        T(x, 'BLACKOUT!', 210, 224, k.no, 14, 'center', 'bold ');
      }

      // Live Battery Bank Tank on right
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.beginPath();
      x.roundRect(402, 62, 198, 214, 12);
      x.fill();
      x.stroke();
      T(x, `Hour ${String(h).padStart(2, '0')}:00`, 501, 88, k.ink, 15, 'center', 'bold ');
      const pct = Math.max(0, Math.min(1, soc / s.bat));
      x.fillStyle = k.gr;
      x.fillRect(456, 108, 90, 114);
      x.fillStyle = pct <= 0.05 ? k.no : pct < 0.3 ? k.am : k.ok;
      x.fillRect(456, 222 - 114 * pct, 90, 114 * pct);
      x.strokeStyle = k.ink;
      x.strokeRect(456, 108, 90, 114);
      T(x, `${f(soc, 1)} / ${s.bat} kWh`, 501, 246, k.ink, 12, 'center', 'bold ');
      T(x, `Solar ${s.panels} kW · ${f(sunVal * s.panels, 1)} kW now`, 501, 265, k.mu, 11, 'center', 'bold ');

      T(x, c.blackouts === 0 ? '24/7 Clean Microgrid — Zero blackouts!' : `${c.blackouts} blackout hours overnight — grow solar or battery!`, 20, 332, c.blackouts === 0 ? k.ok : k.no, 12, 'left', 'bold ');
    },
  },

  {
    id: 'bandwidth',
    topic: 'Technology',
    lvl: 'Beginner',
    name: 'Bandwidth vs latency',
    blurb: 'See why a high-bandwidth connection can still lag on small packets if ping latency is high.',
    btn: 'Download file',
    dur: 3,
    snd: { w: 'triangle', a: 400, b: 680, d: 1.5, n: [659] },
    vars: [
      ['mb', 'File size', 1, 500, 10, 100, 'MB'],
      ['mbps', 'Bandwidth speed', 5, 200, 5, 50, 'Mbps'],
      ['ping', 'Round-trip latency', 10, 500, 10, 80, 'ms'],
    ],
    calc: (s) => {
      const xferSec = (s.mb * 8) / s.mbps;
      const latSec = (s.ping * 2) / 1000;
      const total = xferSec + latSec;
      return { xferSec, latSec, total };
    },
    formula: (s, c) => `Time = (${s.mb}×8 ÷ ${s.mbps}) + ${f(c.latSec, 2)} s ping = ${f(c.total, 2)} s`,
    main: (c) => ['Total time', c.total, 's'],
    read: (c) => [
      ['Handshake wait', `${f(c.latSec * 1000, 0)} ms`],
      ['Transfer time', `${f(c.xferSec, 2)} s`],
      ['Total load time', `${f(c.total, 2)} s`],
    ],
    idea: (s, c) =>
      `Bandwidth (${s.mbps} Mbps) is pipe width; latency (${s.ping} ms) is travel delay. Since 1 Byte = 8 bits, ${s.mb} MB takes ${s.mb * 8} Mb ÷ ${s.mbps} = ${f(c.xferSec, 2)} s plus handshake latency.`,
    goal: G(
      'Download a 100 MB file in under 5.0 seconds.',
      ['Keep file size at 100 MB (or more).', 'Increase bandwidth speed.', 'Press Download file.'],
      ['100 MB = 800 Megabits.', '800 ÷ 5 s = 160+ Mbps needed.'],
      (s, c) => s.mb >= 100 && c.total <= 5,
      (s, c) => `File ${s.mb} MB takes ${f(c.total, 2)} s. Use ≥ 100 MB and raise bandwidth until ≤ 5.0 s.`
    ),
    predict: Q(
      'To transfer a 50 MB file at 100 Mbps, how many Megabits are sent?',
      ['400 Megabits (8 bits per byte)', '50 Megabits', '5 Megabits'],
      0,
      '1 Byte = 8 bits.'
    ),
    quiz: [
      Q('Online gamers care most about low latency (ping) because…', ['Latency controls reaction delay, even for tiny packets', 'Games download movies every frame', 'Bits weigh less'], 0, 'Latency is round-trip travel time.'),
      Q('Bandwidth is like highway…', ['Number of lanes (capacity per second)', 'Speed limit only', 'Fuel price'], 0, 'More lanes let more data arrive simultaneously.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0 : k.p;
      const latFrac = c.latSec / Math.max(0.01, c.total);
      const xferProg = p <= latFrac ? 0 : (p - latFrac) / Math.max(0.001, 1 - latFrac);
      // Server -> Client pipe
      x.fillStyle = k.gr;
      x.fillRect(100, 148, 440, 26);
      x.fillStyle = k.ac;
      x.fillRect(100, 148, 440 * xferProg, 26);
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(100, 148, 440, 26);

      T(x, 'Server', 65, 166, k.ink, 14, 'center', 'bold ');
      T(x, 'Your PC', 580, 166, k.ink, 14, 'center', 'bold ');
      T(x, k.t0 == null ? 'Ready to download' : p < latFrac ? 'Waiting on ping handshake…' : `Downloading ${f(xferProg * s.mb, 1)} / ${s.mb} MB`, 320, 120, k.ink, 16, 'center', 'bold ');
      T(x, `Total: ${f(c.total, 2)} s (${s.mbps} Mbps · ${s.ping} ms ping)`, 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },
];
