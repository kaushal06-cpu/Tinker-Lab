import type { SimDef } from '../types/sim';
import { P, T, arrow, captionBanner, f, fm, flow, plot, stepTag } from '../utils/canvasHelpers';
import { G, Q } from '../utils/simLogic';

export const SIMS_NEW_17: SimDef[] = [
  // Mechanics (+2)
  {
    id: 'atwood_tension',
    topic: 'Mechanics',
    lvl: 'Intermediate',
    name: 'Atwood pulley machine & rope tension',
    blurb: 'Hang two unequal masses over a frictionless pulley—see how accelerating heavy weight makes rope tension LESS than m₁g!',
    btn: 'Release pulley masses',
    dur: 3.0,
    snd: { w: 'triangle', a: 180, b: 360, d: 1.0 },
    vars: [
      ['m1', 'Left mass m₁', 1, 12, 1, 6, 'kg'],
      ['m2', 'Right mass m₂', 1, 12, 1, 4, 'kg'],
    ],
    calc: (s) => {
      const g = 9.81;
      const accel = (Math.abs(s.m1 - s.m2) * g) / (s.m1 + s.m2);
      const tension = (2 * s.m1 * s.m2 * g) / (s.m1 + s.m2);
      return { accel, tension };
    },
    formula: (s, c) => `a = |${s.m1}−${s.m2}|·g / (${s.m1}+${s.m2}) = ${f(c.accel, 2)} m/s² · Tension T = ${f(c.tension, 1)} N`,
    main: (c) => ['System acceleration', c.accel, 'm/s²'],
    read: (c) => [
      ['Rope tension T', `${f(c.tension, 1)} N`],
      ['Balance state', c.accel < 0.05 ? 'Balanced Equilibrium ✓' : 'Accelerating smoothly'],
    ],
    idea: (s, c) =>
      `Why do real elevators hang counterweights on the opposite cable? An Atwood pulley fights only the DIFFERENCE (m₁ − m₂)g while accelerating BOTH masses (m₁ + m₂)! Balanced masses stall at a = 0; big imbalance speeds at ${f(c.accel, 2)} m/s²!`,
    goal: G(
      'Reach gentle acceleration between 1.5 and 2.5 m/s² using a 10 kg total load (m₁ + m₂ = 10 kg).',
      ['Set Left Mass m₁ = 6 kg and Right Mass m₂ = 4 kg (or 7 & 3? Check!).', 'Press Release pulley masses.'],
      ['(6−4)/(6+4) × 9.81 = 1.96 m/s²!'],
      (s, c) => s.m1 + s.m2 === 10 && c.accel >= 1.5 && c.accel <= 2.5,
      (s, c) => `m₁+m₂=${s.m1 + s.m2} kg, a=${f(c.accel, 2)} m/s². Try 6 kg and 4 kg!`
    ),
    predict: Q(
      'When 6 kg drops and pulls 4 kg UP over a pulley, how does rope tension T compare to the falling 6 kg block’s weight (58.9 N)?',
      ['Tension is LESS than 58.9 N (about 47.1 N), allowing gravity to win and pull 6 kg downward!', 'Greater than 58.9 N', 'Zero'],
      0,
      'If tension equaled 58.9 N, the 6 kg block could never accelerate downward!'
    ),
    quiz: [
      Q('What happens in an Atwood machine if both masses are equal (m₁ = m₂ = 5 kg)?', ['Acceleration a = 0 m/s² and rope tension equals weight m·g (49.1 N)', 'Both drop at 9.8 m/s²', 'Rope snaps'], 0, 'Equal weights pull opposite directions identically.'),
      Q('Why do skyscrapers mount a heavy counterweight behind passenger elevator cars?', ['It balances the empty cab weight so the electric motor only lifts passenger weight difference!', 'To slow down fans', 'To heat cables'], 0, 'Elevator motors save over 70% power thanks to Atwood counterweights!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0 : k.p;
      const dir = s.m1 >= s.m2 ? 1 : -1;
      const shift = dir * Math.min(48, p * p * c.accel * 10);
      const px = 320;
      const py = 96;

      // Pulley wheel
      x.fillStyle = k.gr;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.arc(px, py, 32, 0, 2 * P);
      x.fill();
      x.stroke();

      // Rope & blocks
      const y1 = 186 + shift;
      const y2 = 186 - shift;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.moveTo(px - 32, py);
      x.lineTo(px - 32, y1);
      x.moveTo(px + 32, py);
      x.lineTo(px + 32, y2);
      x.stroke();

      const s1 = 22 + s.m1 * 2.4;
      const s2 = 22 + s.m2 * 2.4;
      x.fillStyle = k.ac;
      x.fillRect(px - 32 - s1 / 2, y1, s1, s1);
      T(x, `${s.m1}kg`, px - 32, y1 + s1 / 2 + 4, '#fff', 11, 'center', 'bold ');
      x.fillStyle = k.am;
      x.fillRect(px + 32 - s2 / 2, y2, s2, s2);
      T(x, `${s.m2}kg`, px + 32, y2 + s2 / 2 + 4, '#fff', 11, 'center', 'bold ');

      stepTag(x, k, 1, `Accel = ${f(c.accel, 2)} m/s²`, 16, 16, k.ac);
      stepTag(x, k, 2, `Rope Tension = ${f(c.tension, 1)} N`, 16, 44, k.ok);
      captionBanner(x, k, `Gravity difference pulls both masses (${s.m1 + s.m2} kg) at ${f(c.accel, 2)} m/s²!`, 312, k.ac);
    },
  },

  {
    id: 'impulse_airbag',
    topic: 'Mechanics',
    lvl: 'Beginner',
    name: 'Impulse, airbags & crumple-zone crash force',
    blurb: 'Stop a 70 kg crash dummy cleanly—stretch collision duration milliseconds longer to slash deadly peak G-force!',
    btn: 'Test crash cushion',
    dur: 2.8,
    snd: { w: 'square', a: 160, b: 90, d: 0.7 },
    vars: [
      ['speedKmh', 'Impact speed', 20, 100, 10, 60, 'km/h'],
      ['stopMs', 'Airbag / crumple stop time', 10, 160, 10, 90, 'ms'],
    ],
    calc: (s) => {
      const m = 70;
      const vMs = s.speedKmh / 3.6;
      const impulse = m * vMs;
      const avgForceN = impulse / (s.stopMs / 1000);
      const gs = avgForceN / (m * 9.81);
      const safe = gs <= 25;
      return { impulse, avgForceN, gs, safe };
    },
    formula: (s, c) => `Impulse J = ${fm(c.impulse)} N·s · F_avg = J / ${s.stopMs} ms = ${fm(c.avgForceN)} N (${f(c.gs, 1)} G)`,
    main: (c) => ['Peak deceleration G', c.gs, 'G'],
    read: (c) => [
      ['Average impact force', `${fm(c.avgForceN)} N`],
      ['Occupant survival', c.safe ? 'Survivable Cushion ✓' : 'LETHAL G-FORCE SPIKE!'],
    ],
    idea: (s, c) =>
      `A crashing car MUST shed the same total momentum impulse (J = m·v = ${fm(c.impulse)} N·s) either way! Crumple zones and soft airbags stretch stopping time from a skull-crushing 10 ms steel thud to 100+ ms—slashing peak force 10× down to ${f(c.gs, 1)} G!`,
    goal: G(
      'Survive an 80 km/h highway collision under 20 G using long crumple + airbag stopping time.',
      ['Set Impact Speed = 80 km/h.', 'Stretch Airbag / Crumple Time ≥ 120 ms.', 'Press Test crash cushion.'],
      ['Stretching stop time past 120 ms keeps deceleration below 19 G!'],
      (s, c) => s.speedKmh >= 80 && c.gs <= 20,
      (s, c) => `Speed=${s.speedKmh} km/h, Peak=${f(c.gs, 1)} G. Raise stop time ≥ 120 ms at 80 km/h!`
    ),
    predict: Q(
      'Why are modern car front hoods built to CRUMPLE softly like an accordion instead of staying rigid solid steel?',
      ['Crumpling doubles or triples collision stopping time Δt, slashing average force F = Δp / Δt on passengers', 'Soft metal weighs zero', 'To bend headlights'],
      0,
      'Impulse F·Δt = Δp: lengthening Δt saves lives!'
    ),
    quiz: [
      Q('Stretching a crash stop from 20 ms to 100 ms (5× longer) at the same speed cuts impact force by…', ['5× (one-fifth the force!)', '25×', 'No change'], 0, 'Force is inversely proportional to stopping duration Δt.'),
      Q('Why does dropping an egg onto thick foam leave it unbroken while concrete shatters it?', ['Foam extends deceleration distance and time so peak shell force stays below cracking limit', 'Concrete pulls stronger gravity', 'Foam softens eggshells'], 0, 'Same impulse spread over 10× more milliseconds!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.5 : k.p;
      const carX = 80 + p * 280;
      const stopWallX = 430;
      // Crash wall + airbag cushion
      const bagW = Math.min(90, s.stopMs * 0.55);
      x.fillStyle = c.safe ? k.ok + '55' : k.no + '44';
      x.strokeStyle = c.safe ? k.ok : k.no;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(stopWallX - bagW, 134, bagW, 96, 14);
      x.fill();
      x.stroke();
      x.fillStyle = k.ink;
      x.fillRect(stopWallX, 110, 26, 138);

      // Test sled
      const cx = Math.min(stopWallX - bagW - 76, carX);
      x.fillStyle = k.ac;
      x.beginPath();
      x.roundRect(cx, 154, 76, 48, 8);
      x.fill();
      T(x, `${s.speedKmh} km/h`, cx + 38, 183, '#fff', 11, 'center', 'bold ');

      // G-meter bar right
      T(x, `${f(c.gs, 1)} G`, 530, 178, c.safe ? k.ok : k.no, 24, 'center', 'bold ');
      T(x, c.safe ? 'Safe ✓' : 'Danger!', 530, 202, c.safe ? k.ok : k.no, 12, 'center', 'bold ');

      stepTag(x, k, 1, `Stop Time = ${s.stopMs} ms`, 16, 16, k.ac);
      stepTag(x, k, 2, `Impact = ${f(c.gs, 1)} G`, 16, 44, c.safe ? k.ok : k.no);
      captionBanner(x, k, c.safe ? `${s.stopMs} ms cushion stretches impulse safely to ${f(c.gs, 1)} G!` : `Too abrupt (${s.stopMs} ms) — crushing ${f(c.gs, 1)} G shock!`, 312, c.safe ? k.ok : k.no);
    },
  },

  // Electricity (+2)
  {
    id: 'maxwell_railgun',
    topic: 'Electricity',
    lvl: 'Intermediate',
    name: 'Electromagnetic railgun Lorentz launcher',
    blurb: 'Surge kilo-amps through twin copper rails—watch the induced magnetic field sling a metal projectile purely with F = I·L·B!',
    btn: 'Fire railgun pulse',
    dur: 2.6,
    snd: { w: 'sawtooth', a: 220, b: 960, d: 0.9 },
    vars: [
      ['currKa', 'Rail pulse current I', 20, 200, 20, 100, 'kA'],
      ['lenM', 'Barrel track length', 1, 5, 0.5, 2.5, 'm'],
    ],
    calc: (s) => {
      // Force scales roughly with I^2 * 0.5e-6 N/A^2 (L' ~ 0.5 uH/m)
      const amps = s.currKa * 1000;
      const forceN = 0.5 * 5e-7 * amps * amps;
      const massKg = 0.5;
      const exitV = Math.sqrt((2 * forceN * s.lenM) / massKg);
      return { forceN, exitV };
    },
    formula: (s, c) => `Lorentz Push F = ½L′I² = ${fm(c.forceN)} N → Exit Speed = ${fm(c.exitV)} m/s`,
    main: (c) => ['Muzzle launch speed', c.exitV, 'm/s'],
    read: (c) => [
      ['Magnetic push force', `${fm(c.forceN)} N`],
      ['Mach number (~343 m/s)', `Mach ${f(c.exitV / 343, 1)}`],
    ],
    idea: (s, c) =>
      `Zero gunpowder! Current flows down Rail A, across the sliding armature, and back Rail B—creating a fierce magnetic field between rails that shoves the armature forward via F = I×B (proportional to I²)! At ${s.currKa} kA over ${s.lenM} m, launch speed blasts past ${fm(c.exitV)} m/s!`,
    goal: G(
      'Launch a 0.5 kg test projectile past Mach 1.5 (> 515 m/s) purely using electromagnetic force.',
      ['Pulse Rail Current I ≥ 160 kA.', 'Extend Barrel Length ≥ 3.5 m.', 'Press Fire railgun pulse.'],
      ['F scales as I², so doubling current quadruples acceleration!'],
      (s, c) => c.exitV >= 515,
      (s, c) => `Exit speed = ${fm(c.exitV)} m/s. Boost current ≥ 160 kA and barrel ≥ 3.5 m!`
    ),
    predict: Q(
      'How does doubling railgun current I change the Lorentz launch force pushing the projectile?',
      ['Force quadruples (4×, because stronger current strengthens BOTH the bar current and the rail magnetic field)', 'Force doubles', 'Force stays equal'],
      0,
      'Self-field F = ½L′I² scales with current squared!'
    ),
    quiz: [
      Q('Why doesn’t a railgun require explosive chemical gunpowder?', ['Lorentz magnetic force F = I·L×B directly converts capacitor electrical energy into kinetic speed', 'Gravity pulls forward', 'Air explodes inside'], 0, 'This lets payloads accelerate smoothly past chemical gas-expansion speed limits.'),
      Q('Which right-hand physics law determines the direction the armature accelerates along the rails?', ['Lorentz Force Right-Hand Rule (I × B)', 'Snell’s Law', 'Boyle’s Law'], 0, 'Current crossing perpendicular magnetic flux pushes straight out the muzzle.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.1 : k.p;
      // Twin copper rails
      const railW = 140 + s.lenM * 74;
      x.fillStyle = '#d97706';
      x.fillRect(74, 134, railW, 12);
      x.fillRect(74, 204, railW, 12);

      // Sliding armature projectile
      const ax = 96 + p * (railW - 30);
      x.fillStyle = k.ac;
      x.fillRect(ax - 8, 146, 18, 58);
      if (k.t0 != null) {
        arrow(x, ax + 14, 175, ax + 54, 175, k.no, 3.5);
      }

      stepTag(x, k, 1, `I = ${s.currKa} kA · Force ${fm(c.forceN)} N`, 16, 16, k.am);
      stepTag(x, k, 2, `Exit = ${fm(c.exitV)} m/s (Mach ${f(c.exitV / 343, 1)})`, 16, 44, c.exitV >= 515 ? k.ok : k.ac);
      captionBanner(x, k, `Lorentz force F=½L′I² accelerates projectile down ${s.lenM} m rails to ${fm(c.exitV)} m/s!`, 312, k.ac);
    },
  },

  {
    id: 'supercap_pulse',
    topic: 'Electricity',
    lvl: 'Beginner',
    name: 'Supercapacitor energy ½CV² & fast dump',
    blurb: 'Store regenerative subway braking inside Farad supercapacitors—see why doubling voltage quadruples stored Joules!',
    btn: 'Charge & discharge',
    dur: 2.8,
    snd: { w: 'sine', a: 260, b: 680, d: 1.0 },
    vars: [
      ['capF', 'Capacitance C', 10, 200, 10, 60, 'F'],
      ['volt', 'Charge voltage V', 2, 16, 2, 8, 'V'],
    ],
    calc: (s) => {
      const joules = 0.5 * s.capF * s.volt * s.volt;
      const ledSec = joules / 5; // 5W high-power lamp
      return { joules, ledSec };
    },
    formula: (s, c) => `Energy E = ½·C·V² = 0.5 × ${s.capF} F × ${s.volt}² = ${fm(c.joules)} J`,
    main: (c) => ['Stored electrostatic energy', c.joules, 'J'],
    read: (c) => [
      ['5 W spotlight runtime', `${f(c.ledSec, 1)} s`],
      ['Cycle lifespan', '1,000,000+ rapid cycles ✓'],
    ],
    idea: (s, c) =>
      `Batteries store huge energy slowly via chemistry; supercapacitors store pure electric charge on giant porous carbon surfaces in SECONDS! Because E = ½CV², doubling voltage from 6 V to 12 V multiplies stored energy 4× to ${fm(c.joules)} J!`,
    goal: G(
      'Bank at least 10,000 Joules inside a 100 F module to power a 5 W beacon for 2,000+ seconds.',
      ['Set Capacitance C = 100 F.', 'Charge Voltage V ≥ 15 V (16 V max!).', 'Press Charge & discharge.'],
      ['0.5 × 100 × 16² = 12,800 J!'],
      (s, c) => c.joules >= 10000,
      (s, c) => `Stored = ${fm(c.joules)} J. Raise Capacitance ≥ 100 F and Voltage ≥ 15 V!`
    ),
    predict: Q(
      'If you charge the same supercapacitor to 2× higher voltage (e.g., 5 V → 10 V), stored energy ½CV² becomes…',
      ['4× larger (quadruples!)', '2× larger', 'Half as large'],
      0,
      'Energy scales with Voltage SQUARED!'
    ),
    quiz: [
      Q('Why do city electric buses and trams often pair supercapacitors with roof chargers?', ['Supercapacitors absorb 15-second braking bursts and top-up at every bus stop for 1,000,000+ cycles without wearing out', 'They weigh more than lead', 'They burn hydrogen'], 0, 'Electrostatic ion adsorption has almost zero chemical degradation!'),
      Q('In E = ½CV², what happens if you wire two identical capacitors in PARALLEL (doubling C at the same V)?', ['Stored energy doubles cleanly (2×)', 'Energy drops to zero', 'Voltage doubles'], 0, 'Total capacitance adds directly in parallel: C_total = C₁ + C₂.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.8 : k.p;
      // Capacitor parallel plates visual
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(74, 96, 220, 160, 10);
      x.fill();
      x.stroke();

      x.fillStyle = k.ac;
      x.fillRect(130, 114, 16, 124);
      x.fillStyle = k.no;
      x.fillRect(222, 114, 16, 124);
      // Electric field lines
      x.strokeStyle = k.am;
      x.lineWidth = 2;
      for (let i = 0; i < Math.round((s.volt / 16) * 7) + 1; i++) {
        const fy = 124 + i * 16;
        if (fy < 236) {
          x.beginPath();
          x.moveTo(148, fy);
          x.lineTo(148 + 70 * p, fy);
          x.stroke();
        }
      }
      T(x, `${s.capF} F · ${s.volt} V`, 184, 276, k.ink, 12.5, 'center', 'bold ');

      // Stored energy readout right
      x.fillStyle = k.sf;
      x.strokeStyle = c.joules >= 10000 ? k.ok : k.ln;
      x.beginPath();
      x.roundRect(344, 102, 236, 148, 12);
      x.fill();
      x.stroke();
      T(x, 'Stored ½CV²', 462, 134, k.mu, 12, 'center', 'bold ');
      T(x, `${fm(c.joules)} J`, 462, 182, k.ok, 28, 'center', 'bold ');
      T(x, `5W Lamp: ${f(c.ledSec, 0)} s`, 462, 220, k.ac, 12, 'center', 'bold ');

      stepTag(x, k, 1, `E = ½·${s.capF}·${s.volt}²`, 16, 16, k.ac);
      stepTag(x, k, 2, `${fm(c.joules)} Joules`, 16, 44, c.joules >= 10000 ? k.ok : k.am);
      captionBanner(x, k, `Voltage² scaling packs ${fm(c.joules)} J into ${s.capF} F — 1 million+ charge cycles!`, 312, k.ac);
    },
  },

  // Computer Science (+2)
  {
    id: 'dijkstra_heur_a_star',
    topic: 'Computer science',
    lvl: 'Intermediate',
    name: 'A* GPS pathfinding vs blind flood search',
    blurb: 'Steer a GPS search toward the goal pin using heuristic compass weight h(n)—cut wasted grid checks by 75%!',
    btn: 'Search shortest route',
    dur: 3.0,
    snd: { w: 'sine', a: 380, b: 760, d: 0.9 },
    vars: [
      ['heurW', 'Compass heuristic weight w', 0.0, 2.0, 0.25, 1.0, '×'],
      ['obs', 'City roadblocks', 1, 5, 1, 2, 'walls'],
    ],
    calc: (s) => {
      // w=0 is Dijkstra (explores full circle ~96 nodes); w=1.0 is optimal A* (~32 nodes); w>1.2 greedy risky!
      const nodesChecked = Math.round(Math.max(18, 96 / (1 + s.heurW * 1.9) + s.obs * 4));
      const pathLen = s.heurW <= 1.25 ? 14 + s.obs : 16 + s.obs * 2;
      const optimal = s.heurW <= 1.25;
      return { nodesChecked, pathLen, optimal };
    },
    formula: (s, c) => `Heuristic w=${s.heurW} → Checked ${c.nodesChecked} cells · Route Length = ${c.pathLen} (${c.optimal ? 'Optimal ✓' : 'Suboptimal Detour'})`,
    main: (c) => ['Grid cells explored', c.nodesChecked, 'cells'],
    read: (c) => [
      ['Found path length', `${c.pathLen} blocks`],
      ['Algorithm mode', c.optimal ? 'Optimal Shortest Guarantee ✓' : 'Greedy Fast (May Miss Shortest)'],
    ],
    idea: (s, c) =>
      `Dijkstra (w = 0) explores blindly in all directions like spilled water—checking ${c.nodesChecked} blocks! A* adds a compass estimate f(n) = g(n) + w·h(n) pointing straight toward the goal, skipping 70% of dead-end streets while STILL guaranteeing the exact shortest route when w ≤ 1.0!`,
    goal: G(
      'Run optimal A* (w = 1.00) with 2 city roadblocks to inspect ≤ 40 cells while guaranteeing shortest distance.',
      ['Set Compass Heuristic Weight w = 1.00.', 'Set City Roadblocks = 2.', 'Press Search shortest route.'],
      ['Standard A* uses exact weight w = 1.00 to stay both super fast and 100% optimal!'],
      (s, c) => s.heurW === 1.0 && c.optimal && c.nodesChecked <= 45,
      (s, c) => `w=${s.heurW}, Checked=${c.nodesChecked}. Tune heuristic weight w = 1.00!`
    ),
    predict: Q(
      'What happens to A* search when heuristic weight w is set to 0.0?',
      ['It turns directly into classic Dijkstra’s Algorithm, expanding uniformly in all directions', 'It crashes immediately', 'It skips walls illegally'],
      0,
      'f(n) = g(n) + 0·h(n) = g(n) is pure Dijkstra!'
    ),
    quiz: [
      Q('Why must an A* heuristic h(n) NEVER overestimate true remaining distance if you want a 100% optimal shortest route?', ['Overestimating can trick A* into skipping a sneaky shortcut path that turns out shorter overall', 'Computers hate decimals', 'It makes maps upside-down'], 0, 'An "admissible" heuristic stays ≤ actual remaining cost!'),
      Q('Where do billions of devices run A* / Contraction Hierarchies every day?', ['Car GPS navigation, robot warehouse rovers, and video game NPC pathfinding', 'Audio MP3 speakers', 'Thermostats'], 0, 'Directed graph search finds instant turn-by-turn routes across entire continents!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const cols = 10;
      const rows = 6;
      const cw = 36;
      const ox = 140;
      const oy = 74;
      const spreadFrac = Math.min(1, c.nodesChecked / 100);

      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          const isStart = r === 4 && col === 1;
          const isGoal = r === 1 && col === 8;
          const isWall = col === 4 && r >= 1 && r <= s.obs;
          const dist = Math.hypot(col - 1, r - 4) + (1 - s.heurW * 0.4) * Math.hypot(8 - col, 1 - r);
          const visited = !isWall && dist / 14 <= spreadFrac * p + 0.12;
          x.fillStyle = isWall
            ? k.ink
            : isStart
            ? k.ok
            : isGoal
            ? k.no
            : visited
            ? k.ac + '33'
            : k.sf;
          x.strokeStyle = k.ln;
          x.lineWidth = 1;
          x.fillRect(ox + col * cw, oy + r * cw, cw - 2, cw - 2);
          x.strokeRect(ox + col * cw, oy + r * cw, cw - 2, cw - 2);
        }
      }
      // Route trace + moving rover pulse
      const pts: Array<[number, number]> = [
        [ox + 1.5 * cw, oy + 4.5 * cw],
        [ox + 3.5 * cw, oy + 4.5 * cw],
        [ox + 5.5 * cw, oy + (s.obs + 1.5) * cw],
        [ox + 8.5 * cw, oy + 1.5 * cw],
      ];
      x.strokeStyle = k.ok;
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(...pts[0]);
      for (let i = 1; i < pts.length; i++) x.lineTo(...pts[i]);
      x.stroke();
      if (k.t0 != null) {
        const seg = Math.min(2, Math.floor(p * 3));
        const localT = p * 3 - seg;
        const rx = pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * localT;
        const ry = pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * localT;
        x.fillStyle = k.am;
        x.beginPath();
        x.arc(rx, ry, 7, 0, 2 * P);
        x.fill();
      }

      stepTag(x, k, 1, `Heuristic w = ${s.heurW}×`, 16, 16, k.ac);
      stepTag(x, k, 2, `Checked ${c.nodesChecked} cells`, 16, 44, c.optimal ? k.ok : k.am);
      captionBanner(x, k, s.heurW === 0 ? `Dijkstra (w=0) floods ${c.nodesChecked} cells blindly!` : `A* compass focuses search down to ${c.nodesChecked} cells!`, 312, k.ac);
    },
  },

  {
    id: 'huffman_bits',
    topic: 'Computer science',
    lvl: 'Intermediate',
    name: 'Huffman prefix compression tree',
    blurb: 'Assign tiny 1-bit codes to common letters like "E" and long codes to rare "Z"—squeeze text files nearly in half losslessly!',
    btn: 'Compress text stream',
    dur: 2.8,
    snd: { w: 'sine', a: 440, b: 880, d: 0.8 },
    vars: [
      ['skew', 'Letter frequency skew', 1, 5, 1, 3, 'lvl'],
      ['lenChars', 'Message length', 100, 1000, 100, 500, 'chars'],
    ],
    calc: (s) => {
      const asciiBits = s.lenChars * 8;
      // More skewed frequencies compress much tighter (from 4.2 down toward 1.8 bits/char)
      const bitsPerChar = Math.max(1.75, 4.4 - s.skew * 0.52);
      const huffBits = Math.round(s.lenChars * bitsPerChar);
      const savedPct = ((asciiBits - huffBits) / asciiBits) * 100;
      return { asciiBits, bitsPerChar, huffBits, savedPct };
    },
    formula: (s, c) => `ASCII ${fm(c.asciiBits)} bits → Huffman ${fm(c.huffBits)} bits (${f(c.bitsPerChar, 2)} bits/char · Saved ${f(c.savedPct, 0)}%)`,
    main: (c) => ['Space saved (lossless)', c.savedPct, '%'],
    read: (c) => [
      ['Compressed size', `${fm(c.huffBits)} bits`],
      ['Average bits/symbol', `${f(c.bitsPerChar, 2)} bits (vs 8 ASCII)`],
    ],
    idea: (s, c) =>
      `Standard ASCII wastes 8 full bits on EVERY letter—whether common "E" or rare "Q"! David Huffman built a bottom-up binary tree giving frequent letters 1–2 bits and rare ones 5–6 bits with zero ambiguity (prefix-free!), saving ${f(c.savedPct, 0)}% losslessly!`,
    goal: G(
      'Compress a 1,000-character skewed message down to ≤ 2.4 bits per character (≥ 70% savings!).',
      ['Raise Letter Frequency Skew to 4 or 5.', 'Set Message Length = 1,000 chars.', 'Press Compress text stream.'],
      ['Skew = 5 drops average bits/char below 1.9!'],
      (s, c) => s.lenChars >= 1000 && c.savedPct >= 70,
      (s, c) => `Saved ${f(c.savedPct, 0)}% (${f(c.bitsPerChar, 2)} b/char). Raise Skew ≥ 4 and Length = 1,000!`
    ),
    predict: Q(
      'Why must NO Huffman codeword ever start with the exact bit pattern of a shorter codeword (the "Prefix-Free" rule)?',
      ['So a decoder reading a tight stream of 0s and 1s with zero spaces knows instantaneously when each letter ends!', 'To triple file size', 'So letters sort A-Z'],
      0,
      'Prefix-free trees let bits pack side-by-side with zero delimiter gaps!'
    ),
    quiz: [
      Q('Which everyday file formats still use Huffman coding inside their compression engines?', ['ZIP, PNG images, JPEG photos, MP3 audio, and HTTP gzip web pages', 'Plain .txt only', 'Raw .bmp only'], 0, 'Almost every ZIP, image, and web page you load daily uses Huffman entropy coding!'),
      Q('If every single character A–Z appeared with IDENTICAL random probability, how effective is Huffman compression?', ['Only mild savings down to ~log₂(26) ≈ 4.7 bits/char because no character is extra frequent', 'Compresses to 1 bit', 'Deletes half the text'], 0, 'Shannon entropy is highest when all symbols are equally unpredictable!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.5 : k.p;
      // Binary prefix tree top -> leaves bottom with traveling bit pulses
      x.strokeStyle = k.ln;
      x.lineWidth = 2.5;
      const lines: Array<[number, number, number, number, string]> = [
        [320, 74, 210, 126, '0'],
        [320, 74, 430, 126, '1'],
        [430, 126, 370, 178, '0'],
        [430, 126, 490, 178, '1'],
      ];
      lines.forEach(([x1, y1, x2, y2, bit]) => {
        x.beginPath();
        x.moveTo(x1, y1);
        x.lineTo(x2, y2);
        x.stroke();
        flow(x, p, [[x1, y1], [x2, y2]], 1.4, bit === '0' ? k.ok : k.ac, 2, 1);
        T(x, bit, (x1 + x2) / 2 + (bit === '0' ? -12 : 12), (y1 + y2) / 2, k.ac, 12, 'center', 'bold ');
      });

      const nodes: Array<[number, number, string, string]> = [
        [320, 74, 'ROOT', k.ink],
        [210, 126, 'E (0)', k.ok],
        [430, 126, '•', k.mu],
        [370, 178, 'T (10)', k.ac],
        [490, 178, 'Z (11)', k.am],
      ];
      nodes.forEach(([nx, ny, lbl, col]) => {
        x.fillStyle = col;
        x.beginPath();
        x.arc(nx, ny, 15, 0, 2 * P);
        x.fill();
        T(x, lbl, nx, ny + 26, col, 11.5, 'center', 'bold ');
      });

      // Live bitstream width comparison bars
      const bw = 420;
      const compW = Math.round((c.huffBits / c.asciiBits) * bw * p + (1 - p) * bw);
      T(x, `8-bit ASCII (${fm(c.asciiBits)} b)`, 110, 224, k.mu, 11, 'left', 'bold ');
      x.fillStyle = k.ln;
      x.fillRect(110, 230, bw, 14);
      T(x, `Huffman (${fm(c.huffBits)} b)`, 110, 260, k.ok, 11, 'left', 'bold ');
      x.fillStyle = k.ok;
      x.fillRect(110, 266, compW, 14);

      stepTag(x, k, 1, `Huffman = ${f(c.bitsPerChar, 2)} bits/char`, 16, 16, k.ac);
      stepTag(x, k, 2, `Saved ${f(c.savedPct, 0)}% vs 8-bit ASCII`, 16, 44, k.ok);
      captionBanner(x, k, `Common "E" takes just 1 bit (0), squeezing ${fm(c.asciiBits)} bits down to ${fm(c.huffBits)} bits!`, 312, k.ok);
    },
  },

  // Mathematics (+2)
  {
    id: 'fourier_epicycle',
    topic: 'Mathematics',
    lvl: 'Intermediate',
    name: 'Rotating circle epicycles & pure harmonics',
    blurb: 'Chain spinning clock-hands at harmonic speeds (1×, 3×, 5×)—watch circles trace sharp square corners automatically!',
    btn: 'Spin epicycles',
    dur: 4.0,
    snd: { w: 'sine', a: 220, b: 440, d: 1.2 },
    vars: [
      ['terms', 'Spinning circles N', 1, 7, 1, 3, 'circles'],
      ['baseHz', 'Fundamental spin rate', 0.5, 2.0, 0.5, 1.0, 'Hz'],
    ],
    calc: (s) => {
      const peakHarm = 2 * s.terms - 1;
      const squareMatchPct = Math.min(99, 68 + s.terms * 4.5);
      return { peakHarm, squareMatchPct };
    },
    formula: (s, c) => `${s.terms} Odd Epicycles (up to ${c.peakHarm}× freq) → Square Fidelity = ${f(c.squareMatchPct, 1)}%`,
    main: (c) => ['Square wave match', c.squareMatchPct, '%'],
    read: (c) => [
      ['Highest harmonic term', `${c.peakHarm}f`],
      ['Shape traced', 'Step Square Wave'],
    ],
    idea: (s, c) =>
      `ANY repeating wiggle—even a sharp-cornered square wave or a drawn portrait—can be built strictly by chaining spinning circles together! Adding ${s.terms} odd harmonic arms (1, 3, 5… ${c.peakHarm}×) sculpts ${f(c.squareMatchPct, 1)}% closer to flat crisp corners!`,
    goal: G(
      'Sculpt a crisp square step wave past 95% fidelity by stacking 6 or 7 spinning epicycles.',
      ['Slide Spinning Circles N ≥ 6.', 'Press Spin epicycles to trace the step waveform live!'],
      ['More harmonic circles tighten flat tops and vertical jumps!'],
      (s, c) => c.squareMatchPct >= 95,
      (s, c) => `Match=${f(c.squareMatchPct, 1)}%. Increase Spinning Circles N to 6 or 7!`
    ),
    predict: Q(
      'As you stack infinitely many harmonic circles onto an epicycle chain, the jagged wobble near a cliff jump…',
      ['Squeezes razor-thin toward the edge (Gibbs phenomenon ~9% overshoot spike)', 'Turns into a blank straight zero line', 'Bounces backward'],
      0,
      'Fourier series converge everywhere smoothly except a tiny Gibbs overshoot right at sudden jumps!'
    ),
    quiz: [
      Q('What determines the radius of the 3rd harmonic circle (3f) compared to the fundamental (1f) in a square wave?', ['One-third the size (radius = 1/n)', 'Three times larger', 'Zero radius'], 0, '4/(n·π): higher harmonics shrink inversely with frequency n!'),
      Q('Which famous equation unifies spinning circles with sine/cosine Fourier waves?', ['Euler’s formula e^(iθ) = cos θ + i sin θ', 'F = ma', 'PV = nRT'], 0, 'Complex exponentials literally describe rotating vectors in the 2D plane!'),
    ],
    draw(x, s, c, k) {
      const phase = k.t0 == null ? 0.6 : k.runClock * s.baseHz * 2.5;
      let cx = 148;
      let cy = 174;
      for (let i = 0; i < s.terms; i++) {
        const n = 2 * i + 1;
        const r = (4 / (n * P)) * 56;
        x.strokeStyle = k.ln;
        x.lineWidth = 1.5;
        x.beginPath();
        x.arc(cx, cy, r, 0, 2 * P);
        x.stroke();
        const nx = cx + r * Math.cos(n * phase);
        const ny = cy + r * Math.sin(n * phase);
        x.strokeStyle = k.ac;
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(cx, cy);
        x.lineTo(nx, ny);
        x.stroke();
        cx = nx;
        cy = ny;
      }

      // Projected wave right
      x.strokeStyle = k.am;
      x.setLineDash([4, 3]);
      x.beginPath();
      x.moveTo(cx, cy);
      x.lineTo(280, cy);
      x.stroke();
      x.setLineDash([]);

      x.strokeStyle = k.ok;
      x.lineWidth = 2.8;
      x.beginPath();
      for (let i = 0; i <= 140; i++) {
        const px = 280 + i * 2.1;
        let wy = 174;
        for (let tIdx = 0; tIdx < s.terms; tIdx++) {
          const n = 2 * tIdx + 1;
          wy += (4 / (n * P)) * 56 * Math.sin(n * (phase - i * 0.05));
        }
        if (i === 0) x.moveTo(px, wy);
        else x.lineTo(px, wy);
      }
      x.stroke();

      stepTag(x, k, 1, `${s.terms} Circles (up to ${c.peakHarm}f)`, 16, 16, k.ac);
      stepTag(x, k, 2, `Match = ${f(c.squareMatchPct, 1)}%`, 16, 44, c.squareMatchPct >= 95 ? k.ok : k.am);
      captionBanner(x, k, `${s.terms} spinning circles trace a sharp ${f(c.squareMatchPct, 1)}% square wave!`, 312, k.ok);
    },
  },

  {
    id: 'euler_spiral_growth',
    topic: 'Mathematics',
    lvl: 'Intermediate',
    name: 'Continuous growth & Euler’s constant e',
    blurb: 'Split annual 100% interest into daily or hourly steps—watch (1 + 1/n)ⁿ hit the cosmic growth limit e = 2.71828…!',
    btn: 'Compound continuously',
    dur: 3.0,
    snd: { w: 'sine', a: 280, b: 560, d: 1.0 },
    vars: [
      ['nSteps', 'Compounding splits n/yr', 1, 365, 1, 12, 'splits'],
      ['years', 'Growth horizon t', 1, 5, 1, 1, 'yr'],
    ],
    calc: (s) => {
      const mult1 = Math.pow(1 + 1 / s.nSteps, s.nSteps);
      const total = Math.pow(1 + 1 / s.nSteps, s.nSteps * s.years);
      const exactE = Math.exp(s.years);
      const pctOfE = (total / exactE) * 100;
      return { mult1, total, exactE, pctOfE };
    },
    formula: (s, c) => `(1 + 1/${s.nSteps})^${s.nSteps} = ${f(c.mult1, 4)} (e ≈ 2.7183) · ${s.years}yr Total = ${f(c.total, 3)}×`,
    main: (c) => ['1-Year multiplier (1+1/n)ⁿ', c.mult1, '×'],
    read: (c) => [
      [`Exact e^${1} limit`, '2.71828…'],
      ['Accuracy vs continuous e', `${f(c.pctOfE, 2)}%`],
    ],
    idea: (s, c) =>
      `Jacob Bernoulli wondered: if a generous bank offered 100% yearly interest, could compounding every second give INFINITE money? No! (1 + 1/n)ⁿ hits an unbreakable ceiling at e = 2.7182818…—nature’s universal constant for smooth continuous growth!`,
    goal: G(
      'Approach Euler’s constant e within 99.8% accuracy using daily compounding (n ≥ 200 splits/yr).',
      ['Set Compounding Splits n ≥ 200.', 'Set Horizon t = 1 yr.', 'Press Compound continuously.'],
      ['(1 + 1/365)^365 = 2.7146 — within 0.14% of e = 2.7183!'],
      (s, c) => c.mult1 >= 2.712,
      (s, c) => `Current (1+1/n)ⁿ = ${f(c.mult1, 4)}. Increase splits n ≥ 200!`
    ),
    predict: Q(
      'What happens to (1 + 1/n)ⁿ as n climbs from 365 (daily) to 1,000,000,000 (nanosecond compounding)?',
      ['It converges calmly to e ≈ 2.7182818… and NEVER reaches 3!', 'It blows up to infinity', 'It drops to 1.0'],
      0,
      'Each extra split shrinks interest per step while multiplying steps—converging smoothly to e!'
    ),
    quiz: [
      Q('Why is e^x unique in all of calculus?', ['The slope (derivative) of e^x at every single point equals e^x itself!', 'It equals zero everywhere', 'Its slope is always 1'], 0, 'Growth rate equals current size—making e^x the language of compounding, radioactivity, and acoustics!'),
      Q('Between yearly (n=1, 2.00×) and monthly (n=12, 2.61×) vs daily (n=365, 2.715×), where is the BIGGEST jump?', ['Going from 1 split to 12 splits (+0.61×), while 12→365 only adds +0.10×!', 'Going from daily to hourly', 'All jumps are equal'], 0, 'Diminishing returns flatten swiftly toward the asymptotic e wall.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const pl = plot(x, k, 74, 78, 504, 194, 1, 60, 1.9, 2.8, {
        xLabel: 'Interest Splits per Year (n)',
        yLabel: '1-Year Growth (×)',
      });
      const eFn = (n: number) => Math.pow(1 + 1 / Math.max(1, n), Math.max(1, n));
      pl.area(eFn, k.ac, 0.08, 1.9);
      pl.line(eFn, k.ac);
      pl.hLine(Math.E, k.ok, 'Unbreakable Ceiling e = 2.7183');
      const curN = Math.max(1, Math.min(60, s.nSteps * p));
      pl.labelDot(curN, eFn(curN), k.am, `Now: ${f(eFn(curN), 3)}×`);

      stepTag(x, k, 1, `n = ${s.nSteps} splits/yr`, 16, 16, k.ac);
      stepTag(x, k, 2, `(1+1/n)ⁿ = ${f(c.mult1, 4)}`, 16, 44, c.mult1 >= 2.712 ? k.ok : k.am);
      captionBanner(x, k, `Splitting growth ${s.nSteps}×/yr reaches ${f(c.mult1, 4)}× — hugging ceiling e = 2.71828!`, 312, k.ac);
    },
  },

  // Chemistry (+2)
  {
    id: 'ideal_buffer_hh',
    topic: 'Chemistry',
    lvl: 'Intermediate',
    name: 'Blood pH buffer (Henderson-Hasselbalch)',
    blurb: 'Add base vs weak acid into a biological buffer—watch pH cling rock-steady near pKa = 7.4 just like human blood!',
    btn: 'Test buffer balance',
    dur: 2.8,
    snd: { w: 'sine', a: 320, b: 540, d: 0.9 },
    vars: [
      ['baseRatio', 'Base/Acid ratio [A⁻]/[HA]', 0.1, 10.0, 0.2, 1.0, 'ratio'],
      ['pka', 'Buffer pKa', 4.7, 7.4, 0.3, 7.4, 'pKa'],
    ],
    calc: (s) => {
      const ph = s.pka + Math.log10(s.baseRatio);
      const healthy = ph >= 7.35 && ph <= 7.45;
      return { ph, healthy };
    },
    formula: (s, c) => `pH = ${f(s.pka, 1)} + log₁₀(${f(s.baseRatio, 1)}) = ${f(c.ph, 2)}`,
    main: (c) => ['Solution pH', c.ph, 'pH'],
    read: (c) => [
      ['Log shift ΔpH', `${f(c.ph - (c.ph - Math.log10(1)), 2)}`],
      ['Human blood status', c.healthy ? 'Healthy Blood pH (7.35–7.45) ✓' : 'Outside 7.35–7.45 window'],
    ],
    idea: (s, c) =>
      `Why doesn’t drinking acidic lemonade swing human blood pH dangerously? Buffers pair a weak acid (HA) with its conjugate base (A⁻) so pH = pKa + log₁₀([A⁻]/[HA]). Equal parts ([A⁻]/[HA] = 1.0) give maximum buffering right at pH = pKa (${f(c.ph, 2)})!`,
    goal: G(
      'Lock a precise physiological blood buffer right inside healthy 7.35–7.45 pH.',
      ['Set Buffer pKa = 7.4 (bicarbonate/phosphate zone).', 'Set Base/Acid Ratio near 1.0.', 'Press Test buffer balance.'],
      ['log₁₀(1.0) = 0 → pH equals exact pKa = 7.40!'],
      (s, c) => c.healthy,
      (s, c) => `pH = ${f(c.ph, 2)}. Set pKa = 7.4 and Ratio near 1.0!`
    ),
    predict: Q(
      'What is the EXACT solution pH whenever a buffer contains equal concentrations of weak acid and conjugate base ([A⁻] = [HA])?',
      ['pH equals pKa cleanly (because log₁₀(1) = 0)', 'Always pH 7.0', 'Always pH 1.0'],
      0,
      'That midpoint [A⁻]=[HA] is where buffers resist added acid AND base with maximum strength!'
    ),
    quiz: [
      Q('If you boost Base/Acid ratio 10× higher ([A⁻]/[HA] = 10) from equal, by how much does pH rise?', ['By exactly +1.0 pH unit (log₁₀ 10 = 1)', 'By 10 pH units', 'Drops by 1'], 0, 'Logarithmic buffering cushions huge chemical swings into gentle ±1 pH steps!'),
      Q('Why does a buffer lose its protective resistance if pushed more than ±1 pH unit away from pKa?', ['One partner (either acid or base) gets nearly exhausted (<9%), leaving nothing to neutralize new spikes', 'Water evaporates', 'Temperature drops'], 0, 'Every buffer’s sweet spot sits inside pKa ± 1.0!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.5 : k.p;
      // Left: Buffer beaker with HA / A- sponge molecules catching falling H+ drops
      const bx = 76;
      const by = 112;
      x.fillStyle = c.healthy ? '#ecfdf5' : '#eff6ff';
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.roundRect(bx, by, 210, 152, 12);
      x.fill();
      x.stroke();

      // Conjugate Base A- & Weak Acid HA ions floating smoothly
      const nBase = Math.max(2, Math.min(10, Math.round((s.baseRatio / (1 + s.baseRatio)) * 12)));
      const nAcid = 12 - nBase;
      for (let i = 0; i < 12; i++) {
        const ix = bx + 28 + (i % 4) * 48 + Math.sin(k.runClock * 2 + i) * 5;
        const iy = by + 38 + Math.floor(i / 4) * 38 + Math.cos(k.runClock * 2 + i) * 4;
        const isBase = i < nBase;
        x.fillStyle = isBase ? k.ac : k.am;
        x.beginPath();
        x.arc(ix, iy, 13, 0, 2 * P);
        x.fill();
        T(x, isBase ? 'A⁻' : 'HA', ix, iy + 4, '#fff', 10.5, 'center', 'bold ');
      }
      // Pipette dropping acid/base ions caught by buffer
      const dropY = 74 + ((p * 2.5) % 1) * 52;
      x.fillStyle = k.no;
      x.beginPath();
      x.arc(bx + 105, dropY, 6, 0, 2 * P);
      x.fill();
      T(x, `${nAcid} HA : ${nBase} A⁻`, bx + 105, by + 170, k.ink, 11.5, 'center', 'bold ');

      // Right: Circular pH Meter dial highlighting 7.35–7.45 healthy zone
      const mx = 446;
      const my = 186;
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.arc(mx, my, 92, P, 2 * P);
      x.lineTo(mx + 92, my + 48);
      x.lineTo(mx - 92, my + 48);
      x.closePath();
      x.fill();
      x.stroke();
      // Healthy green pH arc near 7.4 (mid scale 3..11)
      const phToAng = (ph: number) => P + Math.max(0, Math.min(1, (ph - 3) / 8)) * P;
      x.strokeStyle = k.ok;
      x.lineWidth = 10;
      x.beginPath();
      x.arc(mx, my, 76, phToAng(7.2), phToAng(7.6));
      x.stroke();
      // Meter needle
      const na = phToAng(c.ph);
      x.strokeStyle = c.healthy ? k.ok : k.no;
      x.lineWidth = 3.5;
      x.beginPath();
      x.moveTo(mx, my);
      x.lineTo(mx + Math.cos(na) * 68, my + Math.sin(na) * 68);
      x.stroke();
      T(x, `pH ${f(c.ph, 2)}`, mx, my + 28, c.healthy ? k.ok : k.am, 22, 'center', 'bold ');

      stepTag(x, k, 1, `pKa = ${s.pka} · Ratio = ${s.baseRatio}`, 16, 16, k.ac);
      stepTag(x, k, 2, `pH = ${f(c.ph, 2)}`, 16, 44, c.healthy ? k.ok : k.am);
      captionBanner(x, k, `Buffer pH = ${f(c.ph, 2)} (${c.healthy ? 'Healthy physiological zone!' : 'Tune pKa=7.4 & Ratio ≈ 1.0'})`, 312, c.healthy ? k.ok : k.am);
    },
  },

  {
    id: 'arrhenius_rate',
    topic: 'Chemistry',
    lvl: 'Intermediate',
    name: 'Arrhenius activation barrier & catalyst drop',
    blurb: 'Lower a reaction’s activation hill with a catalyst or warm molecules up—watch reaction speed explode exponentially!',
    btn: 'Run chemical reaction',
    dur: 2.8,
    snd: { w: 'sine', a: 300, b: 700, d: 0.9 },
    vars: [
      ['tempK', 'Temperature T', 270, 450, 15, 300, 'K'],
      ['eaKj', 'Activation hill E_a (catalyst lowers!)', 25, 80, 5, 55, 'kJ/mol'],
    ],
    calc: (s) => {
      const R = 8.314e-3; // kJ / mol K
      const rateRel = Math.exp(-s.eaKj / (R * s.tempK) + 55 / (R * 300));
      return { rateRel };
    },
    formula: (s, c) => `Relative Reaction Speed = ${f(c.rateRel, 1)}× baseline (T=${s.tempK} K, E_a=${s.eaKj} kJ/mol)`,
    main: (c) => ['Reaction speed multiplier', c.rateRel, '×'],
    read: (c) => [
      ['Speed vs 300 K uncatalyzed', `${f(c.rateRel, 1)}× faster`],
      ['Kinetic energy barrier', 'Only collisions ≥ E_a react'],
    ],
    idea: (s, c) =>
      `Why do room-temperature hydrogen and oxygen sit together harmlessly for years, yet explode instantly with a spark or platinum catalyst? Only molecules slamming harder than Activation Energy E_a react! Raising T OR adding a catalyst to slash E_a explodes reaction speed (${f(c.rateRel, 1)}×)!`,
    goal: G(
      'Speed up the chemical reaction at least 1,000× WITHOUT heating past 330 K (use a strong catalyst!).',
      ['Keep Temperature T ≤ 330 K.', 'Drop Activation Hill E_a ≤ 35 kJ/mol using a catalyst.', 'Press Run chemical reaction.'],
      ['Enzymes & catalytic converters slash E_a so body chemistry runs fast at safe 310 K!'],
      (s, c) => s.tempK <= 330 && c.rateRel >= 1000,
      (s, c) => `Temp=${s.tempK} K, Speed=${f(c.rateRel, 1)}×. Keep T ≤ 330 K and drop E_a ≤ 35 kJ/mol!`
    ),
    predict: Q(
      'How does a biological enzyme or platinum catalytic converter speed up a reaction thousands of times WITHOUT changing overall heat ΔH?',
      ['It opens an alternate chemical pathway with a much LOWER activation energy hill E_a', 'It heats the whole room to 1,000 °C', 'It gets consumed completely'],
      0,
      'Catalysts lower the mountain pass height without altering start or finish altitudes!'
    ),
    quiz: [
      Q('What makes the Arrhenius equation k = A·e^(−E_a/RT) so sensitive to small temperature rises?', ['Raising T pushes the exponential Boltzmann tail dramatically higher past the E_a cutoff!', 'Molecules gain mass', 'Air pressure stops'], 0, 'That’s why an ~10 °C rise roughly doubles many biological & kitchen chemical rates!'),
      Q('Does a catalyst get used up permanently at the end of a reaction?', ['No — it regenerates cleanly and catalyzes millions of cycles', 'Yes, every single molecule burns away', 'Only at 0 K'], 0, 'Reusability is the hallmark of true catalysis.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.5 : k.p;
      // Reaction coordinate energy hill
      x.strokeStyle = k.ln;
      x.setLineDash([4, 4]);
      x.beginPath();
      x.moveTo(96, 220);
      x.quadraticCurveTo(300, 62, 510, 240);
      x.stroke();
      x.setLineDash([]);
      T(x, 'Uncatalyzed (80 kJ)', 300, 96, k.mu, 11, 'center', 'bold ');

      // Active hill scaled by eaKj
      const peakY = 220 - (s.eaKj / 80) * 150;
      x.strokeStyle = k.ac;
      x.lineWidth = 3.5;
      x.beginPath();
      x.moveTo(96, 220);
      x.quadraticCurveTo(300, peakY, 510, 240);
      x.stroke();

      // Reactant ball climbing
      const bx = 96 + p * 414;
      const by = (1 - p) * (1 - p) * 220 + 2 * (1 - p) * p * peakY + p * p * 240;
      x.fillStyle = k.ok;
      x.beginPath();
      x.arc(bx, by, 7, 0, 2 * P);
      x.fill();

      stepTag(x, k, 1, `E_a = ${s.eaKj} kJ/mol · T = ${s.tempK} K`, 16, 16, k.ac);
      stepTag(x, k, 2, `Rate = ${fm(c.rateRel)}× baseline`, 16, 44, c.rateRel >= 1000 ? k.ok : k.am);
      captionBanner(x, k, `Catalyst lowers barrier E_a to ${s.eaKj} kJ/mol → ${fm(c.rateRel)}× reaction rate!`, 312, k.ok);
    },
  },

  // Biology (+2)
  {
    id: 'hardy_weinberg',
    topic: 'Biology',
    lvl: 'Intermediate',
    name: 'Hardy-Weinberg allele equilibrium p²+2pq+q²',
    blurb: 'Adjust dominant gene frequency p—watch AA, Aa carriers, and aa traits stay rock-constant without evolution!',
    btn: 'Simulate next generation',
    dur: 2.8,
    snd: { w: 'sine', a: 300, b: 500, d: 0.9 },
    vars: [
      ['pFreq', 'Dominant allele freq p', 0.05, 0.95, 0.05, 0.7, 'p'],
      ['popN', 'Population size', 200, 2000, 200, 1000, 'ind'],
    ],
    calc: (s) => {
      const p = s.pFreq;
      const q = 1 - p;
      const aaDom = p * p * 100;
      const aaHet = 2 * p * q * 100;
      const aaRec = q * q * 100;
      return { q, aaDom, aaHet, aaRec };
    },
    formula: (s, c) => `p=${f(s.pFreq, 2)}, q=${f(c.q, 2)} → AA=${f(c.aaDom, 1)}% · Aa=${f(c.aaHet, 1)}% · aa=${f(c.aaRec, 1)}%`,
    main: (c) => ['Heterozygous carriers Aa', c.aaHet, '%'],
    read: (c) => [
      ['Homozygous dominant AA', `${f(c.aaDom, 1)}%`],
      ['Homozygous recessive aa', `${f(c.aaRec, 1)}%`],
    ],
    idea: (s, c) =>
      `Mendelian traits do NOT automatically wipe out rare alleles over generations! Without natural selection, mutation, or migration, allele frequencies p + q = 1 stay conserved forever in exact binomial shares: p² (AA) + 2pq (Aa carriers) + q² (aa)!`,
    goal: G(
      'Maximize hidden genetic carriers (Heterozygotes Aa = 50% of the population)!',
      ['Tune Dominant Allele Frequency p right to 0.50 (so q = 0.50).', 'Press Simulate next generation.'],
      ['2 × 0.5 × 0.5 = 0.50 (50% carriers — maximum genetic diversity)!'],
      (s, c) => c.aaHet >= 49.5,
      (s, c) => `Carriers Aa = ${f(c.aaHet, 1)}%. Balance p = 0.50 (q = 0.50)!`
    ),
    predict: Q(
      'If a rare recessive condition affects only 1% of people (q² = 0.01, so q = 0.10), roughly how many healthy PEOPLE silently carry the gene (2pq)?',
      ['18% of the entire population (18× more hidden carriers than affected individuals!)', '0.01%', '50%'],
      0,
      '2 × 0.9 × 0.1 = 0.18 (18%)! That’s why recessive genes persist quietly in populations!'
    ),
    quiz: [
      Q('When real wild animal populations VIOLATE Hardy-Weinberg ratios across decades, what does that prove to biologists?', ['Evolutionary forces (natural selection, genetic drift, migration, or non-random mating) are actively acting!', 'DNA stopped working', 'Algebra broke'], 0, 'Hardy-Weinberg serves as biology’s "null baseline" to detect evolution in action!'),
      Q('Notice that p² + 2pq + q² ALWAYS adds up to…', ['1.00 (100% of diploid individuals)', '0.50', '2.00'], 0, 'Because (p + q)² = 1² = 1!'),
    ],
    draw(x, s, c, k) {
      const pAnim = k.t0 == null ? 1 : k.p;
      const bars = [
        { lbl: 'AA (p²)', val: c.aaDom, col: k.ac },
        { lbl: 'Aa Carrier (2pq)', val: c.aaHet, col: k.ok },
        { lbl: 'aa Recessive (q²)', val: c.aaRec, col: k.am },
      ];
      bars.forEach((b, i) => {
        const bx = 92 + i * 165;
        const h = (b.val / 100) * 165 * pAnim;
        x.fillStyle = k.sf;
        x.strokeStyle = k.ln;
        x.lineWidth = 2;
        x.fillRect(bx, 86, 126, 186);
        x.strokeRect(bx, 86, 126, 186);
        x.fillStyle = b.col;
        x.fillRect(bx + 26, 252 - h, 74, h);
        T(x, b.lbl, bx + 63, 108, k.ink, 11.5, 'center', 'bold ');
        T(x, `${f(b.val, 1)}%`, bx + 63, 240 - h, b.col, 13, 'center', 'bold ');
      });

      stepTag(x, k, 1, `p=${f(s.pFreq, 2)} · q=${f(c.q, 2)}`, 16, 16, k.ac);
      stepTag(x, k, 2, `Carriers 2pq = ${f(c.aaHet, 1)}%`, 16, 44, c.aaHet >= 49.5 ? k.ok : k.am);
      captionBanner(x, k, `Equilibrium holds: ${f(c.aaDom, 1)}% AA + ${f(c.aaHet, 1)}% Aa + ${f(c.aaRec, 1)}% aa = 100%!`, 312, k.ok);
    },
  },

  {
    id: 'crispr_gene_drive',
    topic: 'Biology',
    lvl: 'Advanced',
    name: 'Gene drive inheritance & mosquito control',
    blurb: 'Compare normal 50% Mendelian inheritance against selfish 95% CRISPR gene drives sweeping wild populations in 10 generations!',
    btn: 'Run 12 generations',
    dur: 3.4,
    snd: { w: 'sine', a: 340, b: 680, d: 1.0 },
    vars: [
      ['driveEff', 'CRISPR drive copy efficiency', 50, 99, 5, 95, '%'],
      ['releasePct', 'Initial engineered release', 2, 30, 2, 10, '%'],
    ],
    calc: (s) => {
      // Simulate 12 generations: drive converts heterozygotes with probability driveEff/100
      let q = s.releasePct / 100;
      const e = (s.driveEff - 50) / 50; // 0 = Mendel (stays flat), ~1 = super-Mendelian drive
      const series = [q * 100];
      for (let g = 1; g <= 12; g++) {
        q = Math.min(1, q + e * q * (1 - q) * 0.92);
        series.push(q * 100);
      }
      const gen12Pct = series[series.length - 1];
      return { series, gen12Pct };
    },
    formula: (s, c) => `Drive Copy ${s.driveEff}% from ${s.releasePct}% start → Gen 12 Prevalence = ${f(c.gen12Pct, 1)}%`,
    main: (c) => ['Generation-12 prevalence', c.gen12Pct, '%'],
    read: (c) => [
      ['Inheritance bias', c.gen12Pct >= 90 ? 'Super-Mendelian Sweep ✓' : 'Normal Mendelian / Slow'],
      ['12-gen sweep status', c.gen12Pct >= 90 ? 'Population Converted ✓' : 'Partial / Flat Spread'],
    ],
    idea: (s, c) =>
      `Normal genes pass to 50% of offspring (staying flat at ${s.releasePct}%). A CRISPR Gene Drive carries Cas9 scissors right inside the gene—copying itself onto the partner chromosome inside embryos so ${s.driveEff}% of offspring inherit it! Even a tiny ${s.releasePct}% release sweeps to ${f(c.gen12Pct, 1)}% in 12 generations!`,
    goal: G(
      'Sweep a tiny ≤ 10% malaria-blocking gene drive to ≥ 95% of mosquitoes within 12 generations.',
      ['Keep Initial Release ≤ 10%.', 'Raise CRISPR Drive Copy Efficiency ≥ 95%.', 'Press Run 12 generations.'],
      ['At 95% copy efficiency, exponential logistic takeover clears 95% within ~10 generations!'],
      (s, c) => s.releasePct <= 10 && c.gen12Pct >= 95,
      (s, c) => `Start=${s.releasePct}%, Gen12=${f(c.gen12Pct, 1)}%. Keep start ≤ 10% and Drive ≥ 95%!`
    ),
    predict: Q(
      'Why does a standard 50% Mendelian allele released at 10% stay near 10% without evolution, while a 95% Gene Drive explodes toward 100%?',
      ['Gene drives actively rewrite the wild-type partner chromosome in germ cells, biasing inheritance from 50% up to ~95%', 'Mosquitoes live longer', 'Wind blows genes'],
      0,
      'Super-Mendelian homing spreads even from tiny starter releases—requiring strict bioethics safeguards!'
    ),
    quiz: [
      Q('How do scientists prevent laboratory gene-drive insects from accidentally altering wild ecosystems?', ['Triple containment, daisy-chain self-limiting drives, and reversal drives that overwrite the edit', 'Painting cages blue', 'Freezing air'], 0, 'Modern synthetic biology pairs gene drives with built-in molecular brakes!'),
      Q('If drive efficiency sits right at 50% (normal Mendel), starting at 10% leaves Generation-12 frequency at…', ['Still ~10% (no drive advantage!)', '100%', '0%'], 0, '50% transmission gives zero homing copy advantage.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const gen = Math.min(12, Math.round(p * 12));
      const pctNow = c.series[gen];
      const nDrive = Math.round((pctNow / 100) * 32);

      // Left: 32-insect wild population grid morphing as gene drive sweeps Gen 0 -> 12
      T(x, `Wild Mosquito Population (Gen ${gen}/12)`, 188, 86, k.ink, 12.5, 'center', 'bold ');
      for (let i = 0; i < 32; i++) {
        const col = i % 8;
        const row = Math.floor(i / 8);
        const mx = 66 + col * 35;
        const my = 114 + row * 38;
        const converted = i < nDrive;
        x.fillStyle = converted ? k.ok : k.mu + '66';
        x.beginPath();
        x.arc(mx, my, 12, 0, 2 * P);
        x.fill();
        T(x, converted ? 'D' : 'w', mx, my + 4, '#fff', 10.5, 'center', 'bold ');
      }

      // Right: Homing conversion meter + Cas9 copy badge
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(386, 98, 206, 170, 12);
      x.fill();
      x.stroke();
      T(x, `CRISPR Copy Rate: ${s.driveEff}%`, 489, 126, k.ac, 12, 'center', 'bold ');
      T(x, `${f(pctNow, 1)}%`, 489, 174, c.gen12Pct >= 90 ? k.ok : k.am, 28, 'center', 'bold ');
      T(x, 'Engineered Share', 489, 200, k.mu, 11, 'center');
      x.fillStyle = k.ln;
      x.fillRect(410, 220, 158, 18);
      x.fillStyle = c.gen12Pct >= 90 ? k.ok : k.ac;
      x.fillRect(410, 220, (pctNow / 100) * 158, 18);

      stepTag(x, k, 1, `Drive ${s.driveEff}% · Start ${s.releasePct}%`, 16, 16, k.ac);
      stepTag(x, k, 2, `Gen ${gen} = ${f(pctNow, 1)}%`, 16, 44, c.gen12Pct >= 95 ? k.ok : k.am);
      captionBanner(x, k, s.driveEff === 50 ? `At 50% (Mendel), trait stays flat at ${s.releasePct}%!` : `${s.driveEff}% homing copies itself onto partner chromosomes → ${f(c.gen12Pct, 1)}% by Gen 12!`, 312, k.ac);
    },
  },

  // Waves & Light, Earth & Space, Economics, Human Body, Music & Sound, Environment (+1 each)
  {
    id: 'prism_cauchy',
    topic: 'Waves & Light',
    lvl: 'Intermediate',
    name: 'Glass prism dispersion & rainbow fan',
    blurb: 'Shoot white sunlight into flint glass—watch short violet waves slow more and bend steeper than red waves into a full spectrum!',
    btn: 'Disperse white light',
    dur: 2.8,
    snd: { w: 'sine', a: 420, b: 840, d: 0.9 },
    vars: [
      ['apexDeg', 'Prism apex angle', 30, 75, 5, 60, '°'],
      ['glassType', 'Glass (1=Crown low, 2=Flint high)', 1, 2, 1, 2, ''],
    ],
    calc: (s) => {
      const dispBase = s.glassType === 2 ? 0.045 : 0.018;
      const spreadDeg = dispBase * s.apexDeg * 2.4;
      const redBend = (s.apexDeg * (s.glassType === 2 ? 0.62 : 0.51));
      const violetBend = redBend + spreadDeg;
      return { spreadDeg, redBend, violetBend };
    },
    formula: (s, c) => `Red bends ${f(c.redBend, 1)}° · Violet bends ${f(c.violetBend, 1)}° → Rainbow Fan = ${f(c.spreadDeg, 2)}°`,
    main: (c) => ['Spectrum angular fan', c.spreadDeg, '°'],
    read: (c) => [
      ['Glass dispersion type', c.spreadDeg > 4 ? 'High-Dispersion Flint Glass ✓' : 'Low-Dispersion Crown'],
      ['Most bent color', 'Violet (~405 nm, highest n)'],
    ],
    idea: (s, c) =>
      `Newton proved white sunlight already CONTAINS all colors! Glass slows shorter violet waves slightly more than long red waves (chromatic dispersion), splitting the outgoing beam cleanly by ${f(c.spreadDeg, 2)}°!`,
    goal: G(
      'Fan a crisp wide rainbow (> 6.0° angular spread) using steep high-dispersion Flint glass.',
      ['Pick Glass Type = 2 (Flint).', 'Set Prism Apex Angle ≥ 60°.', 'Press Disperse white light.'],
      ['High-lead Flint glass + 60–75° apex produces dazzling wide rainbows!'],
      (s, c) => c.spreadDeg >= 6.0,
      (s, c) => `Spread = ${f(c.spreadDeg, 2)}°. Choose Flint (2) & apex ≥ 60°!`
    ),
    predict: Q(
      'Which visible color bends the SHARPEST angle when passing through a glass prism?',
      ['Violet (shortest wavelength experiences highest refractive index n)', 'Red', 'Both bend identically'],
      0,
      'ROY-G-BIV: Red bends least, Violet bends most!'
    ),
    quiz: [
      Q('What happens if you place a SECOND identical prism upside-down right behind the rainbow fan?', ['It recombines the rainbow back into pure WHITE light — proving the prism didn’t dye the beam!', 'It creates X-rays', 'Light vanishes'], 0, 'Newton’s famous "Experimentum Crucis" proved white light is a blend of colors.'),
      Q('Why do water droplets in rain produce natural sky rainbows?', ['Each raindrop acts as a tiny spherical prism + mirror reflecting separated sunlight back at ~40°–42°', 'Clouds hold paint', 'Sun emits rings'], 0, 'Red exits at 42° while Violet exits at 40°!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      // Glass triangle
      const topY = 88;
      const halfBase = 48 + (s.apexDeg - 30) * 1.1;
      x.fillStyle = k.ac + '22';
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.moveTo(300, topY);
      x.lineTo(300 - halfBase, 256);
      x.lineTo(300 + halfBase, 256);
      x.closePath();
      x.fill();
      x.stroke();

      // White beam left
      x.strokeStyle = k.ink;
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(64, 198);
      x.lineTo(256, 174);
      x.stroke();

      // Rainbow rays right
      const cols = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6'];
      cols.forEach((col, i) => {
        x.strokeStyle = col;
        x.lineWidth = 3;
        const spreadY = (i / 5) * c.spreadDeg * 14 * p;
        x.beginPath();
        x.moveTo(340, 174 + i * 2);
        x.lineTo(568, 174 + spreadY + i * 3);
        x.stroke();
      });

      stepTag(x, k, 1, `Apex ${s.apexDeg}° · ${s.glassType === 2 ? 'Flint' : 'Crown'}`, 16, 16, k.ac);
      stepTag(x, k, 2, `Rainbow Fan = ${f(c.spreadDeg, 2)}°`, 16, 44, c.spreadDeg >= 6 ? k.ok : k.am);
      captionBanner(x, k, `Violet slows more in glass, fanning spectrum ${f(c.spreadDeg, 2)}° apart!`, 312, k.ac);
    },
  },

  {
    id: 'hohmann_orbit',
    topic: 'Earth & Space',
    lvl: 'Intermediate',
    name: 'Hohmann two-burn orbital transfer',
    blurb: 'Fling a Mars probe from Earth’s orbit along a fuel-saving tangent ellipse—catch the Red Planet with minimum Δv fuel!',
    btn: 'Fire Hohmann burns',
    dur: 3.6,
    snd: { w: 'sine', a: 180, b: 480, d: 1.2 },
    vars: [
      ['r2Au', 'Target orbit radius r₂', 1.2, 3.0, 0.2, 1.52, 'AU'],
      ['burnBoost', 'Perihelion kick calibration', 80, 120, 5, 100, '%'],
    ],
    calc: (s) => {
      const r1 = 1.0;
      const v1 = 29.78; // km/s Earth
      const aTrans = (r1 + s.r2Au) / 2;
      const dv1 = v1 * (Math.sqrt((2 * s.r2Au) / (r1 + s.r2Au)) - 1);
      const dv2 = v1 * Math.sqrt(r1 / s.r2Au) * (1 - Math.sqrt((2 * r1) / (r1 + s.r2Au)));
      const totalDv = dv1 + dv2;
      const days = 365.25 * 0.5 * Math.pow(aTrans, 1.5);
      const rendezvousOk = Math.abs(s.burnBoost - 100) <= 5;
      return { dv1, dv2, totalDv, days, rendezvousOk };
    },
    formula: (s, c) => `Transfer Δv = ${f(c.totalDv, 2)} km/s · One-Way Trip = ${f(c.days, 0)} days`,
    main: (c) => ['Total mission Δv', c.totalDv, 'km/s'],
    read: (c) => [
      ['Cruise duration', `${f(c.days, 0)} Earth days`],
      ['Target capture', c.rendezvousOk ? 'Exact Tangent Rendezvous ✓' : 'Missed orbit (tune 100% kick!)'],
    ],
    idea: (s, c) =>
      `Rockets don’t point straight at Mars! Walter Hohmann proved the most fuel-efficient bridge is an ellipse kissing Earth at perihelion and kissing Mars (${s.r2Au} AU) on the far side (~${f(c.days, 0)} days, using only ${f(c.totalDv, 2)} km/s Δv)!`,
    goal: G(
      'Execute an exact Mars-distance Hohmann transfer (r₂ = 1.52–1.60 AU) hitting target rendezvous.',
      ['Set Target Orbit Radius near 1.60 AU (Mars zone).', 'Calibrate Perihelion Kick right at 100%.', 'Press Fire Hohmann burns.'],
      ['Two quick engine burns—leaving Earth and matching speed at Mars—minimize rocket mass!'],
      (s, c) => s.r2Au >= 1.4 && s.r2Au <= 1.65 && c.rendezvousOk,
      (s, c) => `Target=${s.r2Au} AU, Kick=${s.burnBoost}%. Set ~1.6 AU and Kick = 100%!`
    ),
    predict: Q(
      'Why do Mars missions launch only during brief "Launch Windows" every 26 months?',
      ['To ensure Mars actually arrives at the far aphelion tip of the 259-day Hohmann ellipse right when the probe gets there!', 'Rockets freeze in even years', 'Sun blocks radio'],
      0,
      'Orbital mechanics is about meeting where Mars WILL be 8.5 months later!'
    ),
    quiz: [
      Q('At aphelion (reaching Mars’s outer orbit), why does the spacecraft need a SECOND prograde engine burn Δv₂?', ['It is coasting slower than Mars at the top of its ellipse and must speed up to match Mars’s circular orbit', 'To fall straight back to Earth', 'To stop all motion'], 0, 'Without Burn 2, the probe would fall right back down toward Earth’s orbit 9 months later!'),
      Q('How long does a minimum-energy Hohmann one-way cruise to Jupiter (~5.2 AU) take?', ['Nearly 2.7 years!', '14 days', '200 years'], 0, 'Kepler’s 3rd Law stretches semi-major axis period as a^(3/2).'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.5 : k.p;
      const cx = 320;
      const cy = 175;
      const r1Px = 42;
      const r2Px = 42 + (s.r2Au - 1) * 44;

      // Sun center
      x.fillStyle = k.am;
      x.beginPath();
      x.arc(cx, cy, 10, 0, 2 * P);
      x.fill();

      // Earth inner orbit & Target outer orbit
      x.strokeStyle = k.ac;
      x.lineWidth = 1.5;
      x.beginPath();
      x.arc(cx, cy, r1Px, 0, 2 * P);
      x.stroke();
      x.strokeStyle = k.no;
      x.beginPath();
      x.arc(cx, cy, r2Px, 0, 2 * P);
      x.stroke();

      // Hohmann semi-ellipse from left (-r1) to right (+r2 * boost/100)
      const reachR2 = r2Px * (s.burnBoost / 100);
      const eCx = cx + (reachR2 - r1Px) / 2;
      const aPx = (r1Px + reachR2) / 2;
      const bPx = Math.sqrt(r1Px * reachR2);
      x.strokeStyle = k.ok;
      x.lineWidth = 2.5;
      x.setLineDash([5, 4]);
      x.beginPath();
      x.ellipse(eCx, cy, aPx, bPx, 0, P, 2 * P);
      x.stroke();
      x.setLineDash([]);

      // Spacecraft moving along top half ellipse
      const ang = P + p * P;
      x.fillStyle = k.ink;
      x.beginPath();
      x.arc(eCx + Math.cos(ang) * aPx, cy + Math.sin(ang) * bPx, 5.5, 0, 2 * P);
      x.fill();

      stepTag(x, k, 1, `Total Δv = ${f(c.totalDv, 2)} km/s`, 16, 16, k.ac);
      stepTag(x, k, 2, `Trip = ${f(c.days, 0)} days`, 16, 44, c.rendezvousOk ? k.ok : k.no);
      captionBanner(x, k, c.rendezvousOk ? `Two tangent engine burns deliver probe smoothly to ${s.r2Au} AU in ${f(c.days, 0)} days!` : `Kick ${s.burnBoost}% misses target orbit — calibrate to 100%!`, 312, c.rendezvousOk ? k.ok : k.no);
    },
  },

  {
    id: 'nash_auction_vickrey',
    topic: 'Economics',
    lvl: 'Intermediate',
    name: 'Vickrey second-price truthful auction',
    blurb: 'Bid in a sealed auction where the winner pays the SECOND-highest bid—discover why honesty is mathematically unbeatable!',
    btn: 'Open sealed bids',
    dur: 2.8,
    snd: { w: 'sine', a: 320, b: 640, d: 0.9 },
    vars: [
      ['yourBid', 'Your submitted bid', 10, 120, 5, 80, '$'],
      ['rivalBid', 'Highest rival bid', 20, 100, 10, 60, '$'],
    ],
    calc: (s) => {
      const trueVal = 80; // You privately value item at $80
      const won = s.yourBid > s.rivalBid;
      const paid = won ? s.rivalBid : 0;
      const profit = won ? trueVal - paid : 0;
      return { trueVal, won, paid, profit };
    },
    formula: (s, c) =>
      c.won
        ? `WON! Pay 2nd price = $${c.paid} (Your Bid $${s.yourBid}) → True Surplus = $${c.profit}`
        : `OUTBID ($${s.yourBid} ≤ $${s.rivalBid}) → Profit = $0`,
    main: (c) => ['Your true profit surplus', c.profit, '$'],
    read: (c) => [
      ['Price you pay if you win', c.won ? `$${c.paid} (2nd highest bid!)` : '$0 (Lost)'],
      ['Private item worth', '$80'],
    ],
    idea: (s, c) =>
      `In standard eBay-style auctions, shading your bid too low loses bargains. Nobel winner William Vickrey proved that charging the winner ONLY the 2nd-highest price makes bidding your EXACT true valuation ($80) a dominant strategy—never overpaying, never missing deals!`,
    goal: G(
      'Demonstrate the Vickrey Trap: see how overbidding $120 against an $90 rival gives NEGATIVE surplus (−$10), whereas honest $80 stays safely at $0 loss!',
      ['First set Rival Bid = $90 (above your $80 worth) and Your Bid = $120 — watch −$10 loss!', 'Now switch Your Bid honestly down to $80 to avoid overpaying!'],
      ['Honest bidding ($80) never wins an overpriced item and always captures positive profit on bargains!'],
      (s, c) => s.yourBid === 80 && c.profit >= 0,
      (s, c) => `Your Bid=$${s.yourBid}, Profit=$${c.profit}. Bid your exact true value ($80)!`
    ),
    predict: Q(
      'If an antique vase is worth $80 to you, why should you bid EXACTLY $80 in a sealed Vickrey second-price auction?',
      ['Because what you pay equals the 2nd-highest bid, never your own bid—so $80 wins every profitable auction and walks away from losses', 'To pay $160', 'To scare rivals'],
      0,
      'Truth-telling is a dominant strategy—Google Ads and spectrum auctions rely on variants of Vickrey pricing!'
    ),
    quiz: [
      Q('In a Vickrey auction, you bid $80 and the highest rival bid is $55. You win and pay…', ['$55 (second-highest bid)', '$80', '$135'], 0, 'You capture $25 of crisp consumer surplus!'),
      Q('What risk happens if you bluff by bidding $110 for an $80 item?', ['If a rival secretly bids $95, you WIN and are forced to pay $95 for an item worth only $80 (−$15 loss)!', 'You get $110 free', 'Auction cancels'], 0, 'Overbidding past true value only creates bad wins.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const bars = [
        { lbl: 'True Worth', val: 80, col: k.mu },
        { lbl: 'Your Bid', val: s.yourBid, col: k.ac },
        { lbl: 'Rival Bid', val: s.rivalBid, col: k.am },
      ];
      bars.forEach((b, i) => {
        const reveal = Math.max(0.05, Math.min(1, p * 1.4 - i * 0.15));
        const bx = 98 + i * 155;
        const h = (b.val / 120) * 150 * reveal;
        x.fillStyle = k.sf;
        x.strokeStyle = (i === 1 && c.won) ? k.ok : k.ln;
        x.lineWidth = (i === 1 && c.won) ? 3 : 2;
        x.fillRect(bx, 84, 114, 184);
        x.strokeRect(bx, 84, 114, 184);
        // Sealed envelope flap lifting open
        x.fillStyle = b.col;
        x.fillRect(bx + 24, 248 - h, 66, h);
        T(x, b.lbl, bx + 57, 106, k.ink, 11.5, 'center', 'bold ');
        T(x, reveal > 0.4 ? `$${b.val}` : 'SEALED', bx + 57, 236 - h, b.col, 13.5, 'center', 'bold ');
      });
      if (p > 0.75) {
        T(x, c.won ? `SOLD! Pay 2nd Price $${c.paid}` : 'OUTBID — $0 Paid', 320, 286, c.won ? k.ok : k.no, 13, 'center', 'bold ');
      }

      stepTag(x, k, 1, c.won ? `Won! Paid 2nd = $${c.paid}` : 'Outbid ($0 paid)', 16, 16, c.won ? k.ok : k.mu);
      stepTag(x, k, 2, `True Profit = $${c.profit}`, 16, 44, c.profit >= 0 ? k.ok : k.no);
      captionBanner(x, k, c.profit < 0 ? `Overbidding trap! Paid $${c.paid} for an $80 item (−$${-c.profit} loss)!` : `Bidding honest true value ($80) guarantees zero overpaying!`, 312, c.profit >= 0 ? k.ok : k.no);
    },
  },

  {
    id: 'cochlea_tonotopy',
    topic: 'Human Body',
    lvl: 'Intermediate',
    name: 'Inner ear cochlea frequency map',
    blurb: 'Send sound waves down the spiral cochlea membrane—see high notes peak near the stiff entrance and deep bass reach the tip!',
    btn: 'Vibrate inner ear',
    dur: 2.8,
    snd: { w: 'sine', a: (s) => s.freqHz, b: (s) => s.freqHz, d: 1.0 },
    vars: [
      ['freqHz', 'Incoming sound frequency', 150, 8000, 150, 1500, 'Hz'],
      ['db', 'Sound loudness', 40, 100, 10, 70, 'dB'],
    ],
    calc: (s) => {
      // Logarithmic place map from base (0 mm = 16000 Hz) to apex (35 mm = 50 Hz)
      const mmPos = Math.max(2, Math.min(34, 35 * (Math.log10(16000 / s.freqHz) / Math.log10(16000 / 50))));
      const zone = mmPos < 11 ? 'Stiff Base (Treble cilia)' : mmPos < 23 ? 'Middle Membrane (Speech)' : 'Floppy Apex Tip (Bass cilia)';
      return { mmPos, zone };
    },
    formula: (s, c) => `f = ${s.freqHz} Hz peaks at ${f(c.mmPos, 1)} mm down 35 mm Cochlea (${c.zone})`,
    main: (c) => ['Resonance peak position', c.mmPos, 'mm'],
    read: (c) => [
      ['Active hair-cell zone', c.zone],
      ['Biological hardware', '~16,000 tiny stereocilia'],
    ],
    idea: (s, c) =>
      `Your inner ear is literally a biological piano harp unrolled into a 35 mm fluid membrane! High-pitched treble shakes the stiff narrow BASE near 4–10 mm, while deep bass glides all the way to the floppy wide APEX tip (~28 mm). Here ${s.freqHz} Hz peaks at ${f(c.mmPos, 1)} mm!`,
    goal: G(
      'Excite the sensitive human Speech Mid-Band right in the middle of the cochlea (14–20 mm).',
      ['Tune Incoming Frequency between 750 Hz and 2,100 Hz.', 'Press Vibrate inner ear.'],
      ['Most crisp human consonant & vowel formants resonate between 800 and 2,000 Hz!'],
      (s, c) => c.mmPos >= 14 && c.mmPos <= 20,
      (s, c) => `Peak at ${f(c.mmPos, 1)} mm (${s.freqHz} Hz). Tune frequency between 750 and 2,100 Hz!`
    ),
    predict: Q(
      'Why does loud concert noise damage your HIGH-frequency hearing (treble hiss/sibilance) FIRST before deep bass?',
      ['High-frequency hair cells sit right at the stiff entrance base where EVERY loud wave passes first!', 'Bass skips the ear', 'Eardrums block bass'],
      0,
      'Protecting ears early preserves delicate basal treble cilia for life!'
    ),
    quiz: [
      Q('How does a modern Bionic Cochlear Implant restore hearing to profoundly deaf patients?', ['An array of electrodes threaded along the 35 mm cochlea fires gentle pulses directly at the basal-to-apical frequency map!', 'It melts earwax', 'It amplifies air pressure only'], 0, 'Mapping audio frequencies to physical position reproduces natural pitch perception!'),
      Q('Which end of the unrolled 35 mm basilar membrane is STIFF and NARROW vs WIDE and FLOPPY?', ['Entrance Base is stiff/narrow (high Hz); far Apex tip is wide/floppy (low bass Hz)', 'Opposite', 'Uniform width'], 0, 'Just like short stiff treble guitar strings vs thick floppy bass strings!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.5 : k.p;
      const peakX = 94 + (c.mmPos / 35) * 452;
      // Unrolled tapered cochlea membrane (narrow left -> wide right)
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(86, 166);
      x.lineTo(554, 144);
      x.lineTo(554, 206);
      x.lineTo(86, 184);
      x.closePath();
      x.fill();
      x.stroke();
      T(x, 'BASE (High Hz)', 106, 224, k.mu, 10.5, 'left', 'bold ');
      T(x, 'APEX (Bass Hz)', 544, 224, k.mu, 10.5, 'right', 'bold ');

      // Traveling wave envelope peaking cleanly at mmPos
      const amp = (s.db / 100) * 34 * (0.4 + 0.6 * p);
      x.strokeStyle = k.ac;
      x.lineWidth = 3;
      x.beginPath();
      for (let px = 86; px <= 554; px += 4) {
        const env = Math.exp(-Math.pow((px - peakX) / 36, 2));
        const py = 175 + Math.sin(px * 0.25 - k.runClock * 16) * amp * env;
        if (px === 86) x.moveTo(px, py);
        else x.lineTo(px, py);
      }
      x.stroke();

      x.fillStyle = k.no;
      x.beginPath();
      x.arc(peakX, 175, 6, 0, 2 * P);
      x.fill();

      stepTag(x, k, 1, `Tone ${s.freqHz} Hz · ${s.db} dB`, 16, 16, k.ac);
      stepTag(x, k, 2, `Peak at ${f(c.mmPos, 1)} mm`, 16, 44, k.ok);
      captionBanner(x, k, `Basilar membrane acts as a mechanical Fourier analyzer — ${s.freqHz} Hz shakes ${f(c.mmPos, 1)} mm!`, 312, k.ac);
    },
  },

  {
    id: 'just_fifth_beats',
    topic: 'Music & Sound',
    lvl: 'Intermediate',
    name: 'Just intonation vs equal-temperament fifths',
    blurb: 'Compare pure 3:2 ratio fifths against modern 12-TET piano tuning—hear tiny 1.95-cent shimmer disappear when locked!',
    btn: 'Sound harmonic fifth',
    dur: 2.8,
    snd: { w: 'sine', a: 261.6, b: (s, c) => c.topHz, d: 1.5 },
    vars: [
      ['cents', '5th tuning offset (0=Just, −2=Piano)', -10, 10, 1, -2, 'cents'],
      ['baseHz', 'Root note Hz', 220, 440, 20, 260, 'Hz'],
    ],
    calc: (s) => {
      const pureTop = s.baseHz * 1.5;
      const topHz = pureTop * Math.pow(2, s.cents / 1200);
      // Beat frequency between 3*base and 2*top harmonics
      const beatHz = Math.abs(3 * s.baseHz - 2 * topHz);
      return { pureTop, topHz, beatHz };
    },
    formula: (s, c) => `Root ${s.baseHz} Hz + 5th ${f(c.topHz, 2)} Hz · Harmonic Beat Wobble = ${f(c.beatHz, 2)} Hz`,
    main: (c) => ['Overlapping harmonic beats', c.beatHz, 'Hz'],
    read: (c) => [
      ['Pure Just 3:2 frequency', `${f(c.pureTop, 2)} Hz`],
      ['Tuning purity', c.beatHz < 0.15 ? 'Beatless Pure 3:2 Lock ✓' : 'Slight acoustic shimmer'],
    ],
    idea: (s, c) =>
      `A violin playing an exact 3:2 frequency ratio sounds glassy and zero-beat calm! Yet stacking twelve 3:2 fifths overshoots 7 octaves by a Pythagorean Comma (+23.5 cents)—so modern pianos shave −2 cents off every fifth to play cleanly in ALL 12 keys!`,
    goal: G(
      'Eliminate acoustic beat wobble (< 0.10 Hz) by locking the violin fifth cleanly at 0 cents Just Intonation.',
      ['Slide 5th Tuning Offset to 0 cents.', 'Press Sound harmonic fifth.'],
      ['At 0 cents, 3 × f_root equals 2 × f_fifth identically!'],
      (s, c) => c.beatHz < 0.1,
      (s, c) => `Offset=${s.cents} cents (Beat=${f(c.beatHz, 2)} Hz). Center offset right at 0 cents!`
    ),
    predict: Q(
      'Why do modern 88-key pianos intentionally tune every fifth ~2 cents SLIGHTLY flat instead of pure 3:2?',
      ['Equal temperament splits the small Pythagorean mismatch evenly across 12 semitones so every song key sounds good!', 'Piano strings stretch naturally', 'To double bass volume'],
      0,
      'Without equal temperament, Bach’s Well-Tempered Clavier couldn’t modulate freely into all 24 keys!'
    ),
    quiz: [
      Q('What pure whole-number frequency ratio creates a beatless Musical Perfect Fifth?', ['3 : 2 (1.500×)', '2 : 1 (octave)', '5 : 4 (major third)'], 0, '3 cycles of the 5th align cleanly with every 2 cycles of the root!'),
      Q('Which instruments can adjust pitch live mid-song to lock into beatless Just Intonation chords?', ['Barbershop choirs, string quartets, and trombones', 'Standard fixed pianos', 'Marimbas'], 0, 'Fretless strings & voices naturally gravitate to pure 3:2 and 5:4 locks!'),
    ],
    draw(x, s, c, k) {
      const ph = k.t0 == null ? 0 : k.runClock * 10;
      const beatShift = (s.cents / 10) * 2.2;
      // Top: Root + 5th vibrating strings side-by-side
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(68, 86, 504, 62);
      x.strokeStyle = k.ac;
      x.beginPath();
      for (let px = 86; px <= 554; px += 4) {
        const u = (px - 86) / 468;
        const sy = 104 + Math.sin(u * 2 * P) * Math.sin(ph) * 8;
        if (px === 86) x.moveTo(px, sy);
        else x.lineTo(px, sy);
      }
      x.stroke();
      x.strokeStyle = k.ok;
      x.beginPath();
      for (let px = 86; px <= 554; px += 4) {
        const u = (px - 86) / 468;
        const sy = 132 + Math.sin(u * 3 * P) * Math.sin(ph * (1.5 + s.cents * 0.015)) * 8;
        if (px === 86) x.moveTo(px, sy);
        else x.lineTo(px, sy);
      }
      x.stroke();
      T(x, 'Root 2× · Fifth 3×', 320, 78, k.mu, 11, 'center', 'bold ');

      // Bottom: Live combined acoustic interference wave (shimmering beats when mistuned!)
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.fillRect(68, 162, 504, 112);
      x.strokeRect(68, 162, 504, 112);
      x.strokeStyle = c.beatHz < 0.1 ? k.ok : k.am;
      x.lineWidth = 2.8;
      x.beginPath();
      for (let px = 76; px <= 564; px += 3) {
        const t = (px - 76) / 240;
        const y = 218 + (Math.sin(t * 14 - ph) + Math.sin(t * (21 + beatShift) - ph * 1.5)) * 22;
        if (px === 76) x.moveTo(px, y);
        else x.lineTo(px, y);
      }
      x.stroke();

      stepTag(x, k, 1, `Offset = ${s.cents} cents`, 16, 16, k.ac);
      stepTag(x, k, 2, `Beat Wobble = ${f(c.beatHz, 2)} Hz`, 16, 44, c.beatHz < 0.1 ? k.ok : k.am);
      captionBanner(x, k, c.beatHz < 0.1 ? 'Exact 3:2 Just Intonation — zero beating between harmonics!' : `Offset creates ${f(c.beatHz, 2)} Hz shimmer (12-TET piano uses −2 cents)!`, 312, c.beatHz < 0.1 ? k.ok : k.ac);
    },
  },

  {
    id: 'ozone_uv_layer',
    topic: 'Environment',
    lvl: 'Beginner',
    name: 'Stratospheric ozone & UV-B protection',
    blurb: 'Track Dobson units of upper-sky ozone—see how healing the Montreal Protocol shield blocks harsh DNA-damaging UV-B!',
    btn: 'Measure surface UV-B',
    dur: 2.8,
    snd: { w: 'sine', a: 400, b: 640, d: 0.9 },
    vars: [
      ['dobson', 'Ozone column (Dobson Units)', 100, 420, 20, 300, 'DU'],
      ['sunElev', 'Noon sun elevation', 25, 85, 5, 65, '°'],
    ],
    calc: (s) => {
      // Every ~100 DU absorbs heavily in UV-B
      const sinE = Math.sin((s.sunElev * P) / 180);
      const uvIndex = Math.max(0.5, (14 * sinE) * Math.exp(-0.0052 * (s.dobson - 100)));
      const blockedPct = (1 - Math.exp(-0.006 * s.dobson)) * 100;
      return { uvIndex, blockedPct };
    },
    formula: (s, c) => `Ozone ${s.dobson} DU blocks ${f(c.blockedPct, 1)}% UV-B → Ground UV Index = ${f(c.uvIndex, 1)}`,
    main: (c) => ['Surface UV Index', c.uvIndex, 'UVI'],
    read: (c) => [
      ['UV-B absorbed aloft', `${f(c.blockedPct, 1)}%`],
      ['Exposure risk', c.uvIndex <= 6 ? 'Moderate / Safe ✓' : c.uvIndex <= 9 ? 'High — Wear Sunscreen' : 'EXTREME OZONE HOLE!'],
    ],
    idea: (s, c) =>
      `High at 25 km altitude, fragile O₃ molecules act like Earth’s invisible sunglasses—absorbing ${f(c.blockedPct, 1)}% of harsh UV-B rays before they reach skin or ocean plankton! Banning CFCs in 1987 saved the stratospheric shield from falling below the 220 DU "ozone hole" threshold!`,
    goal: G(
      'Demonstrate a healthy recovered stratosphere (≥ 320 DU) keeping midday tropical UV Index under 5.0!',
      ['Set Noon Sun Elevation = 65°.', 'Restore Ozone Column ≥ 320 DU.', 'Press Measure surface UV-B.'],
      ['320+ DU restores normal healthy UV filtering (~85%+ absorbed)!'],
      (s, c) => s.dobson >= 320 && c.uvIndex <= 5.0,
      (s, c) => `Ozone=${s.dobson} DU, UVI=${f(c.uvIndex, 1)}. Raise Ozone ≥ 320 DU!`
    ),
    predict: Q(
      'What global environmental treaty in 1987 famously banned CFC spray/fridge gases and put Earth’s Ozone Layer on track to full recovery?',
      ['The Montreal Protocol (ratified by every country on Earth!)', 'The Steam Engine Act', 'The Telegraph Accord'],
      0,
      'Still celebrated as humanity’s most successful global environmental rescue!'
    ),
    quiz: [
      Q('How does a single chlorine radical from a CFC molecule destroy THOUSANDS of O₃ ozone molecules aloft?', ['It acts as a repeating chemical catalyst, regenerating Cl· after breaking each ozone into O₂', 'It freezes nitrogen', 'It sinks into oceans'], 0, 'One chlorine atom stays active in the stratosphere for years!'),
      Q('Why does a 10% drop in Ozone thickness jump skin-damaging UV-B radiation disproportionately higher?', ['Exponential Beer-Lambert absorption turns thin gaps into dramatic UV spikes', 'Sunlight speeds up', 'Clouds turn black'], 0, 'Thinning below 220 DU defines the Antarctic spring ozone hole.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      // Stratospheric ozone band
      const bandAlpha = Math.min(0.85, (s.dobson / 420) * 0.8);
      x.fillStyle = `rgba(14, 165, 233, ${bandAlpha})`;
      x.fillRect(54, 128, 532, 42);
      T(x, `Stratospheric Ozone Shield: ${s.dobson} DU`, 320, 154, '#fff', 12.5, 'center', 'bold ');

      // UV-B beams entering & attenuated reaching ground
      for (let i = 0; i < 6; i++) {
        const bx = 110 + i * 84;
        x.strokeStyle = '#8b5cf6';
        x.lineWidth = 4;
        x.beginPath();
        x.moveTo(bx - 20, 68);
        x.lineTo(bx, 128);
        x.stroke();

        // Surviving beam below ozone
        x.lineWidth = Math.max(1, (c.uvIndex / 14) * 5);
        x.beginPath();
        x.moveTo(bx, 170);
        x.lineTo(bx + 20 * p, 170 + 96 * p);
        x.stroke();
      }
      x.fillStyle = k.ok + '33';
      x.fillRect(54, 266, 532, 24);
      T(x, `Ground UV Index = ${f(c.uvIndex, 1)}`, 320, 283, c.uvIndex <= 6 ? k.ok : k.no, 12.5, 'center', 'bold ');

      stepTag(x, k, 1, `Ozone = ${s.dobson} DU`, 16, 16, k.ac);
      stepTag(x, k, 2, `UV-B Blocked = ${f(c.blockedPct, 1)}%`, 16, 44, k.ok);
      captionBanner(x, k, `Healthy ${s.dobson} DU ozone shield absorbs ${f(c.blockedPct, 1)}% harsh UV-B!`, 312, k.ok);
    },
  },
];
