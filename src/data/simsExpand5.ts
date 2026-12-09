import type { SimDef } from '../types/sim';
import { f, fm, makeExpLab } from './expLabFactory';
import { G, Q } from '../utils/simLogic';

export const SIMS_EXPAND_5: SimDef[] = [
  // ===== Nutrition (+14 -> 20) =====
  makeExpLab({
    id: 'nut_protein_leucine',
    topic: 'Nutrition',
    lvl: 'Intermediate',
    name: 'Muscle protein synthesis & leucine trigger',
    blurb: 'Meet the ~2.5 g leucine amino threshold per meal to flip mTOR muscle-repair switches fully ON!',
    btn: 'Digest protein meal',
    vars: [['protG', 'Meal protein portion', 5, 50, 5, 25, 'g']],
    calc: (s) => {
      const leuG = s.protG * 0.088;
      const mtorPct = Math.min(100, (leuG / 2.6) * 100);
      return { leuG, mtorPct, triggered: leuG >= 2.5 };
    },
    formula: (s, c) => `${s.protG} g Protein → ${f(c.leuG, 2)} g Leucine (${f(c.mtorPct, 0)}% mTOR Trigger)`,
    main: (c) => ['Leucine dose', c.leuG, 'g'],
    read: (c) => [
      ['Leucine absorbed', `${f(c.leuG, 2)} g`],
      ['Repair switch', c.triggered ? 'Activated ✓' : 'Below 2.5 g threshold'],
    ],
    idea: (_s, c) =>
      `Spreading protein evenly into ~30 g meals supplies ${f(c.leuG, 2)} g leucine—tripping the biological growth switch far better than eating 5 g at breakfast and 70 g at dinner!`,
    goal: G(
      'Cross the 2.5 g leucine muscle-repair threshold cleanly.',
      ['Serve at least 30 g quality protein in one meal.', 'Press Digest protein meal.'],
      ['30 g protein × 8.8% ≈ 2.64 g leucine!'],
      (_s, c) => c.triggered,
      (_s, c) => `Only ${f(c.leuG, 2)} g leucine. Raise protein ≥ 30 g!`
    ),
    predict: Q('Why do sports nutritionists advise 25–35 g protein per meal instead of tiny nibbles all morning?', ['Each sitting needs ~2.5 g leucine to flip mTOR muscle synthesis on cleanly', 'Calories disappear', 'Stomach stops acid'], 0, 'Threshold signaling turns amino acids into tissue repair!'),
    quiz: [
      Q('How many calories does 1 gram of protein provide?', ['4 kcal', '9 kcal', '0 kcal'], 0, 'Protein & carbs = 4 kcal/g; fat = 9 kcal/g.'),
      Q('What are the 9 "essential" amino acids called?', ['Dietary proteins our body cannot synthesize on its own', 'Vitamins', 'Sugars'], 0, 'Must arrive through diverse meals.'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Meal Protein', value: s.protG, max: 50, text: `${s.protG} g` },
        { label: 'Leucine (g)', value: c.leuG, max: 4.5, text: `${f(c.leuG, 2)} g`, col: c.triggered ? '#059669' : '#d97706' },
      ],
      dialPct: c.mtorPct / 100,
      dialTitle: 'REPAIR SWITCH',
      dialText: c.triggered ? 'ON ✓' : 'LOW',
      step1: `${s.protG} g Protein`,
      step2: `${f(c.leuG, 2)} g Leucine`,
      banner: 'Reaching ~2.5 g leucine per sitting activates cellular tissue-building enzymes!',
    }),
  }),
  makeExpLab({
    id: 'nut_fiber_gut_transit',
    topic: 'Nutrition',
    lvl: 'Beginner',
    name: 'Dietary fiber gel & glycemic slowdown',
    blurb: 'Add soluble oat/chia fiber gel alongside starchy carbs—watch blood sugar surge flatten smoothly!',
    btn: 'Digest fiber meal',
    vars: [['fiberG', 'Soluble meal fiber', 0, 20, 2, 8, 'g']],
    calc: (s) => {
      const spikeDropPct = Math.min(48, s.fiberG * 2.4);
      const peakMg = 162 - s.fiberG * 2.2;
      return { spikeDropPct, peakMg };
    },
    formula: (s, c) => `${s.fiberG} g Fiber → Glucose Spike cut −${f(c.spikeDropPct, 0)}% (Peak ${f(c.peakMg, 0)} mg/dL)`,
    main: (c) => ['Peak glucose', c.peakMg, 'mg/dL'],
    read: (c) => [
      ['Spike reduction', `−${f(c.spikeDropPct, 0)}%`],
      ['Peak sugar', `${f(c.peakMg, 0)} mg/dL`],
    ],
    idea: (_s, c) =>
      `Soluble fiber swells into a gentle viscous mesh inside the gut, slowing amylase enzymes so sugar enters blood calmly (${f(c.peakMg, 0)} mg/dL) AND feeding friendly butyrate microbes!`,
    goal: G(
      'Blunt a starchy meal’s glucose spike below 130 mg/dL using natural dietary fiber.',
      ['Boost soluble meal fiber past 15 g.', 'Press Digest fiber meal.'],
      ['16 g fiber drops peak down near 126 mg/dL!'],
      (_s, c) => c.peakMg <= 130,
      (_s, c) => `Peak hit ${f(c.peakMg, 0)} mg/dL. Raise fiber ≥ 16 g!`
    ),
    predict: Q('Why does biting an intact apple raise blood sugar far gentler than drinking apple juice with equal sugar?', ['Whole fruit fiber traps sugars inside intact plant cell walls, slowing gut absorption', 'Juice adds cane sugar', 'Apples contain zero fructose'], 0, 'Intact fiber slows gastric emptying cleanly!'),
    quiz: [
      Q('Gut bacteria ferment soluble fiber into beneficial short-chain fatty acids like…', ['Butyrate (fueling colon cells)', 'Alcohol only', 'Calcium'], 0, 'Microbiome nourishment supports immunity!'),
      Q('Daily fiber target recommended for adults sits around…', ['25–38 grams/day', '2 grams', '300 grams'], 0, 'Beans, berries, oats, and vegetables pack dense fiber.'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `Carb Meal + ${s.fiberG} g Fiber`,
      midLbl: `Viscous Gel Slowdown (−${f(c.spikeDropPct, 0)}%)`,
      botLbl: `Gentle Blood Sugar (${f(c.peakMg, 0)} mg/dL)`,
      passPct: Math.max(0.2, 1 - c.spikeDropPct / 65),
      step1: `${s.fiberG} g Soluble Fiber`,
      step2: `Peak ${f(c.peakMg, 0)} mg/dL`,
      banner: 'Soluble fiber forms a natural gel mesh that paces sugar entry calmly into blood!',
    }),
  }),
  makeExpLab({
    id: 'nut_iron_vitc_pair',
    topic: 'Nutrition',
    lvl: 'Intermediate',
    name: 'Vitamin C boost for plant iron absorption',
    blurb: 'Pair spinach or lentils with lemon/bell pepper—reduce plant Fe³⁺ to Fe²⁺ and multiply iron uptake 3×!',
    btn: 'Absorb meal iron',
    vars: [['vitCMg', 'Vitamin C paired in meal', 0, 120, 15, 45, 'mg']],
    calc: (s) => {
      const absorbPct = 3 + Math.min(12, s.vitCMg * 0.11);
      return { absorbPct };
    },
    formula: (s, c) => `${s.vitCMg} mg Vitamin C → Non-Heme Iron Uptake = ${f(c.absorbPct, 1)}%`,
    main: (c) => ['Iron absorbed', c.absorbPct, '%'],
    read: (c) => [
      ['Absorption rate', `${f(c.absorbPct, 1)}%`],
      ['Boost vs plain', `${f(c.absorbPct / 3, 1)}×`],
    ],
    idea: (_s, c) =>
      `Plant-based non-heme iron normally absorbs poorly (~3%). Vitamin C converts Fe³⁺ chemically into soluble Fe²⁺ inside stomach acid—lifting uptake cleanly to ${f(c.absorbPct, 1)}%!`,
    goal: G(
      'Triple plant iron uptake past 10% just by pairing citrus/pepper Vitamin C!',
      ['Add at least 75 mg Vitamin C to your bean/spinach bowl.', 'Press Absorb meal iron.'],
      ['75+ mg Vitamin C drives absorption past 11%!'],
      (_s, c) => c.absorbPct >= 10,
      (_s, c) => `Only ${f(c.absorbPct, 1)}% absorbed. Add ≥ 75 mg Vitamin C!`
    ),
    predict: Q('Squeezing fresh lemon onto spinach salad dramatically boosts iron absorption because…', ['Ascorbic acid (Vitamin C) reduces iron into its soluble Fe²⁺ form inside the gut', 'Lemon adds iron rocks', 'Fat melts leaves'], 0, 'Simple food chemistry unlocks plant micronutrients!'),
    quiz: [
      Q('Which beverage compounds inhibit meal iron absorption if drunk WITH iron-rich meals?', ['Tannins & polyphenols in black tea/coffee', 'Orange juice', 'Plain water'], 0, 'Wait ~1 hour after meals for tea if iron-deficient.'),
      Q('Iron sits at the core of which vital oxygen-carrying blood molecule?', ['Hemoglobin', 'Insulin', 'Melanin'], 0, 'Zero iron = impaired oxygen delivery!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: `${s.vitCMg}mg Vit C`,
      loadLbl: `${f(c.absorbPct, 1)}% Iron`,
      flowSpeed: 0.1 + c.absorbPct * 0.015,
      dotCount: 10,
      gaugePct: c.absorbPct / 16,
      step1: `Paired: ${s.vitCMg} mg Vit C`,
      step2: `Iron Uptake ${f(c.absorbPct, 1)}%`,
      banner: 'Vitamin C chemically converts plant iron so intestinal transporters grab 3× more!',
    }),
  }),
  makeExpLab({
    id: 'nut_vitd_uvb_synth',
    topic: 'Nutrition',
    lvl: 'Intermediate',
    name: 'Sunlight UVB Vitamin D3 skin synthesis',
    blurb: 'Catch midday UVB photons at your latitude to convert skin cholesterol into active Vitamin D3 safely!',
    btn: 'Synthesize Vitamin D',
    vars: [
      ['mins', 'Midday sun exposure', 5, 45, 5, 15, 'min'],
      ['uv', 'UV index (1=Winter..9=Summer)', 1, 9, 1, 6, 'UV'],
    ],
    calc: (s) => {
      const iu = Math.round(Math.min(4000, s.mins * s.uv * 28));
      return { iu };
    },
    formula: (s, c) => `${s.mins} min @ UV ${s.uv} → Vitamin D₃ = ${fm(c.iu)} IU`,
    main: (c) => ['Vitamin D₃ made', c.iu, 'IU'],
    read: (c) => [
      ['Daily D₃ produced', `${fm(c.iu)} IU`],
      ['Status', c.iu >= 800 ? 'Meets daily target ✓' : 'Low (consider winter D₃)'],
    ],
    idea: (_s, c) =>
      `UVB rays (290–315 nm) only penetrate high overhead atmospheres! Low winter sun angles filter UVB out completely—making ${fm(c.iu)} IU strong in summer yet scarce in January.`,
    goal: G(
      'Produce 1,000+ IU natural Vitamin D3 without long excessive scorching.',
      ['Keep exposure modest (≤ 15 min) under bright midday UV ≥ 5.', 'Press Synthesize Vitamin D.'],
      ['15 min at UV 5–6 makes 2,100+ IU safely!'],
      (s, c) => s.mins <= 15 && c.iu >= 1000,
      (_s, c) => `Produced ${fm(c.iu)} IU. Keep ≤ 15 min and use higher midday UV!`
    ),
    predict: Q('Why can sunny winter snow glare fail to synthesize Vitamin D at high latitudes?', ['Atmosphere at shallow winter sun angles scatters almost all UVB rays before reaching skin', 'Snow blocks oxygen', 'Cold freezes receptors'], 0, 'Atmosphere absorbs slant-angle UVB below ~35° solar elevation!'),
    quiz: [
      Q('Vitamin D is essential for gut absorption of which bone mineral?', ['Calcium', 'Sodium', 'Helium'], 0, 'Prevents rickets and osteomalacia!'),
      Q('Sitting behind closed glass office windows blocks Vitamin D synthesis because…', ['Ordinary window glass absorbs nearly 100% of UVB photons', 'Glass blocks visible light', 'Fans cool skin'], 0, 'Glass lets UVA through while blocking UVB!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: Math.max(10, 75 - s.uv * 7),
      outDeg: 30,
      transmitPct: Math.min(95, s.uv * 11),
      mediumLbl: `UV ${s.uv} (${s.mins}m)`,
      step1: `UV Index ${s.uv} · ${s.mins} min`,
      step2: `${fm(c.iu)} IU D₃`,
      banner: 'Short midday UVB photons unlock cholesterol rings into bone-building Vitamin D₃!',
    }),
  }),
  makeExpLab({
    id: 'nut_caffeine_adenosine',
    topic: 'Nutrition',
    lvl: 'Beginner',
    name: 'Caffeine 5-hour half-life & sleep timing',
    blurb: 'Drink espresso morning vs late afternoon—watch active caffeine lingering inside brain receptors at 11 PM bedtime!',
    btn: 'Track caffeine decay',
    vars: [
      ['mg', 'Coffee caffeine dose', 50, 300, 25, 150, 'mg'],
      ['hrsBefore', 'Hours before bedtime', 2, 16, 1, 8, 'hrs'],
    ],
    calc: (s) => {
      const remMg = s.mg * Math.pow(0.5, s.hrsBefore / 5);
      return { remMg, deepOk: remMg <= 40 };
    },
    formula: (s, c) => `${s.mg} mg after ${s.hrsBefore} hrs (t½=5h) → ${f(c.remMg, 1)} mg still active at bedtime`,
    main: (c) => ['Bedtime caffeine', c.remMg, 'mg'],
    read: (c) => [
      ['Remaining at sleep', `${f(c.remMg, 1)} mg`],
      ['Deep sleep quality', c.deepOk ? 'Clean REM/Deep sleep ✓' : 'Fragmented slow-wave sleep!'],
    ],
    idea: (_s, c) =>
      `Caffeine mimics and plugs brain adenosine sleep-pressure receptors with a ~5-hour half-life! A 4 PM 200 mg latte still leaves ${f(c.remMg, 0)} mg active at midnight—thinning deep recovery sleep.`,
    goal: G(
      'Enjoy a 150 mg coffee yet hit bedtime calmly with ≤ 30 mg lingering caffeine.',
      ['Keep dose ≥ 150 mg.', 'Drink coffee early enough (>11 hrs before bed).', 'Press Track caffeine decay.'],
      ['12 hrs before bedtime cuts 150 mg down to ~28 mg!'],
      (s, c) => s.mg >= 150 && c.remMg <= 30,
      (_s, c) => `Remaining = ${f(c.remMg, 1)} mg. Drink coffee ≥ 12 hrs before sleep!`
    ),
    predict: Q('If a 200 mg energy drink at 5 PM has a 5-hour half-life, how much remains at 10 PM?', ['100 mg (still a full cup of coffee!)', '0 mg', '25 mg'], 0, 'One 5-hr half-life leaves 50% active!'),
    quiz: [
      Q('How does caffeine keep you feeling alert?', ['Blocks sleepy Adenosine receptors temporarily (adenosine still builds behind the dam!)', 'Creates glucose', 'Adds oxygen'], 0, 'Blocking adenosine gives temporary perceived energy until it unbinds!'),
      Q('Wait ~60–90 min after waking before coffee avoids an afternoon crash by letting…', ['Natural morning cortisol clear residual sleep adenosine first', 'Coffee cool down', 'Stomach shrink'], 0, 'Smooth adenosine clearance prevents rebound drowsiness.'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 0,
      xMax: 16,
      yMin: 0,
      yMax: 310,
      xLabel: 'Hours After Drinking Coffee',
      yLabel: 'Active Caffeine (mg)',
      fn: (t) => s.mg * Math.pow(0.5, t / 5),
      curX: s.hrsBefore,
      curLabel: `Bedtime: ${f(c.remMg, 0)}mg`,
      targetY: 35,
      targetLabel: 'Deep-Sleep Safe Line',
      step1: `${s.mg} mg @ −${s.hrsBefore}h`,
      step2: `${f(c.remMg, 1)} mg at bed`,
      banner: '5-hour caffeine half-life means late-day cups quietly steal deep nighttime sleep!',
    }),
  }),
  makeExpLab({
    id: 'nut_omega_ratio',
    topic: 'Nutrition',
    lvl: 'Intermediate',
    name: 'Omega-6 vs Omega-3 inflammation balance',
    blurb: 'Compare wild salmon/flax Omega-3 against processed seed-oil Omega-6 ratios shaping cell membranes!',
    btn: 'Balance dietary fats',
    vars: [
      ['o6', 'Daily Omega-6 fats', 4, 32, 2, 16, 'g'],
      ['o3', 'Daily Omega-3 fats', 0.5, 4.0, 0.5, 2.0, 'g'],
    ],
    calc: (s) => {
      const ratio = s.o6 / s.o3;
      return { ratio, balanced: ratio <= 4.0 };
    },
    formula: (_s, c) => `Omega-6 : Omega-3 = ${f(c.ratio, 1)} : 1 (${c.balanced ? 'Anti-inflammatory ideal ✓' : 'Skewed high O-6'})`,
    main: (c) => ['Fatty acid ratio', c.ratio, ':1'],
    read: (c) => [
      ['Dietary 6:3 balance', `${f(c.ratio, 1)} : 1`],
      ['Cell health', c.balanced ? 'Calm balanced signaling ✓' : 'Pro-inflammatory skew'],
    ],
    idea: (_s, c) =>
      `Human cells evolved on ~2:1 to 4:1 Omega-6:3 ratios, while ultra-processed frying oils push modern ratios past 15:1! Reaching ${f(c.ratio, 1)}:1 calms chronic membrane signaling.`,
    goal: G(
      'Balance cell membranes down cleanly to a healthy ≤ 3.5 : 1 Omega-6 to Omega-3 ratio!',
      ['Swap heavy refined seed oils lower.', 'Raise Omega-3 (walnuts, chia, salmon) ≥ 2.5 g.', 'Press Balance dietary fats.'],
      ['Try 8 g Omega-6 + 3 g Omega-3 = 2.7:1!'],
      (_s, c) => c.ratio <= 3.5,
      (_s, c) => `Ratio is ${f(c.ratio, 1)}:1. Cut Omega-6 and boost Omega-3 past 3.5:1!`
    ),
    predict: Q('Why do both Omega-3 and Omega-6 compete for the same human desaturase enzymes?', ['Both travel the exact same biochemical elongation pathway, so huge Omega-6 crowds out Omega-3', 'Omega-6 melts Omega-3', 'Liver rejects fats'], 0, 'Competition makes RATIO matter alongside absolute grams!'),
    quiz: [
      Q('Marine EPA and DHA Omega-3 fatty acids concentrate heavily inside…', ['Brain gray matter & eye retina membranes', 'Fingernails', 'Tooth enamel'], 0, 'Fluid neural membranes depend on DHA!'),
      Q('Which plant seed packs dense ALA Omega-3?', ['Flax & Chia seeds', 'White sugar', 'Corn starch'], 0, 'Walnuts, chia, and flax boost plant Omega-3 cleanly.'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: 'Omega-6 (g)',
      rightLbl: 'Omega-3 (×4)',
      leftVal: s.o6,
      rightVal: s.o3 * 4,
      unit: 'g',
      tiltDeg: Math.max(-16, Math.min(16, (4 - c.ratio) * 2.5)),
      step1: `${s.o6} g O6 vs ${s.o3} g O3`,
      step2: `Ratio ${f(c.ratio, 1)}:1`,
      banner: 'Trimming industrial frying oils while eating walnuts/fish restores 3:1 membrane calm!',
    }),
  }),
  makeExpLab({
    id: 'nut_salt_potassium',
    topic: 'Nutrition',
    lvl: 'Intermediate',
    name: 'Sodium-Potassium pump blood-pressure dial',
    blurb: 'See why Potassium-rich greens & beans relax artery walls against fast-food Sodium overload!',
    btn: 'Test mineral balance',
    vars: [
      ['na', 'Daily Sodium intake', 1200, 5000, 200, 2800, 'mg'],
      ['k', 'Daily Potassium intake', 1500, 5000, 250, 3500, 'mg'],
    ],
    calc: (s) => {
      const kNaRatio = s.k / s.na;
      const sysBp = Math.round(115 + (s.na - 1800) * 0.008 - (s.k - 3000) * 0.005);
      return { kNaRatio, sysBp };
    },
    formula: (_s, c) => `K:Na Ratio = ${f(c.kNaRatio, 2)} → Systolic BP ~ ${c.sysBp} mmHg`,
    main: (c) => ['Systolic BP', c.sysBp, 'mmHg'],
    read: (c) => [
      ['Potassium : Sodium ratio', `${f(c.kNaRatio, 2)} : 1`],
      ['Est. Blood pressure', `${c.sysBp} mmHg (${c.sysBp <= 120 ? 'Optimal ✓' : 'Elevated'})`],
    ],
    idea: (_s, c) =>
      `Every nerve & kidney cell pumps Na⁺ out while pulling K⁺ in! Eating Potassium > Sodium (ratio ${f(c.kNaRatio, 2)}) helps kidneys excrete extra fluid gently to keep arteries calm at ${c.sysBp} mmHg!`,
    goal: G(
      'Reach optimal arterial calm (≤ 115 mmHg systolic, Potassium:Sodium ≥ 2.0) on natural whole foods.',
      ['Cut processed Sodium ≤ 2,000 mg.', 'Boost Potassium-packed bananas, beans, spinach ≥ 4,200 mg.', 'Press Test mineral balance.'],
      ['2,000 mg Na + 4,250 mg K puts ratio > 2.1 and BP ~110 mmHg!'],
      (_s, c) => c.sysBp <= 115 && c.kNaRatio >= 2.0,
      (_s, c) => `BP=${c.sysBp}, K:Na=${f(c.kNaRatio, 2)}. Cut Sodium & boost Potassium!`
    ),
    predict: Q('Adding potassium-rich foods (potatoes, beans, spinach) helps lower elevated blood pressure mainly by…', ['Signaling kidneys to flush excess sodium smoothly and relaxing arterial smooth muscle', 'Adding calories', 'Stopping sweat'], 0, 'Na⁺/K⁺ balance governs fluid volume and vascular tone!'),
    quiz: [
      Q('Where does ~75% of daily sodium hide in modern diets?', ['Packaged breads, soups, sauces, and restaurant foods (not the home salt shaker!)', 'Fresh berries', 'Plain rice'], 0, 'Cooking fresh whole ingredients automatically halves excess sodium!'),
      Q('WHO advises keeping daily sodium below ~2,000 mg (~1 tsp salt) while boosting potassium above…', ['~3,500–4,700 mg/day', '100 mg', '50 mg'], 0, 'Whole produce provides huge potassium with almost zero sodium.'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: 'Potassium (K)',
      rightLbl: 'Sodium (Na)',
      leftVal: s.k,
      rightVal: s.na,
      unit: 'mg',
      tiltDeg: Math.max(-16, Math.min(16, (s.na - s.k) * 0.004)),
      step1: `K:Na Ratio ${f(c.kNaRatio, 2)}`,
      step2: `BP ~${c.sysBp} mmHg`,
      banner: 'High Potassium from fruits/greens counterbalances Sodium to keep blood pressure smooth!',
    }),
  }),
  makeExpLab({
    id: 'nut_ketone_fasting_shift',
    topic: 'Nutrition',
    lvl: 'Intermediate',
    name: 'Glycogen depletion & fat-to-ketone fuel flip',
    blurb: 'Track liver sugar reserves draining over hours without meals—see mitochondria flip cleanly onto fat & ketones!',
    btn: 'Run metabolic flip',
    vars: [['hrsFast', 'Hours since last meal', 0, 36, 2, 12, 'hrs']],
    calc: (s) => {
      const glycPct = Math.max(0, 100 - s.hrsFast * 4.8);
      const fatPct = Math.min(92, 22 + s.hrsFast * 2.1);
      return { glycPct, fatPct };
    },
    formula: (s, c) => `${s.hrsFast} hrs fasted → Glycogen ${f(c.glycPct, 0)}% · Fat/Ketone Burn = ${f(c.fatPct, 0)}%`,
    main: (c) => ['Fat/ketone share', c.fatPct, '%'],
    read: (c) => [
      ['Liver glycogen left', `${f(c.glycPct, 0)}%`],
      ['Metabolic fat/ketone fuel', `${f(c.fatPct, 0)}%`],
    ],
    idea: (_s, c) =>
      `Humans carry dual-fuel flexibility! After ~14–18 hrs as liver glycogen falls (${f(c.glycPct, 0)}%), fat oxidation & clean ketones power ${f(c.fatPct, 0)}% of brain and muscle energy.`,
    goal: G(
      'Cross the full fat-adaptation metabolic switch (≥ 68% fat/ketone energy burn).',
      ['Extend the overnight window past 22 hours.', 'Press Run metabolic flip.'],
      ['At 22–24 hrs glycogen nears 0% and fat/ketones top 68%!'],
      (_s, c) => c.fatPct >= 68,
      (_s, c) => `Fat burn=${f(c.fatPct, 0)}%. Advance window ≥ 22 hrs!`
    ),
    predict: Q('Why can a healthy brain run brightly for days without sugar snacks?', ['Liver cells convert mobilized fat into water-soluble Ketone Bodies (BHB) crossing the blood-brain barrier', 'Neurons burn bone', 'Muscles shrink brain'], 0, 'Ketones spare vital muscle protein during fasting!'),
    quiz: [
      Q('Where does human fast glycogen reserve run out FIRST between meals?', ['Liver (~100 g stabilizing blood glucose cleanly)', 'Bones', 'Hair'], 0, 'Muscle glycogen stays locked locally inside muscle fibers!'),
      Q('Low circulating insulin triggers fat cells (adipocytes) to…', ['Release stored triglycerides smoothly into bloodstream for fuel', 'Block breathing', 'Freeze'], 0, 'Hormone-sensitive lipase turns ON when insulin drops!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 0,
      xMax: 36,
      yMin: 0,
      yMax: 100,
      xLabel: 'Hours Since Last Meal',
      yLabel: 'Energy Fuel Mix (%)',
      fn: (h) => Math.min(92, 22 + h * 2.1),
      fn2: (h) => Math.max(0, 100 - h * 4.8),
      curX: s.hrsFast,
      curLabel: `${s.hrsFast}h: ${f(c.fatPct, 0)}% Fat`,
      step1: `${s.hrsFast}h Fasted`,
      step2: `${f(c.fatPct, 0)}% Fat/Ketones`,
      banner: 'As glycogen reserves deplete gently, mitochondria smoothly switch onto fat & ketones!',
    }),
  }),
  makeExpLab({
    id: 'nut_maillard_browning',
    topic: 'Nutrition',
    lvl: 'Beginner',
    name: 'Maillard sear temperature & crust flavor',
    blurb: 'Sizzle pan heat past 140 °C—watch sugars and amino acids fuse into golden crispy steaks, bread crusts, and roasted cocoa!',
    btn: 'Heat skillet pan',
    vars: [['panC', 'Skillet temperature', 90, 220, 10, 155, '°C']],
    calc: (s) => {
      const rate = s.panC < 140 ? 0 : Math.min(100, (s.panC - 135) * 1.35);
      const state = s.panC <= 105 ? 'Soggy Steam Boil (100 °C cap)' : s.panC < 140 ? 'Warming, no crisp' : s.panC <= 185 ? 'Golden Maillard Roast ✓' : 'Charring Carbon Risk!';
      return { rate, state };
    },
    formula: (s, c) => `Pan ${s.panC}°C → Crust Flavor Speed = ${f(c.rate, 0)}% (${c.state})`,
    main: (c) => ['Flavor rate', c.rate, '%'],
    read: (c) => [
      ['Reaction speed', `${f(c.rate, 0)}%`],
      ['Kitchen result', c.state],
    ],
    idea: (s, c) =>
      `As long as wet food steams at 100 °C boiling water, Maillard browning cannot begin! Drying surfaces past 140 °C unleashes hundreds of savory roasted aromas (${c.state} at ${s.panC}°C)!`,
    goal: G(
      'Bake a crisp, rich savory Maillard roast (rate ≥ 50%) WITHOUT burning food into bitter char (≤ 180 °C)!',
      ['Pat food dry and heat skillet cleanly between 170 °C and 180 °C.', 'Press Heat skillet pan.'],
      ['175–180 °C hits ~60% golden crust speed with zero scorching!'],
      (s, c) => c.rate >= 50 && s.panC <= 180,
      (s, c) => `Pan=${s.panC}°C, Rate=${f(c.rate, 0)}%. Aim cleanly at 175–180 °C!`
    ),
    predict: Q('Why do damp mushrooms/steaks crowded together in a pan turn gray and soggy instead of golden-brown?', ['Trapped boiling water pins surface temperature strictly at 100 °C, well below the ~140 °C Maillard start', 'Salt dissolves starch', 'Steam blocks oxygen'], 0, 'Boil off surface water first so temp climbs past 140 °C!'),
    quiz: [
      Q('Maillard browning chemically reacts which two food building blocks?', ['Reducing sugars + Amino acids (proteins)', 'Pure salt + ice', 'Water + nitrogen gas'], 0, 'Caramelization uses sugars alone; Maillard joins sugars + amino acids!'),
      Q('Why do pretzels taste deeply nutty brown compared to pale steamed dumplings?', ['Alkaline baking-soda bath accelerates Maillard browning at moderate oven heat', 'Acid freezes yeast', 'Oil evaporates'], 0, 'Higher pH speeds amino-sugar condensation dramatically!'),
    ],
    viz: (s, c) => ({
      kind: 'particles',
      count: 20,
      speedScale: 0.6 + (c.rate / 100) * 2.5,
      chamberLbl: `Skillet ${s.panC}°C`,
      hotness: (s.panC - 90) / 130,
      step1: `Pan Temp: ${s.panC} °C`,
      step2: c.state,
      banner: 'Above 140 °C dry heat, amino acids & sugars fuse into golden crispy aromas!',
    }),
  }),
  makeExpLab({
    id: 'nut_vit_k_fat_absorb',
    topic: 'Nutrition',
    lvl: 'Beginner',
    name: 'Olive oil unlocking fat-soluble vitamins A,D,E,K',
    blurb: 'Compare eating raw dry salad against tossing colorful veggies with healthy olive oil/avocado—watch vitamin uptake surge!',
    btn: 'Digest salad bowl',
    vars: [['fatG', 'Healthy oil / avocado fat added', 0, 20, 2, 10, 'g']],
    calc: (s) => {
      const carotenePct = Math.min(88, 8 + s.fatG * 4.5);
      return { carotenePct };
    },
    formula: (s, c) => `${s.fatG} g Dressing Fat → Vitamins A/E/K & Lycopene Absorbed = ${f(c.carotenePct, 0)}%`,
    main: (c) => ['Vitamins absorbed', c.carotenePct, '%'],
    read: (c) => [
      ['Fat-soluble uptake', `${f(c.carotenePct, 0)}%`],
      ['Multiplier vs zero-fat', `${f(c.carotenePct / 8, 1)}×`],
    ],
    idea: (_s, c) =>
      `Carotenoids (A), D, E, and K are oil-loving (lipophilic) molecules! Skipping ALL fat drops tomato/carrot absorption to ~8%; tossing just a spoon of olive oil boosts uptake to ${f(c.carotenePct, 0)}%!`,
    goal: G(
      'Unlock at least 75% absorption of Vitamins A/E/K & carotenoids from your rainbow salad.',
      ['Add ≥ 16 g healthy olive oil, nuts, or avocado.', 'Press Digest salad bowl.'],
      ['16 g fat reaches 80% absorption cleanly!'],
      (_s, c) => c.carotenePct >= 75,
      (_s, c) => `Only ${f(c.carotenePct, 0)}% absorbed. Add ≥ 16 g healthy fat!`
    ),
    predict: Q('Why does fat-free dressing on raw carrots/spinach waste most of their Vitamin A & K?', ['Vitamins A, D, E, and K dissolve into lipid micelles rather than water to enter gut lymph cells', 'Oil creates vitamins', 'Acid breaks fat'], 0, 'Just 1–2 teaspoons of nuts/oil unlocks colorful antioxidants!'),
    quiz: [
      Q('Which 4 vitamins are strictly FAT-soluble (stored longer in fat/liver)?', ['Vitamins A, D, E, and K', 'Vitamins B and C', 'Only Vitamin C'], 0, 'B-complex & Vitamin C dissolve freely in water instead!'),
      Q('Because fat-soluble vitamins accumulate rather than flushing fast in urine, taking mega-dose Vitamin A pills can…', ['Reach toxic excess levels over time', 'Turn into water', 'Evaporate overnight'], 0, 'Food sources rarely overdose; high-dose pills require care!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: `${s.fatG}g Olive Oil`,
      loadLbl: `${f(c.carotenePct, 0)}% A/D/E/K`,
      flowSpeed: 0.1 + (c.carotenePct / 100) * 0.25,
      gaugePct: c.carotenePct / 100,
      step1: `Oil/Avocado: ${s.fatG} g`,
      step2: `${f(c.carotenePct, 0)}% Absorbed ✓`,
      banner: 'Healthy oils build tiny lipid micelles that carry Vitamins A, D, E & K across gut walls!',
    }),
  }),
  makeExpLab({
    id: 'nut_cold_potato_starch',
    topic: 'Nutrition',
    lvl: 'Intermediate',
    name: 'Cooked & cooled resistant starch magic',
    blurb: 'Chill cooked rice or potatoes overnight—watch starch crystals fold into prebiotic fiber slashing calorie/glucose spike!',
    btn: 'Chill cooked starch',
    vars: [['chillHrs', 'Fridge cooling time (4 °C)', 0, 24, 4, 12, 'hrs']],
    calc: (s) => {
      const resPct = Math.min(28, 3 + s.chillHrs * 1.1);
      const giDrop = Math.round(resPct * 1.1);
      return { resPct, giDrop };
    },
    formula: (s, c) => `${s.chillHrs}h Fridge Chill → Resistant Starch = ${f(c.resPct, 1)}% (−${c.giDrop}% glucose surge!)`,
    main: (c) => ['Resistant starch', c.resPct, '%'],
    read: (c) => [
      ['Converted prebiotic fiber', `${f(c.resPct, 1)}%`],
      ['Glycemic spike drop', `−${c.giDrop}%`],
    ],
    idea: (_s, c) =>
      `Chilling cooked pasta, potatoes, or rice recrystallizes straight amylose chains into "Type-3 Resistant Starch" (${f(c.resPct, 1)}%)—dodging small-intestine digestion to feed colon bacteria cleanly!`,
    goal: G(
      'Recrystallize at least 24% resistant prebiotic starch via overnight fridge retrogradation.',
      ['Chill cooked rice/potatoes ≥ 20 hours.', 'Press Chill cooked starch.'],
      ['20–24 hours reaches 25–28% resistant starch!'],
      (_s, c) => c.resPct >= 24,
      (_s, c) => `Resistant=${f(c.resPct, 1)}%. Chill ≥ 20 hours!`
    ),
    predict: Q('Even after gently REHEATING leftover chilled rice/pasta the next day, its lower glycemic bonus largely…', ['Stays intact because retrograded starch crystals stay resistant!', 'Disappears instantly', 'Turns into pure sugar'], 0, 'Leftover pasta really IS slightly friendlier to blood sugar!'),
    quiz: [
      Q('Where else does high natural Resistant Starch appear?', ['Slightly green bananas, oats, and cooled legumes', 'White table sugar', 'Butter'], 0, 'Feeds healthy colonic butyrate fermentation!'),
      Q('This cooling crystallization transformation inside cooked starch is called…', ['Starch retrogradation', 'Fermentation', 'Boiling'], 0, 'Chains pack neatly back into enzyme-resistant helices!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Chilling Hours', value: s.chillHrs, max: 24, text: `${s.chillHrs} hrs` },
        { label: 'Resistant Fiber', value: c.resPct, max: 32, text: `${f(c.resPct, 1)}%`, col: '#059669' },
      ],
      dialPct: c.resPct / 30,
      dialTitle: 'PREBIOTIC',
      dialText: `${f(c.resPct, 0)}%`,
      step1: `Chilled ${s.chillHrs} hrs @ 4°C`,
      step2: `−${c.giDrop}% Sugar Surge ✓`,
      banner: 'Overnight chilling locks starch chains into gut-healthy prebiotic resistant crystals!',
    }),
  }),
  makeExpLab({
    id: 'nut_creatine_atp_buffer',
    topic: 'Nutrition',
    lvl: 'Intermediate',
    name: 'Muscle creatine phosphate 10s turbo battery',
    blurb: 'Reload fast phosphocreatine reserves—extend explosive sprint & weightlifting reps past the 4-second wall!',
    btn: 'Sprint all-out',
    vars: [['satPct', 'Muscle creatine stores', 50, 100, 10, 70, '%']],
    calc: (s) => {
      const peakSec = 4 + (s.satPct / 100) * 6;
      const repsGain = Math.round((s.satPct - 50) / 10);
      return { peakSec, repsGain };
    },
    formula: (s, c) => `${s.satPct}% Stores → Peak ATP Burst = ${f(c.peakSec, 1)} s (+${c.repsGain} extra explosive reps!)`,
    main: (c) => ['Explosive burst', c.peakSec, 's'],
    read: (c) => [
      ['Max ATP sprint duration', `${f(c.peakSec, 1)} sec`],
      ['Extra high-power reps', `+${c.repsGain} reps`],
    ],
    idea: (s, c) =>
      `Cells carry only 2 seconds of pure ATP! Phosphocreatine acts like an ultra-fast battery instantly recharging spent ADP back into ATP—stretching max output cleanly to ${f(c.peakSec, 1)} s (${s.satPct}% loaded)!`,
    goal: G(
      'Maximize your explosive ATP-PCr buffer cleanly to ≥ 9.5 seconds sustained peak power.',
      ['Top up muscle stores toward 100% saturation.', 'Press Sprint all-out.'],
      ['At 95–100% stores, peak burst lasts 9.7–10.0 seconds!'],
      (_s, c) => c.peakSec >= 9.5,
      (_s, c) => `Burst = ${f(c.peakSec, 1)} s. Load creatine stores ≥ 95%!`
    ),
    predict: Q('Why does creatine supplementation boost 100 m sprints and heavy lifts more than 3-hour marathons?', ['Phosphocreatine dominates ultra-fast 1–10 second anaerobic explosions rather than slow aerobic pace', 'Marathons burn no ATP', 'Creatine removes lungs'], 0, 'Fastest ATP donor on Earth, rapid yet tiny capacity!'),
    quiz: [
      Q('Everyday foods naturally richest in creatine (about 4–5 g per kg) are…', ['Herring, salmon, and red meat (which is why vegetarians respond strongly to creatine!)', 'Apples', 'Bread'], 0, 'Human liver makes ~1 g/day; diet supplies ~1 g more.'),
      Q('Phosphocreatine recharges exhausted…', ['ADP + Pi back into fresh ATP inside 1 millisecond!', 'Glycogen into starch', 'Bone calcium'], 0, 'Creatine kinase catalyzes instant phosphate transfer.'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Store Saturation', value: s.satPct, max: 100, text: `${s.satPct}%` },
        { label: 'Peak Burst (s)', value: c.peakSec, max: 11, text: `${f(c.peakSec, 1)} s` },
      ],
      dialPct: c.peakSec / 10.5,
      dialTitle: 'TURBO ATP',
      dialText: `${f(c.peakSec, 1)}s`,
      step1: `PCr Stores: ${s.satPct}%`,
      step2: `${f(c.peakSec, 1)} s Max Burst`,
      banner: 'Phosphocreatine donates instant phosphate groups to keep muscles firing all-out!',
    }),
  }),
  makeExpLab({
    id: 'nut_electrolyte_sweat',
    topic: 'Nutrition',
    lvl: 'Beginner',
    name: 'Sweat salt loss & marathon hyponatremia',
    blurb: 'Chugging ONLY plain water during heavy 3-hour summer sweat dilutes blood sodium—balance electrolytes safely!',
    btn: 'Rehydrate runner',
    vars: [
      ['hrs', 'Hot marathon run duration', 1, 5, 1, 3, 'hrs'],
      ['naDrink', 'Electrolyte sodium in bottle', 0, 1000, 100, 500, 'mg/L'],
    ],
    calc: (s) => {
      const naLostMg = s.hrs * 950;
      const naReplaced = s.hrs * s.naDrink;
      const netDeficit = Math.max(0, naLostMg - naReplaced);
      const safe = netDeficit < 1800;
      return { naLostMg, naReplaced, netDeficit, safe };
    },
    formula: (_s, c) => `Lost ${c.naLostMg} mg − Bottle ${c.naReplaced} mg = ${c.netDeficit} mg Deficit (${c.safe ? 'Safe Balance ✓' : 'HYPONATREMIA RISK!'})`,
    main: (c) => ['Sodium deficit', c.netDeficit, 'mg'],
    read: (c) => [
      ['Sweat Na⁺ lost', `${c.naLostMg} mg`],
      ['Blood status', c.safe ? 'Safe electrolyte balance ✓' : 'Danger: overly diluted blood!'],
    ],
    idea: (_s, c) =>
      `Sweat pours ~950 mg of sodium per liter! Drinking gallons of zero-salt plain water dilutes blood sodium dangerously—sports drinks keep deficit calmly under ${c.netDeficit} mg.`,
    goal: G(
      'Finish a grueling 4-hour summer marathon cleanly with sodium deficit ≤ 800 mg!',
      ['Set run duration to 4 hrs.', 'Mix strong electrolyte sodium (≥ 800 mg/L) in bottles.', 'Press Rehydrate runner.'],
      ['4h × 800 mg/L leaves only 600 mg deficit!'],
      (s, c) => s.hrs >= 4 && c.netDeficit <= 800,
      (_s, c) => `Deficit = ${c.netDeficit} mg. Run 4h+ with ≥ 800 mg/L sodium!`
    ),
    predict: Q('Why can over-drinking plain water WITHOUT salt during slow 4–5 hour marathons be dangerous?', ['Dilutes blood sodium (hyponatremia), pulling water dangerously into swollen brain cells', 'Freezes stomach', 'Removes iron'], 0, 'Osmotic brain swelling makes slow over-hydration risky without salt!'),
    quiz: [
      Q('Around how much sodium leaves in 1 liter of average salty athlete sweat?', ['~800–1,000 mg (~½ teaspoon table salt)', '5 mg', '20 grams'], 0, 'Why dried marathon caps show white salt rings!'),
      Q('Along with Sodium, small Glucose inside Oral Rehydration Salts (ORS) speeds water absorption 3× via…', ['SGLT1 sodium-glucose co-transporters in gut walls!', 'Gravity', 'Boiling'], 0, 'WHO’s life-saving ORS discovery saved tens of millions of lives!'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: 'Bottle Na⁺',
      rightLbl: 'Sweat Na⁺',
      leftVal: c.naReplaced / 100,
      rightVal: c.naLostMg / 100,
      unit: '×100mg',
      tiltDeg: Math.max(-16, Math.min(16, (c.naLostMg - c.naReplaced) * 0.005)),
      step1: `${s.hrs}h Run · ${s.naDrink} mg/L`,
      step2: c.safe ? 'Electrolytes Safe ✓' : 'Sodium Too Low!',
      banner: 'Replacing BOTH water and lost sweat salt keeps blood osmolality safe on long runs!',
    }),
  }),
  makeExpLab({
    id: 'nut_vit_b12_nerve',
    topic: 'Nutrition',
    lvl: 'Beginner',
    name: 'Fermentation, gut prebiotics & Vitamin B12',
    blurb: 'Understand why plants don’t make B12 while bacterial fermentation builds nerve myelin & blood DNA!',
    btn: 'Supply Vitamin B12',
    vars: [['mcg', 'Daily B12 absorbed (fortified / animal)', 0, 5, 0.5, 2.5, 'mcg']],
    calc: (s) => {
      const myelPct = Math.min(100, (s.mcg / 2.4) * 100);
      return { myelPct, healthy: s.mcg >= 2.4 };
    },
    formula: (s, c) => `${s.mcg} mcg B12/day → Nerve Myelin Protection = ${f(c.myelPct, 0)}%`,
    main: (c) => ['Nerve protection', c.myelPct, '%'],
    read: (c) => [
      ['Daily RDA coverage', `${f(c.myelPct, 0)}%`],
      ['Status', c.healthy ? 'Full DNA & Myelin guard ✓' : 'Deficiency risk (<2.4 mcg)'],
    ],
    idea: (s, c) =>
      `Neither plants nor animals actually invent Vitamin B12—soil bacteria make it! Eating B12-fortified foods or animal products hits 2.4 mcg/day (${f(c.myelPct, 0)}% at ${s.mcg} mcg) to insulate spinal nerves cleanly!`,
    goal: G(
      'Reach 100% daily Vitamin B12 protection (≥ 2.4 mcg/day) for healthy nerve myelin and red blood cells.',
      ['Raise fortified / dietary B12 supply to ≥ 2.5 mcg.', 'Press Supply Vitamin B12.'],
      ['Set B12 ≥ 2.5 mcg!'],
      (_s, c) => c.healthy,
      (s) => `${s.mcg} mcg is short of 2.4 mcg RDA. Bump ≥ 2.5 mcg!`
    ),
    predict: Q('Why MUST strict 100% vegan diets include B12-fortified cereal/milk or a tiny B12 supplement?', ['Only microbes synthesize B12; washed modern plant crops lack natural soil bacteria B12', 'Plants burn B12', 'Sun destroys B12 in fruit'], 0, 'Easy fortified foods give 100% safety on plant-based diets!'),
    quiz: [
      Q('Which trace metal atom sits right at the heart of every Vitamin B12 ("Cobalamin") molecule?', ['Cobalt', 'Lead', 'Gold'], 0, 'Only known biological vitamin requiring Cobalt!'),
      Q('Severe long-term Vitamin B12 shortage damages…', ['Nerve myelin sheaths (tingling/fatigue) AND oversized red blood cell maturation', 'Tooth enamel', 'Hair curl'], 0, 'Liver actually stores ~2–4 years reserve before deficiency shows.'),
    ],
    viz: (s, c) => ({
      kind: 'neuralGrid',
      nodes: ['B12 Intake', 'Stomach IF', 'Gut Uptake', 'Marrow DNA', 'Nerve Myelin'],
      activeNodes: Math.min(5, Math.max(1, Math.ceil(c.myelPct / 20))),
      signalSpeed: 0.8 + s.mcg * 0.25,
      col: '#d97706',
      step1: `Intake: ${s.mcg} mcg/day`,
      step2: `${f(c.myelPct, 0)}% Guarded ✓`,
      banner: 'Microbe-made Vitamin B12 protects red blood DNA & insulates spinal nerves!',
    }),
  }),

  // ===== Art & Design (+12 -> 20) =====
  makeExpLab({
    id: 'art_rule_of_thirds',
    topic: 'Art & Design',
    lvl: 'Beginner',
    name: 'Rule of thirds focal balance & framing',
    blurb: 'Shift a photo’s horizon or subject off dead-center onto a 1/3 power point—feel tension snap into effortless composition!',
    btn: 'Compose photo frame',
    vars: [['xPct', 'Subject horizontal frame %', 10, 90, 5, 33, '%']],
    calc: (s) => {
      const dThird = Math.min(Math.abs(s.xPct - 33.3), Math.abs(s.xPct - 66.7));
      const score = Math.max(35, Math.round(100 - dThird * 2.5));
      return { score };
    },
    formula: (s, c) => `Placed at ${s.xPct}% width → Dynamic Composition Score = ${c.score}/100`,
    main: (c) => ['Frame harmony', c.score, '/100'],
    read: (c) => [
      ['Visual tension score', `${c.score}/100`],
      ['Placement', c.score >= 90 ? 'Right on Power Third ✓' : 'Bullseye center / Edge'],
    ],
    idea: (_s, c) =>
      `Dead-center 50% photos freeze motionless; parking subjects cleanly on 33% or 67% grid intersections (${c.score}/100) lets eyes sweep smoothly across negative breathing room!`,
    goal: G(
      'Score ≥ 95/100 by positioning the subject right onto the Right-Third power line (~65–68%).',
      ['Move subject cleanly onto the right one-third marker (~65%).', 'Press Compose photo frame.'],
      ['Set horizontal position to 65%!'],
      (s, c) => s.xPct >= 60 && c.score >= 95,
      (s, c) => `At ${s.xPct}% (score ${c.score}). Place near 65%!`
    ),
    predict: Q('Leaving open space IN FRONT of where a portrait subject is looking or walking is called…', ['Lead room / Looking room (prevents cramped awkward framing)', 'Cropping error', 'Exposure blow'], 0, 'Viewers naturally follow a subject’s gaze across the frame!'),
    quiz: [
      Q('Dividing a rectangle with 2 horizontal + 2 vertical lines creates how many "Rule of Thirds Power Points"?', ['4 intersections', '1 center dot', '9 circles'], 0, 'Great spot to anchor eyes, horizons, or sailboats!'),
      Q('When IS dead-center 50% symmetry intentionally effective?', ['Architectural reflections, Wes Anderson framing, and monumental balance', 'Never', 'Only monochrome'], 0, 'Know compositional rules first so breaking them feels deliberate!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 10,
      xMax: 90,
      yMin: 30,
      yMax: 105,
      xLabel: 'Subject Frame Position (%)',
      yLabel: 'Composition Tension Score',
      fn: (x) => Math.max(35, 100 - Math.min(Math.abs(x - 33.3), Math.abs(x - 66.7)) * 2.5),
      curX: s.xPct,
      curLabel: `${s.xPct}% (${c.score})`,
      targetY: 95,
      targetLabel: 'Power-Third Sweet Spot',
      step1: `Subject @ ${s.xPct}%`,
      step2: `Score ${c.score}/100`,
      banner: 'Shifting subjects from 50% center onto 33%/67% thirds unlocks natural visual flow!',
    }),
  }),
  makeExpLab({
    id: 'art_subtractive_cmyk',
    topic: 'Art & Design',
    lvl: 'Beginner',
    name: 'RGB additive glow vs CMYK print mixing',
    blurb: 'Mix Red+Green glowing phone pixels into bright Yellow vs Cyan+Magenta printer ink absorbing wavelengths cleanly!',
    btn: 'Blend art pigments',
    vars: [
      ['cyan', 'Cyan ink %', 0, 100, 20, 80, '%'],
      ['mag', 'Magenta ink %', 0, 100, 20, 60, '%'],
    ],
    calc: (s) => {
      const redRefl = Math.max(0, 100 - s.cyan);
      const greenRefl = Math.max(0, 100 - s.mag);
      const blueRefl = 85;
      return { redRefl, greenRefl, blueRefl };
    },
    formula: (_s, c) => `Paper Reflects: Red ${c.redRefl}% · Green ${c.greenRefl}% · Blue ${c.blueRefl}%`,
    main: (c) => ['Blue light left', c.blueRefl, '%'],
    read: (c) => [
      ['Red / Green absorbed', `${100 - c.redRefl}% R / ${100 - c.greenRefl}% G`],
      ['Visible ink hue', c.redRefl < 30 && c.greenRefl < 30 ? 'Deep Royal Blue!' : c.redRefl < 30 ? 'Cool Teal' : 'Warm Purple'],
    ],
    idea: (_s, c) =>
      `Printing inks act like subtractive sponges: Cyan eats Red light while Magenta eats Green—leaving crisp pure Blue (${c.blueRefl}%) reflecting back off white paper!`,
    goal: G(
      'Print pure rich Cobalt Blue by soaking away ≥ 80% of Red AND Green light with Cyan + Magenta.',
      ['Lay down ≥ 80% Cyan ink AND ≥ 80% Magenta ink.', 'Press Blend art pigments.'],
      ['80% Cyan + 80% Magenta blocks Red & Green → pure Cobalt Blue!'],
      (s) => s.cyan >= 80 && s.mag >= 80,
      (_s, c) => `Reflected R=${c.redRefl}%, G=${c.greenRefl}%. Raise Cyan & Magenta ≥ 80%!`
    ),
    predict: Q('Why do printing presses carry a separate Black (K) ink cartridge alongside Cyan, Magenta, and Yellow?', ['Real C+M+Y inks bleed muddy brown-gray and soak paper wet; pure K gives razor-sharp text & saves ink', 'Paper lacks green', 'Yellow costs too much'], 0, 'K ("Key" plate) delivers crisp typography!'),
    quiz: [
      Q('Glowing phone/TV screens use ADDITIVE primaries:', ['Red, Green, and Blue (summing to bright White)', 'Cyan, Magenta, Yellow', 'Orange, Purple, Green'], 0, 'Screens emit light in dark rooms; printers reflect daylight off white paper.'),
      Q('In subtractive color mixing, Cyan ink acts like an anti-Red filter absorbing…', ['Red wavelengths', 'Blue waves', 'Ultraviolet only'], 0, 'Cyan = White minus Red!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Red Reflected', value: c.redRefl, max: 100, text: `${c.redRefl}%`, col: '#dc2626' },
        { label: 'Green Reflected', value: c.greenRefl, max: 100, text: `${c.greenRefl}%`, col: '#16a34a' },
        { label: 'Blue Reflected', value: c.blueRefl, max: 100, text: `${c.blueRefl}%`, col: '#2563eb' },
      ],
      dialPct: (s.cyan + s.mag) / 200,
      dialTitle: 'INK DENSITY',
      dialText: `${Math.round((s.cyan + s.mag) / 2)}%`,
      step1: `C ${s.cyan}% + M ${s.mag}%`,
      step2: c.redRefl < 30 && c.greenRefl < 30 ? 'Royal Blue ✓' : 'Mixed Tint',
      banner: 'Cyan absorbs Red & Magenta absorbs Green, sculpting paper light into rich inks!',
    }),
  }),
  makeExpLab({
    id: 'art_modular_type_scale',
    topic: 'Art & Design',
    lvl: 'Beginner',
    name: 'Modular typography scale (H1..Body hierarchy)',
    blurb: 'Multiply base 16 px body text by musical harmonic ratios (1.25× Major Third..1.618× Golden)—feel crisp magazine hierarchy!',
    btn: 'Set typographic scale',
    vars: [['ratio', 'Scale ratio (1.2=Subtle..1.5=Bold)', 1.15, 1.6, 0.05, 1.35, '×']],
    calc: (s) => {
      const h2 = 16 * Math.pow(s.ratio, 2);
      const h1 = 16 * Math.pow(s.ratio, 4);
      return { h2, h1 };
    },
    formula: (s, c) => `16 px × ${f(s.ratio, 2)}⁴ → Hero H1 = ${f(c.h1, 0)} px · Section H2 = ${f(c.h2, 0)} px`,
    main: (c) => ['Hero H1 size', c.h1, 'px'],
    read: (c) => [
      ['Section H2 size', `${f(c.h2, 0)} px`],
      ['Headline H1 size', `${f(c.h1, 0)} px`],
    ],
    idea: (s, c) =>
      `Random font sizes make pages look messy and uncertain! Multiplying cleanly by ratio ${f(s.ratio, 2)}× links 16 px body copy to ${f(c.h2, 0)} px headings and a bold ${f(c.h1, 0)} px hero with effortless editorial rhythm.`,
    goal: G(
      'Craft an editorial magazine hierarchy hitting Hero H1 cleanly between 48 px and 64 px.',
      ['Adjust scale ratio smoothly until 16×r⁴ falls between 48 and 64 px.', 'Press Set typographic scale.'],
      ['Ratios 1.35× to 1.40× generate ~53–61 px headlines!'],
      (_s, c) => c.h1 >= 48 && c.h1 <= 64,
      (_s, c) => `H1 is ${f(c.h1, 0)} px. Aim ratio near 1.35×–1.40×!`
    ),
    predict: Q('Why do classic design books keep body text width near 55–75 characters per line ("Measure")?', ['So readers’ eyes snap smoothly down to the next line without losing their place or scanning sluggishly', 'Screens crash past 80 chars', 'Ink fades'], 0, 'Comfortable line measure beats eye fatigue!'),
    quiz: [
      Q('Pairing 1.25× ("Major Third") ratios cleanly between H1/H2/Body improves…', ['Instant scannable visual hierarchy (clear 1st → 2nd → 3rd reading order)', 'Word count', 'Battery life'], 0, 'Clear scale directs attention instinctively!'),
      Q('Line-height ("Leading") for readable body paragraphs generally feels cleanest around…', ['1.4× to 1.6× font size', '0.8× overlapping', '4.0× spread apart'], 0, 'Airy spacing lets words group horizontally without vertical collisions.'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Body (16px)', value: 16, max: 110, text: '16 px' },
        { label: 'Section H2', value: c.h2, max: 110, text: `${f(c.h2, 0)} px` },
        { label: 'Hero H1', value: Math.min(110, c.h1), max: 110, text: `${f(c.h1, 0)} px`, col: '#c026d3' },
      ],
      dialPct: Math.min(1, c.h1 / 90),
      dialTitle: 'SCALE RATIO',
      dialText: `${f(s.ratio, 2)}×`,
      step1: `Ratio ${f(s.ratio, 2)}×`,
      step2: `H1 ${f(c.h1, 0)}px · H2 ${f(c.h2, 0)}px`,
      banner: 'Geometric scale ratios turn random pixel picks into harmonious magazine hierarchy!',
    }),
  }),
  makeExpLab({
    id: 'art_two_point_persp',
    topic: 'Art & Design',
    lvl: 'Intermediate',
    name: 'Vanishing-point horizon & eye-level tilt',
    blurb: 'Raise or lower the horizon eye-line across a city street—watch building tops flip from looking down on roofs to towering overhead!',
    btn: 'Draw horizon lines',
    vars: [['eyeY', 'Viewer horizon height (1=Ant..9=Drone)', 1, 9, 1, 3, 'lvl']],
    calc: (s) => {
      const fovGain = Math.round(100 - s.eyeY * 8);
      const feel = s.eyeY <= 3 ? 'Heroic Low-Angle Looming!' : s.eyeY <= 6 ? 'Human Eye-Level Natural' : 'Aerial Drone Overview!';
      return { fovGain, feel };
    },
    formula: (s, c) => `Horizon Level ${s.eyeY}/9 → Sky Share ${c.fovGain}% (${c.feel})`,
    main: (c) => ['Sky drama %', c.fovGain, '%'],
    read: (c) => [
      ['Sky / ceiling share', `${c.fovGain}%`],
      ['Cinematic camera mood', c.feel],
    ],
    idea: (_s, c) =>
      `ALL parallel horizontal lines converge onto YOUR horizon eye line! Dropping camera height low (${c.feel}) makes every tower ceiling angle dramatically skyward, adding instant epic scale.`,
    goal: G(
      'Frame a heroic low-angle comic-book shot where skyscrapers tower overhead (> 75% sky drama).',
      ['Drop viewer horizon line down to low ant-eye height (1–2).', 'Press Draw horizon lines.'],
      ['Level ≤ 3 reaches ≥ 76% dramatic sky framing!'],
      (_s, c) => c.fovGain >= 75,
      (_s, c) => `Sky share=${c.fovGain}%. Drop horizon low ≤ 3!`
    ),
    predict: Q('When standing inside a straight hallway, where do floor baseboards, ceiling corners, and wall tiles ALL point toward?', ['The exact same Horizon Eye-Level Vanishing Point straight ahead!', 'The ceiling center', 'Random angles'], 0, 'One-point perspective anchors every receding parallel line onto eye level!'),
    quiz: [
      Q('Two-point perspective becomes crucial whenever viewing a building…', ['Corner-on so left walls recede left and right walls recede right to TWO vanishing points', 'Straight flat head-on', 'In darkness'], 0, 'Natural 3/4 street views always converge to two points on the horizon!'),
      Q('Why do standing people of equal height in a flat street photo have their HEADS lined up right along the Horizon Line?', ['Because the camera lens sits at eye level, putting equal-height eyes directly on the horizon plane!', 'Perspective flattens tall people', 'Shoes grow'], 0, 'Classic artist trick for believable crowds!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `Sky / Roof Slopes (${c.fovGain}%)`,
      midLbl: `══ Horizon Eye Line (Lvl ${s.eyeY}/9) ══`,
      botLbl: `Ground Paving (${100 - c.fovGain}%)`,
      passPct: c.fovGain / 100,
      step1: `Horizon Level ${s.eyeY}/9`,
      step2: c.feel,
      banner: 'Lowering the horizon eye-line makes buildings loom dramatically overhead!',
    }),
  }),
  makeExpLab({
    id: 'art_kerning_space',
    topic: 'Art & Design',
    lvl: 'Beginner',
    name: 'Optical kerning vs raw monospace letterboxes',
    blurb: 'Compare clumsy raw font bounding boxes ("AV") against tucked optical kerning balancing trapped negative whitespace!',
    btn: 'Kern logo letters',
    vars: [['kern', 'Optical tuck adjustment on "AV"', 0, 100, 10, 80, '%']],
    calc: (s) => {
      const gapErr = Math.abs(85 - s.kern);
      const balance = Math.max(20, 100 - gapErr);
      return { balance };
    },
    formula: (s, c) => `${s.kern}% AV Tuck → Optical Whitespace Score = ${c.balance}/100`,
    main: (c) => ['Wordmark polish', c.balance, '/100'],
    read: (c) => [
      ['Optical rhythm', `${c.balance}/100`],
      ['Letter fit', c.balance >= 90 ? 'Pro agency wordmark ✓' : 'Wide awkward AV gap!'],
    ],
    idea: (_s, c) =>
      `Slanted pairs like "A-V" or "T-o" trap awkward wedges of extra white space between rectangular character boxes! Tucking optical volume smoothly (${c.balance}/100) makes brand logotypes feel custom-drawn.`,
    goal: G(
      'Polish the "AV" wordmark cleanly above 95/100 uniform optical spacing.',
      ['Slide optical tuck between 80% and 90% so slanted strokes nest cleanly.', 'Press Kern logo letters.'],
      ['Set tuck = 80% or 90% → 95/100 polish!'],
      (_s, c) => c.balance >= 95,
      (_s, c) => `Score=${c.balance}/100. Fine-tune optical tuck to ~80–90%!`
    ),
    predict: Q('Between Tracking and Kerning, which adjusts space cleanly between ONE specific troublesome pair like "To" or "WA"?', ['Kerning (pair-specific); Tracking shifts ALL letters uniformly', 'Tracking only', 'Leading'], 0, 'Kerning fixes pair collisions/holes; Leading sets line height!'),
    quiz: [
      Q('Why do typographers call the empty area inside letters like "O", "p", and "e" counters?', ['Balancing interior counters against between-letter spaces creates smooth gray texture on a page', 'It counts words', 'Only printers use them'], 0, 'Reading scans negative space rhythm as much as black ink!'),
      Q('Rounding curved letters ("O", "S") slightly taller/deeper than flat capitals ("H", "E") is called…', ['Optical overshoot (otherwise round tips look visibly tiny!)', 'Typo error', 'Bold weight'], 0, 'Human eyes judge area, not bounding-box peaks!'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: 'A-V Open Area',
      rightLbl: 'V-I Neighbor',
      leftVal: Math.max(15, 100 - s.kern * 0.65),
      rightVal: 45,
      unit: 'px²',
      tiltDeg: Math.max(-15, Math.min(15, (85 - s.kern) * 0.2)),
      step1: `Optical Tuck: ${s.kern}%`,
      step2: `Polish ${c.balance}/100`,
      banner: 'Good kerning balances equal negative whitespace VOLUME between letter pairs!',
    }),
  }),
  makeExpLab({
    id: 'art_60_30_10_color',
    topic: 'Art & Design',
    lvl: 'Beginner',
    name: 'Interior & UI 60–30–10 color hierarchy',
    blurb: 'Swap screaming rainbow walls for 60% calm canvas, 30% secondary surfaces, and 10% electric accent buttons!',
    btn: 'Apply color budget',
    vars: [
      ['accentPct', 'Loud bright accent % on screen', 5, 55, 5, 10, '%'],
      ['secPct', 'Mid-tone card layer %', 10, 50, 5, 30, '%'],
    ],
    calc: (s) => {
      const domPct = Math.max(5, 100 - s.accentPct - s.secPct);
      const calmScore = Math.max(20, Math.round(100 - Math.abs(domPct - 60) * 1.1 - Math.abs(s.accentPct - 10) * 1.8));
      return { domPct, calmScore };
    },
    formula: (s, c) => `${c.domPct}% Neutral · ${s.secPct}% Secondary · ${s.accentPct}% Accent → Clarity = ${c.calmScore}/100`,
    main: (c) => ['UI clarity score', c.calmScore, '/100'],
    read: (c) => [
      ['Neutral background share', `${c.domPct}%`],
      ['Visual hierarchy', c.calmScore >= 90 ? 'Focused & timeless ✓' : 'Too visually noisy!'],
    ],
    idea: (_s, c) =>
      `If EVERY button shouts in bright neon, users see nothing first! Holding bright accents strictly near 10% against 60% breathing room (${c.calmScore}/100) pulls instant magnetic clicks straight to your Call-to-Action!`,
    goal: G(
      'Nail the timeless 60–30–10 design palette harmony (score ≥ 95/100).',
      ['Set bright accent ratio right at 10%.', 'Set secondary surfaces near 30% (leaving 60% neutral).', 'Press Apply color budget.'],
      ['10% Accent + 30% Secondary + 60% Neutral = 100/100!'],
      (_s, c) => c.calmScore >= 95,
      (_s, c) => `Clarity=${c.calmScore}/100. Aim ~10% Accent and ~30% Secondary!`
    ),
    predict: Q('Why does a minimalist studio app leave 60–70% neutral whitespace around its blue primary button?', ['Restrained neutral canvas makes the single 10% accent button pop effortlessly with zero cognitive strain', 'White uses zero pixels', 'Text fails on gray'], 0, 'Contrast through scarcity beats bright color overload!'),
    quiz: [
      Q('In the classic 60–30–10 rule, what occupies the LARGEST 60% area?', ['Calm neutral walls, backgrounds, and breathing canvas', 'Bright red warning pills', 'Spinning logos'], 0, 'Gives eyes rest and frames focal objects cleanly.'),
      Q('Using red/green ONLY without icons or labels causes accessibility trouble for…', ['Colorblind readers (~8% of men cannot cleanly tell red vs green apart)', 'Nobody', 'Faster readers'], 0, 'Always pair color meaning with clear shape/text icons!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Neutral (60%)', value: c.domPct, max: 100, text: `${c.domPct}%` },
        { label: 'Surface (30%)', value: s.secPct, max: 100, text: `${s.secPct}%`, col: '#64748b' },
        { label: 'Accent (10%)', value: s.accentPct, max: 100, text: `${s.accentPct}%`, col: '#2563eb' },
      ],
      dialPct: c.calmScore / 100,
      dialTitle: 'HARMONY',
      dialText: `${c.calmScore}`,
      step1: `${c.domPct}/${s.secPct}/${s.accentPct}%`,
      step2: `Score ${c.calmScore}/100`,
      banner: '60% calm canvas + 30% structure + 10% bright accent guides every eye smoothly!',
    }),
  }),
  makeExpLab({
    id: 'art_dpi_print_sharp',
    topic: 'Art & Design',
    lvl: 'Beginner',
    name: '300 DPI print sharpness vs pixel blur',
    blurb: 'Stretch a smartphone snapshot onto giant poster paper—calculate when individual jagged pixels break apart visually!',
    btn: 'Test poster print',
    vars: [
      ['pxW', 'Photo width', 800, 4800, 400, 2400, 'px'],
      ['inW', 'Print paper width', 4, 24, 2, 8, 'in'],
    ],
    calc: (s) => {
      const ppi = s.pxW / s.inW;
      return { ppi, sharp: ppi >= 250 };
    },
    formula: (s, c) => `${s.pxW} px ÷ ${s.inW} in = ${f(c.ppi, 0)} PPI (${c.sharp ? 'Magazine crisp ✓' : 'Pixelated blur!'})`,
    main: (c) => ['Print sharpness', c.ppi, 'PPI'],
    read: (c) => [
      ['Pixels per inch', `${f(c.ppi, 0)} PPI`],
      ['Print verdict', c.sharp ? 'Crisp 300-DPI class ✓' : 'Blocky soft print'],
    ],
    idea: (_s, c) =>
      `Screens look crisp at ~100–200 PPI from arm’s length, whereas glossy magazines held close demand ~300 PPI (${f(c.ppi, 0)} PPI here) so zero jagged staircases appear!`,
    goal: G(
      'Print an exhibition-quality 12-inch wide photo crisp above 300 PPI!',
      ['Set print width to 12 inches.', 'Use high camera pixel resolution (≥ 3,600 px).', 'Press Test poster print.'],
      ['3,600 px ÷ 12 in = 300 PPI!'],
      (s, c) => s.inW >= 12 && c.ppi >= 300,
      (_s, c) => `Currently ${f(c.ppi, 0)} PPI. Keep print ≥ 12 in and bump pixels ≥ 3,600 px!`
    ),
    predict: Q('Why do huge roadside highway billboards look tack-sharp at just 20–30 PPI while handheld wedding albums need 300 PPI?', ['From 50 meters away on the highway, human eye angular resolution blurs 1 cm dots into smooth tone!', 'Billboards use vector sunlight', 'Paper stretches'], 0, 'Viewing distance dictates required PPI!'),
    quiz: [
      Q('Scaling a tiny 600 px thumbnail up to 3,000 px via basic software resampling…', ['Makes blurry smeared edges because extra pixels are only guessed approximations', 'Captures real missing hairs', 'Doubles lens optics'], 0, 'Print resolution starts at capture/export pixels.'),
      Q('Logos & typography exported as SVG/PDF vectors stay infinitely sharp on business cards AND blimps because…', ['Math curves redraw cleanly at ANY resolution!', 'SVGs store 100 MP bitmaps', 'Ink stretches'], 0, 'Resolution-independent Bézier geometry!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Photo Pixels', value: s.pxW, max: 4800, text: `${s.pxW} px` },
        { label: 'Print Density', value: Math.min(400, c.ppi), max: 400, text: `${f(c.ppi, 0)} PPI`, col: c.sharp ? '#059669' : '#dc2626' },
      ],
      dialPct: Math.min(1, c.ppi / 320),
      dialTitle: 'PRINT CRISP',
      dialText: `${f(c.ppi, 0)}`,
      step1: `${s.pxW} px ÷ ${s.inW} in`,
      step2: `${f(c.ppi, 0)} PPI`,
      banner: 'Pixels divided by print inches gives exact PPI — aim 300 PPI for handheld books!',
    }),
  }),
  makeExpLab({
    id: 'art_easing_bounce',
    topic: 'Art & Design',
    lvl: 'Intermediate',
    name: 'Disney slow-in/slow-out animation curves',
    blurb: 'Compare robotic constant-speed sliding against smooth cubic ease-out friction that makes UI buttons feel alive!',
    btn: 'Animate UI card',
    vars: [['easePow', 'Easing smoothness (1=Robotic..4=Snappy)', 1, 4, 1, 3, 'pow']],
    calc: (s) => {
      const feel = s.easePow === 1 ? 'Robotic linear clunk' : s.easePow === 2 ? 'Gentle ease' : 'Crisp organic snap ✓';
      const v0Boost = s.easePow;
      return { feel, v0Boost };
    },
    formula: (s, c) => `Ease Power ${s.easePow} → Launch Velocity ${c.v0Boost}× (${c.feel})`,
    main: (c) => ['Start snap speed', c.v0Boost, '×'],
    read: (c) => [
      ['Initial launch speed', `${c.v0Boost}× linear`],
      ['Motion feel', c.feel],
    ],
    idea: (s, c) =>
      `Nothing in physical nature starts and stops instantaneously at constant robotic linear speed! Smooth cubic ease-out (${s.easePow}× fast start tapering softly to zero) gives apps weight and momentum (${c.feel})!`,
    goal: G(
      'Switch lifeless linear motion into juicy modern cubic-out UI responsiveness (Power ≥ 3).',
      ['Raise easing smoothness power ≥ 3.', 'Press Animate UI card.'],
      ['Power 3 or 4 creates snappy deceleration!'],
      (s) => s.easePow >= 3,
      (s) => `Power=${s.easePow}. Crank easing power ≥ 3!`
    ),
    predict: Q('For an interactive dropdown menu popping open after a user tap, which curve feels snappiest?', ['Ease-Out (bursts rapidly at start, glides softly into place)', 'Linear robotic', 'Ease-In (sluggish start, slams wall!)'], 0, 'Users love instant start response followed by soft arrival!'),
    quiz: [
      Q('In Disney’s 12 Principles of Animation, "Slow In and Slow Out" mimics…', ['Physical inertia and momentum—objects accelerate & decelerate smoothly', 'Static slideshows', 'Random shaking'], 0, 'Eliminates synthetic linear computer feel.'),
      Q('Ideal snappy UI micro-interaction duration usually lasts around…', ['150–300 milliseconds', '3 seconds', '0 ms flash'], 0, 'Fast enough never to delay clicks, long enough for eyes to track smoothly!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 0,
      xMax: 1,
      yMin: 0,
      yMax: 1,
      xLabel: 'Time Progress (0 → 1)',
      yLabel: 'Travel Position (0 → 1)',
      fn: (t) => 1 - Math.pow(1 - t, s.easePow),
      fn2: (t) => t,
      curX: 0.45,
      curLabel: `Power ${s.easePow}`,
      step1: `Curve: 1 − (1−t)^${s.easePow}`,
      step2: c.feel,
      banner: 'Curved ease-out launches instantly then glides softly like natural physical inertia!',
    }),
  }),
  makeExpLab({
    id: 'art_gamma_22_shadow',
    topic: 'Art & Design',
    lvl: 'Intermediate',
    name: 'Human gamma 2.2 perception & shadow banding',
    blurb: 'See why screens allocate WAY more 8-bit numbers to dark shadows than bright highlights—matching human eye sensitivity!',
    btn: 'Encode 8-bit tones',
    vars: [['gamma', 'Display encoding gamma', 1.0, 2.6, 0.2, 2.2, 'γ']],
    calc: (s) => {
      // Mid-gray 50% byte value (128/255) actually emits ~21.8% physical photons at gamma 2.2!
      const linearPhotons = Math.pow(0.5, s.gamma) * 100;
      const darkPrecision = Math.round(Math.min(100, s.gamma * 42));
      return { linearPhotons, darkPrecision };
    },
    formula: (s, c) => `Gamma ${f(s.gamma, 1)}: Byte #128 emits ${f(c.linearPhotons, 1)}% light (Shadow smoothness ${c.darkPrecision}%)`,
    main: (c) => ['Mid-byte photons', c.linearPhotons, '%'],
    read: (c) => [
      ['50% pixel physical light', `${f(c.linearPhotons, 1)}%`],
      ['Shadow step smoothness', `${c.darkPrecision}%`],
    ],
    idea: (s, c) =>
      `Human eyes detect tiny 1-photon jumps in dim dark rooms far better than glaring highlights! Standard sRGB Gamma 2.2 devotes 75% of bytes to the darker half (${f(c.linearPhotons, 1)}% at mid-byte)—banishing ugly gradient stripes!`,
    goal: G(
      'Calibrate accurate sRGB studio Gamma 2.2 encoding where byte #128 emits ~21–22% linear light.',
      ['Tune display encoding gamma right onto sRGB 2.2.', 'Press Encode 8-bit tones.'],
      ['(0.5)^2.2 = 21.8%!'],
      (s) => Math.abs(s.gamma - 2.2) <= 0.1,
      (s) => `Gamma=${f(s.gamma, 1)}. Calibrate right onto 2.2!`
    ),
    predict: Q('What happens if an 8-bit JPEG saves linear 1.0 physics light instead of Gamma 2.2 perceptual steps?', ['Dark shadowy gradients break into ugly chunky contour stripes ("posterization/banding")', 'Images brighten cleanly', 'Red disappears'], 0, 'Eyes waste dozens of highlight bytes and starve dark shadows!'),
    quiz: [
      Q('Web browsers, cameras, and monitors expect standard photos in…', ['sRGB Gamma ~2.2', 'Gamma 0.1', 'Raw binary only'], 0, 'Universal cross-device display standard.'),
      Q('Why do 3D game/VFX renderers convert textures to LINEAR 1.0 BEFORE adding lights together, then re-apply Gamma 2.2 at output?', ['Because real physical light bounces add linearly, not in perceptual gamma space!', 'Linear renders faster only', 'Gamma breaks shadows'], 0, 'Physically-based rendering (PBR) strictly sums linear photons!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 0,
      xMax: 1,
      yMin: 0,
      yMax: 1,
      xLabel: 'Stored File Byte (0 Black → 1 White)',
      yLabel: 'Real Emitted Screen Light',
      fn: (x) => Math.pow(x, s.gamma),
      curX: 0.5,
      curLabel: `Byte 50% → ${f(c.linearPhotons, 0)}% Light`,
      step1: `Gamma γ = ${f(s.gamma, 1)}`,
      step2: `Shadow Smoothness ${c.darkPrecision}%`,
      banner: 'Gamma 2.2 packs smooth precision into shadows right where human vision looks hardest!',
    }),
  }),
  makeExpLab({
    id: 'art_gestalt_grid',
    topic: 'Art & Design',
    lvl: 'Beginner',
    name: 'Gestalt proximity grouping in clean layouts',
    blurb: 'Shrink gap spacing INSIDE a card while widening space BETWEEN cards—group information cleanly without heavy boxes or borders!',
    btn: 'Snap card spacing',
    vars: [
      ['inner', 'Gap inside card group', 4, 24, 4, 8, 'px'],
      ['outer', 'Margin between separate cards', 8, 48, 4, 28, 'px'],
    ],
    calc: (s) => {
      const ratio = s.outer / s.inner;
      const clearGroup = ratio >= 2.5;
      return { ratio, clearGroup };
    },
    formula: (s, c) => `Outer ${s.outer}px ÷ Inner ${s.inner}px = ${f(c.ratio, 1)}× Proximity Ratio (${c.clearGroup ? 'Crystal clear ✓' : 'Muddy soup'})`,
    main: (c) => ['Grouping ratio', c.ratio, '×'],
    read: (c) => [
      ['Between ÷ Within ratio', `${f(c.ratio, 1)}×`],
      ['Layout clarity', c.clearGroup ? 'Instant Gestalt cards ✓' : 'Floating orphan labels'],
    ],
    idea: (_s, c) =>
      `Gestalt Law of Proximity proves items sitting closer belong together automatically! Making outer gaps ${f(c.ratio, 1)}× wider than inner gaps organizes UI cards smoothly WITHOUT cluttering thick borders everywhere.`,
    goal: G(
      'Establish crisp borderless Gestalt grouping with outer spacing ≥ 3.5× wider than tight inner gaps!',
      ['Keep inner element gap compact (4–8 px).', 'Widen outer card margin ≥ 28 px.', 'Press Snap card spacing.'],
      ['32 px outer ÷ 8 px inner = 4.0×!'],
      (_s, c) => c.ratio >= 3.5,
      (_s, c) => `Ratio=${f(c.ratio, 1)}×. Shrink inner gap & widen outer ≥ 3.5×!`
    ),
    predict: Q('When form labels float halfway equidistant between the input box ABOVE and the input box BELOW, users feel confused because…', ['Violation of Gestalt Proximity hides which input each label actually belongs to', 'Fonts shrink', 'Colors clash'], 0, 'Snug labels close to their OWN input prevent costly form errors!'),
    quiz: [
      Q('Which UI design cleanup removes heavy gray grid boxes while STILL making rows readable?', ['Consistent white-space proximity + alignment', 'Tiny text', 'Neon shadows'], 0, 'Whitespace creates natural invisible walls!'),
      Q('Besides Proximity, objects sharing the exact same shape or accent color link mentally via Gestalt Law of…', ['Similarity', 'Gravity', 'Entropy'], 0, 'Visual consistency signals shared function!'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: 'Inner Tightness',
      rightLbl: 'Outer Separation',
      leftVal: s.inner,
      rightVal: s.outer,
      unit: 'px',
      tiltDeg: Math.max(-14, Math.min(14, (c.ratio - 2) * 3)),
      step1: `${s.inner}px In vs ${s.outer}px Out`,
      step2: `${f(c.ratio, 1)}× Clarity`,
      banner: 'Tight inside, airy between — Gestalt spacing replaces heavy cluttering boxes!',
    }),
  }),
  makeExpLab({
    id: 'art_aperture_bokeh',
    topic: 'Art & Design',
    lvl: 'Intermediate',
    name: 'Camera f-stop creamy portrait bokeh blur',
    blurb: 'Open a camera lens from crisp f/16 landscapes down to dreamy f/1.4—melt distracting alley backgrounds into soft bokeh!',
    btn: 'Snap portrait shot',
    vars: [['fstop', 'Lens aperture f-stop (1.4=Wide..16=Tiny)', 1.4, 16, 1.4, 2.8, 'f/']],
    calc: (s) => {
      const lightMult = Math.pow(16 / s.fstop, 2);
      const bokehPct = Math.min(98, Math.round((16 / s.fstop) * 14));
      return { lightMult, bokehPct };
    },
    formula: (s, c) => `f/${f(s.fstop, 1)} → ${fm(c.lightMult)}× brighter than f/16 · Background Bokeh = ${c.bokehPct}%`,
    main: (c) => ['Background blur', c.bokehPct, '%'],
    read: (c) => [
      ['Creamy background blur', `${c.bokehPct}%`],
      ['Light vs f/16', `${fm(c.lightMult)}×`],
    ],
    idea: (s, c) =>
      `Lower f-numbers mean WIDER glass openings! Shooting wide open at f/${f(s.fstop, 1)} narrows the crisp focal plane cleanly onto eyes while softening messy backgrounds (${c.bokehPct}% bokeh)!`,
    goal: G(
      'Isolate a crisp portrait subject against ≥ 85% dreamy creamy bokeh blur.',
      ['Open aperture wide down to tiny f-number (f/1.4).', 'Press Snap portrait shot.'],
      ['f/1.4 produces ~98% ultra-creamy background blur!'],
      (_s, c) => c.bokehPct >= 85,
      (s, c) => `At f/${f(s.fstop, 1)}, bokeh=${c.bokehPct}%. Open wider near f/1.4!`
    ),
    predict: Q('Counterintuitively for beginners, which aperture number lets MORE light in and blurs backgrounds strongest?', ['f/1.4 (f-stop divides focal length f / 1.4 = giant hole!)', 'f/16', 'f/22'], 0, 'Smaller denominator = HUGE physical iris opening!'),
    quiz: [
      Q('For sweeping mountain landscapes where BOTH nearby flowers AND distant peaks must stay tack-sharp, photographers pick…', ['f/11 or f/16 (small aperture = deep focus depth)', 'f/1.2', 'f/1.4'], 0, 'Narrow pinhole-like iris maximizes depth of field!'),
      Q('Japanese photography word "Bokeh" describes…', ['The smooth circular aesthetic quality of out-of-focus background highlights', 'Shutter speed click', 'Film grain'], 0, 'More aperture blades stay rounder cleanly!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: Math.max(8, 48 - s.fstop * 2.5),
      outDeg: Math.max(6, 40 - s.fstop * 2.1),
      transmitPct: Math.min(96, 15 + c.bokehPct * 0.8),
      mediumLbl: `f/${f(s.fstop, 1)} Lens`,
      step1: `Aperture f/${f(s.fstop, 1)}`,
      step2: `${c.bokehPct}% Bokeh Blur`,
      banner: 'Wide f/1.4 lenses gather vast light and isolate crisp faces against soft backgrounds!',
    }),
  }),
  makeExpLab({
    id: 'art_origami_crease',
    topic: 'Art & Design',
    lvl: 'Intermediate',
    name: 'Kawasaki origami flat-fold angle theorem',
    blurb: 'Test 4 creases meeting at one paper vertex—alternate angles MUST sum to exactly 180° for flat crisp folding!',
    btn: 'Fold paper vertex',
    vars: [
      ['a1', 'Corner sector 1 (α₁)', 30, 120, 5, 60, '°'],
      ['a3', 'Opposite sector 3 (α₃)', 30, 120, 5, 115, '°'],
    ],
    calc: (s) => {
      const altSum = s.a1 + s.a3;
      const err = Math.abs(altSum - 180);
      const foldsFlat = err <= 2;
      return { altSum, err, foldsFlat };
    },
    formula: (s, c) => `α₁ (${s.a1}°) + α₃ (${s.a3}°) = ${c.altSum}° (${c.foldsFlat ? 'FOLDS 100% FLAT ✓' : 'Buckles/Tears!'})`,
    main: (c) => ['Alternating sum', c.altSum, '°'],
    read: (c) => [
      ['α₁ + α₃ total', `${c.altSum}° (needs 180°)`],
      ['Origami status', c.foldsFlat ? 'Flat-foldable! ✓' : `Paper buckles by ${c.err}°`],
    ],
    idea: (_s, c) =>
      `NASA James Webb sunshields & medical heart stents fold mathematically using Kawasaki’s Theorem: a vertex folds flat WITHOUT crumpling only when alternating angles sum strictly to 180° (${c.altSum}°)!`,
    goal: G(
      'Satisfy Kawasaki’s exact flat-fold condition (α₁ + α₃ = 180°) cleanly with zero paper buckling!',
      ['Adjust alternating sectors α₁ + α₃ to equal exactly 180°.', 'Press Fold paper vertex.'],
      ['Try α₁ = 65° and α₃ = 115°, or 90° + 90°!'],
      (_s, c) => c.foldsFlat,
      (_s, c) => `Sum=${c.altSum}° (off by ${c.err}°). Tune α₁ + α₃ = 180°!`
    ),
    predict: Q('Why do engineers turn mathematical Origami creases into orbital solar sails & car airbags?', ['Flat-foldable geometry shrinks giant fragile sheets tiny into rockets and unfolds crisply without wrinkles', 'Paper blocks radiation', 'Zero gravity needs glue'], 0, 'Miura-ori & Kawasaki crease math power space deployables!'),
    quiz: [
      Q('Around any flat-foldable 4-crease origami point, Maekawa’s Theorem says mountain minus valley folds differ by…', ['Exactly ±2 (always 3 mountains + 1 valley, or vice versa)', 'Zero', '10'], 0, 'Turning completely flat creates a ±2 fold parity!'),
      Q('Total sum of ALL angles around a flat paper vertex before folding is…', ['360°', '180°', '90°'], 0, 'Half (180°) goes odd sectors, half (180°) goes even sectors!'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: 'α₁ + α₃',
      rightLbl: 'α₂ + α₄',
      leftVal: c.altSum,
      rightVal: 360 - c.altSum,
      unit: '°',
      tiltDeg: Math.max(-16, Math.min(16, (c.altSum - 180) * 0.25)),
      step1: `α₁=${s.a1}° + α₃=${s.a3}°`,
      step2: c.foldsFlat ? 'Flat 180° ✓' : `Buckle ${c.err}°`,
      banner: 'Alternating origami crease angles must total 180° for smooth crease deployment!',
    }),
  }),
  makeExpLab({
    id: 'art_palette_apca',
    topic: 'Art & Design',
    lvl: 'Intermediate',
    name: 'Shadow drop depth vs muddy dark blur',
    blurb: 'Float UI buttons with subtle multi-layered soft shadow vs harsh pure-black borders—craft crisp modern elevation!',
    btn: 'Cast ambient shadow',
    vars: [['elev', 'Card elevation height', 1, 5, 1, 3, 'lvl']],
    calc: (s) => {
      const blurPx = s.elev * 8;
      const offsetY = s.elev * 4;
      const natural = s.elev >= 2 && s.elev <= 4;
      return { blurPx, offsetY, natural };
    },
    formula: (s, c) => `Level ${s.elev} Float → Y-offset ${c.offsetY}px · Soft Blur ${c.blurPx}px`,
    main: (c) => ['Shadow blur', c.blurPx, 'px'],
    read: (c) => [
      ['Vertical drop & spread', `${c.offsetY}px down / ${c.blurPx}px blur`],
      ['Studio polish', c.natural ? 'Crisp tactile float ✓' : 'Too flat or smoky'],
    ],
    idea: (_s, c) =>
      `Overhead skylight casts shadows DOWNWARD (+Y) with gentle soft blur (${c.blurPx}px) scaling cleanly as cards lift higher—giving clean human spatial depth without ugly black halos.`,
    goal: G(
      'Give a floating modal dialog balanced crisp elevation (blur strictly between 16 px and 32 px).',
      ['Lift elevation cleanly to midrange Level 2, 3, or 4.', 'Press Cast ambient shadow.'],
      ['Level 2–4 gives 16–32 px natural blur!'],
      (_s, c) => c.natural,
      (_s, c) => `Blur=${c.blurPx} px. Keep elevation at Level 2–4!`
    ),
    predict: Q('Why do modern product designers drop soft low-opacity tinted shadows instead of thick #000 black borders?', ['Natural overhead light scatters softly downward rather than tracing dark cartoon outlines', 'Black breaks monitors', 'Shadows save CSS bytes'], 0, 'Subtle ambient occlusion whispers elevation cleanly!'),
    quiz: [
      Q('Moving a card HIGHER off the screen background makes its shadow…', ['Softer (wider blur), slightly offset downward, and lighter opacity', 'Jet black & 1 px thin', 'Spin sideways'], 0, 'Real area lights spread shadows wider with distance!'),
      Q('Putting ZERO drop offset while painting bright neon cyan shadows around buttons creates…', ['Retro glowing "AI slop" glare instead of tactile paper depth', 'Sharper type', 'Better printing'], 0, 'Real skylight points downward!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `Overhead Light Source`,
      midLbl: `Elevated Card (Height Lvl ${s.elev})`,
      botLbl: `Soft Shadow: ${c.offsetY}px Y · ${c.blurPx}px Blur`,
      passPct: s.elev / 5,
      step1: `Elevation Level ${s.elev}`,
      step2: `${c.blurPx}px Soft Blur`,
      banner: 'Higher floating cards cast wider, softer downward ambient occlusion shadows!',
    }),
  }),
];
