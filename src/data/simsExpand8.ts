import type { SimDef } from '../types/sim';
import { f, fm, makeExpLab } from './expLabFactory';
import { G, Q } from '../utils/simLogic';

export const SIMS_EXPAND_8: SimDef[] = [
  // ===== Astronomy & Astrophysics (+14 -> 20) =====
  makeExpLab({
    id: 'astro_habitable_zone',
    topic: 'Astronomy & Astrophysics',
    lvl: 'Beginner',
    name: 'Goldilocks habitable liquid-water star zone',
    blurb: 'Adjust a star’s luminosity and park an exoplanet at orbital distance AU—land squarely in the liquid-water sweet spot!',
    btn: 'Orbit exoplanet',
    vars: [
      ['lumSun', 'Host star brightness (1 = Sun)', 0.2, 4.0, 0.2, 1.0, 'L☉'],
      ['au', 'Orbit distance from star', 0.3, 2.5, 0.1, 1.0, 'AU'],
    ],
    calc: (s) => {
      const innerAu = Math.sqrt(s.lumSun) * 0.85;
      const outerAu = Math.sqrt(s.lumSun) * 1.45;
      const inZone = s.au >= innerAu && s.au <= outerAu;
      const tempC = Math.round(280 * Math.pow(s.lumSun / (s.au * s.au), 0.25) - 273);
      return { innerAu, outerAu, inZone, tempC };
    },
    formula: (s, c) => `Star ${f(s.lumSun, 1)}L☉ Zone [${f(c.innerAu, 2)}..${f(c.outerAu, 2)} AU] · Planet @ ${s.au} AU (~${c.tempC}°C Eq)`,
    main: (c) => ['Planet Goldilocks', c.inZone ? 1 : 0, 'ok'],
    read: (c) => [
      ['Liquid water belt', `${f(c.innerAu, 2)} – ${f(c.outerAu, 2)} AU`],
      ['Equilibrium climate', c.inZone ? 'Liquid Ocean Potential ✓' : c.tempC > 40 ? 'Scorched Steam Venus!' : 'Frozen Snowball!'],
    ],
    idea: (_s, c) =>
      `Dim cool Red Dwarfs pull their habitable zone super tight inside 0.3 AU; scorching bright blue stars push theirs far outward! Earth sits cleanly near 1.0 AU inside [${f(c.innerAu, 2)}..${f(c.outerAu, 2)} AU]!`,
    goal: G(
      'Find a cozy liquid-water Goldilocks orbit around an ultra-bright 3.0× Sun giant star!',
      ['Turn star luminosity up to 3.0 L☉.', 'Move planet safely outward into the brighter Goldilocks belt.', 'Press Orbit exoplanet.'],
      ['√3 × [0.85..1.45] = 1.47..2.51 AU → park planet near 1.8–2.1 AU!'],
      (s, c) => s.lumSun >= 3.0 && c.inZone,
      (_s, c) => `Belt sits at ${f(c.innerAu, 2)}–${f(c.outerAu, 2)} AU. Set star ≥ 3.0 L☉ & orbit inside belt!`
    ),
    predict: Q('Because inverse-square light fades as 1/r², making a star 4× brighter pushes the Goldilocks habitable zone…', ['2× farther out (√4 = 2)', '4× farther', 'Halfway closer'], 0, 'Luminosity ÷ r² stays constant at r = √L!'),
    quiz: [
      Q('Even parked at a "habitable" distance, Mars froze dry primarily because…', ['Weak gravity lost thick greenhouse air so surface pressure fell too low for liquid rivers', 'Mars sits behind Jupiter', 'Sun misses Mars'], 0, 'Atmosphere thickness matters alongside orbit distance!'),
      Q('Planets orbiting ultra-close around tiny Red Dwarf stars often become "tidally locked", meaning…', ['One permanent sunny day side faces the star while the other stays endless freezing night', 'They spin 100× faster', 'Zero gravity'], 0, 'Just like our Moon always shows one face to Earth!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'orbit',
      angleRad: 0.5,
      radiusPct: Math.min(1, s.au / 2.5),
      speedScale: 1 / Math.sqrt(Math.max(0.3, s.au)),
      emoji: c.inZone ? '🌍' : c.tempC > 20 ? '🔥' : '🧊',
      centerLabel: `${f(s.lumSun, 1)} L☉`,
      step1: `Belt ${f(c.innerAu, 2)}–${f(c.outerAu, 2)} AU`,
      step2: c.inZone ? `Orbit ${s.au} AU ✓` : `${c.tempC}°C Outside Belt`,
      banner: 'Brighter stars push the liquid-water Goldilocks belt outward by √Luminosity!',
    }),
  }),
  makeExpLab({
    id: 'astro_kepler3_period',
    topic: 'Astronomy & Astrophysics',
    lvl: 'Beginner',
    name: 'Kepler’s 3rd Law: P² = a³ planet years',
    blurb: 'Slide an asteroid or planet outward from Mercury (0.4 AU) to Neptune (30 AU)—watch orbital years stretch via P = a^1.5!',
    btn: 'Clock planetary year',
    vars: [['au', 'Orbit radius a (1=Earth, 5.2=Jupiter)', 0.4, 30, 0.6, 5.2, 'AU']],
    calc: (s) => {
      const yrs = Math.pow(s.au, 1.5);
      const kmS = 29.8 / Math.sqrt(s.au);
      return { yrs, kmS };
    },
    formula: (s, c) => `Orbit ${f(s.au, 1)} AU → Year P = a^(1.5) = ${f(c.yrs, 2)} Earth yrs · Speed = ${f(c.kmS, 1)} km/s`,
    main: (c) => ['Orbital period', c.yrs, 'yrs'],
    read: (c) => [
      ['1 full solar orbit', `${f(c.yrs, 2)} Earth years`],
      ['Orbital speed', `${f(c.kmS, 1)} km/s (Earth = 29.8)`],
    ],
    idea: (_s, c) =>
      `Johannes Kepler noticed a cosmic harmony in 1619: square of orbital period ALWAYS equals cube of distance (P² = a³)! At Jupiter (~5.2 AU), years take ${f(c.yrs, 1)} Earth years moving just ${f(c.kmS, 1)} km/s!`,
    goal: G(
      'Find the exact sweet orbital radius where a single alien year equals 8.0 Earth years!',
      ['Solve a³ = P² = 8² = 64 → pick exact distance a.', 'Press Clock planetary year.'],
      ['a³ = 64 → cube root = 4.0 AU!'],
      (_s, c) => Math.abs(c.yrs - 8.0) <= 0.3,
      (s, c) => `At ${f(s.au, 1)} AU, P=${f(c.yrs, 2)} yrs. Solve a³ = 8² = 64 → set 4.0 AU!`
    ),
    predict: Q('Why do inner planets like Mercury (88 days) race faster around the Sun than outer Neptune (165 yrs)?', ['Stronger Sun gravity closer in demands high orbital speed (v ∝ 1/√r) + shorter track', 'Mercury is lighter', 'Space dust slows Neptune'], 0, 'Closer planets travel faster along shorter circles!'),
    quiz: [
      Q('Placing an asteroid at 9.0 AU gives an orbital period P = √(9³) =…', ['27 Earth years', '9 years', '81 years'], 0, '9^(1.5) = (√9)³ = 3³ = 27!'),
      Q('Newton later proved Kepler’s Law reflects gravity’s inverse-square force AND lets astronomers weigh distant stars by…', ['Tracking a tiny faint companion planet’s orbit size a and period P!', 'Weighing telescopes', 'Measuring star color alone'], 0, 'M_star ∝ a³ / P² weighs black holes & binary stars across galaxies!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'orbit',
      angleRad: 0.5,
      radiusPct: Math.min(1, 0.2 + s.au / 32),
      speedScale: 1.5 / Math.pow(s.au, 0.4),
      emoji: '🪐',
      centerLabel: `${f(c.yrs, 1)} Yrs`,
      step1: `Distance ${f(s.au, 1)} AU`,
      step2: `Year = ${f(c.yrs, 1)} Earth yrs`,
      banner: 'Orbiting farther from the Sun slows planetary speed AND stretches circles via P² = a³!',
    }),
  }),
  makeExpLab({
    id: 'astro_hr_star_life',
    topic: 'Astronomy & Astrophysics',
    lvl: 'Intermediate',
    name: 'Massive blue giants burn bright & die young',
    blurb: 'Compare thrifty tiny 0.5 M☉ Red Dwarfs (living trillions of years!) vs blazing 15 M☉ stars exploding in millions!',
    btn: 'Age star core',
    vars: [['mass', 'Star birth mass (1 = Sun)', 0.5, 16, 0.5, 1.0, 'M☉']],
    calc: (s) => {
      // Luminosity ~ M^3.5 -> Lifetime ~ M / L ~ 10 Gyr * M^-2.5
      const lum = Math.pow(s.mass, 3.5);
      const lifeGyr = 10 * Math.pow(s.mass, -2.5);
      const end = s.mass >= 8 ? 'Supernova → Neutron/Black Hole!' : 'Gentle White Dwarf Planetary Nebula';
      return { lum, lifeGyr, end };
    },
    formula: (s, c) => `${f(s.mass, 1)} M☉ → ${fm(c.lum)}× Sun Light · Core Fuel Lasts ${c.lifeGyr >= 1 ? `${f(c.lifeGyr, 1)} B yrs` : `${f(c.lifeGyr * 1000, 0)} M yrs`}`,
    main: (c) => ['Main-sequence life', c.lifeGyr, 'Gyr'],
    read: (c) => [
      ['Fusion fuel lifespan', c.lifeGyr >= 1 ? `${f(c.lifeGyr, 1)} Billion yrs` : `${f(c.lifeGyr * 1000, 1)} Million yrs`],
      ['Final cosmic fate', c.end],
    ],
    idea: (_s, c) =>
      `Surprisingly, packing 10× MORE hydrogen gas makes stars die 300× FASTER! Crushing gravity spikes core fusion ~M^3.5 (${fm(c.lum)} L☉), racing heavy stars straight to Supernova while tiny 0.5 M☉ dwarfs sip fuel for 56+ Billion years!`,
    goal: G(
      'Ignite a massive short-lived stellar titan destined to detonate in a Core-Collapse Supernova (< 50 Million yrs)!',
      ['Accumulate ≥ 9.0 Solar Masses during star birth.', 'Press Age star core.'],
      ['≥ 8.5–9.0 M☉ blazes fuel out under 40 million years!'],
      (s, c) => s.mass >= 9.0 && c.lifeGyr < 0.05,
      (s, c) => `Mass=${s.mass} M☉ (${f(c.lifeGyr * 1000, 0)} M yrs). Push ≥ 9.0 M☉!`
    ),
    predict: Q('Why do enormous 20-Solar-Mass blue O-stars run out of nuclear fuel thousands of times FASTER than our Sun?', ['Crushing core weight multiplies fusion burn rate exponentially (~M³·⁵), gobbling extra gas almost instantly!', 'Cold blue burns faster', 'They drop gas away'], 0, 'Luminosity grows far faster than mass!'),
    quiz: [
      Q('Where were Gold, Calcium, Iron, and Oxygen inside your body originally forged?', ['Inside ancient high-mass star cores & violent Supernova / Neutron-star mergers!', 'Earth’s crust volcanoes', 'Moon rocks'], 0, 'Carl Sagan: "We are made of starstuff!"'),
      Q('What gentle remnant will our Sun leave behind ~5 Billion years from now?', ['A glowing planetary nebula ring around a dense Earth-sized White Dwarf', 'A giant black hole', 'Nothing'], 0, '1 M☉ stars lack mass to trigger core-collapse supernovae.'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 0.5,
      xMax: 16,
      yMin: 0,
      yMax: 58,
      xLabel: 'Star Birth Mass (Solar Masses M☉)',
      yLabel: 'Hydrogen Core Lifespan (Billion Yrs)',
      fn: (m) => Math.min(56, 10 * Math.pow(m, -2.5)),
      curX: s.mass,
      curLabel: `${f(s.mass, 1)}M☉: ${c.lifeGyr >= 1 ? f(c.lifeGyr, 1) + 'Byr' : f(c.lifeGyr * 1000, 0) + 'Myr'}`,
      step1: `Mass ${f(s.mass, 1)} M☉ · ${fm(c.lum)} L☉`,
      step2: c.end,
      banner: 'Heavier stars squeeze cores fiercely, burning hydrogen exponentially faster and dying young!',
    }),
  }),
  makeExpLab({
    id: 'astro_tsiolkovsky_dv',
    topic: 'Astronomy & Astrophysics',
    lvl: 'Intermediate',
    name: 'Rocket equation Δv & fuel mass tyranny',
    blurb: 'Calculate how much propellant ratio rockets burn to hit 9.4 km/s Low Earth Orbit—why 85%+ of a launchpad rocket is fuel!',
    btn: 'Burn orbital stage',
    vars: [
      ['isp', 'Engine exhaust Isp', 260, 450, 20, 340, 's'],
      ['fuelPct', 'Rocket wet mass % that is fuel', 50, 92, 3, 85, '%'],
    ],
    calc: (s) => {
      const mRatio = 100 / (100 - s.fuelPct);
      const dvKms = (s.isp * 9.81 * Math.log(mRatio)) / 1000;
      return { mRatio, dvKms, orbitOk: dvKms >= 9.3 };
    },
    formula: (_s, c) => `${f(c.mRatio, 1)}:1 Mass Ratio → Δv = ${f(c.dvKms, 2)} km/s (${c.orbitOk ? 'REACHED ORBIT ✓' : 'Suborbital Fall!'})`,
    main: (c) => ['Rocket Δv', c.dvKms, 'km/s'],
    read: (c) => [
      ['Achieved velocity Δv', `${f(c.dvKms, 2)} km/s (Orbit needs ~9.3)`],
      ['Launch outcome', c.orbitOk ? 'Earth Orbit Achieved ✓' : 'Splashdown! Needs more Δv'],
    ],
    idea: (_s, c) =>
      `Tsiolkovsky’s logarithmic penalty forces rockets to burn fuel JUST lifting unburned upper fuel! Reaching ${f(c.dvKms, 2)} km/s orbital speed takes high Isp AND ~88%+ propellant mass fraction!`,
    goal: G(
      'Reach Earth Orbit cleanly (Δv ≥ 9.30 km/s) using efficient high-Isp cryogenic engines!',
      ['Boost fuel fraction high (~88–92%).', 'Use crisp efficient liquid Methane/Hydrogen Isp ≥ 360 s.', 'Press Burn orbital stage.'],
      ['Isp 380 s + 91% fuel reaches 9.33 km/s? Check: 380×9.81×ln(11.1)/1000 = 8.97 → try Isp 440s + 89% = 9.52 km/s!'],
      (_s, c) => c.orbitOk,
      (_s, c) => `Δv = ${f(c.dvKms, 2)} km/s (need 9.30). Crank Isp ≥ 420 s and fuel ≥ 89%!`
    ),
    predict: Q('Why do orbital rockets drop empty giant bottom stages mid-flight instead of flying one permanent heavy aluminum tank to orbit?', ['Because dead empty metal mass destroys the final logarithmic mass ratio m_wet / m_dry!', 'Aluminum melts', 'Drag stays cooler'], 0, 'Dropping dead tank mass restarts ln(m_wet/m_dry) cleanly on Stage 2!'),
    quiz: [
      Q('In Tsiolkovsky’s Δv = Isp·g₀·ln(m_wet/m_dry), doubling payload fraction hurts Δv exponentially because…', ['Most early fuel gets burned solely hauling later upper-stage fuel uphill', 'Gravity stops at 100 km', 'Oxygen freezes'], 0, 'Known affectionately by aerospace engineers as "The Tyranny of the Rocket Equation"!'),
      Q('Low Earth Orbit speed (7.8 km/s horizontal) PLUS ~1.5 km/s gravity/air drag losses requires total rocket Δv around…', ['~9.3–9.5 km/s', '1.0 km/s', '100 km/s'], 0, 'Space isn’t just high up — it’s going unimaginably FAST sideways!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'arc',
      angleRad: 0.9,
      radiusPct: Math.min(1, c.dvKms / 10.5),
      speedScale: 1.5,
      emoji: '🚀',
      centerLabel: `Δv ${f(c.dvKms, 2)} km/s`,
      step1: `${s.isp}s Isp · ${s.fuelPct}% Fuel`,
      step2: c.orbitOk ? 'Orbit Achieved ✓' : `${f(c.dvKms, 2)} km/s`,
      banner: 'Ln(mass ratio) forces rockets to launch mostly fuel — dropping empty stages rescues Δv!',
    }),
  }),
  makeExpLab({
    id: 'astro_jwst_l2_halo',
    topic: 'Astronomy & Astrophysics',
    lvl: 'Intermediate',
    name: 'James Webb L2 Lagrange Sun-shield station',
    blurb: 'Park an infrared telescope 1.5 million km behind Earth at Sun-Earth L2—shield mirror warmth down to 40 Kelvin!',
    btn: 'Park JWST at L2',
    vars: [['shieldLayers', 'Sunshield Kapton silver layers', 0, 5, 1, 5, 'layers']],
    calc: (s) => {
      const mirrorK = Math.round(350 - s.shieldLayers * 62);
      const faintStarGain = Math.round(Math.pow(2.4, s.shieldLayers));
      return { mirrorK, faintStarGain };
    },
    formula: (s, c) => `${s.shieldLayers} Kapton Layers → Mirror = ${c.mirrorK} K (${c.mirrorK <= 50 ? 'Deep Infrared Clear ✓' : 'Sun Glare Too Hot!'})`,
    main: (c) => ['Telescope temp', c.mirrorK, 'K'],
    read: (c) => [
      ['Cold-side mirror temp', `${c.mirrorK} Kelvin (−${273 - c.mirrorK}°C)`],
      ['Faint-galaxy sensitivity', `${fm(c.faintStarGain)}×`],
    ],
    idea: (_s, c) =>
      `An infrared telescope warm at 300 K blinds itself glowing in infrared! Parking at L2 keeps Sun, Earth, AND Moon ALL on ONE side behind 5 tennis-court foil layers—cooling optics silently down to ${c.mirrorK} K!`,
    goal: G(
      'Chill the infrared gold mirror below 45 Kelvin passively using full 5-layer Kapton shielding.',
      ['Deploy all 5 spaced reflective Kapton sunshield foils.', 'Press Park JWST at L2.'],
      ['5 layers drop temperature passively from 350 K → 40 K!'],
      (_s, c) => c.mirrorK <= 45,
      (_s, c) => `Mirror at ${c.mirrorK} K. Deploy all 5 Kapton shield layers!`
    ),
    predict: Q('Why does Sun-Earth Lagrange Point L2 (1.5 million km straight past Earth’s night side) beat Hubble’s close Low-Earth Orbit for infrared astronomy?', ['Warm Earth fills half of Hubble’s sky; at L2 one single flat umbrella blocks Sun + Earth + Moon simultaneously!', 'L2 sits outside gravity', 'L2 stays inside Earth’s dark shadow'], 0, 'Passive 40 K radiative cooling works 24/7 cleanly in a halo around L2!'),
    quiz: [
      Q('Wait—does JWST sit permanently eclipsed inside Earth’s dark night shadow at L2?', ['No! It loops a wide halo orbit keeping solar panels permanently sunlit while shielding its mirror cleanly!', 'Yes pitch dark', 'It orbits Mars'], 0, 'Solar power needs steady sunlight on the hot side!'),
      Q('Why are James Webb’s 18 hexagonal Beryllium mirrors coated thinly in gleaming GOLD?', ['Gold reflects deep red & faint infrared light far more efficiently (~98%) than bare aluminum!', 'Gold weighs less', 'Looks pretty'], 0, 'Infrared photons from cosmic-dawn galaxies reflect cleanly off gold!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `Sun-Facing Side (383 K / +110°C)`,
      midLbl: `${s.shieldLayers}-Layer Kapton Vacuum Gaps`,
      botLbl: `Gold Mirror: ${c.mirrorK} K (−${273 - c.mirrorK}°C)`,
      passPct: Math.max(0.05, (c.mirrorK - 35) / 315),
      step1: `${s.shieldLayers}/5 Sunshield Layers`,
      step2: `Optics ${c.mirrorK} K ✓`,
      banner: '5 spaced foil blankets block Sun & Earth heat simultaneously at Lagrange L2!',
    }),
  }),
  makeExpLab({
    id: 'astro_pulsar_spin',
    topic: 'Astronomy & Astrophysics',
    lvl: 'Intermediate',
    name: 'Dead-star neutron collapse & 700 Hz pulsar',
    blurb: 'Crush a 600,000 km star core down into a city-sized 12 km Neutron Star—watch spin speed catapult to millisecond pulsar sweeps!',
    btn: 'Collapse star core',
    vars: [['radKm', 'Collapsed star core radius', 12, 120, 12, 24, 'km']],
    calc: (s) => {
      // Conservation of L = I w ~ r^2 * f
      const spinHz = Math.min(720, Math.round(700 * Math.pow(12 / s.radKm, 1.8)));
      const gSurface = Math.round(2e11 * Math.pow(12 / s.radKm, 2));
      return { spinHz, gSurface };
    },
    formula: (s, c) => `Radius ${s.radKm} km → Pulsar Beacon = ${c.spinHz} flashes/sec!`,
    main: (c) => ['Spin rate', c.spinHz, 'Hz'],
    read: (c) => [
      ['Lighthouse pulses/sec', `${c.spinHz} spins/s`],
      ['Density cue', '1 teaspoon ≈ Mount Everest mass!'],
    ],
    idea: (_s, c) =>
      `Shrinking a star’s iron core 50,000× smaller traps ALL its original spin angular momentum (L = I·ω)—spinning a city-sized 1.5-solar-mass ball up to ${c.spinHz} rotations EVERY SECOND like a cosmic lighthouse!`,
    goal: G(
      'Spin up an ultra-fast Millisecond Pulsar (> 600 rotations per second!) via full neutron core collapse.',
      ['Compress core all the way down to extreme neutron degeneracy density (12 km radius).', 'Press Collapse star core.'],
      ['Set radius = 12 km → 700 Hz spin!'],
      (_s, c) => c.spinHz >= 600,
      (_s, c) => `Pulsar spinning ${c.spinHz} Hz. Collapse radius tightly to 12 km!`
    ),
    predict: Q('When Jocelyn Bell Burnell discovered regular millisecond radio blips in 1967 ("LGM-1"), what turned out to be generating them?', ['A rapidly spinning magnetized Neutron Star sweeping twin radio beams past Earth every spin ("Pulsar")', 'Aliens broadcasting', 'Exploding comets'], 0, 'Cosmic lighthouses more regular than early quartz watches!'),
    quiz: [
      Q('What stops gravity from crushing a 1.4-to-2.0 M☉ Neutron Star straight into a Black Hole?', ['Neutron Degeneracy Pressure + repulsive Strong Nuclear force', 'Hot gas steam', 'Centrifugal wind'], 0, 'Past the Tolman-Oppenheimer-Volkoff limit (~2.2 M☉), even neutrons collapse into a black hole!'),
      Q('If radius shrinks by 10× during core collapse at constant angular momentum, spin speed climbs roughly…', ['100× faster (r² scaling!)', '10×', 'Unchanged'], 0, 'Same skater-tuck conservation law at cosmic scale!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'spin',
      angleRad: 0.5,
      radiusPct: 0.25 + (s.radKm / 120) * 0.7,
      speedScale: 0.6 + c.spinHz / 150,
      emoji: '💫',
      centerLabel: `${c.spinHz} Hz Pulsar`,
      step1: `Core Radius ${s.radKm} km`,
      step2: `${c.spinHz} Spins/sec ✓`,
      banner: 'Shrinking stellar radius 50,000× turns slow star rotation into 700 Hz pulsar beacons!',
    }),
  }),
  makeExpLab({
    id: 'astro_parsec_parallax',
    topic: 'Astronomy & Astrophysics',
    lvl: 'Intermediate',
    name: 'Stellar parallax & measuring 1 Parsec distance',
    blurb: 'Snap telescope photos 6 months apart across Earth’s 2-AU orbit—measure tiny star wobble arcseconds straight to Parsecs!',
    btn: 'Measure star wobble',
    vars: [['pc', 'True star distance d', 1, 50, 2, 10, 'pc']],
    calc: (s) => {
      const arcsec = 1 / s.pc;
      const ly = s.pc * 3.26156;
      return { arcsec, ly };
    },
    formula: (s, c) => `${s.pc} pc (${f(c.ly, 1)} ly) → Parallax Angle p = ${f(c.arcsec, 3)}″`,
    main: (c) => ['Parallax shift', c.arcsec, '″'],
    read: (c) => [
      ['6-month angle shift', `${f(c.arcsec, 3)} arcsec`],
      ['Distance in light-years', `${f(c.ly, 1)} light-years`],
    ],
    idea: (_s, c) =>
      `Hold a thumb up and blink left-eye/right-eye—your thumb hops! Astronomers blink across Earth’s whole orbit (Jan vs July): 1 arcsecond shift defines 1 Parsec = 3.26 light-years (giving ${f(c.arcsec, 3)}″ here)!`,
    goal: G(
      'Calibrate the historic definition of 1 Parsec (exact 1.000 arcsecond parallax shift = 3.26 ly)!',
      ['Place the nearby star at exact distance d = 1 Parsec.', 'Press Measure star wobble.'],
      ['d = 1 pc → p = 1/1 = 1.000″!'],
      (s) => s.pc === 1,
      (s, c) => `At ${s.pc} pc, p=${f(c.arcsec, 3)}″. Set distance = 1 pc!`
    ),
    predict: Q('Why did ancient astronomers NOT see nearby stars wobbling back-and-forth across the night sky with naked eyes?', ['Even the very nearest star Proxima Centauri wobbles only 0.77 arcseconds (1/4000th of a degree!)—invisible without precision telescopes', 'Earth sits still', 'Stars sit glued to a sphere'], 0, 'Bessel finally detected tiny 0.31″ parallax of 61 Cygni in 1838!'),
    quiz: [
      Q('One Parsec equals roughly how many light-years?', ['~3.26 light-years', '100 light-years', '1 AU'], 0, 'Short for PARallax of one arcSECond!'),
      Q('ESA’s Gaia space observatory mapped over 1 BILLION Milky Way stars in 3D using…', ['Micro-arcsecond parallax precision from orbit', 'Sonar echoes', 'Radar pulses'], 0, 'Parallax anchors the entire Cosmic Distance Ladder!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 1,
      xMax: 50,
      yMin: 0,
      yMax: 1.05,
      xLabel: 'Star Distance (Parsecs pc)',
      yLabel: 'Apparent Shift (Arcseconds ″)',
      fn: (d) => 1 / d,
      curX: s.pc,
      curLabel: `${s.pc}pc: ${f(c.arcsec, 2)}″`,
      step1: `Distance ${s.pc} pc (${f(c.ly, 1)} ly)`,
      step2: `Shift ${f(c.arcsec, 3)}″`,
      banner: 'Viewing stars 6 months apart across Earth’s orbit measures true 3D distance via p = 1/d!',
    }),
  }),
  makeExpLab({
    id: 'astro_tidal_lock_moon',
    topic: 'Astronomy & Astrophysics',
    lvl: 'Beginner',
    name: 'Moon synchronous spin & tidal friction',
    blurb: 'Watch Earth gravity pull slightly harder on the Moon’s near bulge—braking Moon spin until ONE face locks forever!',
    btn: 'Brake lunar spin',
    vars: [['gyr', 'Billions of years of tidal drag', 0, 4.5, 0.5, 4.0, 'Gyr']],
    calc: (s) => {
      const syncPct = Math.min(100, Math.round((s.gyr / 1.5) * 100));
      const locked = syncPct === 100;
      return { syncPct, locked };
    },
    formula: (s, c) => `${s.gyr} Gyr Drag → Spin Sync = ${c.syncPct}% (${c.locked ? 'TIDALLY LOCKED 1:1 ✓' : 'Still drifting face'})`,
    main: (c) => ['Spin lock %', c.syncPct, '%'],
    read: (c) => [
      ['Near-face lock status', `${c.syncPct}%`],
      ['Moon rotation vs orbit', c.locked ? '1 spin = 1 orbit (Same face forever ✓)' : 'Spinning faster than orbit'],
    ],
    idea: (_s, c) =>
      `Wait—does our Moon rotate? YES, exactly once per 27.3-day orbit! Early tidal friction dragged its uneven rocky bulge until spin matched orbit cleanly (${c.syncPct}% locked), hiding the Far Side until 1959 spacecraft!`,
    goal: G(
      'Lock the satellite into permanent 100% 1:1 synchronous rotation showing only its near side forever!',
      ['Let gravitational tidal torque act past 1.5+ Billion years.', 'Press Brake lunar spin.'],
      ['≥ 1.5 Gyr hits 100% tidal lock!'],
      (_s, c) => c.locked,
      (_s, c) => `Sync=${c.syncPct}%. Advance tidal drag ≥ 1.5 Gyr!`
    ),
    predict: Q('Does the "Dark Side" / Far Side of our Moon actually receive sunlight?', ['Yes! Far Side gets TWO WEEKS of scorching midday sunlight every New Moon — it’s "far", not permanently dark!', 'No total blackness forever', 'Only during eclipses'], 0, 'Every point on the Moon gets ~14 Earth-days sunlight & 14 days night!'),
    quiz: [
      Q('Wait—if tidal friction slows down spinning bodies, what slowly happens to EARTH’s rotation day AND Moon’s distance?', ['Earth’s days grow slightly longer (~1.7 ms/century) while the Moon drifts ~3.8 cm/yr FARTHER away!', 'Moon crashes closer', 'Days shrink'], 0, 'Apollo laser retroreflectors prove 3.8 cm/yr lunar recession!'),
      Q('Both Pluto and giant moon Charon are MUTUALLY tidally locked, meaning…', ['Neither ever sees the other rise or set—both hang permanently fixed in one spot of sky!', 'They touch', 'Zero tides exist'], 0, 'Mutual 1:1 spin-orbit endpoint!'),
    ],
    viz: (_s, c) => ({
      kind: 'trajectory',
      mode: 'orbit',
      angleRad: 0.5,
      radiusPct: 0.72,
      speedScale: 1.0,
      emoji: '🌕',
      centerLabel: c.locked ? 'Locked 1:1 ✓' : 'Drifting Spin',
      step1: `Sync ${c.syncPct}%`,
      step2: c.locked ? '1 Spin = 1 Orbit ✓' : 'Unlock Braking',
      banner: 'Gravitational bulge drag synchronizes lunar spin cleanly to match its orbital month!',
    }),
  }),
  makeExpLab({
    id: 'astro_lagrange_l1_l5',
    topic: 'Astronomy & Astrophysics',
    lvl: 'Intermediate',
    name: 'Oort comet eccentric slingshot speed',
    blurb: 'Drop an icy comet from 40 AU cold outer space—watch Kepler’s equal-area speed burst blazing around the Sun!',
    btn: 'Swing icy comet',
    vars: [['periAu', 'Closest Sun skim (Perihelion)', 0.2, 2.0, 0.2, 0.5, 'AU']],
    calc: (s) => {
      // Conservation of energy: v = 42.1 / sqrt(r) for near-parabolic comet
      const vMax = 42.1 / Math.sqrt(s.periAu);
      const tailKmM = Math.round(60 / Math.sqrt(s.periAu));
      return { vMax, tailKmM };
    },
    formula: (s, c) => `Perihelion ${s.periAu} AU → Peak Speed = ${f(c.vMax, 1)} km/s · Tail = ${c.tailKmM}M km!`,
    main: (c) => ['Sun-skim speed', c.vMax, 'km/s'],
    read: (c) => [
      ['Perihelion velocity', `${f(c.vMax, 1)} km/s`],
      ['Glowing dust/ion tail', `~${c.tailKmM} Million km`],
    ],
    idea: (_s, c) =>
      `High in outer space, comets crawl < 1 km/s; falling inward past Venus turns gravity into blistering ${f(c.vMax, 1)} km/s—boiling buried ice into twin solar-wind ion & dust tails pointing AWAY from the Sun!`,
    goal: G(
      'Whip a dazzling sungrazer comet past 85.0 km/s inside Mercury’s scorching inner orbit!',
      ['Dive perihelion close past the Sun ≤ 0.25 AU.', 'Press Swing icy comet.'],
      ['0.20 AU skim hits 94.1 km/s!'],
      (_s, c) => c.vMax >= 85,
      (_s, c) => `Speed=${f(c.vMax, 1)} km/s. Dive closer ≤ 0.2 AU!`
    ),
    predict: Q('When a comet races AWAY from the Sun back toward Pluto, which way does its glowing gas/ion tail point?', ['STRAIGHT AHEAD in front of the comet — because tails ALWAYS point directly AWAY from solar wind & sunlight!', 'Trailing behind', 'Randomly sideways'], 0, 'Tails aren’t airplane smoke — solar radiation pressure blows them radially outward!'),
    quiz: [
      Q('Earth passing through old crumbling dust ribbons left along a comet’s path produces…', ['Annual Meteor Showers (Perseids, Leonids!)', 'Solar eclipses', 'Auroras only'], 0, 'Grain-sized debris vaporizing at 60 km/s in the sky!'),
      Q('Kepler’s 2nd Law ("Equal Areas in Equal Times") guarantees comets linger longest…', ['Way out slowly near icy dark aphelion, whipping fast near the bright Sun', 'Right next to the Sun', 'Uniformly everywhere'], 0, 'Conserves angular momentum r × v!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'orbit',
      angleRad: 0.5,
      radiusPct: 0.28 + s.periAu * 0.3,
      speedScale: Math.min(3.0, c.vMax / 28),
      emoji: '☄️',
      centerLabel: `${f(c.vMax, 1)} km/s`,
      step1: `Closest Skim ${s.periAu} AU`,
      step2: `${c.tailKmM}M km Tail ✓`,
      banner: 'Comets trade outer gravitational height into blazing inner speed and giant anti-solar tails!',
    }),
  }),
  makeExpLab({
    id: 'astro_supernova_1a',
    topic: 'Astronomy & Astrophysics',
    lvl: 'Intermediate',
    name: 'Type Ia white-dwarf 1.44 M☉ standard candle',
    blurb: 'Drip star gas gently onto a dead White Dwarf—hit Chandrasekhar’s exact 1.44 M☉ trigger and shine like a whole galaxy!',
    btn: 'Trigger Chandrasekhar burst',
    vars: [['wdMass', 'Accreted white dwarf mass', 1.1, 1.46, 0.04, 1.38, 'M☉']],
    calc: (s) => {
      const boom = s.wdMass >= 1.44;
      const lumB = boom ? 5.0 : 0.001;
      return { boom, lumB };
    },
    formula: (s, c) => `${f(s.wdMass, 2)} M☉ vs 1.44 Limit → ${c.boom ? '5 BILLION SUNS SUPERNOVA! 💥' : 'Stable Carbon-Oxygen Dwarf'}`,
    main: (c) => ['Billion Suns brightness', c.lumB, 'B L☉'],
    read: (c) => [
      ['Core state', c.boom ? 'Runaway Thermonuclear Detonation!' : 'Electron degeneracy holds intact'],
      ['Cosmic ruler role', c.boom ? 'Uniform Type Ia Standard Candle ✓' : 'Keep dripping companion mass!'],
    ],
    idea: (_s, c) =>
      `Subrahmanyan Chandrasekhar proved electron degeneracy CANNOT support more than 1.44 Solar Masses! Every white dwarf crossing 1.44 explodes identically bright (${c.boom ? '5 Billion Suns!' : 'Wait…'})—winning the 2011 Nobel Prize mapping Dark Energy!`,
    goal: G(
      'Cross exact Chandrasekhar’s 1.44 M☉ mass ceiling to detonate a uniform cosmic Standard Candle!',
      ['Accrete gas right past 1.44 M☉.', 'Press Trigger Chandrasekhar burst.'],
      ['Set white dwarf mass ≥ 1.44 M☉!'],
      (_s, c) => c.boom,
      (s) => `At ${f(s.wdMass, 2)} M☉, degeneracy still holds! Accrete ≥ 1.44 M☉!`
    ),
    predict: Q('Why did Type Ia supernovae let astronomers discover the universe is ACCELERATING apart (Dark Energy)?', ['Every Type Ia detonates at nearly identical 1.44 M☉ mass, acting like uniform 100-Watt "standard candles" across billions of light-years!', 'They all stay nearby', 'They emit zero light'], 0, 'Apparent dimness directly yields exact cosmic distance!'),
    quiz: [
      Q('What quantum force keeps an Earth-sized White Dwarf from collapsing further BEFORE reaching 1.44 M☉?', ['Electron Degeneracy Pressure (Pauli exclusion)', 'Nuclear fission', 'Steam buoyancy'], 0, 'Electrons refuse cramming into identical quantum states!'),
      Q('At 19 years old aboard a ship to Cambridge, who calculated the 1.44 M☉ limit?', ['Subrahmanyan Chandrasekhar', 'Edwin Hubble', 'Johannes Kepler'], 0, 'Earned the 1983 Nobel Prize in Physics!'),
    ],
    viz: (s, c) => ({
      kind: 'particles',
      count: c.boom ? 34 : 12,
      speedScale: c.boom ? 3.2 : 0.7,
      chamberLbl: `${f(s.wdMass, 2)} M☉ White Dwarf`,
      hotness: c.boom ? 1.0 : 0.25,
      step1: `Mass: ${f(s.wdMass, 2)} / 1.44 M☉`,
      step2: c.boom ? '5B L☉ Standard Candle!' : 'Degeneracy Holding',
      banner: 'Crossing 1.44 M☉ triggers identical runaway thermonuclear explosions used to map Dark Energy!',
    }),
  }),
  makeExpLab({
    id: 'astro_voyager_gravity_assist',
    topic: 'Astronomy & Astrophysics',
    lvl: 'Intermediate',
    name: 'Planetary gravity-assist slingshot boost',
    blurb: 'Whip Voyager past moving Jupiter—steal free orbital speed without burning drop of hydrazine fuel!',
    btn: 'Whip past Jupiter',
    vars: [['passKm', 'Jupiter flyby tightness', 100000, 800000, 50000, 300000, 'km']],
    calc: (s) => {
      // Tighter trailing pass captures closer to 2*V_planet speed gain!
      const dvFree = 18 * (300000 / (s.passKm + 150000));
      const newSpeed = 11 + dvFree;
      return { dvFree, newSpeed };
    },
    formula: (_s, c) => `Free Slingshot Boost +${f(c.dvFree, 1)} km/s → Probe Zooms @ ${f(c.newSpeed, 1)} km/s!`,
    main: (c) => ['Probe solar speed', c.newSpeed, 'km/s'],
    read: (c) => [
      ['Free fuel-less Δv gain', `+${f(c.dvFree, 1)} km/s`],
      ['Escape solar system?', c.newSpeed >= 17 ? 'Interstellar Escape Speed ✓' : 'Still bound to Sun!'],
    ],
    idea: (_s, c) =>
      `How can a probe fly PAST Jupiter and leave FASTER than it arrived? Like bouncing a ping-pong ball off an oncoming train, passing behind moving Jupiter steals microscopic momentum boosting Voyager to ${f(c.newSpeed, 1)} km/s!`,
    goal: G(
      'Whip Voyager cleanly past 25.0 km/s interstellar escape speed with ZERO extra rocket fuel!',
      ['Aim a tight close trailing slingshot behind Jupiter (≤ 180,000 km).', 'Press Whip past Jupiter.'],
      ['100,000–150,000 km flyby launches probe > 27 km/s!'],
      (_s, c) => c.newSpeed >= 25,
      (_s, c) => `Speed=${f(c.newSpeed, 1)} km/s. Steer flyby closer ≤ 150,000 km!`
    ),
    predict: Q('When Voyager steals +15 km/s of kinetic energy in a Jupiter gravity slingshot, where did that extra energy physically come from?', ['Jupiter itself slowed down in its massive orbit by an imperceptible trillionth of a millimeter/sec!', 'Space vacuum created it', 'Gravity changed constant G'], 0, 'Exact elastic momentum exchange in the Sun’s frame!'),
    quiz: [
      Q('Voyager 2 toured ALL 4 outer giant planets (Jupiter, Saturn, Uranus, Neptune) in 1977–1989 thanks to…', ['A rare 176-year "Grand Tour" planetary alignment allowing chained gravity assists!', 'Fusion reactors', '100-stage rockets'], 0, 'Gary Flandro’s brilliant trajectory discovery at JPL!'),
      Q('Flying IN FRONT OF a moving planet’s forward motion instead of BEHIND it actually…', ['SLOWS the spacecraft down (used brilliantly by BepiColombo & Parker Solar Probe to dive toward Mercury/Sun!)', 'Burns shields', 'Doubles mass'], 0, 'Reverse gravity-braking visits inner planets cheaply!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'orbit',
      angleRad: 0.5,
      radiusPct: Math.min(1, 0.25 + s.passKm / 900000),
      speedScale: c.newSpeed / 12,
      emoji: '🛰️',
      centerLabel: `+${f(c.dvFree, 1)} km/s Boost`,
      step1: `Flyby ${fm(s.passKm)} km`,
      step2: `${f(c.newSpeed, 1)} km/s Escape ✓`,
      banner: 'Swinging behind a moving planet acts like bouncing off an oncoming train — free Δv!',
    }),
  }),
  makeExpLab({
    id: 'astro_auroral_storm',
    topic: 'Astronomy & Astrophysics',
    lvl: 'Beginner',
    name: 'Solar wind magnetosphere & northern lights',
    blurb: 'Aim a coronal mass ejection onto Earth’s magnetic dipole—watch charged ions funnel cleanly to green/crimson poles!',
    btn: 'Launch solar storm',
    vars: [['kp', 'Geomagnetic Kp storm level (1=Calm..9=G5)', 1, 9, 1, 5, 'Kp']],
    calc: (s) => {
      // Higher Kp pushes aurora ovals equatorward!
      const latDeg = Math.round(68 - s.kp * 3.1);
      const greenPct = Math.min(100, s.kp * 11);
      return { latDeg, greenPct };
    },
    formula: (s, c) => `Kp ${s.kp} Storm → Aurora Visible South to ${c.latDeg}° Latitude!`,
    main: (c) => ['Lowest visible lat', c.latDeg, '°N'],
    read: (c) => [
      ['Southernmost aurora reach', `${c.latDeg}° Latitude`],
      ['Oxygen green glow intensity', `${c.greenPct}%`],
    ],
    idea: (_s, c) =>
      `Earth’s magnetic field deflects lethal solar plasma, funneling electrons gently into polar rings (~65°)! Fierce Kp-8/9 solar storms expand aurora ovals dramatically down to ${c.latDeg}° mid-latitudes!`,
    goal: G(
      'Drive a spectacular historic solar storm pushing brilliant green/violet auroras south past 44° latitude!',
      ['Unleash a fierce Kp ≥ 8 geomagnetic solar storm.', 'Press Launch solar storm.'],
      ['Kp 8 or 9 drops aurora visibility down to 40°–43°!'],
      (_s, c) => c.latDeg <= 44,
      (_s, c) => `Visible only down to ${c.latDeg}°. Crank storm to Kp ≥ 8!`
    ),
    predict: Q('Why do auroras glow vibrant Emerald Green (~557.7 nm) and Crimson (~630 nm) specifically?', ['High-speed solar electrons excite upper-atmosphere Oxygen atoms (while Nitrogen glows violet-pink!)', 'Ice reflects grass', 'Sunlight splits clouds'], 0, 'Quantum atomic emission spectra lighting the night sky!'),
    quiz: [
      Q('Which dead planet lost its oceans partly after losing its core dynamo magnetic shield against solar-wind stripping?', ['Mars', 'Jupiter', 'Venus has giant magnet? No Mars cooled tiny core!'], 0, 'Small Mars cooled rapidly, letting solar wind erode its ancient atmosphere!'),
      Q('Extreme G5 geomagnetic solar storms can induce dangerous currents inside…', ['Long cross-country electrical power grid transformers and undersea cables', 'Bicycle tires', 'Ocean waves'], 0, 'NOAA space-weather alerts let utilities protect transformers proactively!'),
    ],
    viz: (s, c) => ({
      kind: 'particles',
      count: 6 + s.kp * 3,
      speedScale: 0.7 + s.kp * 0.25,
      chamberLbl: `Kp ${s.kp} Polar Oval (${c.latDeg}°)`,
      hotness: s.kp / 10,
      col: '#16a34a',
      step1: `Storm Power: Kp ${s.kp}`,
      step2: `Glows Down to ${c.latDeg}° ✓`,
      banner: 'Earth’s magnetic shield funnels solar-wind electrons into glowing green polar auroras!',
    }),
  }),
  makeExpLab({
    id: 'astro_solar_core_fusion',
    topic: 'Astronomy & Astrophysics',
    lvl: 'Intermediate',
    name: 'Solar core proton-proton E=mc² luminosity',
    blurb: 'Watch 600 million tons/sec of hydrogen fuse into helium—turning 0.7% missing mass straight into our Sun’s sunshine!',
    btn: 'Ignite stellar core',
    vars: [['tempMK', 'Core fusion temp (15 MK = Sun)', 8, 22, 2, 15, 'MK']],
    calc: (s) => {
      // p-p chain rate ~ T^4
      const relLum = Math.pow(s.tempMK / 15, 4);
      const massLossMtS = 4.26 * relLum;
      return { relLum, massLossMtS };
    },
    formula: (s, c) => `${s.tempMK} MK Core → ${f(c.relLum, 2)} L☉ (${f(c.massLossMtS, 1)} Million tons/s pure energy!)`,
    main: (c) => ['Sun brightness', c.relLum, 'L☉'],
    read: (c) => [
      ['Star luminosity vs Sun', `${f(c.relLum, 2)}× Sun`],
      ['Mass turned to light', `${f(c.massLossMtS, 2)} Million tons/s`],
    ],
    idea: (_s, c) =>
      `Even 15 Million Kelvin is technically too cool for protons to jump electrostatic repulsion cleanly—Quantum Tunneling lets our Sun sip fuel calmly for 10 Billion years, converting ${f(c.massLossMtS, 2)}M tons/sec straight to light!`,
    goal: G(
      'Calibrate exact Solar Core equilibrium (15 MK yielding 1.00 L☉ & 4.26 Million tons/sec photons)!',
      ['Hold core temperature right at 14–16 MK.', 'Press Ignite stellar core.'],
      ['15 MK matches exact 1.00 L☉!'],
      (s) => Math.abs(s.tempMK - 15) <= 1,
      (s, c) => `At ${s.tempMK} MK, Sun=${f(c.relLum, 2)} L☉. Tune right to 14–16 MK!`
    ),
    predict: Q('How long does a single gamma-ray photon born inside the Sun’s core take bouncing out to Earth’s surface?', ['~100,000+ years staggering out through dense plasma (then just 8 minutes crossing space!)', '8 minutes total', '1 second'], 0, 'Random-walk plasma scattering delays core energy hundreds of millennia!'),
    quiz: [
      Q('Even turning 4.26 MILLION TONS of mass per second into sunlight, the Sun loses over its entire 10-Billion-year life only…', ['~0.07% of its giant total mass!', '90%', '50%'], 0, 'Astronomical scale keeps our Sun wonderfully steady!'),
      Q('Why does a star NOT blow up like a giant hydrogen bomb all at once?', ['Hydrostatic thermal equilibrium: if fusion speeds up slightly, core expands & cools smoothly, slowing fusion right back down!', 'Helium eats bombs', 'Space freezes explosions'], 0, 'Built-in gravitational thermostat!'),
    ],
    viz: (s, c) => ({
      kind: 'particles',
      count: Math.min(34, Math.round(6 + c.relLum * 12)),
      speedScale: 0.7 + s.tempMK / 10,
      chamberLbl: `${s.tempMK} MK Core (${f(c.relLum, 2)} L☉)`,
      hotness: Math.min(1, s.tempMK / 22),
      step1: `Core ${s.tempMK} Million K`,
      step2: `${f(c.massLossMtS, 1)} Mt/s → Light ✓`,
      banner: 'Quantum tunneling fuses core hydrogen steadily at 15 MK powering solar life!',
    }),
  }),
  makeExpLab({
    id: 'astro_lunar_eclipse',
    topic: 'Astronomy & Astrophysics',
    lvl: 'Beginner',
    name: 'Moon angular size & total solar eclipse luck',
    blurb: 'See the eerie cosmic coincidence: our Sun is 400× wider yet 400× farther away than our Moon—giving total eclipses!',
    btn: 'Align Moon & Sun',
    vars: [['moonKm', 'Moon orbit distance (Avg 384k km)', 356000, 406000, 5000, 366000, 'km']],
    calc: (s) => {
      // Moon angular diam = 3474 / moonKm rad -> arcmin
      const moonArcmin = (3474 / s.moonKm) * (180 / Math.PI) * 60;
      const sunArcmin = 31.6;
      const isTotal = moonArcmin >= sunArcmin;
      return { moonArcmin, sunArcmin, isTotal };
    },
    formula: (_s, c) => `Moon ${f(c.moonArcmin, 1)}′ vs Sun 31.6′ → ${c.isTotal ? 'TOTAL ECLIPSE CORONA! 🌑' : 'Annular "Ring of Fire"'}`,
    main: (c) => ['Moon apparent size', c.moonArcmin, '′'],
    read: (c) => [
      ['Apparent Moon width', `${f(c.moonArcmin, 1)} arcmin (Sun = 31.6′)`],
      ['Eclipse magic', c.isTotal ? 'Total Solar Eclipse ✓' : 'Annular Ring of Fire!'],
    ],
    idea: (_s, c) =>
      `At closest Perigee (~356k km), Moon looks ${f(c.moonArcmin, 1)}′—just wide enough to blot Sun’s 31.6′ photosphere cleanly revealing ghostly white Corona flames; at far Apogee (406k km) an Annular fiery ring peeks out!`,
    goal: G(
      'Witness the golden Ring-of-Fire Annular Eclipse by moving the Moon out toward far elliptical apogee!',
      ['Move Moon orbit past 385,000 km apogee where apparent size dips under 31.6′.', 'Press Align Moon & Sun.'],
      ['≥ 385,000 km shrinks Moon < 31.6′ → glowing Annular ring!'],
      (_s, c) => !c.isTotal,
      (_s, c) => `Moon=${f(c.moonArcmin, 1)}′ (covers Sun!). Push distance ≥ 385,000 km!`
    ),
    predict: Q('Why don’t Total Solar Eclipses happen EVERY single month at New Moon?', ['The Moon’s orbital plane tilts ~5° relative to Earth’s Sun plane, missing above/below most months!', 'Moon freezes clouds', 'Earth speeds up'], 0, 'Only when New Moon crosses an ecliptic node do shadows touch Earth!'),
    quiz: [
      Q('What makes Earth unique right now in the Solar System for seeing delicate Total Solar Corona eclipses?', ['400× wider Sun sitting 400× farther away creates almost identical ~0.5° sky discs!', 'Atmosphere magnifies', 'Mars blocks stars'], 0, 'Millions of years from now as Moon drifts away, total eclipses will end forever!'),
      Q('Looking toward an ECLIPSED red-copper Blood Moon (Lunar Eclipse), why does the Moon turn eerie red?', ['Earth’s circular atmosphere bends EVERY sunrise & sunset red glow smoothly into Earth’s shadow!', 'Lava erupts', 'Dust turns red'], 0, 'Like shining all Earth’s sunsets simultaneously onto the Moon!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'orbit',
      angleRad: 0.5,
      radiusPct: (s.moonKm - 340000) / 75000,
      speedScale: 1.0,
      emoji: c.isTotal ? '🌑' : '💍',
      centerLabel: `${f(c.moonArcmin, 1)}′ vs 31.6′`,
      step1: `Moon @ ${fm(s.moonKm)} km`,
      step2: c.isTotal ? 'Total Eclipse Corona ✓' : 'Annular Ring of Fire!',
      banner: 'Tiny Moon orbit shifts switch 0.5° eclipses between Total Corona and fiery Annular Rings!',
    }),
  }),

  // ===== Materials & Engineering (+14 -> 20) =====
  makeExpLab({
    id: 'mat_composite_cfrp',
    topic: 'Materials & Engineering',
    lvl: 'Intermediate',
    name: 'Carbon-fiber strength-to-weight vs steel',
    blurb: 'Compare sturdy heavy skyscraper steel against Boeing-787 Carbon Fiber composites—halve airframe mass at EQUAL stiffness!',
    btn: 'Load aircraft spar',
    vars: [['cfPct', 'Carbon-fiber composite share', 0, 100, 10, 80, '%']],
    calc: (s) => {
      const massKg = Math.round(1000 * (1 - (s.cfPct / 100) * 0.65));
      const fuelSave = Math.round((1000 - massKg) * 0.045);
      return { massKg, fuelSave };
    },
    formula: (s, c) => `${s.cfPct}% Carbon Fiber → Spar Weight = ${c.massKg} kg (${c.fuelSave}% Aircraft Fuel Saved!)`,
    main: (c) => ['Spar mass', c.massKg, 'kg'],
    read: (c) => [
      ['Wing beam mass', `${c.massKg} kg (Steel ref = 1,000)`],
      ['Lifetime fuel saved', `${c.fuelSave}%`],
    ],
    idea: (_s, c) =>
      `Pure carbon-carbon covalent fibers align along exact wing stress directions at 1/5th steel density! Dropping wing weight to ${c.massKg} kg slashes commercial jet fuel burn ~${c.fuelSave}% cleanly!`,
    goal: G(
      'Build an ultra-light aerospace wing spar trimming mass down ≤ 400 kg without bending weaker!',
      ['Replace heavy metal with ≥ 95% woven Carbon Fiber.', 'Press Load aircraft spar.'],
      ['100% CFRP cuts mass to 350 kg!'],
      (_s, c) => c.massKg <= 400,
      (_s, c) => `Mass=${c.massKg} kg. Push Carbon Fiber share ≥ 95%!`
    ),
    predict: Q('Why do engineers weave carbon fibers at MULTIPLE directions (0°, ±45°, 90°) inside polymer epoxy?', ['Single-direction fibers snap easily across the grain like wood splits—multi-angle plies lock 3D strength!', 'Makes paint stick', 'Cools engines'], 0, 'Anisotropic layup tailors strength precisely where forces pull!'),
    quiz: [
      Q('In a fiberglass or carbon-fiber composite, what TWO roles do strong fibers vs soft epoxy resin play?', ['Fibers carry tensile pulling load while epoxy resin glues fibers together and transfers shear smoothly', 'Both carry equal tension', 'Resin holds wires'], 0, 'Synergy beats either pure material alone!'),
      Q('Which 21st-century airliner jumped cleanly past 50% carbon-composite body construction?', ['Boeing 787 Dreamliner & Airbus A350', 'Wright Flyer', 'Concorde'], 0, 'Also resists salty cabin corrosion far better than aluminum!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Steel Baseline', value: 1000, max: 1000, text: '1,000 kg' },
        { label: 'Your Spar Mass', value: c.massKg, max: 1000, text: `${c.massKg} kg`, col: '#059669' },
      ],
      dialPct: c.fuelSave / 30,
      dialTitle: 'FUEL SAVED',
      dialText: `${c.fuelSave}%`,
      step1: `${s.cfPct}% Carbon Composite`,
      step2: `${c.massKg} kg ✓`,
      banner: 'Covalent carbon chains align along wing loads — 5× stronger per gram than steel!',
    }),
  }),
  makeExpLab({
    id: 'mat_ductile_brittle',
    topic: 'Materials & Engineering',
    lvl: 'Intermediate',
    name: 'Titanic icy steel ductile-to-brittle fracture',
    blurb: 'Chill ordinary hull steel down into −2 °C North Atlantic seas—watch tough bending steel snap suddenly like cold glass!',
    btn: 'Strike chilled steel',
    vars: [
      ['tempC', 'Ocean steel temperature', -20, 40, 5, -5, '°C'],
      ['niAlloy', 'Nickel alloying grade %', 0, 5, 1, 0, '%'],
    ],
    calc: (s) => {
      const dbtt = 10 - s.niAlloy * 8; // pure high-sulfur steel cracks below +10°C; 4% Ni stays tough to -22°C!
      const joules = s.tempC >= dbtt ? 120 : Math.max(12, Math.round(120 - (dbtt - s.tempC) * 4.5));
      return { dbtt, joules, ductile: s.tempC >= dbtt };
    },
    formula: (s, c) => `${s.tempC}°C (${s.niAlloy}% Ni) → Impact Toughness = ${c.joules} J (${c.ductile ? 'TOUGH BEND ✓' : 'BRITTLE GLASS SNAP!'})`,
    main: (c) => ['Impact energy', c.joules, 'J'],
    read: (c) => [
      ['Charpy toughness', `${c.joules} Joules`],
      ['Fracture mode', c.ductile ? 'Safe plastic dent ✓' : 'Sudden brittle crack!'],
    ],
    idea: (_s, c) =>
      `BCC carbon steels freeze atomic dislocation glide below their transition temp! Adding just 3–5% Nickel keeps Arctic LNG tanks & ship hulls tough at ${c.joules} J even in −20 °C polar waters!`,
    goal: G(
      'Keep an Arctic icebreaker hull ultra-tough (120 J ductile bend!) even inside brutal −15 °C polar seas.',
      ['Cool test steel down to −15 °C.', 'Alloy steel with protective Nickel ≥ 4%.', 'Press Strike chilled steel.'],
      ['4% Nickel lowers brittle transition down to −22 °C!'],
      (s, c) => s.tempC <= -15 && c.ductile,
      (s, c) => `At ${s.tempC}°C with ${s.niAlloy}% Ni, toughness=${c.joules} J. Test ≤ −15°C & add ≥ 4% Ni!`
    ),
    predict: Q('Why do FCC metals like Aluminum, Copper, and cryogenic 304 Stainless NEVER turn suddenly brittle at liquid-nitrogen temperatures?', ['Face-Centered Cubic crystal planes slide freely across all temperatures without freezing dislocations!', 'They stay hot inside', 'Electrons melt ice'], 0, 'Why SpaceX/NASA build rocket LOX cryo tanks from FCC alloys!'),
    quiz: [
      Q('Why did 1912 Titanic hull plates shatter like porcelain in −2 °C seawater instead of denting smoothly?', ['High sulfur/phosphorus raised its Ductile-to-Brittle Transition Temperature right around freezing!', 'Ice melted steel', 'Water removed iron'], 0, 'Modern marine steels specify strict low-sulfur Charpy V-notch specs!'),
      Q('Before tearing apart, a DUCTILE metal warns engineers visually by…', ['Stretching, necking, and denting substantially while soaking up huge energy', 'Shattering silently first', 'Turning blue'], 0, 'Safety margin comes from plastic deformation energy absorption!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Toughness (J)', value: c.joules, max: 130, text: `${c.joules} J`, col: c.ductile ? '#059669' : '#dc2626' },
        { label: 'Nickel Alloy %', value: s.niAlloy, max: 5, text: `${s.niAlloy}% Ni` },
      ],
      dialPct: c.joules / 120,
      dialTitle: c.ductile ? 'TOUGH ✓' : 'BRITTLE ✕',
      dialText: `${c.joules}J`,
      step1: `${s.tempC}°C · ${s.niAlloy}% Ni`,
      step2: c.ductile ? 'Bends Safely ✓' : 'Glass Snap!',
      banner: 'Adding Nickel keeps steel tough against icy Arctic brittle fracture!',
    }),
  }),
  makeExpLab({
    id: 'mat_buckling_euler',
    topic: 'Materials & Engineering',
    lvl: 'Intermediate',
    name: 'Euler column buckling & 1/L² collapse cliff',
    blurb: 'Compare squashing a short stubby pillar vs pushing a tall skinny straw—doubling length cuts buckling load by 4×!',
    btn: 'Compress column',
    vars: [['lenM', 'Unsupported pillar height L', 1, 6, 0.5, 3, 'm']],
    calc: (s) => {
      // P_cr = pi^2 E I / L^2 -> scale to 400 / L^2 kN
      const critKn = 450 / (s.lenM * s.lenM);
      return { critKn };
    },
    formula: (s, c) => `Height ${s.lenM} m → Buckling Collapse Load = ${f(c.critKn, 1)} kN (∝ 1/L²)`,
    main: (c) => ['Buckle collapse', c.critKn, 'kN'],
    read: (c) => [
      ['Euler critical load', `${f(c.critKn, 1)} kN`],
      ['Comparison vs 1 m post', `${f(c.critKn / 4.5, 0)}% surviving strength`],
    ],
    idea: (_s, c) =>
      `Tall slender steel columns NEVER fail by straight material crushing—they snap sideways instantly at P_cr = π²EI / L² (${f(c.critKn, 1)} kN)! Bracing mid-height cuts L in half and quadruples safe load 4×!`,
    goal: G(
      'Quadruple a weak 4-meter scaffolding leg past 110 kN simply by clamping a horizontal brace at its midpoint!',
      ['Brace column so unsupported clear length halves from 4 m down to 2.0 m!', 'Press Compress column.'],
      ['450 ÷ 2² = 112.5 kN!'],
      (_s, c) => c.critKn >= 110,
      (s, c) => `At ${s.lenM} m clear span, P_cr=${f(c.critKn, 1)} kN. Brace height ≤ 2.0 m!`
    ),
    predict: Q('Wait—why do hollow I-beams & bamboo tubes resist bending and Euler buckling WAY better than solid round rods of equal weight?', ['Moving stiff material outward away from the centerline jumps Area Moment of Inertia I dramatically!', 'Air floats beams', 'Solid steel rusts inside'], 0, 'Every tree trunk, bird bone, and bicycle frame uses hollow I!'),
    quiz: [
      Q('Making an unsupported column 3× taller drops Euler buckling resistance by…', ['9× weaker (3²)', '3× weaker', 'Unchanged'], 0, 'Inverse-square length penalty!'),
      Q('Adding ONE horizontal cross-brace halfway up a tall bridge leg increases safe buckling load by…', ['4×!', '2×', '1.1×'], 0, 'Halving L → multiplying 1/L² by 4!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 1,
      xMax: 6,
      yMin: 0,
      yMax: 460,
      xLabel: 'Unsupported Column Height L (m)',
      yLabel: 'Safe Load Before Sideways Buckle (kN)',
      fn: (l) => 450 / (l * l),
      curX: s.lenM,
      curLabel: `${s.lenM}m: ${f(c.critKn, 0)} kN`,
      targetY: 112,
      targetLabel: 'Mid-Braced 4× Gain',
      step1: `Unsupported Height: ${s.lenM} m`,
      step2: `Buckles @ ${f(c.critKn, 1)} kN`,
      banner: 'Slender columns snap sideways at 1/L² — mid-height cross braces boost strength 4×!',
    }),
  }),
  makeExpLab({
    id: 'mat_work_hardening',
    topic: 'Materials & Engineering',
    lvl: 'Beginner',
    name: 'Paperclip work hardening & dislocation tangles',
    blurb: 'Bend copper or a steel paperclip back-and-forth—watch microscopic crystal defects tangle until stiffer metal snaps!',
    btn: 'Flex metal wire',
    vars: [['bends', 'Cold-bend cycles', 0, 12, 1, 4, 'bends']],
    calc: (s) => {
      const yieldMpa = Math.round(250 + s.bends * 32);
      const ductLeft = Math.max(0, 100 - s.bends * 9);
      const snapped = s.bends >= 11;
      return { yieldMpa, ductLeft, snapped };
    },
    formula: (s, c) => `${s.bends} Bends → Yield Strength ${c.yieldMpa} MPa · Ductility Left = ${c.ductLeft}%`,
    main: (c) => ['Stiff strength', c.yieldMpa, 'MPa'],
    read: (c) => [
      ['Hardened yield stress', `${c.yieldMpa} MPa`],
      ['Wire status', c.snapped ? 'SNAP! Exhausted ductility!' : `${c.ductLeft}% bend reserve left`],
    ],
    idea: (_s, c) =>
      `Why is the SECOND bend on a wire paperclip harder than the first? Cold-bending breeds millions of crystal dislocations that jam against each other—doubling strength to ${c.yieldMpa} MPa until zero flex remains!`,
    goal: G(
      'Cold-work strengthen a soft wire cleanly above 440 MPa yield strength BEFORE snapping it!',
      ['Bend metal carefully between 6 and 10 cycles.', 'Press Flex metal wire.'],
      ['7 to 10 bends pushes yield ≥ 474 MPa without hitting the 11-bend snap!'],
      (_s, c) => c.yieldMpa >= 440 && !c.snapped,
      (s, c) => `Strength=${c.yieldMpa} MPa${c.snapped ? ' (SNAPPED!)' : ''}. Stop neatly at 6–10 bends!`
    ),
    predict: Q('How do blacksmiths restore soft ductility back into brittle work-hardened bronze swords or copper wire?', ['Annealing: heating glowing hot lets tangled crystal grains recrystallize cleanly stress-free!', 'Freezing in oil', 'Hammering harder'], 0, 'Thermal annealing heals dislocation traffic jams!'),
    quiz: [
      Q('Microscopic linear atom-row defects whose gliding makes metals bend instead of shattering are called…', ['Dislocations', 'Electrons', 'Isotopes'], 0, 'Without dislocations, copper would crack brittle like chalk!'),
      Q('Cold-rolling steel sheets makes auto body panels stronger while trimming weight via…', ['Strain / Work Hardening', 'Melting carbon', 'Electroplating'], 0, 'Controlled dislocation tangling!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Yield MPa', value: c.yieldMpa, max: 650, text: `${c.yieldMpa} MPa` },
        { label: 'Ductility Left', value: c.ductLeft, max: 100, text: `${c.ductLeft}%`, col: c.snapped ? '#dc2626' : '#059669' },
      ],
      dialPct: Math.min(1, s.bends / 11),
      dialTitle: c.snapped ? 'SNAPPED! ✕' : 'HARDENED',
      dialText: `${s.bends}/11`,
      step1: `${s.bends} Cold Bends`,
      step2: c.snapped ? 'Brittle Break!' : `${c.yieldMpa} MPa Strong ✓`,
      banner: 'Tangled crystal dislocations make bent wires stronger — until ductility runs out!',
    }),
  }),
  makeExpLab({
    id: 'mat_tempered_glass',
    topic: 'Materials & Engineering',
    lvl: 'Intermediate',
    name: 'Phone Gorilla Glass chemical compression armor',
    blurb: 'Swap tiny surface sodium ions for bulky potassium ions—build invisible compressive armor holding scratches tightly shut!',
    btn: 'Quench armor glass',
    vars: [['compMpa', 'Surface compressive stress', 0, 800, 100, 500, 'MPa']],
    calc: (s) => {
      const dropCm = Math.round(15 + s.compMpa * 0.2);
      return { dropCm };
    },
    formula: (s, c) => `${s.compMpa} MPa Surface Squeeze → Safe Drop Height = ${c.dropCm} cm!`,
    main: (c) => ['Safe drop height', c.dropCm, 'cm'],
    read: (c) => [
      ['Pocket-drop survival', `${c.dropCm} cm onto concrete`],
      ['Shatter physics', c.dropCm >= 150 ? 'Compressive shield intact ✓' : 'Tiny nick snaps sheet!'],
    ],
    idea: (_s, c) =>
      `Glass breaks ONLY from tension pulling microscopic surface nicks open! Ion-exchange baths cram huge Potassium ions into surface pores, clamping cracks squeezed shut with ${c.dropCm} cm drop toughness!`,
    goal: G(
      'Survive a chest-high 160+ cm concrete smartphone drop cleanly without cracking!',
      ['Temper chemical surface compression past 750 MPa.', 'Press Quench armor glass.'],
      ['800 MPa reaches 175 cm safe drop survival!'],
      (_s, c) => c.dropCm >= 160,
      (_s, c) => `Safe drop=${c.dropCm} cm. Temper compression ≥ 800 MPa!`
    ),
    predict: Q('Why do tempered car side-windows shatter into thousands of safe dull pebble cubes instead of giant razor daggers?', ['Pre-stressed internal tension releases uniformly all across the sheet when surface compression is pierced!', 'Car windows use plastic', 'Cold air freezes glass'], 0, 'Same internal compression also makes tiny Rupert Drops bullet-proof at the head!'),
    quiz: [
      Q('Chemical Gorilla Glass strengthens phone displays by swapping small Sodium (Na⁺) surface ions in hot molten salt for giant…', ['Potassium (K⁺) ions!', 'Hydrogen gas', 'Helium'], 0, 'Larger K⁺ wedges the outer layer into massive protective compression!'),
      Q('Why does a microscopic diamond glass-cutter scratch snap thick glass effortlessly?', ['Tensile bending concentrates massive stress right at the razor-sharp scratch tip!', 'Diamonds melt glass', 'Glass shrinks'], 0, 'Surface compression must be overcome BEFORE a scratch can grow!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `Armor Surface: ${s.compMpa} MPa SQUEEZE ←→`,
      midLbl: `Balanced Core Tension`,
      botLbl: `Safe Drop Height: ${c.dropCm} cm`,
      passPct: s.compMpa / 800,
      step1: `Ion-Swap: ${s.compMpa} MPa`,
      step2: `Survives ${c.dropCm} cm Drop ✓`,
      banner: 'Bulky potassium ions squeeze phone glass surfaces shut so concrete scratches can’t open!',
    }),
  }),
  makeExpLab({
    id: 'mat_shape_memory_nitinol',
    topic: 'Materials & Engineering',
    lvl: 'Intermediate',
    name: 'Nitinol shape-memory artery stent snap-back',
    blurb: 'Crush an icy titanium-nickel clip flat—drop it into warm 37 °C body blood and watch crystals snap back to exact saved shape!',
    btn: 'Warm Nitinol stent',
    vars: [['tempC', 'Blood / Water temperature', 5, 55, 5, 37, '°C']],
    calc: (s) => {
      // Austenite transition around ~32°C
      const recPct = s.tempC < 20 ? 5 : s.tempC >= 37 ? 100 : Math.round(((s.tempC - 20) / 17) * 95 + 5);
      return { recPct, open: recPct >= 95 };
    },
    formula: (s, c) => `Warmth ${s.tempC}°C → Crystal Snap Recovery = ${c.recPct}% (${c.open ? 'AUSTENITE OPEN ✓' : 'Twisted Soft Martensite'})`,
    main: (c) => ['Shape recovered', c.recPct, '%'],
    read: (c) => [
      ['Saved shape restored', `${c.recPct}%`],
      ['Crystal phase', c.open ? 'Springy Austenite ✓' : 'Cold bendable Martensite'],
    ],
    idea: (_s, c) =>
      `Nitinol (50% Nickel / 50% Titanium) remembers its high-temperature crystal lattice! Surgeons thread chilled folded stents silently inside tiny catheters until 37 °C blood warmth snaps mesh scaffolds ${c.recPct}% open!`,
    goal: G(
      'Expand a crushed medical Nitinol heart stent cleanly 100% open right inside 37 °C+ body warmth!',
      ['Warm fluid temperature to ≥ 37 °C physiological heat.', 'Press Warm Nitinol stent.'],
      ['≥ 37 °C triggers complete 100% Austenite recovery!'],
      (_s, c) => c.open,
      (s, c) => `Only ${c.recPct}% open at ${s.tempC}°C. Warm past 37 °C!`
    ),
    predict: Q('Wait—is Nitinol spring-back caused by thermal expansion or by a solid-state crystal rearrangement?', ['Reversible solid-state crystal phase switch (cold Martensite twins flipping cleanly back to symmetric Austenite)', 'Air bubbles inside', 'Melting metal'], 0, 'Zero melting — pure atomic lattice memory!'),
    quiz: [
      Q('Where else do we rely on Nitinol’s superelastic snap-back everyday?', ['Bendable indestructible eyeglasses frames and self-adjusting dental braces!', 'Cast iron pans', 'Copper pennies'], 0, 'Superelasticity flexes 8% strain—10× farther than steel—without permanent kinks!'),
      Q('What two elements form Nitinol (discovered at the Naval Ordnance Lab)?', ['Nickel + Titanium (Ni-Ti-NOL)', 'Nitrogen + Tin', 'Iron + Carbon'], 0, 'Near-50/50 atomic mix tunes transition right near human body 37 °C!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Water Temp', value: s.tempC, max: 55, text: `${s.tempC}°C` },
        { label: 'Shape Recovery', value: c.recPct, max: 100, text: `${c.recPct}%`, col: c.open ? '#059669' : '#2563eb' },
      ],
      dialPct: c.recPct / 100,
      dialTitle: 'SHAPE MEMORY',
      dialText: `${c.recPct}%`,
      step1: `${s.tempC}°C Body Heat`,
      step2: c.open ? '100% Restored ✓' : 'Folded Martensite',
      banner: '37 °C body warmth snaps cold Nitinol crystal grids effortlessly back to trained memory shape!',
    }),
  }),
  makeExpLab({
    id: 'mat_galvanic_zinc',
    topic: 'Materials & Engineering',
    lvl: 'Beginner',
    name: 'Sacrificial zinc anode saving steel ships',
    blurb: 'Bolt cheap reactive Zinc blocks directly onto pricey steel hulls—watch zinc corrode away intentionally so iron stays rust-free!',
    btn: 'Immerse boat hull',
    vars: [['zincKg', 'Sacrificial Zinc anode fitted', 0, 20, 2, 10, 'kg']],
    calc: (s) => {
      const safeYears = s.zincKg * 0.45;
      const rustPct = s.zincKg > 0 ? 1 : 85;
      return { safeYears, rustPct };
    },
    formula: (s, c) => `${s.zincKg} kg Zinc Anode → Steel Protected ${f(c.safeYears, 1)} yrs (Hull Rust ${c.rustPct}%!)`,
    main: (c) => ['Hull protection', c.safeYears, 'yrs'],
    read: (c) => [
      ['Rust-free ship warranty', `${f(c.safeYears, 1)} years`],
      ['Iron hull rust risk', `${c.rustPct}% (${c.rustPct < 5 ? 'Cathodic protected ✓' : 'CORRODING FAST!'})`],
    ],
    idea: (_s, c) =>
      `In salty ocean electrolytes, Zinc donates electrons WAY more eagerly than Iron! Bolting cheap Zinc sacrificial anodes turns the steel hull into a protected cathode—staying rust-free for ${f(c.safeYears, 1)} years!`,
    goal: G(
      'Shield an offshore steel pier or boat hull cleanly from seawater rust for at least 7.0 years!',
      ['Bolt at least 16 kg of fresh sacrificial Zinc anodes onto the hull.', 'Press Immerse boat hull.'],
      ['16 kg × 0.45 = 7.2 years cathodic protection!'],
      (_s, c) => c.safeYears >= 7.0,
      (_s, c) => `Protected ${f(c.safeYears, 1)} yrs. Add ≥ 16 kg sacrificial Zinc!`
    ),
    predict: Q('Wait—what catastrophic disaster happens if you accidentally bolt a NOBLE Copper or Bronze plate onto an Iron hull in seawater instead of Zinc?', ['Copper is LESS reactive than iron, turning the iron hull itself into the sacrificial anode and rusting holes 5× faster!', 'Copper floats away', 'Water freezes'], 0, 'NEVER pair noble metals below active structural iron in salt water!'),
    quiz: [
      Q('Where inside your house sits a hidden sacrificial Magnesium/Zinc anode rod saving you $1,500?', ['Inside your water heater tank (replace every ~4 yrs so the steel tank doesn’t leak!)', 'Inside your fridge', 'Behind TVs'], 0, 'Water heaters rely universally on cathodic sacrifice!'),
      Q('Zinc-coated "Galvanized Steel" fences keep protecting against rust even AFTER scratches because…', ['Exposed Zinc still sacrifices electrons protecting nearby scratched iron edges!', 'Paint seals it', 'Rust heats zinc'], 0, 'Active galvanic battery protection!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: `Zinc ${s.zincKg}kg`,
      loadLbl: 'Steel Safe ✓',
      flowSpeed: s.zincKg > 0 ? 0.25 : 0.04,
      dotCount: Math.max(4, s.zincKg),
      col: s.zincKg > 0 ? '#059669' : '#dc2626',
      gaugePct: Math.min(1, c.safeYears / 9),
      step1: `Sacrificial Zinc: ${s.zincKg} kg`,
      step2: `${f(c.safeYears, 1)} Yrs Safe ✓`,
      banner: 'More reactive Zinc donates electrons continually so iron ship hulls stay rust-free!',
    }),
  }),
  makeExpLab({
    id: 'mat_aerogel_insul',
    topic: 'Materials & Engineering',
    lvl: 'Intermediate',
    name: 'Silica Aerogel 99% trapped-air superinsulator',
    blurb: 'Hold a blowtorch beneath 1 cm of ghostly blue Aerogel—its maze of nanoscale pores traps dead air shielding fragile flowers!',
    btn: 'Test aerogel torch',
    vars: [['thickMm', 'Aerogel blanket thickness', 2, 25, 3, 14, 'mm']],
    calc: (s) => {
      // Aerogel k ~ 0.014 W/mK (half still air!)
      const topC = Math.max(25, Math.round(650 * Math.exp(-s.thickMm / 5.5)));
      const weightG = f(s.thickMm * 0.2, 1);
      return { topC, weightNum: Number(weightG) };
    },
    formula: (s, c) => `${s.thickMm} mm Aerogel (650°C Torch Below) → Top = ${c.topC}°C (Weighs ${c.weightNum} g!)`,
    main: (c) => ['Top surface temp', c.topC, '°C'],
    read: (c) => [
      ['Protected top temp', `${c.topC} °C`],
      ['Featherweight mass', `${c.weightNum} g (99% empty air!)`],
    ],
    idea: (_s, c) =>
      `Ordinary air conducts heat weakly yet swirls via convection! Aerogel freezes air molecules inside 20 nm glass cages ("Knudsen effect")—holding a 650 °C torch back to just ${c.topC} °C across a featherweight sliver!`,
    goal: G(
      'Shield delicate petals cleanly below 45 °C directly over a blazing 650 °C Mars-rover flame!',
      ['Pack at least 17 mm of nanoporous Aerogel insulation.', 'Press Test aerogel torch.'],
      ['17 mm drops top temperature safely to 30 °C!'],
      (_s, c) => c.topC <= 45,
      (_s, c) => `Top hit ${c.topC}°C! Increase Aerogel thickness ≥ 17 mm!`
    ),
    predict: Q('How can Aerogel insulate EVEN BETTER than completely still motionless air?', ['Its 20-nanometer pores are smaller than an air molecule’s mean free path (~70 nm), stopping air-to-air heat bumps cleanly!', 'Glass cools space', 'Blue light chills heat'], 0, 'Knudsen nano-confinement blocks gas thermal conductivity!'),
    quiz: [
      Q('Around 98–99.8% of a block of NASA Aerogel ("Frozen Smoke") volume consists of…', ['Open air / vacuum pores!', 'Solid lead', 'Liquid water'], 0, 'Lightest solid engineering materials ever made!'),
      Q('NASA’s Stardust spacecraft famously used ghostly Aerogel tennis-racket trays to…', ['Softly catch hyper-velocity comet dust grains intact without vaporizing them!', 'Cool engines', 'Store batteries'], 0, 'Braking 6 km/s comet particles gently into porous traps!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `Flower Top: ${c.topC} °C (${c.topC <= 45 ? 'Fresh ✓' : 'Wilting!'})`,
      midLbl: `${s.thickMm} mm Aerogel (99% Nano-Pores)`,
      botLbl: `650 °C Blowtorch Flame 🔥`,
      passPct: Math.min(1, c.topC / 400),
      step1: `${s.thickMm} mm Aerogel`,
      step2: `Top Only ${c.topC}°C ✓`,
      banner: '20 nm glass pores trap air molecules completely, blocking fierce 650 °C blowtorch heat!',
    }),
  }),
  makeExpLab({
    id: 'mat_piezo_buzz_sensor',
    topic: 'Materials & Engineering',
    lvl: 'Intermediate',
    name: 'Piezoelectric crystal spark & quartz watch tick',
    blurb: 'Squeeze asymmetric quartz or ceramic PZT crystals—watch mechanical crunch generate high-voltage barbecue igniter sparks!',
    btn: 'Strike piezo crystal',
    vars: [['forceN', 'Hammer squeeze force', 20, 200, 20, 120, 'N']],
    calc: (s) => {
      const kv = s.forceN * 0.08;
      return { kv, sparksAir: kv >= 9.0 };
    },
    formula: (s, c) => `${s.forceN} N Squeeze → Piezo Surge = ${f(c.kv, 1)} kV (${c.sparksAir ? 'AIR SPARK JUMP! ⚡' : 'No arc yet'})`,
    main: (c) => ['Crystal voltage', c.kv, 'kV'],
    read: (c) => [
      ['Generated spike', `${f(c.kv, 1)} kV`],
      ['Air gap ignition', c.sparksAir ? '3 mm Air Gap Spark! ✓' : 'Below 9 kV breakdown'],
    ],
    idea: (_s, c) =>
      `Asymmetric crystals separate internal +/− charge centers whenever squeezed, firing ${f(c.kv, 1)} kV sparks cleanly WITHOUT any battery! In reverse, applying electricity vibrates quartz watches precisely 32,768 times/sec!`,
    goal: G(
      'Snap a real clean ≥ 10.0 kV barbecue-lighter spark across a 3 mm air gap purely from mechanical squeeze!',
      ['Apply ≥ 130 N crisp spring-hammer strike.', 'Press Strike piezo crystal.'],
      ['140 N × 0.08 = 11.2 kV air spark!'],
      (_s, c) => c.kv >= 10.0,
      (_s, c) => `Only ${f(c.kv, 1)} kV. Strike harder ≥ 130 N!`
    ),
    predict: Q('Why does a $5 quartz wristwatch hold accurate seconds better than $2,000 mechanical gears?', ['Battery pulses make a tiny quartz tuning fork vibrate steadily at 32,768 Hz via the reverse piezoelectric effect!', 'Quartz glows warm', 'Magnets drive hands'], 0, '2¹⁵ = 32,768 divides down cleanly with 15 binary flip-flops to 1.000 Hz!'),
    quiz: [
      Q('Where else inside everyday smartphones/medical ultrasound probes do piezoelectric ceramics shine?', ['Firing & listening to megahertz acoustic ultrasound waves cleanly inside tissues!', 'Storing photos', 'Driving Wi-Fi'], 0, 'Two-way speaker + microphone transducer in one crystal!'),
      Q('Wait—does squeezing a tiny quartz crystal produce tiny energy, or infinite free power?', ['Strict mechanical-to-electrical conversion (work pushed in minus tiny heat = electrical spark energy out!)', 'Infinite energy', 'Heat only'], 0, 'Conserves energy strictly: F × Δx → ½CV²!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: `${s.forceN} N Strike`,
      loadLbl: `${f(c.kv, 1)} kV ⚡`,
      flowSpeed: 0.12 + (c.kv / 16) * 0.25,
      dotCount: Math.round(s.forceN / 15),
      gaugePct: Math.min(1, c.kv / 16),
      step1: `Squeeze: ${s.forceN} N`,
      step2: `${f(c.kv, 1)} kV Spark`,
      banner: 'Asymmetric crystal lattices turn mechanical hammer squeezes cleanly into kV sparks!',
    }),
  }),
  makeExpLab({
    id: 'mat_concrete_rebar',
    topic: 'Materials & Engineering',
    lvl: 'Beginner',
    name: 'Steel rebar curing concrete’s weak tension flaw',
    blurb: 'Concrete crushes rock-hard like granite yet cracks easily when stretched! Lay steel rebar down the bottom belly to 10× load capacity!',
    btn: 'Load concrete bridge',
    vars: [['rebar', 'Bottom steel rebar? (0=Plain Concrete, 1=Reinforced)', 0, 1, 1, 1, '']],
    calc: (s) => {
      const safeTons = s.rebar ? 48 : 5;
      return { safeTons };
    },
    formula: (_s, c) => `${c.safeTons >= 40 ? 'Reinforced Steel+Concrete ✓' : 'Plain Unreinforced!'} → Safe Deck Load = ${c.safeTons} Tons`,
    main: (c) => ['Bridge truck max', c.safeTons, 'tons'],
    read: (c) => [
      ['Max truck crossing', `${c.safeTons} tons`],
      ['Internal balance', c.safeTons >= 40 ? 'Concrete top squeezes / Steel bottom pulls ✓' : 'Bottom tension cracks snap!'],
    ],
    idea: (_s, c) =>
      `Every bending bridge squashes its top surface and STRETCHES its bottom! Concrete handles huge compression (10× stronger than pull!) while steel rebar grips tension—teaming up cleanly for ${c.safeTons} tons!`,
    goal: G(
      'Safely carry a loaded 45-ton semi-truck across a concrete highway bridge deck without underside cracks!',
      ['Embed tensile steel rebar along the bottom beam zone (1).', 'Press Load concrete bridge.'],
      ['Set Rebar = 1 → 48 tons capacity!'],
      (_s, c) => c.safeTons >= 45,
      (_s, c) => `Plain deck snaps at ${c.safeTons} tons! Embed bottom steel rebar (1)!`
    ),
    predict: Q('Why do concrete beams & steel rebar pair SO cleanly without tearing apart as summers hit +40 °C and winters drop −20 °C?', ['Both concrete AND carbon steel expand & shrink at nearly identical thermal rates (α ≈ 12 ppm/°C)!', 'Steel melts cool', 'Concrete glides sideways'], 0, 'Miracle engineering compatibility: matched thermal expansion + alkaline rust shielding!'),
    quiz: [
      Q('Where inside a horizontal highway bridge beam does steel rebar work HARDEST?', ['Near the BOTTOM tension face where downward truck weight tries stretching cracks open!', 'Only in the middle axis', 'Strictly hanging outside'], 0, 'Top pushes into compression; bottom pulls into tension!'),
      Q('Ancient Roman Pantheon stood 1,900 years WITHOUT steel rebar because its dome acts strictly in…', ['Pure stone/concrete COMPRESSION arches!', 'Pure tension hanging', 'Plastic glue'], 0, 'Arches & domes avoid tensile stretching!'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: 'Top Compression',
      rightLbl: s.rebar ? 'Bottom Rebar' : 'Plain Concrete',
      leftVal: 48,
      rightVal: c.safeTons,
      unit: 't',
      tiltDeg: s.rebar ? 0 : 16,
      step1: s.rebar ? 'Concrete + Steel Rebar' : 'Plain Unreinforced',
      step2: `${c.safeTons} Tons Safe`,
      banner: 'Concrete crushes mountains; steel rebar catches tension cracks — unbeatable team!',
    }),
  }),
  makeExpLab({
    id: 'mat_superalloy_creep',
    topic: 'Materials & Engineering',
    lvl: 'Intermediate',
    name: 'Jet-engine single-crystal blade creep guard',
    blurb: 'Spin turbine blades red-hot at 1,150 °C—eliminate grain boundaries by casting blades from ONE seamless Nickel crystal!',
    btn: 'Spin jet turbine',
    vars: [['singleCrys', 'Crystal casting (0=Polycrystal, 1=Single Crystal)', 0, 1, 1, 1, '']],
    calc: (s) => {
      const lifeHrs = s.singleCrys ? 25000 : 1800;
      const maxTempC = s.singleCrys ? 1150 : 880;
      return { lifeHrs, maxTempC };
    },
    formula: (s, c) => `${s.singleCrys ? 'Single Crystal ✓' : 'Grain Boundaries'} → Survives ${c.maxTempC}°C for ${fm(c.lifeHrs)} hrs!`,
    main: (c) => ['Blade creep life', c.lifeHrs, 'hrs'],
    read: (c) => [
      ['Safe service hours', `${fm(c.lifeHrs)} flight hrs`],
      ['Max firing temp', `${c.maxTempC} °C (Hotter = Higher jet efficiency!)`],
    ],
    idea: (_s, c) =>
      `Red-hot jet blades pull 10 tons of centrifugal force at 1,100 °C—normal grain boundaries slowly slide apart like taffy ("Creep")! Growing each blade as ONE uninterrupted superalloy crystal lasts ${fm(c.lifeHrs)} hours!`,
    goal: G(
      'Run ultra-efficient 1,150 °C jet turbine blades cleanly past 20,000 flight hours without creep stretch!',
      ['Grow blades as seamless Single Crystal castings (1).', 'Press Spin jet turbine.'],
      ['Set Casting = 1!'],
      (_s, c) => c.lifeHrs >= 20000,
      (_s, c) => `Polycrystal creeps out in ${fm(c.lifeHrs)} hrs! Switch to Single Crystal (1)!`
    ),
    predict: Q('Why do modern jet engines actually run turbine gases HOTTER than the melting point of the Nickel blades themselves?!', ['Hollow internal micro-channels blow compressed cool air out tiny laser holes wrapping blades in a cool air film!', 'Blades turn to stone', 'Oil covers blades'], 0, 'Single-crystal superalloys + thermal barrier ceramics + film cooling!'),
    quiz: [
      Q('Removing microscopic grain boundaries eliminates "Creep" failure because…', ['Hot atoms slide and diffuse fastest specifically along messy crystal grain seams under tension', 'Grains freeze air', 'Edges absorb light'], 0, 'No grain seams = ~14× higher high-temp creep resistance!'),
      Q('Running turbine firing temperatures hotter lifts jet engine fuel efficiency directly by…', ['Carnot thermodynamic efficiency (higher T_hot extracts more shaft thrust per fuel drop!)', 'Melting fuel', 'Lighter wings'], 0, 'Every +50 °C turbine tolerance cuts airline CO₂ noticeably!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'spin',
      angleRad: 0.5,
      radiusPct: 0.8,
      speedScale: 2.0,
      emoji: '✈️',
      centerLabel: `${fm(c.lifeHrs)} hrs @ ${c.maxTempC}°C`,
      step1: s.singleCrys ? '1 Seamless Crystal ✓' : 'Many Grain Seams',
      step2: `${fm(c.lifeHrs)} Flight Hrs`,
      banner: 'Zero grain boundaries stop red-hot turbine blades from slowly stretching like taffy!',
    }),
  }),
  makeExpLab({
    id: 'mat_3dprint_infill',
    topic: 'Materials & Engineering',
    lvl: 'Beginner',
    name: '3D print gyroid infill strength vs weight',
    blurb: 'Stop printing heavy 100% solid plastic bricks! Use 25% smart hollow honeycomb infill for 85% strength at 1/3rd filament!',
    btn: 'Slice 3D print',
    vars: [['infill', 'Internal lattice infill %', 10, 100, 10, 30, '%']],
    calc: (s) => {
      // Perimeters carry most bending load; infill boosts steeply then plateaus!
      const strengthPct = Math.round(Math.min(100, 52 + Math.pow(s.infill / 100, 0.45) * 48));
      const grams = Math.round(12 + s.infill * 0.48);
      return { strengthPct, grams };
    },
    formula: (s, c) => `${s.infill}% Infill → ${c.strengthPct}% Strength at only ${c.grams} g (${f(c.strengthPct / c.grams, 2)} strength/gram!)`,
    main: (c) => ['Part strength', c.strengthPct, '%'],
    read: (c) => [
      ['Bending strength kept', `${c.strengthPct}%`],
      ['Plastic mass & print time', `${c.grams} g`],
    ],
    idea: (_s, c) =>
      `Solid 100% 3D prints waste hours of filament! Outer shells bear most bending stress while a lean honeycomb/gyroid core keeps ${c.strengthPct}% strength cleanly at just ${c.grams} grams!`,
    goal: G(
      'Print a smart drone arm retaining ≥ 80% structural strength while keeping part weight ultra-light ≤ 28 g!',
      ['Set internal gyroid infill cleanly to 30%.', 'Press Slice 3D print.'],
      ['30% infill gives 80% strength at only 26 g!'],
      (_s, c) => c.strengthPct >= 80 && c.grams <= 28,
      (s, c) => `Infill ${s.infill}%: Strength=${c.strengthPct}%, Mass=${c.grams} g. Aim 30%!`
    ),
    predict: Q('If a 3D-printed drone bracket snaps cleanly under tension, what usually adds MORE strength per extra gram than cranking infill from 30% to 90%?', ['Adding 1–2 extra outer Wall Perimeters (since outer skins sit farthest from bending center!)', 'Printing colder', 'Using white color'], 0, 'Outer perimeter walls dominate bending stiffness like hollow beams!'),
    quiz: [
      Q('3D-printed parts snap EASIEST along which direction?', ['Pulling upward PERPENDICULAR to flat horizontal layer lines (delamination!)', 'Along continuous melted lines', 'Diagonal X-Y'], 0, 'Orient critical bolts/brackets sideways so stress runs along fibers, not across seams!'),
      Q('What makes Gyroid infill mathematically loved by engineers?', ['Continuous curved minimal surface distributing isotropic 3D support cleanly with zero trapped pockets', 'Only circles fit squares', 'Saves electricity'], 0, 'Also prints quickly with smooth continuous nozzle paths!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Strength Kept %', value: c.strengthPct, max: 100, text: `${c.strengthPct}%`, col: '#059669' },
        { label: 'Filament Grams', value: c.grams, max: 65, text: `${c.grams} g`, col: '#2563eb' },
      ],
      dialPct: c.strengthPct / 100,
      dialTitle: '3D EFFICIENCY',
      dialText: `${s.infill}%`,
      step1: `${s.infill}% Gyroid Infill`,
      step2: `${c.strengthPct}% Strong · ${c.grams}g`,
      banner: 'Smart 20–30% lattice infills keep 80% bending strength at less than half solid weight!',
    }),
  }),
  makeExpLab({
    id: 'mat_waterproof_lotus',
    topic: 'Materials & Engineering',
    lvl: 'Beginner',
    name: 'Lotus-leaf nano-bumps & superhydrophobic drops',
    blurb: 'Etch microscopic wax pillars beneath rain droplets—boost water contact angle past 150° so mud beads up and rolls off clean!',
    btn: 'Drop rain droplet',
    vars: [['roughness', 'Micro-pillar surface coating', 0, 100, 10, 90, '%']],
    calc: (s) => {
      const contactDeg = Math.round(65 + s.roughness * 0.92);
      const rollsClean = contactDeg >= 150;
      return { contactDeg, rollsClean };
    },
    formula: (_s, c) => `Contact Angle = ${c.contactDeg}° (${c.rollsClean ? 'SUPERHYDROPHOBIC PEARLS! ✓' : 'Wetting smear'})`,
    main: (c) => ['Contact angle θ', c.contactDeg, '°'],
    read: (c) => [
      ['Water droplet contact angle', `${c.contactDeg}°`],
      ['Self-cleaning lotus state', c.rollsClean ? 'Beads roll dust away! ✓' : 'Spreads soggy on surface'],
    ],
    idea: (_s, c) =>
      `Lotus leaves aren’t smooth—under an electron microscope they’re forests of waxy nano-bumps! Trapped air cushions push water contact angles past 150° (${c.contactDeg}°), sweeping dirt cleanly off windshields & solar panels!`,
    goal: G(
      'Engineer a true Superhydrophobic self-cleaning solar coating pushing droplet contact angle ≥ 150°!',
      ['Grow waxy micro-nano pillar texture ≥ 95%.', 'Press Drop rain droplet.'],
      ['95–100% texture hits 152°–157°!'],
      (_s, c) => c.rollsClean,
      (_s, c) => `Angle=${c.contactDeg}°. Boost nano-pillar texture ≥ 95%!`
    ),
    predict: Q('Why does water roll cleanly in round marble pearls off a Lotus leaf instead of sticking flat?', ['Tiny waxy nano-pillars suspend droplets atop trapped air pockets (Cassie-Baxter state), minimizing contact area!', 'Leaves repel gravity', 'Wax warms rain'], 0, 'Biomimicry inspiring waterproof fabrics & self-cleaning glass!'),
    quiz: [
      Q('Surfaces with water contact angles ABOVE 150° are classified as…', ['Superhydrophobic (Water-fearing!)', 'Hydrophilic', 'Dissolving'], 0, '<90° = Hydrophilic spreading; >150° = Rolling spheres!'),
      Q('Why do droplets carry away loose soot & dust cleanly when rolling off lotus surfaces?', ['Dust sticks tighter to passing water drops than to slippery nano-pillar tips!', 'Dust evaporates', 'Wind blows upward'], 0, 'Effortless zero-soap self-cleaning!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: Math.max(10, 75 - s.roughness * 0.6),
      outDeg: 20,
      transmitPct: c.rollsClean ? 95 : 40,
      mediumLbl: `θ = ${c.contactDeg}°`,
      step1: `Nano-Pillars: ${s.roughness}%`,
      step2: c.rollsClean ? '150°+ Rolls Clean ✓' : 'Flat Wetting',
      banner: 'Nano-wax pillars cushion rain on trapped air so drops bead above 150° and sweep dirt away!',
    }),
  }),
  makeExpLab({
    id: 'mat_thermal_shock_pyrex',
    topic: 'Materials & Engineering',
    lvl: 'Intermediate',
    name: 'Pyrex vs soda glass thermal shock shatter',
    blurb: 'Pour boiling soup onto frozen glass—compare low-expansion Borosilicate (Pyrex) vs shattering ordinary window glass!',
    btn: 'Pour boiling shock',
    vars: [
      ['alphaPpm', 'Glass expansion α (3.3=Pyrex, 9.0=Ordinary)', 3.3, 9.3, 1.5, 3.3, 'ppm'],
      ['deltaT', 'Sudden temp jump ΔT', 40, 180, 20, 120, '°C'],
    ],
    calc: (s) => {
      // Thermal stress ~ E * alpha * deltaT
      const stressMpa = 0.07 * s.alphaPpm * s.deltaT;
      const cracked = stressMpa > 55;
      return { stressMpa, cracked };
    },
    formula: (_s, c) => `Thermal Stress = ${f(c.stressMpa, 1)} MPa (${c.cracked ? 'SHATTERED CRACK! 💥' : 'Safe Lab Beaker ✓'})`,
    main: (c) => ['Shock stress', c.stressMpa, 'MPa'],
    read: (c) => [
      ['Peak internal crack pull', `${f(c.stressMpa, 1)} MPa (Limit ~55)`],
      ['Glass survival', c.cracked ? 'SHATTERED FROM EXPANSION! ✕' : 'Survived cleanly ✓'],
    ],
    idea: (_s, c) =>
      `Pouring hot water expands inner glass BEFORE outer walls warm—tearing weak glass apart! Boron shrinks thermal expansion 3× down to 3.3 ppm/°C (${f(c.stressMpa, 1)} MPa), letting Pyrex jump freezer-to-oven safely!`,
    goal: G(
      'Survive an extreme 180 °C freezer-to-boiling-oil culinary shock cleanly below 50 MPa crack stress!',
      ['Test extreme ΔT = 180 °C shock.', 'Use low-expansion Borosilicate Pyrex glass (3.3 ppm).', 'Press Pour boiling shock.'],
      ['3.3 ppm × 180 °C creates only 41.6 MPa (< 55 limit)!'],
      (s, c) => s.deltaT >= 180 && !c.cracked,
      (_s, c) => `Stress=${f(c.stressMpa, 1)} MPa. Test 180°C jump with 3.3 ppm Borosilicate Pyrex!`
    ),
    predict: Q('Why don’t thick regular glass Mason jars survive baking straight on stove burners like thin Pyrex laboratory beakers?', ['Thick regular soda glass expands 3× harder AND conducts heat poorly, building huge ΔT cracks across wall thickness!', 'Beakers have steel inside', 'Thin air chills jars'], 0, 'Low thermal expansion α + thinner walls slash internal differential strain!'),
    quiz: [
      Q('Zero-expansion Astro-mirrors (Zerodur / ULE) use negative-expansion ceramic phases so giant telescopes…', ['Never warp parabolic star focus even across cold freezing mountain nights!', 'Reflect X-rays', 'Weigh 1 kg'], 0, 'α ≈ 0.02 ppm/°C dimensional stability!'),
      Q('What ingredient turns ordinary high-expansion soda glass into heat-shock-proof Pyrex?', ['Boron trioxide (Borosilicate glass)', 'Lead powder', 'Table salt'], 0, 'Standard across every chemistry lab & kitchen casserole!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Thermal Jump ΔT', value: s.deltaT, max: 180, text: `${s.deltaT}°C` },
        { label: 'Shock Stress', value: Math.min(120, c.stressMpa), max: 120, text: `${f(c.stressMpa, 1)} MPa`, col: c.cracked ? '#dc2626' : '#059669' },
      ],
      dialPct: Math.min(1, c.stressMpa / 80),
      dialTitle: c.cracked ? 'SHATTERED ✕' : 'SURVIVED ✓',
      dialText: `${f(c.stressMpa, 0)}MPa`,
      step1: `α=${f(s.alphaPpm, 1)} ppm · ΔT=${s.deltaT}°C`,
      step2: c.cracked ? 'Thermal Crack! 💥' : 'Intact Beaker ✓',
      banner: 'Low thermal-expansion Borosilicate glass refuses to rip itself apart under sudden heat!',
    }),
  }),
];
