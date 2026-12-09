import type { SimDef } from '../types/sim';
import { f, makeExpLab } from './expLabFactory';
import { G, Q } from '../utils/simLogic';

export const SIMS_EXPAND_2: SimDef[] = [
  // ===== Waves & Light (+11 -> 20) =====
  makeExpLab({
    id: 'snells_bend_ratio',
    topic: 'Waves & Light',
    lvl: 'Beginner',
    name: 'Snell’s law glass refraction bend',
    blurb: 'Watch a light ray bend sharply toward the normal when slowing down into water, glass, or sparkling diamond!',
    btn: 'Bend light ray',
    vars: [
      ['inc', 'Entry angle θ₁', 10, 75, 5, 45, '°'],
      ['n2', 'Medium index (1.33=Water, 1.5=Glass, 2.4=Diamond)', 1.2, 2.4, 0.1, 1.5, ''],
    ],
    calc: (s) => {
      const sin2 = Math.sin((s.inc * Math.PI) / 180) / s.n2;
      const th2 = (Math.asin(Math.min(1, sin2)) * 180) / Math.PI;
      const speedPct = 100 / s.n2;
      return { th2, speedPct };
    },
    formula: (s, c) => `n₂=${s.n2}: ${s.inc}° air → bends to ${f(c.th2, 1)}° (light speed ${f(c.speedPct, 0)}% c)`,
    main: (c) => ['Bent angle θ₂', c.th2, '°'],
    read: (c) => [
      ['Refracted angle θ₂', `${f(c.th2, 1)}°`],
      ['Light speed in medium', `${f(c.speedPct, 0)}% of vacuum`],
    ],
    idea: (s, c) =>
      `Light slows down to ${f(c.speedPct, 0)}% c inside n=${s.n2}, pivoting like a car wheel hitting mud and bending ${s.inc}° → ${f(c.th2, 1)}°!`,
    goal: G(
      'Bend a 60° incoming ray tightly down below 24° using diamond-high refraction.',
      ['Set entry angle θ₁ = 60°.', 'Raise refractive index n₂ to 2.4 (diamond).', 'Press Bend light ray.'],
      ['sin(60°)/2.4 = 0.361 → θ₂ = 21.2°!'],
      (s, c) => s.inc >= 60 && c.th2 <= 24,
      (_s, c) => `Refracted angle = ${f(c.th2, 1)}°. Try θ₁=60° with n₂=2.4!`
    ),
    predict: Q('Entering water from air, light slows down so its ray bends…', ['Toward the perpendicular normal line', 'Away from normal', 'Stops instantly'], 0, 'Slower medium pulls the wave closer to normal.'),
    quiz: [
      Q('In a sparkling diamond (n = 2.42), light travels at…', ['~41% of vacuum speed', '2.4× faster than c', '100% c'], 0, 'v = c / n = c / 2.42.'),
      Q('Why does a pencil in a glass of water look bent or broken?', ['Light rays from the submerged tip refract away from normal exiting water to your eye', 'Water shrinks wood', 'Glass glows'], 0, 'Your brain traces refracted rays backward in straight lines.'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: s.inc,
      outDeg: c.th2,
      transmitPct: 88,
      mediumLbl: `Index n=${s.n2} (${f(c.speedPct, 0)}% c)`,
      step1: `In ${s.inc}° → Out ${f(c.th2, 1)}°`,
      step2: `Speed ${f(c.speedPct, 0)}% c`,
      banner: 'Light bends toward the perpendicular whenever it enters slower optical material!',
    }),
  }),
  makeExpLab({
    id: 'diffraction_slit_spread',
    topic: 'Waves & Light',
    lvl: 'Intermediate',
    name: 'Single-slit wave diffraction spread',
    blurb: 'Squeeze ocean waves or laser light through a tiny doorway—narrower gaps spread waves WIDER!',
    btn: 'Spread wave',
    vars: [
      ['gap', 'Slit width a', 1, 10, 0.5, 3, 'λ'],
    ],
    calc: (s) => {
      const angRad = Math.asin(Math.min(1, 1 / s.gap));
      const deg = (angRad * 180) / Math.PI;
      return { deg };
    },
    formula: (s, c) => `Gap ${s.gap} wavelengths wide → Half-spread angle θ = ${f(c.deg, 1)}°`,
    main: (c) => ['Spread angle', c.deg, '°'],
    read: (c) => [
      ['Central spread half-angle', `${f(c.deg, 1)}°`],
      ['Pattern', c.deg > 35 ? 'Wide circular fan' : 'Focused beam'],
    ],
    idea: (s, c) =>
      `Waves fan out when squeezed! At a=${s.gap} wavelengths wide, diffraction spreads ±${f(c.deg, 1)}°—which is why bass sound bends around open doors while tiny-wavelength light casts crisp shadows!`,
    goal: G(
      'Diffract waves wider than 30° by narrowing the slit near one wavelength.',
      ['Shrink slit width a below 2.0 wavelengths.', 'Press Spread wave.'],
      ['Gap = 1.5 λ gives arcsin(1/1.5) = 41.8°!'],
      (_s, c) => c.deg >= 30,
      (_s, c) => `Spread is ${f(c.deg, 1)}°. Shrink gap below 2.0 λ!`
    ),
    predict: Q('Making a harbor entrance NARROWER causes passing ocean swells to fan out…', ['Wider behind the seawall', 'Narrower', 'Not at all'], 0, 'θ ≈ arcsin(λ/a) grows as slit width shrinks!'),
    quiz: [
      Q('Why can you hear someone talking around a brick corner before you see them?', ['Sound waves (~1 m wavelength) diffract easily around 1 m doorways; light (~500 nm) barely bends', 'Sound bounces off air atoms', 'Light moves slower'], 0, 'Diffraction becomes obvious when obstacle ≈ wavelength.'),
      Q('Why must radio telescopes be built huge (100+ m wide) compared to visible backyard telescopes?', ['Long centimeter radio waves need giant dishes to prevent diffraction blur', 'Steel is cheap', 'Radio weighs more'], 0, 'Resolution angle θ ≈ 1.22 λ/D requires huge diameter D for large λ.'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 5 / Math.max(1, s.gap * 0.5),
      amp: Math.min(62, 16 + c.deg * 0.6),
      speed: 6,
      unitTag: `Fan ±${f(c.deg, 0)}°`,
      step1: `Gap = ${s.gap} λ`,
      step2: `Spread ±${f(c.deg, 1)}°`,
      banner: 'Tighter apertures fan waves out dramatically widest!',
    }),
  }),
  makeExpLab({
    id: 'inverse_square_lux',
    topic: 'Waves & Light',
    lvl: 'Beginner',
    name: 'Inverse-square light brightness 1/r²',
    blurb: 'Step 2×, 3×, or 4× back from a lamp—see why brightness plummets 4×, 9×, and 16× rapidly across space!',
    btn: 'Measure lux brightness',
    vars: [['dist', 'Distance from bulb r', 1, 8, 0.5, 2, 'm']],
    calc: (s) => {
      const lux = 1600 / (s.dist * s.dist);
      return { lux };
    },
    formula: (s, c) => `Lux = 1,600 ÷ (${s.dist} m)² = ${f(c.lux, 0)} lux`,
    main: (c) => ['Brightness', c.lux, 'lux'],
    read: (c) => [
      ['Illuminance at target', `${f(c.lux, 0)} lux`],
      ['Share of 1 m beam', `${f((c.lux / 1600) * 100, 1)}%`],
    ],
    idea: (s, c) =>
      `As light radiates outward in a sphere, surface area grows as r²—so at ${s.dist} m away the exact same photons cover ${f(s.dist * s.dist, 1)}× more wall, dimming brightness to ${f(c.lux, 0)} lux!`,
    goal: G(
      'Find the exact distance where brightness drops cleanly to 100 lux (1/16th of 1 m power).',
      ['Move the sensor farther from the bulb.', 'Press Measure lux brightness.'],
      ['4.0 m gives 1,600 ÷ 4² = 100 lux!'],
      (_s, c) => Math.abs(c.lux - 100) <= 5,
      (_s, c) => `Brightness is ${f(c.lux, 0)} lux. Target 100 lux at 4.0 m!`
    ),
    predict: Q('Moving a flashlight 3× farther away makes its spot on the wall…', ['9× dimmer per cm²', '3× dimmer', 'Same brightness'], 0, '3² = 9× larger area!'),
    quiz: [
      Q('Mars orbits 1.5× farther from the Sun than Earth; Mars receives about…', ['~44% as much sunlight per square meter (1/1.5²)', '75%', 'Zero'], 0, 'Solar power follows the 1/r² law across the solar system.'),
      Q('Which other laws follow the exact same 1/r² spherical spreading rule?', ['Gravity, electrostatic force, and radio signal intensity', 'Ohm’s law', 'Friction'], 0, '3D radial spreading creates 1/r² geometry everywhere.'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 1,
      xMax: 8,
      yMin: 0,
      yMax: 1650,
      xLabel: 'Distance from Lamp r (m)',
      yLabel: 'Brightness (Lux)',
      fn: (r) => 1600 / (r * r),
      curX: s.dist,
      curLabel: `${s.dist} m: ${f(c.lux, 0)} lx`,
      targetY: 100,
      targetLabel: '100 lux @ 4 m',
      step1: `Distance r = ${s.dist} m`,
      step2: `${f(c.lux, 0)} lux`,
      banner: 'Light spreads across 2D spheres (Area ∝ r²), so brightness drops as 1/r²!',
    }),
  }),
  makeExpLab({
    id: 'magnifier_loupe',
    topic: 'Waves & Light',
    lvl: 'Beginner',
    name: 'Convex magnifying glass angular zoom',
    blurb: 'Hold a short focal-length lens closer than f—watch tiny watch gears blow up into a giant upright virtual image!',
    btn: 'Inspect with lens',
    vars: [['focal', 'Lens focal length f', 2, 20, 1, 5, 'cm']],
    calc: (s) => {
      // Standard near-point magnification M = 25 / f + 1
      const mag = 25 / s.focal + 1;
      return { mag };
    },
    formula: (s, c) => `Magnification M = (25 cm / ${s.focal} cm) + 1 = ${f(c.mag, 1)}×`,
    main: (c) => ['Magnification', c.mag, '×'],
    read: (c) => [
      ['Angular zoom', `${f(c.mag, 1)}×`],
      ['Image type', 'Upright, virtual, enlarged'],
    ],
    idea: (s, c) =>
      `A curved lens bends light rays outward so a nearby object appears comfortable at your eye’s 25 cm near point—delivering ${f(c.mag, 1)}× crisp zoom at f=${s.focal} cm!`,
    goal: G(
      'Build a jeweler’s loupe achieving at least 9.0× magnification.',
      ['Pick a strongly curved short focal length lens.', 'Press Inspect with lens.'],
      ['f = 3 cm gives 25/3 + 1 = 9.3×!'],
      (_s, c) => c.mag >= 9.0,
      (_s, c) => `Zoom is ${f(c.mag, 1)}×. Use shorter focal length ≤ 3 cm!`
    ),
    predict: Q('To get stronger magnification from a hand magnifying glass, you need…', ['Thicker, shorter focal-length glass', 'Flat window glass', 'Thinner flat lens'], 0, 'Shorter f bends rays steeper: M = 25/f + 1.'),
    quiz: [
      Q('Holding a convex magnifying glass INSIDE its focal length produces…', ['An upright, magnified virtual image', 'An upside-down tiny dot', 'No image'], 0, 'Reading mode uses d_o < f.'),
      Q('Human relaxed eye closest comfortable focus distance is standardly taken as…', ['25 cm', '2 m', '1 mm'], 0, 'Standard optical near point N = 25 cm.'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 14,
      outDeg: Math.min(55, 16 + c.mag * 3),
      transmitPct: 95,
      mediumLbl: `f = ${s.focal} cm (${f(c.mag, 1)}×)`,
      step1: `Focal f = ${s.focal} cm`,
      step2: `Zoom = ${f(c.mag, 1)}×`,
      banner: 'Stronger curved glass (smaller f) widens light angles for crisp magnification!',
    }),
  }),
  makeExpLab({
    id: 'diffraction_grating_rgb',
    topic: 'Waves & Light',
    lvl: 'Intermediate',
    name: 'Spectrometer diffraction grating',
    blurb: 'Pass sunlight onto CD-like microgrooves (d sin θ = λ)—see why red bends WIDE while blue stays tight!',
    btn: 'Split spectrum',
    vars: [
      ['linesMm', 'Grooves per mm', 200, 1200, 100, 600, 'lines/mm'],
      ['lam', 'Light wavelength λ', 420, 680, 20, 580, 'nm'],
    ],
    calc: (s) => {
      const dNm = 1e6 / s.linesMm;
      const sinTh = s.lam / dNm;
      const deg = sinTh <= 1 ? (Math.asin(sinTh) * 180) / Math.PI : 90;
      return { deg, dNm };
    },
    formula: (s, c) => `Grooves ${s.linesMm}/mm, λ=${s.lam} nm → 1st Order Angle θ = ${f(c.deg, 1)}°`,
    main: (c) => ['Diffraction angle', c.deg, '°'],
    read: (c) => [
      ['Groove spacing d', `${f(c.dNm, 0)} nm`],
      ['1st-order beam angle', `${f(c.deg, 1)}°`],
    ],
    idea: (s, c) =>
      `Unlike glass prisms where blue bends most, diffraction gratings satisfy sin θ = λ/d—bending longer Red light (${s.lam} nm → ${f(c.deg, 1)}°) wider than Blue!`,
    goal: G(
      'Spread red 660 nm light out past 45° for razor-sharp astronomy spectroscopy.',
      ['Pick Red 660 nm light.', 'Pack grooves tightly (≥ 1,100 lines/mm).', 'Press Split spectrum.'],
      ['1,100 lines/mm + 660 nm → sin θ = 0.726 → 46.6°!'],
      (s, c) => s.lam >= 660 && c.deg >= 45,
      (_s, c) => `Angle is ${f(c.deg, 1)}°. Choose Red ≥ 660 nm and dense grooves!`
    ),
    predict: Q('On a silvery DVD diffraction grating, which visible color bends FARTHEST from center?', ['Red (longest wavelength λ)', 'Violet (shortest λ)', 'White'], 0, 'Grating equation d sin θ = mλ puts longest λ widest.'),
    quiz: [
      Q('Astronomers attach diffraction gratings to space telescopes to…', ['Split starlight into elemental chemical fingerprint lines', 'Cool mirrors', 'Block stars'], 0, 'Every atom radiates unique exact wavelengths.'),
      Q('Doubling groove density (half spacing d) makes rainbow spectrum dispersion…', ['Roughly twice as wide', 'Half as wide', 'Disappear'], 0, 'Smaller d increases sin θ = λ/d!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 0,
      outDeg: c.deg,
      transmitPct: 92,
      col: s.lam < 490 ? '#6366f1' : s.lam < 570 ? '#16a34a' : '#ef4444',
      mediumLbl: `${s.linesMm} lines/mm`,
      step1: `λ = ${s.lam} nm`,
      step2: `Angle = ${f(c.deg, 1)}°`,
      banner: 'Tighter micro-grooves diffract long red wavelengths wider into crisp spectra!',
    }),
  }),
  makeExpLab({
    id: 'cmy_print_ink',
    topic: 'Waves & Light',
    lvl: 'Beginner',
    name: 'Subtractive CMY printer ink mixing',
    blurb: 'Mix Cyan, Magenta, and Yellow paint pigments—see why inks SUBTRACT colors toward black unlike RGB screens!',
    btn: 'Print ink drops',
    vars: [
      ['cyan', 'Cyan ink (absorbs Red)', 0, 100, 10, 80, '%'],
      ['mag', 'Magenta ink (absorbs Green)', 0, 100, 10, 80, '%'],
      ['yel', 'Yellow ink (absorbs Blue)', 0, 100, 10, 0, '%'],
    ],
    calc: (s) => {
      const rOut = 100 - s.cyan;
      const gOut = 100 - s.mag;
      const bOut = 100 - s.yel;
      return { rOut, gOut, bOut };
    },
    formula: (_s, c) => `Reflected RGB = (${c.rOut}%, ${c.gOut}%, ${c.bOut}%) off white paper`,
    main: (c) => ['Reflected Blue', c.bOut, '%'],
    read: (c) => [
      ['Red reflected', `${c.rOut}%`],
      ['Green reflected', `${c.gOut}%`],
      ['Blue reflected', `${c.bOut}%`],
    ],
    idea: (_s, c) =>
      `White paper reflects all RGB light. Cyan absorbs Red, Magenta absorbs Green, Yellow absorbs Blue—leaving (${c.rOut}%, ${c.gOut}%, ${c.bOut}%) reflecting to your eye!`,
    goal: G(
      'Print pure deep Royal Blue ink by absorbing Red and Green completely while keeping 100% Blue reflected.',
      ['Cyan absorbs Red → 100%.', 'Magenta absorbs Green → 100%.', 'Yellow → 0% so Blue passes!'],
      ['Set Cyan = 100%, Magenta = 100%, Yellow = 0%!'],
      (_s, c) => c.rOut === 0 && c.gOut === 0 && c.bOut === 100,
      (_s, c) => `Reflected RGB=(${c.rOut},${c.gOut},${c.bOut})%. Need (0,0,100)%!`
    ),
    predict: Q('Yellow printer ink looks yellow because it absorbs…', ['Blue light (reflecting Red + Green)', 'Yellow light', 'All light'], 0, 'White minus Blue = Red + Green = Yellow!'),
    quiz: [
      Q('Mixing Cyan + Yellow paint produces…', ['Green (Red and Blue absorbed!)', 'Purple', 'Pure white'], 0, 'Only Green survives both pigments.'),
      Q('Why do CMYK printers include dedicated Black (K) ink?', ['Mixed CMY inks make muddy dark brown instead of deep crisp black', 'K stands for Krypton', 'Black ink reflects white'], 0, 'And black ink is cheaper than wasting 3 color inks for text!'),
    ],
    viz: (_s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Red reflected', value: c.rOut, max: 100, text: `${c.rOut}%`, col: '#dc2626' },
        { label: 'Green reflected', value: c.gOut, max: 100, text: `${c.gOut}%`, col: '#16a34a' },
        { label: 'Blue reflected', value: c.bOut, max: 100, text: `${c.bOut}%`, col: '#2563eb' },
      ],
      dialPct: (c.rOut + c.gOut + c.bOut) / 300,
      dialTitle: 'BRIGHTNESS',
      dialText: `${f((c.rOut + c.gOut + c.bOut) / 3, 0)}%`,
      step1: 'CMY Subtracts Light',
      step2: `R:${c.rOut}% G:${c.gOut}% B:${c.bOut}%`,
      banner: 'Each ink acts like a color blocker subtracting Red, Green, or Blue from white paper!',
    }),
  }),
  makeExpLab({
    id: 'concave_mirror_focus',
    topic: 'Waves & Light',
    lvl: 'Intermediate',
    name: 'Curved satellite & shaving mirror',
    blurb: 'Place objects near a curved mirror—watch real upside-down projections flip into giant upright makeup zoom inside f!',
    btn: 'Trace mirror rays',
    vars: [
      ['u', 'Object distance d_o', 3, 25, 1, 14, 'cm'],
      ['fLen', 'Mirror focal length f', 4, 12, 1, 8, 'cm'],
    ],
    calc: (s) => {
      const denom = s.u - s.fLen;
      const v = denom === 0 ? 999 : (s.u * s.fLen) / denom;
      const mag = -v / s.u;
      return { v, mag, virtual: v < 0 };
    },
    formula: (s, c) => `d_o=${s.u} cm, f=${s.fLen} cm → d_i=${f(c.v, 1)} cm (M = ${f(c.mag, 2)}×)`,
    main: (c) => ['Magnification', Math.abs(c.mag), '×'],
    read: (c) => [
      ['Image distance d_i', `${f(c.v, 1)} cm`],
      ['Orientation', c.virtual ? 'Upright Virtual Zoom' : 'Inverted Real Image'],
    ],
    idea: (s, c) =>
      `Outside focal distance (${s.u} > ${s.fLen} cm), curved mirrors project real inverted images in mid-air; stepping closer than f flips to a magnified upright virtual mirror reflection!`,
    goal: G(
      'Create an upright magnified makeup reflection with magnification ≥ +2.5×.',
      ['Step object closer than focal length f (d_o < f).', 'Press Trace mirror rays.'],
      ['Try f = 10 cm and d_o = 6 or 7 cm (M = +2.5..+3.3×)!'],
      (_s, c) => c.virtual && Math.abs(c.mag) >= 2.5,
      (_s, c) => `Image is ${c.virtual ? 'upright' : 'inverted'} at ${f(Math.abs(c.mag), 1)}×. Move closer inside f!`
    ),
    predict: Q('Where does a curved solar cooker mirror concentrate parallel sunlight hottest?', ['Strictly at its focal point f', 'At twice radius', 'Behind the metal'], 0, 'Parabolic/spherical mirrors bounce parallel rays onto f.'),
    quiz: [
      Q('Car passenger-side mirrors ("objects closer than they appear") curve outward (convex) in order to…', ['Widen your rear field of view with tiny upright images', 'Magnify headlights 10×', 'Invert cars'], 0, 'Convex mirrors always shrink images to show wide traffic lanes.'),
      Q('Inside focal point f of a concave shaving mirror, your face looks…', ['Upright and enlarged', 'Upside down', 'Invisible'], 0, 'd_o < f gives virtual upright magnification.'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 18,
      outDeg: Math.min(60, Math.abs(c.mag) * 14),
      transmitPct: 10,
      mediumLbl: `Concave f=${s.fLen} cm`,
      step1: `d_o=${s.u} cm vs f=${s.fLen} cm`,
      step2: c.virtual ? `Upright +${f(Math.abs(c.mag), 1)}×` : `Real Inverted`,
      banner: 'Crossing inside focal point flips upside-down projection into giant upright zoom!',
    }),
  }),
  makeExpLab({
    id: 'wave_superposition_2',
    topic: 'Waves & Light',
    lvl: 'Beginner',
    name: 'Constructive vs destructive wave clash',
    blurb: 'Shift phase between two identical waves—watch crests add to DOUBLE loudness or cancel to DEAD SILENCE!',
    btn: 'Combine waves',
    vars: [['phaseDeg', 'Phase shift Δφ', 0, 180, 15, 0, '°']],
    calc: (s) => {
      const ampOut = 2 * Math.abs(Math.cos(((s.phaseDeg / 2) * Math.PI) / 180));
      const pct = (ampOut / 2) * 100;
      return { ampOut, pct };
    },
    formula: (s, c) => `Phase Δφ=${s.phaseDeg}° → Result Amplitude = ${f(c.ampOut, 2)}× single (${f(c.pct, 0)}%)`,
    main: (c) => ['Combined strength', c.pct, '%'],
    read: (c) => [
      ['Combined wave', `${f(c.ampOut, 2)}× single`],
      ['Result', c.pct > 90 ? 'Constructive Boost' : c.pct < 15 ? 'Noise Cancelled!' : 'Partial blend'],
    ],
    idea: (s, c) =>
      `Active noise-canceling headphones listen to cabin hum and play an inverted wave shifted 180°—forcing crests and troughs to meet and sum to zero (${f(c.pct, 0)}% amplitude at Δφ=${s.phaseDeg}°)!`,
    goal: G(
      'Cancel the loud cabin wave below 15% amplitude like active noise-canceling headphones.',
      ['Slide Phase shift Δφ near 180°.', 'Press Combine waves.'],
      ['Set Δφ = 180° for exact anti-phase cancellation!'],
      (_s, c) => c.pct <= 15,
      (_s, c) => `Combined strength is ${f(c.pct, 0)}%. Shift Δφ close to 180°!`
    ),
    predict: Q('When crest of Wave A lands squarely inside trough of identical Wave B (180° out of phase)…', ['Destructive interference cancels both waves smoothly', 'Amplitude quadruples', 'Waves speed up'], 0, '+1 + (-1) = 0.'),
    quiz: [
      Q('Two speakers completely in phase (0° shift) double wave amplitude, multiplying sound energy by…', ['4×', '2×', '0×'], 0, 'Wave energy scales with amplitude squared (2² = 4).'),
      Q('Soap-film colors and anti-noise headphones both rely on…', ['Wave superposition interference', 'Electric sparks', 'Thermal cooling'], 0, 'Adding waves constructively vs destructively.'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 2.5,
      amp: 8 + c.ampOut * 28,
      secondWaveFreq: 2.5,
      speed: 5.5,
      unitTag: `${f(c.pct, 0)}% Amplitude`,
      step1: `Shift Δφ = ${s.phaseDeg}°`,
      step2: c.pct < 15 ? 'CANCELLED 0%' : `${f(c.pct, 0)}% Strength`,
      banner: '180° phase flip turns +1 peaks + −1 troughs into calm zero silence!',
    }),
  }),
  makeExpLab({
    id: 'em_spectrum_band',
    topic: 'Waves & Light',
    lvl: 'Beginner',
    name: 'Electromagnetic spectrum & photon energy',
    blurb: 'Slide frequency from radio to gamma rays—watch wavelength shrink billions of times as photon energy spikes!',
    btn: 'Scan EM band',
    vars: [['logHz', 'Log₁₀ frequency (6=AM Radio..18=X-Ray)', 6, 18, 1, 14, 'log Hz']],
    calc: (s) => {
      const freq = Math.pow(10, s.logHz);
      const waveM = 3e8 / freq;
      const band = s.logHz < 9 ? 'Radio Waves' : s.logHz < 12 ? 'Microwaves' : s.logHz < 14 ? 'Infrared' : s.logHz === 14 ? 'Visible Light' : s.logHz < 17 ? 'Ultraviolet' : 'X-Rays / Gamma';
      const ev = 4.136e-15 * freq;
      return { waveM, band, ev };
    },
    formula: (s, c) => `10^${s.logHz} Hz (${c.band}) · λ = ${c.waveM >= 1 ? `${f(c.waveM, 1)} m` : `${c.waveM.toExponential(1)} m`}`,
    main: (c) => ['Photon energy', c.ev, 'eV'],
    read: (c) => [
      ['Spectrum band', c.band],
      ['Wavelength λ', c.waveM >= 1 ? `${f(c.waveM, 1)} m` : `${c.waveM.toExponential(1)} m`],
    ],
    idea: (_s, c) =>
      `Radio, Wi-Fi, visible rainbows, and hospital X-rays are ALL identical electromagnetic light waves—differing solely by frequency and wavelength (${c.band}: ${c.ev.toExponential(1)} eV)!`,
    goal: G(
      'Locate the narrow Visible Light window right around 10¹⁴ Hz (~1–3 eV photons).',
      ['Tune Log₁₀ frequency to 14.', 'Press Scan EM band.'],
      ['10¹⁴–10¹⁵ Hz sits cleanly inside visible light!'],
      (s) => s.logHz === 14,
      (_s, c) => `Currently scanning ${c.band}. Aim for Log Hz = 14 (Visible Light)!`
    ),
    predict: Q('All electromagnetic waves in empty vacuum travel at…', ['The exact same speed c = 300,000 km/s', 'Gamma faster than radio', 'Radio faster than light'], 0, 'c = f·λ is identical across the whole EM spectrum in vacuum!'),
    quiz: [
      Q('Why do X-rays and UV sunburn photons damage DNA while FM radio waves pass safely?', ['High-frequency X/UV photons carry high individual eV energy able to break chemical bonds', 'Radio waves are heavy', 'X-rays move faster'], 0, 'E = h·f scales linearly with frequency.'),
      Q('Wavelength times frequency (λ × f) for light always equals…', ['Speed of light c', '1.0', 'Planck constant'], 0, 'High frequency guarantees short wavelength!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 0.8 + (s.logHz - 6) * 0.65,
      amp: 44,
      speed: 4 + (s.logHz - 6) * 0.5,
      unitTag: c.band,
      step1: `Band: ${c.band}`,
      step2: `10^${s.logHz} Hz`,
      banner: 'One continuous light family: shorter waves pack higher quantum photon punch!',
    }),
  }),
  makeExpLab({
    id: 'doppler_wavefronts',
    topic: 'Waves & Light',
    lvl: 'Intermediate',
    name: 'Moving source Doppler pitch squeeze',
    blurb: 'Race a siren jet toward a listener—watch waves pile up tight ahead (higher pitch) and stretch long behind!',
    btn: 'Drive siren',
    vars: [
      ['vPct', 'Source speed (% of wave speed)', 0, 90, 5, 40, '%'],
      ['f0', 'Rest siren frequency', 200, 800, 50, 440, 'Hz'],
    ],
    calc: (s) => {
      const fAhead = s.f0 / (1 - s.vPct / 100);
      const fBehind = s.f0 / (1 + s.vPct / 100);
      return { fAhead, fBehind, ratio: fAhead / fBehind };
    },
    formula: (s, c) => `${s.vPct}% wave speed → Ahead ${f(c.fAhead, 0)} Hz vs Behind ${f(c.fBehind, 0)} Hz`,
    main: (c) => ['Approaching pitch', c.fAhead, 'Hz'],
    read: (c) => [
      ['Pitch ahead (approaching)', `${f(c.fAhead, 0)} Hz`],
      ['Pitch behind (receding)', `${f(c.fBehind, 0)} Hz`],
    ],
    idea: (s, c) =>
      `Chasing its own waves squeezes wavefront spacing ahead by (1−${s.vPct / 100}), lifting perceived siren pitch from ${s.f0} Hz up to ${f(c.fAhead, 0)} Hz as it zooms toward you!`,
    goal: G(
      'Double an approaching 440 Hz siren up to 880 Hz (one full octave higher) via speed alone.',
      ['Set rest frequency to 440 Hz.', 'Push source speed to 50% of wave speed.', 'Press Drive siren.'],
      ['440 / (1 − 0.50) = 880 Hz!'],
      (s, c) => s.f0 === 440 && Math.abs(c.fAhead - 880) <= 15,
      (_s, c) => `Approaching = ${f(c.fAhead, 0)} Hz. Set f₀=440 Hz & speed=50%!`
    ),
    predict: Q('When a speeding ambulance passes right beside you, why does its siren pitch drop suddenly?', ['Wave spacing switches from compressed ahead to stretched behind', 'Driver lowers volume', 'Sound slows in air'], 0, 'Frequency drops as velocity shifts toward you → away from you.'),
    quiz: [
      Q('Astronomers know distant galaxies are speeding away because starlight shifts toward…', ['Longer red wavelengths ("Redshift")', 'Ultraviolet', 'Radiosilence'], 0, 'Receding light waves stretch longer & redder!'),
      Q('Police radar guns clock speeding cars by bouncing radio waves and measuring…', ['Doppler frequency shift off the moving bumper', 'Tire heat', 'Paint color'], 0, 'Higher return shift = faster speed!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: Math.min(7, (c.fAhead / 350) * 1.5),
      amp: 46,
      speed: 5 + s.vPct * 0.08,
      unitTag: `${f(c.fAhead, 0)} Hz Ahead`,
      step1: `Speed ${s.vPct}% wave speed`,
      step2: `Ahead ${f(c.fAhead, 0)} vs ${f(c.fBehind, 0)} Hz`,
      banner: 'Motion piles waves close ahead (high pitch) and stretches them out behind!',
    }),
  }),
  makeExpLab({
    id: 'polaroid_3d_cinema',
    topic: 'Waves & Light',
    lvl: 'Beginner',
    name: '3D cinema circular polarization',
    blurb: 'Filter left-eye and right-eye images separately on one screen without flickering or losing brightness when tilting!',
    btn: 'Project 3D frame',
    vars: [['sep', 'Left/Right polarizer alignment', 0, 90, 5, 90, '°']],
    calc: (s) => {
      const targetEyePct = 100 * Math.pow(Math.cos(((90 - s.sep) * Math.PI) / 180), 2);
      const ghostLeakPct = 100 - targetEyePct;
      return { targetEyePct, ghostLeakPct };
    },
    formula: (_s, c) => `Right Eye sees ${f(c.targetEyePct, 0)}% crisp signal · Ghost bleed = ${f(c.ghostLeakPct, 0)}%`,
    main: (c) => ['Channel clarity', c.targetEyePct, '%'],
    read: (c) => [
      ['Correct eye light', `${f(c.targetEyePct, 0)}%`],
      ['Double-vision ghosting', `${f(c.ghostLeakPct, 0)}%`],
    ],
    idea: (_s, c) =>
      `Orthogonal 90° polarizations let two overlapping movie images coexist on one screen—giving each eye strictly its own perspective with ${f(c.ghostLeakPct, 0)}% ghosting!`,
    goal: G(
      'Eliminate 3D double-vision ghosting completely (0% bleed).',
      ['Align channels strictly perpendicular at 90°.', 'Press Project 3D frame.'],
      ['Set alignment to 90°!'],
      (_s, c) => c.ghostLeakPct <= 1,
      (_s, c) => `Ghost leak is ${f(c.ghostLeakPct, 0)}%. Set alignment = 90°!`
    ),
    predict: Q('Why do modern RealD movie glasses use CIRCULAR instead of plain flat linear polarizers?', ['Tilting your head sideways won’t create double-vision ghosting', 'Linear polarizers turn black', 'Circular saves electricity'], 0, 'Clockwise vs counterclockwise spin stays separated regardless of head tilt!'),
    quiz: [
      Q('Human depth perception (stereopsis) requires…', ['Sending two slightly offset left/right eye views to your visual cortex', 'Twice the screen brightness', 'Dim theaters'], 0, 'Binocular disparity creates instant 3D depth.'),
      Q('At 90° crossed polarization, cos²(90°) equals…', ['0% leakage', '50%', '100%'], 0, 'Perpendicular light waves decouple cleanly.'),
    ],
    viz: (_s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Target Eye View', value: c.targetEyePct, max: 100, text: `${f(c.targetEyePct, 0)}%` },
        { label: 'Wrong Eye Ghost', value: c.ghostLeakPct, max: 100, text: `${f(c.ghostLeakPct, 0)}%`, col: '#dc2626' },
      ],
      dialPct: c.targetEyePct / 100,
      dialTitle: '3D SEPARATION',
      dialText: `${f(c.targetEyePct, 0)}%`,
      step1: `90° Orthogonal Eyes`,
      step2: `Ghosting: ${f(c.ghostLeakPct, 0)}%`,
      banner: 'Perpendicular polarization keeps two movies on one silver screen cleanly separate!',
    }),
  }),

  // ===== Earth & Space (+7 -> 20) =====
  makeExpLab({
    id: 'greenhouse_rad_eq',
    topic: 'Earth & Space',
    lvl: 'Intermediate',
    name: 'Planetary radiative energy balance',
    blurb: 'Balance incoming reflected sunlight against trapped thermal infrared—discover Earth’s +33 °C natural blanket!',
    btn: 'Run climate balance',
    vars: [
      ['albedo', 'Cloud & ice reflection (Albedo)', 10, 60, 5, 30, '%'],
      ['ghg', 'Greenhouse heat trapping', 0, 55, 5, 38, '%'],
    ],
    calc: (s) => {
      const absorbed = 340 * (1 - s.albedo / 100);
      const tNoGhg = Math.pow(absorbed / 5.67e-8, 0.25) - 273.15;
      const surfaceBoost = s.ghg * 0.87;
      const surfC = tNoGhg + surfaceBoost;
      return { absorbed, tNoGhg, surfC };
    },
    formula: (_s, c) => `Bare Rock = ${f(c.tNoGhg, 1)}°C + Blanket ${f(c.surfC - c.tNoGhg, 1)}°C = ${f(c.surfC, 1)}°C`,
    main: (c) => ['Global temp', c.surfC, '°C'],
    read: (c) => [
      ['Absorbed sunlight', `${f(c.absorbed, 0)} W/m²`],
      ['Surface temp', `${f(c.surfC, 1)} °C`],
    ],
    idea: (_s, c) =>
      `Without greenhouse gases, Earth’s 30% reflection leaves a frozen −18°C snowball! Natural CO₂ & water vapor trap outgoing infrared warmth, keeping habitable oceans around ${f(c.surfC, 1)}°C.`,
    goal: G(
      'Balance Earth cleanly right around today’s +15 °C habitable sweet spot (+13 to +17 °C).',
      ['Keep planetary Albedo around 30%.', 'Tune greenhouse trapping near 38%.', 'Press Run climate balance.'],
      ['Albedo 30% + Trapping 38% gives +15.0 °C!'],
      (_s, c) => c.surfC >= 13 && c.surfC <= 17,
      (_s, c) => `Global temp = ${f(c.surfC, 1)} °C. Aim between +13°C and +17°C!`
    ),
    predict: Q('If Earth had ZERO greenhouse gases at all, our global average surface temperature would be…', ['~ −18 °C (frozen ice planet)', '+15 °C', '+80 °C'], 0, 'CO₂ and water vapor provide +33 °C essential natural warmth!'),
    quiz: [
      Q('Why does bright white Arctic snow cool Earth?', ['High albedo bounces incoming visible sunlight straight back into space', 'Snow radiates X-rays', 'Snow turns oceans black'], 0, 'Bright ice reflects ~85%; dark ocean absorbs ~93%.'),
      Q('Greenhouse gases let incoming visible sunlight IN while…', ['Absorbing and re-radiating outgoing infrared heat', 'Reflecting sunlight', 'Blocking nitrogen'], 0, 'Selective infrared absorption warms the lower atmosphere.'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: 'Reflected Albedo',
      rightLbl: 'Trapped Warmth',
      leftVal: s.albedo,
      rightVal: s.ghg,
      unit: '%',
      tiltDeg: ((c.surfC - 15) / 30) * 14,
      step1: `Bare Rock: ${f(c.tNoGhg, 0)}°C`,
      step2: `Surface: ${f(c.surfC, 1)}°C`,
      banner: 'Sunlight absorbed minus reflected minus greenhouse trapping sets planetary climate!',
    }),
  }),
  makeExpLab({
    id: 'tidal_lock_spin',
    topic: 'Earth & Space',
    lvl: 'Intermediate',
    name: 'Moon synchronous tidal locking',
    blurb: 'Watch tidal friction slow a moon’s spin until 1 rotation matches 1 orbit—showing one face forever!',
    btn: 'Spin & orbit moon',
    vars: [['spinRatio', 'Spin-to-orbit ratio (1.0=Locked)', 0.5, 3.0, 0.25, 1.0, '×']],
    calc: (s) => {
      const daysPerOrbit = 27.3 / s.spinRatio;
      const locked = Math.abs(s.spinRatio - 1.0) < 0.05;
      return { daysPerOrbit, locked, pctSeen: locked ? 50 : 100 };
    },
    formula: (s, c) => `Spin/Orbit = ${s.spinRatio}× → ${c.locked ? 'TIDALLY LOCKED (One face hidden!)' : 'Shows whole globe each month'}`,
    main: (c) => ['Surface visible', c.pctSeen, '%'],
    read: (c) => [
      ['Lunar day length', `${f(c.daysPerOrbit, 1)} Earth days`],
      ['Status', c.locked ? 'Tidally Locked ✓' : 'Rotating relative to Earth'],
    ],
    idea: (_s, c) =>
      `Earth’s gravity stretched the Moon slightly egg-shaped; tidal drag braked its spin until 1 spin took the exact 27.3 days of 1 orbit—locking 50% as the far side!`,
    goal: G(
      'Brake the moon into synchronous Tidal Lock where 1 spin equals 1 orbit.',
      ['Tune Spin-to-orbit ratio cleanly to 1.0×.', 'Press Spin & orbit moon.'],
      ['Set ratio = 1.0×!'],
      (_s, c) => c.locked,
      (_s, c) => `Seeing ${c.pctSeen}% surface. Set spin/orbit ratio = 1.0× to lock!`
    ),
    predict: Q('Does a tidally locked moon still spin on its own axis?', ['Yes — exactly ONCE per orbit!', 'No, zero spin at all', 'Spins 365 times'], 0, 'To face center constantly around a circle, it rotates 360° per trip!'),
    quiz: [
      Q('Pluto and its giant moon Charon are BOTH tidally locked to each other, meaning…', ['Neither ever sees the other rise or set; they hang frozen in one sky spot', 'They collide monthly', 'No seasons exist'], 0, 'Mutual tidal lock!'),
      Q('Why is the Moon’s "far side" different from "dark side"?', ['It receives full sunlight every new-moon phase—we just never see it from Earth', 'Sun never hits it', 'It has no craters'], 0, 'Far side gets equal sunshine over the 29.5-day lunar cycle!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'orbit',
      angleRad: 0.5,
      radiusPct: 0.85,
      speedScale: s.spinRatio,
      emoji: '🌕',
      centerLabel: 'Earth Gravity',
      step1: `Spin = ${s.spinRatio}× Orbit`,
      step2: c.locked ? 'TIDAL LOCK ✓' : 'Rotating Free',
      banner: 'Spinning once per orbit keeps the exact same lunar hemisphere facing Earth!',
    }),
  }),
  makeExpLab({
    id: 'meteor_crater_ke',
    topic: 'Earth & Space',
    lvl: 'Intermediate',
    name: 'Asteroid impact energy & craters',
    blurb: 'Drop space rocks at cosmic speeds—see why small 50 m asteroids carve kilometer craters using ½mv²!',
    btn: 'Impact surface',
    vars: [
      ['diam', 'Asteroid diameter', 10, 200, 10, 40, 'm'],
      ['vel', 'Impact velocity', 11, 50, 2, 20, 'km/s'],
    ],
    calc: (s) => {
      const r = s.diam / 2;
      const vol = (4 / 3) * Math.PI * r * r * r;
      const mass = vol * 3000;
      const vMs = s.vel * 1000;
      const keMt = (0.5 * mass * vMs * vMs) / 4.184e15; // Megatons TNT
      const craterKm = 0.08 * Math.pow(keMt, 0.3);
      return { keMt, craterKm };
    },
    formula: (s, c) => `${s.diam} m rock @ ${s.vel} km/s → ${f(c.keMt, 1)} MT TNT · Crater ${f(c.craterKm, 2)} km`,
    main: (c) => ['Crater width', c.craterKm, 'km'],
    read: (c) => [
      ['Blast yield', `${f(c.keMt, 1)} Megatons`],
      ['Crater diameter', `${f(c.craterKm, 2)} km`],
    ],
    idea: (_s, c) =>
      `At 20+ km/s, solid rock carries 100× the kinetic energy of equal-weight TNT! Even small asteroids explode on contact, blasting ${f(c.craterKm, 2)} km wide circular craters!`,
    goal: G(
      'Excavate a 1.0+ km wide Barringer-class meteor crater.',
      ['Increase asteroid size or cosmic speed.', 'Press Impact surface.'],
      ['Try diameter ≥ 120 m at 30 km/s!'],
      (_s, c) => c.craterKm >= 1.0,
      (_s, c) => `Crater width = ${f(c.craterKm, 2)} km. Boost size or speed to reach 1.0 km!`
    ),
    predict: Q('Why are nearly ALL Moon craters circular instead of oval scratches?', ['Hypervelocity impacts vaporize rock into a symmetric circular explosion', 'Meteors only drop straight down', 'Moon melts circles'], 0, 'Supersonic ½mv² explodes radially like a buried bomb.'),
    quiz: [
      Q('Doubling asteroid velocity multiplies impact blast energy by…', ['4× (½mv²)', '2×', '8×'], 0, 'Speed enters squared!'),
      Q('Doubling rock diameter (same material & speed) multiplies mass and crater blast by…', ['8× (2³ volume!)', '2×', '4×'], 0, 'Sphere volume scales with radius cubed!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'arc',
      angleRad: 1.05,
      radiusPct: Math.min(1, 0.3 + c.craterKm / 2.2),
      speedScale: s.vel / 20,
      emoji: '☄️',
      centerLabel: `Crater ${f(c.craterKm, 2)} km`,
      step1: `${s.diam} m @ ${s.vel} km/s`,
      step2: `${f(c.keMt, 1)} Megatons`,
      banner: 'Cosmic speed packs kinetic energy far stronger than chemical explosives!',
    }),
  }),
  makeExpLab({
    id: 'lagrange_l2_webb',
    topic: 'Earth & Space',
    lvl: 'Intermediate',
    name: 'Lagrange L2 orbital balance',
    blurb: 'Park a space telescope behind Earth where Sun + Earth gravity together match a 365-day orbit!',
    btn: 'Park telescope',
    vars: [['distMkm', 'Distance past Earth', 0.5, 3.0, 0.1, 1.5, 'M km']],
    calc: (s) => {
      // Exact Sun-Earth L2 ≈ 1.50 million km outside Earth
      const drift = Math.abs(s.distMkm - 1.5);
      const yrsPerOrb = 1.0 + (s.distMkm - 1.5) * 0.04;
      const locked = drift <= 0.12;
      return { drift, yrsPerOrb, locked };
    },
    formula: (s, c) => `${s.distMkm}M km past Earth → ${c.locked ? 'Balanced L2 Saddle ✓' : `Drifts ${f(c.drift, 1)}M km off L2`}`,
    main: (c) => ['Drift from L2', c.drift, 'M km'],
    read: (c) => [
      ['Orbit sync', `${f(c.yrsPerOrb, 3)} yrs`],
      ['L2 Lock status', c.locked ? 'Locked with Earth ✓' : 'Out of sync'],
    ],
    idea: (_s, c) =>
      `Ordinarily, farther orbits move slower than Earth. At exact 1.5 million km behind Earth (L2), Earth’s extra inward pull speeds up the telescope to orbit the Sun in exact lockstep (${c.locked ? 'Locked!' : 'Drifting'})!`,
    goal: G(
      'Station the James Webb Space Telescope cleanly within 0.10 M km of Earth’s L2 saddle.',
      ['Tune distance behind Earth near 1.5 M km.', 'Press Park telescope.'],
      ['Set distance = 1.5 M km!'],
      (_s, c) => c.drift <= 0.1,
      (_s, c) => `Drift = ${f(c.drift, 2)} M km. Park near 1.5 M km!`
    ),
    predict: Q('Why do infrared telescopes like JWST love the Sun-Earth L2 point?', ['Sun, Earth, and Moon all stay behind ONE sunshield continuously for deep cold darkness', 'L2 has breathable air', 'No gravity exists'], 0, 'All 3 heat sources stay on one side cleanly!'),
    quiz: [
      Q('Approximately how far behind Earth does the L2 Lagrange point sit?', ['1.5 million km (4× Moon distance)', '384,000 km', '100 km'], 0, '~1% of Earth-Sun distance.'),
      Q('How many classical gravitational Lagrange balance points exist for a two-body system like Sun-Earth?', ['5 (L1 through L5)', '1', '12'], 0, 'Joseph-Louis Lagrange mapped L1–L5 cleanly.'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'orbit',
      angleRad: 0.5,
      radiusPct: s.distMkm / 3.0,
      speedScale: 1,
      emoji: '🛰️',
      centerLabel: c.locked ? 'L2 Sync ✓' : 'Drifting',
      step1: `${s.distMkm}M km past Earth`,
      step2: c.locked ? '1.000 yr Lock ✓' : 'Sync mismatch',
      banner: 'Earth’s extra tug lets a farther L2 telescope match Earth’s 365-day lap!',
    }),
  }),
  makeExpLab({
    id: 'aurora_geomag_shield',
    topic: 'Earth & Space',
    lvl: 'Beginner',
    name: 'Earth magnetosphere & polar auroras',
    blurb: 'Blast solar wind protons toward our planet—watch Earth’s magnetic dipole shield deflect blasts toward the poles!',
    btn: 'Fire solar wind',
    vars: [
      ['wind', 'Solar storm speed', 300, 1200, 50, 500, 'km/s'],
      ['bField', 'Planet dipole strength', 0.1, 1.5, 0.1, 1.0, '× Earth'],
    ],
    calc: (s) => {
      const standOffRe = 10 * Math.pow((s.bField * 500) / s.wind, 0.33);
      const safeSurf = standOffRe >= 4.0;
      const auroraLat = Math.max(35, Math.min(78, Math.round(74 - (s.wind / 1200) * 28 * (1 / Math.max(0.4, s.bField)))));
      return { standOffRe, safeSurf, auroraLat };
    },
    formula: (_s, c) => `Magnetopause at ${f(c.standOffRe, 1)} Earth radii · Auroras glow at ${c.auroraLat}° latitude`,
    main: (c) => ['Shield standoff', c.standOffRe, 'R_E'],
    read: (c) => [
      ['Aurora reach', `${c.auroraLat}° latitude`],
      ['Atmosphere protection', c.safeSurf ? 'Deflected safely ✓' : 'Severe stripping!'],
    ],
    idea: (_s, c) =>
      `Earth’s molten iron dynamo creates a global magnetic bubble reaching ~${f(c.standOffRe, 1)} Earth radii, steering fast solar radiation safely into polar skies as glowing green & violet auroras!`,
    goal: G(
      'Push a giant solar storm’s auroras down south toward 55° latitude without stripping the shield (< 6 R_E).',
      ['Crank solar storm speed up (~900–1050 km/s).', 'Keep magnetosphere strong (≥ 1.0× Earth).', 'Press Fire solar wind.'],
      ['Try storm 950 km/s and B-field 1.1× Earth!'],
      (_s, c) => c.auroraLat <= 58 && c.standOffRe >= 6.0,
      (_s, c) => `Aurora at ${c.auroraLat}°, Shield ${f(c.standOffRe, 1)} R_E. Balance high storm + strong field!`
    ),
    predict: Q('Why do Mars’ ancient oceans no longer exist while Earth kept thick blue oceans?', ['Mars lost its global magnetic shield, allowing solar wind to strip away atmosphere', 'Mars moved next to Mercury', 'Ice boiled into space overnight'], 0, 'Core cooling ended Mars’ magnetic dipole protection.'),
    quiz: [
      Q('What paints glowing green ribbons across Arctic aurora skies?', ['Excited oxygen atoms glowing as guided solar electrons collide in upper air', 'Moonlight on clouds', 'Volcano sparks'], 0, '557.7 nm green oxygen atomic emission!'),
      Q('Where does Earth’s global geomagnetic field originate?', ['Convecting liquid iron-nickel currents inside the outer core', 'Bar magnets at North Pole', 'Ocean salt'], 0, 'Geodynamo currents!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `Solar Wind: ${s.wind} km/s`,
      midLbl: `Magnetic Shield: ${f(c.standOffRe, 1)} R_E`,
      botLbl: `Aurora Zone: ${c.auroraLat}° Lat`,
      passPct: Math.min(1, c.standOffRe / 12),
      step1: `Shield = ${f(c.standOffRe, 1)} R_E`,
      step2: `Auroras down to ${c.auroraLat}°`,
      banner: 'Planetary magnetic shields steer solar blasts away from atmosphere toward polar auroras!',
    }),
  }),
  makeExpLab({
    id: 'milankovitch_tilt',
    topic: 'Earth & Space',
    lvl: 'Intermediate',
    name: 'Axial tilt & ice-age seasons',
    blurb: 'Tilt a planet from 0° upright to 45° extreme—watch summer vs winter sunshine flip wildly across hemispheres!',
    btn: 'Spin seasonal tilt',
    vars: [['tilt', 'Axial tilt obliquity', 0, 45, 1, 23.5, '°']],
    calc: (s) => {
      const summerArctic = Math.max(12, Math.min(24, 12 + (s.tilt / 23.5) * 12));
      const swingC = Math.round(s.tilt * 1.9);
      return { summerArctic, swingC };
    },
    formula: (s, c) => `Tilt ${s.tilt}° → Seasonal contrast ±${c.swingC}°C · Polar summer day ${f(c.summerArctic, 1)} hrs`,
    main: (c) => ['Seasonal swing', c.swingC, '°C'],
    read: (c) => [
      ['Temp swing', `${c.swingC}°C summer–winter`],
      ['65°N summer daylight', `${f(c.summerArctic, 1)} hrs`],
    ],
    idea: (s, c) =>
      `Earth’s seasons come from axial tilt (${s.tilt}°), NOT Sun distance! Mild wobbles between 22.1° and 24.5° over 41,000-year Milankovitch cycles pace Earth’s great Ice Ages.`,
    goal: G(
      'Eliminate seasons completely (0 °C seasonal contrast) on a zero-tilt world.',
      ['Stand the planet completely upright at 0° tilt.', 'Press Spin seasonal tilt.'],
      ['Set axial tilt to 0°!'],
      (s) => s.tilt === 0,
      (s, c) => `Tilt is ${s.tilt}° (${c.swingC}°C swing). Set tilt to 0°!`
    ),
    predict: Q('If Earth stood upright at 0° axial tilt…', ['Every latitude would have equal 12h days all year with zero winter/summer seasons', 'One side burns forever', 'Earth stops orbiting'], 0, 'Tilt drives seasonal sunlight angle & day length!'),
    quiz: [
      Q('While northern summer blooms in July, Australia experiences…', ['Winter', 'Simultaneous summer', '24-hour night'], 0, 'Opposite hemispheres tilt oppositely toward/away from Sun.'),
      Q('Uranus rotates on its side at ~98° tilt, giving its poles…', ['~42 years straight sunlight followed by 42 years dark winter', 'Zero seasons', 'Daily frost'], 0, 'Extreme obliquity produces giant pole-to-pole seasons!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'spin',
      angleRad: (s.tilt * Math.PI) / 180,
      radiusPct: 0.8,
      speedScale: 0.7 + s.tilt / 30,
      emoji: '🌍',
      centerLabel: `Tilt ${s.tilt}° (±${c.swingC}°C)`,
      step1: `Axial Tilt ${s.tilt}°`,
      step2: `Seasonal Swing ${c.swingC}°C`,
      banner: 'Planetary tilt angles sunlight steeper in summer and shallow in winter!',
    }),
  }),
  makeExpLab({
    id: 'geostationary_sat',
    topic: 'Earth & Space',
    lvl: 'Intermediate',
    name: 'Geostationary weather satellite orbit',
    blurb: 'Raise satellite altitude until its Kepler orbit matches Earth’s exact 24-hour spin—hovering frozen over one spot!',
    btn: 'Launch TV satellite',
    vars: [['altKm', 'Orbit altitude h', 500, 42000, 500, 35800, 'km']],
    calc: (s) => {
      const r = 6371 + s.altKm;
      const tHrs = (2 * Math.PI * Math.sqrt(Math.pow(r * 1000, 3) / 3.986e14)) / 3600;
      const synced = Math.abs(tHrs - 23.93) <= 0.6;
      return { tHrs, synced };
    },
    formula: (s, c) => `Altitude ${s.altKm.toLocaleString()} km → Orbit Period = ${f(c.tHrs, 2)} hrs`,
    main: (c) => ['Orbit period', c.tHrs, 'hrs'],
    read: (c) => [
      ['Lap time', `${f(c.tHrs, 2)} hours`],
      ['Sky position', c.synced ? 'Frozen overhead (GEO ✓)' : 'Drifts across sky'],
    ],
    idea: (s, c) =>
      `Low-Earth ISS orbits in 90 minutes. Lifting out to ~35,800 km slows the satellite to ${f(c.tHrs, 2)} hrs—hovering fixed above a rooftop satellite dish!`,
    goal: G(
      'Park a satellite cleanly in 24-hour Geostationary orbit (23.4–24.5 hrs).',
      ['Tune altitude near 35,800 km.', 'Press Launch TV satellite.'],
      ['35,500–36,000 km hits ~23.93 hr Earth rotation!'],
      (_s, c) => c.synced,
      (_s, c) => `Period = ${f(c.tHrs, 2)} hrs. Aim for 23.9 hrs (~35,800 km altitude)!`
    ),
    predict: Q('Why do home satellite TV dishes stay bolted fixed without motors while starlink trackers sweep overhead?', ['TV satellites sit at 35,800 km GEO matching Earth’s spin exactly', 'TV satellites hover on air balloons', 'They stay at the pole'], 0, 'GEO appears motionless in the sky!'),
    quiz: [
      Q('The International Space Station at ~420 km loops Earth every…', ['~92 minutes', '24 hours', '30 days'], 0, 'Close orbits move blazing fast (~7.66 km/s).'),
      Q('Where above Earth must all geostationary satellites circle?', ['Directly above the Equator', 'Above the North Pole', 'Any random tilt'], 0, 'Orbit plane must pass through Earth’s center matching equatorial spin.'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'orbit',
      angleRad: 0.5,
      radiusPct: 0.35 + (s.altKm / 42000) * 0.65,
      speedScale: Math.max(0.25, 24 / Math.max(1.5, c.tHrs)),
      emoji: '📡',
      centerLabel: 'Earth (24h Spin)',
      step1: `Alt ${s.altKm.toLocaleString()} km`,
      step2: `${f(c.tHrs, 2)} hr Orbit`,
      banner: 'At 35,800 km altitude, orbital lap equals Earth’s 24h spin—frozen in sky!',
    }),
  }),

  // ===== Economics (+8 -> 20) =====
  makeExpLab({
    id: 'diminishing_returns',
    topic: 'Economics',
    lvl: 'Beginner',
    name: 'Diminishing marginal returns (kitchen workers)',
    blurb: 'Keep cramming extra cooks into a tiny 1-oven bakery—watch each new worker add fewer extra loaves!',
    btn: 'Hire cooks',
    vars: [['workers', 'Bakers in fixed kitchen', 1, 15, 1, 5, 'cooks']],
    calc: (s) => {
      const totalLoaves = Math.round(48 * Math.sqrt(s.workers) - Math.max(0, s.workers - 9) * 5);
      const prevLoaves = s.workers <= 1 ? 0 : Math.round(48 * Math.sqrt(s.workers - 1) - Math.max(0, s.workers - 10) * 5);
      const marginal = totalLoaves - prevLoaves;
      return { totalLoaves, marginal };
    },
    formula: (s, c) => `${s.workers} bakers → ${c.totalLoaves} loaves (Last hire added ${c.marginal >= 0 ? '+' : ''}${c.marginal})`,
    main: (c) => ['Marginal output', c.marginal, 'loaves'],
    read: (c) => [
      ['Total bakery output', `${c.totalLoaves} loaves`],
      ['Added by latest baker', `${c.marginal} loaves`],
    ],
    idea: (_s, c) =>
      `Adding workers to a fixed oven raises output at first—then elbow-room crowding shrinks marginal gains down to ${c.marginal} loaves (and even negative once cooks collide)!`,
    goal: G(
      'Grow total bakery output to peak above 140 loaves without turning marginal output negative.',
      ['Add bakers cleanly while marginal output stays ≥ 0.', 'Press Hire cooks.'],
      ['Try 9 or 10 bakers!'],
      (_s, c) => c.totalLoaves >= 140 && c.marginal >= 0,
      (_s, c) => `Output=${c.totalLoaves}, Marginal=${c.marginal}. Stay near 9–10 bakers!`
    ),
    predict: Q('When adding a 12th programmer to a crowded late software team makes output drop, economists call it…', ['Negative marginal returns', 'Zero fixed cost', 'Infinite scaling'], 0, 'Fixed capital bottlenecks (and Brooks’s Law) cause crowding overhead!'),
    quiz: [
      Q('Diminishing marginal returns happens when you add more variable labor while…', ['Keeping machines/kitchen space fixed', 'Doubling ovens each time', 'Raising salaries'], 0, 'At least one input stays fixed.'),
      Q('Rational managers stop hiring additional staff when…', ['Marginal output value drops below the wage cost', 'First worker arrives', 'Output doubles'], 0, 'Hire only while Marginal Revenue ≥ Marginal Cost!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 1,
      xMax: 15,
      yMin: 0,
      yMax: 165,
      xLabel: 'Number of Bakers (Fixed 1-Oven Kitchen)',
      yLabel: 'Total Daily Loaves',
      fn: (w) => 48 * Math.sqrt(Math.max(1, w)) - Math.max(0, w - 9) * 5,
      curX: s.workers,
      curLabel: `${s.workers} cooks: ${c.totalLoaves}`,
      targetY: 140,
      targetLabel: '140 Loaf Target',
      step1: `${s.workers} Bakers`,
      step2: `Latest +${c.marginal} loaves`,
      banner: 'Fixed ovens bottleneck extra cooks → curve flattens then dips!',
    }),
  }),
  makeExpLab({
    id: 'comparative_adv_trade',
    topic: 'Economics',
    lvl: 'Intermediate',
    name: 'Comparative advantage & trade gains',
    blurb: 'Watch two nations trade what each produces at LOWER opportunity cost—making BOTH richer even when one is better at everything!',
    btn: 'Specialize & trade',
    vars: [['specPct', 'Specialization & trade level', 0, 100, 10, 80, '%']],
    calc: (s) => {
      const autarkyTotal = 50 + 30;
      const gain = Math.round((s.specPct / 100) * 28);
      const tradeTotal = autarkyTotal + gain;
      return { autarkyTotal, gain, tradeTotal };
    },
    formula: (s, c) => `${s.specPct}% Trade → Combined World Wealth = ${c.tradeTotal} units (+${c.gain} bonus!)`,
    main: (c) => ['Trade surplus', c.gain, 'units'],
    read: (c) => [
      ['Isolated output', `${c.autarkyTotal} units`],
      ['Combined trade output', `${c.tradeTotal} units (+${c.gain})`],
    ],
    idea: (_s, c) =>
      `Even a star lawyer who types faster than an assistant still gains by specializing in law and hiring typing—expanding total world output by +${c.gain} units via lower opportunity cost!`,
    goal: G(
      'Unlock at least +25 bonus wealth units through global specialization.',
      ['Raise specialization & trade past 90%.', 'Press Specialize & trade.'],
      ['Set trade specialization ≥ 90%!'],
      (_s, c) => c.gain >= 25,
      (_s, c) => `Bonus is +${c.gain}. Raise specialization ≥ 90%!`
    ),
    predict: Q('What drives profitable trade even if Country A is faster at making BOTH wheat and microchips than Country B?', ['Comparative advantage (lower relative opportunity cost)', 'Charity only', 'Identical clocks'], 0, 'David Ricardo’s Comparative Advantage theorem!'),
    quiz: [
      Q('Comparative advantage measures what a country…', ['Gives up least to produce (lowest opportunity cost)', 'Produces slowest', 'Imports for free'], 0, 'Compare ratios inside each country.'),
      Q('Specialization + trade pushes consumption strictly…', ['Outside each isolated country’s individual PPF curve', 'Below zero', 'Unchanged'], 0, 'Both sides consume more than self-sufficiency!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'No Trade (Solo)', value: c.autarkyTotal, max: 120, text: `${c.autarkyTotal}` },
        { label: 'With Trade', value: c.tradeTotal, max: 120, text: `${c.tradeTotal} (+${c.gain})` },
      ],
      dialPct: s.specPct / 100,
      dialTitle: 'GAINS FROM TRADE',
      dialText: `+${c.gain}`,
      step1: `${s.specPct}% Specialized`,
      step2: `+${c.gain} Shared Bonus`,
      banner: 'Focusing on lowest opportunity cost creates extra shared wealth for both partners!',
    }),
  }),
  makeExpLab({
    id: 'keynes_multiplier',
    topic: 'Economics',
    lvl: 'Intermediate',
    name: 'Fiscal spending multiplier ripple',
    blurb: 'Inject $100M into town bridges—watch workers spend it on groceries and haircuts, multiplying total GDP!',
    btn: 'Circulate spending',
    vars: [['mpc', 'Fraction re-spent each round (MPC)', 0.1, 0.9, 0.05, 0.75, '']],
    calc: (s) => {
      const mult = 1 / (1 - s.mpc);
      const gdpTotal = 100 * mult;
      return { mult, gdpTotal };
    },
    formula: (s, c) => `Multiplier = 1/(1−${s.mpc}) = ${f(c.mult, 2)}× → $100M creates $${f(c.gdpTotal, 0)}M GDP`,
    main: (c) => ['Total GDP boost', c.gdpTotal, '$M'],
    read: (c) => [
      ['Spending multiplier', `${f(c.mult, 2)}×`],
      ['Total GDP generated', `$${f(c.gdpTotal, 0)}M`],
    ],
    idea: (s, c) =>
      `One person’s spending becomes another’s income! When households re-spend ${s.mpc * 100}% of income, $100M cascades across infinite rounds to generate $${f(c.gdpTotal, 0)}M in economic activity.`,
    goal: G(
      'Generate at least $500M of circulating GDP from an initial $100M stimulus.',
      ['Raise household re-spending rate (MPC).', 'Press Circulate spending.'],
      ['MPC = 0.80 yields 1/(1−0.80) = 5× → $500M!'],
      (_s, c) => c.gdpTotal >= 500,
      (_s, c) => `GDP = $${f(c.gdpTotal, 0)}M. Raise MPC ≥ 0.80!`
    ),
    predict: Q('Why is the spending multiplier smaller when everyone hoards stimulus checks into savings?', ['Lower MPC shrinks the re-spending loop across local businesses', 'Banks delete cash', 'Prices turn negative'], 0, 'Money saved pauses circulation.'),
    quiz: [
      Q('With MPC = 0.50 (people spend half, save half), a $1B boost generates…', ['$2B total GDP (1/(1−0.5) = 2×)', '$0.5B', '$10B'], 0, '1 + 0.5 + 0.25 + … = 2.'),
      Q('Who first formalized this Marginal Propensity to Consume multiplier?', ['John Maynard Keynes (1936)', 'Isaac Newton', 'Adam Smith'], 0, 'Keynesian macroeconomic multiplier.'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: '$100M Injection',
      loadLbl: `$${f(c.gdpTotal, 0)}M GDP`,
      flowSpeed: 0.12 + s.mpc * 0.25,
      dotCount: Math.round(5 + s.mpc * 12),
      gaugePct: Math.min(1, c.mult / 8),
      step1: `Re-spend ${(s.mpc * 100).toFixed(0)}% (MPC)`,
      step2: `${f(c.mult, 2)}× Multiplier`,
      banner: 'Each dollar spent circulates paycheck-to-paycheck multiplying total GDP!',
    }),
  }),
  makeExpLab({
    id: 'monopoly_deadweight',
    topic: 'Economics',
    lvl: 'Intermediate',
    name: 'Monopoly markup & deadweight loss',
    blurb: 'Watch a sole seller restrict output and raise prices above cost—destroying mutually beneficial trades!',
    btn: 'Set market power',
    vars: [['power', 'Monopoly markup power', 0, 100, 10, 60, '%']],
    calc: (s) => {
      const qty = Math.round(100 - s.power * 0.5);
      const price = 10 + s.power * 0.4;
      const dwl = Math.round(0.5 * (100 - qty) * (price - 10));
      return { qty, price, dwl };
    },
    formula: (_s, c) => `Price $${f(c.price, 0)}, Qty ${c.qty} → Deadweight Welfare Loss = $${c.dwl}`,
    main: (c) => ['Deadweight loss', c.dwl, '$'],
    read: (c) => [
      ['Quantity sold', `${c.qty} units`],
      ['Wasted value (DWL)', `$${c.dwl}`],
    ],
    idea: (_s, c) =>
      `Competitive markets (0% markup) sell 100 units at marginal cost with ZERO waste. Restricting supply hikes profit while creating $${c.dwl} of Deadweight Loss—value nobody gets!`,
    goal: G(
      'Eliminate deadweight inefficiency completely ($0 waste) via open competition.',
      ['Drop monopoly markup power down to 0%.', 'Press Set market power.'],
      ['Set markup = 0%!'],
      (_s, c) => c.dwl === 0,
      (_s, c) => `Deadweight waste = $${c.dwl}. Lower monopoly markup to 0%!`
    ),
    predict: Q('Why do antitrust regulators dislike pure monopolies?', ['Monopolies sell fewer goods at inflated prices, creating deadweight loss', 'Monopolies pay too many wages', 'Prices drop to $0'], 0, 'Restricted output destroys consumer + total surplus.'),
    quiz: [
      Q('In a perfectly competitive market, price settles right at…', ['Marginal production cost (zero deadweight loss)', '10× cost', 'Zero'], 0, 'P = MC maximizes total economic welfare.'),
      Q('Deadweight loss represents economic value that goes to…', ['Nobody — lost unrealized mutually helpful trades', 'Government taxes only', 'Banks'], 0, 'Pure vanished surplus triangle!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Quantity Sold', value: c.qty, max: 100, text: `${c.qty} units` },
        { label: 'Markup Price', value: c.price, max: 55, text: `$${f(c.price, 0)}` },
        { label: 'Lost Surplus', value: c.dwl, max: 1100, text: `$${c.dwl}`, col: '#dc2626' },
      ],
      dialPct: Math.max(0.05, 1 - s.power / 100),
      dialTitle: 'EFFICIENCY',
      dialText: `${100 - Math.round(c.dwl / 11)}%`,
      step1: `Qty ${c.qty} @ $${f(c.price, 0)}`,
      step2: `Waste = $${c.dwl}`,
      banner: 'Hiking price above marginal cost destroys mutually beneficial trades!',
    }),
  }),
  makeExpLab({
    id: 'metcalfe_network',
    topic: 'Economics',
    lvl: 'Beginner',
    name: 'Metcalfe’s law & network value n²',
    blurb: 'Add users to a messaging network—watch possible friend connections explode proportionally to n(n−1)/2!',
    btn: 'Grow network',
    vars: [['users', 'Active network users n', 2, 50, 2, 12, 'users']],
    calc: (s) => {
      const links = (s.users * (s.users - 1)) / 2;
      return { links };
    },
    formula: (s, c) => `${s.users} users → ${c.links.toLocaleString()} possible 2-way connections!`,
    main: (c) => ['Network links', c.links, 'links'],
    read: (c) => [
      ['Unique 2-way pairs', c.links.toLocaleString()],
      ['Growth rule', 'Proportional to n²'],
    ],
    idea: (s, c) =>
      `One fax machine is worthless; 2 link once; ${s.users} link ${c.links.toLocaleString()} ways! That quadratic n² jump explains why platforms winner-take-most.`,
    goal: G(
      'Cross 1,000 unique user-to-user connections on your platform.',
      ['Grow active user base n.', 'Press Grow network.'],
      ['46 users create (46×45)/2 = 1,035 links!'],
      (_s, c) => c.links >= 1000,
      (_s, c) => `${c.links} connections so far. Reach ≥ 46 users!`
    ),
    predict: Q('When a messaging app grows 10× in users, its total 2-way connection paths grow roughly…', ['100× (10²)', '10×', '2×'], 0, 'Metcalfe’s Law scales as O(n²).'),
    quiz: [
      Q('Why is it hard for a brand-new clone to replace an established payment/chat app with the same features?', ['Users stay where all their contacts already connect ("network lock-in")', 'Icons look rounder', 'Phones block new apps'], 0, 'Existing network connections carry massive value.'),
      Q('Between 10 users, how many unique handshakes/links exist?', ['45', '10', '100'], 0, '10×9 / 2 = 45.'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 2,
      xMax: 50,
      yMin: 0,
      yMax: 1300,
      xLabel: 'Network Users (n)',
      yLabel: 'Total 2-Way Connections',
      fn: (n) => (n * (n - 1)) / 2,
      curX: s.users,
      curLabel: `${s.users}: ${c.links}`,
      targetY: 1000,
      targetLabel: '1,000 Links Milestone',
      step1: `${s.users} Connected Users`,
      step2: `${c.links.toLocaleString()} Links`,
      banner: 'Every new user adds n−1 fresh links → quadratic Metcalfe growth!',
    }),
  }),
  makeExpLab({
    id: 'tragedy_commons',
    topic: 'Economics',
    lvl: 'Intermediate',
    name: 'Tragedy of the commons fishery',
    blurb: 'Watch open-access fishing boats overharvest a shared lake until fish vanish—unless shared quotas protect breeding stock!',
    btn: 'Fish the lake',
    vars: [
      ['boats', 'Fishing boats on lake', 2, 24, 2, 10, 'boats'],
      ['quota', 'Catch limit per boat', 1, 10, 1, 5, 'tons'],
    ],
    calc: (s) => {
      const harvest = s.boats * s.quota;
      const regen = 60; // sustainable yield 60 tons/yr
      const stockEnd = Math.max(0, 100 + regen - harvest);
      const collapsed = harvest > 85;
      return { harvest, regen, stockEnd, collapsed };
    },
    formula: (_s, c) => `Catch ${c.harvest} tons vs Regen ${c.regen} tons → ${c.collapsed ? 'COLLAPSE RISK!' : 'Sustainable Lake ✓'}`,
    main: (c) => ['Fish remaining', c.stockEnd, 'tons'],
    read: (c) => [
      ['Annual total catch', `${c.harvest} tons`],
      ['Natural replenishment', '60 tons/yr'],
      ['Fishery outlook', c.collapsed ? 'Overfished collapse!' : c.harvest <= 60 ? 'Sustainable forever ✓' : 'Shrinking slowly'],
    ],
    idea: (_s, c) =>
      `Each boat keeps 100% profit of an extra catch while sharing depletion cost across everyone! Above 60 tons/yr regeneration (${c.harvest} tons caught), the shared fishery collapses.`,
    goal: G(
      'Maximize sustainable annual catch cleanly at 50–60 tons/yr without depleting the lake!',
      ['Balance boat count × catch quota ≤ 60 tons/yr.', 'Keep total catch at least 50 tons.', 'Press Fish the lake.'],
      ['Try 12 boats × 5 tons/boat = 60 tons sustainable!'],
      (_s, c) => c.harvest >= 50 && c.harvest <= 60,
      (_s, c) => `Total catch is ${c.harvest} tons. Target 50–60 tons/yr!`
    ),
    predict: Q('Why do shared open pastures or aquifers often degrade even though every user knows overusing harms the group?', ['Individual gain from grabbing extra goes 100% to one actor while cost spreads across all', 'Grass hates sunlight', 'Numbers stop adding'], 0, 'Unpriced shared externalities drive over-extraction!'),
    quiz: [
      Q('Nobel laureate Elinor Ostrom showed communities avoid the Tragedy of the Commons best through…', ['Clear shared quotas, monitoring, and local governance rules', 'Unlimited harvesting', 'Hiding clocks'], 0, 'Agreed rules align individual incentives with long-term stock!'),
      Q('Harvesting right at Maximum Sustainable Yield (~60 tons/yr here) guarantees…', ['Steady harvests year after year indefinitely', 'Fish vanish next year', 'Ocean freezes'], 0, 'Harvest matches natural regrowth.'),
    ],
    viz: (_s, c) => ({
      kind: 'balance',
      leftLbl: 'Natural Regrowth',
      rightLbl: 'Total Catch',
      leftVal: c.regen,
      rightVal: c.harvest,
      unit: 't',
      tiltDeg: Math.max(-16, Math.min(16, (c.harvest - c.regen) * 0.25)),
      step1: `Regrowth: ${c.regen} t/yr`,
      step2: `Catch: ${c.harvest} t/yr`,
      banner: 'Catch ≤ Regrowth keeps shared oceans thriving for generations!',
    }),
  }),
  makeExpLab({
    id: 'phillips_unemp_infl',
    topic: 'Economics',
    lvl: 'Intermediate',
    name: 'Phillips curve jobs vs inflation tradeoff',
    blurb: 'Push unemployment ultra-low with hot economic demand—watch tight labor markets nudge wage inflation upward!',
    btn: 'Shift economy demand',
    vars: [['unemp', 'Unemployment rate u', 2.5, 10.0, 0.5, 5.0, '%']],
    calc: (s) => {
      // Natural rate ~5%, Phillips slope
      const infl = Math.max(0.5, 2.0 + (5.0 - s.unemp) * 1.15 + Math.pow(Math.max(0, 4.5 - s.unemp), 1.4) * 0.6);
      return { infl };
    },
    formula: (s, c) => `Unemployment ${s.unemp}% → Estimated Inflation = ${f(c.infl, 1)}%`,
    main: (c) => ['Inflation rate', c.infl, '%'],
    read: (c) => [
      ['Annual CPI inflation', `${f(c.infl, 1)}%`],
      ['Central bank zone', c.infl >= 1.8 && c.infl <= 2.5 ? 'On 2% Target ✓' : c.infl > 3.5 ? 'Overheating!' : 'Cool demand'],
    ],
    idea: (s, c) =>
      `When employers scramble over very scarce workers (u=${s.unemp}%), wages and consumer prices accelerate (${f(c.infl, 1)}% inflation), creating central banks’ classic balancing act!`,
    goal: G(
      'Guide the economy onto the Federal Reserve’s 2.0% inflation soft landing (±0.4%).',
      ['Tune unemployment near its natural ~5.0% balance.', 'Press Shift economy demand.'],
      ['u = 5.0% gives exactly 2.0% stable inflation!'],
      (_s, c) => Math.abs(c.infl - 2.0) <= 0.4,
      (_s, c) => `Inflation = ${f(c.infl, 1)}%. Aim near 2.0% soft landing!`
    ),
    predict: Q('When central banks raise interest rates to cool scorching 7% inflation, short-run unemployment usually…', ['Edges slightly higher as borrowing & spending cool', 'Drops to 0%', 'Never moves'], 0, 'Short-run Phillips tradeoff moves inversely along demand.'),
    quiz: [
      Q('Around what annual inflation rate do most major central banks aim for healthy growth?', ['~2%', '25%', '−5%'], 0, 'Gentle ~2% prevents both wage-price spirals and deflation.'),
      Q('1970s oil shocks caused BOTH high inflation AND high unemployment simultaneously, nicknamed…', ['Stagflation', 'Hyper-boom', 'Liquidity trap'], 0, 'Supply shocks shift the whole Phillips curve upward!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 2.5,
      xMax: 10,
      yMin: 0,
      yMax: 10,
      xLabel: 'Unemployment Rate (%)',
      yLabel: 'Inflation (%)',
      fn: (u) => Math.max(0.5, 2.0 + (5.0 - u) * 1.15 + Math.pow(Math.max(0, 4.5 - u), 1.4) * 0.6),
      curX: s.unemp,
      curLabel: `u=${s.unemp}%: ${f(c.infl, 1)}%`,
      targetY: 2.0,
      targetLabel: '2% Fed Target',
      step1: `Unemployment ${s.unemp}%`,
      step2: `Inflation ${f(c.infl, 1)}%`,
      banner: 'Very tight job markets lift wages & prices; cooling demand eases inflation!',
    }),
  }),
  makeExpLab({
    id: 'bond_yield_seesaw',
    topic: 'Economics',
    lvl: 'Intermediate',
    name: 'Bond price vs interest rate seesaw',
    blurb: 'See why rising interest rates instantly push existing fixed-coupon bond market prices DOWN—like opposite ends of a seesaw!',
    btn: 'Shift market rates',
    vars: [['mktRate', 'New market interest rate', 1, 10, 0.5, 4, '%']],
    calc: (s) => {
      // 10-year $1000 bond paying 4% ($40/yr)
      const cpn = 40;
      const r = s.mktRate / 100;
      let pv = 0;
      for (let t = 1; t <= 10; t++) pv += cpn / Math.pow(1 + r, t);
      pv += 1000 / Math.pow(1 + r, 10);
      return { pv, gainPct: ((pv - 1000) / 1000) * 100 };
    },
    formula: (s, c) => `Market rate ${s.mktRate}% → Old 4% Bond worth $${f(c.pv, 0)} (${c.gainPct >= 0 ? '+' : ''}${f(c.gainPct, 1)}%)`,
    main: (c) => ['Bond price', c.pv, '$'],
    read: (c) => [
      ['10-yr $1,000 bond value', `$${f(c.pv, 0)}`],
      ['Price change vs face', `${c.gainPct >= 0 ? '+' : ''}${f(c.gainPct, 1)}%`],
    ],
    idea: (s, c) =>
      `If new 10-yr bonds suddenly pay ${s.mktRate}% instead of your bond’s old 4%, buyers discount your bond to $${f(c.pv, 0)} so its effective yield matches the market!`,
    goal: G(
      'Lift the old 4% bond’s market resale value above $1,150 by lowering market rates.',
      ['Drop market interest rates below 4%.', 'Press Shift market rates.'],
      ['Try 2.0% market rates → old 4% bond surges to $1,180!'],
      (_s, c) => c.pv >= 1150,
      (_s, c) => `Bond trades at $${f(c.pv, 0)}. Lower market rates below 2.3%!`
    ),
    predict: Q('When central banks hike interest rates sharply, existing long-term bond prices…', ['Fall (rates up = bond prices down)', 'Double', 'Never move'], 0, 'Fixed old coupons look less attractive vs higher new rates!'),
    quiz: [
      Q('At what market rate does a 4% coupon $1,000 bond trade right at $1,000 par value?', ['4.0%', '0%', '8%'], 0, 'Zero premium or discount when coupon equals market yield.'),
      Q('Which bonds swing MORE sharply when rates move by 1%?', ['Long 30-year bonds compared to short 1-year bills', '1-month Treasury bills', 'Cash'], 0, 'Longer lock-in magnifies present-value sensitivity ("duration").'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: 'Market Yield',
      rightLbl: 'Bond Price',
      leftVal: s.mktRate,
      rightVal: c.pv / 100,
      unit: '',
      tiltDeg: Math.max(-16, Math.min(16, (4 - s.mktRate) * 3.5)),
      step1: `Market Rate: ${s.mktRate}%`,
      step2: `Bond Value: $${f(c.pv, 0)}`,
      banner: 'Market interest rates UP → old fixed bond resale price DOWN!',
    }),
  }),
];
