import type { SimDef } from '../types/sim';
import { f, fm, makeExpLab } from './expLabFactory';
import { G, Q } from '../utils/simLogic';

export const SIMS_EXPAND_6: SimDef[] = [
  // ===== Brain & Mind (+13 -> 20) =====
  makeExpLab({
    id: 'brain_myelin_speed',
    topic: 'Brain & Mind',
    lvl: 'Intermediate',
    name: 'Nerve myelin saltatory spike speed',
    blurb: 'Wrap an axon in fatty myelin insulation—watch slow 2 m/s bare nerve impulses leap 100 m/s across Nodes of Ranvier!',
    btn: 'Fire nerve impulse',
    vars: [
      ['myelin', 'Myelin sheath insulation %', 0, 100, 10, 80, '%'],
      ['diamUm', 'Axon fiber diameter', 2, 16, 2, 10, 'µm'],
    ],
    calc: (s) => {
      const mps = (0.8 + s.diamUm * 0.25) * (1 + Math.pow(s.myelin / 100, 1.5) * 26);
      const msFoot = (1.5 / mps) * 1000;
      return { mps, msFoot };
    },
    formula: (s, c) => `${s.myelin}% Myelin (${s.diamUm} µm) → Nerve Signal = ${f(c.mps, 1)} m/s (${f(c.msFoot, 1)} ms foot-to-brain!)`,
    main: (c) => ['Conduction speed', c.mps, 'm/s'],
    read: (c) => [
      ['Spike speed', `${f(c.mps, 1)} m/s`],
      ['Toe-to-brain delay', `${f(c.msFoot, 1)} ms`],
    ],
    idea: (_s, c) =>
      `Without fatty myelin insulation, squid nerves must grow 1 millimeter thick just to reach 25 m/s! Human myelin lets microscopic 10 µm fibers leap Node-to-Node at ${f(c.mps, 1)} m/s!`,
    goal: G(
      'Speed up spinal reflexes past 75 m/s so a toe stub reaches the brain in < 20 ms!',
      ['Wrap nerve tightly in full 90–100% myelin insulation.', 'Pick wide motor axon fiber (≥ 10 µm).', 'Press Fire nerve impulse.'],
      ['100% myelin + 10 µm gives 89 m/s (~16.8 ms)!'],
      (_s, c) => c.mps >= 75,
      (_s, c) => `Speed=${f(c.mps, 1)} m/s. Boost myelin & axon width past 75 m/s!`
    ),
    predict: Q('How does Myelin multiply nerve speed 30× without making spinal cords giant like tree trunks?', ['Electrical jumps ("Saltatory conduction") skip insulated sections between Nodes of Ranvier', 'Myelin acts as laser light', 'Neurons shrink distance'], 0, 'Spanish/Latin "saltare" = to leap cleanly node-to-node!'),
    quiz: [
      Q('Why do demyelinating diseases like Multiple Sclerosis slow or scramble reflexes?', ['Exposed leaking axon patches stall action potentials between nodes', 'Bones melt', 'Muscles double'], 0, 'Lost insulation causes signal drop-out!'),
      Q('Practicing piano or soccer repetitively improves skill smoothly partly because…', ['Oligodendrocytes wrap thicker myelin around heavily used brain pathways!', 'Skulls thin out', 'Blood stops'], 0, 'Use literally upgrades brain wiring speed!'),
    ],
    viz: (s, c) => ({
      kind: 'neuralGrid',
      nodes: ['Dendrite', 'Axon Hill', 'Node 1', 'Node 2', 'Synapse'],
      activeNodes: 5,
      signalSpeed: Math.max(0.5, c.mps / 35),
      col: '#0d9488',
      step1: `Myelin ${s.myelin}% · ${s.diamUm} µm`,
      step2: `${f(c.mps, 1)} m/s Jump ✓`,
      banner: 'Myelin lets action potentials leap swiftly between Nodes of Ranvier!',
    }),
  }),
  makeExpLab({
    id: 'brain_spacing_effect',
    topic: 'Brain & Mind',
    lvl: 'Beginner',
    name: 'Cramming vs spaced-repetition recall',
    blurb: 'Study the exact same 4 hours: one sleepless midnight cram vs four 1-hour spaced reviews across days!',
    btn: 'Test exam memory',
    vars: [
      ['spaces', 'Distinct review days (1=Cram..5=Spaced)', 1, 5, 1, 4, 'days'],
      ['sleep', 'Hours night sleep', 4, 9, 1, 8, 'hrs'],
    ],
    calc: (s) => {
      const recallPct = Math.min(96, Math.round(28 + s.spaces * 11 + (s.sleep - 4) * 4));
      return { recallPct };
    },
    formula: (s, c) => `${s.spaces} Study Days · ${s.sleep}h Sleep → 30-Day Recall = ${c.recallPct}%`,
    main: (c) => ['Exam retention', c.recallPct, '%'],
    read: (c) => [
      ['Month-later recall', `${c.recallPct}%`],
      ['Verdict', c.recallPct >= 80 ? 'Hippocampus locked ✓' : 'Forgotten fast!'],
    ],
    idea: (_s, c) =>
      `Each spaced recall right as a memory starts fading signals your brain "Keep this long-term!"—delivering ${c.recallPct}% retention with ZERO extra total study minutes!`,
    goal: G(
      'Score ≥ 85% long-term retention one month later using smart neuroscience timing.',
      ['Space study across ≥ 4 days instead of 1-night cramming.', 'Sleep ≥ 7 hours so REM consolidates synapses.', 'Press Test exam memory.'],
      ['4 spaced days + 8 hrs sleep = 88% recall!'],
      (_s, c) => c.recallPct >= 85,
      (_s, c) => `Retention=${c.recallPct}%. Use ≥ 4 spaced days and ≥ 7h sleep!`
    ),
    predict: Q('Why does testing yourself with flashcards beat silently rereading highlighted notes 3×?', ['Active retrieval effort strengthens synaptic pathways far more than passive familiarity ("illusion of competence")', 'Paper reflects ink', 'Highlighting erases cones'], 0, 'Desirable difficulty locks durable long-term recall!'),
    quiz: [
      Q('During deep & REM sleep after studying, your hippocampus…', ['Replays the day’s memory patterns into neocortex storage at high speed!', 'Deletes all facts', 'Turns off neurons'], 0, 'Pulling all-nighters sabotages consolidation!'),
      Q('Who discovered the Spacing Effect & Forgetting Curve in 1885?', ['Hermann Ebbinghaus', 'Isaac Newton', 'Charles Darwin'], 0, 'Tested thousands of nonsense syllables empirically!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Review Spacing', value: s.spaces, max: 5, text: `${s.spaces} days` },
        { label: 'Sleep Health', value: s.sleep, max: 9, text: `${s.sleep} hrs` },
        { label: '30-Day Recall', value: c.recallPct, max: 100, text: `${c.recallPct}%`, col: '#059669' },
      ],
      dialPct: c.recallPct / 100,
      dialTitle: 'RETENTION',
      dialText: `${c.recallPct}%`,
      step1: `${s.spaces} Days · ${s.sleep}h Sleep`,
      step2: `${c.recallPct}% Remembered`,
      banner: 'Spaced retrieval + real sleep multiplies exam recall with equal study hours!',
    }),
  }),
  makeExpLab({
    id: 'brain_fitts_law_tap',
    topic: 'Brain & Mind',
    lvl: 'Intermediate',
    name: 'Fitts’s Law target tap speed & button size',
    blurb: 'Time how fast your finger or cursor lands on tiny faraway close buttons vs generous nearby targets!',
    btn: 'Tap target button',
    vars: [
      ['dist', 'Pointer travel distance D', 40, 400, 40, 200, 'px'],
      ['width', 'Button width W', 12, 120, 12, 48, 'px'],
    ],
    calc: (s) => {
      const idxDiff = Math.log2(1 + s.dist / s.width);
      const ms = Math.round(120 + 160 * idxDiff);
      return { idxDiff, ms };
    },
    formula: (s, c) => `D=${s.dist}px, W=${s.width}px → Index ID=${f(c.idxDiff, 2)} bits · Tap = ${c.ms} ms`,
    main: (c) => ['Tap time', c.ms, 'ms'],
    read: (c) => [
      ['Difficulty index', `${f(c.idxDiff, 2)} bits`],
      ['Average movement time', `${c.ms} ms`],
    ],
    idea: (_s, c) =>
      `Paul Fitts proved aiming speed drops logarithmically with Distance / Target-Width (${c.ms} ms)! Doubling tiny mobile tap icons cuts misclicks dramatically without needing slower careful aiming.`,
    goal: G(
      'Make an effortless thumb tap under 310 ms across a 240 px screen leap!',
      ['Keep distance at ≥ 240 px.', 'Widen your button target cleanly past 84 px.', 'Press Tap target button.'],
      ['240 px leap onto 96 px button takes ~300 ms!'],
      (s, c) => s.dist >= 240 && c.ms <= 310,
      (_s, c) => `Tap=${c.ms} ms. Keep D ≥ 240 px and widen button W ≥ 96 px!`
    ),
    predict: Q('Why do macOS/Windows corner menus and screen-edge scrollbars feel almost impossible to overshoot?', ['A screen edge acts as an infinitely wide target W = ∞, dropping Fitts’s aiming difficulty cleanly!', 'Corners freeze mice', 'Buttons magnetize'], 0, 'Infinite edge backstops catch fast flicks effortlessly!'),
    quiz: [
      Q('Minimum recommended mobile touch-target size (Apple/Google HIG) sits near…', ['44–48 px (~9 mm fingertip width)', '8 px', '200 px'], 0, 'Prevents fat-finger mis-taps on phones!'),
      Q('In Fitts’s Law MT = a + b log₂(1 + D/W), shrinking a tiny "X" close button by 4× makes it…', ['Much slower and far harder to hit accurately', 'Faster', 'Invisible'], 0, 'Tiny targets spike error rates and motor strain.'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'arc',
      angleRad: 0.7,
      radiusPct: Math.min(1, s.dist / 400),
      speedScale: 1.4,
      emoji: '👆',
      centerLabel: `${s.dist}px → ${s.width}px (${c.ms}ms)`,
      step1: `Gap ${s.dist}px → W=${s.width}px`,
      step2: `${c.ms} ms Landed ✓`,
      banner: 'Big nearby buttons slash finger travel milliseconds and end frustrating misclicks!',
    }),
  }),
  makeExpLab({
    id: 'brain_weber_fechner',
    topic: 'Brain & Mind',
    lvl: 'Intermediate',
    name: 'Weber’s Law: Just Noticeable Difference',
    blurb: 'Can your hand spot +10 g resting on a featherweight phone vs a heavy 5 kg dumbbell? Human senses judge RELATIVE ratios!',
    btn: 'Compare lifted weights',
    vars: [['baseG', 'Starting weight held in hand', 100, 5000, 100, 500, 'g']],
    calc: (s) => {
      // Weber fraction for lifted weight k ~ 0.02..0.05 -> use 5% (0.05) clear demonstration
      const jndG = Math.round(s.baseG * 0.05);
      return { jndG };
    },
    formula: (s, c) => `Holding ${s.baseG} g → Must add Δ = +${c.jndG} g (5% Weber step) before hand notices!`,
    main: (c) => ['Minimum detectable Δ', c.jndG, 'g'],
    read: (c) => [
      ['Just Noticeable Diff (5%)', `+${c.jndG} g`],
      ['Test 10g coin added?', c.jndG <= 10 ? 'Felt immediately ✓' : 'Completely imperceptible!'],
    ],
    idea: (_s, c) =>
      `Adding a 10 g marble onto a 100 g cup feels obvious (+10%), whereas adding that exact same 10 g onto a 5 kg dumbbell vanishes completely—requiring +${c.jndG} g before nerves detect the jump!`,
    goal: G(
      'Demonstrate why heavy lifting hides huge gram jumps: reach a threshold ≥ 200 g Just Noticeable Difference!',
      ['Lift a heavy starting weight ≥ 4,000 g.', 'Press Compare lifted weights.'],
      ['4,000 g × 5% = 200 g!'],
      (_s, c) => c.jndG >= 200,
      (_s, c) => `JND=${c.jndG} g. Increase base weight ≥ 4,000 g!`
    ),
    predict: Q('A shopper notices a $2 price hike on a $5 coffee instantly, yet barely notices a $2 difference on a $200 jacket because…', ['Human value & sensory perception obey Weber’s Law proportional percentage ratios!', 'Jackets add tax', 'Coffee buyers count cents'], 0, 'Relative percentage ΔI / I governs loudness, brightness, weights, AND prices!'),
    quiz: [
      Q('Ernst Weber & Gustav Fechner founded Psychophysics showing internal sensation grows…', ['Logarithmically with stimulus intensity', 'Steeper than exponential', 'Randomly'], 0, 'Explains decibels for sound & stellar magnitudes for brightness!'),
      Q('Spotlighting a single lit match feels blinding in pitch-black caves yet invisible at noon beach sun due to…', ['High daytime background luminance raising the ΔL threshold dramatically', 'Sunlight eats flames', 'Matches burn cooler'], 0, 'Same Weber fraction ΔI / I!'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: 'Base Weight',
      rightLbl: 'Base + Δ (JND)',
      leftVal: s.baseG,
      rightVal: s.baseG + c.jndG,
      unit: 'g',
      tiltDeg: 7,
      step1: `Holding ${s.baseG} g`,
      step2: `Need +${c.jndG} g to feel`,
      banner: 'Nerves measure proportional % change — 50 g rocks feel huge in light hands, invisible on barbells!',
    }),
  }),
  makeExpLab({
    id: 'brain_circadian_blue',
    topic: 'Brain & Mind',
    lvl: 'Beginner',
    name: 'Late-night screen glow & melatonin clock',
    blurb: 'Scroll bright 6500K cool-white phone light at 11 PM—watch pineal melatonin sleep hormone suppress steeply!',
    btn: 'Test screen glow',
    vars: [
      ['lux', 'Bedtime screen brightness', 10, 300, 20, 150, 'lux'],
      ['warm', 'Night-Shift amber filter', 0, 100, 10, 20, '%'],
    ],
    calc: (s) => {
      const blueHit = s.lux * (1 - s.warm / 130);
      const melPct = Math.max(12, Math.round(100 - blueHit * 0.42));
      return { blueHit, melPct };
    },
    formula: (_s, c) => `Blue Melanopsin Signal ${f(c.blueHit, 0)} → Night Melatonin = ${c.melPct}%`,
    main: (c) => ['Melatonin intact', c.melPct, '%'],
    read: (c) => [
      ['Natural sleep melatonin', `${c.melPct}%`],
      ['Circadian rhythm', c.melPct >= 85 ? 'Sleepy circadian cue intact ✓' : 'Body clock tricked as noon!'],
    ],
    idea: (_s, c) =>
      `Special blue-sensitive retina ipRGC cells tell your brain’s master clock whether the sky is midday blue or evening amber! Dimming screens + warm amber filter preserves ${c.melPct}% melatonin naturally.`,
    goal: G(
      'Protect ≥ 90% natural nighttime melatonin when checking a quick message before bed.',
      ['Dim phone screen down cleanly (≤ 30 lux).', 'Turn Night-Shift warm amber filter ≥ 70%.', 'Press Test screen glow.'],
      ['30 lux + 70% Night-Shift preserves ~94% melatonin!'],
      (_s, c) => c.melPct >= 90,
      (_s, c) => `Melatonin=${c.melPct}%. Dim screen ≤ 30 lux and turn Night-Shift high!`
    ),
    predict: Q('Which eye photoreceptors signal your SCN circadian brain clock about morning vs midnight light—even in some blind individuals?', ['Intrinsically photosensitive Retinal Ganglion Cells (ipRGCs) tuned to ~480 nm cyan-blue', 'Color red cones only', 'Eyelids'], 0, 'Melanopsin circadian ganglion cells wired straight to pineal control!'),
    quiz: [
      Q('Stepping outside into bright 10,000+ lux morning sunlight right after waking helps sleep TONIGHT because…', ['Starts the ~15-hour timer cleanly for evening melatonin rise AND wakes alertness!', 'Makes eyes tired', 'Adds Vitamin C'], 0, 'Strong daytime/nighttime contrast anchors circadian clocks!'),
      Q('Cool 6500K office LEDs peak near…', ['~460–480 nm blue light (strongly alerting!)', 'Infrared heat', 'Deep crimson'], 0, 'Warm 2700K evening bulbs relax circadian clocks naturally.'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Screen Blue Hit', value: Math.min(250, c.blueHit), max: 250, text: `${f(c.blueHit, 0)} eq`, col: '#2563eb' },
        { label: 'Melatonin %', value: c.melPct, max: 100, text: `${c.melPct}%`, col: c.melPct >= 85 ? '#059669' : '#dc2626' },
      ],
      dialPct: c.melPct / 100,
      dialTitle: 'MELATONIN',
      dialText: `${c.melPct}%`,
      step1: `${s.lux} lux · ${s.warm}% Amber`,
      step2: `${c.melPct}% Intact`,
      banner: 'Dimming screens + shifting away from 480nm blue keeps nighttime melatonin flowing!',
    }),
  }),
  makeExpLab({
    id: 'brain_yerkes_arousal',
    topic: 'Brain & Mind',
    lvl: 'Intermediate',
    name: 'Yerkes-Dodson focus vs test anxiety curve',
    blurb: 'Compare sleepy boredom, peak energized focus, and panicky exam stress—find your inverted-U sweet spot!',
    btn: 'Measure focus zone',
    vars: [['arousal', 'Adrenaline / pressure level', 1, 10, 1, 6, 'lvl']],
    calc: (s) => {
      const perf = Math.round(100 - Math.pow(s.arousal - 5.5, 2) * 3.8);
      const state = s.arousal <= 3 ? 'Drowsy & Bored' : s.arousal <= 7 ? 'Flow State Peak ✓' : 'Panicky Tunnel Choke!';
      return { perf, state };
    },
    formula: (s, c) => `Pressure ${s.arousal}/10 → Cognitive Score = ${c.perf}% (${c.state})`,
    main: (c) => ['Task performance', c.perf, '%'],
    read: (c) => [
      ['Test / stage performance', `${c.perf}%`],
      ['Mental zone', c.state],
    ],
    idea: (_s, c) =>
      `Zero pressure leaves minds wandering; frantic panic hijacks working memory! Moderate energetic challenge near 5–6/10 hits ${c.perf}% ("Flow State")—which is why slow breathing calms stage fright cleanly.`,
    goal: G(
      'Enter the elite ≥ 96% "Flow State" cognitive performance sweet spot!',
      ['Balance adrenaline calmly into the middle zone (5 or 6).', 'Press Measure focus zone.'],
      ['Level 5 or 6 delivers 99% peak!'],
      (_s, c) => c.perf >= 96,
      (_s, c) => `Score=${c.perf}%. Dial arousal calmly to 5 or 6!`
    ),
    predict: Q('Why do world-class musicians & surgeons perform slow box-breathing right before going onstage?', ['Stepping high panic arousal gently BACK down toward optimal 5–6 mid-curve restores prefrontal working memory!', 'Oxygen stops heartbeats', 'Breathing lowers IQ'], 0, 'Sliding left from 9 → 6 restores calm precision!'),
    quiz: [
      Q('For complex creative math/coding puzzles vs simple brute running, the inverted-U peak shifts…', ['Toward calmer, lower arousal (high panic hurts complex thought fastest!)', 'To extreme panic 10', 'To zero sleep'], 0, 'Complex tasks require calm prefrontal bandwidth.'),
      Q('Who mapped this classic Inverted-U arousal/performance law in 1908?', ['Robert Yerkes & John Dodson', 'Ivan Pavlov', 'Carl Jung'], 0, 'Universal human performance psychology law!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 1,
      xMax: 10,
      yMin: 10,
      yMax: 105,
      xLabel: 'Arousal / Stress Level (1 Sleepy → 10 Panic)',
      yLabel: 'Focus Performance (%)',
      fn: (a) => 100 - Math.pow(a - 5.5, 2) * 3.8,
      curX: s.arousal,
      curLabel: `Lvl ${s.arousal}: ${c.perf}%`,
      targetY: 95,
      targetLabel: 'Optimal Flow Zone',
      step1: `Stress Level ${s.arousal}/10`,
      step2: c.state,
      banner: 'Too relaxed naps; extreme stress chokes — balanced moderate drive unlocks Flow!',
    }),
  }),
  makeExpLab({
    id: 'brain_saccade_blind',
    topic: 'Brain & Mind',
    lvl: 'Intermediate',
    name: 'Foveal sharpness vs peripheral motion sight',
    blurb: 'Discover why ONLY the tiny thumb-sized center of your gaze sees sharp text while outer edges detect sneaky predators!',
    btn: 'Test retinal gaze',
    vars: [['degOff', 'Angle away from center gaze', 0, 60, 5, 5, '°']],
    calc: (s) => {
      const acuityPct = Math.round(Math.max(4, 100 / (1 + Math.pow(s.degOff / 4.5, 1.4))));
      return { acuityPct };
    },
    formula: (s, c) => `${s.degOff}° off gaze center → Sharp Text Acuity = ${c.acuityPct}%`,
    main: (c) => ['Reading sharpness', c.acuityPct, '%'],
    read: (c) => [
      ['Sharp detail acuity', `${c.acuityPct}%`],
      ['Can you read this word?', c.acuityPct >= 60 ? 'Crisp Fovea ✓' : 'Blurry Peripheral Guess!'],
    ],
    idea: (s, c) =>
      `Even just 10° off center, visual acuity plunges to ~25%! Rapid eye flicks ("saccades", ~3/sec) stitch tiny 2° sharp foveal snapshots into the illusion of HD panoramic vision.`,
    goal: G(
      'Demonstrate peripheral drop-off: test 30° off-axis gaze where reading acuity crashes below 10%.',
      ['Shift gaze test target ≥ 30° away from center.', 'Press Test retinal gaze.'],
      ['At 30° off-axis, reading sharpness drops to ~6%!'],
      (s, c) => s.degOff >= 30 && c.acuityPct <= 10,
      (_s, c) => `Acuity=${c.acuityPct}%. Look ≥ 30° away from center!`
    ),
    predict: Q('Why do stargazers glimpse faint dim stars BETTER by looking slightly TO THE SIDE ("averted vision")?', ['Outer retina rods outnumber center cones ~20:1 and detect faint twilight photons far better!', 'Tears bend stars', 'Side eyelids open wider'], 0, 'Center Fovea loves bright color detail; Peripheral Rods excel in dim starlight!'),
    quiz: [
      Q('Hold your thumbnail out at arm’s length: it covers roughly the ENTIRE width of your razor-sharp…', ['Fovea (~2 degrees visual angle!)', 'Whole 180° room', 'Blind spot only'], 0, 'Try reading a book word 3 lines below your stare without shifting eyes!'),
      Q('How do our eyes jump smoothly across lines of text?', ['Rapid ballistic jumps called Saccades + brief 250 ms fixations', 'Continuous smooth zoom', 'Eyelids blinking'], 0, 'Your brain actually blanks out blur DURING each tiny jump!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 0,
      xMax: 60,
      yMin: 0,
      yMax: 105,
      xLabel: 'Degrees Off Center Gaze (°)',
      yLabel: 'Visual Sharpness (%)',
      fn: (d) => 100 / (1 + Math.pow(d / 4.5, 1.4)),
      curX: s.degOff,
      curLabel: `${s.degOff}°: ${c.acuityPct}%`,
      step1: `${s.degOff}° Off Gaze Center`,
      step2: `${c.acuityPct}% Detail Clarity`,
      banner: 'Sharp color vision spans only ~2° center fovea; fast eye saccades scan the world!',
    }),
  }),
  makeExpLab({
    id: 'brain_attentional_blink',
    topic: 'Brain & Mind',
    lvl: 'Intermediate',
    name: 'Multitasking switch cost & focus tax',
    blurb: 'Watch mental productivity plunge every time phone notifications force your prefrontal cortex to reload task rules!',
    btn: 'Simulate task switches',
    vars: [['pingsHr', 'Phone / Slack interruptions per hour', 0, 30, 2, 12, 'pings/h']],
    calc: (s) => {
      // ~90 sec cognitive reload penalty per distraction capped at 80%
      const lostPct = Math.min(78, Math.round(s.pingsHr * 2.5));
      const deepPct = 100 - lostPct;
      return { lostPct, deepPct };
    },
    formula: (s, c) => `${s.pingsHr} Pings/hr → ${c.lostPct}% Time Lost Switching · Deep Focus = ${c.deepPct}%`,
    main: (c) => ['Deep work kept', c.deepPct, '%'],
    read: (c) => [
      ['Effective deep work output', `${c.deepPct}%`],
      ['Context-switch tax', `−${c.lostPct}% brain capacity`],
    ],
    idea: (_s, c) =>
      `Brains don’t truly run two complex thoughts at once—they rapidly swap memory contexts like thrashing computer RAM! Cutting pings restores ${c.deepPct}% uninterrupted problem solving.`,
    goal: G(
      'Recover at least 95% Deep Work brain capacity using Do-Not-Disturb focus blocks.',
      ['Mute random pings down ≤ 2 per hour.', 'Press Simulate task switches.'],
      ['0–2 pings/hr preserves 95–100% Deep Work!'],
      (_s, c) => c.deepPct >= 95,
      (_s, c) => `Deep output=${c.deepPct}%. Cut pings ≤ 2/hr!`
    ),
    predict: Q('Wait—even glancing 5 seconds at an incoming text notification steals several minutes of study flow because…', ['"Attention residue" leaves working memory half-stuck thinking about the text instead of your math problem!', 'Eyes tire out', 'Screens dim'], 0, 'Sophie Leroy’s "Attention Residue" research!'),
    quiz: [
      Q('Batching messages into two scheduled 15-minute windows daily instead of constant popups…', ['Slashes switch-cost fatigue and finishes tasks ~40% faster cleanly!', 'Deletes texts', 'Halves reading speed'], 0, 'Protect uninterrupted 45–90 minute deep blocks!'),
      Q('When humans think they "multitask" listening to fast podcasts while writing tricky essays, comprehension drops because…', ['Both tasks compete for the exact same narrow language bottleneck in prefrontal cortex', 'Ears block fingers', 'Chairs wobble'], 0, 'Instrumental music works smoother than lyrics while writing!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Deep Focus Kept', value: c.deepPct, max: 100, text: `${c.deepPct}%`, col: '#059669' },
        { label: 'Switch Waste', value: c.lostPct, max: 100, text: `${c.lostPct}%`, col: '#dc2626' },
      ],
      dialPct: c.deepPct / 100,
      dialTitle: 'DEEP WORK',
      dialText: `${c.deepPct}%`,
      step1: `${s.pingsHr} Pings / hour`,
      step2: `${c.deepPct}% True Focus`,
      banner: 'Every tiny phone buzz leaves attention residue; batched focus recovers huge brainpower!',
    }),
  }),
  makeExpLab({
    id: 'brain_hermann_hebb',
    topic: 'Brain & Mind',
    lvl: 'Intermediate',
    name: 'Hebbian plasticity ("Fire together, wire together")',
    blurb: 'Co-fire two paired neurons repeatedly—watch synaptic connection weight grow stronger so cues trigger memories automatically!',
    btn: 'Train neural bond',
    vars: [['reps', 'Co-firing practice trials', 1, 40, 2, 16, 'trials']],
    calc: (s) => {
      const weight = Math.min(100, Math.round(100 * (1 - Math.exp(-s.reps / 14))));
      return { weight };
    },
    formula: (s, c) => `${s.reps} Co-firings → Synaptic Weight = ${c.weight}%`,
    main: (c) => ['Synaptic strength', c.weight, '%'],
    read: (c) => [
      ['Long-term potentiation', `${c.weight}%`],
      ['Recall ease', c.weight >= 85 ? 'Automatic habit / reflex ✓' : 'Still building pathway'],
    ],
    idea: (_s, c) =>
      `Donald Hebb predicted in 1949 that neurons firing together literally grow extra AMPA glutamate receptors between them—strengthening signals here up to ${c.weight}% (LTP)!`,
    goal: G(
      'Wire an automatic 90%+ fluent synaptic pathway through consistent co-firing practice.',
      ['Run ≥ 34 co-firing practice repetitions.', 'Press Train neural bond.'],
      ['34+ repetitions cross 91% synaptic strength!'],
      (_s, c) => c.weight >= 90,
      (_s, c) => `Strength=${c.weight}%. Practice ≥ 34 reps!`
    ),
    predict: Q('Why can a pianist suddenly play a memorized song effortlessly while chatting, once practiced 1,000 times?', ['Long-term potentiation wired robust automatic neural chains needing minimal conscious effort', 'Keys remember fingers', 'Muscles think alone'], 0, 'Hebbian plasticity transfers skill into fast automatic circuits!'),
    quiz: [
      Q('Who summarized synaptic learning as "Cells that fire together, wire together"?', ['Donald Hebb (1949)', 'Galileo', 'Gregor Mendel'], 0, 'Cornerstone of both neuroscience and modern AI neural weights!'),
      Q('Conversely, unused old pathways weaken cleanly ("Synaptic Pruning") to…', ['Keep brain energy efficient and tidy out noise!', 'Shrink skulls', 'Lose sleep'], 0, 'Use-it-or-prune-it keeps learning flexible.'),
    ],
    viz: (s, c) => ({
      kind: 'neuralGrid',
      nodes: ['Cue Sound', 'Sensory', 'Hippocampus', 'Cortex', 'Habit Fire'],
      activeNodes: Math.min(5, Math.max(1, Math.ceil(c.weight / 20))),
      signalSpeed: 0.7 + c.weight / 60,
      col: '#0d9488',
      step1: `${s.reps} Practice Trials`,
      step2: `Weight ${c.weight}%`,
      banner: 'Repeated co-firing adds real synapse receptors — skills wire physically stronger!',
    }),
  }),
  makeExpLab({
    id: 'brain_placebo_expect',
    topic: 'Brain & Mind',
    lvl: 'Beginner',
    name: 'Double-blind trials & placebo expectation',
    blurb: 'Watch brain endorphins ease real symptoms ~30% just from trusting care—discover why science MUST test against fake sugar pills!',
    btn: 'Run clinical trial',
    vars: [
      ['trust', 'Patient belief & ritual strength', 0, 100, 10, 60, '%'],
      ['drug', 'Active molecule efficacy', 0, 60, 10, 40, '%'],
    ],
    calc: (s) => {
      const placeboDrop = Math.round(s.trust * 0.3);
      const totalRelief = Math.min(95, placeboDrop + s.drug);
      const trueDiff = totalRelief - placeboDrop;
      return { placeboDrop, totalRelief, trueDiff };
    },
    formula: (_s, c) => `Placebo ${c.placeboDrop}% + Real Drug ${c.trueDiff}% = ${c.totalRelief}% Relief`,
    main: (c) => ['True drug margin', c.trueDiff, '%'],
    read: (c) => [
      ['Total symptom relief', `${c.totalRelief}%`],
      ['Sugar-pill placebo baseline', `${c.placeboDrop}%`],
    ],
    idea: (_s, c) =>
      `Even inert sugar pills trigger real brain endorphins & dopamine drops (${c.placeboDrop}%!)—which is why Randomized Double-Blind trials compare drugs STRICTLY against matched placebos!`,
    goal: G(
      'Prove a medicine works genuinely above strong placebo bias (true margin ≥ 50% even when belief is 100%).',
      ['Set patient expectation belief to 100%.', 'Demand strong genuine molecular efficacy beating placebo cleanly by ≥ 50%.', 'Press Run clinical trial.'],
      ['Keep belief 100% and raise real molecule effect ≥ 50%!'],
      (s, c) => s.trust >= 100 && c.trueDiff >= 50,
      (s, c) => `True drug margin=${c.trueDiff}%. Test under 100% trust and push real drug ≥ 50%!`
    ),
    predict: Q('Why are gold-standard clinical drug trials "DOUBLE-blind" (neither patient NOR doctor knows who gets real vs fake pill)?', ['Doctors’ unconscious smiles or extra attention could otherwise bias patient belief and symptom scoring', 'So pills weigh equally', 'Saves pharmacy costs'], 0, 'Eliminates BOTH expectation bias and observer bias!'),
    quiz: [
      Q('Wait—does the Placebo Effect mean people are "faking" relief?', ['No! Brain scans show expectation releases real natural pain-blocking endorphins!', 'Yes always', 'Only for headaches'], 0, 'Brain expectation produces measurable neurochemistry!'),
      Q('Testing a new vitamin WITHOUT any placebo comparison group fails because…', ['Natural recovery + expectation bias make weak useless pills look effective!', 'People dislike water', 'Stats crash'], 0, 'Always isolate true treatment vs control!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Placebo Baseline', value: c.placeboDrop, max: 100, text: `${c.placeboDrop}%`, col: '#94a3b8' },
        { label: 'True Drug Bonus', value: c.trueDiff, max: 100, text: `+${c.trueDiff}%`, col: '#059669' },
        { label: 'Total Relief', value: c.totalRelief, max: 100, text: `${c.totalRelief}%` },
      ],
      dialPct: c.trueDiff / 60,
      dialTitle: 'TRUE SIGNAL',
      dialText: `+${c.trueDiff}%`,
      step1: `Placebo: ${c.placeboDrop}%`,
      step2: `Real Drug: +${c.trueDiff}%`,
      banner: 'Double-blind control pills subtract expectation glow to expose real chemical efficacy!',
    }),
  }),
  makeExpLab({
    id: 'brain_mcgurk_audio',
    topic: 'Brain & Mind',
    lvl: 'Beginner',
    name: 'Multisensory Bayes fusion (McGurk effect)',
    blurb: 'Feed clear "BA" sound alongside video of lips silently mouthing "GA"—watch your brain invent hearing "DA" instead!',
    btn: 'Fuse eyes & ears',
    vars: [['lipClr', 'Visual lip video clarity %', 0, 100, 10, 80, '%']],
    calc: (s) => {
      const mcgurkPct = s.lipClr >= 50 ? Math.min(98, s.lipClr + 5) : s.lipClr * 0.4;
      const heard = s.lipClr >= 55 ? '"DA" (Brain Blend!)' : '"BA" (Pure Sound)';
      return { mcgurkPct, heard };
    },
    formula: (s, c) => `Lip Video ${s.lipClr}% Clear → Brain Hears ${c.heard} (${f(c.mcgurkPct, 0)}% illusion!)`,
    main: (c) => ['McGurk fusion %', c.mcgurkPct, '%'],
    read: (c) => [
      ['Subjective syllable heard', c.heard],
      ['Fusion strength', `${f(c.mcgurkPct, 0)}%`],
    ],
    idea: (_s, c) =>
      `Speech perception isn’t pure ears—your brain averages noisy ear signals with sharp lip movements automatically (${c.heard})! Close your eyes and the spooky "DA" snaps instantly back to "BA"!`,
    goal: G(
      'Trigger the full > 90% McGurk multisensory auditory illusion where crisp lip cues hijack heard speech!',
      ['Turn visual lip video crystal clear ≥ 85%.', 'Press Fuse eyes & ears.'],
      ['≥ 90% lip video clarity pushes fusion past 95%!'],
      (_s, c) => c.mcgurkPct >= 90,
      (_s, c) => `Illusion=${f(c.mcgurkPct, 0)}%. Make lip video crystal clear ≥ 85%!`
    ),
    predict: Q('Wait—in the classic McGurk Effect video, what makes listeners INSTANTLY hear the true recorded "BA" audio again?', ['Simply closing their eyes so conflicting lip visuals disappear!', 'Turning speakers louder', 'Listening sideways'], 0, 'Sound never changed — visual lip-reading literally rewrote auditory cortex output!'),
    quiz: [
      Q('Why does watching someone’s mouth move in a noisy crowded cafe help you understand them 2× better?', ['Brain fuses visual lip cues with muffled speech cleanly using Bayesian weighting', 'Lips amplify sound', 'Air clears'], 0, 'Multisensory integration rescues noisy voices!'),
      Q('Cinema ventriloquists trick audiences into hearing puppets speak because…', ['Vision captures space: moving mouth timing pulls heard voice location straight onto the dummy!', 'Puppets carry speakers', 'Ears lack stereo'], 0, 'Ventriloquist spatial capture effect!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `Ear Audio Track: Pure "BA"`,
      midLbl: `Eye Lip Video (${s.lipClr}% Clear): "GA"`,
      botLbl: `Brain Hears: ${c.heard}`,
      passPct: c.mcgurkPct / 100,
      step1: `Sound "BA" + Lips "GA"`,
      step2: `Heard: ${c.heard}`,
      banner: 'Seeing lips mouth "GA" bends pure "BA" audio into hearing "DA" — vision shapes hearing!',
    }),
  }),
  makeExpLab({
    id: 'brain_mirror_empathy',
    topic: 'Brain & Mind',
    lvl: 'Beginner',
    name: 'Choice overload & decision paralysis (Jam jar)',
    blurb: 'Compare presenting 6 crisp product picks vs an overwhelming 36-option grocery shelf—watch shopper conversion jump or freeze!',
    btn: 'Test shopper choice',
    vars: [['opts', 'Choices displayed on table', 2, 36, 2, 18, 'items']],
    calc: (s) => {
      const buyPct = Math.round(Math.max(8, 52 * Math.exp(-Math.pow((s.opts - 6) / 14, 2))));
      return { buyPct };
    },
    formula: (s, c) => `${s.opts} Choices → Confident Buyer Conversion = ${c.buyPct}%`,
    main: (c) => ['Buyer action %', c.buyPct, '%'],
    read: (c) => [
      ['Shoppers buying', `${c.buyPct}%`],
      ['Feel', c.buyPct >= 45 ? 'Crisp effortless choice ✓' : 'Choice overload paralysis!'],
    ],
    idea: (_s, c) =>
      `In Sheena Iyengar’s famous jam experiment, 24 flavors drew stares yet only 3% bought; shrinking to 6 curated favorites lifted actual purchases 10× (${c.buyPct}% here)! Less friction wins real action!`,
    goal: G(
      'Maximize confident buyer conversion above 50% by curating options cleanly around 5–8 choices.',
      ['Trim cluttered shelves down into 4–8 sharp options.', 'Press Test shopper choice.'],
      ['6 curated options hits 52% peak conversion!'],
      (_s, c) => c.buyPct >= 50,
      (s, c) => `At ${s.opts} options, conversion=${c.buyPct}%. Curate ~6 options!`
    ),
    predict: Q('Why do clean checkout pricing pages highlight ONE "(Recommended)" middle plan instead of 15 complex tiers?', ['Curated 3-tier framing prevents decision fatigue and buyer’s remorse', 'Browsers hold only 3 divs', 'Users skip reading numbers'], 0, 'Reducing cognitive effort boosts confidence and satisfaction!'),
    quiz: [
      Q('Psychologist Barry Schwartz named overwhelming endless menus causing unhappiness…', ['The Paradox of Choice', 'Dopamine Loop', 'Gestalt Closure'], 0, 'More options raise fear of picking suboptimally!'),
      Q('Grouping 30 menu dishes neatly under 5 clear categories cures overload by…', ['Chunking choices mentally into ~5 digestible small steps', 'Hiding prices', 'Making fonts smaller'], 0, 'Hierarchies shrink Hick’s Law decision time logarithmically.'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 2,
      xMax: 36,
      yMin: 0,
      yMax: 60,
      xLabel: 'Number of Options on Display',
      yLabel: 'Confident Buyer Action (%)',
      fn: (n) => 52 * Math.exp(-Math.pow((n - 6) / 14, 2)),
      curX: s.opts,
      curLabel: `${s.opts} Picks: ${c.buyPct}%`,
      targetY: 50,
      targetLabel: 'Curated Sweet Spot',
      step1: `${s.opts} Options Shown`,
      step2: `${c.buyPct}% Confident Action`,
      banner: 'Curation beats clutter — ~6 crisp choices feel liberating while 30 stall brains!',
    }),
  }),
  makeExpLab({
    id: 'brain_default_nudge',
    topic: 'Brain & Mind',
    lvl: 'Beginner',
    name: 'Choice architecture & organ-donor default opt-out',
    blurb: 'Keep identical free choice while changing ONLY the default checkbox—see participation leap from 18% to 88%!',
    btn: 'Test form default',
    vars: [['optOut', 'Form framing (0=Blank Opt-In, 1=Prechecked Opt-Out)', 0, 1, 1, 1, '']],
    calc: (s) => {
      const partPct = s.optOut ? 88 : 18;
      return { partPct };
    },
    formula: (s, c) => `${s.optOut ? 'Default Opt-Out ✓' : 'Blank Opt-In'} → Citizen Signups = ${c.partPct}%`,
    main: (c) => ['Participation %', c.partPct, '%'],
    read: (c) => [
      ['Citizens enrolled', `${c.partPct}%`],
      ['Behavioral force', 'Status-Quo Bias (No force, free choice!)'],
    ],
    idea: (_s, c) =>
      `Across Europe, nations culturally nearly identical saw 12% vs 99% organ donor consent solely from ONE form checkbox default! Status-quo inertia shapes ${c.partPct}% of decisions effortlessly.`,
    goal: G(
      'Boost harmless retirement savings or donor signups above 85% purely via humane default framing!',
      ['Flip the default setting to Prechecked Opt-Out (1).', 'Press Test form default.'],
      ['Set framing = 1!'],
      (_s, c) => c.partPct >= 85,
      (_s, c) => `Only ${c.partPct}% signed up. Flip form default to Opt-Out (1)!`
    ),
    predict: Q('Nobel economist Richard Thaler calls gentle, freedom-preserving default design that improves lives…', ['"Libertarian Paternalism / Nudges"', 'Forced bans', 'Brainwashing'], 0, 'Anyone can opt out in 1 click, yet wise defaults rescue retirement savings and organ waitlists!'),
    quiz: [
      Q('Automatic 401(k) retirement payroll enrollment raises employee saving rates from ~35% up to…', ['85–95%!', '5%', '35%'], 0, 'Eliminating signup paperwork harnesses inertia for good!'),
      Q('Putting healthy fruit & salads at eye level in school cafeterias is an example of…', ['Choice Architecture', 'Weber’s Law', 'Sensory adaptation'], 0, 'Smart layout nudges healthier habits gently without banning fries.'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Blank Opt-In', value: 18, max: 100, text: '18%' },
        { label: 'Current Setting', value: c.partPct, max: 100, text: `${c.partPct}%`, col: s.optOut ? '#059669' : '#d97706' },
      ],
      dialPct: c.partPct / 100,
      dialTitle: 'PARTICIPATION',
      dialText: `${c.partPct}%`,
      step1: s.optOut ? 'Default Opt-Out' : 'Blank Opt-In',
      step2: `${c.partPct}% Enrolled ✓`,
      banner: 'Smart form defaults harness natural human inertia without taking away free choice!',
    }),
  }),

  // ===== Sports Science (+13 -> 20) =====
  makeExpLab({
    id: 'sport_sweat_pace_drop',
    topic: 'Sports Science',
    lvl: 'Intermediate',
    name: 'Dehydration 2% sweat loss & race slowdown',
    blurb: 'Watch blood plasma thicken and heart rate climb during hot 10K runs as sweat fluid drops unreplaced!',
    btn: 'Run hot 10K',
    vars: [['lossPct', 'Body water lost via sweat', 0, 5, 0.5, 2.0, '%']],
    calc: (s) => {
      const hrRise = Math.round(s.lossPct * 4.5);
      const paceLossPct = f(s.lossPct * 2.8, 1);
      return { hrRise, paceLossNum: Number(paceLossPct) };
    },
    formula: (s, c) => `${s.lossPct}% Dehydrated → Heart Beats +${c.hrRise} bpm harder · Speed drops −${c.paceLossNum}%`,
    main: (c) => ['Pace slowdown', c.paceLossNum, '%'],
    read: (c) => [
      ['Cardiac drift', `+${c.hrRise} bpm extra strain`],
      ['Endurance penalty', `−${c.paceLossNum}% slower pace`],
    ],
    idea: (_s, c) =>
      `Losing just 2% body weight in sweat drops plasma volume—forcing your heart to pump +${c.hrRise} bpm faster ("Cardiac Drift") and costing endurance runners ${c.paceLossNum}% peak speed!`,
    goal: G(
      'Run the entire hot 10K at peak race pace (< 3.0% endurance penalty) via steady sipping.',
      ['Hold dehydration cleanly below 1.0% body mass loss.', 'Press Run hot 10K.'],
      ['≤ 1.0% fluid deficit keeps slowdown ≤ 2.8%!'],
      (_s, c) => c.paceLossNum < 3.0,
      (_s, c) => `Pace dropped −${c.paceLossNum}%. Hydrate to keep loss ≤ 1.0%!`
    ),
    predict: Q('Why does a marathoner’s heart rate creep UPWARD by +15 bpm at the exact SAME running pace in heat?', ['Sweating drops blood plasma volume, shrinking stroke volume so HR must beat faster to hold cardiac output', 'Shoes get heavy', 'Muscles shrink'], 0, 'Classic cardiovascular drift!'),
    quiz: [
      Q('An athlete who weighs 70 kg before practice and 68.6 kg right after lost how much water?', ['1.4 Liters (~2.0% body mass)', '0.2 L', '5 L'], 0, '1 kg lost sweat ≈ 1 Liter fluid!'),
      Q('Does cold-weather hiking still dehydrate athletes without obvious pouring sweat?', ['Yes—breathing dry icy air loses significant invisible respiratory moisture', 'Never', 'Only in summer'], 0, 'Cold air + heavy jackets stealth-drain hydration.'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Sweat Loss %', value: s.lossPct, max: 5, text: `${s.lossPct}%` },
        { label: 'HR Drift (+bpm)', value: c.hrRise, max: 25, text: `+${c.hrRise} bpm`, col: '#dc2626' },
        { label: 'Speed Lost %', value: c.paceLossNum, max: 15, text: `−${c.paceLossNum}%` },
      ],
      dialPct: Math.max(0.05, 1 - c.paceLossNum / 15),
      dialTitle: 'HYDRATION RACE',
      dialText: `${100 - Math.round(c.paceLossNum)}%`,
      step1: `${s.lossPct}% Body Water Lost`,
      step2: `+${c.hrRise} bpm Drift`,
      banner: 'Replacing sweat stops blood plasma thickening so your heart maintains smooth stroke volume!',
    }),
  }),
  makeExpLab({
    id: 'sport_cycling_cda',
    topic: 'Sports Science',
    lvl: 'Intermediate',
    name: 'Aero cycling tuck & cubic wind wall',
    blurb: 'Drop upright handlebars into an aero time-trial tuck—slash wind power needed at 40 km/h from 380 W down under 240 W!',
    btn: 'Sprint on road bike',
    vars: [
      ['kph', 'Cycling road speed', 20, 50, 5, 40, 'km/h'],
      ['tuck', 'Body posture (0=Upright..1=Aero TT)', 0, 1, 1, 1, ''],
    ],
    calc: (s) => {
      const cda = s.tuck ? 0.23 : 0.4;
      const vMs = s.kph / 3.6;
      const watts = 0.5 * 1.225 * cda * Math.pow(vMs, 3) + 4.5 * vMs;
      return { cda, watts };
    },
    formula: (s, c) => `${s.kph} km/h (${s.tuck ? 'Aero Tuck' : 'Upright'}) → Leg Power Needed = ${f(c.watts, 0)} W!`,
    main: (c) => ['Pedal power', c.watts, 'W'],
    read: (c) => [
      ['Required watts', `${f(c.watts, 0)} Watts`],
      ['Aero drag area CdA', `${c.cda} m²`],
    ],
    idea: (_s, c) =>
      `Air resistance climbs with speed CUBED (v³)! Above 30 km/h, 85% of your leg watts punch air aside—tucking elbows cleanly drops drag area ~42% down to ${f(c.watts, 0)} W!`,
    goal: G(
      'Cruise smoothly at blistering 40 km/h while keeping sustainable aerobic leg power under 265 W!',
      ['Keep cycling speed at 40 km/h.', 'Switch posture to tight Aero TT Tuck (1).', 'Press Sprint on road bike.'],
      ['40 km/h upright costs 386 W; aero tuck drops it to 244 W!'],
      (s, c) => s.kph >= 40 && c.watts <= 265,
      (_s, c) => `Needs ${f(c.watts, 0)} W. Hold 40 km/h & use Aero TT Tuck (1)!`
    ),
    predict: Q('Why does doubling cycling speed from 20 km/h to 40 km/h demand roughly 8× more leg power instead of 2×?', ['Aerodynamic power equals ½ρCdA · v³ (velocity CUBED!)', 'Tires freeze', 'Bike doubles weight'], 0, '2³ = 8× power against air!'),
    quiz: [
      Q('Where does MOST of total wind drag come from on a racing bicycle?', ['The rider’s wide torso/arms (~75–80%), not the thin frame tubes!', 'Pedals only', 'Chain links'], 0, 'Body posture beats expensive carbon wheels by far!'),
      Q('Riding directly in a teammate’s slipstream ("drafting") saves roughly how much power at 40 km/h?', ['~25–35% watts saved!', '0%', '99%'], 0, 'Explains peloton pack tactics in Tour de France!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 20,
      xMax: 50,
      yMin: 0,
      yMax: 720,
      xLabel: 'Bike Speed (km/h)',
      yLabel: 'Watts Needed (W)',
      fn: (kmh) => 0.5 * 1.225 * (s.tuck ? 0.23 : 0.4) * Math.pow(kmh / 3.6, 3) + 4.5 * (kmh / 3.6),
      curX: s.kph,
      curLabel: `${s.kph} km/h: ${f(c.watts, 0)}W`,
      targetY: 265,
      targetLabel: 'Sustainable Threshold',
      step1: s.tuck ? 'Aero TT Tuck (0.23 m²)' : 'Upright Body (0.40 m²)',
      step2: `${f(c.watts, 0)} W Needed`,
      banner: 'Aerodynamic power jumps with speed cubed — tucking posture saves >140 Watts free speed!',
    }),
  }),
  makeExpLab({
    id: 'sport_tennis_sweet_spot',
    topic: 'Sports Science',
    lvl: 'Intermediate',
    name: 'Tennis / baseball bat "Sweet Spot" node',
    blurb: 'Strike a fastball off the bat tip vs center of percussion—stop painful handle sting and launch max home-run exit velocity!',
    btn: 'Swing baseball bat',
    vars: [['hitCm', 'Impact offset from Sweet Spot', 0, 20, 2, 4, 'cm']],
    calc: (s) => {
      const sting = Math.round(Math.min(100, s.hitCm * 5.2));
      const exitMph = f(104 - s.hitCm * 1.4, 1);
      return { sting, exitMph: Number(exitMph) };
    },
    formula: (s, c) => `${s.hitCm} cm off node → Exit Speed = ${c.exitMph} mph · Hand Sting = ${c.sting}%`,
    main: (c) => ['Ball exit speed', c.exitMph, 'mph'],
    read: (c) => [
      ['Exit velocity', `${c.exitMph} mph`],
      ['Handle vibration sting', `${c.sting}% (${c.sting <= 15 ? 'Butter smooth ✓' : 'Hands buzzing!'})`],
    ],
    idea: (_s, c) =>
      `The bat’s "Sweet Spot" sits right on a vibration NODE! Hitting cleanly at 0 cm offset wastes zero energy shaking the handle (${c.sting}% sting), sending ${c.exitMph} mph rockets straight into the outfield!`,
    goal: G(
      'Barrel a pure 102+ mph laser line drive with zero painful handle sting (< 10%).',
      ['Line up barrel contact within ±1 cm of the vibrational node.', 'Press Swing baseball bat.'],
      ['Offset 0 cm gives 104.0 mph & 0% sting!'],
      (_s, c) => c.exitMph >= 102 && c.sting < 10,
      (_s, c) => `Exit=${c.exitMph} mph, Sting=${c.sting}%. Square impact ≤ 1 cm!`
    ),
    predict: Q('Physics defines a racket or bat’s "Sweet Spot" primarily as…', ['A standing-wave vibrational NODE + Center of Percussion where handle kick & energy loss vanish cleanly', 'The painted brand logo', 'Lightest wood point'], 0, 'Zero vibrational energy stolen by flexing wood!'),
    quiz: [
      Q('Swinging a slightly lighter bat FASTER can beat a heavy slow bat because kinetic energy = ½mv², meaning…', ['Bat speed SQUARES (doubling speed quadruples hit energy vs doubling mass)', 'Wood heats up', 'Air pulls harder'], 0, 'Bat speed is king as long as contact stays controlled!'),
      Q('Why do modern aluminum/composite bats outperform solid ash wood slightly ("trampoline effect")?', ['Hollow alloy walls flex slightly and spring back cleanly without squishing the baseball soft!', 'They contain magnets', 'Less air inside'], 0, 'Elastic wall spring beats inelastic leather compression!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 2.5,
      amp: Math.max(6, c.sting * 0.65),
      speed: 7,
      col: c.sting <= 15 ? '#059669' : '#dc2626',
      unitTag: `${c.exitMph} mph · Sting ${c.sting}%`,
      step1: `Offset: ${s.hitCm} cm`,
      step2: c.sting <= 15 ? 'Pure Sweet Spot ✓' : 'Handle Shaking!',
      banner: 'Striking right on the vibration node eliminates handle sting for max ball exit speed!',
    }),
  }),
  makeExpLab({
    id: 'sport_plyometric_tendon',
    topic: 'Sports Science',
    lvl: 'Beginner',
    name: 'Achilles tendon elastic catapult jump',
    blurb: 'Compare a cold paused squat jump vs a snappy countermovement dip—stretch tendons like rubber bands for free vertical inches!',
    btn: 'Execute vertical jump',
    vars: [['dipSpeed', 'Countermovement drop snap', 0, 100, 10, 80, '%']],
    calc: (s) => {
      const elasticCm = (s.dipSpeed / 100) * 11.5;
      const heightCm = 38 + elasticCm;
      return { elasticCm, heightCm };
    },
    formula: (_s, c) => `Muscle 38 cm + Tendon Recoil +${f(c.elasticCm, 1)} cm = ${f(c.heightCm, 1)} cm Jump!`,
    main: (c) => ['Vertical jump', c.heightCm, 'cm'],
    read: (c) => [
      ['Total vertical height', `${f(c.heightCm, 1)} cm`],
      ['Free tendon spring bonus', `+${f(c.elasticCm, 1)} cm`],
    ],
    idea: (_s, c) =>
      `Fast countermovement dips pre-load your thick Achilles tendon with ~35% free elastic spring energy (+${f(c.elasticCm, 1)} cm)—matching why kangaroos bounce miles effortlessly with tiny oxygen cost!`,
    goal: G(
      'Soar past a 48.0 cm vertical leap by firing a snappy Stretch-Shortening Cycle countermovement!',
      ['Execute a quick rhythmic countermovement rebound (≥ 90%).', 'Press Execute vertical jump.'],
      ['≥ 90% snap rebound adds +10.4 cm → 48.4 cm leap!'],
      (_s, c) => c.heightCm >= 48,
      (_s, c) => `Height=${f(c.heightCm, 1)} cm. Snappy rebound ≥ 90%!`
    ),
    predict: Q('Pausing motionless for 3 seconds at the bottom of a squat lowers jump height compared to bouncing right back UP because…', ['Stored elastic tendon strain energy dissipates rapidly away as tiny muscle heat during the pause!', 'Gravity turns stronger', 'Knees freeze'], 0, 'Stretch-Shortening Cycle requires immediate transition < 250 ms!'),
    quiz: [
      Q('Stiff rubbery human tendons behave most like…', ['Coiled springs returning ~90% of stretch energy immediately on takeoff', 'Slow electric motors', 'Bricks'], 0, 'Saves metabolic ATP while boosting explosive power!'),
      Q('Distance runners actually prefer relatively stiff, springy Achilles tendons because…', ['Each footstrike recycles ~35–40% stride bounce energy cleanly into the next step', 'Soft mushy tendons run faster', 'Bones stretch'], 0, 'Running economy shines from elastic rebound!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'arc',
      angleRad: 1.25,
      radiusPct: c.heightCm / 54,
      speedScale: 1.2,
      emoji: '🏀',
      centerLabel: `${f(c.heightCm, 1)} cm Peak`,
      step1: `Countermovement ${s.dipSpeed}%`,
      step2: `${f(c.heightCm, 1)} cm (+${f(c.elasticCm, 1)} free)`,
      banner: 'Snappy countermovements stretch Achilles tendons like a coiled spring for free bounce!',
    }),
  }),
  makeExpLab({
    id: 'sport_swim_hydrodrag',
    topic: 'Sports Science',
    lvl: 'Intermediate',
    name: 'Pool streamline vs choppy head-up drag',
    blurb: 'Gliding straight like a torpedo underwater slices water resistance in HALF compared to lifting your head up!',
    btn: 'Dive & glide',
    vars: [['stream', 'Torpedo streamline alignment %', 20, 100, 10, 85, '%']],
    calc: (s) => {
      const dragPct = 100 - s.stream * 0.68;
      const wallGlideM = 3.0 + (s.stream / 100) * 7.5;
      return { dragPct, wallGlideM };
    },
    formula: (s, c) => `${s.stream}% Streamline → Water Drag ${f(c.dragPct, 0)}% · Wall Glide = ${f(c.wallGlideM, 1)} m`,
    main: (c) => ['Glide reach', c.wallGlideM, 'm'],
    read: (c) => [
      ['Push-off glide distance', `${f(c.wallGlideM, 1)} meters`],
      ['Relative form drag', `${f(c.dragPct, 0)}%`],
    ],
    idea: (_s, c) =>
      `Water is 800× denser than air! Simply tucking your chin cleanly between biceps cuts frontal drag sharply—doubling underwater push-off glide reach cleanly out to ${f(c.wallGlideM, 1)} meters!`,
    goal: G(
      'Glide smoothly past 10.0 meters off a single pool push without kicking prematurely!',
      ['Lock ears tightly behind stretched streamlined arms (≥ 95%).', 'Press Dive & glide.'],
      ['100% streamline glides 10.5 m!'],
      (_s, c) => c.wallGlideM >= 10,
      (_s, c) => `Glided ${f(c.wallGlideM, 1)} m. Tuck streamline ≥ 95%!`
    ),
    predict: Q('Why do Olympic freestyle/butterfly swimmers stay underwater ~15 meters off every wall turn?', ['Calm deep underwater dolphin kicks completely bypass churning surface bow-wave drag!', 'More oxygen underwater', 'Water pushes arms'], 0, 'Surface wave-making drag wastes huge watts at high speed!'),
    quiz: [
      Q('Looking straight forward out of the water during freestyle slows swimmers dramatically because…', ['Lifting the head sinks hips downward, turning your torso into a tilted plow!', 'Goggles leak', 'Ears fill'], 0, 'Look straight down at the black line for balanced floating alignment!'),
      Q('Because water is ~800× denser than air, frontal profile area impacts swimming speed…', ['Vastly more than extra muscle kick force alone!', 'Zero', 'Only in salt water'], 0, 'Technique and streamline beat splashing strength every time.'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: `Form ${s.stream}%`,
      loadLbl: `Glide ${f(c.wallGlideM, 1)}m`,
      flowSpeed: 0.1 + (s.stream / 100) * 0.3,
      gaugePct: c.wallGlideM / 11,
      step1: `Streamline ${s.stream}%`,
      step2: `${f(c.wallGlideM, 1)} m Glide ✓`,
      banner: 'Tight torpedo alignment cuts 800× dense water drag so every wall push flies farther!',
    }),
  }),
  makeExpLab({
    id: 'sport_skater_spin_L',
    topic: 'Sports Science',
    lvl: 'Beginner',
    name: 'Figure skater spin & tucked angular momentum',
    blurb: 'Pull outstretched ice-skater arms tight against chest—cut rotational inertia 4× and watch spin RPM quadruple magically!',
    btn: 'Tuck arms in spin',
    vars: [['armM', 'Arm spread radius r', 0.15, 0.75, 0.05, 0.45, 'm']],
    calc: (s) => {
      // L = I * omega conserved; I ~ m * (0.04 + r^2)
      const iRel = 0.05 + s.armM * s.armM * 0.9;
      const rpm = 48 * (0.28 / iRel);
      return { rpm };
    },
    formula: (s, c) => `Arm Radius ${f(s.armM, 2)} m → Spin Rate = ${f(c.rpm, 0)} RPM!`,
    main: (c) => ['Spin speed', c.rpm, 'RPM'],
    read: (c) => [
      ['Skater spin RPM', `${f(c.rpm, 0)} RPM`],
      ['Revolutions/sec', `${f(c.rpm / 60, 1)} turns/s`],
    ],
    idea: (_s, c) =>
      `Zero rockets pushed the skater faster! Conserving Angular Momentum (L = I·ω) forces speed ω upward to ${f(c.rpm, 0)} RPM whenever arms pull mass closer to the spin axis!`,
    goal: G(
      'Hit an Olympic blur past 180 RPM (3 full spins per second!) cleanly with tight tuck technique.',
      ['Pull outstretched arms & ankle tight to center ≤ 0.20 m radius.', 'Press Tuck arms in spin.'],
      ['0.15 m tight tuck erupts past 190 RPM!'],
      (_s, c) => c.rpm >= 180,
      (_s, c) => `Spinning at ${f(c.rpm, 0)} RPM. Pull arms tight ≤ 0.15 m!`
    ),
    predict: Q('When a spinning ice skater opens wide arms out right before stopping, her spin speed drops immediately because…', ['Moment of inertia I jumps sharply as mass moves farther from axis while Angular Momentum I·ω stays constant', 'Air brakes palms', 'Ice melts'], 0, 'Same exact conservation law gymnasts & high-divers use mid-air!'),
    quiz: [
      Q('Moment of inertia scales with arm radius r as…', ['r² (distance SQUARED!)', 'r^0.5', 'Linear r'], 0, 'Moving weights 2× farther quadruples rotational inertia!'),
      Q('How do falling cats & Olympic springboard divers twist face-up mid-air without touching walls?', ['By twisting shoulders vs tucked hips in alternating inertia phases while total angular momentum stays zero!', 'Fanning air', 'Magnetic pull'], 0, 'Zero-angular-momentum reorientation geometry!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'spin',
      angleRad: 0.5,
      radiusPct: s.armM * 1.1,
      speedScale: c.rpm / 60,
      emoji: '⛸️',
      centerLabel: `${f(c.rpm, 0)} RPM`,
      step1: `Arm Spread ${f(s.armM, 2)} m`,
      step2: `${f(c.rpm, 0)} RPM Spin ✓`,
      banner: 'Pulling arms inward shrinks moment of inertia, multiplying spin RPM via L = I·ω!',
    }),
  }),
  makeExpLab({
    id: 'sport_running_cadence',
    topic: 'Sports Science',
    lvl: 'Beginner',
    name: 'Running cadence steps/min & knee impact force',
    blurb: 'Bump shuffling overstride 155 spm up to nimble 176 spm—shrink destructive braking knee-spike impact cleanly!',
    btn: 'Step running stride',
    vars: [['spm', 'Stride cadence (steps/min)', 145, 195, 5, 165, 'spm']],
    calc: (s) => {
      // Braking impact peaks high at slow long-overstride cadences
      const kneeLoadBw = Math.max(1.7, 3.1 - (s.spm - 145) * 0.026);
      const flightBounce = Math.max(4, Math.round(13 - (s.spm - 145) * 0.16));
      return { kneeLoadBw, flightBounce };
    },
    formula: (s, c) => `${s.spm} spm → Knee Shock = ${f(c.kneeLoadBw, 2)}× body weight · Bounce = ${c.flightBounce} cm`,
    main: (c) => ['Knee shock', c.kneeLoadBw, '×BW'],
    read: (c) => [
      ['Peak knee braking force', `${f(c.kneeLoadBw, 2)}× weight`],
      ['Vertical bounce waste', `${c.flightBounce} cm/step`],
    ],
    idea: (_s, c) =>
      `Taking slow giant 150-spm strides lands heels WAY out in front of hips like slamming brakes! Quick crisp steps around ~175–180 spm glide hips smoothly over feet, slashing knee shock down to ${f(c.kneeLoadBw, 2)}×BW!`,
    goal: G(
      'Run gently on knees (< 2.10× body weight shock) with quick light turnover cadence.',
      ['Shorten overstride and quicken foot turnover ≥ 185 steps/min.', 'Press Step running stride.'],
      ['185+ spm cuts impact nicely under 2.06×BW!'],
      (_s, c) => c.kneeLoadBw <= 2.1,
      (_s, c) => `Knee shock=${f(c.kneeLoadBw, 2)}×BW. Quicken cadence ≥ 185 spm!`
    ),
    predict: Q('Why does taking slightly QUICKER lighter steps at the same running speed cut shin/knee injury risk?', ['Foot lands closer underneath your center of mass instead of slamming ahead with violent heel braking', 'Wind disappears', 'Shoes cool faster'], 0, 'Shorter quick cadence lowers peak joint loading every mile!'),
    quiz: [
      Q('Elite marathoners run almost uniformly at what stride rhythm?', ['~175–185+ steps per minute', '110 spm', '260 spm'], 0, 'Higher cadence + longer horizontal flight powers fast speeds without heavy pounding.'),
      Q('Wasting less vertical up-and-down bounce ("Vertical Oscillation") improves…', ['Running economy (oxygen saved going FORWARD instead of jumping upward!)', 'Sweat salt', 'Shoe size'], 0, 'Smooth horizontal glide saves miles of energy!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: s.spm / 55,
      amp: c.flightBounce * 4,
      speed: s.spm / 25,
      unitTag: `${s.spm} spm`,
      step1: `Cadence: ${s.spm} spm`,
      step2: `Impact ${f(c.kneeLoadBw, 2)}×BW ✓`,
      banner: 'Quick crisp stride turnover lands under hips cleanly instead of overstride braking!',
    }),
  }),
  makeExpLab({
    id: 'sport_high_jump_fosbury',
    topic: 'Sports Science',
    lvl: 'Intermediate',
    name: 'Fosbury Flop: Clearing bars ABOVE center of mass',
    blurb: 'Arch your back cleanly upside-down over a 2.30 m bar—your body’s center of gravity can literally slide UNDERNEATH!',
    btn: 'Arc over high bar',
    vars: [['archDeg', 'Mid-air back arch flexibility', 0, 50, 5, 40, '°']],
    calc: (s) => {
      const comDropCm = Math.round(s.archDeg * 0.42);
      const barCleared = 2.08 + comDropCm / 100;
      return { comDropCm, barCleared };
    },
    formula: (s, c) => `${s.archDeg}° Arch dips CoM −${c.comDropCm} cm below bar → Clears ${f(c.barCleared, 2)} m!`,
    main: (c) => ['Bar cleared', c.barCleared, 'm'],
    read: (c) => [
      ['Cleared bar height', `${f(c.barCleared, 2)} m`],
      ['CoM clearance cheat', `${c.comDropCm} cm UNDER the bar!`],
    ],
    idea: (_s, c) =>
      `Dick Fosbury revolutionized track in 1968: curling like a U bends your Center of Mass OUTside your skin (${c.comDropCm} cm beneath the fiberglass bar!), clearing ${f(c.barCleared, 2)} m effortlessly!`,
    goal: G(
      'Clear a championship 2.28+ meter bar using deep mid-air Fosbury back arching.',
      ['Arch chest & hips backward ≥ 48° over the bar.', 'Press Arc over high bar.'],
      ['50° arch dips CoM 21 cm under the bar → 2.29 m cleared!'],
      (_s, c) => c.barCleared >= 2.28,
      (_s, c) => `Cleared ${f(c.barCleared, 2)} m. Deepen arch ≥ 48°!`
    ),
    predict: Q('Wait—can a human high-jumper legitimately clear a 2.35 m bar even if their Center of Mass ONLY peaks at 2.15 m?', ['Yes! Arching into an inverted U puts your Center of Mass OUTSIDE your body cleanly beneath the bar', 'Only on the Moon', 'By grabbing the pole'], 0, 'Same geometry explains why a curved boomerang has its CoM in empty air!'),
    quiz: [
      Q('Before foam landing mats arrived in the 1960s, why didn’t jumpers try the backward Fosbury Flop?', ['Landing head/neck first into hard sawdust pits would have been dangerous!', 'Gravity worked differently', 'Bars were square'], 0, 'Thick foam pits made head-first backward arcing safe!'),
      Q('Running a curved "J-approach" before takeoff creates…', ['Centrifugal inward lean helping convert horizontal sprint speed smoothly into vertical lift & rotation', 'Wind resistance', 'Shorter legs'], 0, 'Curves tilt jumpers neatly into back-first takeoff!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'arc',
      angleRad: 1.15,
      radiusPct: Math.min(1, 0.5 + s.archDeg / 90),
      speedScale: 1.1,
      emoji: '🤸',
      centerLabel: `${f(c.barCleared, 2)} m Bar`,
      step1: `Back Arch: ${s.archDeg}°`,
      step2: `CoM ${c.comDropCm} cm Below Bar!`,
      banner: 'Arching upside-down puts your physical Center of Mass smoothly underneath the high bar!',
    }),
  }),
  makeExpLab({
    id: 'sport_glycogen_bonk_wall',
    topic: 'Sports Science',
    lvl: 'Intermediate',
    name: 'Marathon Mile-20 "Hitting the Wall" fuel',
    blurb: 'Pace too hot early burns scarce muscle sugar fast—discover pacing + race gels avoiding the dreaded km-32 bonk!',
    btn: 'Run 42K marathon',
    vars: [
      ['carbPerHr', 'Sports gels taken/hr', 0, 90, 15, 45, 'g/hr'],
      ['pacePct', 'Early race pace intensity', 70, 95, 5, 80, '%'],
    ],
    calc: (s) => {
      // Higher intensity burns steeply higher carb fraction
      const burnGhr = 90 + (s.pacePct - 70) * 6.5;
      const storeLeftKm = Math.min(44, Math.round((2000 / Math.max(40, burnGhr - s.carbPerHr * 0.85)) * 1.1));
      return { burnGhr, storeLeftKm, finishedClean: storeLeftKm >= 42 };
    },
    formula: (_s, c) => `Net Carb Drain → Fuels smoothly to ${c.storeLeftKm} km (${c.finishedClean ? 'NO WALL HIT ✓' : 'BONKED AT KM ' + c.storeLeftKm})`,
    main: (c) => ['Fuel lasts to', c.storeLeftKm, 'km'],
    read: (c) => [
      ['Glycogen lasts until', `${c.storeLeftKm} km (Finish = 42.2 km)`],
      ['Race status', c.finishedClean ? 'Negative-split strong finish ✓' : 'Legs heavy! Hit the wall'],
    ],
    idea: (_s, c) =>
      `Leg muscles store ~1,800–2,000 kcal of glycogen (~30 km at fast marathon pace)! Smart steady pacing + ~60 g/hr carb gels pushes fuel cleanly past km ${c.storeLeftKm} across the finish line!`,
    goal: G(
      'Cross the 42 km marathon finish line strong (fuel lasting ≥ 42 km) while running an 80% brisk race pace!',
      ['Hold pace brisk at 80%.', 'Take ≥ 75 g/hr glucose+fructose endurance gels.', 'Press Run 42K marathon.'],
      ['80% pace + 75–90 g/hr carbs reaches 44 km without bonking!'],
      (s, c) => s.pacePct >= 80 && c.storeLeftKm >= 42,
      (_s, c) => `Bonked at ${c.storeLeftKm} km! Keep 80%+ pace and fuel ≥ 75 g/hr carbs!`
    ),
    predict: Q('Why do marathoners mix TWO sugars (Glucose + Fructose) in modern 90 g/hr sports gels?', ['Gut absorbs Glucose (SGLT1) and Fructose (GLUT5) via separate doors—doubling fuel rate without stomach upset!', 'Sweeter taste', 'Freezes slower'], 0, 'Dual transporter pathway powers modern sub-2hr marathon nutrition!'),
    quiz: [
      Q('Why does slowing down slightly early in a marathon save huge glycogen for Mile 22?', ['Moderate aerobic effort burns a much higher % of nearly unlimited body fat instead of scarce glycogen!', 'Air resists faster pace less', 'Shoes stay cool'], 0, 'Crossover concept spares glucose for the final kick!'),
      Q('Pre-race "Carb Loading" packs muscle glycogen higher mainly during the…', ['Final 48 hours of tapered rest + carbohydrate meals', 'First 5 minutes at start line', '1 month prior'], 0, 'Muscle glycogen supercompensates cleanly before kickoff.'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Fuel Gel/hr', value: s.carbPerHr, max: 90, text: `${s.carbPerHr} g/h` },
        { label: 'Distance Covered', value: Math.min(42.2, c.storeLeftKm), max: 42.2, text: `${c.storeLeftKm} km`, col: c.finishedClean ? '#059669' : '#dc2626' },
      ],
      dialPct: Math.min(1, c.storeLeftKm / 42.2),
      dialTitle: 'FINISH FUEL',
      dialText: `${c.storeLeftKm}km`,
      step1: `${s.pacePct}% Pace · ${s.carbPerHr} g/h`,
      step2: c.finishedClean ? 'Strong Finish ✓' : `Bonk @ ${c.storeLeftKm} km`,
      banner: 'Smart pacing + steady carb gels prevent glycogen depletion at Marathon Mile 20!',
    }),
  }),
  makeExpLab({
    id: 'sport_torque_bench',
    topic: 'Sports Science',
    lvl: 'Beginner',
    name: 'Joint lever arm & squat sticking-point torque',
    blurb: 'Watch knee & hip torque double as a loaded barbell drops deep—see how upright posture spares lower-back shear!',
    btn: 'Lift weighted squat',
    vars: [
      ['loadKg', 'Barbell weight', 40, 200, 10, 100, 'kg'],
      ['leanDeg', 'Torso forward lean θ', 10, 60, 5, 30, '°'],
    ],
    calc: (s) => {
      // Moment arm grows with sin(leanDeg)
      const torqueNm = s.loadKg * 9.81 * 0.45 * Math.sin((s.leanDeg * Math.PI) / 180);
      return { torqueNm };
    },
    formula: (s, c) => `${s.loadKg} kg @ ${s.leanDeg}° lean → Spinal Moment = ${f(c.torqueNm, 0)} N·m`,
    main: (c) => ['Spinal torque', c.torqueNm, 'N·m'],
    read: (c) => [
      ['Lower-back torque load', `${f(c.torqueNm, 0)} N·m`],
      ['Posture form', c.torqueNm <= 240 ? 'Safe balanced bar path ✓' : 'Heavy horizontal lever strain!'],
    ],
    idea: (s, c) =>
      `Torque equals Weight × Horizontal Lever Arm! Leaning forward to ${s.leanDeg}° with ${s.loadKg} kg shoots spinal bending load up to ${f(c.torqueNm, 0)} N·m—staying tall over mid-foot protects backs!`,
    goal: G(
      'Squat a heavy 120 kg barbell safely with spinal moment torque kept comfortably ≤ 220 N·m!',
      ['Load barbell up to 120 kg.', 'Hold torso balanced & upright (≤ 22° lean) over mid-foot.', 'Press Lift weighted squat.'],
      ['120 kg × sin(20°) keeps spinal moment ~181 N·m!'],
      (s, c) => s.loadKg >= 120 && c.torqueNm <= 220,
      (_s, c) => `Torque=${f(c.torqueNm, 0)} N·m. Lift ≥ 120 kg while keeping lean upright ≤ 20°!`
    ),
    predict: Q('Why does holding a heavy 20 kg grocery box tight against your ribs feel way easier on your lower back than outstretched arms?', ['Halving horizontal lever distance cuts lower-back torque cleanly in HALF!', 'Arms weigh less', 'Box cools down'], 0, 'Every lifting-safety poster boils down to τ = F × d⊥!'),
    quiz: [
      Q('Keeping a barbell traveling cleanly vertical directly over mid-foot minimizes…', ['Unwanted horizontal moment arms on knees or lumbar spine', 'Air friction', 'Muscle growth'], 0, 'Center-of-mass balance maximizes lift efficiency!'),
      Q('Humans produce maximum muscle force cleanly in which joint range?', ['Where actin-myosin muscle filaments overlap near mid-stroke length', 'Hyperextended locked', 'Zero tension'], 0, 'Force-length curve creates "sticking points" at extreme angles.'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: 'Barbell Lever',
      rightLbl: 'Back Extensors',
      leftVal: c.torqueNm,
      rightVal: 220,
      unit: 'Nm',
      tiltDeg: Math.max(-16, Math.min(16, (220 - c.torqueNm) * 0.04)),
      step1: `${s.loadKg} kg @ ${s.leanDeg}° Lean`,
      step2: `${f(c.torqueNm, 0)} N·m`,
      banner: 'Upright bar paths shrink horizontal lever distance, protecting backs under heavy lifts!',
    }),
  }),
  makeExpLab({
    id: 'sport_golf_dimples',
    topic: 'Sports Science',
    lvl: 'Intermediate',
    name: 'Golf ball dimples & turbulent boundary magic',
    blurb: 'Drive a smooth ball vs dimpled tour ball—turbulent eddies cling past the curve and DOUBLE carry flight distance!',
    btn: 'Drive golf ball',
    vars: [
      ['dimpled', 'Surface (0=Smooth Marble, 1=Dimpled Ball)', 0, 1, 1, 1, ''],
      ['mph', 'Club swing head speed', 70, 125, 5, 100, 'mph'],
    ],
    calc: (s) => {
      const carryYds = Math.round((s.dimpled ? 2.45 : 1.15) * s.mph);
      return { carryYds };
    },
    formula: (s, c) => `${s.dimpled ? 'Dimpled Sphere ✓' : 'Smooth Sphere'} @ ${s.mph} mph → Carry = ${c.carryYds} yards!`,
    main: (c) => ['Carry distance', c.carryYds, 'yds'],
    read: (c) => [
      ['Flight distance', `${c.carryYds} yards`],
      ['Aerodynamic wake', c.carryYds >= 220 ? 'Tiny delayed wake! ✓' : 'Giant early drag separation!'],
    ],
    idea: (s, c) =>
      `Surprisingly, rough golf dimples cut total drag IN HALF! Tiny turbulent swirls energize boundary air to hug farther around the ball’s back—launching drives ${c.carryYds} yards vs half as far smooth!`,
    goal: G(
      'Smash a clean 270+ yard tour drive by harnessing turbulent dimple boundary clinging!',
      ['Use Dimpled ball (1).', 'Swing brisk ≥ 110 mph.', 'Press Drive golf ball.'],
      ['115 mph + dimples soars 282 yards!'],
      (_s, c) => c.carryYds >= 270,
      (_s, c) => `Carried ${c.carryYds} yds. Switch dimples ON (1) and swing ≥ 110 mph!`
    ),
    predict: Q('Why does a DIMPLED golf ball fly TWICE as far as an identical polished smooth golf ball?', ['Dimples stir tiny boundary turbulence that delays airflow separation, shrinking low-pressure rear drag wake dramatically', 'Dimples weigh less', 'Wind fills holes'], 0, 'Pressure drag dominates spheres far more than tiny skin friction!'),
    quiz: [
      Q('Around 336–400 tiny dimples on a golf ball also help…', ['Magnus backspin lift carry the ball high smoothly through air', 'Cool the core', 'Prevent rain'], 0, 'Backspin + dimples produce signature soaring trajectories!'),
      Q('Why DON’T sleek Formula-1 wings wear golf dimples?', ['Thin streamlined airfoils ALREADY hug flow smoothly without early separation, so dimples would only add skin friction!', 'Air bends sideways', 'Carbon fails'], 0, 'Dimples rescue blunt spheres & cylinders specifically!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'arc',
      angleRad: 0.72,
      radiusPct: Math.min(1, c.carryYds / 310),
      speedScale: 1.5,
      emoji: '⛳',
      centerLabel: `${c.carryYds} Yards Carry`,
      step1: `${s.dimpled ? 'Dimpled' : 'Smooth'} @ ${s.mph} mph`,
      step2: `${c.carryYds} Yards ✓`,
      banner: 'Dimples shrink the suction wake behind spheres, doubling carry flight distance!',
    }),
  }),
  makeExpLab({
    id: 'sport_hrv_recovery',
    topic: 'Sports Science',
    lvl: 'Intermediate',
    name: 'Heart-rate variability (HRV) recovery gauge',
    blurb: 'Track millisecond beat-to-beat variation after hard training—know when to sprint ALL-OUT vs rest before overtraining!',
    btn: 'Scan morning HRV',
    vars: [['sleepHrs', 'Recovery sleep & rest', 4, 10, 1, 8, 'hrs']],
    calc: (s) => {
      const hrvMs = Math.round(18 + (s.sleepHrs - 4) * 14);
      const ready = hrvMs >= 65 ? 'Green: Prime HIIT / Race Day ✓' : hrvMs >= 45 ? 'Yellow: Easy Base Jog' : 'Red: Rest & Sleep Needed!';
      return { hrvMs, ready };
    },
    formula: (s, c) => `${s.sleepHrs}h Rest → Morning rMSSD HRV = ${c.hrvMs} ms (${c.ready})`,
    main: (c) => ['Morning HRV', c.hrvMs, 'ms'],
    read: (c) => [
      ['Beat variation (rMSSD)', `${c.hrvMs} ms`],
      ['Coach prescription', c.ready],
    ],
    idea: (_s, c) =>
      `A healthy calm nervous system subtly varies each beat (980 ms, 1040 ms, 960 ms) as vagus-nerve breaths soothe recovery! Low rigid HRV flags fatigue, while ${c.hrvMs} ms signals green-light readiness!`,
    goal: G(
      'Recover parasympathetic vagal tone cleanly into the Green peak zone (≥ 74 ms rMSSD).',
      ['Stack ≥ 8 hours restful recovery sleep.', 'Press Scan morning HRV.'],
      ['8–9 hrs sleep reaches 74–88 ms!'],
      (_s, c) => c.hrvMs >= 74,
      (_s, c) => `HRV=${c.hrvMs} ms. Get ≥ 8 hrs restful sleep!`
    ),
    predict: Q('Surprisingly, healthy recovered athletes show HIGHER beat-to-beat timing variability ("HRV") at rest because…', ['Calm parasympathetic vagus-nerve activity dynamically speeds inhale / slows exhale beats smoothly', 'Heart skips randomly', 'Blood turns thin'], 0, 'Respiratory sinus arrhythmia is a sign of responsive autonomic health!'),
    quiz: [
      Q('Measuring steadily plummeting HRV + high resting HR 3 mornings in a row signals…', ['Cumulative overtraining/illness stress — schedule recovery!', 'Peak marathon speed', 'Better lungs'], 0, 'Smart wearables catch burnout days before injury!'),
      Q('Slow calm 4s-in / 6s-out breathing shifts autonomic balance immediately toward…', ['Parasympathetic "Rest & Digest" vagal activation', 'Fight-or-flight panic', 'Zero pulse'], 0, 'Long gentle exhales stimulate vagus nerve calm.'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 2.2,
      amp: Math.min(62, 16 + c.hrvMs * 0.45),
      speed: 3.5,
      col: c.hrvMs >= 65 ? '#059669' : '#d97706',
      unitTag: `${c.hrvMs} ms HRV`,
      step1: `${s.sleepHrs} hrs Recovery`,
      step2: `${c.hrvMs} ms rMSSD`,
      banner: 'Healthy vagus-nerve flexibility varies beat intervals smoothly, signaling peak readiness!',
    }),
  }),
  makeExpLab({
    id: 'sport_hiit_epoc_burn',
    topic: 'Sports Science',
    lvl: 'Beginner',
    name: 'Zone-2 aerobic base vs HIIT oxygen debt',
    blurb: 'Compare long brisk steady fat-burning Zone 2 against blistering interval bursts raising post-workout EPOC metabolism!',
    btn: 'Compare workout zone',
    vars: [
      ['zone', 'Intensity zone (2=Steady..5=All-Out HIIT)', 2, 5, 1, 2, 'Z'],
      ['mins', 'Workout minutes', 15, 60, 5, 35, 'min'],
    ],
    calc: (s) => {
      const totalKcal = Math.round(s.mins * (5.5 + s.zone * 2.8));
      const epocBonus = Math.round(totalKcal * (s.zone >= 4 ? 0.14 : 0.04));
      return { totalKcal, epocBonus };
    },
    formula: (s, c) => `Zone ${s.zone} (${s.mins}m) → ${c.totalKcal} kcal + ${c.epocBonus} EPOC afterburn`,
    main: (c) => ['Total kcal burned', c.totalKcal + c.epocBonus, 'kcal'],
    read: (c) => [
      ['Session workout burn', `${c.totalKcal} kcal`],
      ['Post-exercise EPOC bonus', `+${c.epocBonus} kcal`],
    ],
    idea: (_s, c) =>
      `Pro endurance champs spend ~80% of hours in conversational Zone 2 growing dense mitochondria sustainably, plus 20% fierce Zone 4–5 HIIT raising VO₂max and +${c.epocBonus} kcal EPOC recovery!`,
    goal: G(
      'Log a high-volume 550+ kcal workout cleanly in conversational Zone 2 fat-burning territory.',
      ['Keep effort strictly at comfortable conversational Zone 2.', 'Extend time gently past 45 minutes.', 'Press Compare workout zone.'],
      ['Zone 2 × 50 min burns ~577 total kcal smoothly!'],
      (s, c) => s.zone === 2 && c.totalKcal + c.epocBonus >= 550,
      (s, c) => `Zone ${s.zone}, ${c.totalKcal + c.epocBonus} kcal. Stay Zone 2 and go ≥ 50 mins!`
    ),
    predict: Q('Why don’t elite runners sprint Zone 5 ALL day every workout instead of easy Zone 2 miles?', ['Steady low-stress Zone 2 builds huge capillary & mitochondrial density without exhausting injury or hormone burnout', 'Zone 2 runs faster', 'HIIT burns zero carbs'], 0, '80/20 Polarized Training builds lasting stamina cleanly!'),
    quiz: [
      Q('How can you spot conversational "Zone 2" WITHOUT wearing any watch?', ['You can speak full crisp sentences calmly without gasping every word', 'You cannot talk', 'Heart stays flat'], 0, 'The classic Talk Test hits ~65–75% max HR!'),
      Q('EPOC ("Afterburn") means after intense sprints, your body burns extra oxygen for hours to…', ['Clear lactate, recharge phosphocreatine/ATP, and cool down body temp', 'Freeze lungs', 'Grow bones instantly'], 0, 'Excess Post-Exercise Oxygen Consumption!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Workout Burn', value: c.totalKcal, max: 1100, text: `${c.totalKcal} kcal` },
        { label: 'EPOC Afterburn', value: c.epocBonus, max: 200, text: `+${c.epocBonus} kcal`, col: '#ea580c' },
      ],
      dialPct: Math.min(1, (c.totalKcal + c.epocBonus) / 900),
      dialTitle: `ZONE ${s.zone}`,
      dialText: `${c.totalKcal + c.epocBonus}`,
      step1: `Zone ${s.zone} · ${s.mins} min`,
      step2: `${c.totalKcal + c.epocBonus} Total kcal`,
      banner: 'Zone 2 builds deep endurance engines smoothly while Zone 5 sparks VO₂max afterburn!',
    }),
  }),
];
