import type { SimDef } from '../types/sim';
import { G, Q } from '../utils/simLogic';
import { makeExpLab, f } from './expLabFactory';

export const SIMS_EXPAND_13: SimDef[] = [
  // ==================== NUCLEAR & PARTICLE PHYSICS (+14 → 20) ====================
  makeExpLab({
    id: 'nuc_halflife_c14',
    topic: 'Nuclear & Particle Physics',
    lvl: 'Beginner',
    name: 'Carbon-14 fossil radiometric dating',
    blurb: 'Every 5,730 years, half of radioactive Carbon-14 inside ancient wood decays away—turning atomic clocks into ancient history calendars!',
    btn: 'Date fossil bone',
    vars: [['c14Pct', 'Remaining Carbon-14 fraction', 3, 100, 3, 25, '%']],
    calc: (s) => {
      const halfLives = Math.log2(100 / s.c14Pct);
      const ageYrs = Math.round(halfLives * 5730);
      return { ageYrs, halfLives: Number(f(halfLives, 2)) };
    },
    formula: (_s, c) => `${c.halfLives} Half-Lives × 5,730 yrs → Sample Age = ${c.ageYrs.toLocaleString()} yrs`,
    main: (c) => ['Radiocarbon age', c.ageYrs, 'yrs'],
    read: (c) => [
      ['Elapsed Carbon-14 half-lives', `${c.halfLives} t₁/₂`],
      ['Calculated fossil age', `${c.ageYrs.toLocaleString()} years old`],
    ],
    idea: (_s, c) =>
      `Living trees constantly absorb cosmic Carbon-14 alongside normal C-12! The moment a tree dies, C-14 ticks downward exponentially every 5,730 years—pinpointing this sample cleanly to ${c.ageYrs.toLocaleString()} years!`,
    goal: G(
      'Date an ancient Mammoths-era campfire charcoal piece precisely to ~11,460 years old (2 exact half-lives)!',
      ['Select remaining Carbon-14 around 25%.', 'Press Date fossil bone.'],
      ['25% remaining = exactly 2.00 half-lives = 11,460 years!'],
      (s, c) => s.c14Pct >= 22 && s.c14Pct <= 28 && c.ageYrs >= 10500 && c.ageYrs <= 12500,
      (_s, c) => `Age=${c.ageYrs} yrs. Tune remaining C-14 right near 25%!`
    ),
    predict: Q('If 25% of original Carbon-14 remains after 11,460 years, how much stays after ANOTHER 5,730 years?', ['12.5% (always cuts remaining amount cleanly in half every 5,730 years!)', '0% completely gone', '20%'], 0, 'Exponential half-life decay never reaches zero linearly!'),
    quiz: [
      Q('Why CAN’T Carbon-14 measure the age of a 68-million-year-old T. rex dinosaur bone?', ['After ~50,000 years (<10 half-lives), undetectable zero traces of C-14 remain—geologists switch to Uranium-Lead billion-year clocks!', 'Dinosaurs ate zero plants', 'Rocks block decay'], 0, 'Uranium-238 (4.5 billion-year half-life) dates Earth rocks and dinosaur ash beds cleanly!'),
      Q('Can boiling, freezing, or crushing radioactive Carbon-14 speed up its half-life tick?', ['Zero effect! Nuclear decay stays locked deep inside the shielded nucleus, totally blind to room chemistry or heat!', 'Heat doubles decay', 'Freezing pauses atoms'], 0, 'That rock-solid chemical immunity makes atomic radiometric clocks trustworthy worldwide!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 3,
      xMax: 100,
      yMin: 0,
      yMax: 30000,
      xLabel: 'C-14 Left %',
      yLabel: 'Age (yrs)',
      fn: (x) => Math.log2(100 / x) * 5730,
      curX: s.c14Pct,
      curLabel: `${c.ageYrs} y`,
      targetY: 11460,
      targetLabel: '2 Half-Lives',
      col: '#9333ea',
      step1: `${s.c14Pct}% C-14 Left`,
      step2: `${c.ageYrs.toLocaleString()} yrs`,
      banner: 'Every 5,730-year half-life splits remaining Carbon-14 cleanly in half, dating ancient artifacts!',
    }),
  }),
  makeExpLab({
    id: 'nuc_control_rods',
    topic: 'Nuclear & Particle Physics',
    lvl: 'Intermediate',
    name: 'Boron reactor control-rod neutron soak',
    blurb: 'Slide neutron-hungry Boron/Cadmium rods inside a reactor core—pin k_eff right at 1.000 steady power without runaway spikes!',
    btn: 'Position control rods',
    vars: [['rodInPct', 'Control rod insertion depth', 0, 100, 5, 50, '%']],
    calc: (s) => {
      const kEff = f(1.22 - (s.rodInPct / 100) * 0.44, 3);
      const state = Number(kEff) > 1.01 ? 'SUPERCRITICAL! Power climbing' : Number(kEff) >= 0.99 ? 'CRITICAL STEADY 1.000 ✓' : 'Subcritical — shutting down';
      return { kNum: Number(kEff), state, steady: Number(kEff) >= 0.99 && Number(kEff) <= 1.01 };
    },
    formula: (s, c) => `${s.rodInPct}% Boron Absorbed → Multiplication k_eff = ${c.kNum} (${c.state})`,
    main: (c) => ['Neutron factor k_eff', c.kNum, 'k'],
    read: (c) => [
      ['Core neutron factor k_eff', `${c.kNum}`],
      ['Reactor power state', c.state],
    ],
    idea: (_s, c) =>
      `Each uranium split releases ~2.4 fast neutrons! To hold gigawatt turbines hum-steady all winter, Boron rods soak up exact surplus neutrons so k_eff locks squarely on ${c.kNum} (1 survivor per fission)!`,
    goal: G(
      'Lock the nuclear power reactor smoothly at exact critical steady power (0.990 ≤ k_eff ≤ 1.010)!',
      ['Position Boron control rods precisely to 50% insertion.', 'Press Position control rods.'],
      ['50% insertion locks k_eff cleanly at 1.000!'],
      (_s, c) => c.steady,
      (_s, c) => `k_eff=${c.kNum} (${c.state}). Set rod depth right onto 50%!`
    ),
    predict: Q('Wait—in nuclear engineering, what does "CRITICALITY (k_eff = 1.00)" actually mean inside a power plant?', ['Steady constant peaceful power—every fission causes exactly ONE new fission!', 'Exploding meltdowns', 'Total shutdown'], 0, 'Steady critical = safe constant electricity; supercritical (k > 1) rises power!'),
    quiz: [
      Q('Emergency reactor SCRAM systems drop Boron rods straight down using gravity/springs because…', ['Even during total grid blackouts, falling absorber rods quench k_eff well below 1.0 within 2 seconds!', 'Boron cools steam directly', 'Gravity speeds uranium'], 0, 'Passive fail-safe physics beats relying on wall electricity!'),
      Q('Why do delayed neutrons emitted ~10 seconds later make nuclear reactors humanly controllable?', ['Wait seconds let mechanical control motors glide smoothly instead of exploding in microseconds!', 'Delayed neutrons weigh more', 'They glow blue'], 0, 'Without ~0.65% delayed neutrons, reactors could never steer mechanically!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `Rods ${s.rodInPct}% In`,
      midLbl: `Core k=${c.kNum}`,
      botLbl: 'Turbine Steam',
      passPct: Math.max(0.08, Math.min(0.95, 1.15 - s.rodInPct / 100)),
      colTop: '#334155',
      colMid: c.steady ? '#059669' : c.kNum > 1.01 ? '#dc2626' : '#0284c7',
      colBot: '#eab308',
      step1: `Boron ${s.rodInPct}%`,
      step2: c.steady ? 'k = 1.000 Steady ✓' : c.kNum > 1 ? 'Rising k > 1!' : 'Cooling k < 1',
      banner: 'Boron control rods soak up spare fission neutrons, locking nuclear electricity flat and steady!',
    }),
  }),
  makeExpLab({
    id: 'nuc_lorentz_bend',
    topic: 'Nuclear & Particle Physics',
    lvl: 'Intermediate',
    name: 'Particle collider magnetic dipole bend',
    blurb: 'Steer near-light-speed protons around CERN’s 27 km ring using superconducting magnets—higher energy demands fierce Tesla squeeze!',
    btn: 'Pulse collider magnets',
    vars: [['tesla', 'Superconducting dipole field B', 1.0, 10.0, 0.5, 5.0, 'T'], ['energyTeV', 'Beam momentum energy', 1, 8, 1, 4, 'TeV']],
    calc: (s) => {
      const needTesla = f(s.energyTeV * 1.18, 2);
      const ringHeld = s.tesla >= Number(needTesla);
      const radiusKm = f((s.energyTeV * 3.33) / s.tesla, 2);
      return { needNum: Number(needTesla), ringHeld, radiusNum: Number(radiusKm) };
    },
    formula: (s, c) => `p = 0.3·B·R → ${s.energyTeV} TeV @ ${f(s.tesla, 1)} T needs R ≈ ${c.radiusNum} km (Min B=${c.needNum} T)`,
    main: (c) => ['Minimum orbit radius', c.radiusNum, 'km'],
    read: (c) => [
      ['Required bending radius', `${c.radiusNum} km`],
      ['27 km LHC ring fit', c.ringHeld ? 'Beam locked cleanly inside tunnel ✓' : `Needs ≥ ${c.needNum} T or bursts tunnel!`],
    ],
    idea: (_s, c) =>
      `High-momentum relativistic protons resist curving brutally! CERN cooled 1,232 niobium-titanium magnets to 1.9 K (−271 °C) hitting 8.3 Tesla just to bend 7 TeV beams cleanly inside ${c.radiusNum} km!`,
    goal: G(
      'Keep a roaring 7 TeV LHC proton beam safely bent inside CERN’s tunnel (require B ≥ needTesla)!',
      ['Crank proton beam to ≥ 7 TeV AND drive superconducting dipole field ≥ 8.5 T.', 'Press Pulse collider magnets.'],
      ['7 TeV @ 8.5 T cleanly bends beam within ring margin!'],
      (s, c) => s.energyTeV >= 7 && c.ringHeld,
      (s, c) => s.energyTeV < 7 ? 'Set beam energy ≥ 7 TeV first!' : `Beam escaping tunnel! Push magnets ≥ ${c.needNum} T!`
    ),
    predict: Q('Why does CERN chill LHC dipole magnets colder than outer space (1.9 K using liquid helium)?', ['Superconductivity drops copper-coil electrical resistance cleanly to ZERO so 11,850 Amps flow without melting!', 'Cold speeds protons', 'Cold traps radiation'], 0, 'Warm copper magnets would burn megawatts just resisting electric current!'),
    quiz: [
      Q('Magnetic Lorentz force (q·v × B) ALWAYS acts strictly perpendicular to particle velocity, meaning static magnets…', ['Curve particle paths sharply in circles WITHOUT adding or subtracting forward kinetic speed!', 'Double proton mass', 'Stop beams dead'], 0, 'Only electric RF cavities accelerate speed; magnets steer circular orbits!'),
      Q('Why is CERN digging plans for an even bigger 91 km Future Circular Collider instead of building stronger magnets alone?', ['Superconducting magnets hit physical material quench ceilings near ~12–16 Tesla, so doubling energy requires wider radius R!', 'Tunnels cost zero', 'Light slows in air'], 0, 'p = 0.3 · B · R forces either record-crushing Tesla OR wider rings!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'orbit',
      angleRad: 0.4,
      radiusPct: Math.max(0.3, Math.min(0.95, c.radiusNum / 5.0)),
      speedScale: 1.0 + s.energyTeV * 0.25,
      emoji: '⚛️',
      centerLabel: `${f(s.tesla, 1)} T Ring`,
      col: c.ringHeld ? '#4f46e5' : '#dc2626',
      step1: `${s.energyTeV} TeV Beam`,
      step2: c.ringHeld ? 'Contained ✓' : 'Beam Quench!',
      banner: 'Liquid-helium superconducting dipoles steer relativistic beams cleanly along circular accelerator tunnels!',
    }),
  }),
  makeExpLab({
    id: 'nuc_rel_gamma',
    topic: 'Nuclear & Particle Physics',
    lvl: 'Intermediate',
    name: 'Near-light-speed Lorentz time dilation',
    blurb: 'Accelerate particles past 99% speed of light c—Einstein’s gamma factor stretches relativistic particle clocks dramatically!',
    btn: 'Accelerate near c',
    vars: [['beta', 'Particle speed fraction v/c', 0.1, 0.99, 0.04, 0.85, 'c']],
    calc: (s) => {
      const g = f(1 / Math.sqrt(1 - s.beta * s.beta), 2);
      return { gNum: Number(g), fast: Number(g) >= 5.0 };
    },
    formula: (s, c) => `γ = 1 / √(1 − ${f(s.beta, 2)}²) = ${c.gNum}× Time Stretch & Mass-Energy!`,
    main: (c) => ['Lorentz factor γ', c.gNum, '×'],
    read: (c) => [
      ['Time dilation multiplier', `${c.gNum}× slower particle clock`],
      ['Unstable particle reach', c.fast ? 'Deep relativistic travel ✓' : 'Mild clock stretch'],
    ],
    idea: (_s, c) =>
      `At 0.99c, time inside a speeding particle ticks ${c.gNum}× slower relative to lab detectors—allowing fleeting billionth-second particles to cross entire buildings before decaying!`,
    goal: G(
      'Stretch particle internal decay lifetime ≥ 7.0× longer using Einstein’s Special Relativity!',
      ['Accelerate speed cleanly right up to 0.99c.', 'Press Accelerate near c.'],
      ['v = 0.99c delivers γ = 7.09× relativistic time dilation!'],
      (_s, c) => c.gNum >= 7.0,
      (_s, c) => `γ=${c.gNum}×. Push velocity right to 0.99c!`
    ),
    predict: Q('No matter how much energy CERN pours into a proton, why can its speed NEVER cross 1.000c?', ['As v → c, relativistic inertia energy γmc² shoots steeply toward INFINITY—the cosmic light-speed barrier!', 'Tunnels bend light', 'Vacuums thicken'], 0, 'LHC protons at 0.999999991c gain 7,000× energy while barely crawling closer to c!'),
    quiz: [
      Q('GPS navigation satellites orbiting Earth actually adjust atomic clock frequencies downward slightly because…', ['Both satellite motion (Special Relativity) AND weaker Earth gravity (General Relativity) shift orbital time by 38 microseconds/day!', 'Space freezes quartz', 'Sunspots pull clocks'], 0, 'Without Einstein’s relativity corrections, GPS maps would drift ~11 km EVERY single day!'),
      Q('Inside the speeding particle’s OWN frame of reference, does its internal stopwatch feel slow?', ['Never! Everything feels normal inside—instead, the distance across our lab contracts Lorentz-short by 1/γ!', 'It stops ticking', 'It ticks backwards'], 0, 'Time dilation for us matches length contraction for the traveler identically!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 0.1,
      xMax: 0.99,
      yMin: 1,
      yMax: 8,
      xLabel: 'Speed v / c',
      yLabel: 'Gamma γ',
      fn: (x) => Math.min(8, 1 / Math.sqrt(1 - x * x)),
      curX: s.beta,
      curLabel: `γ=${c.gNum}×`,
      targetY: 7,
      targetLabel: '7× Dilation',
      col: '#7c3aed',
      step1: `v = ${f(s.beta, 2)} c`,
      step2: `γ = ${c.gNum}× Clock`,
      banner: 'Approaching light speed bends relativistic gamma sharply upward, stretching particle lifetimes!',
    }),
  }),
  makeExpLab({
    id: 'nuc_pet_antimatter',
    topic: 'Nuclear & Particle Physics',
    lvl: 'Intermediate',
    name: 'PET scanner antimatter positron annihilation',
    blurb: 'Inject harmless sugar carrying positron-emitting Fluorine-18—antimatter annihilates electrons into back-to-back 511 keV gamma rays!',
    btn: 'Detect 511 keV pair',
    vars: [['coincNs', 'Gamma detector timing window', 2, 20, 2, 6, 'ns']],
    calc: (s) => {
      const precisionMm = f(3.5 + s.coincNs * 0.45, 1);
      const sharp = Number(precisionMm) <= 5.5;
      return { precNum: Number(precisionMm), sharp };
    },
    formula: (_s, c) => `e⁺ + e⁻ → 2 × 511 keV (180° Opposed) → Tumor Localization = ±${c.precNum} mm`,
    main: (c) => ['Scan localization blur', c.precNum, 'mm'],
    read: (c) => [
      ['3D positron pinpointing', `±${c.precNum} mm`],
      ['Antimatter coincidence', c.sharp ? 'Razor-crisp Time-of-Flight ✓' : 'Blurred false random noise'],
    ],
    idea: (_s, c) =>
      `Antimatter isn’t just sci-fi! Hospitals use tiny medical cyclotrons every morning to tag glucose sugar with positron-emitting ¹⁸F—pinpointing busy cancer cells cleanly within ±${c.precNum} mm!`,
    goal: G(
      'Sharpen modern Time-of-Flight PET scan resolution cleanly under ±4.5 mm!',
      ['Tighten dual-gamma coincidence electronics window cleanly to 2 ns.', 'Press Detect 511 keV pair.'],
      ['2 ns timing window resolves ±4.4 mm cleanly!'],
      (_s, c) => c.precNum <= 4.5,
      (_s, c) => `Blur=±${c.precNum} mm. Tighten coincidence gate to 2 ns!`
    ),
    predict: Q('Why do the two 511 keV annihilation gamma photons ALWAYS shoot off in EXACTLY opposite 180° directions?', ['Conservation of linear momentum—canceling net zero initial momentum means two equal photons fly oppositely!', 'Magnets steer them', 'Bones reflect 180°'], 0, 'Drawing a straight line between simultaneous opposite ring clicks locates the tumor cleanly!'),
    quiz: [
      Q('Where does the exact "511 keV" photon energy come from when an electron meets its antimatter positron twin?', ['Einstein’s E = mc²—one electron rest mass converts completely into 0.511 MeV pure light!', 'Heat from stomach', 'Hospital wall voltage'], 0, 'Every electron-positron annihilation shines pure 511 keV gamma fingerprints!'),
      Q('Why does a PET scan inject positron-tagged GLUCOSE sugar (FDG) instead of plain salt water?', ['Rapidly dividing cancer tumors & active brain regions gobble sugar much faster than quiet tissue!', 'Salt dissolves photons', 'Sugar glows blue'], 0, 'PET maps live cellular metabolism rather than just bone anatomy!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 5,
      outDeg: Math.round(5 + c.precNum * 3),
      transmitPct: c.sharp ? 96 : 68,
      mediumLbl: `511 keV (${s.coincNs}ns)`,
      col: '#9333ea',
      step1: `e⁺+e⁻ Annihilation`,
      step2: `±${c.precNum} mm Scan`,
      banner: 'Antimatter positrons annihilate electrons into opposite 511 keV gamma pairs tracing active cells!',
    }),
  }),
  makeExpLab({
    id: 'nuc_neutrino_tank',
    topic: 'Nuclear & Particle Physics',
    lvl: 'Intermediate',
    name: 'Underground neutrino water Cherenkov tank',
    blurb: 'Ghostly neutrinos fly cleanly straight through solid Earth—bury 50,000 tons of ultra-pure water deep underground to catch blue Cherenkov cones!',
    btn: 'Watch Cherenkov flash',
    vars: [['rockKm', 'Overburden mountain rock depth', 0.1, 2.5, 0.2, 1.0, 'km']],
    calc: (s) => {
      const cosmicNoise = Math.round(1200 * Math.exp(-s.rockKm * 2.4));
      const cleanSignal = cosmicNoise <= 45;
      return { cosmicNoise, cleanSignal };
    },
    formula: (s, c) => `${f(s.rockKm, 1)} km Rock Shield → Cosmic Ray Background = ${c.cosmicNoise} hits/hr`,
    main: (c) => ['Background cosmic noise', c.cosmicNoise, '/hr'],
    read: (c) => [
      ['Stray cosmic-ray noise', `${c.cosmicNoise} counts/hr`],
      ['Neutrino tank clarity', c.cleanSignal ? 'Quiet clean supernova watch ✓' : 'Drowned by sky cosmic rays!'],
    ],
    idea: (_s, c) =>
      `Trillions of solar neutrinos pass cleanly through your thumbnail every second harmlessly! Burying Super-Kamiokande under 1+ km of solid mountain rock silences cosmic sky noise to ${c.cosmicNoise}/hr so true neutrino rings gleam!`,
    goal: G(
      'Shield underground neutrino detectors cleanly below ≤ 20 cosmic background false triggers per hour!',
      ['Bury water cavern cleanly ≥ 1.7 km beneath mountain rock.', 'Press Watch Cherenkov flash.'],
      ['1.7–2.5 km rock depth drops surface noise down to 3–20/hr!'],
      (_s, c) => c.cosmicNoise <= 20,
      (_s, c) => `Noise=${c.cosmicNoise}/hr. Bury tank deeper ≥ 1.7 km underground!`
    ),
    predict: Q('Why does a neutrino collision inside pure tank water glow a ghostly BLUE "Cherenkov light cone" even faster than light travels in water?', ['Light slows down to 0.75c inside water, so a super-fast 0.99c recoil electron outraces water’s light—creating an optical sonic boom!', 'Neutrinos turn blue', 'Water boils instantly'], 0, 'Blue glowing nuclear reactor pools and Super-K rings share the exact same Cherenkov optical boom!'),
    quiz: [
      Q('How much rock stops normal cosmic muons cleanly while letting solar neutrinos slip straight right through?', ['~1 km of solid rock blocks nearly all sky cosmic noise while ~99.99999999% of neutrinos glide effortlessly through the entire planet!', '1 mm glass', '1 cm steel'], 0, 'That’s why neutrino telescopes sit down inside deep gold mines and Antarctic ice!'),
      Q('In 1987, underground water neutrino tanks alerted astronomers HOURS before telescopes saw Supernova 1987A explode because…', ['Neutrinos escaped straight out of the collapsing star core while light stayed trapped hours pushing out through gas!', 'Neutrinos move > c', 'Optics jammed'], 0, 'Multi-messenger astronomy caught star collapse in real time!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `${f(s.rockKm, 1)}km Rock`,
      midLbl: '50k Ton Water',
      botLbl: `Noise ${c.cosmicNoise}/h`,
      passPct: Math.max(0.03, Math.min(0.95, c.cosmicNoise / 1000)),
      colTop: '#475569',
      colMid: '#0284c7',
      colBot: '#2563eb',
      step1: `${f(s.rockKm, 1)} km Deep`,
      step2: c.cleanSignal ? 'Pure Neutrinos ✓' : 'Noisy Surface!',
      banner: 'Deep mountain overburden filters stray sky cosmic rays out so faint blue neutrino cones shine clearly!',
    }),
  }),
  makeExpLab({
    id: 'nuc_tunneling_sun',
    topic: 'Nuclear & Particle Physics',
    lvl: 'Advanced',
    name: 'Solar proton quantum tunneling fusion',
    blurb: 'Our Sun’s core isn’t classically hot enough to mash positive protons together—protons sneak RIGHT THROUGH the wall via quantum tunneling!',
    btn: 'Tunnel proton barrier',
    vars: [['coreMK', 'Stellar core temperature', 5, 25, 1, 15, 'MK']],
    calc: (s) => {
      const gamowRate = f(Math.pow(s.coreMK / 15, 4.1), 2);
      return { rateNum: Number(gamowRate), shines: Number(gamowRate) >= 0.9 };
    },
    formula: (s, c) => `Core ${s.coreMK} MK → Quantum Tunneling Fusion Rate = ${c.rateNum}× Solar Output!`,
    main: (c) => ['Solar fusion rate', c.rateNum, '×Sun'],
    read: (c) => [
      ['Tunneling fusion power', `${c.rateNum}× modern Sun`],
      ['Star core physics', c.shines ? 'Shining warm fusion star ✓' : 'Dim cold brown dwarf'],
    ],
    idea: (_s, c) =>
      `Classical physics says protons need ~10 BILLION Kelvin to smash over Coulomb repulsion! Inside our 15 MK Sun, protons act like fuzzy quantum waves—tunneling cleanly through at ${c.rateNum}× just slowly enough to burn 10 billion years!`,
    goal: G(
      'Ignite exact 1.00× present-day Sun fusion brilliance cleanly via proton quantum tunneling!',
      ['Dial stellar core temperature right to 15 MK.', 'Press Tunnel proton barrier.'],
      ['15 MK reproduces exact 1.00× solar luminosity!'],
      (s, c) => s.coreMK === 15 && c.rateNum === 1.0,
      (_s, c) => `Rate=${c.rateNum}×Sun. Dial core temperature precisely to 15 MK!`
    ),
    predict: Q('Why is it actually WONDERFUL for life on Earth that quantum proton-proton tunneling inside the Sun happens RARELY?', ['Slow weak-force tunneling stretches solar fuel gently across 10 BILLION years instead of blowing up like an instant H-bomb!', 'Fast stars freeze oceans', 'Rare rays stay blue'], 0, 'Your smartphone screen uses flash memory tunneling AND your sunlight runs on nuclear tunneling!'),
    quiz: [
      Q('Two identical positive protons repelling each other via electric Coulomb force must get within ~1 femtometer for…', ['The ultra-short-range STRONG NUCLEAR FORCE to snap them glued together!', 'Gravity to pull', 'Magnetism to invert'], 0, 'Quantum tunneling bridges the gap straight into Strong Force capture!'),
      Q('Every single second inside its core, our Sun converts roughly 600 MILLION tons of hydrogen smoothly into…', ['~596 million tons of Helium + ~4 million tons pure E = mc² sunlight energy!', 'Iron atoms', 'Cold carbon'], 0, 'Earth catches just half a billionth of that cosmic sunshine—powering our entire biosphere!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 5,
      xMax: 25,
      yMin: 0,
      yMax: 8,
      xLabel: 'Core Temp (MK)',
      yLabel: 'Solar Output ×',
      fn: (x) => Math.pow(x / 15, 4.1),
      curX: s.coreMK,
      curLabel: `${c.rateNum}×`,
      targetY: 1,
      targetLabel: '1.0× Our Sun',
      col: '#ea580c',
      step1: `${s.coreMK} MK Core`,
      step2: `${c.rateNum}× Sun Glow`,
      banner: 'Wave-like proton quantum tunneling lets stars shine steadily billions of years below classical thresholds!',
    }),
  }),
  makeExpLab({
    id: 'nuc_moderator_water',
    topic: 'Nuclear & Particle Physics',
    lvl: 'Intermediate',
    name: 'Heavy water neutron slowdown moderation',
    blurb: 'Fast fission neutrons shoot past U-235 too quickly—bouncing off light billiard-ball Deuterium slows neutrons thermal so fission catches cleanly!',
    btn: 'Thermalize neutrons',
    vars: [['bounces', 'Water collisions before hitting U-235', 1, 25, 2, 9, 'hits']],
    calc: (s) => {
      const fissionPct = Math.round(Math.min(92, 6 + 86 * (1 - Math.exp(-s.bounces / 6.5))));
      return { fissionPct, efficient: fissionPct >= 80 };
    },
    formula: (s, c) => `${s.bounces} Billiard Bounces → Thermal U-235 Fission Odds = ${c.fissionPct}%`,
    main: (c) => ['Thermal fission yield', c.fissionPct, '%'],
    read: (c) => [
      ['U-235 capture efficiency', `${c.fissionPct}%`],
      ['Neutron energy state', c.efficient ? 'Slow thermal sweet spot ✓' : 'Zooming past too fast!'],
    ],
    idea: (_s, c) =>
      `A ping-pong ball bouncing off a bowling ball keeps nearly all its speed! Neutron moderators use light Hydrogen/Deuterium nuclei (equal ~1 amu mass!) so ~18 elastic collisions drop energy a million-fold to ${c.fissionPct}% capture!`,
    goal: G(
      'Slow fast fission neutrons cleanly down into high-capture thermal equilibrium (≥ 84% U-235 capture)!',
      ['Ensure neutrons bounce ≥ 16 water collisions before escaping.', 'Press Thermalize neutrons.'],
      ['17+ collisions boost capture smoothly ≥ 86%!'],
      (_s, c) => c.fissionPct >= 84,
      (_s, c) => `Only ${c.fissionPct}% capture. Increase moderator collisions ≥ 16!`
    ),
    predict: Q('Why would solid LEAD make an AWFUL neutron moderator compared to water or graphite?', ['A heavy Pb-208 nucleus barely recoils at all—fast neutrons bounce straight off keeping almost 99% of speed!', 'Lead melts at 20°C', 'Lead turns neutrons electric'], 0, 'Equal-mass head-on pool-ball collisions steal kinetic energy fastest!'),
    quiz: [
      Q('Ordinary water reactors get an extraordinary passive safety boost: if reactor water accidentally boils dry into steam…', ['Losing dense water moderation immediately halts slow-neutron fission automatically!', 'Steam turns U-235 faster', 'Core freezes'], 0, 'Negative void coefficient acts as an automatic physics brake!'),
      Q('Why did CANDU reactors run cleanly on NATURAL unenriched uranium using Deuterium "heavy water" (D₂O)?', ['Ordinary hydrogen occasionally steals neutrons; heavy Deuterium hardly absorbs any while bouncing neutrons slow cleanly!', 'D₂O weighs zero', 'Heavy water shines'], 0, 'Ultra-low neutron waste stretches uranium ore vastly further!'),
    ],
    viz: (s, c) => ({
      kind: 'particles',
      count: 18,
      speedScale: Math.max(0.35, 2.5 - s.bounces * 0.08),
      chamberLbl: `${s.bounces} Bounces`,
      hotness: Math.max(0.1, 1 - s.bounces / 25),
      col: c.efficient ? '#059669' : '#eab308',
      step1: `${s.bounces} Collisions`,
      step2: `${c.fissionPct}% Fission ✓`,
      banner: 'Light moderator atoms slow zipping neutrons smoothly like pool balls until U-235 catches them cleanly!',
    }),
  }),
  makeExpLab({
    id: 'nuc_mass_defect',
    topic: 'Nuclear & Particle Physics',
    lvl: 'Beginner',
    name: 'Einstein E = mc² nuclear fuel mass drop',
    blurb: 'Weigh split nuclear fragments vs the starting uranium atom—a tiny vanished pinch of mass turns into city-powering megawatt-hours!',
    btn: 'Convert mass defect',
    vars: [['fuelG', 'Uranium-235 split per day', 10, 1000, 30, 100, 'g']],
    calc: (s) => {
      const lostMg = Math.round(s.fuelG * 0.9); // ~0.09% converts directly to energy
      const energyMwh = Math.round(s.fuelG * 22.8);
      return { lostMg, energyMwh };
    },
    formula: (s, c) => `${s.fuelG}g U-235 → Δm=${c.lostMg} mg Vanished × c² = ${c.energyMwh.toLocaleString()} MWh!`,
    main: (c) => ['Clean thermal energy', c.energyMwh, 'MWh'],
    read: (c) => [
      ['Converted mass defect Δm', `${c.lostMg} mg (~1 sand grain/g)`],
      ['Electricity heat released', `${c.energyMwh.toLocaleString()} MWh`],
    ],
    idea: (_s, c) =>
      `Splitting just ${c.lostMg} milligrams of actual rest mass times c² = 9×10¹⁶ releases ${c.energyMwh.toLocaleString()} MWh—replacing thousands of railcars of coal with one pocket-sized ceramic pellet!`,
    goal: G(
      'Generate ≥ 20,000 MWh clean thermal power (enough for a city!) by splitting under 1 kilogram of uranium fuel!',
      ['Fission ≥ 880 g of U-235 across the plant.', 'Press Convert mass defect.'],
      ['880 g converts 792 mg directly into 20,064 MWh!'],
      (_s, c) => c.energyMwh >= 20000,
      (_s, c) => `Only ${c.energyMwh} MWh. Scale fuel reaction ≥ 880 g!`
    ),
    predict: Q('Where does the tiny vanished 0.09% of mass actually go when uranium splits into barium and krypton?', ['Straight into flying kinetic heat of the product fragments—literally E = mc²!', 'Escapes as dark matter', 'Evaporates as smoke'], 0, 'Heating water with that kinetic recoil spins steam turbines cleanly!'),
    quiz: [
      Q('Wait—does burning gasoline or digesting pizza ALSO obey E = mc², losing microscopic mass?', ['Yes! Every exothermic reaction loses ΔE/c², though chemistry loses ~1 BILLIONTH as much per gram as nuclear!', 'No, only uranium', 'Fire gains mass'], 0, 'E = mc² is universal—only c² = 90,000,000,000,000,000 hides chemical changes!'),
      Q('One single sugar-cube-sized uranium fuel pellet delivers roughly the same total energy as…', ['About 1 TON of coal or 17,000 cubic feet of natural gas!', '1 matchstick', '1 AA battery'], 0, 'Million-fold nuclear energy density explains tiny nuclear waste footprints too!'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: `Mass (${s.fuelG}g)`,
      rightLbl: `${c.energyMwh} MWh`,
      leftVal: s.fuelG,
      rightVal: Math.round(c.energyMwh / 22),
      unit: '',
      tiltDeg: 0,
      step1: `Δm = ${c.lostMg} mg`,
      step2: `${c.energyMwh.toLocaleString()} MWh`,
      banner: 'Multiplying tiny missing rest mass by c² turns milligrams directly into megawatt-hours!',
    }),
  }),
  makeExpLab({
    id: 'nuc_alpha_tunnel',
    topic: 'Nuclear & Particle Physics',
    lvl: 'Advanced',
    name: 'Geiger-Nuttall alpha-decay quantum escape',
    blurb: 'An alpha particle trapped inside a nucleus knocks against a tall barrier 10²¹ times per second—tiny energy shifts alter half-life by BILLIONS of years!',
    btn: 'Attempt barrier escape',
    vars: [['qMeV', 'Alpha escape energy Q', 4.0, 8.8, 0.4, 5.2, 'MeV']],
    calc: (s) => {
      const logHalfSec = f(26 - s.qMeV * 3.1, 1);
      const fast = Number(logHalfSec) <= 2;
      return { logNum: Number(logHalfSec), fast };
    },
    formula: (s, c) => `Q=${f(s.qMeV, 1)} MeV → log₁₀(Half-Life s) = ${c.logNum} (10^${c.logNum} sec!)`,
    main: (c) => ['Half-life log₁₀(sec)', c.logNum, 'log s'],
    read: (c) => [
      ['Decay timescale order', `~10^(${c.logNum}) seconds`],
      ['Tunneling escape pace', c.fast ? 'Instant milliseconds–minutes ✓' : 'Geological billions of years'],
    ],
    idea: (_s, c) =>
      `Why does Polonium-212 decay in 0.3 microseconds while Thorium-232 lasts 14 BILLION years? Just doubling alpha energy shrinks the tunneling barrier thickness exponentially (10^${c.logNum} s)—classic Geiger-Nuttall law!`,
    goal: G(
      'Speed alpha quantum tunneling cleanly into fast laboratory timescales (log₁₀ sec ≤ 0.0, i.e., ≤ 1 second half-life)!',
      ['Boost alpha escape energy Q ≥ 8.4 MeV.', 'Press Attempt barrier escape.'],
      ['8.4 MeV drops log₁₀(sec) right to 0.0 (~1 second)!'],
      (_s, c) => c.logNum <= 0.0,
      (_s, c) => `log₁₀(sec)=${c.logNum}. Raise Q energy cleanly ≥ 8.4 MeV!`
    ),
    predict: Q('According to classical Newtonian mechanics, an 4.2 MeV alpha particle inside a 25 MeV tall uranium nuclear wall should…', ['Remain trapped inside FOREVER—only quantum wave tunneling explains smoke-detector alpha radioactivity!', 'Fly right out fast', 'Turn into a photon'], 0, 'George Gamow solved the mysterious alpha half-life puzzle in 1928 with quantum tunneling!'),
    quiz: [
      Q('Household ionization smoke detectors contain a microscopic speck of Americium-241 emitting harmless…', ['Alpha particles blocked easily by a single sheet of paper or 4 cm of room air!', 'Deadly cosmic gamma', 'Pure X-rays'], 0, 'Smoke particles interrupt the gentle ionized air current immediately!'),
      Q('Each time a heavy nucleus emits one Helium-4 Alpha particle (2 protons + 2 neutrons), its atomic number drops by…', ['2 elements down the Periodic Table (mass number −4)!', '1 element up', 'Zero change'], 0, 'Uranium (92) → Thorium (90) + Alpha (He-4)!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 4.0,
      xMax: 8.8,
      yMin: -2,
      yMax: 15,
      xLabel: 'Alpha Energy (MeV)',
      yLabel: 'log10(Half-Life)',
      fn: (x) => 26 - x * 3.1,
      curX: s.qMeV,
      curLabel: `10^${c.logNum} s`,
      targetY: 0,
      targetLabel: '1 sec',
      col: '#9333ea',
      step1: `Q = ${f(s.qMeV, 1)} MeV`,
      step2: `10^(${c.logNum}) s`,
      banner: 'Tiny changes in alpha energy alter exponential quantum-tunneling escape lifetimes by orders of magnitude!',
    }),
  }),
  makeExpLab({
    id: 'nuc_muon_roof',
    topic: 'Nuclear & Particle Physics',
    lvl: 'Intermediate',
    name: 'Relativistic cosmic muon mountain survival',
    blurb: 'Upper-sky muons live only 2.2 microseconds—yet 10 km down at sea level, hundreds rain through your classroom every minute thanks to relativity!',
    btn: 'Track sky muon',
    vars: [['gamma', 'Muon cosmic Lorentz factor γ', 1, 25, 2, 15, 'γ']],
    calc: (s) => {
      const reachKm = f(0.66 * s.gamma, 1);
      const lands = Number(reachKm) >= 10.0;
      return { reachNum: Number(reachKm), lands };
    },
    formula: (s, c) => `c·τ₀ (0.66 km) × γ=${s.gamma} → Average Travel = ${c.reachNum} km!`,
    main: (c) => ['Relativistic ground reach', c.reachNum, 'km'],
    read: (c) => [
      ['Dilated flight distance', `${c.reachNum} km through sky`],
      ['Sea-level lab arrival', c.lands ? 'Hits ground detectors clearly! ✓' : 'Decays high up in clouds!'],
    ],
    idea: (_s, c) =>
      `Without Einstein’s relativity, even light-speed muons could only crawl 660 meters before vanishing! Time dilation γ=${Math.round(c.reachNum / 0.66)} stretches flight cleanly to ${c.reachNum} km—even scanning hidden chambers inside Egypt’s Great Pyramid!`,
    goal: G(
      'Get cosmic-ray muons safely down past the 12.0 km mountaintop-to-sea-level drop!',
      ['Drive muon relativistic γ factor ≥ 19.', 'Press Track sky muon.'],
      ['γ = 19 extends travel cleanly to 12.5 km!'],
      (_s, c) => c.reachNum >= 12.0,
      (_s, c) => `Reaches only ${c.reachNum} km. Raise muon γ ≥ 19!`
    ),
    predict: Q('Wait—archaeologists placed cosmic muon detectors INSIDE Egypt’s Great Pyramid and discovered a hidden 30-meter chamber purely by…', ['Counting MORE muons streaming horizontally through hollow air gaps than through dense solid limestone blocks!', 'Bouncing lasers through rock', 'Digging tunnels'], 0, 'Muon tomography scans volcanoes, pyramids, and cargo containers painlessly!'),
    quiz: [
      Q('Roughly how many natural cosmic muons pass quietly through your outstretched hand EVERY single second?', ['About 1 muon per second—completely natural background space particles!', 'One million', 'Zero below airplanes'], 0, 'You can watch their crisp white vapor streaks inside any classroom cloud chamber!'),
      Q('From the MUON’S OWN perspective flying down toward Earth, why does it survive the 10 km trip easily?', ['The 10 km atmosphere looks squashed Lorentz-short to under ~600 meters from its speeding viewpoint!', 'Time moves backward', 'Clouds push it'], 0, 'Relativity gives identical physical answers in every inertial frame!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'arc',
      angleRad: 1.25,
      radiusPct: Math.min(1, c.reachNum / 16),
      speedScale: 1.0 + s.gamma * 0.08,
      emoji: '☄️',
      centerLabel: `${c.reachNum} km Reach`,
      col: c.lands ? '#059669' : '#dc2626',
      step1: `γ = ${s.gamma} Boost`,
      step2: c.lands ? 'Reaches Sea Level ✓' : 'Lost Mid-Air!',
      banner: 'Einstein’s time dilation lets fleeting cosmic muons survive 10+ km drops right down to Earth!',
    }),
  }),
  makeExpLab({
    id: 'nuc_brem_xray',
    topic: 'Nuclear & Particle Physics',
    lvl: 'Intermediate',
    name: 'Tungsten X-ray tube braking radiation',
    blurb: 'Slam 100 kV electrons into a spinning tungsten target—sudden electromagnetic braking flashes crisp penetrating medical X-rays!',
    btn: 'Fire X-ray anode',
    vars: [['kv', 'Anode accelerating voltage', 25, 140, 5, 80, 'kV']],
    calc: (s) => {
      const minLamPm = f(1240 / s.kv, 1); // pm = 1.24 nm / kV
      const boneContrast = s.kv <= 95 ? 'Sharp Calcium Bone Contrast ✓' : 'Over-penetrating Chest Beam';
      return { lamNum: Number(minLamPm), boneContrast };
    },
    formula: (s, c) => `λ_min = hc / ${s.kv} keV = ${c.lamNum} pm (Bremsstrahlung Peak!)`,
    main: (c) => ['Hardest X-ray wave λ', c.lamNum, 'pm'],
    read: (c) => [
      ['Minimum X-ray wavelength', `${c.lamNum} picometers`],
      ['Medical imaging profile', c.boneContrast],
    ],
    idea: (_s, c) =>
      `"Bremsstrahlung" literally means "braking radiation"! Slamming electrons across ${Math.round(1240 / c.lamNum)} kV slows suddenly near heavy Tungsten (Z=74) nuclei, shaking off ultra-short ${c.lamNum} pm photons that see straight through soft skin yet pause at Calcium bone!`,
    goal: G(
      'Tune a crystal-clear hospital chest/bone diagnostic beam around 12.0–15.0 pm minimum wavelength (85–100 kV)!',
      ['Set tube voltage cleanly between 85 and 100 kV.', 'Press Fire X-ray anode.'],
      ['90–95 kV delivers λ_min ≈ 13.0–13.8 pm with crisp contrast!'],
      (s, c) => s.kv >= 85 && s.kv <= 100 && c.lamNum >= 12 && c.lamNum <= 15,
      (s, c) => `λ=${c.lamNum} pm @ ${s.kv} kV. Tune smoothly to 85–100 kV!`
    ),
    predict: Q('Why do hospital X-ray anodes spin a solid Tungsten alloy disc at 10,000 RPM instead of shooting a stationary metal spot?', ['Over 99% of electron power turns into fierce heat—spinning spreads the hotspot before melting the metal!', 'Spinning adds magnetism', 'Tungsten bends rays'], 0, 'Even with spinning tungsten & oil cooling, high-power CT tubes glow bright cherry red!'),
    quiz: [
      Q('Why do denser bones and teeth show BRIGHT WHITE on negative X-ray film while soft muscle & lungs stay dark?', ['Heavy Calcium (Z=20) absorbs far more X-rays via the Photoelectric Effect (∝ Z³), casting clean shadows!', 'Bones glow radioactive', 'Muscle bends rays'], 0, 'High atomic number Z³ absorption gives crisp medical shadowgrams!'),
      Q('Setting tube voltage to 120 kV instead of 60 kV creates…', ['Shorter-wavelength, HIGHER-energy X-ray photons able to penetrate thick hips & chests cleanly!', 'Longer infrared light', 'Slower beams'], 0, 'Duane-Hunt cutoff λ_min = 1240 / kV pm locks strictly to peak voltage!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 10,
      outDeg: Math.round(15 + (140 - s.kv) * 0.3),
      transmitPct: Math.min(96, Math.round(35 + s.kv * 0.45)),
      mediumLbl: `${s.kv} kV → ${c.lamNum}pm`,
      col: '#0284c7',
      step1: `${s.kv} keV Braking`,
      step2: `λ ≥ ${c.lamNum} pm`,
      banner: 'Decelerating fast electrons inside heavy Tungsten targets emits sharp diagnostic X-ray beams!',
    }),
  }),
  makeExpLab({
    id: 'nuc_thermonuke_rtg',
    topic: 'Nuclear & Particle Physics',
    lvl: 'Intermediate',
    name: 'Deep-space Plutonium-238 RTG heat core',
    blurb: 'Power Mars rovers & interstellar Voyagers 50+ years into pitch-black frozen space using calm 87.7-year Plutonium alpha decay!',
    btn: 'Check RTG mission power',
    vars: [['yrs', 'Mission years after launch', 0, 100, 5, 25, 'yrs']],
    calc: (s) => {
      const watts = Math.round(470 * Math.pow(0.5, s.yrs / 87.7) * Math.pow(0.992, s.yrs));
      const alive = watts >= 180;
      return { watts, alive };
    },
    formula: (s, c) => `470 W × 0.5^(${s.yrs}/87.7) → Voyager Bus Power = ${c.watts} W`,
    main: (c) => ['Spacecraft electric output', c.watts, 'W'],
    read: (c) => [
      ['Remaining RTG watts', `${c.watts} W continuous`],
      ['Science instrument telemetry', c.alive ? 'Transmitting crisp science ✓' : 'Sleep / low-power heater mode'],
    ],
    idea: (_s, c) =>
      `Why is Plutonium-238 nature’s dream spacecraft fuel? Unlike bomb-grade Pu-239, Pu-238 simply sits silently red-hot for decades emitting easy-to-shield alpha warmth—feeding Voyager’s radio ${c.watts} W even past Pluto!`,
    goal: G(
      'Verify how far into deep space a spacecraft keeps ≥ 200 W strong science-instrument power before entering hibernation!',
      ['Test mission longevity cleanly right at 50–65 years after launch.', 'Press Check RTG mission power.'],
      ['Even after 55 years in frozen interstellar space, RTGs still output ~195–215 W!'],
      (s, c) => s.yrs >= 50 && c.watts >= 200,
      (s, c) => s.yrs < 50 ? 'Test ≥ 50 years post-launch!' : `Dropped below 200 W (${c.watts}W). Dial right around 50–55 yrs!`
    ),
    predict: Q('Why do NASA’s Perseverance & Curiosity Mars rovers rely on Pu-238 RTGs while earlier small Mars rovers used solar panels?', ['Mars planet-wide dust storms starved Opportunity of sunlight for months—nuclear RTGs ignore dust storms and freezing −100 °C nights cleanly!', 'Mars has zero sun', 'Panels weigh too light'], 0, 'Uninterrupted warmth + electricity lets rovers drill bedrock year-round!'),
    quiz: [
      Q('Which type of radiation dominates Plutonium-238 decay, making an RTG safe for launch technicians right next to it?', ['Short-range Alpha particles stopped completely by simple thin metal cladding!', 'Neutron bursts', 'X-ray lasers'], 0, 'Alpha stops in foil; zero chain-reaction criticality ever happens!'),
      Q('Voyager 1 (launched 1977!) STILL whispers radio telemetry back from 24 BILLION km away because…', ['Half of its 87.7-year Pu-238 isotope STILL glows warm today nearly 50 years later!', 'Solar arrays caught comets', 'Batteries recharge via light'], 0, 'Longest-operating machines ever flown by humanity!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 0,
      xMax: 100,
      yMin: 0,
      yMax: 500,
      xLabel: 'Mission Age (yrs)',
      yLabel: 'RTG Watts',
      fn: (x) => 470 * Math.pow(0.5, x / 87.7) * Math.pow(0.992, x),
      curX: s.yrs,
      curLabel: `${c.watts} W`,
      targetY: 200,
      targetLabel: '200W Science',
      col: c.alive ? '#059669' : '#64748b',
      step1: `Year ${s.yrs}`,
      step2: `${c.watts} W Alive ✓`,
      banner: 'Steady 87.7-year Plutonium-238 alpha warmth powers deep-space exploration across generations!',
    }),
  }),
  makeExpLab({
    id: 'nuc_bubble_vertex',
    topic: 'Nuclear & Particle Physics',
    lvl: 'Advanced',
    name: 'Higgs boson collider decay vertex hunt',
    blurb: 'Higgs bosons vanish in 10⁻²² seconds—reconstruct twin gamma & Z-lepton debris showers to uncover the faint 125 GeV bump!',
    btn: 'Reconstruct collisions',
    vars: [['fbInv', 'Integrated LHC collision data', 5, 140, 10, 30, 'fb⁻¹']],
    calc: (s) => {
      const sigma = f(1.25 * Math.sqrt(s.fbInv / 5), 2);
      const discovery = Number(sigma) >= 5.0;
      return { sigmaNum: Number(sigma), discovery };
    },
    formula: (s, c) => `Signal Significance S/√B @ ${s.fbInv} fb⁻¹ = ${c.sigmaNum} σ ${c.discovery ? '(5σ DISCOVERY!)' : ''}`,
    main: (c) => ['Discovery significance', c.sigmaNum, 'σ'],
    read: (c) => [
      ['Statistical sigma confidence', `${c.sigmaNum} σ`],
      ['Particle physics verdict', c.discovery ? 'Confirmed ≥ 5σ Nobel Discovery! ✓' : 'Needs more collision luminosity'],
    ],
    idea: (_s, c) =>
      `Finding 1 Higgs takes 10 BILLION proton crashes! Particle physicists demand strict "5-Sigma" (1-in-3.5-million fluke odds) before popping champagne—requiring high collision count (${c.sigmaNum}σ)!`,
    goal: G(
      'Cross the iconic "5-Sigma" (5.00 σ) gold-standard particle physics discovery threshold cleanly!',
      ['Collect ≥ 85 fb⁻¹ proton collision dataset.', 'Press Reconstruct collisions.'],
      ['85 fb⁻¹ clears 5.15 σ discovery certainty!'],
      (_s, c) => c.sigmaNum >= 5.0,
      (_s, c) => `Only ${c.sigmaNum} σ (hint, not yet 5σ!). Gather ≥ 85 fb⁻¹ collisions!`
    ),
    predict: Q('Why did CERN detectors ATLAS & CMS spot the Higgs boson indirectly via two photons (H→γγ) or four leptons (H→ZZ*→4ℓ) instead of snapping a photo of the Higgs itself?', ['A Higgs decays in 1.6×10⁻²² seconds—far too fleeting to even cross a single proton width before turning into stable daughters!', 'Higgs absorbs cameras', 'Photons fly slower'], 0, 'Every collider particle detective reconstructs parent mass purely from daughter energy & angles!'),
    quiz: [
      Q('What monumental cosmic job does the Higgs field perform everywhere throughout empty space?', ['Interactions with the pervasive Higgs field slow fundamental particles slightly—giving electrons, quarks, and W/Z bosons their rest MASS!', 'Creates gravity waves', 'Colors quarks'], 0, 'Massless photons glide unhindered through it at exact speed c!'),
      Q('Why do two SEPARATE independent CERN experiments (ATLAS + CMS) announce discoveries together?', ['Completely independent detector hardware & teams confirming the identical 125 GeV bump eliminates single-machine mistakes!', 'One measures mass, one charge', 'To double budget'], 0, 'Independent replication is science’s sharpest error filter!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 5,
      xMax: 140,
      yMin: 0,
      yMax: 8,
      xLabel: 'Collisions (fb⁻¹)',
      yLabel: 'Sigma (σ)',
      fn: (x) => 1.25 * Math.sqrt(x / 5),
      curX: s.fbInv,
      curLabel: `${c.sigmaNum} σ`,
      targetY: 5,
      targetLabel: '5σ Discovery',
      col: c.discovery ? '#059669' : '#9333ea',
      step1: `${s.fbInv} fb⁻¹ Data`,
      step2: c.discovery ? '5σ Confirmed ✓' : `${c.sigmaNum} σ Evidence`,
      banner: 'Millions of proton collisions lift rare 125 GeV Higgs decay bumps cleanly past the 5-sigma discovery bar!',
    }),
  }),

  // ==================== ARCHITECTURE & STRUCTURAL DESIGN (+14 → 20) ====================
  makeExpLab({
    id: 'arch_ibeam_flange',
    topic: 'Architecture & Structural Design',
    lvl: 'Beginner',
    name: 'Steel I-Beam flange bending stiffness',
    blurb: 'Push heavy steel away from the lazy middle axis out to top & bottom flanges—build 5× stronger skyscraper girders at exact same steel weight!',
    btn: 'Load floor girder',
    vars: [['depthCm', 'Steel I-Beam web depth h', 15, 60, 5, 30, 'cm']],
    calc: (s) => {
      const stiffRatio = f(Math.pow(s.depthCm / 20, 2.2), 1);
      const sagMm = f(36 / Number(stiffRatio), 1);
      return { stiffNum: Number(stiffRatio), sagNum: Number(sagMm) };
    },
    formula: (s, c) => `${s.depthCm} cm Beam Height → Stiffness = ${c.stiffNum}× · Mid-Span Sag = ${c.sagNum} mm`,
    main: (c) => ['Mid-span floor sag', c.sagNum, 'mm'],
    read: (c) => [
      ['Relative bending stiffness', `${c.stiffNum}× baseline`],
      ['Floor beam deflection', `${c.sagNum} mm sag`],
    ],
    idea: (_s, c) =>
      `The center "neutral axis" of any bent beam carries ZERO stress! Hollowing dead center metal into wide top-and-bottom flanges triples moment-of-inertia I—slashing floor sag cleanly to ${c.sagNum} mm!`,
    goal: G(
      'Keep a long office floor girder razor-rigid under ≤ 5.0 mm mid-span sag without wasting extra steel weight!',
      ['Deepen I-Beam web height h ≥ 50 cm.', 'Press Load floor girder.'],
      ['50 cm depth delivers 7.5× stiffness and just 4.8 mm sag!'],
      (_s, c) => c.sagNum <= 5.0,
      (_s, c) => `Sagging ${c.sagNum} mm! Deepen I-beam flange spread ≥ 50 cm!`
    ),
    predict: Q('Why do hollow round bike frame tubes and tall steel I-beams beat solid steel rods of equal weight effortlessly?', ['Material placed FARTHEST from the center axis resists bending stress with huge lever arms!', 'Hollow tubes trap air lift', 'Round rods rust'], 0, 'Even hollow plant grass stems and bird bones discovered structural Moment of Inertia I!'),
    quiz: [
      Q('When a floor I-Beam bends downward under heavy furniture, which metal edge feels SQUEEZING compression?', ['The TOP flange (while the bottom flange stretches tight in tension!)', 'Only middle web', 'Bottom edge only'], 0, 'Top squeezes short; bottom stretches long; dead center stays neutral!'),
      Q('Why do tall wooden floor joists always stand ON EDGE (tall vertically, thin horizontally) instead of lying flat?', ['Standing tall puts depth h cubed (h³) working against vertical gravity!', 'Flat wood holds nails poorly', 'Aesthetics only'], 0, 'Flipping a 2×10 board flat drops stiffness 25×!'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: `Stiff ${c.stiffNum}×`,
      rightLbl: `Sag ${c.sagNum}mm`,
      leftVal: c.stiffNum * 15,
      rightVal: Math.min(100, c.sagNum * 2),
      unit: '',
      tiltDeg: Math.min(20, c.sagNum * 0.4),
      step1: `${s.depthCm} cm I-Beam`,
      step2: c.sagNum <= 5 ? 'Rigid Floor ✓' : `Sag ${c.sagNum} mm`,
      banner: 'Separating steel flanges far from the neutral middle multiplies bending stiffness dramatically!',
    }),
  }),
  makeExpLab({
    id: 'arch_truss_triangle',
    topic: 'Architecture & Structural Design',
    lvl: 'Beginner',
    name: 'Bridge Warren truss triangle triangulation',
    blurb: 'Push a pinned square frame sideways and it folds flat instantly—snap ONE diagonal triangle brace inside to lock giant rail bridges rigid!',
    btn: 'Test truss span',
    vars: [['panels', 'Triangulated Warren truss bays', 2, 12, 2, 6, 'bays']],
    calc: (s) => {
      const capTons = Math.round(35 + s.panels * 18);
      const weightRatio = f(capTons / (12 + s.panels * 1.4), 1);
      return { capTons, ratioNum: Number(weightRatio) };
    },
    formula: (s, c) => `${s.panels} Diagonal Triangle Bays → Safe Span Load = ${c.capTons} Tons (${c.ratioNum}:1 Ratio!)`,
    main: (c) => ['Safe bridge capacity', c.capTons, 'tons'],
    read: (c) => [
      ['Safe freight train load', `${c.capTons} metric tons`],
      ['Strength-to-weight ratio', `${c.ratioNum} tons capacity per steel ton ✓`],
    ],
    idea: (_s, c) =>
      `A triangle is the ONLY polygon whose side lengths lock its angles rigid forever! Trusses route heavy truck weight purely into straight axial pushes & pulls—carrying ${c.capTons} tons cleanly!`,
    goal: G(
      'Span a heavy freight rail canyon carrying ≥ 200 metric tons safely across lightweight triangulated steel!',
      ['Divide deck into ≥ 10 crisp Warren triangle bays.', 'Press Test truss span.'],
      ['10 bays carry 215 metric tons cleanly!'],
      (_s, c) => c.capTons >= 200,
      (_s, c) => `Only ${c.capTons} tons. Add ≥ 10 Warren truss triangle bays!`
    ),
    predict: Q('If a pin-jointed rectangle leans sideways into a diamond shape easily, why CAN’T a pin-jointed triangle ever fold without snapping a bar?', ['Side-Side-Side geometry proves all 3 angles of a triangle are uniquely locked by its 3 side lengths!', 'Triangles glue joints', 'Squares weigh more'], 0, 'That’s why cranes, Eiffel Tower, and roof rafters pack triangles everywhere!'),
    quiz: [
      Q('In a heavy truss bridge supporting cars down below, the TOP horizontal chord bar is always under…', ['Compression (squeezed inward like an arch!)', 'Zero force', 'Torsion'], 0, 'Top chord squeezes in compression; bottom road chord pulls tight in tension!'),
      Q('Why do modern truss joints keep bars meeting neatly at shared nodes?', ['Concentrating axial force cleanly through pin nodes avoids wasteful bending stress inside bars!', 'Cheaper paint', 'Easier ladders'], 0, 'Pure axial tension/compression extracts maximum strength from slender steel!'),
    ],
    viz: (s, c) => ({
      kind: 'neuralGrid',
      nodes: ['Abut L', `Bay ×${s.panels}`, 'Mid Span', 'Diags', `${c.capTons}T`],
      activeNodes: 5,
      signalSpeed: 1.2,
      col: '#b45309',
      step1: `${s.panels} Triangle Bays`,
      step2: `${c.capTons} Tons Safe ✓`,
      banner: 'Triangulated bays convert bending weight purely into stiff axial tension and compression struts!',
    }),
  }),
  makeExpLab({
    id: 'arch_wind_vortex',
    topic: 'Architecture & Structural Design',
    lvl: 'Intermediate',
    name: 'Twisted Burj tower wind vortex shedding',
    blurb: 'Square towers shed rhythmic swirling wind vortices that violently shake skyscrapers sideways—twist or taper corners to scramble vortices quiet!',
    btn: 'Blast 140 km/h gale',
    vars: [['twistDeg', 'Helical façade twist / taper', 0, 120, 15, 0, '°']],
    calc: (s) => {
      const swayCm = Math.round(92 * Math.exp(-s.twistDeg / 68));
      const comfy = swayCm <= 25;
      return { swayCm, comfy };
    },
    formula: (s, c) => `${s.twistDeg}° Helical Taper → Top Penthouse Sway = ±${c.swayCm} cm`,
    main: (c) => ['Penthouse wind sway', c.swayCm, 'cm'],
    read: (c) => [
      ['Storm top-floor sway', `±${c.swayCm} cm`],
      ['Occupant comfort test', c.comfy ? 'Steady calm coffee cup ✓' : 'Motion sickness sway!'],
    ],
    idea: (_s, c) =>
      `Why does Shanghai Tower twist 120° and Burj Khalifa step spirally upward? Smooth synchronized wind vortices hammer flat boxy towers violently; breaking heights into twisting steps scrambles swirling eddies, slashing sway down to ±${c.swayCm} cm!`,
    goal: G(
      'Calm supertall penthouse wind storm sway smoothly down to ≤ ±22 cm without wasting extra concrete!',
      ['Twist building geometry cleanly ≥ 105° from street to spire.', 'Press Blast 140 km/h gale.'],
      ['105°–120° helical twist drops gale sway to ±16–20 cm!'],
      (_s, c) => c.swayCm <= 22,
      (_s, c) => `Swaying ±${c.swayCm} cm! Spiral architectural twist ≥ 105°!`
    ),
    predict: Q('Wait—why do tall factory smokestacks wrap diagonal spiral fins ("helical strakes") all around their outer chimneys?', ['To break up regular alternating Kármán wind vortices before resonant sideways galloping snaps the steel stack!', 'Rainwater slides faster', 'Smoke spins prettier'], 0, 'Same aerodynamics on bridges, skyscraper corners, and underwater oil pipes!'),
    quiz: [
      Q('432 Park Avenue and tall slim towers sometimes leave completely open empty "wind-through" floors every 15 stories so that…', ['High-speed storm gusts pass straight through instead of pushing massive broad wall pressure sideways!', 'Helicopters land', 'Birds nest indoors'], 0, 'Porous aerodynamic slots slash sideways vortex suction sharply!'),
      Q('Why does wind shake a cylinder SIDEWAYS perpendicular to the breeze instead of just blowing it downwind?', ['Swirling eddies peel off LEFT then RIGHT alternately (Kármán vortex street), slapping the tower side-to-side!', 'Gravity shifts', 'Air freezes'], 0, 'Same alternating vortex street collapsed Tacoma Narrows Bridge in 1940!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: c.comfy ? 1.0 : 3.2,
      amp: Math.max(8, Math.min(62, c.swayCm * 0.65)),
      speed: c.comfy ? 2.2 : 6.8,
      col: c.comfy ? '#059669' : '#dc2626',
      unitTag: `±${c.swayCm} cm`,
      step1: `${s.twistDeg}° Helical Twist`,
      step2: c.comfy ? 'Vortex Scrambled ✓' : 'Resonant Sway!',
      banner: 'Twisting & stepping tall facades scrambles synchronized wind eddies before towers gallop sideways!',
    }),
  }),
  makeExpLab({
    id: 'arch_thermal_brick',
    topic: 'Architecture & Structural Design',
    lvl: 'Beginner',
    name: 'Adobe thermal mass desert temperature lag',
    blurb: 'Thick rammed-earth adobe walls soak blistering 42 °C noon sun slowly all day—delivering cool interiors by afternoon and gentle warmth at midnight!',
    btn: 'Simulate desert 24h',
    vars: [['wallCm', 'Thick earthen / brick wall depth', 5, 55, 5, 15, 'cm']],
    calc: (s) => {
      const lagHrs = f(s.wallCm * 0.24, 1);
      const swingC = f(26 * Math.exp(-s.wallCm / 22), 1);
      return { lagNum: Number(lagHrs), swingNum: Number(swingC) };
    },
    formula: (s, c) => `${s.wallCm} cm Masonry → Thermal Wave Lag = ${c.lagNum} hrs · Indoor Swing = ±${c.swingNum}°C`,
    main: (c) => ['Thermal phase lag', c.lagNum, 'hrs'],
    read: (c) => [
      ['Heatwave arrival delay', `${c.lagNum} hours`],
      ['Indoor daily temp swing', `±${c.swingNum} °C smooth`],
    ],
    idea: (_s, c) =>
      `High-heat-capacity earth absorbs scorching midday sun slowly like a thermal flywheel! By the time noon heat crosses ${c.lagNum} hours later, cool desert night air sweeps it gently away—holding inside swing to ±${c.swingNum} °C!`,
    goal: G(
      'Achieve a comfortable ≥ 10.0-hour desert heatwave delay keeping indoor swing quietly ≤ ±4.5 °C with zero electric AC!',
      ['Build thick masonry thermal mass walls ≥ 45 cm.', 'Press Simulate desert 24h.'],
      ['45 cm delivers 10.8 hr lag and tiny ±3.4 °C indoor drift!'],
      (_s, c) => c.lagNum >= 10 && c.swingNum <= 4.5,
      (_s, c) => `Lag=${c.lagNum}h (±${c.swingNum}°C). Thicken adobe wall ≥ 45 cm!`
    ),
    predict: Q('Where does passive thermal-mass architecture work BEST: a hot-day / freezing-night dry desert, or a steady muggy tropical swamp?', ['Dry high-swing desert! You flush stored daytime heat right out with cool midnight cross-breezes.', 'Humid swamps', 'Polar icecaps'], 0, 'Thermal flywheels need cool night temperatures to reset cleanly every night!'),
    quiz: [
      Q('Ancient Pueblo cliff dwellings & Moroccan courtyards stay noticeably cooler than modern thin metal sheds because…', ['Thick stone/mud brick stores massive heat per cubic meter while evening shade & courtyards purge warmth!', 'Brick reflects 100%', 'Air stops moving'], 0, 'Traditional vernaculature perfected passive climate physics centuries before AC!'),
      Q('For winter passive solar heating, heavy concrete floors facing sunny south glass store sunshine cleanly only when…', ['Outside walls are ALSO wrapped with exterior foam insulation so stored warmth stays indoors!', 'Windows face North', 'Paint stays white'], 0, 'Thermal mass inside + insulation outside is the golden rule of passive solar!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 1.5,
      amp: Math.max(8, Math.min(58, c.swingNum * 2.8)),
      secondWaveFreq: 1.5,
      speed: 3.5,
      col: '#d97706',
      col2: '#94a3b8',
      unitTag: `±${c.swingNum}°C Inside`,
      step1: `${s.wallCm}cm Earth Mass`,
      step2: `${c.lagNum} hr Delay ✓`,
      banner: 'High thermal mass dampens blistering afternoon outdoor spikes into gentle delayed temperature waves!',
    }),
  }),
  makeExpLab({
    id: 'arch_green_roof',
    topic: 'Architecture & Structural Design',
    lvl: 'Beginner',
    name: 'Stormwater spongy green roof runoff cut',
    blurb: 'Replace bare asphalt concrete roofs with layered sedum soil beds—soak cloudburst rain like a sponge before storm sewers flood rivers!',
    btn: 'Pour 40mm cloudburst',
    vars: [['soilCm', 'Living green-roof soil depth', 0, 30, 5, 5, 'cm']],
    calc: (s) => {
      const retainedPct = Math.round(Math.min(88, s.soilCm * 3.1));
      const peakCut = Math.round(100 - retainedPct);
      return { retainedPct, peakCut, safe: retainedPct >= 62 };
    },
    formula: (s, c) => `${s.soilCm} cm Soil Sponge → Rain Absorbed = ${c.retainedPct}% (Sewer Surge Only ${c.peakCut}%)`,
    main: (c) => ['Stormwater retained', c.retainedPct, '%'],
    read: (c) => [
      ['Cloudburst soaked by roof', `${c.retainedPct}% held cleanly`],
      ['City storm sewer flood surge', `${c.peakCut}% runoff`],
    ],
    idea: (_s, c) =>
      `Paved city rooftops shed 100% of storm rain straight down overwhelmed drains within minutes! Living sedum roof soil holds ${c.retainedPct}% moisture softly for plant transpiration—AND cools scorching roofs 25 °C!`,
    goal: G(
      'Slash urban cloudburst flood runoff cleanly by soaking ≥ 75% of rainfall directly on the rooftop!',
      ['Lay deep extensive green-roof soil substrate ≥ 25 cm.', 'Press Pour 40mm cloudburst.'],
      ['25 cm retains 78% rain cleanly right up top!'],
      (_s, c) => c.retainedPct >= 75,
      (_s, c) => `Only ${c.retainedPct}% retained. Deepen green-roof soil ≥ 25 cm!`
    ),
    predict: Q('Why MUST structural engineers strengthen rooftop beams BEFORE pouring 25 cm of soil on an old flat building?', ['Rain-soaked wet garden soil weighs hundreds of kilograms per square meter—far heavier than plain gravel!', 'Roots crack iron', 'Grass pulls lightning'], 0, 'Always verify structural dead-load capacity before retrofitting intensive green roofs!'),
    quiz: [
      Q('Succulent "Sedum" plants dominate green rooftops worldwide instead of thirsty lawn grass because…', ['Thick waxy desert leaves survive blazing summer droughts & shallow light soils with zero watering!', 'Sedum floats', 'Grass grows upside down'], 0, 'Low-weight drought-hardy sedum mats thrive year-round!'),
      Q('What hidden layer directly underneath rooftop garden soil keeps tree/plant roots from punching leaks into bedrooms below?', ['A tough HDPE root-barrier waterproofing membrane + drainage mat!', 'Dry wood planks', 'Paper cardboard'], 0, 'Modern welded root barriers protect buildings cleanly for 40+ years!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `Sedum Soil ${s.soilCm}cm`,
      midLbl: `Held ${c.retainedPct}%`,
      botLbl: `Drain ${c.peakCut}%`,
      passPct: Math.max(0.08, c.peakCut / 100),
      colTop: '#16a34a',
      colMid: '#78350f',
      colBot: '#0284c7',
      step1: `${s.soilCm} cm Soil Bed`,
      step2: `${c.retainedPct}% Soaked ✓`,
      banner: 'Engineered green-roof soil layers hold surging storm rain like elevated sponges above city streets!',
    }),
  }),
  makeExpLab({
    id: 'arch_prestressed_beam',
    topic: 'Architecture & Structural Design',
    lvl: 'Intermediate',
    name: 'Post-tensioned steel concrete bridge span',
    blurb: 'Concrete crushes giants under squeezing yet snaps easily when pulled! Thread high-tensile steel cables inside and squeeze concrete pre-tight!',
    btn: 'Tension bridge tendons',
    vars: [['preMpa', 'Cable squeeze pre-compression', 0, 20, 2, 4, 'MPa']],
    calc: (s) => {
      const bottomTension = f(14 - s.preMpa, 1);
      const cracked = Number(bottomTension) > 2.5;
      return { tensNum: Number(bottomTension), cracked };
    },
    formula: (s, c) => `Truck Load (+14 MPa Pull) − ${s.preMpa} MPa Cable Squeeze = Net ${c.tensNum} MPa!`,
    main: (c) => ['Net bottom stress', c.tensNum, 'MPa'],
    read: (c) => [
      ['Net concrete bottom tension', `${c.tensNum} MPa (${c.tensNum <= 0 ? 'Pure compression!' : 'Pull tension'})`],
      ['Crack safety status', c.cracked ? 'CRACKED UNDER TRUCKS!' : 'Crack-free prestressed span ✓'],
    ],
    idea: (_s, c) =>
      `Plain concrete cracks at barely 3 MPa pull! Post-tensioned steel cables pull inward with 14+ MPa squeeze BEFORE a single truck crosses—keeping the bottom deck safely in crack-proof compression (${c.tensNum} MPa)!`,
    goal: G(
      'Eliminate ALL concrete cracking tension completely (net stress ≤ 0.0 MPa pure compression!) under heavy truck loads!',
      ['Tension steel tendons ≥ 14 MPa pre-compression.', 'Press Tension bridge tendons.'],
      ['14–20 MPa keeps net bottom stress ≤ 0 MPa crack-free!'],
      (_s, c) => c.tensNum <= 0.0 && !c.cracked,
      (_s, c) => `Bottom still stretched +${c.tensNum} MPa! Crank cable squeeze ≥ 14 MPa!`
    ),
    predict: Q('Try lifting a row of 10 loose thick books horizontally across open air by squeezing ONLY from both ends—how does that explain prestressed bridges?', ['Sideways hand squeeze puts horizontal compression across all joints so the loose stack bridges air cleanly without glue!', 'Gravity reverses', 'Paper sticks statically'], 0, 'That’s literally Eugène Freyssinet’s Nobel-caliber invention of prestressed concrete!'),
    quiz: [
      Q('Why do pre-stressed concrete stadium bleachers & parking-deck slabs curve slightly UPWARD ("camber") before people sit on them?', ['Offset steel tendons near the bottom pull the unloaded beam slightly arched upward—flattening perfectly flat once loaded!', 'Mold errors', 'Sun warps concrete'], 0, 'Smart upward camber hides deflection invisibly!'),
      Q('Reinforced concrete puts plain steel rebar along the BOTTOM of floors specifically because concrete is…', ['10× stronger in squeezing COMPRESSION than pulling TENSION!', 'Unable to set solid', 'Lighter than aluminum'], 0, 'Concrete handles squeeze; steel handles pull!'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: `Load +14 MPa`,
      rightLbl: `Cable −${s.preMpa} MPa`,
      leftVal: 14,
      rightVal: s.preMpa,
      unit: 'MPa',
      tiltDeg: c.tensNum * 1.4,
      step1: `${s.preMpa} MPa Squeeze`,
      step2: c.cracked ? 'Cracked Deck!' : 'Crack-Free ✓',
      banner: 'Pre-squeezing concrete decks with tensioned steel cables keeps heavy truck spans completely crack-free!',
    }),
  }),
  makeExpLab({
    id: 'arch_cross_brace',
    topic: 'Architecture & Structural Design',
    lvl: 'Beginner',
    name: 'Tall-frame diagonal X-bracing shear stiffness',
    blurb: 'Sideways earthquake pushes rack unbraced building squares sideways like shaky bookshelves—bolt crisp X-diagonal braces to stiffen every story!',
    btn: 'Shake building frame',
    vars: [['bracedFloors', 'Stories fitted with diagonal X-braces', 0, 10, 1, 2, 'floors']],
    calc: (s) => {
      const driftCm = f(48 * Math.exp(-s.bracedFloors * 0.24), 1);
      const safe = Number(driftCm) <= 10.0;
      return { driftNum: Number(driftCm), safe };
    },
    formula: (s, c) => `${s.bracedFloors}/10 Braced Stories → Top Earthquake Roof Drift = ${c.driftNum} cm`,
    main: (c) => ['Top earthquake drift', c.driftNum, 'cm'],
    read: (c) => [
      ['Lateral seismic sway drift', `${c.driftNum} cm`],
      ['Frame collapse safety', c.safe ? 'Rigid life-safe structure ✓' : 'Dangerous soft-story lean!'],
    ],
    idea: (_s, c) =>
      `Why do "soft-story" parking-garage ground floors often collapse first in earthquakes? Missing diagonal shear walls concentrate ALL sideways sway into open columns! Full X-bracing cuts drift sharply to ${c.driftNum} cm!`,
    goal: G(
      'Reinforce a 10-story urban building safely below ≤ 8.0 cm sideways seismic drift!',
      ['Install diagonal steel X-braces across ≥ 8 stories.', 'Press Shake building frame.'],
      ['8+ braced stories lock drift neatly ≤ 7.0 cm!'],
      (_s, c) => c.driftNum <= 8.0,
      (_s, c) => `Sway drift=${c.driftNum} cm. Bolt X-bracing across ≥ 8 floors!`
    ),
    predict: Q('Look at John Hancock Center’s giant iconic outer steel X-crosses in Chicago—why put huge X braces right on the outside facade?', ['Massive exterior X-trusses resist fierce lakefront wind & seismic shear far stiffer than buried tiny inner cores!', 'Window cleaning rails', 'Shade classrooms'], 0, 'Exoskeleton diagrid tubes build the lightest tallest towers on Earth!'),
    quiz: [
      Q('Why does a tall thin wood bookshelf wobble dangerously side-to-side UNTIL you nail the thin cardboard backing sheet cleanly onto the back?', ['That thin flat backing board turns into a giant continuous SHEAR WALL blocking parallelogram racking!', 'Cardboard weighs heavy', 'Nails magnetize wood'], 0, 'Plywood shear walls on wooden houses do the exact same job!'),
      Q('In modern high-rise seismic cities, "Buckling-Restrained Braces" bend smoothly like taffy during mega-quakes so that…', ['Controlled ductile metal yielding absorbs quake shock energy safely without snapping!', 'Walls freeze rigid', 'Floors bounce upward'], 0, 'Sacrificial steel energy-dissipating fuses protect primary columns!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Braced', value: s.bracedFloors * 10, max: 100, text: `${s.bracedFloors}/10`, col: '#059669' },
        { label: 'Sway Drift', value: Math.min(50, c.driftNum), max: 50, text: `${c.driftNum} cm`, col: c.safe ? '#0284c7' : '#dc2626' },
      ],
      dialPct: s.bracedFloors / 10,
      dialTitle: 'X-Braces',
      dialText: `${s.bracedFloors} flr`,
      step1: `${s.bracedFloors}/10 Braced`,
      step2: c.safe ? `${c.driftNum} cm Safe ✓` : 'Soft-Story Lean!',
      banner: 'Diagonal X-braces lock rectangular building bays into triangles, halting sideways seismic shear drift!',
    }),
  }),
  makeExpLab({
    id: 'arch_buckling_euler',
    topic: 'Architecture & Structural Design',
    lvl: 'Intermediate',
    name: 'Slender column Euler buckling collapse',
    blurb: 'Long skinny columns don’t squash slowly—they SNAP abruptly sideways at Euler’s P = π²EI / L² critical load! Halving length boosts strength 4×!',
    btn: 'Compress tall column',
    vars: [['heightM', 'Unsupported column height L', 1.5, 8.0, 0.5, 4.0, 'm']],
    calc: (s) => {
      const buckleTons = f(320 / (s.heightM * s.heightM), 1);
      const safe = Number(buckleTons) >= 45;
      return { buckleNum: Number(buckleTons), safe };
    },
    formula: (s, c) => `P_cr = π²EI / (${f(s.heightM, 1)}m)² = ${c.buckleNum} Tons Buckling Limit`,
    main: (c) => ['Euler buckling limit', c.buckleNum, 'tons'],
    read: (c) => [
      ['Sudden snap-sideways limit', `${c.buckleNum} tons`],
      ['Slender column verdict', c.safe ? 'Carries 45+ ton roof cleanly ✓' : 'Danger! Snap-buckles sideways!'],
    ],
    idea: (_s, c) =>
      `Hold a thin plastic ruler vertically and press down—it snaps sideways effortlessly without crushing! Euler’s inverse-square law (1/L²) proves adding a simple mid-height horizontal tie brace cuts L in half and quadruples load to ${c.buckleNum} tons!`,
    goal: G(
      'Support a 60+ ton heavy atrium roof safely against sudden Euler column buckling!',
      ['Shorten unsupported unbraced column height L cleanly ≤ 2.2 m (using mid-height tie beams).', 'Press Compress tall column.'],
      ['2.0 m height boosts buckling strength cleanly to 80.0 tons!'],
      (_s, c) => c.buckleNum >= 60,
      (_s, c) => `Buckles at ${c.buckleNum} tons! Brace unsupported height L ≤ 2.2 m!`
    ),
    predict: Q('If a tall steel column snaps sideways at 20 tons, adding ONE horizontal brace halfway up its middle raises buckling capacity to…', ['4 × 20 = 80 TONS! (Cutting effective length L in half boosts 1/L² fourfold!)', '40 tons', '25 tons'], 0, 'Every slender bridge strut & roof column relies on mid-span bracing against buckling!'),
    quiz: [
      Q('Why does an empty aluminum soda can support a human standing gently on top UNTIL you tap its thin side wall with one finger?', ['Tiny side dents ruin circular cross-section symmetry, triggering catastrophic shell buckling instantaneously!', 'Metal melts from touch', 'Air pushes sideways'], 0, 'Thin-walled aerospace rocket tanks also guard furiously against microscopic dents!'),
      Q('Thick stubby concrete piers fail by crushing straight down, whereas tall skinny timber posts almost always fail by…', ['Sideways elastic Euler buckling!', 'Stretching long', 'Rusting'], 0, 'Slenderness ratio L/r decides crushing vs sideways buckling!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 1.5,
      xMax: 8.0,
      yMin: 0,
      yMax: 150,
      xLabel: 'Unbraced L (m)',
      yLabel: 'Buckle (tons)',
      fn: (x) => Math.min(150, 320 / (x * x)),
      curX: s.heightM,
      curLabel: `${c.buckleNum} T`,
      targetY: 60,
      targetLabel: '60T Roof',
      col: c.safe ? '#059669' : '#dc2626',
      step1: `L = ${f(s.heightM, 1)} m`,
      step2: `${c.buckleNum} Tons Limit`,
      banner: 'Euler’s 1/L² scaling means halving unbraced column height boosts buckling resistance 4-fold!',
    }),
  }),
  makeExpLab({
    id: 'arch_acoustic_hall',
    topic: 'Architecture & Structural Design',
    lvl: 'Intermediate',
    name: 'Concert hall reverberation RT60 shoebox',
    blurb: 'Too-dead drywall ruins violins flat; giant stone cathedrals smear speech into booming mud—Sabine’s 1.8 s decay brings symphonies alive!',
    btn: 'Strike cello chord',
    vars: [['absorbPct', 'Seat & velvet wall absorption α', 10, 75, 5, 30, '%']],
    calc: (s) => {
      const rt60 = f(0.58 / (s.absorbPct / 100), 2);
      const prime = Number(rt60) >= 1.6 && Number(rt60) <= 2.1;
      return { rtNum: Number(rt60), prime };
    },
    formula: (s, c) => `Sabine RT₆₀ = 0.161·V / (${s.absorbPct}% α·S) = ${c.rtNum} sec Reverb Tail`,
    main: (c) => ['Hall reverb RT₆₀', c.rtNum, 's'],
    read: (c) => [
      ['60 dB sound decay tail', `${c.rtNum} seconds`],
      ['Acoustic venue suitability', c.prime ? 'Golden Symphony Hall ✓' : Number(c.rtNum) < 1.3 ? 'Dry Speech Studio' : 'Muddy Cathedral Echo!'],
    ],
    idea: (_s, c) =>
      `Harvard’s Wallace Sabine discovered hall reverberation RT₆₀ = 0.161·V/A purely from volume & plush seat absorption! Keeping RT₆₀ = ${c.rtNum} s wraps lush symphonies in warm glow without blurring crisp notes!`,
    goal: G(
      'Tune world-class classical symphony acoustics right into the golden 1.70–2.05 second RT₆₀ reverb window!',
      ['Balance velvet drapes & padded seat absorption right around 30%.', 'Press Strike cello chord.'],
      ['30% absorption hits 1.93 s ideal Carnegie-Hall warmth!'],
      (_s, c) => c.rtNum >= 1.7 && c.rtNum <= 2.05,
      (_s, c) => `RT60=${c.rtNum}s. Tune absorption right around 30% for 1.70–2.05 s!`
    ),
    predict: Q('Why do modern concert halls pad plush seat cushions cleanly to match clothed human bodies?', ['So orchestra rehearsals in an EMPTY hall sound acoustically identical to sold-out evening crowds!', 'Extra sleep comfort only', 'Cushions hold heat'], 0, 'Empty plastic chairs bounce echo terribly during afternoon rehearsals!'),
    quiz: [
      Q('If a school classroom needs razor-crisp spoken teacher speech clarity (NOT soaring violin glow), architects tune RT₆₀ down near…', ['~0.5–0.7 seconds using acoustic ceiling tiles and carpets!', '4.5 seconds', '10 seconds'], 0, 'Speech syllables smear hopelessly past 1.5 seconds!'),
      Q('Wood slats & irregular "QRD diffusor" wall bumps along side walls beat flat mirrors by…', ['Scattering cozy late-arriving sound evenly around listeners rather than sharp slap-echoes!', 'Blocking bass completely', 'Absorbing 100%'], 0, 'Diffused lateral reflections create lush enveloping concert warmth!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 2.0,
      amp: Math.min(60, 12 + c.rtNum * 12),
      speed: 5.5,
      col: c.prime ? '#d97706' : '#64748b',
      unitTag: `RT60 ${c.rtNum}s`,
      step1: `${s.absorbPct}% Absorbed`,
      step2: c.prime ? 'Symphony Hall ✓' : `${c.rtNum}s Decay`,
      banner: 'Sabine’s equation tunes wall & cushion absorption for crisp speech or lush orchestral warmth!',
    }),
  }),
  makeExpLab({
    id: 'arch_stack_chimney',
    topic: 'Architecture & Structural Design',
    lvl: 'Beginner',
    name: 'Passive solar chimney hot-air stack draft',
    blurb: 'Let warm room air rise naturally up a tall sun-warmed atrium shaft—pulling cool garden breezes cleanly across floors with ZERO fans!',
    btn: 'Open roof louver',
    vars: [['shaftM', 'Vertical thermal stack chimney height', 3, 24, 3, 9, 'm']],
    calc: (s) => {
      const flowMps = f(0.42 * Math.sqrt(s.shaftM), 2);
      const ach = f(Number(flowMps) * 3.8, 1);
      return { flowNum: Number(flowMps), achNum: Number(ach) };
    },
    formula: (s, c) => `Stack Draft v ∝ √${s.shaftM}m = ${c.flowNum} m/s → ${c.achNum} Fresh Air Changes/hr!`,
    main: (c) => ['Fresh air exchanges', c.achNum, '/hr'],
    read: (c) => [
      ['Chimney updraft speed', `${c.flowNum} m/s`],
      ['Zero-fan fresh ventilation', `${c.achNum} air changes/hr`],
    ],
    idea: (_s, c) =>
      `Warm stale air weighs less per cubic meter than cool garden breeze! Tall atriums convert vertical height into buoyancy pressure—pumping ${c.achNum} silent fresh air sweeps/hour naturally like termite mounds!`,
    goal: G(
      'Flush hot stuffy studio air naturally past ≥ 7.0 fresh Air Changes per Hour using pure vertical stack buoyancy!',
      ['Extend solar ventilation shaft height ≥ 21 m.', 'Press Open roof louver.'],
      ['21 m reaches 1.92 m/s updraft -> 7.3 air changes/hr!'],
      (_s, c) => c.achNum >= 7.0,
      (_s, c) => `Only ${c.achNum}/hr. Tall vertical stack height ≥ 21 m!`
    ),
    predict: Q('African savanna termites build towering 5-meter mud chimneys primarily to…', ['Drive natural continuous stack-effect cooling ventilation straight out of underground fungus gardens!', 'Watch eagles', 'Collect rain ice'], 0, 'Biomimetic Harare Eastgate Centre copied termite chimneys to slash AC electricity 90%!'),
    quiz: [
      Q('Where MUST fresh intake windows sit for a tall hot-air roof chimney to pull breezy fresh air smoothly across occupants?', ['Down LOW near shaded ground-floor courtyards so cool outside air sweeps horizontally across rooms upward!', 'Right next to the roof hole', 'Sealed completely shut'], 0, 'Air cannot exit the top chimney unless cool intake opens down below!'),
      Q('Painting the top solar chimney cap matte black facing sun…', ['Heats upper exhaust air hotter, strengthening buoyancy draft suction even on windless afternoons!', 'Cools outgoing gas', 'Blocks flies'], 0, 'Solar thermal chimneys supercharge passive summer cooling!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: 'Cool Garden',
      loadLbl: `${s.shaftM}m Stack`,
      flowSpeed: 0.4 + c.flowNum * 0.75,
      col: '#16a34a',
      gaugePct: Math.min(1, c.achNum / 9),
      step1: `${s.shaftM} m Vertical`,
      step2: `${c.achNum} ACH ✓`,
      banner: 'Buoyant warm air rising up tall shafts draws cool ground-level breezes cleanly without fan motors!',
    }),
  }),
  makeExpLab({
    id: 'arch_cantilever_balcony',
    topic: 'Architecture & Structural Design',
    lvl: 'Intermediate',
    name: 'Steel stadium roof cantilever moment arm',
    blurb: 'Hold massive clear-view stadium roofs projecting out over bleachers with zero front pillars—control giant M = F × L torque!',
    btn: 'Cantilever roof truss',
    vars: [['spanM', 'Unsupported overhang projection L', 6, 36, 3, 15, 'm']],
    calc: (s) => {
      const momentMNm = f(0.18 * s.spanM * s.spanM, 1);
      const anchorTons = Math.round(Number(momentMNm) * 4.2);
      return { momNum: Number(momentMNm), anchorTons };
    },
    formula: (s, c) => `M = ½ w·L² (${s.spanM}m) = ${c.momNum} MN·m → Rear Tie-Down = ${c.anchorTons} Tons`,
    main: (c) => ['Root bending torque', c.momNum, 'MN·m'],
    read: (c) => [
      ['Root cantilever bending moment', `${c.momNum} MN·m`],
      ['Required rear anchor hold', `${c.anchorTons} tons counterweight`],
    ],
    idea: (_s, c) =>
      `Cantilevered diving boards & Frank Lloyd Wright balconies multiply tip weight by LENGTH SQUARED (L²)! Doubling overhang quadruples root anchor torque (${c.momNum} MN·m)—needing deep rear tie-backs!`,
    goal: G(
      'Span an impressive pillar-free 24 m VIP stadium canopy safely anchored cleanly within ≤ 110 MN·m root moment!',
      ['Set overhang span cleanly at 24 m.', 'Press Cantilever roof truss.'],
      ['24 m generates 103.7 MN·m torque needing 436 tons rear counterweight!'],
      (s, c) => s.spanM === 24 && c.momNum <= 110,
      (s, c) => `Span=${s.spanM} m (M=${c.momNum} MN·m). Set span precisely to 24 m!`
    ),
    predict: Q('Unlike a simply-supported floor beam (compression ON TOP), where does a projecting CANTILEVER balcony carry deadly pulling tension?', ['Along the TOP surface near the wall root—where heavy overhang tries to peel top concrete off!', 'Only at tip underside', 'Uniform center'], 0, 'Cantilever rebar steel goes near the TOP surface—mistakes have collapsed real balconies!'),
    quiz: [
      Q('Doubling a balcony’s projection overhang from 3 m out to 6 m multiplies bending torque at the wall root by…', ['Four times (4×) for uniform roof weight!', 'Just 1.5×', 'Half'], 0, 'Both total load weight AND average lever arm double together (2 × 2 = 4×)!'),
      Q('Why do huge cantilevered bridge cranes hang massive concrete blocks far behind the rear mast?', ['Rear counterweight counter-torques heavy front steel lift so foundation tipping stays zero!', 'To hide wires', 'To attract rain'], 0, 'Balanced static moments keep giant cranes upright!'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: `Rear Anchor`,
      rightLbl: `${s.spanM}m Overhang`,
      leftVal: c.anchorTons,
      rightVal: Math.round(c.momNum * 4),
      unit: '',
      tiltDeg: Math.min(18, (s.spanM - 10) * 0.65),
      step1: `${s.spanM} m Project`,
      step2: `${c.momNum} MN·m Root`,
      banner: 'Cantilever moments grow quadratically with span length, demanding stout top tension & rear tie-downs!',
    }),
  }),
  makeExpLab({
    id: 'arch_double_skin',
    topic: 'Architecture & Structural Design',
    lvl: 'Beginner',
    name: 'Double-glass skyscraper winter R-value shield',
    blurb: 'Trap dry Argon gas + invisible Low-E silver coating between twin window panes—slash freezing glass heat loss 4-fold!',
    btn: 'Test winter glass loss',
    vars: [['panes', 'Insulated glass layers (1..3)', 1, 3, 1, 2, 'panes'], ['lowE', 'Low-E infrared foil coat (0=No, 1=Yes)', 0, 1, 1, 1, 'coat']],
    calc: (s) => {
      const rVal = f(0.9 + (s.panes - 1) * 1.6 + s.lowE * (s.panes > 1 ? 1.8 : 0.3), 1);
      const lossW = Math.round(140 / Number(rVal));
      return { rNum: Number(rVal), lossW };
    },
    formula: (_s, c) => `Window Thermal R-Value = R-${c.rNum} → Winter Loss = ${c.lossW} W/m²`,
    main: (c) => ['Window R-value', c.rNum, 'R'],
    read: (c) => [
      ['Insulating R-rating', `R-${c.rNum}`],
      ['Heat escaping per sq meter', `${c.lossW} W/m²`],
    ],
    idea: (_s, c) =>
      `Single-pane glass bleeds heat like an open radiator (R-0.9)! Sealing twin argon gaps + microscopic transparent Low-E silver layers locks cozy indoor infrared light inside at R-${c.rNum} (${c.lossW} W/m²)!`,
    goal: G(
      'Meet strict Arctic Passive-House window standards cleanly achieving ≥ R-5.0 insulation (≤ 28 W/m² leak)!',
      ['Upgrade to Triple-Pane glass (3) WITH Low-E infrared coating (1).', 'Press Test winter glass loss.'],
      ['3 panes + Low-E delivers R-5.9 (only 24 W/m² loss)!'],
      (_s, c) => c.rNum >= 5.0 && c.lossW <= 28,
      (_s, c) => `Currently R-${c.rNum} (${c.lossW} W/m²). Select Triple Pane (3) + Low-E (1)!`
    ),
    predict: Q('Wait—if we widen the empty gap between double-pane glass too far (say 15 cm instead of 1.5 cm), why does insulation get WORSE?', ['Wide spaces let cold and warm air roll in giant swirling convective loops carrying heat across fast!', 'Wide glass cracks', 'Argon turns blue'], 0, 'Tight ~12–16 mm gas gaps friction-stall air convection loops completely!'),
    quiz: [
      Q('How does a transparent Low-E metallic coating keep rooms cozy in winter AND cool in summer?', ['Thin silver atoms pass crisp visible daylight while bouncing invisible long-wave infrared heat right back!', 'It blocks blue sky', 'It sucks solar electricity'], 0, 'Spectrally selective glass decouples bright views from heat leakage!'),
      Q('Why do builders inject heavy ARGON or KRYPTON gas between window panes instead of regular air?', ['Heavier sluggish Argon molecules move slower and conduct ~33% less heat than nitrogen/oxygen!', 'Argon glows neon', 'Air explodes'], 0, 'Heavy inert noble gases cut gas conduction effortlessly!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `${s.panes}-Pane Glass`,
      midLbl: s.lowE ? 'Low-E + Argon' : 'Plain Air Gap',
      botLbl: `Loss ${c.lossW}W/m²`,
      passPct: Math.min(0.95, c.lossW / 160),
      colTop: '#38bdf8',
      colMid: '#94a3b8',
      colBot: '#ef4444',
      step1: `${s.panes} Panes${s.lowE ? ' + LowE' : ''}`,
      step2: `R-${c.rNum} (${c.lossW}W)`,
      banner: 'Multi-pane Argon seals and Low-E infrared mirrors cut building window heat escape up to 5×!',
    }),
  }),
  makeExpLab({
    id: 'arch_spiral_ramp',
    topic: 'Architecture & Structural Design',
    lvl: 'Beginner',
    name: 'Universal 1:12 accessibility ramp slope',
    blurb: 'Every 1 meter vertical climb needs 12 horizontal meters of gentle ramp run—design inclusive museums & transit hubs effortless for every wheel!',
    btn: 'Check ramp slope',
    vars: [['riseM', 'Floor vertical climb height', 0.5, 3.0, 0.5, 1.5, 'm'], ['runM', 'Horizontal ramp length', 4, 42, 2, 18, 'm']],
    calc: (s) => {
      const ratio = f(s.runM / s.riseM, 1);
      const pct = f((s.riseM / s.runM) * 100, 1);
      const ada = Number(ratio) >= 12.0;
      return { ratioNum: Number(ratio), pctNum: Number(pct), ada };
    },
    formula: (s, c) => `${f(s.runM, 0)}m Run ÷ ${f(s.riseM, 1)}m Rise = 1:${c.ratioNum} (${c.pctNum}% Grade)`,
    main: (c) => ['Ramp grade percentage', c.pctNum, '%'],
    read: (c) => [
      ['Slope run-to-rise ratio', `1 : ${c.ratioNum} (${c.pctNum}%)`],
      ['ADA universal access', c.ada ? 'Comfortable 1:12+ roll ✓' : 'Danger! Too steep to climb!'],
    ],
    idea: (_s, c) =>
      `Steep ramps turn wheelchairs backward like ski slopes! Keeping 1:12 or gentler (${c.pctNum}%) holds gravity push force to just ~8% of rider weight—letting Guggenheim ramps & train stations welcome everyone cleanly!`,
    goal: G(
      'Design a compliant ≤ 8.3% (1:12+) universal ramp climbing cleanly up a 2.0 m museum mezzanine!',
      ['Set climb height to 2.0 m and extend horizontal ramp length cleanly ≥ 24 m.', 'Press Check ramp slope.'],
      ['24 m run ÷ 2.0 m rise hits exact 1:12.0 (8.3% ADA max)!'],
      (s, c) => s.riseM >= 2.0 && c.ada,
      (s, c) => s.riseM < 2.0 ? 'Set climb ≥ 2.0 m first!' : `Too steep 1:${c.ratioNum} (${c.pctNum}%). Extend ramp run ≥ 24 m!`
    ),
    predict: Q('Walking up a smooth 1:12 inclined ramp pushes against only what fraction of your full body weight compared to climbing straight up?', ['1/12th (~8.3%)—trading gentle long ramp distance for effortless mechanical advantage!', '50%', '100%'], 0, 'Inclined planes turn steep climbs into comfortable rolling ramps!'),
    quiz: [
      Q('Why do long accessibility ramps ALWAYS include flat 1.5 m level rest landings every 9 meters (or 75 cm rise)?', ['To let manual wheelchair users pause hands safely without rolling backwards AND allow 90° U-turn switchbacks!', 'To save concrete', 'Drain water'], 0, 'Thoughtful human ergonomics make cities usable for strollers, luggage, and wheelchairs alike!'),
      Q('Adding curb-cut ramps at street corners originally built for wheelchairs famously sparked the "Curb-Cut Effect"—helping…', ['Delivery carts, strollers, cyclists, travelers with rolling suitcases, and seniors ALL simultaneously!', 'Only cars', 'Nobody else'], 0, 'Universal inclusive engineering lifts everyone!'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: `Rise ${f(s.riseM, 1)}m`,
      rightLbl: `Run ${s.runM}m`,
      leftVal: s.riseM * 10,
      rightVal: s.runM,
      unit: '',
      tiltDeg: Math.min(24, Number(c.pctNum) * 0.9),
      step1: `Ratio 1:${c.ratioNum}`,
      step2: c.ada ? 'Accessible ✓' : 'Too Steep!',
      banner: 'Stretching horizontal run length 12× vertical rise drops climbing force cleanly below 8.3%!',
    }),
  }),
  makeExpLab({
    id: 'arch_base_isolation',
    topic: 'Architecture & Structural Design',
    lvl: 'Intermediate',
    name: 'Rubber-lead seismic base-isolation bearings',
    blurb: 'Float an entire hospital atop flexible steel-and-rubber pads—let ground quake violently sideways underneath while calm upper floors glide softly!',
    btn: 'Trigger M7.5 quake',
    vars: [['softness', 'Isolator rubber flexibility (0=Rigid..10=Soft)', 0, 10, 1, 2, 'pad']],
    calc: (s) => {
      const floorG = f(0.85 * Math.exp(-s.softness * 0.16), 2);
      const saved = Number(floorG) <= 0.22;
      return { gNum: Number(floorG), saved };
    },
    formula: (_s, c) => `Period Decoupled → Operating-Room Shake = ${c.gNum} g ${c.saved ? '(Glass Vials Intact! ✓)' : '(Shelves Shattering!)'}`,
    main: (c) => ['Hospital floor shock', c.gNum, 'g'],
    read: (c) => [
      ['Transmitted quake acceleration', `${c.gNum} g`],
      ['ICU surgical safety', c.saved ? 'Operating lamps calm & intact ✓' : 'Violent violent wall whip!'],
    ],
    idea: (_s, c) =>
      `Fixed foundations yank rigid buildings right at 0.85 g violently! Sliding flexible rubber-lead pads decouples the structure cleanly—cutting shock acceleration down to ${c.gNum} g like smooth shock absorbers!`,
    goal: G(
      'Protect delicate hospital operating rooms under a massive M7.5 earthquake—cutting floor acceleration cleanly ≤ 0.20 g!',
      ['Mount structure on high-flexibility rubber-lead isolators (9 or 10).', 'Press Trigger M7.5 quake.'],
      ['Flexibility 9–10 isolates shock down cleanly to 0.17–0.20 g!'],
      (_s, c) => c.gNum <= 0.2,
      (_s, c) => `Hospital shaking at ${c.gNum} g! Soften isolator bearings ≥ 9!`
    ),
    predict: Q('Why do seismic base-isolated buildings surround their basement ground floor with an empty 60 cm wide open trench ("moat")?', ['So the building can slide smoothly 40 cm over soft bearings WITHOUT slamming into outer sidewalk concrete walls!', 'For rainwater storage', 'Security fence'], 0, 'Flexible moat gaps & stretchy utility pipes let whole buildings surf quakes cleanly!'),
    quiz: [
      Q('How do laminated lead-rubber bearings prevent an isolated building from swaying softly forever like a giant bowl of jelly?', ['A solid central lead core yields slightly back-and-forth, turning kinetic sway safely into gentle warmth (hysteretic damping)!', 'Magnets snap locks', 'Fans blow wind'], 0, 'Elastic rubber flexibility + energy-damping lead core = gold-standard hospital seismic armor!'),
      Q('Why does shifting a building’s natural sway period UP from 0.5 s to 3.5 s protect it from typical earthquakes?', ['Earthquakes shake violently fast (~0.2–1.0 s); pushing natural period far past 3 s jumps completely off seismic resonance!', 'Long periods absorb oxygen', 'Ground stops moving'], 0, 'Detuning off dominant quake frequencies slashes G-forces 4-to-5-fold!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: c.saved ? 0.9 : 4.5,
      amp: Math.max(8, Math.min(62, c.gNum * 70)),
      speed: c.saved ? 2 : 8,
      col: c.saved ? '#059669' : '#dc2626',
      unitTag: `${c.gNum} g Shock`,
      step1: `Isolator ${s.softness}/10`,
      step2: c.saved ? '0.20g Calm ✓' : 'Violent Whip!',
      banner: 'Flexible lead-rubber foundation bearings decouple upper hospital floors smoothly from roaring seismic waves!',
    }),
  }),
];
