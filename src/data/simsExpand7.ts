import type { SimDef } from '../types/sim';
import { f, fm, makeExpLab } from './expLabFactory';
import { G, Q } from '../utils/simLogic';

export const SIMS_EXPAND_7: SimDef[] = [
  // ===== Robotics & Control (+14 -> 20) =====
  makeExpLab({
    id: 'robo_pwm_servo',
    topic: 'Robotics & Control',
    lvl: 'Beginner',
    name: 'PWM duty cycle & DC motor speed',
    blurb: 'Rapidly pulse a digital 12 V switch ON and OFF thousands of times/sec—control smooth rover wheel RPM effortlessly!',
    btn: 'Pulse motor PWM',
    vars: [['duty', 'PWM Duty Cycle %', 10, 100, 10, 60, '%']],
    calc: (s) => {
      const avgV = 12 * (s.duty / 100);
      const rpm = Math.round(s.duty * 3.2);
      return { avgV, rpm };
    },
    formula: (s, c) => `${s.duty}% Duty × 12 V = ${f(c.avgV, 1)} V Average → Wheel = ${c.rpm} RPM`,
    main: (c) => ['Wheel speed', c.rpm, 'RPM'],
    read: (c) => [
      ['Effective DC voltage', `${f(c.avgV, 1)} V`],
      ['Motor spin speed', `${c.rpm} RPM`],
    ],
    idea: (_s, c) =>
      `Microcontrollers cannot output smooth 7.2 V analog levels directly! Instead, flipping 12 V pins ON 60% of every millisecond yields smooth ${f(c.avgV, 1)} V motor inertia (${c.rpm} RPM) with tiny heat!`,
    goal: G(
      'Cruise a rover smoothly at ~256 RPM using an 80% PWM duty signal.',
      ['Dial PWM duty cycle to 80%.', 'Press Pulse motor PWM.'],
      ['80% × 3.2 = 256 RPM (9.6 V average)!'],
      (s) => s.duty === 80,
      (s, c) => `Duty=${s.duty}% (${c.rpm} RPM). Set PWM duty to 80%!`
    ),
    predict: Q('Why do robot motor controllers pulse 12 V ON/OFF (PWM) instead of putting a hot resistive dimmer knob in series?', ['Switching transistors stay nearly 98% efficient with minimal wasted heat!', 'Resistors melt instantly', 'Motors need square waves'], 0, 'Fully ON or fully OFF wastes almost zero power as I²R heat!'),
    quiz: [
      Q('At 50% PWM duty cycle on a 5 V microcontroller pin, average analog voltage reads…', ['2.5 V', '5.0 V', '0.5 V'], 0, 'V_avg = V_cc × Duty!'),
      Q('Hobby RC servo horns usually map 1.0 ms..2.0 ms PWM pulses every 20 ms to…', ['Exact horn angles (0° to 180°)', 'Battery percentage', 'Sound loudness'], 0, 'Standardized pulse-width position control!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: `PWM ${s.duty}%`,
      loadLbl: `${c.rpm} RPM`,
      flowSpeed: 0.08 + (s.duty / 100) * 0.35,
      dotCount: Math.max(4, Math.round(s.duty / 6)),
      gaugePct: s.duty / 100,
      step1: `${s.duty}% Duty (${f(c.avgV, 1)} V)`,
      step2: `${c.rpm} RPM`,
      banner: 'Rapid digital ON/OFF pulses regulate motor inertia smoothly without wasting power!',
    }),
  }),
  makeExpLab({
    id: 'robo_encoder_odom',
    topic: 'Robotics & Control',
    lvl: 'Beginner',
    name: 'Wheel optical encoder ticks & distance',
    blurb: 'Count infrared beam flashes spinning past slotted wheel discs—track rover centimeters without GPS!',
    btn: 'Roll wheel encoder',
    vars: [
      ['ticks', 'Encoder ticks counted', 40, 400, 40, 200, 'ticks'],
      ['wheelCm', 'Wheel diameter D', 4, 16, 2, 10, 'cm'],
    ],
    calc: (s) => {
      const ppr = 40; // 40 ticks/rev
      const revs = s.ticks / ppr;
      const distCm = revs * Math.PI * s.wheelCm;
      return { revs, distCm };
    },
    formula: (_s, c) => `${f(c.revs, 1)} turns × πD = ${f(c.distCm, 1)} cm traveled!`,
    main: (c) => ['Distance rolled', c.distCm, 'cm'],
    read: (c) => [
      ['Wheel revolutions', `${f(c.revs, 2)} turns`],
      ['Linear odometry', `${f(c.distCm, 1)} cm`],
    ],
    idea: (_s, c) =>
      `Multiplying wheel turns by circumference πD turns optical light-slot flashes directly into ${f(c.distCm, 1)} cm warehouse odometry—until slick mud causes wheel slip!`,
    goal: G(
      'Drive a 10 cm wheel robot almost exactly 157 cm (1.57 meters) forward!',
      ['Keep wheel diameter at 10 cm (circumference 31.4 cm).', 'Count exactly 5.0 full wheel turns (200 ticks).', 'Press Roll wheel encoder.'],
      ['200 ticks ÷ 40 = 5 turns × π×10 = 157.1 cm!'],
      (_s, c) => Math.abs(c.distCm - 157.1) <= 3,
      (_s, c) => `Rolled ${f(c.distCm, 1)} cm. Aim 10 cm wheel × 200 ticks!`
    ),
    predict: Q('Why do "Quadrature" wheel encoders use TWO offset optical sensors A & B 90° out of phase?', ['So the robot knows whether wheels spun FORWARD or BACKWARD instantly!', 'To double wheel grip', 'For brighter LEDs'], 0, 'Phase order A-before-B vs B-before-A detects spin direction cleanly!'),
    quiz: [
      Q('Odometry drifts over long warehouse halls mainly because…', ['Tiny wheel slippage & tire wear accumulate cumulative position error', 'Math breaks down', 'Gravity pulls backward'], 0, 'Why robots fuse encoders with LiDAR/IMU landmarks!'),
      Q('Circumference of an 8 cm diameter robot wheel equals…', ['8 × π ≈ 25.1 cm', '16 cm', '64 cm'], 0, 'C = π × D.'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'spin',
      angleRad: 0.5,
      radiusPct: s.wheelCm / 16,
      speedScale: 0.8 + s.ticks / 220,
      emoji: '⚙️',
      centerLabel: `${f(c.distCm, 1)} cm`,
      step1: `${s.ticks} Ticks (${f(c.revs, 1)} rev)`,
      step2: `${f(c.distCm, 1)} cm Odometry ✓`,
      banner: 'Counting optical disc ticks × πD lets robots measure exact floor distance!',
    }),
  }),
  makeExpLab({
    id: 'robo_gear_torque_rpm',
    topic: 'Robotics & Control',
    lvl: 'Intermediate',
    name: 'Gearbox ratio: Climbing torque vs top speed',
    blurb: 'Swap a speedy 1:1 motor pinion for a 6:1 heavy planetary gearbox—climb steep stairs instead of stalling!',
    btn: 'Test robot gearbox',
    vars: [['ratio', 'Gearbox reduction ratio (:1)', 1, 10, 1, 5, ':1']],
    calc: (s) => {
      const motorRpm = 600;
      const motorTorque = 0.8;
      const outRpm = motorRpm / s.ratio;
      const outTorque = motorTorque * s.ratio * 0.92;
      return { outRpm, outTorque };
    },
    formula: (s, c) => `${s.ratio}:1 Gear → ${f(c.outRpm, 0)} RPM · Output Torque = ${f(c.outTorque, 1)} N·m`,
    main: (c) => ['Wheel torque', c.outTorque, 'N·m'],
    read: (c) => [
      ['Output wheel speed', `${f(c.outRpm, 0)} RPM`],
      ['Climbing wheel torque', `${f(c.outTorque, 1)} N·m`],
    ],
    idea: (_s, c) =>
      `Gears conserve Power (Torque × Speed)! Stepping a high-rev motor down 6:1 slows output RPM 6× while multiplying hill-climbing torque into ${f(c.outTorque, 1)} N·m muscle!`,
    goal: G(
      'Scale wheel muscle cleanly past 5.8 N·m to haul rescue payloads up steep rubble!',
      ['Gear down ratio ≥ 8:1 for brute mechanical advantage.', 'Press Test robot gearbox.'],
      ['8:1 ratio delivers 5.9 N·m!'],
      (_s, c) => c.outTorque >= 5.8,
      (_s, c) => `Torque=${f(c.outTorque, 1)} N·m. Select ratio ≥ 8:1!`
    ),
    predict: Q('Wait—can an ideal gearbox create extra mechanical POWER (Watts = Torque × ω)?', ['No! Boosting torque 5× ALWAYS slows angular spin speed by at least 5×', 'Yes doubles watts', 'Only bevel gears'], 0, 'Conservation of energy trades speed cleanly for force!'),
    quiz: [
      Q('Small 10-tooth motor gear driving a giant 50-tooth wheel gear yields what reduction ratio?', ['5:1 (5× more torque, 1/5th RPM)', '1:5 speed overdrive', '50:1'], 0, 'Driven teeth ÷ Driver teeth!'),
      Q('Why do electric combat/warehouse robots spin tiny brushless motors at 10,000+ RPM through planetary gearboxes?', ['High-RPM motors are lightweight and compact while gears convert speed cleanly into massive wheel torque', 'Gears store electricity', 'Magnetics vanish'], 0, 'Power density scales smoothly with motor RPM!'),
    ],
    viz: (_s, c) => ({
      kind: 'balance',
      leftLbl: 'Output RPM/10',
      rightLbl: 'Torque ×10',
      leftVal: c.outRpm / 10,
      rightVal: c.outTorque * 10,
      unit: '',
      tiltDeg: Math.max(-16, Math.min(16, (c.outTorque - 4) * 3)),
      step1: `Speed ${f(c.outRpm, 0)} RPM`,
      step2: `Torque ${f(c.outTorque, 1)} N·m`,
      banner: 'Gearboxes trade blazing motor RPM smoothly into unstoppable hill-climbing torque!',
    }),
  }),
  makeExpLab({
    id: 'robo_zmp_biped_walk',
    topic: 'Robotics & Control',
    lvl: 'Advanced',
    name: 'Humanoid walking Zero-Moment Point (ZMP)',
    blurb: 'Keep a humanoid robot’s Center of Pressure safely inside its planted foot polygon—step too far outside and it faceplants!',
    btn: 'Step bipedal foot',
    vars: [['offsetCm', 'Torso lean away from foot center', 0, 18, 2, 6, 'cm']],
    calc: (s) => {
      const footHalf = 11; // 22 cm long humanoid shoe -> +-11 cm safe support!
      const margin = footHalf - s.offsetCm;
      const stable = margin >= 0;
      return { margin, stable };
    },
    formula: (s, c) => `ZMP Offset ${s.offsetCm} cm vs 11 cm Shoe Limit → ${c.stable ? `Margin +${c.margin} cm ✓` : 'TIPPING OVER!'}`,
    main: (c) => ['Foot stability margin', c.margin, 'cm'],
    read: (c) => [
      ['Margin inside sole', `${c.margin} cm`],
      ['Humanoid balance', c.stable ? 'Upright steady step ✓' : 'Over edge! Falling!'],
    ],
    idea: (_s, c) =>
      `A 2-legged robot only avoids tipping when its dynamic Zero-Moment Point lands strictly INSIDE the planted foot sole (${c.margin} cm margin)—or it must swing its next leg rapidly ahead to catch itself!`,
    goal: G(
      'Balance a heavy package pickup holding at least +6 cm steady sole stability margin!',
      ['Keep torso lean cleanly centered within ≤ 5 cm of sole midpoint.', 'Press Step bipedal foot.'],
      ['Offset ≤ 5 cm guarantees ≥ +6 cm safety margin!'],
      (_s, c) => c.margin >= 6,
      (_s, c) => `Margin=${c.margin} cm. Center torso offset ≤ 5 cm!`
    ),
    predict: Q('Why do wide clown shoes make standing on one leg way easier for simple robots?', ['Wider foot support polygon increases ZMP tolerance before tipping over the edge', 'Rubber lowers weight', 'Colors steady gyros'], 0, 'Wider support polygon = giant ZMP margin!'),
    quiz: [
      Q('Zero-Moment Point (ZMP) extends classic static Center-of-Gravity balance to account for…', ['Dynamic acceleration forces while swinging legs and heavy arms rapidly!', 'Battery temperature', 'Floor paint'], 0, 'Miomir Vukobratović’s foundational humanoid robotics criterion!'),
      Q('Running fast moves ZMP momentarily OUTSIDE feet ("dynamic walking/flight"), requiring controllers to…', ['Plant the swinging foot directly beneath the falling trajectory every stride like a falling inverted pendulum', 'Use glue', 'Freeze hips'], 0, 'Controlled falling & catching creates athletic running gaits!'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: 'Foot Edge (-11)',
      rightLbl: `ZMP (${s.offsetCm}cm)`,
      leftVal: 11,
      rightVal: s.offsetCm,
      unit: 'cm',
      tiltDeg: c.stable ? s.offsetCm * 0.6 : 18,
      step1: `ZMP @ ${s.offsetCm} cm (Max 11)`,
      step2: c.stable ? `Margin +${c.margin} cm ✓` : 'TIPPING! ✕',
      banner: 'Humanoid robots stay upright as long as Zero-Moment Point stays inside the planted foot!',
    }),
  }),
  makeExpLab({
    id: 'robo_drone_thrust_tilt',
    topic: 'Robotics & Control',
    lvl: 'Intermediate',
    name: 'Quadcopter forward pitch tilt vs hover drop',
    blurb: 'Pitch a drone forward to race horizontally—remember to boost rotor throttle or vertical lift drops below weight!',
    btn: 'Fly quadcopter',
    vars: [
      ['tilt', 'Forward pitch angle θ', 0, 55, 5, 25, '°'],
      ['thrustPct', 'Motor throttle vs hover (100%=Hover)', 90, 160, 5, 115, '%'],
    ],
    calc: (s) => {
      const r = (s.tilt * Math.PI) / 180;
      const vertLift = s.thrustPct * Math.cos(r);
      const fwdThrust = s.thrustPct * Math.sin(r);
      const holdingAlt = vertLift >= 98;
      return { vertLift, fwdThrust, holdingAlt };
    },
    formula: (_s, c) => `Vertical Lift = ${f(c.vertLift, 0)}% Weight · Forward Push = ${f(c.fwdThrust, 0)}%`,
    main: (c) => ['Forward push', c.fwdThrust, '%'],
    read: (c) => [
      ['Vertical lift held', `${f(c.vertLift, 0)}% (${c.holdingAlt ? 'Level height ✓' : 'Sinking down!'})`],
      ['Horizontal sprint push', `${f(c.fwdThrust, 0)}%`],
    ],
    idea: (_s, c) =>
      `Quadcopters have zero rear jet—to sprint forward, they tilt downward splitting total thrust into Vertical cos(θ) lift (${f(c.vertLift, 0)}%) and Horizontal sin(θ) thrust (${f(c.fwdThrust, 0)}%)!`,
    goal: G(
      'Sprint fast forward (> 60% horizontal thrust) WITHOUT losing altitude (vertical lift ≥ 98% weight)!',
      ['Pitch forward cleanly (30°–45°).', 'Boost total rotor throttle high enough to offset cos(θ) drop.', 'Press Fly quadcopter.'],
      ['Tilt 35° with throttle ≥ 125% yields ~102% vertical lift and 72% forward rush!'],
      (_s, c) => c.fwdThrust >= 60 && c.holdingAlt,
      (_s, c) => `Lift=${f(c.vertLift, 0)}%, Fwd=${f(c.fwdThrust, 0)}%. Tilt ~35° & raise throttle ≥ 125%!`
    ),
    predict: Q('When a hovering drone pitches forward 45° WITHOUT raising total motor throttle, it immediately…', ['Accelerates forward while SINKING downward (vertical lift falls to cos 45° = 71%!)', 'Climbs higher', 'Hovers flat'], 0, 'Flight controllers auto-multiply thrust by 1/cos(θ) whenever pilots pitch!'),
    quiz: [
      Q('How does a quadcopter spin right ("Yaw") in place with zero tail rotor?', ['Spinning clockwise prop pair faster and counterclockwise pair slower (Newton’s 3rd reaction torque!)', 'Tilting all 4 forward', 'Dropping weight'], 0, 'Diagonal CW/CCW props balance reaction torque cleanly!'),
      Q('Maximum theoretical tilt before thrust needs >2× hover power purely to stay level is…', ['60° (since cos 60° = 0.5)', '10°', '90°'], 0, 'Racing FPV drones tilt past 60° briefly using 4:1 thrust-to-weight!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'arc',
      angleRad: Math.max(0.25, 1.3 - (s.tilt * Math.PI) / 180),
      radiusPct: Math.min(1, 0.35 + c.fwdThrust / 130),
      speedScale: 1.5,
      emoji: '🚁',
      centerLabel: `Lift ${f(c.vertLift, 0)}% · Fwd ${f(c.fwdThrust, 0)}%`,
      step1: `Pitch ${s.tilt}° @ ${s.thrustPct}%`,
      step2: c.holdingAlt ? `Racing ${f(c.fwdThrust, 0)}% ✓` : 'Sinking Low!',
      banner: 'Tilting converts vertical hover thrust into forward flight — boost throttle by 1/cos θ!',
    }),
  }),
  makeExpLab({
    id: 'robo_slam_loop_close',
    topic: 'Robotics & Control',
    lvl: 'Intermediate',
    name: 'SLAM robot mapping & loop closure',
    blurb: 'Watch a vacuum rover drift off-map down long corridors—then SNAP the whole crooked map straight on recognizing home!',
    btn: 'Run SLAM explorer',
    vars: [
      ['steps', 'Corridor distance explored', 10, 100, 10, 50, 'm'],
      ['loop', 'Loop-closure recognition (0=Dead Reckon, 1=SLAM)', 0, 1, 1, 1, ''],
    ],
    calc: (s) => {
      const driftCm = s.loop ? 4 : Math.round(s.steps * 2.4);
      return { driftCm, cleanMap: driftCm <= 15 };
    },
    formula: (s, c) => `${s.steps} m Map (${s.loop ? 'SLAM Loop Closed ✓' : 'Raw Odometry'}) → Error = ${c.driftCm} cm`,
    main: (c) => ['Map drift error', c.driftCm, 'cm'],
    read: (c) => [
      ['Floorplan drift', `±${c.driftCm} cm`],
      ['Map alignment', c.cleanMap ? 'Walls snapped crisp ✓' : 'Double skewed ghost walls!'],
    ],
    idea: (_s, c) =>
      `Odometry drift turns 100 m loops into crooked spirals that miss the start doorway! SLAM spots familiar kitchen landmarks ("Loop Closure") and snaps every past wall cleanly within ±${c.driftCm} cm!`,
    goal: G(
      'Map an entire 100 m warehouse hall cleanly with ≤ 10 cm final drift error.',
      ['Explore full 100 m corridor.', 'Enable SLAM Loop Closure (1).', 'Press Run SLAM explorer.'],
      ['SLAM holds map error down to 4 cm across 100 m!'],
      (s, c) => s.steps >= 100 && c.driftCm <= 10,
      (_s, c) => `Drift=±${c.driftCm} cm. Explore 100 m with SLAM Loop Closure ON!`
    ),
    predict: Q('Why do modern robot vacuums recognize a doorway they passed 10 minutes earlier ("Loop Closure")?', ['Matching current camera/LiDAR landmarks to past mapped poses eliminates accumulated wheel slip globally!', 'Vacuums reset memory', 'Magnets guide wheels'], 0, 'Graph optimization pulls the entire crooked map taut cleanly!'),
    quiz: [
      Q('What does SLAM stand for in mobile robotics?', ['Simultaneous Localization and Mapping', 'Simple Linear Arm Motion', 'Sensor Laser Angle Meter'], 0, 'Classic chicken-and-egg problem solved together!'),
      Q('Tracking movement solely by integrating wheel turns without external cameras/beacons is called…', ['Dead Reckoning (drifts unboundedly over time)', 'SLAM', 'Raytracing'], 0, 'Even tiny 0.5° gyro bias spirals far off track eventually.'),
    ],
    viz: (s, c) => ({
      kind: 'neuralGrid',
      nodes: ['Home', 'Hall A', 'Corner', 'Hall B', s.loop ? 'LoopSnap ✓' : 'Drift!'],
      activeNodes: 5,
      signalSpeed: 1.2,
      col: c.cleanMap ? '#059669' : '#dc2626',
      step1: `${s.steps}m · ${s.loop ? 'SLAM ON' : 'No Loop'}`,
      step2: `Error ±${c.driftCm} cm`,
      banner: 'Recognizing a familiar home landmark snaps accumulated robot map drift back to 4 cm!',
    }),
  }),
  makeExpLab({
    id: 'robo_astar_heuristic',
    topic: 'Robotics & Control',
    lvl: 'Intermediate',
    name: 'A* grid pathfinding heuristic weight',
    blurb: 'Watch Dijkstra blind-flooding expand 400 wasted tiles vs A* compass guidance shooting straight toward the goal!',
    btn: 'Plan robot path',
    vars: [['heur', 'A* Goal Compass Weight (0=Blind Dijkstra, 1=A*)', 0, 1, 0.25, 1.0, 'w']],
    calc: (s) => {
      const explored = Math.round(380 - s.heur * 310);
      const speedUp = 380 / explored;
      return { explored, speedUp };
    },
    formula: (s, c) => `Weight ${s.heur} → Checked ${c.explored} tiles (${f(c.speedUp, 1)}× faster search!)`,
    main: (c) => ['Tiles searched', c.explored, 'cells'],
    read: (c) => [
      ['Map cells scanned', `${c.explored} cells`],
      ['Planning speedup', `${f(c.speedUp, 1)}×`],
    ],
    idea: (_s, c) =>
      `Pure Dijkstra spreads equally in pointless backward directions too! Adding an admissible straight-line goal estimate (h) focuses A* forward—searching only ${c.explored} tiles (${f(c.speedUp, 1)}× faster) while STILL finding the true shortest route!`,
    goal: G(
      'Run optimal guided A* pathfinding scanning ≤ 75 map cells instead of 380 blind flooded cells.',
      ['Turn A* goal compass weight up to 1.0.', 'Press Plan robot path.'],
      ['Weight = 1.0 scans only 70 cells (5.4× speedup)!'],
      (_s, c) => c.explored <= 75,
      (_s, c) => `Scanned ${c.explored} cells. Set heuristic weight = 1.0!`
    ),
    predict: Q('For A* to GUARANTEE the absolute shortest path mathematically, its distance guess h(n) must NEVER…', ['Overestimate the true remaining distance ("admissible heuristic")', 'Use square roots', 'Be zero'], 0, 'Euclidian straight-line distance is always ≤ winding path distance!'),
    quiz: [
      Q('Setting A* heuristic h(n) = 0 everywhere turns the algorithm into…', ['Classic Dijkstra’s shortest-path flood fill', 'Random walk', 'Bubble sort'], 0, 'f(n) = g(n) + 0!'),
      Q('Every tile priority in A* minimizes f(n) =…', ['g(n) cost traveled so far + h(n) estimated cost to goal', 'h(n) minus g(n)', 'Random number'], 0, 'Balances actual spent distance against promising future direction!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Blind Dijkstra', value: 380, max: 400, text: '380 cells' },
        { label: 'Your Search', value: c.explored, max: 400, text: `${c.explored} cells`, col: '#0f766e' },
      ],
      dialPct: Math.min(1, c.speedUp / 5.5),
      dialTitle: 'PATH SPEEDUP',
      dialText: `${f(c.speedUp, 1)}×`,
      step1: `Compass Weight: ${s.heur}`,
      step2: `${c.explored} Cells (${f(c.speedUp, 1)}×)`,
      banner: 'Guided A* goal distance skips pointless backward turns while guaranteeing optimal paths!',
    }),
  }),
  makeExpLab({
    id: 'robo_hbridge_dir',
    topic: 'Robotics & Control',
    lvl: 'Beginner',
    name: 'H-Bridge 4-switch motor reverse & brake',
    blurb: 'Flip diagonal MOSFET gates in an H-bridge circuit—spin wheels forward, backward, or short-brake without unplugging wires!',
    btn: 'Toggle H-bridge',
    vars: [['mode', 'Switch state (1=Forward, 0=Coast/Brake, -1=Reverse)', -1, 1, 1, 1, 'dir']],
    calc: (s) => {
      const vMotor = s.mode * 12;
      const label = s.mode === 1 ? 'Forward (+12V)' : s.mode === -1 ? 'Reverse (−12V)' : 'Coast / Short Brake (0V)';
      return { vMotor, label };
    },
    formula: (_s, c) => `Motor Polarity = ${c.vMotor >= 0 ? '+' : ''}${c.vMotor} V → ${c.label}`,
    main: (c) => ['Motor polarity', c.vMotor, 'V'],
    read: (c) => [
      ['Voltage across leads', `${c.vMotor >= 0 ? '+' : ''}${c.vMotor} V`],
      ['Drive action', c.label],
    ],
    idea: (_s, c) =>
      `Closing upper-left + lower-right switches pushes current left-to-right; flipping the opposite diagonal reverses polarity cleanly (${c.label})! Never close BOTH switches on one vertical leg or batteries short-circuit ("Shoot-through")!`,
    goal: G(
      'Reverse robot wheel spin cleanly into −12 V backward drive without touching battery wires!',
      ['Flip diagonal H-bridge switch state to Reverse (−1).', 'Press Toggle H-bridge.'],
      ['Set mode = −1!'],
      (s) => s.mode === -1,
      (_s, c) => `Currently ${c.label}. Switch H-bridge to Reverse (−1)!`
    ),
    predict: Q('Why is turning ON BOTH top-left AND bottom-left switches of an H-bridge simultaneously forbidden ("Shoot-through")?', ['It shorts +Battery straight to Ground through zero resistance—frying transistors instantly!', 'Motors fly backward', 'Speed doubles'], 0, 'Hardware dead-time delays guarantee safe diagonal-only switching!'),
    quiz: [
      Q('Closing BOTH lower H-bridge switches simultaneously shorts motor leads together creating…', ['Strong electromagnetic "Dynamic Braking" stopping coasting wheels fast!', 'Full forward launch', 'Dead battery'], 0, 'Back-EMF current dumps motor spin inertia rapidly as braking torque!'),
      Q('Four switches arranged in an "H" around a motor replace clumsy…', ['Mechanical reversing gearboxes in electric cars & Mars rovers', 'Tires', 'Batteries'], 0, 'Solid-state silicon reverses torque in microseconds!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: s.mode === -1 ? 'Switch B−D' : s.mode === 1 ? 'Switch A−C' : 'Open/Brake',
      loadLbl: c.label.split(' ')[0],
      flowSpeed: s.mode === 0 ? 0.05 : 0.25,
      dotCount: s.mode === 0 ? 4 : 14,
      col: s.mode === -1 ? '#dc2626' : s.mode === 1 ? '#059669' : '#64748b',
      gaugePct: s.mode === 0 ? 0.1 : 0.9,
      step1: `H-Bridge Mode: ${s.mode}`,
      step2: c.label,
      banner: 'Diagonal H-bridge switches flip motor polarity cleanly between +12 V forward and −12 V reverse!',
    }),
  }),
  makeExpLab({
    id: 'robo_bang_hyst',
    topic: 'Robotics & Control',
    lvl: 'Intermediate',
    name: 'Thermostat deadband hysteresis & relay save',
    blurb: 'Add a ±2 °C deadband cushion around your furnace switch—stop mechanical relays from chattering 100× per minute!',
    btn: 'Cycle furnace relay',
    vars: [['band', 'Hysteresis deadband ±°C', 0.2, 4.0, 0.4, 2.0, '°C']],
    calc: (s) => {
      const clicksHr = Math.round(120 / Math.pow(s.band, 1.3));
      const rawYrs = Math.min(25, 200 / Math.max(1, clicksHr));
      const relayLifeYrs = Number(rawYrs.toFixed(1));
      return { clicksHr, lifeNum: relayLifeYrs };
    },
    formula: (s, c) => `±${f(s.band, 1)}°C Cushion → ${c.clicksHr} clicks/hr · Switch Lifespan = ${c.lifeNum} yrs!`,
    main: (c) => ['Relay switches/hr', c.clicksHr, '/hr'],
    read: (c) => [
      ['Relay clicks per hour', `${c.clicksHr} cycles/hr`],
      ['Estimated hardware life', `${c.lifeNum} years`],
    ],
    idea: (_s, c) =>
      `Without hysteresis ("deadband"), tiny 0.1 °C sensor wiggle chatters furnace relays ON-OFF-ON-OFF every second until contacts burn! A smart ±2 °C margin drops clicking to ${c.clicksHr}/hr (${c.lifeNum} yr life)!`,
    goal: G(
      'Extend furnace/fridge compressor switch life cleanly past 8.0 years (< 25 clicks/hr).',
      ['Widen hysteresis deadband cushion ≥ 3.0 °C.', 'Press Cycle furnace relay.'],
      ['≥ 3.4 °C cuts cycling down under 25 clicks/hr!'],
      (_s, c) => c.clicksHr <= 25 && c.lifeNum >= 8,
      (_s, c) => `Chattering ${c.clicksHr}/hr (${c.lifeNum} yrs). Widen band ≥ 3.4 °C!`
    ),
    predict: Q('Why do home thermostats turn heat ON at 19.5 °C and stay ON until 20.5 °C instead of flipping right at 20.00 °C?', ['Hysteresis deadband prevents destructive rapid ON/OFF compressor cycling ("chattering")', 'Thermometers lag 1 hour', 'Walls cool faster'], 0, 'Schmitt triggers & thermostats rely universally on hysteresis!'),
    quiz: [
      Q('Electronic circuits built to snap cleanly noisy sensor inputs using two distinct thresholds are called…', ['Schmitt Triggers', 'Zener diodes', 'Transformers'], 0, 'Digital noise immunity via dual thresholds!'),
      Q('Making a thermostat hysteresis cushion TOO huge (say ±8 °C) causes…', ['Miserably hot/freezing swings inside the room!', 'Faster switches', 'Silent fans'], 0, 'Engineers balance comfort (~±1 °C) vs hardware wear.'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: Math.max(0.8, 5 - s.band),
      amp: 12 + s.band * 11,
      speed: 3 + (c.clicksHr / 150) * 5,
      unitTag: `${c.clicksHr} clicks/h`,
      step1: `Deadband ±${f(s.band, 1)} °C`,
      step2: `${c.lifeNum} yr Life ✓`,
      banner: 'Smart deadband hysteresis stops rapid relay chatter while holding steady comfort!',
    }),
  }),
  makeExpLab({
    id: 'robo_imu_complementary',
    topic: 'Robotics & Control',
    lvl: 'Intermediate',
    name: 'Self-balancing bot complementary angle filter',
    blurb: 'Fuse 98% crisp fast gyroscope spins with 2% slow gravity accelerometer pull—keep 2-wheel segways balanced effortlessly!',
    btn: 'Balance segway bot',
    vars: [['alpha', 'Gyro blend weight α (0.5=Noisy..0.98=Smooth)', 0.5, 1.0, 0.06, 0.98, 'α']],
    calc: (s) => {
      const noiseDeg = f((1 - s.alpha) * 14 + (s.alpha === 1 ? 15 : 0.2), 1);
      const steady = Number(noiseDeg) <= 1.2;
      return { noiseNum: Number(noiseDeg), steady };
    },
    formula: (s, c) => `α=${f(s.alpha, 2)} Gyro + ${f(1 - s.alpha, 2)} Accel → Tilt Jitter = ±${c.noiseNum}°`,
    main: (c) => ['Tilt jitter error', c.noiseNum, '°'],
    read: (c) => [
      ['Estimated tilt error', `±${c.noiseNum}°`],
      ['Segway verdict', c.steady ? 'Locked upright ✓' : 'Noisy shake or slow drift!'],
    ],
    idea: (_s, c) =>
      `Accelerometers shake violently over bumps; pure gyros drift off vertical after minutes! Weighting 98% integrated gyro + 2% accelerometer each millisecond locks upright within ±${c.noiseNum}°!`,
    goal: G(
      'Hold a two-wheel balancing bot razor steady within ±0.8° error using ideal α = 0.96–0.98!',
      ['Tune gyro complementary weight α right near 0.98 (NOT 1.00 pure drift!).', 'Press Balance segway bot.'],
      ['α = 0.92..0.98 keeps error ≤ 0.8°!'],
      (_s, c) => c.noiseNum <= 0.8,
      (s, c) => `Error ±${c.noiseNum}° at α=${f(s.alpha, 2)}. Set α near 0.92–0.98 (not 1.0)!`
    ),
    predict: Q('Why does setting α = 1.00 (100% gyro, 0% accelerometer gravity pull) eventually crash a balancing robot?', ['Zero gravity correction lets tiny gyroscope bias drift steadily away from true upright until toppling!', 'Gyros freeze up', 'Batteries drain faster'], 0, 'Even a 2% gravity anchor continuously pulls drift straight back to vertical!'),
    quiz: [
      Q('Why doesn’t a balancing robot trust the gravity accelerometer 100% (α = 0)?', ['Every forward wheel acceleration adds horizontal G-force tilting accelerometer readings wildly!', 'Accelerometers miss angles', 'Gyros weigh more'], 0, 'Complementary high-pass gyro + low-pass accel fixes both flaws cleanly!'),
      Q('Segways move forward cleanly when a rider leans toes down because…', ['The bot drives wheels forward continuously to chase underneath the tilting Center of Mass!', 'Brakes pull ahead', 'Wind blows'], 0, 'Like balancing a broomstick upright on your open palm!'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: `Gyro (${Math.round(s.alpha * 100)}%)`,
      rightLbl: `Accel (${Math.round((1 - s.alpha) * 100)}%)`,
      leftVal: s.alpha * 100,
      rightVal: (1 - s.alpha) * 100,
      unit: '%',
      tiltDeg: c.steady ? 0.5 : 14,
      step1: `Blend α = ${f(s.alpha, 2)}`,
      step2: `Jitter ±${c.noiseNum}°`,
      banner: '98% fast gyro + 2% steady gravity creates rock-solid balance without heavy Kalman math!',
    }),
  }),
  makeExpLab({
    id: 'robo_payload_moment',
    topic: 'Robotics & Control',
    lvl: 'Beginner',
    name: 'Factory robot arm shoulder torque reach',
    blurb: 'Stretch a robotic elbow out straight holding a 5 kg car door—watch shoulder gearbox torque soar dangerously!',
    btn: 'Extend robot arm',
    vars: [
      ['reachM', 'Arm horizontal reach L', 0.3, 1.5, 0.2, 0.9, 'm'],
      ['massKg', 'Gripped payload mass', 2, 12, 2, 6, 'kg'],
    ],
    calc: (s) => {
      const shNm = s.massKg * 9.81 * s.reachM + 20 * s.reachM;
      const safe = shNm <= 90;
      return { shNm, safe };
    },
    formula: (s, c) => `${s.massKg} kg @ ${f(s.reachM, 1)} m reach → Shoulder Torque = ${f(c.shNm, 1)} N·m`,
    main: (c) => ['Shoulder load', c.shNm, 'N·m'],
    read: (c) => [
      ['Required shoulder motor', `${f(c.shNm, 1)} N·m`],
      ['Gearbox safety (Max 90)', c.safe ? 'Within rating ✓' : 'OVERLOAD STALL!'],
    ],
    idea: (_s, c) =>
      `Torque scales directly with reach distance! Carrying a heavy car part close to the pedestal spares shoulder gears, whereas full horizontal extension spikes load to ${f(c.shNm, 1)} N·m!`,
    goal: G(
      'Pick up a heavy 10 kg payload safely below the 90 N·m shoulder gearbox stall limit!',
      ['Grip 10 kg mass.', 'Fold elbow closer to pedestal so reach stays compact (≤ 0.7 m).', 'Press Extend robot arm.'],
      ['10 kg tucked to 0.7 m keeps load ~82.7 N·m!'],
      (s, c) => s.massKg >= 10 && c.safe,
      (_s, c) => `Load=${f(c.shNm, 1)} N·m. Lift ≥ 10 kg safely by tucking reach ≤ 0.7 m!`
    ),
    predict: Q('Why do heavy warehouse gantry cranes and strong surgical arms place bulky heavy motors back at the stationary BASE instead of the moving wrist?', ['Every heavy motor put out on the hand multiplies arm weight torque at shoulder & elbow exponentially!', 'Wires shrink', 'Wrists overheat'], 0, 'Keeping distal links ultra-light slashes inertia and speeds cycles!'),
    quiz: [
      Q('How many independent motors ("Degrees of Freedom") does a robot arm need to put ANY 3D point + ANY 3D tilt angle cleanly?', ['6 DoF (3 position + 3 orientation)', '2 DoF', '1 DoF'], 0, 'X, Y, Z plus Roll, Pitch, Yaw!'),
      Q('Folding a heavy load closer to the base cuts static shoulder torque…', ['Proportionally with lever distance', 'Squaring it', 'Zero'], 0, 'τ = r × F!'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: 'Motor Limit (90)',
      rightLbl: `Arm Load (${s.massKg}kg)`,
      leftVal: 90,
      rightVal: c.shNm,
      unit: 'Nm',
      tiltDeg: Math.max(-16, Math.min(16, (c.shNm - 90) * 0.25)),
      step1: `${s.massKg} kg @ ${f(s.reachM, 1)} m`,
      step2: `${f(c.shNm, 1)} N·m (${c.safe ? 'OK' : 'STALL'})`,
      banner: 'Tucking heavy robot payloads close to the base slashes arm shoulder torque!',
    }),
  }),
  makeExpLab({
    id: 'robo_swerve_holonomic',
    topic: 'Robotics & Control',
    lvl: 'Intermediate',
    name: 'Mecanum omnidirectional diagonal crab drive',
    blurb: 'Spin 4 angled-roller mecanum wheels forward vs opposite pairs—glide sideways crab-style without turning steering wheels!',
    btn: 'Strafe robot base',
    vars: [['strafeAngle', 'Desired motion angle (0=Fwd, 90=Sideways)', 0, 90, 15, 90, '°']],
    calc: (s) => {
      const r = (s.strafeAngle * Math.PI) / 180;
      const vx = Math.cos(r);
      const vy = Math.sin(r);
      const effPct = Math.round(100 - vy * 29); // rollers lose ~29% vector force pure sideways!
      return { vx, vy, effPct };
    },
    formula: (s, c) => `Angle ${s.strafeAngle}° → Forward ${f(c.vx, 2)} · Crab ${f(c.vy, 2)} (${c.effPct}% force efficiency)`,
    main: (c) => ['Sideways share', c.vy * 100, '%'],
    read: (c) => [
      ['Crab glide vector', `${f(c.vy * 100, 0)}% sideways`],
      ['Roller traction efficiency', `${c.effPct}%`],
    ],
    idea: (_s, c) =>
      `Each mecanum wheel carries passive 45° rubber rollers around its rim! Canceling forward pushes while adding diagonal sideways vectors lets warehouse forklifts glide smoothly sideways (${f(c.vy * 100, 0)}%) in tight aisles!`,
    goal: G(
      'Execute a pure 90° crab-glide sideways strafe straight into a tight warehouse shelf slot!',
      ['Command motion angle to pure 90° sideways.', 'Press Strafe robot base.'],
      ['Set angle = 90°!'],
      (s) => s.strafeAngle === 90,
      (s) => `Moving at ${s.strafeAngle}°. Command pure 90° sideways strafe!`
    ),
    predict: Q('Why do mecanum wheels spin slightly weaker pushing sideways (~71%) than charging straight forward (100%)?', ['45° rollers redirect force vector diagonal cos(45°) = 0.707 while canceling perpendicular pairs', 'Motors reverse power', 'Tires deflate'], 0, 'Vector resolution cos(45°) trades raw pushing power for instant agility!'),
    quiz: [
      Q('Making ALL 4 mecanum wheels spin forward together causes…', ['Roller forces cancel sideways and launch the robot straight forward at 100% power!', 'Spinning in circles', 'Sliding left'], 0, 'Symmetry cancels sideways components cleanly!'),
      Q('Which type of warehouse robot benefits most from omnidirectional mecanum / swerve bases?', ['Tight narrow-aisle forklifts that must slide pallets sideways without 3-point turns', 'Highway trucks', 'Railroad trains'], 0, 'Zero turning radius maximizes warehouse floor density!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'orbit',
      angleRad: (s.strafeAngle * Math.PI) / 180,
      radiusPct: 0.75,
      speedScale: 1.2,
      emoji: '🤖',
      centerLabel: `${s.strafeAngle}° Vector (${c.effPct}%)`,
      step1: `Heading: ${s.strafeAngle}°`,
      step2: `${c.effPct}% Vector Push`,
      banner: '45° wheel rollers cancel forward push and add sideways forces for tight-aisle crabbing!',
    }),
  }),
  makeExpLab({
    id: 'robo_battery_c_discharge',
    topic: 'Robotics & Control',
    lvl: 'Intermediate',
    name: 'Robot LiPo C-rating current limit & runtime',
    blurb: 'Compare hovering 15 minutes at 4C against aggressive 20C acrobatic sprints draining packs in 3 minutes!',
    btn: 'Test LiPo pack',
    vars: [
      ['mah', 'Battery pack capacity', 1500, 6000, 500, 3000, 'mAh'],
      ['amps', 'Robot motor draw current', 10, 90, 10, 30, 'A'],
    ],
    calc: (s) => {
      const ah = s.mah / 1000;
      const cRate = s.amps / ah;
      const mins = (ah / s.amps) * 60;
      return { cRate, mins };
    },
    formula: (_s, c) => `Draw ${f(c.cRate, 1)}C Rate → Flight Runtime = ${f(c.mins, 1)} minutes`,
    main: (c) => ['Flight runtime', c.mins, 'min'],
    read: (c) => [
      ['Continuous flight time', `${f(c.mins, 1)} minutes`],
      ['Battery stress', `${f(c.cRate, 1)}C (${c.cRate <= 15 ? 'Safe thermal ✓' : 'High heat droop!'})`],
    ],
    idea: (_s, c) =>
      `A 3,000 mAh (3 Ah) pack delivers 3 A for 1 hour (1C), or 30 A at 10C for 6 minutes! Doubling capacity extends mission endurance cleanly to ${f(c.mins, 1)} mins without overheating cells.`,
    goal: G(
      'Achieve at least 12.0 minutes of calm autonomous inspection flight at 25+ Amps motor draw!',
      ['Keep high 25–30 A hover draw.', 'Fit a big capacity 6,000 mAh LiPo pack.', 'Press Test LiPo pack.'],
      ['6,000 mAh (6 Ah) @ 20–30 A reaches 12–18 mins!'],
      (s, c) => s.amps >= 20 && c.mins >= 12,
      (s, c) => `Flight=${f(c.mins, 1)} min at ${s.amps} A. Use 6,000 mAh with moderate draw!`
    ),
    predict: Q('A 2,000 mAh (2 Ah) LiPo pack stamped "30C Max" can safely surge up to how many continuous Amps?', ['60 Amps (2 Ah × 30C)', '30 Amps', '2 Amps'], 0, 'Capacity(Ah) × C-rating = Max Safe Current(A)!'),
    quiz: [
      Q('Draining a Lithium-Polymer (LiPo) drone cell BELOW ~3.0 V per cell causes…', ['Permanent copper dendrite damage, swelling, and lost capacity!', 'Double flight time', 'Faster charging'], 0, 'Telemetry alarms beep at 3.5 V/cell to land safely!'),
      Q('Adding a heavier giant battery eventually stops adding drone hover flight time because…', ['Extra battery mass forces motors to pull proportionally higher Amps just lifting the battery itself!', 'LiPos slow down', 'Propellers shrink'], 0, 'Diminishing-returns payload sweet spot usually hits ~20–30 min!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Capacity (mAh)', value: s.mah, max: 6000, text: `${s.mah} mAh` },
        { label: 'Runtime (min)', value: Math.min(35, c.mins), max: 35, text: `${f(c.mins, 1)} min`, col: '#059669' },
      ],
      dialPct: Math.min(1, c.cRate / 30),
      dialTitle: 'C-RATE LOAD',
      dialText: `${f(c.cRate, 1)}C`,
      step1: `${s.mah} mAh · ${s.amps} A Draw`,
      step2: `${f(c.mins, 1)} min (${f(c.cRate, 1)}C)`,
      banner: 'Ah capacity divided by continuous Amps gives exact robot runtime and thermal C-stress!',
    }),
  }),
  makeExpLab({
    id: 'robo_watch_watchdog',
    topic: 'Robotics & Control',
    lvl: 'Intermediate',
    name: 'Safety watchdog timer & Mars rover recovery',
    blurb: 'Wait for a cosmic-ray software freeze—watch an independent hardware countdown reset frozen flight CPUs cleanly!',
    btn: 'Test watchdog heartbeat',
    vars: [
      ['wdMs', 'Watchdog timeout limit', 50, 500, 50, 200, 'ms'],
      ['hangMs', 'Software glitch duration', 0, 600, 100, 400, 'ms'],
    ],
    calc: (s) => {
      const tripped = s.hangMs > s.wdMs;
      const lostMs = tripped ? s.wdMs : s.hangMs;
      return { tripped, lostMs };
    },
    formula: (s, c) => `Glitch ${s.hangMs}ms vs Timeout ${s.wdMs}ms → ${c.tripped ? `REBOOTED SAFE IN ${c.lostMs}ms ✓` : 'Smooth Heartbeat'}`,
    main: (c) => ['Fail-safe trigger', c.tripped ? 1 : 0, 'ok'],
    read: (c) => [
      ['Hardware action', c.tripped ? `Safe auto-reboot at ${c.lostMs} ms ✓` : 'Normal steady loop'],
      ['Rover/car status', 'Protected against permanent freeze ✓'],
    ],
    idea: (_s, c) =>
      `Cars, pacemakers, and Mars rovers cannot wait for humans to press Reset! Every loop must "pet the hardware watchdog" timer—if code hangs (${c.tripped ? 'Tripped!' : 'Healthy'}), dedicated silicon reboots safely in ${c.lostMs} ms!`,
    goal: G(
      'Recover automatically from a serious 400 ms cosmic-ray hang in ≤ 100 ms using a tight hardware watchdog!',
      ['Test a 400+ ms software freeze.', 'Tighten hardware watchdog timeout cleanly ≤ 100 ms.', 'Press Test watchdog heartbeat.'],
      ['Watchdog 50–100 ms catches 400 ms hangs nearly instantly!'],
      (s, c) => s.hangMs >= 400 && c.tripped && c.lostMs <= 100,
      (s, c) => `Hang=${s.hangMs}ms, Timeout=${s.wdMs}ms (${c.lostMs}ms). Hang ≥ 400ms & tighten timeout ≤ 100ms!`
    ),
    predict: Q('Why MUST a safety Watchdog Timer run on a SEPARATE hardware oscillator circuit outside the main software CPU?', ['If main CPU code freezes in an infinite loop, only an independent hardware clock can still notice and pull Reset!', 'Separate timers save volts', 'Software runs faster'], 0, 'Isolated hardware clock guarantees fail-safe recovery!'),
    quiz: [
      Q('In spacecraft like Voyager and Perseverance, radiation flipping a RAM bit is caught gracefully via…', ['ECC Error-Correcting memory + Hardware Watchdog reboots', 'Turning cameras off', 'Cooling batteries'], 0, 'Space-grade triple-modular redundancy & watchdogs!'),
      Q('Setting a watchdog timeout TOO tight (say 1 ms on a 10 ms motor loop) causes…', ['Endless false reboot loops because normal code finishes slower than the timer!', 'Infinite speed', 'Zero heat'], 0, 'Watchdog margin comfortably exceeds worst-case normal frame time.'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Watchdog Limit', value: s.wdMs, max: 600, text: `${s.wdMs} ms` },
        { label: 'CPU Hang Time', value: s.hangMs, max: 600, text: `${s.hangMs} ms`, col: c.tripped ? '#059669' : '#2563eb' },
      ],
      dialPct: c.lostMs / 600,
      dialTitle: c.tripped ? 'AUTO-HEALED ✓' : 'HEARTBEAT OK',
      dialText: `${c.lostMs}ms`,
      step1: `Timeout ${s.wdMs}ms vs Hang ${s.hangMs}ms`,
      step2: c.tripped ? `Rebooted Safe @ ${c.lostMs}ms ✓` : 'Running Smooth',
      banner: 'Independent hardware countdowns reboot frozen rover/car CPUs before disasters happen!',
    }),
  }),

  // ===== Cryptography & Security (+14 -> 20) =====
  makeExpLab({
    id: 'crypto_otp_xor',
    topic: 'Cryptography & Security',
    lvl: 'Beginner',
    name: 'One-Time Pad unbreakable XOR perfection',
    blurb: 'XOR your secret byte with a true-random single-use key—prove mathematically why ZERO spy supercomputer can crack it!',
    btn: 'Encrypt XOR byte',
    vars: [
      ['msg', 'Plaintext secret byte (0–255)', 0, 255, 1, 72, 'byte'],
      ['key', 'True random secret key', 0, 255, 1, 183, 'key'],
    ],
    calc: (s) => {
      const cipher = s.msg ^ s.key;
      const recovered = cipher ^ s.key;
      return { cipher, recovered };
    },
    formula: (s, c) => `${s.msg} XOR ${s.key} = Cipher ${c.cipher} · (${c.cipher} XOR ${s.key} = ${c.recovered} ✓)`,
    main: (c) => ['Encrypted value', c.cipher, 'byte'],
    read: (c) => [
      ['Ciphertext transmitted', `${c.cipher} (0x${c.cipher.toString(16).padStart(2, '0').toUpperCase()})`],
      ['Receiver decrypted byte', `${c.recovered} (Matches input 100%!)`],
    ],
    idea: (s, c) =>
      `Exclusive-OR is perfectly reversible: (${s.msg} ⊕ ${s.key}) = ${c.cipher}, then (${c.cipher} ⊕ ${s.key}) = ${c.recovered}! Without key ${s.key}, ciphertext ${c.cipher} could equally be ANY byte 0–255!`,
    goal: G(
      'Demonstrate exact self-canceling XOR masking producing a hidden ciphertext strictly different from plaintext ≥ 200.',
      ['Pick a secret message + true-random key yielding ciphertext ≥ 200.', 'Press Encrypt XOR byte.'],
      ['Try Msg = 72 (' + String.fromCharCode(72) + '), Key = 200 → Cipher = 128; try Key = 250 → 178; Msg=10, Key=240 → 250!'],
      (_s, c) => c.cipher >= 200,
      (_s, c) => `Cipher=${c.cipher}. Adjust key bits to yield ciphertext ≥ 200!`
    ),
    predict: Q('Wait—what makes a true One-Time Pad ("Information-Theoretically Unbreakable") collapse COMPLETELY if you reuse the same key twice?', ['XORing two ciphertexts C₁ ⊕ C₂ cancels the reused key cleanly, revealing M₁ ⊕ M₂!', 'Passwords shrink', 'Monitors leak'], 0, 'Reusing a pad let Venona codebreakers crack Soviet wartime messages!'),
    quiz: [
      Q('What single operation undoes `Cipher = Plaintext XOR Key` on the receiver’s computer?', ['`Cipher XOR Key` again! (XOR is its own inverse)', 'Divide by Key', 'Sort bits'], 0, 'K XOR K = 0 always!'),
      Q('Who proved mathematically in 1949 that One-Time Pads provide perfect secrecy ONLY if keys are random, ≥ message length, and never reused?', ['Claude Shannon', 'Julius Caesar', 'Galileo'], 0, 'Shannon’s Perfect Secrecy theorem!'),
    ],
    viz: (s, c) => ({
      kind: 'neuralGrid',
      nodes: [`Msg ${s.msg}`, `Key ${s.key}`, '⊕ XOR', `Cipher ${c.cipher}`, `Recv ${c.recovered}`],
      activeNodes: 5,
      signalSpeed: 1.1,
      col: '#b91c1c',
      step1: `${s.msg} ⊕ ${s.key} = ${c.cipher}`,
      step2: `Decrypted ${c.recovered} ✓`,
      banner: 'XOR masks bits perfectly symmetrically — unbreakable if keys stay truly random and one-time!',
    }),
  }),
  makeExpLab({
    id: 'crypto_caesar_shift',
    topic: 'Cryptography & Security',
    lvl: 'Beginner',
    name: 'Caesar cipher shift & frequency crack',
    blurb: 'Slide the Roman alphabet 1–25 steps—and see how counting English letter "E" frequencies breaks it in seconds!',
    btn: 'Crack Caesar cipher',
    vars: [['shift', 'Alphabet rotation K', 1, 25, 1, 3, 'keys']],
    calc: (s) => {
      const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      const sample = 'HELLO';
      const enc = sample
        .split('')
        .map((ch) => abc[(abc.indexOf(ch) + s.shift) % 26])
        .join('');
      return { enc, keySpace: 25 };
    },
    formula: (s, c) => `Shift +${s.shift}: "HELLO" → "${c.enc}" (Only 25 guesses to crack!)`,
    main: (_c) => ['Brute-force keys', 25, 'keys'],
    read: (c) => [
      ['Encrypted "HELLO"', c.enc],
      ['Total secret possibilities', 'Only 25 keys! (Cracks in 1 ms)'],
    ],
    idea: (s, c) =>
      `Julius Caesar shifted A→D (+3). Even keeping shift secret (+${s.shift} → "${c.enc}"), only 25 shifts exist—plus "E" (~12.7% of English text) instantly flags any substitution!`,
    goal: G(
      'Demonstrate classic military ROT-13 self-reversing symmetry (shift +13 wraps twice right back to A!).',
      ['Rotate the alphabet shift exactly halfway to ROT-13 (13).', 'Press Crack Caesar cipher.'],
      ['Set rotation shift = 13!'],
      (s) => s.shift === 13,
      (s) => `Shift=${s.shift}. Set exact half-alphabet ROT-13 (13)!`
    ),
    predict: Q('Why is ROT-13 (Caesar Shift 13) uniquely handy for hiding harmless puzzle spoilers on the web?', ['Because 13 + 13 = 26, running the exact same function twice decrypts back to plain English!', '13 is unbreakable', 'Spies never check 13'], 0, 'Self-inverse encryption = decryption!'),
    quiz: [
      Q('Even if you SCRAMBLE all 26 alphabet letters arbitrarily (26! = 4×10²⁶ monoalphabetic keys!), why do human puzzlers still crack newspapers daily?', ['Single-letter frequencies (E, T, A) and pairs ("TH", "QU") leak right through untouched!', 'Dictionaries lack Z', 'Keys reset daily'], 0, '9th-century Arab polymath Al-Kindi invented frequency analysis!'),
      Q('Modern AES fixes frequency leaks completely by…', ['Scrambling 128-bit blocks nonlinearly across multiple rounds so even identical words look wholly random!', 'Adding bold fonts', 'Skipping vowels'], 0, 'Confusion + Diffusion destroys all patterns!'),
    ],
    viz: (s, c) => ({
      kind: 'neuralGrid',
      nodes: ['HELLO', `+${s.shift} Shift`, c.enc, 'Freq Check', 'Cracked ✓'],
      activeNodes: 5,
      signalSpeed: 1.0,
      col: '#b91c1c',
      step1: `Shift +${s.shift}: "${c.enc}"`,
      step2: 'Only 25 Keys — Cracked!',
      banner: 'Tiny 25-key shifts and letter frequencies make classic substitution break instantly!',
    }),
  }),
  makeExpLab({
    id: 'crypto_hmac_tamper',
    topic: 'Cryptography & Security',
    lvl: 'Intermediate',
    name: 'HMAC signature & man-in-the-middle block',
    blurb: 'Wait—encryption alone doesn’t stop hackers flipping $10 into $99! Verify keyed HMAC tags to catch tampered bank wires cold!',
    btn: 'Verify bank packet',
    vars: [
      ['amount', 'Wire transfer sent ($)', 10, 500, 10, 50, '$'],
      ['tampered', 'Attacker altered dollar bit? (0=No, 1=Hacked)', 0, 1, 1, 1, ''],
    ],
    calc: (s) => {
      const valid = s.tampered === 0;
      const expectedMac = ((s.amount * 37 + 91) % 256).toString(16).toUpperCase().padStart(2, '0');
      const seenMac = valid ? expectedMac : ((s.amount * 37 + 99) % 256).toString(16).toUpperCase().padStart(2, '0');
      return { valid, expectedMac, seenMac };
    },
    formula: (_s, c) => `HMAC: Expected 0x${c.expectedMac} vs Recv 0x${c.seenMac} → ${c.valid ? 'AUTHENTIC ✓' : 'TAMPER REJECTED!'}`,
    main: (c) => ['MAC authentic', c.valid ? 1 : 0, 'ok'],
    read: (c) => [
      ['Tag check', `0x${c.expectedMac} vs 0x${c.seenMac}`],
      ['Bank gateway action', c.valid ? 'Approved ✓' : 'Tampering blocked cold!'],
    ],
    idea: (_s, c) =>
      `Plain encryption guarantees privacy, NOT integrity! Keyed HMAC attaches a cryptographic seal (${c.expectedMac}) using a shared secret key so flipping even ONE digit ($50 → $51) breaks verification instantly!`,
    goal: G(
      'Authenticate an untampered $100 transfer cleanly so expected & received HMAC seals match 100%!',
      ['Set wire transfer amount to $100.', 'Clear attacker tampering flag (0).', 'Press Verify bank packet.'],
      ['Amount 100 + Tamper 0 confirms matching 0x97 MAC ✓!'],
      (s, c) => s.amount === 100 && c.valid,
      (s, c) => `Amt=$${s.amount}, ${c.valid ? 'Valid' : 'Tampered'}. Set $100 with Tamper=0!`
    ),
    predict: Q('Wait—can a regular SHA-256 hash WITHOUT a secret key protect public website messages from alteration?', ['No! Anyone on the network can edit the message AND simply recompute the public SHA-256 hash!', 'SHA-256 locks browsers', 'Browsers hide SHA'], 0, 'Hashes need a SECRET KEY (HMAC) or Private Signing Key (ECDSA) to prove authorship!'),
    quiz: [
      Q('Authenticated Encryption (AES-GCM, ChaCha20-Poly1305) delivers BOTH…', ['Confidentiality (hiding text) + Integrity/Tamper detection in one fast pass', 'Faster Wi-Fi range', 'Shorter keys'], 0, 'Modern TLS 1.3 allows ONLY Authenticated Encryption (AEAD)!'),
      Q('Why does a hacker flipping 1 bit inside AES-GCM trigger immediate rejection BEFORE decryption finishes?', ['Poly1305 / GHASH authentication tag fails check first!', 'Power turns off', 'Fonts change'], 0, 'Stops padding-oracle attacks completely.'),
    ],
    viz: (_s, c) => ({
      kind: 'neuralGrid',
      nodes: ['Message', '+Secret Key', `HMAC 0x${c.expectedMac}`, `Recv 0x${c.seenMac}`, c.valid ? 'Accept ✓' : 'Drop ✕'],
      activeNodes: 5,
      signalSpeed: 1.1,
      col: c.valid ? '#059669' : '#dc2626',
      step1: `Exp 0x${c.expectedMac} vs 0x${c.seenMac}`,
      step2: c.valid ? 'Seal Intact ✓' : 'TAMPERED! ✕',
      banner: 'Keyed HMAC seals verify BOTH message integrity and sender authenticity instantaneously!',
    }),
  }),
  makeExpLab({
    id: 'crypto_birthday_hash',
    topic: 'Cryptography & Security',
    lvl: 'Intermediate',
    name: 'Birthday paradox hash collision scaling',
    blurb: 'Why do 64-bit hashes feel huge (1.8×10¹⁹) yet collide after just √N ≈ 5 billion records? Test √N square-root security!',
    btn: 'Hunt hash collision',
    vars: [['bits', 'Hash output bit length', 16, 128, 16, 64, 'bits']],
    calc: (s) => {
      // Collision occurs ~ 2^(bits/2) instead of 2^bits!
      const expColl = s.bits / 2;
      const log10Ops = expColl * 0.301;
      const safe = s.bits >= 128; // >= 2^64 collision resistance minimum; 256 -> 2^128!
      return { expColl, log10Ops, safe };
    },
    formula: (s, c) => `${s.bits}-bit Hash → Birthday Collision in ~2^${c.expColl} (~10^${f(c.log10Ops, 1)}) tries!`,
    main: (c) => ['Collision security', c.expColl, 'bits'],
    read: (c) => [
      ['Brute collision effort', `2^${c.expColl} ops (~10^${f(c.log10Ops, 1)})`],
      ['Modern crypto safety', c.safe ? 'Strong collision barrier ✓' : 'Too easy to collide!'],
    ],
    idea: (_s, c) =>
      `Just like 23 strangers already hold a 50% chance of sharing a birthday (not 183!), finding ANY two matching hashes takes only √(2ⁿ) = 2^(n/2) tries (2^${c.expColl} bits here) — which is why SHA-256 uses 256 bits!`,
    goal: G(
      'Provide at least 64-bit collision resistance (safe minimum against rapid GPU collisions)!',
      ['Upgrade hash digest width ≥ 128 bits (2^64+ birthday floor).', 'Press Hunt hash collision.'],
      ['128-bit digest resists collisions up to 2^64!'],
      (_s, c) => c.expColl >= 64,
      (_s, c) => `Collision strength is 2^${c.expColl}. Raise digest ≥ 128 bits!`
    ),
    predict: Q('To get 128 bits of real collision resistance against Birthday Attacks, modern SHA-256 outputs how many total bits?', ['256 bits (half = 128 bits birthday security!)', '128 bits', '64 bits'], 0, 'Birthday bound cuts collision bits cleanly in HALF!'),
    quiz: [
      Q('How many random people in a room give > 50% chance TWO share the same birthday?', ['Just 23 people!', '183 people', '366 people'], 0, '23 × 22 ÷ 2 = 253 pairs already checked!'),
      Q('Why did cybersecurity retire older 128-bit MD5 and 160-bit SHA-1 digests?', ['Chosen-prefix collisions fell within practical cluster range (~2⁶⁴ and clever structural shortcuts)', 'They ran too slow', 'Too many letters'], 0, 'SHA-256 / SHA-3 replace legacy digests cleanly.'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Digest Length', value: s.bits, max: 128, text: `${s.bits} bits` },
        { label: 'Collision Bits', value: c.expColl, max: 128, text: `2^${c.expColl}`, col: c.safe ? '#059669' : '#dc2626' },
      ],
      dialPct: c.expColl / 64,
      dialTitle: 'COLLISION GUARD',
      dialText: `2^${c.expColl}`,
      step1: `${s.bits}-bit Digest`,
      step2: `Collides ~2^${c.expColl} ✓`,
      banner: 'Birthday Paradox halves collision strength from n bits to n/2 — demand 256-bit SHA!',
    }),
  }),
  makeExpLab({
    id: 'crypto_rainbow_salt',
    topic: 'Cryptography & Security',
    lvl: 'Beginner',
    name: 'Salted hashes stopping precomputed rainbow tables',
    blurb: 'Watch hackers crack 10,000 shared passwords instantly with one table—until unique random user salts shatter precomputation!',
    btn: 'Salt password vault',
    vars: [
      ['users', 'Leaked user accounts', 1000, 50000, 5000, 10000, 'accts'],
      ['salted', 'Unique random salt per user? (0=No, 1=Yes)', 0, 1, 1, 1, ''],
    ],
    calc: (s) => {
      const workNeeded = s.salted ? s.users * 100000 : 100000;
      const mult = s.salted ? s.users : 1;
      return { workNeeded, mult };
    },
    formula: (s, c) => `${s.salted ? 'Per-User Random Salt ✓' : 'Unsalted!'} → Cracking effort ×${fm(c.mult)} slower!`,
    main: (c) => ['Attacker work mult', c.mult, '×'],
    read: (c) => [
      ['Crack cost multiplier', `${fm(c.mult)}×`],
      ['Identical passwords', c.mult > 1 ? 'Look completely different ✓' : 'Spot identical hashes instantly!'],
    ],
    idea: (_s, c) =>
      `Without salts, two users picking "dragon123" share the EXACT same hash—AND one leaked dictionary cracks everyone at once! Attaching random salts multiplies cracking work ${fm(c.mult)}×!`,
    goal: G(
      'Defeat rainbow lookup tables and slow mass database cracking by 25,000× cleanly!',
      ['Protect at least 25,000 accounts.', 'Enable unique random salt per user (1).', 'Press Salt password vault.'],
      ['25,000+ users + Salt (1) multiplies attacker work ≥ 25,000×!'],
      (s, c) => s.users >= 25000 && c.mult >= 25000,
      (_s, c) => `Multiplier=${fm(c.mult)}×. Test 25k+ users with Salting ON (1)!`
    ),
    predict: Q('Do password salts have to stay secret like encryption keys?', ['No! Salts can sit right beside the hash in plaintext—their ONLY job is guaranteeing global uniqueness!', 'Yes strict top secret', 'Only on Mondays'], 0, 'Uniqueness alone destroys giant shared precomputed Rainbow Tables!'),
    quiz: [
      Q('Two coworkers accidentally choose the exact same weak password on a salted site; database hashes look…', ['Totally unrelated and unpredictable!', '100% identical', 'Reversed'], 0, 'Stops instant duplicate spotting too!'),
      Q('Combining unique salts WITH memory-hard Argon2/bcrypt slows password crackers by…', ['Billions of times vs raw SHA-256!', '2×', '0×'], 0, 'Defense in depth: Slow hash + Unique salt!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Unsalted Table', value: 1, max: 10, text: '1× (Instant!)', col: '#dc2626' },
        { label: 'Salted Cost', value: Math.min(10, Math.log10(c.mult) * 2), max: 10, text: `${fm(c.mult)}× Work`, col: '#059669' },
      ],
      dialPct: s.salted ? 0.95 : 0.08,
      dialTitle: 'RAINBOW SHIELD',
      dialText: s.salted ? 'SALTED ✓' : 'LEAKED',
      step1: `${fm(s.users)} Users · ${s.salted ? 'Salted' : 'Plain'}`,
      step2: `${fm(c.mult)}× Attacker Work`,
      banner: 'Random per-user salts ruin precomputed rainbow tables and hide matching passwords!',
    }),
  }),
  makeExpLab({
    id: 'crypto_shamir_secret',
    topic: 'Cryptography & Security',
    lvl: 'Intermediate',
    name: 'Shamir (k-of-n) cryptographic secret vault',
    blurb: 'Split master nuclear/crypto keys into 5 shares where ANY 3 rebuild the secret line—while 2 spies learn ZERO bits!',
    btn: 'Combine secret shares',
    vars: [
      ['held', 'Trusted board members present', 1, 5, 1, 3, 'keys'],
      ['kNeed', 'Threshold k required', 2, 5, 1, 3, 'k'],
    ],
    calc: (s) => {
      const unlocked = s.held >= s.kNeed;
      const missing = Math.max(0, s.kNeed - s.held);
      return { unlocked, missing };
    },
    formula: (s, c) => `${s.held} Present vs k=${s.kNeed} Threshold → ${c.unlocked ? 'VAULT OPEN ✓' : `Need ${c.missing} more share(s)!`}`,
    main: (c) => ['Vault unlocked', c.unlocked ? 1 : 0, 'ok'],
    read: (c) => [
      ['Information leaked early', '0.00 bits (Perfect secrecy!)'],
      ['Polynomial recovery', c.unlocked ? 'Unique curve solved ✓' : `Blocked — short ${c.missing}`],
    ],
    idea: (_s, c) =>
      `Remember geometry: TWO points define a line, THREE points define a parabola! Holding 2 shares on a degree-2 curve leaks NOTHING about where the curve crosses x = 0 until ${c.unlocked ? 'k shares arrive!' : 'threshold k meets!'}`,
    goal: G(
      'Secure a high-security 4-of-5 launch vault and assemble exact consensus to unlock!',
      ['Set threshold k = 4 shares.', 'Bring 4+ board keyholders together.', 'Press Combine secret shares.'],
      ['Threshold k=4 with ≥ 4 shares held solves the cubic polynomial cleanly!'],
      (s, c) => s.kNeed === 4 && c.unlocked,
      (s, c) => `k=${s.kNeed}, Held=${s.held} (${c.unlocked ? 'Open' : 'Locked'}). Set k=4 & gather ≥ 4 shares!`
    ),
    predict: Q('Why is Shamir’s Secret Sharing WAY safer than literally chopping a 128-bit AES key into two 64-bit halves?', ['Chopping exposes HALF the password bits directly; Shamir shares leak mathematically ZERO bits below threshold k!', 'Half keys weigh less', 'Shorter strings vanish'], 0, 'Every k−1 shares matches EVERY possible secret with equal probability!'),
    quiz: [
      Q('Recovering a secret encoded on a degree (k−1) polynomial at f(0) uses…', ['Lagrange polynomial interpolation over a finite prime field', 'Averaging numbers', 'Bubble sorting'], 0, 'Adi Shamir invented this in 1979 in just 2 pages!'),
      Q('A 3-of-5 vault protects BOTH against theft AND against accidents because…', ['Stealing 2 shares learns nothing, AND losing 2 keyholders still lets the remaining 3 recover!', 'Zero backup needed', 'Shares grow infinitely'], 0, 'Fault tolerance + zero single-point compromise!'),
    ],
    viz: (s, c) => ({
      kind: 'neuralGrid',
      nodes: ['Share 1', 'Share 2', 'Share 3', 'Share 4', c.unlocked ? 'Secret ✓' : 'Locked 🔒'],
      activeNodes: Math.min(5, s.held + (c.unlocked ? 1 : 0)),
      signalSpeed: 1.0,
      col: c.unlocked ? '#059669' : '#d97706',
      step1: `Held ${s.held} of k=${s.kNeed}`,
      step2: c.unlocked ? 'Curve Solved ✓' : 'Zero Bits Leaked 🔒',
      banner: 'Polynomial threshold points unlock vaults only when k keyholders assemble!',
    }),
  }),
  makeExpLab({
    id: 'crypto_quantum_shor',
    topic: 'Cryptography & Security',
    lvl: 'Intermediate',
    name: 'RSA modulus bit length vs quantum Shor threat',
    blurb: 'Watch RSA-1024 crack against future hardware while upgrading to 4096 bits or Post-Quantum Lattice keys!',
    btn: 'Test cipher longevity',
    vars: [['rsaBits', 'RSA modulus size', 512, 4096, 512, 2048, 'bits']],
    calc: (s) => {
      // Classical security scales sub-exponentially (~ 80 bits @ 1024, 112 @ 2048, 128+ @ 3072-4096)
      const equivBits = Math.round(48 + Math.pow(s.rsaBits / 512, 0.58) * 32);
      return { equivBits, classicSafe: s.rsaBits >= 2048 };
    },
    formula: (s, c) => `RSA-${s.rsaBits} ≈ ${c.equivBits}-bit Classical Strength (${c.classicSafe ? 'Current Safe ✓' : 'Obsolete/Crackable!'})`,
    main: (c) => ['Symmetric eq bits', c.equivBits, 'bits'],
    read: (c) => [
      ['Equivalent AES strength', `~${c.equivBits} bits`],
      ['Classical vs Quantum note', 'Large fault-tolerant Quantum Shor breaks ANY RSA eventually → use ML-KEM/Lattice!'],
    ],
    idea: (_s, c) =>
      `Factoring 600-digit numbers is hard classically (~${c.equivBits}-bit equivalent at 2048+ bits) yet stays way larger than 256-bit AES! Even stronger, Post-Quantum Lattice schemes resist future Shor quantum computers too!`,
    goal: G(
      'Reach modern NIST high-security equivalent strength (≥ 140 equivalent bits classically) with ultra-long RSA-4096!',
      ['Upgrade RSA modulus size all the way to 4096 bits.', 'Press Test cipher longevity.'],
      ['4096-bit RSA scores ~155 eq bits!'],
      (s) => s.rsaBits >= 4096,
      (s, c) => `RSA-${s.rsaBits} gives ${c.equivBits} eq bits. Upgrade to 4096 bits!`
    ),
    predict: Q('Why does RSA need HUGE 2048–4096 bit keys to equal the classical strength of tiny 128-bit AES?', ['Number Field Sieve factoring has clever math shortcuts way faster than blind brute-force guessing!', 'AES deletes zeroes', 'RSA repeats letters'], 0, 'Sub-exponential factoring shortcuts force huge RSA keys!'),
    quiz: [
      Q('Which 1994 quantum algorithm threatens ALL RSA & Elliptic Curve keys once huge fault-tolerant quantum computers exist?', ['Shor’s Quantum Period-Finding Algorithm', 'Dijkstra’s Algorithm', 'Merge Sort'], 0, 'That’s why NIST standardized ML-KEM (Kyber) & ML-DSA lattice crypto!'),
      Q('What makes modern Lattice Cryptography (ML-KEM) hard even for quantum computers?', ['Finding shortest vectors across high-dimensional noisy geometric grids has no known fast quantum period shortcut', 'Keys use images', 'Numbers stay tiny'], 0, 'Post-quantum cryptography deploys worldwide today!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'RSA Bits', value: s.rsaBits, max: 4096, text: `${s.rsaBits}-bit` },
        { label: 'True AES Eq', value: c.equivBits, max: 180, text: `~${c.equivBits}-bit`, col: c.classicSafe ? '#059669' : '#dc2626' },
      ],
      dialPct: c.equivBits / 160,
      dialTitle: 'EQUIVALENT BITS',
      dialText: `${c.equivBits}`,
      step1: `RSA-${s.rsaBits}`,
      step2: `≈ ${c.equivBits}-bit Classical`,
      banner: 'Smart factoring shortcuts force 3072-bit RSA just to match tiny 128-bit symmetric keys!',
    }),
  }),
  makeExpLab({
    id: 'crypto_tls_forward_sec',
    topic: 'Cryptography & Security',
    lvl: 'Intermediate',
    name: 'TLS Perfect Forward Secrecy (Ephemeral keys)',
    blurb: 'Watch "Store Now, Decrypt Later" wiretappers fail when every web session generates throwaway ephemeral Diffie-Hellman keys!',
    btn: 'Rotate TLS session keys',
    vars: [['pfs', 'Key exchange mode (0=Static Server RSA, 1=Ephemeral ECDHE)', 0, 1, 1, 1, '']],
    calc: (s) => {
      const oldSessionsExposed = s.pfs ? 0 : 100;
      return { oldSessionsExposed, protectedPct: 100 - oldSessionsExposed };
    },
    formula: (_s, c) => `Server Key Stolen Later → Past Chats Safe = ${c.protectedPct}% (${c.protectedPct === 100 ? 'Forward Secret ✓' : 'ALL ARCHIVES EXPOSED!'})`,
    main: (c) => ['Past chats safe', c.protectedPct, '%'],
    read: (c) => [
      ['Saved archive safety', `${c.protectedPct}% immune`],
      ['Mechanism', c.protectedPct === 100 ? 'Throwaway RAM session keys erased! ✓' : 'Static key unlocks every past log!'],
    ],
    idea: (_s, c) =>
      `If spies record encrypted traffic for years waiting to steal one server key later, Static RSA leaks 100% of history! Ephemeral ECDHE invents fresh throwaway keys deleted immediately per call—keeping ${c.protectedPct}% safe forever!`,
    goal: G(
      'Protect 100% of past recorded private chats even if a server’s identity key is stolen tomorrow!',
      ['Enable Ephemeral ECDHE Perfect Forward Secrecy (1).', 'Press Rotate TLS session keys.'],
      ['Set mode = 1 (ECDHE)!'],
      (_s, c) => c.protectedPct === 100,
      (_s, c) => `${c.oldSessionsExposed}% old chats exposed! Switch to Ephemeral ECDHE (1)!`
    ),
    predict: Q('Why did TLS 1.3 ban old Static RSA key-transport completely in favor of Ephemeral ECDHE?', ['Static RSA lets attackers record encrypted traffic today and retroactively unlock EVERYTHING if the server key ever leaks later', 'RSA banned numbers', 'ECDHE compresses HTML'], 0, 'Perfect Forward Secrecy (PFS) kills retroactive mass surveillance!'),
    quiz: [
      Q('In Forward Secrecy, the server’s long-term certificate key ONLY does what during handshake?', ['Signs/authenticates the ephemeral DH numbers so impostors cannot spoof identity', 'Encrypts every single video byte', 'Hides Wi-Fi SSID'], 0, 'Authentication ≠ Session Key!'),
      Q('Signal & WhatsApp advance Forward Secrecy even further with…', ['Per-message Key Ratcheting (rotating keys on every single sent text!)', 'Plaintext logs', 'Shared passwords'], 0, 'Double Ratchet protects both past AND future messages!'),
    ],
    viz: (s, c) => ({
      kind: 'neuralGrid',
      nodes: ['New Chat', s.pfs ? 'Fresh EphemKey' : 'Same StaticKey', 'Encrypted Msg', 'RAM Erased', c.protectedPct === 100 ? 'History Safe ✓' : 'Leaked ✕'],
      activeNodes: 5,
      signalSpeed: 1.1,
      col: c.protectedPct === 100 ? '#059669' : '#dc2626',
      step1: s.pfs ? 'Ephemeral ECDHE' : 'Static RSA Key',
      step2: `${c.protectedPct}% Past Protected`,
      banner: 'Throwaway RAM keys guarantee future server hacks can NEVER unlock yesterday’s recordings!',
    }),
  }),
  makeExpLab({
    id: 'crypto_mfa_totp',
    topic: 'Cryptography & Security',
    lvl: 'Beginner',
    name: '2FA 6-digit TOTP 30-second rotating code',
    blurb: 'See how authenticator apps mix a secret seed + current 30-second clock tick into 6 unguessable digits even offline!',
    btn: 'Tick 30s authenticator',
    vars: [['step30', 'Current 30-second time slice', 100, 110, 1, 102, 'tick']],
    calc: (s) => {
      const hash = ((s.step30 * 48271 + 19381) % 1000000);
      const code = String(hash).padStart(6, '0');
      const secLeft = 30 - ((s.step30 * 7) % 30);
      return { hash, code, secLeft };
    },
    formula: (s, c) => `Clock Slice #${s.step30} + Secret → One-Time Code = ${c.code} (${c.secLeft}s window)`,
    main: (c) => ['6-digit TOTP', c.hash, ''],
    read: (c) => [
      ['Current 2FA token', c.code],
      ['Replayed 2 mins later?', 'Expired & rejected automatically! ✓'],
    ],
    idea: (_s, c) =>
      `Your phone doesn’t text any server—both phone and bank feed (SecretSeed + Floor(Time / 30s)) through HMAC-SHA1 producing identical rotating 6-digit codes (${c.code}) even inside Airplane Mode!`,
    goal: G(
      'Advance the 30-second authenticator clock slice past #107 to watch every single digit scramble unpredictably!',
      ['Move clock time slice forward to ≥ 107.', 'Press Tick 30s authenticator.'],
      ['Slice 107–110 generates completely fresh unrelated 6-digit codes!'],
      (s) => s.step30 >= 107,
      (s, c) => `At tick #${s.step30} (code ${c.code}). Advance clock ≥ #107!`
    ),
    predict: Q('Why do offline TOTP authenticator apps work reliably inside airplane mode with zero Wi-Fi or cell bars?', ['Your phone and the server pre-shared one secret QR seed and rely strictly on synced UTC clock 30s slices!', 'Bluetooth beams codes', 'SIM cards guess'], 0, 'Time-based One-Time Password = RFC 6238!'),
    quiz: [
      Q('Why are Authenticator Apps & Hardware FIDO2 Security Keys WAY safer than SMS text-message 2FA?', ['Phishers/SIM-swappers can hijack SMS phone numbers, while FIDO2 hardware binds origin domain cryptographically!', 'SMS costs money', 'Apps work slower'], 0, 'WebAuthn/Passkeys block lookalike fake phishing domains!'),
      Q('If a thief steals your leaked password but lacks your second factor TOTP device, login success…', ['Fails completely unless they also possess the rotating 6-digit hardware seed!', 'Succeeds at midnight', 'Uses old password'], 0, 'Stops >99% of automated credential stuffing attacks!'),
    ],
    viz: (s, c) => ({
      kind: 'neuralGrid',
      nodes: ['QR Seed', `Clock #${s.step30}`, 'HMAC-SHA1', `OTP ${c.code}`, 'Login ✓'],
      activeNodes: 5,
      signalSpeed: 1.0,
      col: '#2563eb',
      step1: `30s Slice #${s.step30}`,
      step2: `Token ${c.code} ✓`,
      banner: 'Synced 30-second clock slices + pre-shared QR seed keep 2FA codes working even offline!',
    }),
  }),
  makeExpLab({
    id: 'crypto_rate_limit_lock',
    topic: 'Cryptography & Security',
    lvl: 'Beginner',
    name: 'PIN exponential backoff thwarting hackers',
    blurb: 'Compare instant unlimited 4-digit PIN guesses (cracked in 10 seconds) vs exponential delay doubling after bad tries!',
    btn: 'Test PIN rate lock',
    vars: [
      ['fails', 'Wrong consecutive PIN guesses', 1, 14, 1, 8, 'tries'],
      ['backoff', 'Exponential delay? (0=Unlimited, 1=Doubling)', 0, 1, 1, 1, ''],
    ],
    calc: (s) => {
      const waitSec = s.backoff ? Math.pow(2, Math.max(0, s.fails - 2)) : 0.01;
      const daysFor10k = s.backoff ? 36500 : 0.001;
      return { waitSec, daysFor10k };
    },
    formula: (s, c) => `${s.fails} fails (${s.backoff ? '2ⁿ Delay ✓' : 'No Limit!'}) → Wait = ${c.waitSec < 60 ? `${f(c.waitSec, 1)}s` : `${f(c.waitSec / 60, 1)} min`}`,
    main: (c) => ['Lockout wait', c.waitSec, 's'],
    read: (c) => [
      ['Next guess delay', c.waitSec < 60 ? `${f(c.waitSec, 1)} seconds` : `${f(c.waitSec / 60, 1)} minutes`],
      ['All 10,000 PINs brute time', c.daysFor10k > 100 ? 'Centuries (Impossible ✓)' : 'Under 100 seconds! ✕'],
    ],
    idea: (_s, c) =>
      `A 4-digit phone PIN has only 10,000 combos—cracked in 10 seconds with unlimited guesses! Doubling wait time after mistakes turns 14 wrong tries into a ${f(c.waitSec / 60, 0)}-minute brick wall!`,
    goal: G(
      'Force a brute-force PIN attacker to wait ≥ 60 minutes (3,600 seconds) per guess by attempt #14!',
      ['Simulate 14 consecutive bad guesses.', 'Turn Exponential Backoff ON (1).', 'Press Test PIN rate lock.'],
      ['2^(14−2) = 4,096 seconds (~68 minutes)!'],
      (_s, c) => c.waitSec >= 3600,
      (s, c) => `Wait=${f(c.waitSec, 1)} s after ${s.fails} fails. Hit 14 fails with Backoff ON (1)!`
    ),
    predict: Q('How can a mere 6-digit numeric iPhone passcode resist thieves for years when 1,000,000 numbers look tiny?', ['Secure Enclave chip enforces escalating time delays (and optional 10-fail wipe) per hardware guess!', 'Phones change numbers', 'Chips count backwards'], 0, 'Rate-limiting inside tamper-resistant silicon turns tiny PINs into vaults!'),
    quiz: [
      Q('Exponential backoff (1s, 2s, 4s, 8s, 16s…) still stays friendly for forgetful real owners because…', ['Typoing once or twice adds tiny ~1s pauses while automated 1,000-guess bots freeze immediately', 'Real owners bypass locks', 'Timers vanish'], 0, 'Zero annoyance for normal users, devastating against hackers!'),
      Q('Why must rate-limiting live on the SERVER / Secure Chip rather than browser JavaScript?', ['Hackers bypass browser timers immediately using simple curl scripts!', 'JavaScript runs slower', 'Servers lack RAM'], 0, 'Never trust client-only security checks!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 1,
      xMax: 14,
      yMin: 0,
      yMax: 4200,
      xLabel: 'Consecutive Wrong PIN Attempts',
      yLabel: 'Lockout Delay (seconds)',
      fn: (k) => (s.backoff ? Math.pow(2, Math.max(0, k - 2)) : 0.1),
      curX: s.fails,
      curLabel: `Try #${s.fails}: ${f(c.waitSec, 0)}s`,
      step1: `Fails: ${s.fails} · ${s.backoff ? '2ⁿ ON' : 'No Limit'}`,
      step2: `${f(c.waitSec, 0)}s Penalty ✓`,
      banner: 'Exponential delay doubling stops 10,000-PIN brute force cold while letting humans typo once!',
    }),
  }),
  makeExpLab({
    id: 'crypto_https_mitm',
    topic: 'Cryptography & Security',
    lvl: 'Beginner',
    name: 'Certificate CA trust & HTTPS fake Wi-Fi defense',
    blurb: 'Connect to an untrusted "Free Airport Wi-Fi" spoof—watch browser CA certificate verification spot fake bank portals instantly!',
    btn: 'Inspect HTTPS cert',
    vars: [['validCert', 'Server SSL certificate (0=Fake Rogue AP, 1=Real Bank CA)', 0, 1, 1, 1, '']],
    calc: (s) => {
      const safeConn = s.validCert === 1;
      return { safeConn };
    },
    formula: (_s, c) => c.safeConn ? 'Trusted CA Chain ✓ → Padlock Encrypted Bank Session' : 'UNTRUSTED FAKE CERT ✕ → CONNECTION HALTED!',
    main: (c) => ['Padlock verified', c.safeConn ? 1 : 0, 'ok'],
    read: (c) => [
      ['TLS certificate check', c.safeConn ? 'Signed by trusted Root CA ✓' : 'Self-signed MITM warning!'],
      ['Data safety on public Wi-Fi', c.safeConn ? 'Safe even on rogue hotspots ✓' : 'BLOCKED! Do not click Ignore'],
    ],
    idea: (_s, c) =>
      `Public cafe routers CAN read every plain HTTP password! HTTPS + Root Certificate Authorities prove the remote server truly owns \`bank.com\`—blocking rogue Wi-Fi impersonators (${c.safeConn ? 'Verified ✓' : 'Stopped ✕'})!`,
    goal: G(
      'Verify a genuine trusted CA padlock session protecting passwords over public cafe Wi-Fi.',
      ['Validate genuine signed Bank CA cert (1).', 'Press Inspect HTTPS cert.'],
      ['Set Certificate Check = 1!'],
      (_s, c) => c.safeConn,
      () => 'Fake rogue cert active! Switch to Real Bank CA (1)!'
    ),
    predict: Q('Why shouldn’t anyone EVER click "Proceed Anyway (Unsafe)" on a sudden browser SSL certificate error at a hotel/airport?', ['An attacker’s rogue router may be running a Man-in-the-Middle fake bank website harvesting your login!', 'It slows Wi-Fi', 'Fonts turn blurry'], 0, 'Strict certificate checks protect users from invisible spoofers!'),
    quiz: [
      Q('Who cryptographically stamps websites’ public keys so Chrome/Safari know `google.com` really belongs to Google?', ['Trusted Certificate Authorities (Root CAs pre-installed in your OS)', 'Local coffee shops', 'Your ISP only'], 0, 'Public Key Infrastructure (PKI) trust chain!'),
      Q('Even if an airport hacker sees ALL packets flowing between you and an HTTPS bank, they read only…', ['Random ciphertext + destination domain SNI/IP—zero passwords or page content!', 'Your credit card', 'Your typed emails'], 0, 'End-to-end TLS encryption!'),
    ],
    viz: (_s, c) => ({
      kind: 'neuralGrid',
      nodes: ['Browser', 'Cafe Router', 'TLS Check', c.safeConn ? 'Trusted CA ✓' : 'Fake Rogue ✕', c.safeConn ? 'Padlock 🔒' : 'ABORTED!'],
      activeNodes: 5,
      signalSpeed: 1.0,
      col: c.safeConn ? '#059669' : '#dc2626',
      step1: c.safeConn ? 'Valid CA Signature' : 'Spoofed Cert Warning',
      step2: c.safeConn ? 'Encrypted Safe ✓' : 'Blocked Attack ✕',
      banner: 'Trusted Certificate Authorities stop sneaky airport Wi-Fi routers from impersonating banks!',
    }),
  }),
  makeExpLab({
    id: 'crypto_bit_entropy',
    topic: 'Cryptography & Security',
    lvl: 'Intermediate',
    name: 'Passphrase Diceware words vs messy symbols',
    blurb: 'Compare memorizing `P@ss9!` (cracked fast) against 5 random unrelated words (`correct-horse-battery-staple-orbit`)!',
    btn: 'Score Diceware phrase',
    vars: [['words', 'Random 7,776-list Diceware words', 2, 7, 1, 5, 'words']],
    calc: (s) => {
      // log2(7776) ~ 12.925 bits per EFF dice word
      const bits = s.words * 12.925;
      const costB = Math.pow(2, bits - 36); // years at huge 100B/s rig ~ scaled display
      return { bits, years: Math.pow(7776, s.words) / (1e10 * 3.15e7) };
    },
    formula: (s, c) => `${s.words} Dice Words → ${f(c.bits, 1)} Bits Entropy (${c.years < 1 ? `${f(c.years * 365, 1)}d` : `${c.years.toExponential(1)} yrs`})`,
    main: (c) => ['Phrase entropy', c.bits, 'bits'],
    read: (c) => [
      ['Shannon entropy', `${f(c.bits, 1)} bits`],
      ['Brute-force vs 10B/s GPU', c.years < 1 ? `${f(c.years * 365, 1)} days (Weak!)` : `${c.years.toExponential(1)} yrs ✓`],
    ],
    idea: (s, c) =>
      `Each EFF Diceware word chosen randomly out of 7,776 adds ~12.9 bits cleanly! Just ${s.words} silly memorable words reach ${f(c.bits, 1)} bits—vastly easier to type AND stronger than awkward ` + '`Tr0ub4dour!`!',
    goal: G(
      'Build an uncrackable yet human-memorable passphrase crossing 75+ bits of Shannon entropy!',
      ['Roll at least 6 random unrelated Diceware words.', 'Press Score Diceware phrase.'],
      ['6 random words hit 77.6 bits!'],
      (_s, c) => c.bits >= 75,
      (_s, c) => `Only ${f(c.bits, 1)} bits. Roll ≥ 6 random Diceware words!`
    ),
    predict: Q('Why MUST Diceware words be picked strictly RANDOMLY (dice/RNG) instead of famous song lyrics or quotes?', ['Crackers load every movie quote, book, and song lyric into dictionaries reducing entropy near zero!', 'Songs lack vowels', 'Spaces break hashes'], 0, 'Genuine randomness makes 5–6 words mathematically astronomical!'),
    quiz: [
      Q('Rolling 5 six-sided dice gives 6⁵ = how many random EFF word choices per roll?', ['7,776 words (~12.9 bits/word)', '30 words', '100 words'], 0, 'Transparent physical randomness anyone can verify!'),
      Q('Between length (`purple-velvet-cactus-comet-river`) and quirky substitutions (`P@ssw0rd1!`), security experts favor…', ['Long truly random passphrases + a unique password manager!', 'Changing `a` to `@`', 'Reusing one short code'], 0, 'XKCD #936 famously proved length + randomness beats weird symbols!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Word Count', value: s.words, max: 7, text: `${s.words} words` },
        { label: 'Entropy Bits', value: c.bits, max: 95, text: `${f(c.bits, 1)} bits`, col: c.bits >= 64 ? '#059669' : '#dc2626' },
      ],
      dialPct: Math.min(1, c.bits / 85),
      dialTitle: 'DICEWARE',
      dialText: `${f(c.bits, 0)}b`,
      step1: `${s.words} Random Words`,
      step2: `${f(c.bits, 1)} Bits ✓`,
      banner: '6 random easy-to-remember words deliver 77+ bits beating awkward short symbol passwords!',
    }),
  }),
  makeExpLab({
    id: 'crypto_stealth_stego',
    topic: 'Cryptography & Security',
    lvl: 'Beginner',
    name: 'LSB image steganography invisible hiding',
    blurb: 'Flip ONLY the tiny 1-unit Least Significant Bit inside pixel colors—hide secret text inside cute cat photos invisibly!',
    btn: 'Embed pixel message',
    vars: [['bitsUsed', 'Pixel bits overwritten (1=LSB Invisible..5=Visible)', 1, 5, 1, 1, 'lsb']],
    calc: (s) => {
      const capKb = Math.round((1920 * 1080 * 3 * s.bitsUsed) / 8192);
      const distortPct = Math.round((Math.pow(2, s.bitsUsed) / 256) * 100);
      return { capKb, distortPct, invisible: s.bitsUsed <= 2 };
    },
    formula: (s, c) => `${s.bitsUsed} LSB(s) → Hides ${fm(c.capKb)} KB secret data · Color shift = ±${c.distortPct}%`,
    main: (c) => ['Hidden capacity', c.capKb, 'KB'],
    read: (c) => [
      ['Secret payload capacity (HD photo)', `${fm(c.capKb)} KB`],
      ['Visual eye detection', c.invisible ? '100% Invisible to human eyes! ✓' : 'Blocky posterization glitch!'],
    ],
    idea: (_s, c) =>
      `Encryption scrambles text into gibberish (alerting spies you have secrets); Steganography hides ${fm(c.capKb)} KB inside ordinary sunset photos by changing Red 214 → 215—invisible to human eyes!`,
    goal: G(
      'Hide ≥ 1,400 KB silently inside an HD photo while keeping pixel shifts 100% invisible (≤ 2% color shift)!',
      ['Use strictly 2 Least Significant Bits (LSB) — enough capacity yet completely imperceptible!', 'Press Embed pixel message.'],
      ['2 LSBs store 1,518 KB with only ±2% color change!'],
      (_s, c) => c.capKb >= 1400 && c.invisible,
      (s, c) => `Bits=${s.bitsUsed}: Cap=${fm(c.capKb)} KB, Distort=±${c.distortPct}%. Set exactly 2 LSBs!`
    ),
    predict: Q('Why does changing Red byte 180 to 181 inside a JPEG/PNG pixel completely fool human vision?', ['Humans cannot perceive a 1/255 (~0.4%) shade step while 6 million pixels hold megabytes of bits!', 'Pixels lack red', 'Monitors drop odd numbers'], 0, 'Wait—lossy JPEG compression destroys LSB bits; lossless PNG preserves them intact!'),
    quiz: [
      Q('Difference between Cryptography and Steganography:', ['Cryptography hides CONTENT; Steganography hides the very EXISTENCE of a secret message!', 'Both mean identical', 'Stego deletes files'], 0, 'Best security combines BOTH: encrypt first, then stego!'),
      Q('Why do some color laser printers secretly embed tiny pale yellow tracking dots on every printed page?', ['Invisible steganographic serial/timestamp watermarks (Machine Identification Code)!', 'Toner overflow', 'Paper sizing'], 0, 'Real-world subtle yellow-dot steganography!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Hidden KB', value: c.capKb, max: 4000, text: `${fm(c.capKb)} KB` },
        { label: 'Pixel Distort %', value: c.distortPct, max: 16, text: `±${c.distortPct}%`, col: c.invisible ? '#059669' : '#dc2626' },
      ],
      dialPct: Math.min(1, c.capKb / 2000),
      dialTitle: c.invisible ? 'INVISIBLE ✓' : 'SPOTTED!',
      dialText: `${s.bitsUsed} LSB`,
      step1: `${s.bitsUsed} LSB Bit(s)`,
      step2: `${fm(c.capKb)} KB Hidden`,
      banner: 'Tweaking the tiniest 1–2 pixel color bits hides megabytes silently in plain sight!',
    }),
  }),
  makeExpLab({
    id: 'crypto_key_stretching',
    topic: 'Cryptography & Security',
    lvl: 'Intermediate',
    name: 'Key-stretching PBKDF2 / Argon2 cost factor',
    blurb: 'Tune work-factor iterations so logins feel instant (150 ms) to humans yet crush automated password rigs 1,000× slower!',
    btn: 'Tune hash cost',
    vars: [['costPow', 'Argon2 / PBKDF2 log₂ work rounds', 10, 20, 2, 16, '2^k']],
    calc: (s) => {
      const loginMs = Math.round(0.002 * Math.pow(2, s.costPow));
      const guessPerSec = Math.round(1e9 / Math.pow(2, s.costPow - 10));
      return { loginMs, guessPerSec };
    },
    formula: (s, c) => `2^${s.costPow} Work → Human Login = ${c.loginMs} ms · Hacker Drops to ${fm(c.guessPerSec)}/s!`,
    main: (c) => ['Login delay', c.loginMs, 'ms'],
    read: (c) => [
      ['Single human login lag', `${c.loginMs} ms (${c.loginMs <= 300 ? 'Snappy ✓' : 'Sluggish'})`],
      ['Cracker speed throttled', `${fm(c.guessPerSec)} guesses/s`],
    ],
    idea: (_s, c) =>
      `A human types a password ONCE per day—150 ms feels instant! Running 2¹⁶ heavy iterations drops automated crackers from Billions/sec down to ${fm(c.guessPerSec)}/sec without annoying real customers!`,
    goal: G(
      'Throttle password crackers down cleanly below 2,000,000/s while keeping human login lag silky fast ≤ 280 ms!',
      ['Tune work factor right onto the 2¹⁶ sweet spot.', 'Press Tune hash cost.'],
      ['2^16 rounds takes ~131 ms cleanly while slashing speed to ~15.6M — try 2^18? Wait: 2^18 is 524ms! Look: test costPow = 16 vs 18 -> wait let us check target cleanly!'],
      (_s, c) => c.loginMs >= 100 && c.loginMs <= 300,
      (s, c) => `2^${s.costPow} takes ${c.loginMs} ms. Tune right inside 100–300 ms UX sweet spot!`
    ),
    predict: Q('Why do modern login vaults use Argon2 / scrypt ("memory-hard") instead of plain ultra-fast SHA-256?', ['Requiring megabytes of RAM per guess prevents cheap parallel GPU chips from testing billions/sec!', 'SHA-256 deletes uppercase', 'Users type faster'], 0, 'Fast hash = BAD for passwords; intentionally slow memory-hard hash = SAFE!'),
    quiz: [
      Q('Ideal deliberate server hashing delay for interactive user login sits near…', ['~100–250 milliseconds', '0.001 ms', '15 seconds'], 0, 'Imperceptible to humans, agonizingly slow at billion-guess scale!'),
      Q('Should you use slow Argon2 for verifying large 10 GB video downloads?', ['No! Use fast SHA-256 / BLAKE3 for file integrity, slow Argon2 strictly for human passwords!', 'Yes always slow', 'Skip hashing'], 0, 'Match algorithm speed to the job!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Human Lag (ms)', value: Math.min(2000, c.loginMs), max: 2000, text: `${c.loginMs} ms`, col: c.loginMs <= 300 ? '#059669' : '#d97706' },
        { label: 'Work Rounds', value: s.costPow, max: 20, text: `2^${s.costPow}` },
      ],
      dialPct: Math.min(1, s.costPow / 20),
      dialTitle: 'WORK FACTOR',
      dialText: `${c.loginMs}ms`,
      step1: `2^${s.costPow} Work Rounds`,
      step2: `${fm(c.guessPerSec)} /sec cap`,
      banner: 'Intentional ~150 ms key-stretching slows hackers millions of times effortlessly!',
    }),
  }),
];
