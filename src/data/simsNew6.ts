import type { SimDef } from '../types/sim';
import { P, T, arrow, captionBanner, f, fm, flow, plot, stepTag } from '../utils/canvasHelpers';
import { G, Q } from '../utils/simLogic';

export const SIMS_NEW_6: SimDef[] = [
  {
    id: 'centripetal_turn',
    topic: 'Mechanics',
    lvl: 'Intermediate',
    name: 'Cornering & centripetal grip',
    blurb: 'Take a curved turn faster or tighter and see when centripetal force exceeds tire grip and the car skids.',
    btn: 'Drive the curve',
    dur: 3,
    snd: { w: 'sawtooth', a: 140, b: 280, d: 2, n: [330] },
    vars: [
      ['v', 'Car speed', 10, 35, 1, 18, 'm/s'],
      ['r', 'Turn radius', 20, 80, 5, 40, 'm'],
    ],
    calc: (s) => {
      const m = 1200; // kg
      const fc = (m * s.v * s.v) / s.r;
      const maxGrip = m * 9.8 * 0.8; // dry asphalt mu=0.8 (~9408 N)
      const skid = fc > maxGrip;
      return { fc, maxGrip, ratio: (fc / maxGrip) * 100, skid };
    },
    formula: (s, c) => `F_c = m·v²/r = 1200×${s.v}²÷${s.r} = ${fm(c.fc)} N (grip limit ${fm(c.maxGrip)} N)`,
    main: (c) => ['Grip used', c.ratio, '%'],
    read: (c) => [
      ['Required inward force', `${fm(c.fc)} N`],
      ['Max tire grip', `${fm(c.maxGrip)} N`],
      ['Road state', c.skid ? 'SKIDDING OUT!' : 'Holds curve cleanly ✓'],
    ],
    idea: (s, c) =>
      `Turning requires inward centripetal force F_c = mv²/r (${fm(c.fc)} N). Because speed is squared, going just 40% faster doubles the grip needed—above 100% (${fm(c.maxGrip)} N), friction loses and the car slides straight tangent!`,
    goal: G(
      'Take a tight 25 m radius turn at maximum speed WITHOUT skidding (>85% grip used, ≤100%).',
      ['Set turn radius to 25 m.', 'Raise speed carefully until grip used is 85–100%.', 'Press Drive the curve.'],
      ['Try r = 25 m and v = 13 or 14 m/s.'],
      (s, c) => s.r <= 25 && !c.skid && c.ratio >= 85,
      (s, c) => `Radius ${s.r} m, grip ${f(c.ratio, 0)}%. Keep r ≤ 25 m and tune speed for 85–100% without skidding.`
    ),
    predict: Q(
      'Doubling your speed around the same corner multiplies needed tire grip by…',
      ['4 times (v²)', '2 times', 'Half'],
      0,
      'Centripetal force scales with velocity squared.'
    ),
    quiz: [
      Q('If tires lose all grip mid-turn, which way does the car slide?', ['Straight tangent off the curve', 'Inward toward the center', 'Straight backward'], 0, 'Newton’s 1st law: objects keep moving straight unless pushed inward.'),
      Q('Making a highway ramp curve twice as wide (2r) cuts required grip by…', ['Half', '4 times', 'Doubles it'], 0, 'F_c = mv²/r is inversely proportional to turn radius.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.5 : k.p;
      const cx = 320;
      const cy = 265;
      const radPx = 70 + s.r * 1.9;
      x.strokeStyle = k.gr;
      x.lineWidth = 42;
      x.beginPath();
      x.arc(cx, cy, radPx, P * 1.15, P * 1.85);
      x.stroke();
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.setLineDash([8, 8]);
      x.beginPath();
      x.arc(cx, cy, radPx, P * 1.15, P * 1.85);
      x.stroke();
      x.setLineDash([]);

      const ang = P * (1.18 + 0.64 * p);
      const skidOff = c.skid && p > 0.45 ? (p - 0.45) * 140 : 0;
      const carX = cx + (radPx + skidOff) * Math.cos(ang);
      const carY = cy + (radPx + skidOff) * Math.sin(ang);

      x.save();
      x.translate(carX, carY);
      x.rotate(ang + P / 2);
      x.fillStyle = c.skid ? k.no : k.ac;
      x.fillRect(-16, -9, 32, 18);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(-16, -9, 32, 18);
      x.restore();

      arrow(x, carX, carY, carX + (cx - carX) * 0.28, carY + (cy - carY) * 0.28, k.ok, 3);
      stepTag(x, k, 1, `Speed² raises F_c (${fm(c.fc)} N)`, 20, 20, k.ac);
      stepTag(x, k, 2, `Tire grip max ${fm(c.maxGrip)} N`, 245, 20, c.skid ? k.no : k.ok);
      captionBanner(
        x,
        k,
        c.skid
          ? `Skidding! ${f(c.ratio, 0)}% grip demanded — car flies tangent off the curve!`
          : `Holding steady (${f(c.ratio, 0)}% grip used): inward friction bends velocity into a smooth arc.`,
        312,
        c.skid ? k.no : k.ok
      );
    },
  },

  {
    id: 'gyro_precess',
    topic: 'Mechanics',
    lvl: 'Advanced',
    name: 'Gyroscope & precession',
    blurb: 'Spin a wheel fast and watch gravity steer it sideways around the pivot instead of toppling flat!',
    btn: 'Spin gyroscope',
    dur: 4,
    snd: { w: 'triangle', a: 240, b: 520, d: 2, n: [392] },
    vars: [
      ['rpm', 'Wheel spin rate', 200, 3000, 100, 1200, 'rpm'],
      ['arm', 'Pivot arm length', 0.1, 0.4, 0.05, 0.2, 'm'],
    ],
    calc: (s) => {
      const omegaSpin = (s.rpm * 2 * P) / 60;
      const I = 0.025; // kg m^2
      const L = I * omegaSpin;
      const torque = 1.5 * 9.8 * s.arm;
      const omegaPrec = torque / L;
      return { L, torque, omegaPrec, rpmPrec: (omegaPrec * 60) / (2 * P) };
    },
    formula: (s, c) => `Ω_prec = τ ÷ L = ${f(c.torque, 2)} ÷ ${f(c.L, 2)} = ${f(c.omegaPrec, 2)} rad/s`,
    main: (c) => ['Precession rate', c.omegaPrec, 'rad/s'],
    read: (c) => [
      ['Spin angular momentum L', `${f(c.L, 2)} kg·m²/s`],
      ['Gravity torque τ', `${f(c.torque, 2)} N·m`],
      ['Sideways drift Ω', `${f(c.omegaPrec, 2)} rad/s`],
    ],
    idea: (_s, c) =>
      `Gravity pulls downward, creating a sideways torque vector perpendicular to spin L (${f(c.L, 2)}). Instead of falling down, the spinning axle smoothly rotates horizontally at Ω = τ/L = ${f(c.omegaPrec, 2)} rad/s. Faster spin gives higher L and steadier slow precession!`,
    goal: G(
      'Stabilize the gyroscope so slow precession stays below 0.50 rad/s.',
      ['Increase wheel spin RPM high.', 'Shorten the pivot arm if needed.', 'Press Spin gyroscope.'],
      ['Try RPM ≥ 2400 and arm = 0.10–0.15 m.'],
      (_s, c) => c.omegaPrec <= 0.5,
      (_s, c) => `Precessing at ${f(c.omegaPrec, 2)} rad/s. Raise spin RPM or shorten arm below 0.50 rad/s.`
    ),
    predict: Q(
      'Spinning a bicycle wheel MUCH faster makes its horizontal precession…',
      ['Slower and more stable', 'Much faster', 'Flip upside down'],
      0,
      'Ω = τ / L: larger spin momentum L shrinks precession rate.'
    ),
    quiz: [
      Q('Why does a fast-spinning top resist falling over sideways?', ['Gravity torque changes the direction of L horizontally instead of tilting it down', 'Air pressure glues it up', 'Weight disappears when spinning'], 0, 'ΔL aligns with torque τ, steering the axis around in a circle.'),
      Q('Satellites and spacecraft stabilize orientation without fuel using…', ['Spinning reaction wheels / gyroscopes', 'Anchor ropes', 'Wind sails'], 0, 'Spinning flywheels store crisp angular momentum vectors.'),
    ],
    draw(x, s, c, k) {
      const ang = k.t0 == null ? 0 : k.runClock * c.omegaPrec * 1.4;
      const cx = 320;
      const cy = 190;
      // Stand
      x.strokeStyle = k.mu;
      x.lineWidth = 6;
      x.beginPath();
      x.moveTo(cx, 290);
      x.lineTo(cx, cy);
      x.stroke();
      x.fillStyle = k.ink;
      x.fillRect(cx - 45, 286, 90, 12);

      // Orbit ellipse of axle tip
      const armPx = 90 + s.arm * 240;
      x.strokeStyle = k.gr;
      x.lineWidth = 2;
      x.setLineDash([5, 5]);
      x.beginPath();
      x.ellipse(cx, cy, armPx, armPx * 0.28, 0, 0, 2 * P);
      x.stroke();
      x.setLineDash([]);

      const wx = cx + armPx * Math.cos(ang);
      const wy = cy + armPx * 0.28 * Math.sin(ang);
      x.strokeStyle = k.ink;
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(cx, cy);
      x.lineTo(wx, wy);
      x.stroke();

      // Spinning disc
      x.fillStyle = k.ac;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.ellipse(wx, wy, 14, 42, 0, 0, 2 * P);
      x.fill();
      x.stroke();

      arrow(x, wx, wy + 44, wx, wy + 80, k.no, 3);
      T(x, 'Gravity τ', wx + 12, wy + 70, k.no, 11.5, 'left', 'bold ');
      stepTag(x, k, 1, `Spin L = ${f(c.L, 2)}`, 24, 24, k.ac);
      stepTag(x, k, 2, `Drifts sideways Ω = ${f(c.omegaPrec, 2)} rad/s`, 200, 24, k.ok);
      captionBanner(x, k, 'Spin + gravity torque bends the axle SIDEWAYS in a circle instead of dropping!', 312);
    },
  },

  {
    id: 'wheatstone_bridge',
    topic: 'Electricity',
    lvl: 'Intermediate',
    name: 'Wheatstone resistor bridge',
    blurb: 'Balance two resistor voltage dividers so zero current crosses the center bridge meter—used in precision scales!',
    btn: 'Test bridge meter',
    dur: 2.5,
    snd: { w: 'sine', a: 440, b: 330, d: 1.5, n: [523] },
    vars: [
      ['r1', 'Left top R₁', 100, 1000, 100, 200, 'Ω'],
      ['r2', 'Left bottom R₂', 100, 1000, 100, 400, 'Ω'],
      ['rx', 'Unknown sensor Rₓ', 100, 1000, 50, 500, 'Ω'],
    ],
    calc: (s) => {
      const r3 = 300; // fixed 300 ohm on right top
      const vLeft = 10 * (s.r2 / (s.r1 + s.r2));
      const vRight = 10 * (s.rx / (r3 + s.rx));
      const vDiff = vLeft - vRight;
      const balanced = Math.abs(vDiff) <= 0.15;
      const targetRx = (r3 * s.r2) / s.r1;
      return { r3, vLeft, vRight, vDiff, balanced, targetRx };
    },
    formula: (s, c) => `V_diff = ${f(c.vLeft, 2)} V − ${f(c.vRight, 2)} V = ${f(c.vDiff, 2)} V (Target Rₓ = ${f(c.targetRx, 0)} Ω)`,
    main: (c) => ['Bridge ΔV', c.vDiff, 'V'],
    read: (c) => [
      ['Left node V_A', `${f(c.vLeft, 2)} V`],
      ['Right node V_B', `${f(c.vRight, 2)} V`],
      ['Bridge status', c.balanced ? 'BALANCED (0 V) ✓' : `Unbalanced (${f(c.vDiff, 2)} V)`],
    ],
    idea: (s, c) =>
      `A Wheatstone bridge compares two parallel voltage dividers. With R₃ = 300 Ω fixed, balance occurs when Rₓ/R₃ = R₂/R₁ (${s.r2}/${s.r1}), requiring Rₓ ≈ ${f(c.targetRx, 0)} Ω. Digital strain gauges detect tiny milligram forces this way!`,
    goal: G(
      'Balance the bridge completely (|ΔV| ≤ 0.15 V).',
      ['Keep R₃ = 300 Ω on the top-right arm.', 'Tune R₁, R₂, and Rₓ so R₁ × Rₓ = R₂ × 300.', 'Press Test bridge meter.'],
      ['With R₁ = 200 Ω and R₂ = 400 Ω, set Rₓ = 600 Ω!'],
      (_s, c) => c.balanced,
      (_s, c) => `Meter reads ${f(c.vDiff, 2)} V. Aim Rₓ near ${f(c.targetRx, 0)} Ω to null the meter.`
    ),
    predict: Q(
      'In a balanced Wheatstone bridge, how much current flows through the center meter?',
      ['Zero amperes (both sides are at equal voltage)', 'Maximum current', 'Reversed infinite current'],
      0,
      'Current only flows when there is a voltage difference ΔV.'
    ),
    quiz: [
      Q('If R₁ = R₂ on the left arm, what Rₓ balances a 300 Ω resistor R₃?', ['300 Ω', '600 Ω', '150 Ω'], 0, 'Equal ratios 1:1 require equal resistances.'),
      Q('Where are Wheatstone bridges used in real life?', ['Electronic weight scales and strain sensors', 'Bicycle chains', 'Paint brushes'], 0, 'Tiny resistance changes in foil strain gauges tip ΔV away from zero.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.15 : k.p;
      const top: [number, number] = [320, 46];
      const bot: [number, number] = [320, 276];
      const lft: [number, number] = [145, 161];
      const rgt: [number, number] = [495, 161];
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(...top);
      x.lineTo(...lft);
      x.lineTo(...bot);
      x.lineTo(...rgt);
      x.closePath();
      x.stroke();

      // Animated current dots flowing down both outer resistor arms
      if (k.t0 != null) {
        const sp = 0.25 + 0.15 * p;
        flow(x, k.runClock, [top, lft, bot], sp, k.ac, 7, 1);
        flow(x, k.runClock, [top, rgt, bot], sp, k.am, 7, 1);
      }

      // Resistor capsules on each of the 4 diamond arms
      [
        [(top[0] + lft[0]) / 2, (top[1] + lft[1]) / 2, -0.58, k.ac],
        [(lft[0] + bot[0]) / 2, (lft[1] + bot[1]) / 2, 0.58, k.ac],
        [(top[0] + rgt[0]) / 2, (top[1] + rgt[1]) / 2, 0.58, k.mu],
        [(rgt[0] + bot[0]) / 2, (rgt[1] + bot[1]) / 2, -0.58, k.am],
      ].forEach(([rx, ry, ang, col]) => {
        x.save();
        x.translate(rx as number, ry as number);
        x.rotate(ang as number);
        x.fillStyle = k.sf;
        x.strokeStyle = col as string;
        x.lineWidth = 2.5;
        x.beginPath();
        x.roundRect(-24, -10, 48, 20, 5);
        x.fill();
        x.stroke();
        x.restore();
      });

      // Bridge center line + animated cross-current if unbalanced + galvanometer
      x.strokeStyle = c.balanced ? k.ok : k.am;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(...lft);
      x.lineTo(...rgt);
      x.stroke();
      if (k.t0 != null && !c.balanced) {
        const bridgePts: [number, number][] = c.vDiff > 0 ? [lft, rgt] : [rgt, lft];
        flow(x, k.runClock, bridgePts, Math.min(0.65, 0.15 + Math.abs(c.vDiff) * 0.08), k.no, 5, 1);
      }
      x.fillStyle = k.sf;
      x.beginPath();
      x.arc(320, 161, 30, 0, 2 * P);
      x.fill();
      x.stroke();

      const targetAng = Math.max(-1.1, Math.min(1.1, c.vDiff * 0.35));
      const settle = k.t0 == null ? 0.15 : Math.min(1, p * 2.2) + Math.sin(p * 14) * Math.exp(-p * 4.5) * 0.25;
      const needleAng = targetAng * settle;
      x.strokeStyle = c.balanced ? k.ok : k.no;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(320, 161);
      x.lineTo(320 + 22 * Math.sin(needleAng), 161 - 22 * Math.cos(needleAng));
      x.stroke();

      T(x, `R₁=${s.r1}Ω`, 192, 86, k.ac, 13, 'right', 'bold ');
      T(x, `R₂=${s.r2}Ω`, 192, 238, k.ac, 13, 'right', 'bold ');
      T(x, `R₃=${c.r3}Ω`, 448, 86, k.mu, 13, 'left', 'bold ');
      T(x, `Rₓ=${s.rx}Ω`, 448, 238, k.am, 13, 'left', 'bold ');
      T(x, `${f(c.vLeft, 1)}V`, lft[0] - 12, lft[1] + 5, k.ink, 13, 'right', 'bold ');
      T(x, `${f(c.vRight, 1)}V`, rgt[0] + 12, rgt[1] + 5, k.ink, 13, 'left', 'bold ');
      stepTag(x, k, 1, c.balanced ? 'Ratio Balanced (ΔV = 0 V)' : `Cross-Bridge Flow: ${f(c.vDiff, 2)} V`, 20, 18, c.balanced ? k.ok : k.no);
      captionBanner(
        x,
        k,
        c.balanced
          ? 'BALANCED! Left node = Right node → meter needle sits straight at 0 V!'
          : `Unbalanced (${f(c.vDiff, 2)} V): adjust Rₓ toward ${f(c.targetRx, 0)} Ω to match voltage ratios.`,
        312,
        c.balanced ? k.ok : k.am
      );
    },
  },

  {
    id: 'solenoid_field',
    topic: 'Electricity',
    lvl: 'Intermediate',
    name: 'Solenoid magnetic field',
    blurb: 'Stack coils tight and push current through a long hollow solenoid to build a uniform magnetic tunnel inside.',
    btn: 'Energize solenoid',
    dur: 3,
    snd: { w: 'sawtooth', a: 90, b: 150, d: 2, n: [262] },
    vars: [
      ['turns', 'Total coil turns N', 100, 1000, 100, 400, 'turns'],
      ['curr', 'Current I', 0.5, 5.0, 0.5, 2.0, 'A'],
    ],
    calc: (s) => {
      // length L = 0.25 m -> B = mu0 * (N / L) * I in mT
      const mu0 = 4 * P * 1e-7;
      const B_mT = mu0 * (s.turns / 0.25) * s.curr * 1000;
      return { B_mT };
    },
    formula: (s, c) => `B = μ₀·(N/L)·I = μ₀·(${s.turns}/0.25m)·${s.curr}A = ${f(c.B_mT, 2)} mT`,
    main: (c) => ['Core field B', c.B_mT, 'mT'],
    read: (c) => [
      ['Magnetic flux B', `${f(c.B_mT, 2)} mT`],
      ['vs Earth’s field (~0.05 mT)', `${fm(c.B_mT / 0.05)}× stronger`],
    ],
    idea: (s, c) =>
      `A solenoid wraps N = ${s.turns} turns over 0.25 m. Inside the tunnel, every turn’s field lines add parallel to make a remarkably steady ${f(c.B_mT, 2)} mT field—this is how MRI scanners generate strong uniform fields!`,
    goal: G(
      'Generate an interior field of at least 15.0 mT (300× Earth’s field).',
      ['Pack more turns and increase current I.', 'Press Energize solenoid to trace the flux lines.'],
      ['Try N ≥ 800 turns and I ≥ 4.0 A.'],
      (_s, c) => c.B_mT >= 15,
      (_s, c) => `Field is ${f(c.B_mT, 2)} mT. Boost turns or current to reach ≥ 15.0 mT.`
    ),
    predict: Q(
      'Inside an ideal long solenoid, the magnetic field lines are…',
      ['Straight, parallel, and uniform down the core', 'Tangling randomly in circles', 'Zero everywhere inside'],
      0,
      'Nearby loops cancel radial components and reinforce along the axis.'
    ),
    quiz: [
      Q('Doubling BOTH coil turns (same length) and current makes solenoid field B…', ['4× stronger', 'Same', '2× stronger'], 0, 'B ∝ N × I.'),
      Q('Medical MRI machines use superconducting coils cooled by liquid helium mainly to…', ['Carry huge currents with zero electrical resistance', 'Glow bright green', 'Make patients lighter'], 0, 'Higher I without melting wires enables multi-Tesla fields.'),
    ],
    draw(x, s, c, k) {
      const on = k.t0 != null;
      const loops = Math.round(s.turns / 75) + 4;
      x.fillStyle = k.gr;
      x.fillRect(140, 120, 360, 96);
      if (on) {
        for (let row = 0; row < 4; row++) {
          const y = 138 + row * 20;
          arrow(x, 120, y, 520, y, k.ac, 2);
          flow(x, k.runClock, [[120, y], [520, y]], 0.2 + c.B_mT * 0.015, k.ok, 6, 1);
        }
      }
      x.strokeStyle = on ? k.am : k.ink;
      x.lineWidth = 3.5;
      for (let i = 0; i < loops; i++) {
        const cx = 152 + i * (336 / Math.max(1, loops - 1));
        x.beginPath();
        x.ellipse(cx, 168, 9, 52, 0, 0, 2 * P);
        x.stroke();
      }
      T(x, 'N POLE', 540, 174, k.no, 15, 'left', 'bold ');
      T(x, 'S POLE', 46, 174, k.ac, 15, 'left', 'bold ');
      stepTag(x, k, 1, `${s.turns} turns · ${s.curr} A`, 24, 24, k.am);
      stepTag(x, k, 2, `Core field: ${f(c.B_mT, 2)} mT`, 225, 24, k.ac);
      captionBanner(x, k, 'Every coil loop adds along the axis — forming a straight, uniform magnetic tunnel inside!', 312);
    },
  },

  {
    id: 'lru_cache',
    topic: 'Computer science',
    lvl: 'Intermediate',
    name: 'CPU & LRU cache hit rate',
    blurb: 'Watch a Least-Recently-Used (LRU) cache keep hot items instant while evicting stale items when full.',
    btn: 'Replay memory trace',
    dur: 4,
    snd: { w: 'square', a: 320, b: 640, d: 2, n: [523] },
    vars: [['cap', 'Cache capacity (slots)', 1, 5, 1, 3, 'slots']],
    calc: (s) => {
      const trace = ['A', 'B', 'C', 'A', 'D', 'A', 'B', 'E', 'A', 'B'];
      const cache: string[] = [];
      let hits = 0;
      const steps: Array<{ key: string; hit: boolean; state: string[] }> = [];
      for (const key of trace) {
        const idx = cache.indexOf(key);
        const hit = idx !== -1;
        if (hit) {
          hits++;
          cache.splice(idx, 1);
          cache.unshift(key);
        } else {
          if (cache.length >= s.cap) cache.pop();
          cache.unshift(key);
        }
        steps.push({ key, hit, state: [...cache] });
      }
      const hitPct = (hits / trace.length) * 100;
      return { hits, total: trace.length, hitPct, steps };
    },
    formula: (s, c) => `Capacity ${s.cap} slots → ${c.hits}/${c.total} cache hits (${f(c.hitPct, 0)}% fast!)`,
    main: (c) => ['Hit rate', c.hitPct, '%'],
    read: (c) => [
      ['Cache hits', `${c.hits} / ${c.total}`],
      ['Cache misses (slow RAM)', `${c.total - c.hits}`],
    ],
    idea: (s, c) =>
      `RAM is 100× slower than CPU cache. An LRU cache keeps the ${s.cap} most recently used blocks near the processor: on a "hit" it jumps back to the front (${f(c.hitPct, 0)}% hit rate here); on a miss the oldest cold item gets evicted.`,
    goal: G(
      'Reach at least a 50% cache hit rate on this workload.',
      ['Increase cache capacity slots.', 'Press Replay memory trace to step through hits and evictions.'],
      ['Try capacity = 4 or 5 slots.'],
      (_s, c) => c.hitPct >= 50,
      (_s, c) => `Hit rate is ${f(c.hitPct, 0)}%. Add more cache slots until hits ≥ 50%.`
    ),
    predict: Q(
      'When a full LRU cache misses and loads a new item, which existing item does it evict?',
      ['The one unused for the longest time', 'The newest item just used', 'All items at once'],
      0,
      'LRU stands for Least Recently Used.'
    ),
    quiz: [
      Q('Why do caches speed up real software even with small capacity?', ['Temporal locality: programs re-use the same hot data repeatedly', 'Caches invent new memory out of thin air', 'CPUs disable math on hits'], 0, 'A small fast memory captures most repeated reads.'),
      Q('With 1 slot on trace A, B, C, A…, the hit rate is…', ['0% (thrashing every single step)', '100%', '50%'], 0, 'Every new key immediately kicks out the previous one.'),
    ],
    draw(x, s, c, k) {
      const idx = k.t0 == null ? c.steps.length - 1 : Math.min(c.steps.length - 1, Math.floor(k.p * c.steps.length));
      const cur = c.steps[idx];
      T(x, `Access #${idx + 1}: "${cur.key}" → ${cur.hit ? 'CACHE HIT!' : 'MISS (load RAM)'}`, 24, 34, cur.hit ? k.ok : k.no, 18, 'left', 'bold ');
      // Trace strip
      c.steps.forEach((st: { key: string; hit: boolean }, i: number) => {
        const tx = 24 + i * 58;
        x.fillStyle = i === idx ? k.ac : i < idx ? (st.hit ? k.ok : k.no) : k.gr;
        x.fillRect(tx, 62, 48, 32);
        x.strokeStyle = k.ink;
        x.lineWidth = i === idx ? 3 : 1.5;
        x.strokeRect(tx, 62, 48, 32);
        T(x, st.key, tx + 24, 83, i <= idx ? '#fff' : k.ink, 14, 'center', 'bold ');
      });

      // Cache slots
      T(x, 'MRU (Newest)', 42, 146, k.ok, 12, 'left', 'bold ');
      T(x, 'LRU (Next evicted)', 42 + Math.max(1, s.cap - 1) * 105, 146, k.no, 12, 'left', 'bold ');
      for (let i = 0; i < s.cap; i++) {
        const bx = 42 + i * 105;
        const val = cur.state[i] || '—';
        x.fillStyle = val === cur.key ? k.ac : k.sf;
        x.fillRect(bx, 160, 88, 76);
        x.strokeStyle = k.ink;
        x.lineWidth = 3;
        x.strokeRect(bx, 160, 88, 76);
        T(x, val, bx + 44, 208, val === cur.key ? '#fff' : k.ink, 26, 'center', 'bold ');
      }
      captionBanner(x, k, `Hits: ${c.hits}/${c.total} (${f(c.hitPct, 0)}%) — hits jump to slot 1; misses kick out the rightmost slot.`, 312);
    },
  },

  {
    id: 'bloom_filter',
    topic: 'Computer science',
    lvl: 'Advanced',
    name: 'Bloom filters & false positives',
    blurb: 'Check membership in massive databases using just a tiny bit-array—never false negatives, rare false positives!',
    btn: 'Hash & insert items',
    dur: 3,
    snd: { w: 'square', a: 420, b: 680, d: 1.5, n: [659] },
    vars: [
      ['bits', 'Bit-array size m', 16, 128, 16, 48, 'bits'],
      ['items', 'Inserted items n (k=3 hashes)', 4, 20, 2, 10, 'items'],
    ],
    calc: (s) => {
      const kH = 3;
      const fp = Math.pow(1 - Math.exp((-kH * s.items) / s.bits), kH) * 100;
      const fillPct = (1 - Math.exp((-kH * s.items) / s.bits)) * 100;
      return { fp, fillPct };
    },
    formula: (s, c) => `m = ${s.bits} bits, n = ${s.items} items → False positive ≈ ${f(c.fp, 1)}%`,
    main: (c) => ['False positive', c.fp, '%'],
    read: (c) => [
      ['Bit-array filled', `${f(c.fillPct, 0)}%`],
      ['False positive rate', `${f(c.fp, 1)}%`],
      ['False negative rate', '0% (guaranteed!)'],
    ],
    idea: (s, c) =>
      `A Bloom filter hashes each item to 3 positions in a ${s.bits}-bit array and sets those bits to 1. If ANY bit for a query is 0, the item is 100% NOT present! If all 3 bits are 1 from other items' collisions, it gives a "maybe" (${f(c.fp, 1)}% false positive).`,
    goal: G(
      'Store 16 items while keeping false positives below 10%.',
      ['Set items to 16.', 'Widen bit-array size m until false positives drop under 10%.', 'Press Hash & insert items.'],
      ['Try n = 16 and m ≥ 112 bits.'],
      (s, c) => s.items >= 16 && c.fp < 10,
      (s, c) => `Items=${s.items}, false positive=${f(c.fp, 1)}%. Keep n ≥ 16 and raise m until FP < 10%.`
    ),
    predict: Q(
      'If a Bloom filter checks an email and finds one of its bit positions is still 0, the email is…',
      ['100% definitely NOT in the set', 'Maybe in the set', 'Guaranteed present'],
      0,
      'Zero false negatives — inserting an item would have flipped every one of its bits to 1.'
    ),
    quiz: [
      Q('Where do web browsers and databases use Bloom filters?', ['Instant blocked-URL & cache-miss checks without storing full tables', 'Rendering 3D shaders', 'Sorting numbers'], 0, 'Tiny bit vectors save gigabytes of RAM.'),
      Q('When a Bloom filter fills close to 100% ones, its false positive rate…', ['Approaches 100% (everything looks "maybe")', 'Drops to 0%', 'Deletes all items'], 0, 'Overcrowded bits collide with every query.'),
    ],
    draw(x, s, c, k) {
      const cols = 16;
      const rows = Math.ceil(s.bits / cols);
      const frac = k.t0 == null ? c.fillPct / 100 : (c.fillPct / 100) * k.p;
      const setCount = Math.round(s.bits * frac);
      for (let i = 0; i < s.bits; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const bitOn = ((i * 37 + 11) % s.bits) < setCount;
        const bx = 48 + col * 34;
        const by = 64 + row * 28;
        x.fillStyle = bitOn ? k.ac : k.sf;
        x.fillRect(bx, by, 28, 22);
        x.strokeStyle = k.ink;
        x.lineWidth = 1.5;
        x.strokeRect(bx, by, 28, 22);
        T(x, bitOn ? '1' : '0', bx + 14, by + 16, bitOn ? '#fff' : k.mu, 11.5, 'center', 'bold ');
      }
      T(x, `Bit array (${s.bits} bits, ${f(c.fillPct, 0)}% set) → False positives: ${f(c.fp, 1)}%`, 24, 34, k.ink, 15, 'left', 'bold ');
      captionBanner(x, k, 'Any 0 bit = Definitely NOT in set · All 1s = Probably in set (collision risk).', 312);
    },
  },

  {
    id: 'taylor_sin',
    topic: 'Mathematics',
    lvl: 'Advanced',
    name: 'Taylor series approximation',
    blurb: 'Watch simple x, x³ and x⁵ polynomial terms hug the true sine wave closer and closer!',
    btn: 'Stack Taylor terms',
    dur: 3,
    snd: { w: 'sine', a: 280, b: 560, d: 1.5, n: [440] },
    vars: [
      ['terms', 'Polynomial terms N', 1, 5, 1, 2, 'terms'],
      ['xVal', 'Test angle x', 0.5, 4.5, 0.25, 2.5, 'rad'],
    ],
    calc: (s) => {
      const approx = (v: number, nTerms: number) => {
        let sum = 0;
        let term = v;
        for (let k = 0; k < nTerms; k++) {
          sum += term;
          term *= -(v * v) / ((2 * k + 2) * (2 * k + 3));
        }
        return sum;
      };
      const exact = Math.sin(s.xVal);
      const est = approx(s.xVal, s.terms);
      const err = Math.abs(exact - est);
      return { approx, exact, est, err };
    },
    formula: (s, c) => `N=${s.terms} at x=${s.xVal} → Taylor=${f(c.est, 3)} vs sin(x)=${f(c.exact, 3)} (err ${f(c.err, 3)})`,
    main: (c) => ['Approx error', c.err, ''],
    read: (c) => [
      ['Exact sin(x)', f(c.exact, 4)],
      ['Polynomial estimate', f(c.est, 4)],
      ['Absolute error', f(c.err, 4)],
    ],
    idea: (s, c) =>
      `Calculators compute trig functions using Taylor polynomials: x − x³/3! + x⁵/5! − … With ${s.terms} term(s), the curve matches sin(x) cleanly near 0 and reaches x=${s.xVal} rad within error ${f(c.err, 3)}.`,
    goal: G(
      'Approximate sin(3.5 rad) to within 0.05 error.',
      ['Set test angle x to 3.5 rad.', 'Add polynomial terms until error drops below 0.05.', 'Press Stack Taylor terms.'],
      ['Try x = 3.5 rad and N = 4 or 5 terms.'],
      (s, c) => s.xVal >= 3.5 && c.err <= 0.05,
      (s, c) => `At x=${s.xVal}, error is ${f(c.err, 3)}. Reach x ≥ 3.5 with error ≤ 0.05.`
    ),
    predict: Q(
      'A 1-term Taylor approximation sin(x) ≈ x works best when angle x is…',
      ['Very close to 0 radians (small angles)', 'Near 100 radians', 'Only negative'],
      0,
      'Higher powers x³, x⁵ stay tiny near x = 0.'
    ),
    quiz: [
      Q('Why does sin(x)’s Taylor series only use odd powers (x, x³, x⁵)?', ['sin(−x) = −sin(x) is an odd function', 'Even numbers fail in calculus', 'Cosine stole them'], 0, 'Odd symmetry kills every even derivative at x=0.'),
      Q('Adding more Taylor terms extends accurate matching…', ['Farther outward from x = 0', 'Backwards in time', 'Shrinks accuracy'], 0, 'Each higher power bends the polynomial to stay glued longer.'),
    ],
    draw(x, s, c, k) {
      const g = plot(x, k, 68, 48, 516, 220, -4.8, 4.8, -1.8, 1.8, { xLabel: 'Angle x (radians)', yLabel: 'Height y' });
      g.line((v) => Math.sin(v), k.ok);
      const showN = k.t0 == null ? s.terms : Math.max(1, Math.ceil(k.p * s.terms));
      g.line((v) => c.approx(v, showN), k.ac);
      g.labelDot(s.xVal, c.exact, k.ok, 'True sin(x)');
      g.dot(s.xVal, Math.max(-1.8, Math.min(1.8, c.est)), k.ac);
      stepTag(x, k, 1, 'Green: true sin(x)', 78, 56, k.ok);
      stepTag(x, k, 2, `Blue: ${showN}-term polynomial`, 245, 56, k.ac);
      captionBanner(x, k, `Error at x=${s.xVal} rad is ${f(c.err, 4)} — adding higher terms hugs the green sine wave wider!`, 312);
    },
  },

  {
    id: 'matrix_rot2d',
    topic: 'Mathematics',
    lvl: 'Intermediate',
    name: '2D rotation matrices',
    blurb: 'Spin a shape smoothly using a 2×2 cosine/sine rotation matrix and read the rotated coordinates.',
    btn: 'Apply matrix R(θ)',
    dur: 2.5,
    snd: { w: 'triangle', a: 330, b: 495, d: 1.5, n: [440] },
    vars: [['deg', 'Rotation angle θ', -180, 180, 15, 60, '°']],
    calc: (s) => {
      const r = (s.deg * P) / 180;
      const c = Math.cos(r);
      const sn = Math.sin(r);
      // Point (1, 0) rotated
      return { c, sn, rx: c, ry: sn };
    },
    formula: (s, c) => `R(${s.deg}°)·(1,0) = (${f(c.rx, 2)}, ${f(c.ry, 2)})`,
    main: (c) => ['Rotated X', c.rx, ''],
    read: (c) => [
      ['Rotated tip (X′, Y′)', `(${f(c.rx, 2)}, ${f(c.ry, 2)})`],
      ['Matrix top row', `[${f(c.c, 2)}, ${f(-c.sn, 2)}]`],
    ],
    idea: (s, c) =>
      `A 2×2 matrix [[cosθ, −sinθ], [sinθ, cosθ]] spins every point around the origin without changing lengths or angles! Rotating unit vector (1,0) by ${s.deg}° lands at (${f(c.rx, 2)}, ${f(c.ry, 2)}).`,
    goal: G(
      'Rotate unit pointer (1, 0) to point almost straight upward (X′ ≈ 0, Y′ = +1).',
      ['Pick the counter-clockwise rotation angle.', 'Press Apply matrix R(θ).'],
      ['90° turns East (1,0) into North (0,1).'],
      (_s, c) => Math.abs(c.rx) < 0.05 && c.ry > 0.95,
      (_s, c) => `Tip is at (${f(c.rx, 2)}, ${f(c.ry, 2)}). Aim for (0.00, 1.00).`
    ),
    predict: Q(
      'Rotating ANY triangle by 45° with a rotation matrix changes its area by…',
      ['0% — rigid rotations preserve lengths and areas', 'Doubles it', 'Shrinks by half'],
      0,
      'Determinant cos²θ + sin²θ = 1 always.'
    ),
    quiz: [
      Q('What is the determinant of every 2D rotation matrix?', ['+1', '0', '−2'], 0, 'cos²θ + sin²θ = 1 means areas stay unchanged.'),
      Q('In video games, applying R(30°) followed by R(60°) equals…', ['R(90°)', 'R(1800°)', 'R(30°)'], 0, 'Rotations add their angles!'),
    ],
    draw(x, s, _c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const curDeg = s.deg * p;
      const rad = (curDeg * P) / 180;
      const cx = 195;
      const cy = 168;
      const sc = 100;
      x.strokeStyle = k.gr;
      x.lineWidth = 2;
      x.beginPath();
      x.arc(cx, cy, sc, 0, 2 * P);
      x.stroke();
      x.beginPath();
      x.moveTo(cx - 120, cy);
      x.lineTo(cx + 120, cy);
      x.moveTo(cx, cy - 120);
      x.lineTo(cx, cy + 120);
      x.stroke();

      // Original arrow (1,0)
      arrow(x, cx, cy, cx + sc, cy, k.mu, 3);
      // Rotated arrow
      arrow(x, cx, cy, cx + sc * Math.cos(rad), cy - sc * Math.sin(rad), k.ac, 4);
      T(x, `(${f(Math.cos(rad), 2)}, ${f(Math.sin(rad), 2)})`, cx + sc * Math.cos(rad) + 10, cy - sc * Math.sin(rad), k.ac, 12.5, 'left', 'bold ');

      // Live Matrix Card
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(365, 92, 235, 130);
      T(x, `Rotation Matrix R(${f(curDeg, 0)}°)`, 482, 118, k.ink, 14, 'center', 'bold ');
      T(x, `[  ${f(Math.cos(rad), 2)}   ${f(-Math.sin(rad), 2)}  ]`, 482, 156, k.ac, 16, 'center', 'bold ');
      T(x, `[  ${f(Math.sin(rad), 2)}   ${f(Math.cos(rad), 2)}  ]`, 482, 190, k.am, 16, 'center', 'bold ');
      captionBanner(x, k, 'Every pixel in 2D graphics spins via this 2×2 sine/cosine grid!', 312);
    },
  },

  {
    id: 'electrolysis',
    topic: 'Chemistry',
    lvl: 'Beginner',
    name: 'Electrolysis of water',
    blurb: 'Pass electric current through water to split 2H₂O into hydrogen and oxygen gas—spot the exact 2:1 volume ratio!',
    btn: 'Switch on current',
    dur: 3.5,
    snd: { w: 'sine', a: 320, b: 640, d: 2, n: [523] },
    vars: [['amps', 'Electric current', 0.5, 5.0, 0.5, 2.0, 'A']],
    calc: (s) => {
      // Proportional gas mL produced in 60s
      const h2 = s.amps * 7.0;
      const o2 = h2 / 2;
      return { h2, o2 };
    },
    formula: (_s, c) => `2H₂O → 2H₂ (${f(c.h2, 1)} mL) + O₂ (${f(c.o2, 1)} mL)  [Ratio 2 : 1]`,
    main: (c) => ['H₂ gas volume', c.h2, 'mL'],
    read: (c) => [
      ['Hydrogen H₂ (cathode −)', `${f(c.h2, 1)} mL`],
      ['Oxygen O₂ (anode +)', `${f(c.o2, 1)} mL`],
    ],
    idea: (s, c) =>
      `Electricity breaks H₂O molecules apart! Because every water molecule holds 2 hydrogen atoms per 1 oxygen atom, the negative cathode collects TWICE as much H₂ gas (${f(c.h2, 1)} mL) as O₂ at the positive anode (${f(c.o2, 1)} mL) at ${s.amps} A.`,
    goal: G(
      'Collect at least 28 mL of green hydrogen fuel.',
      ['Turn up the electric current.', 'Press Switch on current to bubble both test tubes.'],
      ['Set current ≥ 4.0 A (4.0 × 7 = 28 mL H₂).'],
      (_s, c) => c.h2 >= 28,
      (_s, c) => `Only ${f(c.h2, 1)} mL H₂. Raise current to ≥ 4.0 A.`
    ),
    predict: Q(
      'In water electrolysis, which electrode collects TWICE as much gas?',
      ['Cathode (−): Hydrogen (H₂)', 'Anode (+): Oxygen (O₂)', 'Both equal'],
      0,
      'Formula H₂O has 2 hydrogens for every 1 oxygen.'
    ),
    quiz: [
      Q('How do chemists test the larger gas tube to prove it is Hydrogen?', ['A lit splint makes a squeaky "pop"', 'It turns limewater milky', 'It freezes instantly'], 0, 'H₂ burns rapidly with oxygen making a pop.'),
      Q('Doubling electric current doubles gas production rate because…', ['Twice as many electrons arrive per second', 'Water gets hotter', 'Tubes stretch'], 0, 'Faraday’s law: moles of gas ∝ charge (I × t).'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0 : k.p;
      // Beaker
      x.fillStyle = k.ac;
      x.globalAlpha = 0.2;
      x.fillRect(140, 120, 360, 170);
      x.globalAlpha = 1;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(140, 120, 360, 170);

      // Two inverted tubes: Left (H2, 2x gas) & Right (O2, 1x gas)
      const h2Px = Math.min(110, c.h2 * 2.8) * p;
      const o2Px = h2Px / 2;
      [
        [220, h2Px, 'H₂ (2×)', k.ok],
        [420, o2Px, 'O₂ (1×)', k.am],
      ].forEach(([tx, gas, lbl, col]) => {
        const cx = tx as number;
        const g = gas as number;
        x.fillStyle = k.sf;
        x.fillRect(cx - 28, 60, 56, 170);
        x.fillStyle = col as string;
        x.globalAlpha = 0.35;
        x.fillRect(cx - 28, 60, 56, g);
        x.globalAlpha = 1;
        x.strokeStyle = k.ink;
        x.lineWidth = 2.5;
        x.strokeRect(cx - 28, 60, 56, 170);
        T(x, lbl as string, cx, 48, col as string, 14, 'center', 'bold ');
      });
      stepTag(x, k, 1, `Current: ${s.amps} A`, 22, 22, k.ac);
      captionBanner(x, k, `2H₂O → 2H₂ + O₂ : Hydrogen tube ALWAYS fills twice as fast as Oxygen!`, 312);
    },
  },

  {
    id: 'boyle_law',
    topic: 'Chemistry',
    lvl: 'Beginner',
    name: 'Boyle’s law: squeezing gas',
    blurb: 'Push a piston down at constant temperature and watch gas pressure climb inversely (P × V = constant).',
    btn: 'Compress cylinder',
    dur: 2.5,
    idleAnim: true,
    snd: { w: 'sine', a: 180, b: 420, d: 1.5, n: [392] },
    vars: [['vol', 'Container volume V', 0.5, 4.0, 0.25, 2.0, 'L']],
    calc: (s) => {
      // P1*V1 = 4.0 atm·L
      const P_atm = 4.0 / s.vol;
      return { P_atm };
    },
    formula: (s, c) => `P = (4.0 atm·L) ÷ ${s.vol} L = ${f(c.P_atm, 2)} atm`,
    main: (c) => ['Pressure', c.P_atm, 'atm'],
    read: (c) => [
      ['Gas pressure P', `${f(c.P_atm, 2)} atm`],
      ['P × V constant', '4.00 atm·L'],
    ],
    idea: (s, c) =>
      `With fewer liters of space (${s.vol} L), gas molecules hit the cylinder walls much more often per second! Halving volume doubles pressure (${f(c.P_atm, 2)} atm) as long as temperature stays steady.`,
    goal: G(
      'Compress the gas until pressure reaches 8.0 atm.',
      ['Push volume down.', 'Press Compress cylinder to watch molecule collisions spike.'],
      ['4.0 ÷ 0.5 = 8.0 atm. Set volume to 0.50 L.'],
      (_s, c) => c.P_atm >= 7.9,
      (_s, c) => `Pressure is ${f(c.P_atm, 2)} atm. Squeeze down to 0.50 L for 8.0 atm.`
    ),
    predict: Q(
      'Squeezing a sealed syringe from 2 L down to 1 L (same temp) makes pressure…',
      ['Double (2×)', 'Halve', 'Stay same'],
      0,
      'P₁V₁ = P₂V₂.'
    ),
    quiz: [
      Q('When scuba divers ascend toward the surface and water pressure drops, air bubbles inside lungs…', ['Expand in volume', 'Shrink to zero', 'Turn to ice'], 0, 'Lower outside pressure lets gas expand (so divers must exhale rising!).'),
      Q('Doubling gas volume at fixed temperature cuts pressure to…', ['Half', 'Double', '4×'], 0, 'Inverse proportion P ∝ 1/V.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const curV = 4.0 - (4.0 - s.vol) * p;
      const cylW = 90 + (curV / 4) * 320;
      x.fillStyle = k.gr;
      x.fillRect(90, 100, cylW, 130);
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(90, 100, 410, 130);
      // Piston wall
      x.fillStyle = k.mu;
      x.fillRect(90 + cylW, 100, 16, 130);
      // Bouncing molecules
      for (let i = 0; i < 18; i++) {
        const mx = 105 + ((i * 53 + Math.floor(k.clock * 120 * (4 / curV))) % Math.max(20, cylW - 20));
        const my = 115 + ((i * 37) % 100);
        x.fillStyle = c.P_atm >= 4 ? k.no : k.ac;
        x.beginPath();
        x.arc(mx, my, 4.5, 0, 2 * P);
        x.fill();
      }
      T(x, `V = ${f(curV, 2)} L  →  P = ${f(4 / curV, 2)} atm`, 24, 34, k.ink, 18, 'left', 'bold ');
      captionBanner(x, k, 'Half the room = twice as many wall hits per second = double pressure!', 312);
    },
  },

  {
    id: 'action_potential',
    topic: 'Biology',
    lvl: 'Advanced',
    name: 'Neuron action potential',
    blurb: 'Stimulate a nerve cell past −55 mV threshold to fire an all-or-nothing electrical spike down the axon!',
    btn: 'Zap neuron stimulus',
    dur: 3.5,
    snd: { w: 'sine', a: 220, b: 880, d: 1.5, n: [659] },
    vars: [['stim', 'Input voltage stimulus', 5, 35, 5, 20, 'mV']],
    calc: (s) => {
      const peakStart = -70 + s.stim;
      const fired = peakStart >= -55;
      return { peakStart, fired, maxMv: fired ? 40 : peakStart };
    },
    formula: (s, c) => `−70 + ${s.stim} mV = ${c.peakStart} mV → ${c.fired ? 'FIRES +40 mV spike!' : 'Sub-threshold (fizzles)'}`,
    main: (c) => ['Peak potential', c.maxMv, 'mV'],
    read: (c) => [
      ['Trigger level', `${c.peakStart} mV (need −55 mV)`],
      ['Axon signal', c.fired ? 'ALL-OR-NOTHING SPIKE (+40 mV) ✓' : 'No spike (fizzles out)'],
    ],
    idea: (s, c) =>
      `Resting neurons sit at −70 mV. Only stimuli boosting voltage past −55 mV open voltage-gated Na⁺ channels, launching a full +40 mV spike! Input +${s.stim} mV reaches ${c.peakStart} mV (${c.fired ? 'fires full spike' : 'fails threshold'}).`,
    goal: G(
      'Find the minimum stimulus (+15 mV) that triggers a full +40 mV nerve spike.',
      ['Adjust stimulus until −70 + stim reaches −55 mV.', 'Press Zap neuron stimulus.'],
      ['−70 + 15 = −55 mV threshold!'],
      (s, c) => c.fired && s.stim <= 15,
      (s, c) => `${c.fired ? 'Fires, but find the MINIMUM stimulus.' : `Reached ${c.peakStart} mV; need −55 mV.`}`
    ),
    predict: Q(
      'If a neuron receives twice the minimum threshold stimulus, how big is its action potential spike?',
      ['The exact same height (+40 mV) — all-or-nothing!', 'Twice as tall (+80 mV)', 'Zero'],
      0,
      'Stronger signals fire MORE spikes per second, not taller ones.'
    ),
    quiz: [
      Q('Which ion rushes INTO the neuron to drive the sharp +40 mV upswing?', ['Sodium (Na⁺)', 'Iron (Fe)', 'Helium (He)'], 0, 'Na⁺ floods in, then K⁺ exits to repolarize back down.'),
      Q('During the refractory dip below −70 mV right after firing…', ['The spike cannot fire backward along the axon', 'Voltage explodes to 1000 V', 'The brain shuts off'], 0, 'One-way propagation keeps nerve signals moving forward.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0 : k.p;
      const fired = c.fired;
      const curMv = fired
        ? p < 0.25
          ? -70 + (p / 0.25) * 110
          : p < 0.65
          ? 40 - ((p - 0.25) / 0.4) * 125
          : -85 + 15 * ((p - 0.65) / 0.35)
        : -70 + s.stim * Math.sin(p * P);

      // Neuron Soma + Axon Membrane Tube
      x.fillStyle = k.sf;
      x.strokeStyle = fired ? k.ok : k.no;
      x.lineWidth = 3;
      x.beginPath();
      x.arc(106, 172, 46, 0, 2 * P);
      x.fill();
      x.stroke();
      T(x, 'Soma', 106, 176, k.ink, 13, 'center', 'bold ');

      // Axon cylinder with Myelin Sheaths
      x.fillStyle = '#f1f5f9';
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.fillRect(152, 152, 340, 40);
      x.strokeRect(152, 152, 340, 40);
      [182, 276, 370].forEach((mx) => {
        x.fillStyle = k.ac + '33';
        x.strokeStyle = k.ac;
        x.lineWidth = 2;
        x.beginPath();
        x.roundRect(mx, 142, 68, 60, 10);
        x.fill();
        x.stroke();
      });

      // Na+ Ion Channels opening above axon when threshold -55 mV reached
      if (k.t0 != null) {
        const travelX = fired ? 152 + p * 336 : 152 + Math.sin(p * P) * 76;
        if (fired) {
          for (let i = 0; i < 4; i++) {
            const ionX = 166 + i * 94;
            if (travelX >= ionX - 24) {
              arrow(x, ionX, 110, ionX, 148, k.ok, 2.5);
              T(x, 'Na⁺', ionX, 104, k.ok, 11, 'center', 'bold ');
            }
          }
        }
        x.fillStyle = fired ? k.am : k.no;
        x.beginPath();
        x.arc(travelX, 172, fired ? 11 : 7, 0, 2 * P);
        x.fill();
      }

      // Live Membrane Voltmeter Probe on right
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(508, 84, 96, 176, 10);
      x.fill();
      x.stroke();
      const fillFrac = Math.max(0.05, Math.min(1, (curMv + 90) / 140));
      x.fillStyle = k.gr;
      x.fillRect(542, 104, 28, 112);
      x.fillStyle = curMv >= -55 ? k.ok : k.no;
      x.fillRect(542, 216 - 112 * fillFrac, 28, 112 * fillFrac);
      x.strokeStyle = k.ink;
      x.strokeRect(542, 104, 28, 112);
      T(x, `${f(curMv, 0)} mV`, 556, 240, curMv >= -55 ? k.ok : k.no, 13, 'center', 'bold ');

      stepTag(x, k, 1, `Peak ${c.peakStart} mV vs −55 mV Gate`, 16, 16, fired ? k.ok : k.no);
      captionBanner(
        x,
        k,
        c.fired
          ? 'THRESHOLD REACHED (−55 mV)! Na⁺ channels burst open → full +40 mV nerve spike!'
          : `Sub-threshold (${c.peakStart} mV): too weak to cross −55 mV gate — signal fizzles.`,
        312,
        c.fired ? k.ok : k.no
      );
    },
  },
];
