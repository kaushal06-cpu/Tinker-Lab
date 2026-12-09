import type { SimDef } from '../types/sim';
import { P, T, arrow, captionBanner, f, fm, flow, plot, stepTag } from '../utils/canvasHelpers';
import { G, Q } from '../utils/simLogic';

export const SIMS_NEW_16: SimDef[] = [
  // Thermodynamics & Heat (+2)
  {
    id: 'heat_pump_cop',
    topic: 'Thermodynamics & Heat',
    lvl: 'Intermediate',
    name: 'Heat pump COP & frost efficiency',
    blurb: 'Move 3–4 kW of heat indoors using just 1 kW of electricity—discover why mild winters beat resistance heaters!',
    btn: 'Run heat pump',
    dur: 3.0,
    snd: { w: 'sine', a: 180, b: 360, d: 1.0 },
    vars: [
      ['tOut', 'Outdoor air temp', -15, 20, 5, 5, '°C'],
      ['tIn', 'Indoor thermostat', 18, 26, 2, 22, '°C'],
    ],
    calc: (s) => {
      const thK = s.tIn + 273;
      const tcK = s.tOut + 273;
      const idealCop = thK / Math.max(4, thK - tcK);
      const realCop = Math.max(1.2, Math.min(6.0, idealCop * 0.42));
      const heatKw = realCop * 1.0; // per 1 kW electrical input
      return { idealCop, realCop, heatKw };
    },
    formula: (s, c) => `Real COP = ${f(c.realCop, 2)} → 1 kW Electricity delivers ${f(c.heatKw, 2)} kW Indoor Heat`,
    main: (c) => ['Coefficient of Performance', c.realCop, 'COP'],
    read: (c) => [
      ['Heat moved per 1 kW elec', `${f(c.heatKw, 2)} kW`],
      ['Ideal Carnot ceiling', `${f(c.idealCop, 1)}`],
    ],
    idea: (s, c) =>
      `A space heater turns 1 kW electricity into 1 kW heat (COP = 1.0). A heat pump doesn’t make heat—it PUMPS free outdoor thermal energy inside using refrigerant evaporation! At ${s.tOut} °C outside, 1 kW moves ${f(c.heatKw, 2)} kW indoors (300–450% apparent efficiency)!`,
    goal: G(
      'Reach a super-efficient COP ≥ 4.0 by warming a 20 °C room from a mild 10 °C+ day.',
      ['Set Indoor Thermostat = 20 °C.', 'Slide Outdoor Air Temp ≥ 10 °C.', 'Press Run heat pump.'],
      ['Smaller outdoor-to-indoor lift makes refrigerant compression effortless!'],
      (s, c) => c.realCop >= 4.0,
      (s, c) => `COP = ${f(c.realCop, 2)}. Keep Indoor at 20 °C and Outdoor ≥ 10 °C!`
    ),
    predict: Q(
      'How can a heat pump legally output 3.5 kW of heat into a living room while drawing only 1.0 kW from the wall outlet?',
      ['It moves 2.5 kW of existing outdoor thermal energy indoors alongside the 1.0 kW compressor work', 'It creates energy from nothing', 'It splits atoms'],
      0,
      'Energy conservation holds: Q_in(outdoor) + W_elec = Q_out(indoor)!'
    ),
    quiz: [
      Q('What happens to a heat pump’s COP when outside winter weather plunges from +10 °C down to −15 °C?', ['COP drops significantly because pumping heat across a wider temperature hill demands more compressor work', 'COP climbs to infinity', 'It freezes electricity'], 0, 'Cold-climate heat pumps still beat COP 1.0 electric coils even at −15 °C!'),
      Q('Which household kitchen appliance is literally a heat pump running in reverse?', ['Your kitchen refrigerator', 'Your toaster', 'A microwave'], 0, 'Feel the warm coils behind your fridge—that’s kitchen heat pumped out of the cold box!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.35 : k.runClock * 0.9;
      x.fillStyle = k.ac + '1E';
      x.strokeStyle = k.ac;
      x.lineWidth = 2;
      x.fillRect(54, 100, 150, 150);
      x.strokeRect(54, 100, 150, 150);
      T(x, `Outside ${s.tOut} °C`, 129, 130, k.ac, 13, 'center', 'bold ');
      T(x, 'Evaporator Coil', 129, 232, k.mu, 11, 'center', 'bold ');

      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.beginPath();
      x.roundRect(256, 128, 120, 94, 10);
      x.fill();
      x.stroke();
      // Spinning compressor rotor
      x.save();
      x.translate(316, 156);
      x.rotate(p * 6);
      x.strokeStyle = k.am;
      x.lineWidth = 2.5;
      for (let b = 0; b < 3; b++) {
        x.rotate((2 * P) / 3);
        x.beginPath();
        x.moveTo(0, 0);
        x.lineTo(12, 0);
        x.stroke();
      }
      x.restore();
      T(x, '1 kW Comp.', 316, 186, k.am, 11.5, 'center', 'bold ');
      T(x, `COP ${f(c.realCop, 1)}`, 316, 208, k.ok, 15, 'center', 'bold ');

      x.fillStyle = k.no + '1E';
      x.strokeStyle = k.no;
      x.fillRect(436, 100, 150, 150);
      x.strokeRect(436, 100, 150, 150);
      T(x, `Home ${s.tIn} °C`, 511, 130, k.no, 13, 'center', 'bold ');
      T(x, `+${f(c.heatKw, 2)} kW`, 511, 182, k.ok, 18, 'center', 'bold ');
      // Rising indoor warm convection plumes
      for (let w = 0; w < 3; w++) {
        const wy = 232 - ((p * 42 + w * 18) % 52);
        x.strokeStyle = k.no + '88';
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(466 + w * 45, wy);
        x.quadraticCurveTo(476 + w * 45, wy - 10, 466 + w * 45, wy - 20);
        x.stroke();
      }

      // Closed refrigerant loop top + bottom
      flow(x, p, [[188, 155], [256, 155]], 1.2, k.ac, 3, 1);
      flow(x, p, [[376, 155], [444, 155]], 1.2, k.no, Math.min(6, Math.round(c.realCop)), 1);
      flow(x, p, [[444, 206], [188, 206]], 1.2, k.mu, 3, 1);
      arrow(x, 206, 155, 252, 155, k.ac, 2.5);
      arrow(x, 380, 155, 432, 155, k.no, 2 + c.realCop * 0.6);

      stepTag(x, k, 1, `1 kW Elec → ${f(c.heatKw, 2)} kW Heat`, 16, 16, k.ok);
      stepTag(x, k, 2, `ΔT Lift = ${s.tIn - s.tOut} °C`, 16, 44, k.ac);
      captionBanner(x, k, `Moves ${f(c.heatKw - 1, 2)} kW free outdoor heat + 1 kW power = ${f(c.heatKw, 2)} kW indoors!`, 312, k.ok);
    },
  },

  {
    id: 'newton_cooling',
    topic: 'Thermodynamics & Heat',
    lvl: 'Beginner',
    name: 'Newton’s law of exponential cooling',
    blurb: 'Watch piping-hot espresso cool toward room temperature—fast at first, then crawling flat as ΔT shrinks!',
    btn: 'Start cooling clock',
    dur: 3.4,
    snd: { w: 'sine', a: 320, b: 190, d: 1.0 },
    vars: [
      ['tRoom', 'Room ambient temp', 10, 30, 5, 20, '°C'],
      ['kCool', 'Mug insulation (k rate)', 0.04, 0.2, 0.02, 0.1, '/min'],
    ],
    calc: (s) => {
      const tStart = 95;
      const t10 = s.tRoom + (tStart - s.tRoom) * Math.exp(-s.kCool * 10);
      const halfTime = Math.LN2 / s.kCool;
      return { tStart, t10, halfTime };
    },
    formula: (s, c) => `T(10 min) = ${s.tRoom} + (${c.tStart}−${s.tRoom})·e^(−${s.kCool}×10) = ${f(c.t10, 1)} °C`,
    main: (c) => ['Temp at 10 minutes', c.t10, '°C'],
    read: (c) => [
      ['Excess ΔT half-life', `${f(c.halfTime, 1)} min`],
      ['Cooling curve', 'Exponential decay → T_room'],
    ],
    idea: (s, c) =>
      `Newton discovered cooling speed is strictly proportional to the temperature DIFFERENCE (T − T_room)! Boiling 95 °C coffee plummets rapidly when ΔT is huge, then asymptotically hugs room air (${f(c.t10, 1)} °C at 10 min).`,
    goal: G(
      'Keep espresso piping hot above 65 °C after 10 minutes using an insulated thermos.',
      ['Lower cooling rate k ≤ 0.04 /min (vacuum mug).', 'Keep Room Temp ≥ 20 °C.', 'Press Start cooling clock.'],
      ['Cutting k down to 0.04 stretches the cooling half-life past 17 minutes!'],
      (s, c) => c.t10 >= 65,
      (s, c) => `At 10 min coffee is ${f(c.t10, 1)} °C. Drop k to 0.04 /min and Room ≥ 20 °C!`
    ),
    predict: Q(
      'You pour hot coffee (90 °C) and wait 5 minutes BEFORE pouring cold milk, OR pour milk IMMEDIATELY—which yields hotter coffee after 10 minutes?',
      ['Pour milk IMMEDIATELY — it lowers ΔT right away so the mug loses far less heat to room air over 10 min', 'Wait 5 minutes', 'Identical'],
      0,
      'Cooling rate depends directly on ΔT! Cooling early saves heat loss.'
    ),
    quiz: [
      Q('In Newton’s Cooling T(t) = T_room + ΔT₀·e^(−kt), where does the curve flatten horizontally as time t → ∞?', ['At Room Temperature T_room', 'At 0 °C', 'At 100 °C'], 0, 'Once mug reaches room air temperature, net heat exchange hits zero.'),
      Q('Why does a double-walled steel vacuum flask lower the cooling constant k so dramatically?', ['Vacuum removes air molecules so heat cannot conduct or convect across the wall', 'Steel boils air', 'Lids stop gravity'], 0, 'Only tiny radiation crosses a good vacuum gap!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.5 : k.p;
      const tCur = k.t0 == null ? 10 : 20 * p;
      const tempNow = s.tRoom + (95 - s.tRoom) * Math.exp(-s.kCool * tCur);
      const excessFrac = (tempNow - s.tRoom) / (95 - s.tRoom);

      // Left: Insulated vs open espresso mug + rising steam waves proportional to ΔT
      const mx = 148;
      const my = 140;
      const wallThick = s.kCool <= 0.06 ? 12 : s.kCool <= 0.12 ? 6 : 2;
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = wallThick;
      x.beginPath();
      x.roundRect(mx - 58, my, 116, 114, 12);
      x.fill();
      x.stroke();
      // Mug handle
      x.lineWidth = 4;
      x.beginPath();
      x.arc(mx + 62, my + 56, 20, -P / 2, P / 2);
      x.stroke();
      // Espresso liquid tinted hot red -> warm amber -> cool brown
      x.fillStyle = tempNow > 65 ? '#dc2626' : tempNow > 45 ? '#d97706' : '#78350f';
      x.fillRect(mx - 48, my + 24, 96, 80);
      T(x, `${f(tempNow, 1)}°C`, mx, my + 68, '#fff', 18, 'center', 'bold ');
      T(x, `Time: ${f(tCur, 1)} min`, mx, my + 132, k.ink, 12, 'center', 'bold ');

      // Rising heat wisps faster when ΔT is high
      const nSteam = Math.max(1, Math.round(excessFrac * 5));
      for (let w = 0; w < nSteam; w++) {
        const sy = my - 8 - ((k.runClock * 38 + w * 14) % 44);
        x.strokeStyle = k.no + '99';
        x.lineWidth = 2.5;
        x.beginPath();
        x.moveTo(mx - 30 + w * 15, sy);
        x.quadraticCurveTo(mx - 22 + w * 15, sy - 10, mx - 30 + w * 15, sy - 20);
        x.stroke();
      }

      // Middle: Thermometer column + room air baseline
      const tx = 310;
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(tx, 74, 34, 186, 17);
      x.fill();
      x.stroke();
      const fillH = Math.max(10, (tempNow / 100) * 166);
      x.fillStyle = tempNow >= 65 ? k.no : k.am;
      x.fillRect(tx + 7, 250 - fillH, 20, fillH);
      const roomY = 250 - (s.tRoom / 100) * 166;
      x.strokeStyle = k.ac;
      x.setLineDash([4, 3]);
      x.beginPath();
      x.moveTo(tx - 16, roomY);
      x.lineTo(tx + 96, roomY);
      x.stroke();
      x.setLineDash([]);
      T(x, `Room ${s.tRoom}°C`, tx + 46, roomY + 4, k.ac, 11.5, 'left', 'bold ');

      // Right: Half-life & milestone card
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.beginPath();
      x.roundRect(410, 102, 186, 146, 10);
      x.fill();
      x.stroke();
      T(x, 'At 10 Minutes:', 503, 134, k.mu, 12, 'center', 'bold ');
      T(x, `${f(c.t10, 1)} °C`, 503, 174, c.t10 >= 65 ? k.ok : k.no, 26, 'center', 'bold ');
      T(x, `ΔT Half-life: ${f(c.halfTime, 1)} min`, 503, 214, k.ac, 12, 'center', 'bold ');

      stepTag(x, k, 1, `k = ${s.kCool}/min · Half-life ${f(c.halfTime, 1)} min`, 16, 16, k.ac);
      stepTag(x, k, 2, `10-Min Temp = ${f(c.t10, 1)} °C`, 16, 44, c.t10 >= 65 ? k.ok : k.no);
      captionBanner(x, k, `Large ΔT vents heat fast; cooling slows down smoothly toward ${s.tRoom} °C room air!`, 312, k.am);
    },
  },

  // Optics, Lasers & Photonics (+2)
  {
    id: 'brewster_glare',
    topic: 'Optics, Lasers & Photonics',
    lvl: 'Intermediate',
    name: 'Brewster’s angle & glare cancellation',
    blurb: 'Aim a light ray at glass—at the magic Brewster angle (~56°), reflected glare turns 100% horizontally polarized!',
    btn: 'Probe reflection angle',
    dur: 2.8,
    snd: { w: 'sine', a: 460, b: 690, d: 0.9 },
    vars: [
      ['ang', 'Incidence angle θ', 20, 80, 2, 56, '°'],
      ['n2', 'Surface index n₂', 1.33, 2.0, 0.05, 1.5, ''],
    ],
    calc: (s) => {
      const thetaB = (Math.atan(s.n2) * 180) / P;
      const diff = Math.abs(s.ang - thetaB);
      const pReflPct = Math.min(40, Math.pow(diff / 25, 2) * 18);
      const polPurity = Math.max(0, 100 - diff * 3.5);
      return { thetaB, pReflPct, polPurity };
    },
    formula: (s, c) => `Brewster θ_B = arctan(${s.n2}) = ${f(c.thetaB, 1)}° · Reflected Glare Polarized = ${f(c.polPurity, 0)}%`,
    main: (c) => ['Brewster angle θ_B', c.thetaB, '°'],
    read: (c) => [
      ['Parallel (p) glare reflected', `${f(c.pReflPct, 2)}%`],
      ['Glare polarization purity', `${f(c.polPurity, 0)}%`],
    ],
    idea: (s, c) =>
      `At Brewster’s angle θ_B = arctan(n₂) = ${f(c.thetaB, 1)}°, reflected and refracted rays sit exactly 90° apart! Electrons oscillating along the beam can’t radiate backward along their own axis—so p-polarized reflection drops cleanly to 0%!`,
    goal: G(
      'Hit exact Brewster Angle (≥ 95% polarization purity) on water (n₂ = 1.33 → θ_B ≈ 53°).',
      ['Set Surface Index n₂ = 1.33 (water).', 'Tune Incidence Angle θ to 53–54°.', 'Press Probe reflection angle.'],
      ['arctan(1.33) = 53.1°!'],
      (s, c) => s.n2 <= 1.35 && c.polPurity >= 95,
      (s, c) => `n₂=${s.n2}, Purity=${f(c.polPurity, 0)}%. Set n₂=1.33 and θ near 53°!`
    ),
    predict: Q(
      'What geometric angle separates the reflected ray and refracted ray right at Brewster’s angle?',
      ['Exactly 90° (perpendicular)', '0°', '180°'],
      0,
      '90° geometry suppresses p-polarized dipole radiation cleanly!'
    ),
    quiz: [
      Q('How do high-end laser gas tubes let 100% of laser light exit glass windows with ZERO reflective loss?', ['They tilt tube end windows cleanly at Brewster’s angle!', 'They paint windows black', 'They remove glass'], 0, 'Brewster windows give lossless p-polarized laser resonators!'),
      Q('For diamond (n = 2.42) vs water (n = 1.33), which has the LARGER Brewster angle?', ['Diamond (~67.5° vs 53.1°)', 'Water', 'Both equal'], 0, 'arctan(n) rises strictly with refractive index n.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const midY = 186;
      const cx = 320;
      x.fillStyle = k.ac + '26';
      x.fillRect(54, midY, 532, 92);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(54, midY);
      x.lineTo(586, midY);
      x.stroke();

      const r1 = (s.ang * P) / 180;
      const r2 = Math.asin(Math.sin(r1) / s.n2);
      // Incoming ray
      x.strokeStyle = k.am;
      x.lineWidth = 3.5;
      x.beginPath();
      x.moveTo(cx - Math.sin(r1) * 120, midY - Math.cos(r1) * 120);
      x.lineTo(cx, midY);
      x.stroke();

      if (p > 0.2) {
        // Reflected ray
        x.strokeStyle = c.polPurity >= 95 ? k.ok : k.no;
        x.lineWidth = 2.5;
        x.beginPath();
        x.moveTo(cx, midY);
        x.lineTo(cx + Math.sin(r1) * 120 * p, midY - Math.cos(r1) * 120 * p);
        x.stroke();
        // Refracted ray
        x.strokeStyle = k.ac;
        x.beginPath();
        x.moveTo(cx, midY);
        x.lineTo(cx + Math.sin(r2) * 90 * p, midY + Math.cos(r2) * 90 * p);
        x.stroke();
      }

      stepTag(x, k, 1, `θ_B = arctan(${s.n2}) = ${f(c.thetaB, 1)}°`, 16, 16, k.ac);
      stepTag(x, k, 2, `Glare Polarized = ${f(c.polPurity, 0)}%`, 16, 44, c.polPurity >= 95 ? k.ok : k.am);
      captionBanner(x, k, `At θ_B = ${f(c.thetaB, 1)}°, reflected & refracted rays meet at 90° and glare turns 100% horizontal!`, 312, c.polPurity >= 95 ? k.ok : k.ac);
    },
  },

  {
    id: 'thin_film_rainbow',
    topic: 'Optics, Lasers & Photonics',
    lvl: 'Intermediate',
    name: 'Soap bubble thin-film anti-reflection',
    blurb: 'Coat a camera lens nanometer-thin—make top and bottom wave reflections cancel 100% into invisible non-glare glass!',
    btn: 'Test film coating',
    dur: 2.8,
    snd: { w: 'sine', a: 520, b: 780, d: 0.9 },
    vars: [
      ['thickNm', 'Coating thickness d', 40, 260, 10, 100, 'nm'],
      ['lamNm', 'Light wavelength λ', 420, 680, 20, 550, 'nm'],
    ],
    calc: (s) => {
      const nFilm = 1.38; // MgF2 anti-reflective coating
      const idealD = s.lamNm / (4 * nFilm); // quarter wavelength!
      const phaseDiffRad = (4 * P * nFilm * s.thickNm) / s.lamNm;
      const reflPct = Math.pow(Math.cos(phaseDiffRad / 2), 2) * 8;
      return { nFilm, idealD, reflPct };
    },
    formula: (s, c) => `Quarter-Wave Target d = λ/(4n) = ${f(c.idealD, 0)} nm → Residual Reflection = ${f(c.reflPct, 2)}%`,
    main: (c) => ['Surface glare reflected', c.reflPct, '%'],
    read: (c) => [
      ['Ideal anti-glare thickness', `${f(c.idealD, 0)} nm (λ / 4n)`],
      ['Camera lens status', c.reflPct < 0.5 ? 'Zero-Glare Cancelled ✓' : 'Partial Reflection'],
    ],
    idea: (s, c) =>
      `Why do camera lenses glow faint purple? A nanometer-thin MgF₂ film (n=1.38) splits incoming light into front-bounce and back-bounce waves. When thickness d = λ/(4n) ≈ ${f(c.idealD, 0)} nm, the twin reflected rays arrive half a wavelength out of phase and annihilate each other!`,
    goal: G(
      'Eliminate green 560 nm reflection below 0.3% on camera glass using an exact quarter-wave film.',
      ['Set Light Wavelength λ = 560 nm.', 'Tune Coating Thickness d = 100 nm (~560 / (4×1.38)).', 'Press Test film coating.'],
      ['d = 100 nm puts front and back bounces 180° out of phase!'],
      (s, c) => s.lamNm === 560 && c.reflPct <= 0.3,
      (s, c) => `λ=${s.lamNm} nm, Glare=${f(c.reflPct, 2)}%. Tune λ=560 nm & thickness d=100 nm!`
    ),
    predict: Q(
      'What optical film thickness makes two reflected rays from air→film and film→glass arrive 180° out of phase to cancel glare?',
      ['Quarter-wavelength inside the film: d = λ / (4n)', '10 meters thick', 'Zero thickness'],
      0,
      'Going down and back adds 2 × (λ/4n) = λ/2n, shifting phase cleanly by 180°!'
    ),
    quiz: [
      Q('Why do swirling soap bubbles show shifting rainbow bands instead of one uniform color?', ['Gravity drains soap downward, continuously varying film thickness from ~100 nm to ~600 nm so different colors cancel or boost', 'Soap contains food dye', 'Air bends only red'], 0, 'At each thickness, specific RGB colors undergo constructive vs destructive interference!'),
      Q('Why do coated eyeglasses still reflect a faint violet/magenta tint?', ['A single quarter-wave film cancels middle green (~550 nm) best, letting slight red + blue edges reflect', 'Plastic turns purple in sun', 'Paint wears off'], 0, 'Red + Blue light blending appears faintly violet/magenta!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const clk = k.t0 == null ? 0 : k.runClock;
      const filmH = Math.max(20, s.thickNm * 0.25);
      // Film + glass layers
      x.fillStyle = k.ac + '33';
      x.fillRect(74, 150, 492, filmH);
      x.fillStyle = k.gr;
      x.fillRect(74, 150 + filmH, 492, 92);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(74, 150, 492, filmH);
      T(x, `MgF₂ Film (${s.thickNm} nm · n=1.38)`, 320, 150 + filmH / 2 + 4, k.ink, 11, 'center', 'bold ');

      // Incident beam + animated light photons
      arrow(x, 160, 74, 256, 146, k.am, 3);
      if (k.t0 != null) {
        flow(x, clk, [[160, 74], [260, 150]], 0.24, k.am, 3, 1);
      }

      // Twin reflected rays + animated glare photons when reflecting
      const reflCol = c.reflPct < 0.5 ? k.ok : k.no;
      x.strokeStyle = reflCol;
      x.lineWidth = Math.max(1.8, (c.reflPct / 8) * 6);
      x.beginPath();
      x.moveTo(260, 150);
      x.lineTo(360, 74);
      x.moveTo(290, 150);
      x.lineTo(390, 74);
      x.stroke();
      if (k.t0 != null) {
        const bounceR = Math.max(2.5, Math.min(6, c.reflPct * 0.8));
        flow(x, clk, [[260, 150], [360, 74]], 0.24, reflCol, 2, 1);
        if (c.reflPct >= 0.5) {
          flow(x, clk, [[290, 150], [390, 74]], 0.24, reflCol, 2, 1);
        }
        // Phase cancellation / flash ring above reflections
        x.strokeStyle = reflCol;
        x.lineWidth = 2;
        x.beginPath();
        x.arc(348, 96, 8 + Math.abs(Math.sin(p * P * 3)) * 8, 0, 2 * P);
        x.stroke();
        T(x, c.reflPct < 0.5 ? 'Cancelled! 0% Glare' : `Glare wave (${f(bounceR, 0)}×)`, 406, 84, reflCol, 11, 'left', 'bold ');
      }

      // Transmitted beam through lens + animated light pulses
      x.strokeStyle = k.ok;
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(260, 150);
      x.lineTo(290, 150 + filmH);
      x.lineTo(330, 268);
      x.stroke();
      if (k.t0 != null) {
        flow(x, clk, [[260, 150], [290, 150 + filmH], [330, 268]], 0.22, k.ok, 3, 1);
      }

      stepTag(x, k, 1, `Ideal ¼-Wave = ${f(c.idealD, 0)} nm`, 16, 16, k.ac);
      stepTag(x, k, 2, `Reflected Glare = ${f(c.reflPct, 2)}%`, 16, 44, reflCol);
      captionBanner(x, k, c.reflPct < 0.5 ? 'Front & back surface reflections cancel 180° out of phase — crystal clear!' : `Residual glare ${f(c.reflPct, 2)}% — match d to ${f(c.idealD, 0)} nm!`, 312, c.reflPct < 0.5 ? k.ok : k.am);
    },
  },

  // Data Science & Machine Learning (+2)
  {
    id: 'roc_auc_curve',
    topic: 'Data Science & Machine Learning',
    lvl: 'Intermediate',
    name: 'Classifier threshold, ROC curve & AUC',
    blurb: 'Slide an AI medical test decision threshold—watch True Positives vs False Alarms trade off along the ROC curve!',
    btn: 'Sweep classifier threshold',
    dur: 2.8,
    snd: { w: 'sine', a: 340, b: 680, d: 0.9 },
    vars: [
      ['thresh', 'Decision threshold τ', 0.1, 0.9, 0.05, 0.5, 'prob'],
      ['sep', 'Model skill (d′ separation)', 0.5, 3.0, 0.5, 2.0, 'σ'],
    ],
    calc: (s) => {
      // Smooth logistic approximation to normal CDF for TPR & FPR
      const sig = (z: number) => 1 / (1 + Math.exp(-1.7 * z));
      const zCut = (s.thresh - 0.5) * 4.0;
      const fpr = sig(-(zCut + s.sep * 0.5));
      const tpr = sig(-(zCut - s.sep * 0.5));
      const auc = sig(s.sep / Math.SQRT2);
      return { fpr, tpr, auc, sig };
    },
    formula: (s, c) => `TPR (Recall) = ${f(c.tpr * 100, 0)}% vs FPR = ${f(c.fpr * 100, 0)}% · AUC = ${f(c.auc, 2)}`,
    main: (c) => ['Model ROC-AUC score', c.auc, ''],
    read: (c) => [
      ['True Positive Rate', `${f(c.tpr * 100, 1)}%`],
      ['False Alarm Rate', `${f(c.fpr * 100, 1)}%`],
    ],
    idea: (s, c) =>
      `Every AI classifier outputs a probability (0..1), not a bare Yes/No. Lowering threshold τ catches nearly 100% of true sick cases (TPR=${f(c.tpr * 100, 0)}%) at the cost of extra false alarms (FPR=${f(c.fpr * 100, 0)}%). Area Under the Curve (AUC=${f(c.auc, 2)}) summarizes model skill across ALL thresholds!`,
    goal: G(
      'Achieve elite diagnostic skill (AUC ≥ 0.90) AND tune threshold τ so True Positives ≥ 85% while False Alarms ≤ 18%.',
      ['Raise Model Skill d′ ≥ 2.5 σ.', 'Adjust Decision Threshold τ around 0.45–0.55.', 'Press Sweep classifier threshold.'],
      ['At d′=2.5 and τ=0.45, TPR climbs >88% while FPR stays ~14%!'],
      (s, c) => c.auc >= 0.9 && c.tpr >= 0.85 && c.fpr <= 0.18,
      (s, c) => `AUC=${f(c.auc, 2)}, TPR=${f(c.tpr * 100, 0)}%, FPR=${f(c.fpr * 100, 0)}%. Raise Skill ≥ 2.5 and keep τ near 0.45!`
    ),
    predict: Q(
      'What ROC-AUC score does a completely blind coin-flip classifier earn?',
      ['0.50 (diagonal 45° chance line)', '1.00', '0.00'],
      0,
      'A random guesser catches equal proportions of true positives and false positives at every threshold!'
    ),
    quiz: [
      Q('For a fatal but easily treatable early cancer screen, which threshold shift makes medical sense?', ['Lower threshold τ slightly to maximize Recall (TPR) even if a few harmless follow-ups occur', 'Raise τ to 0.99', 'Set τ=1.0'], 0, 'Missing a true cancer case costs far more than an extra confirmatory lab test.'),
      Q('Which ROC curve shape represents a near-perfect AI classifier?', ['Hugging the top-left corner (TPR ≈ 100%, FPR ≈ 0%, AUC ≈ 1.0)', 'Flat along the bottom axis', 'Hugging the 45° diagonal'], 0, 'AUC = 1.0 means clean separation with zero overlap!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const pl = plot(x, k, 160, 74, 320, 200, 0, 1, 0, 1, {
        xLabel: 'False Alarms (FPR · Lower is better)',
        yLabel: 'True Catches (TPR)',
      });
      // Diagonal random baseline
      x.strokeStyle = k.mu;
      x.setLineDash([5, 4]);
      x.beginPath();
      x.moveTo(pl.X(0), pl.Y(0));
      x.lineTo(pl.X(1), pl.Y(1));
      x.stroke();
      x.setLineDash([]);
      T(x, 'Random Coin-Flip (AUC 0.50)', pl.X(0.55), pl.Y(0.45), k.mu, 10, 'center', 'bold ');

      // Draw & shade parametric ROC curve
      const sig = c.sig as (z: number) => number;
      x.save();
      x.beginPath();
      x.moveTo(pl.X(0), pl.Y(0));
      for (let i = 0; i <= 60; i++) {
        const z = 4 - (i / 60) * 8;
        const fx = sig(-(z + s.sep * 0.5));
        const ty = sig(-(z - s.sep * 0.5));
        x.lineTo(pl.X(fx), pl.Y(ty));
      }
      x.lineTo(pl.X(1), pl.Y(0));
      x.closePath();
      x.fillStyle = k.ac;
      x.globalAlpha = 0.11;
      x.fill();
      x.restore();

      x.strokeStyle = k.ac;
      x.lineWidth = 3;
      x.beginPath();
      for (let i = 0; i <= 60; i++) {
        const z = -4 + (i / 60) * 8;
        const fx = sig(-(z + s.sep * 0.5));
        const ty = sig(-(z - s.sep * 0.5));
        if (i === 0) x.moveTo(pl.X(fx), pl.Y(ty));
        else x.lineTo(pl.X(fx), pl.Y(ty));
      }
      x.stroke();

      pl.labelDot(c.fpr, c.tpr * p + (1 - p) * c.fpr, k.ok, `Now: ${f(c.tpr * 100, 0)}% caught`);
      T(x, `Skill AUC = ${f(c.auc, 2)}`, 396, 238, k.ac, 13.5, 'center', 'bold ');

      stepTag(x, k, 1, `TPR = ${f(c.tpr * 100, 0)}% · FPR = ${f(c.fpr * 100, 0)}%`, 16, 16, k.ok);
      stepTag(x, k, 2, `AUC = ${f(c.auc, 2)}`, 16, 44, k.ac);
      captionBanner(x, k, `Threshold τ=${s.thresh} sits on the blue ROC skill curve (AUC=${f(c.auc, 2)})!`, 312, k.ac);
    },
  },

  {
    id: 'pca_axis_var',
    topic: 'Data Science & Machine Learning',
    lvl: 'Advanced',
    name: 'Principal Component Analysis (PCA)',
    blurb: 'Rotate an axis through a slanted 2D data cloud—find the single PC1 direction preserving maximum variance!',
    btn: 'Align PC1 axis',
    dur: 3.0,
    snd: { w: 'sine', a: 300, b: 600, d: 1.0 },
    vars: [
      ['ang', 'Projection axis angle θ', 0, 180, 5, 10, '°'],
      ['corr', 'Cloud tightness (elongation)', 0.2, 0.95, 0.15, 0.85, ''],
    ],
    calc: (s) => {
      // True data cloud tilted along 35 degrees
      const trueDeg = 35;
      const diffRad = ((s.ang - trueDeg) * P) / 180;
      const maxVar = 50 + s.corr * 48; // % variance captured by true PC1
      const minVar = 100 - maxVar;
      const varCaptured = maxVar * Math.pow(Math.cos(diffRad), 2) + minVar * Math.pow(Math.sin(diffRad), 2);
      return { trueDeg, maxVar, varCaptured };
    },
    formula: (s, c) => `Axis θ = ${s.ang}° captures ${f(c.varCaptured, 1)}% Variance (Optimal PC1 = ${c.trueDeg}° → ${f(c.maxVar, 1)}%)`,
    main: (c) => ['Variance retained', c.varCaptured, '%'],
    read: (c) => [
      ['True PC1 eigenvector angle', `${c.trueDeg}°`],
      ['Max possible retention', `${f(c.maxVar, 1)}%`],
    ],
    idea: (s, c) =>
      `High-dimensional datasets often hide most information along just a few diagonal directions! PCA finds orthogonal axes (eigenvectors) maximizing spread. Aligning near ${c.trueDeg}° captures ${f(c.varCaptured, 1)}% of the entire 2D cloud in ONE single compressed number!`,
    goal: G(
      'Discover the 35° Principal Component axis capturing ≥ 90% of cloud variance in 1D!',
      ['Set Cloud Tightness ≥ 0.80.', 'Rotate Projection Axis θ right near 35°.', 'Press Align PC1 axis.'],
      ['When θ matches the cloud’s major axis (35°), perpendicular scatter shrinks to near zero!'],
      (s, c) => c.varCaptured >= 90,
      (s, c) => `Captured ${f(c.varCaptured, 1)}%. Set Tightness ≥ 0.80 and align angle θ to 35°!`
    ),
    predict: Q(
      'What geometric property defines the First Principal Component (PC1) of any point cloud?',
      ['The straight line direction along which projected data points have the MAXIMUM possible variance (spread)', 'The vertical y-axis always', 'The shortest line'],
      0,
      'Maximizing projected variance minimizes orthogonal reconstruction error simultaneously!'
    ),
    quiz: [
      Q('How must the 2nd Principal Component (PC2) always sit relative to PC1?', ['Strictly perpendicular (90° orthogonal) to PC1', 'Parallel to PC1', '45° tilted'], 0, 'Orthogonal eigenvectors eliminate redundant correlation between features!'),
      Q('Why do ML engineers run PCA before training models on 1,000-column sensor data?', ['To compress correlated dimensions down to top informative components, speeding training and cutting noise', 'To delete random rows', 'To encrypt labels'], 0, 'Dimensionality reduction keeps signal while discarding redundant chatter.'),
    ],
    draw(x, s, c, k) {
      const cx = 320;
      const cy = 175;
      const radTrue = (c.trueDeg * P) / 180;
      const radAxis = (s.ang * P) / 180;
      const minorSpread = 65 * (1 - s.corr * 0.82);

      // Deterministic rotated data cloud
      const pts: Array<[number, number]> = [];
      for (let i = 0; i < 24; i++) {
        const u = ((i - 11.5) / 12) * 115;
        const v = Math.sin(i * 2.1) * minorSpread;
        pts.push([
          cx + u * Math.cos(radTrue) - v * Math.sin(radTrue),
          cy - (u * Math.sin(radTrue) + v * Math.cos(radTrue)),
        ]);
      }

      // Projection axis line
      x.strokeStyle = k.ac;
      x.lineWidth = 2.5;
      x.beginPath();
      x.moveTo(cx - Math.cos(radAxis) * 165, cy + Math.sin(radAxis) * 165);
      x.lineTo(cx + Math.cos(radAxis) * 165, cy - Math.sin(radAxis) * 165);
      x.stroke();

      // Orthogonal projections when active/idle
      const anim = k.t0 == null ? 0.5 : k.p;
      pts.forEach(([px, py]) => {
        const dx = px - cx;
        const dy = -(py - cy);
        const dot = dx * Math.cos(radAxis) + dy * Math.sin(radAxis);
        const projX = cx + dot * Math.cos(radAxis);
        const projY = cy - dot * Math.sin(radAxis);
        if (k.t0 != null) {
          x.strokeStyle = k.am + '66';
          x.lineWidth = 1.2;
          x.beginPath();
          x.moveTo(px, py);
          x.lineTo(px + (projX - px) * anim, py + (projY - py) * anim);
          x.stroke();
        }
        x.fillStyle = k.ink;
        x.beginPath();
        x.arc(px, py, 4, 0, 2 * P);
        x.fill();
      });

      stepTag(x, k, 1, `Axis θ = ${s.ang}° (Optimal 35°)`, 16, 16, k.ac);
      stepTag(x, k, 2, `Variance Kept = ${f(c.varCaptured, 1)}%`, 16, 44, c.varCaptured >= 90 ? k.ok : k.am);
      captionBanner(x, k, `Rotating axis to 35° aligns with the cloud spine, capturing ${f(c.varCaptured, 1)}% information!`, 312, c.varCaptured >= 90 ? k.ok : k.ac);
    },
  },

  // Quantum & Modern Physics (+2)
  {
    id: 'compton_shift',
    topic: 'Quantum & Modern Physics',
    lvl: 'Advanced',
    name: 'Compton X-ray photon billiard bounce',
    blurb: 'Bounce a high-energy X-ray photon off a resting electron—measure wavelength stretch proving light carries momentum!',
    btn: 'Collide photon',
    dur: 3.0,
    snd: { w: 'sine', a: 720, b: 380, d: 0.9 },
    vars: [
      ['theta', 'Photon scatter angle θ', 0, 180, 15, 90, '°'],
      ['lam0Pm', 'Incoming X-ray λ₀', 10, 80, 5, 25, 'pm'],
    ],
    calc: (s) => {
      const lamC = 2.426; // Compton wavelength of electron in pm
      const dLam = lamC * (1 - Math.cos((s.theta * P) / 180));
      const lamOut = s.lam0Pm + dLam;
      const eLossPct = (dLam / lamOut) * 100;
      return { dLam, lamOut, eLossPct };
    },
    formula: (s, c) => `Δλ = 2.43 pm·(1 − cos ${s.theta}°) = +${f(c.dLam, 2)} pm → λ′ = ${f(c.lamOut, 2)} pm`,
    main: (c) => ['Wavelength stretch Δλ', c.dLam, 'pm'],
    read: (c) => [
      ['Scattered X-ray λ′', `${f(c.lamOut, 2)} pm`],
      ['Energy transferred to e⁻', `${f(c.eLossPct, 1)}%`],
    ],
    idea: (s, c) =>
      `Classical wave optics predicted reflected X-rays should keep the exact same frequency. Arthur Compton saw scattered X-rays turn SLIGHTLY longer in wavelength (+${f(c.dLam, 2)} pm)—proving photons pack real particle momentum p = h/λ and knock electrons flying like billiard balls!`,
    goal: G(
      'Observe maximum back-scatter wavelength stretch (Δλ ≥ 4.8 pm) by bouncing a photon straight back 180°.',
      ['Slide Photon Scatter Angle θ all the way to 180° (head-on bounce).', 'Press Collide photon.'],
      ['At 180°, 1 − cos(180°) = 2, doubling Compton shift to 4.85 pm!'],
      (s, c) => c.dLam >= 4.8,
      (s, c) => `Δλ = ${f(c.dLam, 2)} pm at ${s.theta}°. Bounce backward at 180°!`
    ),
    predict: Q(
      'At which scattering angle does a bouncing photon lose the MOST energy to a stationary electron?',
      ['180° direct back-scatter bounce', '0° straight pass-through', '30° grazing skim'],
      0,
      '1 − cos(180°) = 2 delivers maximum billiard-ball recoil kick!'
    ),
    quiz: [
      Q('Why does a Compton-scattered photon emerge with a LONGER wavelength λ′ > λ₀?', ['It gave kinetic energy to the recoiling electron, lowering E = hc/λ', 'It slowed below c', 'Electron ate half a proton'], 0, 'Lower photon energy strictly equals longer wavelength!'),
      Q('Why don’t you notice Compton shifts when visible sunlight (500,000 pm) bounces off objects?', ['2.43 pm is 200,000× smaller than visible wavelengths—only tiny pm X-rays show it clearly', 'Visible light has no photons', 'Mirrors cancel momentum'], 0, 'That’s why Compton used short X-rays (~25–70 pm)!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.8 : k.p;
      const cx = 300;
      const cy = 175;
      // Incoming X-ray photon wave left
      x.strokeStyle = k.ac;
      x.lineWidth = 2.8;
      x.beginPath();
      for (let px = 64; px <= cx; px += 3) {
        const py = cy + Math.sin(px * 0.35) * 12;
        if (px === 64) x.moveTo(px, py);
        else x.lineTo(px, py);
      }
      x.stroke();

      // Target electron
      x.fillStyle = k.am;
      x.beginPath();
      x.arc(cx, cy, 8, 0, 2 * P);
      x.fill();

      // Scattered photon at theta (stretched wave!)
      const rad = (s.theta * P) / 180;
      const len = 150 * p;
      x.strokeStyle = k.no;
      x.beginPath();
      for (let d = 0; d <= len; d += 3) {
        const perp = Math.sin(d * (0.35 * (s.lam0Pm / c.lamOut))) * 12;
        const px = cx + Math.cos(rad) * d - Math.sin(rad) * perp;
        const py = cy - Math.sin(rad) * d - Math.cos(rad) * perp;
        if (d === 0) x.moveTo(px, py);
        else x.lineTo(px, py);
      }
      x.stroke();

      // Recoiling electron downward
      if (s.theta > 0 && p > 0.1) {
        arrow(x, cx, cy, cx + 80 * p, cy + Math.sin(rad / 2) * 85 * p + 25, k.ok, 3);
        T(x, 'e⁻ recoil', cx + 92, cy + 68, k.ok, 11.5, 'left', 'bold ');
      }

      stepTag(x, k, 1, `Scatter θ = ${s.theta}°`, 16, 16, k.ac);
      stepTag(x, k, 2, `Shift Δλ = +${f(c.dLam, 2)} pm`, 16, 44, k.no);
      captionBanner(x, k, `Scattered X-ray stretches +${f(c.dLam, 2)} pm as electron steals ${f(c.eLossPct, 1)}% momentum energy!`, 312, k.ac);
    },
  },

  {
    id: 'de_broglie_ring',
    topic: 'Quantum & Modern Physics',
    lvl: 'Intermediate',
    name: 'De Broglie electron matter waves',
    blurb: 'Accelerate electrons through crystal voltage—watch matter wavelength shrink and diffraction rings snap tighter!',
    btn: 'Fire electron beam',
    dur: 3.0,
    snd: { w: 'sine', a: 480, b: 860, d: 0.9 },
    vars: [
      ['kv', 'Accelerating anode V', 1, 20, 1, 5, 'kV'],
      ['showOrb', 'Show atom standing wave', 0, 1, 1, 1, ''],
    ],
    calc: (s) => {
      // λ (pm) ≈ 1226 / sqrt(V_volts)
      const lamPm = 1226 / Math.sqrt(s.kv * 1000);
      const ringRadiusPx = Math.min(115, lamPm * 4.8);
      return { lamPm, ringRadiusPx };
    },
    formula: (s, c) => `λ = h / p ≈ 1226 / √(${s.kv * 1000} V) = ${f(c.lamPm, 1)} pm`,
    main: (c) => ['Electron wavelength λ', c.lamPm, 'pm'],
    read: (c) => [
      ['Diffraction ring scale', `${f(c.ringRadiusPx, 0)} px`],
      ['Electron microscope edge', `${Math.round(500000 / c.lamPm).toLocaleString()}× finer than light!`],
    ],
    idea: (s, c) =>
      `Louis de Broglie shocked physics: EVERYTHING moving has a wave λ = h/(mv)! Accelerating electrons through ${s.kv} kV shrinks their wavelength to ${f(c.lamPm, 1)} pm—tens of thousands of times smaller than visible light—letting electron microscopes resolve individual atoms!`,
    goal: G(
      'Shrink electron wavelength below 10.0 pm for crisp atomic-resolution imaging.',
      ['Crank Anode Voltage ≥ 16 kV.', 'Press Fire electron beam.'],
      ['At 16 kV, 1226 / √16000 = 9.7 pm!'],
      (s, c) => c.lamPm <= 10.0,
      (s, c) => `Current λ = ${f(c.lamPm, 1)} pm. Raise Voltage ≥ 16 kV!`
    ),
    predict: Q(
      'Why can an Electron Microscope photograph tiny viruses that are completely invisible to the best glass optical microscope?',
      ['Accelerated electrons have picometer wavelengths ~50,000× shorter than visible light waves', 'Electrons glow brighter', 'Viruses reflect magnets'],
      0,
      'Diffraction limits blur features smaller than half a wavelength!'
    ),
    quiz: [
      Q('When you quadruple electron accelerating voltage V from 4 kV to 16 kV, de Broglie wavelength λ…', ['Cuts in HALF (since λ ∝ 1/√V)', 'Quadruples', 'Cuts by 4×'], 0, 'Speed doubles (√4 = 2), halving h/mv!'),
      Q('How did De Broglie explain why electrons only occupy discrete Bohr orbits in atoms?', ['Only orbits fitting an exact whole number of standing electron waves (2πr = nλ) avoid self-cancellation', 'Protons glue orbits', 'Gravity quantizes space'], 0, 'Just like standing vibrations on a looped guitar string!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const cx = 320;
      const cy = 175;
      const rRing = c.ringRadiusPx * p;

      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.arc(cx, cy, 126, 0, 2 * P);
      x.fill();
      x.stroke();

      // Concentric diffraction rings
      x.strokeStyle = k.ok;
      x.lineWidth = 4;
      x.beginPath();
      x.arc(cx, cy, rRing, 0, 2 * P);
      x.stroke();

      if (s.showOrb) {
        const nLobes = Math.max(3, Math.round(30 / Math.max(4, c.lamPm) * 2));
        x.strokeStyle = k.ac;
        x.lineWidth = 2;
        x.beginPath();
        for (let a = 0; a <= 2 * P + 0.05; a += 0.04) {
          const rw = 52 + Math.sin(nLobes * a) * 9;
          const px = cx + Math.cos(a) * rw;
          const py = cy + Math.sin(a) * rw;
          if (a === 0) x.moveTo(px, py);
          else x.lineTo(px, py);
        }
        x.stroke();
      }
      x.fillStyle = k.am;
      x.beginPath();
      x.arc(cx, cy, 5, 0, 2 * P);
      x.fill();

      stepTag(x, k, 1, `Anode = ${s.kv} kV`, 16, 16, k.ac);
      stepTag(x, k, 2, `λ = ${f(c.lamPm, 1)} pm`, 16, 44, c.lamPm <= 10 ? k.ok : k.am);
      captionBanner(x, k, `Higher voltage shrinks electron λ to ${f(c.lamPm, 1)} pm, tightening diffraction rings!`, 312, k.ok);
    },
  },

  // Fluid Dynamics & Aerodynamics (+2)
  {
    id: 'torricelli_jet',
    topic: 'Fluid Dynamics & Aerodynamics',
    lvl: 'Beginner',
    name: 'Torricelli tank jet & range symmetry',
    blurb: 'Poke a spigot hole in a full water tank—discover why the middle depth shoots water farther out than top OR bottom!',
    btn: 'Open tank valve',
    dur: 3.0,
    snd: { w: 'sine', a: 240, b: 420, d: 1.0 },
    vars: [
      ['holeH', 'Hole height from floor', 1, 9, 1, 5, 'm'],
      ['tankH', 'Water surface height', 6, 12, 1, 10, 'm'],
    ],
    calc: (s) => {
      const safeHole = Math.min(s.holeH, s.tankH - 0.5);
      const depth = Math.max(0.5, s.tankH - safeHole);
      const exitV = Math.sqrt(2 * 9.81 * depth);
      const rangeM = 2 * Math.sqrt(depth * safeHole);
      return { safeHole, depth, exitV, rangeM };
    },
    formula: (s, c) => `Jet Speed v = √(2g·${f(c.depth, 1)}) = ${f(c.exitV, 1)} m/s · Horizontal Range = ${f(c.rangeM, 2)} m`,
    main: (c) => ['Horizontal jet range', c.rangeM, 'm'],
    read: (c) => [
      ['Exit stream speed', `${f(c.exitV, 1)} m/s`],
      ['Head depth above hole', `${f(c.depth, 1)} m`],
    ],
    idea: (s, c) =>
      `Torricelli’s theorem shows water bursts out at the exact speed of an object dropped from the surface: v = √(2gh)! Yet horizontal landing distance equals R = 2√(depth × height)—so punching the spigot right at HALF the water height maximizes splash reach (${f(c.rangeM, 2)} m)!`,
    goal: G(
      'Shoot the water jet at least 11.5 meters horizontally from a 12 m tank by balancing speed vs fall time.',
      ['Raise Water Surface Height to 12 m.', 'Place Hole Height right at the exact halfway mark (6 m).', 'Press Open tank valve.'],
      ['Half-height gives 2 × √(6 × 6) = 12.0 m maximum range!'],
      (s, c) => c.rangeM >= 11.5,
      (s, c) => `Range = ${f(c.rangeM, 2)} m. Raise tank to 12 m and center hole at 6 m!`
    ),
    predict: Q(
      'Where on a 10-meter-tall open water tank should you drill a side hole so the water stream hits the ground FARTHEST away?',
      ['Right at the middle (5 m high)', 'Right at the very bottom (0.1 m)', 'Right at the top (9.9 m)'],
      0,
      'Bottom has fastest speed but 0 fall time; top has long fall time but 0 speed—5 m middle wins!'
    ),
    quiz: [
      Q('If a tank is 10 m deep, how do holes at 2 m height vs 8 m height compare in horizontal landing range?', ['They land at the EXACT SAME spot! (2×8 = 8×2 = 16)', '2 m shoots 4× farther', '8 m shoots farther'], 0, 'Symmetry of 2√(h(H−h)) means complementary depths match range!'),
      Q('How does quadrupling water depth above a spout change exit jet speed v = √(2gh)?', ['Doubles exit speed (√4 = 2×)', 'Quadruples speed', 'Halves speed'], 0, 'Speed grows with the square root of pressure head.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const floorY = 276;
      const scale = 16;
      const tankTopY = floorY - s.tankH * scale;
      const holeY = floorY - c.safeHole * scale;
      const tankRight = 190;

      // Tank & water
      x.fillStyle = k.ac + '44';
      x.fillRect(90, tankTopY, 100, s.tankH * scale);
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(90, 80, 100, floorY - 80);

      // Parabolic jet stream
      x.strokeStyle = k.ac;
      x.lineWidth = 5;
      x.beginPath();
      const maxT = Math.sqrt((2 * c.safeHole) / 9.81) * p;
      for (let i = 0; i <= 30; i++) {
        const t = (i / 30) * maxT;
        const jx = tankRight + c.exitV * t * scale;
        const jy = holeY + 0.5 * 9.81 * t * t * scale;
        if (i === 0) x.moveTo(jx, jy);
        else x.lineTo(jx, Math.min(floorY, jy));
      }
      x.stroke();

      stepTag(x, k, 1, `Exit v = ${f(c.exitV, 1)} m/s`, 16, 16, k.ac);
      stepTag(x, k, 2, `Range = ${f(c.rangeM, 2)} m`, 16, 44, c.rangeM >= 11.5 ? k.ok : k.am);
      captionBanner(x, k, `Hole at ${c.safeHole} m shoots ${f(c.rangeM, 2)} m — maximum reach happens at exact halfway height!`, 312, k.ac);
    },
  },

  {
    id: 'magnus_spin',
    topic: 'Fluid Dynamics & Aerodynamics',
    lvl: 'Intermediate',
    name: 'Magnus curveball & topspin soccer bend',
    blurb: 'Spin a baseball or soccer free kick fast through air—watch sideways Magnus pressure bend its flight path mid-air!',
    btn: 'Launch spinning ball',
    dur: 3.0,
    snd: { w: 'sine', a: 280, b: 620, d: 1.0 },
    vars: [
      ['spinRpm', 'Ball spin rate', 0, 3000, 300, 1800, 'RPM'],
      ['speedMs', 'Kick / pitch speed', 18, 42, 2, 30, 'm/s'],
    ],
    calc: (s) => {
      const omega = (s.spinRpm * 2 * P) / 60;
      const latAccel = 0.012 * omega * (s.speedMs / 30);
      const flightT = 22 / s.speedMs; // 22 m penalty/mound
      const curveM = 0.5 * latAccel * flightT * flightT;
      return { latAccel, curveM, flightT };
    },
    formula: (s, c) => `Spin ${s.spinRpm} RPM → Lateral Curve Break = ${f(c.curveM, 2)} m over 22 m`,
    main: (c) => ['Mid-air curve break', c.curveM, 'm'],
    read: (c) => [
      ['Magnus lateral accel', `${f(c.latAccel, 1)} m/s²`],
      ['Flight time (22 m)', `${f(c.flightT, 2)} s`],
    ],
    idea: (s, c) =>
      `Why does Roberto Carlos’s famous free kick swerve around a wall of defenders? A spinning ball drags a thin boundary layer of air—speeding air up on one side (lower pressure) and slowing it on the opposite side (higher pressure). This Magnus force bends the ball ${f(c.curveM, 2)} m sideways!`,
    goal: G(
      'Bend a sneaky curveball or free kick by at least 1.50 meters sideways over 22 meters.',
      ['Crank Spin Rate ≥ 2,400 RPM.', 'Keep Speed around 20–24 m/s so Magnus force has extra time to bend.', 'Press Launch spinning ball.'],
      ['High spin + moderate speed gives longer flight time t², boosting curve ½at²!'],
      (s, c) => c.curveM >= 1.5,
      (s, c) => `Current break = ${f(c.curveM, 2)} m. Boost RPM ≥ 2400 and trim speed ≤ 24 m/s!`
    ),
    predict: Q(
      'Which type of spin makes a fast tennis topspin shot DIVE sharply downward inside the baseline?',
      ['Topspin (top surface spins forward into oncoming wind, creating downward Magnus push)', 'Backspin', 'Zero spin'],
      0,
      'Topspin adds extra downward acceleration to gravity so pros smash harder yet stay in bounds!'
    ),
    quiz: [
      Q('How does heavy BACKSPIN change the distance of a golf drive compared to zero spin?', ['Backspin generates upward Magnus lift, fighting gravity to carry the ball dramatically farther', 'Backspin drops it immediately', 'It curves strictly left'], 0, 'Golf ball dimples turbocharge this Magnus backspin lift!'),
      Q('In which direction does Magnus force push relative to ball spin axis and air velocity?', ['Perpendicular to BOTH the spin axis and forward air velocity', 'Straight backward', 'Straight forward'], 0, 'F_Magnus ∝ ω × v.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      // Top-down pitch/kick view
      x.strokeStyle = k.ln;
      x.setLineDash([5, 4]);
      x.beginPath();
      x.moveTo(76, 175);
      x.lineTo(564, 175);
      x.stroke();
      x.setLineDash([]);
      T(x, 'Straight line (0 RPM)', 320, 194, k.mu, 11, 'center');

      // Curved path
      const maxBendPx = Math.min(100, c.curveM * 38);
      x.strokeStyle = k.ok;
      x.lineWidth = 3.5;
      x.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = (i / 40) * p;
        const px = 76 + u * 488;
        const py = 175 - u * u * maxBendPx;
        if (i === 0) x.moveTo(px, py);
        else x.lineTo(px, py);
      }
      x.stroke();

      const bx = 76 + p * 488;
      const by = 175 - p * p * maxBendPx;
      x.fillStyle = k.am;
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.beginPath();
      x.arc(bx, by, 10, 0, 2 * P);
      x.fill();
      x.stroke();

      stepTag(x, k, 1, `Spin ${s.spinRpm} RPM · ${s.speedMs} m/s`, 16, 16, k.ac);
      stepTag(x, k, 2, `Curve Break = ${f(c.curveM, 2)} m`, 16, 44, c.curveM >= 1.5 ? k.ok : k.am);
      captionBanner(x, k, `Spinning air pressure imbalance bends flight ${f(c.curveM, 2)} m sideways across 22 meters!`, 312, k.ok);
    },
  },

  // Probability, Games & AI (+2)
  {
    id: 'nash_payoff',
    topic: 'Probability, Games & AI',
    lvl: 'Intermediate',
    name: 'Game theory mixed-strategy Nash equilibrium',
    blurb: 'Play soccer penalty kicks against a smart keeper—discover why randomizing your kick beats any fixed habit!',
    btn: 'Simulate 100 kicks',
    dur: 2.8,
    snd: { w: 'triangle', a: 320, b: 640, d: 0.9 },
    vars: [
      ['pLeft', 'Kicker shoots Left %', 0, 100, 10, 50, '%'],
      ['kLeft', 'Keeper dives Left %', 0, 100, 10, 50, '%'],
    ],
    calc: (s) => {
      // Payoff: Left vs Left = 20% score; Left vs Right = 90%; Right vs Left = 85%; Right vs Right = 30%
      const pL = s.pLeft / 100;
      const kL = s.kLeft / 100;
      const scorePct =
        (pL * kL * 0.2 + pL * (1 - kL) * 0.9 + (1 - pL) * kL * 0.85 + (1 - pL) * (1 - kL) * 0.3) * 100;
      return { scorePct };
    },
    formula: (s, c) => `Expected Penalty Goal Rate = ${f(c.scorePct, 1)}% (Kicker ${s.pLeft}% L vs Keeper ${s.kLeft}% L)`,
    main: (c) => ['Expected goal rate', c.scorePct, '%'],
    read: (c) => [
      ['Nash Equilibrium mix', '~56% Right / 44% Left'],
      ['Strategic lesson', 'Never be predictable!'],
    ],
    idea: (s, c) =>
      `If a striker shoots Left 90% of the time, the keeper simply dives Left every kick and crushes goal odds to 27%! John Nash proved optimal play balances probabilities (near 50/50) so your opponent gains zero edge by guessing (${f(c.scorePct, 1)}% expected score)!`,
    goal: G(
      'Demonstrate how exploiting a predictable keeper (90% Left dive) lets a smart kicker score ≥ 80%!',
      ['Set Keeper Dives Left = 90%.', 'Switch Kicker Shoots Left down to 10% (shoot Right!).', 'Press Simulate 100 kicks.'],
      ['Aiming opposite a predictable opponent spikes goal rate past 80%!'],
      (s, c) => c.scorePct >= 80,
      (s, c) => `Goal rate = ${f(c.scorePct, 1)}%. Test exploiting Keeper 90% Left with Kicker 10% Left!`
    ),
    predict: Q(
      'In Rock-Paper-Scissors against an adaptive AI, why is 1/3–1/3–1/3 pure randomness a Nash Equilibrium?',
      ['No rival strategy can average above 50% against it, and neither player can gain by changing unilaterally', 'Rock beats everything', 'AI refuses to play'],
      0,
      'Mixed-strategy equilibrium leaves opponents indifferent across every move!'
    ),
    quiz: [
      Q('If both kicker and keeper stay at Nash Equilibrium (~50/50), what happens if the kicker secretly switches to 100% Left against a smart keeper?', ['Keeper adapts to 100% Left and kicker’s score plummets', 'Kicker scores 100%', 'Game ties'], 0, 'Deviating into predictability invites immediate counter-exploitation.'),
      Q('Where outside sports does mixed-strategy Nash Equilibrium apply directly?', ['Cybersecurity patrol scheduling, airline security screening, and poker bluffing frequencies', 'Cooking pasta', 'Baking bread'], 0, 'Unpredictable randomization protects systems against smart attackers!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.5 : k.p;
      // Left: 2x2 Payoff Matrix visual
      const gridX = 44;
      const gridY = 92;
      const cw = 136;
      const ch = 76;
      const kickR = s.pLeft >= 50 ? 0 : 1;
      const keepC = s.kLeft >= 50 ? 0 : 1;
      const cells = [
        { r: 0, c: 0, title: 'Kick L / Dive L', val: '20% Goal', col: k.no },
        { r: 0, c: 1, title: 'Kick L / Dive R', val: '90% Goal', col: k.ok },
        { r: 1, c: 0, title: 'Kick R / Dive L', val: '85% Goal', col: k.ok },
        { r: 1, c: 1, title: 'Kick R / Dive R', val: '30% Goal', col: k.no },
      ];
      cells.forEach((cell) => {
        const bx = gridX + cell.c * cw;
        const by = gridY + cell.r * ch;
        const active = cell.r === kickR && cell.c === keepC;
        x.fillStyle = cell.col + (active ? '44' : '16');
        x.strokeStyle = active ? k.ink : k.ln;
        x.lineWidth = active ? 3 : 1.5;
        x.fillRect(bx, by, cw, ch);
        x.strokeRect(bx, by, cw, ch);
        T(x, cell.title, bx + cw / 2, by + 28, k.ink, 11, 'center', 'bold ');
        T(x, cell.val, bx + cw / 2, by + 54, cell.col, 14, 'center', 'bold ');
      });

      // Right: Live Penalty Kick Duel (Goal + Keeper dive vs Ball trajectory)
      const gx = 352;
      const gw = 236;
      x.fillStyle = '#ecfdf5';
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.fillRect(gx, 92, gw, 92);
      x.strokeRect(gx, 92, gw, 92);
      const kickTargetX = gx + (1 - s.pLeft / 100) * (gw - 40) + 20;
      const keepTargetX = gx + (1 - s.kLeft / 100) * (gw - 40) + 20;
      const kxNow = gx + gw / 2 + (keepTargetX - (gx + gw / 2)) * p;
      // Keeper silhouette
      x.fillStyle = k.am;
      x.beginPath();
      x.roundRect(kxNow - 16, 126, 32, 46, 8);
      x.fill();
      T(x, 'GK', kxNow, 154, '#fff', 11, 'center', 'bold ');
      // Ball flight
      const bxNow = gx + gw / 2 + (kickTargetX - (gx + gw / 2)) * p;
      const byNow = 256 - (256 - 134) * p;
      x.fillStyle = k.ink;
      x.beginPath();
      x.arc(bxNow, byNow, 10, 0, 2 * P);
      x.fill();

      stepTag(x, k, 1, `Kicker ${s.pLeft}% L · Keeper ${s.kLeft}% L`, 16, 16, k.ac);
      stepTag(x, k, 2, `Expected Goal = ${f(c.scorePct, 1)}%`, 16, 44, c.scorePct >= 60 ? k.ok : k.am);
      captionBanner(x, k, `Mixed Nash Equilibrium prevents opponents from exploiting habits!`, 312, k.ac);
    },
  },

  {
    id: 'bandit_explore',
    topic: 'Probability, Games & AI',
    lvl: 'Intermediate',
    name: 'Multi-armed bandit explore vs exploit',
    blurb: 'Balance trying unknown AI options (ε exploration) against cashing in on your current winner—maximize total rewards!',
    btn: 'Run 200 AI trials',
    dur: 3.0,
    snd: { w: 'sine', a: 360, b: 740, d: 0.9 },
    vars: [
      ['epsPct', 'Explore rate ε', 0, 60, 5, 15, '%'],
      ['trials', 'Total pulls N', 50, 400, 50, 200, 'pulls'],
    ],
    calc: (s) => {
      // Arm true payouts: 0.35, 0.55, 0.85
      // Too little exploration (0%) risks locking onto weak arm; too much wastes pulls!
      const eps = s.epsPct / 100;
      const findBestProb = 1 - Math.exp(-Math.max(0.03, eps) * (s.trials / 22));
      const avgArm = (0.35 + 0.55 + 0.85) / 3;
      const expectedRate = ((1 - eps) * (findBestProb * 0.85 + (1 - findBestProb) * 0.45) + eps * avgArm) * 100;
      const totalWins = (expectedRate / 100) * s.trials;
      return { findBestProb, expectedRate, totalWins };
    },
    formula: (s, c) => `ε=${s.epsPct}% Explore · Best Arm Found = ${f(c.findBestProb * 100, 0)}% → Expected Score = ${f(c.expectedRate, 1)}%`,
    main: (c) => ['Expected win rate', c.expectedRate, '%'],
    read: (c) => [
      ['Expected total rewards', `${f(c.totalWins, 0)} wins`],
      ['Best arm discovery odds', `${f(c.findBestProb * 100, 0)}%`],
    ],
    idea: (s, c) =>
      `The Explore–Exploit dilemma powers Netflix thumbnails, clinical drug trials, and AlphaZero! Pure greedy exploitation (ε=0%) gets trapped on mediocre first luck, while 50% random guessing wastes half your turns. A modest ~10% exploration discovers the 85% jackpot arm while harvesting ${f(c.expectedRate, 1)}% wins!`,
    goal: G(
      'Reach ≥ 79% expected win rate over 300+ pulls by balancing smart ~10% exploration.',
      ['Set Total Pulls N ≥ 300.', 'Tune Explore Rate ε to 5–15%.', 'Press Run 200 AI trials.'],
      ['10% exploration reliably locates the 85% winning arm while exploiting 90% of pulls!'],
      (s, c) => s.trials >= 300 && c.expectedRate >= 79,
      (s, c) => `Rate=${f(c.expectedRate, 1)}%, Pulls=${s.trials}. Use N ≥ 300 and ε around 5–15%!`
    ),
    predict: Q(
      'What happens if an AI recommendation system sets Explore ε = 0% (pure greedy) after just one lucky click?',
      ['It risks locking onto a mediocre item forever and never discovering a far better option!', 'It earns 100% optimal reward', 'It crashes'],
      0,
      'Without exploration, early luck locks out superior discoveries!'
    ),
    quiz: [
      Q('Why does ε = 50% exploration perform WORSE in total wins than ε = 10% over 400 pulls?', ['Spending half your budget on random weak arms throws away proven rewards', '50% crashes CPU', 'Math reverses'], 0, 'Once the best arm is known, excessive random testing only sacrifices reward.'),
      Q('How do smarter algorithms like Upper Confidence Bound (UCB) beat plain constant ε-greedy?', ['They shrink exploration automatically as uncertainty narrows on well-tested arms', 'They never test weak arms', 'They guess blindly'], 0, 'Optimism in the face of uncertainty focuses tests only on promising contenders!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      // 3 Slot/AI Arms visual
      const arms = [
        { lbl: 'Arm A', rate: 35, col: k.no },
        { lbl: 'Arm B', rate: 55, col: k.am },
        { lbl: 'Arm C ★', rate: 85, col: k.ok },
      ];
      arms.forEach((a, i) => {
        const bx = 92 + i * 165;
        const barH = (a.rate / 100) * 145 * p;
        x.fillStyle = k.sf;
        x.strokeStyle = k.ln;
        x.lineWidth = 2;
        x.fillRect(bx, 96, 120, 172);
        x.strokeRect(bx, 96, 120, 172);
        x.fillStyle = a.col;
        x.fillRect(bx + 26, 246 - barH, 68, barH);
        T(x, a.lbl, bx + 60, 118, k.ink, 13, 'center', 'bold ');
        T(x, `${a.rate}%`, bx + 60, 264, a.col, 13, 'center', 'bold ');
      });

      stepTag(x, k, 1, `Explore ε = ${s.epsPct}% · ${s.trials} Pulls`, 16, 16, k.ac);
      stepTag(x, k, 2, `Win Rate = ${f(c.expectedRate, 1)}%`, 16, 44, c.expectedRate >= 79 ? k.ok : k.am);
      captionBanner(x, k, `Balancing ${s.epsPct}% exploration discovers Arm C (85%) and scores ${f(c.totalWins, 0)} wins!`, 312, k.ok);
    },
  },

  // Acoustics & Signal Processing (+2)
  {
    id: 'helmholtz_neck',
    topic: 'Acoustics & Signal Processing',
    lvl: 'Intermediate',
    name: 'Helmholtz bottle neck air-spring resonance',
    blurb: 'Blow across a glass soda bottle—watch air inside the cavity bounce like a spring against the heavy neck plug!',
    btn: 'Blow across bottle',
    dur: 2.8,
    snd: { w: 'sine', a: (s, c) => c.freqHz, b: (s, c) => c.freqHz, d: 1.3 },
    vars: [
      ['volMl', 'Air cavity volume V', 100, 1000, 50, 350, 'mL'],
      ['neckCm', 'Bottle neck radius', 0.8, 2.5, 0.2, 1.4, 'cm'],
    ],
    calc: (s) => {
      // f = (c / 2pi) * sqrt(A / (V * L_eff))
      const cAir = 343;
      const A = P * Math.pow(s.neckCm / 100, 2);
      const V = s.volMl * 1e-6;
      const lEff = 0.05 + 1.5 * (s.neckCm / 100);
      const freqHz = (cAir / (2 * P)) * Math.sqrt(A / (V * lEff));
      return { freqHz };
    },
    formula: (s, c) => `Helmholtz f = (c/2π)·√(A / V·L_eff) = ${f(c.freqHz, 0)} Hz`,
    main: (c) => ['Resonant note frequency', c.freqHz, 'Hz'],
    read: (c) => [
      ['Musical pitch feel', c.freqHz > 350 ? 'High crisp hum' : c.freqHz > 180 ? 'Warm middle bass' : 'Deep bass foghorn'],
      ['Mass element', 'Air plug inside neck'],
    ],
    idea: (s, c) =>
      `Why does pouring out half a bottle of water DROP its blown note lower? Because air inside the wide belly acts like a soft spring, while the little cylinder of air in the neck acts like a bouncing mass! Bigger air volume V softens the spring, lowering pitch cleanly to ${f(c.freqHz, 0)} Hz!`,
    goal: G(
      'Tune the glass bottle right near Concert A (420–460 Hz) by adjusting air volume and neck width.',
      ['Keep Neck Radius around 1.4–1.6 cm.', 'Reduce Empty Air Volume V near 100–150 mL (mostly full of water!).', 'Press Blow across bottle.'],
      ['Try Volume = 100 mL and Neck = 1.4 cm (~405 Hz) or Neck = 1.6 cm (~450 Hz)!'],
      (s, c) => c.freqHz >= 420 && c.freqHz <= 460,
      (s, c) => `Current pitch = ${f(c.freqHz, 0)} Hz. Tune between 420 and 460 Hz!`
    ),
    predict: Q(
      'As you drink more water OUT of a glass bottle (increasing empty air volume inside), what happens to the pitch when you blow across its rim?',
      ['Pitch drops LOWER (deeper bass note)', 'Pitch climbs higher', 'Pitch never changes'],
      0,
      'More air space makes a softer air spring, oscillating slower at lower Hz!'
    ),
    quiz: [
      Q('How do acoustic guitars and violins project deep bass notes from compact wooden bodies?', ['The sound hole and hollow body form a Helmholtz air-spring resonator tuned around ~95–110 Hz!', 'Strings hold batteries', 'Wood multiplies gravity'], 0, 'That round rosette hole is precision acoustic engineering!'),
      Q('What acts as the moving "MASS" in a Helmholtz bottle resonator?', ['The plug of air bobbing inside the narrow bottleneck', 'The glass wall', 'Water drops'], 0, 'Neck air bobs up and down while belly air compresses like a spring.'),
    ],
    draw(x, s, c, k) {
      const vib = k.t0 == null ? 0 : Math.sin(k.runClock * 26) * 8;
      // Bottle silhouette left
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      const neckHalf = s.neckCm * 10;
      x.beginPath();
      x.moveTo(190 - neckHalf, 76);
      x.lineTo(190 - neckHalf, 128);
      x.lineTo(124, 168);
      x.lineTo(124, 272);
      x.lineTo(256, 272);
      x.lineTo(256, 168);
      x.lineTo(190 + neckHalf, 128);
      x.lineTo(190 + neckHalf, 76);
      x.stroke();

      // Water filling bottom (1000 - volMl)
      const waterFrac = Math.max(0.05, (1000 - s.volMl) / 1000);
      const waterH = waterFrac * 100;
      x.fillStyle = k.ac + '55';
      x.fillRect(126, 270 - waterH, 128, waterH);

      // Vibrating neck air plug
      x.fillStyle = k.am + '77';
      x.fillRect(192 - neckHalf, 90 + vib, neckHalf * 2 - 4, 26);

      // Frequency readout right
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(334, 102, 240, 148, 12);
      x.fill();
      x.stroke();
      T(x, 'Resonant Pitch', 454, 134, k.mu, 12, 'center', 'bold ');
      T(x, `${f(c.freqHz, 0)} Hz`, 454, 184, k.ok, 34, 'center', 'bold ');
      T(x, `Air Cavity = ${s.volMl} mL`, 454, 222, k.ink, 12, 'center', 'bold ');

      stepTag(x, k, 1, `Air V = ${s.volMl} mL · Neck r = ${s.neckCm} cm`, 16, 16, k.ac);
      stepTag(x, k, 2, `Note = ${f(c.freqHz, 0)} Hz`, 16, 44, k.ok);
      captionBanner(x, k, `Air plug in neck bounces against ${s.volMl} mL air spring at ${f(c.freqHz, 0)} Hz!`, 312, k.ac);
    },
  },

  {
    id: 'karplus_pluck',
    topic: 'Acoustics & Signal Processing',
    lvl: 'Advanced',
    name: 'Karplus-Strong digital string synthesis',
    blurb: 'Feed random noise into a short echo loop with a gentle low-pass blur—hear an uncannily realistic acoustic guitar pluck emerge!',
    btn: 'Pluck digital string',
    dur: 2.8,
    snd: { w: 'triangle', a: (s, c) => c.freqHz, b: (s, c) => c.freqHz * 0.99, d: 1.5 },
    vars: [
      ['delaySamp', 'Delay buffer length N', 60, 320, 20, 140, 'samples'],
      ['damp', 'Low-pass string damping', 0.92, 0.995, 0.015, 0.98, ''],
    ],
    calc: (s) => {
      const sr = 44100;
      const freqHz = sr / s.delaySamp;
      const sustainSec = -3 / (freqHz * Math.log(s.damp));
      return { sr, freqHz, sustainSec };
    },
    formula: (s, c) => `Pitch f = 44,100 / ${s.delaySamp} = ${f(c.freqHz, 1)} Hz · Ring Sustain ≈ ${f(c.sustainSec, 2)} s`,
    main: (c) => ['Synthesized string pitch', c.freqHz, 'Hz'],
    read: (c) => [
      ['60 dB decay sustain', `${f(c.sustainSec, 2)} s`],
      ['Sample rate', '44,100 Hz'],
    ],
    idea: (s, c) =>
      `How did 1983 pioneers synthesize realistic harpsichord and acoustic guitars using almost zero CPU? Fill a ${s.delaySamp}-sample ring buffer with noise (the sharp pick click!), then loop it through a 2-sample averaging filter—high fuzz fades instantly while ${f(c.freqHz, 1)} Hz harmonics ring cleanly!`,
    goal: G(
      'Synthesize a rich, long-ringing acoustic note above 400 Hz that sustains longer than 0.8 seconds.',
      ['Shrink Delay Buffer Length N ≤ 100 samples for ≥ 440 Hz.', 'Raise Low-Pass Damping ≥ 0.99.', 'Press Pluck digital string.'],
      ['Try Delay = 100 samples (441 Hz) and Damping = 0.995!'],
      (s, c) => c.freqHz >= 400 && c.sustainSec >= 0.8,
      (s, c) => `Pitch=${f(c.freqHz, 0)} Hz, Sustain=${f(c.sustainSec, 2)} s. Set Delay ≤ 100 & Damping ≥ 0.99!`
    ),
    predict: Q(
      'Why does averaging adjacent samples inside a Karplus-Strong delay loop make the plucked string sound warmer and more natural over time?',
      ['Averaging acts as a low-pass filter, decaying bright high overtones first just like real wood and steel strings!', 'It speeds up sample rate', 'It adds static'],
      0,
      'Real plucked strings lose high-frequency shimmer quickly while fundamental pitch rings longest!'
    ),
    quiz: [
      Q('How does halving the Delay Buffer Length N from 200 samples to 100 samples change the note pitch?', ['Raises pitch cleanly ONE OCTAVE (2× Hz)', 'Drops one octave', 'Only alters volume'], 0, 'f = SampleRate / N: half the loop period equals double frequency!'),
      Q('What triggers the initial metallic "pick" sound in Karplus-Strong synthesis?', ['One buffer burst of broadband white noise containing every harmonic at once', 'A sine wave', 'Silence'], 0, 'The periodic feedback comb filters white noise instantly into pure musical harmonics!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.15 : k.p;
      const env = Math.exp(-3 * p);
      // Acoustic Guitar Soundhole & Vibrating Plucked String on left
      x.fillStyle = '#fed7aa';
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(42, 78, 344, 194, 14);
      x.fill();
      x.stroke();

      // Soundhole
      x.fillStyle = '#431407';
      x.beginPath();
      x.arc(214, 175, 58, 0, 2 * P);
      x.fill();
      x.strokeStyle = '#9a3412';
      x.lineWidth = 4;
      x.stroke();

      // Bridge & Nut
      x.fillStyle = k.ink;
      x.fillRect(62, 134, 8, 82);
      x.fillRect(358, 134, 8, 82);

      // Plucked string vibrating cleanly with smoothing harmonic decay
      const vibAmp = (k.t0 == null ? 4 : 26 * env);
      const phase = k.t0 == null ? 0 : k.runClock * (40 - s.delaySamp * 0.06);
      x.strokeStyle = '#fef08a';
      x.lineWidth = 3.5;
      x.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const sx = 70 + u * 288;
        const fuzz = Math.sin(u * 45 + phase * 3) * (1 - p) * 0.35;
        const sy = 175 + vibAmp * (Math.sin(u * P) * Math.sin(phase) + fuzz * Math.sin(u * P));
        if (i === 0) x.moveTo(sx, sy);
        else x.lineTo(sx, sy);
      }
      x.stroke();

      // Circular Delay Ring Buffer Diagram on right
      const rx = 502;
      const ry = 175;
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(404, 78, 196, 194, 12);
      x.fill();
      x.stroke();
      T(x, `Echo Loop (${s.delaySamp} samp)`, rx, 102, k.ink, 12, 'center', 'bold ');
      x.strokeStyle = k.ac;
      x.lineWidth = 6;
      x.beginPath();
      x.arc(rx, ry + 6, 44, 0, 2 * P);
      x.stroke();
      const pulseA = k.t0 == null ? -P / 2 : -P / 2 + k.runClock * (14 - s.delaySamp * 0.025);
      x.fillStyle = k.am;
      x.beginPath();
      x.arc(rx + Math.cos(pulseA) * 44, ry + 6 + Math.sin(pulseA) * 44, 8, 0, 2 * P);
      x.fill();
      T(x, `${f(c.freqHz, 0)} Hz`, rx, ry + 11, k.ink, 15, 'center', 'bold ');
      T(x, `Damp: ${s.damp}`, rx, 254, k.mu, 11.5, 'center', 'bold ');

      stepTag(x, k, 1, `Buffer N = ${s.delaySamp} → ${f(c.freqHz, 0)} Hz`, 16, 16, k.ac);
      stepTag(x, k, 2, `Sustain = ${f(c.sustainSec, 2)} s`, 16, 44, c.sustainSec >= 0.8 ? k.ok : k.am);
      captionBanner(x, k, `Noise burst loops every ${s.delaySamp} samples, smoothing into a warm ${f(c.freqHz, 0)} Hz string ring!`, 312, k.ac);
    },
  },

  // Robotics, Astro, Materials, Crypto (+1 each)
  {
    id: 'state_lqr_pole',
    topic: 'Robotics & Control',
    lvl: 'Advanced',
    name: 'Inverted pendulum Segway balancer',
    blurb: 'Keep a tall upright stick balanced on wheels—tune feedback stiffness & damping before gravity topples it!',
    btn: 'Nudge Segway',
    dur: 3.4,
    snd: { w: 'sine', a: 280, b: 560, d: 1.0 },
    vars: [
      ['kGain', 'Tilt feedback gain K_θ', 10, 40, 2, 24, ''],
      ['kDamp', 'Rate damping gain K_ω', 1, 10, 1, 6, ''],
    ],
    calc: (s) => {
      const gravTorque = 14;
      const stable = s.kGain > gravTorque && s.kDamp >= 4;
      const settleS = stable ? Math.max(0.4, 8 / Math.max(1, s.kGain - gravTorque) + 2 / s.kDamp) : 99;
      return { gravTorque, stable, settleS };
    },
    formula: (s, c) => `Restoring Gain ${s.kGain} vs Gravity ${c.gravTorque} · Damping ${s.kDamp} → ${c.stable ? `Settles in ${f(c.settleS, 2)} s ✓` : 'FALLS OVER!'}`,
    main: (c) => ['Recovery settle time', c.stable ? c.settleS : 99, 's'],
    read: (c) => [
      ['Control stability', c.stable ? 'Balanced Upright ✓' : 'UNSTABLE — TOPPLES!'],
      ['Minimum gravity hold', 'K_θ > 14 required'],
    ],
    idea: (s, c) =>
      `How does a SpaceX Falcon 9 booster or two-wheeled Segway balance effortlessly upright? It measures tilt angle AND angular velocity 200 times per second, driving wheels UNDER the leaning center of mass faster than gravity pulls it down (${c.stable ? `${f(c.settleS, 2)} s recovery` : 'Unstable'})!`,
    goal: G(
      'Catch a falling Segway cleanly and settle back upright in under 1.0 second.',
      ['Set Tilt Feedback Gain K_θ ≥ 28 (well past 14 gravity pull).', 'Set Rate Damping K_ω ≥ 6 to stop back-and-forth wobble.', 'Press Nudge Segway.'],
      ['Try K_θ = 30 and K_ω = 7!'],
      (s, c) => c.stable && c.settleS <= 1.0,
      (s, c) => `Settle = ${c.stable ? f(c.settleS, 2) + ' s' : 'Unstable'}. Raise K_θ ≥ 28 and K_ω ≥ 6!`
    ),
    predict: Q(
      'Which direction must a balancing Segway’s wheels accelerate immediately when the rider leans FORWARD?',
      ['FORWARD — to drive the base back underneath the leaning center of mass!', 'Backward', 'Stop dead'],
      0,
      'Just like balancing a broomstick on your palm, you move your hand UNDER the falling tip!'
    ),
    quiz: [
      Q('What goes wrong if Tilt Gain K_θ is high enough (26) but Rate Damping K_ω is near zero (1)?', ['The robot overshoots past vertical and oscillates wildly back and forth', 'It freezes dead', 'Gravity disappears'], 0, 'Velocity damping absorbs momentum as the stick approaches vertical!'),
      Q('Which classic control method balances multi-variable rockets & inverted pendulums mathematically optimally?', ['LQR (Linear Quadratic Regulator) full-state feedback', 'Random guessing', 'Manual switches'], 0, 'LQR weights state error vs motor effort to compute optimal K gains.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.15 : k.p;
      const leanRad = c.stable
        ? 0.35 * Math.exp(-3.2 * p) * Math.cos(8 * p)
        : 0.25 + p * 1.1;
      const wheelX = 320 + leanRad * 60;
      const wheelY = 236;

      // Ground
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(64, 256);
      x.lineTo(576, 256);
      x.stroke();

      // Pendulum pole
      const tipX = wheelX + Math.sin(leanRad) * 124;
      const tipY = wheelY - Math.cos(leanRad) * 124;
      x.strokeStyle = c.stable ? k.ok : k.no;
      x.lineWidth = 7;
      x.beginPath();
      x.moveTo(wheelX, wheelY);
      x.lineTo(tipX, tipY);
      x.stroke();

      // Wheel + payload mass
      x.fillStyle = k.ink;
      x.beginPath();
      x.arc(wheelX, wheelY, 18, 0, 2 * P);
      x.fill();
      x.fillStyle = k.am;
      x.beginPath();
      x.arc(tipX, tipY, 12, 0, 2 * P);
      x.fill();

      stepTag(x, k, 1, `K_θ=${s.kGain} · K_ω=${s.kDamp}`, 16, 16, k.ac);
      stepTag(x, k, 2, c.stable ? `Settle ≈ ${f(c.settleS, 2)} s ✓` : 'Unstable Fall!', 16, 44, c.stable ? k.ok : k.no);
      captionBanner(x, k, c.stable ? `Wheels race beneath the leaning mass to restore balance in ${f(c.settleS, 2)} s!` : `Insufficient gain/damping — gravity wins and pole topples!`, 312, c.stable ? k.ok : k.no);
    },
  },

  {
    id: 'schwarzschild_bh',
    topic: 'Astronomy & Astrophysics',
    lvl: 'Intermediate',
    name: 'Black hole event horizon & Schwarzschild radius',
    blurb: 'Crush entire stars down below R_s = 2GM/c²—see how massive supermassive holes grow larger than our Solar System!',
    btn: 'Collapse star mass',
    dur: 3.0,
    snd: { w: 'sine', a: 120, b: 60, d: 1.3 },
    vars: [
      ['solarM', 'Black hole mass (Suns)', 3, 100, 3, 10, 'M☉'],
      ['probeKm', 'Orbit distance from center', 20, 400, 20, 120, 'km'],
    ],
    calc: (s) => {
      // Rs ≈ 2.95 km per Solar Mass
      const rsKm = 2.95 * s.solarM;
      const swallowed = s.probeKm <= rsKm;
      const timeDilPct = swallowed ? 0 : Math.sqrt(Math.max(0, 1 - rsKm / s.probeKm)) * 100;
      return { rsKm, swallowed, timeDilPct };
    },
    formula: (s, c) => `Schwarzschild R_s = 2.95 × ${s.solarM} M☉ = ${f(c.rsKm, 1)} km · Clock Rate = ${f(c.timeDilPct, 1)}%`,
    main: (c) => ['Event horizon radius R_s', c.rsKm, 'km'],
    read: (c) => [
      ['Probe clock speed', c.swallowed ? '0% — Inside Horizon!' : `${f(c.timeDilPct, 1)}% of distant Earth`],
      ['Probe safety', c.swallowed ? 'CROSSES NO-RETURN POINT!' : 'Escapable orbit ✓'],
    ],
    idea: (s, c) =>
      `Compress the Sun into a ball just 3 km wide and escape velocity hits the speed of light c! Every 10 solar masses expands the Event Horizon radius by ~29.5 km (${f(c.rsKm, 1)} km here). Outside R_s, hovering clocks run noticeably slower (${f(c.timeDilPct, 1)}%) due to curved spacetime!`,
    goal: G(
      'Hover a probe perilously close to an Event Horizon so its clock runs between 40% and 70% Earth speed without falling inside!',
      ['Set Black Hole Mass = 30 M☉ (R_s ≈ 88.5 km).', 'Park Probe Distance at 120–160 km.', 'Press Collapse star mass.'],
      ['At M=30 (R_s=88.5 km) and r=140 km, √(1 − 88.5/140) = 61% Earth clock rate!'],
      (s, c) => !c.swallowed && c.timeDilPct >= 40 && c.timeDilPct <= 70,
      (s, c) => `Clock=${f(c.timeDilPct, 1)}%, R_s=${f(c.rsKm, 1)} km. Try Mass=30 M☉ & Probe=140 km!`
    ),
    predict: Q(
      'How would Earth’s orbit change if the Sun instantaneously collapsed into a 3-km Black Hole of the EXACT SAME 1.0 Solar Mass?',
      ['Earth’s orbit wouldn’t change at all — gravity outside R_s depends purely on total mass M!', 'Earth gets sucked in immediately', 'Earth flies away'],
      0,
      'Black holes aren’t cosmic vacuum cleaners—their gravity at planetary distances equals an ordinary star of equal mass!'
    ),
    quiz: [
      Q('How does Schwarzschild event horizon radius R_s = 2GM/c² scale when black hole mass M doubles?', ['Doubles linearly (2× wider)', 'Shrinks by half', 'Stays 3 km'], 0, 'Which is why billion-solar-mass supermassive black holes actually have lower average density than water!'),
      Q('What happens to a spaceship’s clock compared to distant Earth as it hovers right outside R_s?', ['Gravitational time dilation slows the ship’s clock toward zero', 'The ship’s clock speeds up 10×', 'Both tick identically'], 0, 'Confirmed daily even around Earth—GPS satellites adjust clocks for mild gravity dilation!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const cx = 240;
      const cy = 175;
      const rsPx = Math.min(115, c.rsKm * 0.36);
      const prPx = Math.min(145, s.probeKm * 0.36);

      // Accretion halo
      const haloR = rsPx + 14 + (k.t0 == null ? 0 : Math.sin(p * P * 4) * 3);
      x.strokeStyle = k.am;
      x.lineWidth = 6;
      x.globalAlpha = 0.45 * p;
      x.beginPath();
      x.arc(cx, cy, haloR, 0, 2 * P);
      x.stroke();
      x.globalAlpha = 1;

      // Event horizon sphere
      x.fillStyle = '#0f172a';
      x.strokeStyle = k.no;
      x.lineWidth = 2.5;
      x.beginPath();
      x.arc(cx, cy, rsPx, 0, 2 * P);
      x.fill();
      x.stroke();

      // Probe orbit ring + orbiting probe
      const orbAng = k.t0 == null ? 0 : p * 2 * P * (c.timeDilPct / 100 + 0.15);
      x.strokeStyle = c.swallowed ? k.no : k.ok;
      x.setLineDash([4, 3]);
      x.beginPath();
      x.arc(cx, cy, prPx, 0, 2 * P);
      x.stroke();
      x.setLineDash([]);
      x.fillStyle = c.swallowed ? k.no : k.ac;
      x.beginPath();
      x.arc(cx + prPx * Math.cos(orbAng), cy + prPx * Math.sin(orbAng), 6.5, 0, 2 * P);
      x.fill();

      // Clock rate box right
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(410, 102, 184, 146, 10);
      x.fill();
      x.stroke();
      T(x, 'Probe Clock Speed', 502, 134, k.mu, 11.5, 'center', 'bold ');
      T(x, `${f(c.timeDilPct, 1)}%`, 502, 182, c.swallowed ? k.no : k.ok, 28, 'center', 'bold ');
      T(x, `R_s = ${f(c.rsKm, 1)} km`, 502, 222, k.ink, 12, 'center', 'bold ');

      stepTag(x, k, 1, `Mass = ${s.solarM} M☉ → R_s=${f(c.rsKm, 1)} km`, 16, 16, k.ac);
      stepTag(x, k, 2, c.swallowed ? 'INSIDE EVENT HORIZON!' : `Orbit r=${s.probeKm} km ✓`, 16, 44, c.swallowed ? k.no : k.ok);
      captionBanner(x, k, c.swallowed ? `Inside ${f(c.rsKm, 1)} km horizon — light itself cannot climb back out!` : `Hovering at ${s.probeKm} km runs onboard time at ${f(c.timeDilPct, 1)}% speed!`, 312, c.swallowed ? k.no : k.ok);
    },
  },


  {
    id: 'zk_schnorr',
    topic: 'Cryptography & Security',
    lvl: 'Advanced',
    name: 'Zero-Knowledge Proof (Schnorr protocol)',
    blurb: 'Prove to a verifier you know a secret password WITHOUT revealing a single bit of the secret itself!',
    btn: 'Run ZK proof round',
    dur: 3.0,
    snd: { w: 'sine', a: 520, b: 840, d: 0.9 },
    vars: [
      ['rounds', 'Challenge verification rounds k', 1, 20, 1, 8, 'rounds'],
      ['knows', 'Prover actually knows secret? (0/1)', 0, 1, 1, 1, ''],
    ],
    calc: (s) => {
      // Chance a liar who doesn't know secret cheats k binary rounds = (1/2)^k
      const cheatProb = s.knows ? 0 : Math.pow(0.5, s.rounds) * 100;
      const confidencePct = s.knows ? 100 : (1 - Math.pow(0.5, s.rounds)) * 100;
      return { cheatProb, confidencePct };
    },
    formula: (s, c) =>
      s.knows
        ? `Honest Prover passes 100% of ${s.rounds} rounds · Secret Revealed = 0 bits!`
        : `Imposter cheat odds after ${s.rounds} rounds = (1/2)^${s.rounds} = ${f(c.cheatProb, 3)}%`,
    main: (c) => ['Zero-knowledge certainty', c.confidencePct, '%'],
    read: (c) => [
      ['Secret bits leaked', '0 bits (Zero-Knowledge!)'],
      ['Imposter luck rate', `${f(c.cheatProb, 3)}%`],
    ],
    idea: (s, c) =>
      `Imagine proving you know a magic cave’s secret door code without letting anyone watch you type it! Each fresh random challenge cuts an imposter’s lucky guess odds in HALF: after ${s.rounds} rounds, fraud odds drop to ${f(c.cheatProb, 3)}% while leaking ZERO bits of your secret!`,
    goal: G(
      'Push Zero-Knowledge fraud-detection certainty past 99.9% against an imposter (≥ 10 random challenges).',
      ['Toggle Prover Knows Secret = 0 (test an imposter!).', 'Raise Challenge Rounds k ≥ 10.', 'Press Run ZK proof round.'],
      ['(1/2)^10 = 1/1024 ≈ 0.098% → 99.90% certainty!'],
      (s, c) => s.knows === 0 && c.confidencePct >= 99.9,
      (s, c) => `Knows=${s.knows}, Certainty=${f(c.confidencePct, 2)}%. Test Knows=0 with ≥ 10 rounds!`
    ),
    predict: Q(
      'In a Zero-Knowledge Proof, how much of the secret password does the Verifier learn after 20 successful challenge rounds?',
      ['Exactly ZERO bits — mathematical commitment blinds the secret completely!', 'Half the password', 'All of it'],
      0,
      'A random blinding factor hides the secret inside modular arithmetic every single round!'
    ),
    quiz: [
      Q('How many 50/50 challenge rounds does it take before an imposter’s luck drops below 1-in-a-million?', ['20 rounds (2²⁰ = 1,048,576)', '2 rounds', '5 rounds'], 0, 'Exponential halving crushes fraud odds in just 20 steps!'),
      Q('Where are Zero-Knowledge Proofs (ZK-SNARKs / ZK-STARKs) deployed today?', ['Private identity verification, anonymous voting, and blockchain rollup scaling without exposing user data', 'Cooling CPUs', 'Compressing JPEGs'], 0, 'Proving age ≥ 18 without ever handing over your birth date or ID number!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      // Prover <-> Verifier loop
      x.fillStyle = k.sf;
      x.strokeStyle = k.ac;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(54, 114, 148, 122, 12);
      x.fill();
      x.stroke();
      T(x, s.knows ? 'Honest Prover' : 'Imposter (No Key)', 128, 166, s.knows ? k.ok : k.no, 12, 'center', 'bold ');
      T(x, '0 bits leaked', 128, 192, k.mu, 11, 'center');

      x.strokeStyle = k.ink;
      x.beginPath();
      x.roundRect(438, 114, 148, 122, 12);
      x.fill();
      x.stroke();
      T(x, 'Verifier', 512, 160, k.ink, 14, 'center', 'bold ');
      T(x, `${f(c.confidencePct, 2)}%`, 512, 194, k.ok, 18, 'center', 'bold ');

      // 3 protocol arrows
      if (p > 0.1) arrow(x, 208, 134, 430, 134, k.ac, 2.5);
      if (p > 0.4) arrow(x, 430, 175, 208, 175, k.am, 2.5);
      if (p > 0.7) arrow(x, 208, 216, 430, 216, s.knows ? k.ok : k.no, 2.5);
      T(x, '1. Commit R', 320, 126, k.ac, 11, 'center', 'bold ');
      T(x, `2. Random Challenge (${s.rounds}×)`, 320, 167, k.am, 11, 'center', 'bold ');
      T(x, s.knows ? '3. Proof Verified ✓' : '3. Caught Guessing!', 320, 208, s.knows ? k.ok : k.no, 11, 'center', 'bold ');

      stepTag(x, k, 1, `Rounds k = ${s.rounds}`, 16, 16, k.ac);
      stepTag(x, k, 2, `Certainty = ${f(c.confidencePct, 2)}%`, 16, 44, c.confidencePct >= 99.9 ? k.ok : k.am);
      captionBanner(x, k, s.knows ? 'Honest prover proves knowledge cleanly with 0 bits revealed!' : `After ${s.rounds} challenges, imposter luck drops to ${f(c.cheatProb, 3)}%!`, 312, k.ac);
    },
  },
];
