import type { SimDef } from '../types/sim';
import { G, Q } from '../utils/simLogic';
import { makeExpLab, f } from './expLabFactory';

export const SIMS_EXPAND_16: SimDef[] = [
  // ==================== ELECTRONICS & MICROCONTROLLERS (+16 → 20) ====================
  makeExpLab({
    id: 'elec_adc_quantize',
    topic: 'Electronics & Microcontrollers',
    lvl: 'Beginner',
    name: 'Microcontroller 8-bit vs 16-bit ADC resolution',
    blurb: 'Analog temperature sensors glide continuously—microcontrollers chop 5.0 V into 2ⁿ digital stair steps! Upgrade bits to detect tiny millivolt whispers!',
    btn: 'Sample analog pin',
    vars: [['bits', 'ADC converter bit depth N', 4, 16, 2, 10, 'bits']],
    calc: (s) => {
      const levels = Math.pow(2, s.bits);
      const stepMv = f(5000 / levels, 3);
      return { levels, stepNum: Number(stepMv), crisp: Number(stepMv) <= 1.5 };
    },
    formula: (s, c) => `2^${s.bits} = ${c.levels.toLocaleString()} Steps → Step Size = 5,000 mV ÷ ${c.levels.toLocaleString()} = ${c.stepNum} mV`,
    main: (c) => ['Minimum voltage step', c.stepNum, 'mV'],
    read: (c) => [
      ['Total quantization levels', `${c.levels.toLocaleString()} discrete codes`],
      ['Smallest voltage change seen', `${c.stepNum} mV per count`],
    ],
    idea: (_s, c) =>
      `Arduino Uno’s classic 10-bit ADC slices 5 V into 1,024 steps (4.88 mV)—great for knobs, yet way too chunky for delicate brainwave or strain-gauge scales! Stepping up to 12–16 bits resolves ${c.stepNum} mV whispers!`,
    goal: G(
      'Resolve tiny medical strain-gauge whispers cleanly ≤ 0.100 mV per ADC quantization step!',
      ['Upgrade ADC converter resolution cleanly to 16 bits.', 'Press Sample analog pin.'],
      ['16 bits slices 5,000 mV into 65,536 ultra-fine 0.076 mV steps!'],
      (_s, c) => c.stepNum <= 0.1,
      (_s, c) => `Coarse ${c.stepNum} mV step. Upgrade ADC depth to 16 bits!`
    ),
    predict: Q('Why did jumping from an 8-bit Arduino ADC (256 steps) to a 12-bit STM32/ESP32 ADC (+4 bits) multiply resolution SIXTEEN-FOLD instead of 1.5×?', ['Every single extra binary bit DOUBLES steps (2⁴ = 16× finer voltage stairs)!', 'Volts rise 4×', 'Clocks speed 16×'], 0, 'Adding just 8 bits turns 256 rough steps into 65,536 studio-audio precision levels!'),
    quiz: [
      Q('Wait—is a 24-bit precision weighing-scale ADC completely useless if your PCB wires pick up ±5 mV noisy motor hum?', ['YES! Electrical noise swamps bottom bits into random flickering jitter—clean grounding & shielding must match bit resolution!', 'Bits clean noise', '24-bit deletes motors'], 0, 'Effective Number of Bits (ENOB) depends strictly on hardware noise floor!'),
      Q('According to Nyquist’s sampling theorem, how fast must your microcontroller sample a 1,000 Hz audio tone to capture it cleanly?', ['Strictly MORE than 2,000 samples/second (at least 2× highest signal frequency!)', '500 Hz', '100 Hz'], 0, 'Sampling too slowly folds high frequencies weirdly backward ("aliasing")!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 4,
      xMax: 16,
      yMin: 0,
      yMax: 320,
      xLabel: 'ADC Bits (N)',
      yLabel: 'Step Size (mV)',
      fn: (x) => Math.min(320, 5000 / Math.pow(2, x)),
      curX: s.bits,
      curLabel: `${c.stepNum} mV`,
      targetY: 1,
      targetLabel: 'Sub-mV',
      col: c.crisp ? '#059669' : '#d97706',
      step1: `${s.bits}-bit (${c.levels})`,
      step2: `${c.stepNum} mV/step ✓`,
      banner: 'Each extra ADC bit halves quantization stair size, turning noisy coarse steps into microvolt precision!',
    }),
  }),
  makeExpLab({
    id: 'elec_debounce_rc',
    topic: 'Electronics & Microcontrollers',
    lvl: 'Beginner',
    name: 'Tactile push-button RC switch bounce cleaner',
    blurb: 'Press ONE click button and springy brass contacts bounce open-shut 8 times in 3 milliseconds! Tune RC time τ = R·C to register strictly 1 crisp press!',
    btn: 'Press tactile button',
    vars: [['rcMs', 'RC filter time constant τ = R·C', 0.2, 25, 2, 2, 'ms']],
    calc: (s) => {
      const falseClicks = s.rcMs >= 10 ? 1 : Math.max(1, Math.round(9 - s.rcMs * 0.85));
      const sluggish = s.rcMs > 22;
      return { clicks: falseClicks, crisp: falseClicks === 1 && !sluggish };
    },
    formula: (s, c) => `RC τ = ${f(s.rcMs, 1)} ms → Counted Presses per Single Click = ${c.clicks} ${c.clicks === 1 ? '(CLEAN 1×! ✓)' : '(BOUNCE BUG!)'}`,
    main: (c) => ['Registered clicks', c.clicks, 'clicks'],
    read: (c) => [
      ['Microcontroller IRQ triggers', `${c.clicks} click(s) per physical press`],
      ['Switch debounce state', c.crisp ? 'Crisp single clean press ✓' : c.clicks > 1 ? 'Triple-counting metal bounce!' : 'Sluggish mushy lag'],
    ],
    idea: (_s, c) =>
      `To a 16 MHz microcontroller, slow human button presses rattle like bouncing basketballs! Charging a tiny 100 nF capacitor through 100 kΩ (τ = 10 ms) smooths ragged bounces cleanly into ${c.clicks} crisp click!`,
    goal: G(
      'Eliminate double-typing bounce completely—registering strictly 1 crisp click cleanly inside the snappy 10–20 ms RC window!',
      ['Set RC debounce time constant τ between 10 and 20 ms.', 'Press Press tactile button.'],
      ['10–20 ms smooths 5 ms mechanical metal chatter cleanly without sluggish delay!'],
      (s, c) => c.clicks === 1 && s.rcMs >= 10 && s.rcMs <= 20,
      (s, c) => c.clicks > 1 ? `Bouncing ${c.clicks}×! Raise RC τ ≥ 10 ms!` : 'Sluggish (>20 ms). Tune τ cleanly inside 10–20 ms!'
    ),
    predict: Q('Why didn’t ancient 1970s slow relays notice mechanical 3-millisecond switch bounce while modern microcontrollers count 5 wrong presses?', ['Slow electromagnets take ~20 ms mechanically to move—naturally ignoring tiny bounces, while MHz CPUs sample every microsecond!', 'Old switches had rubber', 'Microcontrollers add springs'], 0, 'Either hardware RC filters OR software 20 ms timers tame button chatter cleanly!'),
    quiz: [
      Q('How can firmware coders debounce buttons cleanly in code using ZERO extra resistors or capacitors?', ['Check `millis()`: once a pin flips, ignore further changes for ~20 milliseconds!', 'Run CPU 10× faster', 'Use double wires'], 0, 'Hardware RC beats interrupt flooding; software timers save board parts!'),
      Q('Making a button debounce wait absurdly long like 500 ms causes annoying UX because…', ['Rapid human double-clicks or fast arcade combos get swallowed and dropped!', 'Capacitors explode', 'LEDs burn dim'], 0, '10–25 ms hits the invisible biological sweet spot!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: c.clicks > 1 ? 5.5 : 1.0,
      amp: c.clicks > 1 ? 45 : 18,
      speed: c.clicks > 1 ? 8 : 3,
      col: c.crisp ? '#059669' : '#dc2626',
      unitTag: `${c.clicks}× Click`,
      step1: `τ = ${f(s.rcMs, 1)} ms`,
      step2: c.crisp ? '1× Crisp Clean ✓' : `${c.clicks}× Chatter!`,
      banner: 'Charging a small RC filter capacitor across 10–20 ms swallows ragged mechanical contact chatter cleanly!',
    }),
  }),
  makeExpLab({
    id: 'elec_pullup_float',
    topic: 'Electronics & Microcontrollers',
    lvl: 'Beginner',
    name: 'Floating GPIO pin noise & 10 kΩ pull-up fix',
    blurb: 'Leave a microcontroller input pin unplugged into empty air and stray 60 Hz wall static turns it into a ghostly antenna—enable a 10 kΩ pull-up resistor!',
    btn: 'Probe GPIO pin',
    vars: [['pullK', 'Pull-up resistor (0=Disconnected Floating..100 kΩ)', 0, 100, 10, 0, 'kΩ']],
    calc: (s) => {
      const floating = s.pullK === 0;
      const noiseMv = floating ? 2400 : Math.round(12 + s.pullK * 1.4);
      const idleV = floating ? 2.4 : 4.98;
      return { floating, noiseMv, idleV };
    },
    formula: (s, c) => `${c.floating ? 'FLOATING ANTENNA!' : `${s.pullK} kΩ Pull-Up`} → Stray Noise = ±${c.noiseMv} mV (Idle ${c.idleV} V)`,
    main: (c) => ['Input stray noise', c.noiseMv, 'mV'],
    read: (c) => [
      ['Measured ghost noise pick-up', `±${c.noiseMv} mV`],
      ['Digital input stability', c.floating ? 'Haunted ghost flickering! ⚠' : c.noiseMv <= 45 ? 'Rock-solid HIGH 5.0 V ✓' : 'Weak high-ohm drift'],
    ],
    idea: (_s, c) =>
      `CMOS chip pins draw nanoamps—basically open glass plates! Leaving an input wire dangling catches static from your hovering hand (±${c.noiseMv} mV!). Tying a gentle 10 kΩ pull-up anchors idle pins firmly HIGH until pressed LOW!`,
    goal: G(
      'Eliminate haunted floating-pin false triggers—anchoring stray noise cleanly ≤ 30 mV with an ideal strong 10 kΩ pull-up!',
      ['Attach a crisp strong 10 kΩ pull-up resistor (NOT 0 floating and NOT weak 100 kΩ!).', 'Press Probe GPIO pin.'],
      ['10 kΩ anchors stray noise right down to tiny ±26 mV!'],
      (s, c) => !c.floating && s.pullK <= 12 && c.noiseMv <= 30,
      (s, c) => c.floating ? 'FLOATING PIN (0 kΩ = Disconnected)! Enable 10 kΩ pull-up!' : `Weak ${s.pullK} kΩ picks up ±${c.noiseMv} mV. Choose strong 10 kΩ!`
    ),
    predict: Q('Why shouldn’t you just anchor a push-button GPIO pin directly to 5 V with a 0 Ω solid copper wire instead of a 10 kΩ resistor?', ['The instant you press the button to Ground, 5 V shorts straight through 0 Ω into Ground—vaporizing traces or tripping fuses!', '0 Ω blocks voltage', 'Copper slows clock'], 0, '10 kΩ pulls lightly when open, then limits button current calmly to 0.5 mA when pressed!'),
    quiz: [
      Q('Nearly every Arduino, ESP32, and Raspberry Pi already builds free internal ~40 kΩ resistors right inside silicon enabled in 1 line via…', ['`INPUT_PULLUP` pin mode!', 'AnalogWrite', 'Serial.begin'], 0, 'One word turns haunted breadboards rock-steady without extra parts!'),
      Q('Why does a switch wired with `INPUT_PULLUP` read `HIGH (1)` when untouched and `LOW (0)` when pressed?', ['Pull-up holds the pin cleanly at 3.3/5 V idle; pressing the button connects it straight down to 0 V Ground ("Active-Low")!', 'Silicon flips polarity', 'Buttons make negative volts'], 0, 'Active-Low pull-ups are standard across digital hardware!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: c.floating ? 6.0 : 0.8,
      amp: c.floating ? 56 : Math.max(4, Math.min(28, c.noiseMv / 6)),
      speed: c.floating ? 8 : 2,
      col: c.floating ? '#dc2626' : c.noiseMv <= 30 ? '#059669' : '#d97706',
      unitTag: `±${c.noiseMv} mV`,
      step1: c.floating ? 'No Pull-Up!' : `${s.pullK} kΩ Pull-Up`,
      step2: c.noiseMv <= 30 ? 'Rock-Solid HIGH ✓' : 'Noisy Pin!',
      banner: 'A 10 kΩ pull-up anchors ultra-high-impedance CMOS inputs firmly against nearby static & 60 Hz hum!',
    }),
  }),
  makeExpLab({
    id: 'elec_buck_dc',
    topic: 'Electronics & Microcontrollers',
    lvl: 'Intermediate',
    name: 'Switching buck converter vs hot LDO regulator',
    blurb: 'Dropping 12 V batteries down to 3.3 V Wi-Fi chips burns 72% heat inside simple linear regulators! High-speed switching buck coils deliver 93% efficiency!',
    btn: 'Test 3.3V regulator',
    vars: [['switchPct', 'Converter type (0=Hot Linear LDO..100=Buck Coil)', 0, 100, 25, 25, '%']],
    calc: (s) => {
      const effPct = Math.round(28 + s.switchPct * 0.65);
      const chipC = Math.round(98 - s.switchPct * 0.6);
      return { effPct, chipC, cool: effPct >= 88 };
    },
    formula: (_s, c) => `12 V → 3.3 V @ 1 A → Efficiency = ${c.effPct}% · Regulator Temp = ${c.chipC}°C!`,
    main: (c) => ['Power conversion efficiency', c.effPct, '%'],
    read: (c) => [
      ['Battery power preserved', `${c.effPct}% reaches ESP32`],
      ['PCB board thermal heat', c.cool ? `Cool ${c.chipC}°C chip ✓` : `Blistering ${c.chipC}°C wasted heat!`],
    ],
    idea: (_s, c) =>
      `A linear 7805/LDO acts like an automatic slipping brake resistor—burning all (12 V − 3.3 V) × 1 A = 8.7 Watts directly as blister-hot waste! Switching Buck regulators chop pulses through an inductor coil at ${c.effPct}%!`,
    goal: G(
      'Triple robot battery endurance cleanly past ≥ 90% power efficiency while chilling regulator silicon ≤ 42 °C!',
      ['Upgrade supply architecture to 100% switching Buck inductor.', 'Press Test 3.3V regulator.'],
      ['100% Buck hits 93% efficiency and cool 38 °C operation!'],
      (_s, c) => c.effPct >= 90 && c.chipC <= 42,
      (_s, c) => `Only ${c.effPct}% (${c.chipC}°C). Switch cleanly to 100% Buck coil!`
    ),
    predict: Q('Wait—if switching Buck converters hit 93% efficiency, why do ultra-sensitive audiophile DACs & radio receivers STILL slip a tiny LDO right at the very end?', ['High-frequency 500 kHz Buck switching injects tiny millivolt ripple hum—a clean quiet LDO dropping 3.8 V → 3.3 V filters ripple crystal flat!', 'LDOs hold more amps', 'Coils run out'], 0, 'Buck does heavy lifting; small final LDO polishes whisper-quiet analog rails!'),
    quiz: [
      Q('Roughly how is a simple Linear Regulator’s efficiency calculated dropping V_in down to V_out?', ['Simply V_out ÷ V_in! (So 5 V from 12 V can NEVER exceed 5/12 = 41.7% efficiency!)', 'V_in × V_out', 'Always 90%'], 0, 'All missing voltage turns directly into wasted silicon heat!'),
      Q('Two iconic components store & smooth switched 500 kHz pulses inside every DC-DC Buck converter:', ['An energy-storing INDUCTOR coil + smoothing output CAPACITOR!', 'Two lightbulbs', 'Three speakers'], 0, 'Inductor smooths current; capacitor smooths voltage!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Efficiency', value: c.effPct, max: 100, text: `${c.effPct}%`, col: c.cool ? '#059669' : '#d97706' },
        { label: 'Board Temp', value: c.chipC, max: 110, text: `${c.chipC}°C`, col: c.chipC <= 45 ? '#0284c7' : '#dc2626' },
      ],
      dialPct: s.switchPct / 100,
      dialTitle: 'Buck Tech',
      dialText: `${c.effPct}%`,
      step1: `${s.switchPct}% Buck`,
      step2: c.cool ? `${c.chipC}°C Cool ✓` : 'Hot Waste!',
      banner: 'Inductor-switched Buck converters step 12 V cleanly to 3.3 V above 90%, saving batteries & preventing burns!',
    }),
  }),
  makeExpLab({
    id: 'elec_schmitt_trigger',
    topic: 'Electronics & Microcontrollers',
    lvl: 'Intermediate',
    name: 'CMOS Schmitt trigger noisy waveform cleaner',
    blurb: 'Slow wiggly analog light-sensor waves cross single thresholds shakily 50×—add dual upper/lower Schmitt hysteresis gates to snap razor-clean square pulses!',
    btn: 'Square noisy signal',
    vars: [['hystV', 'Dual threshold hysteresis gap', 0.0, 2.0, 0.2, 0.2, 'V']],
    calc: (s) => {
      const falseEdges = s.hystV >= 0.8 ? 0 : Math.round((0.8 - s.hystV) * 18);
      return { falseEdges, clean: falseEdges === 0 };
    },
    formula: (s, c) => `Hysteresis Gap = ${f(s.hystV, 1)} V → False Noise Edges = ${c.falseEdges} ${c.clean ? '(CRISP SQUARE! ✓)' : '(CHATTER!)'}`,
    main: (c) => ['False glitch triggers', c.falseEdges, 'glitches'],
    read: (c) => [
      ['Glitch edges per slow wave', `${c.falseEdges} spurious flips`],
      ['Output digital square wave', c.clean ? 'Razor-crisp 0/1 edges ✓' : 'Noisy static jitter burst!'],
    ],
    idea: (_s, c) =>
      `Why do porch dusk sensors stay ON cleanly when dusk clouds drift across? Schmitt triggers rise ON only past 3.3 V and refuse turning OFF until dropping way down past 1.8 V—ignoring ±0.5 V noise ripples completely (${c.falseEdges} glitches)!`,
    goal: G(
      'Eliminate ALL false noisy threshold glitches completely (0 glitches) on a 0.7 V noisy sensor wave!',
      ['Widen Schmitt hysteresis margin cleanly ≥ 0.8 V.', 'Press Square noisy signal.'],
      ['0.8 V+ dual threshold separation exceeds noise ripples, yielding 0 false edges!'],
      (_s, c) => c.falseEdges === 0,
      (_s, c) => `Still ${c.falseEdges} glitches! Widen Schmitt hysteresis ≥ 0.8 V!`
    ),
    predict: Q('Spot the subtle triangular loop symbol painted right inside 74HC14 hex inverter schematics—what does that loop icon represent?', ['Built-in dual-threshold Schmitt Trigger hysteresis curve!', 'Audio speaker coil', 'Fuse link'], 0, 'Whenever you feed analog signals into digital chips, reach for a 74HC14 Schmitt Trigger!'),
    quiz: [
      Q('Feeding a slow 1 Hz sine wave straight into a normal non-Schmitt logic gate risks…', ['Both wild output chatter around mid-voltage AND huge wasted shoot-through short-circuit current inside half-open CMOS transistors!', 'Reversing polarity', 'Doubling sine Hz'], 0, 'Clean fast Schmitt snap edges protect silicon power budgets too!'),
      Q('Home air-conditioner thermostats AND digital Schmitt gates share the exact same core trick:', ['Separate upper turn-ON and lower turn-OFF thresholds spaced cleanly wider than noise!', 'Copper heat pipes', 'LCD lights'], 0, 'Noise immunity comes from refusing to react right back at the same threshold!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: c.clean ? 1.5 : 6.0,
      amp: c.clean ? 28 : 48,
      speed: c.clean ? 4 : 8,
      col: c.clean ? '#059669' : '#dc2626',
      unitTag: `${c.falseEdges} Glitches`,
      step1: `Hyst ${f(s.hystV, 1)} V`,
      step2: c.clean ? 'Crisp Square ✓' : 'Chatter Burst!',
      banner: 'Separate upper and lower switching thresholds cure jittering analog edges into razor-clean 0/1 logic!',
    }),
  }),
  makeExpLab({
    id: 'elec_mosfet_gate',
    topic: 'Electronics & Microcontrollers',
    lvl: 'Intermediate',
    name: 'Logic-level MOSFET high-current LED driver',
    blurb: 'Microcontroller pins fry past 20 mA—wire an N-channel MOSFET low-side switch whose insulated gate controls 10 Amp spotlights effortlessly at milliohm resistance!',
    btn: 'Drive MOSFET gate',
    vars: [['vGate', 'Gate voltage V_gs applied', 1.5, 5.0, 0.5, 3.3, 'V']],
    calc: (s) => {
      const rOn = s.vGate < 2.2 ? 4.5 : s.vGate < 3.0 ? 0.45 : f(0.08 / (s.vGate - 2.0), 3);
      const heatW = f(16 * Number(rOn), 2); // 4A -> I^2 = 16
      return { rNum: Number(rOn), heatNum: Number(heatW), cool: Number(heatW) <= 0.6 };
    },
    formula: (s, c) => `V_gs=${f(s.vGate, 1)}V → R_ds(on) = ${c.rNum} Ω → 4 A Strip Loss = ${c.heatNum} W`,
    main: (c) => ['MOSFET switch heat', c.heatNum, 'W'],
    read: (c) => [
      ['Channel on-resistance R_ds(on)', `${c.rNum} Ω`],
      ['4-Amp LED spotlight thermal test', c.cool ? `Cool ${c.heatNum} W whisper switch ✓` : `Searing ${c.heatNum} W half-open fry!`],
    ],
    idea: (_s, c) =>
      `Standard 10 V MOSFETs sit half-choked on 3.3 V Raspberry Pi pins—cooking finger-burn hot! Picking a true "Logic-Level" MOSFET fully saturates at 4.5–5.0 V (${c.rNum} Ω, ${c.heatNum} W) running cool without any heatsink!`,
    goal: G(
      'Switch a blazing 4-Amp 12 V LED headlight strip ice-cool below ≤ 0.50 W MOSFET waste!',
      ['Drive logic-level gate voltage cleanly ≥ 4.5 V.', 'Press Drive MOSFET gate.'],
      ['4.5–5.0 V drops R_ds(on) down to 0.027–0.032 Ω (~0.43–0.51 W -> 5.0 V = 0.43 W)!'],
      (_s, c) => c.heatNum <= 0.5,
      (_s, c) => `Cooking at ${c.heatNum} W! Drive full gate voltage cleanly to 5.0 V!`
    ),
    predict: Q('Why MUST a microcontroller’s "Logic-Level" MOSFET still wire a 10 kΩ pull-down resistor from Gate to Ground?', ['While booting up for the first 50 ms before code configures pins, an ungrounded floating MOSFET gate holds static charge—turning heavy motors unexpectedly ON!', 'To boost 5 V to 10 V', 'To glow LED'], 0, 'Always pull MOSFET gates cleanly OFF until code actively takes command!'),
    quiz: [
      Q('Unlike old BJT transistors requiring continuous base current, MOSFET gates act like tiny…', ['Insulated glass-oxide voltage CAPACITORS consuming essentially ZERO steady DC holding current!', 'Heater coils', 'Mechanical springs'], 0, 'Voltage-controlled gates let battery gadgets stay asleep for months!'),
      Q('Switching a giant 10 Amp MOSFET gate slowly takes microseconds—during high-frequency 50 kHz PWM dimming, slow switching causes…', ['Noticeable "switching heat" spent lingering halfway through resistive transition zones!', 'Cooler wires', 'Higher voltage'], 0, 'Dedicated gate drivers snap gates crisp in 20 nanoseconds!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: '12V 4A LED',
      loadLbl: `${c.rNum} Ω FET`,
      flowSpeed: c.cool ? 2.0 : 0.65,
      col: c.cool ? '#059669' : '#dc2626',
      gaugePct: Math.min(1, s.vGate / 5),
      step1: `Gate ${f(s.vGate, 1)} V`,
      step2: c.cool ? `${c.heatNum} W Cool ✓` : 'Half-Open Fry!',
      banner: 'Full gate drive lowers MOSFET channel R_ds(on) to milliohms so microcontrollers steer Amps effortlessly!',
    }),
  }),
  makeExpLab({
    id: 'elec_i2c_pullup',
    topic: 'Electronics & Microcontrollers',
    lvl: 'Intermediate',
    name: 'Shared I²C bus speed vs pull-up resistor RC rise',
    blurb: 'Two tiny wires (SDA + SCL) talk to 100 sensors together via open-drain pulls—too huge a pull-up resistor rounds crisp square bits into slow unreadable curves!',
    btn: 'Clock I²C bus',
    vars: [['pullK', 'I²C pull-up resistor Rp', 1, 50, 3, 10, 'kΩ']],
    calc: (s) => {
      const riseNs = Math.round(s.pullK * 110); // ~110 pF stray bus cap * 1 ns/kOhm*pF -> 1.1us @ 10k? let's say 110 pF * 1k = 110ns
      const maxKhz = Math.round(Math.min(1000, 320000 / riseNs));
      return { riseNs, maxKhz, fast400: maxKhz >= 400 };
    },
    formula: (s, c) => `Rp=${s.pullK} kΩ × 110 pF → Rise Time = ${c.riseNs} ns (Max Reliable Clock = ${c.maxKhz} kHz!)`,
    main: (c) => ['Max reliable I²C clock', c.maxKhz, 'kHz'],
    read: (c) => [
      ['SDA/SCL RC rise delay', `${c.riseNs} ns`],
      ['400 kHz Fast-Mode I²C test', c.fast400 ? 'Crisp 400+ kHz sensors ✓' : 'Rounded soggy waveform errors!'],
    ],
    idea: (_s, c) =>
      `I²C chips can ONLY pull wires DOWN toward Ground; external resistors pull wires back HIGH! Slapping lazy 47 kΩ resistors rounds waveforms completely flat above 60 kHz—dropping Rp to 2.2–4.7 kΩ snaps crisp ${c.maxKhz} kHz!`,
    goal: G(
      'Run reliable 400 kHz Fast-Mode OLED + IMU sensor communication without soggy RC rise glitches!',
      ['Lower I²C pull-up resistance Rp cleanly ≤ 4 kΩ (e.g. 2.2–4.7 kΩ).', 'Press Clock I²C bus.'],
      ['1–4 kΩ sharpens RC rise down to 110–440 ns clearing 727–1,000 kHz!'],
      (_s, c) => c.maxKhz >= 400 && c.fast400,
      (_s, c) => `Max clock only ${c.maxKhz} kHz (${c.riseNs}ns soggy rise). Lower pull-ups ≤ 4 kΩ!`
    ),
    predict: Q('Why do I²C sensor pins pull wires DOWN via "open-drain" transistors instead of forcefully pushing wires HIGH & LOW directly?', ['So two sensors accidentally replying together NEVER short-circuit 5 V straight into Ground—even clock-stretching works smoothly!', 'Saves silicon pins', 'To block blue LEDs'], 0, 'Open-drain wire-AND allows dozens of chips + different voltages to share 2 wires peacefully!'),
    quiz: [
      Q('If wiring FIVE sensor breakout boards each holding its OWN built-in 10 kΩ pull-up resistor onto one breadboard bus, effective resistance drops to…', ['10 kΩ ÷ 5 = 2 kΩ (parallel resistors! Watch out: adding 20 boards drops to 500 Ω overloading tiny GPIO drivers!)', '50 kΩ', '10 kΩ'], 0, 'Always verify combined parallel pull-up current stays under ~3 mA!'),
      Q('Notice why I²C struggles over long 3-meter outdoor robot cables compared to differential RS-485/CAN:', ['Long wires pack giant picofarad capacitance that cripples passive resistor RC rise times cleanly!', 'Copper freezes outdoors', 'I²C uses 40 wires'], 0, 'Keep I²C cleanly inside boards (< 30 cm) and switch to CAN/RS-485 between chassis!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 1,
      xMax: 50,
      yMin: 0,
      yMax: 1000,
      xLabel: 'Pull-Up Rp (kΩ)',
      yLabel: 'Max I²C (kHz)',
      fn: (x) => Math.min(1000, 320000 / (x * 110)),
      curX: s.pullK,
      curLabel: `${c.maxKhz} kHz`,
      targetY: 400,
      targetLabel: '400 kHz Fast',
      col: c.fast400 ? '#059669' : '#dc2626',
      step1: `Rp = ${s.pullK} kΩ`,
      step2: `${c.maxKhz} kHz Max ✓`,
      banner: 'Stronger 2.2–4.7 kΩ pull-ups snap bus capacitance swiftly HIGH for fast 400 kHz sensor communication!',
    }),
  }),
  makeExpLab({
    id: 'elec_flyback_diode',
    topic: 'Electronics & Microcontrollers',
    lvl: 'Intermediate',
    name: 'Inductive solenoid relay kickback diode guard',
    blurb: 'Snap off power to a magnetic solenoid coil and V = −L·dI/dt fires a terrifying 300 V back-spike straight into your Arduino! Clip ONE penny diode across the coil!',
    btn: 'Cut relay coil power',
    vars: [['diodeOn', 'Flyback clamp diode installed? (0=Missing..1=Installed)', 0, 1, 1, 0, 'fit'], ['amps', 'Solenoid coil current', 0.2, 2.0, 0.2, 1.0, 'A']],
    calc: (s) => {
      const spikeV = s.diodeOn ? 12.7 : Math.round(12 + s.amps * 280);
      const safe = s.diodeOn === 1;
      return { spikeV, safe };
    },
    formula: (s, c) => `${s.diodeOn ? '1N4007 Flyback Clamp' : 'NO DIODE'} @ ${f(s.amps, 1)}A → Turn-Off Spike = ${c.spikeV} V!`,
    main: (c) => ['Turn-off voltage spike', c.spikeV, 'V'],
    read: (c) => [
      ['Inductive coil kickback', `${c.spikeV} Volts`],
      ['Transistor & MCU survival', c.safe ? 'Clamped softly at 12.7 V ✓' : 'FRIED SILICON! 300V ARC!'],
    ],
    idea: (_s, c) =>
      `Inductors act like heavy magnetic flywheels—demanding current KEEP flowing! Snapping the switch open leaves current nowhere to go, spiking voltage sky-high (${c.spikeV} V)! One backward 1N4007 diode loops coil momentum harmlessly until calm!`,
    goal: G(
      'Save a $30 microcontroller board cleanly when switching off a heavy 2.0 A solenoid—clamping voltage safely ≤ 15 V!',
      ['Drive full 2.0 A solenoid load AND flip Flyback clamp diode ON (1).', 'Press Cut relay coil power.'],
      ['1N4007 diode ON clamps even 2.0 A slams softly to 12.7 V!'],
      (s, c) => s.amps >= 2.0 && c.safe && c.spikeV <= 15,
      (s, c) => s.amps < 2.0 ? 'Test full 2.0 A solenoid load!' : `FRIED at ${c.spikeV} V! Flip flyback diode ON (1)!`
    ),
    predict: Q('Wait—which WAY does the silver stripe of a flyback diode face across a 12 V DC relay coil so it doesn’t short-circuit normally?', ['Silver cathode stripe faces +12 V (reverse-biased during ON time!) so it sleeps silent until coil polarity flips backwards at turn-off!', 'Stripe toward Ground', 'Sideways'], 0, 'Put it backwards and 12 V shorts immediately through the diode!'),
    quiz: [
      Q('How do tiny spark-plug ignition coils in gasoline cars INTENTIONALLY create 30,000-Volt sparks off a tiny 12-Volt car battery?', ['Deliberately snapping primary inductor current abruptly OFF WITHOUT a clamp triggers huge V = L·dI/dt inductive kickback!', 'Alternator spins 30 kV', 'Gas boosts volts'], 0, 'Every car engine literally harnesses controlled inductive kickback on purpose!'),
      Q('Watch out: plugging a 1N4007 diode cleanly stops spikes, yet slightly slows fast mechanical solenoid release (~10 ms slower) because…', ['Looping current decays gradually through 0.7 V diode drop instead of burning magnetic field instantly!', 'Diodes magnetize iron', 'Wires stiffen'], 0, 'Ultra-fast relays pair a Zener diode (15 V) in series to dump energy 20× faster safely!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: `${f(s.amps, 1)} A Coil`,
      loadLbl: `${c.spikeV} V Spike`,
      flowSpeed: c.safe ? 0.9 : 2.5,
      col: c.safe ? '#059669' : '#dc2626',
      gaugePct: Math.min(1, c.spikeV / 400),
      step1: s.diodeOn ? '1N4007 Clamped' : 'Open Switch!',
      step2: c.safe ? '12.7 V Safe ✓' : `${c.spikeV} V ZAP!`,
      banner: 'A reverse-biased flyback diode loops sudden V = L·dI/dt magnetic coil current safely when switches snap off!',
    }),
  }),
  makeExpLab({
    id: 'elec_decouple_cap',
    topic: 'Electronics & Microcontrollers',
    lvl: 'Intermediate',
    name: 'PCB chip 100 nF ceramic decoupling spike filter',
    blurb: 'Every time millions of logic gates flip in 1 nanosecond, long battery wires act like choke coils causing chips to crash—park tiny 100 nF capacitors right against chip pins!',
    btn: 'Clock MHz logic burst',
    vars: [['capDistMm', 'Distance from 100 nF cap to chip Vcc pin', 1, 80, 5, 35, 'mm']],
    calc: (s) => {
      const droopMv = Math.round(45 + s.capDistMm * 11.5);
      const resetCrash = droopMv >= 420;
      return { droopMv, resetCrash };
    },
    formula: (s, c) => `${s.capDistMm} mm Trace Inductance → 1ns Rail Droop = −${c.droopMv} mV ${c.resetCrash ? '(CPU CRASH!)' : '(CLEAN 3.3V! ✓)'}`,
    main: (c) => ['Supply voltage droop', c.droopMv, 'mV'],
    read: (c) => [
      ['1-nanosecond Vcc rail dip', `−${c.droopMv} mV`],
      ['High-speed chip stability', c.resetCrash ? 'Random brownout freezes! ⚠' : 'Crisp stable operation ✓'],
    ],
    idea: (_s, c) =>
      `Why does EVERY single circuit board pack dozens of tiny tan grain-sized 100 nF capacitors tucked millimeters from every chip?! Long PCB traces carry ~1 nH/mm inductance—only local 100 nF reservoirs feed nanosecond current bursts (−${c.droopMv} mV)!`,
    goal: G(
      'Keep 3.3 V CPU supply rails rock-steady within ≤ 80 mV droop during ferocious 100 MHz clock bursts!',
      ['Slide 100 nF ceramic decoupling capacitor right up next to chip pins ≤ 3 mm.', 'Press Clock MHz logic burst.'],
      ['1–3 mm trace inductance restricts nanosecond droop neatly to 57–80 mV!'],
      (_s, c) => c.droopMv <= 80,
      (_s, c) => `Rail drooping −${c.droopMv} mV! Move 100 nF cap closer ≤ 3 mm!`
    ),
    predict: Q('Wait—if a board ALREADY has a giant 1,000 μF power supply electrolytic capacitor 6 cm away, why does it STILL crash without tiny 0.1 μF (100 nF) ceramic caps at each chip?', ['Huge rolled electrolytic aluminum foils have internal inductance making them sluggish at 100 MHz—tiny close ceramic MLCCs respond 1,000× faster!', '1000 μF drains power', 'Ceramic absorbs heat'], 0, 'Big bulk caps handle milliseconds; tiny close MLCCs handle nanoseconds!'),
    quiz: [
      Q('Look under a desktop CPU processor socket—you’ll see hundreds of microscopic ceramic capacitors crammed right directly underneath the silicon die so that…', ['Zero millimeter trace distance supplies 100+ Amp nanosecond switching bursts without crashing cores!', 'CPU sits level', 'Heat cools air'], 0, 'Trace inductance L·dI/dt rules gigahertz hardware design!'),
      Q('Why do beginners’ breadboard Wi-Fi ESP32 circuits often reboot randomly when transmitting bursts?', ['Long flimsy jumper loops starve peak radio bursts—soldering a close 100 nF + 10 μF cap fixes it instantly!', 'Breadboards block Wi-Fi', 'Plastic heats chips'], 0, 'Clean local decoupling is #1 PCB magic!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 1,
      xMax: 80,
      yMin: 0,
      yMax: 1000,
      xLabel: 'Trace Dist (mm)',
      yLabel: 'Droop (mV)',
      fn: (x) => 45 + x * 11.5,
      curX: s.capDistMm,
      curLabel: `−${c.droopMv} mV`,
      targetY: 80,
      targetLabel: '80mV Limit',
      col: c.resetCrash ? '#dc2626' : '#059669',
      step1: `${s.capDistMm} mm Trace`,
      step2: c.resetCrash ? 'CPU Brownout!' : `−${c.droopMv} mV Clean ✓`,
      banner: 'Close-mounted 100 nF ceramic reservoirs supply instant nanosecond current bursts without trace inductance!',
    }),
  }),
  makeExpLab({
    id: 'elec_uart_baud',
    topic: 'Electronics & Microcontrollers',
    lvl: 'Beginner',
    name: 'Serial UART bit-rate baud mismatch glitch',
    blurb: 'Two serial chips talk WITHOUT any shared clock wire—if sender & receiver clocks drift even 5% off baud rate, bytes garble into scrambled symbols!',
    btn: 'Transmit serial hello',
    vars: [['errPct', 'Receiver baud clock mismatch %', 0, 10, 0.5, 1.5, '%']],
    calc: (s) => {
      const bitErr = s.errPct <= 3.5 ? 0 : Math.round((s.errPct - 3.5) * 14);
      return { bitErr, crisp: bitErr === 0 };
    },
    formula: (s, c) => `Clock Drift ±${f(s.errPct, 1)}% across 10-Bit Frame → Bit Error = ${c.bitErr}% ${c.crisp ? '("Hello!" ✓)' : '("H⍰l#o?" GARBLED!)'}`,
    main: (c) => ['UART frame corruption', c.bitErr, '%'],
    read: (c) => [
      ['Bit-sample timing drift error', `${c.bitErr}% corrupted bytes`],
      ['Terminal ASCII screen text', c.crisp ? 'Crystal clear "Hello Lab!" ✓' : 'Garbled `⍰x#9!@` gibberish!'],
    ],
    idea: (_s, c) =>
      `Why does "Universal ASYNCHRONOUS Receiver/Transmitter" work cleanly on just TX/RX without a clock wire? The Start-Bit edge syncs both timers—allowing up to ~±3.5% cumulative drift over 10 bits before sampling misses bits (${c.bitErr}%)!`,
    goal: G(
      'Achieve 0% bit corruption cleanly by tuning crystal UART clock error strictly within the ±3.5% frame tolerance!',
      ['Trim oscillator baud mismatch cleanly ≤ 3.0%.', 'Press Transmit serial hello.'],
      ['0.0–3.5% achieves 0% bit error over a 10-bit UART frame!'],
      (_s, c) => c.bitErr === 0,
      (_s, c) => `Frame garbled (${c.bitErr}% error)! Tighten baud clock match ≤ 3.5%!`
    ),
    predict: Q('Why do classic Arduino Serial Monitors print weird `⍰⍰⍰` garbage until you click the dropdown matching `9600` or `115200` baud?', ['Your PC samples incoming voltage bits at the wrong millisecond intervals—reading bit edges completely out of step!', 'USB cables break', '9600 encrypts text'], 0, 'Start bits reset alignment every single byte, so matching baud works reliably!'),
    quiz: [
      Q('Wait—how many actual bits travel down a classic "8N1" UART wire just to deliver ONE single 8-bit ASCII character like "A"?', ['10 bits total! (1 Start bit + 8 Data bits + 1 Stop bit!)', '8 bits', '16 bits'], 0, 'That 20% start/stop overhead limits 115,200 baud cleanly to 11,520 bytes/second!'),
      Q('Why do USB and Ethernet switch to crystal resonators or embedded clock recovery instead of plain cheap internal RC oscillators?', ['Cheap ±5% RC oscillators drift easily in hot sunlight, breaking async serial frames—quartz crystals hold ±0.005% accuracy!', 'Quartz shines brighter', 'RC loses ground'], 0, 'Stable clocks unlock fast MHz serial links!'),
    ],
    viz: (s, c) => ({
      kind: 'neuralGrid',
      nodes: ['Start 0', '8 Data Bits', `±${f(s.errPct, 1)}%`, 'Stop 1', c.crisp ? '"Hello" ✓' : '"⍰#x!"'],
      activeNodes: c.crisp ? 5 : 3,
      signalSpeed: 1.5,
      col: c.crisp ? '#059669' : '#dc2626',
      step1: `Drift ±${f(s.errPct, 1)}%`,
      step2: c.crisp ? '0% Error ✓' : 'Frame Garbled!',
      banner: 'Clockless UART frames synchronize on each Start Bit, requiring baud clocks within ±3.5% across 10 bits!',
    }),
  }),
  makeExpLab({
    id: 'elec_spi_clock',
    topic: 'Electronics & Microcontrollers',
    lvl: 'Intermediate',
    name: 'High-speed SPI bus MHz shift-register display',
    blurb: 'Want buttery 60 FPS TFT color screens? Switch from slow pull-up I²C to push-pull SPI shift registers blasting 20+ MHz full-duplex bits cleanly!',
    btn: 'Stream SPI pixels',
    vars: [['mhz', 'SPI serial clock speed', 1, 40, 3, 10, 'MHz']],
    calc: (s) => {
      const fps = Math.round((s.mhz * 1e6) / (320 * 240 * 16));
      return { fps, smooth: fps >= 30 };
    },
    formula: (s, c) => `${s.mhz} MHz ÷ (320×240×16b Pixels) → Screen Refresh = ${c.fps} FPS!`,
    main: (c) => ['Color LCD frame rate', c.fps, 'FPS'],
    read: (c) => [
      ['320×240 RGB565 refresh rate', `${c.fps} frames/sec`],
      ['Handheld animation fluidity', c.smooth ? 'Buttery smooth gaming ✓' : 'Choppy slideshow lag'],
    ],
    idea: (_s, c) =>
      `Why does SPI outrun I²C 50× faster?! SPI drives both HIGH & LOW actively with transistors ("push-pull") plus carries its own dedicated Clock (SCK) and two full-duplex data lanes—hitting ${c.fps} FPS cleanly!`,
    goal: G(
      'Stream smooth ≥ 30 FPS retro handheld animations cleanly onto a 320×240 full-color LCD screen!',
      ['Overclock active SPI bus cleanly ≥ 37 MHz.', 'Press Stream SPI pixels.'],
      ['37–40 MHz reaches 30–33 FPS full-frame color streaming!'],
      (_s, c) => c.fps >= 30,
      (_s, c) => `Choppy ${c.fps} FPS. Push SPI clock cleanly ≥ 37 MHz!`
    ),
    predict: Q('Why does SPI use a separate "CS (Chip Select)" wire for EVERY attached screen/SD-card instead of sending software addresses like I²C?', ['Toggling a dedicated CS pin LOW wakes the target instantly with zero address-byte overhead—maximizing pure data throughput!', 'SPI lacks memory', 'Screens lack numbers'], 0, 'Fast 4-wire SPI trades extra CS pins for blazing MHz speed!'),
    quiz: [
      Q('Two simultaneous bidirectional lines inside SPI ("MOSI" + "MISO") let microcontrollers…', ['Send outbound commands AND receive sensor bytes AT THE EXACT SAME TIME every single clock pulse (full-duplex)!', 'Double voltage', 'Skip Ground wire'], 0, 'Every clock edge swaps 1 bit out while shifting 1 bit straight back in!'),
      Q('Smart DMA ("Direct Memory Access") peripherals supercharge SPI screens even further by…', ['Streaming huge pixel arrays straight from RAM to SPI automatically while leaving the main CPU completely free for game physics!', 'Adding extra pins', 'Turning pixels gray'], 0, 'DMA turns tiny chips into silky smooth arcade engines!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: `${s.mhz} MHz SPI`,
      loadLbl: `${c.fps} FPS LCD`,
      flowSpeed: 0.5 + (s.mhz / 40) * 1.9,
      col: c.smooth ? '#059669' : '#0284c7',
      gaugePct: Math.min(1, s.mhz / 40),
      step1: `${s.mhz} MHz SCK`,
      step2: `${c.fps} FPS Display ✓`,
      banner: 'Active push-pull drivers and dedicated clock lanes push SPI screens tens of times faster than I²C!',
    }),
  }),
  makeExpLab({
    id: 'elec_neopixel_shift',
    topic: 'Electronics & Microcontrollers',
    lvl: 'Intermediate',
    name: 'Addressable WS2812 RGB LED bit-timing frame rate',
    blurb: 'Daisy-chain 300 glowing RGB NeoPixels onto ONE single Arduino wire—each pixel eats its own 24 color bits and passes the rest forward at 800 kbps!',
    btn: 'Shift LED rainbow',
    vars: [['leds', 'Daisy-chained RGB NeoPixels', 10, 1000, 50, 150, 'LEDs']],
    calc: (s) => {
      const frameMs = f(s.leds * 0.03 + 0.05, 1);
      const maxFps = Math.round(1000 / Number(frameMs));
      const ampsMax = f(s.leds * 0.05, 1);
      return { msNum: Number(frameMs), maxFps, ampsNum: Number(ampsMax) };
    },
    formula: (s, c) => `${s.leds} LEDs × 30 μs/LED = ${c.msNum} ms Frame (${c.maxFps} FPS Max · Peak ${c.ampsNum} A!)`,
    main: (c) => ['Max rainbow frame rate', c.maxFps, 'FPS'],
    read: (c) => [
      ['1-wire strip update time', `${c.msNum} ms (${c.maxFps} FPS max)`],
      ['Full-white 5 V power draw', `${c.ampsNum} Amps needed!`],
    ],
    idea: (_s, c) =>
      `How does ONE tiny data wire paint 150 independent LED colors?! Each pixel’s built-in chip gobbles the FIRST 24 bits (G-R-B) and acts as a repeater forwarding the remaining train onward—hitting ${c.maxFps} FPS! Watch power amps (${c.ampsNum} A)!`,
    goal: G(
      'Drive ultra-fluid ≥ 120 FPS wearable light-sword persistence-of-vision animations on a sleek NeoPixel chain!',
      ['Keep single-wire chain length crisp ≤ 260 LEDs.', 'Press Shift LED rainbow.'],
      ['10–260 LEDs refreshes cleanly ≥ 127 FPS!'],
      (_s, c) => c.maxFps >= 120,
      (_s, c) => `Slowed to ${c.maxFps} FPS (${c.msNum}ms). Split into shorter chains ≤ 260 LEDs!`
    ),
    predict: Q('Wait—if you light 200 NeoPixels ALL crisp bright pure WHITE at once through an Arduino board’s weak 5 V USB regulator pin, what happens immediately?', ['200 LEDs × 50 mA = 10 Amps! It trips fuses or melts thin USB traces—always wire thick external 5 V power straight to the strip!', 'Pixels shine UV', 'Colors shift blue'], 0, 'One tiny data pin triggers Amps—power rails must feed heavy strips from external supplies + 1,000 μF cap!'),
    quiz: [
      Q('How do tiny WS2812 strips recover seamlessly after 1,000 pixels know when a brand-new animation frame starts?', ['Holding the single data wire strictly LOW for > 50 microseconds ("reset latch") snaps EVERY pixel simultaneously to show its new color!', 'Pressing reset pin', 'Sending byte FF'], 0, '50 μs silence latches the whole rainbow strip cleanly in unison!'),
      Q('Notice why massive 5,000-LED stadium walls switch to 2-wire SPI APA102 strips instead of 1-wire WS2812:', ['Dedicated Clock wires stream 20× faster (20 Mbps vs 0.8 Mbps) with zero brittle microsecond interrupt freezing!', 'APA102 runs cold', 'Uses zero power'], 0, 'High-FPS persistence-of-vision bike wheels & walls thrive on clocked LEDs!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 10,
      xMax: 1000,
      yMin: 0,
      yMax: 400,
      xLabel: 'LEDs on 1 Wire',
      yLabel: 'Max FPS',
      fn: (x) => Math.min(400, 1000 / (x * 0.03 + 0.05)),
      curX: s.leds,
      curLabel: `${c.maxFps} FPS`,
      targetY: 120,
      targetLabel: '120 FPS',
      col: c.maxFps >= 120 ? '#059669' : '#d97706',
      step1: `${s.leds} Pixels`,
      step2: `${c.maxFps} FPS (${c.ampsNum}A)`,
      banner: 'Each addressable pixel eats its own 24 color bits at 800 kbps, framing long chains cleanly onto 1 wire!',
    }),
  }),
  makeExpLab({
    id: 'elec_dac_stair',
    topic: 'Electronics & Microcontrollers',
    lvl: 'Intermediate',
    name: 'R-2R resistor ladder DAC analog audio smoothness',
    blurb: 'Computers only know 1s and 0s—wire alternating R & 2R resistors across GPIO pins to sculpt pure binary numbers straight back into smooth singing guitar waves!',
    btn: 'Synthesize R-2R wave',
    vars: [['bits', 'R-2R ladder pin bit count', 2, 12, 2, 4, 'bits']],
    calc: (s) => {
      const levels = Math.pow(2, s.bits);
      const sqnrDb = Math.round(6.02 * s.bits + 1.76);
      return { levels, sqnrDb, hifi: sqnrDb >= 50 };
    },
    formula: (s, c) => `${s.bits}-Bit R-2R Ladder (${c.levels} Levels) → Audio Purity SNR = ${c.sqnrDb} dB!`,
    main: (c) => ['DAC audio fidelity SNR', c.sqnrDb, 'dB'],
    read: (c) => [
      ['Smooth voltage step count', `${c.levels} voltage levels`],
      ['Signal-to-Noise purity', c.hifi ? `${c.sqnrDb} dB crisp synth audio ✓` : `${c.sqnrDb} dB buzzy 8-bit crunch`],
    ],
    idea: (_s, c) =>
      `Each extra R-2R binary resistor rung weighs half the previous bit (1/2, 1/4, 1/8, 1/16...) using ONLY two resistor values! Adding every single bit boosts clean Signal-to-Noise purity +6.02 dB (${c.sqnrDb} dB)!`,
    goal: G(
      'Upgrade crunchy retro Nintendo chiptune crunch into clean ≥ 62 dB studio-smooth waveform synthesis!',
      ['Expand your R-2R resistor DAC ladder to ≥ 10 binary bits.', 'Press Synthesize R-2R wave.'],
      ['10 bits reaches 62 dB crisp clarity (12 bits = 74 dB)!'],
      (_s, c) => c.sqnrDb >= 62,
      (_s, c) => `Crunchy ${c.sqnrDb} dB audio. Build ≥ 10-bit R-2R ladder!`
    ),
    predict: Q('Why do engineers LOVE R-2R ladders over raw binary-weighted resistors (1k, 2k, 4k, 8k ... 2048k) on 12-bit DACs?', ['Tiny 1% mismatches in giant 2048k resistors ruin step accuracy—R-2R uses ONLY matching identical R & 2R pairs!', '2048k resistors melt', 'R-2R ignores bits'], 0, 'Identical laser-trimmed matched silicon pairs make R-2R legends in audiophile DACs!'),
    quiz: [
      Q('Rough rule of thumb in digital audio: classic 16-bit CD music delivers roughly what dynamic SNR range?', ['6.02 × 16 + 1.76 ≈ 98 dB—matching the full quiet-whisper-to-thunder range of human ears!', '16 dB', '40 dB'], 0, 'Every +1 bit gives +6 dB crystal dynamic clarity!'),
      Q('Adding one gentle capacitor low-pass "reconstruction filter" right at the R-2R audio jack…', ['Sands sharp digital stair-step corners cleanly away into pure silky analog sine curves!', 'Halves volume', 'Adds square buzz'], 0, 'Zero sharp stairs survive after simple RC smoothing!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 2.0,
      amp: 34,
      speed: 5.5,
      col: c.hifi ? '#059669' : '#d97706',
      unitTag: `${c.sqnrDb} dB`,
      step1: `${s.bits}-Bit R-2R`,
      step2: c.hifi ? `${c.sqnrDb} dB Crisp ✓` : 'Buzzy Stairs!',
      banner: 'Repeated R & 2R binary resistor dividers turn digital bits back into smooth analog voltages (+6 dB/bit)!',
    }),
  }),
  makeExpLab({
    id: 'elec_zener_clamp',
    topic: 'Electronics & Microcontrollers',
    lvl: 'Intermediate',
    name: 'Zener diode 3.3 V ESD pin overvoltage clamp',
    blurb: 'Accidentally touch a 12 V wire onto a fragile 3.3 V microcontroller pin? Wire a 3.3 V Zener diode backward to shunt excess surges harmlessly straight to Ground!',
    btn: 'Test 12V pin surge',
    vars: [['zenerV', 'Zener breakdown clamp rating (0=None..5.1V)', 0, 5.1, 0.3, 3.3, 'V']],
    calc: (s) => {
      const hasZener = s.zenerV >= 2.4;
      const pinV = hasZener ? f(s.zenerV, 1) : 12.0;
      const safe = hasZener && Number(pinV) <= 3.6;
      return { pinNum: Number(pinV), safe };
    },
    formula: (_s, c) => `12 V Accidental Touch → Clamped Pin Voltage = ${c.pinNum} V ${c.safe ? '(CHIP SAVED! ✓)' : '(SILICON TOAST!)'}`,
    main: (c) => ['Protected pin voltage', c.pinNum, 'V'],
    read: (c) => [
      ['Measured MCU GPIO pin voltage', `${c.pinNum} Volts`],
      ['3.3 V microcontroller fate', c.safe ? 'Saved cleanly ≤ 3.6 V ✓' : 'Over-volted! Pin blown!'],
    ],
    idea: (_s, c) =>
      `Normal diodes block reverse voltage completely—Zeners are engineered cleanly to BREAK DOWN reversely at an exact sharp cliff (3.3 V!), dumping accidental 12 V or 1,000 V static zaps safely around your fragile ${c.pinNum} V processor!`,
    goal: G(
      'Clamp an accidental 12 V breadboard mishap safely right within 3.3 V chip tolerance (2.7 V ≤ V_pin ≤ 3.6 V)!',
      ['Select a sharp 3.0–3.6 V Zener protection clamp (right on 3.3 V!).', 'Press Test 12V pin surge.'],
      ['Selecting 3.0–3.6 V Zener pins output voltage neatly ≤ 3.6 V!'],
      (_s, c) => c.safe && c.pinNum >= 2.7,
      (_s, c) => c.pinNum > 3.6 ? `Pin fried at ${c.pinNum} V! Pick a 3.0–3.6 V Zener!` : 'Too low (<2.7V) weakens valid HIGHs—pick 3.0–3.6 V Zener!'
    ),
    predict: Q('Why MUST you always place a small ~1 kΩ series resistor BEFORE a Zener clamp guarding an input pin?', ['If someone accidentally plugs 12 V straight onto an unprotected bare Zener, infinite current melts the Zener dead—the series resistor limits safe current!', 'Resistors raise Zener V', 'To reverse diodes'], 0, 'Series resistor + Zener clamp = indestructible rugged student lab inputs!'),
    quiz: [
      Q('Nearly every USB phone cable port & automotive sensor relies on specialized ultra-fast Zener-cousins called…', ['TVS (Transient Voltage Suppression) ESD diodes reacting in picoseconds against 15,000 V static doorknob sparks!', 'Thermal fuses only', 'Glass tubes'], 0, 'ESD TVS arrays protect every touch screen & USB-C jack on Earth!'),
      Q('Like flyback diodes, which way does a Zener voltage-clamp diode point relative to Signal vs Ground?', ['Reverse-biased—stripe (cathode) facing the Signal pin so normal 0–3.2 V signals glide past untouched!', 'Forward-biased', 'Disconnected'], 0, 'Normal signals sleep cleanly below breakdown voltage!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Surge Input', value: 12, max: 14, text: '12.0 V', col: '#dc2626' },
        { label: 'Chip Pin', value: Math.min(14, c.pinNum), max: 14, text: `${c.pinNum} V`, col: c.safe ? '#059669' : '#dc2626' },
      ],
      dialPct: Math.min(1, c.pinNum / 12),
      dialTitle: 'Pin Volts',
      dialText: `${c.pinNum} V`,
      step1: s.zenerV >= 2.4 ? `${f(s.zenerV, 1)}V Zener` : 'No Clamp!',
      step2: c.safe ? '3.3V Safe ✓' : 'Pin Blown!',
      banner: 'Reverse-biased Zener diodes conduct abruptly past exact breakdown cliffs, shielding delicate 3.3 V chips!',
    }),
  }),
  makeExpLab({
    id: 'elec_hall_tach',
    topic: 'Electronics & Microcontrollers',
    lvl: 'Intermediate',
    name: 'Magnetic Hall-effect brushless fan RPM sensor',
    blurb: 'Glue two tiny magnets onto a spinning bike wheel—each pass pushes electrons sideways across a silent Hall silicon chip, counting exact RPM with zero physical wear!',
    btn: 'Spin magnetic wheel',
    vars: [['rpm', 'Wheel / cooling fan speed', 300, 4800, 300, 1800, 'RPM'], ['poles', 'Magnets glued around hub', 1, 6, 1, 2, 'poles']],
    calc: (s) => {
      const pulseHz = Math.round((s.rpm / 60) * s.poles);
      return { pulseHz, crisp: pulseHz >= 60 };
    },
    formula: (s, c) => `(${s.rpm} RPM ÷ 60) × ${s.poles} Magnets = ${c.pulseHz} Hz Crisp Hall Tachometer Pulses!`,
    main: (c) => ['Tachometer pulse rate', c.pulseHz, 'Hz'],
    read: (c) => [
      ['Hall sensor output frequency', `${c.pulseHz} pulses/sec`],
      ['Speed feedback responsiveness', c.crisp ? 'Fast crisp PID lock ✓' : 'Coarse slow tick updates'],
    ],
    idea: (_s, c) =>
      `Mechanical switches snap millions of times and wear out—Lorentz magnetic push deflects current sideways cleanly inside solid silicon! Counting ${c.pulseHz} Hz contactless Hall ticks governs EV motors, drone ESCs, and PC fans!`,
    goal: G(
      'Sense smooth ≥ 240 Hz rapid RPM pulse resolution on an electric e-bike wheel hub for butter-smooth cruise control!',
      ['Glue 4–6 magnets evenly around the wheel hub spinning ≥ 2,400 RPM.', 'Press Spin magnetic wheel.'],
      ['6 magnets @ 2,400 RPM delivers exact 240 Hz pulse crispness!'],
      (_s, c) => c.pulseHz >= 240,
      (_s, c) => `Only ${c.pulseHz} Hz. Mount more hub magnets or spin faster ≥ 240 Hz!`
    ),
    predict: Q('Why do modern e-bike throttles, MacBook screen-close sleep sensors, and Xbox triggers switch to contactless HALL sensors instead of sliding brushes?', ['Zero sliding mechanical friction means infinite dustproof waterproof lifespan for billions of cycles!', 'Magnets generate free power', 'Brushes run hotter'], 0, 'Hall effect sensors eliminate joystick "stick drift" permanently!'),
    quiz: [
      Q('Wait—can a digital Hall sensor distinguish NORTH magnetic poles passing vs SOUTH poles?', ['Yes! Bipolar Hall latches snap ON cleanly on North passes and lock until South flips them OFF—perfect for brushless motors!', 'Only detects iron', 'Needs light'], 0, 'BLDC e-bikes & drone motors use 3 bipolar Hall sensors 120° apart!'),
      Q('Closing your laptop lid puts the screen smoothly to sleep via…', ['A tiny invisible magnet inside the top screen bezel triggering a Hall switch hidden under the palm rest!', 'Camera light sensor', 'Hinge pressure'], 0, 'Wave a weak fridge magnet along your laptop palm rest and watch the hinge trick trigger!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'spin',
      angleRad: 0.3,
      radiusPct: 0.72,
      speedScale: 0.6 + s.rpm / 1600,
      emoji: '🧲',
      centerLabel: `${c.pulseHz} Hz`,
      col: c.crisp ? '#059669' : '#d97706',
      step1: `${s.poles} Poles @ ${s.rpm}`,
      step2: `${c.pulseHz} Hz Hall ✓`,
      banner: 'Contactless Lorentz-force Hall chips count spinning magnet passes cleanly for millions of friction-free hours!',
    }),
  }),
  makeExpLab({
    id: 'elec_watchdog_brownout',
    topic: 'Electronics & Microcontrollers',
    lvl: 'Intermediate',
    name: 'Brownout reset detector saving corrupt EEPROM',
    blurb: 'As dying AA batteries sag through eerie 2.1 V limbo, scrambled CPUs accidentally overwrite saved memory garbage! Enable Brownout Detectors (BOD) to freeze resets safely!',
    btn: 'Sag dying battery',
    vars: [['battV', 'Sagging battery pack voltage', 1.6, 3.6, 0.2, 2.2, 'V'], ['bodV', 'Hardware Brownout cutoff BOD', 1.5, 2.9, 0.2, 2.7, 'V']],
    calc: (s) => {
      const inLimbo = s.battV < 2.5 && s.battV > s.bodV;
      const cleanSleep = s.battV <= s.bodV;
      return { inLimbo, cleanSleep, safe: !inLimbo };
    },
    formula: (s, c) => `Battery ${f(s.battV, 1)}V vs BOD ${f(s.bodV, 1)}V → ${c.inLimbo ? 'CORRUPT ZOMBIE WRITES!' : c.cleanSleep ? 'Clean BOD Reset ✓' : 'Normal 3V Run ✓'}`,
    main: (c) => ['Memory safety state', c.safe ? 100 : 0, '%'],
    read: (c) => [
      ['Silicon safety status', c.inLimbo ? 'ZOMBIE CORRUPTION! ⚠' : c.cleanSleep ? 'Clean Reset Protected ✓' : 'Normal Full Run ✓'],
      ['Saved Flash/EEPROM integrity', c.safe ? '100% Intact ✓' : 'GARBAGE SCRAMBLED!'],
    ],
    idea: (_s, c) =>
      `A chip rated for 2.6+ V doesn’t simply turn cleanly OFF at 2.1 V—some logic gates fail BEFORE others, turning CPUs into delirious zombies randomly jumping straight into memory-erase functions! Brownout Reset freezes chips safely BEFORE danger!`,
    goal: G(
      'Protect saved black-box flight settings cleanly through a brutal 2.0 V battery sag using a crisp 2.7 V Brownout Detector!',
      ['Drop battery pack down to 2.0 V AND arm Brownout Detector BOD ≥ 2.7 V.', 'Press Sag dying battery.'],
      ['At 2.0 V, setting BOD ≥ 2.7 V pulls hardware Reset cleanly BEFORE zombie logic starts!'],
      (s, c) => s.battV <= 2.0 && c.cleanSleep && c.safe,
      (s, c) => s.battV > 2.0 ? 'Sag battery down to ≤ 2.0 V to test crash!' : 'ZOMBIE FLASH CORRUPTION! Raise BOD fuse ≥ 2.7 V!'
    ),
    predict: Q('Why do microcontrollers disable EEPROM memory writes first inside silicon hardware whenever Vcc dips below the Brownout threshold?', ['Low voltage causes flash charge pumps to half-erase cells permanently—hardware BOD locks the CPU into Reset cleanly first!', 'EEPROM runs hotter', 'Batteries bounce back'], 0, 'Every reliable spacecraft, pacemaker, and car ECU arms strict Brownout Reset fuses!'),
    quiz: [
      Q('Wait—why might a coin-cell 3 V remote-control sensor set BOD LOWER at 1.8 V instead of 2.9 V?', ['A tight 2.9 V BOD cutoff throws away 80% of usable CR2032 battery life as voltage glides smoothly from 3.0 → 2.0 V!', '1.8 V runs faster', 'Coin cells recharge'], 0, 'Pick low-voltage 1.8 V MCUs + match BOD slightly above minimum safe clock voltage!'),
      Q('Two complementary hardware guardians keep remote Mars rovers alive through radiation & low batteries:', ['Brownout Detector (guards low voltage!) + Watchdog Timer (reboots frozen software loops!)', 'Two big fuses', 'Extra antennas'], 0, 'Hardware reset circuits guarantee autonomous embedded survival!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Battery V', value: s.battV, max: 3.8, text: `${f(s.battV, 1)} V`, col: c.safe ? '#059669' : '#dc2626' },
        { label: 'BOD Guard', value: s.bodV, max: 3.8, text: `${f(s.bodV, 1)} V`, col: '#0284c7' },
      ],
      dialPct: s.battV / 3.8,
      dialTitle: 'Rail V',
      dialText: `${f(s.battV, 1)}V`,
      step1: `Batt ${f(s.battV, 1)} V`,
      step2: c.safe ? 'EEPROM Intact ✓' : 'Zombie Write!',
      banner: 'Hardware Brownout Detectors pull clean processor Resets BEFORE sagging batteries scramble saved Flash memory!',
    }),
  }),
];
