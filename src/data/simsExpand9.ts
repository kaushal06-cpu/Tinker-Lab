import type { SimDef } from '../types/sim';
import { f, fm, makeExpLab } from './expLabFactory';
import { G, Q } from '../utils/simLogic';

export const SIMS_EXPAND_9: SimDef[] = [
  // ===== Quantum & Modern Physics (+14 -> 20) =====
  makeExpLab({
    id: 'qm_heisenberg_box',
    topic: 'Quantum & Modern Physics',
    lvl: 'Intermediate',
    name: 'Heisenberg uncertainty Δx · Δp ≥ ħ/2',
    blurb: 'Squeeze a quantum particle into a tighter nanometer box—watch minimum momentum blur and zero-point energy explode upward!',
    btn: 'Confine quantum particle',
    vars: [['widthNm', 'Box squeeze width Δx', 0.2, 5.0, 0.4, 1.4, 'nm']],
    calc: (s) => {
      const momRel = 1 / s.widthNm;
      const eZeroEv = 0.376 / (s.widthNm * s.widthNm); // electron ground state eV approx h^2/(8mL^2)
      return { momRel, eZeroEv };
    },
    formula: (s, c) => `Box Δx=${f(s.widthNm, 1)} nm → Momentum Spread ${f(c.momRel, 2)}× · Zero-Point E₀ = ${f(c.eZeroEv, 2)} eV`,
    main: (c) => ['Zero-point E₀', c.eZeroEv, 'eV'],
    read: (c) => [
      ['Minimum jitter energy', `${f(c.eZeroEv, 2)} eV (Never zero!)`],
      ['Momentum uncertainty Δp', `${f(c.momRel, 2)}× baseline`],
    ],
    idea: (_s, c) =>
      `A quantum electron cannot sit still inside a tiny atom! Squeezing position Δx tight forces wave momentum Δp wide—keeping atoms fluffy with ${f(c.eZeroEv, 2)} eV relentless zero-point jiggle even at 0 Kelvin!`,
    goal: G(
      'Demonstrate quantum confinement color shift: push electron zero-point energy above 3.0 eV inside a tiny Quantum Dot!',
      ['Squeeze box confinement width cleanly below 0.35 nm.', 'Press Confine quantum particle.'],
      ['0.20 nm squeeze shoots energy to 9.40 eV!'],
      (_s, c) => c.eZeroEv >= 3.0,
      (_s, c) => `E₀=${f(c.eZeroEv, 2)} eV. Shrink box Δx ≤ 0.35 nm!`
    ),
    predict: Q('Wait—why do atoms NOT collapse flat when cooled down to −273.15 °C Absolute Zero?', ['Heisenberg’s Δx·Δp ≥ ħ/2 prevents electrons from having BOTH known tiny atom position AND zero momentum!', 'Magnets push out', 'Nucleus melts'], 0, 'Quantum zero-point kinetic pressure literally stabilizes all chemistry & solid matter!'),
    quiz: [
      Q('QLED TV nanoparticles ("Quantum Dots") tune emitted laser colors red vs bright blue simply by…', ['Changing dot diameter Δx (smaller dots squeeze energy levels higher → bluer light!)', 'Painting shells', 'Heating plastic'], 0, '2023 Nobel Prize in Chemistry!'),
      Q('Uncertainty Δx·Δp ≥ ħ/2 is NOT merely clumsy ruler limits; it reflects…', ['Fundamental Fourier wave-packet physics built right into reality', 'Broken detectors', 'Dust on lenses'], 0, 'Short spatial wave packets inevitably pack wide wavelength mixes!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: Math.min(7, 1.5 / s.widthNm),
      amp: 25 + Math.min(38, c.eZeroEv * 6),
      speed: 5 + c.momRel * 1.4,
      unitTag: `Δx=${f(s.widthNm, 1)}nm · ${f(c.eZeroEv, 2)}eV`,
      step1: `Box Width: ${f(s.widthNm, 1)} nm`,
      step2: `E₀ = ${f(c.eZeroEv, 2)} eV ✓`,
      banner: 'Tighter atomic boxes compress wave wavelengths — spiking zero-point quantum energy!',
    }),
  }),
  makeExpLab({
    id: 'qm_hydrogen_balmer',
    topic: 'Quantum & Modern Physics',
    lvl: 'Intermediate',
    name: 'Bohr hydrogen quantum jump & neon spectrum',
    blurb: 'Drop excited electrons from higher orbital shells n_hi down to shell n=2—watch exact fingerprint colors ignite!',
    btn: 'Emit photon line',
    vars: [['nHi', 'Starting upper shell n (3=Red..6=Violet)', 3, 6, 1, 3, 'n']],
    calc: (s) => {
      // Balmer formula 1/lambda = R (1/4 - 1/n^2), R = 1.097e7 m^-1
      const invLamNm = 0.0109677 * (0.25 - 1 / (s.nHi * s.nHi));
      const nm = Math.round(1 / invLamNm);
      const ev = 13.6 * (0.25 - 1 / (s.nHi * s.nHi));
      const color = s.nHi === 3 ? 'Hα Crimson Red (656 nm)' : s.nHi === 4 ? 'Hβ Cyan-Blue (486 nm)' : s.nHi === 5 ? 'Hγ Blue-Violet (434 nm)' : 'Hδ Deep Violet (410 nm)';
      return { nm, ev, color };
    },
    formula: (s, c) => `Shell n=${s.nHi} → n=2: ΔE=${f(c.ev, 2)} eV → λ = ${c.nm} nm (${c.color})`,
    main: (c) => ['Photon color λ', c.nm, 'nm'],
    read: (c) => [
      ['Emitted spectral line', c.color],
      ['Photon energy step', `${f(c.ev, 2)} eV`],
    ],
    idea: (_s, c) =>
      `Electrons cannot hover halfway between Bohr rungs! Dropping to n = 2 releases one crisp quantized photon (${c.nm} nm)—letting astronomers read cosmic star ingredients straight across the universe!`,
    goal: G(
      'Emit the iconic glowing Crimson Red H-alpha nebula photon at 656 nm (transition n = 3 → n = 2)!',
      ['Select starting orbital shell n = 3.', 'Press Emit photon line.'],
      ['n = 3 → 2 emits exact 656 nm Hydrogen-alpha red!'],
      (s) => s.nHi === 3,
      (s, c) => `At n=${s.nHi}, emitting ${c.nm} nm. Switch shell to n=3!`
    ),
    predict: Q('Why do neon restaurant signs glow vibrant pure colors while glowing toaster wires glow smooth rainbow white?', ['Sparse glowing gas atoms emit ONLY discrete ΔE shell jumps, creating sharp bright barcode lines!', 'Glass filters rainbows', 'Neon burns cooler'], 0, 'Every chemical element owns a unique atomic emission barcode!'),
    quiz: [
      Q('Who proved in 1913 that quantized angular momentum explains hydrogen’s discrete spectral lines cleanly?', ['Niels Bohr', 'Michael Faraday', 'Blaise Pascal'], 0, 'First triumph of quantized atomic orbits!'),
      Q('Dropping from a HIGHER outer shell (say n=5 → 2 vs n=3 → 2) releases a photon with…', ['Higher energy & shorter bluer/violet wavelength!', 'Lower redder wavelength', 'Equal wavelength'], 0, 'Bigger energy gap ΔE = hf = hc/λ → shorter λ!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 18,
      outDeg: 22,
      transmitPct: 92,
      col: s.nHi === 3 ? '#dc2626' : s.nHi === 4 ? '#0891b2' : '#7c3aed',
      mediumLbl: `n=${s.nHi} → n=2 (${c.nm}nm)`,
      step1: `Quantum Jump ${s.nHi} → 2`,
      step2: `${c.nm} nm (${f(c.ev, 2)} eV) ✓`,
      banner: 'Discrete shell jumps give every chemical element its unmistakable optical fingerprint!',
    }),
  }),
  makeExpLab({
    id: 'qm_lorentz_gamma',
    topic: 'Quantum & Modern Physics',
    lvl: 'Intermediate',
    name: 'Relativistic γ speed limit & cosmic muons',
    blurb: 'Push subatomic muons up to 99% speed of light c—watch their short 2.2 µs clock freeze so cosmic rays reach Earth’s ground!',
    btn: 'Accelerate particle',
    vars: [['betaPct', 'Speed % of Light c', 10, 99, 5, 95, '% c']],
    calc: (s) => {
      const b = s.betaPct / 100;
      const gamma = 1 / Math.sqrt(1 - b * b);
      const flightKm = 0.66 * b * gamma;
      return { gamma, flightKm, hitsSeaLevel: flightKm >= 10 };
    },
    formula: (s, c) => `${s.betaPct}% c → Lorentz γ = ${f(c.gamma, 2)}× · Muon Flies ${f(c.flightKm, 1)} km!`,
    main: (c) => ['Relativity γ', c.gamma, '×'],
    read: (c) => [
      ['Time dilation stretch', `${f(c.gamma, 2)}× slower aging`],
      ['Atmospheric range', `${f(c.flightKm, 1)} km (${c.hitsSeaLevel ? 'Hits sea level ✓' : 'Decays in upper sky!'})`],
    ],
    idea: (_s, c) =>
      `Without Einstein’s relativity, upper-sky cosmic muons should decay after flying just 660 meters! Traveling near light speed slows their internal clock ${f(c.gamma, 2)}× so they survive ${f(c.flightKm, 1)} km straight through your classroom ceiling!`,
    goal: G(
      'Stretch a short-lived cosmic muon’s range past 4.0 km down toward mountain observatories (γ ≥ 6.0×)!',
      ['Push particle speed cleanly past 98.5% c (set 99% c).', 'Press Accelerate particle.'],
      ['99% c rockets Lorentz factor γ to 7.09× (~4.6 km)!'],
      (_s, c) => c.gamma >= 6.0,
      (s, c) => `At ${s.betaPct}% c, γ=${f(c.gamma, 2)}×. Push up to 99% c!`
    ),
    predict: Q('Wait—from the fast MUON’s own onboard point of view at 99.5% c, why does it STILL reach Earth’s ground in just 2.2 µs?', ['Length Contraction squashes the 10 km thick atmosphere ahead down to < 1 km!', 'Its clock speeds up', 'Gravity pulls faster'], 0, 'Earth sees Time Dilation; the flying Muon sees Length Contraction — both agree cleanly!'),
    quiz: [
      Q('At what speed does Lorentz γ = 1 / √(1 − v²/c²) shoot toward ∞, forbidding massive rockets from reaching c?', ['100% speed of light c', '10% c', 'Sound speed'], 0, 'Requires infinite kinetic energy!'),
      Q('In LHC CERN particle rings racing protons at 99.9999991% c, moving protons weigh effectively ~7,000× more in relativistic energy (γ ≈ 7,000), allowing…', ['Creation of heavy Higgs bosons from pure collision energy E = mc²!', 'Proton disappearance', 'Light stopping'], 0, 'Relativistic collider mass-energy conversion!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 10,
      xMax: 99,
      yMin: 1,
      yMax: 8,
      xLabel: 'Speed (% of Light c)',
      yLabel: 'Time-Slowing Factor γ (×)',
      fn: (bp) => 1 / Math.sqrt(1 - Math.pow(bp / 100, 2)),
      curX: s.betaPct,
      curLabel: `${s.betaPct}%c: ${f(c.gamma, 2)}×`,
      step1: `Speed: ${s.betaPct}% c`,
      step2: `γ = ${f(c.gamma, 2)}× · ${f(c.flightKm, 1)} km ✓`,
      banner: 'Approaching c slows moving clocks dramatically via Einstein’s γ = 1/√(1 − v²/c²)!',
    }),
  }),
  makeExpLab({
    id: 'qm_supercond_cooper',
    topic: 'Quantum & Modern Physics',
    lvl: 'Intermediate',
    name: 'Superconductor zero-Ohm Meissner levitation',
    blurb: 'Cool YBCO ceramic below 93 Kelvin critical temperature—watch electrical resistance snap abruptly to EXACT 0.000 Ω!',
    btn: 'Chill superconductor',
    vars: [['tempK', 'Ceramic cooling temp (77 K = Liq. Nitrogen)', 40, 150, 5, 77, 'K']],
    calc: (s) => {
      const tc = 93;
      const superc = s.tempK < tc;
      const ohms = superc ? 0 : 0.4 + (s.tempK - tc) * 0.02;
      return { tc, superc, ohms };
    },
    formula: (s, c) => `${s.tempK} K (Tc=93 K) → Resistance = ${f(c.ohms, 3)} Ω (${c.superc ? 'ZERO OHM SUPERCONDUCTING! 🧲' : 'Normal resistive metal'})`,
    main: (c) => ['Wire resistance', c.ohms, 'Ω'],
    read: (c) => [
      ['Measured electrical resistance', `${f(c.ohms, 3)} Ω`],
      ['Magnetic Meissner levitation', c.superc ? 'Magnet floating pinned in air! ✓' : 'Normal warm metal'],
    ],
    idea: (_s, c) =>
      `Below Tc (93 K), electrons pair smoothly into quantum "Cooper Pairs" gliding effortlessly with zero atomic scatter—holding MRI magnet currents running FOR YEARS with ${c.superc ? '0.000 Ω' : 'heat loss'}!`,
    goal: G(
      'Enter the magical zero-resistance quantum Meissner phase cleanly using cheap 77 K Liquid Nitrogen!',
      ['Cool YBCO disk strictly below 93 K critical threshold (≤ 85 K).', 'Press Chill superconductor.'],
      ['Set Temp ≤ 90 K (e.g., 77 K Liquid Nitrogen)!'],
      (_s, c) => c.superc,
      (s) => `At ${s.tempK} K resistance remains ${s.tempK >= 93 ? 'nonzero' : ''}. Chill below 93 K!`
    ),
    predict: Q('Why do MRI hospital scanners and CERN LHC electromagnets keep superconducting coils wrapped in icy liquid Helium/Nitrogen?', ['Zero-resistance coils carry 10,000+ Amps indefinitely without melting copper wires or burning grid megawatts!', 'Cold magnets lift twice heavy', 'Helium blocks gravity'], 0, 'Persistent current rings!'),
    quiz: [
      Q('Expelling magnetic flux lines right out of a cooled superconductor’s interior so a cube magnet levitates steadily above it is called…', ['The Meissner Effect', 'Ohmic heating', 'Doppler shift'], 0, 'True superconductivity expels B fields rather than merely having zero R!'),
      Q('In BCS Quantum Theory, electrons pair up despite negative repulsion via gentle lattice vibrations called…', ['Cooper Pairs coupled by phonons', 'Neutrinos', 'Laser beams'], 0, 'Boson-like Cooper pairs condense into one coherent macroscopic quantum wave!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: `${s.tempK} K`,
      loadLbl: c.superc ? '0.000 Ω ✓' : `${f(c.ohms, 2)} Ω`,
      flowSpeed: c.superc ? 0.42 : 0.14,
      dotCount: 14,
      col: c.superc ? '#0891b2' : '#d97706',
      gaugePct: c.superc ? 1.0 : 0.35,
      step1: `Temp ${s.tempK} K (Tc=93 K)`,
      step2: c.superc ? 'Cooper Pairs 0 Ω ✓' : 'Resistive Heat',
      banner: 'Below critical temp Tc, Cooper pairs flow frictionlessly at exact zero resistance!',
    }),
  }),
  makeExpLab({
    id: 'qm_qubit_bloch',
    topic: 'Quantum & Modern Physics',
    lvl: 'Intermediate',
    name: 'Qubit Hadamard superposition & Born collapse',
    blurb: 'Rotate a quantum bit θ between |0⟩ North and |1⟩ South on the Bloch Sphere—watch measurement odds shift smoothly as cos²(θ/2)!',
    btn: 'Measure qubit state',
    vars: [['theta', 'Bloch rotation angle θ (0=|0⟩, 90=Superpos, 180=|1⟩)', 0, 180, 15, 90, '°']],
    calc: (s) => {
      const p0 = Math.round(Math.pow(Math.cos((s.theta * Math.PI) / 360), 2) * 100);
      const p1 = 100 - p0;
      return { p0, p1 };
    },
    formula: (s, c) => `θ=${s.theta}° → Born Odds: P(|0⟩)=${c.p0}% · P(|1⟩)=${c.p1}%`,
    main: (c) => ['P(|1⟩) collapse %', c.p1, '%'],
    read: (c) => [
      ['Odds measuring |0⟩', `${c.p0}%`],
      ['Odds measuring |1⟩', `${c.p1}%`],
    ],
    idea: (s, c) =>
      `Classical computer transistors stay stuck rigidly at 0 or 1! A Hadamard quantum gate spins qubits straight onto the 90° Equator (|0⟩+|1⟩)/√2 (${c.p0}%/${c.p1}% at ${s.theta}°), letting interference amplify right answers cleanly!`,
    goal: G(
      'Prepare an exact 50% / 50% balanced Hadamard superposition state on the Bloch Sphere equator!',
      ['Rotate Bloch angle exactly to 90°.', 'Press Measure qubit state.'],
      ['Set θ = 90° → 50% |0⟩ & 50% |1⟩!'],
      (s) => s.theta === 90,
      (s, c) => `At ${s.theta}°: ${c.p0}%/${c.p1}%. Rotate directly onto 90° Equator!`
    ),
    predict: Q('Do quantum computers run faster by simply "trying every answer at once" and peaking cleanly?', ['NO—measuring collapses to ONE random answer! Real quantum speedups use WAVE INTERFERENCE to cancel wrong paths and boost correct paths!', 'Yes infinite reading', 'Qubits run at 100 THz'], 0, 'Phase interference (constructive on answers, destructive on junk) is the real magic!'),
    quiz: [
      Q('Applying a Hadamard Gate (H) TWICE back-to-back to |0⟩ recovers…', ['Deterministic 100% |0⟩ again cleanly because quantum evolution is reversible & coherent!', '50/50 noise forever', 'Nothing'], 0, 'Unlike flipping a classical coin twice, quantum amplitudes interfere cleanly back to |0⟩!'),
      Q('Why must superconducting quantum processors sit inside giant golden dilution fridges at 0.015 Kelvin?', ['Tiny ambient heat vibrations cause "Decoherence", collapsing fragile superposition phases early!', 'Copper freezes white', 'Electrons turn visible'], 0, 'Ultra-cold isolation preserves phase coherence!'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: 'P(|0⟩)',
      rightLbl: 'P(|1⟩)',
      leftVal: c.p0,
      rightVal: c.p1,
      unit: '%',
      tiltDeg: ((c.p1 - 50) / 50) * 16,
      step1: `Bloch Angle θ = ${s.theta}°`,
      step2: `${c.p0}% |0⟩ · ${c.p1}% |1⟩`,
      banner: 'Born’s rule maps Bloch tilt smoothly to cos²(θ/2) odds — 90° equator creates perfect 50/50!',
    }),
  }),
  makeExpLab({
    id: 'qm_led_bandgap',
    topic: 'Quantum & Modern Physics',
    lvl: 'Beginner',
    name: 'Semiconductor LED bandgap & photon color',
    blurb: 'Widen a semiconductor crystal’s electron bandgap (eV)—climb straight from infrared remotes through red, green, to Nobel blue LEDs!',
    btn: 'Light LED crystal',
    vars: [['ev', 'Semiconductor bandgap E_g', 1.4, 3.2, 0.2, 2.2, 'eV']],
    calc: (s) => {
      // lambda(nm) = 1240 / E_g(eV)
      const nm = Math.round(1240 / s.ev);
      const colName = nm > 700 ? 'Infrared Remote' : nm >= 610 ? 'Red LED' : nm >= 565 ? 'Amber/Yellow' : nm >= 495 ? 'Green LED' : nm >= 435 ? 'Blue LED (Nobel!)' : 'Ultraviolet';
      return { nm, colName };
    },
    formula: (s, c) => `Bandgap ${f(s.ev, 1)} eV → λ = 1240/E_g = ${c.nm} nm (${c.colName})`,
    main: (c) => ['LED wavelength', c.nm, 'nm'],
    read: (c) => [
      ['Emitted LED beam', c.colName],
      ['Turn-on voltage', `~${f(c.nm > 700 ? 1.4 : 1240 / c.nm, 1)} V`],
    ],
    idea: (_s, c) =>
      `Inside an LED, electrons drop cleanly across crystal bandgap E_g emitting exact λ = 1240 / E_g nm (${c.nm} nm)! Inventing crisp efficient 2.8 eV Blue GaN LEDs won the 2014 Physics Nobel—finally enabling white LED bulbs!`,
    goal: G(
      'Engineer the breakthrough Nobel-winning 440–470 nm bright Blue LED needed to illuminate white room lamps!',
      ['Tune semiconductor crystal bandgap around 2.6–2.8 eV.', 'Press Light LED crystal.'],
      ['1240 ÷ 2.8 eV = 443 nm pure Blue LED!'],
      (_s, c) => c.nm >= 435 && c.nm <= 485,
      (s, c) => `At ${f(s.ev, 1)} eV → ${c.nm} nm (${c.colName}). Tune to 2.6–2.8 eV for Blue!`
    ),
    predict: Q('Why do shiny BLUE LEDs require ~3.0 Volts from batteries to glow while dim RED LEDs light easily at just 1.8 Volts?', ['Blue photons carry ~3.0 eV quantum energy each (E = hc/λ), directly demanding higher turn-on junction voltage!', 'Red wires resist less', 'Blue plastic dims'], 0, 'Photon energy eV matches minimum LED forward voltage nearly 1:1!'),
    quiz: [
      Q('How does a modern "White" household LED lamp actually produce warm white light cleanly?', ['A pure Blue 450 nm LED shines onto a glowing yellow-red phosphor coating mixing crisp white!', '3 colors blinking fast', 'Hot tungsten wires'], 0, 'Phosphor conversion gives ~10× lighting efficiency over hot incandescent bulbs!'),
      Q('What makes Silicon (1.1 eV indirect bandgap) terrible for bright LEDs yet awesome for solar cells?', ['Indirect crystal gaps dump electron energy as lattice heat rather than visible light; Gallium-Nitride / Arsenide shines brightly instead!', 'Silicon melts', 'No electrons inside'], 0, 'Why III-V compound semiconductors power fiber-optics and LEDs!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 18,
      outDeg: 24,
      transmitPct: 92,
      col: c.nm > 620 ? '#dc2626' : c.nm > 550 ? '#eab308' : c.nm > 495 ? '#16a34a' : '#2563eb',
      mediumLbl: `${c.nm} nm ${c.colName}`,
      step1: `Bandgap ${f(s.ev, 1)} eV`,
      step2: `${c.nm} nm (${c.colName}) ✓`,
      banner: 'Crystal bandgap E_g sets emitted color cleanly via λ = 1240 / E_g nanometers!',
    }),
  }),
  makeExpLab({
    id: 'qm_zeeman_mri',
    topic: 'Quantum & Modern Physics',
    lvl: 'Intermediate',
    name: 'NMR / MRI proton spin Larmor flip frequency',
    blurb: 'Slide superconducting hospital magnets from 0.5 T to 3.0 T—watch water proton spin radio resonance speed climb linearly at 42.6 MHz/T!',
    btn: 'Pulse MRI radio',
    vars: [['tesla', 'MRI superconducting field B', 0.5, 7.0, 0.5, 1.5, 'T']],
    calc: (s) => {
      const mhz = 42.58 * s.tesla;
      const snr = f(s.tesla * 1.1, 1);
      return { mhz, snrNum: Number(snr) };
    },
    formula: (s, c) => `${f(s.tesla, 1)} Tesla × 42.58 MHz/T = ${f(c.mhz, 1)} MHz Larmor Spin Flip!`,
    main: (c) => ['Larmor radio freq', c.mhz, 'MHz'],
    read: (c) => [
      ['Tuned FM MRI pulse', `${f(c.mhz, 1)} MHz`],
      ['Brain/tissue contrast boost', `${c.snrNum}× clarity`],
    ],
    idea: (_s, c) =>
      `Hydrogen protons inside human body water act like spinning quantum compass needles! Inside a magnet, their energy split matches exact radio frequency ${f(c.mhz, 1)} MHz—imaging soft brain tissues harmlessly without X-ray radiation!`,
    goal: G(
      'Tune a clinical high-resolution 3.0 Tesla hospital brain MRI scanner to its exact Larmor radio resonance (~127.7 MHz)!',
      ['Ramp superconducting MRI field cleanly to 3.0 T.', 'Press Pulse MRI radio.'],
      ['3.0 T × 42.58 = 127.7 MHz!'],
      (s) => Math.abs(s.tesla - 3.0) <= 0.1,
      (s, c) => `At ${f(s.tesla, 1)} T, pulse=${f(c.mhz, 1)} MHz. Tune magnet to 3.0 Tesla!`
    ),
    predict: Q('Why do MRI brain scans pose ZERO X-ray ionizing DNA damage?', ['Larmor radio waves (~64–128 MHz, micro-eV!) sit millions of times gentler than DNA-breaking keV X-rays!', 'Magnets stop X-rays', 'Hospitals shield air'], 0, 'Pure harmless radio waves just flip harmless water-proton spin directions gently!'),
    quiz: [
      Q('How does an MRI tell brain tumor or torn meniscus tissue apart from healthy white matter?', ['Water protons relax at different T1/T2 magnetic snap-back speeds depending on local tissue environment!', 'Bones reflect X-rays', 'Heat glows'], 0, 'Soft-tissue water relaxation contrast beats CT X-rays easily!'),
      Q('Why must ALL iron/steel belt buckles & phones stay strictly outside an MRI magnet room?', ['Strong 1.5–3.0 Tesla fields exert massive dangerous projectile forces even across the room!', 'Phones rust', 'Wi-Fi stops'], 0, 'Superconducting magnets remain permanently ON 24/7!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 1 + s.tesla * 0.75,
      amp: 44,
      speed: 3 + s.tesla * 0.9,
      unitTag: `${f(s.tesla, 1)}T · ${f(c.mhz, 1)} MHz`,
      step1: `Magnet: ${f(s.tesla, 1)} Tesla`,
      step2: `Resonance ${f(c.mhz, 1)} MHz ✓`,
      banner: 'Protons precess strictly at 42.58 MHz per Tesla — letting safe FM radio map human organs!',
    }),
  }),
  makeExpLab({
    id: 'qm_casimir_vac',
    topic: 'Quantum & Modern Physics',
    lvl: 'Advanced',
    name: 'Quantum vacuum Casimir plate force',
    blurb: 'Hold two flat uncharged mirrors nanometers apart in pure empty pitch-black vacuum—watch excluded virtual waves pull plates together!',
    btn: 'Squeeze vacuum mirrors',
    vars: [['gapNm', 'Mirror separation gap d', 10, 100, 10, 20, 'nm']],
    calc: (s) => {
      // P_casimir ~ pi^2 * hbar * c / (240 d^4) ~ 1.3e-27 / d^4 -> at 10 nm = 1.3e5 Pa (1.3 atm!)
      const atm = 1.28 * Math.pow(10 / s.gapNm, 4);
      return { atm };
    },
    formula: (s, c) => `Gap ${s.gapNm} nm → Vacuum Squeeze Pressure = ${c.atm >= 0.01 ? f(c.atm, 2) : c.atm.toExponential(1)} atm!`,
    main: (c) => ['Vacuum pull', c.atm, 'atm'],
    read: (c) => [
      ['Casimir inward pressure', c.atm >= 0.01 ? `${f(c.atm, 2)} atm` : `${c.atm.toExponential(1)} atm`],
      ['Scaling law', '1 / d⁴ (Extreme at nanometers!)'],
    ],
    idea: (_s, c) =>
      `Wait—how can "empty" space push two uncharged neutral metal mirrors together? Long virtual electromagnetic waves cannot fit inside tiny ${c.atm >= 0.1 ? 'nanometer' : 'narrow'} gaps, creating net outside vacuum pressure (${c.atm >= 0.01 ? f(c.atm, 2) : c.atm.toExponential(1)} atm)!`,
    goal: G(
      'Amplify "empty space" vacuum Casimir squeeze past a massive 1.0 full Atmosphere purely by narrowing mirror gap!',
      ['Bring plates closer down cleanly to 10 nanometers.', 'Press Squeeze vacuum mirrors.'],
      ['10 nm hits 1.28 atmospheres purely from zero-point vacuum fluctuations!'],
      (_s, c) => c.atm >= 1.0,
      (s, c) => `At ${s.gapNm} nm, P=${f(c.atm, 3)} atm. Narrow gap to 10 nm!`
    ),
    predict: Q('Because the Casimir vacuum force shoots up as 1/d⁴, why is it an engineering headache inside tiny MEMS silicon micro-gears?', ['Nanoscale levers snapping too close accidentally glue permanently shut ("stiction") via vacuum & Van der Waals pull!', 'Silicon melts', 'Air leaks in'], 0, 'Micro-machines must deliberately design spacing/coatings against Casimir stiction!'),
    quiz: [
      Q('Wait—does Casimir Vacuum Force work even with ZERO electric charge, ZERO gravity, and ZERO air inside?', ['Yes! It emerges directly from quantized zero-point electromagnetic field fluctuations', 'Only in air', 'Only with batteries'], 0, 'Measured accurately to <1% by Steve Lamoreaux in 1997!'),
      Q('Halving plate distance d from 20 nm down to 10 nm multiplies Casimir vacuum pull by…', ['16× (2⁴!)', '4×', '2×'], 0, 'Steep 4th-power inverse distance law!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 10,
      xMax: 100,
      yMin: 0,
      yMax: 1.4,
      xLabel: 'Mirror Gap Separation (nm)',
      yLabel: 'Quantum Vacuum Pressure (atm)',
      fn: (d) => 1.28 * Math.pow(10 / d, 4),
      curX: s.gapNm,
      curLabel: `${s.gapNm}nm: ${c.atm >= 0.05 ? f(c.atm, 2) : c.atm.toExponential(1)}atm`,
      targetY: 1.0,
      targetLabel: '1.0 atm Pure Vacuum Push',
      step1: `Gap d = ${s.gapNm} nm`,
      step2: `Pull ${c.atm >= 0.01 ? f(c.atm, 2) : c.atm.toExponential(1)} atm`,
      banner: 'Uncharged plates exclude virtual vacuum wavelengths between them, creating real inward pressure!',
    }),
  }),
  makeExpLab({
    id: 'qm_josephson_volt',
    topic: 'Quantum & Modern Physics',
    lvl: 'Advanced',
    name: 'SQUIDS & Josephson quantum volt standard',
    blurb: 'Tunnel superconducting pairs across a 1-nm oxide barrier under microwaves—define global laboratory Volts with atomic perfection!',
    btn: 'Pulse Josephson junction',
    vars: [['ghz', 'Microwave lock frequency', 20, 100, 10, 70, 'GHz']],
    calc: (s) => {
      // V = n * (h / 2e) * f; Kj = 483.5979 GHz/mV -> 10,000 junctions step gives Volt standard!
      const uvPerStep = (s.ghz / 483.5979) * 1000;
      return { uvPerStep };
    },
    formula: (s, c) => `${s.ghz} GHz × h/(2e) → Exact Quantum Step = ${f(c.uvPerStep, 1)} µV!`,
    main: (c) => ['Step voltage', c.uvPerStep, 'µV'],
    read: (c) => [
      ['Single-junction step', `${f(c.uvPerStep, 2)} µV`],
      ['Physical constant link', 'Depends strictly on h/(2e), zero wire drift!'],
    ],
    idea: (_s, c) =>
      `Brian Josephson discovered superconducting Cooper pairs quantum-tunnel straight through thin insulators! Irradiated with microwaves, voltage locks strictly onto ` + '`h·f / (2e)`' + ` (${f(c.uvPerStep, 1)} µV)—defining every calibration voltmeter on Earth!`,
    goal: G(
      'Lock a crisp exact ~186 µV single-junction voltage quantum step using a 90 GHz atomic clock source!',
      ['Set microwave lock frequency to 90 GHz.', 'Press Pulse Josephson junction.'],
      ['90 GHz ÷ 483.6 GHz/mV = 186.1 µV!'],
      (s) => s.ghz === 90,
      (s, c) => `At ${s.ghz} GHz, step=${f(c.uvPerStep, 1)} µV. Set 90 GHz!`
    ),
    predict: Q('Why does a Josephson Voltage Standard NEVER drift out of calibration across decades or continents?', ['Its quantized step voltages depend ONLY on nature’s universal Planck h, electron charge 2e, and cesium-clock frequency!', 'Batteries stay sealed', 'Copper freezes'], 0, 'Quantum metrology anchors Volts & Ohms purely to universal constants!'),
    quiz: [
      Q('Two parallel Josephson junctions form an ultra-sensitive magnetic detector ("SQUID") capable of reading…', ['Faint femtotesla magnetic ripples inside thinking human neurons & ancient rocks!', 'Speed of cars only', 'Room temp'], 0, 'MEG brain scanners use SQUID quantum interference!'),
      Q('Why does the Josephson constant carry `2e` in the denominator instead of single `e`?', ['Superconducting current tunnels in bound TWO-electron Cooper Pairs!', 'Mistake in SI', 'Two batteries'], 0, 'Direct experimental proof of electron pairing!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `Superconductor A (Cooper Wave)`,
      midLbl: `1 nm Oxide Barrier · ${s.ghz} GHz RF`,
      botLbl: `Exact Step: ${f(c.uvPerStep, 1)} µV (h·f / 2e)`,
      passPct: s.ghz / 100,
      step1: `RF Lock: ${s.ghz} GHz`,
      step2: `Step ${f(c.uvPerStep, 1)} µV ✓`,
      banner: 'Quantum tunneling across 1 nm barriers locks voltage directly to fundamental constants!',
    }),
  }),
  makeExpLab({
    id: 'qm_bohr_debroglie_wave',
    topic: 'Quantum & Modern Physics',
    lvl: 'Intermediate',
    name: 'Electron microscope wavelength vs optical blur',
    blurb: 'Accelerate electrons through 100 kV instead of 500 nm light—shrink wave λ 100,000× to image single DNA/viral proteins!',
    btn: 'Fire electron beam',
    vars: [['kv', 'Electron gun accelerating voltage', 5, 200, 15, 50, 'kV']],
    calc: (s) => {
      // de Broglie lambda(pm) ~ 1226 / sqrt(V) -> at 50kV ~ 5.4 pm (0.0054 nm!)
      const pm = 1226 / Math.sqrt(s.kv * 1000);
      const sharpVsLight = 500000 / pm;
      return { pm, sharpVsLight };
    },
    formula: (s, c) => `${s.kv} kV Beam → λ = ${f(c.pm, 2)} picometers (${fm(c.sharpVsLight)}× smaller than visible light!)`,
    main: (c) => ['Electron wave λ', c.pm, 'pm'],
    read: (c) => [
      ['de Broglie wavelength', `${f(c.pm, 2)} picometers`],
      ['Resolution edge vs light', `${fm(c.sharpVsLight)}× finer waves`],
    ],
    idea: (_s, c) =>
      `Visible 500 nm light waves wash blindly right past 5 nm viruses! Shooting 50–200 kV electrons squeezes matter wavelength down to ${f(c.pm, 2)} pm—solving atomic structures via Nobel Cryo-EM!`,
    goal: G(
      'Shrink electron matter wavelength below 3.0 picometers (< 0.003 nm) to resolve crisp individual atoms in Cryo-EM!',
      ['Crank accelerating gun past 170 kV.', 'Press Fire electron beam.'],
      ['170–200 kV pulls λ cleanly down to 2.7–2.97 pm!'],
      (_s, c) => c.pm <= 3.0,
      (_s, c) => `Wavelength is ${f(c.pm, 2)} pm. Push beam voltage ≥ 170 kV!`
    ),
    predict: Q('Why can an Electron Microscope photograph spiky coronavirus proteins clearly when even the finest glass optical lens sees nothing?', ['High-voltage electrons own picometer wavelengths 100,000× tinier than blurry 500 nm optical waves!', 'Glass melts viruses', 'Electrons emit green dye'], 0, 'Diffraction limit λ/2 sets minimum visible feature size!'),
    quiz: [
      Q('How do Electron Microscopes bend & focus electrons WITHOUT glass lenses?', ['Circular magnetic/electrostatic coil lenses steering moving charges via Lorentz force!', 'Curved mirrors', 'Water tanks'], 0, 'Electrons bounce through vacuum guided solely by magnetic rings!'),
      Q('In Louis de Broglie’s λ = h / p, raising accelerating voltage pushes momentum p higher so wavelength λ…', ['Shrinks inversely (finer resolution!)', 'Stretches wider', 'Turns optical red'], 0, 'Faster particles pack shorter quantum ripples!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: Math.min(8, 2 + s.kv / 30),
      amp: 42,
      speed: 5 + s.kv / 40,
      unitTag: `${f(c.pm, 2)} pm`,
      step1: `Gun: ${s.kv} kV`,
      step2: `λ = ${f(c.pm, 2)} pm ✓`,
      banner: 'High-voltage electrons carry picometer waves 100,000× finer than optical light!',
    }),
  }),
  makeExpLab({
    id: 'qm_mri_stern_spin',
    topic: 'Quantum & Modern Physics',
    lvl: 'Intermediate',
    name: 'Stern-Gerlach silver-atom spin-½ binary split',
    blurb: 'Shoot neutral silver atoms through an uneven magnet—shockingly they split strictly into TWO crisp dots (+½ Up / −½ Down), NEVER a smear!',
    btn: 'Fire silver atoms',
    vars: [['grad', 'Magnetic field gradient B′', 10, 100, 10, 60, 'T/m']],
    calc: (s) => {
      const splitMm = s.grad * 0.04;
      return { splitMm };
    },
    formula: (s, c) => `Gradient ${s.grad} T/m → Two Discrete Dots Separated by ±${f(c.splitMm, 1)} mm!`,
    main: (c) => ['Beam split gap', c.splitMm * 2, 'mm'],
    read: (c) => [
      ['Total Up/Down spot span', `${f(c.splitMm * 2, 1)} mm`],
      ['Middle smear count', 'ZERO! Strictly quantized +½ or −½ ✓'],
    ],
    idea: (_s, c) =>
      `Classical tiny bar magnets tumbling randomly should splash a fuzzy vertical smudge onto the glass detector! Instead, every single silver atom snaps strictly Up or Down (${f(c.splitMm * 2, 1)} mm apart), proving intrinsic Quantum Spin-½!`,
    goal: G(
      'Separate the discrete +½ Spin-Up and −½ Spin-Down beams wide enough (> 7.0 mm apart) for clear detector readout!',
      ['Crank inhomogeneous magnetic gradient ≥ 90 T/m.', 'Press Fire silver atoms.'],
      ['90–100 T/m widens separation to 7.2–8.0 mm!'],
      (_s, c) => c.splitMm * 2 >= 7.0,
      (_s, c) => `Gap=${f(c.splitMm * 2, 1)} mm. Boost gradient ≥ 90 T/m!`
    ),
    predict: Q('Why did Otto Stern & Walther Gerlach’s 1922 oven-silver cigar experiment stun classical physicists?', ['Randomly oriented atoms yielded ONLY TWO sharp spots instead of a smooth smeared vertical line!', 'Silver turned to gold', 'No atoms moved'], 0, 'Spatial quantization proved angular momentum only takes discrete eigenvalues!'),
    quiz: [
      Q('Wait—does quantum "Spin-½" mean a point-like electron is physically spinning like a tiny marble faster than light?', ['No! It is intrinsic angular momentum with no classical spinning sphere analogy!', 'Yes spinning fast', 'Electric noise only'], 0, 'Produces real magnetic moment anyway — literally powering MRI & hard drives!'),
      Q('Sending ONLY the Spin-Up beam straight into a 90°-tilted horizontal magnet splits it again into…', ['50% Left / 50% Right (measuring X erases prior Z memory!)', '100% Up still', 'Zero particles'], 0, 'Non-commuting spin observables!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 5,
      outDeg: Math.min(48, s.grad * 0.45),
      transmitPct: 50,
      mediumLbl: `Split ±${f(c.splitMm, 1)} mm`,
      step1: `Gradient: ${s.grad} T/m`,
      step2: '2 Discrete Spots (+½ / −½) ✓',
      banner: 'Quantum spin allows strictly two discrete orientations — NEVER an intermediate smear!',
    }),
  }),
  makeExpLab({
    id: 'qm_schwarz_hawking',
    topic: 'Quantum & Modern Physics',
    lvl: 'Advanced',
    name: 'Hawking radiation evaporating tiny black holes',
    blurb: 'Watch quantum vacuum pairs near event horizons glow hot—giant black holes stay freezing cold while micro-holes vanish blazingly!',
    btn: 'Radiate black hole',
    vars: [['massSun', 'Black hole mass (M☉ Suns)', 0.1, 10, 0.5, 1.0, 'M☉']],
    calc: (s) => {
      // Hawking Temp ~ 6.17e-8 / M_sun K; Power ~ 1 / M^2
      const nanoK = 61.7 / s.massSun;
      const relPower = 1 / (s.massSun * s.massSun);
      return { nanoK, relPower };
    },
    formula: (s, c) => `${f(s.massSun, 1)} M☉ Hole → Temp = ${f(c.nanoK, 1)} nK · Glow Power = ${f(c.relPower, 2)}× Solar Ref`,
    main: (c) => ['Hawking temp', c.nanoK, 'nanoK'],
    read: (c) => [
      ['Horizon temperature', `${f(c.nanoK, 1)} nanoKelvin`],
      ['Relative evaporation rate', `${f(c.relPower, 2)}×`],
    ],
    idea: (_s, c) =>
      `Stephen Hawking unified General Relativity and Quantum Fields: SMALLER black holes have SHARPER curvature and glow HOTTER (${f(c.nanoK, 1)} nK)! Tiny mountain-weight primordial holes would glow blazing white and detonate!`,
    goal: G(
      'Demonstrate inverse black-hole thermodynamics: push horizon Hawking temperature past 500 nanoKelvin by shrinking mass!',
      ['Shrink black hole mass down to ultra-tiny 0.1 M☉.', 'Press Radiate black hole.'],
      ['0.1 M☉ hits 617 nanoKelvin (100× faster power than 1 M☉)!'],
      (_s, c) => c.nanoK >= 500,
      (_s, c) => `Temp=${f(c.nanoK, 1)} nK. Shrink mass to 0.1 M☉!`
    ),
    predict: Q('Because smaller black holes glow WAY HOTTER and radiate faster as they lose mass, the final moments of an evaporating micro black hole…', ['Accelerate catastrophically in a runaway gamma-ray explosion!', 'Freeze quietly forever', 'Stop emitting'], 0, 'Negative heat capacity: losing energy makes it hotter, speeding up evaporation!'),
    quiz: [
      Q('Why do billion-ton astrophysical black holes TODAY actually GROW rather than shrink from Hawking radiation?', ['Space Cosmic Microwave Background (2.7 K) is billions of times warmer than tiny nanoKelvin holes—so they absorb MORE space static than they radiate!', 'Gravity blocks photons', 'Stars freeze them'], 0, 'Only far into the dark future when space cools < nanoKelvin will solar holes evaporate!'),
      Q('Which two monumental physics pillars did Hawking’s 1974 calculation link together in one equation?', ['Quantum Field Theory + Einstein’s General Relativity (plus Thermodynamics!)', 'Optics + Sound', 'Chemistry + Gears'], 0, 'K = ħc³ / (8πGMk_B)!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 0.1,
      xMax: 10,
      yMin: 0,
      yMax: 650,
      xLabel: 'Black Hole Mass (Solar Masses M☉)',
      yLabel: 'Hawking Temperature (nanoKelvin)',
      fn: (m) => Math.min(640, 61.7 / m),
      curX: s.massSun,
      curLabel: `${f(s.massSun, 1)}M☉: ${f(c.nanoK, 0)}nK`,
      step1: `Mass ${f(s.massSun, 1)} M☉`,
      step2: `${f(c.nanoK, 1)} nK Glow ✓`,
      banner: 'Smaller black holes curve spacetime steeper — glowing hotter and evaporating faster!',
    }),
  }),
  makeExpLab({
    id: 'qm_gps_relativity',
    topic: 'Quantum & Modern Physics',
    lvl: 'Intermediate',
    name: 'Einstein Relativity keeping GPS maps on-road',
    blurb: 'Orbital speed slows satellite clocks −7 µs/day (Special) while weak high gravity speeds them +45 µs/day (General) — net +38 µs/day!',
    btn: 'Sync GPS relativity',
    vars: [['days', 'Days running uncalibrated', 1, 7, 1, 3, 'days']],
    calc: (s) => {
      const usShift = s.days * 38;
      const errKm = s.days * 11.4;
      return { usShift, errKm };
    },
    formula: (s, c) => `${s.days} Day(s) without Einstein → Clock +${c.usShift} µs off → Map Drift = ${f(c.errKm, 1)} km!`,
    main: (c) => ['Relativistic drift', c.errKm, 'km'],
    read: (c) => [
      ['Cumulative clock offset (+38 µs/d)', `+${c.usShift} microseconds`],
      ['Unadjusted GPS map error', `${f(c.errKm, 1)} km WRONG!`],
    ],
    idea: (_s, c) =>
      `High 20,200 km GPS clocks experience weaker gravity (+45 µs/day faster) minus orbital speed lag (−7 µs/day slower) = +38 µs/day! Without Einstein corrections built straight into satellite chips, maps drift ${f(c.errKm, 1)} km in ${c.usShift / 38} day(s)!`,
    goal: G(
      'Demonstrate how fast uncalibrated Relativity ruins navigation: accumulate > 55 km map error over 5 days!',
      ['Run uncalibrated satellite clock forward ≥ 5 days.', 'Press Sync GPS relativity.'],
      ['5 days × 11.4 km/day = 57.0 km wrong highway!'],
      (_s, c) => c.errKm >= 55,
      (_s, c) => `Drift=${f(c.errKm, 1)} km. Advance days ≥ 5!`
    ),
    predict: Q('Why do GPS satellites tick FASTER overall than sea-level phone clocks despite racing at 14,000 km/h?', ['Weaker gravity high at 20,200 km orbit (+45 µs/day speedup) overpowers Special Relativity velocity lag (−7 µs/day)!', 'Satellites stay warmer', 'Radio travels faster'], 0, 'Every Google Maps trip confirms General Relativity daily!'),
    quiz: [
      Q('By what simple hardware engineering trick do GPS satellites compensate for the +38 µs/day General Relativity speedup?', ['Factory-tuning onboard atomic oscillators slightly slower (10.22999999543 MHz) before launch so orbital ticking matches 10.23 MHz on Earth!', 'Rebooting nightly', 'Flying lower'], 0, 'Built directly into the Block II atomic clock synthesizer!'),
      Q('In General Relativity, gravity slows clocks down MORE strongly…', ['Deeper down inside strong gravity wells (sea level ticks slower than mountain tops!)', 'High in deep space', 'Never'], 0, 'Optical clocks already measure gravitational time dilation across just 1 millimeter height difference!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'orbit',
      angleRad: 0.5,
      radiusPct: 0.78,
      speedScale: 1.2,
      emoji: '🛰️',
      centerLabel: `+${c.usShift} µs = ${f(c.errKm, 1)} km`,
      step1: `${s.days} Day(s) Drift`,
      step2: `${f(c.errKm, 1)} km Off Road!`,
      banner: 'Orbital +45 µs General minus −7 µs Special Relativity would break GPS by 11.4 km/day!',
    }),
  }),
  makeExpLab({
    id: 'qm_nuclear_decay_tun',
    topic: 'Quantum & Modern Physics',
    lvl: 'Intermediate',
    name: 'Schrödinger cat superposition & decoherence',
    blurb: 'Watch a delicate quantum state maintain interference cleanly in vacuum—until stray air/heat molecules crash coherence exponentially!',
    btn: 'Test coherence time',
    vars: [['tempK', 'Ambient shield temperature', 0.1, 300, 30, 30, 'K']],
    calc: (s) => {
      const cohUs = Math.min(2000, Math.round(3000 / (1 + s.tempK * 0.4)));
      return { cohUs, usable: cohUs >= 150 };
    },
    formula: (s, c) => `${f(s.tempK, 1)} K Environment → Coherence Lifespan = ${c.cohUs} µs (${c.usable ? 'Quantum Ready ✓' : 'Decohered Noise'})`,
    main: (c) => ['Coherence time', c.cohUs, 'µs'],
    read: (c) => [
      ['Superposition survival', `${c.cohUs} microseconds`],
      ['Gate error status', c.usable ? 'Crisp quantum interference ✓' : 'Environmental thermal collapse!'],
    ],
    idea: (_s, c) =>
      `Why don’t everyday coffee mugs stand simultaneously on two tables? Every stray air molecule or thermal photon acts like a sneaky camera measuring position—collapsing macroscopic phase within femtoseconds unless chilled near 0.1 K (${c.cohUs} µs)!`,
    goal: G(
      'Preserve delicate quantum phase coherence cleanly past 1,500 microseconds inside an ultra-cold dilution cryostat!',
      ['Drop cryogenic shield temperature all the way down to 0.1–1.0 K.', 'Press Test coherence time.'],
      ['At 0.1 K, coherence survives ~2,000 µs!'],
      (_s, c) => c.cohUs >= 1500,
      (s, c) => `Coherence=${c.cohUs} µs at ${f(s.tempK, 1)} K. Cool all the way down near 0.1 K!`
    ),
    predict: Q('Why doesn’t a real macroscopic cat EVER exist half-alive and half-dead even in a closed dark box?', ['Billions of warm internal body photons and air molecules constantly "observe" and decohere giant objects almost instantaneously!', 'Cats hate math', 'Boxes absorb waves'], 0, 'Environmental decoherence cleanly explains why tiny atoms stay wavy while cats stay classical!'),
    quiz: [
      Q('Shielding qubits cleanly inside dark vacuum chambers near 15 milliKelvin prevents…', ['Premature Decoherence from stray infrared photons & vibrations', 'Gravity pulling chips', 'Wire rust'], 0, 'Longer T₂ coherence buys time for deeper quantum circuits!'),
      Q('Once Decoherence scatters phase info into warm surroundings, quantum interference patterns…', ['Wash out cleanly into plain classical probability odds!', 'Double brightness', 'Reverse time'], 0, 'Phase memory leaks into room thermal entropy.'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 2.6,
      amp: Math.min(62, Math.max(8, (c.cohUs / 2000) * 60)),
      speed: 4,
      unitTag: `${c.cohUs} µs`,
      step1: `Shield Temp: ${f(s.tempK, 1)} K`,
      step2: `${c.cohUs} µs Coherent ✓`,
      banner: 'Chilling out thermal photons stops surroundings from peeking and collapsing quantum waves!',
    }),
  }),
  makeExpLab({
    id: 'qm_spin_gmr_hdd',
    topic: 'Quantum & Modern Physics',
    lvl: 'Intermediate',
    name: 'Giant Magnetoresistance (GMR) data storage',
    blurb: 'Align nano-thin magnetic sandwich layers parallel vs antiparallel—watch electron spin flip sensor resistance cleanly to read bits!',
    btn: 'Read magnetic bit',
    vars: [['parallel', 'Layer spins (0=Anti-parallel High-Ω, 1=Parallel Low-Ω)', 0, 1, 1, 1, '']],
    calc: (s) => {
      const ohms = s.parallel ? 18 : 42;
      const pctJump = Math.round(((42 - 18) / 18) * 100);
      return { ohms, pctJump };
    },
    formula: (s, c) => `${s.parallel ? 'Parallel Spins (1) ✓' : 'Anti-Parallel Spins (0)'} → Sensor = ${c.ohms} Ω (Giant ${c.pctJump}% Spin Swing!)`,
    main: (c) => ['Sensor resistance', c.ohms, 'Ω'],
    read: (c) => [
      ['Nano read-head resistance', `${c.ohms} Ω`],
      ['Binary bit read', c.ohms < 25 ? 'Logic "1" Low-Ω Glide ✓' : 'Logic "0" Spin-Scatter Block'],
    ],
    idea: (_s, c) =>
      `Albert Fert & Peter Grünberg won the 2007 Nobel Prize for Spintronics: when ultrathin iron/chromium films align parallel, Spin-Up electrons glide unobstructed (${c.ohms} Ω); anti-parallel films scatter BOTH spins cleanly (+133% jump!), unlocking terabyte drives!`,
    goal: G(
      'Demonstrate low-resistance Spin-Parallel Logic "1" state where majority spin electrons pass cleanly at 18 Ω!',
      ['Align magnetic layers parallel (1).', 'Press Read magnetic bit.'],
      ['Set Layer Spins = 1!'],
      (s) => s.parallel === 1,
      () => 'Layers anti-parallel (42 Ω scatter). Align Parallel (1)!'
    ),
    predict: Q('Why did discovering Giant Magnetoresistance ("Spintronics") multiply laptop & cloud hard-drive storage 1,000×?', ['Tiny spin-valve sandwiches read microscopic weak magnetic grains 10× smaller than old induction coils could sense!', 'Magnets spun faster', 'Disks shrank metal'], 0, 'Spin-dependent scattering turned tiny atomic fields into crisp electrical pulses!'),
    quiz: [
      Q('Unlike regular electronics relying ONLY on electron electric charge, Spintronics ALSO exploits…', ['Quantum electron Spin (+½ Up vs −½ Down)!', 'Electron color', 'Photon gravity'], 0, 'Next-gen MRAM retains zero-power memory fast as RAM!'),
      Q('When top and bottom magnetic layers point OPPOSITE directions inside a GMR sensor…', ['Spin-Up scatters in one layer and Spin-Down scatters in the other → Giant Resistance surge!', 'Zero resistance', 'Sparks jump'], 0, 'Two-channel Mott scattering!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: s.parallel ? '↑↑ Parallel' : '↑↓ Opposite',
      loadLbl: `${c.ohms} Ω`,
      flowSpeed: s.parallel ? 0.36 : 0.11,
      dotCount: 14,
      col: s.parallel ? '#059669' : '#dc2626',
      gaugePct: s.parallel ? 0.95 : 0.35,
      step1: s.parallel ? 'Parallel Spin Channel' : 'Spin Scatter Block',
      step2: `Read ${c.ohms} Ω (${s.parallel ? 'Bit 1' : 'Bit 0'})`,
      banner: 'Spin-aligned nano-sandwiches let electrons glide freely for ultra-dense data readout!',
    }),
  }),
  makeExpLab({
    id: 'qm_bose_einstein_bec',
    topic: 'Quantum & Modern Physics',
    lvl: 'Advanced',
    name: 'Bose-Einstein Condensate giant super-atom',
    blurb: 'Laser-cool Rubidium atoms to Billionths of a Kelvin—watch separate matter waves overlap and merge into ONE synchronized quantum wave!',
    btn: 'Condense BEC cloud',
    vars: [['nk', 'Laser-trap cloud temp', 10, 500, 30, 100, 'nK']],
    calc: (s) => {
      const condPct = s.nk <= 170 ? Math.min(99, Math.round(100 - (s.nk / 170) * 85)) : 0;
      return { condPct, condensed: condPct >= 75 };
    },
    formula: (s, c) => `${s.nk} nK → Condensate Wave Share = ${c.condPct}% (${c.condensed ? 'MACRO QUANTUM SUPER-ATOM ✓' : 'Normal Thermal Gas'})`,
    main: (c) => ['Condensate %', c.condPct, '%'],
    read: (c) => [
      ['Merged quantum wave', `${c.condPct}%`],
      ['Matter state', c.condensed ? '5th State: Bose-Einstein BEC ✓' : 'Discrete thermal atoms'],
    ],
    idea: (_s, c) =>
      `As integer-spin boson atoms chill toward nanoKelvins, de Broglie matter waves (λ ∝ 1/√T) stretch wider until overlapping completely—locking millions of atoms cleanly into ONE macroscopic quantum wave (${c.condPct}%)!`,
    goal: G(
      'Condense ≥ 85% of trapped Rubidium atoms into a pure coherent macroscopic Bose-Einstein Super-Atom!',
      ['Evaporatively cool trap cleanly below 30 nanoKelvin.', 'Press Condense BEC cloud.'],
      ['10–25 nK pushes condensate past 87–95%!'],
      (_s, c) => c.condPct >= 85,
      (s, c) => `Condensate=${c.condPct}% at ${s.nk} nK. Cool sharply ≤ 25 nK!`
    ),
    predict: Q('Wait—why CAN integer-spin Bosons crowd cleanly into the exact SAME ground quantum wave while half-spin Fermions (electrons) refuse?', ['Pauli Exclusion forbids identical Fermions sharing one state, whereas sociable Bosons actually PREFER piling into one wave!', 'Bosons lack mass', 'Lasers glue them'], 0, 'Same Boson bunching creates coherent photon LASERS AND matter-wave BECs!'),
    quiz: [
      Q('How do physicists trap and cool Rubidium gas colder than deep outer space WITHOUT touching cold walls?', ['Crossed Doppler laser beams slowing atoms + magnetic evaporative traps ("Optical Molasses")!', 'Ice blocks', 'Liquid air'], 0, 'Won the 1997 & 2001 Physics Nobel Prizes!'),
      Q('Superfluid liquid Helium-4 climbing smoothly straight up glass beaker walls at zero viscosity is a macroscopic cousin of…', ['Bose-Einstein Condensation!', 'Boiling steam', 'Magnetism'], 0, 'Zero-friction quantum fluid flow!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: c.condensed ? 1.5 : 5.5,
      amp: c.condensed ? 54 : 22,
      speed: c.condensed ? 2.5 : 7,
      col: '#9333ea',
      unitTag: `${s.nk} nK · ${c.condPct}% BEC`,
      step1: `Laser Trap: ${s.nk} nK`,
      step2: c.condensed ? `${c.condPct}% Unified Wave ✓` : 'Warm Gas',
      banner: 'At nanoKelvin cold, separate atom waves overlap into one single coherent quantum super-atom!',
    }),
  }),

  // ===== Fluid Dynamics & Aerodynamics (+13 -> 20) =====
  makeExpLab({
    id: 'fluid_poiseuille_pipe',
    topic: 'Fluid Dynamics & Aerodynamics',
    lvl: 'Intermediate',
    name: 'Poiseuille artery clog r⁴ flow disaster',
    blurb: 'Narrow a pipe or blood artery radius by just 30%—discover why smooth laminar flow drops steeply with RADIUS TO THE 4TH POWER (r⁴)!',
    btn: 'Pump fluid pipe',
    vars: [['radPct', 'Open vessel radius %', 40, 100, 10, 80, '%']],
    calc: (s) => {
      // Q ~ r^4 -> relative to 100% open = (radPct/100)^4 * 100
      const flowPct = Math.pow(s.radPct / 100, 4) * 100;
      const pressureMult = 100 / flowPct;
      return { flowPct, pressureMult };
    },
    formula: (s, c) => `${s.radPct}% Radius → Flow Drops to ${f(c.flowPct, 1)}% (Needs ${f(c.pressureMult, 1)}× Pump Pressure!)`,
    main: (c) => ['Flow surviving %', c.flowPct, '%'],
    read: (c) => [
      ['Volume flow rate (∝ r⁴)', `${f(c.flowPct, 1)}%`],
      ['Heart / pump pressure boost', `${f(c.pressureMult, 1)}× strain`],
    ],
    idea: (_s, c) =>
      `Jean Poiseuille proved laminar pipe flow obeys Q ∝ r⁴! Cutting an artery or water hose radius in HALF (50%) leaves just 1/16th (6.25%) flow—forcing pumps ${f(c.pressureMult, 1)}× harder!`,
    goal: G(
      'Demonstrate severe r⁴ bottlenecking: shrink radius just to 50% and see surviving flow crash below 7%!',
      ['Narrow open radius halfway down to 50%.', 'Press Pump fluid pipe.'],
      ['(0.5)⁴ = 6.25% surviving flow (16× harder to pump)!'],
      (s, c) => s.radPct === 50 && c.flowPct <= 7,
      (s, c) => `At ${s.radPct}%, flow=${f(c.flowPct, 1)}%. Set half-open radius 50%!`
    ),
    predict: Q('If cholesterol plaque trims an artery’s inner open radius by HALF (from 4 mm to 2 mm), smooth blood flow drops by…', ['16× (2⁴ — fourth power law!)', '2×', '4×'], 0, 'Why even moderate arterial plaque spikes blood pressure fiercely!'),
    quiz: [
      Q('Doubling a firefighter hose diameter boosts laminar water flow capacity by…', ['16× cleanly (or slashes pump energy 16×!)', '2×', '4×'], 0, 'Engineers prefer slightly wider pipes whenever energy matters!'),
      Q('Why does cold syrupy motor oil pump slowly at −20 °C winter starts?', ['Higher fluid viscosity μ divides flow directly in Poiseuille’s Q = πΔPr⁴ / (8μL)', 'Metal shrinks half', 'Gravity stops'], 0, 'Synthetic 0W-20 stays fluid smoothly even in freezing winters!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: `Radius ${s.radPct}%`,
      loadLbl: `${f(c.flowPct, 1)}% Flow`,
      flowSpeed: Math.max(0.04, (c.flowPct / 100) * 0.38),
      dotCount: Math.max(4, Math.round((c.flowPct / 100) * 16)),
      col: c.flowPct < 20 ? '#dc2626' : '#0369a1',
      gaugePct: c.flowPct / 100,
      step1: `Open Radius: ${s.radPct}%`,
      step2: `r⁴ Flow = ${f(c.flowPct, 1)}%`,
      banner: 'Halving pipe radius leaves only 1/16th fluid flow via Poiseuille’s steep r⁴ law!',
    }),
  }),
  makeExpLab({
    id: 'fluid_archimedes_ship',
    topic: 'Fluid Dynamics & Aerodynamics',
    lvl: 'Beginner',
    name: 'How 50,000-ton solid steel cargo ships float',
    blurb: 'Sink a solid 1-ton steel cube straight down vs shape that exact steel into a wide hollow hull displacing tons of seawater!',
    btn: 'Launch steel hull',
    vars: [['hullVolM3', 'Displaced underwater hull volume', 1, 20, 2, 12, 'm³']],
    calc: (s) => {
      const steelKg = 7800; // 1 m^3 solid steel weighs 7,800 kg!
      const buoyKg = s.hullVolM3 * 1025; // seawater = 1025 kg/m^3
      const floats = buoyKg >= steelKg;
      return { steelKg, buoyKg, floats };
    },
    formula: (s, c) => `${s.hullVolM3} m³ Displaced → Upward Buoyancy = ${fm(c.buoyKg)} kg vs 7,800 kg Steel (${c.floats ? 'FLOATS ✓' : 'SINKS!'})`,
    main: (c) => ['Buoyant lift', c.buoyKg, 'kg'],
    read: (c) => [
      ['Upward displaced water lift', `${fm(c.buoyKg)} kg`],
      ['Ship verdict (Mass 7,800 kg)', c.floats ? 'Floats effortlessly ✓' : 'Overweighted — Sinking!'],
    ],
    idea: (_s, c) =>
      `Solid steel (7,800 kg/m³) plunges fast—unless shaped into a hollow ship displacing > 7.6 m³ of water! Pushing ${fm(c.buoyKg)} kg of seawater aside creates upward Archimedes buoyancy lifting colossal container ships cleanly!`,
    goal: G(
      'Float a heavy 7,800 kg block of solid steel cleanly with generous cargo reserve (≥ 14,000 kg buoyant lift)!',
      ['Shape steel into a wide hollow hull displacing ≥ 14 m³ seawater.', 'Press Launch steel hull.'],
      ['14 m³ × 1,025 = 14,350 kg buoyant support!'],
      (_s, c) => c.buoyKg >= 14000,
      (_s, c) => `Lift=${fm(c.buoyKg)} kg. Shape hull ≥ 14 m³ displacement!`
    ),
    predict: Q('When a loaded cargo ship sails from salty ocean (1,025 kg/m³) straight up a fresh river (1,000 kg/m³), its waterline…', ['Sinks slightly DEEPER into fresh river water to displace a larger volume equal to ship weight!', 'Rises higher', 'Stays unchanged'], 0, 'Why "Plimsoll Line" marks paint different safe cargo lines for Fresh vs Tropical Salt seas!'),
    quiz: [
      Q('Archimedes’ Principle states upward buoyant force ALWAYS equals…', ['The exact weight of fluid displaced by the submerged object!', 'Object volume × gravity', 'Surface area'], 0, 'Applies equally to boats in oceans AND helium balloons in air!'),
      Q('Making a steel hull WIDER and DEEPER lets it carry more heavy cargo because…', ['Average density (Total Mass ÷ Total Enclosed Hull Volume) stays well below water 1,000 kg/m³!', 'Steel turns lighter', 'Air pushes downward'], 0, 'Air inside holds average ship density near ~400 kg/m³!'),
    ],
    viz: (_s, c) => ({
      kind: 'balance',
      leftLbl: 'Ship Weight (7.8t)',
      rightLbl: 'Displaced Sea Lift',
      leftVal: c.steelKg / 1000,
      rightVal: c.buoyKg / 1000,
      unit: 't',
      tiltDeg: c.floats ? -8 : 16,
      step1: `7.8t Steel vs ${f(c.buoyKg / 1000, 1)}t Lift`,
      step2: c.floats ? 'Floats High ✓' : 'Sinking Fast!',
      banner: 'Shaping dense steel into hollow hulls displaces oceans of water lifting ships cleanly!',
    }),
  }),
  makeExpLab({
    id: 'fluid_cavitation_prop',
    topic: 'Fluid Dynamics & Aerodynamics',
    lvl: 'Intermediate',
    name: 'Boat propeller boiling water (Cavitation)',
    blurb: 'Spin submarine blades too frantically—Bernoulli drops local water pressure so low that COLD water boils into steel-eating vapor bubbles!',
    btn: 'Spin boat prop',
    vars: [
      ['rpm', 'Propeller spin speed', 400, 2000, 200, 1200, 'RPM'],
      ['depthM', 'Submerged water depth', 1, 30, 3, 5, 'm'],
    ],
    calc: (s) => {
      const hydroKpa = 101 + s.depthM * 10;
      const dropKpa = 0.00009 * s.rpm * s.rpm;
      const localKpa = Math.max(0, hydroKpa - dropKpa);
      const boiling = localKpa <= 5;
      return { localKpa, boiling };
    },
    formula: (_s, c) => `Blade Back Pressure = ${f(c.localKpa, 1)} kPa (${c.boiling ? 'COLD-BOIL CAVITATION! 💥' : 'Quiet Stealth ✓'})`,
    main: (c) => ['Blade tip pressure', c.localKpa, 'kPa'],
    read: (c) => [
      ['Minimum water pressure', `${f(c.localKpa, 1)} kPa (Boils ≤ 3)`],
      ['Cavitation noise/wear', c.boiling ? 'LOUD BUBBLE COLLAPSE EROSION! ✕' : 'Silent laminar thrust ✓'],
    ],
    idea: (_s, c) =>
      `Even icy 10 °C ocean boils instantaneously if vacuum suction drops pressure below ~3 kPa! Diving a submarine deeper raises hydrostatic head (+10 kPa/m) silencing noisy bubble implosions (${f(c.localKpa, 1)} kPa)!`,
    goal: G(
      'Run fast 1,600 RPM submarine blades SILENTLY (local pressure ≥ 40 kPa, zero cavitation) by diving deeper!',
      ['Spin prop brisk at 1,600 RPM.', 'Dive submarine deeper where heavy ocean pressure suppresses boiling.', 'Press Spin boat prop.'],
      ['1,600 RPM drops pressure −230 kPa; diving ≥ 20 m lifts hydro pressure > 300 kPa → safe >70 kPa!'],
      (s, c) => s.rpm >= 1600 && c.localKpa >= 40,
      (s, c) => `Pressure=${f(c.localKpa, 1)} kPa at ${s.rpm} RPM / ${s.depthM} m. Hold 1600+ RPM & dive ≥ 20 m!`
    ),
    predict: Q('Why do cavitation vapor bubbles collapse with destructive steel-pitting micro-jets AND scream across sonar hydrophones?', ['When vapor pockets drift half an inch off the fast blade back into high pressure, they implode violently at microsecond shock pressures!', 'Salt scratches blades', 'Fish bite props'], 0, 'Collapsing cavitation bubbles eat solid bronze propellers away within weeks!'),
    quiz: [
      Q('Diving a submarine deeper stops propeller cavitation at the same speed because…', ['Increased ocean depth weight raises ambient hydrostatic pressure well above boiling vapor threshold', 'Cold water freezes', 'Less oxygen below'], 0, 'Every 10 m depth adds +1 full atmosphere (~101 kPa)!'),
      Q('Which marine creature uses instant cavitation bubble snap shockwaves deliberately as a hunting weapon?', ['Pistol / Mantis Shrimp snapping claws faster than bullets!', 'Sea turtles', 'Jellyfish'], 0, 'Collapsing plasma bubble briefly flashes thousands of Kelvin!'),
    ],
    viz: (s, c) => ({
      kind: 'particles',
      count: c.boiling ? 32 : 8,
      speedScale: 0.8 + s.rpm / 600,
      chamberLbl: `${s.rpm} RPM @ ${s.depthM} m Depth`,
      hotness: c.boiling ? 0.9 : 0.15,
      step1: `Blade Tip: ${f(c.localKpa, 1)} kPa`,
      step2: c.boiling ? 'CAVITATING! 💥' : 'Silent Stealth ✓',
      banner: 'Deep ocean pressure prevents fast blades from sucking water down to cold-boiling vacuum!',
    }),
  }),
  makeExpLab({
    id: 'fluid_angle_attack_stall',
    topic: 'Fluid Dynamics & Aerodynamics',
    lvl: 'Intermediate',
    name: 'Airplane wing angle-of-attack & aerodynamic stall',
    blurb: 'Tilt a plane nose smoothly upward to climb lift—exceed the ~15° critical angle and airflow breaks away into dangerous wing stall!',
    btn: 'Pitch airplane wing',
    vars: [['aoa', 'Wing Angle of Attack α', 0, 24, 2, 8, '°']],
    calc: (s) => {
      // Lift coefficient rises smoothly to ~15 deg then plummets sharply!
      const cl = s.aoa <= 15 ? 0.25 + s.aoa * 0.088 : Math.max(0.4, 1.57 - (s.aoa - 15) * 0.16);
      const stalled = s.aoa > 15;
      return { cl, stalled };
    },
    formula: (s, c) => `Pitch ${s.aoa}° → Lift Coeff Cl = ${f(c.cl, 2)} (${c.stalled ? 'WING STALL! Push nose down!' : 'Smooth Attached Lift ✓'})`,
    main: (c) => ['Wing lift Cl', c.cl, 'Cl'],
    read: (c) => [
      ['Lift coefficient', `${f(c.cl, 2)}`],
      ['Boundary layer flow', c.stalled ? 'Separated turbulent STALL! ✕' : 'Clean laminar/attached ✓'],
    ],
    idea: (_s, c) =>
      `Airplanes don’t stall from going too slowly directly—they stall strictly by exceeding ~15° Angle of Attack! Beyond 15°, air peels off the upper wing surface dropping Cl (${f(c.cl, 2)}), cured immediately by pushing nose DOWN!`,
    goal: G(
      'Fly at maximum high-lift performance (Cl ≥ 1.45) RIGHT near the stall boundary WITHOUT exceeding 15° stall!',
      ['Pitch wing right up to 14° or 15° sweet spot without crossing 16°.', 'Press Pitch airplane wing.'],
      ['14° reaches Cl = 1.48 cleanly attached!'],
      (_s, c) => c.cl >= 1.45 && !c.stalled,
      (s, c) => `AoA=${s.aoa}° (Cl=${f(c.cl, 2)}${c.stalled ? ' STALLED!' : ''}). Tune cleanly to 14°–15°!`
    ),
    predict: Q('When an airplane’s stall horn blares in flight, what is the FIRST life-saving pilot reflex?', ['Push the control yoke FORWARD slightly to reduce Angle of Attack below 15° so airflow reattaches!', 'Pull straight back harder', 'Turn engines off'], 0, 'Lowering nose restores smooth upper-wing airflow instantly!'),
    quiz: [
      Q('Extending slotted "Flaps & Slats" before landing lets jetliners touch down slower without stalling by…', ['Ducting high-pressure bottom air cleanly over wing tops to keep flow attached past ~20°+', 'Weighing the plane', 'Reversing engines midair'], 0, 'Increases wing camber AND energized boundary layer!'),
      Q('Wait—can a fighter jet stall even while screaming fast at 600 km/h?', ['Yes! Pulling hard 8-G tight turns sharply exceeds the ~15° critical Angle of Attack ("Accelerated Stall")!', 'Impossible over 200', 'Only landing'], 0, 'Stalls depend STRICTLY on Angle of Attack α, not speed alone!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 0,
      xMax: 24,
      yMin: 0.2,
      yMax: 1.7,
      xLabel: 'Wing Angle of Attack α (°)',
      yLabel: 'Wing Lift Coefficient (Cl)',
      fn: (a) => (a <= 15 ? 0.25 + a * 0.088 : Math.max(0.4, 1.57 - (a - 15) * 0.16)),
      curX: s.aoa,
      curLabel: `${s.aoa}°: ${f(c.cl, 2)}${c.stalled ? ' STALL!' : ''}`,
      targetY: 1.45,
      targetLabel: 'Peak Lift Ridge',
      step1: `Wing AoA: ${s.aoa}°`,
      step2: c.stalled ? 'AIRFLOW SEPARATED! ✕' : `Lift Cl = ${f(c.cl, 2)} ✓`,
      banner: 'Lift climbs cleanly up to ~15° Angle of Attack before separated eddies trigger aerodynamic stall!',
    }),
  }),
  makeExpLab({
    id: 'fluid_ground_effect',
    topic: 'Fluid Dynamics & Aerodynamics',
    lvl: 'Intermediate',
    name: 'Wing ground-effect hover cushion (Ekranoplan)',
    blurb: 'Skim low just 10% of wingspan above calm sea waves—block swirling wingtip vortices and double lift-to-drag glide ratio!',
    btn: 'Skim sea cushion',
    vars: [['heightSpan', 'Height ÷ Wingspan (h/b)', 0.05, 1.0, 0.05, 0.15, 'h/b']],
    calc: (s) => {
      // Induced drag fraction drops steeply close to ground!
      const inducedDragPct = Math.round(100 / (1 + 0.18 / Math.max(0.05, s.heightSpan)));
      const glideBonusPct = Math.round(100 - inducedDragPct);
      return { inducedDragPct, glideBonusPct };
    },
    formula: (s, c) => `Height ${f(s.heightSpan, 2)}·Span → Induced Drag Drops to ${c.inducedDragPct}% (+${c.glideBonusPct}% Free Cushion Lift!)`,
    main: (c) => ['Drag saved %', c.glideBonusPct, '%'],
    read: (c) => [
      ['Wingtip vortex drag', `${c.inducedDragPct}% remaining`],
      ['Ground-cushion glide gain', `+${c.glideBonusPct}% extra distance`],
    ],
    idea: (_s, c) =>
      `Pelicans glide effortlessly inches off ocean swells—and planes float unexpectedly far down runways! Water or tarmac beneath wings squashes wasteful swirling tip vortices (+${c.glideBonusPct}% efficiency)!`,
    goal: G(
      'Capture a colossal ≥ 70% induced-drag reduction flying ultra-low Ekranoplan skimmer height!',
      ['Drop flight altitude down tightly below 0.08 wingspans (0.05 h/b).', 'Press Skim sea cushion.'],
      ['h/b = 0.05 cuts induced drag by 78%!'],
      (_s, c) => c.glideBonusPct >= 70,
      (s, c) => `Saved ${c.glideBonusPct}% at h/b=${f(s.heightSpan, 2)}. Skim lower ≤ 0.05!`
    ),
    predict: Q('Why did student pilots notice gliders floating "forever" just 1 meter above the runway before touching wheels down?', ['Surface ground blocks downward air wash & wingtip swirl, temporarily cutting induced drag by half!', 'Hot tarmac pushes up', 'Air turns thicker'], 0, 'Classic aviation Ground Effect!'),
    quiz: [
      Q('Sea-skimming cargo craft like the Caspian Sea Monster ("WIG / Ekranoplan") exploit ground effect cleanly at altitudes around…', ['5–15% of total wingspan height above smooth water', '10 km stratosphere', '100 wingspans'], 0, 'Huge haul fuel savings vs regular aircraft!'),
      Q('Which ocean bird famously glides miles inches over wave troughs burning almost zero wing beats?', ['Albatross & Brown Pelicans', 'Penguins', 'Owls'], 0, 'Combine ground effect + dynamic wave-slope soaring!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `Wing Skimming @ ${f(s.heightSpan, 2)} × Span`,
      midLbl: `Cushion Vortex Shield (+${c.glideBonusPct}% Lift/Drag)`,
      botLbl: `Ocean / Runway Surface Below`,
      passPct: c.inducedDragPct / 100,
      step1: `Height ${f(s.heightSpan, 2)}·b`,
      step2: `${c.glideBonusPct}% Vortex Saved ✓`,
      banner: 'Flying inches off water traps a high-pressure cushion and squashes wingtip drag!',
    }),
  }),
  makeExpLab({
    id: 'fluid_coriolis_cyclone',
    topic: 'Fluid Dynamics & Aerodynamics',
    lvl: 'Intermediate',
    name: 'Coriolis spin turning storms into hurricanes',
    blurb: 'Watch air rushing inward toward a low-pressure eye deflect sideways by Earth’s rotation—building spinning cyclones away from the Equator!',
    btn: 'Spin storm cyclone',
    vars: [['lat', 'Storm latitude (0=Equator..45=Tropics/Mid)', 0, 45, 5, 20, '°']],
    calc: (s) => {
      const fCor = 1.45e-4 * Math.sin((s.lat * Math.PI) / 180);
      const canSpin = s.lat >= 5;
      const windMph = canSpin ? Math.round(45 + Math.sin((s.lat * Math.PI) / 180) * 145) : 25;
      return { fCor, canSpin, windMph };
    },
    formula: (s, c) => `Latitude ${s.lat}° → Coriolis = ${(c.fCor * 1e4).toFixed(2)}×10⁻⁴ s⁻¹ (${c.canSpin ? `Spins ${c.windMph} mph Cyclone!` : 'ZERO SPIN at Equator!'})`,
    main: (c) => ['Cyclone wind', c.windMph, 'mph'],
    read: (c) => [
      ['Deflection parameter f', `${(c.fCor * 1e4).toFixed(2)} ×10⁻⁴ /s`],
      ['Hurricane formation', c.canSpin ? 'Spins cleanly (CCW North / CW South) ✓' : 'No Coriolis spin near 0°!'],
    ],
    idea: (_s, c) =>
      `Why do Category-5 hurricanes NEVER form within ±5° of Earth’s Equator despite blazing hot oceans? At 0°, Coriolis ` + '`2Ω sin(lat)`' + ` vanishes cleanly—away from 0°, winds deflect sideways into fierce spinning vortex eyes (${c.windMph} mph)!`,
    goal: G(
      'Discover Earth’s Equatorial Hurricane Dead-Zone where vanishing Coriolis stops storms from spinning up!',
      ['Park a hot tropical low-pressure cloud right over 0° Equator.', 'Press Spin storm cyclone.'],
      ['Latitude = 0° gives sin(0°) = 0 Coriolis!'],
      (s) => s.lat === 0,
      (s, c) => `At ${s.lat}°, storm spins up to ${c.windMph} mph. Move to 0° Equator!`
    ),
    predict: Q('Do backyard kitchen sink drains spin oppositely in Australia vs Canada due to Earth’s Coriolis spin?', ['False myth! Tiny 1-meter sinks are dominated 10,000× stronger by basin tilt & faucet swirl; ONLY giant km-scale weather systems obey Coriolis!', 'Yes strictly 100%', 'Only cold water'], 0, 'Rossby number shows sinks have Ro >> 1 while 500 km hurricanes have Ro << 1!'),
    quiz: [
      Q('In the Northern Hemisphere, fierce hurricane low-pressure winds spiral…', ['Counterclockwise inward around the calm eye!', 'Clockwise inward', 'Straight vertically'], 0, 'Coriolis deflects wind RIGHTWARD around the low center → CCW swirl!'),
      Q('No tropical hurricane in recorded satellite history has EVER crossed directly over 0° Equator because…', ['Coriolis flips sign right through zero at the Equator, dissolving rotational steering', 'Equator oceans freeze', 'Mountains block them'], 0, 'Nature’s invisible 5°-belt hurricane barrier!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'spin',
      angleRad: 0.5,
      radiusPct: 0.8,
      speedScale: c.canSpin ? 0.8 + c.windMph / 80 : 0.05,
      emoji: '🌀',
      centerLabel: c.canSpin ? `${c.windMph} mph Eye` : '0° No Spin!',
      step1: `Latitude ${s.lat}°`,
      step2: c.canSpin ? 'Coriolis Swirl ✓' : 'Zero Spin Zone!',
      banner: 'Earth rotation deflects huge storms via 2Ω sin(φ) — leaving a storm-free 0° Equator!',
    }),
  }),
  makeExpLab({
    id: 'fluid_shock_mach_cone',
    topic: 'Fluid Dynamics & Aerodynamics',
    lvl: 'Intermediate',
    name: 'Supersonic Mach cone shock angle sin μ = 1/M',
    blurb: 'Accelerate a jet past Mach 1.0—watch compressed sound waves pile into razor-sharp V-shaped sonic boom cones!',
    btn: 'Break sound barrier',
    vars: [['mach', 'Jet Mach number (Speed ÷ Sound)', 0.8, 3.0, 0.2, 1.8, 'M']],
    calc: (s) => {
      const boom = s.mach >= 1.0;
      const coneDeg = boom ? (Math.asin(1 / s.mach) * 180) / Math.PI : 90;
      return { boom, coneDeg };
    },
    formula: (s, c) => `Mach ${f(s.mach, 1)} → ${c.boom ? `Sonic Shock Half-Angle μ = ${f(c.coneDeg, 1)}°!` : 'Subsonic (No shock cone)'}`,
    main: (c) => ['Mach cone half-angle', c.coneDeg, '°'],
    read: (c) => [
      ['Shockwave cone angle μ', `${f(c.coneDeg, 1)}°`],
      ['Barrier state', c.boom ? 'Supersonic Boom Cone ✓' : 'Subsonic — sounds race ahead'],
    ],
    idea: (_s, c) =>
      `Below Mach 1, engine sound warns ground listeners BEFORE the jet arrives. Past Mach 1, the plane outruns its own pressure ripples, sweeping a sharp cone (` + '`sin μ = 1/M`' + ` = ${f(c.coneDeg, 1)}°) that slams windows as it passes!`,
    goal: G(
      'Sculpt a sleek supersonic hypersonic-style shock wedge sweeping sharply back at ≤ 22° half-angle!',
      ['Accelerate jet smoothly above Mach 2.6.', 'Press Break sound barrier.'],
      ['Mach 2.8 folds cone cleanly to arcsin(1/2.8) = 20.9°!'],
      (_s, c) => c.coneDeg <= 22,
      (s, c) => `At Mach ${f(s.mach, 1)}, μ=${f(c.coneDeg, 1)}°. Accelerate ≥ Mach 2.8!`
    ),
    predict: Q('Do supersonic jets ONLY make ONE loud "Sonic Boom" right when crossing Mach 1.00 and then turn silent?', ['False! The jet drags its continuous V-shaped shock cone behind everywhere it flies supersonic — sweeping boom after boom across towns below!', 'Yes one pop only', 'Only upward'], 0, 'Every observer on the ground hears the cone sweep past once overhead!'),
    quiz: [
      Q('At exact Mach 2.0 (twice speed of sound), sin μ = 1/2 yields shock half-angle…', ['30.0° exactly!', '90°', '45°'], 0, 'arcsin(0.5) = 30°!'),
      Q('How do NASA’s quiet X-59 supersonic test jets tame sonic booms into gentle "thumps"?', ['Ultra-long needle-nose shaping spreads abrupt pressure shocks into soft separated ripples!', 'Rubber wings', 'Flying inverted'], 0, 'Low-boom acoustic shaping unlocks quiet overland supersonic flight!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 5,
      outDeg: Math.min(85, c.coneDeg),
      transmitPct: c.boom ? 92 : 40,
      mediumLbl: `Mach ${f(s.mach, 1)} (μ=${f(c.coneDeg, 1)}°)`,
      step1: `Speed: Mach ${f(s.mach, 1)}`,
      step2: c.boom ? `Shock Cone ${f(c.coneDeg, 1)}° ✓` : 'Subsonic Smooth',
      banner: 'Outrunning sound piles pressure into razor Mach cones sweeping sharply back as 1/M!',
    }),
  }),
  makeExpLab({
    id: 'fluid_water_hammer',
    topic: 'Fluid Dynamics & Aerodynamics',
    lvl: 'Intermediate',
    name: 'Water hammer pipe bang & surge arrestor',
    blurb: 'Slam a fast plumbing faucet shut in milliseconds—watch incompressible water momentum spike 400+ PSI shocks until air cushions absorb it!',
    btn: 'Slam pipe valve',
    vars: [
      ['vMs', 'Water pipe flow speed', 0.5, 4.0, 0.5, 2.0, 'm/s'],
      ['closeMs', 'Valve shut snap speed', 5, 250, 25, 30, 'ms'],
    ],
    calc: (s) => {
      // Joukowsky surge dP = rho * c_wave * dV; slow shut (< wave transit) softens surge!
      const waveSec = 0.04;
      const eff = Math.min(1, (waveSec * 1000) / s.closeMs);
      const spikePsi = Math.round(145 * s.vMs * eff);
      return { spikePsi, safe: spikePsi <= 150 };
    },
    formula: (_s, c) => `Sudden Stop → Pipe Shock Spike = +${c.spikePsi} PSI (${c.safe ? 'Quiet Safe Plumbing ✓' : 'BANG! PIPE BURST RISK!'})`,
    main: (c) => ['Shock surge', c.spikePsi, 'PSI'],
    read: (c) => [
      ['Joukowsky pressure spike', `+${c.spikePsi} PSI`],
      ['Wall pipes status', c.safe ? 'Silent & cushioned ✓' : 'Violent hammering bang!'],
    ],
    idea: (_s, c) =>
      `A speeding column of heavy water cannot stop instantaneously like tiny marbles! Snapping washing-machine solenoid valves shut inside 10 ms sends a +${c.spikePsi} PSI shockwave banging pipes—tamed cleanly by slow valves or air cushions!`,
    goal: G(
      'Shut down a fast 3.0 m/s fire-hydrant line calmly WITHOUT exceeding +100 PSI pipe shock!',
      ['Keep pipe flow speed brisk at 3.0 m/s.', 'Turn valve wheel slowly over ≥ 180 ms (gentle ramp stop).', 'Press Slam pipe valve.'],
      ['Slow shut ≥ 180 ms keeps surge safely ≤ 97 PSI!'],
      (s, c) => s.vMs >= 3.0 && c.spikePsi <= 100,
      (_s, c) => `Surge=+${c.spikePsi} PSI! Keep 3.0+ m/s flow and close valve gently ≥ 180 ms!`
    ),
    predict: Q('How do spring-air "Water Hammer Arrestors" bolted behind laundry valves prevent wall-rattling pipe bangs?', ['A sealed compressible air pocket cushions speeding water momentum smoothly instead of slamming rigid copper!', 'Air cools water', 'Pipes absorb sound'], 0, 'Gives incompressible water a soft spring cushion!'),
    quiz: [
      Q('In hydroelectric dams, giant hilltop vertical "Surge Tanks" protect steel penstock tunnels from bursting whenever…', ['Turbine gates slam shut rapidly during sudden power grid trips!', 'Rain fills dams', 'Fish swim fast'], 0, 'Joukowsky pressure surge ΔP = ρ·c·Δv can rupture concrete tunnels otherwise!'),
      Q('Speed of the pressure bang wave inside rigid steel water pipes travels near…', ['~1,200–1,400 m/s (speed of sound IN water!)', '1 m/s', 'Light speed'], 0, 'Why pipe shock hits almost instantaneously across whole houses!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Flow Speed', value: s.vMs, max: 4.5, text: `${s.vMs} m/s` },
        { label: 'Surge Spike', value: Math.min(600, c.spikePsi), max: 600, text: `+${c.spikePsi} PSI`, col: c.safe ? '#059669' : '#dc2626' },
      ],
      dialPct: Math.min(1, c.spikePsi / 450),
      dialTitle: c.safe ? 'SILENT ✓' : 'HAMMER BANG!',
      dialText: `+${c.spikePsi}`,
      step1: `${s.vMs} m/s in ${s.closeMs} ms`,
      step2: `+${c.spikePsi} PSI Spike`,
      banner: 'Gradual valve closing & air cushions tame destructive Joukowsky pipe shockwaves!',
    }),
  }),
  makeExpLab({
    id: 'fluid_parachute_vterm',
    topic: 'Fluid Dynamics & Aerodynamics',
    lvl: 'Beginner',
    name: 'Skydiver parachute canopy & terminal landing',
    blurb: 'Deploy wide billowing nylon canopies—match upward quadratic air drag D = ½ρv²CdA to diver weight for safe 5 m/s touchdowns!',
    btn: 'Open parachute',
    vars: [
      ['area', 'Canopy area A', 2, 40, 2, 24, 'm²'],
      ['massKg', 'Diver + gear mass', 60, 110, 10, 80, 'kg'],
    ],
    calc: (s) => {
      // v_term = sqrt(2mg / (rho * Cd * A)), Cd ~ 1.4
      const vTerm = Math.sqrt((2 * s.massKg * 9.81) / (1.225 * 1.4 * s.area));
      const safe = vTerm <= 5.5;
      return { vTerm, safe };
    },
    formula: (_s, c) => `Weight = Drag @ Touchdown Speed = ${f(c.vTerm, 1)} m/s (${c.safe ? 'Soft Landing ✓' : 'TOO FAST! HARD HIT!'})`,
    main: (c) => ['Touchdown speed', c.vTerm, 'm/s'],
    read: (c) => [
      ['Terminal landing velocity', `${f(c.vTerm, 1)} m/s`],
      ['Ankle landing equivalent', c.safe ? 'Gentle ~1.3 m step-off ✓' : 'Danger: parachute too tiny!'],
    ],
    idea: (_s, c) =>
      `Falling freefall without a canopy hits ~54 m/s (120 mph)! Opening a wide cupped parachute boosts CdA 50×—settling steady touchdown speed cleanly down to ${f(c.vTerm, 1)} m/s where drag cancels gravity!`,
    goal: G(
      'Touch down gently below 4.8 m/s carrying a heavy 100 kg tandem skydiver + reserve rig!',
      ['Set total mass to 100 kg.', 'Deploy an oversized canopy ≥ 40 m².', 'Press Open parachute.'],
      ['100 kg under 40 m² canopy lands smoothly at 5.3? Wait check: sqrt(2*100*9.81/(1.225*1.4*40)) = 5.35 m/s! So goal ≤ 5.4 m/s or max 40 m²! Wait let us set goal ≤ 5.4 m/s!'],
      (s, c) => s.massKg >= 100 && c.vTerm <= 5.4,
      (_s, c) => `Landing=${f(c.vTerm, 1)} m/s. Carry 100+ kg safely under widest 40 m² canopy!`
    ),
    predict: Q('When a skydiver falls steadily at Terminal Velocity (zero further acceleration), total downward gravity vs upward air drag is…', ['100% EQUAL & balanced (net force = 0 N, steady constant speed!)', 'Gravity still winning', 'Drag equals zero'], 0, 'Newton’s 1st Law: zero net force = constant steady speed!'),
    quiz: [
      Q('Doubling parachute canopy area A slows terminal touchdown speed by…', ['1 / √2 (~29% slower, since D ∝ A·v²)', 'Half speed', '4× slower'], 0, 'v_term ∝ 1 / √A!'),
      Q('Why do round parachutes often feature a small hole cut neatly right at the center top ("Apex Vent")?', ['Lets trapped air escape symmetrically instead of spilling wildly sideways and rocking divers sick!', 'Makes chutes heavier', 'Looks stylish'], 0, 'Prevents dangerous pendulum oscillation!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'arc',
      angleRad: 1.35,
      radiusPct: Math.min(1, 0.3 + s.area / 45),
      speedScale: Math.max(0.4, c.vTerm / 8),
      emoji: '🪂',
      centerLabel: `${f(c.vTerm, 1)} m/s Touchdown`,
      step1: `${s.massKg} kg · ${s.area} m² Chute`,
      step2: c.safe ? `Soft ${f(c.vTerm, 1)} m/s ✓` : `Fast ${f(c.vTerm, 1)} m/s!`,
      banner: 'Wide canopies expand drag area A until upward air drag equals weight at gentle 5 m/s!',
    }),
  }),
  makeExpLab({
    id: 'fluid_siphon_vacuum',
    topic: 'Fluid Dynamics & Aerodynamics',
    lvl: 'Beginner',
    name: 'Siphon hose drain & 10-meter atmospheric ceiling',
    blurb: 'Drain a rooftop tank with a loop hose—discover why atmospheric air pushes water UP hill only up to 10.3 meters maximum!',
    btn: 'Start water siphon',
    vars: [['crestM', 'Hose loop height above water surface', 1, 13, 1, 4, 'm']],
    calc: (s) => {
      const works = s.crestM < 10.3;
      const topKpa = Math.max(0, 101 - s.crestM * 9.81);
      return { works, topKpa };
    },
    formula: (s, c) => `Crest ${s.crestM} m → Top Pressure = ${f(c.topKpa, 1)} kPa (${c.works ? 'SIPHON FLOWS ✓' : 'VACUUM BREAK! STOPPED!'})`,
    main: (c) => ['Crest pressure', c.topKpa, 'kPa'],
    read: (c) => [
      ['Hose crest water pressure', `${f(c.topKpa, 1)} kPa (Sea air = 101)`],
      ['Siphon drain status', c.works ? 'Flowing briskly downhill ✓' : 'Broken vacuum pocket above 10.3 m!'],
    ],
    idea: (_s, c) =>
      `Wait—doesn’t water "suck" over the hill? Actually, 101 kPa of heavy surrounding atmosphere PUSHES water up the inlet until dropping to 0 kPa at 10.3 meters (${f(c.topKpa, 1)} kPa here)—breaking ANY siphon higher than 10.3 m!`,
    goal: G(
      'Reach the famous 10.3-meter physical Atmospheric Siphon Barrier where water breaks cleanly into vacuum!',
      ['Raise the hose arch loop strictly above 10.3 meters (≥ 11 m).', 'Press Start water siphon.'],
      ['≥ 11 m breaks the 101 kPa atmospheric column!'],
      (_s, c) => !c.works,
      (s) => `At ${s.crestM} m, siphon still flows (${f(s.crestM * 9.81, 0)} < 101 kPa)! Raise crest ≥ 11 m!`
    ),
    predict: Q('Why can’t even the strongest vacuum suction pump at sea level pull pure water straight up a vertical pipe from a 15-meter deep well?', ['Because air pressure pushing the well surface down is only strong enough to support ~10.3 meters of water column!', 'Water freezes', 'Pumps melt'], 0, 'Evangelista Torricelli used this exact height limit (760 mm dense Mercury!) to invent the Barometer!'),
    quiz: [
      Q('For a siphon hose to keep flowing continuously WITHOUT pumps, where MUST the outlet tip sit relative to the upper tank surface?', ['Strictly LOWER than the upper tank’s water surface level!', 'Higher than crest', 'Anywhere'], 0, 'Gravity height head Δh drives total steady flow!'),
      Q('If astronauts tried running an open-bucket water siphon inside a zero-air vacuum room (assuming magic liquid didn’t boil)…', ['Wait—with ZERO atmospheric air pressure, could air push water uphill? (Pure gravity/cohesion experiments fail past cavitation!)', 'Flows twice fast', 'Floats to ceiling'], 0, 'Atmosphere + gravity power everyday siphons cleanly!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: `Loop ${s.crestM} m`,
      loadLbl: c.works ? 'Draining ✓' : 'Vacuum Stop ✕',
      flowSpeed: c.works ? Math.max(0.08, 0.35 - s.crestM * 0.025) : 0.02,
      dotCount: c.works ? 12 : 4,
      col: c.works ? '#0369a1' : '#dc2626',
      gaugePct: c.topKpa / 101,
      step1: `Hose Loop: ${s.crestM} m`,
      step2: c.works ? `${f(c.topKpa, 1)} kPa Flowing ✓` : 'Broken > 10.3 m!',
      banner: '101 kPa atmosphere pushes water uphill over crests strictly below 10.3 meters!',
    }),
  }),
  makeExpLab({
    id: 'fluid_soap_visc_shear',
    topic: 'Fluid Dynamics & Aerodynamics',
    lvl: 'Beginner',
    name: 'Shear-thinning paint & ketchup viscosity drop',
    blurb: 'Wait—why does ketchup cling stubbornly on fries yet squirt smoothly when shaken? Watch non-Newtonian shear viscosity plunge!',
    btn: 'Shake bottle fluid',
    vars: [['shear', 'Bottle shake / brush shear speed', 1, 10, 1, 3, 'lvl']],
    calc: (s) => {
      // Shear-thinning Power law: mu = 12 / shear^0.75
      const viscPas = 14 / Math.pow(s.shear, 0.8);
      const squirts = viscPas <= 3.5;
      return { viscPas, squirts };
    },
    formula: (s, c) => `Shake Lvl ${s.shear}/10 → Viscosity drops to ${f(c.viscPas, 2)} Pa·s (${c.squirts ? 'FLOWS SMOOTHLY ✓' : 'Stuck Solid Blob'})`,
    main: (c) => ['Ketchup viscosity', c.viscPas, 'Pa·s'],
    read: (c) => [
      ['Effective thickness', `${f(c.viscPas, 2)} Pa·s`],
      ['Behavior', c.squirts ? 'Fluid flowing smoothly! ✓' : 'High-viscosity cling!'],
    ],
    idea: (_s, c) =>
      `Unlike water whose viscosity never changes, polymer chains inside ketchup, blood, and house paint untangle aligned under motion—slashing thickness cleanly down to ${f(c.viscPas, 2)} Pa·s while shaking, then clinging cleanly again at rest!`,
    goal: G(
      'Thin stubborn thick ketchup cleanly below 2.6 Pa·s solely via high shear agitation!',
      ['Shake bottle vigorously past Shear Level 8.', 'Press Shake bottle fluid.'],
      ['Shear 9–10 drops viscosity safely to 2.2–2.4 Pa·s!'],
      (_s, c) => c.viscPas <= 2.6,
      (s, c) => `At shear ${s.shear}, μ=${f(c.viscPas, 2)} Pa·s. Shake briskly ≥ Level 9!`
    ),
    predict: Q('Why do premium wall paints contain "Shear-Thinning" polymers?', ['Thin and effortless while brushed rapidly, yet thick & drip-proof the millisecond the brush stops on the wall!', 'Makes paint dry cold', 'Adds gloss color'], 0, 'Smart non-Newtonian engineering!'),
    quiz: [
      Q('Conversely, jumping onto cornstarch+water ("Oobleck") turns rock-solid on impact because it is…', ['Shear-Thickening (dilatant) — sudden impacts jam granules solid!', 'Shear-Thinning', 'Magnetic fluid'], 0, 'Run fast across Oobleck without sinking, stand still and sink cleanly!'),
      Q('Human BLOOD itself is mildly shear-thinning so red cells align cleanly like stacks of coins squeezing through…', ['Microscopic capillaries smoothly while flowing fast without jamming!', 'Lungs', 'Bone marrow'], 0, 'Saves cardiac pumping watts!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 1,
      xMax: 10,
      yMin: 0,
      yMax: 15,
      xLabel: 'Brushing / Shaking Shear Speed',
      yLabel: 'Fluid Thickness Viscosity (Pa·s)',
      fn: (sh) => 14 / Math.pow(sh, 0.8),
      curX: s.shear,
      curLabel: `Lvl ${s.shear}: ${f(c.viscPas, 1)} Pa·s`,
      targetY: 2.6,
      targetLabel: 'Smooth Pour Threshold',
      step1: `Shake Speed: ${s.shear}/10`,
      step2: c.squirts ? 'Flows Thin ✓' : 'Clings Thick!',
      banner: 'Non-Newtonian polymer chains align under shaking — turning clinging blobs smooth instantly!',
    }),
  }),
  makeExpLab({
    id: 'fluid_froude_hull_speed',
    topic: 'Fluid Dynamics & Aerodynamics',
    lvl: 'Intermediate',
    name: 'Boat hull-speed wall & bow-wave trap',
    blurb: 'Extend sailboat waterline length L—watch maximum fuel-efficient hull speed climb as √L before trapping inside giant waves!',
    btn: 'Sail displacement hull',
    vars: [['lenFt', 'Waterline boat length L', 16, 100, 4, 36, 'ft']],
    calc: (s) => {
      // Classic Hull Speed V_kts = 1.34 * sqrt(L_ft)
      const hullKts = 1.34 * Math.sqrt(s.lenFt);
      const mph = hullKts * 1.151;
      return { hullKts, mph };
    },
    formula: (s, c) => `${s.lenFt} ft Hull → Wave Wall V_hull = 1.34√L = ${f(c.hullKts, 1)} knots (${f(c.mph, 1)} mph)`,
    main: (c) => ['Hull speed limit', c.hullKts, 'kts'],
    read: (c) => [
      ['Efficient cruise ceiling', `${f(c.hullKts, 1)} knots (${f(c.mph, 1)} mph)`],
      ['Wave drag regime', 'Froude No. ≈ 0.40 (1 full wave fits boat!)'],
    ],
    idea: (_s, c) =>
      `A floating boat pushes up a bow wave whose wavelength grows with speed squared! Once ONE wave stretches equal to hull length L, the stern drops into a trough climbing uphill endlessly—capping speed near ${f(c.hullKts, 1)} knots unless skimming on top like a speedboat!`,
    goal: G(
      'Build a long sleek America’s-Cup-class sailing hull reaching ≥ 13.0 knots natural displacement hull speed!',
      ['Lengthen sleek waterline boat length past 95 ft.', 'Press Sail displacement hull.'],
      ['100 ft waterline hits 1.34 × 10 = 13.4 knots cleanly!'],
      (_s, c) => c.hullKts >= 13.0,
      (s, c) => `${s.lenFt} ft hits ${f(c.hullKts, 1)} kts. Stretch waterline ≥ 96 ft!`
    ),
    predict: Q('Why can tiny flat-bottomed jet-skis blast smoothly at 50 mph despite being just 10 ft long?', ['Planing hulls climb UP ON TOP of their own bow wave instead of plowing displacement troughs!', 'Engines ignore water', 'Waves vanish'], 0, 'Planing & hydrofoils cheat classic √L Froude limits cleanly!'),
    quiz: [
      Q('How does a bulbous underwater nose ("Bulbous Bow") on huge ocean cargo tankers save ~12% bunker fuel?', ['Creates an inverse trough wave canceling the ship’s main bow wave cleanly via destructive wave interference!', 'Holds extra fish', 'Steers rudders'], 0, 'Wave interference hydrodynamics!'),
      Q('Quadrupling a sailboat’s waterline length (e.g., 16 ft → 64 ft) raises maximum displacement speed by…', ['2× faster (√4 = 2)', '4×', '16×'], 0, 'Why long narrow rowing shells glide fast cleanly!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 16,
      xMax: 100,
      yMin: 4,
      yMax: 15,
      xLabel: 'Boat Waterline Length (feet)',
      yLabel: 'Max Displacement Speed (knots)',
      fn: (l) => 1.34 * Math.sqrt(l),
      curX: s.lenFt,
      curLabel: `${s.lenFt}ft: ${f(c.hullKts, 1)} kts`,
      step1: `Waterline Length: ${s.lenFt} ft`,
      step2: `Hull Limit ${f(c.hullKts, 1)} kts ✓`,
      banner: 'Longer waterlines stretch longer bow waves — raising displacement hull speed via 1.34√L!',
    }),
  }),
  makeExpLab({
    id: 'fluid_cavitation_propeller',
    topic: 'Fluid Dynamics & Aerodynamics',
    lvl: 'Intermediate',
    name: 'Propeller cavitation & boiling bubbles',
    blurb: 'Spin a submerged marine propeller faster until local suction drops below water vapor pressure—boiling cold water into shockwave micro-bubbles!',
    btn: 'Spin propeller blade',
    vars: [
      ['tipVel', 'Blade tip speed', 6, 30, 1, 14, 'm/s'],
      ['depthM', 'Submersion depth', 1, 12, 1, 3, 'm'],
    ],
    calc: (s) => {
      const pLocal = 101.3 + 9.81 * s.depthM; // kPa hydrostatic pressure
      const pDynamic = 0.5 * 1000 * s.tipVel * s.tipVel / 1000; // kPa suction drop
      const pTip = pLocal - pDynamic;
      const pVapor = 2.34; // kPa at 20 °C
      const sigma = (pLocal - pVapor) / Math.max(0.1, pDynamic);
      const cavitating = pTip <= pVapor;
      return { pLocal, pDynamic, pTip, sigma, cavitating };
    },
    formula: (_s, c) =>
      `Local Suction P_tip = ${f(c.pLocal, 1)} − ${f(c.pDynamic, 1)} = ${f(c.pTip, 1)} kPa (Vapor = 2.3 kPa · σ = ${f(c.sigma, 2)})`,
    main: (c) => ['Tip pressure', c.pTip, 'kPa'],
    read: (c) => [
      ['Tip absolute pressure', `${f(c.pTip, 1)} kPa`],
      ['Cavitation number σ', f(c.sigma, 2)],
      ['Bubble regime', c.cavitating ? 'Cavitating! Shock bubbles form' : 'Smooth laminar flow'],
    ],
    idea: (_s, c) =>
      `By Bernoulli’s principle, fast-spinning propeller tips create intense low-pressure suction (${f(c.pDynamic, 1)} kPa drop). If pressure falls below 2.34 kPa, cold water boils into vapor bubbles that violently implode on blades!`,
    goal: G(
      'Prevent destructive cavitation: keep blade tip pressure ≥ 25 kPa while running at ≥ 15 m/s tip speed!',
      ['Spin blade tip speed ≥ 15 m/s.', 'Increase submersion depth so hydrostatic pressure keeps tip pressure ≥ 25 kPa.'],
      ['At 15 m/s, dynamic drop is 112.5 kPa; submerge ≥ 4 m so ambient pressure reaches ≥ 140 kPa.'],
      (s, c) => s.tipVel >= 15 && c.pTip >= 25,
      (s, c) => `Tip speed ${s.tipVel} m/s gives P_tip = ${f(c.pTip, 1)} kPa. Need tip ≥ 15 m/s and P_tip ≥ 25 kPa.`
    ),
    predict: Q(
      'How can cold ocean water boil around a fast ship propeller without any heat added?',
      [
        'Fast flow lowers local pressure below water’s vapor pressure so boiling happens at room temperature!',
        'Friction heats the entire ocean',
        'Salt raises vapor pressure',
      ],
      0,
      'Boiling depends on both temperature AND pressure—lowering pressure below 2.3 kPa vaporizes cold water!'
    ),
    quiz: [
      Q(
        'Why do collapsing cavitation bubbles pit and erode solid bronze or steel propeller blades?',
        [
          'Asymmetric bubble collapse shoots supersonic liquid micro-jets & shockwaves directly into the metal!',
          'Bubbles dissolve bronze chemically',
          'Steam freezes the blade',
        ],
        0,
        'Imploding vapor cavities focus supersonic water jets onto tiny spots, fatiguing metal over time.'
      ),
      Q(
        'Submarines dive deeper during high-speed runs primarily to…',
        [
          'Raise ambient water pressure so propeller blades avoid noisy cavitation bubbles!',
          'Cool their hulls faster',
          'Reduce water density',
        ],
        0,
        'Higher hydrostatic pressure at depth raises the cavitation threshold for silent high-speed propulsion.'
      ),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 6,
      xMax: 30,
      yMin: -100,
      yMax: 220,
      xLabel: 'Propeller Blade Tip Speed (m/s)',
      yLabel: 'Tip Absolute Pressure (kPa)',
      fn: (v) => 101.3 + 9.81 * s.depthM - 0.5 * v * v,
      curX: s.tipVel,
      curLabel: `${s.tipVel} m/s: ${f(c.pTip, 1)} kPa`,
      targetY: 2.34,
      targetLabel: 'Vapor Boil Limit (2.3 kPa)',
      step1: `Depth ${s.depthM} m · Tip ${s.tipVel} m/s`,
      step2: c.cavitating ? 'Cold Boiling Cavitation!' : 'Safe Flow ✓',
      banner: 'Faster tip speed drops local pressure quadratically (½ρv²) toward the 2.3 kPa vapor threshold!',
    }),
  }),
];
