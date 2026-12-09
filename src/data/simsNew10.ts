import type { SimDef } from '../types/sim';
import { P, T, arrow, captionBanner, f, fm, flow, plot, stepTag } from '../utils/canvasHelpers';
import { G, Q } from '../utils/simLogic';

export const SIMS_NEW_10: SimDef[] = [
  // ================= QUANTUM & MODERN PHYSICS =================
  {
    id: 'photoelectric',
    topic: 'Quantum & Modern Physics',
    lvl: 'Intermediate',
    name: 'Photoelectric effect & photons',
    blurb: 'Shine light on a metal plate—watch dim UV pop electrons instantly while intense red light pops ZERO!',
    btn: 'Shine photon beam',
    dur: 3,
    snd: { w: 'sine', a: 520, b: 880, d: 1.5, n: [659] },
    vars: [
      ['ev', 'Photon energy hf (1.8=red..4.5=UV)', 1.8, 4.8, 0.2, 3.2, 'eV'],
      ['phi', 'Metal work function φ (2.3=Na, 4.3=Zn)', 2.1, 4.5, 0.2, 2.3, 'eV'],
    ],
    calc: (s) => {
      const kMax = Math.max(0, s.ev - s.phi);
      const ejects = s.ev > s.phi;
      return { kMax, ejects };
    },
    formula: (s, c) => `K_max = hf − φ = ${s.ev} − ${s.phi} = ${f(c.kMax, 2)} eV (${c.ejects ? 'Electrons fly!' : 'Zero ejected'})`,
    main: (c) => ['Electron KE', c.kMax, 'eV'],
    read: (c) => [
      ['Threshold exceeded?', c.ejects ? 'YES — emits photoelectrons ✓' : 'NO — photon too weak!'],
      ['Max electron energy', `${f(c.kMax, 2)} eV`],
    ],
    idea: (s, c) =>
      `Einstein won the Nobel Prize showing light arrives in discrete energy packets (photons = hf = ${s.ev} eV). If one photon falls short of the metal’s escape barrier (φ = ${s.phi} eV), even blinding brightness ejects ZERO electrons! Above threshold, spare energy (${f(c.kMax, 2)} eV) launches electrons fast.`,
    goal: G(
      'Eject photoelectrons cleanly off Zinc (φ = 4.3 eV) with ≥ 0.4 eV kinetic energy.',
      ['Set metal work function φ to 4.3 eV.', 'Boost photon energy into UV (>4.7 eV).', 'Press Shine photon beam.'],
      ['Set φ = 4.3 eV and photon energy ≥ 4.7 eV.'],
      (s, c) => s.phi >= 4.2 && c.kMax >= 0.4,
      (s, c) => `φ=${s.phi} eV, KE=${f(c.kMax, 2)} eV. Test Zinc (≥4.3 eV) with UV photons.`
    ),
    predict: Q(
      'Why does turning UP the brightness of red light (below threshold) still eject ZERO electrons?',
      ['Each individual red photon lacks enough energy to knock an electron loose', 'Red light moves too slowly', 'Metals hate red paint'],
      0,
      'Light interacts one quantum packet at a time.'
    ),
    quiz: [
      Q('Making a UV beam (already above threshold) 2× brighter makes…', ['Twice as many electrons per second (higher current), same max speed', 'Twice as fast electrons', 'Zero electrons'], 0, 'More photons = more electrons; higher frequency = faster electrons.'),
      Q('Which device uses the photoelectric effect every day?', ['Solar panels and camera image sensors', 'Wood stoves', 'Compass needles'], 0, 'Photons knock charge carriers free in silicon junctions.'),
    ],
    draw(x, s, c, k) {
      const beamCol = s.ev < 2.2 ? '#ef4444' : s.ev < 2.7 ? '#eab308' : s.ev < 3.2 ? '#3b82f6' : '#8b5cf6';
      // Metal plate left
      x.fillStyle = '#64748b';
      x.fillRect(90, 88, 36, 180);
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.strokeRect(90, 88, 36, 180);
      T(x, `φ=${s.phi}eV`, 108, 286, k.ink, 12.5, 'center', 'bold ');

      // Incoming photon rays
      for (let i = 0; i < 3; i++) {
        arrow(x, 260, 56 + i * 28, 130, 126 + i * 32, beamCol, 3);
      }
      // Ejected electrons when above threshold
      if (c.ejects && k.t0 != null) {
        const sp = 0.25 + c.kMax * 0.25;
        flow(x, k.runClock, [[132, 136], [560, 136]], sp, k.ok, 5, 1);
        flow(x, k.runClock, [[132, 186], [560, 186]], sp * 0.9, k.ok, 5, 1);
      }
      T(
        x,
        c.ejects ? `Ejected electrons! K_max = ${f(c.kMax, 2)} eV` : `Blocked: ${s.ev} eV < ${s.phi} eV barrier`,
        335,
        228,
        c.ejects ? k.ok : k.no,
        16,
        'center',
        'bold '
      );
      captionBanner(x, k, 'Energy per photon (color), NOT brightness, decides whether electrons break free!', 312);
    },
  },

  {
    id: 'quantum_tunnel',
    topic: 'Quantum & Modern Physics',
    lvl: 'Advanced',
    name: 'Quantum barrier tunneling',
    blurb: 'Watch a quantum matter wave decay inside a "forbidden" energy wall—and leak straight out the far side!',
    btn: 'Send matter wave',
    dur: 3,
    snd: { w: 'sine', a: 360, b: 540, d: 1.5, n: [523] },
    vars: [['width', 'Barrier thickness L', 0.4, 2.0, 0.2, 0.8, 'nm']],
    calc: (s) => {
      // Exponential tunneling transmission T ≈ exp(-2.5 * L_nm)
      const transPct = Math.exp(-2.6 * s.width) * 100;
      return { transPct };
    },
    formula: (s, c) => `Barrier ${s.width} nm → Tunnel probability T ≈ ${f(c.transPct, 1)}%`,
    main: (c) => ['Tunnel chance', c.transPct, '%'],
    read: (c) => [
      ['Wave transmitted', `${f(c.transPct, 1)}%`],
      ['Wave reflected', `${f(100 - c.transPct, 1)}%`],
    ],
    idea: (s, c) =>
      `Classically, a ball without enough energy bounces 100% off a wall. In quantum mechanics, an electron behaves as a probability wave that fades exponentially inside a thin ${s.width} nm barrier—emerging on the other side ${f(c.transPct, 1)}% of the time! Flash memory & the Sun’s fusion depend on this!`,
    goal: G(
      'Make at least 30% of quantum waves tunnel cleanly through the barrier.',
      ['Make the barrier ultra-thin.', 'Press Send matter wave.'],
      ['Set barrier thickness ≤ 0.40 nm (exp(−1.04) ≈ 35%).'],
      (_s, c) => c.transPct >= 30,
      (_s, c) => `Transmission is ${f(c.transPct, 1)}%. Thin the barrier to ≤ 0.40 nm.`
    ),
    predict: Q(
      'What happens to quantum tunneling probability if a barrier doubles in thickness?',
      ['It drops exponentially (far smaller than half)', 'It doubles', 'Stays 50%'],
      0,
      'Transmission decays as e^(−2κL) inside the wall.'
    ),
    quiz: [
      Q('Which everyday chip stores your phone photos using quantum tunneling of electrons?', ['NAND Flash / SSD memory', 'Mechanical gears', 'Incandescent lightbulbs'], 0, 'Electrons tunnel across thin oxide insulation into floating gates.'),
      Q('Scanning Tunneling Microscopes (STMs) image single atoms by measuring…', ['Exponentially sensitive tunneling current across a nanometer air gap', 'Sound echoes', 'Gravity pull'], 0, 'Moving 0.1 nm closer changes current dramatically.'),
    ],
    draw(x, s, c, k) {
      const barW = 24 + s.width * 72;
      const bx = 320 - barW / 2;
      x.fillStyle = k.gr;
      x.fillRect(bx, 68, barW, 200);
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.strokeRect(bx, 68, barW, 200);
      T(x, `Wall ${s.width} nm`, 320, 56, k.ink, 13, 'center', 'bold ');

      const phase = k.active ? k.runClock * 6 : 0;
      const transAmp = Math.max(0.06, Math.sqrt(c.transPct / 100));
      x.strokeStyle = k.ac;
      x.lineWidth = 3;
      x.beginPath();
      for (let px = 40; px <= 600; px += 2) {
        let env = 42;
        if (px > bx && px < bx + barW) {
          const u = (px - bx) / barW;
          env = 42 * Math.exp(-u * s.width * 1.3);
        } else if (px >= bx + barW) {
          env = 42 * transAmp;
        }
        const y = 168 - env * Math.sin((px / 18) - phase);
        if (px === 40) x.moveTo(px, y);
        else x.lineTo(px, y);
      }
      x.stroke();
      stepTag(x, k, 1, '100% incoming wave', 42, 24, k.ac);
      stepTag(x, k, 2, 'Decays inside barrier', 225, 24, k.am);
      stepTag(x, k, 3, `${f(c.transPct, 1)}% leaks out!`, 440, 24, k.ok);
      captionBanner(x, k, 'Matter waves never hit zero instantly — across thin barriers they emerge outside!', 312);
    },
  },

  {
    id: 'time_dilation',
    topic: 'Quantum & Modern Physics',
    lvl: 'Intermediate',
    name: 'Einstein time dilation (γ)',
    blurb: 'Accelerate a starship close to light speed c and watch onboard ship clocks tick slower than Earth clocks!',
    btn: 'Launch starship',
    dur: 3.5,
    snd: { w: 'sine', a: 220, b: 440, d: 2, n: [392] },
    vars: [['beta', 'Ship speed (% of light c)', 10, 99, 1, 80, '% c']],
    calc: (s) => {
      const b = s.beta / 100;
      const gamma = 1 / Math.sqrt(1 - b * b);
      const earthYrs = 10;
      const shipYrs = earthYrs / gamma;
      return { b, gamma, earthYrs, shipYrs };
    },
    formula: (s, c) => `γ = 1/√(1−${f(c.b, 2)}²) = ${f(c.gamma, 2)}× · 10 Earth yrs = ${f(c.shipYrs, 2)} ship yrs`,
    main: (c) => ['Lorentz factor γ', c.gamma, '×'],
    read: (c) => [
      ['Time stretch γ', `${f(c.gamma, 2)}×`],
      ['10 Earth yrs feels like', `${f(c.shipYrs, 2)} yrs aboard`],
    ],
    idea: (s, c) =>
      `Because light always moves at c for every observer, fast travel tilts time! At ${s.beta}% light speed (γ = ${f(c.gamma, 2)}×), 10 years pass on Earth while astronauts age just ${f(c.shipYrs, 2)} years—and GPS satellites actually correct for tiny relativity shifts every day!`,
    goal: G(
      'Travel fast enough that 10 Earth years pass in ≤ 2.50 years aboard ship (γ ≥ 4.0).',
      ['Push ship speed close to light speed c.', 'Press Launch starship to race both clocks.'],
      ['Try ≥ 97% of light speed (γ ≈ 4.1×).'],
      (_s, c) => c.gamma >= 4.0,
      (_s, c) => `γ = ${f(c.gamma, 2)}× (${f(c.shipYrs, 2)} ship yrs). Reach ≥ 97% c.`
    ),
    predict: Q(
      'At 87% of light speed (γ ≈ 2.0), a twin returning from a 10-year Earth trip is…',
      ['5 years younger in biological time than the Earth twin', 'Twice as old', 'Exact same age'],
      0,
      'Moving clocks tick slower by 1/γ.'
    ),
    quiz: [
      Q('Cosmic-ray muons created high in the sky survive down to Earth’s surface even though they decay in 2 microseconds because…', ['Moving at 99.9% c slows their internal decay clock dramatically', 'Gravity turns them into rocks', 'Clouds pause time'], 0, 'Real-world proof of relativistic time dilation!'),
      Q('Can any rocket with mass reach 100% of light speed c?', ['No — Lorentz factor γ and kinetic energy climb toward infinity', 'Yes, with 2 gallons of diesel', 'Only on Fridays'], 0, 'c is the cosmic speed limit.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const eCur = c.earthYrs * p;
      const sCur = c.shipYrs * p;
      x.fillStyle = '#0f172a';
      x.fillRect(34, 48, 572, 236);
      const drawClock = (cx: number, yrs: number, lbl: string, col: string) => {
        x.strokeStyle = col;
        x.lineWidth = 4;
        x.beginPath();
        x.arc(cx, 154, 58, 0, 2 * P);
        x.stroke();
        const ang = -P / 2 + (yrs / 10) * 2 * P;
        x.beginPath();
        x.moveTo(cx, 154);
        x.lineTo(cx + 42 * Math.cos(ang), 154 + 42 * Math.sin(ang));
        x.stroke();
        T(x, lbl, cx, 78, col, 14, 'center', 'bold ');
        T(x, `${f(yrs, 2)} yrs`, cx, 238, '#f8fafc', 16, 'center', 'bold ');
      };
      drawClock(190, eCur, '🌍 Earth Clock', '#60a5fa');
      drawClock(450, sCur, `🚀 Ship (${s.beta}% c)`, '#34d399');
      T(x, `γ = ${f(c.gamma, 2)}×`, 320, 160, '#fbbf24', 20, 'center', 'bold ');
      captionBanner(x, k, 'Light speed stays fixed for everyone → fast motion slows time itself!', 312);
    },
  },

  {
    id: 'emc2_mass',
    topic: 'Quantum & Modern Physics',
    lvl: 'Intermediate',
    name: 'E = mc² & nuclear energy',
    blurb: 'Convert tiny grams of mass defect into astronomical Joules—compare coal burning vs solar fusion power!',
    btn: 'Ignite fusion core',
    dur: 2.5,
    snd: { w: 'sawtooth', a: 180, b: 420, d: 2, n: [440] },
    vars: [['mg', 'Mass converted Δm', 1, 100, 1, 10, 'mg']],
    calc: (s) => {
      const kg = s.mg * 1e-6;
      const c = 3e8;
      const joules = kg * c * c;
      const gj = joules / 1e9;
      const homesDay = Math.round(joules / 1.08e8); // ~30 kWh = 108 MJ per home day
      return { gj, homesDay };
    },
    formula: (s, c) => `E = (${s.mg} mg) × c² = ${fm(c.gj)} GJ (powers ${fm(c.homesDay)} homes/day!)`,
    main: (c) => ['Released energy', c.gj, 'GJ'],
    read: (c) => [
      ['Total energy', `${fm(c.gj)} Gigajoules`],
      ['Homes powered for 1 day', fm(c.homesDay)],
    ],
    idea: (s, c) =>
      `c² equals 9 × 10¹⁶! Converting just ${s.mg} mg of matter—smaller than a sesame seed—releases ${fm(c.gj)} billion Joules, enough electricity to power ${fm(c.homesDay)} houses for an entire day! The Sun converts 4 million tons per second.`,
    goal: G(
      'Release enough fusion energy to power at least 20,000 homes for a day from tiny milligrams.',
      ['Adjust converted mass Δm.', 'Press Ignite fusion core.'],
      ['Try ≥ 25 mg (25 mg × c² = 2,250 GJ ≈ 20,833 homes!).'],
      (_s, c) => c.homesDay >= 20000,
      (_s, c) => `Powers ${fm(c.homesDay)} homes. Increase mass to ≥ 25 mg.`
    ),
    predict: Q(
      'Why does nuclear fusion release millions of times more energy per gram than burning gasoline?',
      ['Strong nuclear forces bind protons/neutrons millions of times tighter than chemical electron bonds', 'Uranium is hot', 'Fire loses c²'],
      0,
      'E = Δmc² reflects colossal nuclear binding-energy changes.'
    ),
    quiz: [
      Q('In Einstein’s E = mc², what does "c" represent?', ['Speed of light in vacuum (3×10⁸ m/s)', 'Calories', 'Carbon mass'], 0, 'Squaring 300,000,000 creates an enormous conversion multiplier.'),
      Q('When hydrogen fuses into helium inside the Sun, total helium mass is…', ['0.7% lighter — that missing Δm became sunshine!', '10× heavier', 'Identical'], 0, 'The lost 0.7% mass radiates away as sunlight.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      x.fillStyle = '#0f172a';
      x.fillRect(34, 48, 572, 236);
      //Glowing plasma core
      const r = 24 + Math.min(72, Math.sqrt(s.mg) * 7.2) * p;
      x.save();
      x.fillStyle = '#fbbf24';
      x.shadowColor = '#f59e0b';
      x.shadowBlur = 45;
      x.beginPath();
      x.arc(170, 165, r, 0, 2 * P);
      x.fill();
      x.restore();
      T(x, `${s.mg} mg`, 170, 266, '#f8fafc', 15, 'center', 'bold ');
      arrow(x, 260, 165, 330, 165, '#34d399', 4);
      T(x, `${fm(c.gj)} GJ`, 350, 148, '#34d399', 26, 'left', 'bold ');
      T(x, `🏠 ${fm(c.homesDay)} homes/day`, 350, 186, '#f8fafc', 16, 'left', 'bold ');
      captionBanner(x, k, 'c² = 90,000,000,000,000,000 → tiny milligrams hold city-scale energy!', 312);
    },
  },

  // ================= FLUID DYNAMICS & AERODYNAMICS =================
  {
    id: 'bernoulli_wing',
    topic: 'Fluid Dynamics & Aerodynamics',
    lvl: 'Intermediate',
    name: 'Bernoulli airplane wing lift',
    blurb: 'Speed air past a curved airfoil and see faster upper flow create lower pressure—lifting the plane skyward!',
    btn: 'Start wind tunnel',
    dur: 3,
    snd: { w: 'sine', a: 180, b: 360, d: 2, n: [330] },
    vars: [
      ['v', 'Airspeed', 20, 90, 5, 50, 'm/s'],
      ['aoa', 'Wing tilt / camber', 2, 16, 2, 8, '°'],
    ],
    calc: (s) => {
      // Lift force L = 0.5 * rho * v^2 * Area * Cl; Area = 16 m^2, Cl ≈ 0.1 * aoa
      const cl = 0.11 * s.aoa;
      const liftN = 0.5 * 1.225 * s.v * s.v * 16 * cl;
      const takeoff = liftN >= 15000;
      return { liftN, takeoff, vTop: s.v * (1 + 0.02 * s.aoa) };
    },
    formula: (s, c) => `Lift = ½ρv²·A·C_L = ${fm(c.liftN)} N (Takeoff weight 15,000 N)`,
    main: (c) => ['Wing lift force', c.liftN, 'N'],
    read: (c) => [
      ['Upward lift', `${fm(c.liftN)} N`],
      ['Top airflow speed', `${f(c.vTop, 1)} m/s`],
      ['Plane status', c.takeoff ? 'AIRBORNE! ✓' : 'Rolling on runway'],
    ],
    idea: (s, c) =>
      `As air streams faster over the curved upper wing (${f(c.vTop, 1)} m/s vs ${s.v} m/s underneath), Bernoulli’s principle lowers top air pressure while downward deflection pushes back upward—generating ${fm(c.liftN)} N of lift!`,
    goal: G(
      'Lift a 15,000 N light aircraft off the runway into flight.',
      ['Raise airspeed and/or wing angle of attack.', 'Press Start wind tunnel.'],
      ['Try Airspeed ≥ 45 m/s and angle ≥ 10°.'],
      (_s, c) => c.takeoff,
      (_s, c) => `Lift is ${fm(c.liftN)} N — need ≥ 15,000 N for takeoff.`
    ),
    predict: Q(
      'Where air speeds up over a curved airplane wing, static air pressure becomes…',
      ['Lower than below the wing', 'Higher than below', 'Zero'],
      0,
      'Bernoulli: higher speed trades for lower static pressure.'
    ),
    quiz: [
      Q('Doubling takeoff airspeed (same wing tilt) multiplies aerodynamic lift by…', ['4 times (v²)', '2 times', 'Half'], 0, 'Lift scales with ½ρv².'),
      Q('Tilting a wing TOO steeply past ~16° causes smooth airflow to separate cleanly, resulting in…', ['Aerodynamic stall (sudden loss of lift)', 'Infinite lift', 'Supersonic silence'], 0, 'Turbulent separation destroys upper suction.'),
    ],
    draw(x, s, c, k) {
      // Top & bottom streamlines
      const yWing = c.takeoff && k.t0 != null ? 140 : 178;
      if (k.active) {
        flow(x, k.runClock, [[40, yWing - 36], [240, yWing - 52], [440, yWing - 36], [600, yWing - 28]], 0.25 + s.v * 0.008, k.ac, 14, 1);
        flow(x, k.runClock, [[40, yWing + 36], [300, yWing + 36], [600, yWing + 46]], 0.18 + s.v * 0.006, k.am, 12, 1);
      }
      // Airfoil shape
      x.save();
      x.translate(310, yWing);
      x.rotate((-s.aoa * P) / 180);
      x.fillStyle = '#64748b';
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(-105, 8);
      x.quadraticCurveTo(-30, -34, 105, 4);
      x.quadraticCurveTo(-20, 14, -105, 8);
      x.fill();
      x.stroke();
      x.restore();

      arrow(x, 310, yWing - 12, 310, yWing - 12 - Math.min(80, c.liftN / 350), k.ok, 5);
      T(x, `Lift: ${fm(c.liftN)} N`, 326, yWing - 44, k.ok, 15, 'left', 'bold ');
      stepTag(x, k, 1, `Fast top (${f(c.vTop, 0)} m/s) = Low P`, 36, 24, k.ac);
      stepTag(x, k, 2, `Slow bottom (${s.v} m/s) = High P`, 335, 24, k.am);
      captionBanner(x, k, c.takeoff ? 'AIRBORNE! Higher pressure underneath pushes the wing upward!' : 'Increase speed or tilt until Lift beats 15,000 N weight!', 312);
    },
  },

  {
    id: 'reynolds_flow',
    topic: 'Fluid Dynamics & Aerodynamics',
    lvl: 'Intermediate',
    name: 'Laminar vs turbulent pipe flow',
    blurb: 'Watch smooth glass-like streamlines break into chaotic swirling eddies once Reynolds number passes 2,300!',
    btn: 'Inject dye stream',
    dur: 3,
    snd: { w: 'sine', a: 160, b: 320, d: 2, n: [294] },
    vars: [
      ['vel', 'Flow speed v', 0.1, 1.5, 0.1, 0.4, 'm/s'],
      ['diam', 'Pipe diameter D', 5, 30, 5, 10, 'mm'],
    ],
    calc: (s) => {
      // Water kinematic viscosity nu ≈ 1e-6 m^2/s -> Re = v * (D/1000) / 1e-6
      const re = Math.round((s.vel * (s.diam / 1000)) / 1e-6);
      const regime = re < 2300 ? 'Laminar (Smooth layers)' : re < 4000 ? 'Transitional (Wavy)' : 'Turbulent (Swirling eddies)';
      return { re, regime };
    },
    formula: (s, c) => `Re = ρ·v·D ÷ μ = ${c.re.toLocaleString()} → ${c.regime}`,
    main: (c) => ['Reynolds Re', c.re, ''],
    read: (c) => [
      ['Reynolds number Re', c.re.toLocaleString()],
      ['Flow regime', c.regime],
    ],
    idea: (s, c) =>
      `Reynolds number compares momentum (wanting to swirl) against fluid stickiness/viscosity (damping swirls). Below Re = 2,300, dye glides in a razor-straight laminar ribbon; past 4,000 (${c.re.toLocaleString()} at ${s.vel} m/s), chaos erupts!`,
    goal: G(
      'Create a razor-straight Laminar flow with a 15 mm pipe (Re < 2,300).',
      ['Set pipe diameter to 15 mm.', 'Lower flow speed until Re drops below 2,300.', 'Press Inject dye stream.'],
      ['0.1 m/s × 15 mm → Re = 1,500 (Laminar!).'],
      (s, c) => s.diam >= 15 && c.re < 2300,
      (s, c) => `Diam=${s.diam} mm, Re=${c.re}. Keep diameter ≥ 15 mm and slow down until Re < 2,300.`
    ),
    predict: Q(
      'Why does thick honey pour in smooth glassy ribbons (laminar) while water splashes turbulently?',
      ['High viscosity μ keeps Reynolds number tiny, damping out eddies', 'Honey ignores gravity', 'Water has sharper corners'],
      0,
      'Higher viscosity μ lowers Re = ρvD / μ.'
    ),
    quiz: [
      Q('Around what Reynolds number does pipe flow begin shifting from laminar to turbulent?', ['~2,300', '10', '10,000,000'], 0, 'Osborne Reynolds famously discovered this threshold in 1883.'),
      Q('Turbulent pipe flow requires…', ['Far more pump energy due to swirling friction', 'Zero pump pressure', 'Ice formation'], 0, 'Eddies waste kinetic energy as heat.'),
    ],
    draw(x, s, c, k) {
      const hPipe = 50 + s.diam * 4.5;
      const topY = 165 - hPipe / 2;
      x.fillStyle = k.gr;
      x.fillRect(50, topY, 540, hPipe);
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(50, topY, 540, hPipe);

      const phase = k.active ? k.runClock * 7 : 0;
      const chaos = c.re < 2300 ? 0 : c.re < 4000 ? 8 : Math.min(hPipe * 0.35, 22);
      x.strokeStyle = c.re < 2300 ? k.ok : c.re < 4000 ? k.am : k.no;
      x.lineWidth = 4;
      x.beginPath();
      for (let px = 60; px <= 580; px += 4) {
        const wobble = chaos * Math.sin(px * 0.08 - phase) * Math.cos(px * 0.03 + phase * 0.5);
        const py = 165 + wobble;
        if (px === 60) x.moveTo(px, py);
        else x.lineTo(px, py);
      }
      x.stroke();
      T(x, `Re = ${c.re.toLocaleString()} (${c.regime})`, 52, 42, c.re < 2300 ? k.ok : k.no, 16, 'left', 'bold ');
      captionBanner(x, k, 'Re < 2,300 = smooth straight layers · Re > 4,000 = chaotic swirling mixing!', 312);
    },
  },

  {
    id: 'hydraulic_press',
    topic: 'Fluid Dynamics & Aerodynamics',
    lvl: 'Beginner',
    name: 'Hydraulic lift (Pascal’s law)',
    blurb: 'Press gently on a narrow piston to hoist a heavy car on a wide piston using trapped oil pressure!',
    btn: 'Pump hydraulic press',
    dur: 3,
    snd: { w: 'sine', a: 120, b: 220, d: 2, n: [262] },
    vars: [
      ['f1', 'Hand push force F₁', 50, 300, 25, 100, 'N'],
      ['ratio', 'Area ratio A₂ ÷ A₁', 5, 40, 5, 20, '×'],
    ],
    calc: (s) => {
      const f2 = s.f1 * s.ratio;
      const massKg = f2 / 9.81;
      const strokeDiv = 10 / s.ratio; // how much output moves for 10 cm push
      return { f2, massKg, strokeDiv };
    },
    formula: (s, c) => `F₂ = F₁ × (A₂/A₁) = ${s.f1} N × ${s.ratio} = ${fm(c.f2)} N (lifts ${f(c.massKg, 0)} kg!)`,
    main: (c) => ['Output lift F₂', c.f2, 'N'],
    read: (c) => [
      ['Output force F₂', `${fm(c.f2)} N`],
      ['Max lifted mass', `${f(c.massKg, 0)} kg`],
      ['10 cm push lifts car by', `${f(c.strokeDiv, 2)} cm`],
    ],
    idea: (s, c) =>
      `Fluid pressure P = Force ÷ Area spreads equally everywhere inside sealed oil! Pushing ${s.f1} N onto small piston A₁ pushes ${s.ratio}× harder (${fm(c.f2)} N) onto wide piston A₂—trading distance (${f(c.strokeDiv, 2)} cm rise per 10 cm push) for effortless giant strength!`,
    goal: G(
      'Lift a 1,000 kg car (≥ 9,810 N) using NO MORE than 250 N of hand force!',
      ['Keep hand force ≤ 250 N.', 'Increase piston area ratio A₂/A₁.', 'Press Pump hydraulic press.'],
      ['250 N × 40 = 10,000 N (1,019 kg)!'],
      (s, c) => s.f1 <= 250 && c.f2 >= 9810,
      (s, c) => `Output is ${fm(c.f2)} N with F₁=${s.f1} N. Need F₁ ≤ 250 N and lift ≥ 9,810 N.`
    ),
    predict: Q(
      'Does a hydraulic jack create "free energy" by multiplying your force 20×?',
      ['No — you must push 20× farther distance on the small piston to lift the car 1 cm', 'Yes, physics breaks conservation', 'Oil makes mass vanish'],
      0,
      'Work in = F₁·d₁ = F₂·d₂ = Work out!'
    ),
    quiz: [
      Q('Car brake pedals multiply your foot push into huge caliper squeezing force using…', ['Pascal’s hydraulic fluid pressure', 'Air springs only', 'Rubber bands'], 0, 'Incompressible brake fluid transmits pressure evenly to all wheels.'),
      Q('If air bubbles sneak into hydraulic brake lines, brakes feel "spongy" because…', ['Gas compresses easily while oil does not', 'Oil evaporates', 'Pistons shrink'], 0, 'Compressible bubbles waste pedal stroke.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0 : k.p;
      // U-shaped hydraulic oil tube
      x.fillStyle = '#fef08a';
      x.fillRect(100, 140 + 36 * p, 60, 130 - 36 * p);
      x.fillRect(100, 230, 380, 40);
      x.fillRect(350, 150 - 24 * p, 130, 120 + 24 * p);
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(100, 96, 60, 174);
      x.strokeRect(350, 86, 130, 184);

      arrow(x, 130, 62 + 36 * p, 130, 124 + 36 * p, k.ac, 4);
      T(x, `${s.f1} N`, 130, 52 + 36 * p, k.ac, 14, 'center', 'bold ');
      T(x, '🚗', 415, 132 - 24 * p, k.ink, 42, 'center');
      T(x, `${fm(c.f2)} N`, 415, 76 - 24 * p, k.ok, 16, 'center', 'bold ');
      captionBanner(x, k, `Equal oil pressure P = F/A turns ${s.f1} N into ${fm(c.f2)} N (${s.ratio}× area)!`, 312);
    },
  },

  {
    id: 'venturi_pipe',
    topic: 'Fluid Dynamics & Aerodynamics',
    lvl: 'Intermediate',
    name: 'Venturi constriction & suction',
    blurb: 'Squeeze water through a narrow pipe throat and watch speed jump while pressure drops low enough to pull air in!',
    btn: 'Flow through Venturi',
    dur: 3,
    snd: { w: 'sine', a: 220, b: 380, d: 2, n: [330] },
    vars: [['throat', 'Narrow throat width %', 30, 90, 10, 50, '%']],
    calc: (s) => {
      const vRatio = 100 / s.throat;
      const v2 = 2.0 * vRatio;
      // Bernoulli drop kPa from v1=2 m/s
      const dp_kPa = (0.5 * 1000 * (v2 * v2 - 4)) / 1000;
      return { vRatio, v2, dp_kPa };
    },
    formula: (_s, c) => `Speed jumps ${f(c.vRatio, 1)}× (${f(c.v2, 1)} m/s) → Pressure drops by −${f(c.dp_kPa, 1)} kPa`,
    main: (c) => ['Pressure drop', c.dp_kPa, 'kPa'],
    read: (c) => [
      ['Throat speed v₂', `${f(c.v2, 1)} m/s`],
      ['Suction ΔP drop', `−${f(c.dp_kPa, 1)} kPa`],
    ],
    idea: (_s, c) =>
      `The same volume of water passing per second must squeeze faster (${f(c.v2, 1)} m/s) through the narrow throat. By Bernoulli’s energy law, speeding up takes energy from pressure—dropping pressure by ${f(c.dp_kPa, 1)} kPa!`,
    goal: G(
      'Create strong Venturi suction exceeding 15.0 kPa pressure drop.',
      ['Narrow the middle throat width.', 'Press Flow through Venturi.'],
      ['Set throat ≤ 40% (v₂ = 5 m/s → ΔP = 10.5; 30% → 20.2 kPa!).'],
      (_s, c) => c.dp_kPa >= 15,
      (_s, c) => `Drop is ${f(c.dp_kPa, 1)} kPa. Narrow throat to ≤ 30%.`
    ),
    predict: Q(
      'As incompressible fluid enters a narrow section of a horizontal pipe, its speed…',
      ['Increases and pressure decreases', 'Decreases and pressure increases', 'Stops completely'],
      0,
      'Continuity (A₁v₁=A₂v₂) + Bernoulli energy conservation.'
    ),
    quiz: [
      Q('Perfume sprayers and old engine carburetors pull liquid mist upward into an airstream using…', ['Venturi low-pressure suction', 'Boiling water', 'Gravity reversal'], 0, 'Fast-moving narrowed air creates suction underneath.'),
      Q('Why do two passing ships or subways pulled too close experience attraction?', ['Water/air squeezing through the narrow gap speeds up and drops pressure', 'Magnetic hulls', 'Cold anchors'], 0, 'Classic Venturi attraction effect!'),
    ],
    draw(x, s, c, k) {
      const halfIn = 64;
      const halfMid = (64 * s.throat) / 100;
      x.fillStyle = '#e0f2fe';
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(50, 175 - halfIn);
      x.lineTo(220, 175 - halfIn);
      x.lineTo(290, 175 - halfMid);
      x.lineTo(350, 175 - halfMid);
      x.lineTo(420, 175 - halfIn);
      x.lineTo(590, 175 - halfIn);
      x.lineTo(590, 175 + halfIn);
      x.lineTo(420, 175 + halfIn);
      x.lineTo(350, 175 + halfMid);
      x.lineTo(290, 175 + halfMid);
      x.lineTo(220, 175 + halfIn);
      x.lineTo(50, 175 + halfIn);
      x.closePath();
      x.fill();
      x.stroke();

      if (k.active) {
        flow(x, k.runClock, [[60, 175], [580, 175]], 0.2 + c.vRatio * 0.14, k.ac, 14, 1);
      }
      // Manometer pressure tubes
      const h1 = 68;
      const h2 = Math.max(10, 68 - c.dp_kPa * 2.5);
      x.fillStyle = k.ac;
      x.fillRect(140, 111 - h1, 16, h1);
      x.fillRect(312, 175 - halfMid - h2, 16, h2);
      T(x, 'High P', 148, 36, k.ac, 12, 'center', 'bold ');
      T(x, `Low P (−${f(c.dp_kPa, 1)} kPa)`, 320, 36, k.no, 12, 'center', 'bold ');
      captionBanner(x, k, `Narrow throat speeds flow to ${f(c.v2, 1)} m/s, pulling gauge pressure down −${f(c.dp_kPa, 1)} kPa!`, 312);
    },
  },

  // ================= PROBABILITY, GAMES & AI =================
  {
    id: 'bayes_test',
    topic: 'Probability, Games & AI',
    lvl: 'Intermediate',
    name: 'Bayes medical test paradox',
    blurb: 'Test 1,000 people with a 98%-accurate screening test—and see why a positive result for a rare condition can mostly be a FALSE alarm!',
    btn: 'Run 1,000 screenings',
    dur: 2.5,
    snd: { w: 'sine', a: 320, b: 480, d: 1.5, n: [392] },
    vars: [
      ['prev', 'True disease rarity %', 0.5, 20.0, 0.5, 1.0, '%'],
      ['fp', 'False-positive error %', 1, 10, 1, 5, '%'],
    ],
    calc: (s) => {
      const n = 1000;
      const sick = n * (s.prev / 100);
      const healthy = n - sick;
      const truePos = sick * 0.98;
      const falsePos = healthy * (s.fp / 100);
      const posterior = (truePos / (truePos + falsePos)) * 100;
      return { truePos, falsePos, posterior };
    },
    formula: (_s, c) => `P(Sick | +Test) = ${f(c.truePos, 1)} ÷ (${f(c.truePos, 1)}+${f(c.falsePos, 1)}) = ${f(c.posterior, 1)}%`,
    main: (c) => ['Real chance if +', c.posterior, '%'],
    read: (c) => [
      ['True positives (out of 1,000)', f(c.truePos, 1)],
      ['False alarms (out of 1,000)', f(c.falsePos, 1)],
      ['True odds after + test', `${f(c.posterior, 1)}%`],
    ],
    idea: (s, c) =>
      `Even an accurate test makes false alarms among healthy people! With ${s.prev}% prevalence out of 1,000 people, ${f(c.truePos, 1)} sick catch positive vs ${f(c.falsePos, 1)} healthy false positives — meaning a positive test gives just a ${f(c.posterior, 1)}% true probability!`,
    goal: G(
      'See how a 2nd confirmatory test or higher base rate raises positive reliability ≥ 80%.',
      ['Keep disease rarity or lower false-positive rate.', 'Reach ≥ 80% posterior certainty.', 'Press Run 1,000 screenings.'],
      ['Try prevalence ≥ 15% and false-positive rate = 1–2%.'],
      (_s, c) => c.posterior >= 80,
      (_s, c) => `Posterior probability is ${f(c.posterior, 1)}%. Raise prevalence or cut false positives until ≥ 80%.`
    ),
    predict: Q(
      'If a condition affects only 1 in 100 people and a test has a 5% false-positive rate, a positive test means…',
      ['Most positive alerts (~83%) are actually healthy false alarms!', 'You are 95% definitely sick', 'Tests stop working'],
      0,
      '~10 true positives vs ~50 healthy false alarms!'
    ),
    quiz: [
      Q('Bayes’ theorem combines new test evidence with the…', ['Prior base-rate prevalence', 'Test tube color', 'Alphabetical order'], 0, 'Ignoring base rate causes the notorious Base Rate Fallacy.'),
      Q('Why do doctors follow up a positive screening with a second independent test?', ['It raises the effective prior odds dramatically', 'First tests delete genes', 'To double paper waste'], 0, 'Multiplying odds slashes false positives cleanly.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const totPos = Math.max(1, c.truePos + c.falsePos);
      // Left: 100-person waffle screen (1 dot = 10 people out of 1,000)
      const cols = 10;
      const sickDots = Math.max(1, Math.round(s.prev));
      const truePosDots = Math.max(1, Math.round(c.truePos / 10));
      const falsePosDots = Math.round(c.falsePos / 10);
      const scanN = Math.floor(p * 100);
      T(x, '1,000 People Screened (1 dot = 10)', 44, 64, k.ink, 12, 'left', 'bold ');
      for (let i = 0; i < 100; i++) {
        const colIdx = i % cols;
        const rowIdx = Math.floor(i / cols);
        const dx = 52 + colIdx * 23;
        const dy = 86 + rowIdx * 20;
        let fill = k.ln;
        if (i < scanN) {
          if (i < truePosDots) fill = k.ok;
          else if (i < sickDots) fill = k.am;
          else if (i < sickDots + falsePosDots) fill = k.no;
          else fill = k.gr;
        }
        x.fillStyle = fill;
        x.beginPath();
        x.arc(dx, dy, 6.2, 0, 2 * P);
        x.fill();
      }
      if (k.t0 != null && scanN < 100) {
        const sr = Math.floor(scanN / cols);
        x.strokeStyle = k.ac;
        x.lineWidth = 2;
        x.strokeRect(42, 76 + sr * 20, 228, 20);
      }

      // Right: Positive-test breakdown bar
      const rx = 316;
      const rw = 280;
      const wTrue = (c.truePos / totPos) * rw * p;
      const wFalse = (c.falsePos / totPos) * rw * p;
      T(x, 'Among ALL Positive (+) Results:', rx, 92, k.ink, 13.5, 'left', 'bold ');
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.fillRect(rx, 108, rw, 44);
      x.fillStyle = k.ok;
      x.fillRect(rx, 108, wTrue, 44);
      x.fillStyle = k.no;
      x.fillRect(rx + wTrue, 108, wFalse, 44);
      x.strokeRect(rx, 108, rw, 44);

      T(x, `True sick: ${f(c.truePos, 1)}`, rx, 174, k.ok, 12.5, 'left', 'bold ');
      T(x, `False alarms: ${f(c.falsePos, 1)}`, rx + rw, 174, k.no, 12.5, 'right', 'bold ');
      T(x, `Real Odds = ${f(c.posterior, 1)}%`, rx + rw / 2, 224, k.ac, 20, 'center', 'bold ');
      stepTag(x, k, 1, `Scanned ${scanN * 10}/1,000`, 16, 16, k.ac);
      captionBanner(x, k, 'When a disease is rare, huge healthy crowds generate lots of false alarms!', 312);
    },
  },

  {
    id: 'grad_descent',
    topic: 'Probability, Games & AI',
    lvl: 'Intermediate',
    name: 'AI Gradient Descent optimization',
    blurb: 'Roll downhill on an AI loss curve—tune learning rate η so training hits the minimum instead of crawling or bouncing wild!',
    btn: 'Train 12 gradient steps',
    dur: 3,
    snd: { w: 'triangle', a: 360, b: 180, d: 2, n: [330] },
    vars: [['lr', 'Learning rate η', 0.05, 1.15, 0.05, 0.35, '']],
    calc: (s) => {
      // Loss(w) = w^2 -> grad = 2w -> w_next = w - lr * 2w = w*(1 - 2*lr)
      let w = 4.0;
      const path: number[] = [w];
      for (let i = 0; i < 12; i++) {
        w = w * (1 - 2 * s.lr);
        path.push(w);
      }
      const finalLoss = w * w;
      const status = finalLoss < 0.05 ? 'Converged cleanly! ✓' : s.lr >= 1.0 ? 'Diverged / Exploded! ✕' : s.lr < 0.12 ? 'Crawling too slow' : 'Bouncing slightly';
      return { path, finalLoss, status };
    },
    formula: (s, c) => `η = ${s.lr} → After 12 steps, AI Loss = ${f(c.finalLoss, 3)} (${c.status})`,
    main: (c) => ['Final AI loss', c.finalLoss, ''],
    read: (c) => [
      ['Final weight w', f(c.path[c.path.length - 1], 3)],
      ['Loss after 12 steps', f(c.finalLoss, 4)],
      ['Training outcome', c.status],
    ],
    idea: (s, c) =>
      `Neural networks learn by subtracting slope × learning rate (w ← w − η·∇Loss). Too tiny η=${s.lr} crawls slowly; η ≥ 1.0 overshoots across the valley wildly! Optimal η ≈ 0.30–0.65 hits near-zero loss (${f(c.finalLoss, 4)}) in steps!`,
    goal: G(
      'Reach ultra-low AI loss (< 0.01) cleanly in 12 steps.',
      ['Tune learning rate η.', 'Press Train 12 gradient steps.'],
      ['Try η around 0.40 or 0.50 (exact minimum in 1 step at η = 0.50!).'],
      (_s, c) => c.finalLoss < 0.01,
      (_s, c) => `Loss is ${f(c.finalLoss, 3)} (${c.status}). Adjust η for < 0.01!`
    ),
    predict: Q(
      'What happens in AI training if you set the learning rate η way too HUGE?',
      ['Weights overshoot past the valley and loss bounces or explodes upward', 'Model instantly turns 100% accurate', 'Computers lose RAM'],
      0,
      'Giant downhill leaps jump straight up the opposite canyon wall!'
    ),
    quiz: [
      Q('During training, the gradient tells a neural network…', ['Which direction downhill lowers prediction error fastest', 'How many gigabytes of disk exist', 'What color the screen is'], 0, 'Negative gradient points steepest downhill.'),
      Q('At the exact bottom minimum of a smooth U-shaped loss bowl, the gradient slope equals…', ['Zero', 'Infinity', '−100'], 0, 'Flat valley floor means slope = 0 so weights stop moving.'),
    ],
    draw(x, _s, c, k) {
      const g = plot(x, k, 68, 48, 504, 220, -5, 5, 0, 22, {
        xLabel: 'AI Model Weight w',
        yLabel: 'Prediction Error (Loss)',
      });
      g.area((w) => w * w, k.ac, 0.09);
      g.line((w) => w * w, k.ac);
      g.labelDot(0, 0, k.ok, 'Goal: Min Error (w=0)');
      const lim = k.t0 == null ? c.path.length - 1 : Math.floor(k.p * (c.path.length - 1));
      x.strokeStyle = k.am;
      x.lineWidth = 2.5;
      x.beginPath();
      for (let i = 0; i <= lim; i++) {
        const wi = Math.max(-5, Math.min(5, c.path[i]));
        const li = Math.min(22, wi * wi);
        if (i === 0) x.moveTo(g.X(wi), g.Y(li));
        else x.lineTo(g.X(wi), g.Y(li));
      }
      x.stroke();
      const cw = Math.max(-5, Math.min(5, c.path[lim]));
      const cl = Math.min(22, cw * cw);
      g.labelDot(cw, cl, c.finalLoss < 0.05 ? k.ok : k.no, `Step ${lim}: Loss ${f(cw * cw, 2)}`);
      captionBanner(x, k, `Step ${lim}/12: w=${f(c.path[lim], 2)}, Loss=${f(c.path[lim] ** 2, 3)} — ${c.status}`, 312);
    },
  },

  {
    id: 'markov_weather',
    topic: 'Probability, Games & AI',
    lvl: 'Intermediate',
    name: 'Markov chain steady-state forecast',
    blurb: 'Simulate sunny/rainy transition odds over days and watch long-run climate settle to a fixed equilibrium!',
    btn: 'Forecast 10 days',
    dur: 3,
    snd: { w: 'sine', a: 280, b: 420, d: 1.5, n: [392] },
    vars: [
      ['ss', 'Sunny → stays Sunny %', 20, 95, 5, 80, '%'],
      ['rs', 'Rainy → turns Sunny %', 10, 90, 5, 40, '%'],
    ],
    calc: (s) => {
      const pSS = s.ss / 100;
      const pRS = s.rs / 100;
      const pSR = 1 - pSS;
      // Steady state: pi_sun = pRS / (pSR + pRS)
      const steadySun = (pRS / Math.max(0.01, pSR + pRS)) * 100;
      const days: number[] = [100]; // Start 100% sunny day 0
      let cur = 1.0;
      for (let d = 1; d <= 10; d++) {
        cur = cur * pSS + (1 - cur) * pRS;
        days.push(cur * 100);
      }
      return { steadySun, days };
    },
    formula: (_s, c) => `Long-run Sunny climate π_S = ${f(c.steadySun, 1)}% (regardless of Day 0!)`,
    main: (c) => ['Steady sunny %', c.steadySun, '%'],
    read: (c) => [
      ['Equilibrium Sunny', `${f(c.steadySun, 1)}%`],
      ['Equilibrium Rainy', `${f(100 - c.steadySun, 1)}%`],
      ['Day 5 Sunny odds', `${f(c.days[5], 1)}%`],
    ],
    idea: (s, c) =>
      `A Markov chain depends ONLY on today’s state! Starting from a 100% sunny Day 0, applying P(Sun→Sun)=${s.ss}% and P(Rain→Sun)=${s.rs}% converges cleanly toward ${f(c.steadySun, 1)}% steady sunny climate!`,
    goal: G(
      'Tune transition odds so long-run Sunny climate settles near 67% (65–70%).',
      ['Adjust Sun→Sun and Rain→Sun odds.', 'Press Forecast 10 days.'],
      ['If P(Sun→Rain)=20% and P(Rain→Sun)=40%, steady Sun = 40/(20+40) = 66.7%!'],
      (_s, c) => c.steadySun >= 65 && c.steadySun <= 70,
      (_s, c) => `Steady sunny = ${f(c.steadySun, 1)}%. Aim between 65% and 70%.`
    ),
    predict: Q(
      'In a regular Markov chain, after 30 days does the long-run forecast care whether Day 0 was Sunny or Rainy?',
      ['No — it converges to the exact same steady-state distribution', 'Yes, forever opposite', 'Odds explode past 100%'],
      0,
      'Ergodic chains forget initial state over time.'
    ),
    quiz: [
      Q('Google’s original PageRank algorithm ranks webpages as a huge Markov chain of…', ['Random web-surfers clicking links', 'Font sizes', 'Monitor brightness'], 0, 'Popular pages capture higher steady-state visit probability!'),
      Q('What defines the "Markov property"?', ['Future odds depend ONLY on present state, not distant past history', 'Everything is 50/50', 'Only rain repeats'], 0, 'Memoryless transitions.'),
    ],
    draw(x, _s, c, k) {
      const g = plot(x, k, 68, 48, 514, 218, 0, 10, 0, 100, {
        xLabel: 'Forecast Day (0 → 10)',
        yLabel: 'Sunny Chance (%)',
      });
      g.hLine(c.steadySun, k.am, `Long-Run Steady: ${f(c.steadySun, 1)}%`);
      const lim = k.t0 == null ? 10 : Math.floor(k.p * 10);
      x.strokeStyle = k.ac;
      x.lineWidth = 3.5;
      x.beginPath();
      for (let i = 0; i <= lim; i++) {
        if (i === 0) x.moveTo(g.X(i), g.Y(c.days[i]));
        else x.lineTo(g.X(i), g.Y(c.days[i]));
      }
      x.stroke();
      g.labelDot(lim, c.days[lim], k.ok, `Day ${lim}: ${f(c.days[lim], 0)}%`);
      captionBanner(x, k, `Memoryless Markov steps lock cleanly onto steady-state equilibrium (${f(c.steadySun, 1)}%)!`, 312);
    },
  },

  {
    id: 'monte_carlo_pi',
    topic: 'Probability, Games & AI',
    lvl: 'Beginner',
    name: 'Monte Carlo π dartboard',
    blurb: 'Throw random darts onto a square enclosing a quarter-circle—count hits inside to estimate π without geometry formulas!',
    btn: 'Throw random darts',
    dur: 3,
    snd: { w: 'sine', a: 440, b: 660, d: 1.5, n: [523] },
    vars: [['nDarts', 'Total random darts N', 50, 1000, 50, 300, 'darts']],
    calc: (s) => {
      let inside = 0;
      const pts: Array<[number, number, boolean]> = [];
      for (let i = 1; i <= s.nDarts; i++) {
        // Low-discrepancy pseudo-random deterministic sequence
        const rx = ((i * 0.6180339887) % 1);
        const ry = ((i * 0.7548776662 + Math.sin(i * 12.9898) * 0.5) % 1 + 1) % 1;
        const hit = rx * rx + ry * ry <= 1;
        if (hit) inside++;
        pts.push([rx, ry, hit]);
      }
      const piEst = (4 * inside) / s.nDarts;
      return { inside, piEst, err: Math.abs(piEst - P), pts };
    },
    formula: (s, c) => `π ≈ 4 × (${c.inside} hits ÷ ${s.nDarts} darts) = ${f(c.piEst, 4)} (true 3.1416)`,
    main: (c) => ['Estimated π', c.piEst, ''],
    read: (c) => [
      ['Darts inside circle', `${c.inside}`],
      ['Monte Carlo π', f(c.piEst, 4)],
      ['Error from 3.1416', f(c.err, 4)],
    ],
    idea: (s, c) =>
      `A quarter-circle of radius 1 has area π/4 inside a 1×1 square. Throwing ${s.nDarts} uniform darts lands ${c.inside} inside, estimating π ≈ 4 × (${c.inside}/${s.nDarts}) = ${f(c.piEst, 4)}! Monte Carlo sampling solves complex AI & finance integrals worldwide.`,
    goal: G(
      'Estimate π within 0.05 of 3.1416 using high dart count.',
      ['Throw lots of random darts to shrink random sampling noise.', 'Press Throw random darts.'],
      ['Error shrinks as 1/√N — try N ≥ 700 darts.'],
      (_s, c) => c.err <= 0.05,
      (_s, c) => `Estimate is ${f(c.piEst, 4)} (error ${f(c.err, 4)}). Throw more darts to stabilize near 3.14!`
    ),
    predict: Q(
      'To cut Monte Carlo random sampling error in HALF, how many MORE darts do you need?',
      ['4× as many darts (error ∝ 1/√N)', '2× as many', 'Half as many'],
      0,
      'Standard error drops with √N.'
    ),
    quiz: [
      Q('Monte Carlo simulations power modern AI (like AlphaGo board-game search) by…', ['Sampling many random rollouts to score uncertain futures', 'Guessing π=4 every time', 'Deleting randomness'], 0, 'Monte Carlo Tree Search explores winning game branches statistically.'),
      Q('Ratio of quarter-circle area (radius 1) to unit 1×1 square area equals…', ['π / 4 (~0.7854)', '1 / 2', 'π'], 0, 'Multiplying hit fraction by 4 recovers π.'),
    ],
    draw(x, s, c, k) {
      const box = 220;
      const ox = 86;
      const oy = 52;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(ox, oy, box, box);
      x.strokeStyle = k.ac;
      x.lineWidth = 2.5;
      x.beginPath();
      x.arc(ox, oy + box, box, -P / 2, 0);
      x.stroke();

      const showN = k.t0 == null ? s.nDarts : Math.floor(k.p * s.nDarts);
      for (let i = 0; i < showN; i++) {
        const [rx, ry, hit] = c.pts[i];
        x.fillStyle = hit ? k.ok : k.no;
        x.fillRect(ox + rx * box - 1.5, oy + box - ry * box - 1.5, 3, 3);
      }
      T(x, `π ≈ ${f(c.piEst, 4)}`, 360, 128, k.ac, 28, 'left', 'bold ');
      T(x, `True π = 3.1416`, 360, 162, k.mu, 16, 'left', 'bold ');
      T(x, `Hits: ${c.inside} / ${s.nDarts}`, 360, 194, k.ok, 15, 'left', 'bold ');
      captionBanner(x, k, 'Area ratio = π/4 → throwing random darts measures π without calculus!', 312);
    },
  },

  // ================= ACOUSTICS & SIGNAL PROCESSING =================
  {
    id: 'fourier_square',
    topic: 'Acoustics & Signal Processing',
    lvl: 'Intermediate',
    name: 'Fourier square wave synthesis',
    blurb: 'Stack pure odd sine harmonics (1f + ⅓·3f + ⅕·5f…) and watch smooth waves morph into a crisp digital square wave!',
    btn: 'Synthesize harmonics',
    dur: 3,
    snd: { w: 'square', a: 220, b: 220, d: 1.8, n: [220] },
    vars: [['harm', 'Odd harmonics stacked', 1, 11, 1, 3, 'waves']],
    calc: (s) => {
      const nCount = s.harm;
      const maxFreq = (2 * nCount - 1) * 100;
      return { nCount, maxFreq };
    },
    formula: (_s, c) => `Stacking ${c.nCount} odd sine harmonics (up to ${c.maxFreq} Hz) sharpens square edges!`,
    main: (c) => ['Harmonics stacked', c.nCount, ''],
    read: (c) => [
      ['Odd partials used', `${c.nCount} waves (1f..${2 * c.nCount - 1}f)`],
      ['Highest frequency', `${c.maxFreq} Hz`],
    ],
    idea: (_s, c) =>
      `Joseph Fourier proved ANY periodic shape—even sharp square digital clock pulses—is just a recipe of smooth sine waves added together! Stacking ${c.nCount} odd harmonics sharpens vertical jumps cleanly!`,
    goal: G(
      'Stack at least 9 odd harmonics to sculpt crisp square edges.',
      ['Slide odd harmonics up to ≥ 9.', 'Press Synthesize harmonics.'],
      ['Set harmonics ≥ 9.'],
      (_s, c) => c.nCount >= 9,
      (_s, c) => `Currently ${c.nCount} harmonic(s). Stack 9+ waves to see crisp edges.`
    ),
    predict: Q(
      'Why does a pure square wave sound "buzzy" and rich compared to a smooth flute-like sine wave?',
      ['Square edges contain stacks of odd upper-frequency harmonics', 'Square waves travel faster', 'Speakers melt'],
      0,
      'Sharp corners require high-frequency overtones.'
    ),
    quiz: [
      Q('An ideal symmetric 50% square wave contains ONLY…', ['Odd integer harmonics (1f, 3f, 5f, 7f…) with 1/k amplitude', 'Even harmonics only', 'Zero frequency'], 0, 'Even partials cancel by half-wave symmetry.'),
      Q('MP3 compression and Wi-Fi modems split audio/radio into frequency slices using…', ['Fast Fourier Transform (FFT)', 'Pythagoras only', 'Thermal conduction'], 0, 'FFT converts time waveforms into frequency spectra instantly.'),
    ],
    draw(x, _s, c, k) {
      const g = plot(x, k, 68, 48, 514, 218, 0, 2 * P, -1.35, 1.35, {
        xLabel: 'One Wave Cycle (Phase 0 → 2π)',
        yLabel: 'Wave Height',
      });
      // Ideal faint square reference
      g.line((u) => (Math.sin(u) >= 0 ? 0.785 : -0.785), k.gr);
      const count = k.t0 == null ? c.nCount : Math.max(1, Math.ceil(k.p * c.nCount));
      const sumFn = (u: number) => {
        let sum = 0;
        for (let m = 0; m < count; m++) {
          const n = 2 * m + 1;
          sum += Math.sin(n * u) / n;
        }
        return sum;
      };
      g.area(sumFn, k.ac, 0.1, 0);
      g.line(sumFn, k.ac);
      stepTag(x, k, 1, `Stacking ${count} smooth wave(s) → crisp square!`, 76, 56, k.ac);
      captionBanner(x, k, 'Every sharp digital square pulse is literally smooth sine waves stacked together!', 312);
    },
  },

  {
    id: 'nyquist_alias',
    topic: 'Acoustics & Signal Processing',
    lvl: 'Advanced',
    name: 'Nyquist sampling & aliasing',
    blurb: 'Sample a fast spinning wave too slowly and watch fake backwards "wagon-wheel" aliasing fool digital audio & video!',
    btn: 'Sample the wave',
    dur: 3,
    snd: { w: 'sine', a: 240, b: 480, d: 1.5, n: [392] },
    vars: [
      ['fs', 'Sampling rate f_s (signal = 10 Hz)', 8, 40, 2, 12, 'Hz'],
    ],
    calc: (s) => {
      const fSig = 10;
      const nyquist = 2 * fSig;
      const aliased = s.fs < nyquist;
      const aliasFreq = Math.abs(fSig - Math.round(fSig / s.fs) * s.fs);
      return { fSig, nyquist, aliased, aliasFreq };
    },
    formula: (s, c) => `Signal ${c.fSig} Hz sampled at ${s.fs} Hz → ${c.aliased ? `ALIASED as fake ${f(c.aliasFreq, 1)} Hz!` : 'Clean capture (>20 Hz Nyquist ✓)'}`,
    main: (c) => ['Captured pitch', c.aliased ? c.aliasFreq : c.fSig, 'Hz'],
    read: (c) => [
      ['True signal frequency', '10.0 Hz'],
      ['Nyquist minimum (2×f)', '20.0 Hz'],
      ['Reconstructed wave', c.aliased ? `Fake ${f(c.aliasFreq, 1)} Hz alias!` : 'Accurate 10 Hz ✓'],
    ],
    idea: (s, c) =>
      `The Nyquist-Shannon theorem requires sampling strictly faster than TWICE the highest frequency (>20 Hz here). Sampling at ${s.fs} Hz (<20 Hz) connects sparse dots into a completely fake slow ${f(c.aliasFreq, 1)} Hz wave (${c.aliased ? 'aliasing!' : 'clean!'})—just like car rims spinning backward in movies!`,
    goal: G(
      'Satisfy the Nyquist criterion to record the 10 Hz wave faithfully without aliasing.',
      ['Raise sampling rate above 20 Hz (2 × f_max).', 'Press Sample the wave.'],
      ['Try sampling rate ≥ 22 Hz (e.g. 24–30 Hz).'],
      (_s, c) => !c.aliased,
      (s) => `At ${s.fs} Hz (<20 Hz), dots alias into a fake slow wave! Raise sampling > 20 Hz.`
    ),
    predict: Q(
      'CD audio samples music at 44,100 Hz so it can faithfully capture human hearing up to…',
      ['~22,050 Hz (half of 44.1 kHz)', '88,200 Hz', '441 Hz'],
      0,
      'Nyquist limit = f_s / 2.'
    ),
    quiz: [
      Q('Movie cameras shooting at 24 frames/sec often make spinning helicopter blades look frozen or turning backward due to…', ['Temporal aliasing below the Nyquist rate', 'Gravity slowing blades', 'Lens fog'], 0, 'Sparse snapshots alias fast rotation.'),
      Q('Audio recorders place an "anti-aliasing low-pass filter" BEFORE sampling to…', ['Strip ultrasonic frequencies above f_s/2 so they don’t fold back as noise', 'Boost bass', 'Save battery'], 0, 'Preventing aliasing before ADC conversion keeps audio clean.'),
    ],
    draw(x, s, c, k) {
      const g = plot(x, k, 68, 48, 514, 218, 0, 1.0, -1.3, 1.3, {
        xLabel: 'Time (0 → 1 second · True signal = 10 Hz gray)',
        yLabel: 'Wave Signal',
      });
      // True 10 Hz wave faint
      g.line((t) => Math.sin(2 * P * 10 * t), k.gr);
      // Reconstructed alias or clean
      g.line((t) => Math.sin(2 * P * (c.aliased ? c.aliasFreq : 10) * t) * (c.aliased && s.fs === 10 ? 0 : 1), c.aliased ? k.no : k.ok);
      // Sample dots
      const nPts = s.fs;
      const lim = k.t0 == null ? nPts : Math.ceil(k.p * nPts);
      for (let i = 0; i <= lim; i++) {
        const t = i / nPts;
        if (t <= 1) g.dot(t, Math.sin(2 * P * 10 * t), k.ac);
      }
      stepTag(x, k, 1, c.aliased ? `Too slow (${s.fs} Hz) → Fake ${f(c.aliasFreq, 1)} Hz` : `Clean ${s.fs} Hz (>20 Hz Nyquist ✓)`, 76, 54, c.aliased ? k.no : k.ok);
      captionBanner(
        x,
        k,
        c.aliased
          ? `ALIASING! Blue dots sample 10 Hz too slowly (${s.fs} Hz) → red fake ${f(c.aliasFreq, 1)} Hz wave!`
          : `Clean capture! Sampling at ${s.fs} Hz (>20 Hz Nyquist) preserves the 10 Hz wave faithfully.`,
        312,
        c.aliased ? k.no : k.ok
      );
    },
  },

  {
    id: 'lowpass_rc',
    topic: 'Acoustics & Signal Processing',
    lvl: 'Intermediate',
    name: 'RC low-pass audio tone filter',
    blurb: 'Sweep a tone past an RC cutoff frequency f_c—watch bass pass smoothly while sharp high hiss gets muffled!',
    btn: 'Sweep frequency response',
    dur: 3,
    snd: { w: 'sine', a: 440, b: 160, d: 2, n: [330] },
    vars: [
      ['fc', 'Filter cutoff frequency f_c', 200, 4000, 200, 1000, 'Hz'],
      ['fin', 'Test audio tone f', 100, 6000, 100, 2000, 'Hz'],
    ],
    calc: (s) => {
      const gain = 1 / Math.sqrt(1 + Math.pow(s.fin / s.fc, 2));
      const db = 20 * Math.log10(gain);
      return { gain, pct: gain * 100, db };
    },
    formula: (s, c) => `Gain = 1/√(1+(${s.fin}/${s.fc})²) = ${f(c.pct, 0)}% (${f(c.db, 1)} dB)`,
    main: (c) => ['Output loudness', c.pct, '%'],
    read: (c) => [
      ['Passed amplitude', `${f(c.pct, 0)}%`],
      ['Attenuation', `${f(c.db, 1)} dB`],
    ],
    idea: (s, c) =>
      `A resistor + capacitor forms a simple bass-boosting low-pass tone knob! Below cutoff f_c=${s.fc} Hz, signals pass cleanly; at f=f_c, output drops to 70.7% (−3 dB); higher treble tones (${s.fin} Hz) get drained through the capacitor (${f(c.pct, 0)}%)!`,
    goal: G(
      'Find the exact −3 dB cutoff point where output amplitude equals ~70.7% (68–73%).',
      ['Match the test audio tone frequency right onto your cutoff frequency f_c.', 'Press Sweep frequency response.'],
      ['Set test tone f = cutoff f_c (e.g. both = 1,000 Hz).'],
      (_s, c) => c.pct >= 68 && c.pct <= 73,
      (_s, c) => `Output is ${f(c.pct, 0)}%. Match f = f_c for 70.7% (−3 dB)!`
    ),
    predict: Q(
      'An audio "low-pass filter" sends clean output to which speaker?',
      ['Subwoofer (passes deep bass, blocks piercing treble)', 'High-frequency tweeter', 'Nothing at all'],
      0,
      'Low frequencies pass; high frequencies are attenuated.'
    ),
    quiz: [
      Q('At the exact cutoff frequency f_c, output signal drops by…', ['−3 dB (70.7% amplitude, half power)', '−100 dB (zero)', '0 dB'], 0, 'Half-power point = 1/√2 = 70.7%.'),
      Q('At 10× the cutoff frequency, a single-stage RC low-pass filter cuts amplitude by…', ['10× (−20 dB per decade)', '2×', '0×'], 0, 'Slope rolls off cleanly at −20 dB/decade.'),
    ],
    draw(x, s, c, k) {
      const ph = k.t0 == null ? 0 : k.runClock * (4 + (s.fin / 6000) * 18);
      const midY = 166;
      // Input wave box left
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(40, 114, 134, 104, 10);
      x.fill();
      x.stroke();
      T(x, `In: ${s.fin} Hz (100%)`, 107, 134, k.ac, 11.5, 'center', 'bold ');
      x.strokeStyle = k.ac;
      x.lineWidth = 2.5;
      x.beginPath();
      for (let i = 0; i <= 54; i++) {
        const px = 54 + i * 1.9;
        const py = 174 + Math.sin(i * (0.14 + (s.fin / 6000) * 0.45) - ph) * 24;
        if (i === 0) x.moveTo(px, py);
        else x.lineTo(px, py);
      }
      x.stroke();

      // RC filter schematic middle (Resistor + Capacitor to ground)
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.moveTo(174, midY);
      x.lineTo(222, midY);
      // Resistor zigzag
      for (let i = 0; i < 6; i++) {
        x.lineTo(228 + i * 11, midY + (i % 2 === 0 ? -10 : 10));
      }
      x.lineTo(294, midY);
      x.lineTo(408, midY);
      x.stroke();
      T(x, 'Resistor R', 256, 144, k.ink, 11, 'center', 'bold ');

      // Shunt capacitor draining high freqs to ground
      const bypass = 1 - c.gain;
      x.strokeStyle = k.ink;
      x.beginPath();
      x.moveTo(334, midY);
      x.lineTo(334, 206);
      x.moveTo(316, 206);
      x.lineTo(352, 206);
      x.moveTo(316, 218);
      x.lineTo(352, 218);
      x.moveTo(334, 218);
      x.lineTo(334, 250);
      x.moveTo(320, 250);
      x.lineTo(348, 250);
      x.stroke();
      T(x, `Cap C (f_c=${s.fc} Hz)`, 334, 268, k.am, 11, 'center', 'bold ');
      if (bypass > 0.12) {
        flow(x, ph, [[334, midY + 4], [334, 246]], 0.18, k.no, Math.max(1, Math.round(bypass * 4)), 1);
        T(x, 'Treble drained', 384, 232, k.no, 10.5, 'left', 'bold ');
      }
      flow(x, ph, [[178, midY], [404, midY]], 0.14, k.ok, 4, 1);

      // Output speaker + smoothed wave right
      x.fillStyle = k.sf;
      x.strokeStyle = c.gain >= 0.68 ? k.ok : k.am;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(408, 114, 192, 104, 10);
      x.fill();
      x.stroke();
      T(x, `Out: ${f(c.pct, 0)}% (${f(c.db, 1)} dB)`, 504, 134, c.gain >= 0.68 ? k.ok : k.no, 11.5, 'center', 'bold ');
      x.strokeStyle = c.gain >= 0.68 ? k.ok : k.no;
      x.lineWidth = 2.5;
      x.beginPath();
      for (let i = 0; i <= 54; i++) {
        const px = 420 + i * 2.1;
        const py = 174 + Math.sin(i * (0.14 + (s.fin / 6000) * 0.45) - ph) * (24 * c.gain);
        if (i === 0) x.moveTo(px, py);
        else x.lineTo(px, py);
      }
      x.stroke();
      // Vibrating speaker cone edge
      const coneVib = Math.sin(ph) * 6 * c.gain;
      x.fillStyle = k.ink;
      x.fillRect(552, 158, 12, 32);
      x.strokeStyle = k.ink;
      x.beginPath();
      x.moveTo(564, 158);
      x.lineTo(582 + coneVib, 144);
      x.lineTo(582 + coneVib, 204);
      x.lineTo(564, 190);
      x.closePath();
      x.stroke();

      stepTag(x, k, 1, `f_in = ${s.fin} Hz vs f_c = ${s.fc} Hz`, 16, 16, k.ac);
      stepTag(x, k, 2, `Passed = ${f(c.pct, 0)}%`, 16, 44, c.pct >= 68 && c.pct <= 73 ? k.ok : k.am);
      captionBanner(x, k, `Tone ${s.fin} Hz passes at ${f(c.pct, 0)}% (${f(c.db, 1)} dB) — capacitor shorts treble > ${s.fc} Hz to ground!`, 312);
    },
  },

  {
    id: 'echo_sonar',
    topic: 'Acoustics & Signal Processing',
    lvl: 'Beginner',
    name: 'Underwater sonar bathymetry',
    blurb: 'Ping sound pulses from a research ship to the ocean floor and compute exact depth using underwater sound speed!',
    btn: 'Ping ocean floor',
    dur: 3,
    snd: { w: 'sine', a: 1200, b: 800, d: 1.5, n: [1046] },
    vars: [['pingMs', 'Round-trip echo delay', 200, 4000, 200, 1400, 'ms']],
    calc: (s) => {
      // Speed of sound in seawater ≈ 1500 m/s -> depth = 1500 * (t/2)
      const depthM = 1500 * (s.pingMs / 1000 / 2);
      return { depthM };
    },
    formula: (s, c) => `Depth = ½ × 1,500 m/s × ${f(s.pingMs / 1000, 2)} s = ${fm(c.depthM)} m`,
    main: (c) => ['Seafloor depth', c.depthM, 'm'],
    read: (c) => [
      ['Seawater sound speed', '1,500 m/s (~4.4× air!)'],
      ['Calculated depth', `${fm(c.depthM)} m`],
    ],
    idea: (s, c) =>
      `Sound races at ~1,500 m/s in seawater—over 4× faster than in air! Because the sonar ping travels DOWN and echoes BACK UP in ${s.pingMs} ms, ocean depth equals ½ × 1,500 × ${f(s.pingMs / 1000, 2)} = ${fm(c.depthM)} m!`,
    goal: G(
      'Survey a 1,500 m deep ocean ridge by matching its round-trip sonar delay.',
      ['Adjust round-trip echo delay.', 'Press Ping ocean floor.'],
      ['1,500 m down + 1,500 m back = 3,000 m at 1,500 m/s = 2,000 ms!'],
      (_s, c) => Math.abs(c.depthM - 1500) <= 50,
      (_s, c) => `Depth is ${fm(c.depthM)} m. Target is 1,500 m (2,000 ms round-trip).`
    ),
    predict: Q(
      'Why must sonar depth formulas DIVIDE round-trip echo time by 2?',
      ['The sound pulse travels BOTH down to the seabed and back up to the ship', 'Sound slows by half underwater', 'Ships sit 2 meters deep'],
      0,
      'One-way distance = ½ × speed × total round-trip time.'
    ),
    quiz: [
      Q('Sound travels much FASTER in seawater (~1,500 m/s) than in air (~343 m/s) because…', ['Tightly packed water molecules transmit pressure vibrations far quicker', 'Water has zero mass', 'Air freezes sound'], 0, 'Stiff incompressible liquids transmit longitudinal waves rapidly.'),
      Q('Dolphins and bats navigate dark water and caves using natural biological sonar called…', ['Echolocation', 'Photosynthesis', 'Magnetostriction'], 0, 'High-frequency clicks return crisp spatial echoes.'),
    ],
    draw(x, _s, c, k) {
      x.fillStyle = '#0c4a6e';
      x.fillRect(34, 96, 572, 186);
      x.fillStyle = '#78350f';
      x.fillRect(34, 248, 572, 34);
      T(x, '🚢', 320, 88, k.ink, 38, 'center');

      const p = k.t0 == null ? 0.5 : k.p;
      const pingY = p <= 0.5 ? 96 + (p / 0.5) * 148 : 244 - ((p - 0.5) / 0.5) * 148;
      x.strokeStyle = p <= 0.5 ? '#38bdf8' : '#34d399';
      x.lineWidth = 3;
      x.beginPath();
      x.arc(320, pingY, 22, 0.2, P - 0.2);
      x.stroke();
      T(x, p <= 0.5 ? 'Ping going DOWN' : 'Echo coming UP', 360, pingY, '#fff', 13, 'left', 'bold ');
      T(x, `Depth = ${fm(c.depthM)} m`, 56, 134, '#bae6fd', 22, 'left', 'bold ');
      captionBanner(x, k, `d = ½ × 1,500 m/s × round-trip time → ${fm(c.depthM)} m below keel!`, 312);
    },
  },
];
