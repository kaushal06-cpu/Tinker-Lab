import type { SimDef } from '../types/sim';
import { P, T, arrow, captionBanner, f, fm, stepTag } from '../utils/canvasHelpers';
import { G, Q } from '../utils/simLogic';

export const SIMS_NEW_8: SimDef[] = [
  {
    id: 'urban_heat',
    topic: 'Environment',
    lvl: 'Beginner',
    name: 'Urban heat island cooling',
    blurb: 'Replace dark asphalt roofs with shade trees & cool coatings to slash neighborhood heatwaves.',
    btn: 'Measure city heat',
    dur: 2.5,
    snd: { w: 'sine', a: 220, b: 360, d: 1.5, n: [330] },
    vars: [
      ['trees', 'Tree canopy cover', 5, 60, 5, 15, '%'],
      ['alb', 'Roof reflectance (albedo)', 10, 75, 5, 15, '%'],
    ],
    calc: (s) => {
      // Baseline hot summer day 30°C + asphalt excess minus cooling
      const tempC = 39.5 - s.trees * 0.08 - s.alb * 0.065;
      return { tempC, saved: 39.5 - tempC };
    },
    formula: (s, c) => `Trees ${s.trees}% + Albedo ${s.alb}% → Street Temp = ${f(c.tempC, 1)}°C (−${f(c.saved, 1)}°C cool!)`,
    main: (c) => ['Surface air temp', c.tempC, '°C'],
    read: (c) => [
      ['Local afternoon temp', `${f(c.tempC, 1)}°C`],
      ['Cooling vs dark city', `−${f(c.saved, 1)}°C`],
    ],
    idea: (s, c) =>
      `Dark tar absorbs ~90% of sunlight and bakes cities hotter than nearby forests. Adding ${s.trees}% shade trees (evaporative cooling) plus ${s.alb}% reflective roofs cools the block by ${f(c.saved, 1)}°C down to ${f(c.tempC, 1)}°C.`,
    goal: G(
      'Cool the city block below 32.0°C using green canopy & reflective roofs.',
      ['Plant shade trees and brighten roofs.', 'Press Measure city heat.'],
      ['Try 50% trees + 60% albedo → ~31.6°C.'],
      (_s, c) => c.tempC <= 32.0,
      (_s, c) => `Block is ${f(c.tempC, 1)}°C. Add more trees/albedo to cool ≤ 32.0°C.`
    ),
    predict: Q(
      'Two main tools cities use to fight urban heat islands are…',
      ['Shade trees (transpiration) + bright reflective roofs', 'Painting roads black + cutting parks', 'Adding gas heaters'],
      0,
      'Shade blocks light and bright albedo bounces energy back to space.'
    ),
    quiz: [
      Q('Trees cool streets by shading pavement AND…', ['Evaporating water vapor from leaves (evapotranspiration)', 'Pulling gravity downward', 'Burning oxygen'], 0, 'Evaporation absorbs latent heat just like sweat.'),
      Q('Dark asphalt can get how much hotter than shaded grass under noon sun?', ['15–25°C hotter', '0.1°C', 'Always colder'], 0, 'Low albedo traps solar energy.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const curTemp = 39.5 - c.saved * p;
      x.fillStyle = curTemp > 34 ? '#fecaca' : curTemp > 32 ? '#fef3c7' : '#dcfce7';
      x.fillRect(40, 48, 480, 240);
      // Road/roof with reflective brightness
      const grey = Math.round(60 + (s.alb / 80) * 170);
      x.fillStyle = `rgb(${grey},${grey},${grey})`;
      x.fillRect(40, 224, 480, 64);

      // Animated sun beams bouncing off roof based on albedo
      const nRays = 4;
      for (let r = 0; r < nRays; r++) {
        const rx = 95 + r * 95;
        arrow(x, rx - 24, 62, rx, 220, '#f59e0b', 2);
        if (s.alb >= 25) {
          const bounceFrac = (s.alb / 75) * (0.4 + 0.6 * p);
          arrow(x, rx, 220, rx + 26 * bounceFrac, 220 - 110 * bounceFrac, '#38bdf8', 2.5);
        }
      }

      // Trees & rising evaporative cooling mist
      const nTrees = Math.round(s.trees / 7);
      for (let i = 0; i < nTrees; i++) {
        const tx = 78 + i * 50;
        x.fillStyle = '#78350f';
        x.fillRect(tx - 4, 188, 8, 36);
        x.fillStyle = '#16a34a';
        x.beginPath();
        x.arc(tx, 175, 20, 0, 2 * P);
        x.fill();
        if (k.t0 != null) {
          const mistY = 152 - ((k.runClock * 42 + i * 19) % 46);
          x.fillStyle = '#0ea5e966';
          x.beginPath();
          x.arc(tx, mistY, 4, 0, 2 * P);
          x.fill();
        }
      }

      // Live street thermometer on right
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.fillRect(546, 62, 34, 206);
      x.strokeRect(546, 62, 34, 206);
      const thermH = Math.max(20, ((curTemp - 25) / 18) * 190);
      x.fillStyle = curTemp <= 32 ? k.ok : k.no;
      x.fillRect(552, 264 - thermH, 22, thermH);
      T(x, `${f(curTemp, 1)}°C`, 280, 118, curTemp <= 32 ? k.ok : k.no, 40, 'center', 'bold ');
      captionBanner(x, k, `Cooled by −${f(c.saved * p, 1)}°C using ${s.trees}% canopy & ${s.alb}% reflective roofs!`, 312);
    },
  },

  {
    id: 'pwm_dimmer',
    topic: 'Technology',
    lvl: 'Beginner',
    name: 'PWM LED dimmer (Duty cycle)',
    blurb: 'Blink an LED fully ON and OFF hundreds of times a second—adjust duty cycle % to dim brightness smoothly!',
    btn: 'Pulse LED wave',
    dur: 3,
    snd: { w: 'square', a: 300, b: 600, d: 1.5, n: [523] },
    vars: [['duty', 'Duty cycle ON %', 0, 100, 10, 40, '%']],
    calc: (s) => ({ avgV: 5 * (s.duty / 100), power: (s.duty / 100) * 100, duty: s.duty }),
    formula: (s, c) => `5 V × ${s.duty}% ON = ${f(c.avgV, 2)} V average power`,
    main: (c) => ['Average voltage', c.avgV, 'V'],
    read: (c) => [
      ['ON-time fraction', `${c.duty}%`],
      ['Effective average V', `${f(c.avgV, 2)} V (${c.power}%)`],
    ],
    idea: (s, c) =>
      `Microcontrollers cannot output analog half-voltages easily, so they flicker 5 V ON for ${s.duty}% of each millisecond and OFF for ${100 - s.duty}%! Your eyes blend the pulses into smooth ${s.duty}% brightness (${f(c.avgV, 2)} V average).`,
    goal: G(
      'Dim the LED to an exact 3.00 V average output (60% power).',
      ['Adjust the Duty cycle slider.', 'Press Pulse LED wave to inspect the square pulses.'],
      ['5 V × 0.60 = 3.00 V. Set duty cycle to 60%.'],
      (s) => s.duty === 60,
      (s) => `Duty cycle is ${s.duty}%. Set to 60% for 3.00 V average.`
    ),
    predict: Q(
      'A 5 V microcontroller pin running PWM at 20% duty cycle delivers an average voltage of…',
      ['1.0 V', '4.0 V', '5.0 V'],
      0,
      '0.20 × 5 V = 1.0 V.'
    ),
    quiz: [
      Q('Why don’t phone screens or LED bulbs visibly flicker under 500 Hz PWM?', ['Human vision blurs pulses faster than ~60 Hz (persistence of vision)', 'LEDs never turn off', 'Electricity flows slowly'], 0, 'High frequency blends pulses into steady brightness.'),
      Q('PWM is also the secret behind controlling…', ['Electric motor speed & drone propellers cleanly without wasting heat', 'Static compass needles', 'Glass transparency'], 0, 'Switching transistors stay cool compared to hot resistive dimmers.'),
    ],
    draw(x, s, c, k) {
      // LED bulb glowing proportional to duty
      x.save();
      x.fillStyle = k.am;
      x.globalAlpha = 0.1 + 0.9 * (s.duty / 100);
      x.shadowColor = k.am;
      x.shadowBlur = 35 * (s.duty / 100);
      x.beginPath();
      x.arc(135, 165, 52, 0, 2 * P);
      x.fill();
      x.restore();
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.arc(135, 165, 52, 0, 2 * P);
      x.stroke();
      T(x, `${s.duty}% bright`, 135, 245, k.ink, 16, 'center', 'bold ');

      // PWM Square Wave Graph
      const bx = 250;
      const bw = 340;
      const onW = 85 * (s.duty / 100);
      const shift = k.active ? (k.runClock * 70) % 85 : 0;
      x.strokeStyle = k.ac;
      x.lineWidth = 3.5;
      x.beginPath();
      for (let i = -1; i < 5; i++) {
        const sx = bx + i * 85 - shift;
        const x0 = Math.max(bx, sx);
        const x1 = Math.min(bx + bw, sx + onW);
        const x2 = Math.min(bx + bw, sx + 85);
        if (x1 > x0) {
          x.moveTo(x0, 200);
          x.lineTo(x0, 96);
          x.lineTo(x1, 96);
          x.lineTo(x1, 200);
        }
        if (x2 > Math.max(x0, x1)) {
          x.moveTo(Math.max(x0, x1), 200);
          x.lineTo(x2, 200);
        }
      }
      x.stroke();
      // Dashed Average voltage line
      const avgY = 200 - (s.duty / 100) * 104;
      x.setLineDash([6, 4]);
      x.strokeStyle = k.ok;
      x.beginPath();
      x.moveTo(bx, avgY);
      x.lineTo(bx + bw, avgY);
      x.stroke();
      x.setLineDash([]);
      T(x, `Avg: ${f(c.avgV, 2)} V`, bx + bw, avgY - 8, k.ok, 13, 'right', 'bold ');
      captionBanner(x, k, `Pulse width = ${s.duty}% ON → eyes & motors average it to smooth ${f(c.avgV, 2)} V!`, 312);
    },
  },

  {
    id: 'raid_storage',
    topic: 'Technology',
    lvl: 'Intermediate',
    name: 'RAID drive redundancy',
    blurb: 'Combine four 2 TB drives into RAID 0, RAID 1, or RAID 5 and test what happens when one drive suddenly fails!',
    btn: 'Simulate 1 drive failure',
    dur: 3,
    snd: { w: 'square', a: 220, b: 360, d: 1.5, n: [330] },
    vars: [['mode', 'RAID level (0, 1, or 5)', 0, 2, 1, 2, '']],
    calc: (s) => {
      // mode 0 -> RAID 0 (8TB, 0 fault), mode 1 -> RAID 1 (4TB, survives), mode 2 -> RAID 5 (6TB, survives)
      const names = ['RAID 0 (Stripe)', 'RAID 1 (Mirror)', 'RAID 5 (Parity)'];
      const capTB = [8, 4, 6][s.mode];
      const survives = s.mode > 0;
      return { name: names[s.mode], capTB, survives };
    },
    formula: (_s, c) => `${c.name}: 4×2TB = ${c.capTB} TB usable · 1-drive crash → ${c.survives ? 'Data SAFE!' : 'ALL DATA LOST!'}`,
    main: (c) => ['Usable storage', c.capTB, 'TB'],
    read: (c) => [
      ['Configuration', c.name],
      ['Usable capacity (4×2TB)', `${c.capTB} TB`],
      ['Survives 1 failed drive?', c.survives ? 'YES — stays online ✓' : 'NO — total data loss!'],
    ],
    idea: (_s, c) =>
      `Servers guard against failing hard drives with RAID. RAID 0 uses all 8 TB for pure speed (zero backup); RAID 1 mirrors pairs (4 TB safe); RAID 5 spreads XOR parity across drives giving 6 TB usable while still surviving any single drive failure!`,
    goal: G(
      'Maximize usable capacity (≥ 6 TB) while still surviving a dead hard drive.',
      ['Pick the RAID level balancing space and parity safety.', 'Press Simulate 1 drive failure.'],
      ['Try mode 2 = RAID 5 (Parity): 6 TB usable AND fault-tolerant!'],
      (_s, c) => c.capTB >= 6 && c.survives,
      (_s, c) => `${c.name}: ${c.capTB} TB, survives=${c.survives}. Need ≥ 6 TB AND safe on 1 drive failure.`
    ),
    predict: Q(
      'With 4 × 2 TB drives in RAID 5 (1 drive worth of parity), how much usable storage do you get?',
      ['6 TB (N − 1 drives)', '8 TB', '2 TB'],
      0,
      'One drive capacity is dedicated to XOR parity recovery.'
    ),
    quiz: [
      Q('Which RAID level loses ALL data if a single drive dies?', ['RAID 0 (pure striping)', 'RAID 1', 'RAID 5'], 0, 'RAID 0 trades all redundancy for maximum space/speed.'),
      Q('How can RAID 5 rebuild a missing drive’s data from the surviving 3 drives?', ['XOR parity math (D1 ⊕ D2 ⊕ D3 = P)', 'Guessing random letters', 'Downloading from Mars'], 0, 'Missing bits are recovered cleanly by XORing remaining drives.'),
    ],
    draw(x, s, c, k) {
      const crashed = k.t0 != null && k.p > 0.35;
      const roles = [
        ['Stripe A', 'Stripe B', 'Stripe C', 'Stripe D'],
        ['Data 1', 'Mirror 1', 'Data 2', 'Mirror 2'],
        ['Data A', 'Data B', 'Data C', 'Parity P'],
      ][s.mode];
      T(x, `${c.name} — Usable: ${c.capTB} TB`, 24, 34, k.ink, 18, 'left', 'bold ');
      for (let i = 0; i < 4; i++) {
        const dead = crashed && i === 1;
        const bx = 56 + i * 138;
        x.fillStyle = dead ? k.no : i === 3 && s.mode === 2 ? k.am : k.ac;
        x.fillRect(bx, 88, 114, 148);
        x.strokeStyle = k.ink;
        x.lineWidth = 3;
        x.strokeRect(bx, 88, 114, 148);
        T(x, `Drive ${i + 1}`, bx + 57, 122, '#fff', 15, 'center', 'bold ');
        T(x, '2 TB', bx + 57, 146, '#fff', 13, 'center');
        T(x, dead ? 'FAILED ✕' : roles[i], bx + 57, 198, '#fff', 14, 'center', 'bold ');
      }
      captionBanner(
        x,
        k,
        !crashed
          ? `4×2TB drives running cleanly (${c.capTB} TB usable). Press Simulate 1 drive failure!`
          : c.survives
          ? `${c.name} survived Drive 2 crashing! Parity/mirror keeps 100% of files safe.`
          : 'RAID 0 has NO backup — crashing 1 drive breaks every striped file!',
        312,
        crashed ? (c.survives ? k.ok : k.no) : k.ink
      );
    },
  },

  {
    id: 'river_meander',
    topic: 'Geography',
    lvl: 'Beginner',
    name: 'How rivers carve meanders',
    blurb: 'Watch fast outer bends erode soil while slow inner bends drop sand—turning gentle curves into dramatic oxbow loops!',
    btn: 'Flow 500 years',
    dur: 3.5,
    snd: { w: 'sine', a: 160, b: 260, d: 2, n: [294] },
    vars: [['flow', 'River current speed', 0.5, 3.0, 0.5, 1.5, 'm/s']],
    calc: (s) => {
      const bendAmp = 24 + s.flow * 30;
      const oxbow = s.flow >= 2.5;
      return { bendAmp, oxbow };
    },
    formula: (s, c) => `Current ${s.flow} m/s → Bend swing ±${f(c.bendAmp, 0)} m (${c.oxbow ? 'Oxbow neck risk!' : 'Gentle meander'})`,
    main: (c) => ['Bend swing', c.bendAmp, 'm'],
    read: (c) => [
      ['Outer-bank speed', 'Fast → Erosion'],
      ['Inner-bank speed', 'Slow → Sandbar'],
      ['Stage', c.oxbow ? 'Extreme bend (Oxbow forming!)' : 'Winding meander'],
    ],
    idea: (s, c) =>
      `Even a tiny curve forces water faster around the outside bank (eroding soil away) and slower along the inside bank (dropping sandbars). Over centuries at ${s.flow} m/s, loops grow wider (${f(c.bendAmp, 0)} m) until flooded necks pinch off into oxbow lakes!`,
    goal: G(
      'Grow loops wide enough to trigger oxbow neck formation (swing ≥ 95 m).',
      ['Boost river current speed.', 'Press Flow 500 years.'],
      ['Set river current speed ≥ 2.5 m/s.'],
      (_s, c) => c.oxbow,
      (_s, c) => `Bend swing is ${f(c.bendAmp, 0)} m. Raise speed to ≥ 2.5 m/s.`
    ),
    predict: Q(
      'On a winding river bend, where does erosion cut away the bank fastest?',
      ['On the outside curve where water rushes fastest', 'On the inside curve', 'Straight up into the sky'],
      0,
      'Higher outer velocity scours soil away.'
    ),
    quiz: [
      Q('Sandbars and muddy beaches naturally build up on the…', ['Slow inside curve (deposition)', 'Fast outside cliff', 'Waterfalls only'], 0, 'Slow water drops heavy sand grains.'),
      Q('When a giant river loop floods straight across its narrow neck, the stranded C-shaped bend becomes an…', ['Oxbow lake', 'Volcanic crater', 'Coral reef'], 0, 'Cut-off river bends form serene U-shaped oxbow lakes.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const amp = 18 + (c.bendAmp - 18) * p;
      x.fillStyle = '#dcfce7';
      x.fillRect(30, 48, 580, 240);
      // Meandering blue river ribbon
      x.strokeStyle = '#38bdf8';
      x.lineWidth = 34;
      x.lineCap = 'round';
      x.beginPath();
      for (let u = 0; u <= 560; u += 6) {
        const ry = 170 + amp * Math.sin((u / 560) * 3 * P);
        if (u === 0) x.moveTo(40 + u, ry);
        else x.lineTo(40 + u, ry);
      }
      x.stroke();
      T(x, 'Fast outside = ERODES', 210, 68, k.no, 12.5, 'center', 'bold ');
      T(x, 'Slow inside = SANDBAR', 410, 272, k.am, 12.5, 'center', 'bold ');
      stepTag(x, k, 1, `Speed: ${s.flow} m/s`, 42, 56, k.ac);
      captionBanner(x, k, 'Outside erodes + inside deposits = gentle bends amplify themselves over centuries!', 312);
    },
  },

  {
    id: 'glacier_budget',
    topic: 'Geography',
    lvl: 'Intermediate',
    name: 'Glacier mass balance',
    blurb: 'Compare winter snow buildup against summer warming melt to see a glacier advance or retreat uphill.',
    btn: 'Run 10 years',
    dur: 3,
    snd: { w: 'sine', a: 180, b: 280, d: 2, n: [262] },
    vars: [
      ['snow', 'Winter snowfall gain', 0.5, 4.0, 0.5, 2.0, 'm/yr'],
      ['melt', 'Summer heat melt', 0.5, 5.0, 0.5, 2.5, 'm/yr'],
    ],
    calc: (s) => {
      const net = s.snow - s.melt;
      const status = net > 0.1 ? 'Advancing downward' : net < -0.1 ? 'Retreating uphill!' : 'Balanced steady state';
      return { net, status };
    },
    formula: (s, c) => `Net budget = ${s.snow} − ${s.melt} = ${c.net >= 0 ? '+' : ''}${f(c.net, 1)} m/yr (${c.status})`,
    main: (c) => ['Net mass change', c.net, 'm/yr'],
    read: (c) => [
      ['Annual net thickness', `${c.net >= 0 ? '+' : ''}${f(c.net, 1)} m/yr`],
      ['Glacier terminus', c.status],
    ],
    idea: (s, c) =>
      `A glacier acts like a bank account of ice: snowfall (${s.snow} m/yr) deposits ice at the top while summer melting (${s.melt} m/yr) spends it below. Net ${c.net >= 0 ? '+' : ''}${f(c.net, 1)} m/yr makes the ice snout ${c.status.toLowerCase()}.`,
    goal: G(
      'Hold the glacier in exact equilibrium (0.0 m/yr net change).',
      ['Match winter snowfall to summer melt.', 'Press Run 10 years.'],
      ['Set snowfall = summer melt (e.g. 2.5 and 2.5 m/yr).'],
      (_s, c) => Math.abs(c.net) < 0.05,
      (_s, c) => `Net change is ${f(c.net, 1)} m/yr. Match snowfall equal to melt.`
    ),
    predict: Q(
      'When a glacier is "retreating", which way does the ice INSIDE the glacier actually flow?',
      ['Still flows downhill under gravity, just melting back faster than it arrives', 'Flows uphill backward', 'Stops frozen still'],
      0,
      'Ice always creeps downhill; retreat simply means the melting snout moves back.'
    ),
    quiz: [
      Q('Glacier mass loss worldwide contributes directly to…', ['Global sea-level rise and shrinking summer river water', 'New volcanoes erupting', 'Faster Earth spin'], 0, 'Land ice melting flows into the oceans.'),
      Q('Fresh bright snow protects glaciers from sun melt mainly because of high…', ['Albedo (reflectivity)', 'Density', 'Magnetism'], 0, 'White snow bounces sunlight while dark dirty ice absorbs heat.'),
    ],
    draw(x, _s, c, k) {
      const p = k.t0 == null ? 0 : k.p;
      // Mountain slope
      x.fillStyle = '#64748b';
      x.beginPath();
      x.moveTo(40, 60);
      x.lineTo(580, 280);
      x.lineTo(40, 280);
      x.closePath();
      x.fill();

      // Ice tongue sliding/shrinking
      const snoutFrac = Math.max(0.25, Math.min(0.95, 0.62 + (c.net / 5) * 0.3 * p));
      x.fillStyle = '#e0f2fe';
      x.strokeStyle = '#0284c7';
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(40, 44);
      x.lineTo(40 + 500 * snoutFrac, 44 + 210 * snoutFrac);
      x.lineTo(40 + 480 * snoutFrac, 60 + 210 * snoutFrac);
      x.lineTo(40, 62);
      x.closePath();
      x.fill();
      x.stroke();
      T(x, c.status, 370, 82, c.net < -0.1 ? k.no : k.ok, 18, 'left', 'bold ');
      captionBanner(x, k, `Snow − Melt = ${c.net >= 0 ? '+' : ''}${f(c.net, 1)} m/yr · Even retreating ice creeps downhill!`, 312);
    },
  },

  {
    id: 'hydration_bal',
    topic: 'Nutrition',
    lvl: 'Beginner',
    name: 'Hydration & sweat balance',
    blurb: 'Match fluid intake against exercise sweat loss to avoid cognitive & athletic dehydration drops.',
    btn: 'Track 90-min session',
    dur: 2.5,
    snd: { w: 'sine', a: 280, b: 420, d: 1.5, n: [392] },
    vars: [
      ['sweat', 'Sweat rate', 0.4, 2.0, 0.2, 1.2, 'L/hr'],
      ['drink', 'Water drunk', 0.0, 2.0, 0.2, 0.4, 'L/hr'],
    ],
    calc: (s) => {
      const deficitPct = Math.max(0, ((s.sweat - s.drink) * 1.5) / 70 * 100); // 70 kg athlete over 1.5h
      const perfDrop = Math.min(25, deficitPct * 4.5);
      return { deficitPct, perfDrop, hydrated: deficitPct < 1.5 };
    },
    formula: (s, c) => `Net loss = (${s.sweat}−${s.drink})×1.5h → −${f(c.deficitPct, 1)}% body weight (${f(c.perfDrop, 0)}% perf drop)`,
    main: (c) => ['Body water deficit', c.deficitPct, '%'],
    read: (c) => [
      ['Body mass lost', `${f(c.deficitPct, 2)}%`],
      ['Endurance drop', `−${f(c.perfDrop, 0)}%`],
      ['Status', c.hydrated ? 'Well hydrated ✓' : 'Dehydrated (>1.5% loss)'],
    ],
    idea: (s, c) =>
      `Losing just 2% of body weight in sweat reduces blood plasma volume and impairs focus and stamina by ~${f(c.perfDrop, 0)}%. Drinking ${s.drink} L/hr against ${s.sweat} L/hr sweat limits deficit to ${f(c.deficitPct, 1)}%.`,
    goal: G(
      'Keep hydration deficit strictly under 1.0% during a heavy 1.4 L/hr sweat session.',
      ['Set sweat rate to 1.4 L/hr.', 'Increase water intake until deficit < 1.0%.', 'Press Track 90-min session.'],
      ['Set water drunk ≥ 1.0 L/hr.'],
      (s, c) => s.sweat >= 1.4 && c.deficitPct < 1.0,
      (_s, c) => `Deficit is ${f(c.deficitPct, 2)}%. Sip more water to keep deficit < 1.0% at 1.4 L/hr sweat.`
    ),
    predict: Q(
      'How small of a sweat dehydration loss already starts noticeably hurting endurance & focus?',
      ['Just ~2% of body weight', '30% of body weight', '75% of body weight'],
      0,
      'Blood thickens slightly at 2% fluid loss, making the heart beat faster.'
    ),
    quiz: [
      Q('Sweat cools your body mainly by…', ['Evaporating off the skin and carrying away heat', 'Storing ice in muscles', 'Blocking sunlight'], 0, 'Evaporation absorbs ~2,400 J per gram of sweat.'),
      Q('On long hot workouts, why do sports drinks add small amounts of sodium?', ['To replace salt lost in sweat and speed water absorption', 'To make bottles heavier', 'To stop breathing'], 0, 'Electrolytes prevent cramping and aid intestinal uptake.'),
    ],
    draw(x, _s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const lvl = Math.max(0.25, 1 - (c.deficitPct / 6) * p);
      // Hydration bottle gauge
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(110, 72, 110, 200);
      x.fillStyle = c.hydrated ? k.ac : k.no;
      x.fillRect(110, 272 - 200 * lvl, 110, 200 * lvl);
      T(x, `Deficit: −${f(c.deficitPct * p, 2)}%`, 270, 130, c.hydrated ? k.ok : k.no, 24, 'left', 'bold ');
      T(x, `Endurance penalty: −${f(c.perfDrop * p, 0)}%`, 270, 170, k.ink, 16, 'left', 'bold ');
      captionBanner(x, k, 'Even 2% dehydration drops blood volume and cuts physical & mental stamina!', 312);
    },
  },

  {
    id: 'color_harmony',
    topic: 'Art & Design',
    lvl: 'Beginner',
    name: 'Color wheel & palette harmony',
    blurb: 'Rotate your base hue and switch between Complementary, Triadic, and Analogous color schemes.',
    btn: 'Preview swatch triad',
    dur: 2.5,
    snd: { w: 'sine', a: 440, b: 554, d: 1.5, n: [523, 659] },
    vars: [
      ['hue', 'Base hue angle', 0, 345, 15, 30, '°'],
      ['scheme', 'Harmony (0=Analog, 1=Triad, 2=Comp)', 0, 2, 1, 1, ''],
    ],
    calc: (s) => {
      const offsets = s.scheme === 0 ? [0, 30, -30] : s.scheme === 1 ? [0, 120, 240] : [0, 180, 180];
      const names = ['Analogous (±30°)', 'Triadic (120°)', 'Complementary (180°)'];
      const hues = offsets.map((o) => ((s.hue + o) % 360 + 360) % 360);
      return { name: names[s.scheme], hues, hue: s.hue };
    },
    formula: (_s, c) => `${c.name} → Hues: ${c.hues.map((h: number) => h + '°').join(', ')}`,
    main: (c) => ['Base hue', c.hue, '°'],
    read: (c) => [
      ['Color rule', c.name],
      ['Palette angles', c.hues.map((h: number) => `${h}°`).join(' · ')],
    ],
    idea: (_s, c) =>
      `Designers pick cohesive palettes geometrically on the 360° hue wheel! ${c.name} locks exact spacing (${c.hues.join('°, ')}°) so colors balance contrast and mood effortlessly.`,
    goal: G(
      'Build a vivid Triadic palette starting from hue 180° (Cyan, Magenta-Red, Yellow-Green).',
      ['Set Base hue to 180°.', 'Select scheme 1 (Triadic).', 'Press Preview swatch triad.'],
      ['180° + 120° = 300° and 60°.'],
      (s) => s.hue === 180 && s.scheme === 1,
      (s) => `Hue=${s.hue}°, scheme=${s.scheme}. Try Hue 180° with Triadic (1).`
    ),
    predict: Q(
      'Two colors sitting 180° directly across the color wheel (like blue & orange) are called…',
      ['Complementary colors (maximum contrast)', 'Monochrome grays', 'Analogous neighbors'],
      0,
      '180° opposites create strongest visual pop.'
    ),
    quiz: [
      Q('Analogous color schemes (±30° neighbors like teal, blue, indigo) create…', ['Calm, unified harmony', 'Harsh neon clash', 'Only black and white'], 0, 'Close neighbors share underlying pigment wavelengths.'),
      Q('Movie posters often pair orange skin tones with teal shadows because…', ['Blue-teal and orange sit 180° opposite as complements', 'Cameras only shoot two colors', 'Green paint is banned'], 0, 'Warm vs cool complements pop subjects off backgrounds.'),
    ],
    draw(x, _s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const cx = 195;
      const cy = 165;
      const r = 92;
      for (let a = 0; a < 360; a += 6) {
        x.fillStyle = `hsl(${a}, 80%, 55%)`;
        x.beginPath();
        x.moveTo(cx, cy);
        x.arc(cx, cy, r, ((a - 90) * P) / 180, ((a - 83) * P) / 180);
        x.closePath();
        x.fill();
      }
      x.fillStyle = k.sf;
      x.beginPath();
      x.arc(cx, cy, 38, 0, 2 * P);
      x.fill();

      // Animated rotating reticle arms + sliding swatch cards
      c.hues.forEach((h: number, i: number) => {
        const animH = h * p;
        const rad = ((animH - 90) * P) / 180;
        const px = cx + 70 * Math.cos(rad);
        const py = cy + 70 * Math.sin(rad);
        x.strokeStyle = '#0f172a';
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(cx, cy);
        x.lineTo(px, py);
        x.stroke();
        x.fillStyle = '#fff';
        x.strokeStyle = '#000';
        x.lineWidth = 3;
        x.beginPath();
        x.arc(px, py, 9, 0, 2 * P);
        x.fill();
        x.stroke();

        // Swatches sliding in on right
        const swW = Math.max(40, 225 * Math.min(1, p * 1.4 - i * 0.12));
        x.fillStyle = `hsl(${Math.round(animH)}, 80%, 52%)`;
        x.fillRect(345, 68 + i * 68, swW, 52);
        x.strokeStyle = k.ink;
        x.lineWidth = 2;
        x.strokeRect(345, 68 + i * 68, swW, 52);
        if (swW > 110) T(x, `Hue ${Math.round(animH)}°`, 345 + swW / 2, 99 + i * 68, '#fff', 15, 'center', 'bold ');
      });
      captionBanner(x, k, `${c.name}: clean geometric angles lock instant visual harmony!`, 312);
    },
  },

  {
    id: 'golden_comp',
    topic: 'Art & Design',
    lvl: 'Beginner',
    name: 'Rule of thirds vs center framing',
    blurb: 'Move a subject between dead-center and the 1/3 power intersections used by photographers and painters.',
    btn: 'Evaluate framing',
    dur: 2,
    snd: { w: 'sine', a: 392, b: 523, d: 1.5, n: [440] },
    vars: [
      ['px', 'Subject horizontal %', 10, 90, 5, 50, '%'],
      ['py', 'Subject vertical %', 15, 85, 5, 50, '%'],
    ],
    calc: (s) => {
      const powerPts: Array<[number, number]> = [[33.3, 33.3], [66.7, 33.3], [33.3, 66.7], [66.7, 66.7]];
      const minDist = Math.min(...powerPts.map(([tx, ty]) => Math.hypot(s.px - tx, s.py - ty)));
      const score = Math.max(0, Math.round(100 - minDist * 2.5));
      return { minDist, score, onPower: minDist <= 8 };
    },
    formula: (s, c) => `Position (${s.px}%, ${s.py}%) → Thirds harmony = ${c.score}/100`,
    main: (c) => ['Composition score', c.score, '/100'],
    read: (c) => [
      ['Rule-of-thirds score', `${c.score} / 100`],
      ['Placement', c.onPower ? 'On power intersection ✓' : 'Off power point'],
    ],
    idea: (_s, c) =>
      `Dead-center subjects (50%, 50%) often feel static. Placing key focal points near the 33% or 67% grid intersections creates natural eye flow and breathing space across the frame (score: ${c.score}/100).`,
    goal: G(
      'Place the subject squarely onto a Rule-of-Thirds intersection (score ≥ 90/100).',
      ['Move subject to ~33% or 67% horizontally and vertically.', 'Press Evaluate framing.'],
      ['Try X = 35% (or 65%) and Y = 35% (or 65%).'],
      (_s, c) => c.score >= 90,
      (_s, c) => `Score is ${c.score}/100. Move toward 33% or 67% grid intersections.`
    ),
    predict: Q(
      'Why do cinematographers avoid gluing a walking character’s nose to the edge of the screen?',
      ['They leave "lead room" in the empty 2/3 space ahead for movement', 'Lenses blur the center', 'Batteries drain faster on edges'],
      0,
      'Negative space in front of gaze feels balanced and natural.'
    ),
    quiz: [
      Q('The 4 intersections of a 3×3 camera viewfinder grid sit at…', ['33% and 67% horizontally & vertically', '10% and 90%', '50% and 50%'], 0, 'Dividing width and height into thirds.'),
      Q('The Golden Ratio (~1.618) sits close to 38%/62%, very similar in spirit to…', ['Rule of thirds', '50/50 symmetry', 'Random cropping'], 0, 'Both avoid flat dead-center stiffness.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const fx = 90;
      const fy = 44;
      const fw = 460;
      const fh = 248;
      x.fillStyle = k.sf;
      x.fillRect(fx, fy, fw, fh);
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(fx, fy, fw, fh);

      // 3x3 grid lines sweeping onto viewfinder
      x.strokeStyle = k.mu;
      x.setLineDash([5, 5]);
      x.lineWidth = 1.5;
      [1 / 3, 2 / 3].forEach((t) => {
        x.beginPath();
        x.moveTo(fx + fw * t, fy);
        x.lineTo(fx + fw * t, fy + fh * p);
        x.moveTo(fx, fy + fh * t);
        x.lineTo(fx + fw * p, fy + fh * t);
        x.stroke();
      });
      x.setLineDash([]);

      // Sailboat gliding from center (50,50) to selected (px,py)
      const curPx = 50 + (s.px - 50) * p;
      const curPy = 50 + (s.py - 50) * p;
      const sx = fx + (curPx / 100) * fw;
      const sy = fy + (curPy / 100) * fh;
      x.strokeStyle = c.onPower ? k.ok : k.am;
      x.lineWidth = 2;
      x.beginPath();
      x.arc(sx, sy, 28 + (1 - p) * 14, 0, 2 * P);
      x.stroke();
      x.fillStyle = c.onPower ? k.ok : k.am;
      x.beginPath();
      x.arc(sx, sy, 22, 0, 2 * P);
      x.fill();
      T(x, '⛵', sx, sy + 9, '#fff', 24, 'center');
      captionBanner(x, k, `Thirds harmony: ${c.score}/100 — landing near the 33%/67% crossings balances space!`, 312);
    },
  },

  {
    id: 'stroop_effect',
    topic: 'Brain & Mind',
    lvl: 'Beginner',
    name: 'Stroop cognitive interference',
    blurb: 'See why your brain reads written color words automatically—slowing you down when ink color clashes with text!',
    btn: 'Run Stroop trial',
    dur: 3,
    snd: { w: 'triangle', a: 330, b: 440, d: 1.5, n: [392] },
    vars: [['clash', 'Color–word conflict (0=Match, 1=Clash)', 0, 1, 1, 1, '']],
    calc: (s) => {
      const rtMs = s.clash ? 840 : 480;
      const errPct = s.clash ? 11 : 1;
      return { rtMs, errPct, extraMs: rtMs - 480 };
    },
    formula: (s, c) => `${s.clash ? 'Incongruent CLASH' : 'Congruent MATCH'} → Reaction ≈ ${c.rtMs} ms`,
    main: (c) => ['Reaction time', c.rtMs, 'ms'],
    read: (c) => [
      ['Naming ink speed', `${c.rtMs} ms`],
      ['Stroop slowdown', `+${c.extraMs} ms`],
      ['Error rate', `${c.errPct}%`],
    ],
    idea: (s, c) =>
      `Fluent readers process word meanings automatically without even trying! When the word "BLUE" is printed in RED ink, your brain’s language circuit fights its color-naming circuit—adding ~${c.extraMs} ms delay (${c.rtMs} ms total; vs ${s.clash ? '480 ms matched' : '840 ms clashed'}).`,
    goal: G(
      'Contrast congruent speed against conflict delay by observing the 840 ms Stroop interference.',
      ['Set conflict to 1 (Clash).', 'Press Run Stroop trial and try naming the INK color aloud!'],
      ['Conflict = 1 slows naming by +360 ms.'],
      (s) => s.clash === 1,
      () => 'Flip conflict to 1 to trigger Stroop interference.'
    ),
    predict: Q(
      'Which group shows LESS Stroop slowdown when naming ink colors of English color words?',
      ['Very young pre-readers who cannot read words yet', 'Fast adult readers', 'English professors'],
      0,
      'Without automatic word reading, there is no conflict with ink color!'
    ),
    quiz: [
      Q('In the classic Stroop task, reading the WORD "RED" is faster than naming the INK color when…', ['Word meaning and ink color clash', 'Lights are off', 'Letters are tiny'], 0, 'Word reading is highly automated practice.'),
      Q('Which brain region activates hardest to suppress the wrong automatic word answer?', ['Anterior cingulate / prefrontal cortex (executive control)', 'Spinal cord knee reflex', 'Inner ear'], 0, 'Executive attention resolves competing pathways.'),
    ],
    draw(x, s, c, k) {
      const words: Array<[string, string, string]> = s.clash
        ? [['BLUE', '#dc2626', 'say RED'], ['GREEN', '#2563eb', 'say BLUE'], ['RED', '#16a34a', 'say GREEN']]
        : [['RED', '#dc2626', 'say RED'], ['BLUE', '#2563eb', 'say BLUE'], ['GREEN', '#16a34a', 'say GREEN']];
      const activeIdx = k.t0 == null ? 0 : Math.min(2, Math.floor(k.p * 3));
      words.forEach(([txt, col, say], i) => {
        const bx = 54 + i * 184;
        x.fillStyle = i === activeIdx && k.t0 != null ? '#fef9c3' : k.sf;
        x.fillRect(bx, 74, 164, 150);
        x.strokeStyle = i === activeIdx ? k.ac : k.ln;
        x.lineWidth = i === activeIdx ? 4 : 2;
        x.strokeRect(bx, 74, 164, 150);
        T(x, txt, bx + 82, 150, col, 32, 'center', 'bold ');
        T(x, say, bx + 82, 196, k.mu, 13, 'center', 'bold ');
        if (i === activeIdx && k.t0 != null) {
          x.fillStyle = s.clash ? k.no : k.ok;
          x.fillRect(bx, 220, Math.max(8, ((k.p * 3) % 1) * 164), 4);
        }
      });
      T(x, `Average ink-naming speed: ${c.rtMs} ms`, 320, 48, s.clash ? k.no : k.ok, 18, 'center', 'bold ');
      captionBanner(x, k, s.clash ? 'Brain reads word automatically (+360 ms fight to say the INK color!)' : 'Word & ink match cleanly → effortless 480 ms response.', 312);
    },
  },
];
