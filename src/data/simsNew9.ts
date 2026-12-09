import type { SimDef } from '../types/sim';
import { P, T, arrow, captionBanner, drawInstrumentCard, f, stepTag } from '../utils/canvasHelpers';
import { G, Q } from '../utils/simLogic';

export const SIMS_NEW_9: SimDef[] = [
  {
    id: 'working_mem',
    topic: 'Brain & Mind',
    lvl: 'Beginner',
    name: 'Working memory & chunking',
    blurb: 'Try recalling 12 random digits vs 3 meaningful chunks—discover Miller’s 7±2 mental buffer secret!',
    btn: 'Test digit recall',
    dur: 3,
    snd: { w: 'sine', a: 320, b: 480, d: 1.5, n: [440] },
    vars: [
      ['digits', 'Total digits to recall', 6, 15, 3, 12, 'digits'],
      ['chunk', 'Digits grouped per chunk', 1, 4, 1, 1, ''],
    ],
    calc: (s) => {
      const chunks = Math.ceil(s.digits / s.chunk);
      const recallPct = chunks <= 4 ? 95 : chunks <= 7 ? 75 : Math.max(25, Math.round((7 / chunks) * 85));
      return { chunks, recallPct, fits: chunks <= 5 };
    },
    formula: (s, c) => `${s.digits} digits ÷ ${s.chunk}/chunk = ${c.chunks} mental slots → ~${c.recallPct}% recalled`,
    main: (c) => ['Mental slots used', c.chunks, 'chunks'],
    read: (c) => [
      ['Chunks held in brain', `${c.chunks} slots (limit ~5–7)`],
      ['Estimated recall', `${c.recallPct}%`],
    ],
    idea: (s, c) =>
      `Short-term working memory holds only ~4 to 7 distinct items at once—not fixed digits! Grouping ${s.digits} numbers into ${s.chunk}-digit chunks shrinks load to ${c.chunks} slots (${c.recallPct}% recall). That is why phone numbers use 3-3-4 dashes!`,
    goal: G(
      'Fit 12 digits comfortably inside working memory with ≥ 90% recall.',
      ['Set total digits to 12.', 'Group into 3- or 4-digit chunks.', 'Press Test digit recall.'],
      ['Try 12 digits grouped into chunks of 3 or 4 (only 3–4 slots!).'],
      (s, c) => s.digits >= 12 && c.recallPct >= 90,
      (s, c) => `${s.digits} digits take ${c.chunks} slots (${c.recallPct}% recall). Group by 3–4!`
    ),
    predict: Q(
      'Why is "USA FBI NBA" way easier to remember after 1 glance than "U S A F B I N B A"?',
      ['Chunking turns 9 unrelated letters into just 3 familiar acronyms', 'Spaces add ink energy', 'Acronyms delete letters'],
      0,
      'Familiar knowledge packs multiple bits into 1 working-memory slot.'
    ),
    quiz: [
      Q('George Miller’s famous memory capacity estimate is…', ['7 ± 2 chunks', '1000 words', '1 letter'], 0, 'Modern studies refine unaided capacity to ~4–7 chunks.'),
      Q('Phone numbers, credit cards, and dates are broken into groups mainly to…', ['Leverage working-memory chunking', 'Look stylish only', 'Use more ink'], 0, 'Grouping prevents digit overload.'),
    ],
    draw(x, s, c, k) {
      const seq = '415867530928371';
      const p = k.t0 == null ? 1 : k.p;
      const revealN = k.t0 == null ? s.digits : Math.max(1, Math.ceil(p * s.digits));
      // Dynamically fit all digits (6..15) cleanly inside 28..612px regardless of chunk=1..4
      const boxW = s.digits >= 14 ? 26 : 30;
      const inGap = s.digits >= 14 ? 3 : 4;
      const grpGap = s.chunk === 1 ? (s.digits >= 14 ? 7 : 10) : 12;
      let totalW = 0;
      for (let i = 0; i < s.digits; i++) {
        totalW += boxW;
        if (i < s.digits - 1) totalW += (i + 1) % s.chunk === 0 ? grpGap : inGap;
      }
      let posX = Math.max(24, (640 - totalW) / 2);

      T(x, `Showing all ${s.digits} digits in ${c.chunks} mental chunk${c.chunks > 1 ? 's' : ''} (Limit ~5–7)`, 320, 56, k.ink, 15, 'center', 'bold ');

      let grpStart = posX;
      for (let i = 0; i < s.digits; i++) {
        const ch = seq[i];
        const grp = Math.floor(i / s.chunk);
        const visible = i < revealN;
        const faded = grp >= 7 && visible; // overload beyond Miller's ~7 slot limit
        const bg = !visible ? k.gr : grp % 2 === 0 ? k.ac : k.am;

        x.save();
        if (faded) x.globalAlpha = 0.55;
        x.fillStyle = bg;
        x.beginPath();
        x.roundRect(posX, 102, boxW, 46, 5);
        x.fill();
        x.strokeStyle = visible ? k.ink : k.ln;
        x.lineWidth = i === revealN - 1 && k.t0 != null ? 3 : 1.5;
        x.stroke();
        T(x, visible ? ch : '?', posX + boxW / 2, 132, visible ? '#fff' : k.mu, boxW <= 26 ? 15 : 17, 'center', 'bold ');
        x.restore();

        const isGroupEnd = (i + 1) % s.chunk === 0 || i === s.digits - 1;
        if (isGroupEnd) {
          const grpEnd = posX + boxW;
          x.strokeStyle = grp < 7 ? (grp % 2 === 0 ? k.ac : k.am) : k.no;
          x.lineWidth = 2;
          x.beginPath();
          x.moveTo(grpStart, 154);
          x.lineTo(grpStart, 160);
          x.lineTo(grpEnd, 160);
          x.lineTo(grpEnd, 154);
          x.stroke();
          if (s.chunk > 1 || s.digits <= 9) {
            T(x, `#${grp + 1}`, (grpStart + grpEnd) / 2, 175, grp < 7 ? k.mu : k.no, 10.5, 'center', 'bold ');
          }
          grpStart = posX + boxW + grpGap;
        }
        if (i < s.digits - 1) posX += boxW + ((i + 1) % s.chunk === 0 ? grpGap : inGap);
      }

      T(x, `${c.chunks} chunks used → ~${c.recallPct}% recalled`, 320, 224, c.fits ? k.ok : c.chunks <= 7 ? k.am : k.no, 22, 'center', 'bold ');
      captionBanner(x, k, 'Working memory counts CHUNKS, not raw digits — grouping triples memory span!', 312);
    },
  },

  {
    id: 'vertical_jump',
    topic: 'Sports Science',
    lvl: 'Beginner',
    name: 'Vertical jump & hang time',
    blurb: 'Launch an athlete upward to see why a massive 1-meter jump yields just 0.90 s hang time—and where the "floating" illusion comes from!',
    btn: 'Jump vertical',
    dur: 2.5,
    snd: { w: 'triangle', a: 180, b: 480, d: 1.4, n: [392] },
    vars: [['v0', 'Takeoff upward velocity', 2.0, 5.0, 0.25, 3.5, 'm/s']],
    calc: (s) => {
      const g = 9.81;
      const h = (s.v0 * s.v0) / (2 * g);
      const tAir = (2 * s.v0) / g;
      return { h, tAir, cm: h * 100 };
    },
    formula: (s, c) => `h = v₀²÷(2g) = ${s.v0}²÷19.62 = ${f(c.cm, 1)} cm · Air time = ${f(c.tAir, 2)} s`,
    main: (c) => ['Jump height', c.cm, 'cm'],
    read: (c) => [
      ['Peak height', `${f(c.cm, 1)} cm`],
      ['Total hang time', `${f(c.tAir, 2)} s`],
      ['Time in top 25% of arc', '50% of total air time!'],
    ],
    idea: (_s, c) =>
      `Basketball players seem to "hang" in mid-air because vertical velocity drops to zero near the top: athletes spend HALF their entire airtime (${f(c.tAir / 2, 2)} s of ${f(c.tAir, 2)} s) hovering in the top 25% of height (${f(c.cm, 1)} cm)!`,
    goal: G(
      'Clear an NBA-elite 90 cm+ vertical leap.',
      ['Boost takeoff vertical speed.', 'Press Jump vertical.'],
      ['v₀ ≥ 4.25 m/s clears 92 cm!'],
      (_s, c) => c.cm >= 90,
      (_s, c) => `Jump height is ${f(c.cm, 1)} cm. Increase takeoff speed past 4.25 m/s.`
    ),
    predict: Q(
      'How much of a vertical jump’s total hang time is spent inside the TOP QUARTER (75–100% height)?',
      ['50% (half of the whole jump!)', '25%', '5%'],
      0,
      'y = H − ½gt²: descending 25% of H takes √0.25 = 0.50 of the fall time.'
    ),
    quiz: [
      Q('Doubling takeoff upward velocity multiplies peak jump height by…', ['4 times (v₀²)', '2 times', '√2'], 0, 'Kinetic energy ½mv² = potential energy mgh.'),
      Q('Pro basketball players stay airborne for roughly…', ['0.85 to 0.95 seconds total', '3.0 seconds', '5.0 seconds'], 0, 'Earth’s gravity pulls every body down equally fast.'),
    ],
    draw(x, s, c, k) {
      const tCur = k.t0 == null ? c.tAir / 2 : Math.min(c.tAir, k.p * c.tAir);
      const curH = tCur <= c.tAir ? ((tCur * c.h * 4) / c.tAir) * (1 - tCur / c.tAir) : 0;
      const inTop25 = curH >= c.h * 0.75;

      // Left stage: Gym Vertical Jump Measuring Wall + Basketball Hoop
      drawInstrumentCard(x, k, 28, 46, 358, 246, inTop25 ? k.ok : k.ac);
      const floorY = 266;
      const wallTop = 76;
      const maxM = 1.4;
      const toY = (m: number) => floorY - (m / maxM) * (floorY - wallTop);

      // Highlight Top 25% hang-time band (50% of total air time spent here!)
      const bandTop = toY(c.h);
      const bandBot = toY(c.h * 0.75);
      x.fillStyle = 'rgba(22, 163, 74, 0.16)';
      x.fillRect(48, bandTop, 318, Math.max(8, bandBot - bandTop));
      x.strokeStyle = k.ok;
      x.setLineDash([5, 4]);
      x.lineWidth = 1.8;
      x.beginPath();
      x.moveTo(48, bandTop);
      x.lineTo(366, bandTop);
      x.moveTo(48, bandBot);
      x.lineTo(366, bandBot);
      x.stroke();
      x.setLineDash([]);
      T(x, 'Top 25% Zone (50% of airtime!)', 358, bandTop + 14, k.ok, 11, 'right', 'bold ');

      // Vertical cm scale ticks
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(86, wallTop);
      x.lineTo(86, floorY);
      x.moveTo(48, floorY);
      x.lineTo(366, floorY);
      x.stroke();
      [0, 35, 70, 105, 140].forEach((cm) => {
        const ty = toY(cm / 100);
        x.strokeStyle = k.mu;
        x.beginPath();
        x.moveTo(80, ty);
        x.lineTo(92, ty);
        x.stroke();
        T(x, `${cm} cm`, 75, ty + 4, k.mu, 10.5, 'right', 'bold ');
      });

      // Backboard & rim on right side of gym court
      x.strokeStyle = '#ea580c';
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(298, 92);
      x.lineTo(342, 92);
      x.stroke();
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.fillRect(342, 62, 12, 46);
      x.strokeRect(342, 62, 12, 46);

      // Jumping athlete & ball
      const py = toY(curH);
      T(x, '🏀', 238, py - 24, k.am, 24, 'center');
      T(x, '🏃', 214, py + 2, k.ink, 36, 'center');
      T(x, `${f(curH * 100, 0)} cm`, 158, py - 4, inTop25 ? k.ok : k.ac, 15, 'right', 'bold ');

      // Right card: Hang-Time & Energy Breakdown
      drawInstrumentCard(x, k, 404, 46, 206, 246, k.ln);
      T(x, 'Hang-Time Physics', 507, 68, k.ink, 14, 'center', 'bold ');
      T(x, `${f(c.cm, 1)} cm`, 507, 114, k.ac, 26, 'center', 'bold ');
      T(x, `Peak at v₀ = ${s.v0} m/s`, 507, 134, k.mu, 11.5, 'center', 'bold ');

      // Split bar: 50% time in top quarter vs 50% in bottom 3 quarters
      T(x, `Total Hang Time: ${f(c.tAir, 2)} s`, 507, 174, k.ink, 13, 'center', 'bold ');
      x.fillStyle = k.ok;
      x.fillRect(428, 188, 79, 26);
      x.fillStyle = k.ac;
      x.fillRect(507, 188, 79, 26);
      x.strokeStyle = k.ink;
      x.lineWidth = 1.5;
      x.strokeRect(428, 188, 158, 26);
      T(x, 'Top 25%', 467, 205, '#fff', 11, 'center', 'bold ');
      T(x, 'Low 75%', 547, 205, '#fff', 11, 'center', 'bold ');
      T(x, `${f(c.tAir / 2, 2)} s`, 467, 232, k.ok, 12, 'center', 'bold ');
      T(x, `${f(c.tAir / 2, 2)} s`, 547, 232, k.ac, 12, 'center', 'bold ');
      T(x, 'Gravity slows vertical', 507, 264, k.mu, 11, 'center', 'bold ');
      T(x, 'speed near peak = "float"', 507, 279, k.mu, 11, 'center', 'bold ');

      captionBanner(x, k, `Peak ${f(c.cm, 1)} cm · Half of ${f(c.tAir, 2)} s hang time happens near the very top!`, 312);
    },
  },

  {
    id: 'lactate_thresh',
    topic: 'Sports Science',
    lvl: 'Intermediate',
    name: 'Aerobic vs lactate threshold',
    blurb: 'Push running pace faster and watch blood lactate stay flat aerobically until crossing the anaerobic redline!',
    btn: 'Run pace test',
    dur: 3,
    snd: { w: 'sine', a: 180, b: 320, d: 2, n: [330] },
    vars: [
      ['pace', 'Running speed', 8, 22, 1, 14, 'km/h'],
      ['fit', 'Aerobic threshold LT2', 12, 19, 1, 15, 'km/h'],
    ],
    calc: (s) => {
      const lac = s.pace <= s.fit ? 1.2 + (s.pace / s.fit) * 1.4 : 2.6 + Math.pow(s.pace - s.fit, 1.8) * 0.9;
      const zone = lac < 2.2 ? 'Zone 2 Aerobic (all-day pace)' : lac <= 4.0 ? 'Tempo / Sweet Spot' : 'Above Threshold (burning out!)';
      return { lac, zone, over: lac > 4.0 };
    },
    formula: (s, c) => `Speed ${s.pace} km/h (LT ${s.fit}) → Blood lactate = ${f(c.lac, 1)} mmol/L`,
    main: (c) => ['Blood lactate', c.lac, 'mmol/L'],
    read: (c) => [
      ['Blood lactate', `${f(c.lac, 1)} mmol/L`],
      ['Training zone', c.zone],
    ],
    idea: (s, c) =>
      `Below threshold (${s.fit} km/h), muscles clear lactate as fast as they produce it (~1.5–3 mmol/L). Stepping faster to ${s.pace} km/h pushes lactate exponentially (${f(c.lac, 1)} mmol/L) — limiting endurance to minutes!`,
    goal: G(
      'Cruise right at Marathon Tempo (lactate 2.5–3.8 mmol/L) at ≥ 16 km/h speed.',
      ['Raise athlete fitness threshold LT2.', 'Set running speed ≥ 16 km/h inside the tempo zone.', 'Press Run pace test.'],
      ['Try LT2 = 17 or 18 km/h and pace = 16 km/h.'],
      (s, c) => s.pace >= 16 && c.lac >= 2.5 && c.lac <= 3.8,
      (s, c) => `Speed ${s.pace} km/h gives ${f(c.lac, 1)} mmol/L. Target ≥ 16 km/h with 2.5–3.8 mmol/L.`
    ),
    predict: Q(
      'Why does endurance training lift your Lactate Threshold speed higher?',
      ['More mitochondria & capillaries clear lactate faster using oxygen', 'Bones shrink lighter', 'Muscles stop using ATP'],
      0,
      'Zone 2 aerobic miles multiply mitochondrial density.'
    ),
    quiz: [
      Q('Is lactic acid just "useless waste" inside tired muscles?', ['No — lactate is actually recycled into fuel by heart & slow-twitch fibers', 'Yes, pure poison forever', 'It turns into calcium'], 0, 'Only excessive unbuffered H⁺ buildup forces rapid slowdown.'),
      Q('Crossing above the 4.0 mmol/L redline usually shifts energy toward…', ['Rapid glycogen burning & short sprint/interval survival', 'Infinite 5-hour cruising', 'Sleeping'], 0, 'Glycolysis burns carbs fast without enough O₂.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.5 : k.p;
      // Experimental treadmill & muscle-oxygen / blood-lactate visual instead of dry plot
      x.fillStyle = k.gr;
      x.fillRect(54, 152, 340, 26);
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.strokeRect(54, 152, 340, 26);
      // Moving treadmill belt stripes
      const beltShift = k.t0 == null ? 0 : (k.runClock * s.pace * 18) % 34;
      for (let i = 0; i < 10; i++) {
        const sx = 64 + ((i * 34 - beltShift + 340) % 330);
        x.fillStyle = k.mu;
        x.fillRect(sx, 160, 12, 10);
      }

      // Sprinter bobbing above treadmill
      const bob = k.t0 == null ? 0 : Math.abs(Math.sin(k.runClock * s.pace * 0.9)) * 10;
      const rx = 224 + (c.over ? Math.sin(k.runClock * 18) * 3 : 0);
      T(x, '🏃', rx, 140 - bob, k.ink, 46, 'center');
      T(x, `${s.pace} km/h`, 224, 210, k.ac, 18, 'center', 'bold ');
      T(x, `LT2 Threshold: ${s.fit} km/h`, 224, 234, k.mu, 12.5, 'center', 'bold ');

      // Live Lactate Beaker / Gauge on right
      const curLac = Math.min(12, c.lac * (0.25 + 0.75 * p));
      const fillH = (curLac / 12) * 165;
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.fillRect(450, 74, 96, 176);
      x.strokeRect(450, 74, 96, 176);
      x.fillStyle = c.over ? k.no : curLac >= 2.5 ? k.am : k.ok;
      x.fillRect(454, 248 - fillH, 88, fillH);
      // 4.0 mmol/L redline bar across tube
      const redY = 248 - (4 / 12) * 165;
      x.strokeStyle = k.no;
      x.setLineDash([4, 3]);
      x.beginPath();
      x.moveTo(438, redY);
      x.lineTo(560, redY);
      x.stroke();
      x.setLineDash([]);
      T(x, '4.0 Limit', 554, redY - 6, k.no, 11, 'left', 'bold ');
      T(x, `${f(curLac, 1)} mmol/L`, 498, 272, c.over ? k.no : k.ok, 14, 'center', 'bold ');

      stepTag(x, k, 1, c.over ? 'Anaerobic Redline (>4.0)!' : 'O₂ clears lactate smoothly', 24, 24, c.over ? k.no : k.ok);
      captionBanner(x, k, `${c.zone} — raising fitness LT2 (${s.fit} km/h) keeps lactate flat longer!`, 312);
    },
  },

  {
    id: 'kalman_1d',
    topic: 'Robotics & Control',
    lvl: 'Advanced',
    name: 'Kalman filter sensor fusion',
    blurb: 'Blend a jittery GPS sensor with smooth wheel prediction—watch noise melt away into a rock-steady position estimate!',
    btn: 'Filter noisy GPS',
    dur: 3.5,
    snd: { w: 'sine', a: 280, b: 440, d: 1.5, n: [392] },
    vars: [['gain', 'Kalman trust in GPS (K)', 0.05, 0.95, 0.05, 0.25, '']],
    calc: (s) => {
      // Deterministic noisy signal + 1D Kalman smoothing
      const truth: number[] = [];
      const noisy: number[] = [];
      const est: number[] = [];
      let xEst = 0;
      let errSqRaw = 0;
      let errSqFilt = 0;
      for (let i = 0; i < 40; i++) {
        const tr = i * 0.25;
        const noise = Math.sin(i * 2.7) * 1.1 + Math.cos(i * 4.3) * 0.6;
        const z = tr + noise;
        const xPred = xEst + 0.25;
        xEst = xPred + s.gain * (z - xPred);
        truth.push(tr);
        noisy.push(z);
        est.push(xEst);
        errSqRaw += Math.pow(z - tr, 2);
        errSqFilt += Math.pow(xEst - tr, 2);
      }
      const rmsRaw = Math.sqrt(errSqRaw / 40);
      const rmsFilt = Math.sqrt(errSqFilt / 40);
      return { truth, noisy, est, rmsRaw, rmsFilt, gainPct: ((rmsRaw - rmsFilt) / rmsRaw) * 100 };
    },
    formula: (s, c) => `Gain K=${s.gain} → Raw GPS err ${f(c.rmsRaw, 2)} m vs Filtered ${f(c.rmsFilt, 2)} m (${f(c.gainPct, 0)}% cleaner)`,
    main: (c) => ['Filtered error', c.rmsFilt, 'm'],
    read: (c) => [
      ['Raw noisy GPS error', `${f(c.rmsRaw, 2)} m`],
      ['Kalman estimate error', `${f(c.rmsFilt, 2)} m`],
      ['Noise reduction', `${f(c.gainPct, 0)}% cleaner`],
    ],
    idea: (s, c) =>
      `A Kalman filter updates belief recursively: x = prediction + K × (measurement − prediction). At K = ${s.gain}, ignoring most random jitter slashes tracking error from ${f(c.rmsRaw, 2)} m down to ${f(c.rmsFilt, 2)} m!`,
    goal: G(
      'Cut position tracking error down below 0.20 m RMSE.',
      ['Tune Kalman gain K low enough to ignore random GPS spikes while trusting motion prediction.', 'Press Filter noisy GPS.'],
      ['Try K = 0.10 or 0.15!'],
      (_s, c) => c.rmsFilt <= 0.2,
      (_s, c) => `Filtered error is ${f(c.rmsFilt, 2)} m. Lower K to trust smooth physics more than jitter.`
    ),
    predict: Q(
      'Setting Kalman gain K = 1.00 means the robot…',
      ['Blindly trusts raw noisy GPS measurements with zero smoothing', 'Ignores GPS completely', 'Stops moving'],
      0,
      'x = x_pred + 1.0*(z − x_pred) = z!'
    ),
    quiz: [
      Q('The two recurring steps inside every Kalman filter loop are…', ['Predict (physics model) and Update (sensor measurement)', 'Delete and Reboot', 'Multiply and Divide by zero'], 0, 'Apollo guidance computers famously used Kalman filters to land on the Moon.'),
      Q('If your motion model is terrible, trusting K near 0 causes…', ['Estimate to drift away from reality', 'Instant accuracy', 'Zero power usage'], 0, 'Real sensors stay essential to correct model drift!'),
    ],
    draw(x, s, c, k) {
      const lim = k.t0 == null ? 39 : Math.floor(k.p * 39);

      // Top-down Autonomous Rover Road Track (GPS noisy dots vs Kalman smoothed path)
      drawInstrumentCard(x, k, 28, 46, 584, 174, k.ac);
      T(x, 'Top-Down Autonomous Rover Lane (Noisy GPS vs Smooth Kalman Rover)', 320, 68, k.ink, 13.5, 'center', 'bold ');

      // Asphalt lane background
      x.fillStyle = '#e2e8f0';
      x.fillRect(46, 86, 548, 114);
      x.strokeStyle = '#94a3b8';
      x.lineWidth = 2;
      x.strokeRect(46, 86, 548, 114);

      const toX = (i: number) => 64 + (i / 39) * 504;
      const toLaneY = (val: number, i: number) => 143 + (val - c.truth[i]) * 26;

      // Dashed straight true road centerline
      x.strokeStyle = '#64748b';
      x.setLineDash([7, 6]);
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(58, 143);
      x.lineTo(576, 143);
      x.stroke();
      x.setLineDash([]);

      // Draw noisy GPS scattered pings & Kalman smoothed trail up to current step
      for (let i = 0; i <= lim; i++) {
        const px = toX(i);
        const ny = Math.max(92, Math.min(194, toLaneY(c.noisy[i], i)));
        x.fillStyle = k.no;
        x.globalAlpha = 0.65;
        x.beginPath();
        x.arc(px, ny, 3.5, 0, 2 * P);
        x.fill();
      }
      x.globalAlpha = 1;

      x.strokeStyle = k.ok;
      x.lineWidth = 3.5;
      x.beginPath();
      for (let i = 0; i <= lim; i++) {
        const px = toX(i);
        const ky = Math.max(92, Math.min(194, toLaneY(c.est[i], i)));
        if (i === 0) x.moveTo(px, ky);
        else x.lineTo(px, ky);
      }
      x.stroke();

      // Current noisy GPS crosshair vs Smooth Kalman Rover sprite
      const curX = toX(lim);
      const curNoisyY = Math.max(94, Math.min(192, toLaneY(c.noisy[lim], lim)));
      const curKalY = Math.max(94, Math.min(192, toLaneY(c.est[lim], lim)));
      x.strokeStyle = k.no;
      x.lineWidth = 2;
      x.beginPath();
      x.arc(curX, curNoisyY, 9, 0, 2 * P);
      x.stroke();
      T(x, 'GPS?', curX, curNoisyY - 12, k.no, 10, 'center', 'bold ');
      T(x, '🚙', curX, curKalY + 8, k.ok, 24, 'center');

      // Bottom error comparison meter cards
      drawInstrumentCard(x, k, 28, 230, 584, 70, k.ln);
      T(x, `Raw GPS Error: ${f(c.rmsRaw, 2)} m`, 48, 254, k.no, 12.5, 'left', 'bold ');
      x.fillStyle = k.no;
      x.fillRect(48, 264, Math.min(230, (c.rmsRaw / 1.5) * 200), 16);

      T(x, `Kalman Rover (K=${s.gain}): ${f(c.rmsFilt, 2)} m`, 326, 254, k.ok, 12.5, 'left', 'bold ');
      x.fillStyle = k.ok;
      x.fillRect(326, 264, Math.max(8, Math.min(230, (c.rmsFilt / 1.5) * 200)), 16);

      stepTag(x, k, '✓', `${f(c.gainPct, 0)}% noise removed`, 464, 236, k.ok);
      captionBanner(x, k, `Noise cut by ${f(c.gainPct, 0)}% (${f(c.rmsRaw, 2)} m → ${f(c.rmsFilt, 2)} m) by blending wheel prediction + GPS!`, 312);
    },
  },

  {
    id: 'lidar_beam',
    topic: 'Robotics & Control',
    lvl: 'Intermediate',
    name: 'LiDAR laser obstacle mapping',
    blurb: 'Sweep infrared laser beams across a hallway and measure time-of-flight bounces to spot open doors vs obstacles.',
    btn: 'Sweep LiDAR 180°',
    dur: 3,
    snd: { w: 'sine', a: 480, b: 720, d: 1.5, n: [587] },
    vars: [['gap', 'Box gap width', 0.4, 2.0, 0.2, 1.0, 'm']],
    calc: (s) => {
      const roverW = 0.8;
      const fits = s.gap >= roverW + 0.1;
      return { fits, roverW, gap: s.gap };
    },
    formula: (s, c) => `Detected corridor gap = ${f(s.gap, 1)} m vs Robot width 0.8 m → ${c.fits ? 'PASSABLE ✓' : 'BLOCKED ✕'}`,
    main: (c) => ['Detected gap', c.gap, 'm'],
    read: (c) => [
      ['Measured clear gap', `${f(c.gap, 1)} m`],
      ['Robot width', '0.8 m'],
      ['Path planner', c.fits ? 'Clear path found ✓' : 'Blocked — reroute!'],
    ],
    idea: (s, c) =>
      `Autonomous cars spin laser beams 360° measuring reflection time d = ½·c·t to build a 3D point cloud. Scanning this obstacle gap reveals ${f(s.gap, 1)} m clearance — ${c.fits ? 'safe for our 0.8 m robot' : 'too tight, forcing a detour'}!`,
    goal: G(
      'Widen the corridor gap until the LiDAR confirms a safe 1.2 m+ passage.',
      ['Adjust the obstacle gap slider.', 'Press Sweep LiDAR 180° to scan hits.'],
      ['Set gap ≥ 1.2 m.'],
      (s) => s.gap >= 1.2,
      (s) => `Gap is ${f(s.gap, 1)} m. Open it to ≥ 1.2 m.`
    ),
    predict: Q(
      'How does a LiDAR scanner measure exact distance to a wall in millimeters?',
      ['Times how long a laser light pulse takes to bounce back (d = ½ c·t)', 'Listens for engine loudness', 'Weighs air pressure'],
      0,
      'Light travels ~30 cm per nanosecond!'
    ),
    quiz: [
      Q('Why does a LiDAR map show an empty "shadow" behind a trash can?', ['Laser beams travel in straight lines and bounce off the front face', 'Trash cans eat gravity', 'Batteries turn off behind cans'], 0, 'Occlusion hides objects behind solid surfaces.'),
      Q('Unlike regular cameras, LiDAR works reliably in…', ['Pitch-black darkness (it brings its own laser light)', 'Dense opaque brick walls', 'Solid lead boxes'], 0, 'Active infrared pulses don’t rely on sunlight.'),
    ],
    draw(x, s, c, k) {
      const rx = 320;
      const ry = 258;
      const halfGap = s.gap * 75;
      // Left and right obstacle boxes
      x.fillStyle = k.mu;
      x.fillRect(60, 90, 260 - halfGap - 60, 44);
      x.fillRect(320 + halfGap, 90, 580 - (320 + halfGap), 44);

      const nRays = 25;
      const lim = k.t0 == null ? nRays : Math.ceil(k.p * nRays);
      for (let i = 0; i < lim; i++) {
        const ang = (-0.88 + (i / (nRays - 1)) * 1.76) * (P / 2);
        const dirX = Math.sin(ang);
        const dirY = -Math.cos(ang);
        let hitDist = 220;
        const tWall = (134 - ry) / dirY;
        const wx = rx + dirX * tWall;
        if (tWall > 0 && Math.abs(wx - 320) >= halfGap && wx >= 60 && wx <= 580) {
          hitDist = tWall;
        }
        const hx = rx + dirX * hitDist;
        const hy = ry + dirY * hitDist;
        x.strokeStyle = hitDist < 210 ? k.no : k.ok;
        x.lineWidth = 1.5;
        x.beginPath();
        x.moveTo(rx, ry);
        x.lineTo(hx, hy);
        x.stroke();
        x.fillStyle = hitDist < 210 ? k.no : k.ok;
        x.beginPath();
        x.arc(hx, hy, 4, 0, 2 * P);
        x.fill();
      }
      x.fillStyle = k.ac;
      x.beginPath();
      x.arc(rx, ry, 14, 0, 2 * P);
      x.fill();
      T(x, c.fits ? 'GAP CLEAR ✓' : 'TOO NARROW ✕', 320, 62, c.fits ? k.ok : k.no, 18, 'center', 'bold ');
      captionBanner(x, k, 'Green rays pass straight through the gap; red dots map solid walls via laser bounce time!', 312);
    },
  },

  {
    id: 'rsa_tiny',
    topic: 'Cryptography & Security',
    lvl: 'Advanced',
    name: 'RSA public-key encryption',
    blurb: 'Lock a secret message using public key (N, e) and watch ONLY the matching prime-factor private key d unlock it!',
    btn: 'Encrypt & decrypt',
    dur: 3,
    snd: { w: 'square', a: 360, b: 540, d: 1.5, n: [523] },
    vars: [
      ['msg', 'Secret number M (2..30)', 2, 30, 1, 14, ''],
      ['pSel', 'Prime pair (0=5×7, 1=5×11, 2=7×11)', 0, 2, 1, 1, ''],
    ],
    calc: (s) => {
      const pairs: Array<[number, number, number, number]> = [
        [5, 7, 5, 5],   // N=35, phi=24, e=5, d=5
        [5, 11, 3, 27], // N=55, phi=40, e=3, d=27
        [7, 11, 7, 43], // N=77, phi=60, e=7, d=43
      ];
      const [p, q, e, d] = pairs[s.pSel];
      const N = p * q;
      const modPow = (b: number, exp: number, mod: number) => {
        let r = 1;
        for (let i = 0; i < exp; i++) r = (r * b) % mod;
        return r;
      };
      const cipher = modPow(s.msg % N, e, N);
      const back = modPow(cipher, d, N);
      return { p, q, N, e, d, cipher, back, ok: back === s.msg % N };
    },
    formula: (s, c) => `Lock: ${s.msg}^${c.e} mod ${c.N} = ${c.cipher} · Unlock: ${c.cipher}^${c.d} mod ${c.N} = ${c.back}`,
    main: (c) => ['Ciphertext C', c.cipher, ''],
    read: (c) => [
      ['Public lock (N, e)', `(${c.N}, ${c.e})`],
      ['Private key d', `${c.d} (from ${c.p}×${c.q})`],
      ['Encrypted → Decrypted', `${c.cipher} → ${c.back}`],
    ],
    idea: (s, c) =>
      `Anyone can lock message M=${s.msg} with your PUBLIC key (N=${c.N}, e=${c.e}) to produce scrambled ${c.cipher}. Only someone knowing prime factors ${c.p}×${c.q} can compute private d=${c.d} to unlock ${c.cipher}^${c.d} mod ${c.N} back into ${c.back}!`,
    goal: G(
      'Encrypt M = 19 under N = 77 (7 × 11) and verify private key d = 43 recovers 19 cleanly.',
      ['Set secret number M to 19.', 'Pick prime pair 2 (7 × 11 = 77).', 'Press Encrypt & decrypt.'],
      ['Set M = 19 and Prime pair = 2.'],
      (s, c) => s.msg === 19 && c.N === 77 && c.ok,
      (s, c) => `Currently M=${s.msg}, N=${c.N}. Pick M=19 with prime pair 2 (N=77).`
    ),
    predict: Q(
      'Real RSA keeps 2048-bit banking encryption safe because…',
      ['Multiplying two huge primes is fast, while factoring N back into p×q takes millennia', 'Primes disappear at night', 'Addition fails above 100'],
      0,
      'One-way trapdoor: prime multiplication vs integer factorization.'
    ),
    quiz: [
      Q('In RSA, which key do you publish openly on your website so anyone can send you secrets?', ['Public key (N, e)', 'Private key d', 'Both prime factors p and q'], 0, 'Keep d and prime factors p, q strictly secret!'),
      Q('Why does M^(e·d) mod N recover M again?', ['Euler’s totient theorem wraps exponents cleanly around φ(N) = (p−1)(q−1)', 'Division by zero cancels e', 'Every number equals 1'], 0, 'e·d ≡ 1 mod φ(N).'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.strokeRect(42, 100, 140, 100);
      x.strokeRect(250, 100, 140, 100);
      x.strokeRect(458, 100, 140, 100);

      T(x, '1. Secret M', 112, 128, k.ac, 14, 'center', 'bold ');
      T(x, s.msg, 112, 174, k.ink, 34, 'center', 'bold ');

      T(x, '2. Scrambled C', 320, 128, k.am, 14, 'center', 'bold ');
      T(x, p > 0.25 ? c.cipher : '…', 320, 174, k.am, 34, 'center', 'bold ');

      T(x, '3. Unlocked M', 528, 128, k.ok, 14, 'center', 'bold ');
      T(x, p > 0.7 ? c.back : '…', 528, 174, k.ok, 34, 'center', 'bold ');

      arrow(x, 184, 150, 248, 150, k.am, 3);
      arrow(x, 392, 150, 456, 150, k.ok, 3);
      T(x, `^${c.e} mod ${c.N}`, 216, 134, k.am, 11.5, 'center', 'bold ');
      T(x, `^${c.d} mod ${c.N}`, 424, 134, k.ok, 11.5, 'center', 'bold ');
      captionBanner(x, k, `Public lock (${c.N}, ${c.e}) scrambles; ONLY private d=${c.d} unlocks ${c.cipher} → ${c.back}!`, 312);
    },
  },

  {
    id: 'merkle_proof',
    topic: 'Cryptography & Security',
    lvl: 'Intermediate',
    name: 'Merkle tree tamper detection',
    blurb: 'Flip a single leaf file in a 4-block archive and watch the red tamper trail cascade straight up to the Merkle Root!',
    btn: 'Verify Merkle root',
    dur: 2.5,
    snd: { w: 'square', a: 300, b: 600, d: 1.4, n: [523] },
    vars: [['tamper', 'Tampered block (0=None, 1..4)', 0, 4, 1, 2, '']],
    calc: (s) => {
      const clean = s.tamper === 0;
      const dirtyLeaves = [s.tamper === 1, s.tamper === 2, s.tamper === 3, s.tamper === 4];
      const dirtyL = dirtyLeaves[0] || dirtyLeaves[1];
      const dirtyR = dirtyLeaves[2] || dirtyLeaves[3];
      const dirtyRoot = dirtyL || dirtyR;
      return { clean, dirtyLeaves, dirtyL, dirtyR, dirtyRoot, tamper: s.tamper };
    },
    formula: (s, c) => (c.clean ? 'All 4 blocks verified → Merkle Root MATCHES ✓' : `Block #${s.tamper} edited → Parent & Root hashes BROKEN!`),
    main: (c) => ['Root integrity', c.clean ? 100 : 0, '%'],
    read: (c) => [
      ['Tampered leaf', c.tamper === 0 ? 'None (authentic)' : `Data Block #${c.tamper}`],
      ['Merkle Root', c.clean ? 'Valid ✓' : 'MISMATCH DETECTED ✕'],
    ],
    idea: (s, c) =>
      `Git, blockchains, and file sync apps verify millions of files using ONE compact Merkle Root hash! Editing even 1 byte in Block #${s.tamper || 'N'} changes its parent branch and invalidates the top root (${c.clean ? 'clean' : 'caught immediately'}).`,
    goal: G(
      'Demonstrate tamper-free verification by restoring all 4 blocks to match the Merkle Root (0 = None).',
      ['Set tampered block to 0.', 'Press Verify Merkle root.'],
      ['Slide tampered block to 0.'],
      (_s, c) => c.clean,
      (s) => `Block #${s.tamper} is altered! Set tampered block to 0 for a clean root.`
    ),
    predict: Q(
      'To prove 1 file belongs inside a 1,000,000-file Merkle tree, how many sibling hashes do you need?',
      ['Only ~20 hashes (log₂ 1,000,000)', 'All 1,000,000 files', 'Zero'],
      0,
      'Logarithmic tree height verifies massive datasets in tiny proofs.'
    ),
    quiz: [
      Q('If someone alters Leaf Block #3 in a 4-leaf Merkle tree, which nodes turn invalid?', ['Leaf #3, Right Branch Hash, and Top Merkle Root', 'Leaf #1 only', 'None'], 0, 'Every ancestor up to the root changes.'),
      Q('Name a ubiquitous tool built on Merkle hash trees.', ['Git version control & distributed ledgers', 'Analog thermometers', 'Gearboxes'], 0, 'Every Git commit hash locks its entire directory tree.'),
    ],
    draw(x, _s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const node = (cx: number, cy: number, lbl: string, dirty: boolean, pulse: boolean) => {
        x.fillStyle = dirty ? k.no : k.ok;
        x.beginPath();
        x.roundRect(cx - 54, cy - 18, 108, 36, 6);
        x.fill();
        x.strokeStyle = pulse ? k.am : k.ink;
        x.lineWidth = pulse ? 3.5 : 2;
        x.stroke();
        T(x, lbl, cx, cy + 5, '#fff', 12, 'center', 'bold ');
      };
      // Edges with upward verification hash flow
      const edges: Array<[number, number, number, number, boolean]> = [
        [100, 234, 180, 146, c.dirtyLeaves[0]],
        [260, 234, 180, 146, c.dirtyLeaves[1]],
        [380, 234, 460, 146, c.dirtyLeaves[2]],
        [540, 234, 460, 146, c.dirtyLeaves[3]],
        [180, 146, 320, 62, c.dirtyL],
        [460, 146, 320, 62, c.dirtyR],
      ];
      edges.forEach(([x1, y1, x2, y2, bad]) => {
        x.strokeStyle = bad && p > 0.35 ? k.no : k.mu;
        x.lineWidth = bad && p > 0.35 ? 3.5 : 2;
        x.beginPath();
        x.moveTo(x1, y1);
        x.lineTo(x2, y2);
        x.stroke();
        if (k.t0 != null) {
          const dotFrac = y1 > 200 ? Math.min(1, p * 2.2) : Math.max(0, Math.min(1, (p - 0.45) * 2.2));
          if (dotFrac > 0 && dotFrac < 1) {
            x.fillStyle = bad ? k.no : k.ac;
            x.beginPath();
            x.arc(x1 + (x2 - x1) * dotFrac, y1 + (y2 - y1) * dotFrac, 5, 0, 2 * P);
            x.fill();
          }
        }
      });
      const showMid = k.t0 == null || p > 0.4;
      const showRoot = k.t0 == null || p > 0.78;
      node(320, 62, showRoot ? (c.dirtyRoot ? 'Root: BAD!' : 'Merkle Root ✓') : 'Checking…', showRoot && c.dirtyRoot, p > 0.75 && p < 0.98);
      node(180, 146, showMid ? (c.dirtyL ? 'Hash(1+2) ✕' : 'Hash(1+2) ✓') : 'Hash(1+2)', showMid && c.dirtyL, p > 0.38 && p < 0.65);
      node(460, 146, showMid ? (c.dirtyR ? 'Hash(3+4) ✕' : 'Hash(3+4) ✓') : 'Hash(3+4)', showMid && c.dirtyR, p > 0.38 && p < 0.65);
      [100, 260, 380, 540].forEach((lx, i) => node(lx, 234, c.dirtyLeaves[i] ? `Block #${i + 1} ✕` : `Block #${i + 1} ✓`, c.dirtyLeaves[i], p < 0.35));
      captionBanner(x, k, c.clean ? 'All blocks authentic — single Merkle Root guarantees integrity!' : 'Red chain catches tampering instantaneously all the way to the Root!', 312);
    },
  },

  {
    id: 'hubble_redshift',
    topic: 'Astronomy & Astrophysics',
    lvl: 'Intermediate',
    name: 'Expanding universe & Hubble redshift',
    blurb: 'Watch distant galaxies speed away faster the farther they are—stretching starlight waves toward red!',
    btn: 'Measure galaxy redshift',
    dur: 3,
    snd: { w: 'sine', a: 300, b: 190, d: 2, n: [262] },
    vars: [['dist', 'Galaxy distance d', 50, 600, 50, 250, 'Mpc']],
    calc: (s) => {
      const H0 = 70; // km/s/Mpc
      const vel = H0 * s.dist;
      const z = vel / 300000;
      const shiftNm = 500 * z;
      return { H0, vel, z, shiftNm, obsNm: 500 + shiftNm };
    },
    formula: (s, c) => `v = H₀·d = 70 × ${s.dist} = ${c.vel.toLocaleString()} km/s (Redshift z = ${f(c.z, 3)})`,
    main: (c) => ['Recession speed', c.vel, 'km/s'],
    read: (c) => [
      ['Speed away from us', `${c.vel.toLocaleString()} km/s`],
      ['500 nm spectral line', `Stretched to ${f(c.obsNm, 1)} nm`],
    ],
    idea: (s, c) =>
      `Space itself stretches like rising raisin bread! A galaxy ${s.dist} megaparsecs away recedes at v = 70 × ${s.dist} = ${c.vel.toLocaleString()} km/s, stretching its 500 nm spectral signature rightward to ${f(c.obsNm, 1)} nm redder light.`,
    goal: G(
      'Stretch a green 500 nm galaxy spectrum into red (>560 nm) using cosmic expansion.',
      ['Look farther out into deep space (raise distance d).', 'Press Measure galaxy redshift.'],
      ['Try d ≥ 550 Mpc → 500 + 64 = 564 nm!'],
      (_s, c) => c.obsNm >= 560,
      (_s, c) => `Observed line is ${f(c.obsNm, 1)} nm. Look farther out until λ ≥ 560 nm.`
    ),
    predict: Q(
      'Why do almost all distant galaxies look redshifted rather than blueshifted?',
      ['Expanding space stretches light wavelengths during their long flight to Earth', 'Galaxies all shine red stars only', 'Dust paints light red'],
      0,
      'Hubble’s law v = H₀d proved the universe is expanding.'
    ),
    quiz: [
      Q('Galaxy B is 3× farther away than Galaxy A. By Hubble’s law, Galaxy B recedes…', ['3× faster', '3× slower', 'At zero speed'], 0, 'Linear expansion across empty space.'),
      Q('The inverse of Hubble’s constant (1/H₀) gives a direct estimate of the…', ['Age of the expanding universe (~13.8 billion years)', 'Mass of Jupiter', 'Depth of Earth’s ocean'], 0, 'Rewinding expansion back to t=0 reveals cosmic age.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      x.fillStyle = '#0f172a';
      x.fillRect(34, 48, 572, 236);
      T(x, '🌍 Milky Way', 78, 160, '#60a5fa', 13, 'center', 'bold ');
      const gx = 150 + (s.dist / 600) * 370;
      T(x, '🌀', gx, 162, '#fb923c', 32, 'center');
      T(x, `${s.dist} Mpc`, gx, 194, '#f8fafc', 12.5, 'center', 'bold ');
      // Stretching wave between Milky Way and Galaxy
      x.strokeStyle = c.obsNm >= 560 ? '#ef4444' : '#34d399';
      x.lineWidth = 3;
      x.beginPath();
      const span = gx - 125;
      for (let u = 0; u <= span; u += 3) {
        const stretch = 1 + (c.z * 8) * (u / span) * p;
        const wy = 152 + 16 * Math.sin(u / (4.5 * stretch));
        if (u === 0) x.moveTo(118 + u, wy);
        else x.lineTo(118 + u, wy);
      }
      x.stroke();
      T(x, `v = ${c.vel.toLocaleString()} km/s · λ = ${f(c.obsNm, 1)} nm`, 52, 78, '#f8fafc', 16, 'left', 'bold ');
      captionBanner(x, k, 'Expanding space stretches waves longer and redder the farther away a galaxy sits!', 312);
    },
  },

  {
    id: 'roche_limit',
    topic: 'Astronomy & Astrophysics',
    lvl: 'Intermediate',
    name: 'Roche limit & planetary rings',
    blurb: 'Bring an icy moon too close to a giant planet and watch tidal gravity rip it into a glowing ring system!',
    btn: 'Approach giant planet',
    dur: 3,
    snd: { w: 'sawtooth', a: 140, b: 220, d: 2, n: [247] },
    vars: [['distR', 'Orbit radius (planet radii R)', 1.5, 4.0, 0.25, 3.0, 'R']],
    calc: (s) => {
      const roche = 2.44; // fluid Roche limit in R_planet
      const torn = s.distR < roche;
      return { roche, torn };
    },
    formula: (s, c) => `Orbit ${s.distR} R vs Roche limit ${c.roche} R → ${c.torn ? 'SHATTERED INTO RINGS!' : 'Moon stays intact ✓'}`,
    main: (c) => ['Tidal safety', c.torn ? 0 : 100, '%'],
    read: (c) => [
      ['Fluid Roche limit', `${c.roche} planet radii`],
      ['Moon fate', c.torn ? 'Ripped into debris rings!' : 'Survives as solid moon ✓'],
    ],
    idea: (s, c) =>
      `Gravity pulls harder on a moon’s near side than its far side. Inside the Roche limit (~2.44 planet radii), tidal stretching beats the moon’s own self-gravity—shredding it into rings like Saturn’s (${c.torn ? `shredded at ${s.distR} R` : `safe at ${s.distR} R`})!`,
    goal: G(
      'Cross inside the 2.44 R Roche limit to create a planetary ring system.',
      ['Move orbit inside 2.44 R.', 'Press Approach giant planet.'],
      ['Set orbit radius ≤ 2.25 R.'],
      (_s, c) => c.torn,
      (s) => `Orbit ${s.distR} R is still outside 2.44 R. Pull closer than 2.44 R!`
    ),
    predict: Q(
      'Why do Saturn’s dramatic icy rings orbit CLOSE to Saturn while its large moons orbit FAR away?',
      ['Inside the Roche limit, tidal forces prevent debris from clumping into moons', 'Saturn’s magnet pushes moons outward', 'Ice melts past 3 R'],
      0,
      'Tidal shear shreds big moons inside the Roche zone.'
    ),
    quiz: [
      Q('In 1994, Comet Shoemaker-Levy 9 broke into 21 fragments before hitting Jupiter because it…', ['Passed inside Jupiter’s Roche limit', 'Hit a satellite dish', 'Ran out of ice'], 0, 'Jupiter’s tidal stretch snapped the fragile comet apart.'),
      Q('Earth’s Moon sits at ~60 Earth radii—meaning it is…', ['Safely far outside Earth’s Roche limit (~2.9 R)', 'Inside the Roche limit', 'About to shred tomorrow'], 0, '60 R ≫ 2.9 R.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      x.fillStyle = '#0f172a';
      x.fillRect(34, 48, 572, 236);
      const px = 190;
      const cy = 166;
      const pr = 42;
      // Roche ring dashed boundary
      x.strokeStyle = '#f87171';
      x.setLineDash([5, 5]);
      x.lineWidth = 2;
      x.beginPath();
      x.arc(px, cy, pr * 2.44, 0, 2 * P);
      x.stroke();
      x.setLineDash([]);
      T(x, 'Roche Limit 2.44 R', px + pr * 2.44 + 8, 84, '#f87171', 12, 'left', 'bold ');

      // Orbit track ring
      const orbR = s.distR * pr;
      x.strokeStyle = '#475569';
      x.lineWidth = 1.5;
      x.beginPath();
      x.arc(px, cy, orbR, 0, 2 * P);
      x.stroke();

      // Giant Planet
      x.fillStyle = '#eab308';
      x.beginPath();
      x.arc(px, cy, pr, 0, 2 * P);
      x.fill();

      const ang = k.t0 == null ? 0 : p * 1.45 * P;
      const mx = px + Math.cos(ang) * orbR;
      const my = cy + Math.sin(ang) * orbR;
      if (c.torn && p > 0.35) {
        const spreadAng = 0.25 + (p - 0.35) * 2.4;
        for (let i = -8; i <= 8; i++) {
          const a = ang + (i / 8) * spreadAng;
          const dr = orbR + Math.sin(i * 3) * 8 * p;
          x.fillStyle = '#bae6fd';
          x.beginPath();
          x.arc(px + Math.cos(a) * dr, cy + Math.sin(a) * dr, 3.5, 0, 2 * P);
          x.fill();
        }
      } else {
        x.fillStyle = '#e2e8f0';
        x.beginPath();
        x.arc(mx, my, 14, 0, 2 * P);
        x.fill();
        T(x, 'Moon', mx, my - 20, '#e2e8f0', 11, 'center', 'bold ');
      }
      captionBanner(
        x,
        k,
        c.torn ? `Inside 2.44 R! Tidal gravity shreds the icy moon into sparkling rings.` : `Outside 2.44 R: self-gravity holds the orbiting moon intact!`,
        312
      );
    },
  },

  {
    id: 'fatigue_sn',
    topic: 'Materials & Engineering',
    lvl: 'Intermediate',
    name: 'Metal fatigue & S–N cycles',
    blurb: 'Flex a metal bracket millions of times to see why tiny repeated loads below breaking strength still snap parts over time!',
    btn: 'Flex cyclic test',
    dur: 3,
    snd: { w: 'sawtooth', a: 160, b: 240, d: 2, n: [262] },
    vars: [['stress', 'Cyclic stress amplitude', 120, 400, 20, 240, 'MPa']],
    calc: (s) => {
      // Steel endurance limit ~200 MPa -> below 200 MPa lasts infinite (10^7+); above drops exponentially
      const endurance = 200;
      const infinite = s.stress <= endurance;
      const cycles = infinite ? 1e7 : Math.round(1e7 * Math.pow(endurance / s.stress, 5.2));
      return { endurance, infinite, cycles };
    },
    formula: (s, c) => `Stress ${s.stress} MPa → Life = ${c.infinite ? '10,000,000+ cycles (Safe!)' : `${c.cycles.toLocaleString()} cycles`}`,
    main: (c) => ['Fatigue life', c.cycles, 'cycles'],
    read: (c) => [
      ['Endurance limit', '200 MPa (steel)'],
      ['Predicted cycles', c.infinite ? 'Infinite life (≥10⁷) ✓' : `${c.cycles.toLocaleString()} cycles`],
    ],
    idea: (s, c) =>
      `Even stress way below steel’s single-pull strength (500 MPa) grows microscopic cracks every cycle! Above steel’s 200 MPa endurance limit, ${s.stress} MPa snaps after ~${c.cycles.toLocaleString()} bends—keep bridges below 200 MPa for infinite life!`,
    goal: G(
      'Design a steel aircraft bracket with infinite fatigue life (below 200 MPa endurance limit).',
      ['Keep cyclic stress at or below 200 MPa.', 'Press Flex cyclic test.'],
      ['Set stress ≤ 200 MPa.'],
      (_s, c) => c.infinite,
      (s) => `At ${s.stress} MPa it fails early. Keep stress ≤ 200 MPa.`
    ),
    predict: Q(
      'Why does bending a paperclip back and forth 10 times snap it even though 1 bend didn’t break it?',
      ['Metal fatigue grows microscopic cracks with every flex cycle', 'Metal gets heavier', 'Air dissolves steel'],
      0,
      'Cyclic stress accumulates plastic micro-cracks.'
    ),
    quiz: [
      Q('Unlike steel (which has a flat endurance limit), aluminium alloys…', ['Have no true infinite-life limit — they always have a finite cycle count', 'Never fatigue', 'Heal overnight'], 0, 'That’s why airliner wings are inspected by flight-cycle hours!'),
      Q('Rounding sharp inside corners into smooth "fillets" improves fatigue life because…', ['It eliminates stress-concentration hotspots where cracks start', 'It adds weight', 'Paint sticks better'], 0, 'Smooth curves spread stress evenly.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.5 : k.p;
      const snapped = !c.infinite && k.t0 != null && p > 0.85;
      const flexAmp = (s.stress / 400) * 38;
      const bend = k.t0 == null ? flexAmp * 0.4 : snapped ? flexAmp : Math.sin(k.runClock * 18) * flexAmp;

      // Clamped steel bracket vice on left + flexing steel beam
      x.fillStyle = '#475569';
      x.fillRect(54, 98, 44, 140);
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.strokeRect(54, 98, 44, 140);

      // Flexing cantilever beam (snaps cleanly into 2 pieces if > 200 MPa at end)
      x.strokeStyle = c.infinite ? k.ok : k.no;
      x.lineWidth = 14;
      x.lineCap = 'butt';
      x.beginPath();
      x.moveTo(98, 168);
      if (snapped) {
        x.lineTo(132, 168);
        x.stroke();
        // Fallen broken tip
        x.beginPath();
        x.moveTo(148, 198);
        x.lineTo(340, 236);
        x.stroke();
        T(x, 'SNAP!', 140, 142, k.no, 16, 'center', 'bold ');
      } else {
        x.quadraticCurveTo(220, 168 + bend * 0.4, 340, 168 + bend);
        x.stroke();
        // Crack indicator near clamped root if above 200 MPa
        if (!c.infinite) {
          x.strokeStyle = '#ef4444';
          x.lineWidth = 2.5;
          const crackDepth = 4 + 10 * p;
          x.beginPath();
          x.moveTo(118, 161);
          x.lineTo(123, 161 + crackDepth);
          x.stroke();
        }
        arrow(x, 340, 114 + bend * 0.5, 340, 152 + bend, k.am, 3.5);
        T(x, `${s.stress} MPa`, 340, 102 + bend * 0.5, k.am, 13, 'center', 'bold ');
      }

      // Live Cycle Counter readout box on right
      const curCycles = Math.round(c.cycles * (k.t0 == null ? 1 : p));
      x.fillStyle = k.sf;
      x.strokeStyle = c.infinite ? k.ok : k.no;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(398, 90, 206, 150, 10);
      x.fill();
      x.stroke();
      T(x, 'Endurance Limit: 200 MPa', 501, 118, k.mu, 11.5, 'center', 'bold ');
      T(x, c.infinite ? '10,000,000+' : curCycles.toLocaleString(), 501, 170, c.infinite ? k.ok : k.no, 24, 'center', 'bold ');
      T(x, 'flex cycles to fail', 501, 196, k.ink, 12, 'center', 'bold ');
      T(x, c.infinite ? 'Infinite Steel Life ✓' : 'Micro-cracks growing!', 501, 222, c.infinite ? k.ok : k.no, 12, 'center', 'bold ');

      captionBanner(x, k, c.infinite ? 'Below 200 MPa: steel flexes virtually forever with zero crack growth!' : `Crack breaks bracket after ~${c.cycles.toLocaleString()} flex cycles!`, 312);
    },
  },

  {
    id: 'truss_force',
    topic: 'Materials & Engineering',
    lvl: 'Intermediate',
    name: 'Bridge truss triangle forces',
    blurb: 'Change a triangular bridge truss angle and see tension & compression spike when triangles are built too flat!',
    btn: 'Load truss bridge',
    dur: 2.5,
    snd: { w: 'triangle', a: 160, b: 280, d: 1.5, n: [330] },
    vars: [
      ['load', 'Center truck weight', 10, 50, 5, 20, 'kN'],
      ['ang', 'Diagonal strut angle θ', 15, 75, 5, 45, '°'],
    ],
    calc: (s) => {
      const rad = (s.ang * P) / 180;
      const strutComp = s.load / (2 * Math.sin(rad));
      const chordTens = strutComp * Math.cos(rad);
      return { strutComp, chordTens, safe: strutComp <= 30 };
    },
    formula: (s, c) => `Strut = (${s.load}÷2) ÷ sin(${s.ang}°) = ${f(c.strutComp, 1)} kN · Bottom chord = ${f(c.chordTens, 1)} kN`,
    main: (c) => ['Strut compression', c.strutComp, 'kN'],
    read: (c) => [
      ['Diagonal compression', `${f(c.strutComp, 1)} kN`],
      ['Bottom tension chord', `${f(c.chordTens, 1)} kN`],
    ],
    idea: (s, c) =>
      `Triangles keep bridges rigid without bending! Because vertical support equals F·sin(θ), a shallow ${s.ang}° truss multiplies strut compression (${f(c.strutComp, 1)} kN) hugely compared to tall 60° triangles!`,
    goal: G(
      'Support a 30 kN truck safely keeping diagonal strut compression ≤ 20 kN.',
      ['Set truck load to 30 kN.', 'Steepen the truss angle until strut force ≤ 20 kN.', 'Press Load truss bridge.'],
      ['15 ÷ sin(θ) ≤ 20 → sin(θ) ≥ 0.75 → try θ ≥ 50°.'],
      (s, c) => s.load >= 30 && c.strutComp <= 20,
      (s, c) => `Load ${s.load} kN, strut ${f(c.strutComp, 1)} kN. Make load ≥ 30 kN with steeper angle (strut ≤ 20 kN).`
    ),
    predict: Q(
      'Why are bridges and cranes built out of TRIANGLES instead of rectangles?',
      ['A triangle’s angles are locked unless a side stretches or buckles', 'Triangles float on rivers', 'Steel only welds at 60°'],
      0,
      'Rectangles fold into parallelograms easily; triangles stay rigid.'
    ),
    quiz: [
      Q('Making a truss bridge VERY flat and low (tiny angle θ = 15°) causes member forces to…', ['Skyrocket dangerously (1 / sin 15° ≈ 3.9×)', 'Vanish to zero', 'Turn negative'], 0, 'Vertical component requires massive diagonal tension/compression.'),
      Q('Under top deck weight, the slanted top struts of a simple roof truss feel…', ['Compression (squashed)', 'Zero force', 'Gravity reversal'], 0, 'Top chords push inward while the bottom floor chord pulls in tension.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const halfSpan = 210;
      const h = Math.min(185, halfSpan * Math.tan((s.ang * P) / 180) * 0.55);
      const ax = 110;
      const bx = 530;
      const base = 246;
      const cx = 320;
      const sag = (c.strutComp / 30) * 8 * p;
      const cy = base - h + sag;

      // Bottom tension chord
      x.strokeStyle = k.ac;
      x.lineWidth = 8;
      x.beginPath();
      x.moveTo(ax, base);
      x.lineTo(bx, base);
      x.stroke();

      // Diagonal compression struts
      x.strokeStyle = c.strutComp > 30 ? k.no : k.am;
      x.lineWidth = 8;
      x.beginPath();
      x.moveTo(ax, base);
      x.lineTo(cx, cy);
      x.lineTo(bx, base);
      x.stroke();

      // Animated heavy truck driving to center peak
      const truckX = 150 + (cx - 150) * Math.min(1, p * 1.3);
      T(x, '🚚', truckX, cy - 18, k.ink, 26, 'center');
      arrow(x, cx, cy - 66, cx, cy - 14, k.no, 5);
      T(x, `${s.load} kN`, cx, cy - 72, k.no, 15, 'center', 'bold ');
      T(x, `Comp: ${f(c.strutComp * p, 1)} kN`, 200, cy + h * 0.45, k.am, 14, 'right', 'bold ');
      T(x, `Tension: ${f(c.chordTens * p, 1)} kN`, 320, base + 24, k.ac, 14, 'center', 'bold ');
      captionBanner(x, k, 'Steeper triangles carry loads directly with far lower internal stress!', 312);
    },
  },
];
