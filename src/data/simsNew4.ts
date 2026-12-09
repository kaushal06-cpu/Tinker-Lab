import type { SimDef } from '../types/sim';
import { P, T, arrow, f } from '../utils/canvasHelpers';
import { G, Q } from '../utils/simLogic';

export const SIMS_NEW_4: SimDef[] = [
  {
    id: 'rain_shadow',
    topic: 'Geography',
    lvl: 'Beginner',
    name: 'Mountain rain shadow',
    blurb: 'Watch wet ocean air rise over a mountain peak, dump rain on one side, and create a dry desert behind.',
    btn: 'Blow moist wind',
    dur: 3.5,
    snd: { w: 'sine', a: 180, b: 260, d: 2, n: [330] },
    vars: [['peak', 'Mountain height', 500, 4000, 250, 2500, 'm']],
    calc: (s) => {
      const windRain = Math.round(60 + (s.peak / 4000) * 180);
      const leeRain = Math.max(5, Math.round(120 - (s.peak / 4000) * 110));
      return { windRain, leeRain };
    },
    formula: (s, c) => `Height ${s.peak} m → Windward ${c.windRain} cm/yr · Rain shadow ${c.leeRain} cm/yr`,
    main: (c) => ['Shadow rainfall', c.leeRain, 'cm/yr'],
    read: (c) => [
      ['Windward lush side', `${c.windRain} cm/yr`],
      ['Leeward shadow desert', `${c.leeRain} cm/yr`],
    ],
    idea: (s, c) =>
      `Moist ocean air pushed up a ${s.peak} m slope cools and condenses into heavy rain (${c.windRain} cm/yr). Once dry air sinks down the far side, it warms up and creates an arid rain shadow (${c.leeRain} cm/yr).`,
    goal: G(
      'Create an extreme rain-shadow desert getting 25 cm/yr or less of rain.',
      ['Raise the mountain height.', 'Press Blow moist wind to track the clouds.'],
      ['Taller mountains squeeze out more moisture on the upwind slope.', 'Set height ≥ 3500 m.'],
      (_s, c) => c.leeRain <= 25,
      (_s, c) => `Leeward side still gets ${c.leeRain} cm/yr. Raise the peak higher.`
    ),
    predict: Q(
      'On the far (leeward) side of a tall coastal mountain range, the climate is usually…',
      ['Dry and warm (rain shadow)', 'Flooded year-round', 'Frozen ocean'],
      0,
      'Descending dry air suppresses cloud formation.'
    ),
    quiz: [
      Q('Why does rising air cool and drop rain on the windward mountain slope?', ['Expanding air cools and water vapor condenses', 'Mountains suck water downward', 'Clouds freeze permanently'], 0, 'Cool air holds less water vapor.'),
      Q('Examples of rain-shadow deserts include…', ['Death Valley & the Atacama behind coastal peaks', 'The Amazon rainforest', 'Coral reefs'], 0, 'High ranges block ocean moisture.'),
    ],
    draw(x, s, c, k) {
      const hPx = 40 + (s.peak / 4000) * 150;
      const gy = 285;
      // Ocean left, desert right
      x.fillStyle = '#0284c7';
      x.fillRect(20, gy, 150, 20);
      x.fillStyle = c.leeRain <= 40 ? '#fde68a' : '#86efac';
      x.fillRect(420, gy, 200, 20);

      // Mountain triangle
      x.fillStyle = '#78716c';
      x.beginPath();
      x.moveTo(170, gy);
      x.lineTo(310, gy - hPx);
      x.lineTo(440, gy);
      x.closePath();
      x.fill();
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.stroke();

      // Animated cloud parcel
      const u = k.t0 == null ? 0.2 : k.p;
      const cx = 60 + u * 480;
      const cy = cx < 310 ? 225 - Math.max(0, (cx - 140) / 170) * (hPx + 15) : 210 - hPx + ((cx - 310) / 140) * hPx;
      x.fillStyle = cx < 325 ? '#94a3b8' : '#e2e8f0';
      x.beginPath();
      x.arc(cx, cy, 20, 0, 2 * P);
      x.fill();
      if (k.t0 != null && cx > 170 && cx < 320) {
        x.strokeStyle = k.ac;
        x.lineWidth = 2;
        for (let r = -1; r <= 1; r++) {
          x.beginPath();
          x.moveTo(cx + r * 8, cy + 20);
          x.lineTo(cx + r * 8 - 3, cy + 40);
          x.stroke();
        }
      }
      T(x, `Windward: ${c.windRain} cm/yr`, 40, 60, k.ac, 15, 'left', 'bold ');
      T(x, `Shadow: ${c.leeRain} cm/yr`, 450, 60, c.leeRain <= 25 ? k.am : k.ok, 15, 'left', 'bold ');
      T(x, 'Ocean air cools rising up → dumps rain → descends warm & dry.', 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'coriolis',
    topic: 'Geography',
    lvl: 'Intermediate',
    name: 'Coriolis effect & hurricanes',
    blurb: 'Watch straight wind paths curve sideways across a spinning planet—opposite in north and south.',
    btn: 'Launch air parcel',
    dur: 3,
    snd: { w: 'sine', a: 220, b: 360, d: 2, n: [392] },
    vars: [
      ['lat', 'Latitude (−South to +North)', -60, 60, 10, 40, '°'],
      ['spin', 'Planet spin speed', 0, 2, 0.2, 1, '×'],
    ],
    calc: (s) => {
      const defl = s.spin * Math.sin((s.lat * P) / 180) * 55;
      const dir = Math.abs(defl) < 2 ? 'Straight (zero Coriolis at Equator)' : defl > 0 ? 'Deflects RIGHT (North)' : 'Deflects LEFT (South)';
      return { defl, dir };
    },
    formula: (s, c) => `Latitude ${s.lat}° · Spin ${s.spin}× → ${f(c.defl, 1)}° curve (${c.dir})`,
    main: (c) => ['Deflection', c.defl, '°'],
    read: (c) => [
      ['Apparent curve', `${f(Math.abs(c.defl), 1)}°`],
      ['Direction', c.dir],
    ],
    idea: (s, c) =>
      `Earth spins fastest at the equator and slower near the poles. Air moving northward at ${s.lat}° carries extra sideways speed—causing apparent deflection (${c.dir}) that spins cyclones.`,
    goal: G(
      'Demonstrate Southern Hemisphere leftward deflection of at least −25°.',
      ['Slide latitude into the Southern Hemisphere (negative).', 'Keep planet spin at least 1×.', 'Press Launch air parcel.'],
      ['Set latitude to −40° or lower with spin ≥ 1×.'],
      (_s, c) => c.defl <= -25,
      (_s, c) => `Deflection is ${f(c.defl, 1)}°. Slide latitude negative (South) until ≤ −25°.`
    ),
    predict: Q(
      'At the exact Equator (0° latitude), the Coriolis deflection is…',
      ['Zero (cyclones cannot spin up right on 0°)', 'Strongest on Earth', 'Reversed upside down'],
      0,
      'sin(0°) = 0.'
    ),
    quiz: [
      Q('In the Northern Hemisphere, long-range winds deflect toward their…', ['Right (storms spin counter-clockwise)', 'Left', 'Straight up'], 0, 'Rightward deflection around low pressure yields CCW rotation.'),
      Q('Does the Coriolis effect dictate which way a tiny bathroom sink drains?', ['No—pipe shape and water motion dwarf it on small scales', 'Yes, always', 'Only in summer'], 0, 'Coriolis governs weather-scale hundreds of km, not teacups.'),
    ],
    draw(x, s, c, k) {
      const cx = 320;
      const cy = 175;
      const p = k.t0 == null ? 1 : k.p;
      x.fillStyle = '#0ea5e9';
      x.globalAlpha = 0.2;
      x.beginPath();
      x.arc(cx, cy, 115, 0, 2 * P);
      x.fill();
      x.globalAlpha = 1;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.arc(cx, cy, 115, 0, 2 * P);
      x.stroke();
      // Equator line
      x.setLineDash([4, 4]);
      x.beginPath();
      x.moveTo(cx - 115, cy);
      x.lineTo(cx + 115, cy);
      x.stroke();
      x.setLineDash([]);

      // Intended straight path vs deflected curved path
      const startY = s.lat >= 0 ? cy + 40 : cy - 40;
      const endY = s.lat >= 0 ? cy - 85 : cy + 85;
      x.strokeStyle = k.mu;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(cx, startY);
      x.lineTo(cx, endY);
      x.stroke();

      x.strokeStyle = k.no;
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(cx, startY);
      x.quadraticCurveTo(cx + c.defl * 0.4 * p, (startY + endY) / 2, cx + c.defl * 1.4 * p, startY + (endY - startY) * p);
      x.stroke();

      T(x, 'Gray = true straight inertia · Red = apparent curved wind on spinning globe', 20, 332, k.ink, 12, 'left', 'bold ');
    },
  },

  {
    id: 'glycemic',
    topic: 'Nutrition',
    lvl: 'Beginner',
    name: 'Glycemic load & energy curve',
    blurb: 'Compare refined sugar spikes against high-fibre whole grains on blood glucose stability.',
    btn: 'Digest meal',
    dur: 3,
    snd: { w: 'sine', a: 300, b: 380, d: 2, n: [440] },
    vars: [
      ['gi', 'Glycemic index (GI)', 20, 95, 5, 75, ''],
      ['carbs', 'Available carbs', 10, 80, 5, 45, 'g'],
    ],
    calc: (s) => {
      const gl = (s.gi * s.carbs) / 100;
      const peak = 85 + gl * 2.2;
      return { gl, peak, level: gl < 10 ? 'Low GL (steady)' : gl < 20 ? 'Medium GL' : 'High GL (sharp spike)' };
    },
    formula: (s, c) => `GL = (${s.gi} × ${s.carbs}) ÷ 100 = ${f(c.gl, 1)} → Peak ${f(c.peak, 0)} mg/dL`,
    main: (c) => ['Glycemic Load', c.gl, ''],
    read: (c) => [
      ['Glycemic Load', f(c.gl, 1)],
      ['Estimated glucose peak', `${f(c.peak, 0)} mg/dL`],
      ['Energy profile', c.level],
    ],
    idea: (s, c) =>
      `Glycemic Load multiplies how fast carbs absorb (GI ${s.gi}) by portion size (${s.carbs} g). High-GL meals (≥ 20) spike blood glucose steeply then crash, while low-GL (< 10) releases steady energy.`,
    goal: G(
      'Build a steady low-glycemic-load snack (GL ≤ 10) with at least 20 g of carbs.',
      ['Keep carbs ≥ 20 g.', 'Choose slow-digesting high-fibre carbs (low GI).', 'Press Digest meal.'],
      ['GL = (GI × carbs) ÷ 100.', 'Try GI ≤ 45 with 20 g carbs.'],
      (s, c) => s.carbs >= 20 && c.gl <= 10,
      (s, c) => `GL is ${f(c.gl, 1)} with ${s.carbs} g carbs. Lower GI to get GL ≤ 10.`
    ),
    predict: Q(
      'Adding dietary fibre and protein to a carbohydrate meal generally…',
      ['Flattens the blood sugar spike', 'Doubles the speed of absorption', 'Removes all calories'],
      0,
      'Fibre slows gastric emptying and sugar absorption.'
    ),
    quiz: [
      Q('Which metric accounts for BOTH food quality (GI) and portion size?', ['Glycemic Load (GL)', 'Atomic mass', 'Decibels'], 0, 'GL = GI × grams of carbs ÷ 100.'),
      Q('Steep blood sugar spikes are often followed by…', ['A reactive dip (sugar crash)', 'Permanent flight', 'Zero insulin'], 0, 'Rapid insulin response overshoots and drops glucose.'),
    ],
    draw(x, s, c, k) {
      const hr = k.t0 == null ? 1.2 : 4 * k.p;
      const speed = s.gi / 50;
      const glucoseNow = Math.min(220, 85 + c.gl * 3.1 * Math.pow(hr * speed, 1.3) * Math.exp(1.3 * (1 - hr * speed)));
      const barCol = c.gl >= 20 ? k.no : c.gl <= 10 ? k.ok : k.am;

      // Bloodstream vessel cutaway
      x.fillStyle = '#fee2e2';
      x.strokeStyle = '#991b1b';
      x.lineWidth = 3;
      x.beginPath();
      x.roundRect(42, 76, 360, 178, 16);
      x.fill();
      x.stroke();
      T(x, 'Bloodstream Capillary Flow', 222, 100, '#7f1d1d', 13, 'center', 'bold ');

      // Sugar molecules surging into blood proportional to current glucoseNow
      const molCount = Math.min(28, Math.max(4, Math.round((glucoseNow - 60) / 5.5)));
      const drift = k.t0 == null ? 0 : k.runClock * (40 + s.gi);
      for (let i = 0; i < molCount; i++) {
        const mx = 62 + ((i * 59 + drift) % 320);
        const my = 122 + ((i * 37) % 112);
        x.fillStyle = barCol;
        x.beginPath();
        x.arc(mx, my, 6, 0, 2 * P);
        x.fill();
        x.strokeStyle = '#fff';
        x.lineWidth = 1.5;
        x.stroke();
      }

      // Live Glucose Tank Gauge on right
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(426, 76, 174, 178, 12);
      x.fill();
      x.stroke();
      T(x, `Hour ${f(hr, 1)} / 4.0`, 513, 102, k.ink, 13, 'center', 'bold ');

      const pct = Math.max(0.08, Math.min(1, (glucoseNow - 60) / 160));
      x.fillStyle = k.gr;
      x.fillRect(486, 118, 54, 104);
      x.fillStyle = barCol;
      x.fillRect(486, 222 - 104 * pct, 54, 104 * pct);
      x.strokeStyle = k.ink;
      x.strokeRect(486, 118, 54, 104);
      T(x, `${f(glucoseNow, 0)} mg/dL`, 513, 244, barCol, 13, 'center', 'bold ');

      T(x, `GL = ${f(c.gl, 1)} (${c.level})`, 20, 36, k.ink, 18, 'left', 'bold ');
      T(x, 'Fast high-GI carbs flood blood sugar rapidly; slow carbs release gently.', 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'macros',
    topic: 'Nutrition',
    lvl: 'Beginner',
    name: 'Macronutrients & calories',
    blurb: 'Assemble a balanced meal of protein, carbs, and fats and see total energy & macro percentages.',
    btn: 'Plate the meal',
    dur: 2,
    snd: { w: 'triangle', a: 320, b: 480, d: 1.5, n: [523] },
    vars: [
      ['pro', 'Protein', 0, 80, 5, 30, 'g'],
      ['carb', 'Carbohydrates', 0, 120, 5, 60, 'g'],
      ['fat', 'Healthy fats', 0, 50, 2, 16, 'g'],
    ],
    calc: (s) => {
      const kcal = s.pro * 4 + s.carb * 4 + s.fat * 9;
      const pPct = kcal ? ((s.pro * 4) / kcal) * 100 : 0;
      return { kcal, pPct };
    },
    formula: (s, c) => `4×${s.pro}g + 4×${s.carb}g + 9×${s.fat}g = ${c.kcal} kcal (${f(c.pPct, 0)}% protein)`,
    main: (c) => ['Total energy', c.kcal, 'kcal'],
    read: (c) => [
      ['Meal calories', `${c.kcal} kcal`],
      ['Protein share', `${f(c.pPct, 0)}% of kcal`],
    ],
    idea: (s, c) =>
      `Protein and carbs provide 4 kcal per gram, while dietary fat is energy-dense at 9 kcal/g. This plate packs ${c.kcal} kcal with ${f(c.pPct, 0)}% energy from protein.`,
    goal: G(
      'Build a ~500 kcal meal (±30 kcal) where protein provides at least 25% of calories.',
      ['Adjust protein, carbs, and fat.', 'Watch total calories and protein share.', 'Press Plate the meal.'],
      ['Try 35 g protein, 60 g carbs, 14 g fat.'],
      (_s, c) => Math.abs(c.kcal - 500) <= 30 && c.pPct >= 25,
      (_s, c) => `${c.kcal} kcal (${f(c.pPct, 0)}% protein). Target ~500 kcal and ≥ 25% protein.`
    ),
    predict: Q(
      'Per gram, which macronutrient carries more than double the calories of protein or carbs?',
      ['Fat (9 kcal/g vs 4 kcal/g)', 'Water', 'Fibre'],
      0,
      'Fats store 9 kcal per gram.'
    ),
    quiz: [
      Q('10 g of protein and 10 g of fat together provide…', ['130 kcal', '80 kcal', '180 kcal'], 0, '40 + 90 = 130 kcal.'),
      Q('Primary role of dietary protein is…', ['Building and repairing muscles, enzymes, and tissues', 'Only warming ears', 'Blocking oxygen'], 0, 'Amino acids rebuild structural and functional proteins.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const tot = Math.max(1, c.kcal);
      const segments: Array<[string, number, string]> = [
        ['Protein', (s.pro * 4) / tot, k.no],
        ['Carbs', (s.carb * 4) / tot, k.am],
        ['Fat', (s.fat * 9) / tot, k.ac],
      ];
      let a0 = -P / 2;
      segments.forEach(([nm, frac, col], i) => {
        const span = frac * 2 * P * p;
        x.fillStyle = col;
        x.beginPath();
        x.moveTo(210, 175);
        x.arc(210, 175, 92, a0, a0 + span);
        x.closePath();
        x.fill();
        x.strokeStyle = k.ink;
        x.lineWidth = 2;
        x.stroke();
        a0 += span;

        x.fillStyle = col;
        x.fillRect(360, 95 + i * 52, 22, 22);
        T(x, `${nm}: ${f(frac * 100, 0)}%`, 394, 112 + i * 52, k.ink, 16, 'left', 'bold ');
      });
      T(x, `Total: ${c.kcal} kcal`, 20, 36, k.ink, 22, 'left', 'bold ');
      T(x, 'Protein 4 kcal/g · Carbs 4 kcal/g · Fat 9 kcal/g', 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'perspective',
    topic: 'Art & Design',
    lvl: 'Beginner',
    name: 'One-point perspective',
    blurb: 'Move the horizon line and vanishing point to see how parallel roads and buildings converge.',
    btn: 'Project perspective lines',
    dur: 2,
    snd: { w: 'sine', a: 330, b: 495, d: 1.5, n: [523] },
    vars: [
      ['vx', 'Vanishing point X', 120, 520, 20, 320, 'px'],
      ['hy', 'Horizon height Y', 80, 240, 10, 140, 'px'],
    ],
    calc: (s) => ({ vx: s.vx, hy: s.hy, eyeLevel: s.hy < 120 ? 'High bird’s-eye view' : s.hy > 180 ? 'Low worm’s-eye view' : 'Human eye level' }),
    formula: (s, c) => `VP = (${s.vx}, ${s.hy}) · Camera angle: ${c.eyeLevel}`,
    main: (c) => ['Horizon Y', c.hy, 'px'],
    read: (c) => [
      ['Vanishing point', `(${c.vx}, ${c.hy})`],
      ['Camera feel', c.eyeLevel],
    ],
    idea: (s, c) =>
      `Parallel lines receding into distance always converge at the vanishing point on the horizon line (${c.eyeLevel}). Raising the horizon tilts the scene downward like a drone camera.`,
    goal: G(
      'Frame a dramatic low worm’s-eye view pushed off to the right.',
      ['Lower the horizon line (higher Y pixel value > 190).', 'Shift vanishing point right (> 400).', 'Press Project perspective lines.'],
      ['Try Vanishing point X ≥ 420 and Horizon Y ≥ 190.'],
      (s) => s.hy >= 190 && s.vx >= 420,
      (s) => `VP at (${s.vx}, ${s.hy}). Shift X ≥ 420 and Y ≥ 190.`
    ),
    predict: Q(
      'In one-point perspective, parallel railroad tracks receding straight ahead appear to…',
      ['Meet at a single vanishing point on the horizon', 'Spread wider apart forever', 'Curve into a circle'],
      0,
      'Apparent angular size shrinks linearly with distance toward the horizon.'
    ),
    quiz: [
      Q('Lowering the horizon line in a drawing makes tall buildings look…', ['Towering overhead (worm’s-eye view)', 'Tiny below you', 'Upside down'], 0, 'You are looking up from closer to the ground.'),
      Q('Vertical edges of upright buildings in 1-point perspective stay…', ['Strictly vertical', 'Tilted 45°', 'Curved'], 0, 'Only depth edges converge to the vanishing point.'),
    ],
    draw(x, s, _c, k) {
      const p = k.t0 == null ? 1 : k.p;
      // Horizon line
      x.strokeStyle = k.ac;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(20, s.hy);
      x.lineTo(620, s.hy);
      x.stroke();

      // Orthogonals converging to VP
      const corners: Array<[number, number]> = [
        [20, 310],
        [220, 310],
        [420, 310],
        [620, 310],
        [80, 40],
        [560, 40],
      ];
      x.strokeStyle = k.mu;
      x.lineWidth = 1.5;
      corners.forEach(([cx, cy]) => {
        x.beginPath();
        x.moveTo(cx, cy);
        x.lineTo(cx + (s.vx - cx) * p, cy + (s.hy - cy) * p);
        x.stroke();
      });

      // Box facade + extruded depth
      const bx = 110;
      const by = 180;
      const bw = 90;
      const bh = 90;
      const t = 0.45 * p;
      const lerp = (a: number, b: number) => a + (b - a) * t;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.strokeRect(bx, by, bw, bh);
      x.strokeRect(lerp(bx, s.vx), lerp(by, s.hy), bw * (1 - t), bh * (1 - t));
      [
        [bx, by],
        [bx + bw, by],
        [bx, by + bh],
        [bx + bw, by + bh],
      ].forEach(([px, py]) => {
        x.beginPath();
        x.moveTo(px, py);
        x.lineTo(lerp(px, s.vx), lerp(py, s.hy));
        x.stroke();
      });

      x.fillStyle = k.no;
      x.beginPath();
      x.arc(s.vx, s.hy, 6, 0, 2 * P);
      x.fill();
      T(x, 'VP', s.vx + 10, s.hy - 6, k.no, 12, 'left', 'bold ');
      T(x, 'All parallel depth rays meet cleanly at the red Vanishing Point.', 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'wcag_contrast',
    topic: 'Art & Design',
    lvl: 'Intermediate',
    name: 'Colour contrast & accessibility',
    blurb: 'Test foreground and background brightness ratios to meet WCAG AA/AAA readability standards.',
    btn: 'Scan readability',
    dur: 2,
    snd: { w: 'sine', a: 360, b: 520, d: 1.2, n: [523] },
    vars: [
      ['fg', 'Text brightness', 0, 255, 15, 30, ''],
      ['bg', 'Background brightness', 0, 255, 15, 240, ''],
    ],
    calc: (s) => {
      const lum = (c: number) => {
        const v = c / 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      };
      const l1 = lum(Math.max(s.fg, s.bg));
      const l2 = lum(Math.min(s.fg, s.bg));
      const ratio = (l1 + 0.05) / (l2 + 0.05);
      const grade = ratio >= 7 ? 'AAA Pass ✓' : ratio >= 4.5 ? 'AA Pass ✓' : 'Fail (too faint)';
      return { ratio, grade };
    },
    formula: (_s, c) => `Contrast ratio = (L₁ + 0.05) ÷ (L₂ + 0.05) = ${f(c.ratio, 2)} : 1 (${c.grade})`,
    main: (c) => ['Contrast ratio', c.ratio, ':1'],
    read: (c) => [
      ['WCAG ratio', `${f(c.ratio, 2)} : 1`],
      ['Accessibility grade', c.grade],
    ],
    idea: (_s, c) =>
      `Designers ensure text pops clearly for every reader, including people with low vision. Normal text needs at least 4.5:1 (AA) or 7.0:1 (AAA). Your combo scores ${f(c.ratio, 2)}:1.`,
    goal: G(
      'Design a dark-mode pair that passes strict WCAG AAA (≥ 7.0:1).',
      ['Use a very dark background (≤ 30).', 'Use bright text until ratio reaches ≥ 7.0:1.', 'Press Scan readability.'],
      ['Try Background ≤ 30 and Text ≥ 200.'],
      (s, c) => s.bg <= 30 && c.ratio >= 7,
      (s, c) => `Ratio ${f(c.ratio, 2)}:1 (bg=${s.bg}). Need dark background ≤ 30 and ratio ≥ 7.0:1.`
    ),
    predict: Q(
      'What minimum contrast ratio does WCAG AA require for standard body text?',
      ['4.5 : 1', '1.2 : 1', '25 : 1'],
      0,
      '4.5:1 ensures legible text under varied lighting.'
    ),
    quiz: [
      Q('Pure black (#000) on pure white (#FFF) yields the maximum contrast ratio of…', ['21 : 1', '10 : 1', '100 : 1'], 0, '(1 + 0.05) ÷ (0 + 0.05) = 21:1.'),
      Q('Low-contrast gray text on light gray fails accessibility because…', ['Aging eyes and sunny screens wash out subtle luminance differences', 'Gray uses more electricity', 'Fonts shrink'], 0, 'Luminance gap determines edge legibility.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const bgCol = `rgb(${s.bg},${s.bg},${s.bg})`;
      const fgCol = `rgb(${s.fg},${s.fg},${s.fg})`;
      x.fillStyle = bgCol;
      x.fillRect(60, 60, 520, 200);
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(60, 60, 520, 200);

      T(x, 'Design is how it works.', 320, 148, fgCol, 28, 'center', 'bold ');
      T(x, 'Small body caption preview at 14px.', 320, 185, fgCol, 14, 'center');

      if (p > 0.4) {
        T(x, `${f(c.ratio, 2)} : 1 — ${c.grade}`, 320, 294, c.ratio >= 4.5 ? k.ok : k.no, 18, 'center', 'bold ');
      }
      T(x, 'Luminance contrast guarantees legibility across all eyes & screens.', 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'bezier',
    topic: 'Art & Design',
    lvl: 'Intermediate',
    name: 'Quadratic Bézier curves',
    blurb: 'Drag the control handle to sculpt silky-smooth vector curves used in fonts and illustrations.',
    btn: 'Trace Bézier pen',
    dur: 3,
    snd: { w: 'sine', a: 300, b: 540, d: 2, n: [523] },
    vars: [
      ['cx', 'Control handle X', 60, 580, 20, 320, 'px'],
      ['cy', 'Control handle Y', 40, 290, 10, 60, 'px'],
    ],
    calc: (s) => {
      const midX = 0.25 * 90 + 0.5 * s.cx + 0.25 * 550;
      const midY = 0.25 * 240 + 0.5 * s.cy + 0.25 * 240;
      return { midX, midY };
    },
    formula: (s, c) => `Handle (${s.cx}, ${s.cy}) → Curve midpoint (${f(c.midX, 0)}, ${f(c.midY, 0)})`,
    main: (c) => ['Midpoint Y', c.midY, 'px'],
    read: (c) => [['Curve midpoint', `(${f(c.midX, 0)}, ${f(c.midY, 0)})`]],
    idea: (s) =>
      `A quadratic Bézier blends three points smoothly using (1−t)²P₀ + 2(1−t)tP₁ + t²P₂. Pulling handle P₁(${s.cx}, ${s.cy}) bends the curve like an elastic magnet without sharp corners.`,
    goal: G(
      'Sculpt a tall symmetrical arch peaking above Y = 140.',
      ['Center Control X around 320.', 'Lift Control Y near the top (≤ 60).', 'Press Trace Bézier pen to watch the tangent construction.'],
      ['Set X = 320 and Y ≤ 60.'],
      (s, c) => Math.abs(s.cx - 320) <= 25 && c.midY <= 150,
      (_s, c) => `Midpoint is at (${f(c.midX, 0)}, ${f(c.midY, 0)}). Center X near 320 and raise the handle.`
    ),
    predict: Q(
      'Does a quadratic Bézier curve normally pass right through its off-curve control point P₁?',
      ['No—P₁ pulls the curve toward itself like a magnet', 'Yes, always', 'Only for vertical lines'],
      0,
      'At t = 0.5, the curve only pulls halfway toward P₁.'
    ),
    quiz: [
      Q('Vector graphics (SVG, fonts) use Bézier curves instead of tiny straight lines because…', ['They stay razor-sharp at any zoom level', 'Pixels vanish', 'Computers cannot draw triangles'], 0, 'Parametric curves recalculate cleanly at any scale.'),
      Q('At t = 0 and t = 1, the Bézier curve sits exactly at…', ['Start point P₀ and end point P₂', 'The origin (0,0)', 'Infinity'], 0, 'Endpoints anchor the curve.'),
    ],
    draw(x, s, _c, k) {
      const p0: [number, number] = [90, 240];
      const p1: [number, number] = [s.cx, s.cy];
      const p2: [number, number] = [550, 240];
      const tCur = k.t0 == null ? 0.5 : k.p;

      // Control polygon
      x.setLineDash([5, 5]);
      x.strokeStyle = k.mu;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(...p0);
      x.lineTo(...p1);
      x.lineTo(...p2);
      x.stroke();
      x.setLineDash([]);

      // Moving tangent construction
      const ax = p0[0] + (p1[0] - p0[0]) * tCur;
      const ay = p0[1] + (p1[1] - p0[1]) * tCur;
      const bx = p1[0] + (p2[0] - p1[0]) * tCur;
      const by = p1[1] + (p2[1] - p1[1]) * tCur;
      x.strokeStyle = k.ok;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(ax, ay);
      x.lineTo(bx, by);
      x.stroke();

      // Bezier curve up to tCur
      x.strokeStyle = k.ac;
      x.lineWidth = 4;
      x.beginPath();
      const maxS = k.t0 == null ? 1 : tCur;
      for (let i = 0; i <= 80; i++) {
        const u = (maxS * i) / 80;
        const qx = (1 - u) ** 2 * p0[0] + 2 * (1 - u) * u * p1[0] + u ** 2 * p2[0];
        const qy = (1 - u) ** 2 * p0[1] + 2 * (1 - u) * u * p1[1] + u ** 2 * p2[1];
        if (i === 0) x.moveTo(qx, qy);
        else x.lineTo(qx, qy);
      }
      x.stroke();

      // Endpoints + control dot
      [p0, p2].forEach(([px, py]) => {
        x.fillStyle = k.ink;
        x.beginPath();
        x.arc(px, py, 6, 0, 2 * P);
        x.fill();
      });
      x.fillStyle = k.am;
      x.beginPath();
      x.arc(p1[0], p1[1], 8, 0, 2 * P);
      x.fill();
      const curX = ax + (bx - ax) * tCur;
      const curY = ay + (by - ay) * tCur;
      x.fillStyle = k.no;
      x.beginPath();
      x.arc(curX, curY, 6, 0, 2 * P);
      x.fill();
      T(x, 'Green line = rolling tangent (de Casteljau construction)', 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'memory_curve',
    topic: 'Brain & Mind',
    lvl: 'Beginner',
    name: 'Spaced repetition & forgetting curve',
    blurb: 'Compare cramming once vs spaced reviews across 14 days to lock facts into long-term memory.',
    btn: 'Test memory trace',
    dur: 3.5,
    snd: { w: 'sine', a: 300, b: 540, d: 2, n: [523] },
    vars: [
      ['revs', 'Spaced reviews', 0, 4, 1, 2, ''],
      ['strength', 'Memory stability', 1, 5, 1, 2, ''],
    ],
    calc: (s) => {
      const ret = Math.exp(-14 / (s.strength * Math.pow(2.1, s.revs)));
      return { retPct: ret * 100 };
    },
    formula: (s, c) => `${s.revs} spaced reviews → Day-14 recall = ${f(c.retPct, 0)}%`,
    main: (c) => ['Day-14 recall', c.retPct, '%'],
    read: (c) => [['Memory remaining (day 14)', `${f(c.retPct, 0)}%`]],
    idea: (s, c) =>
      `Memory fades exponentially unless recalled just before it vanishes. Adding ${s.revs} spaced reviews stretches stability dramatically, keeping day-14 recall at ${f(c.retPct, 0)}%.`,
    goal: G(
      'Keep at least 80% recall after 14 days.',
      ['Add spaced reviews.', 'Press Test memory trace to watch each review reset forgetting slower.'],
      ['Try 3 or 4 spaced reviews with strength ≥ 3.'],
      (_s, c) => c.retPct >= 80,
      (_s, c) => `Recall is ${f(c.retPct, 0)}% on day 14. Add more reviews.`
    ),
    predict: Q(
      'Which study habit produces stronger 2-week memory for the same total minutes?',
      ['Short sessions spaced over several days', 'One marathon cram session the night before', 'Reading without testing yourself'],
      0,
      'Each spaced recall signals the brain to strengthen synaptic stability.'
    ),
    quiz: [
      Q('The Ebbinghaus forgetting curve decays…', ['Rapidly at first, then flattens out', 'In a straight upward line', 'Only while sleeping'], 0, 'Most unreviewed details fade within the first day or two.'),
      Q('Each timed review causes subsequent forgetting to…', ['Slow down substantially', 'Speed up', 'Reset to zero'], 0, 'Stability roughly doubles after successful spaced recall.'),
    ],
    draw(x, s, c, k) {
      const dayNow = k.t0 == null ? 14 : 14 * k.p;
      const revDays = [1, 3, 6, 10].slice(0, s.revs);
      const valAt = (d: number) => {
        let last = 0;
        let idx = 0;
        revDays.forEach((rd) => {
          if (d >= rd) {
            last = rd;
            idx++;
          }
        });
        return 100 * Math.exp(-(d - last) / (s.strength * Math.pow(2.1, idx)));
      };

      // Top Lane: Cram Once (Fading Red Synapse)
      const cramVal = 100 * Math.exp(-dayNow / s.strength);
      x.fillStyle = k.sf;
      x.strokeStyle = k.no;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(44, 62, 552, 84, 12);
      x.fill();
      x.stroke();
      T(x, `Cram Once (0 reviews): Day ${f(dayNow, 0)} recall = ${f(cramVal, 0)}%`, 64, 92, k.no, 14, 'left', 'bold ');
      x.fillStyle = k.gr;
      x.fillRect(64, 108, 500, 20);
      x.fillStyle = k.no;
      x.globalAlpha = Math.max(0.2, cramVal / 100);
      x.fillRect(64, 108, (cramVal / 100) * 500, 20);
      x.globalAlpha = 1;

      // Bottom Lane: Spaced Review Neural Pathway with firing review milestones
      const spacedVal = valAt(dayNow);
      x.fillStyle = k.sf;
      x.strokeStyle = k.ok;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(44, 166, 552, 114, 12);
      x.fill();
      x.stroke();
      T(x, `Spaced Reviews (${s.revs}×): Day ${f(dayNow, 0)} memory = ${f(spacedVal, 0)}%`, 64, 194, k.ok, 14, 'left', 'bold ');

      // Synaptic chain Day 0 -> Day 14
      const milestones = [0, 1, 3, 6, 10, 14];
      milestones.forEach((d, idx) => {
        const nx = 76 + (d / 14) * 488;
        const ny = 240;
        const isRev = revDays.includes(d);
        const reached = dayNow >= d;
        if (idx > 0) {
          const prevX = 76 + (milestones[idx - 1] / 14) * 488;
          x.strokeStyle = reached ? k.ok : k.gr;
          x.lineWidth = 3 + (reached ? s.revs : 0);
          x.beginPath();
          x.moveTo(prevX, ny);
          x.lineTo(nx, ny);
          x.stroke();
        }
        x.fillStyle = isRev && reached ? k.am : reached ? k.ok : k.gr;
        x.beginPath();
        x.arc(nx, ny, isRev ? 13 : 9, 0, 2 * P);
        x.fill();
        x.strokeStyle = k.ink;
        x.lineWidth = 1.5;
        x.stroke();
        T(x, `D${d}`, nx, ny + 26, k.ink, 11, 'center', 'bold ');
        if (isRev) T(x, '⚡', nx, ny - 16, k.am, 12, 'center');
      });

      T(x, `Day-14 Recall: ${f(c.retPct, 0)}% (each ⚡ review strengthens neural connections!)`, 20, 332, k.ink, 12, 'left', 'bold ');
    },
  },

  {
    id: 'hicks_law',
    topic: 'Brain & Mind',
    lvl: 'Beginner',
    name: 'Hick’s law: choice & reaction time',
    blurb: 'Add menu options and see why decision time grows logarithmically with number of choices.',
    btn: 'Test choice time',
    dur: 2,
    snd: { w: 'triangle', a: 300, b: 480, d: 1.5, n: [523] },
    vars: [['n', 'Number of menu choices', 1, 32, 1, 8, '']],
    calc: (s) => {
      const rt = 200 + 155 * Math.log2(s.n + 1);
      return { rt };
    },
    formula: (s, c) => `RT = 200 + 155 × log₂(${s.n} + 1) = ${f(c.rt, 0)} ms`,
    main: (c) => ['Decision time', c.rt, 'ms'],
    read: (c) => [['Expected reaction time', `${f(c.rt, 0)} ms`]],
    idea: (s, c) =>
      `Every time you double the choices, your brain scans categories logarithmically—adding roughly +155 ms. With ${s.n} choices, choosing takes ${f(c.rt, 0)} ms.`,
    goal: G(
      'Trim a cluttered menu so decision time drops below 500 ms.',
      ['Reduce the number of top-level choices.', 'Press Test choice time.'],
      ['Set choices to 2 or fewer.'],
      (_s, c) => c.rt <= 500,
      (_s, c) => `Decision time is ${f(c.rt, 0)} ms. Reduce choices until ≤ 500 ms.`
    ),
    predict: Q(
      'In UX design, Hick’s Law explains why cutting 16 menu buttons down to 4 makes users act…',
      ['Significantly faster', 'Much slower', 'Slower by 10 minutes'],
      0,
      'Fewer options shorten decision latency.'
    ),
    quiz: [
      Q('Hick’s Law grows proportionally to…', ['log₂(n + 1)', 'n³', '1 / n'], 0, 'Binary-tree mental elimination creates a log curve.'),
      Q('Smart menus handle 64 commands cleanly without slowing users down by…', ['Grouping into clear categories', 'Making buttons 1 px wide', 'Hiding labels'], 0, 'Hierarchical grouping limits choices per step.'),
    ],
    draw(x, s, c, k) {
      const anim = k.t0 == null ? 1 : k.p;
      // Interactive UI Menu Grid + Animated Eye-Scan Spotlight
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(42, 62, 344, 214, 12);
      x.fill();
      x.stroke();
      T(x, `Screen Menu (${s.n} choices)`, 214, 86, k.ink, 13, 'center', 'bold ');

      const count = Math.min(32, s.n);
      const cols = Math.min(8, Math.max(2, Math.ceil(Math.sqrt(count * 1.4))));
      const cellW = Math.min(64, Math.floor(300 / cols) - 6);
      const scanIdx = Math.min(count - 1, Math.floor(anim * count));
      const targetIdx = Math.min(count - 1, Math.floor(count * 0.65));

      for (let i = 0; i < count; i++) {
        const r = Math.floor(i / cols);
        const col = i % cols;
        const bx = 62 + col * (cellW + 6);
        const by = 102 + r * 36;
        const isTarget = i === targetIdx;
        const isScan = i === scanIdx && k.t0 != null;
        x.fillStyle = isTarget ? k.ok : isScan ? k.am : k.gr;
        x.fillRect(bx, by, cellW, 28);
        x.strokeStyle = isScan ? k.no : k.ink;
        x.lineWidth = isScan ? 2.5 : 1.5;
        x.strokeRect(bx, by, cellW, 28);
        T(x, isTarget ? '★' : `${i + 1}`, bx + cellW / 2, by + 19, isTarget ? '#fff' : k.ink, 11, 'center', 'bold ');
      }

      // Digital Decision Stopwatch on right
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(408, 62, 192, 214, 12);
      x.fill();
      x.stroke();
      T(x, 'Brain Decision Timer', 504, 92, k.mu, 12, 'center', 'bold ');
      T(x, `${f(c.rt * anim, 0)} ms`, 504, 152, c.rt <= 500 ? k.ok : k.no, 30, 'center', 'bold ');
      T(x, `log₂(${s.n} + 1) = ${f(Math.log2(s.n + 1), 2)} steps`, 504, 190, k.ac, 12, 'center', 'bold ');
      T(x, c.rt <= 500 ? 'Snappy UX ✓' : 'Menu clutter slows eyes', 504, 232, c.rt <= 500 ? k.ok : k.am, 12, 'center', 'bold ');

      T(x, 'Spotlight scans fewer grouped buttons far faster than 32 flat tiles!', 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'vo2_max',
    topic: 'Sports Science',
    lvl: 'Intermediate',
    name: 'VO₂ max & aerobic ceiling',
    blurb: 'See how heart pumping volume and oxygen extraction set an endurance athlete’s top steady speed.',
    btn: 'Measure oxygen uptake',
    dur: 3,
    snd: { w: 'sine', a: 180, b: 320, d: 2, n: [392] },
    vars: [
      ['sv', 'Heart stroke volume', 60, 150, 5, 100, 'mL'],
      ['hr', 'Max heart rate', 150, 210, 5, 190, 'bpm'],
      ['av', 'O₂ extraction (a-v diff)', 10, 18, 0.5, 15, '%'],
    ],
    calc: (s) => {
      const qLmin = (s.sv * s.hr) / 1000;
      const vo2Abs = qLmin * (s.av * 10); // mL/min
      const vo2Rel = vo2Abs / 70; // assuming 70 kg athlete
      return { qLmin, vo2Rel };
    },
    formula: (_s, c) => `Q = ${f(c.qLmin, 1)} L/min → VO₂ max = ${f(c.vo2Rel, 1)} mL/kg/min`,
    main: (c) => ['VO₂ max', c.vo2Rel, 'mL/kg/min'],
    read: (c) => [
      ['Cardiac output Q', `${f(c.qLmin, 1)} L/min`],
      ['VO₂ max (70 kg)', `${f(c.vo2Rel, 1)} mL/kg/min`],
    ],
    idea: (_s, c) =>
      `The Fick equation links oxygen delivery to heart output (stroke volume × heart rate) times muscle oxygen extraction. Elite marathoners push VO₂ max past 70 mL/kg/min (yours: ${f(c.vo2Rel, 1)}).`,
    goal: G(
      'Train the cardiovascular system to reach elite aerobic fitness (≥ 65 mL/kg/min).',
      ['Raise stroke volume and extraction.', 'Press Measure oxygen uptake.'],
      ['Endurance training enlarges heart stroke volume.', 'Try stroke volume ≥ 145 mL and extraction ≥ 16.5%.'],
      (_s, c) => c.vo2Rel >= 65,
      (_s, c) => `VO₂ max is ${f(c.vo2Rel, 1)} mL/kg/min. Aim for 65+.`
    ),
    predict: Q(
      'Endurance training mainly boosts VO₂ max by increasing the heart’s…',
      ['Stroke volume (liters pumped per beat)', 'Weight of the ears', 'Lung bone count'],
      0,
      'A stronger ventricle pumps more blood with every beat.'
    ),
    quiz: [
      Q('VO₂ max measures the maximum rate your body can…', ['Deliver and use oxygen during intense exercise', 'Sprint for 1 second', 'Hold your breath'], 0, 'O₂ supply limits sustained aerobic power.'),
      Q('If cardiac output is 25 L/min and extraction is 150 mL/L, oxygen uptake is…', ['3,750 mL/min', '250 mL/min', '1,000 mL/min'], 0, '25 × 150 = 3,750 mL/min.'),
    ],
    draw(x, _s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const tiers: Array<[string, number, string]> = [
        ['You', c.vo2Rel, k.ok],
        ['Average adult', 40, k.gr],
        ['Fit runner', 55, k.ac],
        ['Elite pro', 75, k.am],
      ];
      tiers.forEach(([nm, val, col], i) => {
        const y = 72 + i * 54;
        const w = (val / 90) * 420 * (i === 0 ? p : 1);
        x.fillStyle = k.gr;
        x.fillRect(150, y, 420, 26);
        x.fillStyle = col;
        x.fillRect(150, y, Math.min(420, w), 26);
        x.strokeStyle = k.ink;
        x.lineWidth = 2;
        x.strokeRect(150, y, 420, 26);
        T(x, nm, 140, y + 18, k.ink, 14, 'right', 'bold ');
        T(x, `${f(val, 1)}`, 578, y + 18, k.ink, 13, 'left', 'bold ');
      });
      T(x, `Cardiac output: ${f(c.qLmin, 1)} L/min`, 20, 36, k.ink, 18, 'left', 'bold ');
      T(x, 'VO₂ max (mL O₂ per kg per minute)', 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'aero_drag',
    topic: 'Sports Science',
    lvl: 'Intermediate',
    name: 'Cycling aerodynamic drag',
    blurb: 'Tuck into an aero crouch and see why power needed to fight wind climbs with speed cubed.',
    btn: 'Pedal sprint',
    dur: 3,
    snd: { w: 'sawtooth', a: 140, b: 260, d: 2, n: [330] },
    vars: [
      ['v', 'Cycling speed', 5, 18, 1, 10, 'm/s'],
      ['cda', 'Aero drag area CdA', 0.2, 0.5, 0.05, 0.4, 'm²'],
    ],
    calc: (s) => {
      const fDrag = 0.5 * 1.225 * s.cda * s.v * s.v;
      const power = fDrag * s.v;
      return { fDrag, power, kmh: s.v * 3.6 };
    },
    formula: (s, c) => `P_aero = ½ × 1.225 × ${s.cda} × ${s.v}³ = ${f(c.power, 0)} W (${f(c.kmh, 0)} km/h)`,
    main: (c) => ['Aero power', c.power, 'W'],
    read: (c) => [
      ['Speed', `${f(c.kmh, 1)} km/h`],
      ['Drag force', `${f(c.fDrag, 1)} N`],
      ['Power to beat air', `${f(c.power, 0)} W`],
    ],
    idea: (s, c) =>
      `Air drag grows as speed² while power (force × speed) skyrockets as speed³! Dropping CdA from upright (0.45) to aero tuck (0.25) saves hundreds of watts at ${f(c.kmh, 0)} km/h (${f(c.power, 0)} W).`,
    goal: G(
      'Hold 14 m/s (50.4 km/h) while keeping aero power under 380 W.',
      ['Set speed to 14 m/s.', 'Tuck down to minimize CdA.', 'Press Pedal sprint.'],
      ['Try speed 14 m/s and aero CdA 0.20 m².'],
      (s, c) => s.v >= 14 && c.power <= 380,
      (s, c) => `At ${s.v} m/s needing ${f(c.power, 0)} W. Reach ≥ 14 m/s with ≤ 380 W by lowering CdA.`
    ),
    predict: Q(
      'Doubling your cycling speed requires how much more power just to overcome air drag?',
      ['8 times as much power (2³)', '2 times as much', '4 times as much'],
      0,
      'Drag force ~ v², so Power = Force × v ~ v³.'
    ),
    quiz: [
      Q('At racing speeds (> 35 km/h), roughly what share of a cyclist’s effort fights air drag?', ['80–90%', '5%', '0%'], 0, 'Air resistance dominates rolling friction at speed.'),
      Q('Drafting closely behind another cyclist saves energy because…', ['The lead rider’s wake lowers the relative airspeed', 'Gravity drops by half', 'Tires inflate'], 0, 'Riding in the slipstream shrinks drag force.'),
    ],
    draw(x, s, c, k) {
      const anim = k.t0 == null ? 0 : k.runClock * (s.v * 9);
      // Wind-Tunnel Chamber with Cyclist & Animated Airflow Streamlines
      x.fillStyle = '#f8fafc';
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(42, 62, 372, 214, 12);
      x.fill();
      x.stroke();

      const rx = 250;
      const ry = 196;
      const isAero = s.cda <= 0.3;
      const crouch = (0.55 - s.cda) * 58; // lower torso when aero!

      // Animated wind tunnel streamlines
      for (let i = 0; i < 6; i++) {
        const y0 = 92 + i * 26;
        const wakeSpread = isAero ? 6 : 24;
        x.strokeStyle = i >= 2 && i <= 4 && !isAero ? k.no : k.ac;
        x.lineWidth = 2.2;
        x.beginPath();
        x.moveTo(52, y0);
        x.bezierCurveTo(160, y0, 220, y0 + (y0 < 165 ? -wakeSpread : wakeSpread), 400, y0 + (i % 2 === 0 ? -4 : 4));
        x.stroke();
        // Moving wind pulse bead
        const wx = 56 + ((anim + i * 58) % 344);
        x.fillStyle = x.strokeStyle;
        x.beginPath();
        x.arc(wx, y0, 3.5, 0, 2 * P);
        x.fill();
      }

      // Bicycle wheels + cyclist posture
      x.strokeStyle = k.ink;
      x.lineWidth = 3.5;
      [rx - 32, rx + 32].forEach((wx) => {
        x.beginPath();
        x.arc(wx, ry + 26, 20, 0, 2 * P);
        x.stroke();
      });
      // Rider torso & head
      x.strokeStyle = isAero ? k.ok : k.no;
      x.lineWidth = 7;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(rx - 8, ry + 6);
      x.lineTo(rx + 18, ry - 40 + crouch);
      x.stroke();
      x.lineCap = 'butt';
      x.fillStyle = isAero ? k.ok : k.no;
      x.beginPath();
      x.arc(rx + 26, ry - 48 + crouch, 10, 0, 2 * P);
      x.fill();

      arrow(x, 128, 128, 72, 128, k.no, 3);
      T(x, `${f(c.fDrag, 1)} N drag`, 100, 118, k.no, 11, 'center', 'bold ');

      // Analog Power Wattmeter on right
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(430, 62, 170, 214, 12);
      x.fill();
      x.stroke();
      T(x, 'Pedal Wattmeter', 515, 92, k.ink, 13, 'center', 'bold ');
      T(x, `${f(c.power, 0)} W`, 515, 148, c.power <= 380 ? k.ok : k.no, 28, 'center', 'bold ');
      T(x, `${f(c.kmh, 0)} km/h`, 515, 184, k.ac, 14, 'center', 'bold ');
      T(x, isAero ? 'Laminar Aero Tuck ✓' : 'Wide Turbulent Wake', 515, 224, isAero ? k.ok : k.no, 12, 'center', 'bold ');
      T(x, `CdA = ${s.cda} m²`, 515, 248, k.mu, 12, 'center', 'bold ');

      T(x, `Aero power climbs as v³: ${f(c.power, 0)} W at ${f(c.kmh, 0)} km/h`, 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },
];
