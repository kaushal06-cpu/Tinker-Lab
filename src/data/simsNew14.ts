import type { SimDef } from '../types/sim';
import { P, T, arrow, captionBanner, f, fm, flow, stepTag } from '../utils/canvasHelpers';
import { G, Q } from '../utils/simLogic';

export const SIMS_NEW_14: SimDef[] = [
  // ================= BIOMEDICAL & NEUROENGINEERING =================
  {
    id: 'ecg_arrhythmia',
    topic: 'Biomedical & Neuroengineering',
    lvl: 'Intermediate',
    name: 'ECG P-QRS-T rhythm & pacemaker timing',
    blurb: 'Read electrical heart waves across chambers—spot healthy sinus beats versus racing tachycardia or slow bradycardia!',
    btn: 'Record ECG strip',
    dur: 3.4,
    snd: { w: 'sine', a: 320, b: 640, d: 1.0 },
    vars: [
      ['bpm', 'Heart rate', 40, 160, 5, 72, 'BPM'],
      ['prMs', 'AV node PR delay', 120, 280, 20, 160, 'ms'],
    ],
    calc: (s) => {
      const rrSec = 60 / s.bpm;
      const status =
        s.bpm < 60
          ? 'Bradycardia (Slow)'
          : s.bpm > 100
          ? 'Tachycardia (Fast)'
          : s.prMs > 200
          ? '1st-Degree AV Block'
          : 'Normal Sinus Rhythm ✓';
      const coLpm = (s.bpm * 70) / 1000;
      return { rrSec, status, coLpm };
    },
    formula: (s, c) => `R-R Interval = 60 / ${s.bpm} = ${f(c.rrSec, 2)} s · Cardiac Output ≈ ${f(c.coLpm, 1)} L/min`,
    main: (c) => ['Beat spacing R-R', c.rrSec, 's'],
    read: (c) => [
      ['Clinical classification', c.status],
      ['Cardiac output (70 mL/beat)', `${f(c.coLpm, 1)} L/min`],
    ],
    idea: (s, c) =>
      `Every heartbeat fires a crisp electrical sequence: the P wave contracts the upper atria, the sharp QRS spike squeezes the ventricles to pump blood, and the T wave resets the muscle. A resting adult beats 60–100 BPM with an AV delay under 200 ms (${c.status}).`,
    goal: G(
      'Tune a healthy resting Normal Sinus Rhythm around 70–80 BPM with normal AV conduction (≤ 180 ms).',
      ['Set Heart rate between 70 and 80 BPM.', 'Set AV node PR delay ≤ 180 ms.', 'Press Record ECG strip.'],
      ['Normal sinus beats have regular R-R spacing of ~0.75–0.86 s and short PR delay.'],
      (s) => s.bpm >= 70 && s.bpm <= 80 && s.prMs <= 180,
      (s, c) => `Status: ${c.status} (${s.bpm} BPM, PR=${s.prMs} ms). Aim for 70–80 BPM and PR ≤ 180 ms.`
    ),
    predict: Q(
      'Which tall, narrow spike on an ECG trace marks the powerful contraction of the lower ventricles?',
      ['The QRS complex', 'The small rounded P wave', 'The flat baseline'],
      0,
      'Ventricles hold the thickest muscle walls, producing the tallest electrical R spike!'
    ),
    quiz: [
      Q('If R-R interval shrinks from 1.00 s down to 0.50 s, what happens to Heart Rate (BPM)?', ['Doubles from 60 BPM to 120 BPM', 'Cuts in half to 30 BPM', 'Stays at 60 BPM'], 0, 'BPM = 60 / R-R(sec).'),
      Q('What does a prolonged PR delay (>200 ms) indicate in the heart’s wiring?', ['Slower electrical conduction across the AV node between atria and ventricles', 'Extra valves', 'Zero blood oxygen'], 0, 'The AV node intentionally pauses signals slightly, but >200 ms flags an AV block.'),
    ],
    draw(x, s, c, k) {
      // Millimeter grid paper
      x.fillStyle = k.sf;
      x.fillRect(28, 70, 584, 198);
      x.strokeStyle = k.gr;
      x.lineWidth = 1;
      for (let gx = 28; gx <= 612; gx += 20) {
        x.beginPath();
        x.moveTo(gx, 70);
        x.lineTo(gx, 268);
        x.stroke();
      }
      for (let gy = 70; gy <= 268; gy += 20) {
        x.beginPath();
        x.moveTo(28, gy);
        x.lineTo(612, gy);
        x.stroke();
      }
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.strokeRect(28, 70, 584, 198);

      const base = 192;
      const periodPx = Math.max(70, Math.min(240, 145 * (60 / s.bpm)));
      const prFrac = (s.prMs - 100) / 1000;
      const progX = k.t0 == null ? 612 : 28 + k.p * 584;

      const waveAt = (px: number) => {
        const u = ((px - 36) % periodPx) / periodPx;
        const g = (c0: number, w: number, h: number) => h * Math.exp(-Math.pow((u - c0) / w, 2));
        const qrsC = 0.25 + prFrac * 0.45;
        return (
          base -
          g(0.14, 0.032, 16) + // P wave
          g(qrsC - 0.028, 0.012, 14) - // Q dip
          g(qrsC, 0.013, 96) + // R tall spike
          g(qrsC + 0.03, 0.014, 22) - // S dip
          g(qrsC + 0.2, 0.055, 24) // T wave
        );
      };

      const col = c.status.includes('Normal') ? k.ok : c.status.includes('AV') ? k.am : k.no;
      x.strokeStyle = col;
      x.lineWidth = 2.6;
      x.beginPath();
      for (let px = 28; px <= progX; px += 2) {
        const py = waveAt(px);
        if (px === 28) x.moveTo(px, py);
        else x.lineTo(px, py);
      }
      x.stroke();

      if (k.t0 != null && k.active) {
        x.fillStyle = col;
        x.beginPath();
        x.arc(progX, waveAt(progX), 4.5, 0, 2 * P);
        x.fill();
      }

      T(x, 'P', 28 + periodPx * 0.16, 162, k.mu, 11, 'center', 'bold ');
      T(x, 'QRS', 28 + periodPx * (0.28 + prFrac * 0.45), 86, col, 11, 'center', 'bold ');
      T(x, 'T', 28 + periodPx * (0.48 + prFrac * 0.45), 152, k.mu, 11, 'center', 'bold ');

      stepTag(x, k, 1, `${s.bpm} BPM · R-R = ${f(c.rrSec, 2)} s`, 16, 16, k.ac);
      stepTag(x, k, 2, c.status, 16, 44, col);
      captionBanner(x, k, `Atria fire P wave → ${s.prMs} ms AV delay → Ventricles pump on QRS → Reset on T!`, 312, col);
    },
  },

  {
    id: 'prosthetic_emg',
    topic: 'Biomedical & Neuroengineering',
    lvl: 'Intermediate',
    name: 'Bionic prosthetic EMG muscle decoder',
    blurb: 'Convert tiny microvolt skin signals into smooth bionic fingers—tune gain & threshold so tremors don’t trigger false grips!',
    btn: 'Flex forearm muscle',
    dur: 3.0,
    snd: { w: 'triangle', a: 280, b: 560, d: 1.0 },
    vars: [
      ['flex', 'Muscle squeeze effort', 10, 100, 5, 55, '%'],
      ['thresh', 'Trigger gate threshold', 20, 80, 5, 35, '%'],
    ],
    calc: (s) => {
      const emgUv = s.flex * 6.5;
      const active = s.flex >= s.thresh;
      const gripN = active ? Math.min(80, (s.flex - s.thresh) * 1.4 + 12) : 0;
      const noiseFloor = 22;
      const falseTriggerRisk = s.thresh <= noiseFloor;
      return { emgUv, active, gripN, falseTriggerRisk };
    },
    formula: (s, c) => `EMG = ${fm(c.emgUv)} µV · Gate = ${s.thresh}% → Bionic Grip = ${f(c.gripN, 1)} N`,
    main: (c) => ['Prosthetic grip force', c.gripN, 'N'],
    read: (c) => [
      ['Surface EMG signal', `${fm(c.emgUv)} µV`],
      ['Hand state', c.active ? 'CLOSED GRIP ✓' : 'OPEN RELAXED'],
    ],
    idea: (s, c) =>
      `Myoelectric prosthetics place tiny skin electrodes over remaining forearm muscles to listen for millivolt nerve bursts. Setting a deadband threshold (${s.thresh}%) filters out resting muscle noise while proportionally scaling grip force (${f(c.gripN, 1)} N) when you squeeze intentionally!`,
    goal: G(
      'Hold an egg gently: trigger a controlled prosthetic grip between 20 N and 35 N without crushing it.',
      ['Keep trigger gate threshold ≥ 30% to ignore noise.', 'Adjust muscle effort so Grip Force lands between 20 and 35 N.', 'Press Flex forearm muscle.'],
      ['Try Threshold = 35% and Effort = 45–50%.'],
      (s, c) => !c.falseTriggerRisk && c.gripN >= 20 && c.gripN <= 35,
      (s, c) => `Grip = ${f(c.gripN, 1)} N. Aim for 20–35 N with threshold > 22% noise floor!`
    ),
    predict: Q(
      'Why do engineers place a minimum EMG activation threshold before closing a bionic hand?',
      ['To prevent slight muscle twitches and electrical skin noise from accidentally grabbing objects', 'To drain the battery faster', 'To disable wrist rotation'],
      0,
      'Noise gating ensures smooth, deliberate bionic control!'
    ),
    quiz: [
      Q('What unit measures the raw voltage picked up by surface EMG electrodes on skin?', ['Microvolts (µV) to millivolts (mV)', 'Kilovolts (kV)', 'Ohms (Ω)'], 0, 'Biological action potentials on skin surface are only 50–1000 µV strong!'),
      Q('Why do modern prosthetics add proportional control instead of just full-power ON/OFF?', ['So users can delicately pick up a grape or firmly lift a heavy mug', 'Because motors only spin one speed', 'To block nerve signals'], 0, 'Proportional EMG maps squeeze amplitude to grip force.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.2 : k.p;
      const closeAmt = c.active ? Math.min(1, p * (c.gripN / 60)) : 0;

      // EMG Signal bar left
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.fillRect(54, 86, 170, 180);
      x.strokeRect(54, 86, 170, 180);
      const barH = (s.flex / 100) * 140;
      x.fillStyle = c.active ? k.ok : k.mu;
      x.fillRect(108, 246 - barH, 62, barH);
      // Threshold line
      const thY = 246 - (s.thresh / 100) * 140;
      x.strokeStyle = k.no;
      x.setLineDash([4, 3]);
      x.beginPath();
      x.moveTo(64, thY);
      x.lineTo(214, thY);
      x.stroke();
      x.setLineDash([]);
      T(x, `Gate ${s.thresh}%`, 139, thY - 6, k.no, 11, 'center', 'bold ');
      T(x, `EMG ${fm(c.emgUv)} µV`, 139, 106, k.ink, 12, 'center', 'bold ');

      // Signal arrow
      arrow(x, 232, 176, 326, 176, c.active ? k.ok : k.mu, 3);

      // Bionic Hand claw right
      x.fillStyle = k.gr;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(334, 152, 86, 52, 8);
      x.fill();
      x.stroke();

      const spread = 52 * (1 - closeAmt * 0.72);
      x.strokeStyle = k.ac;
      x.lineWidth = 8;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(420, 164);
      x.lineTo(482, 178 - spread);
      x.lineTo(522, 178 - spread * 0.45);
      x.stroke();
      x.beginPath();
      x.moveTo(420, 192);
      x.lineTo(482, 178 + spread);
      x.lineTo(522, 178 + spread * 0.45);
      x.stroke();
      x.lineCap = 'butt';

      // Target cup
      x.fillStyle = k.am + '33';
      x.strokeStyle = k.am;
      x.lineWidth = 2;
      x.beginPath();
      x.arc(518, 178, 18, 0, 2 * P);
      x.fill();
      x.stroke();

      stepTag(x, k, 1, `Effort ${s.flex}% vs Gate ${s.thresh}%`, 16, 16, k.ac);
      stepTag(x, k, 2, c.active ? `Grip = ${f(c.gripN, 1)} N` : 'Below gate — Open', 16, 44, c.active ? k.ok : k.mu);
      captionBanner(x, k, c.active ? `EMG signal crossed ${s.thresh}% gate — fingers close smoothly at ${f(c.gripN, 1)} N!` : `Below threshold — electrical muscle noise safely ignored!`, 312, c.active ? k.ok : k.am);
    },
  },

  {
    id: 'mri_spin_echo',
    topic: 'Biomedical & Neuroengineering',
    lvl: 'Advanced',
    name: 'MRI proton precession & tissue contrast',
    blurb: 'Align body water protons inside a Tesla magnet, tip them with RF radio pulses, and read T1/T2 organ contrast!',
    btn: 'Fire 90° RF pulse',
    dur: 3.6,
    snd: { w: 'sine', a: 425, b: 850, d: 1.2 },
    vars: [
      ['b0', 'Main magnet B₀', 0.5, 3.0, 0.5, 1.5, 'T'],
      ['te', 'Echo read time TE', 15, 120, 15, 45, 'ms'],
    ],
    calc: (s) => {
      const larmorMHz = 42.58 * s.b0;
      const graySignal = Math.exp(-s.te / 95) * 100;
      const csfSignal = Math.exp(-s.te / 400) * 100;
      const contrast = Math.abs(csfSignal - graySignal);
      return { larmorMHz, graySignal, csfSignal, contrast };
    },
    formula: (s, c) => `Larmor f = 42.58 × ${s.b0} T = ${f(c.larmorMHz, 1)} MHz · T2 Contrast = ${f(c.contrast, 1)}%`,
    main: (c) => ['Proton Larmor freq', c.larmorMHz, 'MHz'],
    read: (c) => [
      ['Brain tissue signal', `${f(c.graySignal, 0)}%`],
      ['Spinal fluid (CSF) signal', `${f(c.csfSignal, 0)}%`],
    ],
    idea: (s, c) =>
      `Zero X-ray radiation! MRI tunes a safe radio wave to the exact Larmor frequency of hydrogen nuclei in water (${f(c.larmorMHz, 1)} MHz at ${s.b0} T). Waiting an Echo Time TE = ${s.te} ms reveals soft tissues because fluid stays bright longer than dense tissue (${f(c.contrast, 1)}% contrast)!`,
    goal: G(
      'Maximize T2 fluid-to-brain diagnostic contrast (> 35%) using a 3.0 T scanner and delayed echo read.',
      ['Crank Magnet B₀ to 3.0 T for razor-sharp 127.7 MHz resonance.', 'Set Echo Read Time TE ≥ 90 ms.', 'Press Fire 90° RF pulse.'],
      ['Waiting ~90–120 ms lets tissue fade dark while water/CSF stays bright!'],
      (s, c) => s.b0 >= 3.0 && c.contrast >= 35,
      (s, c) => `B₀=${s.b0} T, Contrast=${f(c.contrast, 1)}%. Raise B₀ to 3.0 T and TE ≥ 90 ms!`
    ),
    predict: Q(
      'Why is MRI far safer than CT X-ray scans for imaging a child’s brain repeatedly?',
      ['MRI uses harmless magnetic fields and low-energy radio waves instead of ionizing radiation', 'MRI uses ultrasound waves', 'MRI freezes water'],
      0,
      'Radio photons carry billions of times less energy than X-ray photons!'
    ),
    quiz: [
      Q('How does doubling an MRI magnet from 1.5 T to 3.0 T change the hydrogen Larmor frequency?', ['Doubles it from ~63.9 MHz to ~127.7 MHz', 'Cuts it in half', 'Leaves it unchanged'], 0, 'f = γ B₀ is strictly linear with magnetic field strength.'),
      Q('Which atom inside the human body provides the signal for clinical MRI scans?', ['Hydrogen (protons inside water & fat)', 'Iron in blood only', 'Calcium in bones'], 0, 'Human tissue is ~70% water, giving trillions of spinning hydrogen protons!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0 : k.p;
      // Precessing spin arrow left
      const cx = 148;
      const cy = 172;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.arc(cx, cy, 62, 0, 2 * P);
      x.stroke();
      const tipAng = k.t0 == null ? -P / 2 : -P / 2 + (P / 2) * Math.sin(Math.min(1, p * 2.5) * (P / 2));
      const spinLen = 54;
      const wobble = k.t0 == null ? 0 : Math.cos(k.runClock * s.b0 * 9) * 14 * Math.sin(Math.abs(tipAng + P / 2));
      arrow(x, cx, cy, cx + Math.cos(tipAng) * spinLen + wobble, cy + Math.sin(tipAng) * spinLen, k.ac, 4);
      T(x, `B₀ = ${s.b0} T`, cx, 256, k.ink, 12, 'center', 'bold ');
      T(x, `${f(c.larmorMHz, 1)} MHz`, cx, 274, k.ac, 11, 'center', 'bold ');

      // Animated MRI Brain Phantom Slice on right (shows CSF bright vs Tissue dark at chosen TE!)
      const bx = 446;
      const by = 166;
      x.fillStyle = '#0f172a';
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(298, 76, 296, 192, 12);
      x.fill();
      x.stroke();
      T(x, `MRI Brain Slice (TE = ${s.te} ms)`, bx, 98, '#e2e8f0', 12, 'center', 'bold ');

      // Outer skull & Gray Matter cortex scaled by graySignal
      const grayBright = Math.round(40 + (c.graySignal / 100) * 195);
      x.fillStyle = `rgb(${grayBright},${grayBright},${grayBright})`;
      x.beginPath();
      x.ellipse(bx, by + 6, 78, 56, 0, 0, 2 * P);
      x.fill();
      // Inner CSF fluid ventricles scaled by csfSignal (stays bright!)
      const csfBright = Math.round(60 + (c.csfSignal / 100) * 195);
      x.fillStyle = `rgb(${csfBright},${csfBright},255)`;
      x.beginPath();
      x.ellipse(bx - 16, by + 6, 14, 24, 0.25, 0, 2 * P);
      x.ellipse(bx + 16, by + 6, 14, 24, -0.25, 0, 2 * P);
      x.fill();
      T(x, `CSF: ${f(c.csfSignal, 0)}% · Gray: ${f(c.graySignal, 0)}%`, bx, 250, '#93c5fd', 12, 'center', 'bold ');

      stepTag(x, k, 1, `Larmor = ${f(c.larmorMHz, 1)} MHz`, 16, 16, k.ac);
      stepTag(x, k, 2, `Tissue Contrast = ${f(c.contrast, 1)}%`, 16, 44, k.ok);
      captionBanner(x, k, `At TE=${s.te} ms: CSF fluid stays ${f(c.csfSignal, 0)}% bright while gray matter fades to ${f(c.graySignal, 0)}%!`, 312, k.ac);
    },
  },

  {
    id: 'dialysis_clearance',
    topic: 'Biomedical & Neuroengineering',
    lvl: 'Intermediate',
    name: 'Artificial kidney hemodialysis filter',
    blurb: 'Pump blood opposite clean dialysate fluid across semi-permeable fibers—watch urea toxins diffuse out exponentially!',
    btn: 'Run dialysis session',
    dur: 3.4,
    snd: { w: 'sine', a: 220, b: 400, d: 1.2 },
    vars: [
      ['qb', 'Blood flow rate Q_B', 150, 450, 50, 300, 'mL/min'],
      ['hours', 'Session duration', 1, 5, 0.5, 3.5, 'h'],
    ],
    calc: (s) => {
      const kClear = s.qb * 0.72; // mL/min clearance
      const volMl = 40000; // 40 L body water
      const ktV = (kClear * s.hours * 60) / volMl;
      const pctRemoved = (1 - Math.exp(-ktV)) * 100;
      return { kClear, ktV, pctRemoved };
    },
    formula: (s, c) => `Kt/V = ${f(c.ktV, 2)} → Urea Toxins Cleared = ${f(c.pctRemoved, 1)}%`,
    main: (c) => ['Urea toxin cleared', c.pctRemoved, '%'],
    read: (c) => [
      ['Filter clearance rate', `${fm(c.kClear)} mL/min`],
      ['Clinical Kt/V dose', `${f(c.ktV, 2)} (Target ≥ 1.2)`],
    ],
    idea: (s, c) =>
      `When natural kidneys fail, hollow fiber membranes let tiny urea waste cross into fresh dialysate while keeping large red blood cells and proteins safely inside! Running blood and dialysate in OPPOSITE directions (counter-current) maintains a diffusion gradient all along the tube (${f(c.pctRemoved, 1)}% cleared).`,
    goal: G(
      'Reach the medical clinical safety target Kt/V ≥ 1.20 (≥ 70% urea clearance).',
      ['Set Blood flow rate ≥ 300 mL/min.', 'Run Session duration ≥ 3.5 h.', 'Press Run dialysis session.'],
      ['Higher flow + longer time raises Kt/V cleanly past 1.20!'],
      (s, c) => c.ktV >= 1.2,
      (s, c) => `Kt/V = ${f(c.ktV, 2)}. Boost Blood Flow ≥ 300 mL/min and Duration ≥ 3.5 h!`
    ),
    predict: Q(
      'Why must dialysate flow in the OPPOSITE direction to blood inside an artificial kidney cartridge?',
      ['Counter-current flow keeps fresh toxin-free fluid meeting blood at every centimeter, maximizing diffusion', 'It cools blood down to 0 °C', 'To spin red blood cells backward'],
      0,
      'Parallel flow stops diffusing halfway once concentrations equalize; counter-current keeps clearing!'
    ),
    quiz: [
      Q('Why don’t vital red blood cells leak out through hemodialysis membrane pores?', ['Membrane pores (~2 nm) only fit small wastes like urea and salts while blocking huge cells', 'Magnets hold red cells back', 'Blood cells swim upstream'], 0, 'Semi-permeable size selection protects blood cells and plasma proteins.'),
      Q('Why does toxin removal follow an exponential curve (faster at the start, slower later)?', ['As blood toxin concentration drops, the concentration gradient driving diffusion shrinks', 'The machine slows down', 'Pores clog every minute'], 0, 'Fick’s law: diffusion rate scales directly with concentration difference!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0 : k.p;
      // Counter-current hollow fiber cartridge
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(74, 96, 260, 148, 12);
      x.fill();
      x.stroke();

      // Semi-permeable membrane middle line
      x.strokeStyle = k.ac;
      x.setLineDash([6, 4]);
      x.beginPath();
      x.moveTo(74, 170);
      x.lineTo(334, 170);
      x.stroke();
      x.setLineDash([]);

      // Blood top lane -> right
      x.fillStyle = k.no + '1F';
      x.fillRect(76, 98, 256, 70);
      T(x, `Blood → (${s.qb} mL/min)`, 204, 118, k.no, 11.5, 'center', 'bold ');
      if (k.t0 != null) {
        flow(x, k.runClock * (s.qb / 300), [[86, 142], [322, 142]], 0.55, k.no, 8, 1);
      }

      // Dialysate bottom lane <- left
      x.fillStyle = k.ac + '1A';
      x.fillRect(76, 172, 256, 70);
      T(x, `← Fresh Dialysate`, 204, 228, k.ac, 11.5, 'center', 'bold ');
      if (k.t0 != null) {
        flow(x, k.runClock * 0.9, [[322, 198], [86, 198]], 0.5, k.ac, 8, 1);
      }

      // Clean Blood Collection Flask & Kt/V Clinical Gauge on right
      const cleanFrac = Math.min(1, (c.pctRemoved / 100) * (k.t0 == null ? 1 : p));
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(368, 86, 226, 172, 12);
      x.fill();
      x.stroke();
      T(x, 'Cleared Blood Reservoir', 481, 110, k.ink, 12.5, 'center', 'bold ');

      // Flask shifts from cloudy amber-brown to healthy bright crimson as toxins clear
      x.fillStyle = k.gr;
      x.fillRect(442, 124, 78, 92);
      const rCol = Math.round(160 + cleanFrac * 70);
      const gCol = Math.round(115 - cleanFrac * 75);
      x.fillStyle = `rgb(${rCol},${gCol},48)`;
      x.fillRect(442, 216 - 92 * Math.max(0.18, cleanFrac), 78, 92 * Math.max(0.18, cleanFrac));
      x.strokeStyle = k.ink;
      x.strokeRect(442, 124, 78, 92);
      T(x, `${f(cleanFrac * 100, 1)}% Toxins Cleared`, 481, 240, c.ktV >= 1.2 ? k.ok : k.am, 12.5, 'center', 'bold ');

      stepTag(x, k, 1, `Clearance = ${fm(c.kClear)} mL/min`, 16, 16, k.no);
      stepTag(x, k, 2, `Kt/V = ${f(c.ktV, 2)} (${f(c.pctRemoved, 1)}% cleared)`, 16, 44, c.ktV >= 1.2 ? k.ok : k.am);
      captionBanner(x, k, `Counter-current diffusion across semi-permeable fibers clears ${f(c.pctRemoved, 1)}% urea toxins!`, 312, c.ktV >= 1.2 ? k.ok : k.ac);
    },
  },

  {
    id: 'pacemaker_rc',
    topic: 'Biomedical & Neuroengineering',
    lvl: 'Intermediate',
    name: 'Demand cardiac pacemaker RC circuit',
    blurb: 'Use a resistor-capacitor timer to sense missing heartbeats and deliver a safe life-saving pulse only when needed!',
    btn: 'Test pacemaker',
    dur: 3.2,
    snd: { w: 'sine', a: 540, b: 540, d: 0.7 },
    vars: [
      ['rMohm', 'Timing resistor R', 0.5, 2.0, 0.1, 1.0, 'MΩ'],
      ['natBpm', 'Patient natural pulse', 35, 90, 5, 48, 'BPM'],
    ],
    calc: (s) => {
      const capUf = 1.0; // 1 uF
      const pacePeriod = s.rMohm * capUf; // seconds ~ RC
      const paceBpm = 60 / pacePeriod;
      const pacingActive = s.natBpm < paceBpm;
      return { pacePeriod, paceBpm, pacingActive };
    },
    formula: (s, c) => `Pacemaker Rate = 60 / (${s.rMohm} s) = ${f(c.paceBpm, 0)} BPM vs Natural ${s.natBpm} BPM`,
    main: (c) => ['Minimum safety rate', c.paceBpm, 'BPM'],
    read: (c) => [
      ['RC escape interval', `${f(c.pacePeriod, 2)} s`],
      ['Demand action', c.pacingActive ? 'PACING ACTIVE ⚡' : 'Standby (natural heart leads ✓)'],
    ],
    idea: (s, c) =>
      `An implanted demand pacemaker uses an RC charging timer (τ = R × C = ${f(c.pacePeriod, 2)} s). Each natural beat resets the capacitor to zero. If the heart pauses longer than ${f(c.pacePeriod, 2)} s (${f(c.paceBpm, 0)} BPM floor), the circuit fires a tiny electric jolt to trigger a beat!`,
    goal: G(
      'Protect a patient whose natural pulse dropped to 45 BPM by keeping a 60 BPM safety floor.',
      ['Set Timing Resistor R = 1.0 MΩ (60 BPM minimum floor).', 'Check patient natural pulse ≤ 50 BPM.', 'Press Test pacemaker.'],
      ['At R = 1.0 MΩ, 60 / 1.0 = 60 BPM pacemaker threshold!'],
      (s, c) => Math.abs(c.paceBpm - 60) <= 5 && c.pacingActive,
      (s, c) => `Pace floor=${f(c.paceBpm, 0)} BPM, Active=${c.pacingActive}. Set R=1.0 MΩ and natural BPM < 60!`
    ),
    predict: Q(
      'What does a "demand" pacemaker do when the patient’s own heart beats naturally at a healthy 75 BPM (above its 60 BPM floor)?',
      ['Each natural beat resets the RC capacitor before it fires, saving battery and letting the heart lead', 'It shocks twice as fast', 'It shuts off permanently'],
      0,
      'Smart demand sensing saves years of implant battery life!'
    ),
    quiz: [
      Q('In a simple RC pacemaker timer τ = R·C, what happens if R increases from 1.0 MΩ to 1.5 MΩ?', ['Charging slows down, lengthening the escape interval from 1.0 s to 1.5 s (40 BPM)', 'Pacemaker races faster', 'Voltage doubles'], 0, 'Larger R limits current into the capacitor, stretching the time delay.'),
      Q('Why are modern pacemakers sealed inside titanium cases with lithium-iodide batteries?', ['Biocompatibility & 10-year ultra-low leakage longevity inside the body', 'Titanium is magnetic', 'To glow on X-rays'], 0, 'Titanium prevents tissue corrosion and rejects interference.'),
    ],
    draw(x, s, c, k) {
      const tNow = k.t0 == null ? 0.5 : k.runClock;
      const natInt = 60 / s.natBpm;
      const effInt = c.pacingActive ? c.pacePeriod : natInt;
      const cyclePos = (tNow % effInt) / effInt;
      const firingNow = c.pacingActive && cyclePos > 0.85;
      const heartPulse = Math.exp(-Math.pow((cyclePos - 0.12) / 0.1, 2));

      // Titanium Pacemaker Generator Canister on left
      x.fillStyle = '#e2e8f0';
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.roundRect(68, 98, 160, 152, 24);
      x.fill();
      x.stroke();
      T(x, 'Titanium Pacemaker', 148, 124, k.ink, 12, 'center', 'bold ');
      T(x, `R = ${s.rMohm} MΩ · 1 µF`, 148, 144, k.mu, 11, 'center', 'bold ');

      // RC Capacitor Voltage Tank inside pacemaker
      const capFill = Math.min(1, (tNow % effInt) / c.pacePeriod);
      x.fillStyle = k.gr;
      x.fillRect(102, 160, 92, 62);
      x.fillStyle = c.pacingActive ? k.am : k.ok;
      x.fillRect(102, 222 - 62 * capFill, 92, 62 * capFill);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(102, 160, 92, 62);
      T(x, `${f(capFill * 4.5, 1)} / 4.5 V`, 148, 238, k.ink, 11, 'center', 'bold ');

      // Pacing lead wire to heart
      x.strokeStyle = firingNow ? k.am : k.ink;
      x.lineWidth = firingNow ? 5 : 3;
      x.beginPath();
      x.moveTo(228, 174);
      x.bezierCurveTo(286, 174, 304, 150, 366, 172);
      x.stroke();
      if (firingNow) {
        T(x, '⚡ PULSE!', 296, 150, k.am, 14, 'center', 'bold ');
      }

      // Pulsing Heart Muscle Chamber on right
      const hScale = 1 + heartPulse * 0.14;
      x.save();
      x.translate(454, 174);
      x.scale(hScale, hScale);
      x.fillStyle = k.no;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(0, 44);
      x.bezierCurveTo(-62, 10, -56, -46, 0, -18);
      x.bezierCurveTo(56, -46, 62, 10, 0, 44);
      x.fill();
      x.stroke();
      x.restore();
      T(x, `Heart: ${f(c.pacingActive ? c.paceBpm : s.natBpm, 0)} BPM`, 454, 250, c.pacingActive ? k.am : k.ok, 14, 'center', 'bold ');

      stepTag(x, k, 1, `Safety Floor = ${f(c.paceBpm, 0)} BPM`, 16, 16, k.ac);
      stepTag(x, k, 2, c.pacingActive ? 'Firing backup pulses ⚡' : 'Standby — Natural pulse faster', 16, 44, c.pacingActive ? k.am : k.ok);
      captionBanner(x, k, c.pacingActive ? `Natural heart (${s.natBpm} BPM) lagged — RC timer sparks heart every ${f(c.pacePeriod, 2)} s!` : `Natural heart (${s.natBpm} BPM) resets RC capacitor early before threshold!`, 312, c.pacingActive ? k.am : k.ok);
    },
  },

  {
    id: 'pulse_oximeter',
    topic: 'Biomedical & Neuroengineering',
    lvl: 'Intermediate',
    name: 'Pulse oximeter SpO₂ Beer-Lambert sensor',
    blurb: 'Shine red (660 nm) and infrared (940 nm) LEDs through a fingertip—calculate blood oxygen % from light absorption!',
    btn: 'Measure finger SpO₂',
    dur: 2.8,
    snd: { w: 'sine', a: 480, b: 720, d: 0.9 },
    vars: [
      ['spo2', 'True arterial oxygen SpO₂', 75, 100, 1, 98, '%'],
      ['thick', 'Finger thickness', 8, 20, 2, 12, 'mm'],
    ],
    calc: (s) => {
      const oxyFrac = s.spo2 / 100;
      // Red (660nm) absorbed strongly by deoxy-Hb; IR (940nm) absorbed more by oxy-Hb
      const redTrans = Math.exp(-0.08 * (1.2 - oxyFrac) * s.thick) * 100;
      const irTrans = Math.exp(-0.05 * (0.6 + 0.5 * oxyFrac) * s.thick) * 100;
      const status = s.spo2 >= 95 ? 'Normal Healthy Oxygen ✓' : s.spo2 >= 90 ? 'Mild Hypoxia — Watch' : 'LOW OXYGEN ALERT!';
      return { redTrans, irTrans, status };
    },
    formula: (s, c) => `Red 660nm = ${f(c.redTrans, 1)}% · IR 940nm = ${f(c.irTrans, 1)}% → SpO₂ = ${s.spo2}%`,
    main: (c) => ['Red 660 nm transmitted', c.redTrans, '%'],
    read: (c) => [
      ['IR 940 nm transmitted', `${f(c.irTrans, 1)}%`],
      ['Oxygen assessment', c.status],
    ],
    idea: (s, c) =>
      `Why do bright-red oxygenated hemoglobin and darker-purple deoxygenated hemoglobin read differently? Red light (660 nm) passes cleanly through O₂-rich blood (${f(c.redTrans, 1)}%), while Infrared (940 nm) acts as a baseline reference (${f(c.irTrans, 1)}%). Comparing their pulsing ratio yields SpO₂ without drawing a single drop of blood!`,
    goal: G(
      'Measure a healthy resting SpO₂ ≥ 97% through a standard 12 mm fingertip.',
      ['Set True Arterial SpO₂ ≥ 97%.', 'Set Finger Thickness = 12 mm.', 'Press Measure finger SpO₂.'],
      ['Healthy oxygen lets plenty of 660 nm red light reach the photodiode!'],
      (s) => s.spo2 >= 97 && s.thick <= 14,
      (s) => `SpO₂=${s.spo2}%. Raise SpO₂ ≥ 97% and keep finger thickness ≤ 14 mm!`
    ),
    predict: Q(
      'Why does a pulse oximeter clip need TWO different LED wavelengths (660 nm Red + 940 nm Infrared)?',
      ['To compare oxygenated vs deoxygenated hemoglobin absorption independently of finger thickness', 'One LED is a flashlight', 'Infrared warms the finger'],
      0,
      'Taking the Red/IR ratio cancels out skin tone and finger thickness!'
    ),
    quiz: [
      Q('How does a pulse oximeter separate pulsing arterial blood from static skin, bone, and veins?', ['It measures only the AC rhythmic pulse ripple synchronized with your heartbeat', 'It squeezes the blood out', 'It freezes the vein'], 0, 'Only arterial blood surges with each heartbeat!'),
      Q('Why does bright red blood carry more oxygen than dark bluish venous blood?', ['Oxygen binding alters iron-heme ring geometry, letting 660 nm red light reflect & transmit strongly', 'Nitrogen turns it blue', 'Veins have black walls'], 0, 'Beer-Lambert absorption spectrum shifts dramatically upon O₂ binding.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      // Top LEDs -> Finger cross section -> Bottom Photodiode
      x.fillStyle = k.no;
      x.fillRect(140, 74, 48, 22);
      T(x, '660nm RED', 164, 66, k.no, 11, 'center', 'bold ');
      x.fillStyle = k.mu;
      x.fillRect(280, 74, 48, 22);
      T(x, '940nm IR', 304, 66, k.mu, 11, 'center', 'bold ');

      // Finger cross-section
      const fh = 42 + s.thick * 3;
      const fy = 170 - fh / 2;
      x.fillStyle = '#fca5a544';
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(100, fy, 270, fh, 18);
      x.fill();
      x.stroke();
      T(x, `Finger (${s.thick} mm · SpO₂ ${s.spo2}%)`, 235, 174, k.ink, 12, 'center', 'bold ');

      // Beams passing down + pulsing photon packets
      x.strokeStyle = k.no;
      x.lineWidth = Math.max(2, (c.redTrans / 100) * 10);
      x.globalAlpha = 0.75 * p;
      x.beginPath();
      x.moveTo(164, 96);
      x.lineTo(164, 252);
      x.stroke();

      x.strokeStyle = k.ac;
      x.lineWidth = Math.max(2, (c.irTrans / 100) * 10);
      x.beginPath();
      x.moveTo(304, 96);
      x.lineTo(304, 252);
      x.stroke();
      x.globalAlpha = 1;

      if (k.t0 != null) {
        flow(x, k.runClock, [[164, 96], [164, 252]], 0.28, k.no, 3, 1);
        flow(x, k.runClock, [[304, 96], [304, 252]], 0.28, k.ac, 3, 1);
        // Live PPG heartbeat pulse wave below finger
        x.strokeStyle = k.ok;
        x.lineWidth = 2.5;
        x.beginPath();
        for (let i = 0; i <= 40; i++) {
          const px = 110 + i * 6.2;
          const ph = i * 0.35 - k.runClock * 6;
          const py = 276 - Math.max(0, Math.sin(ph)) * Math.sin(ph * 0.5) * 16;
          if (i === 0) x.moveTo(px, py);
          else x.lineTo(px, py);
        }
        x.stroke();
      }

      // Monitor card right
      x.fillStyle = k.sf;
      x.strokeStyle = s.spo2 >= 95 ? k.ok : k.no;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(420, 98, 172, 144, 10);
      x.fill();
      x.stroke();
      T(x, 'SpO₂', 506, 126, k.mu, 12, 'center', 'bold ');
      T(x, `${s.spo2}%`, 506, 178, s.spo2 >= 95 ? k.ok : k.no, 36, 'center', 'bold ');
      T(x, `R=${f(c.redTrans, 0)}% / IR=${f(c.irTrans, 0)}%`, 506, 214, k.ink, 11, 'center', 'bold ');

      stepTag(x, k, 1, `Red 660nm = ${f(c.redTrans, 1)}%`, 16, 16, k.no);
      stepTag(x, k, 2, c.status, 16, 44, s.spo2 >= 95 ? k.ok : k.no);
      captionBanner(x, k, `Comparing Red vs Infrared transmission measures arterial blood oxygen non-invasively!`, 312, k.ac);
    },
  },

  // ================= NUCLEAR & PARTICLE PHYSICS =================
  {
    id: 'fission_chain',
    topic: 'Nuclear & Particle Physics',
    lvl: 'Intermediate',
    name: 'Nuclear fission & chain reaction k_eff',
    blurb: 'Insert boron control rods into a uranium core—steer k_eff strictly to 1.00 for steady clean electricity without runaway!',
    btn: 'Release trigger neutron',
    dur: 3.4,
    snd: { w: 'triangle', a: 260, b: 580, d: 1.2 },
    vars: [
      ['enrich', 'U-235 enrichment', 2, 12, 1, 5, '%'],
      ['rods', 'Boron control rod insertion', 0, 100, 5, 45, '%'],
    ],
    calc: (s) => {
      // k_eff ~ 0.65 + enrich*0.09 - rods*0.007
      const kEff = Math.max(0.2, 0.72 + s.enrich * 0.085 - s.rods * 0.0068);
      const state = kEff < 0.96 ? 'Subcritical (Fades out)' : kEff <= 1.06 ? 'CRITICAL STEADY POWER ✓' : 'SUPERCRITICAL RUNAWAY!';
      const mw = kEff < 0.96 ? 120 * kEff : kEff <= 1.06 ? 1000 : 1000 * Math.pow(kEff, 5);
      return { kEff, state, mw };
    },
    formula: (s, c) => `Multiplication factor k_eff = ${f(c.kEff, 2)} → Core Output = ${fm(c.mw)} MW (${c.state})`,
    main: (c) => ['Neutron factor k_eff', c.kEff, ''],
    read: (c) => [
      ['Reaction state', c.state],
      ['Thermal power', `${fm(c.mw)} MW`],
    ],
    idea: (s, c) =>
      `Each U-235 split releases 2–3 fast neutrons. Boron control rods swallow spare neutrons so that on average EXACTLY ONE neutron triggers the next fission (k_eff = 1.00). Below 1.00 the fire dies out; above 1.05 power multiplies exponentially!`,
    goal: G(
      'Stabilize a steady 1,000 MW Critical Reactor (0.96 ≤ k_eff ≤ 1.06) without runaway.',
      ['Pick safe reactor-grade enrichment (4%–6%).', 'Slide Boron Control Rods until k_eff reads 0.96–1.06.', 'Press Release trigger neutron.'],
      ['At 5% enrichment, 20–25% boron rod depth locks k_eff right at ~1.00!'],
      (s, c) => c.kEff >= 0.96 && c.kEff <= 1.06,
      (s, c) => `k_eff = ${f(c.kEff, 2)} (${c.state}). Balance enrichment & boron rods to hit 0.96..1.06!`
    ),
    predict: Q(
      'What is the job of movable Boron or Cadmium control rods inside a nuclear power plant core?',
      ['Absorb extra neutrons to keep multiplication factor k_eff locked cleanly at 1.00', 'Generate electricity directly', 'Freeze water'],
      0,
      'Boron-10 has a huge appetite for capturing thermal neutrons!'
    ),
    quiz: [
      Q('Why can’t a 3–5% enriched civilian power reactor explode like a nuclear weapon (which uses >90% enrichment)?', ['95% U-238 absorbs stray neutrons and prevents the ultra-fast supercritical assembly needed', 'Civilian fuel has zero energy', 'Water blocks magnets'], 0, 'Physics prevents reactor fuel from achieving bomb-grade prompt supercriticality.'),
      Q('What does k_eff = 1.00 mean for a reactor’s neutron population?', ['Every generation of neutrons creates the exact same number in the next generation (steady power)', 'Zero fissions occur', 'Power doubles every millisecond'], 0, 'Steady critical balance means constant heat and electricity output.'),
    ],
    draw(x, s, c, k) {
      // Reactor vessel
      x.fillStyle = k.sf;
      x.strokeStyle = c.kEff > 1.06 ? k.no : k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.roundRect(76, 86, 280, 190, 14);
      x.fill();
      x.stroke();

      // Fuel pins & Boron control rods dipping from top
      for (let i = 0; i < 4; i++) {
        const fx = 112 + i * 62;
        x.fillStyle = k.ac + '55';
        x.fillRect(fx, 114, 16, 144);
        // Boron rod right beside each pin
        const rodH = (s.rods / 100) * 144;
        x.fillStyle = k.ink;
        x.fillRect(fx + 22, 86, 10, rodH);
      }

      // Live Neutrons multiplying inside core + Steam Turbine Power Meter on right
      const nCount = Math.min(28, Math.max(2, Math.round(4 * Math.pow(c.kEff, 3))));
      const nAnim = k.t0 == null ? 0 : k.runClock * 85;
      for (let i = 0; i < nCount; i++) {
        const nx = 92 + ((i * 61 + nAnim) % 248);
        const ny = 104 + ((i * 43 + nAnim * 0.7) % 156);
        x.fillStyle = c.kEff > 1.06 ? k.no : k.am;
        x.beginPath();
        x.arc(nx, ny, 4, 0, 2 * P);
        x.fill();
      }

      // Steam Turbine Generator Box on right
      x.fillStyle = k.sf;
      x.strokeStyle = c.kEff > 1.06 ? k.no : c.kEff < 0.96 ? k.am : k.ok;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(386, 86, 208, 190, 12);
      x.fill();
      x.stroke();
      T(x, 'Steam Turbine Output', 490, 114, k.ink, 13, 'center', 'bold ');

      const spin = k.t0 == null ? 0 : k.runClock * Math.min(18, 2 + c.mw / 220);
      for (let i = 0; i < 6; i++) {
        const a = spin + (i * P) / 3;
        x.strokeStyle = k.ac;
        x.lineWidth = 4;
        x.beginPath();
        x.moveTo(490, 174);
        x.lineTo(490 + Math.cos(a) * 34, 174 + Math.sin(a) * 34);
        x.stroke();
      }
      x.fillStyle = k.ink;
      x.beginPath();
      x.arc(490, 174, 7, 0, 2 * P);
      x.fill();
      T(x, `${fm(c.mw)} MW`, 490, 236, c.kEff > 1.06 ? k.no : k.ok, 18, 'center', 'bold ');
      T(x, `${nCount} active neutrons`, 490, 258, k.mu, 11.5, 'center', 'bold ');

      stepTag(x, k, 1, `k_eff = ${f(c.kEff, 2)} · Rods ${s.rods}%`, 16, 16, k.ac);
      stepTag(x, k, 2, c.state, 16, 44, c.kEff > 1.06 ? k.no : c.kEff < 0.96 ? k.am : k.ok);
      captionBanner(x, k, `Boron rods swallow excess neutrons so each fission triggers ~${f(c.kEff, 2)} new fissions!`, 312, c.kEff > 1.06 ? k.no : k.ok);
    },
  },

  {
    id: 'fusion_tokamak',
    topic: 'Nuclear & Particle Physics',
    lvl: 'Advanced',
    name: 'Fusion tokamak & Lawson triple product',
    blurb: 'Heat Deuterium-Tritium plasma to 150 million Kelvin inside magnetic coils—ignite star power past the Lawson ignition limit!',
    btn: 'Confine & ignite plasma',
    dur: 3.4,
    snd: { w: 'sine', a: 180, b: 720, d: 1.4 },
    vars: [
      ['tempMK', 'Plasma temperature', 20, 200, 10, 110, 'M K'],
      ['magT', 'Magnetic confinement B', 2, 12, 1, 6, 'T'],
    ],
    calc: (s) => {
      // Triple product n * T * tau scales strongly with B^2 and T up to ~150 MK
      const tauSec = 0.15 * Math.pow(s.magT / 4, 2);
      const qGain = Math.min(25, (s.tempMK / 150) * Math.pow(s.magT / 5, 2) * 3.8);
      const ignited = qGain >= 10;
      const breakeven = qGain >= 1;
      return { tauSec, qGain, ignited, breakeven };
    },
    formula: (s, c) => `Confinement τ = ${f(c.tauSec, 2)} s · Fusion Energy Gain Q = ${f(c.qGain, 1)}× (${c.ignited ? 'IGNITION ✓' : c.breakeven ? 'Net Gain Q>1' : 'Lossy'})`,
    main: (c) => ['Fusion gain Q', c.qGain, '×'],
    read: (c) => [
      ['Magnetic confinement time τ', `${f(c.tauSec, 2)} s`],
      ['Reactor regime', c.ignited ? 'Self-Sustaining Burning Plasma ✓' : c.breakeven ? 'Net Power Gain (Q > 1)' : 'Heating > Fusion'],
    ],
    idea: (s, c) =>
      `Fusing hydrogen nuclei releases 4× more energy per gram than fission with zero long-lived meltdowns! Because positively charged nuclei repel violently, you need scorching temperature (${s.tempMK}M K) AND powerful superconducting magnets (${s.magT} T) to cross Lawson’s triple product for net gain Q = ${f(c.qGain, 1)}×!`,
    goal: G(
      'Cross Q ≥ 10 Burning Plasma Ignition like ITER using super-strong superconducting coils.',
      ['Raise Plasma Temperature ≥ 140 Million K.', 'Boost Magnetic Field B ≥ 9 T.', 'Press Confine & ignite plasma.'],
      ['Confinement time scales with B², exploding Q past 10!'],
      (s, c) => c.qGain >= 10,
      (s, c) => `Current Q = ${f(c.qGain, 1)}×. Raise T ≥ 140 M K and Magnetic Field B ≥ 9 T!`
    ),
    predict: Q(
      'Why does a fusion reactor require 150 MILLION Kelvin (10× hotter than the Sun’s core)?',
      ['To give nuclei enough kinetic speed to smash past Coulomb electrical repulsion and fuse', 'To melt steel magnets', 'Because the Sun is empty'],
      0,
      'Without the Sun’s immense gravity, Earth tokamaks compensate with 10× higher temperature!'
    ),
    quiz: [
      Q('What holds 150-million-Kelvin plasma away from melting the tokamak metal walls?', ['Intense donut-shaped (toroidal) magnetic fields trapping charged plasma ions', 'Thick ice blankets', 'Vacuum suction only'], 0, 'Lorentz force spirals charged ions tightly around magnetic field lines!'),
      Q('What does Q = 10 mean in fusion research?', ['The plasma outputs 10× more fusion thermal power than the heating power pumped in', 'Only 10% efficiency', '10 seconds run time'], 0, 'Q = 1 is scientific breakeven; Q ≥ 10 achieves burning plasma!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.3 : k.p;
      // Torus top-down donut
      const cx = 200;
      const cy = 172;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.arc(cx, cy, 108, 0, 2 * P);
      x.stroke();
      x.beginPath();
      x.arc(cx, cy, 44, 0, 2 * P);
      x.stroke();

      // Glowing plasma ring
      x.strokeStyle = c.ignited ? k.no : c.breakeven ? k.am : k.ac;
      x.lineWidth = 26;
      x.globalAlpha = 0.25 + 0.55 * p;
      x.beginPath();
      x.arc(cx, cy, 76, 0, 2 * P);
      x.stroke();
      x.globalAlpha = 1;

      // Orbiting fusion ions
      const rot = k.t0 == null ? 0 : k.runClock * (2 + s.tempMK / 60);
      for (let i = 0; i < 12; i++) {
        const a = rot + (i / 12) * 2 * P;
        x.fillStyle = c.ignited ? k.no : k.am;
        x.beginPath();
        x.arc(cx + Math.cos(a) * 76, cy + Math.sin(a) * 76, 4.5, 0, 2 * P);
        x.fill();
      }

      // Magnetic D-coils around ring
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 2 * P;
        x.strokeStyle = k.ac;
        x.lineWidth = 3;
        x.beginPath();
        x.moveTo(cx + Math.cos(a) * 40, cy + Math.sin(a) * 40);
        x.lineTo(cx + Math.cos(a) * 114, cy + Math.sin(a) * 114);
        x.stroke();
      }

      // Q-Gain gauge right
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(354, 90, 240, 168, 12);
      x.fill();
      x.stroke();
      T(x, 'Lawson Energy Gain', 474, 118, k.mu, 12, 'center', 'bold ');
      T(x, `Q = ${f(c.qGain, 1)}×`, 474, 174, c.ignited ? k.ok : c.breakeven ? k.am : k.no, 34, 'center', 'bold ');
      T(x, c.ignited ? 'IGNITION BURN ✓' : 'Target Q ≥ 10', 474, 218, k.ink, 12, 'center', 'bold ');

      stepTag(x, k, 1, `T = ${s.tempMK}M K · B = ${s.magT} T`, 16, 16, k.ac);
      stepTag(x, k, 2, `Gain Q = ${f(c.qGain, 1)}×`, 16, 44, c.ignited ? k.ok : k.am);
      captionBanner(x, k, c.ignited ? `Star ignition achieved! Strong ${s.magT} T coils trap ${s.tempMK}M K plasma at Q=${f(c.qGain, 1)}×!` : `Increase temperature & magnet strength B to cross Q ≥ 10 burning plasma!`, 312, c.ignited ? k.ok : k.ac);
    },
  },

  {
    id: 'cyclotron_spiral',
    topic: 'Nuclear & Particle Physics',
    lvl: 'Intermediate',
    name: 'Cyclotron particle accelerator spiral',
    blurb: 'Boost protons across twin hollow D-chambers—watch magnetic bending spiral them outward to relativistic MeV energy!',
    btn: 'Accelerate proton',
    dur: 3.4,
    snd: { w: 'sine', a: 300, b: 960, d: 1.2 },
    vars: [
      ['magT', 'Cyclotron magnet B', 0.5, 2.5, 0.25, 1.5, 'T'],
      ['kvGap', 'Gap kick voltage', 20, 100, 10, 50, 'kV'],
    ],
    calc: (s) => {
      // Cyclotron frequency f = qB / (2 pi m) ≈ 15.25 MHz per Tesla for protons
      const freqMHz = 15.25 * s.magT;
      const rExit = 0.45; // meters
      // E_max = (q^2 B^2 R^2)/(2 m) -> ~ 9.65 MeV * B^2 * (R/0.45)^2
      const energyMeV = 9.7 * s.magT * s.magT;
      const turns = Math.round((energyMeV * 1000) / (2 * s.kvGap));
      return { freqMHz, energyMeV, turns };
    },
    formula: (s, c) => `Cyclotron f = ${f(c.freqMHz, 1)} MHz · Exit Energy = ${f(c.energyMeV, 1)} MeV (${c.turns} turns)`,
    main: (c) => ['Exit beam energy', c.energyMeV, 'MeV'],
    read: (c) => [
      ['RF resonance freq', `${f(c.freqMHz, 1)} MHz`],
      ['Turns to exit radius', `${c.turns} half-turns`],
    ],
    idea: (s, c) =>
      `Ernest Lawrence realized a magical timing symmetry: faster protons trace wider circles in a magnetic field, so EVERY revolution takes the EXACT same time (${f(c.freqMHz, 1)} MHz)! Switching electric voltage across the gap in lockstep kicks the proton outward to ${f(c.energyMeV, 1)} MeV!`,
    goal: G(
      'Accelerate medical isotope protons past 38 MeV in under 250 voltage kicks.',
      ['Crank Cyclotron Magnet B ≥ 2.0 T (energy scales as B²!).', 'Raise Gap Kick Voltage ≥ 80 kV to reach exit in fewer turns.', 'Press Accelerate proton.'],
      ['Energy scales quadratically with magnetic field B!'],
      (s, c) => c.energyMeV >= 38 && c.turns <= 250,
      (s, c) => `Energy=${f(c.energyMeV, 1)} MeV, Turns=${c.turns}. Boost B ≥ 2.0 T and Kick ≥ 80 kV!`
    ),
    predict: Q(
      'Why doesn’t a higher-speed proton in a classical cyclotron fall behind the constant-frequency AC oscillator?',
      ['Wider orbital radius cancels higher speed, keeping revolution time constant (f = qB/2πm)', 'Protons teleport across the gap', 'Gravity pulls them back'],
      0,
      'That constant cyclotron frequency earned Ernest Lawrence the 1939 Nobel Prize!'
    ),
    quiz: [
      Q('How does doubling magnetic field B (at fixed exit radius) change maximum cyclotron energy?', ['Quadruples energy (4×, since E ∝ B²)', 'Doubles energy', 'Cuts energy in half'], 0, 'Stronger magnets bend faster beams within the same compact radius!'),
      Q('What real-world hospitals rely on compact cyclotrons daily?', ['Producing short-lived medical tracers for PET cancer scans and proton-beam therapy', 'Washing linens', 'Cooling MRI coils'], 0, 'Radioisotopes like F-18 decay in ~110 minutes so hospitals run cyclotrons right on site!'),
    ],
    draw(x, s, c, k) {
      const cx = 310;
      const cy = 172;
      // Twin D-electrodes
      x.fillStyle = k.ac + '1E';
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.arc(cx - 8, cy, 114, P / 2, (3 * P) / 2);
      x.closePath();
      x.fill();
      x.stroke();
      x.beginPath();
      x.arc(cx + 8, cy, 114, -P / 2, P / 2);
      x.closePath();
      x.fill();
      x.stroke();

      // Outward spiral path
      const prog = k.t0 == null ? 0.15 : k.p;
      const maxAng = prog * 6 * 2 * P;
      x.strokeStyle = k.no;
      x.lineWidth = 2.2;
      x.beginPath();
      for (let a = 0; a <= maxAng; a += 0.12) {
        const r = 10 + (a / (6 * 2 * P)) * 96;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (a === 0) x.moveTo(px, py);
        else x.lineTo(px, py);
      }
      x.stroke();

      const curR = 10 + prog * 96;
      const tipX = cx + Math.cos(maxAng) * curR;
      const tipY = cy + Math.sin(maxAng) * curR;
      x.fillStyle = k.am;
      x.beginPath();
      x.arc(tipX, tipY, 5.5, 0, 2 * P);
      x.fill();

      stepTag(x, k, 1, `RF = ${f(c.freqMHz, 1)} MHz`, 16, 16, k.ac);
      stepTag(x, k, 2, `Exit = ${f(c.energyMeV, 1)} MeV (${c.turns} turns)`, 16, 44, k.no);
      captionBanner(x, k, `Each gap crossing adds ${s.kvGap} kV — protons spiral outward to ${f(c.energyMeV, 1)} MeV!`, 312, k.ac);
    },
  },

  {
    id: 'geiger_shielding',
    topic: 'Nuclear & Particle Physics',
    lvl: 'Beginner',
    name: 'Radiation penetration & shielding layers',
    blurb: 'Test Alpha, Beta, and Gamma rays against paper, aluminum, and thick lead walls—measure exponential intensity drop!',
    btn: 'Emit radiation beam',
    dur: 2.8,
    snd: { w: 'square', a: 620, b: 300, d: 0.9 },
    vars: [
      ['rtype', 'Ray (1=Alpha, 2=Beta, 3=Gamma)', 1, 3, 1, 3, ''],
      ['leadMm', 'Lead shield thickness', 0, 60, 5, 25, 'mm'],
    ],
    calc: (s) => {
      const names = ['', 'Alpha (He²⁺)', 'Beta (e⁻)', 'Gamma (γ photon)'];
      const name = names[s.rtype] || 'Gamma';
      // Alpha stopped by 0mm (paper), Beta stopped by >4mm Al/Pb, Gamma HVL ~ 12 mm lead
      let pctThrough = 100;
      if (s.rtype === 1) pctThrough = s.leadMm > 0 ? 0 : 12;
      else if (s.rtype === 2) pctThrough = s.leadMm >= 5 ? 0 : 35;
      else pctThrough = 100 * Math.pow(0.5, s.leadMm / 12);
      return { name, pctThrough };
    },
    formula: (s, c) => `${c.name} through ${s.leadMm} mm Lead → ${f(c.pctThrough, 1)}% reaches Geiger counter`,
    main: (c) => ['Beam transmitted', c.pctThrough, '%'],
    read: (c) => [
      ['Radiation particle', c.name],
      ['Geiger clicks/sec', `${fm(c.pctThrough * 12)} CPS`],
    ],
    idea: (s, c) =>
      `Heavy Alpha nuclei stop at a single sheet of paper! Zippy Beta electrons stop in a thin aluminum or 5 mm metal plate. Uncharged high-energy Gamma photons need dense Lead shielding—each 12 mm "half-value layer" cuts Gamma intensity by 50% (${f(c.pctThrough, 1)}% remaining)!`,
    goal: G(
      'Attenuate dangerous Gamma rays (Type 3) below 5% transmission using dense Lead.',
      ['Select Ray Type = 3 (Gamma photons).', 'Stack Lead Shield Thickness ≥ 55 mm (~4.5 half-value layers).', 'Press Emit radiation beam.'],
      ['(0.5)^(55/12) ≈ 4.2% remaining!'],
      (s, c) => s.rtype === 3 && c.pctThrough < 5,
      (s, c) => `Type=${c.name}, Transmitted=${f(c.pctThrough, 1)}%. Choose Ray 3 (Gamma) & Lead ≥ 55 mm!`
    ),
    predict: Q(
      'Why does Gamma radiation penetrate far deeper through skin and concrete than heavier Alpha particles?',
      ['Gamma photons have zero electric charge and zero rest mass, rarely bumping atoms head-on', 'Gamma travels slower', 'Alpha reflects off air'],
      0,
      'Alpha’s +2 charge ionizes atoms immediately on contact, stopping within micrometers!'
    ),
    quiz: [
      Q('If 12 mm of lead cuts Gamma rays in half (50%), how much passes through 24 mm (2 half-layers)?', ['25% (half of half)', '0%', '12.5%'], 0, 'Exponential attenuation: 0.5 × 0.5 = 0.25 (25%).'),
      Q('Which everyday household safety device intentionally relies on Alpha particles inside an ionization chamber?', ['A standard ionization smoke detector', 'A microwave oven', 'A television remote'], 0, 'Tiny Americium-241 sources ionize air cleanly and harmlessly inside the sealed metal cap!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      // Emitter left
      x.fillStyle = k.ink;
      x.fillRect(46, 138, 56, 68);
      T(x, c.name.split(' ')[0], 74, 177, '#fff', 12, 'center', 'bold ');

      // Shield wall middle
      const wallW = Math.max(6, s.leadMm * 1.4);
      x.fillStyle = '#64748b';
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.fillRect(280, 78, wallW, 188);
      x.strokeRect(280, 78, wallW, 188);
      T(x, `${s.leadMm}mm Pb`, 280 + wallW / 2, 286, k.ink, 11.5, 'center', 'bold ');

      // Incoming rays
      const col = s.rtype === 1 ? k.am : s.rtype === 2 ? k.ac : k.no;
      for (let i = 0; i < 5; i++) {
        const ry = 104 + i * 34;
        x.strokeStyle = col;
        x.lineWidth = 3;
        x.beginPath();
        x.moveTo(102, ry);
        x.lineTo(102 + Math.min(178, p * 360), ry);
        x.stroke();

        // Transmitted rays past shield
        if (c.pctThrough > 1 && p > 0.45) {
          x.globalAlpha = Math.max(0.15, c.pctThrough / 100);
          x.beginPath();
          x.moveTo(280 + wallW, ry);
          x.lineTo(280 + wallW + Math.min(190, (p - 0.45) * 400), ry);
          x.stroke();
          x.globalAlpha = 1;
        }
      }

      // Geiger detector right
      x.fillStyle = k.sf;
      x.strokeStyle = c.pctThrough < 5 ? k.ok : k.no;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(496, 126, 108, 92, 8);
      x.fill();
      x.stroke();
      T(x, 'Geiger', 550, 152, k.mu, 11, 'center', 'bold ');
      T(x, `${f(c.pctThrough, 1)}%`, 550, 190, c.pctThrough < 5 ? k.ok : k.no, 22, 'center', 'bold ');

      stepTag(x, k, 1, `${c.name} · ${s.leadMm} mm Shield`, 16, 16, col);
      stepTag(x, k, 2, `Transmitted: ${f(c.pctThrough, 1)}%`, 16, 44, c.pctThrough < 5 ? k.ok : k.no);
      captionBanner(x, k, c.pctThrough < 1 ? '100% blocked before reaching the Geiger detector!' : `${f(c.pctThrough, 1)}% penetrates ${s.leadMm} mm lead — stack thicker lead to cut further!`, 312, c.pctThrough < 5 ? k.ok : k.no);
    },
  },

  {
    id: 'binding_energy',
    topic: 'Nuclear & Particle Physics',
    lvl: 'Intermediate',
    name: 'Nuclear binding energy & Iron-56 peak',
    blurb: 'Slide across mass number A from Hydrogen to Uranium—see why light atoms FUSE up and heavy atoms FISSION back toward Iron-56!',
    btn: 'Inspect nucleus',
    dur: 2.8,
    snd: { w: 'sine', a: 260, b: 520, d: 1.0 },
    vars: [
      ['massA', 'Nucleon mass number A', 2, 238, 2, 56, 'nucleons'],
      ['showZone', 'Highlight fusion vs fission', 0, 1, 1, 1, ''],
    ],
    calc: (s) => {
      // Smooth semi-empirical binding energy per nucleon curve peaking at Fe-56 (~8.79 MeV)
      const bePerN =
        s.massA <= 4
          ? 1.1 + (s.massA - 2) * 3.0
          : 8.79 - 0.00018 * Math.pow(s.massA - 56, 2) - 14 / Math.pow(s.massA, 0.72);
      const val = Math.max(1.1, Math.min(8.8, bePerN));
      const zone = s.massA < 52 ? 'Fusion Energy Gain Zone (A < 56)' : s.massA <= 62 ? 'Iron-56 Stability Peak ✓' : 'Fission Energy Gain Zone (A > 56)';
      return { val, zone };
    },
    formula: (s, c) => `Mass A=${s.massA} → Binding Energy = ${f(c.val, 2)} MeV/nucleon (${c.zone})`,
    main: (c) => ['Binding energy / nucleon', c.val, 'MeV'],
    read: (c) => [
      ['Nuclear regime', c.zone],
      ['Total nuclear binding', `${fm(c.val * 56)} MeV scale`],
    ],
    idea: (s, c) =>
      `Why do BOTH fusing tiny Hydrogen AND splitting giant Uranium release energy? Because nuclear stability peaks at Iron-56 (8.79 MeV/nucleon)! Climbing UP toward Iron-56 from either side converts missing nuclear mass into pure Einstein energy (ΔE = Δmc²)!`,
    goal: G(
      'Locate the Iron-56 cosmic stability peak where binding energy per nucleon exceeds 8.70 MeV.',
      ['Slide Mass Number A right to 56 (Iron-56).', 'Press Inspect nucleus.'],
      ['Iron-56 sits at the summit of nuclear stability—stars cannot fuse past Iron for net energy!'],
      (s, c) => s.massA >= 52 && s.massA <= 62 && c.val >= 8.5,
      (s, c) => `A=${s.massA} (${f(c.val, 2)} MeV). Slide Mass Number A to 54–58 (Iron-56)!`
    ),
    predict: Q(
      'Why do giant dying stars stop generating nuclear fusion heat once their core turns into solid Iron-56?',
      ['Iron-56 sits at the binding-energy summit — fusing Iron further absorbs energy instead of releasing it!', 'Iron melts immediately', 'Gravity disappears'],
      0,
      'Without outward fusion pressure, the Iron core collapses within seconds into a Supernova!'
    ),
    quiz: [
      Q('Which region of the Binding Energy curve powers the Sun and Hydrogen fusion?', ['Left slope (light nuclei A = 1..4 climbing steeply toward Helium-4 and Iron)', 'Right slope (Uranium)', 'Beyond A=240'], 0, 'Climbing from Deuterium (~1.1 MeV) to Helium-4 (~7.1 MeV) releases massive energy!'),
      Q('What happens to total nuclear mass when protons and neutrons bind tightly into Iron-56?', ['The bound nucleus weighs slightly LESS than its loose parts — the missing mass is ΔE = Δmc²', 'It weighs twice as much', 'Mass never changes'], 0, 'That missing mass is called the nuclear mass defect.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const shownA = Math.round(k.t0 == null ? s.massA : 2 + (s.massA - 2) * p);
      const isFusion = shownA < 52;
      const isIron = shownA >= 52 && shownA <= 62;

      // Visual Nuclear Reaction Stage (Light Fusion -> Iron-56 Peak <- Heavy Fission)
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(42, 74, 556, 202, 12);
      x.fill();
      x.stroke();

      // Nucleon cluster rendered cleanly proportional to massA
      const cx = 190;
      const cy = 172;
      const nucDots = Math.min(36, Math.max(2, Math.round(shownA / 6)));
      for (let i = 0; i < nucDots; i++) {
        const ang = i * 2.39996;
        const rad = 5 + Math.sqrt(i) * 7.5;
        const wobble = k.t0 == null ? 0 : Math.sin(k.runClock * 8 + i) * 2;
        x.fillStyle = i % 2 === 0 ? k.no : k.ac;
        x.beginPath();
        x.arc(cx + Math.cos(ang) * rad + wobble, cy + Math.sin(ang) * rad, 5.5, 0, 2 * P);
        x.fill();
      }
      T(x, `Mass A = ${shownA}`, cx, 252, k.ink, 14, 'center', 'bold ');

      // Iron-56 Mountain Stability Gauge on right
      x.fillStyle = k.gr;
      x.fillRect(344, 118, 224, 28);
      const ironX = 344 + (56 / 238) * 224;
      const curX = 344 + (shownA / 238) * 224;
      x.fillStyle = k.ok;
      x.fillRect(ironX - 6, 112, 12, 40);
      T(x, 'Fe-56 Peak', ironX, 102, k.ok, 11.5, 'center', 'bold ');
      x.fillStyle = isIron ? k.ok : isFusion ? k.ac : k.am;
      x.beginPath();
      x.arc(curX, 132, 9, 0, 2 * P);
      x.fill();
      x.strokeStyle = k.ink;
      x.stroke();

      T(x, `${f(c.val, 2)} MeV / nucleon`, 456, 186, isIron ? k.ok : k.ink, 18, 'center', 'bold ');
      T(x, isFusion ? 'Light nuclei FUSE UP toward Iron → Energy!' : isIron ? 'IRON-56 SUMMIT — Maximum Nuclear Stability ✓' : 'Heavy nuclei SPLIT DOWN toward Iron → Energy!', 456, 218, isFusion ? k.ac : isIron ? k.ok : k.am, 11.5, 'center', 'bold ');

      stepTag(x, k, 1, `Mass A = ${s.massA}`, 16, 16, k.ac);
      stepTag(x, k, 2, `${f(c.val, 2)} MeV/nucleon`, 16, 44, k.ok);
      captionBanner(x, k, `Iron-56 (A=56) is the stability summit — Fusion (left) & Fission (right) both climb toward it!`, 312, k.ac);
    },
  },

  {
    id: 'cloud_chamber',
    topic: 'Nuclear & Particle Physics',
    lvl: 'Advanced',
    name: 'Cloud chamber magnetic particle tracks',
    blurb: 'Identify subatomic particles from vapor trails curved by a magnet—measure momentum & charge sign from radius R = p/(qB)!',
    btn: 'Inject particle beam',
    dur: 3.0,
    snd: { w: 'sine', a: 440, b: 880, d: 0.9 },
    vars: [
      ['mom', 'Particle momentum p', 10, 120, 10, 50, 'MeV/c'],
      ['magB', 'Chamber magnet B', 0.4, 2.0, 0.2, 1.0, 'T'],
    ],
    calc: (s) => {
      // R (m) = p(MeV/c) / (300 * q * B) -> in cm = p / (3 * B)
      const radiusCm = s.mom / (3 * s.magB);
      const positronR = radiusCm; // +1 curves up
      const electronR = radiusCm; // -1 curves down
      return { radiusCm, positronR, electronR };
    },
    formula: (s, c) => `Curvature Radius R = p / (qB) = ${s.mom} / (3 × ${s.magB}) = ${f(c.radiusCm, 1)} cm`,
    main: (c) => ['Track radius R', c.radiusCm, 'cm'],
    read: (c) => [
      ['Positron (+1e) curve', `Upward R = ${f(c.positronR, 1)} cm`],
      ['Electron (−1e) curve', `Downward R = ${f(c.electronR, 1)} cm`],
    ],
    idea: (s, c) =>
      `A magnetic field bends charged particle tracks into arcs whose radius equals R = mv / (qB)! Slow particles curl into tight corkscrews, while high-momentum particles slice nearly straight (${f(c.radiusCm, 1)} cm)—and opposite charges (+ vs −) bend in mirror-image directions!`,
    goal: G(
      'Tighten the magnetic track radius R ≤ 12.0 cm so both positron and electron spiral visibly inside the chamber.',
      ['Lower Momentum p ≤ 50 MeV/c.', 'Raise Chamber Magnet B ≥ 1.6 T.', 'Press Inject particle beam.'],
      ['R = p / (3B) shrinks when B rises and p drops!'],
      (s, c) => c.radiusCm <= 12.0,
      (s, c) => `Track radius R = ${f(c.radiusCm, 1)} cm. Reduce p ≤ 50 and boost B ≥ 1.6 T!`
    ),
    predict: Q(
      'How did Carl Anderson prove he discovered Antimatter (the Positron) in a 1932 cloud chamber photo?',
      ['It curved the EXACT mirror-opposite direction of an electron with identical mass-to-charge curve', 'It glowed bright green', 'It moved backward in time'],
      0,
      'Equal mass & speed meant identical curve tightness, while +1 charge flipped the bend!'
    ),
    quiz: [
      Q('Why does a neutral photon (γ-ray) leave ZERO visible trail in a magnetic cloud chamber until it pairs into e⁺ + e⁻?', ['Only electrically charged particles ionize vapor droplets along their path', 'Photons freeze vapor', 'Magnets reflect light'], 0, 'Suddenly two twin spirals erupt out of nowhere when a photon splits into an electron-positron pair!'),
      Q('If a particle doubles its momentum p in the same magnet B, its curved track radius R…', ['Doubles (straighter arc)', 'Cuts in half', 'Reverses sign'], 0, 'R = p / (qB) scales directly with momentum.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.85 : k.p;
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(64, 72, 512, 206, 12);
      x.fill();
      x.stroke();

      const Rpx = Math.max(26, Math.min(240, c.radiusCm * 4.5));
      // Incoming neutral gamma dashed line
      x.strokeStyle = k.mu;
      x.setLineDash([5, 4]);
      x.beginPath();
      x.moveTo(84, 175);
      x.lineTo(220, 175);
      x.stroke();
      x.setLineDash([]);
      T(x, 'γ photon (neutral)', 152, 164, k.mu, 11, 'center', 'bold ');

      // Split vertex at (220, 175): Positron curves UP, Electron curves DOWN
      const sweep = Math.min(2.6, p * (220 / Math.max(40, Rpx)));
      // Positron (+1) center above at (220, 175 - Rpx)
      x.strokeStyle = k.no;
      x.lineWidth = 3;
      x.beginPath();
      x.arc(220, 175 - Rpx, Rpx, P / 2, P / 2 - sweep, true);
      x.stroke();

      // Electron (-1) center below at (220, 175 + Rpx)
      x.strokeStyle = k.ac;
      x.beginPath();
      x.arc(220, 175 + Rpx, Rpx, -P / 2, -P / 2 + sweep, false);
      x.stroke();

      T(x, 'e⁺ (+1e)', 305, 110, k.no, 12, 'left', 'bold ');
      T(x, 'e⁻ (−1e)', 305, 246, k.ac, 12, 'left', 'bold ');

      stepTag(x, k, 1, `p = ${s.mom} MeV/c · B = ${s.magB} T`, 16, 16, k.ac);
      stepTag(x, k, 2, `Track Radius R = ${f(c.radiusCm, 1)} cm`, 16, 44, c.radiusCm <= 12 ? k.ok : k.am);
      captionBanner(x, k, `Lorentz force curves +e⁺ up and −e⁻ down with radius R = ${f(c.radiusCm, 1)} cm!`, 312, k.ac);
    },
  },
];
