import type { SimDef } from '../types/sim';
import { P, T, arrow, captionBanner, drawInstrumentCard, f, fm, flow, stepTag } from '../utils/canvasHelpers';
import { G, Q } from '../utils/simLogic';

export const SIMS_NEW_19: SimDef[] = [
  // =========================================================================
  // 1. AEROSPACE & ROCKETRY (4 simulations)
  // =========================================================================
  {
    id: 'rocket_staging',
    topic: 'Aerospace & Rocketry',
    lvl: 'Beginner',
    name: 'Multi-stage rocket separation',
    blurb: 'Drop heavy empty fuel tanks mid-flight instead of hauling dead metal all the way to orbit!',
    btn: 'Launch rocket',
    dur: 3.5,
    snd: { w: 'sawtooth', a: 90, b: 260, d: 2.2, n: [196, 294] },
    vars: [
      ['stages', 'Rocket stages (1=Single, 2=Two-Stage)', 1, 2, 1, 2, ''],
      ['fuelPct', 'Fuel mass fraction %', 65, 90, 5, 80, '%'],
    ],
    calc: (s) => {
      const ve = 3200; // exhaust m/s
      const dryFrac = (100 - s.fuelPct) / 100;
      const singleDv = ve * Math.log(1 / dryFrac);
      const twoDv = s.stages === 2 ? 2 * (ve * Math.log(1 / Math.max(0.18, dryFrac * 0.72))) : singleDv;
      const orbitNeed = 7800; // m/s LEO benchmark
      const reachesOrbit = twoDv >= orbitNeed;
      return { dv: twoDv, singleDv, reachesOrbit, orbitNeed };
    },
    formula: (s, c) => `${s.stages}-stage (${s.fuelPct}% fuel) → Δv = ${fm(c.dv)} m/s (Orbit needs ~7,800 m/s)`,
    main: (c) => ['Final Δv speed', c.dv, 'm/s'],
    read: (c) => [
      ['Achieved Δv', `${fm(c.dv)} m/s`],
      ['Low-Earth Orbit goal', '7,800 m/s'],
      ['Orbit status', c.reachesOrbit ? 'Orbit Reached! ✓' : 'Falls short — stage tank!'],
    ],
    idea: (s, c) =>
      `A single-stage rocket must keep accelerating its huge empty Stage-1 tank all the way up. Separating at burnout (${s.stages === 2 ? '2 stages' : '1 stage'}, ${s.fuelPct}% fuel) jumps speed to ${fm(c.dv)} m/s—showing why every orbital launcher sheds dead booster mass!`,
    goal: G(
      'Reach Low-Earth Orbit velocity (≥ 7,800 m/s Δv) using rocket staging.',
      ['Switch to 2 stages so empty Stage 1 drops away.', 'Ensure at least 80% propellant fraction.', 'Press Launch rocket.'],
      ['Set Stages = 2 and Fuel mass fraction ≥ 80%.'],
      (s, c) => s.stages === 2 && c.reachesOrbit,
      (_s, c) => `Reached ${fm(c.dv)} m/s. Enable 2 stages and ≥ 80% fuel to beat 7,800 m/s!`
    ),
    predict: Q(
      'Why do orbital rockets drop their huge first-stage boosters mid-air instead of flying up in one piece?',
      ['Carrying empty tank mass wastes fuel needed to reach 7,800 m/s', 'Boosters melt in vacuum', 'Gravity vanishes above 10 km'],
      0,
      'Tsiolkovsky’s rocket equation penalizes dead dry mass exponentially.'
    ),
    quiz: [
      Q('In Tsiolkovsky’s rocket equation Δv = vₑ ln(m₀ / m_dry), reducing dead dry mass…', ['Multiplies final Δv dramatically', 'Slows the exhaust gas', 'Stops gravity'], 0, 'Dropping empty Stage 1 resets the mass ratio!'),
      Q('Approximately how fast must a rocket go horizontally to stay in Low-Earth Orbit?', ['~7,800 m/s (17,500 mph)', '340 m/s', '1,000 km/h'], 0, 'Orbital speed lets curvature match Earth’s drop.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.55 : k.p;
      // Sky gradient from blue troposphere to deep orbit black
      const skyGrad = x.createLinearGradient(0, 44, 0, 294);
      skyGrad.addColorStop(0, '#0f172a');
      skyGrad.addColorStop(0.55, '#1d4ed8');
      skyGrad.addColorStop(1, '#bae6fd');
      x.fillStyle = skyGrad;
      x.fillRect(30, 44, 380, 250);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(30, 44, 380, 250);

      // Orbit altitude line near top
      x.strokeStyle = '#34d399';
      x.setLineDash([6, 4]);
      x.beginPath();
      x.moveTo(30, 82);
      x.lineTo(410, 82);
      x.stroke();
      x.setLineDash([]);
      T(x, 'Orbit Target (7,800 m/s)', 402, 74, '#34d399', 11, 'right', 'bold ');

      const altFrac = Math.min(1, (c.dv / 9000)) * p;
      const rocketY = 264 - altFrac * 188;
      const separated = s.stages === 2 && p > 0.45;
      const stageSep = separated ? (p - 0.45) * 95 : 0;

      // Stage 1 booster (drops back down after separation)
      const s1Y = rocketY + 26 + stageSep;
      if (s1Y < 286) {
        x.fillStyle = '#e2e8f0';
        x.strokeStyle = '#334155';
        x.lineWidth = 2;
        x.fillRect(208, s1Y, 24, 34);
        x.strokeRect(208, s1Y, 24, 34);
        if (!separated && k.t0 != null) {
          x.fillStyle = '#f97316';
          x.beginPath();
          x.moveTo(212, s1Y + 34);
          x.lineTo(220, s1Y + 54 + Math.sin(k.runClock * 35) * 6);
          x.lineTo(228, s1Y + 34);
          x.closePath();
          x.fill();
        }
        if (separated) T(x, 'Empty Tank Dropped!', 250, s1Y + 20, '#fca5a5', 10.5, 'left', 'bold ');
      }

      // Upper stage capsule + fairing
      x.fillStyle = '#ffffff';
      x.strokeStyle = '#0f172a';
      x.lineWidth = 2;
      x.fillRect(211, rocketY, 18, 25);
      x.strokeRect(211, rocketY, 18, 25);
      x.fillStyle = '#ef4444';
      x.beginPath();
      x.moveTo(211, rocketY);
      x.lineTo(220, rocketY - 18);
      x.lineTo(229, rocketY);
      x.closePath();
      x.fill();

      if (separated && k.t0 != null) {
        x.fillStyle = '#38bdf8';
        x.beginPath();
        x.moveTo(214, rocketY + 25);
        x.lineTo(220, rocketY + 42);
        x.lineTo(226, rocketY + 25);
        x.closePath();
        x.fill();
      }

      // Right Δv Speedometer Card
      drawInstrumentCard(x, k, 428, 44, 182, 250, c.reachesOrbit ? k.ok : k.ac);
      T(x, 'Rocket Δv Meter', 519, 68, k.ink, 14, 'center', 'bold ');
      const curDv = Math.round(c.dv * (k.t0 == null ? 1 : p));
      T(x, `${fm(curDv)}`, 519, 122, c.reachesOrbit ? k.ok : k.ac, 26, 'center', 'bold ');
      T(x, 'm/s velocity budget', 519, 142, k.mu, 11.5, 'center', 'bold ');

      // Fuel/Orbit progress bar
      x.fillStyle = k.gr;
      x.fillRect(448, 166, 142, 24);
      x.fillStyle = c.reachesOrbit ? k.ok : k.am;
      x.fillRect(448, 166, Math.min(142, (curDv / 9000) * 142), 24);
      x.strokeStyle = k.ink;
      x.strokeRect(448, 166, 142, 24);
      const markX = 448 + (7800 / 9000) * 142;
      x.strokeStyle = k.no;
      x.lineWidth = 2.5;
      x.beginPath();
      x.moveTo(markX, 160);
      x.lineTo(markX, 196);
      x.stroke();
      T(x, '7,800', markX, 209, k.no, 10.5, 'center', 'bold ');

      stepTag(x, k, s.stages, s.stages === 2 ? '2-Stage Active' : 'Single Tank', 456, 232, c.reachesOrbit ? k.ok : k.am);
      captionBanner(x, k, s.stages === 2 ? 'Shedding empty Stage 1 lets the tiny upper stage rocket past 7,800 m/s!' : 'Single tank hauls heavy dead steel all the way up — try 2 stages!', 312);
    },
  },

  {
    id: 'mach_sonic_boom',
    topic: 'Aerospace & Rocketry',
    lvl: 'Intermediate',
    name: 'Mach cone & sonic boom',
    blurb: 'Break the sound barrier (Mach 1) and watch compressed pressure ripples fuse into a V-shaped shockwave boom!',
    btn: 'Fly jet pass',
    dur: 3.5,
    snd: { w: 'sawtooth', a: 120, b: 360, d: 2, n: [220] },
    vars: [['mach', 'Aircraft speed (Mach)', 0.5, 2.5, 0.25, 1.5, 'M']],
    calc: (s) => {
      const supersonic = s.mach >= 1.0;
      const halfAngle = supersonic ? (Math.asin(1 / s.mach) * 180) / P : 90;
      const mph = Math.round(s.mach * 767);
      return { supersonic, halfAngle, mph };
    },
    formula: (s, c) =>
      c.supersonic
        ? `Mach ${s.mach} (${c.mph} mph) → Shock angle sin(α) = 1/${s.mach} → ${f(c.halfAngle, 1)}° Mach cone!`
        : `Mach ${s.mach} (${c.mph} mph) → Subsonic (sound outruns jet)`,
    main: (c) => ['Mach half-angle', c.halfAngle, '°'],
    read: (c) => [
      ['Flight speed', `${c.mph.toLocaleString()} mph`],
      ['Shock cone α', c.supersonic ? `${f(c.halfAngle, 1)}°` : 'None (subsonic)'],
    ],
    idea: (s, c) =>
      `At Mach ${s.mach}, a jet flies ${c.supersonic ? 'faster than its own sound waves' : 'slower than sound'}. ${c.supersonic ? `Every wave piles into a sharp ${f(c.halfAngle, 1)}° V-cone wake—anyone standing under that edge hears an explosive sonic boom!` : 'Sound spreads comfortably ahead in concentric circles with zero shock cone.'}`,
    goal: G(
      'Sweep a razor-sharp supersonic shock cone with half-angle ≤ 30°.',
      ['Accelerate past Mach 2.0.', 'Press Fly jet pass.'],
      ['sin(30°) = 0.5 → Mach = 1 / 0.5 = 2.0 or higher!'],
      (s) => s.mach >= 2.0,
      (s, c) => `At Mach ${s.mach}, cone angle is ${f(c.halfAngle, 1)}°. Boost to Mach ≥ 2.0.`
    ),
    predict: Q(
      'As a supersonic jet accelerates from Mach 1.2 to Mach 2.5, its trailing Mach shock cone gets…',
      ['Narrower and sharper', 'Wider like a flat wall', 'Circular'],
      0,
      'sin(α) = 1 / M shrinks as Mach grows.'
    ),
    quiz: [
      Q('When does someone on the ground hear a sonic boom?', ['Only the instant the trailing Mach cone sweeps over them', 'Before the jet even enters the sky', 'Only at takeoff'], 0, 'The cone drags continuously behind any supersonic craft.'),
      Q('Exactly at Mach 1.0, pressure waves pile straight up into a…', ['90° vertical wall right on the nose', 'Zero-degree needle', 'Vacuum bubble'], 0, 'sin(90°) = 1/1 = 1.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.72 : k.p;
      drawInstrumentCard(x, k, 28, 44, 584, 250, c.supersonic ? k.no : k.ac);
      x.save();
      x.beginPath();
      x.rect(30, 46, 580, 246);
      x.clip();

      const startX = 110;
      const jetX = startX + p * 410;
      const jetY = 152;
      const nPulses = 9;
      for (let i = 0; i < nPulses; i++) {
        const emitFrac = i / nPulses;
        if (p < emitFrac) continue;
        const emitX = startX + emitFrac * 410;
        const ageDist = (jetX - emitX) / s.mach; // sound travels 1/Mach as fast as jet
        if (ageDist > 2) {
          x.strokeStyle = c.supersonic ? 'rgba(220, 38, 38, 0.45)' : 'rgba(37, 99, 235, 0.45)';
          x.lineWidth = 2;
          x.beginPath();
          x.arc(emitX, jetY, ageDist, 0, 2 * P);
          x.stroke();
        }
      }

      if (c.supersonic) {
        const rad = (c.halfAngle * P) / 180;
        const len = 360;
        x.strokeStyle = k.no;
        x.lineWidth = 3.5;
        x.beginPath();
        x.moveTo(jetX - len * Math.cos(rad), jetY - len * Math.sin(rad));
        x.lineTo(jetX, jetY);
        x.lineTo(jetX - len * Math.cos(rad), jetY + len * Math.sin(rad));
        x.stroke();
        T(x, `Shock Cone α=${f(c.halfAngle, 1)}°`, jetX - 150, jetY - 82, k.no, 12.5, 'center', 'bold ');
      }

      // Ground observer at bottom right
      T(x, '🧍 Listener', 490, 276, k.ink, 13, 'center', 'bold ');
      // Supersonic jet nose pointing right
      x.fillStyle = k.ink;
      x.beginPath();
      x.moveTo(jetX + 18, jetY);
      x.lineTo(jetX - 16, jetY - 12);
      x.lineTo(jetX - 10, jetY);
      x.lineTo(jetX - 16, jetY + 12);
      x.closePath();
      x.fill();
      T(x, `Mach ${s.mach}`, jetX + 24, jetY - 12, c.supersonic ? k.no : k.ac, 13, 'left', 'bold ');
      x.restore();
      captionBanner(x, k, c.supersonic ? 'Supersonic! Waves stack along the red Mach cone wall -> BOOM!' : 'Subsonic: sound ripples race ahead freely with no shockwave.', 312);
    },
  },

  {
    id: 'reentry_plasma',
    topic: 'Aerospace & Rocketry',
    lvl: 'Intermediate',
    name: 'Atmospheric reentry heat shield',
    blurb: 'Thread the narrow entry corridor: too shallow skips off into space, too steep burns up with crushing G-forces!',
    btn: 'Begin reentry',
    dur: 3.5,
    snd: { w: 'sawtooth', a: 140, b: 320, d: 2, n: [247] },
    vars: [['ang', 'Reentry dive angle θ', 2, 14, 1, 6, '°']],
    calc: (s) => {
      const skipOut = s.ang < 4;
      const burnUp = s.ang > 9;
      const safe = !skipOut && !burnUp;
      const peakG = skipOut ? 0.4 : Number((1.2 + Math.pow(s.ang, 1.55) * 0.45).toFixed(1));
      const tempC = skipOut ? 650 : Math.round(900 + s.ang * 210);
      return { skipOut, burnUp, safe, peakG, tempC };
    },
    formula: (s, c) =>
      `Entry θ=${s.ang}° → Peak ${c.peakG} G · Plasma ${c.tempC}°C → ${c.safe ? 'SAFE LANDING ✓' : c.skipOut ? 'SKIPPED TO SPACE!' : 'OVERHEATED!'}`,
    main: (c) => ['Peak G-Load', c.peakG, 'G'],
    read: (c) => [
      ['Peak deceleration', `${c.peakG} G`],
      ['Shock plasma temp', `${c.tempC.toLocaleString()} °C`],
      ['Corridor status', c.safe ? 'Safe Entry Corridor ✓' : c.skipOut ? 'Too shallow — bounces off!' : 'Too steep — burns shield!'],
    ],
    idea: (s, c) =>
      `Capsules hit air at 7.8 km/s, compressing molecules in front into glowing ${c.tempC}°C plasma! Diving at ${s.ang}° threads between bouncing off (<4°) and crushing heat (>9°)—a razor-thin atmospheric entry corridor!`,
    goal: G(
      'Land safely inside the atmospheric entry corridor keeping deceleration ≤ 8.5 G without skipping.',
      ['Pick an entry angle inside 5°–7°.', 'Press Begin reentry.'],
      ['Try entry angle = 5°, 6°, or 7°.'],
      (_s, c) => c.safe && c.peakG <= 8.5,
      (s, c) => `Angle ${s.ang}° gives ${c.peakG} G (${c.safe ? 'high G' : c.skipOut ? 'skips' : 'too steep'}). Aim for 5°–7°.`
    ),
    predict: Q(
      'What actually creates most of the 1,650 °C heat around a returning space capsule?',
      ['Violent compression of shockwave air right ahead of the blunt heat shield', 'Air friction rubbing metal only', 'Sunlight reflection'],
      0,
      'Blunt shields push a detached bow shockwave in front, keeping peak heat away from the shell!'
    ),
    quiz: [
      Q('Why are Apollo and Crew Dragon heat shields curved BLUNT saucers instead of sharp needles?', ['A blunt bow shock stands off from the hull, dumping most heat into open air', 'Needles weigh more', 'Flat hulls float in orbit'], 0, 'H. Julian Allen’s blunt-body discovery saved astronauts from vaporizing.'),
      Q('Entering shallower than ~4° risks…', ['Skipping off upper atmosphere back out into space', 'Instant freezing', 'Doubling gravity'], 0, 'Lift and curvature deflect shallow capsules upward.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.65 : k.p;
      // Curved Earth atmosphere top-to-bottom bands
      x.fillStyle = '#0f172a';
      x.fillRect(30, 44, 580, 250);
      // Atmosphere glow band
      const atm = x.createLinearGradient(0, 150, 0, 294);
      atm.addColorStop(0, 'rgba(56, 189, 248, 0.05)');
      atm.addColorStop(0.55, 'rgba(56, 189, 248, 0.35)');
      atm.addColorStop(1, '#15803d');
      x.fillStyle = atm;
      x.fillRect(30, 150, 580, 144);
      T(x, 'Upper Atmosphere Entry', 48, 174, '#bae6fd', 12, 'left', 'bold ');
      T(x, 'Earth Ground', 48, 282, '#bbf7d0', 12, 'left', 'bold ');

      // Trajectory path from top-left depending on entry angle
      x.strokeStyle = c.safe ? '#34d399' : '#f87171';
      x.lineWidth = 2.5;
      x.setLineDash([6, 4]);
      x.beginPath();
      const capX = 76 + p * 468;
      let capY = 74;
      for (let u = 0; u <= 1; u += 0.05) {
        const tx = 76 + u * 468;
        const ty = c.skipOut
          ? 74 + Math.sin(u * P) * 105
          : 74 + Math.pow(u, c.burnUp ? 0.72 : 1.05) * (s.ang > 8 ? 205 : 196);
        if (u === 0) x.moveTo(tx, ty);
        else x.lineTo(tx, ty);
      }
      x.stroke();
      x.setLineDash([]);

      capY = c.skipOut
        ? 74 + Math.sin(p * P) * 105
        : 74 + Math.pow(p, c.burnUp ? 0.72 : 1.05) * (s.ang > 8 ? 205 : 196);

      // Glowing plasma bow-shock around capsule inside atmosphere
      const inAtm = capY > 148 && capY < 268;
      if (inAtm) {
        x.strokeStyle = c.burnUp ? '#ef4444' : '#fb923c';
        x.lineWidth = c.burnUp ? 9 : 6;
        x.beginPath();
        x.arc(capX, capY, 20, -0.7, 1.3);
        x.stroke();
      }
      // Blunt capsule hull
      x.fillStyle = '#f8fafc';
      x.beginPath();
      x.moveTo(capX + 12, capY + 6);
      x.lineTo(capX - 10, capY - 12);
      x.lineTo(capX - 12, capY + 8);
      x.closePath();
      x.fill();

      T(x, `Peak ${c.peakG} G · ${c.tempC}°C`, 590, 74, c.safe ? '#34d399' : '#fca5a5', 16, 'right', 'bold ');
      captionBanner(
        x,
        k,
        c.safe
          ? `Entry corridor nailed at ${s.ang}°! Bow shock vents plasma heat safely.`
          : c.skipOut
            ? 'Too shallow (<4°)! Capsule skips right back out into cold orbit!'
            : 'Too steep (>9°)! Air crushes capsule with extreme G-load and plasma!',
        312
      );
    },
  },

  {
    id: 'delta_wing_vortex',
    topic: 'Aerospace & Rocketry',
    lvl: 'Advanced',
    name: 'Delta wing leading-edge vortex',
    blurb: 'Tilt a swept supersonic triangle wing steep to spin twin tornado-like low-pressure vortices that keep lift alive!',
    btn: 'Test wind tunnel',
    dur: 3,
    snd: { w: 'sine', a: 180, b: 380, d: 1.8, n: [330] },
    vars: [['aoa', 'Wing Angle of Attack α', 4, 28, 2, 18, '°']],
    calc: (s) => {
      // Normal rectangular wings stall around 15 deg; delta vortex lift climbs cleanly past 24 deg!
      const rectCl = s.aoa <= 14 ? 0.1 * s.aoa : Math.max(0.4, 1.4 - (s.aoa - 14) * 0.12);
      const deltaCl = 0.085 * s.aoa + (s.aoa > 10 ? 0.025 * Math.pow(s.aoa - 10, 1.2) : 0);
      return { rectCl, deltaCl, vortexBonus: Math.max(0, deltaCl - 0.085 * s.aoa) };
    },
    formula: (s, c) => `α=${s.aoa}° → Delta Lift C_L=${f(c.deltaCl, 2)} (vs Regular Wing ${f(c.rectCl, 2)})`,
    main: (c) => ['Delta lift C_L', c.deltaCl, ''],
    read: (c) => [
      ['Delta wing lift C_L', f(c.deltaCl, 2)],
      ['Vortex suction boost', `+${f(c.vortexBonus, 2)}`],
      ['Standard straight wing', `${f(c.rectCl, 2)} ${c.rectCl < 1.1 ? '(STALLED!)' : ''}`],
    ],
    idea: (s, c) =>
      `Normal wings stall past 15°, losing lift. Swept triangular delta wings spin two tight low-pressure vortex cones above the surface—generating ${f(c.deltaCl, 2)} lift even at high α=${s.aoa}° landings like Concorde & Space Shuttle!`,
    goal: G(
      'Demonstrate vortex-powered high-angle landing lift with C_L ≥ 2.10.',
      ['Raise angle of attack high into the vortex zone (≥ 22°).', 'Press Test wind tunnel.'],
      ['Try α ≥ 22°!'],
      (_s, c) => c.deltaCl >= 2.1,
      (s, c) => `At α=${s.aoa}°, C_L is ${f(c.deltaCl, 2)}. Tilt higher past 22° for C_L ≥ 2.10!`
    ),
    predict: Q(
      'Why could Concorde land at a massive 14–18° nose-up pitch without stalling?',
      ['Swirling leading-edge vortices sucked low pressure over its delta wings', 'Its engines pointed straight down', 'Wheels spun backwards'],
      0,
      'Controlled vortex suction replaces normal attached airflow at high angles.'
    ),
    quiz: [
      Q('Because Concorde pitched its nose so high on landing, pilots needed…', ['A famous "droop-snoot" hinged nose to see the runway', 'X-ray windshields', 'A parachute'], 0, 'Steep vortex-lift approaches tilt the cockpit upward!'),
      Q('Inside the spinning core of a leading-edge vortex, air pressure is…', ['Very low, pulling the wing strongly upward', 'Higher than the ground', 'Zero gravity'], 0, 'Fast swirling air lowers static pressure via Bernoulli/centrifugal balance.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.7 : k.p;
      drawInstrumentCard(x, k, 28, 44, 384, 250, k.ac);
      T(x, 'Top-Down Delta Wing Wind Tunnel', 220, 68, k.ink, 14, 'center', 'bold ');

      // Swept triangular delta wing
      x.fillStyle = '#cbd5e1';
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.moveTo(220, 92);
      x.lineTo(106, 254);
      x.lineTo(334, 254);
      x.closePath();
      x.fill();
      x.stroke();

      // Coiled leading-edge vortex spirals on both edges proportional to AoA
      const swirlW = 4 + (s.aoa / 28) * 18;
      const phase = k.t0 == null ? 0 : k.runClock * 12;
      [-1, 1].forEach((side) => {
        x.strokeStyle = s.aoa >= 16 ? k.ok : k.ac;
        x.lineWidth = 3;
        x.beginPath();
        for (let t = 0; t <= 1; t += 0.04) {
          const cx = 220 + side * t * 96;
          const cy = 96 + t * 158;
          const sx = cx + Math.sin(t * 18 - phase) * swirlW * (0.3 + 0.7 * t);
          const sy = cy + Math.cos(t * 18 - phase) * 5;
          if (t === 0) x.moveTo(sx, sy);
          else x.lineTo(sx, sy);
        }
        x.stroke();
      });

      stepTag(x, k, 1, `Pitch α = ${s.aoa}°`, 44, 260, k.ac);
      T(x, s.aoa >= 16 ? 'Strong Vortex Lift!' : 'Gentle attached flow', 392, 276, s.aoa >= 16 ? k.ok : k.mu, 11.5, 'right', 'bold ');

      // Right Lift Comparison Bars: Delta vs Rectangular Wing
      drawInstrumentCard(x, k, 428, 44, 182, 250, k.ok);
      T(x, 'Lift Coefficient C_L', 519, 68, k.ink, 13.5, 'center', 'bold ');
      const maxH = 155;
      const dH = Math.min(maxH, (c.deltaCl / 3.0) * maxH * (0.4 + 0.6 * p));
      const rH = Math.min(maxH, (c.rectCl / 3.0) * maxH * (0.4 + 0.6 * p));

      x.fillStyle = k.ok;
      x.fillRect(458, 256 - dH, 42, dH);
      T(x, f(c.deltaCl, 2), 479, 248 - dH, k.ok, 13, 'center', 'bold ');
      T(x, 'Delta', 479, 276, k.ink, 12, 'center', 'bold ');

      x.fillStyle = c.rectCl < 1.1 && s.aoa > 14 ? k.no : k.am;
      x.fillRect(536, 256 - rH, 42, rH);
      T(x, f(c.rectCl, 2), 557, 248 - rH, c.rectCl < 1.1 && s.aoa > 14 ? k.no : k.am, 13, 'center', 'bold ');
      T(x, 'Straight', 557, 276, k.ink, 12, 'center', 'bold ');

      captionBanner(x, k, `Delta leading-edge vortices maintain high lift (${f(c.deltaCl, 2)}) even at α=${s.aoa}° where straight wings stall!`, 312);
    },
  },

  // =========================================================================
  // 2. OCEANOGRAPHY & MARINE SCIENCE (4 simulations)
  // =========================================================================
  {
    id: 'tsunami_shoaling',
    topic: 'Oceanography & Marine Science',
    lvl: 'Intermediate',
    name: 'Tsunami shoaling & wave pile-up',
    blurb: 'Watch a fast 1-meter deep-ocean tsunami slow down over shallow coral shelves and tower vertically at the beach!',
    btn: 'Send tsunami wave',
    dur: 3.5,
    snd: { w: 'sine', a: 110, b: 190, d: 2.2, n: [220] },
    vars: [['depth', 'Deep ocean depth', 500, 4000, 500, 3500, 'm']],
    calc: (s) => {
      const g = 9.81;
      const deepSpeedKmh = Math.sqrt(g * s.depth) * 3.6;
      const coastSpeedKmh = Math.sqrt(g * 5) * 3.6; // at 5 m coastal depth
      // Green's law wave height amplification H_c / H_d = (D_deep / D_coast)^(1/4)
      const ampRatio = Math.pow(s.depth / 5, 0.25);
      const coastHeightM = 1.0 * ampRatio;
      return { deepSpeedKmh, coastSpeedKmh, ampRatio, coastHeightM };
    },
    formula: (s, c) => `Deep (${s.depth} m): ${fm(c.deepSpeedKmh)} km/h, 1.0 m tall → Coast (5 m): ${f(c.coastSpeedKmh, 0)} km/h, ${f(c.coastHeightM, 1)} m wall!`,
    main: (c) => ['Coastal wave wall', c.coastHeightM, 'm'],
    read: (c) => [
      ['Deep ocean jetliner speed', `${fm(c.deepSpeedKmh)} km/h`],
      ['Shallow coast speed', `${f(c.coastSpeedKmh, 0)} km/h`],
      ['Shoaling height (from 1 m)', `${f(c.coastHeightM, 1)} m`],
    ],
    idea: (s, c) =>
      `Out over ${s.depth} m ocean trenches, a tsunami races at ${fm(c.deepSpeedKmh)} km/h only ~1 m high—ships barely feel it! Hitting shallow 5 m coastal water brakes the front, piling trailing water upward into a ${f(c.coastHeightM, 1)} m wall (Green’s Law: H ∝ d⁻¹/⁴).`,
    goal: G(
      'Demonstrate how deep 4,000 m ocean energy shoals a 1 m ripple into ≥ 5.2 m coastal surge.',
      ['Set ocean depth to 4,000 m.', 'Press Send tsunami wave.'],
      ['(4000 / 5)^0.25 ≈ 5.32 m!'],
      (s, c) => s.depth >= 4000 && c.coastHeightM >= 5.2,
      (s, c) => `At ${s.depth} m, coastal wave hits ${f(c.coastHeightM, 1)} m. Push deep ocean depth to 4,000 m.`
    ),
    predict: Q(
      'How fast does a tsunami cross open 4,000 m deep Pacific Ocean water?',
      ['~710 km/h — as fast as a passenger jet!', '5 km/h walking speed', 'Faster than light'],
      0,
      'v = √(g·d) = √(9.81 × 4000) ≈ 198 m/s ≈ 713 km/h.'
    ),
    quiz: [
      Q('Why do boats in deep ocean water rarely notice a passing tsunami?', ['The energy stretches over 100+ km width at just ~0.5–1 m height', 'It travels underground', 'Boats fly'], 0, 'Only shallow continental shelves squeeze the wavelength and pile height up.'),
      Q('As depth drops near shore, wave speed drops and wavelength…', ['Compresses shorter while wave height towers taller', 'Triples longer', 'Freezes solid'], 0, 'Energy flux stays conserved: slower speed forces higher amplitude.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.78 : k.p;
      // Ocean cross-section from deep abyss left -> shallow beach slope right
      x.fillStyle = '#f8fafc';
      x.fillRect(30, 44, 580, 250);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(30, 44, 580, 250);

      // Sloping ocean floor
      const deepFloorY = 210 + (s.depth / 4000) * 68;
      x.fillStyle = '#92400e';
      x.beginPath();
      x.moveTo(30, 294);
      x.lineTo(30, deepFloorY);
      x.lineTo(350, deepFloorY);
      x.lineTo(580, 146);
      x.lineTo(610, 146);
      x.lineTo(610, 294);
      x.closePath();
      x.fill();

      // Water volume
      const wx = 84 + p * 440;
      const inShallow = wx > 350;
      const fracShallow = inShallow ? Math.min(1, (wx - 350) / 210) : 0;
      const pulseH = 12 + fracShallow * c.coastHeightM * 14;
      const pulseW = 68 - fracShallow * 38;

      x.fillStyle = 'rgba(14, 116, 144, 0.32)';
      x.beginPath();
      x.moveTo(30, 138);
      for (let px = 30; px <= 610; px += 4) {
        const d = (px - wx) / pulseW;
        const bump = Math.exp(-d * d) * pulseH;
        x.lineTo(px, 138 - bump);
      }
      x.lineTo(610, 146);
      x.lineTo(580, 146);
      x.lineTo(350, deepFloorY);
      x.lineTo(30, deepFloorY);
      x.closePath();
      x.fill();

      x.strokeStyle = '#0e7490';
      x.lineWidth = 3;
      x.beginPath();
      for (let px = 30; px <= 610; px += 4) {
        const d = (px - wx) / pulseW;
        const bump = Math.exp(-d * d) * pulseH;
        const wy = 138 - bump;
        if (px === 30) x.moveTo(px, wy);
        else x.lineTo(px, wy);
      }
      x.stroke();

      T(x, '⛵', 190, 134, k.ink, 20, 'center');
      T(x, '🏠', 588, 138, k.ink, 22, 'center');
      T(x, inShallow ? `Shoaling ${f(c.coastHeightM, 1)} m!` : `1.0 m (${fm(c.deepSpeedKmh)} km/h)`, wx, 138 - pulseH - 12, inShallow ? k.no : '#0e7490', 13, 'center', 'bold ');
      captionBanner(x, k, `Deep (${s.depth} m) = ${fm(c.deepSpeedKmh)} km/h flat ripple · Shallow coast slows front & stacks ${f(c.coastHeightM, 1)} m high!`, 312);
    },
  },

  {
    id: 'coral_bleaching',
    topic: 'Oceanography & Marine Science',
    lvl: 'Beginner',
    name: 'Coral reef symbiosis & bleaching',
    blurb: 'Raise ocean temperature past the coral tipping point and see symbiotic algae evacuate—leaving white skeletons behind.',
    btn: 'Test ocean warming',
    dur: 3,
    snd: { w: 'sine', a: 260, b: 190, d: 1.8, n: [294] },
    vars: [['temp', 'Sea surface temperature', 26, 33, 0.5, 28, '°C']],
    calc: (s) => {
      // Healthy below 29°C; rapid bleaching stress above 29.5°C
      const stress = Math.max(0, (s.temp - 29.0) / 3.0);
      const algaePct = Math.max(4, Math.round(100 * (1 - Math.min(0.96, stress))));
      const status = algaePct >= 75 ? 'Vibrant Symbiosis ✓' : algaePct >= 35 ? 'Heat Stress Warning' : 'Severe Bleaching!';
      return { algaePct, status };
    },
    formula: (s, c) => `Sea Temp ${s.temp}°C → Zooxanthellae algae retained = ${c.algaePct}% (${c.status})`,
    main: (c) => ['Symbiotic algae', c.algaePct, '%'],
    read: (c) => [
      ['Algae living in coral', `${c.algaePct}%`],
      ['Reef condition', c.status],
    ],
    idea: (s, c) =>
      `Colorful reefs owe their glow and 90% of their food to tiny photosynthetic algae inside coral tissue! Warming sea water to ${s.temp}°C forces corals to expel stressed algae (${c.algaePct}% left), exposing stark white limestone—yet cooling early lets algae return!`,
    goal: G(
      'Trigger severe coral bleaching (< 25% symbiotic algae) via ocean heatwave, OR restore vibrant reef ≥ 90%.',
      ['Push sea surface temperature to 31.5°C+.', 'Press Test ocean warming.'],
      ['Set Sea Temp ≥ 31.5 °C to observe bleaching!'],
      (_s, c) => c.algaePct <= 25,
      (s, c) => `At ${s.temp}°C, ${c.algaePct}% algae remain. Raise temperature ≥ 31.5°C to trigger bleaching.`
    ),
    predict: Q(
      'What gives healthy coral reefs their bright purples, golds, and greens?',
      ['Microscopic symbiotic algae (zooxanthellae) living inside transparent coral polyps', 'Painted ocean mud', 'Glowing rocks'],
      0,
      'Coral tissue itself is clear over white calcium skeleton!'
    ),
    quiz: [
      Q('Is a freshly bleached white coral immediately dead?', ['No — it is alive but starving, and can recover if water cools soon', 'Yes, turned to solid granite instantly', 'It swims away'], 0, 'Stopping thermal stress lets zooxanthellae recolonize.'),
      Q('Besides heat, burning CO₂ dissolves into oceans forming…', ['Carbonic acid, slowing coral skeleton growth', 'Extra oxygen bubbles only', 'Salt crystals'], 0, 'Ocean acidification weakens calcium carbonate shells.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const curAlgae = 100 - (100 - c.algaePct) * p;
      // Tropical underwater reef scene
      const sea = x.createLinearGradient(0, 44, 0, 294);
      sea.addColorStop(0, '#0284c7');
      sea.addColorStop(1, '#0c4a6e');
      x.fillStyle = sea;
      x.fillRect(30, 44, 580, 250);

      // Sandy seabed
      x.fillStyle = '#fde68a';
      x.fillRect(30, 252, 580, 42);

      // Interpolate vibrant coral color toward stark bleached white
      const mix = curAlgae / 100;
      const r = Math.round(248 - mix * 24);
      const g = Math.round(250 - mix * 170);
      const b = Math.round(252 - mix * 85);
      const coralCol = `rgb(${r},${g},${b})`;

      // Draw branching staghorn coral colony
      x.strokeStyle = coralCol;
      x.lineCap = 'round';
      x.lineWidth = 18;
      x.beginPath();
      x.moveTo(240, 258);
      x.lineTo(240, 178);
      x.lineTo(188, 124);
      x.moveTo(240, 178);
      x.lineTo(294, 128);
      x.moveTo(212, 148);
      x.lineTo(216, 102);
      x.moveTo(270, 152);
      x.lineTo(266, 98);
      x.stroke();

      // Tiny expelled algae dots drifting upward when stressed
      if (curAlgae < 85) {
        const nDrift = Math.round((100 - curAlgae) * 0.45);
        x.fillStyle = '#a3e635';
        for (let i = 0; i < nDrift; i++) {
          const dx = 165 + ((i * 37) % 160);
          const dy = 100 + ((i * 29 - (k.t0 ? p * 55 : 0) + 200) % 130);
          x.beginPath();
          x.arc(dx, dy, 3, 0, 2 * P);
          x.fill();
        }
      }

      // Thermometer & algae gauge on right
      drawInstrumentCard(x, k, 412, 60, 182, 176, curAlgae < 40 ? k.no : k.ok);
      T(x, `${s.temp}°C Sea`, 503, 94, s.temp >= 30 ? k.no : '#0e7490', 22, 'center', 'bold ');
      T(x, `Algae: ${Math.round(curAlgae)}%`, 503, 134, curAlgae < 40 ? k.no : k.ok, 17, 'center', 'bold ');
      T(x, c.status, 503, 168, k.ink, 12.5, 'center', 'bold ');

      // Swimming reef fish & rising ocean bubbles
      const swim = k.t0 == null ? 0 : k.runClock;
      const fx1 = 56 + ((swim * 44) % 320);
      const fy1 = 112 + Math.sin(swim * 2.5) * 10;
      const fx2 = 340 - ((swim * 32) % 280);
      const fy2 = 196 + Math.cos(swim * 2.0) * 9;
      for (let b = 0; b < 6; b++) {
        const bx = 90 + b * 48;
        const by = 244 - ((swim * 36 + b * 31) % 180);
        x.strokeStyle = 'rgba(255,255,255,0.55)';
        x.lineWidth = 1.6;
        x.beginPath();
        x.arc(bx, by, 3.2, 0, 2 * P);
        x.stroke();
      }
      T(x, '🐠', fx1, fy1, '#fff', 26, 'center');
      T(x, '🐟', fx2, fy2, '#fff', 22, 'center');

      captionBanner(x, k, curAlgae < 35 ? 'Overheated polyps expel algae -> bleached white skeleton!' : 'Healthy 26–28°C water feeds vibrant algae & coral reefs!', 312);
    },
  },

  {
    id: 'sub_buoyancy',
    topic: 'Oceanography & Marine Science',
    lvl: 'Beginner',
    name: 'Submarine ballast & neutral buoyancy',
    blurb: 'Pump seawater into ballast tanks until the submarine’s total density matches 1,025 kg/m³ ocean water!',
    btn: 'Flood ballast tanks',
    dur: 3,
    snd: { w: 'sine', a: 220, b: 140, d: 2, n: [196] },
    vars: [['ballast', 'Ballast water fill %', 0, 100, 5, 50, '%']],
    calc: (s) => {
      // Hull empty density 875 kg/m³ -> at 50% ballast matches 1025 kg/m³ seawater
      const subDens = 875 + s.ballast * 3.0;
      const seaDens = 1025;
      const diff = subDens - seaDens;
      const state = Math.abs(diff) <= 15 ? 'Neutral Buoyancy (Hovering!) ✓' : diff < 0 ? 'Positive (Surfacing)' : 'Negative (Diving Deep)';
      return { subDens, seaDens, diff, state };
    },
    formula: (_s, c) => `Sub density ${fm(c.subDens)} kg/m³ vs Seawater ${c.seaDens} kg/m³ → ${c.state}`,
    main: (c) => ['Sub density', c.subDens, 'kg/m³'],
    read: (c) => [
      ['Submarine average density', `${fm(c.subDens)} kg/m³`],
      ['Seawater density', '1,025 kg/m³'],
      ['Depth tendency', c.state],
    ],
    idea: (_s, c) =>
      `Archimedes’ principle says an object sinks if denser than water, floats if lighter, and hovers effortlessly at neutral buoyancy (${fm(c.subDens)} ≈ 1,025 kg/m³)! Flooding ballast tanks swaps light air for heavy seawater without changing hull volume.`,
    goal: G(
      'Achieve steady Neutral Buoyancy matching seawater density (1,010–1,040 kg/m³).',
      ['Tune ballast tank fill % to match seawater.', 'Press Flood ballast tanks.'],
      ['50% ballast gives 875 + 150 = 1,025 kg/m³!'],
      (_s, c) => Math.abs(c.diff) <= 15,
      (_s, c) => `Sub density is ${fm(c.subDens)} kg/m³ (sea = 1,025). Adjust ballast closer to 50%!`
    ),
    predict: Q(
      'To float BACK UP from the ocean floor, a submarine forces compressed air into ballast tanks to…',
      ['Push heavy seawater out, lowering average sub density below 1,025 kg/m³', 'Melt the steel hull', 'Increase ocean gravity'],
      0,
      'Swapping seawater for air lightens total mass inside constant volume.'
    ),
    quiz: [
      Q('Why does a giant steel ship float while a solid steel bolt sinks?', ['The ship encloses huge air pockets, keeping its average density below water', 'Ships have anti-gravity paint', 'Steel floats when painted'], 0, 'Total mass divided by total submerged volume determines buoyancy.'),
      Q('Salty ocean water (~1,025 kg/m³) makes objects float…', ['Slightly higher than fresh lake water (1,000 kg/m³)', 'Lower than fresh water', 'Impossible'], 0, 'Denser fluid pushes upward with stronger buoyant weight.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const sea = x.createLinearGradient(0, 56, 0, 294);
      sea.addColorStop(0, '#38bdf8');
      sea.addColorStop(1, '#0c4a6e');
      x.fillStyle = sea;
      x.fillRect(30, 56, 580, 238);
      // Sky strip at top
      x.fillStyle = '#e0f2fe';
      x.fillRect(30, 44, 580, 28);
      T(x, 'Ocean Surface (0 m)', 596, 66, '#0369a1', 11.5, 'right', 'bold ');

      // Target depth from density difference + gentle underwater bobbing
      const targetY = Math.abs(c.diff) <= 15 ? 168 : c.diff < 0 ? 84 : 248;
      const bob = k.t0 == null ? 0 : Math.sin(k.runClock * 2.8) * 5;
      const subY = 168 + (targetY - 168) * p + bob;

      // Animated propeller blades & bubble wake behind hull
      const propR = k.t0 == null ? 14 : Math.max(4, Math.abs(Math.cos(k.runClock * 10)) * 16);
      x.strokeStyle = '#fbbf24';
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(182, subY - propR);
      x.lineTo(182, subY + propR);
      x.stroke();
      for (let b = 0; b < 5; b++) {
        const bx = 170 - ((k.t0 ? k.runClock * 46 : 0) + b * 24) % 120;
        const by = subY + Math.sin(b * 2.1 + (k.t0 ? k.runClock * 3 : 0)) * 8 - (k.t0 ? p * 12 : 0);
        x.strokeStyle = 'rgba(255,255,255,0.65)';
        x.lineWidth = 1.6;
        x.beginPath();
        x.arc(bx, by, 3, 0, 2 * P);
        x.stroke();
      }

      // Yellow research submarine hull
      x.fillStyle = '#eab308';
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.ellipse(270, subY, 82, 26, 0, 0, 2 * P);
      x.fill();
      x.stroke();
      // Conning tower
      x.fillRect(256, subY - 40, 32, 16);
      x.strokeRect(256, subY - 40, 32, 16);

      // Visible internal ballast water tank cutout
      x.fillStyle = '#f8fafc';
      x.fillRect(226, subY - 12, 88, 24);
      x.strokeRect(226, subY - 12, 88, 24);
      const fillW = (s.ballast / 100) * 84;
      x.fillStyle = '#0284c7';
      x.fillRect(228, subY - 10, fillW, 20);
      T(x, `Ballast ${s.ballast}%`, 270, subY + 4, s.ballast > 55 ? '#fff' : k.ink, 11, 'center', 'bold ');

      drawInstrumentCard(x, k, 410, 82, 184, 152, Math.abs(c.diff) <= 15 ? k.ok : k.ac);
      T(x, `${fm(c.subDens)} kg/m³`, 502, 126, Math.abs(c.diff) <= 15 ? k.ok : k.ac, 20, 'center', 'bold ');
      T(x, 'Sea: 1,025 kg/m³', 502, 150, k.mu, 12, 'center', 'bold ');
      T(x, c.state, 502, 188, k.ink, 11.5, 'center', 'bold ');
      captionBanner(x, k, 'Match sub density to 1,025 kg/m³ seawater with 50% ballast to hover weightlessly!', 312);
    },
  },

  {
    id: 'hydrothermal_vent',
    topic: 'Oceanography & Marine Science',
    lvl: 'Intermediate',
    name: 'Deep-sea vents & chemosynthesis',
    blurb: 'Explore thriving black-smoker reefs 2,500 m beneath zero sunlight—powered by chemical H₂S instead of the Sun!',
    btn: 'Erupt mineral plume',
    dur: 3,
    snd: { w: 'sawtooth', a: 100, b: 170, d: 2, n: [164] },
    vars: [['h2s', 'Dissolved H₂S mineral energy', 0, 100, 10, 70, '%']],
    calc: (s) => {
      const ventTemp = 120 + s.h2s * 2.6;
      const biomass = Math.round(s.h2s * 1.4);
      const lifeZone = s.h2s >= 60 ? 'Thriving Tube-Worm Reef ✓' : s.h2s >= 25 ? 'Sparse microbes' : 'Cold barren basalt';
      return { ventTemp, biomass, lifeZone };
    },
    formula: (s, c) => `H₂S ${s.h2s}% (${f(c.ventTemp, 0)}°C) → Chemosynthetic biomass = ${c.biomass} kg/m²`,
    main: (c) => ['Vent ecosystem mass', c.biomass, 'kg/m²'],
    read: (c) => [
      ['Superheated plume', `${f(c.ventTemp, 0)} °C`],
      ['Ecosystem density', `${c.biomass} kg/m²`],
      ['Reef state', c.lifeZone],
    ],
    idea: (s, c) =>
      `At 2,500 m depth, sunlight is 0%. Yet vent bacteria oxidize toxic hydrogen sulfide (H₂S = ${s.h2s}%) via chemosynthesis—feeding giant 2-meter tube worms (${c.biomass} kg/m²) and proving life doesn’t even strictly need sunlight (a clue for Europa & Enceladus)!`,
    goal: G(
      'Sustain a lush chemosynthetic tube-worm oasis with ≥ 110 kg/m² biomass.',
      ['Boost H₂S mineral vent output.', 'Press Erupt mineral plume.'],
      ['Set H₂S energy ≥ 80%.'],
      (_s, c) => c.biomass >= 110,
      (s, c) => `Biomass is ${c.biomass} kg/m² at ${s.h2s}% H₂S. Raise mineral flux ≥ 80%.`
    ),
    predict: Q(
      'What powers the base of the food chain at deep-ocean hydrothermal vents with ZERO sunlight?',
      ['Chemosynthesis: microbes harvesting energy from H₂S & minerals', 'Moonlight', 'Static lightning'],
      0,
      'Chemical reactions replace photosynthesis in total darkness.'
    ),
    quiz: [
      Q('Why doesn’t 380 °C water boil into steam bubbles at the deep seafloor?', ['Crushing ~250 atmospheres of ocean pressure keeps water liquid', 'Fish freeze it', 'Salt stops boiling'], 0, 'High pressure raises water’s boiling point dramatically.'),
      Q('Finding chemosynthetic vent ecosystems made astrobiologists super excited about…', ['Icy subsurface oceans on Jupiter’s Europa and Saturn’s Enceladus', 'Mercury’s dry rock', 'Comet tails'], 0, 'Dark extraterrestrial oceans could host chemical life!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.7 : k.p;
      x.fillStyle = '#020617';
      x.fillRect(30, 44, 580, 250);
      T(x, 'Depth: 2,500 m (0% Sunlight)', 46, 68, '#94a3b8', 12, 'left', 'bold ');

      // Black smoker mineral chimney
      x.fillStyle = '#475569';
      x.beginPath();
      x.moveTo(220, 294);
      x.lineTo(256, 174);
      x.lineTo(304, 174);
      x.lineTo(340, 294);
      x.closePath();
      x.fill();

      // Rising mineral plume particles
      const nPlume = Math.round(6 + (s.h2s / 100) * 28);
      for (let i = 0; i < nPlume; i++) {
        const lift = ((i / nPlume + (k.t0 ? p : 0)) % 1);
        const px = 280 + Math.sin(i * 4 + lift * 6) * (10 + lift * 38);
        const py = 172 - lift * 122;
        x.fillStyle = i % 3 === 0 ? 'rgba(251, 146, 60, 0.55)' : 'rgba(148, 163, 184, 0.55)';
        x.beginPath();
        x.arc(px, py, 5 + lift * 10, 0, 2 * P);
        x.fill();
      }

      // Giant red-plumed tube worms growing around vent base
      const nWorms = Math.round((s.h2s / 100) * 8);
      for (let i = 0; i < nWorms; i++) {
        const wx = 120 + i * 52 + (i > 3 ? 60 : 0);
        const wy = 294;
        x.strokeStyle = '#e2e8f0';
        x.lineWidth = 6;
        x.beginPath();
        x.moveTo(wx, wy);
        x.lineTo(wx + (i % 2 ? 6 : -6), wy - 44);
        x.stroke();
        x.fillStyle = '#ef4444';
        x.beginPath();
        x.arc(wx + (i % 2 ? 6 : -6), wy - 48, 6, 0, 2 * P);
        x.fill();
      }

      T(x, `${f(c.ventTemp, 0)}°C Vent · ${c.biomass} kg/m² life`, 588, 72, '#fb923c', 16, 'right', 'bold ');
      captionBanner(x, k, 'Total darkness—yet H₂S chemosynthesis builds vibrant deep-ocean oases!', 312);
    },
  },

  // =========================================================================
  // 3. BOTANY & PLANT PHYSIOLOGY (4 simulations)
  // =========================================================================
  {
    id: 'xylem_transpiration',
    topic: 'Botany & Plant Physiology',
    lvl: 'Beginner',
    name: 'Xylem cohesion-tension pull',
    blurb: 'Watch sun-warmed leaves evaporate water vapor out tiny stomata—pulling an unbroken water chain up from roots!',
    btn: 'Open leaf stomata',
    dur: 3,
    snd: { w: 'sine', a: 280, b: 440, d: 1.5, n: [392] },
    vars: [['sun', 'Sunlight & dry breeze rate', 1, 10, 1, 6, '']],
    calc: (s) => {
      const pullKpa = s.sun * 180; // negative tension kPa
      const flowLh = Number((s.sun * 0.45).toFixed(2));
      return { pullKpa, flowLh };
    },
    formula: (s, c) => `Evaporation ×${s.sun} → Leaf suction −${c.pullKpa} kPa pulls ${c.flowLh} L/hr upward`,
    main: (c) => ['Sap flow upward', c.flowLh, 'L/hr'],
    read: (c) => [
      ['Cohesion-tension pull', `−${c.pullKpa} kPa`],
      ['Xylem water lift', `${c.flowLh} L/hr`],
    ],
    idea: (s, c) =>
      `Trees have NO heart to pump sap 100 m up! Instead, sunlight evaporates water through microscopic leaf stomata, creating negative suction (−${c.pullKpa} kPa). Hydrogen-bonded water molecules act like links in an unbroken steel chain, pulling fresh moisture (${c.flowLh} L/hr) straight from roots!`,
    goal: G(
      'Lift at least 3.60 L/hr of water up the xylem without snapping the water chain.',
      ['Raise sunlight & dry breeze rate.', 'Press Open leaf stomata.'],
      ['Set sunlight/breeze ≥ 8.'],
      (_s, c) => c.flowLh >= 3.6,
      (_s, c) => `Current flow is ${c.flowLh} L/hr. Increase evaporation drive to reach ≥ 3.60 L/hr.`
    ),
    predict: Q(
      'What pulls water 100 meters up a giant Redwood tree with zero mechanical pump in the roots?',
      ['Evaporation suction at the leaves pulling hydrogen-bonded water chains upward', 'Roots pushing with muscles', 'Air bubbles pushing down'],
      0,
      'Transpiration + cohesion-tension acts like sipping through a molecular straw!'
    ),
    quiz: [
      Q('Microscopic pores on the underside of leaves that open to let CO₂ in and water out are called…', ['Stomata', 'Chlorophyll tubes', 'Root hairs'], 0, 'Guard cells open and close stomata to balance CO₂ intake vs water loss.'),
      Q('During a severe drought, guard cells shut stomata tightly primarily to…', ['Prevent lethal dehydration and xylem air-bubble snaps', 'Catch rain', 'Turn bark green'], 0, 'Closing stomata saves remaining water.'),
    ],
    draw(x, s, c, k) {
      drawInstrumentCard(x, k, 28, 44, 584, 250, k.ok);
      // Roots & soil at bottom
      x.fillStyle = '#92400e';
      x.fillRect(30, 240, 580, 52);
      T(x, 'Soil Moisture & Roots', 94, 272, '#fef3c7', 12, 'left', 'bold ');

      // Vertical transparent xylem stem
      x.fillStyle = '#dcfce7';
      x.strokeStyle = '#15803d';
      x.lineWidth = 3;
      x.fillRect(286, 98, 44, 152);
      x.strokeRect(286, 98, 44, 152);

      // Green leaf canopy at top + evaporating sun rays
      x.fillStyle = '#16a34a';
      x.beginPath();
      x.ellipse(250, 96, 56, 26, -0.2, 0, 2 * P);
      x.ellipse(364, 96, 56, 26, 0.2, 0, 2 * P);
      x.fill();
      T(x, '☀', 524, 84, '#f59e0b', 34, 'center');

      // Animated rising water molecules inside xylem stem
      flow(
        x,
        k.t0 == null ? 0 : k.runClock,
        [
          [308, 252],
          [308, 96],
        ],
        s.sun * 0.25,
        '#0284c7',
        9,
        1
      );

      // Evaporating vapor puffs rising from leaves
      for (let i = 0; i < 4; i++) {
        const rise = k.t0 == null ? 10 : ((k.runClock * s.sun * 8 + i * 12) % 34);
        T(x, '☁', 235 + i * 48, 72 - rise, '#38bdf8', 14, 'center');
      }

      stepTag(x, k, 1, `Evaporation ×${s.sun}`, 44, 62, k.am);
      stepTag(x, k, 2, `Suction −${c.pullKpa} kPa · ${c.flowLh} L/hr`, 380, 178, k.ok);
      captionBanner(x, k, 'Cohesion links H₂O molecules like a chain — evaporation at top pulls water straight up from roots!', 312);
    },
  },

  {
    id: 'auxin_phototropism',
    topic: 'Botany & Plant Physiology',
    lvl: 'Beginner',
    name: 'Auxin hormone & phototropism',
    blurb: 'Move the sun Left, Overhead, or Right and watch auxin migrate to the dark side—stretching shaded stem cells to bend toward light!',
    btn: 'Grow sprout toward sun',
    dur: 3,
    snd: { w: 'sine', a: 300, b: 520, d: 1.5, n: [440] },
    vars: [['sun', 'Sun position (−1=Left, 0=Top, +1=Right)', -1, 1, 1, 1, '']],
    calc: (s) => {
      const bendDeg = s.sun * 34;
      const darkSide = s.sun === 0 ? 'Balanced (grows straight up)' : s.sun > 0 ? 'Left side (shaded) elongates!' : 'Right side (shaded) elongates!';
      return { bendDeg, darkSide };
    },
    formula: (s, c) => `Sun ${s.sun < 0 ? 'Left' : s.sun > 0 ? 'Right' : 'Overhead'} → Stem bends ${c.bendDeg >= 0 ? '+' : ''}${c.bendDeg}° · ${c.darkSide}`,
    main: (c) => ['Stem bend angle', c.bendDeg, '°'],
    read: (c) => [
      ['Sprout bend', `${c.bendDeg}°`],
      ['Auxin accumulation', c.darkSide],
    ],
    idea: (_s, c) =>
      `Plants have no eyes, yet sprouts bend straight toward windows! Blue-light receptors push growth hormone **Auxin** onto the SHADED side of the stem, stretching dark-side cells longer so the whole shoot curves smoothly (${c.bendDeg}°) into the sun!`,
    goal: G(
      'Demonstrate phototropic curvature by bending the sprout +34° toward a Right-side lamp.',
      ['Move sun position to +1 (Right).', 'Press Grow sprout toward sun.'],
      ['Set sun position = +1.'],
      (s, c) => s.sun === 1 && c.bendDeg === 34,
      () => 'Slide Sun position to +1 (Right) and press Grow sprout toward sun.'
    ),
    predict: Q(
      'When sunlight hits a plant from the RIGHT side, which side of the stem grows FASTER to bend it right?',
      ['The shaded LEFT side, where extra auxin hormone accumulates', 'The sunlit right side', 'The roots'],
      0,
      'A curve bends toward the shorter side and away from the faster-growing shaded side!'
    ),
    quiz: [
      Q('Who proved in 1880 that only the very TIP of a sprout senses light direction?', ['Charles & Francis Darwin (covering sprout tips with tiny foil caps)', 'Isaac Newton', 'Marie Curie'], 0, 'Covering the tip stopped bending, while covering the lower stem did not!'),
      Q('Covering only the lower stem below the tip causes the sprout to…', ['Still bend toward sunlight because the tip stays uncovered', 'Snap in half', 'Shrink underground'], 0, 'Auxin flows downward from the light-sensing tip.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      drawInstrumentCard(x, k, 28, 44, 584, 250, k.ok);
      // Sun lamp positioned Left, Top, or Right
      const sunX = s.sun < 0 ? 110 : s.sun > 0 ? 530 : 320;
      const sunY = s.sun === 0 ? 74 : 98;
      T(x, '☀', sunX, sunY, '#f59e0b', 42, 'center');
      arrow(x, sunX, sunY + 14, 320 + s.sun * 22, 165, '#fbbf24', 2.5);

      // Soil pot at bottom
      x.fillStyle = '#b45309';
      x.fillRect(262, 238, 116, 48);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(262, 238, 116, 48);

      // Curving green stem toward sun
      const tipX = 320 + s.sun * 92 * p;
      const tipY = 128;
      x.strokeStyle = '#16a34a';
      x.lineWidth = 16;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(320, 238);
      x.quadraticCurveTo(320, 178, tipX, tipY);
      x.stroke();

      // Auxin hormone amber dots concentrating on shaded side
      const darkOffset = s.sun === 0 ? 0 : s.sun > 0 ? -10 : 10;
      x.fillStyle = '#f59e0b';
      for (let i = 0; i < 7; i++) {
        const t = 0.2 + i * 0.1;
        const bx = (1 - t) * (1 - t) * 320 + 2 * (1 - t) * t * 320 + t * t * tipX + darkOffset;
        const by = (1 - t) * (1 - t) * 238 + 2 * (1 - t) * t * 178 + t * t * tipY;
        x.beginPath();
        x.arc(bx, by, 4, 0, 2 * P);
        x.fill();
      }
      // Leaf tip
      x.fillStyle = '#22c55e';
      x.beginPath();
      x.ellipse(tipX, tipY, 20, 10, (s.sun * 0.4) * p, 0, 2 * P);
      x.fill();

      T(x, 'Amber dots = Auxin hormone', 48, 272, k.am, 12, 'left', 'bold ');
      T(x, c.darkSide, 594, 272, k.ok, 12, 'right', 'bold ');
      captionBanner(x, k, 'Auxin concentrates on the dark side -> elongates shaded cells -> bends leaf toward light!', 312);
    },
  },

  {
    id: 'liebig_npk_barrel',
    topic: 'Botany & Plant Physiology',
    lvl: 'Intermediate',
    name: 'Liebig’s Law of the Minimum',
    blurb: 'Pour harvest potential into a wooden N-P-K fertilizer barrel—crops can only grow as high as the SHORTEST nutrient stave!',
    btn: 'Fill crop barrel',
    dur: 2.5,
    snd: { w: 'triangle', a: 240, b: 420, d: 1.5, n: [330] },
    vars: [
      ['n', 'Nitrogen (N) stave', 20, 100, 10, 90, '%'],
      ['pNut', 'Phosphorus (P) stave', 20, 100, 10, 30, '%'],
      ['kNut', 'Potassium (K) stave', 20, 100, 10, 80, '%'],
    ],
    calc: (s) => {
      const cap = Math.min(s.n, s.pNut, s.kNut);
      const limiter = s.pNut === cap ? 'Phosphorus (P)' : s.n === cap ? 'Nitrogen (N)' : 'Potassium (K)';
      return { cap, limiter };
    },
    formula: (s, c) => `min(N=${s.n}%, P=${s.pNut}%, K=${s.kNut}%) = ${c.cap}% Yield (Blocked by ${c.limiter})`,
    main: (c) => ['Max crop yield', c.cap, '%'],
    read: (c) => [
      ['Limiting nutrient', c.limiter],
      ['Actual harvest yield', `${c.cap}%`],
    ],
    idea: (_s, c) =>
      `Adding extra Nitrogen when Phosphorus is low wastes money and pollutes rivers! Liebig’s barrel proves harvest yield (${c.cap}%) is capped strictly by the scarcest essential ingredient (${c.limiter})—just like missing 1 wheel stops a whole car!`,
    goal: G(
      'Unlock a ≥ 80% harvest yield by lifting all limiting N-P-K nutrient staves.',
      ['Identify the shortest stave leaking water.', 'Raise every nutrient ≥ 80%.', 'Press Fill crop barrel.'],
      ['Make N ≥ 80%, P ≥ 80%, and K ≥ 80%.'],
      (_s, c) => c.cap >= 80,
      (_s, c) => `Yield leaks at ${c.cap}% over ${c.limiter}! Lift the shortest stave to ≥ 80%.`
    ),
    predict: Q(
      'If a cornfield has 100% Nitrogen and 100% Potassium, but only 25% Phosphorus, dumping MORE Nitrogen yields…',
      ['Still ~25% — Phosphorus remains the bottleneck!', '200% giant corn', '75%'],
      0,
      'Yield equals the minimum limiting resource.'
    ),
    quiz: [
      Q('Liebig’s barrel analogy explains why excess unused fertilizer…', ['Washes into rivers causing algae blooms without helping crops', 'Turns into phosphorus', 'Freezes soil'], 0, 'Fix the shortest stave first before adding other nutrients.'),
      Q('The "Big Three" primary macronutrients printed on fertilizer bags (N-P-K) stand for…', ['Nitrogen, Phosphorus, Potassium', 'Nickel, Platinum, Krypton', 'Neon, Propane, Kelvin'], 0, 'Every cell needs N (proteins/chlorophyll), P (DNA/ATP), and K (water balance).'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      drawInstrumentCard(x, k, 28, 44, 584, 250, c.cap >= 80 ? k.ok : k.am);
      const base = 258;
      const maxH = 174;
      const curFill = c.cap * p;
      const fillH = (curFill / 100) * maxH;

      // Water column inside the barrel
      x.fillStyle = 'rgba(22, 163, 74, 0.25)';
      x.fillRect(140, base - fillH, 232, fillH);
      T(x, `Yield: ${Math.round(curFill)}%`, 256, base - Math.max(24, fillH / 2), k.ok, 18, 'center', 'bold ');

      // 3 wooden staves: N, P, K
      const staves = [
        { lbl: 'N', val: s.n, col: '#2563eb' },
        { lbl: 'P', val: s.pNut, col: '#d97706' },
        { lbl: 'K', val: s.kNut, col: '#7c3aed' },
      ];
      staves.forEach((st, i) => {
        const sx = 152 + i * 74;
        const h = (st.val / 100) * maxH;
        const isLimiter = st.val === c.cap;
        x.fillStyle = isLimiter ? '#fca5a5' : '#fde68a';
        x.strokeStyle = isLimiter ? k.no : '#92400e';
        x.lineWidth = isLimiter ? 3 : 2;
        x.fillRect(sx, base - h, 56, h);
        x.strokeRect(sx, base - h, 56, h);
        T(x, `${st.lbl} ${st.val}%`, sx + 28, base + 18, st.col, 13, 'center', 'bold ');
        if (isLimiter && curFill >= st.val - 1) {
          T(x, '💧 Spill!', sx + 28, base - h - 10, k.no, 12, 'center', 'bold ');
        }
      });

      stepTag(x, k, '!', `Bottleneck: ${c.limiter}`, 412, 86, c.cap >= 80 ? k.ok : k.no);
      T(x, '🌾 Crop Harvest', 502, 148, k.ink, 14, 'center', 'bold ');
      T(x, `${c.cap}% Max`, 502, 182, c.cap >= 80 ? k.ok : k.am, 24, 'center', 'bold ');
      captionBanner(x, k, `Barrel overflows right over ${c.limiter} (${c.cap}%) — extra N/P/K above the shortest stave is wasted!`, 312);
    },
  },

  {
    id: 'seed_germination',
    topic: 'Botany & Plant Physiology',
    lvl: 'Beginner',
    name: 'Seed dormancy & germination trigger',
    blurb: 'Wake a dormant seed by balancing soil moisture and enzyme warmth—too cold or flooded keeps it asleep or rots it!',
    btn: 'Water & warm seed',
    dur: 3,
    snd: { w: 'sine', a: 260, b: 520, d: 1.5, n: [440] },
    vars: [
      ['water', 'Soil moisture %', 0, 100, 10, 60, '%'],
      ['temp', 'Soil temperature', 4, 42, 2, 22, '°C'],
    ],
    calc: (s) => {
      const hasWater = s.water >= 40 && s.water <= 85;
      const hasWarmth = s.temp >= 15 && s.temp <= 30;
      const sprouts = hasWater && hasWarmth;
      const reason = sprouts
        ? 'Sprouting! Root & shoot emerge ✓'
        : s.water < 40
          ? 'Too dry — seed stays dormant'
          : s.water > 85
            ? 'Waterlogged — roots suffocate!'
            : s.temp < 15
              ? 'Too cold — winter enzymes paused'
              : 'Too hot — enzymes denatured!';
      return { sprouts, reason };
    },
    formula: (s, c) => `Moisture ${s.water}%, ${s.temp}°C → ${c.reason}`,
    main: (c) => ['Germination', c.sprouts ? 100 : 0, '%'],
    read: (c) => [
      ['Moisture ideal range', '40–85% (damp + airy)'],
      ['Warmth ideal range', '15–30 °C'],
      ['Seed status', c.reason],
    ],
    idea: (_s, c) =>
      `A seed waits safely inside dormancy for years until water swells its coat AND warm enzymes wake up! Too cold (<15°C) waits out winter, while soggy flooding (>85%) blocks oxygen respiration (${c.reason}).`,
    goal: G(
      'Wake the dormant seed into healthy sprouting inside the moisture + warmth window.',
      ['Keep moisture damp (40–85%) so oxygen still reaches the seed.', 'Warm soil between 15–30°C.', 'Press Water & warm seed.'],
      ['Try 60% moisture and 22°C!'],
      (_s, c) => c.sprouts,
      (_s, c) => `${c.reason} Balance moisture (40–85%) and temperature (15–30°C).`
    ),
    predict: Q(
      'Why does drowning seeds completely underwater often rot them instead of sprouting fast?',
      ['Germinating embryos need oxygen gas from airy soil pores for respiration', 'Seeds hate water molecules', 'Light disappears underwater'],
      0,
      'Before green leaves grow, seeds burn stored starch with O₂!'
    ),
    quiz: [
      Q('Which part bursts out of a sprouting seed FIRST to anchor downward and drink water?', ['The root (radicle)', 'Flowers', 'Fruit'], 0, 'Roots anchor downward via gravity before shoots chase sunlight.'),
      Q('Do buried seeds usually need sunlight to sprout underground?', ['No — stored seed starch powers early growth until leaves reach sunlight', 'Yes, always', 'Only moonlight'], 0, 'Cotyledons feed the sprout until chlorophyll opens above ground.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      // Soil cross-section box
      x.fillStyle = '#e0f2fe';
      x.fillRect(30, 44, 580, 122);
      x.fillStyle = s.water > 85 ? '#3b82f6' : s.water < 35 ? '#d6d3d1' : '#78350f';
      x.fillRect(30, 166, 580, 128);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(30, 44, 580, 250);

      const sx = 240;
      const sy = 216;
      // Downward root & upward green shoot if sprouting
      if (c.sprouts) {
        const rootLen = 58 * p;
        x.strokeStyle = '#fde68a';
        x.lineWidth = 5;
        x.beginPath();
        x.moveTo(sx, sy);
        x.quadraticCurveTo(sx - 8, sy + rootLen * 0.5, sx + 4, sy + rootLen);
        x.stroke();

        const shootLen = 112 * p;
        x.strokeStyle = '#16a34a';
        x.lineWidth = 7;
        x.beginPath();
        x.moveTo(sx, sy);
        x.lineTo(sx, sy - shootLen);
        x.stroke();

        if (p > 0.55) {
          x.fillStyle = '#22c55e';
          x.beginPath();
          x.ellipse(sx - 18, sy - shootLen, 16, 8, -0.4, 0, 2 * P);
          x.ellipse(sx + 18, sy - shootLen, 16, 8, 0.4, 0, 2 * P);
          x.fill();
        }
      }

      // Seed bean shell
      x.fillStyle = '#d97706';
      x.beginPath();
      x.ellipse(sx, sy, 18, 12, 0.2, 0, 2 * P);
      x.fill();
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.stroke();

      drawInstrumentCard(x, k, 380, 62, 212, 160, c.sprouts ? k.ok : k.no);
      T(x, `Water: ${s.water}%`, 486, 98, '#0284c7', 16, 'center', 'bold ');
      T(x, `Temp: ${s.temp}°C`, 486, 126, '#ea580c', 16, 'center', 'bold ');
      T(x, c.sprouts ? 'Sprouting! 🌱' : 'Asleep / Stressed', 486, 174, c.sprouts ? k.ok : k.no, 16, 'center', 'bold ');
      captionBanner(x, k, c.reason, 312);
    },
  },

  // =========================================================================
  // 4. ELECTRONICS & MICROCONTROLLERS (4 simulations)
  // =========================================================================
  {
    id: 'opamp_inverting',
    topic: 'Electronics & Microcontrollers',
    lvl: 'Intermediate',
    name: 'Op-Amp inverting amplifier',
    blurb: 'Boost tiny microphone volts by −Rf/Rin—and watch output clip flat when it slams against ±12 V battery rails!',
    btn: 'Amplify input wave',
    dur: 3,
    snd: { w: 'sine', a: 330, b: 440, d: 1.5, n: [392] },
    vars: [
      ['vin', 'Input peak voltage Vin', 1.0, 5.0, 0.5, 2.0, 'V'],
      ['rf', 'Feedback resistor Rf', 10, 60, 10, 30, 'kΩ'],
    ],
    calc: (s) => {
      const rin = 10; // kOhm fixed
      const gain = -s.rf / rin;
      const idealOut = s.vin * Math.abs(gain);
      const vRail = 12;
      const clipped = idealOut > vRail;
      const actualOut = Math.min(vRail, idealOut);
      return { rin, gain, idealOut, actualOut, vRail, clipped };
    },
    formula: (s, c) => `Gain = −${s.rf}÷10 = ${c.gain}× → Ideal ±${f(c.idealOut, 1)} V ${c.clipped ? '(CLIPPED at ±12 V!)' : '(Clean ✓)'}`,
    main: (c) => ['Output peak', c.actualOut, 'V'],
    read: (c) => [
      ['Voltage gain (−Rf/Rin)', `${c.gain}× (inverted)`],
      ['Actual peak Vout', `±${f(c.actualOut, 1)} V`],
      ['Signal quality', c.clipped ? 'Distorted Clipping! (>12 V)' : 'Clean Linear Amplification ✓'],
    ],
    idea: (s, c) =>
      `An inverting Op-Amp scales signals precisely by −Rf/Rin = −${s.rf}/10 = ${c.gain}×, flipping crests into troughs. Push gain too hard and output slams flat into the ±12 V power supply rails (${c.clipped ? 'causing harsh guitar-fuzz clipping!' : 'staying crisp and clean!'}).`,
    goal: G(
      'Amplify a 2.5 V input cleanly to ±10.0 V output without hitting the ±12 V clipping limit.',
      ['Set Vin to 2.5 V.', 'Choose feedback Rf so Gain = −4× (2.5 × 4 = 10 V ≤ 12 V).', 'Press Amplify input wave.'],
      ['Set Vin = 2.5 V and Rf = 40 kΩ.'],
      (s, c) => s.vin === 2.5 && !c.clipped && c.actualOut === 10,
      (_s, c) => `Output peak is ±${f(c.actualOut, 1)} V (${c.clipped ? 'clipped!' : 'adjust Rf'}). Try Vin=2.5 V, Rf=40 kΩ.`
    ),
    predict: Q(
      'If Vin rises positive (+2 V) on an INVERTING op-amp with Gain = −3×, Vout swings to…',
      ['−6 V (tripled and flipped upside-down)', '+6 V', '0 V'],
      0,
      'Minus sign in −Rf/Rin flips phase by 180°.'
    ),
    quiz: [
      Q('Audio distortion ("clipping") happens when an amplifier…', ['Tries to push higher than its ±power supply voltage rails', 'Cools down', 'Uses copper wire'], 0, 'Flat-topped clipped waves add harsh square-wave harmonics.'),
      Q('Doubling feedback resistor Rf while keeping Rin constant…', ['Doubles voltage gain', 'Cuts voltage in half', 'Deletes the signal'], 0, 'Gain magnitude = Rf / Rin.'),
    ],
    draw(x, s, c, k) {
      const phase = k.t0 == null ? 0.5 : k.runClock * 5;
      drawInstrumentCard(x, k, 28, 44, 240, 250, k.ac);
      T(x, 'Op-Amp Circuit', 148, 68, k.ink, 14, 'center', 'bold ');
      // Triangle Op-Amp symbol
      x.fillStyle = '#fef3c7';
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.moveTo(96, 128);
      x.lineTo(188, 174);
      x.lineTo(96, 220);
      x.closePath();
      x.fill();
      x.stroke();
      T(x, '−', 108, 158, k.ink, 18, 'left', 'bold ');
      T(x, '+', 108, 198, k.ink, 16, 'left', 'bold ');
      T(x, `Rin 10k`, 64, 142, k.mu, 11, 'center', 'bold ');
      T(x, `Rf ${s.rf}k`, 142, 98, k.ac, 12, 'center', 'bold ');
      x.strokeStyle = k.ac;
      x.lineWidth = 2;
      x.strokeRect(118, 104, 48, 14);
      T(x, `Gain ${c.gain}×`, 148, 260, c.clipped ? k.no : k.ok, 16, 'center', 'bold ');

      // Live Oscilloscope screen comparing Vin (blue) vs Inverted Vout (red/green) with ±12V rails
      drawInstrumentCard(x, k, 286, 44, 324, 250, c.clipped ? k.no : k.ok);
      T(x, 'Oscilloscope: Vin vs Vout (±12V rails)', 448, 68, k.ink, 13, 'center', 'bold ');
      const midY = 178;
      const toY = (v: number) => midY - (v / 14) * 86;

      // ±12 V clipping limit lines
      [12, -12].forEach((rail) => {
        x.strokeStyle = k.no;
        x.setLineDash([4, 4]);
        x.beginPath();
        x.moveTo(304, toY(rail));
        x.lineTo(592, toY(rail));
        x.stroke();
      });
      x.setLineDash([]);
      T(x, '+12V Rail', 590, toY(12) - 5, k.no, 10, 'right', 'bold ');
      T(x, '−12V Rail', 590, toY(-12) + 12, k.no, 10, 'right', 'bold ');

      // Input blue sine
      x.strokeStyle = k.ac;
      x.lineWidth = 2;
      x.beginPath();
      for (let px = 0; px <= 284; px += 3) {
        const v = s.vin * Math.sin(px * 0.055 - phase);
        if (px === 0) x.moveTo(304 + px, toY(v));
        else x.lineTo(304 + px, toY(v));
      }
      x.stroke();

      // Output inverted amplified wave (clamped cleanly at ±12 V)
      x.strokeStyle = c.clipped ? k.no : k.ok;
      x.lineWidth = 3.2;
      x.beginPath();
      for (let px = 0; px <= 284; px += 3) {
        const vRaw = c.gain * s.vin * Math.sin(px * 0.055 - phase);
        const vClamp = Math.max(-12, Math.min(12, vRaw));
        if (px === 0) x.moveTo(304 + px, toY(vClamp));
        else x.lineTo(304 + px, toY(vClamp));
      }
      x.stroke();
      captionBanner(x, k, c.clipped ? 'Output hits ±12V rails and clips flat! Lower Rf or Vin for clean wave.' : 'Clean inverted wave! Notice blue crest matches green trough.', 312);
    },
  },

  {
    id: 'timer_555_blink',
    topic: 'Electronics & Microcontrollers',
    lvl: 'Intermediate',
    name: '555 Timer RC LED flasher',
    blurb: 'Watch a tiny capacitor repeatedly charge and discharge between ⅓ and ⅔ Vcc inside the world’s most famous IC chip!',
    btn: 'Power 555 circuit',
    dur: 3.5,
    snd: { w: 'square', a: 260, b: 380, d: 1.5, n: [330] },
    vars: [
      ['resK', 'Timing resistor R₂', 10, 100, 10, 40, 'kΩ'],
      ['capUf', 'Capacitor C', 10, 100, 10, 20, 'µF'],
    ],
    calc: (s) => {
      const r1 = 10000;
      const r2 = s.resK * 1000;
      const cap = s.capUf * 1e-6;
      const freq = 1.44 / ((r1 + 2 * r2) * cap);
      const period = 1 / freq;
      return { freq, period };
    },
    formula: (s, c) => `f = 1.44 ÷ ((10k + 2×${s.resK}k) × ${s.capUf}µF) = ${f(c.freq, 2)} Hz (${f(c.period, 2)} s/blink)`,
    main: (c) => ['LED blink rate', c.freq, 'Hz'],
    read: (c) => [
      ['Blink frequency', `${f(c.freq, 2)} Hz`],
      ['One full blink cycle', `${f(c.period, 2)} s`],
    ],
    idea: (s, c) =>
      `The legendary NE555 timer blinks LEDs without a single line of code! Resistor R₂=${s.resK} kΩ trickles charge into capacitor C=${s.capUf} µF; flipping Output ON/OFF cleanly every ${f(c.period, 2)} s (${f(c.freq, 2)} Hz) between ⅓ and ⅔ voltage thresholds!`,
    goal: G(
      'Tune a crisp 1.0–1.5 Hz heartbeat LED blink rate.',
      ['Balance resistor R₂ and capacitor C so 1.44 ÷ ((10k+2R₂)C) ≈ 1.0–1.5 Hz.', 'Press Power 555 circuit.'],
      ['Try R₂ = 40 kΩ (10k+80k=90k) and C = 10 µF → 1.44 / 0.90 = 1.6 Hz, or R₂=50 kΩ, C=10 µF → 1.31 Hz!'],
      (_s, c) => c.freq >= 1.0 && c.freq <= 1.5,
      (_s, c) => `Blink rate is ${f(c.freq, 2)} Hz. Try R₂ = 50 kΩ and C = 10 µF for ~1.31 Hz!`
    ),
    predict: Q(
      'Doubling capacitor C from 20 µF to 40 µF makes the 555 LED blink…',
      ['Half as fast (twice as long to fill the bigger charge bucket)', 'Twice as fast', 'Stay solid'],
      0,
      'Larger C stores twice the charge at the same current.'
    ),
    quiz: [
      Q('Between which voltage fractions does a 555 timer capacitor bounce back and forth?', ['1/3 Vcc and 2/3 Vcc (matched by internal resistor dividers!)', '0 V and 100 V', '1/10 Vcc and 9/10 Vcc'], 0, 'Three equal 5 kΩ resistors inside give it the name "555"!'),
      Q('Does a simple 555 blinker need software code uploaded via USB?', ['No — pure analog resistors and capacitors set the clock hardware!', 'Yes, Python code', 'Requires Wi-Fi'], 0, 'Over 1 billion 555 chips are still made every year!'),
    ],
    draw(x, s, c, k) {
      const cyc = k.t0 == null ? 0.45 : (k.runClock * c.freq) % 1;
      const ledOn = cyc < 0.58;
      // Capacitor voltage triangle bouncing between 1/3 and 2/3 Vcc
      const vFrac = ledOn ? 1 / 3 + (cyc / 0.58) * (1 / 3) : 2 / 3 - ((cyc - 0.58) / 0.42) * (1 / 3);

      drawInstrumentCard(x, k, 28, 44, 290, 250, ledOn ? k.am : k.ln);
      T(x, 'NE555 Chip & Glowing LED', 173, 68, k.ink, 14, 'center', 'bold ');
      // 8-pin DIP IC chip
      x.fillStyle = '#1e293b';
      x.fillRect(102, 128, 86, 108);
      T(x, 'NE555', 145, 188, '#f8fafc', 15, 'center', 'bold ');
      for (let i = 0; i < 4; i++) {
        x.fillStyle = '#94a3b8';
        x.fillRect(92, 140 + i * 24, 10, 10);
        x.fillRect(188, 140 + i * 24, 10, 10);
      }

      // LED dome
      x.fillStyle = ledOn ? '#ef4444' : '#cbd5e1';
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.beginPath();
      x.arc(258, 178, 24, 0, 2 * P);
      x.fill();
      x.stroke();
      if (ledOn) {
        x.strokeStyle = 'rgba(239, 68, 68, 0.45)';
        x.lineWidth = 6;
        x.beginPath();
        x.arc(258, 178, 32, 0, 2 * P);
        x.stroke();
      }
      T(x, ledOn ? 'LED ON' : 'LED OFF', 258, 224, ledOn ? k.no : k.mu, 12.5, 'center', 'bold ');

      // Right card: Capacitor bucket meter bouncing between 1/3 Vcc & 2/3 Vcc
      drawInstrumentCard(x, k, 336, 44, 274, 250, k.ac);
      T(x, 'Capacitor Charge Bucket', 473, 68, k.ink, 14, 'center', 'bold ');
      x.fillStyle = k.gr;
      x.fillRect(390, 96, 68, 168);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(390, 96, 68, 168);
      const fillH = vFrac * 164;
      x.fillStyle = ledOn ? k.ok : k.am;
      x.fillRect(392, 262 - fillH, 64, fillH);

      // 2/3 and 1/3 threshold lines
      [2 / 3, 1 / 3].forEach((fLine, idx) => {
        const ly = 264 - fLine * 168;
        x.strokeStyle = k.no;
        x.setLineDash([4, 3]);
        x.beginPath();
        x.moveTo(376, ly);
        x.lineTo(476, ly);
        x.stroke();
        x.setLineDash([]);
        T(x, idx === 0 ? '2/3 Vcc' : '1/3 Vcc', 482, ly + 4, k.no, 11, 'left', 'bold ');
      });

      T(x, `${f(c.freq, 2)} Hz`, 534, 118, k.ac, 20, 'center', 'bold ');
      T(x, `R₂=${s.resK}k · C=${s.capUf}µF`, 534, 240, k.mu, 11.5, 'center', 'bold ');
      captionBanner(x, k, '555 flips LED ON/OFF automatically every time capacitor C bounces between 1/3 and 2/3 Vcc!', 312);
    },
  },

  {
    id: 'stepper_motor',
    topic: 'Electronics & Microcontrollers',
    lvl: 'Beginner',
    name: 'Stepper motor digital precision',
    blurb: 'Send crisp digital pulses into electromagnetic coils to rotate a 3D printer axis to an exact angle without encoders!',
    btn: 'Send step pulses',
    dur: 3,
    snd: { w: 'square', a: 320, b: 560, d: 1.5, n: [440] },
    vars: [
      ['stepDeg', 'Step angle per pulse', 15, 45, 15, 30, '°'],
      ['pulses', 'Digital pulses sent', 1, 12, 1, 6, 'steps'],
    ],
    calc: (s) => {
      const targetDeg = s.stepDeg * s.pulses;
      const revPct = (targetDeg / 360) * 100;
      return { targetDeg, revPct };
    },
    formula: (s, c) => `${s.pulses} pulses × ${s.stepDeg}°/step = ${c.targetDeg}° (${f(c.revPct, 0)}% of 1 turn)`,
    main: (c) => ['Rotor angle', c.targetDeg, '°'],
    read: (c) => [
      ['Final rotor position', `${c.targetDeg}°`],
      ['Revolutions turned', f(c.targetDeg / 360, 2)],
    ],
    idea: (s, c) =>
      `Unlike regular motors that spin freely, a stepper motor locks cleanly tooth-by-tooth as microcontroller pulses energize Coil A→B→C→D! Sending ${s.pulses} pulses at ${s.stepDeg}°/step stops dead-on ${c.targetDeg}°—making 3D printers & CNC arms ultra-accurate!`,
    goal: G(
      'Rotate the CNC rotor precisely halfway around to 180°.',
      ['Pick a step angle and pulse count whose product equals 180°.', 'Press Send step pulses.'],
      ['Try 30° × 6 pulses, 45° × 4 pulses, or 15° × 12 pulses.'],
      (_s, c) => c.targetDeg === 180,
      (_s, c) => `Rotor stopped at ${c.targetDeg}°. Adjust steps × step angle to land cleanly on 180°.`
    ),
    predict: Q(
      'Why do 3D printers use STEPPER motors instead of ordinary toy DC motors?',
      ['Each digital electrical pulse steps an exact fixed angle, guaranteeing precise position', 'Steppers weigh zero grams', 'They glow underwater'],
      0,
      'Counting pulses tracks X/Y/Z nozzle millimeter position!'
    ),
    quiz: [
      Q('A standard 1.8°-per-step 3D printer motor needs how many pulses for one full 360° turn?', ['200 pulses (360 ÷ 1.8)', '10 pulses', '1,000 pulses'], 0, '200 steps × 1.8° = 360°.'),
      Q('When pulses pause on a powered stepper motor, the energized coils…', ['Actively lock and hold the shaft firmly in place', 'Spin backwards', 'Turn into resistors only'], 0, 'Strong holding torque keeps print layers aligned.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const curPulse = Math.min(s.pulses, Math.floor(p * s.pulses + 0.001));
      const curDeg = curPulse * s.stepDeg;
      const activeCoil = curPulse % 4;

      drawInstrumentCard(x, k, 28, 44, 340, 250, k.ac);
      const cx = 198;
      const cy = 170;
      const coils = ['A', 'B', 'C', 'D'];
      coils.forEach((lbl, i) => {
        const ang = -P / 2 + (i * P) / 2;
        const bx = cx + Math.cos(ang) * 86;
        const by = cy + Math.sin(ang) * 86;
        const lit = activeCoil === i;
        x.fillStyle = lit ? k.am : k.gr;
        x.strokeStyle = k.ink;
        x.lineWidth = 2;
        x.beginPath();
        x.arc(bx, by, 19, 0, 2 * P);
        x.fill();
        x.stroke();
        T(x, lbl, bx, by + 5, lit ? '#fff' : k.ink, 13, 'center', 'bold ');
      });

      // Rotor & pointer arrow
      x.fillStyle = '#e2e8f0';
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.arc(cx, cy, 48, 0, 2 * P);
      x.fill();
      x.stroke();
      const rotRad = -P / 2 + (curDeg * P) / 180;
      arrow(x, cx, cy, cx + Math.cos(rotRad) * 44, cy + Math.sin(rotRad) * 44, k.ac, 4);
      T(x, `${curDeg}°`, cx, cy + 5, k.ink, 14, 'center', 'bold ');

      drawInstrumentCard(x, k, 386, 44, 224, 250, c.targetDeg === 180 ? k.ok : k.ln);
      T(x, 'Digital Step Counter', 498, 72, k.ink, 14, 'center', 'bold ');
      T(x, `${curPulse} / ${s.pulses}`, 498, 128, k.ac, 28, 'center', 'bold ');
      T(x, 'pulses stepped', 498, 150, k.mu, 12, 'center', 'bold ');
      T(x, `${s.stepDeg}° per pulse`, 498, 186, k.ink, 13, 'center', 'bold ');
      T(x, `Target: ${c.targetDeg}°`, 498, 222, c.targetDeg === 180 ? k.ok : k.am, 18, 'center', 'bold ');
      captionBanner(x, k, `Sequentially firing coils A→B→C→D locks the shaft cleanly at ${c.targetDeg}°!`, 312);
    },
  },

  {
    id: 'hbridge_motor',
    topic: 'Electronics & Microcontrollers',
    lvl: 'Beginner',
    name: 'H-Bridge forward & reverse switches',
    blurb: 'Close diagonal switch pairs inside a 4-transistor H-Bridge to flip battery current and spin a robot wheel backwards!',
    btn: 'Switch H-bridge',
    dur: 3,
    snd: { w: 'triangle', a: 200, b: 360, d: 1.5, n: [330] },
    vars: [['mode', 'Bridge state (−1=Rev, 0=Brake, +1=Fwd)', -1, 1, 1, 1, '']],
    calc: (s) => {
      const label = s.mode === 1 ? 'Forward (+12 V → Motor)' : s.mode === -1 ? 'Reverse (−12 V ← Motor)' : 'Dynamic Brake (0 V)';
      return { dir: s.mode, label };
    },
    formula: (_s, c) =>
      c.dir === 1 ? 'S1 + S4 Closed → Current L→R (Clockwise ✓)' : c.dir === -1 ? 'S2 + S3 Closed → Current R→L (Counter-Clockwise ✓)' : 'Bottom S3 + S4 Closed → Motor Coasts/Brakes',
    main: (c) => ['Wheel spin', c.dir * 12, 'V'],
    read: (c) => [
      ['Switch pair', c.dir === 1 ? 'S1 (top-L) + S4 (bot-R)' : c.dir === -1 ? 'S2 (top-R) + S3 (bot-L)' : 'Brake / Off'],
      ['Motor action', c.label],
    ],
    idea: (_s, c) =>
      `Microcontrollers output tiny signals and can’t physically flip battery wires. An H-Bridge puts 4 electronic switches in an "H" shape around the motor—closing diagonal pairs (S1+S4 vs S2+S3) reverses current instantly (${c.label})!`,
    goal: G(
      'Reverse the robot wheel direction (−12 V) using diagonal switches S2 + S3.',
      ['Select Reverse (−1).', 'Press Switch H-bridge.'],
      ['Slide Bridge state to −1.'],
      (s) => s.mode === -1,
      () => 'Slide Bridge state to −1 (Reverse) to flip diagonal switches S2 + S3.'
    ),
    predict: Q(
      'In an H-Bridge, what disaster happens if you turn ON BOTH top and bottom switches on the SAME side (S1 + S3)?',
      ['Direct short-circuit from +12V straight to Ground — frying the transistors!', 'Double motor speed', 'Battery charges faster'],
      0,
      'Always close diagonal pairs (S1+S4 or S2+S3), never vertical shoot-through!'
    ),
    quiz: [
      Q('Where does the name "H-Bridge" come from?', ['The circuit diagram looks like the capital letter H with the motor as the crossbar', 'Named after Hydrogen', 'High voltage only'], 0, 'Four vertical legs around one central crossbar load.'),
      Q('How do speed controllers make an H-Bridge spin a wheel at 50% speed instead of 100%?', ['Rapidly pulsing the switches ON/OFF via PWM (Pulse Width Modulation)', 'Cooling the wires', 'Using thinner copper'], 0, 'Fast PWM pulses control average motor voltage smoothly.'),
    ],
    draw(x, s, c, k) {
      drawInstrumentCard(x, k, 28, 44, 380, 250, s.mode === 0 ? k.ln : s.mode > 0 ? k.ok : k.ac);
      T(x, '+12V Supply Rail', 218, 66, k.no, 12, 'center', 'bold ');
      T(x, 'GND (0V)', 218, 280, k.ink, 12, 'center', 'bold ');

      // H-shape copper rails
      x.strokeStyle = k.ln;
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(120, 78);
      x.lineTo(316, 78);
      x.moveTo(120, 78);
      x.lineTo(120, 260);
      x.moveTo(316, 78);
      x.lineTo(316, 260);
      x.moveTo(120, 260);
      x.lineTo(316, 260);
      x.moveTo(120, 168);
      x.lineTo(316, 168);
      x.stroke();

      // 4 Switches S1..S4
      const sw = [
        { lbl: 'S1', x: 120, y: 118, on: s.mode === 1 },
        { lbl: 'S2', x: 316, y: 118, on: s.mode === -1 },
        { lbl: 'S3', x: 120, y: 218, on: s.mode === -1 },
        { lbl: 'S4', x: 316, y: 218, on: s.mode === 1 },
      ];
      sw.forEach((b) => {
        x.fillStyle = b.on ? k.ok : k.sf;
        x.strokeStyle = b.on ? k.ok : k.ink;
        x.lineWidth = 2.5;
        x.beginPath();
        x.roundRect(b.x - 22, b.y - 16, 44, 32, 6);
        x.fill();
        x.stroke();
        T(x, `${b.lbl}${b.on ? '✓' : ''}`, b.x, b.y + 5, b.on ? '#fff' : k.mu, 12, 'center', 'bold ');
      });

      // Center motor disc
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.arc(218, 168, 28, 0, 2 * P);
      x.fill();
      x.stroke();
      T(x, 'M', 218, 174, k.ink, 18, 'center', 'bold ');

      // Animated current path dots when running forward or reverse
      if (s.mode !== 0) {
        const pts: Array<[number, number]> =
          s.mode === 1
            ? [[218, 78], [120, 78], [120, 168], [316, 168], [316, 260], [218, 260]]
            : [[218, 78], [316, 78], [316, 168], [120, 168], [120, 260], [218, 260]];
        flow(x, k.t0 == null ? 0 : k.runClock, pts, 0.85, s.mode === 1 ? k.ok : k.ac, 14, 1);
      }

      // Spinning robot wheel on right
      drawInstrumentCard(x, k, 424, 44, 186, 250, k.ln);
      T(x, 'Motor Shaft Spin', 517, 68, k.ink, 13.5, 'center', 'bold ');
      const spinAng = k.t0 == null ? s.mode * 0.6 : k.runClock * s.mode * 6;
      x.fillStyle = '#334155';
      x.beginPath();
      x.arc(517, 158, 52, 0, 2 * P);
      x.fill();
      for (let i = 0; i < 4; i++) {
        const a = spinAng + (i * P) / 2;
        x.strokeStyle = '#f8fafc';
        x.lineWidth = 4;
        x.beginPath();
        x.moveTo(517, 158);
        x.lineTo(517 + Math.cos(a) * 44, 158 + Math.sin(a) * 44);
        x.stroke();
      }
      T(x, s.mode === 1 ? 'CW Forward ↻' : s.mode === -1 ? 'CCW Reverse ↺' : 'Braked ⏹', 517, 248, s.mode === 0 ? k.mu : s.mode > 0 ? k.ok : k.ac, 14, 'center', 'bold ');
      captionBanner(x, k, c.label, 312);
    },
  },

  // =========================================================================
  // 5. 8 FRESH UNIQUE TOPICS ACROSS EXISTING SUBJECTS
  // =========================================================================
  {
    id: 'b_tree_index',
    topic: 'Computer science',
    lvl: 'Intermediate',
    name: 'Database B-Tree vs full table scan',
    blurb: 'Search 1,000,000 rows one-by-one vs hopping down a 3-level B-Tree index—see why databases answer in milliseconds!',
    btn: 'Run query benchmark',
    dur: 3,
    snd: { w: 'sine', a: 420, b: 680, d: 1.4, n: [587] },
    vars: [['rowsK', 'Database size (thousands of rows)', 10, 1000, 50, 500, 'k']],
    calc: (s) => {
      const total = s.rowsK * 1000;
      const scanReads = Math.round(total / 2);
      const btreeReads = Math.max(2, Math.ceil(Math.log(total) / Math.log(100)) + 1); // fanout 100 per disk page
      const speedup = Math.round(scanReads / btreeReads);
      return { total, scanReads, btreeReads, speedup };
    },
    formula: (_s, c) => `${fm(c.total)} rows → Full Scan ≈ ${fm(c.scanReads)} reads vs B-Tree = ${c.btreeReads} page hops (${fm(c.speedup)}× faster!)`,
    main: (c) => ['B-Tree speedup', c.speedup, '×'],
    read: (c) => [
      ['Brute-force avg reads', fm(c.scanReads)],
      ['B-Tree page hops', `${c.btreeReads} reads`],
      ['Query speedup', `${fm(c.speedup)}× faster`],
    ],
    idea: (_s, c) =>
      `Without an index, a database checks up to ${fm(c.scanReads)} records one by one! A balanced B-Tree packs ~100 sorted keys per disk page, so finding ANY user out of ${fm(c.total)} rows takes just ${c.btreeReads} page hops (${fm(c.speedup)}× faster)!`,
    goal: G(
      'Observe > 100,000× database query speedup at maximum scale (1,000,000 rows).',
      ['Scale database size up to 1,000k rows.', 'Press Run query benchmark.'],
      ['Set database size = 1,000k.'],
      (s) => s.rowsK >= 1000,
      (s, c) => `At ${s.rowsK}k rows, speedup is ${fm(c.speedup)}×. Scale up to 1,000k rows!`
    ),
    predict: Q(
      'Why do SQL databases stay fast even after growing from 1,000 to 10,000,000 users?',
      ['Wide branching B-Tree indexes grow logarithmically (only ~3–4 hops deep)', 'Hard drives spin faster for big files', 'Rows delete themselves'],
      0,
      'Fanout ~100 gives 100⁴ = 100 million keys in just 4 levels!'
    ),
    quiz: [
      Q('If B-Tree indexes are so fast, why not index EVERY single column in a huge table?', ['Each extra index slows down INSERT/UPDATE writes and uses extra disk RAM', 'Indexes only work on numbers', 'Indexes lose data'], 0, 'Read speed trades off against write maintenance cost.'),
      Q('Why do B-Trees use 100+ keys per node instead of only 2 like binary trees?', ['Solid-state/disk drives read 4 KB pages at once, so wide nodes minimize slow disk trips', 'Computers cannot count by 2', 'Binary trees require no memory'], 0, 'Wide fanout matches hardware storage blocks.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      // Left: B-Tree 3-hop path
      drawInstrumentCard(x, k, 28, 44, 290, 250, k.ok);
      T(x, `B-Tree Index (${c.btreeReads} Hops)`, 173, 68, k.ok, 14, 'center', 'bold ');
      const nodes = [
        [173, 108, 'Root Page [1..1M]'],
        [118, 174, 'Branch [300k..600k]'],
        [218, 240, `Leaf Found! ✓`],
      ] as const;
      x.strokeStyle = k.ok;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(173, 122);
      x.lineTo(118, 160);
      x.lineTo(218, 224);
      x.stroke();
      nodes.forEach(([nx, ny, lbl], i) => {
        const hit = p >= i * 0.3;
        x.fillStyle = hit ? k.ok : k.gr;
        x.beginPath();
        x.roundRect(nx - 72, ny - 16, 144, 32, 6);
        x.fill();
        T(x, lbl, nx, ny + 5, hit ? '#fff' : k.ink, 11.5, 'center', 'bold ');
      });

      // Right: Brute-force full scan progress bar crawling slowly
      drawInstrumentCard(x, k, 336, 44, 274, 250, k.no);
      T(x, 'Full Table Scan (Row-by-Row)', 473, 68, k.no, 14, 'center', 'bold ');
      x.fillStyle = k.gr;
      x.fillRect(358, 112, 230, 32);
      const crawlFrac = Math.min(0.95, (s.rowsK / 1000) * p);
      x.fillStyle = k.no;
      x.fillRect(358, 112, 230 * crawlFrac, 32);
      T(x, `${fm(Math.round(c.scanReads * p))} rows checked…`, 473, 168, k.no, 13, 'center', 'bold ');
      T(x, `${fm(c.speedup)}× Faster`, 473, 232, k.ok, 24, 'center', 'bold ');
      captionBanner(x, k, `Index jumps straight to target in ${c.btreeReads} reads instead of scanning ${fm(c.scanReads)} rows!`, 312);
    },
  },

  {
    id: 'venn_sets',
    topic: 'Mathematics',
    lvl: 'Beginner',
    name: 'Venn sets & inclusion-exclusion',
    blurb: 'Combine two overlapping groups without double-counting shared members: |A ∪ B| = |A| + |B| − |A ∩ B|!',
    btn: 'Count combined sets',
    dur: 2.5,
    snd: { w: 'sine', a: 330, b: 440, d: 1.2, n: [392] },
    vars: [
      ['setA', 'Students in Robotics |A|', 10, 40, 2, 24, ''],
      ['setB', 'Students in Music |B|', 10, 40, 2, 20, ''],
      ['both', 'Students in BOTH |A ∩ B|', 0, 16, 2, 8, ''],
    ],
    calc: (s) => {
      const overlap = Math.min(s.both, s.setA, s.setB);
      const union = s.setA + s.setB - overlap;
      return { overlap, union, onlyA: s.setA - overlap, onlyB: s.setB - overlap };
    },
    formula: (s, c) => `|A ∪ B| = ${s.setA} + ${s.setB} − ${c.overlap} = ${c.union} unique students`,
    main: (c) => ['Total unique |A∪B|', c.union, 'students'],
    read: (c) => [
      ['Robotics only', c.onlyA],
      ['Both clubs (overlap)', c.overlap],
      ['Total unique students', c.union],
    ],
    idea: (s, c) =>
      `Simply adding ${s.setA} + ${s.setB} = ${s.setA + s.setB} counts the ${c.overlap} students in BOTH clubs twice! Subtracting the intersection once removes the double-count, leaving ${c.union} unique students.`,
    goal: G(
      'Find total unique students when |A|=30, |B|=24, and |A ∩ B|=10 overlap.',
      ['Set |A|=30, |B|=24, and Both=10.', 'Press Count combined sets.'],
      ['30 + 24 − 10 = 44 students.'],
      (s, c) => s.setA === 30 && s.setB === 24 && c.overlap === 10 && c.union === 44,
      (_s, c) => `Currently total = ${c.union}. Set |A|=30, |B|=24, Both=10.`
    ),
    predict: Q(
      'If 18 kids like pizza, 12 like tacos, and 5 like BOTH, how many total kids are there?',
      ['25 (18 + 12 − 5)', '30', '35'],
      0,
      'Subtract the 5 counted twice!'
    ),
    quiz: [
      Q('Two circles in a Venn diagram do not touch at all (disjoint sets). Their intersection |A ∩ B| equals…', ['0', '100%', 'Half'], 0, 'Zero shared elements means |A ∪ B| = |A| + |B|.'),
      Q('The symbol "∪" stands for Set Union, meaning elements in…', ['A OR B (or both)', 'Neither A nor B', 'Only the outside'], 0, 'Think "U" for Unite together.'),
    ],
    draw(x, _s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      drawInstrumentCard(x, k, 28, 44, 584, 250, k.ac);
      const ax = 248;
      const bx = 392;
      const cy = 166;
      const r = 88;
      // Left circle A
      x.fillStyle = 'rgba(37, 99, 235, 0.25)';
      x.strokeStyle = k.ac;
      x.lineWidth = 3;
      x.beginPath();
      x.arc(ax, cy, r * (0.4 + 0.6 * p), 0, 2 * P);
      x.fill();
      x.stroke();
      // Right circle B
      x.fillStyle = 'rgba(217, 119, 6, 0.25)';
      x.strokeStyle = k.am;
      x.beginPath();
      x.arc(bx, cy, r * (0.4 + 0.6 * p), 0, 2 * P);
      x.fill();
      x.stroke();

      T(x, `Only A: ${c.onlyA}`, ax - 32, cy + 4, k.ac, 16, 'center', 'bold ');
      T(x, `Both: ${c.overlap}`, 320, cy + 4, k.ink, 17, 'center', 'bold ');
      T(x, `Only B: ${c.onlyB}`, bx + 32, cy + 4, k.am, 16, 'center', 'bold ');
      T(x, `Total Unique |A ∪ B| = ${c.union}`, 320, 68, k.ok, 17, 'center', 'bold ');
      captionBanner(x, k, 'Subtract the shared center once so students in BOTH clubs aren’t counted twice!', 312);
    },
  },

  {
    id: 'enzyme_inhibitor',
    topic: 'Biology',
    lvl: 'Intermediate',
    name: 'Enzyme lock-and-key inhibition',
    blurb: 'Test how medicines block target enzymes—either racing substrate into the active slot or warping its shape from the side!',
    btn: 'Mix enzyme reaction',
    dur: 3,
    snd: { w: 'triangle', a: 280, b: 440, d: 1.5, n: [392] },
    vars: [
      ['mode', 'Inhibitor (0=None, 1=Competitive, 2=Allosteric)', 0, 2, 1, 1, ''],
      ['sub', 'Substrate concentration [S]', 1, 10, 1, 4, 'mM'],
    ],
    calc: (s) => {
      // Michaelis-Menten rate
      const rate =
        s.mode === 0
          ? (100 * s.sub) / (2 + s.sub)
          : s.mode === 1
            ? (100 * s.sub) / (8 + s.sub) // higher [S] outcompetes!
            : (42 * s.sub) / (2 + s.sub); // non-competitive cuts Vmax permanently
      const rescue = s.mode === 0 ? 'Unblocked ✓' : s.mode === 1 ? 'Yes — add extra [S]' : 'No — allosteric warp';
      return { rate, pct: Math.round(rate), rescue };
    },
    formula: (s, c) => `[S]=${s.sub} mM (${s.mode === 0 ? 'Unblocked' : s.mode === 1 ? 'Competitive' : 'Allosteric'}) → Reaction rate = ${c.pct}%`,
    main: (c) => ['Reaction rate', c.pct, '%'],
    read: (c) => [
      ['Enzyme reaction speed', `${c.pct}% of max`],
      ['Can extra [S] overcome?', c.rescue],
    ],
    idea: (s, c) =>
      `Competitive drugs plug the main keyhole—so flooding with high substrate ([S]=${s.sub} mM) outcompetes them back near full speed (${c.pct}%)! Allosteric inhibitors bind elsewhere to warp the active site, capping Vmax forever!`,
    goal: G(
      'Outcompete a Competitive inhibitor (Mode = 1) by flooding substrate until reaction rate reaches ≥ 55%.',
      ['Keep Inhibitor mode = 1 (Competitive).', 'Raise substrate [S] to 10 mM.', 'Press Mix enzyme reaction.'],
      ['At [S]=10 mM, 100×10/(8+10) = 56%!'],
      (s, c) => s.mode === 1 && c.pct >= 55,
      (s, c) => `Rate is ${c.pct}% (Mode ${s.mode}). Keep Mode=1 and boost [S] to 10 mM!`
    ),
    predict: Q(
      'Can flooding lots of extra substrate restore full Vmax speed when an ALLOSTERIC (non-competitive) blocker is attached?',
      ['No — because the inhibitor binds a different side pocket and keeps the shape warped', 'Yes, always 100%', 'It turns substrates into enzymes'],
      0,
      'Non-competitive blockers don’t fight for the main active slot.'
    ),
    quiz: [
      Q('Why do many life-saving drugs use competitive enzyme inhibition?', ['They mimic the natural substrate shape closely enough to temporarily block the keyhole', 'They boil the cell', 'They change gravity'], 0, 'Lock-and-key shape precision targets specific pathways.'),
      Q('Enzymes speed up life’s chemistry by…', ['Lowering activation energy without being consumed themselves', 'Increasing cell heat to 100°C', 'Deleting DNA'], 0, 'Biological catalysts get reused thousands of times per second.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.75 : k.p;
      drawInstrumentCard(x, k, 28, 44, 584, 250, c.pct >= 55 ? k.ok : k.am);
      const ex = 230;
      const ey = 174;
      // Enzyme Pac-Man body (warps slightly in Mode 2)
      x.fillStyle = '#0ea5e9';
      x.beginPath();
      const mouth = s.mode === 2 ? 0.18 : 0.55;
      x.arc(ex, ey, 64, mouth, 2 * P - mouth);
      x.lineTo(ex, ey);
      x.closePath();
      x.fill();
      T(x, 'Enzyme', ex - 22, ey + 5, '#fff', 14, 'center', 'bold ');

      if (s.mode === 1) {
        // Competitive decoy plugging mouth
        x.fillStyle = k.no;
        x.beginPath();
        x.roundRect(ex + 22, ey - 18, 36, 36, 6);
        x.fill();
        T(x, 'Blocker', ex + 40, ey + 4, '#fff', 10, 'center', 'bold ');
      } else if (s.mode === 2) {
        // Allosteric blocker wedged into back pocket
        x.fillStyle = k.no;
        x.beginPath();
        x.arc(ex - 64, ey, 18, 0, 2 * P);
        x.fill();
        T(x, 'Allo', ex - 64, ey + 4, '#fff', 10, 'center', 'bold ');
      }

      // Substrate molecules approaching mouth proportional to [S]
      const nSub = Math.min(8, Math.ceil(s.sub * 0.8));
      for (let i = 0; i < nSub; i++) {
        const sx = 430 - p * (s.mode === 0 ? 150 : 75) + (i % 3) * 28;
        const sy = 115 + Math.floor(i / 3) * 44;
        x.fillStyle = k.ok;
        x.beginPath();
        x.arc(sx, sy, 10, 0, 2 * P);
        x.fill();
      }

      T(x, `Rate: ${c.pct}%`, 510, 128, c.pct >= 55 ? k.ok : k.no, 26, 'center', 'bold ');
      T(x, `[S] = ${s.sub} mM`, 510, 158, k.ink, 14, 'center', 'bold ');
      captionBanner(x, k, s.mode === 1 ? 'Flooding [S] crowds out competitive blockers!' : s.mode === 2 ? 'Side-bound allosteric inhibitor warps keyhole permanently!' : 'Unblocked active site binds substrates cleanly!', 312);
    },
  },

  {
    id: 'supercond_lev',
    topic: 'Electricity',
    lvl: 'Intermediate',
    name: 'Superconductor Meissner levitation',
    blurb: 'Dunk a ceramic YBCO superconductor in liquid nitrogen below 92 K—magnetic fields expel cleanly and float a magnet mid-air!',
    btn: 'Pour liquid nitrogen',
    dur: 3,
    snd: { w: 'sine', a: 360, b: 720, d: 1.5, n: [523] },
    vars: [['tempK', 'Ceramic temperature T', 60, 120, 4, 80, 'K']],
    calc: (s) => {
      const tc = 92; // YBCO critical temp
      const superc = s.tempK <= tc;
      const gapMm = superc ? Math.round(4 + ((tc - s.tempK) / 32) * 14) : 0;
      return { tc, superc, gapMm, resOhm: superc ? 0 : 12 };
    },
    formula: (s, c) => `T = ${s.tempK} K (Tc = 92 K) → ${c.superc ? `SUPERCONDUCTING! 0 Ω · Floats ${c.gapMm} mm` : 'Normal warm ceramic (12 Ω — no float)'}`,
    main: (c) => ['Levitation gap', c.gapMm, 'mm'],
    read: (c) => [
      ['Electrical resistance', `${c.resOhm} Ω`],
      ['Meissner state', c.superc ? 'Field Expelled — Floating ✓' : 'Normal (magnet rests on disc)'],
    ],
    idea: (s, c) =>
      `Below critical temperature Tc = 92 K, electrons pair into frictionless Cooper pairs with ZERO electrical resistance! Even wilder: the superconductor expels magnetic flux (Meissner Effect), locking a neodymium magnet floating ${c.gapMm} mm in mid-air (${s.tempK} K)!`,
    goal: G(
      'Cool the YBCO ceramic below 92 K to achieve 0 Ω superconductivity and ≥ 12 mm levitation.',
      ['Cool temperature to ≤ 77 K (liquid nitrogen temperature!).', 'Press Pour liquid nitrogen.'],
      ['Try T ≤ 76 K.'],
      (_s, c) => c.superc && c.gapMm >= 12,
      (s, c) => `At ${s.tempK} K, gap is ${c.gapMm} mm. Pour colder nitrogen (≤ 76 K)!`
    ),
    predict: Q(
      'Why does a cooled superconducting disc float a magnet steadily WITHOUT falling off sideways?',
      ['Flux pinning traps invisible magnetic tubes inside the ceramic like quantum rails', 'Static electricity glues it', 'Nitrogen freezes air'],
      0,
      'Quantum flux pinning locks both height and sideways stability!'
    ),
    quiz: [
      Q('Electrical resistance inside a cooled superconductor equals…', ['Exactly 0.000 Ω (currents loop forever without heating!)', '100 Ω', 'Infinite'], 0, 'MRI hospital magnets stay powered for years without batteries!'),
      Q('Liquid nitrogen boils at 77 K (−196 °C), which is…', ['Cold enough to turn YBCO (Tc = 92 K) superconducting!', 'Hotter than boiling water', 'Too warm for YBCO'], 0, '77 K < 92 K makes classroom levitation demos work cleanly!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      drawInstrumentCard(x, k, 28, 44, 584, 250, c.superc ? k.ac : k.ln);

      // Dish & YBCO black superconducting puck
      x.fillStyle = '#cbd5e1';
      x.fillRect(210, 212, 220, 46);
      x.fillStyle = '#1e293b';
      x.fillRect(245, 198, 150, 24);
      T(x, `YBCO Disc (${s.tempK} K)`, 320, 244, k.ink, 12, 'center', 'bold ');

      // Liquid nitrogen mist puffs if below 95K
      if (s.tempK < 96) {
        x.fillStyle = 'rgba(186, 230, 253, 0.7)';
        for (let i = 0; i < 6; i++) {
          x.beginPath();
          x.arc(235 + i * 34, 206 + Math.sin(i * 2 + (k.t0 ? k.runClock * 4 : 0)) * 5, 12, 0, 2 * P);
          x.fill();
        }
      }

      // Levitating magnet cube
      const lift = c.superc ? c.gapMm * 2.2 * p : 0;
      const my = 166 - lift;
      x.fillStyle = '#ef4444';
      x.fillRect(292, my, 28, 30);
      x.fillStyle = '#2563EB';
      x.fillRect(320, my, 28, 30);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(292, my, 56, 30);
      T(x, 'N   S', 320, my + 20, '#fff', 12, 'center', 'bold ');

      // Expelled field lines when superconducting
      if (c.superc) {
        x.strokeStyle = k.ac;
        x.lineWidth = 2;
        [-1, 1].forEach((side) => {
          x.beginPath();
          x.moveTo(320 + side * 12, my + 30);
          x.quadraticCurveTo(320 + side * 66, 194, 320 + side * 95, 220);
          x.stroke();
        });
      }

      T(x, c.superc ? `0 Ω · Gap ${c.gapMm} mm` : '12 Ω · No Lift', 574, 86, c.superc ? k.ok : k.mu, 18, 'right', 'bold ');
      captionBanner(x, k, c.superc ? 'Meissner Effect expels B-field lines -> magnet floats steadily!' : 'Too warm (>92 K): magnetic field leaks through and magnet sits flat.', 312);
    },
  },

  {
    id: 'piezo_spark',
    topic: 'Materials & Engineering',
    lvl: 'Beginner',
    name: 'Piezoelectric crystal spark',
    blurb: 'Squeeze a quartz crystal lattice to shift positive & negative ions apart—firing high-voltage sparks with zero battery!',
    btn: 'Strike crystal hammer',
    dur: 2.5,
    snd: { w: 'square', a: 520, b: 960, d: 0.8, n: [784] },
    vars: [['forceN', 'Hammer squeeze force', 50, 500, 50, 250, 'N']],
    calc: (s) => {
      // ~12 V per N across thin quartz/PZT piezo stack
      const volts = s.forceN * 14;
      const sparks = volts >= 3000;
      return { volts, sparks };
    },
    formula: (s, c) => `Squeeze ${s.forceN} N → Piezo voltage = ${fm(c.volts)} V ${c.sparks ? '⚡ AIR SPARK!' : '(Needs ≥3,000 V to jump gap)'}`,
    main: (c) => ['Generated spike', c.volts, 'V'],
    read: (c) => [
      ['Piezo voltage', `${fm(c.volts)} V`],
      ['1 mm air-gap spark', c.sparks ? 'YES — Jumps gap ⚡' : 'No spark yet'],
    ],
    idea: (s, c) =>
      `Inside quartz or PZT crystals, squeezing (${s.forceN} N) squashes asymmetric + and − ions into opposite ends—creating ${fm(c.volts)} V instantaneously! That’s how click barbecue lighters spark gas with zero battery—and how microphones work in reverse!`,
    goal: G(
      'Generate at least 4,200 V to ignite a crisp electric spark across the air gap.',
      ['Increase squeeze force past 300 N.', 'Press Strike crystal hammer.'],
      ['300 N × 14 V/N = 4,200 V!'],
      (_s, c) => c.volts >= 4200,
      (s, c) => `${s.forceN} N produces ${fm(c.volts)} V. Strike harder (≥ 300 N) for 4,200 V!`
    ),
    predict: Q(
      'Does a click-style kitchen gas igniter use a tiny hidden coin battery?',
      ['No — squeezing a piezo crystal generates thousands of volts directly from thumb force', 'Yes, always lithium', 'It uses solar heat'],
      0,
      'Mechanical stress converts straight into electrical potential.'
    ),
    quiz: [
      Q('Applying AC voltage BACKWARDS onto a piezo crystal makes it…', ['Vibrate rapidly — powering buzzers, quartz watches, and ultrasound scans', 'Freeze', 'Melt into lead'], 0, 'The piezoelectric effect works symmetrically both ways!'),
      Q('What happens if a crystal’s atom layout is completely symmetric like table salt?', ['Positive and negative centers never separate when squeezed — zero piezo voltage', 'Triple voltage', 'It explodes'], 0, 'Non-centrosymmetric crystal symmetry is essential.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.5 : k.p;
      const hit = k.t0 != null && p > 0.35 && p < 0.72;
      drawInstrumentCard(x, k, 28, 44, 584, 250, hit && c.sparks ? k.am : k.ln);

      // Hammer anvil + squeezed quartz crystal hexagon
      const squeeze = hit ? (s.forceN / 500) * 14 : 0;
      x.fillStyle = '#475569';
      x.fillRect(108, 76 + squeeze * 2, 108, 34);
      T(x, `🔨 ${s.forceN} N`, 162, 66 + squeeze * 2, k.ink, 13, 'center', 'bold ');

      // Piezo crystal block
      x.fillStyle = '#bae6fd';
      x.strokeStyle = k.ac;
      x.lineWidth = 3;
      x.fillRect(122, 122 + squeeze, 80, 92 - squeeze);
      x.strokeRect(122, 122 + squeeze, 80, 92 - squeeze);
      T(x, '+', 162, 144 + squeeze, k.no, 18, 'center', 'bold ');
      T(x, '−', 162, 202, k.ac, 20, 'center', 'bold ');

      // Wires to spark gap on right
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(202, 136 + squeeze);
      x.lineTo(390, 136);
      x.moveTo(202, 198);
      x.lineTo(390, 198);
      x.stroke();

      // Electrodes & electric spark arc if >= 3000V
      x.fillStyle = '#334155';
      x.fillRect(384, 128, 16, 26);
      x.fillRect(384, 182, 16, 26);
      if (c.sparks && (k.t0 == null || hit)) {
        x.strokeStyle = '#f59e0b';
        x.lineWidth = 4;
        x.beginPath();
        x.moveTo(392, 154);
        x.lineTo(384, 164);
        x.lineTo(400, 172);
        x.lineTo(392, 182);
        x.stroke();
        T(x, '⚡ SPARK!', 430, 174, k.am, 18, 'left', 'bold ');
      }
      T(x, `${fm(c.volts)} V`, 520, 108, c.sparks ? k.am : k.mu, 24, 'center', 'bold ');
      captionBanner(x, k, 'Squeezing asymmetric crystal charges opposite faces -> 3,000+ V sparks jump air with NO battery!', 312);
    },
  },

  {
    id: 'vortex_shedding',
    topic: 'Fluid Dynamics & Aerodynamics',
    lvl: 'Advanced',
    name: 'Kármán vortex street & bridge flutter',
    blurb: 'Watch wind peel alternating swirling eddies behind a cylinder—match natural frequency and resonance rocks structures!',
    btn: 'Blow wind tunnel',
    dur: 3.5,
    snd: { w: 'sine', a: 180, b: 320, d: 2, n: [262] },
    vars: [['wind', 'Wind speed past pylon', 5, 40, 5, 20, 'm/s']],
    calc: (s) => {
      // Strouhal ~ 0.2 -> f_shed = 0.2 * V / D (D=1.0 m); natural resonance = 5.0 Hz (V = 25 m/s)
      const freq = 0.2 * s.wind;
      const natural = 5.0;
      const resAmp = Math.exp(-Math.pow((freq - natural) / 1.1, 2)) * 100;
      return { freq, natural, resAmp, danger: resAmp >= 75 };
    },
    formula: (s, c) => `f_vortex = 0.2 × ${s.wind} = ${f(c.freq, 1)} Hz vs Pylon 5.0 Hz → Sway = ${f(c.resAmp, 0)}%`,
    main: (c) => ['Resonance sway', c.resAmp, '%'],
    read: (c) => [
      ['Vortex shedding rate', `${f(c.freq, 1)} Hz`],
      ['Structure natural freq', '5.0 Hz'],
      ['Vibration sway', `${f(c.resAmp, 0)}% ${c.danger ? 'RESONANCE! ⚠' : ''}`],
    ],
    idea: (s, c) =>
      `Even steady wind (${s.wind} m/s) alternates shedding left/right whirlpools at Strouhal frequency f = 0.2V/D = ${f(c.freq, 1)} Hz! When shedding matches the bridge or chimney’s 5.0 Hz rhythm, gentle wind builds catastrophic sway (${f(c.resAmp, 0)}%)—which is why tall chimneys add spiral fins!`,
    goal: G(
      'Avoid lock-in resonance by finding a safe high wind speed (≥ 35 m/s) where sway stays under 30%, OR hit exact 5.0 Hz resonance at 25 m/s.',
      ['Hit exact 5.0 Hz resonant lock-in at 25 m/s to witness maximum sway!', 'Press Blow wind tunnel.'],
      ['0.2 × 25 = 5.0 Hz matches the 5.0 Hz pylon!'],
      (_s, c) => c.resAmp >= 90,
      (_s, c) => `Sway is ${f(c.resAmp, 0)}%. Set wind to 25 m/s to hit exact 5.0 Hz lock-in!`
    ),
    predict: Q(
      'Why do tall industrial smokestacks and car radio antennas often wrap a spiral "corkscrew" fin up the outside?',
      ['To break up coordinated Kármán vortices so sideways pushes never build rhythm', 'To catch lightning better', 'Just decoration'],
      0,
      'Helical strakes scramble eddy timing along the height!'
    ),
    quiz: [
      Q('Alternating rows of clockwise and counter-clockwise eddies trailing a cylinder are called a…', ['Kármán vortex street', 'Doppler circle', 'Venturi straight'], 0, 'Theodore von Kármán analyzed the mathematical wake spacing.'),
      Q('Telephone wires humming or "singing" loudly on a windy day are vibrating from…', ['Aeolian vortex shedding matching wire tension pitch', 'Electricity shouting', 'Raindrops'], 0, 'Steady wind sheds periodic vortices at musical frequencies!'),
    ],
    draw(x, s, c, k) {
      const t = k.t0 == null ? 0.5 : k.runClock;
      drawInstrumentCard(x, k, 28, 44, 584, 250, c.danger ? k.no : k.ac);
      const px = 148;
      const py = 168 + (k.t0 == null ? 0 : Math.sin(t * c.freq * 6) * (c.resAmp * 0.16));

      // Wind streamlines entering from left
      x.strokeStyle = k.ln;
      x.lineWidth = 1.5;
      for (let i = -3; i <= 3; i++) {
        x.beginPath();
        x.moveTo(42, 168 + i * 24);
        x.lineTo(116, 168 + i * 24);
        x.stroke();
      }
      arrow(x, 48, 92, 108, 92, k.ac, 3);
      T(x, `${s.wind} m/s`, 78, 82, k.ac, 12, 'center', 'bold ');

      // Oscillating circular bridge/chimney pylon
      x.fillStyle = c.danger ? k.no : '#475569';
      x.beginPath();
      x.arc(px, py, 26, 0, 2 * P);
      x.fill();

      // Alternating Kármán vortex eddies trailing downwind
      for (let i = 0; i < 8; i++) {
        const vx = 210 + ((i * 52 + (k.t0 ? t * s.wind * 6 : 0)) % 360);
        const sign = i % 2 === 0 ? -1 : 1;
        const vy = 168 + sign * (22 + (vx - 200) * 0.05);
        x.strokeStyle = sign > 0 ? k.ac : k.am;
        x.lineWidth = 2.5;
        x.beginPath();
        x.arc(vx, vy, 14, 0, 1.65 * P);
        x.stroke();
      }

      T(x, `f = ${f(c.freq, 1)} Hz (Sway ${f(c.resAmp, 0)}%)`, 590, 74, c.danger ? k.no : k.ok, 16, 'right', 'bold ');
      captionBanner(x, k, c.danger ? 'Resonance lock-in! Alternating vortices push pylon wildly every cycle!' : 'Off-resonance: alternating eddies trail cleanly without excessive sway.', 312);
    },
  },

  {
    id: 'turing_pattern',
    topic: 'Probability, Games & AI',
    lvl: 'Advanced',
    name: 'Turing spots & stripes morphogenesis',
    blurb: 'Mix short-range activator with fast long-range inhibitor chemicals—watch uniform cells self-organize into leopard spots or zebra stripes!',
    btn: 'Grow bio pattern',
    dur: 3,
    snd: { w: 'sine', a: 280, b: 480, d: 1.5, n: [392] },
    vars: [['ratio', 'Inhibitor / Activator spread ratio', 1.5, 6.0, 0.5, 3.5, '×']],
    calc: (s) => {
      const wavelengthMm = f(s.ratio * 2.2, 1);
      const pattern = s.ratio < 2.2 ? 'Uniform bland coat' : s.ratio < 4.0 ? 'Leopard Spots' : 'Zebra Stripes';
      return { wavelengthMm, pattern };
    },
    formula: (s, c) => `Diffusion ratio ${s.ratio}× → Pattern spacing ${c.wavelengthMm} mm (${c.pattern})`,
    main: (c) => ['Pattern spacing', Number(c.wavelengthMm), 'mm'],
    read: (c) => [
      ['Emergent pattern', c.pattern],
      ['Spot/stripe spacing', `${c.wavelengthMm} mm`],
    ],
    idea: (s, c) =>
      `Alan Turing (who also broke Enigma!) discovered in 1952 how embryos grow spots, stripes, and fingerprints with NO blueprint map: an "activator" amplifies pigment locally while a ${s.ratio}× faster "inhibitor" suppresses pigment nearby, spontaneously forming ${c.pattern}!`,
    goal: G(
      'Evolve bold Zebra Stripes by raising the Inhibitor/Activator diffusion ratio ≥ 4.5×.',
      ['Make the Inhibitor diffuse at least 4.5× wider than the Activator.', 'Press Grow bio pattern.'],
      ['Slide diffusion ratio ≥ 4.5×.'],
      (s) => s.ratio >= 4.5,
      (s, c) => `Currently "${c.pattern}" at ${s.ratio}×. Raise spread ratio ≥ 4.5× for stripes!`
    ),
    predict: Q(
      'Alan Turing’s 1952 reaction-diffusion math proves animal coat patterns need…',
      ['Just two interacting chemicals diffusing at different speeds — no pixel-by-pixel DNA map!', 'A painter molecule inside fur', 'Sunlight tanning'],
      0,
      'Local activation + long-range inhibition breaks uniformity automatically!'
    ),
    quiz: [
      Q('For Turing spots or stripes to spontaneously emerge, which molecule MUST diffuse farther and faster?', ['The Inhibitor (to fence in each growing spot)', 'The Activator', 'Water only'], 0, 'Short-range self-activation + long-range inhibition!'),
      Q('Besides cheetah spots and zebra stripes, Turing patterns also guide…', ['Finger spacing, seashell stripes, and desert bush rings', 'Planetary orbits', 'Copper wires'], 0, 'Reaction-diffusion spans biology and ecology!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      drawInstrumentCard(x, k, 28, 44, 340, 250, k.ok);
      // Render cellular coat patch with progressive reaction-diffusion emergence
      x.save();
      x.beginPath();
      x.roundRect(42, 60, 312, 218, 12);
      x.clip();
      x.fillStyle = '#fef3c7';
      x.fillRect(42, 60, 312, 218);

      const cols = 10;
      const rows = 7;
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          const cx = 60 + col * 31 + (r % 2) * 14;
          const cy = 76 + r * 30;
          if (s.ratio < 2.2) continue;
          x.fillStyle = '#451a03';
          x.globalAlpha = p;
          if (s.ratio < 4.0) {
            x.beginPath();
            x.arc(cx, cy, Math.max(1.5, (8 + Math.sin(r * 3 + col) * 2) * p), 0, 2 * P);
            x.fill();
          } else {
            // Zebra stripes wavy bands
            x.fillRect(42 + col * 34, 60, Math.max(2, 15 * p), 218);
          }
        }
      }
      x.restore();

      drawInstrumentCard(x, k, 386, 44, 224, 250, k.ln);
      T(x, 'Reaction-Diffusion', 498, 72, k.ink, 14, 'center', 'bold ');
      T(x, `${s.ratio}×`, 498, 130, k.ac, 28, 'center', 'bold ');
      T(x, 'Inhibitor spread speed', 498, 152, k.mu, 11.5, 'center', 'bold ');
      T(x, c.pattern, 498, 198, k.ok, 16, 'center', 'bold ');
      T(x, `Spacing ~${c.wavelengthMm} mm`, 498, 224, k.ink, 12.5, 'center', 'bold ');
      captionBanner(x, k, 'Short-range Activator + Fast Inhibitor self-organizes uniform skin into biological patterns!', 312);
    },
  },

  {
    id: 'flame_spectra',
    topic: 'Chemistry',
    lvl: 'Beginner',
    name: 'Atomic flame test & emission spectra',
    blurb: 'Dip element salts into a hot flame and split their light through a prism to reveal each atom’s unique quantum barcode!',
    btn: 'Burn element salt',
    dur: 3,
    snd: { w: 'sine', a: 380, b: 640, d: 1.4, n: [523] },
    vars: [['elem', 'Element (0=Li, 1=Na, 2=Cu, 3=K)', 0, 3, 1, 2, '']],
    calc: (s) => {
      const elements = [
        { name: 'Lithium (Li)', flameCol: '#e11d48', flameName: 'Crimson Red', nm: 671, lines: [[671, '#e11d48'], [610, '#f97316']] },
        { name: 'Sodium (Na)', flameCol: '#f59e0b', flameName: 'Bright Yellow', nm: 589, lines: [[589, '#eab308'], [590, '#f59e0b']] },
        { name: 'Copper (Cu)', flameCol: '#10b981', flameName: 'Emerald Green', nm: 515, lines: [[515, '#10b981'], [480, '#06b6d4']] },
        { name: 'Potassium (K)', flameCol: '#a855f7', flameName: 'Violet Lilac', nm: 404, lines: [[404, '#8b5cf6'], [766, '#dc2626']] },
      ] as const;
      const el = elements[s.elem];
      return { ...el };
    },
    formula: (_s, c) => `${c.name} → Flame: ${c.flameName} (Brightest spectral line λ = ${c.nm} nm)`,
    main: (c) => ['Brightest line λ', c.nm, 'nm'],
    read: (c) => [
      ['Element tested', c.name],
      ['Flame glow', c.flameName],
      ['Atomic barcode peak', `${c.nm} nm`],
    ],
    idea: (_s, c) =>
      `Heat kicks electrons up to higher atomic energy shells. When they drop back down, they release photons of EXACT energy E=hc/λ! That is why ${c.name} glows ${c.flameName} (${c.nm} nm) in fireworks—and lets astronomers tell what distant stars are made of!`,
    goal: G(
      'Identify the vivid Emerald Green flame test produced by Copper ions (515 nm).',
      ['Pick Element = 2 (Copper).', 'Press Burn element salt.'],
      ['Element 2 = Copper (Cu) burns green!'],
      (s) => s.elem === 2,
      () => 'Select Element 2 (Copper) to reveal the emerald-green atomic spectrum.'
    ),
    predict: Q(
      'How do astronomers know what elements are burning inside stars trillions of miles away?',
      ['By matching each element’s exact spectral barcode lines in starlight', 'Flying probes inside stars', 'Guessing by star weight'],
      0,
      'Every element has a unique quantized emission/absorption fingerprint.'
    ),
    quiz: [
      Q('Fireworks shine vivid emerald green using…', ['Copper compounds', 'Table salt (Sodium)', 'Iron filings'], 0, 'Metal salts paint firework skies via quantum electron jumps.'),
      Q('Why does Sodium glow a razor-sharp 589 nm yellow rather than a continuous rainbow?', ['Electrons only jump between fixed quantized shell levels', 'Yellow light moves faster', 'Glass filters out red'], 0, 'Discrete atomic orbitals emit discrete wavelengths.'),
    ],
    draw(x, _s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      // Left: Bunsen Burner + Colored Flame
      drawInstrumentCard(x, k, 28, 44, 240, 250, c.flameCol);
      T(x, 'Bunsen Burner', 148, 68, k.ink, 14, 'center', 'bold ');
      x.fillStyle = '#475569';
      x.fillRect(132, 198, 32, 74);
      x.fillRect(108, 272, 80, 12);

      // Animated element flame plume
      const flicker = k.t0 == null ? 0 : Math.sin(k.runClock * 24) * 6;
      x.fillStyle = c.flameCol;
      x.beginPath();
      x.moveTo(122, 198);
      x.quadraticCurveTo(148 + flicker, 94, 174, 198);
      x.closePath();
      x.fill();
      T(x, c.flameName, 148, 92, c.flameCol, 14, 'center', 'bold ');

      // Right: Dark Spectrometer Emission Line Fingerprint
      drawInstrumentCard(x, k, 286, 44, 324, 250, k.ln);
      T(x, `${c.name} Atomic Barcode`, 448, 68, k.ink, 14, 'center', 'bold ');
      x.fillStyle = '#090d16';
      x.fillRect(306, 92, 284, 124);

      // Wavelength axis 400..770 nm
      c.lines.forEach(([nm, col]: readonly [number, string]) => {
        const lx = 316 + ((nm - 400) / 375) * 264;
        x.strokeStyle = col;
        x.lineWidth = 4.5 * p;
        x.beginPath();
        x.moveTo(lx, 96);
        x.lineTo(lx, 212);
        x.stroke();
        T(x, `${nm}nm`, lx, 234, col, 11, 'center', 'bold ');
      });

      T(x, '400nm (Violet)', 308, 266, '#8b5cf6', 10.5, 'left', 'bold ');
      T(x, '750nm (Red)', 588, 266, '#ef4444', 10.5, 'right', 'bold ');
      captionBanner(x, k, `Electron jumps emit exact ${c.nm} nm photons — unique barcode for ${c.name}!`, 312);
    },
  },
];
