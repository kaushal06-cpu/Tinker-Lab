import type { SimDef } from '../types/sim';
import { P, T, arrow, captionBanner, f, fm, plot, stepTag } from '../utils/canvasHelpers';
import { G, Q } from '../utils/simLogic';

export const SIMS_NEW_5: SimDef[] = [
  // ================= ROBOTICS & CONTROL =================
  {
    id: 'pid_ctrl',
    topic: 'Robotics & Control',
    lvl: 'Intermediate',
    name: 'PID drone altitude controller',
    blurb: 'Tune Proportional (Kp) and Derivative (Kd) gains so a drone locks smoothly onto target height without oscillating.',
    btn: 'Fly to target height',
    dur: 4,
    snd: { w: 'sine', a: 220, b: 360, d: 2, n: [523] },
    vars: [
      ['kp', 'Proportional gain Kp', 0.5, 6.0, 0.5, 3.0, ''],
      ['kd', 'Derivative damping Kd', 0.0, 4.0, 0.2, 0.4, ''],
    ],
    calc: (s) => {
      // Simulated 2nd-order step response toward target 10 m
      let y = 0;
      let v = 0;
      let maxY = 0;
      const pts: number[] = [0];
      const dt = 0.08;
      for (let i = 1; i <= 60; i++) {
        const err = 10 - y;
        const a = s.kp * err - s.kd * v;
        v += a * dt;
        y += v * dt;
        if (y > maxY) maxY = y;
        pts.push(y);
      }
      const overshoot = Math.max(0, ((maxY - 10) / 10) * 100);
      const settleErr = Math.abs(10 - pts[pts.length - 1]);
      return { pts, overshoot, settleErr, smooth: overshoot <= 10 && settleErr <= 0.4 };
    },
    formula: (s, c) => `Kp = ${s.kp}, Kd = ${s.kd} → Overshoot ${f(c.overshoot, 0)}% · Final error ${f(c.settleErr, 2)} m`,
    main: (c) => ['Overshoot', c.overshoot, '%'],
    read: (c) => [
      ['Overshoot past 10 m', `${f(c.overshoot, 0)}%`],
      ['Final error', `${f(c.settleErr, 2)} m`],
      ['Tuning', c.smooth ? 'Crisp & stable ✓' : 'Bouncy / underdamped'],
    ],
    idea: (s, c) =>
      `Proportional gain (Kp = ${s.kp}) pulls the drone toward 10 m, while Derivative damping (Kd = ${s.kd}) acts like a shock absorber braking speed as it arrives—cutting overshoot to ${f(c.overshoot, 0)}%.`,
    goal: G(
      'Tune the drone to settle cleanly at 10 m with ≤ 10% overshoot and ≤ 0.4 m error.',
      ['Raise Kd damping to tame oscillations.', 'Keep Kp strong enough to reach 10 m on time.', 'Press Fly to target height.'],
      ['Try Kp = 2.5–3.5 and Kd ≥ 2.4.'],
      (_s, c) => c.smooth,
      (_s, c) => `Overshoot ${f(c.overshoot, 0)}%, error ${f(c.settleErr, 2)} m. Raise Kd damping.`
    ),
    predict: Q(
      'Increasing Derivative gain (Kd) in a PID controller acts like…',
      ['Braking/damping to stop overshoot and wobble', 'Removing target height', 'Doubling gravity'],
      0,
      'Derivative reacts to velocity/rate of error change.'
    ),
    quiz: [
      Q('Too much Proportional gain (Kp) with zero damping (Kd = 0) causes…', ['Wild sustained overshoot & oscillation', 'Instant stillness', 'Reverse gravity'], 0, 'The drone overshoots 10 m repeatedly.'),
      Q('Which PID term removes tiny lingering steady-state error over time?', ['Integral (I)', 'Proportional (P)', 'Derivative (D)'], 0, 'Integral accumulates small remaining offset.'),
    ],
    draw(x, _s, c, k) {
      const g = plot(x, k, 68, 48, 396, 218, 0, 4.8, 0, 20, { xLabel: 'Flight time (seconds)', yLabel: 'Height (m)' });
      g.hLine(10, k.ok, 'Target 10 m');

      const lim = k.t0 == null ? c.pts.length - 1 : Math.floor(k.p * (c.pts.length - 1));
      x.strokeStyle = c.smooth ? k.ok : k.ac;
      x.lineWidth = 3.5;
      x.beginPath();
      for (let i = 0; i <= lim; i++) {
        const px = g.X(i * 0.08);
        const py = g.Y(Math.max(0, Math.min(20, c.pts[i])));
        if (i === 0) x.moveTo(px, py);
        else x.lineTo(px, py);
      }
      x.stroke();

      const curH = c.pts[lim];
      const dy = g.Y(Math.max(0, Math.min(20, curH)));
      T(x, '🚁', 540, dy + 8, k.ink, 34, 'center');
      T(x, `${f(curH, 1)} m`, 540, dy + 34, k.ink, 14, 'center', 'bold ');
      stepTag(x, k, 1, 'Kp pulls toward 10m', 425, 22, k.ac);
      stepTag(x, k, 2, 'Kd brakes wobble', 425, 50, k.ok);
      captionBanner(
        x,
        k,
        c.smooth
          ? `Crisp lock! Kp pulls up while Kd damping prevents wild overshoot (${f(c.overshoot, 0)}%).`
          : `Too bouncy (${f(c.overshoot, 0)}% overshoot): raise Kd damping to act like shock absorbers!`,
        312,
        c.smooth ? k.ok : k.am
      );
    },
  },

  {
    id: 'arm_ik',
    topic: 'Robotics & Control',
    lvl: 'Intermediate',
    name: '2-link robotic arm geometry',
    blurb: 'Rotate shoulder and elbow joints to place a factory gripper accurately on a workbench target.',
    btn: 'Move robot arm',
    dur: 2.5,
    snd: { w: 'sawtooth', a: 160, b: 300, d: 1.5, n: [392] },
    vars: [
      ['t1', 'Shoulder angle θ₁', 0, 140, 5, 50, '°'],
      ['t2', 'Elbow bend θ₂', -120, 120, 5, -40, '°'],
    ],
    calc: (s) => {
      const L1 = 1.0;
      const L2 = 0.8;
      const a1 = (s.t1 * P) / 180;
      const a2 = a1 + (s.t2 * P) / 180;
      const xPos = L1 * Math.cos(a1) + L2 * Math.cos(a2);
      const yPos = L1 * Math.sin(a1) + L2 * Math.sin(a2);
      const distGoal = Math.hypot(xPos - 1.2, yPos - 0.8);
      return { xPos, yPos, distGoal, hit: distGoal <= 0.18 };
    },
    formula: (_s, c) => `Gripper = (${f(c.xPos, 2)} m, ${f(c.yPos, 2)} m) · Target error = ${f(c.distGoal, 2)} m`,
    main: (c) => ['Target error', c.distGoal, 'm'],
    read: (c) => [
      ['End effector (X, Y)', `(${f(c.xPos, 2)}, ${f(c.yPos, 2)}) m`],
      ['Distance to target', `${f(c.distGoal, 2)} m`],
    ],
    idea: (_s, c) =>
      `Forward kinematics adds joint vectors: X = L₁cos(θ₁) + L₂cos(θ₁+θ₂). Your gripper reaches (${f(c.xPos, 2)}, ${f(c.yPos, 2)}) m—${c.hit ? 'right inside the target ring!' : `${f(c.distGoal, 2)} m from the green target.`}`,
    goal: G(
      'Touch the green target at (1.20 m, 0.80 m) within 0.18 m.',
      ['Adjust shoulder and elbow angles.', 'Aim the claw onto the green target circle.', 'Press Move robot arm.'],
      ['Try Shoulder θ₁ around 60° and Elbow θ₂ around −65° (or θ₁=10°, θ₂=45°).'],
      (_s, c) => c.hit,
      (_s, c) => `Gripper is ${f(c.distGoal, 2)} m off target. Adjust shoulder and elbow.`
    ),
    predict: Q(
      'The maximum reach of a 2-link arm (L₁ = 1.0 m, L₂ = 0.8 m) is…',
      ['1.8 m (arm stretched straight)', '0.8 m', '1.0 m'],
      0,
      'L₁ + L₂ when elbow angle = 0°.'
    ),
    quiz: [
      Q('Solving joint angles (θ₁, θ₂) from a desired (X, Y) hand location is called…', ['Inverse kinematics', 'Ohm’s law', 'Photosynthesis'], 0, 'Forward: angles → XY; Inverse: XY → angles.'),
      Q('Often two distinct elbow poses (elbow-up and elbow-down) can reach…', ['The exact same (X, Y) target point', 'Zero points', 'Only behind the robot'], 0, 'Symmetry around the reach line creates two solutions.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const base: [number, number] = [200, 260];
      const sc = 115;
      const a1 = ((s.t1 * p) * P) / 180;
      const a2 = a1 + ((s.t2 * p) * P) / 180;
      const j1: [number, number] = [base[0] + sc * Math.cos(a1), base[1] - sc * Math.sin(a1)];
      const j2: [number, number] = [j1[0] + 0.8 * sc * Math.cos(a2), j1[1] - 0.8 * sc * Math.sin(a2)];

      // Target circle at (1.2, 0.8)
      const tx = base[0] + 1.2 * sc;
      const ty = base[1] - 0.8 * sc;
      x.fillStyle = c.hit ? k.ok : k.gr;
      x.beginPath();
      x.arc(tx, ty, 20, 0, 2 * P);
      x.fill();
      x.strokeStyle = k.ok;
      x.lineWidth = 3;
      x.stroke();
      T(x, 'Target', tx, ty - 26, k.ok, 12, 'center', 'bold ');

      // Arm links
      x.strokeStyle = k.ac;
      x.lineWidth = 10;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(...base);
      x.lineTo(...j1);
      x.stroke();
      x.strokeStyle = k.am;
      x.beginPath();
      x.moveTo(...j1);
      x.lineTo(...j2);
      x.stroke();

      [base, j1, j2].forEach(([px, py]) => {
        x.fillStyle = k.ink;
        x.beginPath();
        x.arc(px, py, 7, 0, 2 * P);
        x.fill();
      });
      stepTag(x, k, 1, `Shoulder ${s.t1}°`, 420, 22, k.ac);
      stepTag(x, k, 2, `Elbow ${s.t2}°`, 420, 52, k.am);
      T(x, `Error: ${f(c.distGoal, 2)} m`, 20, 36, k.ink, 18, 'left', 'bold ');
      captionBanner(
        x,
        k,
        c.hit
          ? 'Target reached! Both joint rotations summed cleanly to land on the green target.'
          : 'Each joint angle rotates its link — adjust θ₁ and θ₂ to align the tip inside the green ring.',
        312,
        c.hit ? k.ok : k.mu
      );
    },
  },

  {
    id: 'diff_drive',
    topic: 'Robotics & Control',
    lvl: 'Beginner',
    name: 'Differential-drive rover',
    blurb: 'Command left and right wheel speeds independently to steer straight, carve curves, or spin in place.',
    btn: 'Drive rover',
    dur: 3.5,
    snd: { w: 'triangle', a: 150, b: 240, d: 2, n: [330] },
    vars: [
      ['vl', 'Left wheel speed', -4, 6, 0.5, 3, 'm/s'],
      ['vr', 'Right wheel speed', -4, 6, 0.5, 4, 'm/s'],
    ],
    calc: (s) => {
      const v = (s.vl + s.vr) / 2;
      const w = (s.vr - s.vl) / 0.6; // 0.6 m wheelbase -> rad/s
      const mode =
        Math.abs(s.vl - s.vr) < 0.1
          ? 'Straight line'
          : Math.abs(s.vl + s.vr) < 0.1
          ? 'Spinning in place!'
          : s.vr > s.vl
          ? 'Curving LEFT'
          : 'Curving RIGHT';
      return { v, w, mode };
    },
    formula: (_s, c) => `Forward = ${f(c.v, 2)} m/s · Turn = ${f(c.w, 2)} rad/s (${c.mode})`,
    main: (c) => ['Turn rate', c.w, 'rad/s'],
    read: (c) => [
      ['Forward speed', `${f(c.v, 2)} m/s`],
      ['Rotation rate', `${f(c.w, 2)} rad/s`],
      ['Steering motion', c.mode],
    ],
    idea: (s, c) =>
      `A two-wheeled robot turns without a steering wheel! Forward speed is the average (${f(c.v, 2)} m/s), while turning comes from the difference (${s.vr} − ${s.vl}). Equal and opposite wheels spin cleanly in place.`,
    goal: G(
      'Make the rover spin in place without moving forward (0 m/s forward, ≥ 5 rad/s turn).',
      ['Set left and right wheels to equal speeds in opposite directions.', 'Press Drive rover to watch it pivot on a dime.'],
      ['Try Left = −3 m/s and Right = +3 m/s.'],
      (_s, c) => Math.abs(c.v) < 0.1 && Math.abs(c.w) >= 5,
      (_s, c) => `Forward speed ${f(c.v, 2)} m/s, turn ${f(c.w, 2)} rad/s. Opposite speeds give 0 forward motion.`
    ),
    predict: Q(
      'If the right wheel spins faster forward than the left wheel, the rover curves…',
      ['To the left', 'To the right', 'Strictly straight'],
      0,
      'The faster outer (right) wheel swings the nose leftward.'
    ),
    quiz: [
      Q('Setting Left = +2 m/s and Right = −2 m/s produces…', ['Pure rotation in place (zero turning radius)', 'High-speed straight sprint', 'Complete braking'], 0, 'Average speed is 0 while speed difference is large.'),
      Q('Why do warehouse robots and Roombas love differential drive?', ['Zero-radius pivoting in tight aisles', 'Requires 6 steering axles', 'Only drives backwards'], 0, 'Two driven wheels steer effortlessly anywhere.'),
    ],
    draw(x, s, c, k) {
      let rx = 180;
      let ry = 175;
      let th = 0;
      const steps = k.t0 == null ? 0 : Math.floor(k.p * 90);
      const dt = 0.035;
      x.strokeStyle = k.ac;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(rx, ry);
      for (let i = 0; i < steps; i++) {
        rx += c.v * 24 * Math.cos(th) * dt;
        ry -= c.v * 24 * Math.sin(th) * dt;
        th += c.w * dt;
        x.lineTo(rx, ry);
      }
      x.stroke();

      x.save();
      x.translate(rx, ry);
      x.rotate(-th);
      x.fillStyle = k.am;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.fillRect(-20, -16, 40, 32);
      x.strokeRect(-20, -16, 40, 32);
      arrow(x, 12, 0, 34, 0, k.no, 3);
      x.restore();

      T(x, c.mode, 20, 36, k.ink, 20, 'left', 'bold ');
      T(x, `Left ${s.vl} m/s · Right ${s.vr} m/s`, 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  // ================= CRYPTOGRAPHY & SECURITY =================
  {
    id: 'dh_exchange',
    topic: 'Cryptography & Security',
    lvl: 'Intermediate',
    name: 'Diffie–Hellman key exchange',
    blurb: 'Agree on a secret encryption key across a public room even while an eavesdropper sees every message!',
    btn: 'Exchange public mixes',
    dur: 3.5,
    snd: { w: 'sine', a: 330, b: 660, d: 2, n: [523, 659] },
    vars: [
      ['a', 'Alice’s secret #', 2, 19, 1, 6, ''],
      ['b', 'Bob’s secret #', 2, 19, 1, 15, ''],
      ['p', 'Public prime p (g=5)', 23, 47, 6, 23, ''],
    ],
    calc: (s) => {
      const modPow = (base: number, exp: number, mod: number) => {
        let r = 1;
        for (let i = 0; i < exp; i++) r = (r * base) % mod;
        return r;
      };
      const A = modPow(5, s.a, s.p);
      const B = modPow(5, s.b, s.p);
      const sAlice = modPow(B, s.a, s.p);
      const sBob = modPow(A, s.b, s.p);
      return { A, B, sAlice, sBob, match: sAlice === sBob };
    },
    formula: (s, c) => `Public A = 5^${s.a} mod ${s.p} = ${c.A} · B = ${c.B} → Shared Secret = ${c.sAlice}`,
    main: (c) => ['Shared secret', c.sAlice, ''],
    read: (c) => [
      ['Public A (Eve sees)', c.A],
      ['Public B (Eve sees)', c.B],
      ['Shared secret key', `${c.sAlice} (${c.match ? 'Matched ✓' : ''})`],
    ],
    idea: (_s, c) =>
      `Modular exponentiation works like mixing paint—easy to mix (5^a mod p = ${c.A}), astronomically hard to un-mix for big primes. Alice and Bob arrive at identical key ${c.sAlice} while Eve only sees A=${c.A}, B=${c.B}.`,
    goal: G(
      'Establish a shared secret key greater than 15.',
      ['Adjust Alice’s and Bob’s secret numbers and prime p.', 'Press Exchange public mixes to watch both sides compute identical secrets.'],
      ['Try prime p = 29 or 35+ (or 23) with secrets yielding shared secret > 15.'],
      (_s, c) => c.sAlice > 15 && c.match,
      (_s, c) => `Shared secret is ${c.sAlice}. Tune secrets/prime until secret > 15.`
    ),
    predict: Q(
      'What makes Diffie–Hellman magical in public networks?',
      ['Two strangers create the same secret key over a tapped wire without ever sending the secret itself', 'It turns off the internet', 'Everyone shares the exact same password'],
      0,
      'Modular exponentiation commutes: (g^a)^b = (g^b)^a.'
    ),
    quiz: [
      Q('If Eve intercepts public numbers p, g, A, and B, why can’t she easily find the shared key (for 2048-bit primes)?', ['Discrete logarithm inversion is computationally infeasible', 'Numbers vanish after 1 second', 'Primes are imaginary'], 0, 'Finding exponent a from g^a mod p takes astronomical time at real key sizes.'),
      Q('In Diffie–Hellman, Alice’s private secret "a" is…', ['Never sent across the network', 'Posted publicly to Bob', 'Always 1'], 0, 'Only public power A is transmitted.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0 : k.p;
      // Alice left, Bob right, Eve bottom center
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(40, 75, 160, 120);
      x.strokeRect(440, 75, 160, 120);
      T(x, 'Alice', 120, 102, k.ac, 16, 'center', 'bold ');
      T(x, `Secret a = ${s.a}`, 120, 130, k.ink, 13, 'center');
      T(x, `Sends A = ${c.A}`, 120, 154, k.am, 13, 'center', 'bold ');

      T(x, 'Bob', 520, 102, k.ac, 16, 'center', 'bold ');
      T(x, `Secret b = ${s.b}`, 520, 130, k.ink, 13, 'center');
      T(x, `Sends B = ${c.B}`, 520, 154, k.am, 13, 'center', 'bold ');

      if (p > 0.1) {
        const fly = Math.min(1, p * 1.4);
        arrow(x, 205, 115, 205 + 230 * fly, 115, k.am, 3);
        arrow(x, 435, 160, 435 - 230 * fly, 160, k.am, 3);
      }
      if (p > 0.7 || k.t0 == null) {
        T(x, `Shared Key: ${c.sAlice}`, 120, 182, k.ok, 14, 'center', 'bold ');
        T(x, `Shared Key: ${c.sBob}`, 520, 182, k.ok, 14, 'center', 'bold ');
      }
      stepTag(x, k, 1, 'Pick private secrets', 22, 24, k.ac);
      stepTag(x, k, 2, 'Swap public mixes A & B', 220, 24, k.am);
      stepTag(x, k, 3, 'Both get identical key!', 432, 24, k.ok);
      T(x, `Eve sees public: g=5, p=${s.p}, A=${c.A}, B=${c.B} (cannot invert!)`, 320, 272, k.no, 13.5, 'center', 'bold ');
      captionBanner(x, k, `Magic trick: (5^${s.a})^${s.b} mod ${s.p} == (5^${s.b})^${s.a} mod ${s.p} = ${c.sAlice}!`, 312, k.ok);
    },
  },

  {
    id: 'pass_entropy',
    topic: 'Cryptography & Security',
    lvl: 'Beginner',
    name: 'Password entropy & cracking',
    blurb: 'Compare password length vs alphabet size to see why length dominates brute-force defence.',
    btn: 'Test brute force',
    dur: 3,
    snd: { w: 'square', a: 360, b: 180, d: 2, n: [440] },
    vars: [
      ['len', 'Password length', 4, 16, 1, 8, 'chars'],
      ['pool', 'Charset (26=lower, 62=alnum, 94=all)', 26, 94, 34, 62, ''],
    ],
    calc: (s) => {
      const bits = s.len * Math.log2(s.pool);
      const combos = Math.pow(s.pool, s.len);
      const sec = combos / 1e10; // 10 billion guesses/sec GPU rig
      const years = sec / (86400 * 365);
      return { bits, sec, years };
    },
    formula: (s, c) => `Entropy = ${s.len} × log₂(${s.pool}) = ${f(c.bits, 0)} bits`,
    main: (c) => ['Entropy', c.bits, 'bits'],
    read: (c) => [
      ['Security bits', `${f(c.bits, 0)} bits`],
      ['Time to crack (10B/s)', c.years >= 1 ? `${fm(c.years)} yr` : `${f(c.sec, 1)} s`],
    ],
    idea: (s, c) =>
      `Each extra character multiplies search space by ${s.pool}×! At ${s.len} chars (${f(c.bits, 0)} bits entropy), a cracking GPU rig at 10 billion guesses/sec needs ${c.years >= 1 ? `${fm(c.years)} years` : `${f(c.sec, 1)} seconds`}.`,
    goal: G(
      'Build an uncrackable passphrase with at least 75 bits of entropy.',
      ['Increase password length.', 'Optionally widen character pool.', 'Press Test brute force.'],
      ['Length adds ~6 bits per character.', 'Try 12+ characters with mixed alphanumeric (62).'],
      (_s, c) => c.bits >= 75,
      (_s, c) => `Entropy is ${f(c.bits, 0)} bits. Reach 75+ bits.`
    ),
    predict: Q(
      'Which change adds MORE brute-force resistance to an 8-letter password?',
      ['Adding 4 extra random letters (making it 12 long)', 'Replacing one letter "a" with "@"', 'Capitalizing the first letter only'],
      0,
      'Length multiplies combinations exponentially.'
    ),
    quiz: [
      Q('Adding 1 bit of entropy makes a brute-force search…', ['Twice as hard', '1 guess harder', 'Half as hard'], 0, '2^1 = 2× combinations.'),
      Q('Why do sites throttle failed logins or use slow hashes (Argon2/bcrypt)?', ['To stop attackers trying billions of guesses per second', 'To save screen brightness', 'To shorten passwords'], 0, 'Slowing each guess raises crack time exponentially.'),
    ],
    draw(x, _s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const fill = Math.min(1, (c.bits / 100) * p);
      x.fillStyle = k.gr;
      x.fillRect(60, 120, 520, 38);
      x.fillStyle = c.bits >= 75 ? k.ok : c.bits >= 50 ? k.am : k.no;
      x.fillRect(60, 120, 520 * fill, 38);
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(60, 120, 520, 38);

      T(x, `${f(c.bits * p, 0)} bits entropy`, 60, 98, k.ink, 22, 'left', 'bold ');
      T(
        x,
        `10B guesses/sec GPU rig: ${c.years >= 1 ? `${fm(c.years)} years` : `${f(c.sec, 2)} seconds`}`,
        60,
        210,
        c.bits >= 75 ? k.ok : k.no,
        18,
        'left',
        'bold '
      );
      T(x, 'Length grows difficulty exponentially — use long passphrases!', 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'hash_avalanche',
    topic: 'Cryptography & Security',
    lvl: 'Intermediate',
    name: 'Hash avalanche effect',
    blurb: 'Flip a single bit of input text and watch roughly half of the output hash bits scramble unpredictably.',
    btn: 'Compute & compare hashes',
    dur: 2.5,
    snd: { w: 'square', a: 480, b: 640, d: 1.4, n: [523] },
    vars: [['seed', 'Message variation #', 0, 15, 1, 1, '']],
    calc: (s) => {
      // Deterministic 32-bit avalanche-like mixer (Murmur/FNV style)
      const mix = (n: number) => {
        let h = (0x811c9dc5 ^ n) >>> 0;
        h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
        h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
        return (h ^ (h >>> 16)) >>> 0;
      };
      const baseHash = mix(0);
      const altHash = mix(s.seed);
      const xor = (baseHash ^ altHash) >>> 0;
      let diffBits = 0;
      for (let i = 0; i < 32; i++) if ((xor >>> i) & 1) diffBits++;
      const pct = (diffBits / 32) * 100;
      return { baseHash, altHash, diffBits, pct };
    },
    formula: (s, c) => `Message #${s.seed} vs #0 → ${c.diffBits} of 32 bits flipped (${f(c.pct, 0)}%)`,
    main: (c) => ['Bits changed', c.pct, '%'],
    read: (c) => [
      ['Base hex hash', c.baseHash.toString(16).padStart(8, '0')],
      ['Alt hex hash', c.altHash.toString(16).padStart(8, '0')],
      ['Avalanche flip', `${c.diffBits}/32 bits (${f(c.pct, 0)}%)`],
    ],
    idea: (s, c) =>
      `A cryptographic hash hides patterns via the avalanche effect: even flipping message #0 to #${s.seed} flips ${c.diffBits} of 32 bits (${f(c.pct, 0)}%), destroying any clue about how close two inputs were.`,
    goal: G(
      'Demonstrate the avalanche effect by flipping between 40% and 65% of hash bits.',
      ['Change the message away from #0.', 'Press Compute & compare hashes to inspect bit-by-bit XOR diffs.'],
      ['Try any non-zero message # (e.g. 1, 2, 5).'],
      (s, c) => s.seed > 0 && c.pct >= 40 && c.pct <= 65,
      (s, c) => `Message #${s.seed} changed ${f(c.pct, 0)}% of bits. Pick a non-zero message showing ~50% avalanche.`
    ),
    predict: Q(
      'If two files differ by only ONE single comma, a good SHA-256 hash produces outputs that…',
      ['Differ in roughly 50% of all bits with no visible pattern', 'Differ only in the last digit', 'Match identically'],
      0,
      'Avalanche prevents guessing or reversing nearby inputs.'
    ),
    quiz: [
      Q('Ideal avalanche flip percentage when flipping 1 input bit is…', ['~50% of output bits', '100% every time', '1%'], 0, '50% coin-flip randomness maximizes unpredictability.'),
      Q('Can you reverse a SHA-256 hash back into the original password?', ['No—cryptographic hashes are one-way functions', 'Yes, by subtracting 1', 'Yes, dividing by 256'], 0, 'Information is compressed one-way with nonlinear mixing.'),
    ],
    draw(x, s, c, k) {
      const reveal = k.t0 == null ? 32 : Math.floor(k.p * 32);
      const renderBits = (val: number, compare: number | null, y: number, title: string) => {
        T(x, title, 34, y - 10, k.ink, 13, 'left', 'bold ');
        for (let i = 0; i < 32; i++) {
          const bit = (val >>> (31 - i)) & 1;
          const cBit = compare != null ? (compare >>> (31 - i)) & 1 : bit;
          const changed = compare != null && i < reveal && bit !== cBit;
          const px = 34 + (i % 16) * 36;
          const py = y + Math.floor(i / 16) * 34;
          x.fillStyle = changed ? k.no : bit ? k.ac : k.sf;
          x.fillRect(px, py, 30, 26);
          x.strokeStyle = k.ink;
          x.lineWidth = 1.5;
          x.strokeRect(px, py, 30, 26);
          T(x, bit, px + 15, py + 18, changed || bit ? '#fff' : k.ink, 13, 'center', 'bold ');
        }
      };
      renderBits(c.baseHash, null, 72, `Msg #0 hash (0x${c.baseHash.toString(16).padStart(8, '0')})`);
      renderBits(c.altHash, c.baseHash, 186, `Msg #${s.seed} hash (${c.diffBits}/32 bits flipped)`);
      stepTag(x, k, 'A', 'Blue = 1 · White = 0', 34, 268, k.ac);
      stepTag(x, k, '!', 'Red = bit flipped by tiny edit', 220, 268, k.no);
      captionBanner(
        x,
        k,
        `Changing message #0 → #${s.seed} scrambled ${f(c.pct, 0)}% of bits (${c.diffBits}/32) — impossible to guess backwards!`,
        312
      );
    },
  },

  // ================= ASTRONOMY & ASTROPHYSICS =================
  {
    id: 'wien_star',
    topic: 'Astronomy & Astrophysics',
    lvl: 'Intermediate',
    name: 'Star temperature & colour (Wien’s law)',
    blurb: 'Heat a star from cool red dwarf (3,000 K) to blazing blue supergiant (15,000 K) and read its peak light.',
    btn: 'Scan star spectrum',
    dur: 2.5,
    snd: { w: 'sine', a: 280, b: 560, d: 1.5, n: [523] },
    vars: [['temp', 'Star surface temp', 2800, 15000, 200, 5800, 'K']],
    calc: (s) => {
      const peakNm = Math.round(2898000 / s.temp);
      const band = peakNm > 700 ? 'Infrared (Cool Red Star)' : peakNm < 380 ? 'Ultraviolet (Hot Blue Star)' : 'Visible peak';
      const starCol = s.temp < 4000 ? '#ef4444' : s.temp < 5500 ? '#fb923c' : s.temp < 7000 ? '#fde047' : s.temp < 10000 ? '#f8fafc' : '#60a5fa';
      return { peakNm, band, starCol };
    },
    formula: (s, c) => `λ_peak = 2,898,000 ÷ ${s.temp} K = ${c.peakNm} nm (${c.band})`,
    main: (c) => ['Peak wavelength', c.peakNm, 'nm'],
    read: (c) => [
      ['Peak wavelength λ', `${c.peakNm} nm`],
      ['Spectral zone', c.band],
    ],
    idea: (s, c) =>
      `Hotter objects emit shorter, bluer wavelengths (λ_peak = 2.898×10⁶ ÷ T). Our 5,800 K Sun peaks near green-yellow (~500 nm), whereas ${s.temp} K peaks at ${c.peakNm} nm (${c.band}).`,
    goal: G(
      'Create a blazing hot blue-white star peaking under 300 nm (UV).',
      ['Raise surface temperature above 9,660 K.', 'Press Scan star spectrum to inspect the Planck curve shift.'],
      ['2,898,000 ÷ 300 = 9,660 K.', 'Set temperature ≥ 10,000 K.'],
      (_s, c) => c.peakNm < 300,
      (_s, c) => `Peak is ${c.peakNm} nm. Heat the star past 9,700 K until λ_peak < 300 nm.`
    ),
    predict: Q(
      'In astronomy, blue stars like Rigel are…',
      ['Much hotter than red stars like Betelgeuse', 'Much colder than red stars', 'Made of blue paint'],
      0,
      'Shorter blue wavelengths carry higher thermal energy.'
    ),
    quiz: [
      Q('If Star A is twice as hot as Star B in Kelvin, its peak wavelength is…', ['Half as long', 'Twice as long', 'Unchanged'], 0, 'λ_peak ∝ 1 / T.'),
      Q('Cool human skin (~310 K) peaks in which part of the spectrum?', ['Infrared (~9,350 nm)', 'X-rays', 'Gamma rays'], 0, 'Infrared thermal cameras detect this glow.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      // Glowing pulsing star preview
      const pulseR = 62 + (k.t0 != null ? Math.sin(p * 4 * P) * 4 : 0);
      x.save();
      x.strokeStyle = c.starCol;
      x.globalAlpha = 0.25;
      x.lineWidth = 3;
      x.beginPath();
      x.arc(130, 168, pulseR + 12 + (k.t0 != null ? p * 16 : 0), 0, 2 * P);
      x.stroke();
      x.globalAlpha = 1;
      x.fillStyle = c.starCol;
      x.shadowColor = c.starCol;
      x.shadowBlur = 30 * p;
      x.beginPath();
      x.arc(130, 168, pulseR, 0, 2 * P);
      x.fill();
      x.restore();
      T(x, `${s.temp} K`, 130, 265, k.ink, 16, 'center', 'bold ');

      // Planck curve plot
      const g = plot(x, k, 270, 52, 332, 206, 150, 1200, 0, 1.1, { xLabel: 'Wavelength λ (nm)', yLabel: 'Brightness' });
      // Visible rainbow band (380..700 nm)
      x.fillStyle = k.gr;
      x.fillRect(g.X(380), 52, g.X(700) - g.X(380), 206);
      T(x, 'Visible', (g.X(380) + g.X(700)) / 2, 68, k.mu, 10, 'center', 'bold ');
      const planck = (nm: number) => {
        const u = c.peakNm / nm;
        return Math.pow(u, 5) / Math.max(0.01, Math.exp(4.965 * u) - 1) * 4.55;
      };
      g.area(planck, c.starCol, 0.16);
      g.line(planck, k.ac);
      g.labelDot(Math.min(1200, Math.max(150, c.peakNm)), Math.min(1.05, planck(c.peakNm)), c.starCol, `Peak ${c.peakNm} nm`);

      if (k.t0 != null) {
        const scanNm = 150 + 1050 * p;
        x.strokeStyle = k.am;
        x.setLineDash([4, 3]);
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(g.X(scanNm), 52);
        x.lineTo(g.X(scanNm), 258);
        x.stroke();
        x.setLineDash([]);
        g.dot(scanNm, Math.min(1.05, planck(scanNm)), k.am);
      }
      T(x, 'Shaded band = visible rainbow (380–700 nm). Hotter stars shift peak left toward blue/UV!', 20, 328, k.mu, 11.5, 'left', 'bold ');
    },
  },

  {
    id: 'exo_transit',
    topic: 'Astronomy & Astrophysics',
    lvl: 'Intermediate',
    name: 'Exoplanet transit light curve',
    blurb: 'Detect hidden planets light-years away by measuring the tiny dip in starlight when a planet crosses its face.',
    btn: 'Observe transit',
    dur: 3.5,
    snd: { w: 'sine', a: 360, b: 280, d: 2, n: [392] },
    vars: [['rp', 'Planet radius (vs star %)', 2, 20, 1, 10, '%']],
    calc: (s) => {
      const dipPct = Math.pow(s.rp / 100, 2) * 100;
      return { dipPct, minBright: 100 - dipPct };
    },
    formula: (s, c) => `Dip = (R_p / R_star)² = (${s.rp / 100})² = ${f(c.dipPct, 2)}% brightness drop`,
    main: (c) => ['Transit dip', c.dipPct, '%'],
    read: (c) => [
      ['Starlight blocked', `${f(c.dipPct, 2)}%`],
      ['Minimum brightness', `${f(c.minBright, 2)}%`],
    ],
    idea: (s, c) =>
      `Astronomers can rarely photograph distant exoplanets directly. Instead, telescopes like Kepler watch star brightness: a planet ${s.rp}% the star’s radius blocks (${s.rp / 100})² = ${f(c.dipPct, 2)}% of its light every orbit.`,
    goal: G(
      'Detect an Earth-like tiny transit blocking 0.25% or less of starlight.',
      ['Shrink the planet radius vs the star.', 'Press Observe transit to trace the light dip.'],
      ['0.05² = 0.0025 = 0.25%.', 'Set planet radius ≤ 5%.'],
      (_s, c) => c.dipPct <= 0.25,
      (_s, c) => `Dip is ${f(c.dipPct, 2)}%. Shrink planet radius until dip ≤ 0.25%.`
    ),
    predict: Q(
      'Doubling an exoplanet’s radius makes its transit dip in starlight…',
      ['4 times deeper (area ∝ r²)', '2 times deeper', 'Unchanged'],
      0,
      'Planets block a circular disc area πr².'
    ),
    quiz: [
      Q('How do astronomers know a transit is a real orbiting planet rather than a random flicker?', ['The exact same dip repeats periodically every orbital period', 'The star turns green', 'The planet honks'], 0, 'Periodic repeating transits confirm orbital period and radius.'),
      Q('A Jupiter-sized planet (~10% of Sun’s radius) blocks about what percent of sunlight?', ['1.0%', '10%', '50%'], 0, '(0.10)² = 0.01 = 1%.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.5 : k.p;
      // Star face + passing planet silhouette
      const sx = 140;
      const sy = 145;
      const sr = 72;
      x.fillStyle = k.am;
      x.beginPath();
      x.arc(sx, sy, sr, 0, 2 * P);
      x.fill();
      const px = sx - 110 + p * 220;
      const pr = (s.rp / 100) * sr;
      x.fillStyle = '#0f172a';
      x.beginPath();
      x.arc(px, sy, Math.max(3, pr), 0, 2 * P);
      x.fill();

      // Light curve plot
      const g = plot(x, k, 282, 54, 318, 200, 0, 1, 95, 100.8, { xLabel: 'Planet orbit progress', yLabel: 'Star light (%)' });
      const brightAt = (u: number) => {
        const d = Math.abs(u - 0.5);
        return d < 0.22 ? 100 - c.dipPct * Math.min(1, (0.22 - d) / 0.05) : 100;
      };
      g.area(brightAt, k.ac, 0.12, 95);
      g.line(brightAt, k.ac);
      g.labelDot(p, brightAt(p), k.no, `${f(brightAt(p), 2)}%`);
      T(x, `Light dip: −${f(c.dipPct, 2)}%`, 20, 36, k.ink, 18, 'left', 'bold ');
      T(x, 'Watch the flat-bottomed dip in starlight right as the dark planet crosses in front!', 20, 328, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'grav_lens',
    topic: 'Astronomy & Astrophysics',
    lvl: 'Advanced',
    name: 'Gravitational lensing',
    blurb: 'Watch a massive galaxy bend spacetime like a cosmic magnifying glass to warp background starlight into rings.',
    btn: 'Align galaxy lens',
    dur: 3,
    snd: { w: 'sine', a: 180, b: 360, d: 2, n: [440, 659] },
    vars: [
      ['mass', 'Cluster mass', 1, 10, 1, 5, '×10¹⁴ M☉'],
      ['off', 'Alignment offset', 0, 50, 5, 15, 'px'],
    ],
    calc: (s) => {
      const rE = 18 + s.mass * 5.2;
      const isRing = s.off <= 5;
      return { rE, isRing };
    },
    formula: (s, c) => `Einstein radius θ_E = ${f(c.rE, 0)} arcsec · Offset ${s.off} → ${c.isRing ? 'Einstein Ring!' : 'Bent Arcs'}`,
    main: (c) => ['Einstein radius', c.rE, '"'],
    read: (c) => [
      ['Einstein radius', `${f(c.rE, 0)} px`],
      ['Lensed shape', c.isRing ? 'Complete Einstein Ring ✓' : 'Split distorted arcs'],
    ],
    idea: (s, c) =>
      `General relativity predicts mass curves spacetime itself, bending light from galaxies far behind. Perfect alignment (${s.off} px → 0) focuses background light into a glowing ${c.isRing ? 'Einstein Ring' : 'pair of arcs'}.`,
    goal: G(
      'Form a complete glowing Einstein Ring around a massive galaxy.',
      ['Set alignment offset to 0.', 'Increase cluster mass to ≥ 6 for a wide ring.', 'Press Align galaxy lens.'],
      ['Set Offset = 0 and Mass ≥ 6.'],
      (s, c) => c.isRing && s.mass >= 6,
      (s) => `Offset is ${s.off}, mass is ${s.mass}. Center offset to 0 with mass ≥ 6.`
    ),
    predict: Q(
      'When a foreground galaxy aligns dead-center in front of a distant quasar, astronomers see…',
      ['A circular Einstein Ring', 'Complete darkness forever', 'A square shadow'],
      0,
      'Light bends symmetrically around every side of the lens.'
    ),
    quiz: [
      Q('Gravitational lensing proves that gravity bends light because…', ['Mass curves spacetime itself', 'Space is filled with water', 'Light has heavy iron atoms'], 0, 'Photons follow curved geodesics in warped spacetime.'),
      Q('Astrophysicists use gravitational lensing to weigh invisible…', ['Dark matter in galaxy clusters', 'Comet dust only', 'Sound waves'], 0, 'Bending strength reveals total mass—visible plus dark matter.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const cx = 320;
      const cy = 172;
      // Dark cosmos sky
      x.fillStyle = '#0b1020';
      x.fillRect(30, 46, 580, 250);

      // Lensed blue arcs or ring
      const offShow = k.t0 == null ? s.off : 45 - (45 - s.off) * p;
      x.strokeStyle = '#38bdf8';
      x.lineWidth = 6;
      if (offShow <= 6) {
        x.beginPath();
        x.arc(cx, cy, c.rE, 0, 2 * P);
        x.stroke();
      } else {
        const shrink = Math.max(0.4, 1.3 - offShow / 45);
        x.beginPath();
        x.arc(cx - offShow * 0.4, cy, c.rE, -shrink, shrink);
        x.stroke();
        x.beginPath();
        x.arc(cx + offShow * 0.4, cy, c.rE * 0.85, P - shrink * 0.7, P + shrink * 0.7);
        x.stroke();
      }

      // Foreground golden galaxy core
      x.fillStyle = '#fde047';
      x.beginPath();
      x.arc(cx, cy, 10 + s.mass * 1.4, 0, 2 * P);
      x.fill();
      T(x, 'Heavy galaxy bends spacetime', cx, cy + 16 + s.mass * 1.4 + 14, '#fde047', 11.5, 'center', 'bold ');
      stepTag(x, k, 1, 'Distant galaxy behind', 40, 56, k.ac);
      stepTag(x, k, 2, 'Gravity bends light rays', 410, 56, k.am);
      captionBanner(
        x,
        k,
        offShow <= 6
          ? 'Aligned dead-center! Light bends equally all around into a complete glowing Einstein Ring.'
          : 'Slightly off-center: background starlight stretches into curved blue arcs.',
        312
      );
    },
  },

  // ================= MATERIALS & ENGINEERING =================
  {
    id: 'youngs_mod',
    topic: 'Materials & Engineering',
    lvl: 'Intermediate',
    name: 'Stress, strain & Young’s modulus',
    blurb: 'Pull steel, aluminium, or nylon rods in a tensile rig and watch stiffness govern stretch.',
    btn: 'Pull test specimen',
    dur: 3,
    snd: { w: 'sawtooth', a: 140, b: 220, d: 2, n: [330] },
    vars: [
      ['force', 'Pulling force', 5, 100, 5, 40, 'kN'],
      ['eMod', 'Stiffness E (3=nylon, 70=Al, 200=steel)', 10, 200, 10, 70, 'GPa'],
    ],
    calc: (s) => {
      // Cross-section 2 cm² = 2e-4 m², length 1.0 m
      const stressMPa = (s.force * 1000) / 2e-4 / 1e6; // MPa
      const strainPct = (stressMPa / (s.eMod * 1000)) * 100;
      const stretchMm = (strainPct / 100) * 1000;
      return { stressMPa, strainPct, stretchMm };
    },
    formula: (_s, c) => `Stress σ = ${f(c.stressMPa, 0)} MPa · Stretch = σ ÷ E = ${f(c.stretchMm, 2)} mm`,
    main: (c) => ['Elongation', c.stretchMm, 'mm'],
    read: (c) => [
      ['Stress (Force/Area)', `${f(c.stressMPa, 0)} MPa`],
      ['Stretch (1 m rod)', `${f(c.stretchMm, 2)} mm`],
    ],
    idea: (_s, c) =>
      `Young’s modulus E measures stiffness: Stress ÷ Strain. Pulling this rod creates ${f(c.stressMPa, 0)} MPa of stress and stretches a 1 m bar by ${f(c.stretchMm, 2)} mm. Stiff steel (200 GPa) stretches nearly 3× less than aluminium (70 GPa).`,
    goal: G(
      'Support an 80 kN load with 2.00 mm or less stretch.',
      ['Set pulling force to 80 kN.', 'Choose a stiff enough material (Young’s modulus E).', 'Press Pull test specimen.'],
      ['At 80 kN (400 MPa), you need E = 200 GPa (steel) for 2.00 mm stretch.'],
      (s, c) => s.force >= 80 && c.stretchMm <= 2.0,
      (s, c) => `At ${s.force} kN stretching ${f(c.stretchMm, 2)} mm. Support ≥ 80 kN with ≤ 2.00 mm stretch.`
    ),
    predict: Q(
      'Which material has the highest Young’s modulus (stiffest under load)?',
      ['Steel (~200 GPa)', 'Rubber (~0.05 GPa)', 'Nylon (~3 GPa)'],
      0,
      'Higher E means far smaller strain per unit stress.'
    ),
    quiz: [
      Q('Engineering Stress equals…', ['Force ÷ Cross-sectional area', 'Mass × temperature', 'Length × width'], 0, 'Units: Pascals (N/m²).'),
      Q('Doubling a steel cable’s cross-sectional area cuts stress by…', ['Half', 'Double', 'Quadruple'], 0, 'Thicker cables spread force over twice the area.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0 : k.p;
      const dx = Math.min(90, c.stretchMm * 4) * p;
      // Left anchor + specimen rod
      x.fillStyle = k.mu;
      x.fillRect(60, 120, 30, 100);
      x.fillStyle = s.eMod >= 180 ? '#64748b' : s.eMod >= 60 ? '#cbd5e1' : k.am;
      x.fillRect(90, 152, 280 + dx, 36);
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(90, 152, 280 + dx, 36);
      arrow(x, 380 + dx, 170, 480 + dx, 170, k.no, 5);
      T(x, `${s.force} kN`, 430 + dx, 152, k.no, 16, 'center', 'bold ');
      T(x, `E = ${s.eMod} GPa · Stretch = ${f(c.stretchMm * p, 2)} mm`, 20, 36, k.ink, 18, 'left', 'bold ');
      T(x, 'Within the elastic limit, ΔL = (F·L) ÷ (A·E).', 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'thermal_gap',
    topic: 'Materials & Engineering',
    lvl: 'Beginner',
    name: 'Thermal expansion & bridges',
    blurb: 'Heat a long steel bridge span from winter frost to summer heatwaves and size the expansion joint.',
    btn: 'Apply summer heat',
    dur: 3,
    snd: { w: 'sine', a: 220, b: 300, d: 2, n: [330] },
    vars: [
      ['len', 'Bridge span length', 20, 200, 10, 100, 'm'],
      ['dt', 'Temp swing ΔT', 10, 60, 5, 40, '°C'],
    ],
    calc: (s) => {
      // Steel alpha = 12e-6 / °C
      const dLmm = s.len * 12e-6 * s.dt * 1000;
      return { dLmm };
    },
    formula: (s, c) => `ΔL = ${s.len} m × 12×10⁻⁶ × ${s.dt}°C = ${f(c.dLmm, 1)} mm`,
    main: (c) => ['Expansion ΔL', c.dLmm, 'mm'],
    read: (c) => [['Steel growth ΔL', `${f(c.dLmm, 1)} mm`]],
    idea: (s, c) =>
      `Atoms jiggle farther apart when heated! A ${s.len} m steel bridge swells by ${f(c.dLmm, 1)} mm over a ${s.dt}°C swing—enough to buckle roadways upward without comb-like expansion joints.`,
    goal: G(
      'Compute the joint gap needed for a 150 m span experiencing a 50°C seasonal swing.',
      ['Set length to 150 m and ΔT to 50°C.', 'Press Apply summer heat to watch the steel expand cleanly into its gap.'],
      ['150 × 12e-6 × 50 × 1000 = 90.0 mm.'],
      (s, _c) => s.len === 150 && s.dt === 50,
      (s) => `Current length ${s.len} m, swing ${s.dt}°C. Set to 150 m and 50°C.`
    ),
    predict: Q(
      'Why do long bridges and train tracks have metal tooth gaps between sections?',
      ['To leave room for thermal expansion on hot days without buckling', 'To make tires noisy', 'To catch rainwater'],
      0,
      'Metal expands proportionally to length and ΔT.'
    ),
    quiz: [
      Q('Thermal expansion ΔL grows directly proportional to…', ['Original length × ΔT × expansion coefficient α', 'Bridge color', 'Wind direction'], 0, 'ΔL = α · L₀ · ΔT.'),
      Q('Doubling a steel span’s length doubles its expansion in millimeters for the same heatwave.', ['True', 'False', 'Only on Tuesdays'], 0, 'Every meter expands by the same percentage.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0 : k.p;
      const growPx = Math.min(36, (c.dLmm / 140) * 36) * p;
      x.fillStyle = '#64748b';
      x.fillRect(60, 145, 220 + growPx, 46);
      x.fillRect(320, 145, 220, 46);
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(60, 145, 220 + growPx, 46);
      x.strokeRect(320, 145, 220, 46);

      // Gap highlight
      x.fillStyle = k.am;
      x.fillRect(280 + growPx, 145, Math.max(2, 40 - growPx), 46);
      T(x, `Expansion ΔL = +${f(c.dLmm * p, 1)} mm`, 20, 36, k.ink, 20, 'left', 'bold ');
      T(x, `Span ${s.len} m · ΔT = +${s.dt}°C`, 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'beam_bend',
    topic: 'Materials & Engineering',
    lvl: 'Advanced',
    name: 'Beam bending deflection (L³)',
    blurb: 'Discover why doubling a balcony’s overhang length makes tip sag jump 8 times worse—and how thickness fights back.',
    btn: 'Load the beam',
    dur: 3,
    snd: { w: 'sawtooth', a: 120, b: 190, d: 2, n: [262] },
    vars: [
      ['L', 'Overhang length L', 1.0, 4.0, 0.5, 2.0, 'm'],
      ['h', 'Beam thickness h', 0.1, 0.4, 0.05, 0.2, 'm'],
    ],
    calc: (s) => {
      // Cantilever tip deflection δ = (F L³) / (3 E I), I = b h³/12; normalized realistic mm for 5 kN load
      const sag = (5 * Math.pow(s.L, 3)) / (3 * 70 * Math.pow(s.h, 3)) * 8;
      return { sag, safe: sag <= 15 };
    },
    formula: (s, c) => `δ ∝ (${s.L} m)³ ÷ (${s.h} m)³ = ${f(c.sag, 1)} mm tip sag`,
    main: (c) => ['Tip sag δ', c.sag, 'mm'],
    read: (c) => [
      ['Tip deflection', `${f(c.sag, 1)} mm`],
      ['Code limit (≤ 15 mm)', c.safe ? 'Passes ✓' : 'Excessive sag!'],
    ],
    idea: (s, c) =>
      `Cantilever deflection scales with length cubed (L³) divided by thickness cubed (h³)! A ${s.L} m beam of thickness ${s.h} m sags ${f(c.sag, 1)} mm. Vertical I-beams win because tall thickness h³ skyrockets stiffness.`,
    goal: G(
      'Support a bold 3.0 m overhang safely within the 15 mm deflection limit.',
      ['Set overhang length to 3.0 m.', 'Increase beam thickness h until sag ≤ 15 mm.', 'Press Load the beam.'],
      ['Try L = 3.0 m and h ≥ 0.25 m (or 0.30 m).'],
      (s, c) => s.L >= 3.0 && c.safe,
      (s, c) => `At L=${s.L} m, sag is ${f(c.sag, 1)} mm. Make L ≥ 3.0 m and thicken beam until sag ≤ 15 mm.`
    ),
    predict: Q(
      'Doubling a diving board’s overhang length (same thickness & jumper) increases tip sag by…',
      ['8 times (2³)', '2 times', '4 times'],
      0,
      'Cantilever deflection scales as L³.'
    ),
    quiz: [
      Q('Why do steel floor joists stand tall vertically instead of lying flat?', ['Stiffness scales with height cubed (h³)', 'They look taller', 'Gravity pulls sideways'], 0, 'Moment of inertia I = bh³/12 heavily rewards vertical depth.'),
      Q('Doubling beam thickness h reduces bending sag by…', ['8 times (1/2³)', 'Half', 'Zero change'], 0, 'Cubed thickness makes the cross-section vastly stiffer.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const lenPx = 110 + s.L * 95;
      const thickPx = 10 + s.h * 60;
      const sagPx = Math.min(95, c.sag * 1.4) * p;
      // Wall clamp
      x.fillStyle = k.mu;
      x.fillRect(60, 70, 32, 190);
      // Curved bent beam
      x.strokeStyle = c.safe ? k.ok : k.no;
      x.lineWidth = thickPx;
      x.lineCap = 'butt';
      x.beginPath();
      x.moveTo(92, 130);
      x.quadraticCurveTo(92 + lenPx * 0.55, 130 + sagPx * 0.25, 92 + lenPx, 130 + sagPx);
      x.stroke();

      // Load weight arrow at tip
      arrow(x, 92 + lenPx, 70 + sagPx, 92 + lenPx, 120 + sagPx, k.am, 4);
      T(x, 'Top stretches (tension)', 110, 108, k.mu, 11, 'left', 'bold ');
      T(x, 'Bottom squashes (compression)', 110, 178, k.mu, 11, 'left', 'bold ');
      T(x, `Sag: ${f(c.sag * p, 1)} mm`, 20, 36, c.safe ? k.ok : k.no, 20, 'left', 'bold ');
      captionBanner(
        x,
        k,
        c.safe
          ? `Safe (${f(c.sag, 1)} mm ≤ 15 mm): vertical depth h³ resists bending far better than length L³.`
          : `Excessive sag (${f(c.sag, 1)} mm)! Double length = 8× sag — increase beam thickness h.`,
        312,
        c.safe ? k.ok : k.no
      );
    },
  },
];
