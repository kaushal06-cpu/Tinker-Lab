import type { SimDef } from '../types/sim';
import { f, fm, makeExpLab } from './expLabFactory';
import { G, Q } from '../utils/simLogic';

export const SIMS_EXPAND_3: SimDef[] = [
  // ===== Human Body (+9 -> 20) =====
  makeExpLab({
    id: 'alveolar_o2_diff',
    topic: 'Human Body',
    lvl: 'Intermediate',
    name: 'Lung alveoli oxygen diffusion',
    blurb: 'Trace fresh inhaled oxygen crossing paper-thin alveolar walls straight onto red blood hemoglobin!',
    btn: 'Inhale breath',
    vars: [
      ['fio2', 'Inhaled oxygen %', 12, 60, 2, 21, '%'],
      ['thick', 'Membrane barrier thickness', 1, 5, 1, 1, '×'],
    ],
    calc: (s) => {
      const flux = (s.fio2 * 4.5) / s.thick;
      const satPct = Math.min(100, 62 + flux * 0.42);
      return { flux, satPct };
    },
    formula: (_s, c) => `Diffusion rate = ${f(c.flux, 1)} mL/s → Blood O₂ Sat = ${f(c.satPct, 1)}%`,
    main: (c) => ['Blood O₂ Sat', c.satPct, '%'],
    read: (c) => [
      ['O₂ transfer rate', `${f(c.flux, 1)} mL/s`],
      ['Arterial SpO₂', `${f(c.satPct, 1)}%`],
    ],
    idea: (_s, c) =>
      `480 million lung air sacs pack a tennis court of surface area at micron thickness! Keeping barrier thin delivers ${f(c.satPct, 1)}% healthy arterial oxygen.`,
    goal: G(
      'Restore arterial blood saturation above 97% on normal sea-level air (21% O₂).',
      ['Keep inhaled air at 21% O₂.', 'Keep membrane thin (1×) for fast Fick diffusion.', 'Press Inhale breath.'],
      ['21% O₂ across thin 1× membrane hits 100% saturation!'],
      (s, c) => s.fio2 <= 22 && c.satPct >= 97,
      (_s, c) => `Sat=${f(c.satPct, 1)}%. Keep air ~21% and thin 1× membrane!`
    ),
    predict: Q('Why do fluid buildup or fibrosis (thickened alveolar walls) starve blood of oxygen?', ['Diffusion speed drops inversely with membrane thickness (Fick’s Law)', 'Blood turns thicker', 'Ribs shrink'], 0, 'Thicker barriers slow gas crossing!'),
    quiz: [
      Q('Combined surface area inside adult human lungs equals roughly…', ['A singles tennis court (~70 m²)', 'A dinner plate', 'One soccer stadium'], 0, 'Millions of tiny alveolar spheres pack huge surface area inside the chest.'),
      Q('At high mountaintops (~5,000 m), air still holds 21% oxygen—why are climbers breathless?', ['Total barometric air pressure drops roughly 50%, halving oxygen molecules per breath', 'Gravity removes O₂', 'Nitrogen turns toxic'], 0, 'Lower partial pressure reduces the diffusion gradient!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `Alveolar Air (${s.fio2}% O₂)`,
      midLbl: `Membrane (${s.thick}× thick)`,
      botLbl: `Blood Hemoglobin (${f(c.satPct, 0)}% SpO₂)`,
      passPct: c.satPct / 100,
      step1: `Inhaled O₂: ${s.fio2}%`,
      step2: `SpO₂: ${f(c.satPct, 1)}%`,
      banner: 'Thin alveolar walls maximize oxygen diffusion straight onto red blood cells!',
    }),
  }),
  makeExpLab({
    id: 'cardiac_output_sv',
    topic: 'Human Body',
    lvl: 'Beginner',
    name: 'Cardiac output: Heart rate × Stroke volume',
    blurb: 'Watch your heart adjust beats-per-minute and squeeze strength to pump liters of blood during sprints!',
    btn: 'Pump heartbeat',
    vars: [
      ['hr', 'Heart rate BPM', 45, 190, 5, 72, 'bpm'],
      ['sv', 'Stroke volume (per beat)', 50, 130, 5, 70, 'mL'],
    ],
    calc: (s) => {
      const coLpm = (s.hr * s.sv) / 1000;
      return { coLpm };
    },
    formula: (s, c) => `Cardiac Output = ${s.hr} bpm × ${s.sv} mL = ${f(c.coLpm, 2)} L/min`,
    main: (c) => ['Blood flow', c.coLpm, 'L/min'],
    read: (c) => [
      ['Output per minute', `${f(c.coLpm, 2)} L/min`],
      ['Zone', c.coLpm >= 15 ? 'Peak Athletic Effort!' : c.coLpm >= 4.5 ? 'Healthy Resting Flow ✓' : 'Low Flow'],
    ],
    idea: (_s, c) =>
      `Resting hearts pump all 5 liters of body blood every single minute (~${f(c.coLpm, 2)} L/min)! Endurance athletes boost stroke volume so resting heart rate drops below 50 bpm!`,
    goal: G(
      'Pump at least 18.0 L/min to fuel an all-out marathon finish sprint!',
      ['Raise both Heart Rate and Stroke Volume.', 'Press Pump heartbeat.'],
      ['Try 160 bpm × 115 mL = 18.4 L/min!'],
      (_s, c) => c.coLpm >= 18,
      (_s, c) => `Pumping ${f(c.coLpm, 2)} L/min. Boost HR & stroke volume past 18 L/min!`
    ),
    predict: Q('Why do Olympic marathon runners often have resting heart rates around 42–48 bpm?', ['Larger, stronger left ventricles eject huge stroke volume per beat, needing fewer beats at rest', 'Blood flows slower', 'They pause breathing'], 0, 'CO = HR × SV; bigger SV lets resting HR fall safely!'),
    quiz: [
      Q('Average resting adult cardiac output sits right around…', ['~5.0 Liters per minute', '0.5 L/min', '50 L/min'], 0, '70 bpm × 70 mL ≈ 4.9 L/min.'),
      Q('Which chamber of the heart pumps oxygenated blood out to the entire body?', ['Left ventricle', 'Right atrium', 'Pulmonary vein'], 0, 'Thick muscular wall powers systemic arteries.'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: `Heart ${s.hr} bpm`,
      loadLbl: `${f(c.coLpm, 1)} L/min`,
      flowSpeed: 0.1 + s.hr * 0.0022,
      dotCount: 12,
      col: '#dc2626',
      gaugePct: Math.min(1, c.coLpm / 22),
      step1: `${s.hr} bpm × ${s.sv} mL`,
      step2: `${f(c.coLpm, 2)} L/min`,
      banner: 'Total blood flow equals beats per minute multiplied by volume per squeeze!',
    }),
  }),
  makeExpLab({
    id: 'liver_glycogen_sugar',
    topic: 'Human Body',
    lvl: 'Intermediate',
    name: 'Insulin & glucagon blood-sugar thermostat',
    blurb: 'Eat a sweet snack or sprint fasting—watch pancreatic hormones stabilize blood glucose near 90 mg/dL!',
    btn: 'Balance glucose',
    vars: [['carbMeal', 'Carbohydrate load (g)', 0, 120, 10, 40, 'g']],
    calc: (s) => {
      const peakGluc = 85 + s.carbMeal * 0.72;
      const insulinLevel = Math.min(100, s.carbMeal * 0.8);
      const settledGluc = 88 + s.carbMeal * 0.12;
      return { peakGluc, insulinLevel, settledGluc };
    },
    formula: (_s, c) => `Spike ${f(c.peakGluc, 0)} → Insulin ${f(c.insulinLevel, 0)}% → Settles ${f(c.settledGluc, 0)} mg/dL`,
    main: (c) => ['2-hr Blood sugar', c.settledGluc, 'mg/dL'],
    read: (c) => [
      ['30-min meal peak', `${f(c.peakGluc, 0)} mg/dL`],
      ['2-hr homeostasis', `${f(c.settledGluc, 0)} mg/dL`],
    ],
    idea: (_s, c) =>
      `Pancreatic beta cells release insulin whenever glucose rises (${f(c.peakGluc, 0)} mg/dL), unlocking muscle/liver GLUT4 doors to pull blood sugar calmly back to ~${f(c.settledGluc, 0)} mg/dL!`,
    goal: G(
      'Keep post-meal 30-min glucose peak calmly under 115 mg/dL with a balanced low-sugar portion.',
      ['Lower carbohydrate bolus size.', 'Press Balance glucose.'],
      ['Carb load ≤ 40 g keeps peak ≤ 114 mg/dL!'],
      (_s, c) => c.peakGluc <= 115,
      (_s, c) => `Peak hit ${f(c.peakGluc, 0)} mg/dL. Keep carb load ≤ 40 g!`
    ),
    predict: Q('What job does Insulin perform right after you eat breakfast?', ['Signals cells to absorb glucose from blood cleanly into storage', 'Dissolves bone', 'Raises blood sugar'], 0, 'Insulin unlocks cellular glucose transporters!'),
    quiz: [
      Q('When blood glucose falls low between meals, which hormone signals the liver to release stored glycogen?', ['Glucagon', 'Melatonin', 'Keratin'], 0, 'Insulin lowers blood sugar; glucagon raises it!'),
      Q('Negative-feedback homeostasis means the body…', ['Automatically opposes deviations to hold internal conditions steady', 'Amplifies every change forever', 'Never burns energy'], 0, 'Like a home furnace thermostat!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 0,
      xMax: 120,
      yMin: 70,
      yMax: 185,
      xLabel: 'Minutes After Meal',
      yLabel: 'Blood Glucose (mg/dL)',
      fn: (t) => 85 + s.carbMeal * 0.9 * Math.exp(-Math.pow((t - 35) / 28, 2)),
      curX: 35,
      curLabel: `Peak ${f(c.peakGluc, 0)}`,
      targetY: 90,
      targetLabel: 'Healthy Baseline (~90)',
      step1: `Meal: ${s.carbMeal} g carbs`,
      step2: `2h Settled: ${f(c.settledGluc, 0)} mg/dL`,
      banner: 'Insulin pulls meal sugar spikes safely into cells to keep homeostasis steady!',
    }),
  }),
  makeExpLab({
    id: 'bone_wolff_stress',
    topic: 'Human Body',
    lvl: 'Intermediate',
    name: 'Bone remodeling & Wolff’s load law',
    blurb: 'See why weight-bearing exercise thickens skeleton density while zero-gravity astronauts lose bone mass fast!',
    btn: 'Load skeleton',
    vars: [['loadPct', 'Weekly mechanical stress (0=Bedrest..100=Running)', 0, 100, 10, 60, '%']],
    calc: (s) => {
      const bmd = 75 + s.loadPct * 0.45;
      return { bmd };
    },
    formula: (s, c) => `Stress ${s.loadPct}% → Bone Mineral Density = ${f(c.bmd, 0)}% of adult norm`,
    main: (c) => ['Bone density', c.bmd, '%'],
    read: (c) => [
      ['Bone density index', `${f(c.bmd, 0)}%`],
      ['Cell balance', c.bmd >= 100 ? 'Osteoblasts building bone ✓' : 'Resorption outpacing build'],
    ],
    idea: (_s, c) =>
      `Bones are living tissues! Impact flexing creates microscopic piezoelectric signals telling osteoblast cells to pack extra mineral (${f(c.bmd, 0)}% density)—which is why ISS astronauts lift daily resistance weights!`,
    goal: G(
      'Reach strong athletic bone mineral density ≥ 110%.',
      ['Raise weekly weight-bearing impact stress ≥ 80%.', 'Press Load skeleton.'],
      ['Try 80–100% impact training!'],
      (_s, c) => c.bmd >= 110,
      (_s, c) => `Density = ${f(c.bmd, 0)}%. Raise mechanical load ≥ 80%!`
    ),
    predict: Q('Why did Apollo/ISS astronauts lose up to 1–2% bone density per month before daily resistance treadmills?', ['Without gravity loading, osteoblasts stop depositing fresh calcium crystals', 'Sunburn melted calcium', 'Air pressure dropped'], 0, 'Use-it-or-lose-it Wolff’s Law!'),
    quiz: [
      Q('Which cells BUILD fresh hard calcium-collagen bone matrix?', ['Osteoblasts ("B for Build")', 'Osteoclasts', 'Platelets'], 0, 'Osteoblasts deposit; osteoclasts recycle old bone.'),
      Q('Which activity builds stronger femur bones best?', ['Weight-bearing jogging, jumping, and strength training', 'Lying floating in warm water all day', 'Zero motion'], 0, 'Mechanical impact triggers osteoblast remodeling.'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Gravity / Impact', value: s.loadPct, max: 100, text: `${s.loadPct}%` },
        { label: 'Bone Density', value: c.bmd, max: 125, text: `${f(c.bmd, 0)}%` },
      ],
      dialPct: c.bmd / 120,
      dialTitle: 'BONE STRENGTH',
      dialText: `${f(c.bmd, 0)}%`,
      step1: `Load Stress: ${s.loadPct}%`,
      step2: `Density: ${f(c.bmd, 0)}%`,
      banner: 'Mechanical impact tells living bone cells where to reinforce trabecular pillars!',
    }),
  }),
  makeExpLab({
    id: 'sweat_evap_cool',
    topic: 'Human Body',
    lvl: 'Beginner',
    name: 'Sweat evaporation & humidity wall',
    blurb: 'See why 38 °C dry Arizona heat feels safer than 35 °C muggy swamp humidity—sweat MUST evaporate to cool blood!',
    btn: 'Sweat & cool',
    vars: [
      ['tempC', 'Air temperature', 26, 42, 2, 34, '°C'],
      ['rh', 'Relative humidity', 15, 95, 5, 45, '%'],
    ],
    calc: (s) => {
      const evapRate = Math.max(0.05, (100 - s.rh) / 100);
      const coolW = Math.round(evapRate * 650);
      const safeCore = s.tempC * 0.25 + s.rh * 0.12 < 17.5;
      return { coolW, safeCore };
    },
    formula: (_s, c) => `Evaporative Cooling = ${c.coolW} W (${c.safeCore ? 'Core temp safe ✓' : 'HEAT STRESS RISK!'})`,
    main: (c) => ['Cooling power', c.coolW, 'W'],
    read: (c) => [
      ['Skin heat dumped', `${c.coolW} Watts`],
      ['Core safety', c.safeCore ? 'Safe regulation ✓' : 'Dangerous heat buildup!'],
    ],
    idea: (_s, c) =>
      `Each gram of sweat evaporating steals 2,400 J of body heat! When muggy air is already 90%+ soaked with vapor, sweat drips uselessly off skin—dropping cooling to ${c.coolW} W!`,
    goal: G(
      'Achieve at least 480 W evaporative cooling power in hot 36 °C air.',
      ['Set air temperature to 36 °C.', 'Lower relative humidity into crisp dry air.', 'Press Sweat & cool.'],
      ['Below 25% humidity unlocks ~500 W evaporative cooling!'],
      (s, c) => s.tempC >= 36 && c.coolW >= 480,
      (_s, c) => `Cooling is ${c.coolW} W. Keep air ≥ 36°C and drop humidity ≤ 25%!`
    ),
    predict: Q('Why does fanning damp skin cool you even when blowing 35°C warm breeze?', ['Moving air sweeps humid vapor layer away so sweat evaporates far faster', 'Wind chills thermometer', 'Breeze freezes water'], 0, 'Faster evaporation drains latent heat!'),
    quiz: [
      Q('Sweat rolling off your forehead onto the floor cools your body…', ['Much less than sweat that actually EVAPORATES into vapor', 'Twice as much', 'Freezes blood'], 0, 'Only phase transition liquid → vapor absorbs 2,400 J/g!'),
      Q('A "Wet-Bulb Temperature" above 35 °C at 100% humidity is lethal for humans even in shade because…', ['Air is 100% saturated so ZERO sweat can evaporate to dump metabolic heat', 'Air loses oxygen', 'Ice forms'], 0, 'Physics caps evaporative cooling at 100% RH!'),
    ],
    viz: (s, c) => ({
      kind: 'particles',
      count: Math.round(6 + (100 - s.rh) * 0.22),
      speedScale: Math.max(0.5, (100 - s.rh) / 40),
      chamberLbl: `${s.tempC}°C · ${s.rh}% Humidity`,
      hotness: s.tempC / 45,
      step1: `Cooling: ${c.coolW} W`,
      step2: c.safeCore ? 'Core 37°C Steady ✓' : 'Heat Buildup!',
      banner: 'Dry air lets sweat vaporize away 2,400 J/g; saturated air blocks evaporation!',
    }),
  }),
  makeExpLab({
    id: 'rbc_altitude_epo',
    topic: 'Human Body',
    lvl: 'Intermediate',
    name: 'Altitude acclimatization & EPO red cells',
    blurb: 'Camp at 3,500 m mountain altitude—watch kidney EPO boost oxygen-carrying red blood cells over 3 weeks!',
    btn: 'Acclimatize at altitude',
    vars: [['altM', 'Mountain camp elevation', 0, 5000, 500, 3000, 'm']],
    calc: (s) => {
      const airO2Pct = 100 * Math.exp(-s.altM / 8400);
      const rbcBoost = Math.round((s.altM / 5000) * 32);
      return { airO2Pct, rbcBoost, hct: 42 + Math.round(rbcBoost * 0.35) };
    },
    formula: (s, c) => `${s.altM} m (${f(c.airO2Pct, 0)}% sea-level air) → +${c.rbcBoost}% Red Cells (Hematocrit ${c.hct}%)`,
    main: (c) => ['Red cell boost', c.rbcBoost, '%'],
    read: (c) => [
      ['Air pressure vs sea level', `${f(c.airO2Pct, 0)}%`],
      ['Acclimatized hematocrit', `${c.hct}% RBCs`],
    ],
    idea: (_s, c) =>
      `Sensing lower oxygen pressure, your kidneys secrete EPO hormone telling bone marrow to build +${c.rbcBoost}% extra hemoglobin carriers—which is why distance runners train high!`,
    goal: G(
      'Build at least +20% extra oxygen-carrying red blood cells safely.',
      ['Climb training camp past 3,200 m.', 'Press Acclimatize at altitude.'],
      ['3,500 m altitude triggers +22% RBC adaptation!'],
      (_s, c) => c.rbcBoost >= 20,
      (_s, c) => `RBC boost is +${c.rbcBoost}%. Train at higher elevation ≥ 3,500 m!`
    ),
    predict: Q('Which organ detects low blood oxygen and releases the hormone EPO?', ['Kidneys', 'Lungs', 'Stomach'], 0, 'Renal peritubular cells sense hypoxia and boost erythropoietin!'),
    quiz: [
      Q('Why do Olympic runners "Live High, Train Low"?', ['Sleeping high triggers EPO red-cell growth while low training lets muscles run full sprint speed', 'Air is warmer low', 'Shoes weigh less high'], 0, 'Best of both altitude physiology + full workout intensity!'),
      Q('Why can pushing hematocrit dangerously high (>58%) harm athletes?', ['Over-thick blood becomes syrupy and strains heart pumping, risking clots', 'Bones soften', 'Lungs shrink'], 0, 'Poiseuille viscosity spikes rapidly!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Mountain Air %', value: c.airO2Pct, max: 100, text: `${f(c.airO2Pct, 0)}%` },
        { label: 'Hematocrit %', value: c.hct, max: 60, text: `${c.hct}%` },
        { label: 'RBC Gain', value: c.rbcBoost, max: 35, text: `+${c.rbcBoost}%` },
      ],
      dialPct: c.rbcBoost / 35,
      dialTitle: 'ACCLIMATIZED',
      dialText: `+${c.rbcBoost}%`,
      step1: `Camp ${s.altM} m`,
      step2: `Hematocrit ${c.hct}%`,
      banner: 'Low-oxygen mountain air triggers natural kidney EPO to pack extra hemoglobin!',
    }),
  }),
  makeExpLab({
    id: 'gut_villi_area',
    topic: 'Human Body',
    lvl: 'Beginner',
    name: 'Small intestine villi absorption area',
    blurb: 'Unfold the folds, villi, and microvilli of your gut—multiply nutrient absorption surface area by hundreds of times!',
    btn: 'Unfold gut lining',
    vars: [['folds', 'Microscopic folding complexity', 1, 3, 1, 3, 'layers']],
    calc: (s) => {
      const sqMeters = s.folds === 1 ? 0.5 : s.folds === 2 ? 18 : 250;
      const mult = sqMeters / 0.5;
      return { sqMeters, mult };
    },
    formula: (s, c) => `Level ${s.folds} Folding → Total Nutrient Surface = ${c.sqMeters} m² (${c.mult}× smooth tube!)`,
    main: (c) => ['Surface area', c.sqMeters, 'm²'],
    read: (c) => [
      ['Absorption surface', `${c.sqMeters} m²`],
      ['Multiplier vs smooth', `${c.mult}×`],
    ],
    idea: (_s, c) =>
      `A smooth 6-meter hose only has 0.5 m² area—far too slow to feed us! Circular folds + finger-like villi + brush-border microvilli pack ${c.sqMeters} m² right inside your abdomen!`,
    goal: G(
      'Maximize absorption area past 200 m² by enabling all 3 biological folding levels.',
      ['Turn on full Level 3 microvilli folding.', 'Press Unfold gut lining.'],
      ['Set Folding Complexity = 3!'],
      (_s, c) => c.sqMeters >= 200,
      (_s, c) => `Surface area = ${c.sqMeters} m². Activate Level 3!`
    ),
    predict: Q('Why do flattened intestinal villi (as in untreated celiac inflammation) cause malnutrition even when eating full meals?', ['Collapsed surface area shrinks nutrient absorption dramatically', 'Stomach acid stops', 'Food turns solid'], 0, 'Surface area governs absorption speed across gut walls!'),
    quiz: [
      Q('Tiny microscopic hair-like folds atop each villus cell are called…', ['Microvilli (brush border)', 'Alveoli', 'Axons'], 0, 'Microvilli boost surface area another ~20×!'),
      Q('Why are roots, lungs, gills, and intestines ALL heavily branched or folded?', ['Maximize surface-area-to-volume exchange speed', 'Save weight', 'Trap dust'], 0, 'Geometry rules biological transport everywhere!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: s.folds * 2.5,
      amp: 20 + s.folds * 14,
      speed: 3.5,
      unitTag: `${c.sqMeters} m²`,
      step1: `Folding Level ${s.folds}/3`,
      step2: `${c.sqMeters} m² (${c.mult}× Area)`,
      banner: 'Fractal folds → villi → microvilli turn a 0.5 m² hose into giant fast absorption!',
    }),
  }),
  makeExpLab({
    id: 'cochlea_hair_damage',
    topic: 'Human Body',
    lvl: 'Beginner',
    name: 'Earphone volume & inner-ear hair survival',
    blurb: 'Track safe daily headphone listening time—every +3 dB doubles sound energy and cuts safe hours IN HALF!',
    btn: 'Measure ear dose',
    vars: [
      ['db', 'Headphone volume', 70, 105, 5, 85, 'dB'],
      ['hrs', 'Daily listening hours', 1, 8, 1, 2, 'hrs'],
    ],
    calc: (s) => {
      // Safe daily exposure: 8 hrs at 85 dB; halves every +3 dB
      const safeHrs = Math.min(24, 8 * Math.pow(0.5, (s.db - 85) / 3));
      const dosePct = (s.hrs / Math.max(0.05, safeHrs)) * 100;
      return { safeHrs, dosePct };
    },
    formula: (s, c) => `${s.db} dB safe max = ${f(c.safeHrs, 2)} hrs · ${s.hrs}h dose = ${f(c.dosePct, 0)}% of daily limit`,
    main: (c) => ['Safe max hours', c.safeHrs, 'hrs'],
    read: (c) => [
      ['Safe daily limit', `${f(c.safeHrs, 2)} hrs`],
      ['Daily noise dose', `${f(c.dosePct, 0)}% (${c.dosePct <= 100 ? 'Safe ✓' : 'HAIR CELL RISK!'})`],
    ],
    idea: (s, c) =>
      `Decibels scale logarithmically! Jumping from 85 dB to 100 dB (+15 dB = 32× energy!) slashes safe listening from 8 hours down to 15 minutes (${f(c.safeHrs, 2)} hrs at ${s.db} dB)!`,
    goal: G(
      'Listen for 4 full hours safely (< 85% daily noise dose) without risking inner-ear hair damage.',
      ['Set daily listening to 4 hrs.', 'Keep headphone volume comfortably moderate.', 'Press Measure ear dose.'],
      ['Keep volume ≤ 85 dB for 4 hrs (only 50% dose)!'],
      (s, c) => s.hrs >= 4 && c.dosePct <= 85,
      (_s, c) => `Dose is ${f(c.dosePct, 0)}%. Keep hrs ≥ 4 and turn volume ≤ 85 dB!`
    ),
    predict: Q('Because mammals cannot regrow damaged inner-ear hair cells, every +3 dB loudness jump cuts safe listening duration by…', ['Half (2× faster ear fatigue)', '10%', 'Doubles it'], 0, '+3 dB = 2× acoustic power!'),
    quiz: [
      Q('At 100 dB (typical max smartphone earbud volume), safe daily exposure lasts roughly…', ['15 minutes', '8 hours', '2 days'], 0, '5 doublings past 85 dB cuts 8 hrs → 15 min!'),
      Q('How do active noise-canceling headphones protect hearing on noisy buses/planes?', ['By cutting rumble so you hear music clearly at ~70 dB instead of blasting 95 dB', 'By turning off ears', 'Making speakers silent'], 0, 'Lower background noise prevents cranking dangerous volume.'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Volume (dB)', value: s.db, max: 110, text: `${s.db} dB` },
        { label: 'Daily Dose %', value: Math.min(200, c.dosePct), max: 150, text: `${f(c.dosePct, 0)}%`, col: c.dosePct <= 100 ? '#059669' : '#dc2626' },
      ],
      dialPct: Math.min(1, c.dosePct / 150),
      dialTitle: 'NOISE DOSE',
      dialText: `${f(c.dosePct, 0)}%`,
      step1: `${s.db} dB × ${s.hrs} hrs`,
      step2: `Safe limit: ${f(c.safeHrs, 1)}h`,
      banner: 'Every +3 dB doubles sound energy hitting delicate cochlea hair cells!',
    }),
  }),
  makeExpLab({
    id: 'pupil_depth_field',
    topic: 'Human Body',
    lvl: 'Beginner',
    name: 'Iris pupil constriction & depth of field',
    blurb: 'Shrink your eye pupil from dim 8 mm wide to sunny 2 mm pinhole—sharpening focus & cutting blur circles cleanly!',
    btn: 'Adjust pupil',
    vars: [['diam', 'Pupil diameter', 2, 8, 1, 5, 'mm']],
    calc: (s) => {
      const lightArea = Math.PI * Math.pow(s.diam / 2, 2);
      const sharpPct = 100 - (s.diam - 2) * 10;
      return { lightArea, sharpPct };
    },
    formula: (s, c) => `Pupil ${s.diam} mm → Area ${f(c.lightArea, 1)} mm² · Focus Depth = ${c.sharpPct}%`,
    main: (c) => ['Pupil area', c.lightArea, 'mm²'],
    read: (c) => [
      ['Light gathered', `${f(c.lightArea, 1)} mm²`],
      ['Depth sharpness', `${c.sharpPct}%`],
    ],
    idea: (s, c) =>
      `Dilating from 2 mm to 8 mm widens aperture 4× and collects 16× more light (${f(c.lightArea, 1)} mm²)—just like opening a DSLR camera lens f-stop in dark rooms!`,
    goal: G(
      'Maximize sharp pinhole-like optical focus (100% depth sharpness) in bright midday light.',
      ['Constrict pupil down to 2 mm.', 'Press Adjust pupil.'],
      ['Set pupil = 2 mm!'],
      (s) => s.diam === 2,
      (s, c) => `Sharpness = ${c.sharpPct}% at ${s.diam} mm. Constrict pupil to 2 mm!`
    ),
    predict: Q('When your pupil widens from 2 mm in bright sun to 8 mm in starlight (4× wider), total light entering jumps by…', ['16× (4² circle area!)', '4×', '2×'], 0, 'Circle area = πr² scales with diameter squared!'),
    quiz: [
      Q('Why can squinting your eyes help slightly near-sighted people read distant signs without glasses?', ['Narrowing light cone shrinks retinal blur circle (pinhole camera effect)', 'Squinting lengthens eyeballs', 'Tears act as mirrors'], 0, 'Narrower aperture increases depth of field!'),
      Q('Which muscle ring controls pupil diameter automatically?', ['The colored Iris', 'The Retina', 'The Eardrum'], 0, 'Autonomic iris reflex protects photoreceptors and balances depth vs brightness.'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: s.diam * 6,
      outDeg: s.diam * 4,
      transmitPct: Math.min(98, (c.lightArea / 50) * 100 + 15),
      mediumLbl: `Iris ${s.diam} mm`,
      step1: `Pupil ${s.diam} mm (${f(c.lightArea, 1)} mm²)`,
      step2: `Sharpness ${c.sharpPct}%`,
      banner: 'Wide pupils drink 16× more starlight; tiny pupils focus near & far cleanly!',
    }),
  }),

  // ===== Music & Sound (+9 -> 20) =====
  makeExpLab({
    id: 'piano_equal_temp',
    topic: 'Music & Sound',
    lvl: 'Intermediate',
    name: '12-TET piano tuning & 2^(n/12) semitones',
    blurb: 'Step up piano keys from Concert A4 (440 Hz)—discover why multiplying each semitone by 2^(1/12) closes every octave!',
    btn: 'Strike piano key',
    vars: [['semi', 'Semitones above A4 (12 = A5 Octave)', 0, 12, 1, 7, 'keys']],
    calc: (s) => {
      const names = ['A4', 'A#4', 'B4', 'C5', 'C#5', 'D5', 'D#5', 'E5', 'F5', 'F#5', 'G5', 'G#5', 'A5'];
      const freq = 440 * Math.pow(2, s.semi / 12);
      const ratio = freq / 440;
      return { freq, ratio, note: names[s.semi] };
    },
    formula: (_s, c) => `Note ${c.note}: 440 × 2^(n/12) = ${f(c.freq, 1)} Hz (${f(c.ratio, 3)}×)`,
    main: (c) => ['Note frequency', c.freq, 'Hz'],
    read: (c) => [
      ['Piano note', c.note],
      ['Ratio above A4', `${f(c.ratio, 3)}×`],
    ],
    idea: (_s, c) =>
      `To play music smoothly in ANY key without retuning, pianos space 12 semitones by constant ratio 1.05946× (¹²√2)—landing cleanly at ${f(c.freq, 1)} Hz (${c.note}) and 880 Hz at +12!`,
    goal: G(
      'Play a crisp Fifth (E5, ratio ~1.498×) 7 piano keys above A4.',
      ['Step 7 semitones above A4.', 'Press Strike piano key.'],
      ['Set semitones = 7 (E5 ≈ 659.3 Hz)!'],
      (s) => s.semi === 7,
      (_s, c) => `Playing ${c.note} (${f(c.freq, 1)} Hz). Step to 7 semitones (E5)!`
    ),
    predict: Q('Moving UP 12 piano semitones (one full octave) changes frequency by…', ['Doubling (× 2.000)', 'Adding +12 Hz', 'Adding +100 Hz'], 0, 'Human pitch perception is exponential/logarithmic!'),
    quiz: [
      Q('What constant multiplier links every two adjacent piano keys?', ['2^(1/12) ≈ 1.05946 (~6% jump)', '+30 Hz constant', '1.5'], 0, 'Multiplying 1.05946 twelve times equals exact 2.0!'),
      Q('Why does 7 semitones (1.4983×) sound nearly identical to a pure physics 3:2 (1.500×) fifth?', ['Equal temperament compromises by only ~2 cents so songs transpose cleanly everywhere', 'Pianos ignore strings', 'Ears can’t hear octaves'], 0, 'Tiny 0.1% adjustment lets Bach play in all 24 keys!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 1.5 + (s.semi / 12) * 2.5,
      amp: 46,
      speed: 4.5 + s.semi * 0.4,
      unitTag: `${c.note} · ${f(c.freq, 1)} Hz`,
      step1: `Key: ${c.note} (+${s.semi})`,
      step2: `${f(c.freq, 1)} Hz (${f(c.ratio, 3)}×)`,
      banner: 'Each piano key multiplies pitch exponentially by ¹²√2 ≈ 1.05946!',
    }),
  }),
  makeExpLab({
    id: 'fm_bell_synth',
    topic: 'Music & Sound',
    lvl: 'Intermediate',
    name: 'FM synthesis metallic bell timbres',
    blurb: 'Modulate one oscillator’s speed with a second wave—morph clean flutes into shimmering tubular bells & synths!',
    btn: 'Ring FM synth',
    vars: [
      ['modRatio', 'Modulator/Carrier ratio', 1.0, 4.0, 0.2, 1.4, '×'],
      ['index', 'FM modulation depth β', 0, 8, 1, 4, 'β'],
    ],
    calc: (s) => {
      const inharmonic = Math.abs(s.modRatio - Math.round(s.modRatio)) > 0.15;
      const sidebands = Math.round(2 * (s.index + 1));
      return { inharmonic, sidebands, brightPct: Math.min(100, sidebands * 6) };
    },
    formula: (s, c) => `Ratio ${f(s.modRatio, 1)}×, Depth β=${s.index} → ${c.sidebands} overtones (${c.inharmonic ? 'Metallic Bell!' : 'Warm Brass/Woodwind'})`,
    main: (c) => ['Overtones born', c.sidebands, 'bands'],
    read: (c) => [
      ['Character', c.inharmonic ? 'Metallic Bell / Gong' : 'Harmonic Brass/Organ'],
      ['Active sidebands', `${c.sidebands}`],
    ],
    idea: (_s, c) =>
      `Whole-number ratios (1×, 2×, 3×) lock overtones into sweet harmonic flutes & brass. Irrational ratios like 1.41× scatter ${c.sidebands} inharmonic partials—recreating real struck bronze church bells!`,
    goal: G(
      'Synthesize a rich, clanging metallic tubular bell with 14+ non-harmonic sideband overtones.',
      ['Pick a non-integer modulator ratio (like 1.4× or 2.4×).', 'Crank FM depth β ≥ 6.', 'Press Ring FM synth.'],
      ['Ratio 1.4× and β ≥ 6 yields bright metallic bell shimmer!'],
      (_s, c) => c.inharmonic && c.sidebands >= 14,
      (_s, c) => `${c.inharmonic ? 'Bell ratio ok' : 'Use non-integer ratio like 1.4'}, Sidebands=${c.sidebands}. Raise β ≥ 6!`
    ),
    predict: Q('Why do struck metal bells sound clangy rather than sweet like violin strings?', ['Bell overtones are NON-integer frequency ratios ("inharmonic")', 'Bells use no air', 'Strings lack pitch'], 0, '2D curved metal shells vibrate at non-harmonic modes!'),
    quiz: [
      Q('Iconic 1980s electric pianos and bells (Yamaha DX7) created rich sounds with tiny chips using…', ['FM (Frequency Modulation) synthesis', 'Steam pipes', 'Wax cylinders'], 0, 'John Chowning’s FM discovery creates huge spectral sidebands from just 2 sine waves!'),
      Q('Turning FM depth β down to 0 reduces any FM synth patch to…', ['A pure smooth single sine wave', 'White noise', 'Silence'], 0, 'Zero modulation leaves just the pure carrier!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 2.2,
      secondWaveFreq: 2.2 * s.modRatio,
      amp: 20 + s.index * 5,
      speed: 6,
      unitTag: `${c.sidebands} Overtones`,
      step1: `Ratio ${f(s.modRatio, 1)}× · Depth ${s.index}`,
      step2: c.inharmonic ? 'Metallic Bell ✓' : 'Harmonic Tone',
      banner: 'Non-integer FM ratios create shimmering non-harmonic bells and gongs!',
    }),
  }),
  makeExpLab({
    id: 'room_reverb_rt60',
    topic: 'Music & Sound',
    lvl: 'Intermediate',
    name: 'Concert hall reverb time (Sabine RT60)',
    blurb: 'Design a symphony hall vs podcast booth—balance room volume against plush acoustic absorption panels!',
    btn: 'Clap in room',
    vars: [
      ['volM3', 'Hall volume V', 50, 8000, 250, 1500, 'm³'],
      ['absorb', 'Plush wall absorption', 5, 70, 5, 25, '%'],
    ],
    calc: (s) => {
      // Simplified Sabine RT60 = 0.161 * V / (S * alpha)
      const area = 6 * Math.pow(s.volM3, 2 / 3);
      const effAbs = area * (s.absorb / 100);
      const rt60 = (0.161 * s.volM3) / Math.max(5, effAbs);
      return { rt60 };
    },
    formula: (_s, c) => `Sabine RT60 Decay = ${f(c.rt60, 2)} s (${c.rt60 < 0.5 ? 'Dry Studio ✓' : c.rt60 <= 2.1 ? 'Concert Hall ✓' : 'Boomy Cathedral'})`,
    main: (c) => ['Reverb RT60', c.rt60, 's'],
    read: (c) => [
      ['60 dB echo tail', `${f(c.rt60, 2)} seconds`],
      ['Best use', c.rt60 < 0.5 ? 'Speech / Podcasts' : c.rt60 <= 2.1 ? 'Symphony Music' : 'Organ Cathedral'],
    ],
    idea: (_s, c) =>
      `RT60 measures how long echoes take to fade 60 dB (1,000,000× quieter). Huge stone halls ring for seconds; adding foam/curtains drops RT60 cleanly to ${f(c.rt60, 2)} s!`,
    goal: G(
      'Tune a warm concert hall RT60 sweet spot between 1.50 s and 2.10 s.',
      ['Pick a mid-to-large auditorium volume.', 'Balance velvet seats & acoustic drapes.', 'Press Clap in room.'],
      ['Try Volume = 3,500 m³ and Absorption = 15% (~1.7 s)!'],
      (_s, c) => c.rt60 >= 1.5 && c.rt60 <= 2.1,
      (_s, c) => `RT60 is ${f(c.rt60, 2)} s. Tune room volume/absorption into 1.50–2.10 s!`
    ),
    predict: Q('Why do movie theaters wrap walls in thick fabric and carpet floors?', ['To slash RT60 below 0.5 s so dialogue sounds crisp and direct without muddy echoes', 'To keep heat out', 'To bounce claps longer'], 0, 'Porous fabrics absorb reflected sound waves into tiny heat!'),
    quiz: [
      Q('An audience filling empty plastic seats changes concert hall RT60 by…', ['Damping echo noticeably (people + coats absorb lots of sound!)', 'Doubling echo', 'Zero effect'], 0, 'Empty rehearsal rooms echo much more than sold-out halls!'),
      Q('In Sabine’s formula RT60 = 0.161 V / A, doubling absorption area A cuts reverb time…', ['In half', '4× longer', 'Unchanged'], 0, 'RT60 is inversely proportional to total acoustic absorption.'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 0,
      xMax: 4,
      yMin: 0,
      yMax: 100,
      xLabel: 'Time Since Clap (seconds)',
      yLabel: 'Echo Loudness (%)',
      fn: (t) => 100 * Math.exp((-4.6 * t) / Math.max(0.2, c.rt60)),
      curX: Math.min(3.8, c.rt60),
      curLabel: `RT60 = ${f(c.rt60, 2)}s`,
      targetY: 5,
      targetLabel: 'Faded Cleanly',
      step1: `Vol ${s.volM3} m³ · ${s.absorb}% Soft`,
      step2: `RT60 = ${f(c.rt60, 2)} s`,
      banner: 'Big hard stone spaces linger long; soft upholstery absorbs reflections cleanly!',
    }),
  }),
  makeExpLab({
    id: 'compressor_limiter',
    topic: 'Music & Sound',
    lvl: 'Intermediate',
    name: 'Audio dynamic range compressor & limiter',
    blurb: 'Tame sudden loud vocal screams past the threshold without crushing quiet whispered verses!',
    btn: 'Compress track',
    vars: [
      ['inDb', 'Input peak loudness', -20, 0, 2, -4, 'dB'],
      ['ratio', 'Compression ratio (1=Off..10=Brickwall)', 1, 10, 1, 4, ':1'],
    ],
    calc: (s) => {
      const thresh = -12;
      const outDb = s.inDb <= thresh ? s.inDb : thresh + (s.inDb - thresh) / s.ratio;
      const reduction = s.inDb - outDb;
      return { thresh, outDb, reduction };
    },
    formula: (s, c) => `In ${s.inDb} dB (Thresh −12 dB, ${s.ratio}:1) → Out ${f(c.outDb, 1)} dB (−${f(c.reduction, 1)} dB tamed)`,
    main: (c) => ['Output peak', c.outDb, 'dB'],
    read: (c) => [
      ['Output peak level', `${f(c.outDb, 1)} dB`],
      ['Gain reduction', `−${f(c.reduction, 1)} dB`],
    ],
    idea: (s, c) =>
      `A compressor acts like an automatic volume hand: below −12 dB it leaves music untouched; above −12 dB it squeezes extra peaks by ${s.ratio}:1, taming spikes by −${f(c.reduction, 1)} dB!`,
    goal: G(
      'Protect speakers cleanly from a scorching 0 dB scream by squashing output below −10.5 dB.',
      ['Push input loudness to 0 dB.', 'Crank compression ratio high.', 'Press Compress track.'],
      ['At 0 dB input (12 dB over −12 dB threshold), Ratio 8:1 or 10:1 pushes output ≤ −10.5 dB!'],
      (s, c) => s.inDb >= 0 && c.outDb <= -10.5,
      (_s, c) => `Output=${f(c.outDb, 1)} dB. Set input=0 dB and raise ratio ≥ 8:1!`
    ),
    predict: Q('On a 4:1 compressor with −12 dB threshold, a sudden signal hitting −4 dB (+8 dB over threshold) exits at…', ['−10 dB (+2 dB over threshold)', '0 dB', '−20 dB'], 0, '8 dB excess ÷ 4 = 2 dB above −12 dB → −10 dB!'),
    quiz: [
      Q('Setting ratio extremely high (10:1 to ∞:1) turns a compressor into a…', ['Brickwall Peak Limiter (prevents digital clipping!)', 'Bass drum', 'Pitch shifter'], 0, 'Zero peaks exceed ceiling cleanly.'),
      Q('Why do radio stations and podcasts compress speech lightly?', ['Quiet whispers stay clearly audible in noisy cars while shouts never blast ears', 'Saves electricity', 'Removes consonants'], 0, 'Smooth consistent vocal loudness!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Raw Input', value: 24 + s.inDb, max: 24, text: `${s.inDb} dB` },
        { label: 'Out (Tamed)', value: 24 + c.outDb, max: 24, text: `${f(c.outDb, 1)} dB` },
        { label: 'Squashed', value: c.reduction, max: 12, text: `−${f(c.reduction, 1)} dB`, col: '#d97706' },
      ],
      dialPct: c.reduction / 12,
      dialTitle: 'GAIN REDUCTION',
      dialText: `−${f(c.reduction, 1)}dB`,
      step1: `In ${s.inDb} dB (${s.ratio}:1)`,
      step2: `Out ${f(c.outDb, 1)} dB`,
      banner: 'Peaks past −12 dB threshold smoothly fold down so mixes sound punchy without clipping!',
    }),
  }),
  makeExpLab({
    id: 'speaker_crossover_split',
    topic: 'Music & Sound',
    lvl: 'Intermediate',
    name: 'Speaker 2-way woofer/tweeter crossover',
    blurb: 'Route deep bass safely into giant woofers and crisp treble into tiny tweeters at the crossover frequency!',
    btn: 'Route audio bands',
    vars: [
      ['freq', 'Test audio note', 100, 8000, 100, 1500, 'Hz'],
      ['xover', 'Crossover split f_c', 1000, 4000, 250, 2000, 'Hz'],
    ],
    calc: (s) => {
      const wooferPct = (1 / (1 + Math.pow(s.freq / s.xover, 2))) * 100;
      const tweeterPct = 100 - wooferPct;
      return { wooferPct, tweeterPct };
    },
    formula: (s, c) => `${s.freq} Hz (split ${s.xover} Hz) → Woofer ${f(c.wooferPct, 0)}% · Tweeter ${f(c.tweeterPct, 0)}%`,
    main: (c) => ['Tweeter share', c.tweeterPct, '%'],
    read: (c) => [
      ['Low-driver Woofer', `${f(c.wooferPct, 0)}%`],
      ['High-driver Tweeter', `${f(c.tweeterPct, 0)}%`],
    ],
    idea: (s, c) =>
      `A single cone cannot vibrate fast at 18 kHz AND push deep 40 Hz room bass simultaneously! An LC/RC crossover splits ${s.freq} Hz cleanly: ${f(c.wooferPct, 0)}% to Woofer, ${f(c.tweeterPct, 0)}% to Tweeter.`,
    goal: G(
      'Find the exact 50% / 50% crossover balance point at 2,500 Hz.',
      ['Set crossover split to 2,500 Hz.', 'Match test audio tone to 2,500 Hz.', 'Press Route audio bands.'],
      ['Set freq = 2,500 Hz and crossover = 2,500 Hz!'],
      (s, c) => s.xover === 2500 && Math.abs(c.tweeterPct - 50) <= 2,
      (_s, c) => `Split is ${f(c.wooferPct, 0)}%/${f(c.tweeterPct, 0)}%. Match freq=xover=2,500 Hz!`
    ),
    predict: Q('Sending 100-watt deep 40 Hz bass directly into a tiny fragile dome tweeter without a high-pass crossover will…', ['Burn out or shred the tiny tweeter voice coil immediately', 'Boost clarity', 'Double subwoofer depth'], 0, 'Crossovers block destructive low frequencies from tiny tweeters!'),
    quiz: [
      Q('Which circuit filters pass deep bass to the Woofer vs sparkle treble to the Tweeter?', ['Low-pass → Woofer, High-pass → Tweeter', 'Both low-pass', 'Direct battery'], 0, 'Complementary filters divide frequency bands without energy loss.'),
      Q('At the exact crossover frequency f_c, power divides between woofer and tweeter at…', ['50% / 50% (−3 dB each)', '100% / 0%', '0% / 0%'], 0, 'Half-power point keeps combined room response completely flat!'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: 'Woofer (Low)',
      rightLbl: 'Tweeter (High)',
      leftVal: c.wooferPct,
      rightVal: c.tweeterPct,
      unit: '%',
      tiltDeg: ((c.tweeterPct - 50) / 50) * 14,
      step1: `Note ${s.freq} Hz`,
      step2: `Woofer ${f(c.wooferPct, 0)}% / Tweet ${f(c.tweeterPct, 0)}%`,
      banner: 'Complementary filters protect tiny tweeters and route heavy bass to big woofers!',
    }),
  }),
  makeExpLab({
    id: 'woodwind_reed_pipe',
    topic: 'Music & Sound',
    lvl: 'Beginner',
    name: 'Open flute vs closed clarinet pitch drop',
    blurb: 'Compare an open-both-ends flute against a closed-mouthpiece clarinet of equal tube length—hear a full OCTAVE drop!',
    btn: 'Blow wind pipe',
    vars: [
      ['lenCm', 'Tube length L', 20, 100, 5, 50, 'cm'],
      ['closed', 'End (0=Open Flute, 1=Closed Clarinet)', 0, 1, 1, 0, ''],
    ],
    calc: (s) => {
      const lM = s.lenCm / 100;
      const denom = s.closed ? 4 * lM : 2 * lM;
      const hz = 343 / denom;
      return { hz, closed: s.closed };
    },
    formula: (s, c) => `${s.closed ? 'Closed λ=4L' : 'Open λ=2L'} (${s.lenCm} cm) → Fundamental = ${f(c.hz, 0)} Hz`,
    main: (c) => ['Fundamental pitch', c.hz, 'Hz'],
    read: (c) => [
      ['Sounding note freq', `${f(c.hz, 0)} Hz`],
      ['Harmonics allowed', c.closed ? 'Odd only (1f, 3f, 5f)' : 'All (1f, 2f, 3f…)'],
    ],
    idea: (s, c) =>
      `Closing ONE end forces an air node at the mouthpiece, stretching fundamental wavelength from 2L to 4L—making clarinets sound a full octave deeper (${f(c.hz, 0)} Hz) than equal-length flutes!`,
    goal: G(
      'Sound a deep 171 Hz tone (±5 Hz) from a compact 50 cm tube by switching physics boundary!',
      ['Set tube length L = 50 cm.', 'Toggle Closed Clarinet mode (1).', 'Press Blow wind pipe.'],
      ['343 ÷ (4 × 0.50 m) = 171.5 Hz!'],
      (s, c) => s.lenCm === 50 && s.closed === 1 && Math.abs(c.hz - 171.5) <= 5,
      (_s, c) => `Pitch=${f(c.hz, 0)} Hz. Set length 50 cm & Closed Clarinet!`
    ),
    predict: Q('Covering the bottom of a plastic recorder/pipe makes its fundamental note jump…', ['Down ONE full octave (half the frequency!)', 'Up one octave', 'Unchanged'], 0, 'Wavelength doubles from 2L to 4L → frequency halves!'),
    quiz: [
      Q('Which harmonics sound inside a closed-one-end clarinet tube?', ['Odd harmonics only (1f, 3f, 5f…)', 'All integer harmonics', 'Even harmonics only'], 0, 'Node at mouthpiece + antinode at bell forbids even harmonics!'),
      Q('Opening finger holes progressively higher up a flute makes the effective vibrating air column…', ['Shorter, raising pitch higher', 'Longer, lowering pitch', 'Silent'], 0, 'Shorter L = shorter λ = higher frequency.'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: s.closed ? 1.5 : 3.0,
      amp: 46,
      speed: 5 + c.hz / 180,
      unitTag: `${f(c.hz, 0)} Hz (${s.closed ? '4L' : '2L'})`,
      step1: `${s.closed ? 'Closed End (λ=4L)' : 'Open Both Ends (λ=2L)'}`,
      step2: `${f(c.hz, 0)} Hz`,
      banner: 'Closing one pipe end doubles standing wavelength and drops pitch an octave!',
    }),
  }),
  makeExpLab({
    id: 'mic_polar_pickup',
    topic: 'Music & Sound',
    lvl: 'Intermediate',
    name: 'Cardioid microphone off-axis rejection',
    blurb: 'Rotate a stage singer’s mic away from noisy drum amps—use cardioid directionality to block stage feedback!',
    btn: 'Test mic angle',
    vars: [['deg', 'Noise source angle θ (0=Front, 180=Rear)', 0, 180, 10, 120, '°']],
    calc: (s) => {
      // Cardioid sensitivity r = 0.5 * (1 + cos(theta))
      const sensPct = Math.max(2, 50 * (1 + Math.cos((s.deg * Math.PI) / 180)));
      const dbCut = 20 * Math.log10(sensPct / 100);
      return { sensPct, dbCut };
    },
    formula: (s, c) => `Angle ${s.deg}° → Sensitivity ${f(c.sensPct, 0)}% (${f(c.dbCut, 1)} dB rejected)`,
    main: (c) => ['Mic sensitivity', c.sensPct, '%'],
    read: (c) => [
      ['Pickup strength', `${f(c.sensPct, 0)}%`],
      ['Stage bleed reduction', `${f(c.dbCut, 1)} dB`],
    ],
    idea: (s, c) =>
      `A cardioid mic traces a heart-shaped pickup (½ + ½ cos θ): wide-open 100% straight ahead at 0°, down to ${f(c.sensPct, 0)}% at ${s.deg}°, and near dead-null right behind at 180°!`,
    goal: G(
      'Aim the mic’s rear null point cleanly to reject noisy stage monitors below 5% pickup.',
      ['Point the unwanted speaker toward the mic rear null (180°).', 'Press Test mic angle.'],
      ['180° hits cos(180°)=−1 → ~2% null!'],
      (_s, c) => c.sensPct <= 5,
      (_s, c) => `Sensitivity=${f(c.sensPct, 0)}%. Aim unwanted noise to rear 180°!`
    ),
    predict: Q('Where should a live concert sound engineer place floor monitor wedges around a Cardioid vocal mic?', ['Directly behind the back (180° null) of the microphone', 'In front (0°)', 'On top'], 0, '180° sits in the deepest rejection null, preventing squealing feedback!'),
    quiz: [
      Q('An Omnidirectional microphone captures sound evenly from…', ['All 360° directions equally', 'Only 0°', 'Only 180°'], 0, 'Great for ambient rooms, bad near loud PA speakers!'),
      Q('At 90° directly to the side, a classic cardioid mic picks up…', ['50% pressure (−6 dB)', '0%', '100%'], 0, '0.5 × (1 + cos 90°) = 0.50!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'orbit',
      angleRad: 0.5,
      radiusPct: 0.35 + (c.sensPct / 100) * 0.65,
      speedScale: 0.8 + c.sensPct / 100,
      emoji: '🎤',
      centerLabel: `Angle ${s.deg}° (${f(c.sensPct, 0)}%)`,
      step1: `Noise Angle ${s.deg}°`,
      step2: `${f(c.dbCut, 1)} dB cut`,
      banner: 'Cardioid microphones focus forward at 0° and reject noisy amps behind 180°!',
    }),
  }),
  makeExpLab({
    id: 'analog_vinyl_eq',
    topic: 'Music & Sound',
    lvl: 'Intermediate',
    name: 'Nyquist audio bitrate & MP3 compression',
    blurb: 'Balance audio sample rate & bit depth—see why lossless CD tracks take 10× more megabytes than streaming MP3!',
    btn: 'Encode song track',
    vars: [
      ['kbps', 'Streaming bitrate', 64, 1411, 64, 320, 'kbps'],
      ['mins', 'Song length', 1, 10, 1, 4, 'min'],
    ],
    calc: (s) => {
      const mb = (s.kbps * 1000 * (s.mins * 60)) / (8 * 1024 * 1024);
      const ratio = 1411 / s.kbps;
      return { mb, ratio };
    },
    formula: (s, c) => `${s.mins} min @ ${s.kbps} kbps = ${f(c.mb, 1)} MB (${f(c.ratio, 1)}× smaller than CD!)`,
    main: (c) => ['Audio file size', c.mb, 'MB'],
    read: (c) => [
      ['Total track size', `${f(c.mb, 2)} MB`],
      ['Compression vs CD', `${f(c.ratio, 1)}:1`],
    ],
    idea: (_s, c) =>
      `Uncompressed CD stereo eats 1,411 kbps. Psychoacoustic codecs (MP3/AAC) drop quiet sounds masked by loud notes, shrinking track files ${f(c.ratio, 1)}× down to ${f(c.mb, 1)} MB!`,
    goal: G(
      'Fit a 5-minute studio track into < 8.0 MB with transparent 192+ kbps quality.',
      ['Set song length to 5 minutes.', 'Pick bitrate near 192 kbps (good quality yet tiny file).', 'Press Encode song track.'],
      ['5 min × 192 kbps ≈ 6.9 MB!'],
      (s, c) => s.mins >= 5 && s.kbps >= 192 && c.mb <= 8.0,
      (_s, c) => `File=${f(c.mb, 1)} MB. Set 5+ min at ~192 kbps!`
    ),
    predict: Q('How do MP3 and AAC shrink music files 5×–10× without sounding broken?', ['Perceptual masking discards frequencies our human ears cannot hear underneath louder sounds', 'Songs play faster', 'Stereo converts to mono'], 0, 'Psychoacoustics trims inaudible masked frequency bands!'),
    quiz: [
      Q('Uncompressed CD stereo audio (44.1 kHz × 16-bit × 2 channels) streams at…', ['1,411 kbps', '128 kbps', '56 kbps'], 0, '44,100 × 16 × 2 = 1,411,200 bits/sec.'),
      Q('Moving from 64 kbps heavily muffled audio to 256 kbps raises file size by…', ['4×', '16×', '2×'], 0, 'Bitrate × Duration = Exact File Size!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'CD Uncompressed', value: (1411 * 1000 * s.mins * 60) / (8 * 1024 * 1024), max: 110, text: `${f((1411 * 1000 * s.mins * 60) / (8 * 1024 * 1024), 1)} MB` },
        { label: 'Encoded File', value: c.mb, max: 110, text: `${f(c.mb, 1)} MB` },
      ],
      dialPct: Math.min(1, s.kbps / 1411),
      dialTitle: 'BITRATE',
      dialText: `${s.kbps}k`,
      step1: `${s.mins} min @ ${s.kbps} kbps`,
      step2: `${f(c.mb, 1)} MB (${f(c.ratio, 1)}:1)`,
      banner: 'Perceptual audio codecs squeeze files dramatically while preserving crystal timbre!',
    }),
  }),
  makeExpLab({
    id: 'vibrato_fm_pitch',
    topic: 'Music & Sound',
    lvl: 'Beginner',
    name: 'String vibrato expressive pitch wobble',
    blurb: 'Roll your finger lightly across a violin fret—add expressive ±cents vibrato warmth to static robotic pitches!',
    btn: 'Add string vibrato',
    vars: [
      ['rateHz', 'Vibrato wobble speed', 1, 10, 1, 5, 'Hz'],
      ['cents', 'Pitch depth (±cents)', 0, 80, 10, 30, 'cents'],
    ],
    calc: (s) => {
      const fLow = 440 * Math.pow(2, -s.cents / 1200);
      const fHigh = 440 * Math.pow(2, s.cents / 1200);
      const spanHz = fHigh - fLow;
      return { fLow, fHigh, spanHz };
    },
    formula: (s, c) => `${s.rateHz} Hz wobble, ±${s.cents} cents → Swings ${f(c.fLow, 1)}..${f(c.fHigh, 1)} Hz (${f(c.spanHz, 1)} Hz span)`,
    main: (c) => ['Pitch swing span', c.spanHz, 'Hz'],
    read: (c) => [
      ['Swing range around A4', `${f(c.fLow, 1)}–${f(c.fHigh, 1)} Hz`],
      ['Musical feel', c.spanHz < 3 ? 'Straight pure tone' : c.spanHz <= 20 ? 'Warm singing vibrato ✓' : 'Wild siren wobble!'],
    ],
    idea: (s, c) =>
      `Musicians breathe warmth into held notes by oscillating pitch smoothly ~5–6 times/sec across ±25–40 cents (${f(c.spanHz, 1)} Hz sweep), helping notes soar smoothly over orchestras!`,
    goal: G(
      'Dial in a classic singing concert violin vibrato (rate 5–6 Hz, swing span 12–22 Hz).',
      ['Set vibrato speed around 5–6 Hz.', 'Tune depth ±25–40 cents.', 'Press Add string vibrato.'],
      ['5–6 Hz speed with ±30 cents gives 15.3 Hz rich vocal warmth!'],
      (s, c) => s.rateHz >= 5 && s.rateHz <= 6 && c.spanHz >= 12 && c.spanHz <= 22,
      (s, c) => `Rate=${s.rateHz} Hz, Span=${f(c.spanHz, 1)} Hz. Try 5–6 Hz & ±30 cents!`
    ),
    predict: Q('How many musical "cents" span ONE half-step semitone on a piano?', ['100 cents', '10 cents', '1,000 cents'], 0, '1 octave = 12 semitones × 100 cents = 1,200 cents!'),
    quiz: [
      Q('While Tremolo oscillates volume loudness, Vibrato smoothly oscillates…', ['Pitch frequency', 'Tempo', 'String thickness'], 0, 'Vibrato = gentle periodic FM pitch modulation.'),
      Q('Swinging pitch wider than ±100 cents sounds like…', ['Drifting out of tune across neighbor keys!', 'Subtle warmth', 'Pure silence'], 0, 'Over ±50 cents blurs pitch identity into a siren wobble.'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 2.0 + s.cents / 60,
      amp: 28 + s.cents * 0.4,
      speed: 3 + s.rateHz * 0.9,
      unitTag: `${s.rateHz} Hz · ±${s.cents}¢`,
      step1: `Rate: ${s.rateHz} wobbles/sec`,
      step2: `Span: ${f(c.spanHz, 1)} Hz`,
      banner: 'Gentle 5–6 Hz pitch oscillations bring robotic tones alive with human expression!',
    }),
  }),

  // ===== Environment (+10 -> 20) =====
  makeExpLab({
    id: 'soil_erosion_cover',
    topic: 'Environment',
    lvl: 'Beginner',
    name: 'Root cover & topsoil erosion control',
    blurb: 'Pour tropical storm rain onto bare plowed dirt vs rooted forest floor—watch precious fertile soil wash away or stay locked!',
    btn: 'Pour storm rain',
    vars: [
      ['cover', 'Plant & root canopy cover', 0, 100, 10, 70, '%'],
      ['rain', 'Storm intensity', 20, 120, 10, 60, 'mm/hr'],
    ],
    calc: (s) => {
      const bareLoss = s.rain * 0.45;
      const lossTons = bareLoss * Math.pow(1 - s.cover / 105, 1.8);
      const savedPct = (1 - lossTons / Math.max(0.1, bareLoss)) * 100;
      return { lossTons, savedPct };
    },
    formula: (s, c) => `${s.cover}% Cover under ${s.rain} mm/hr storm → Eroded Soil = ${f(c.lossTons, 1)} tons/ha (${f(c.savedPct, 0)}% protected)`,
    main: (c) => ['Topsoil lost', c.lossTons, 't/ha'],
    read: (c) => [
      ['Soil washed away', `${f(c.lossTons, 1)} tons/ha`],
      ['Topsoil saved', `${f(c.savedPct, 0)}%`],
    ],
    idea: (_s, c) =>
      `Leaves cushion raindrops while dense root webs stitch topsoil crumbs together! Keeping strong cover saves ${f(c.savedPct, 0)}% of centuries-old fertile soil during heavy downpours.`,
    goal: G(
      'Protect ≥ 85% of topsoil during a fierce 100 mm/hr monsoon storm.',
      ['Set storm intensity to 100 mm/hr.', 'Restore plant canopy & cover-crop roots high.', 'Press Pour storm rain.'],
      ['Plant cover ≥ 70% binds soil saving >85%!'],
      (s, c) => s.rain >= 100 && c.savedPct >= 85,
      (s, c) => `Saved ${f(c.savedPct, 0)}% under ${s.rain} mm/hr. Set rain 100 & raise cover ≥ 70%!`
    ),
    predict: Q('Why do farmers plant winter cover crops on bare fields between harvests?', ['Leaves shield soil from rain splash and living roots hold topsoil tightly against wind/runoff', 'They freeze worms', 'Rocks dissolve'], 0, 'Root mats prevent gully erosion and store organic carbon!'),
    quiz: [
      Q('It takes nature roughly how long to build just 2–3 cm of rich living topsoil?', ['Hundreds of years (~200–1,000 yrs)', 'One weekend', '5 hours'], 0, 'Protecting existing topsoil is critical for global food!'),
      Q('Planted terraces step hillsides horizontally mainly to…', ['Slow rainwater speed dramatically so soil settles and soaks in', 'Speed rivers up', 'Block sunlight'], 0, 'Slower runoff loses exponentially less sediment!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `Monsoon Rain (${s.rain} mm/hr)`,
      midLbl: `Plant & Root Cover (${s.cover}%)`,
      botLbl: `Soil Loss: ${f(c.lossTons, 1)} t/ha`,
      passPct: 1 - c.savedPct / 100,
      step1: `${s.cover}% Plant Cover`,
      step2: `${f(c.savedPct, 0)}% Saved ✓`,
      banner: 'Roots & leaf mulch cushion heavy rain drops so fertile topsoil stays anchored!',
    }),
  }),
  makeExpLab({
    id: 'lake_eutrophication',
    topic: 'Environment',
    lvl: 'Intermediate',
    name: 'Fertilizer runoff & algal dead zones',
    blurb: 'Track nitrogen runoff washing into coastal bays—see algal blooms choke out underwater oxygen for fish!',
    btn: 'Test bay runoff',
    vars: [['runoff', 'Nitrogen fertilizer runoff', 10, 100, 10, 40, 'kg/ha']],
    calc: (s) => {
      const algaePct = Math.min(100, s.runoff * 1.1);
      const doMgL = Math.max(0.5, 9.2 - s.runoff * 0.085);
      return { algaePct, doMgL, hypoxia: doMgL < 3.0 };
    },
    formula: (_s, c) => `Algae Bloom ${f(c.algaePct, 0)}% → Dissolved Oxygen = ${f(c.doMgL, 1)} mg/L (${c.hypoxia ? 'HYPOXIC DEAD ZONE!' : 'Healthy Fish ✓'})`,
    main: (c) => ['Dissolved O₂', c.doMgL, 'mg/L'],
    read: (c) => [
      ['Water oxygen', `${f(c.doMgL, 1)} mg/L`],
      ['Bay health', c.hypoxia ? 'Dead zone (<3 mg/L)' : 'Healthy reef/fish ✓'],
    ],
    idea: (_s, c) =>
      `Excess fertilizer feeds massive surface algae mats; when algae die and sink, decomposing bacteria consume oxygen down to ${f(c.doMgL, 1)} mg/L—forcing fish out of coastal dead zones!`,
    goal: G(
      'Keep bay dissolved oxygen healthy above 6.5 mg/L by cutting excess fertilizer runoff.',
      ['Lower nitrogen fertilizer runoff via precision farming & wetland buffers.', 'Press Test bay runoff.'],
      ['Runoff ≤ 30 kg/ha keeps O₂ ≥ 6.6 mg/L!'],
      (_s, c) => c.doMgL >= 6.5,
      (_s, c) => `Dissolved O₂ is ${f(c.doMgL, 1)} mg/L. Cut runoff ≤ 30 kg/ha!`
    ),
    predict: Q('Counterintuitively, why do exploding green algae blooms end up REMOVING oxygen from deep lake water?', ['Dead algae sink and decomposer bacteria burn up dissolved O₂ breaking them down', 'Algae breathe iron', 'Sunlight freezes water'], 0, 'Bacterial decomposition drives hypoxic dead zones!'),
    quiz: [
      Q('Wetland marshes planted along farm ditches protect lakes by…', ['Filtering and absorbing excess nitrates before water enters bays', 'Making water saltier', 'Heating fish'], 0, 'Natural biofilters clean agricultural runoff!'),
      Q('Below roughly what dissolved oxygen level do crabs and fish suffocate in coastal "dead zones"?', ['< 2–3 mg/L', '< 10 mg/L', '> 8 mg/L'], 0, 'Severe hypoxia (<2 mg/L) wipes out benthic marine life.'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Nitrate Runoff', value: s.runoff, max: 100, text: `${s.runoff} kg/ha` },
        { label: 'Algae Bloom', value: c.algaePct, max: 100, text: `${f(c.algaePct, 0)}%` },
        { label: 'Water Oxygen', value: c.doMgL, max: 10, text: `${f(c.doMgL, 1)} mg/L`, col: c.hypoxia ? '#dc2626' : '#059669' },
      ],
      dialPct: c.doMgL / 9.2,
      dialTitle: 'BAY OXYGEN',
      dialText: `${f(c.doMgL, 1)}`,
      step1: `Runoff: ${s.runoff} kg/ha`,
      step2: c.hypoxia ? 'Dead Zone (<3 mg/L)' : 'Fish Thriving ✓',
      banner: 'Precision fertilizing prevents algal decomposition from stealing underwater oxygen!',
    }),
  }),
  makeExpLab({
    id: 'desalination_ro',
    topic: 'Environment',
    lvl: 'Intermediate',
    name: 'Reverse-osmosis seawater desalination',
    blurb: 'Squeeze salty ocean brine above 27 bar osmotic pressure—forcing pure freshwater cleanly through nanopore membranes!',
    btn: 'Pressurize membrane',
    vars: [['bar', 'Pump pressure', 10, 70, 5, 50, 'bar']],
    calc: (s) => {
      const osmMin = 27;
      const freshLph = s.bar <= osmMin ? 0 : (s.bar - osmMin) * 18;
      return { osmMin, freshLph };
    },
    formula: (s, c) => `Pump ${s.bar} bar vs 27 bar ocean osmosis → Pure Water = ${fm(c.freshLph)} L/hr`,
    main: (c) => ['Freshwater output', c.freshLph, 'L/hr'],
    read: (c) => [
      ['Desalinated flow', `${fm(c.freshLph)} L/hr`],
      ['Minimum osmotic hurdle', '27 bar (seawater)'],
    ],
    idea: (_s, c) =>
      `Natural osmosis pulls freshwater INTO salty brine unless we fight back harder than 27 bar! Pushing 50–65 bar yields ${fm(c.freshLph)} L/hr crisp drinking water while salt stays blocked.`,
    goal: G(
      'Produce at least 600 L/hr of clean drinking water from 35 g/L seawater.',
      ['Push pump pressure well above 27 bar osmotic barrier.', 'Press Pressurize membrane.'],
      ['(61 − 27) × 18 ≈ 612 L/hr → try ≥ 65 bar!'],
      (_s, c) => c.freshLph >= 600,
      (_s, c) => `Output = ${fm(c.freshLph)} L/hr. Raise pressure ≥ 65 bar!`
    ),
    predict: Q('What happens if seawater pump pressure stays BELOW 27 bar across an RO membrane?', ['Natural osmosis runs BACKWARDS or stops freshwater flow completely', 'Water boils', 'Salt melts holes'], 0, 'Must exceed seawater osmotic pressure (~27 bar)!'),
    quiz: [
      Q('How do modern desalination plants cut electricity bills by ~50%?', ['Energy recovery devices capture pressure from exiting brine to help pump incoming seawater', 'Freezing air', 'Boiling saltwater dry'], 0, 'Pressure exchangers recycle rejected brine pressure cleanly!'),
      Q('Why does desalination use RO membranes more than simple boiling stills today?', ['Membrane filtering avoids boiling’s massive 2,260 kJ/kg latent heat energy cost', 'Membranes create salt', 'Boiling removes oxygen'], 0, 'RO costs ~3 kWh/m³ vs huge thermal distillation energy.'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `Seawater Feed (${s.bar} bar)`,
      midLbl: 'Nanopore RO Membrane (27 bar threshold)',
      botLbl: `Pure Drinking Water (${fm(c.freshLph)} L/hr)`,
      passPct: Math.min(1, c.freshLph / 800),
      step1: `Pressure: ${s.bar} bar`,
      step2: `${fm(c.freshLph)} L/hr Pure`,
      banner: 'Beating 27 bar osmotic pressure squeezes pure H₂O past salt-blocking membranes!',
    }),
  }),
  makeExpLab({
    id: 'aquifer_water_table',
    topic: 'Environment',
    lvl: 'Beginner',
    name: 'Aquifer groundwater recharge balance',
    blurb: 'Compare rain soak-in vs city well pumping—avoid dropping the underground water table into dry wells!',
    btn: 'Pump groundwater',
    vars: [
      ['pump', 'City well pumping', 10, 100, 10, 40, 'ML/day'],
      ['pave', 'Impervious pavement %', 10, 80, 10, 30, '%'],
    ],
    calc: (s) => {
      const recharge = Math.round(70 * (1 - s.pave / 100));
      const net = recharge - s.pump;
      return { recharge, net };
    },
    formula: (_s, c) => `Rain Recharge ${c.recharge} − Pumping ${c.recharge - c.net} = ${c.net >= 0 ? '+' : ''}${c.net} ML/day`,
    main: (c) => ['Aquifer net', c.net, 'ML/d'],
    read: (c) => [
      ['Natural rain recharge', `${c.recharge} ML/day`],
      ['Water table trend', c.net >= 0 ? 'Recharging / Steady ✓' : 'Overdraft! Wells sinking'],
    ],
    idea: (_s, c) =>
      `Permeable parks & soil soak rain deep into aquifers (${c.recharge} ML/day); asphalt pavement sheds water down storm drains instead! Keeping pumping ≤ recharge sustains drinking wells forever.`,
    goal: G(
      'Supply a city pumping 40 ML/day sustainably (aquifer balance ≥ 0) using permeable surfaces!',
      ['Set pumping to 40 ML/day.', 'Replace excess concrete pavement with parks/permeable brick until recharge catches up.', 'Press Pump groundwater.'],
      ['Keep pavement ≤ 40% so recharge ≥ 42 ML/day!'],
      (s, c) => s.pump >= 40 && c.net >= 0,
      (_s, c) => `Net=${c.net} ML/d (recharge ${c.recharge}). Keep pump ≥40 & cut pavement ≤40%!`
    ),
    predict: Q('Replacing urban asphalt parking lots with permeable gravel pavers & rain gardens causes local aquifers to…', ['Recharge faster as rainwater filters underground instead of flooding gutters', 'Dry up faster', 'Turn salty'], 0, 'Sponge-city permeability replenishes groundwater cleanly!'),
    quiz: [
      Q('Over-pumping deep clay aquifers year after year can trigger irreversible…', ['Land subsidence (ground actually sinks meters downward!)', 'Earthquakes stops', 'Volcano growth'], 0, 'Collapsed underground pore space cannot easily puff back open.'),
      Q('Around 30% of all liquid freshwater on Earth is stored inside…', ['Underground aquifers (far more than all rivers and lakes combined!)', 'Clouds', 'Leaves'], 0, 'Groundwater is humanity’s vital hidden reservoir.'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: 'Rain Recharge',
      rightLbl: 'Well Pumping',
      leftVal: c.recharge,
      rightVal: s.pump,
      unit: 'ML',
      tiltDeg: Math.max(-16, Math.min(16, (s.pump - c.recharge) * 0.25)),
      step1: `Recharge: ${c.recharge} ML/d`,
      step2: `Balance: ${c.net >= 0 ? '+' : ''}${c.net} ML/d`,
      banner: 'More green soil & less pumping stops underground wells from sinking dry!',
    }),
  }),
  makeExpLab({
    id: 'methane_vs_co2_gwp',
    topic: 'Environment',
    lvl: 'Intermediate',
    name: 'Methane vs CO₂ warming potency',
    blurb: 'Compare tons of short-lived fierce Methane (28–80× punch) against long-lived CO₂ over a 100-year horizon!',
    btn: 'Compare gases',
    vars: [
      ['ch4', 'Methane leaks cut', 0, 50, 5, 25, 'Mt'],
      ['co2', 'CO₂ emissions', 500, 2000, 100, 1000, 'Mt'],
    ],
    calc: (s) => {
      const gwp20 = 82;
      const ch4Equiv = s.ch4 * gwp20;
      const pctWarmingPrevented = (ch4Equiv / (s.co2 + ch4Equiv)) * 100;
      return { ch4Equiv, pctWarmingPrevented };
    },
    formula: (s, c) => `${s.ch4} Mt CH₄ cut = ${fm(c.ch4Equiv)} Mt CO₂-eq prevented (20-yr GWP 82×!)`,
    main: (c) => ['CO₂-eq impact', c.ch4Equiv, 'Mt'],
    read: (c) => [
      ['Equivalent CO₂ prevented', `${fm(c.ch4Equiv)} Mt`],
      ['20-yr climate punch saved', `${f(c.pctWarmingPrevented, 1)}%`],
    ],
    idea: (s, c) =>
      `Pound for pound, Methane traps ~82× more heat over 20 years than CO₂! Plugging ${s.ch4} Mt of leaky pipelines/landfills pulls rapid emergency cooling (${fm(c.ch4Equiv)} Mt CO₂-eq)!`,
    goal: G(
      'Offset at least 3,000 Mt CO₂-equivalent near-term warming purely via fast methane leak fixes.',
      ['Increase Methane leaks captured.', 'Press Compare gases.'],
      ['40 Mt CH₄ × 82 = 3,280 Mt CO₂-eq!'],
      (_s, c) => c.ch4Equiv >= 3000,
      (_s, c) => `Saved ${fm(c.ch4Equiv)} Mt CO₂-eq. Cut ≥ 40 Mt methane leaks!`
    ),
    predict: Q('Why do climate scientists target pipeline/landfill Methane cuts as the fastest "emergency brake" on near-term warming?', ['Methane breaks down in ~12 years yet packs 80× stronger short-run trapping, so cutting leaks cools rapidly', 'CO₂ cools Earth', 'Methane turns into gold'], 0, 'Short atmospheric lifetime + huge potency = quick climate win!'),
    quiz: [
      Q('Roughly how long does emitted fossil CO₂ linger warming the climate system?', ['Centuries to millennia', '2 hours', '1 month'], 0, 'Deep ocean & rock weathering absorb CO₂ slowly.'),
      Q('Capturing landfill methane gas to run turbines accomplishes two wins by…', ['Preventing fierce methane leaks AND replacing fossil grid electricity', 'Creating ozone holes', 'Cooling oceans instantly'], 0, 'Combustion converts CH₄ → CO₂ while generating clean baseload power!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Methane (×82)', value: c.ch4Equiv, max: 4500, text: `${fm(c.ch4Equiv)} Mt eq` },
        { label: 'Raw CO₂ Ref', value: s.co2, max: 4500, text: `${s.co2} Mt` },
      ],
      dialPct: c.pctWarmingPrevented / 100,
      dialTitle: '20-YR BRAKE',
      dialText: `${f(c.pctWarmingPrevented, 0)}%`,
      step1: `${s.ch4} Mt CH₄ × 82`,
      step2: `${fm(c.ch4Equiv)} Mt CO₂-eq`,
      banner: 'Plugging small methane leaks delivers massive fast near-term cooling relief!',
    }),
  }),
  makeExpLab({
    id: 'circular_aluminum_recycle',
    topic: 'Environment',
    lvl: 'Beginner',
    name: 'Circular economy aluminum energy saving',
    blurb: 'Compare smelting raw rock ore vs remelting recycled soda cans—watch electricity usage plunge by 95%!',
    btn: 'Smelt aluminum',
    vars: [
      ['recPct', 'Recycled scrap share', 0, 100, 10, 70, '%'],
      ['tons', 'Can output batch', 1, 20, 1, 10, 'tons'],
    ],
    calc: (s) => {
      const virginKwh = 15000;
      const scrapKwh = 750; // 95% saved!
      const avgKwh = (virginKwh * (1 - s.recPct / 100) + scrapKwh * (s.recPct / 100)) * s.tons;
      const maxKwh = virginKwh * s.tons;
      const savedPct = ((maxKwh - avgKwh) / maxKwh) * 100;
      return { avgKwh, savedPct };
    },
    formula: (s, c) => `${s.recPct}% Recycled → ${fm(c.avgKwh / 1000)} MWh used (${f(c.savedPct, 1)}% Energy Saved!)`,
    main: (c) => ['Energy saved', c.savedPct, '%'],
    read: (c) => [
      ['Total batch electricity', `${fm(c.avgKwh / 1000)} MWh`],
      ['Electricity saved vs ore', `${f(c.savedPct, 1)}%`],
    ],
    idea: (_s, c) =>
      `Extracting brand-new aluminum from bauxite ore burns 15,000 kWh per ton; remelting clean cans needs just 750 kWh—saving ${f(c.savedPct, 1)}% energy indefinitely without losing strength!`,
    goal: G(
      'Slash smelting electricity by at least 85% via closed-loop can recycling.',
      ['Push recycled scrap share high.', 'Press Smelt aluminum.'],
      ['90%+ recycled cans cuts energy > 85%!'],
      (_s, c) => c.savedPct >= 85,
      (_s, c) => `Saved ${f(c.savedPct, 1)}%. Raise recycled share ≥ 90%!`
    ),
    predict: Q('About how many times can pure metal like aluminum cans be melted and recycled without losing strength?', ['Infinitely many times', 'Twice max', 'Once only'], 0, 'Pure elements never degrade like torn short paper fibers!'),
    quiz: [
      Q('Recycling 1 aluminum can saves enough electricity to run a laptop/TV for…', ['~3 hours!', '2 seconds', '10 years'], 0, '95% energy savings makes aluminum the king of recycling!'),
      Q('A "Circular Economy" minimizes waste by designing products to be…', ['Repaired, remanufactured, and cleanly separated back into high-value loops', 'Burned weekly', 'Glued forever'], 0, 'Keeping materials circulating at peak value!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Raw Ore Cost', value: 15, max: 15, text: '15.0 MWh/t' },
        { label: 'Your Mix Cost', value: c.avgKwh / (s.tons * 1000), max: 15, text: `${f(c.avgKwh / (s.tons * 1000), 1)} MWh/t` },
      ],
      dialPct: c.savedPct / 100,
      dialTitle: 'ENERGY SAVED',
      dialText: `${f(c.savedPct, 0)}%`,
      step1: `${s.recPct}% Recycled Scrap`,
      step2: `${f(c.savedPct, 1)}% Energy Cut`,
      banner: 'Remelting cans skips energy-hungry ore electrolysis → saves 95% electricity!',
    }),
  }),
  makeExpLab({
    id: 'wildlife_corridor_edge',
    topic: 'Environment',
    lvl: 'Intermediate',
    name: 'Habitat corridors vs island extinction',
    blurb: 'Connect isolated forest patches with wild green bridges—watch fragmented island extinction risk plummet!',
    btn: 'Link forest habitats',
    vars: [['links', 'Wildlife overpass bridges', 0, 6, 1, 2, 'bridges']],
    calc: (s) => {
      const geneFlow = Math.min(98, 22 + s.links * 13);
      const survivePct = Math.min(99, 38 + Math.pow(s.links, 0.85) * 14);
      return { geneFlow, survivePct };
    },
    formula: (s, c) => `${s.links} Corridors → Genetic Exchange ${c.geneFlow}% · 50-Yr Species Survival = ${f(c.survivePct, 0)}%`,
    main: (c) => ['Survival odds', c.survivePct, '%'],
    read: (c) => [
      ['Genetic flow between patches', `${c.geneFlow}%`],
      ['50-yr species persistence', `${f(c.survivePct, 0)}%`],
    ],
    idea: (_s, c) =>
      `Highways slice one rich forest into tiny isolated islands vulnerable to inbreeding and famine. Even narrow vegetated overpasses restore genetic exchange (${c.geneFlow}%) and lift survival to ${f(c.survivePct, 0)}%!`,
    goal: G(
      'Protect endangered wildlife cleanly above 90% 50-year persistence across highway-split parks.',
      ['Build wildlife corridor bridges linking parks.', 'Press Link forest habitats.'],
      ['5+ corridors boost survival past 93%!'],
      (_s, c) => c.survivePct >= 90,
      (_s, c) => `Survival = ${f(c.survivePct, 0)}%. Add ≥ 5 wildlife corridors!`
    ),
    predict: Q('Why do ONE large connected national park support far more species than 10 tiny scattered parks of the same total acreage?', ['Connected habitat keeps breeding populations large and eliminates harmful highway edge stress', 'Small parks lack gravity', 'Trees hate squares'], 0, 'Island Biogeography favors size & connectivity!'),
    quiz: [
      Q('Famous Banff National Park vegetated highway overpasses cut deer/elk road collisions by…', ['Over 80%!', '0%', '10%'], 0, 'Protecting both animals and drivers simultaneously!'),
      Q('Connecting isolated populations mainly prevents…', ['Harmful genetic inbreeding and local extinction after droughts/fires', 'Rain', 'Photosynthesis'], 0, 'Rescue effect + genetic diversity.'),
    ],
    viz: (s, c) => ({
      kind: 'neuralGrid',
      nodes: ['North Park', 'Bridge A', 'River', 'Bridge B', 'South Park'],
      activeNodes: Math.min(5, Math.max(2, s.links)),
      signalSpeed: 0.9 + s.links * 0.15,
      col: '#16a34a',
      step1: `${s.links} Wildlife Bridges`,
      step2: `${f(c.survivePct, 0)}% Survival ✓`,
      banner: 'Green overpasses reconnect fractured habitats into thriving breeding corridors!',
    }),
  }),
  makeExpLab({
    id: 'bioaccumulation_mercury',
    topic: 'Environment',
    lvl: 'Intermediate',
    name: 'Food-chain toxin biomagnification',
    blurb: 'Trace microscopic water mercury rising 10× at every predator step from plankton up to giant apex tuna!',
    btn: 'Trace food web',
    vars: [['tier', 'Trophic level (1=Plankton..5=Apex Tuna)', 1, 5, 1, 4, 'tier']],
    calc: (s) => {
      const names = ['Plankton', 'Anchovy', 'Mackerel', 'Salmon', 'Apex Tuna'];
      const ppb = Math.pow(10, s.tier - 1);
      return { ppb, tierName: names[s.tier - 1] };
    },
    formula: (s, c) => `Level ${s.tier} (${c.tierName}) → Toxin Burden = ${c.ppb.toLocaleString()}× water concentration!`,
    main: (c) => ['Toxin concentration', c.ppb, '×'],
    read: (c) => [
      ['Animal', c.tierName],
      ['Accumulated toxin', `${c.ppb.toLocaleString()} ppb`],
    ],
    idea: (_s, c) =>
      `Persistent fat-soluble pollutants like mercury and DDT aren’t flushed cleanly out of bodies—each predator eats thousands of lower prey, magnifying toxins to ${c.ppb.toLocaleString()} ppb at ${c.tierName}!`,
    goal: G(
      'Observe the full 10,000× biomagnification jump at Level 5 Apex Tuna.',
      ['Climb up to trophic tier 5.', 'Press Trace food web.'],
      ['Tier 5 multiplies starting 1 ppb up to 10,000 ppb!'],
      (s) => s.tier === 5,
      (_s, c) => `At ${c.tierName} (${c.ppb} ppb). Climb to Tier 5 Apex Tuna!`
    ),
    predict: Q('Why did bald eagles and ospreys nearly vanish in the 1960s from tiny trace DDT sprayed on insects?', ['Biomagnification concentrated persistent DDT thousands of times into fish-eating raptors, thinning eggshells', 'DDT tasted good', 'Eagles ate dirt'], 0, 'Rachel Carson’s Silent Spring showed top predators suffer hardest!'),
    quiz: [
      Q('For minimal mercury intake, which seafood sits LOWER on the marine food pyramid?', ['Small short-lived sardines/anchovies rather than giant old tuna/swordfish', 'Old giant sharks', 'Huge marlin'], 0, 'Lower tier + shorter lifespan = vastly lower mercury!'),
      Q('Biomagnification requires a chemical to be…', ['Persistent (slow to break down) and fat-storing', 'Evaporating in 1 second', 'Pure water'], 0, 'Chemicals that flush out rapidly don’t biomagnify.'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 1,
      xMax: 5,
      yMin: 0,
      yMax: 10500,
      xLabel: 'Food Chain Step (1=Plankton → 5=Apex Tuna)',
      yLabel: 'Toxin (ppb)',
      fn: (t) => Math.pow(10, Math.max(0, t - 1)),
      curX: s.tier,
      curLabel: `${c.tierName}: ${c.ppb} ppb`,
      step1: `Step ${s.tier}: ${c.tierName}`,
      step2: `${c.ppb.toLocaleString()}× concentrated`,
      banner: 'Persistent chemicals compound ~10× per predator step up the food chain!',
    }),
  }),
  makeExpLab({
    id: 'compost_c_n_ratio',
    topic: 'Environment',
    lvl: 'Beginner',
    name: 'Compost Carbon-Nitrogen pile thermophile',
    blurb: 'Mix dry brown leaves (Carbon) and green kitchen scraps (Nitrogen) right around 30:1 to fire up 60 °C steaming compost!',
    btn: 'Mix compost pile',
    vars: [
      ['browns', 'Dry brown leaves (C)', 10, 60, 5, 30, 'parts'],
      ['greens', 'Kitchen greens (N)', 1, 10, 1, 1, 'parts'],
    ],
    calc: (s) => {
      const ratio = s.browns / s.greens;
      const idealDist = Math.abs(ratio - 30);
      const pileTemp = Math.max(22, Math.round(62 - idealDist * 1.1));
      return { ratio, pileTemp, hot: pileTemp >= 55 };
    },
    formula: (_s, c) => `C:N Ratio = ${f(c.ratio, 1)}:1 → Core Temp = ${c.pileTemp}°C (${c.hot ? 'Hot Thermophilic ✓' : 'Slow / Smelly'})`,
    main: (c) => ['Compost core temp', c.pileTemp, '°C'],
    read: (c) => [
      ['C:N balance', `${f(c.ratio, 1)} : 1`],
      ['Microbe speed', c.hot ? 'Steaming hot (3–4 wks!) ✓' : c.ratio < 20 ? 'Too soggy/smelly!' : 'Too dry/slow'],
    ],
    idea: (_s, c) =>
      `Aerobic bacteria crave Carbon for fuel and Nitrogen for protein right around 30:1! At ${f(c.ratio, 1)}:1, microbes multiply furiously heating the pile to ${c.pileTemp}°C—sterilizing weed seeds naturally!`,
    goal: G(
      'Ignite hot 55 °C+ thermophilic composting by balancing C:N near 30:1.',
      ['Adjust brown leaves vs kitchen greens so C ÷ N stays between 25:1 and 35:1.', 'Press Mix compost pile.'],
      ['Try 30 parts browns and 1 part greens, or 60 browns + 2 greens!'],
      (_s, c) => c.pileTemp >= 55,
      (_s, c) => `C:N=${f(c.ratio, 1)}:1 (${c.pileTemp}°C). Tune C:N between 25 and 35!`
    ),
    predict: Q('Why does a backyard compost pile full of ONLY wet grass clippings turn stinky and slimy?', ['Too much Nitrogen & water starves oxygen, causing anaerobic rot instead of clean 30:1 aerobic microbes', 'Grass lacks carbon atoms', 'Sun overheats it'], 0, 'Mix dry brown leaves/cardboard for airflow and 30:1 balance!'),
    quiz: [
      Q('What ideal Carbon-to-Nitrogen ratio fuels blazing hot clean compost?', ['~30 : 1', '1 : 1', '500 : 1'], 0, 'Microbes consume ~30g C per 1g N cleanly.'),
      Q('Composting food scraps instead of burying them in sealed landfills stops which potent greenhouse gas?', ['Methane (produced when trapped airless food rots anaerobically)', 'Helium', 'Argon'], 0, 'Aerobic composting returns carbon to living soil without anaerobic methane bursts!'),
    ],
    viz: (s, c) => ({
      kind: 'particles',
      count: 24,
      speedScale: c.hot ? 2.2 : 0.8,
      chamberLbl: `C:N ${f(c.ratio, 1)}:1 · ${c.pileTemp}°C`,
      hotness: (c.pileTemp - 20) / 45,
      step1: `Ratio ${f(c.ratio, 1)}:1`,
      step2: `${c.pileTemp}°C ${c.hot ? '(Active!)' : '(Slow)'}`,
      banner: 'Balancing ~30:1 browns & greens fuels oxygen-breathing microbes up to 60 °C!',
    }),
  }),
  makeExpLab({
    id: 'air_aqi_pm25',
    topic: 'Environment',
    lvl: 'Beginner',
    name: 'PM2.5 smoke particles & HEPA air filter',
    blurb: 'Watch microscopic 2.5 µm wildfire soot dodge coarse screens yet trap cleanly inside HEPA pleated fibers!',
    btn: 'Filter indoor air',
    vars: [
      ['outAqi', 'Outdoor PM2.5 smoke', 20, 300, 20, 180, 'µg/m³'],
      ['cadr', 'HEPA room exchanges/hr', 0, 8, 1, 5, 'ACH'],
    ],
    calc: (s) => {
      const inPm = s.outAqi / (1 + s.cadr * 1.15);
      const cleanPct = ((s.outAqi - inPm) / s.outAqi) * 100;
      return { inPm, cleanPct };
    },
    formula: (s, c) => `Out ${s.outAqi} µg/m³ @ ${s.cadr} HEPA ACH → Indoor = ${f(c.inPm, 1)} µg/m³ (${f(c.cleanPct, 0)}% removed!)`,
    main: (c) => ['Indoor PM2.5', c.inPm, 'µg/m³'],
    read: (c) => [
      ['Indoor air quality', c.inPm <= 12 ? 'Clean Green AQI ✓' : c.inPm <= 35 ? 'Moderate' : 'Unhealthy smoke'],
      ['Smoke captured', `${f(c.cleanPct, 0)}%`],
    ],
    idea: (_s, c) =>
      `True HEPA mats catch 99.97% of 0.3–2.5 µm soot via diffusion & interception—running 5+ room air changes/hr cleans smoky indoor air down to ${f(c.inPm, 1)} µg/m³!`,
    goal: G(
      'Rescue indoor air down into clean healthy Green zone (≤ 12.0 µg/m³) during heavy 120 µg/m³ smoke.',
      ['Set outdoor smoke to 120 µg/m³.', 'Run strong HEPA air exchanges (≥ 8 ACH).', 'Press Filter indoor air.'],
      ['8 ACH cuts 120 µg/m³ ÷ 10.2 = 11.8 µg/m³!'],
      (s, c) => s.outAqi >= 120 && c.inPm <= 12,
      (_s, c) => `Indoor=${f(c.inPm, 1)} µg/m³. Set Out ≥120 and crank HEPA ACH ≥ 8!`
    ),
    predict: Q('Why can tiny 2.5 µm smoke dust reach deep inside lungs while 50 µm beach sand fails?', ['Tiny PM2.5 floats past nose/throat hairs all the way into alveoli and bloodstream', 'PM2.5 moves faster than wind', 'Sand dissolves'], 0, 'Sub-3 micron aerosols penetrate deepest respiratory airways!'),
    quiz: [
      Q('WHO recommends keeping annual fine PM2.5 cleanly below roughly…', ['5–12 µg/m³', '200 µg/m³', '1,000 µg/m³'], 0, 'Every reduction lowers asthma & heart strain measurably.'),
      Q('True HEPA filters catch ultra-tiny 0.1 µm smoke particles even BETTER than 0.3 µm because…', ['Tiny air-bounced molecules zig-zag via Brownian motion straight into fibers', 'They freeze', 'They glow'], 0, 'Diffusion captures ultra-small nanoparticles reliably!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `Outdoor Smoke: ${s.outAqi} µg/m³`,
      midLbl: `HEPA Pleats (${s.cadr} ACH)`,
      botLbl: `Bedroom Air: ${f(c.inPm, 1)} µg/m³`,
      passPct: Math.max(0.05, c.inPm / s.outAqi),
      step1: `Out ${s.outAqi} → In ${f(c.inPm, 1)} µg/m³`,
      step2: `${f(c.cleanPct, 0)}% Smoke Caught ✓`,
      banner: 'High air-exchange HEPA filtration slashes hazardous indoor smoke over 90%!',
    }),
  }),
];
