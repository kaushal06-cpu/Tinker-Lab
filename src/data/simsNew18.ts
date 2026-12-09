import type { SimDef } from '../types/sim';
import { P, T, arrow, captionBanner, f, fm, plot, stepTag } from '../utils/canvasHelpers';
import { G, Q } from '../utils/simLogic';

export const SIMS_NEW_18: SimDef[] = [
  {
    id: 'mercator_scale',
    topic: 'Geography',
    lvl: 'Intermediate',
    name: 'Mercator map projection area distortion',
    blurb: 'Slide an island from Equator to Greenland’s 70° latitude—see why flat Mercator maps stretch Greenland bigger than Africa!',
    btn: 'Compare map scale',
    dur: 2.8,
    snd: { w: 'sine', a: 280, b: 520, d: 0.9 },
    vars: [
      ['lat', 'Island latitude φ', 0, 75, 5, 60, '°'],
      ['trueKm2', 'True ground area', 100, 500, 50, 200, 'k km²'],
    ],
    calc: (s) => {
      const cosPhi = Math.cos((s.lat * P) / 180);
      const scaleMult = 1 / Math.max(0.15, cosPhi);
      const areaDistort = scaleMult * scaleMult;
      const mapKm2 = s.trueKm2 * areaDistort;
      return { scaleMult, areaDistort, mapKm2 };
    },
    formula: (s, c) => `Latitude ${s.lat}° → Linear sec(φ) = ${f(c.scaleMult, 2)}× · Map Area = ${f(c.areaDistort, 1)}× Real Size!`,
    main: (c) => ['Map area inflation', c.areaDistort, '×'],
    read: (c) => [
      ['Apparent Mercator area', `${fm(c.mapKm2)} k km²`],
      ['True Earth area', 'Unchanged!'],
    ],
    idea: (s, c) =>
      `Wrapping a round 3D globe onto a flat cylinder stretches east-west lines near the poles by sec(φ) = 1/cos(φ)! To preserve true compass bearings for sailors, Mercator stretches north-south equally—inflating apparent AREA by sec²(φ) (${f(c.areaDistort, 1)}× at ${s.lat}°)!`,
    goal: G(
      'Demonstrate severe polar inflation (≥ 10× true ground area) up near Greenland/Svalbard latitudes!',
      ['Slide Island Latitude φ ≥ 72°.', 'Press Compare map scale.'],
      ['At 75°, 1/cos²(75°) ≈ 14.9× inflation!'],
      (s, c) => c.areaDistort >= 10,
      (s, c) => `Current inflation = ${f(c.areaDistort, 1)}× at ${s.lat}°. Slide Latitude φ ≥ 72°!`
    ),
    predict: Q(
      'On a classic Mercator wall map, Greenland (2.1M km²) looks roughly the SAME size as Africa (30.3M km²). Why?',
      ['Greenland sits at high 60°–83° north latitude where sec²(φ) inflates area 4×–15×, while Africa straddles the unstretched Equator!', 'Greenland has taller mountains', 'Ice expands maps'],
      0,
      'Africa is actually 14× larger than Greenland!'
    ),
    quiz: [
      Q('Why did 1569 sailors STILL love Mercator’s map despite massive area distortion near the poles?', ['Every constant compass bearing plots as a simple straight line (conformal angle preservation)', 'It folded smaller', 'Oceans looked bluer'], 0, 'Sailors needed accurate compass angles far more than equal-area polar land sizes.'),
      Q('Which map projection avoids polar size inflation while flattening the globe?', ['Equal-area projections like Mollweide or Equal Earth (though shapes tilt slightly at edges)', 'Mercator zoom', 'Flat square grid'], 0, 'Gauss proved mathematically you cannot flatten a sphere without distorting EITHER area OR angles!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      // True square left vs Inflated Mercator square right
      const trueSide = 52;
      const mapSide = Math.min(185, trueSide * (1 + (c.scaleMult - 1) * p));
      x.fillStyle = k.ok + '33';
      x.strokeStyle = k.ok;
      x.lineWidth = 2.5;
      x.fillRect(110, 175 - trueSide / 2, trueSide, trueSide);
      x.strokeRect(110, 175 - trueSide / 2, trueSide, trueSide);
      T(x, 'True Equator Size', 136, 224, k.ok, 12, 'center', 'bold ');
      T(x, '1.0×', 136, 179, k.ink, 13, 'center', 'bold ');

      x.fillStyle = k.am + '33';
      x.strokeStyle = k.am;
      x.fillRect(420 - mapSide / 2, 175 - mapSide / 2, mapSide, mapSide);
      x.strokeRect(420 - mapSide / 2, 175 - mapSide / 2, mapSide, mapSide);
      T(x, `Mercator at ${s.lat}°`, 420, 175 + mapSide / 2 + 20, k.am, 12, 'center', 'bold ');
      T(x, `${f(c.areaDistort, 1)}×`, 420, 179, k.ink, 16, 'center', 'bold ');

      stepTag(x, k, 1, `Latitude φ = ${s.lat}°`, 16, 16, k.ac);
      stepTag(x, k, 2, `Area Inflation = ${f(c.areaDistort, 1)}×`, 16, 44, c.areaDistort >= 10 ? k.no : k.am);
      captionBanner(x, k, `At ${s.lat}° latitude, Mercator maps inflate land area by sec²(${s.lat}°) = ${f(c.areaDistort, 1)}×!`, 312, k.am);
    },
  },

  {
    id: 'atp_thermic_food',
    topic: 'Nutrition',
    lvl: 'Beginner',
    name: 'Thermic effect of protein vs carbs & fats',
    blurb: 'Compare how many calories your body burns just digesting Protein vs Carbohydrates vs Fats!',
    btn: 'Digest 600 kcal meal',
    dur: 2.8,
    snd: { w: 'sine', a: 260, b: 480, d: 0.9 },
    vars: [
      ['protPct', 'Meal % Protein', 10, 80, 10, 30, '%'],
      ['fatPct', 'Meal % Healthy Fat', 10, 60, 10, 30, '%'],
    ],
    calc: (s) => {
      const safeFat = Math.min(s.fatPct, 100 - s.protPct);
      const carbPct = Math.max(0, 100 - s.protPct - safeFat);
      // TEF: Protein ~25%, Carbs ~7%, Fat ~2.5%
      const tefPct = (s.protPct * 0.25 + carbPct * 0.07 + safeFat * 0.025);
      const mealKcal = 600;
      const burnKcal = mealKcal * (tefPct / 100);
      const netKcal = mealKcal - burnKcal;
      return { safeFat, carbPct, tefPct, burnKcal, netKcal };
    },
    formula: (s, c) => `TEF Digest Burn = ${f(c.tefPct, 1)}% (${f(c.burnKcal, 0)} kcal) → Net Absorbed = ${f(c.netKcal, 0)} / 600 kcal`,
    main: (c) => ['Digestion heat burned (TEF)', c.burnKcal, 'kcal'],
    read: (c) => [
      ['Macro split P / C / F', `${100 - c.carbPct - c.safeFat}% / ${c.carbPct}% / ${c.safeFat}%`],
      ['Net usable energy', `${f(c.netKcal, 0)} kcal`],
    ],
    idea: (s, c) =>
      `Not every food calorie lands equally! Your digestive organs burn ~25% of Protein’s energy just breaking down complex peptide bonds, ~7% for Carbs, and just ~2.5% for Fats. On this 600 kcal plate, digestion itself burns ${f(c.burnKcal, 0)} kcal!`,
    goal: G(
      'Build a high-satiety athlete plate that burns ≥ 115 kcal internally through digestion alone!',
      ['Raise Meal % Protein ≥ 60%.', 'Keep Fat low (10–20%).', 'Press Digest 600 kcal meal.'],
      ['High protein boosts Thermic Effect of Food past 19%!'],
      (s, c) => c.burnKcal >= 115,
      (s, c) => `Digestion burned ${f(c.burnKcal, 0)} kcal. Push Protein ≥ 60% & Fat ≤ 20%!`
    ),
    predict: Q(
      'Which macronutrient costs your digestive & liver enzymes the MOST energy (20–30%) just to process and store?',
      ['Protein (complex amino acid deamination & synthesis)', 'Pure refined fat', 'Simple table sugar'],
      0,
      'Protein’s 25% Thermic Effect keeps resting metabolism noticeably higher!'
    ),
    quiz: [
      Q('On a 600 kcal pure dietary fat meal (~2.5% TEF), roughly how much net energy enters storage/fuel?', ['~585 kcal (97.5% absorbed efficiently)', '300 kcal', '0 kcal'], 0, 'Fats require almost no metabolic transformation before storage.'),
      Q('Why do nutritionists pair lean protein with high-fiber carbs for steady energy?', ['Higher TEF + slower gastric emptying stabilizes blood sugar and keeps fullness hours longer', 'Protein melts vitamins', 'Fiber adds fat'], 0, 'Double benefit: thermic burn plus sustained satiety!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const prot = 100 - c.carbPct - c.safeFat;
      const bars = [
        { lbl: `Protein (${prot}%)`, val: prot * 0.25 * 6, col: k.ok },
        { lbl: `Carbs (${c.carbPct}%)`, val: c.carbPct * 0.07 * 6, col: k.ac },
        { lbl: `Fat (${c.safeFat}%)`, val: c.safeFat * 0.025 * 6, col: k.am },
      ];
      bars.forEach((b, i) => {
        const bx = 94 + i * 164;
        const h = Math.min(165, b.val * 1.3 * p);
        x.fillStyle = k.sf;
        x.strokeStyle = k.ln;
        x.lineWidth = 2;
        x.fillRect(bx, 86, 124, 186);
        x.strokeRect(bx, 86, 124, 186);
        x.fillStyle = b.col;
        x.fillRect(bx + 26, 252 - h, 72, h);
        T(x, b.lbl, bx + 62, 108, k.ink, 11, 'center', 'bold ');
        T(x, `${f(b.val, 0)} kcal`, bx + 62, 238 - h, b.col, 12, 'center', 'bold ');
      });

      stepTag(x, k, 1, `TEF Burn = ${f(c.burnKcal, 0)} kcal`, 16, 16, k.ok);
      stepTag(x, k, 2, `Net = ${f(c.netKcal, 0)} / 600 kcal`, 16, 44, k.ac);
      captionBanner(x, k, `Protein digestion alone burns 25% — turning 600 kcal into ${f(c.netKcal, 0)} net kcal!`, 312, k.ok);
    },
  },

  {
    id: 'phyllotaxis_golden',
    topic: 'Art & Design',
    lvl: 'Intermediate',
    name: 'Fibonacci sunflower packing & 137.5° golden angle',
    blurb: 'Twist seed placement by 137.5° vs 135° or 140°—witness why flowers evolved the exact Golden Angle to waste zero sunlight!',
    btn: 'Grow seed spiral',
    dur: 3.2,
    snd: { w: 'sine', a: 360, b: 720, d: 1.0 },
    vars: [
      ['deg', 'Seed turn angle θ', 130.0, 145.0, 0.5, 137.5, '°'],
      ['count', 'Number of seeds', 80, 260, 20, 180, 'seeds'],
    ],
    calc: (s) => {
      const golden = 137.508;
      const err = Math.abs(s.deg - golden);
      const packEfficiency = Math.max(25, 100 - err * 12.5);
      return { golden, err, packEfficiency };
    },
    formula: (s, c) => `Turn θ = ${f(s.deg, 1)}° (Golden 137.5°) · Packing Uniformity = ${f(c.packEfficiency, 0)}%`,
    main: (c) => ['Space-filling uniformity', c.packEfficiency, '%'],
    read: (c) => [
      ['Golden Angle 360°/φ²', '137.508°'],
      ['Visual pattern', c.packEfficiency >= 92 ? 'Crisp Twin Fibonacci Spirals ✓' : 'Spoked radial gaps!'],
    ],
    idea: (s, c) =>
      `Why do sunflowers, pinecones, and pineapples display interlocking spirals of 21, 34, and 55? If leaves turned by simple fractions like 135° (3/8 turn), new leaves line up in straight spokes and shade each other! Turning by the irrational Golden Angle 137.5° fills every gap uniformly (${f(c.packEfficiency, 0)}%)!`,
    goal: G(
      'Unlock nature’s crisp interlocking Fibonacci spirals (≥ 95% packing uniformity) across 220+ seeds!',
      ['Set Number of Seeds ≥ 220.', 'Tune Seed Turn Angle θ cleanly to 137.5°.', 'Press Grow seed spiral.'],
      ['Just 1.5° off from 137.5° collapses the spiral into twisted spoked pinwheels!'],
      (s, c) => s.count >= 220 && c.packEfficiency >= 95,
      (s, c) => `Efficiency=${f(c.packEfficiency, 0)}% at ${s.deg}°. Aim right for 137.5° with ≥ 220 seeds!`
    ),
    predict: Q(
      'What happens to a plant’s leaves if each new leaf sprouts exactly 90° (a simple rational fraction 1/4 turn) around the stem?',
      ['Every 4th leaf stacks directly over the 1st, creating 4 crowded columns with huge empty gaps between them', 'Perfect spiral', 'Leaves fall off'],
      0,
      'Irrational golden proportion avoids rational spoke alignment forever!'
    ),
    quiz: [
      Q('Which famous mathematical ratio creates the 137.508° Golden Angle?', ['φ = (1 + √5) / 2 ≈ 1.618 (dividing 360° by φ²)', 'π = 3.14', '2 : 1'], 0, '360° × (1 − 1/φ) = 137.50776° — the most irrational number in mathematics!'),
      Q('Count the clockwise and counter-clockwise spirals on any real sunflower head—what numbers appear almost universally?', ['Adjacent Fibonacci numbers like (21, 34) or (34, 55)', 'Prime squares', 'Random decimals'], 0, 'Botanical phyllotaxis encodes Fibonacci sequences directly in geometry!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const cx = 320;
      const cy = 174;
      const nVis = Math.max(10, Math.round(s.count * p));
      const radStep = (s.deg * P) / 180;
      for (let i = 1; i <= nVis; i++) {
        const r = Math.sqrt(i) * 7.6;
        const a = i * radStep;
        x.fillStyle = i % 2 === 0 ? k.am : k.ok;
        x.beginPath();
        x.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 3.8, 0, 2 * P);
        x.fill();
      }
      stepTag(x, k, 1, `Turn = ${f(s.deg, 1)}° · ${nVis} seeds`, 16, 16, k.ac);
      stepTag(x, k, 2, `Packing = ${f(c.packEfficiency, 0)}%`, 16, 44, c.packEfficiency >= 95 ? k.ok : k.am);
      captionBanner(x, k, c.packEfficiency >= 95 ? 'Exact 137.5° Golden Angle packs seeds evenly with zero spoked gaps!' : `Off golden angle (${s.deg}°) — watch radial spokes & empty gaps emerge!`, 312, c.packEfficiency >= 95 ? k.ok : k.am);
    },
  },

  {
    id: 'synapse_neurotrans',
    topic: 'Brain & Mind',
    lvl: 'Intermediate',
    name: 'Synaptic vesicle release & SSRI reuptake',
    blurb: 'Trigger a presynaptic nerve spike—watch neurotransmitters cross the 20 nm cleft and see how reuptake blockers boost signal!',
    btn: 'Fire neuron spike',
    dur: 3.0,
    snd: { w: 'sine', a: 420, b: 840, d: 0.9 },
    vars: [
      ['caSpike', 'Calcium Ca²⁺ influx', 20, 100, 10, 60, '%'],
      ['reuptakeBlk', 'Reuptake blocker (SSRI)', 0, 80, 10, 20, '%'],
    ],
    calc: (s) => {
      const released = Math.round(s.caSpike * 1.2);
      const cleftDwell = released * (1 + s.reuptakeBlk / 45);
      const postMv = Math.min(35, cleftDwell * 0.16);
      const firedNext = postMv >= 15;
      return { released, cleftDwell, postMv, firedNext };
    },
    formula: (s, c) => `Released ${c.released} vesicles · Reuptake Block ${s.reuptakeBlk}% → Post-Synaptic EPSP = +${f(c.postMv, 1)} mV`,
    main: (c) => ['Post-synaptic voltage', c.postMv, 'mV'],
    read: (c) => [
      ['Cleft neurotransmitter boost', `${f(c.cleftDwell, 0)} units`],
      ['Next neuron decision', c.firedNext ? 'FIRES ACTION POTENTIAL ✓' : 'Below +15 mV threshold'],
    ],
    idea: (s, c) =>
      `Brain signals jump across a microscopic 20 nm gap chemically, not by touching wires! Calcium triggers vesicles to dump neurotransmitters into the cleft; slowing reuptake vacuum pumps (${s.reuptakeBlk}% blocked) lets molecules linger longer and fire the next neuron (+${f(c.postMv, 1)} mV)!`,
    goal: G(
      'Cross the +15 mV postsynaptic firing threshold even with moderate 50% calcium release by tuning reuptake inhibition.',
      ['Set Calcium Ca²⁺ Influx = 50%.', 'Raise Reuptake Blocker ≥ 40% to keep signal strong in the cleft.', 'Press Fire neuron spike.'],
      ['Blocking reuptake pumps multiplies active dwell time in the synapse!'],
      (s, c) => s.caSpike <= 50 && c.firedNext,
      (s, c) => `Ca²⁺=${s.caSpike}%, EPSP=+${f(c.postMv, 1)} mV. Keep Ca²⁺ ≤ 50% and raise Reuptake Blocker ≥ 40%!`
    ),
    predict: Q(
      'How do SSRI medications increase serotonin signaling across brain synapses WITHOUT forcing neurons to manufacture brand-new serotonin?',
      ['They slow down presynaptic reuptake vacuum pumps, letting existing serotonin stay active in the synaptic cleft longer', 'They inject electricity', 'They freeze receptors'],
      0,
      'Selective Serotonin Reuptake Inhibitors keep existing messengers bouncing across receptors!'
    ),
    quiz: [
      Q('Which ion rushing into the axon terminal directly triggers synaptic vesicles to fuse and release neurotransmitters?', ['Calcium ions (Ca²⁺)', 'Helium atoms', 'Iron filings'], 0, 'Voltage-gated Ca²⁺ channels unlock vesicle fusion in under 1 millisecond!'),
      Q('Roughly how wide is the fluid synaptic cleft between two communicating human neurons?', ['Only ~20 nanometers (a tiny fraction of a hair’s width!)', '1 millimeter', '1 centimeter'], 0, 'Neurotransmitters diffuse across 20 nm in microseconds!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.3 : k.p;
      // Presynaptic terminal left -> Cleft -> Postsynaptic dendrite right
      x.fillStyle = k.ac + '26';
      x.strokeStyle = k.ac;
      x.lineWidth = 2.5;
      x.beginPath();
      x.arc(170, 175, 86, -P / 2, P / 2);
      x.lineTo(64, 89);
      x.lineTo(64, 261);
      x.closePath();
      x.fill();
      x.stroke();
      T(x, 'Pre-Synapse', 140, 175, k.ac, 12, 'center', 'bold ');

      x.fillStyle = c.firedNext ? k.ok + '26' : k.gr;
      x.strokeStyle = c.firedNext ? k.ok : k.ink;
      x.beginPath();
      x.roundRect(350, 96, 220, 158, 28);
      x.fill();
      x.stroke();
      T(x, `Post-Synapse (+${f(c.postMv, 1)} mV)`, 460, 178, c.firedNext ? k.ok : k.ink, 12.5, 'center', 'bold ');

      // Diffusing neurotransmitter dots in cleft
      const dots = Math.min(24, Math.round(c.released / 6));
      for (let i = 0; i < dots; i++) {
        const dx = 258 + ((i * 37) % 86) * p;
        const dy = 112 + ((i * 53) % 126);
        x.fillStyle = k.am;
        x.beginPath();
        x.arc(dx, dy, 4, 0, 2 * P);
        x.fill();
      }

      stepTag(x, k, 1, `Ca²⁺ ${s.caSpike}% · Block ${s.reuptakeBlk}%`, 16, 16, k.ac);
      stepTag(x, k, 2, c.firedNext ? `Fired (+${f(c.postMv, 1)} mV) ✓` : `Subthreshold (+${f(c.postMv, 1)} mV)`, 16, 44, c.firedNext ? k.ok : k.am);
      captionBanner(x, k, `Neurotransmitters cross 20 nm cleft → +${f(c.postMv, 1)} mV (${c.firedNext ? 'Next neuron fires!' : 'Need ≥15 mV'})`, 312, c.firedNext ? k.ok : k.ac);
    },
  },

  {
    id: 'drafting_aerobike',
    topic: 'Sports Science',
    lvl: 'Beginner',
    name: 'Peloton cycling drafting & aero power savings',
    blurb: 'Tuck neatly behind a lead cyclist—watch air drag power drop 35% because P_aero scales with speed CUBED (v³)!',
    btn: 'Sprint in draft',
    dur: 3.0,
    snd: { w: 'sine', a: 240, b: 540, d: 1.0 },
    vars: [
      ['speedKmh', 'Peloton race speed', 25, 55, 5, 45, 'km/h'],
      ['draftPct', 'Slipstream shielding', 0, 40, 5, 30, '%'],
    ],
    calc: (s) => {
      const vMs = s.speedKmh / 3.6;
      const soloWatts = 0.5 * 1.225 * 0.34 * Math.pow(vMs, 3) + 28; // aero + rolling
      const draftWatts = soloWatts * (1 - s.draftPct / 100);
      const savedWatts = soloWatts - draftWatts;
      return { soloWatts, draftWatts, savedWatts };
    },
    formula: (s, c) => `Solo ${f(c.soloWatts, 0)} W vs Drafting (${s.draftPct}%) = ${f(c.draftWatts, 0)} W (Saved ${f(c.savedWatts, 0)} W!)`,
    main: (c) => ['Your drafting pedal power', c.draftWatts, 'W'],
    read: (c) => [
      ['Solo wind-breaker power', `${f(c.soloWatts, 0)} W`],
      ['Watts saved in slipstream', `${f(c.savedWatts, 0)} W`],
    ],
    idea: (s, c) =>
      `Why do Tour de France cyclists trade turns at the front every 60 seconds? At 45 km/h, 90% of pedaling fights air resistance (P ∝ v³)! Riding inside a teammate’s low-pressure wake shields ${s.draftPct}% of wind drag—saving ${f(c.savedWatts, 0)} Watts for the final sprint!`,
    goal: G(
      'Cruise at blazing 50 km/h race speed while burning ≤ 350 Watts by drafting tight in the peloton.',
      ['Set Race Speed = 50 km/h.', 'Tuck tight to Slipstream Shielding ≥ 35%.', 'Press Sprint in draft.'],
      ['Solo at 50 km/h needs ~580 W; 35–40% drafting drops effort right into sustainable ~350 W!'],
      (s, c) => s.speedKmh >= 50 && c.draftWatts <= 350,
      (s, c) => `Speed=${s.speedKmh} km/h, Power=${f(c.draftWatts, 0)} W. Keep 50 km/h and tuck ≥ 35% draft!`
    ),
    predict: Q(
      'Why does increasing cycling speed by just 25% (from 40 km/h to 50 km/h) demand nearly DOUBLE the leg wattage?',
      ['Aerodynamic wind power grows with speed CUBED (1.25³ ≈ 1.95×!)', 'Tires get stickier', 'Bike mass doubles'],
      0,
      'P_air = ½ρ·CdA·v³ makes every extra km/h brutally expensive in fresh wind!'
    ),
    quiz: [
      Q('How do pro time-trialists save 60+ Watts at the exact same speed without stronger legs?', ['Aero tuck posture, teardrop helmets, and narrow handlebars shrink frontal CdA area cleanly', 'Painting bikes red', 'Pumping lighter air into tires'], 0, 'Dropping CdA by 15% directly saves 15% of aerodynamic drag wattage!'),
      Q('Which sports team formation copies this exact aerodynamic peloton wake effect?', ['Migrating geese flying in a V-formation and marathon runner packs', 'Solo weightlifters', 'Archers'], 0, 'Geese lift off wingtip upwash vortices, extending flock range by ~70%!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.5 : k.p;
      // Wind streamlines
      for (let i = 0; i < 5; i++) {
        const wy = 96 + i * 38;
        const shift = ((p * 220 + i * 40) % 520);
        x.strokeStyle = k.ac + '44';
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(580 - shift, wy);
        x.lineTo(520 - shift, wy);
        x.stroke();
      }

      // Lead cyclist (breaking wind) & Drafting cyclist (green)
      const drawRider = (rx: number, ry: number, col: string, lbl: string) => {
        x.strokeStyle = k.ink;
        x.lineWidth = 3;
        x.beginPath();
        x.arc(rx - 22, ry + 18, 14, 0, 2 * P);
        x.stroke();
        x.beginPath();
        x.arc(rx + 22, ry + 18, 14, 0, 2 * P);
        x.stroke();
        x.fillStyle = col;
        x.beginPath();
        x.roundRect(rx - 14, ry - 14, 30, 22, 6);
        x.fill();
        T(x, lbl, rx, ry - 24, col, 11.5, 'center', 'bold ');
      };
      drawRider(390, 184, k.no, `Lead (${f(c.soloWatts, 0)} W)`);
      drawRider(250 - (40 - s.draftPct) * 2.2, 184, k.ok, `You (${f(c.draftWatts, 0)} W)`);

      stepTag(x, k, 1, `Speed ${s.speedKmh} km/h · Draft ${s.draftPct}%`, 16, 16, k.ac);
      stepTag(x, k, 2, `Saved = ${f(c.savedWatts, 0)} W`, 16, 44, k.ok);
      captionBanner(x, k, `Drafting in wake saves ${f(c.savedWatts, 0)} W (${f(c.draftWatts, 0)} W vs ${f(c.soloWatts, 0)} W solo)!`, 312, k.ok);
    },
  },

  {
    id: 'ssd_wear_level',
    topic: 'Technology',
    lvl: 'Intermediate',
    name: 'SSD flash wear-leveling & write amplification',
    blurb: 'Watch a smart SSD controller rotate random writes evenly across NAND flash blocks so no cell burns out early!',
    btn: 'Write 100 GB data',
    dur: 3.0,
    snd: { w: 'sine', a: 340, b: 680, d: 0.9 },
    vars: [
      ['freePct', 'Empty spare SSD space', 5, 50, 5, 25, '%'],
      ['wearLev', 'Wear-leveling ON? (0/1)', 0, 1, 1, 1, ''],
    ],
    calc: (s) => {
      // Write amplification drops sharply when spare space is generous
      const waf = 1 + 18 / (s.freePct + 4);
      const hotWear = s.wearLev ? waf * 1.1 : waf * 5.2;
      const lifeYears = Math.max(0.8, 12 / hotWear);
      return { waf, hotWear, lifeYears };
    },
    formula: (s, c) => `Write Amplification = ${f(c.waf, 2)}× · Wear-Leveling ${s.wearLev ? 'ON' : 'OFF'} → SSD Lifespan ≈ ${f(c.lifeYears, 1)} yrs`,
    main: (c) => ['Estimated drive lifespan', c.lifeYears, 'yrs'],
    read: (c) => [
      ['Write amplification (WAF)', `${f(c.waf, 2)}× NAND writes`],
      ['Block wear balance', c.lifeYears >= 5 ? 'Even Healthy Wear ✓' : 'HOT-BLOCK BURNOUT!'],
    ],
    idea: (s, c) =>
      `NAND flash cells can only be erased ~3,000 times before oxidizing! Worse, updating a tiny 4 KB file forces rewriting a whole multi-MB block if the drive is packed 95% full. Keeping ${s.freePct}% free space plus smart Wear-Leveling spreads writes evenly—stretching drive life to ${f(c.lifeYears, 1)} years!`,
    goal: G(
      'Extend SSD durability past 7.0 years by enabling Wear-Leveling AND leaving ample free spare blocks.',
      ['Switch Wear-Leveling ON (1).', 'Leave ≥ 30% Empty Spare Space for garbage collection.', 'Press Write 100 GB data.'],
      ['More free space drops Write Amplification toward 1.4×!'],
      (s, c) => s.wearLev === 1 && c.lifeYears >= 7.0,
      (s, c) => `Lifespan = ${f(c.lifeYears, 1)} yrs. Turn Wear-Leveling ON and keep ≥ 30% free!`
    ),
    predict: Q(
      'Why does a 98%-full SSD suddenly turn noticeably slower and wear out faster than an SSD with 25% free space?',
      ['Garbage collection must shuffle and rewrite crowded valid pages repeatedly just to clear one erase block (high Write Amplification)', 'Electrons get heavier', 'Fans stop spinning'],
      0,
      'Over-provisioning gives flash controllers clean scratchpad blocks ready immediately!'
    ),
    quiz: [
      Q('What does an SSD’s Wear-Leveling controller algorithm do behind the scenes?', ['Maps logical file blocks across fresh physical NAND cells so hot files don’t burn out Block #0', 'Overclocks CPU', 'Deletes old files'], 0, 'Static & dynamic wear-leveling keeps every flash block aging evenly!'),
      Q('What happens when you send an OS "TRIM" command after deleting files on an SSD?', ['It tells the SSD controller those pages are dead trash so it skips copying them during future block erases', 'It formats the whole disk', 'It cools silicon'], 0, 'TRIM keeps Write Amplification low and speeds steady.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      // 8 NAND flash blocks visual
      for (let i = 0; i < 8; i++) {
        const bx = 64 + i * 66;
        const wearPct = s.wearLev
          ? Math.min(95, (28 + (i % 2) * 4) * (c.waf / 2) * p)
          : i === 0
          ? Math.min(100, 92 * p)
          : 15;
        x.fillStyle = k.sf;
        x.strokeStyle = k.ln;
        x.lineWidth = 2;
        x.fillRect(bx, 102, 52, 152);
        x.strokeRect(bx, 102, 52, 152);

        const h = (wearPct / 100) * 140;
        x.fillStyle = wearPct > 75 ? k.no : k.ok;
        x.fillRect(bx + 6, 248 - h, 40, h);
        T(x, `B${i}`, bx + 26, 268, k.mu, 11, 'center', 'bold ');
      }
      stepTag(x, k, 1, `WAF = ${f(c.waf, 2)}× · Free ${s.freePct}%`, 16, 16, k.ac);
      stepTag(x, k, 2, `Lifespan ≈ ${f(c.lifeYears, 1)} yrs`, 16, 44, c.lifeYears >= 7 ? k.ok : k.no);
      captionBanner(x, k, s.wearLev ? `Wear-leveling balances writes evenly across all 8 NAND blocks (${f(c.lifeYears, 1)} yrs)!` : `Wear-leveling OFF — Block B0 overheats & fails early!`, 312, s.wearLev ? k.ok : k.no);
    },
  },

  // Bonus gems rounding out Core STEM -> +6 more = 12 in simsNew18 -> total 302 labs!
  {
    id: 'bayes_spam_filter',
    topic: 'Probability, Games & AI',
    lvl: 'Intermediate',
    name: 'Naive Bayes email spam detector',
    blurb: 'Update spam probability word-by-word using Bayes’ theorem—watch one suspicious phrase flip a message to 98% spam!',
    btn: 'Scan inbox email',
    dur: 2.8,
    snd: { w: 'sine', a: 360, b: 720, d: 0.8 },
    vars: [
      ['priorPct', 'Inbox base spam rate', 10, 60, 10, 30, '%'],
      ['suspectWords', 'Red-flag trigger words', 0, 4, 1, 2, 'words'],
    ],
    calc: (s) => {
      // Each red-flag word multiplies odds by 4.5x
      const priorOdds = s.priorPct / (100 - s.priorPct);
      const postOdds = priorOdds * Math.pow(4.5, s.suspectWords);
      const spamProb = (postOdds / (1 + postOdds)) * 100;
      return { spamProb };
    },
    formula: (s, c) => `Prior ${s.priorPct}% + ${s.suspectWords} red-flag tokens → Posterior P(Spam) = ${f(c.spamProb, 1)}%`,
    main: (c) => ['Posterior spam probability', c.spamProb, '%'],
    read: (c) => [
      ['Filter decision', c.spamProb >= 90 ? 'JUNK FOLDER ✕' : c.spamProb >= 50 ? 'Warning Banner' : 'Safe Inbox ✓'],
      ['Odds boost per flag', '4.5× likelihood ratio'],
    ],
    idea: (s, c) =>
      `Early spam filters revolutionized email with one simple Bayesian formula: multiply prior odds by each word’s Likelihood Ratio! Starting at ${s.priorPct}% prior spam, spotting ${s.suspectWords} classic scam phrases surges posterior confidence straight to ${f(c.spamProb, 1)}% (Naive Bayes)!`,
    goal: G(
      'Quarantine a sneaky message cleanly past 95% Spam confidence starting from a low 20% prior rate.',
      ['Set Base Spam Rate = 20%.', 'Trigger ≥ 3 Red-Flag Words.', 'Press Scan inbox email.'],
      ['0.25 × 4.5³ = 22.8 odds → 95.8% confidence!'],
      (s, c) => s.priorPct <= 20 && c.spamProb >= 95,
      (s, c) => `P(Spam) = ${f(c.spamProb, 1)}%. Keep base ≤ 20% and add ≥ 3 red flags!`
    ),
    predict: Q(
      'Why is the Naive Bayes classifier called "Naive"?',
      ['It assumes every word in an email occurs independently given Spam/Ham, simplifying math cleanly while still working astonishingly well!', 'It ignores numbers', 'It guesses randomly'],
      0,
      'Independence turns 10,000-word joint probabilities into simple multiplication!'
    ),
    quiz: [
      Q('With 0 red-flag words detected, what does Posterior P(Spam) equal?', ['Exactly the Prior base rate', '100%', '0%'], 0, 'With no new evidence, Bayesian belief stays at prior.'),
      Q('How do real Naive Bayes filters prevent false positives on words like "free" in harmless emails?', ['Benign words like "homework" or "schedule" carry <0.3× likelihood multipliers that pull spam odds back down!', 'They delete all words', 'They block contacts'], 0, 'Evidence multiplies both up AND down cleanly!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const tokens = ['"FREE!!!"', '"URGENT"', '"WINNER"', '"WIRE $"'];
      const activeN = Math.round(p * s.suspectWords);
      // Animated token scanner chips
      for (let i = 0; i < 4; i++) {
        const bx = 76 + i * 124;
        const lit = i < activeN;
        x.fillStyle = lit ? k.no + '26' : k.sf;
        x.strokeStyle = lit ? k.no : k.ln;
        x.lineWidth = lit ? 2.5 : 1.5;
        x.beginPath();
        x.roundRect(bx, 78, 110, 38, 8);
        x.fill();
        x.stroke();
        T(x, tokens[i], bx + 55, 102, lit ? k.no : k.mu, 11.5, 'center', 'bold ');
      }
      const probNow = (() => {
        const priorOdds = s.priorPct / (100 - s.priorPct);
        const postOdds = priorOdds * Math.pow(4.5, activeN);
        return (postOdds / (1 + postOdds)) * 100;
      })();
      const barW = (probNow / 100) * 440;
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(100, 144, 440, 62, 12);
      x.fill();
      x.stroke();
      x.fillStyle = probNow >= 90 ? k.no : probNow >= 50 ? k.am : k.ok;
      x.beginPath();
      x.roundRect(100, 144, barW, 62, 12);
      x.fill();
      T(x, `P(Spam) = ${f(probNow, 1)}%`, 320, 182, k.ink, 18, 'center', 'bold ');
      T(x, `Prior ${s.priorPct}% × (4.5)^${activeN} tokens`, 320, 238, k.mu, 13, 'center', 'bold ');

      stepTag(x, k, 1, `${s.suspectWords} Trigger Words`, 16, 16, k.ac);
      stepTag(x, k, 2, c.spamProb >= 90 ? 'Quarantined ✓' : 'Inbox Allowed', 16, 44, c.spamProb >= 90 ? k.no : k.ok);
      captionBanner(x, k, `Bayesian updating shifts ${s.priorPct}% prior → ${f(c.spamProb, 1)}% posterior across ${s.suspectWords} tokens!`, 312, k.ac);
    },
  },


  {
    id: 'doppler_radar_weather',
    topic: 'Geography',
    lvl: 'Intermediate',
    name: 'Doppler weather radar tornado rotation',
    blurb: 'Bounce microwave radar off swirling storm raindrops—spot green-vs-red velocity couplets hiding deadly rotating tornadoes!',
    btn: 'Sweep weather radar',
    dur: 3.0,
    snd: { w: 'sine', a: 300, b: 560, d: 1.0 },
    vars: [
      ['spinKmh', 'Storm vortex wind speed', 20, 220, 20, 100, 'km/h'],
      ['rangeKm', 'Radar beam distance', 20, 150, 10, 60, 'km'],
    ],
    calc: (s) => {
      // Doppler frequency shift Δf = 2 v / lambda (S-band ~0.10 m) -> ~20 Hz per m/s
      const vMs = s.spinKmh / 3.6;
      const shiftHz = 20 * vMs;
      const coupletDelta = s.spinKmh * 2; // inbound + outbound shear
      const alert = coupletDelta >= 240;
      return { vMs, shiftHz, coupletDelta, alert };
    },
    formula: (s, c) => `±${s.spinKmh} km/h Couplet Shear = ${c.coupletDelta} km/h · Radar Shift Δf = ±${f(c.shiftHz, 0)} Hz`,
    main: (c) => ['Doppler frequency shift', c.shiftHz, 'Hz'],
    read: (c) => [
      ['Inbound vs outbound shear', `${c.coupletDelta} km/h`],
      ['Storm alert level', c.alert ? 'TORNADO WARNING ✓' : 'Normal Rain Band'],
    ],
    idea: (s, c) =>
      `Standard radar only sees heavy rain brightness; NEXRAD Doppler radar measures tiny Hz frequency shifts (±${f(c.shiftHz, 0)} Hz) off moving raindrops! When bright green (moving TOWARD radar) sits right beside fierce red (moving AWAY), meteorologists spot rotating tornado mesocyclones minutes before touchdown!`,
    goal: G(
      'Detect a severe Tornado Velocity Couplet (≥ 320 km/h total inbound/outbound shear) at 60 km range!',
      ['Raise Storm Vortex Wind Speed ≥ 160 km/h.', 'Press Sweep weather radar.'],
      ['+160 inbound next to −160 outbound creates 320 km/h rotation shear!'],
      (s, c) => c.coupletDelta >= 320,
      (s, c) => `Shear = ${c.coupletDelta} km/h. Raise vortex speed ≥ 160 km/h!`
    ),
    predict: Q(
      'What signature on a green/red Doppler velocity map immediately warns forecasters of dangerous storm rotation?',
      ['Bright GREEN (toward radar) touching bright RED (away from radar) right next to each other (a velocity couplet)', 'Uniform gray silence', 'Pure white dot'],
      0,
      'Spinning vortices push rain toward the radar on one side and away on the other!'
    ),
    quiz: [
      Q('How does a radar wave bouncing off raindrops blowing TOWARD the radar tower shift in frequency?', ['Shifts HIGHER (compressed crests, positive Doppler shift)', 'Shifts lower', 'Turns invisible'], 0, 'Same physics as an approaching siren pitch rising!'),
      Q('Why does storm-spotter accuracy drop past ~200 km range from a Doppler tower?', ['Earth’s curvature lifts the straight radar beam high above ground-level tornadoes', 'Air eats radio waves', 'Magnets turn beams'], 0, 'At 200 km out, the beam flies several kilometers up in the clouds!'),
    ],
    draw(x, s, c, k) {
      const ang = k.t0 == null ? 0 : k.runClock * (1 + s.spinKmh / 60);
      const cx = 320;
      const cy = 175;
      // Radar scope rings
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      [45, 90, 125].forEach((r) => {
        x.beginPath();
        x.arc(cx, cy, r, 0, 2 * P);
        x.stroke();
      });

      // Inbound green half & Outbound red half vortex couplet
      x.fillStyle = k.ok + '88';
      x.beginPath();
      x.arc(cx - 24, cy, 34, P / 2, (3 * P) / 2);
      x.fill();
      x.fillStyle = k.no + '88';
      x.beginPath();
      x.arc(cx + 24, cy, 34, -P / 2, P / 2);
      x.fill();

      // Rotating radar sweep line
      x.strokeStyle = k.ac;
      x.lineWidth = 2.5;
      x.beginPath();
      x.moveTo(cx, cy);
      x.lineTo(cx + Math.cos(ang) * 125, cy + Math.sin(ang) * 125);
      x.stroke();

      T(x, `−${s.spinKmh}`, cx - 32, cy + 4, '#fff', 11, 'center', 'bold ');
      T(x, `+${s.spinKmh}`, cx + 32, cy + 4, '#fff', 11, 'center', 'bold ');

      stepTag(x, k, 1, `Shear = ${c.coupletDelta} km/h`, 16, 16, c.alert ? k.no : k.ac);
      stepTag(x, k, 2, `Shift ±${f(c.shiftHz, 0)} Hz`, 16, 44, k.ok);
      captionBanner(x, k, c.alert ? `RED/GREEN COUPLET ALERT (${c.coupletDelta} km/h shear) — strong storm rotation!` : `Mild wind shear (${c.coupletDelta} km/h) across ${s.rangeKm} km radar sweep.`, 312, c.alert ? k.no : k.ac);
    },
  },

  {
    id: 'kinetic_sprint_split',
    topic: 'Sports Science',
    lvl: 'Intermediate',
    name: '100m sprint acceleration vs top-speed decay',
    blurb: 'Watch a sprinter explode out of starting blocks exponentially toward top speed—see why 60 m beats 100 m average pace!',
    btn: 'Fire starter pistol',
    dur: 3.4,
    snd: { w: 'square', a: 520, b: 220, d: 0.4 },
    vars: [
      ['vMax', 'Top sprint velocity', 8.5, 12.2, 0.3, 10.7, 'm/s'],
      ['tau', 'Block acceleration time τ', 0.8, 1.8, 0.1, 1.2, 's'],
    ],
    calc: (s) => {
      // Simulate 0.05s steps to hit 100 m: v(t) = vMax * (1 - exp(-t/tau))
      let dist = 0;
      let t = 0;
      while (dist < 100 && t < 30) {
        t += 0.02;
        dist += s.vMax * (1 - Math.exp(-t / s.tau)) * 0.02;
      }
      const kmh = s.vMax * 3.6;
      return { time100: t, kmh };
    },
    formula: (s, c) => `Top Speed ${f(s.vMax, 1)} m/s (${f(c.kmh, 1)} km/h) · τ=${s.tau}s → 100 m Time = ${f(c.time100, 2)} s`,
    main: (c) => ['100-meter finish time', c.time100, 's'],
    read: (c) => [
      ['Peak sprint speed', `${f(c.kmh, 1)} km/h`],
      ['Finish caliber', c.time100 < 9.8 ? 'Olympic World Record Pace! ★' : c.time100 < 10.6 ? 'Elite Finalist ✓' : 'Club Sprinter'],
    ],
    idea: (s, c) =>
      `Even Usain Bolt needs ~5 seconds to hit top 12.2 m/s (44 km/h)! Biomechanics models 100 m sprinting with exponential ramp v(t) = v_max·(1 − e^(−t/τ)): quick block drive (low τ) PLUS massive stride velocity yields a ${f(c.time100, 2)} s finish!`,
    goal: G(
      'Break the legendary 10.00-second 100 m barrier with explosive drive and top-end stride speed!',
      ['Set Top Sprint Velocity ≥ 11.5 m/s.', 'Tighten Acceleration Time τ ≤ 1.1 s.', 'Press Fire starter pistol.'],
      ['v_max = 11.8 m/s with τ = 1.0 s finishes cleanly around 9.5–9.8 s!'],
      (s, c) => c.time100 <= 10.0,
      (s, c) => `Finish = ${f(c.time100, 2)} s. Push Velocity ≥ 11.5 m/s and τ ≤ 1.1 s!`
    ),
    predict: Q(
      'In a 100-meter Olympic final, around what distance mark do elite sprinters usually reach their ABSOLUTE peak velocity?',
      ['Around 60–70 meters (after ~6 seconds of acceleration), then fight to hold speed home', 'At the very 1-meter mark', 'Right at 100 meters'],
      0,
      'Acceleration ramps up exponentially over the first 50–60 meters!'
    ),
    quiz: [
      Q('Who actually spends MORE of a 100 m race accelerating vs decelerating—a fast starter or a tall long-stride top-speed sprinter?', ['Tall high-vMax sprinters peak later around 65–75 m and dominate the back half of the track', 'Everyone peaks at 10 m', 'Sprinters go faster backward'], 0, 'Usain Bolt trailed at 30 m yet pulled away decisively between 60 m and 90 m!'),
      Q('Cutting block acceleration lag τ from 1.6 s down to 0.9 s saves roughly how much time on a 100 m clock?', ['Over 0.6–0.7 seconds—an enormous multi-meter lead!', '0.01 seconds', '5 seconds'], 0, 'Early drive speed carries across every subsequent meter of the race!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.5 : k.p;
      const tCur = c.time100 * p;
      // Integrate current position along 100 m stadium track
      let dist = 0;
      for (let t = 0; t <= tCur; t += 0.05) {
        dist += s.vMax * (1 - Math.exp(-t / s.tau)) * 0.05;
      }
      dist = Math.min(100, dist);
      const vNow = s.vMax * (1 - Math.exp(-tCur / s.tau));

      // Red tartan stadium track lane
      x.fillStyle = '#991b1b';
      x.fillRect(54, 152, 532, 66);
      x.strokeStyle = '#fff';
      x.lineWidth = 2;
      x.strokeRect(54, 152, 532, 66);
      [0, 30, 60, 100].forEach((m) => {
        const mx = 74 + (m / 100) * 490;
        x.beginPath();
        x.moveTo(mx, 152);
        x.lineTo(mx, 218);
        x.stroke();
        T(x, `${m}m`, mx, 236, k.ink, 11, 'center', 'bold ');
      });

      // Animated sprinter bursting forward
      const rx = 74 + (dist / 100) * 490;
      const stride = Math.sin(dist * 1.4) * 6;
      x.fillStyle = k.am;
      x.beginPath();
      x.arc(rx, 174, 8, 0, 2 * P);
      x.fill();
      x.strokeStyle = '#fff';
      x.lineWidth = 3.5;
      x.beginPath();
      x.moveTo(rx, 182);
      x.lineTo(rx - 4, 198);
      x.lineTo(rx - 10 + stride, 212);
      x.moveTo(rx - 4, 198);
      x.lineTo(rx + 8 - stride, 212);
      x.stroke();

      // Speedometer gauge + live clock
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(172, 68, 296, 62, 10);
      x.fill();
      x.stroke();
      T(x, `Speed: ${f(vNow * 3.6, 1)} km/h`, 256, 98, k.ok, 14, 'center', 'bold ');
      T(x, `Clock: ${f(tCur, 2)} s`, 394, 98, k.ac, 14, 'center', 'bold ');
      T(x, `Distance: ${f(dist, 0)} / 100 m`, 320, 118, k.mu, 11, 'center');

      stepTag(x, k, 1, `Peak ${f(c.kmh, 1)} km/h · τ=${s.tau}s`, 16, 16, k.ac);
      stepTag(x, k, 2, `100m = ${f(c.time100, 2)} s`, 16, 44, c.time100 <= 10 ? k.ok : k.am);
      captionBanner(x, k, `Exponential acceleration v(t)=v_max(1−e^(−t/τ)) finishes 100 m in ${f(c.time100, 2)} s!`, 312, c.time100 <= 10 ? k.ok : k.ac);
    },
  },
];
