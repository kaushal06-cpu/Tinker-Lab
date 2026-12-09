import type { SimDef } from '../types/sim';
import { f, fm, makeExpLab } from './expLabFactory';
import { G, Q } from '../utils/simLogic';

export const SIMS_EXPAND_4: SimDef[] = [
  // ===== Technology (+11 -> 20) =====
  makeExpLab({
    id: 'oled_vs_lcd_power',
    topic: 'Technology',
    lvl: 'Beginner',
    name: 'OLED dark-mode pixel battery savings',
    blurb: 'Watch each organic LED pixel switch OFF cleanly for pure black pixels vs always-on LCD backlights!',
    btn: 'Render display frame',
    vars: [
      ['darkPct', 'Black pixel share (Dark mode %)', 0, 100, 10, 75, '%'],
      ['oled', 'Screen type (0=LCD Backlight, 1=OLED)', 0, 1, 1, 1, ''],
    ],
    calc: (s) => {
      const watts = s.oled ? 0.35 + (1 - s.darkPct / 100) * 1.45 : 1.75;
      const savePct = ((1.75 - watts) / 1.75) * 100;
      return { watts, savePct };
    },
    formula: (s, c) => `${s.oled ? 'OLED' : 'LCD'} @ ${s.darkPct}% black → ${f(c.watts, 2)} W (${f(c.savePct, 0)}% saved!)`,
    main: (c) => ['Screen power', c.watts, 'W'],
    read: (c) => [
      ['Display draw', `${f(c.watts, 2)} Watts`],
      ['Battery savings', `${f(c.savePct, 0)}% vs bright LCD`],
    ],
    idea: (_s, c) =>
      `LCD phones shine one big white backlight behind shutters even when displaying midnight black! OLED pixels emit individual light—turning black sections 100% off to save ${f(c.savePct, 0)}% screen power!`,
    goal: G(
      'Slash smartphone screen power below 0.65 W using OLED Dark Mode.',
      ['Pick OLED display (1).', 'Switch to deep Dark Mode (≥ 80% black pixels).', 'Press Render display frame.'],
      ['OLED + 80% black drops power to 0.64 W!'],
      (s, c) => s.oled === 1 && c.watts <= 0.65,
      (_s, c) => `Draw is ${f(c.watts, 2)} W. Enable OLED and ≥ 80% Dark Mode!`
    ),
    predict: Q('Why does switching to pure black Dark Mode stretch battery life noticeably on OLED phones but barely on older LCD laptops?', ['Each OLED pixel switches OFF completely for black, whereas an LCD backlight shines constantly behind black liquid-crystal shutters', 'OLED screens weigh less', 'LCD loses Wi-Fi'], 0, 'Self-emissive OLED saves watts per dark pixel!'),
    quiz: [
      Q('Besides battery life on dark backgrounds, self-emissive OLEDs deliver…', ['Infinite contrast ratio (true pitch-black pixels with zero gray glow)', '10× heavier glass', 'No blue colors'], 0, 'Zero backlight bleed makes stars in space look razor crisp.'),
      Q('LCD displays rotate liquid crystals between polarizers mainly to…', ['Block or pass white backlight per subpixel', 'Generate radio waves', 'Charge batteries'], 0, 'Backlight stays active continuously!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'LCD Constant', value: 1.75, max: 2.0, text: '1.75 W' },
        { label: 'Your Display', value: c.watts, max: 2.0, text: `${f(c.watts, 2)} W`, col: c.watts <= 0.7 ? '#059669' : '#2563eb' },
      ],
      dialPct: Math.max(0.05, c.savePct / 100),
      dialTitle: 'POWER SAVED',
      dialText: `${f(c.savePct, 0)}%`,
      step1: `${s.oled ? 'OLED Self-Lit' : 'LCD Backlit'} · ${s.darkPct}% Dark`,
      step2: `${f(c.watts, 2)} W Draw`,
      banner: 'OLED turns black pixels completely off → true black contrast + longer battery!',
    }),
  }),
  makeExpLab({
    id: '5g_shannon_capacity',
    topic: 'Technology',
    lvl: 'Intermediate',
    name: 'Shannon Wi-Fi / 5G channel capacity limit',
    blurb: 'Test how radio spectrum bandwidth and signal-to-noise ratio (SNR) set nature’s unbreakable Mbps speed ceiling!',
    btn: 'Transmit wireless data',
    vars: [
      ['bwMhz', 'Channel bandwidth B', 10, 160, 10, 40, 'MHz'],
      ['snrDb', 'Signal-to-Noise SNR', 5, 35, 3, 20, 'dB'],
    ],
    calc: (s) => {
      const snrLin = Math.pow(10, s.snrDb / 10);
      const mbps = s.bwMhz * Math.log2(1 + snrLin);
      return { mbps };
    },
    formula: (s, c) => `Shannon Max = ${s.bwMhz} MHz × log₂(1 + SNR) = ${fm(c.mbps)} Mbps`,
    main: (c) => ['Max speed C', c.mbps, 'Mbps'],
    read: (c) => [
      ['Theoretical ceiling', `${fm(c.mbps)} Mbps`],
      ['Speed tier', c.mbps >= 1000 ? 'Gigabit Fiber/5G ✓' : 'Standard Broadband'],
    ],
    idea: (_s, c) =>
      `Claude Shannon proved radio speed equals Bandwidth × log₂(1 + Signal/Noise) (${fm(c.mbps)} Mbps)—which is why 5G & Wi-Fi 6 use wide 160 MHz lanes AND clean high-SNR beamforming!`,
    goal: G(
      'Break 1,000 Mbps (1 Gigabit!) wireless ceiling without overflowing 120 MHz bandwidth.',
      ['Keep bandwidth ≤ 120 MHz.', 'Raise SNR cleanly via clear line-of-sight.', 'Press Transmit wireless data.'],
      ['120 MHz at 26 dB SNR hits 1,038 Mbps!'],
      (s, c) => s.bwMhz <= 120 && c.mbps >= 1000,
      (_s, c) => `Max = ${fm(c.mbps)} Mbps. Stay ≤120 MHz and push SNR ≥ 26 dB!`
    ),
    predict: Q('Why do engineers chase huge 5 GHz and 6 GHz bands for fast Wi-Fi instead of crowded 900 MHz?', ['Higher spectrum bands offer wide empty MHz bandwidth channels directly multiplying Shannon speed', '900 MHz uses electricity', 'Higher bands pass through oceans'], 0, 'Bandwidth B multiplies capacity linearly, while power helps only logarithmically!'),
    quiz: [
      Q('Doubling channel bandwidth MHz (at equal SNR) multiplies maximum data rate by…', ['2× cleanly', '√2×', '0×'], 0, 'Linear B factor in C = B log₂(1+SNR)!'),
      Q('Who proved in 1948 that error-free data transmission works right up to capacity C?', ['Claude Shannon', 'Alan Turing', 'Thomas Edison'], 0, 'Father of Information Theory!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: `${s.bwMhz} MHz`,
      loadLbl: `${fm(c.mbps)} Mbps`,
      flowSpeed: 0.14 + Math.min(0.4, c.mbps / 3500),
      dotCount: Math.min(20, Math.max(6, Math.round(s.bwMhz / 10))),
      gaugePct: Math.min(1, c.mbps / 1500),
      step1: `B=${s.bwMhz} MHz · SNR=${s.snrDb} dB`,
      step2: `${fm(c.mbps)} Mbps Limit`,
      banner: 'Wider MHz lanes + low static noise unlock Gigabit wireless speeds!',
    }),
  }),
  makeExpLab({
    id: 'lidar_tof_depth',
    topic: 'Technology',
    lvl: 'Beginner',
    name: 'Autonomous car LiDAR nanosecond ranging',
    blurb: 'Clock reflected infrared laser pulses down to nanoseconds—map obstacles 3D at 300,000 km/s!',
    btn: 'Fire laser pulse',
    vars: [['distM', 'Obstacle distance d', 5, 150, 5, 45, 'm']],
    calc: (s) => {
      const ns = ((2 * s.distM) / 3e8) * 1e9;
      return { ns };
    },
    formula: (s, c) => `Target ${s.distM} m → Light round-trip time = ${f(c.ns, 1)} nanoseconds!`,
    main: (c) => ['Echo flight time', c.ns, 'ns'],
    read: (c) => [
      ['Laser round-trip', `${f(c.ns, 1)} ns`],
      ['Distance scale', '1 ns ≈ 15 cm range'],
    ],
    idea: (s, c) =>
      `Light flies 30 cm every single nanosecond! Timing the ${f(c.ns, 1)} ns round-trip echo pinpoints a pedestrian ${s.distM} m ahead in real time regardless of dark foggy nights!`,
    goal: G(
      'Time an exact 600 ns round-trip highway laser return to detect a car ahead.',
      ['Move target car to matching range.', 'Press Fire laser pulse.'],
      ['30 cm/ns round-trip → 15 cm/ns range → 600 ns = 90 m!'],
      (_s, c) => Math.abs(c.ns - 600) <= 20,
      (_s, c) => `Time=${f(c.ns, 1)} ns. Target 600 ns (~90 m distance)!`
    ),
    predict: Q('Because light travels 0.30 meters per nanosecond, a round-trip laser echo delayed by 100 ns means an obstacle sits at…', ['15 meters away (half of 30 m total round trip)', '30 meters', '100 meters'], 0, 'Distance = ½ × c × t_roundtrip!'),
    quiz: [
      Q('How do smartphone FaceID and modern iPad Pro room scanners build depth maps?', ['Time-of-Flight / structured infrared light arrays', 'Sonar ultrasound', 'Magnetic fields'], 0, 'Invisible infrared dots measure depth safely in dark rooms.'),
      Q('Why do spinning roof LiDARs complement cameras on self-driving vehicles?', ['LiDAR directly measures exact 3D distance day or night without guessing depth from flat photos', 'Cameras fail in daylight', 'LiDAR uses zero optics'], 0, 'Sensor fusion pairs LiDAR precision + camera color classification.'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 8,
      outDeg: 8,
      transmitPct: 85,
      mediumLbl: `Car @ ${s.distM} m`,
      step1: `Range: ${s.distM} m`,
      step2: `${f(c.ns, 1)} ns echo`,
      banner: 'Clocking light pulses to nanoseconds lets cars see exact 3D highway distance!',
    }),
  }),
  makeExpLab({
    id: 'lithography_nm_chips',
    topic: 'Technology',
    lvl: 'Intermediate',
    name: 'Moore’s Law & microchip nm scaling',
    blurb: 'Shrink transistor feature width from 1000 nm down to 3 nm EUV—watch billions of switches pack onto one fingernail chip!',
    btn: 'Etch silicon wafer',
    vars: [['nodeNm', 'Transistor node size', 3, 180, 3, 28, 'nm']],
    calc: (s) => {
      // Density scales ~ inversely with node^2
      const mPerMm2 = Math.min(320, 18000 / (s.nodeNm * s.nodeNm));
      const bilChip = mPerMm2 * 0.1;
      return { mPerMm2, bilChip };
    },
    formula: (s, c) => `${s.nodeNm} nm Process → ${f(c.mPerMm2, 1)} Million transistors/mm² (~${f(c.bilChip, 1)}B per chip!)`,
    main: (c) => ['Chip density', c.mPerMm2, 'M/mm²'],
    read: (c) => [
      ['Transistors / mm²', `${f(c.mPerMm2, 1)} Million`],
      ['100 mm² SoC count', `${f(c.bilChip, 1)} Billion`],
    ],
    idea: (s, c) =>
      `Halving chip transistor width packs 4× more switches per mm² (2D area!). Shrinking to ${s.nodeNm} nm crams ${f(c.mPerMm2, 1)}M transistors into 1 mm²—powering phone AI cleanly in your pocket!`,
    goal: G(
      'Cross 200 Million transistors/mm² on cutting-edge smartphone EUV silicon.',
      ['Shrink transistor feature size below 10 nm.', 'Press Etch silicon wafer.'],
      ['Set node size ≤ 9 nm!'],
      (_s, c) => c.mPerMm2 >= 200,
      (_s, c) => `Density=${f(c.mPerMm2, 1)}M/mm². Shrink node ≤ 9 nm!`
    ),
    predict: Q('Cutting transistor feature length in half (2× smaller) multiplies transistors per area roughly…', ['4× (Area scales as 1/length²)', '2×', 'Half'], 0, '2D chip scaling squares each linear shrink!'),
    quiz: [
      Q('How do fabs carve billion-transistor 3 nm features cleanly?', ['Extreme Ultraviolet (13.5 nm) light masks etched onto pure crystalline silicon wafers', 'Tiny drills', 'Hand-soldering wires'], 0, 'EUV photolithography prints microscopic circuits simultaneously across whole wafers!'),
      Q('What atomic barrier finally slows infinite Moore’s Law shrinking below ~1–2 nm?', ['Electrons quantum-tunnel straight through ultra-thin gates ~5 silicon atoms thick', 'Silicon runs out', 'Monitors break'], 0, 'Chips now stack 3D FinFET/GAA layers vertically too!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 3,
      xMax: 180,
      yMin: 0,
      yMax: 330,
      xLabel: 'Process Feature Width (nm)',
      yLabel: 'Million Transistors / mm²',
      fn: (n) => Math.min(320, 18000 / (n * n)),
      curX: s.nodeNm,
      curLabel: `${s.nodeNm}nm: ${f(c.mPerMm2, 0)}M`,
      targetY: 200,
      targetLabel: 'Modern EUV Tier',
      step1: `${s.nodeNm} nm Lithography`,
      step2: `${f(c.bilChip, 1)} Billion/Chip`,
      banner: '2× narrower transistors pack 4× denser electronics per square millimeter!',
    }),
  }),
  makeExpLab({
    id: 'video_bitrate_codec',
    topic: 'Technology',
    lvl: 'Beginner',
    name: '4K video compression & frame prediction',
    blurb: 'See why streaming uncompressed 4K burns 12,000 Mbps while H.265 Inter-frame compression fits inside 25 Mbps!',
    btn: 'Stream 4K video',
    vars: [
      ['res', 'Resolution (1=720p, 2=1080p, 4=4K UHD)', 1, 4, 1, 4, 'K'],
      ['motion', 'Scene action motion %', 10, 100, 10, 40, '%'],
    ],
    calc: (s) => {
      const rawMbps = s.res === 1 ? 1300 : s.res === 2 ? 3000 : 12000;
      const compMbps = (rawMbps / 500) * (0.5 + s.motion / 100);
      return { rawMbps, compMbps, ratio: rawMbps / compMbps };
    },
    formula: (_s, c) => `Raw ${fm(c.rawMbps)} Mbps → Codec Stream ${f(c.compMbps, 1)} Mbps (${fm(c.ratio)}:1 shrink!)`,
    main: (c) => ['Stream bitrate', c.compMbps, 'Mbps'],
    read: (c) => [
      ['Compressed stream', `${f(c.compMbps, 1)} Mbps`],
      ['Uncompressed HDMI rate', `${fm(c.rawMbps)} Mbps`],
    ],
    idea: (_s, c) =>
      `Calm blue skies and furniture stay almost unchanged between 60 fps frames! By storing only motion blocks instead of whole frames, codecs shrink ${fm(c.rawMbps)} Mbps raw pixels ${fm(c.ratio)}× down to ${f(c.compMbps, 1)} Mbps!`,
    goal: G(
      'Stream sharp 4K video calmly under 18 Mbps on a rural connection by encoding low-motion talking-head scenes.',
      ['Select 4K resolution (4).', 'Keep scene motion calm (≤ 20%).', 'Press Stream 4K video.'],
      ['4K at 20% motion drops cleanly to 16.8 Mbps!'],
      (s, c) => s.res === 4 && c.compMbps <= 18,
      (_s, c) => `Stream=${f(c.compMbps, 1)} Mbps. Pick 4K (4) with calm ≤20% motion!`
    ),
    predict: Q('Why do streaming sports/confetti scenes turn pixelated more easily than calm news anchors at equal Mbps?', ['Exploding confetti ruins temporal prediction across frames, demanding way more bits', 'Blue light compresses slower', 'Sports cameras lack pixels'], 0, 'Every pixel changes every 1/60s!'),
    quiz: [
      Q('An "I-frame" (Keyframe) stores a whole image, while "P/B-frames" store…', ['Only visual changes & motion vectors relative to nearby frames', 'Soundtracks', 'Subtitles'], 0, 'Inter-frame prediction eliminates 99% frame repetition!'),
      Q('Why does 4K (3840×2160) carry 4× as many raw pixels as 1080p (1920×1080)?', ['Both width AND height double (2 × 2 = 4× pixel area)', 'It uses 4 colors', 'Frames double'], 0, '2× width × 2× height = 4× pixels.'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: `Raw ${fm(c.rawMbps)}M`,
      loadLbl: `Stream ${f(c.compMbps, 1)}M`,
      flowSpeed: 0.1 + (s.motion / 100) * 0.25,
      dotCount: 12,
      gaugePct: Math.min(1, c.compMbps / 40),
      step1: `${s.res === 4 ? '4K' : s.res === 2 ? '1080p' : '720p'} · ${s.motion}% Motion`,
      step2: `${fm(c.ratio)}:1 Codec`,
      banner: 'Codecs transmit ONLY pixel motion differences between frames → 500:1 savings!',
    }),
  }),
  makeExpLab({
    id: 'tcp_congestion_win',
    topic: 'Technology',
    lvl: 'Intermediate',
    name: 'TCP internet congestion & packet window',
    blurb: 'Watch internet servers ramp up upload speed smoothly until a dropped packet triggers TCP slow-down fairness!',
    btn: 'Send internet packets',
    vars: [['rttMs', 'Network ping RTT', 10, 200, 10, 40, 'ms']],
    calc: (s) => {
      // Bandwidth-delay / TCP window 64 KB -> Throughput = (WindowBits / RTT)
      const mbps = (64 * 8 * 1024) / (s.rttMs * 1000);
      return { mbps };
    },
    formula: (s, c) => `64 KB TCP Window @ ${s.rttMs} ms Ping → Max Speed = ${f(c.mbps, 1)} Mbps`,
    main: (c) => ['Effective speed', c.mbps, 'Mbps'],
    read: (c) => [
      ['Single-stream throughput', `${f(c.mbps, 1)} Mbps`],
      ['Ping responsiveness', c.mbps >= 20 ? 'Ultra-snappy ✓' : 'Latency-limited'],
    ],
    idea: (s, c) =>
      `Even on a 10-Gbps wire, high ${s.rttMs} ms ping forces servers to pause waiting for ACKs every window—capping single-stream download near ${f(c.mbps, 1)} Mbps unless TCP scales its window!`,
    goal: G(
      'Achieve at least 26.0 Mbps single-stream TCP speed by keeping server ping low.',
      ['Pick a nearby CDN server to cut round-trip ping time.', 'Press Send internet packets.'],
      ['Ping ≤ 20 ms hits 26.2 Mbps!'],
      (_s, c) => c.mbps >= 26,
      (_s, c) => `Speed=${f(c.mbps, 1)} Mbps. Reduce ping ≤ 20 ms!`
    ),
    predict: Q('Why do Content Delivery Networks (CDNs) mirror Netflix/YouTube servers inside your city instead of 10,000 km away?', ['Shorter distance slashes round-trip ping RTT so TCP windows fill far faster with zero buffering', 'Cables stretch', 'Local servers make files smaller'], 0, 'Distance sets speed-of-light RTT latency!'),
    quiz: [
      Q('When TCP detects a dropped packet during download, it treats it as congestion and…', ['Cuts its sending window rate safely to stop router overload', 'Doubles speed', 'Reboots Wi-Fi'], 0, 'Additive Increase, Multiplicative Decrease (AIMD) prevents internet meltdown!'),
      Q('Which transport protocol skips handshake retries for split-second live video/gaming latency?', ['UDP', 'SMTP', 'FTP'], 0, 'Better to skip one tiny glitched frame than freeze the whole live call!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: `Ping ${s.rttMs} ms`,
      loadLbl: `${f(c.mbps, 1)} Mbps`,
      flowSpeed: Math.min(0.4, 10 / Math.max(10, s.rttMs)),
      gaugePct: Math.min(1, c.mbps / 52),
      step1: `Latency RTT: ${s.rttMs} ms`,
      step2: `${f(c.mbps, 1)} Mbps`,
      banner: 'Lower ping latency lets servers keep data flowing continuously without ACK stalls!',
    }),
  }),
  makeExpLab({
    id: 'gps_4sat_trilateration',
    topic: 'Technology',
    lvl: 'Intermediate',
    name: 'GPS satellite atomic-clock trilateration',
    blurb: 'See why measuring radio speed-of-light timing error of 1 microsecond shifts your phone’s GPS map pin 300 meters off!',
    btn: 'Lock GPS signal',
    vars: [['clkErrNs', 'Uncorrected clock error', 0, 500, 25, 100, 'ns']],
    calc: (s) => {
      const posErrM = (s.clkErrNs * 1e-9) * 3e8;
      return { posErrM };
    },
    formula: (s, c) => `${s.clkErrNs} ns clock error × c = ${f(c.posErrM, 1)} meters GPS map drift!`,
    main: (c) => ['GPS error radius', c.posErrM, 'm'],
    read: (c) => [
      ['Map pin accuracy', `±${f(c.posErrM, 1)} meters`],
      ['Navigation status', c.posErrM <= 10 ? 'Lane-accurate ✓' : 'Wrong street drift!'],
    ],
    idea: (_s, c) =>
      `GPS satellites broadcast atomic timestamps at 300,000 km/s—each tiny 10 ns tick equals 3 meters of distance! Locking onto a 4th satellite lets your phone cancel clock drift cleanly down to ±${f(c.posErrM, 1)} m.`,
    goal: G(
      'Achieve pinpoint ±8 meter lane-level GPS navigation accuracy.',
      ['Slash clock sync error below 26 ns using 4-satellite timing lock.', 'Press Lock GPS signal.'],
      ['Clock error ≤ 25 ns keeps drift ≤ 7.5 m!'],
      (_s, c) => c.posErrM <= 8,
      (_s, c) => `Pin error = ±${f(c.posErrM, 1)} m. Trim clock error ≤ 25 ns!`
    ),
    predict: Q('Why does your phone need AT LEAST 4 GPS satellites (not 3) to pinpoint 3D position + altitude?', ['Solving X, Y, Z AND calibrating out your cheap quartz phone clock offset takes 4 equations', 'One is always broken', 'Space is 4D'], 0, '4 unknowns (x, y, z, Δt) demand 4 satellites!'),
    quiz: [
      Q('How fast would GPS drift EVERY DAY if engineers ignored Einstein’s Relativity shifts on satellite atomic clocks?', ['~11 KILOMETERS per day!', '1 millimeter', 'Zero'], 0, 'Special + General Relativity combine to +38 microseconds/day (~11 km)!'),
      Q('100 nanoseconds of uncalibrated time delay in radio ranging equals…', ['~30 meters location error', '30 kilometers', '0.1 mm'], 0, 'c = 0.30 m/ns!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'orbit',
      angleRad: 0.5,
      radiusPct: Math.max(0.2, 1 - c.posErrM / 180),
      speedScale: 1.1,
      emoji: '🛰️',
      centerLabel: `Error ±${f(c.posErrM, 1)} m`,
      step1: `Sync Drift: ${s.clkErrNs} ns`,
      step2: `Accuracy ±${f(c.posErrM, 1)} m`,
      banner: 'Light flies 30 cm per nanosecond — atomic precision puts you in the exact road lane!',
    }),
  }),
  makeExpLab({
    id: 'solar_mppt_power',
    topic: 'Technology',
    lvl: 'Intermediate',
    name: 'Solar charger MPPT power tracking',
    blurb: 'Match DC converter voltage onto a solar cell’s power knee—squeeze max watts instead of wasting roof sunshine!',
    btn: 'Track solar knee',
    vars: [['vLoad', 'Converter voltage pull', 2, 22, 1, 12, 'V']],
    calc: (s) => {
      // 21V open-circuit cell peaking cleanly around 17V
      const iMax = 6.0;
      const iCell = s.vLoad >= 21.5 ? 0 : iMax * (1 - Math.exp((s.vLoad - 21.5) / 2.6));
      const watts = s.vLoad * Math.max(0, iCell);
      return { watts, iCell };
    },
    formula: (s, c) => `Pulling ${s.vLoad} V @ ${f(c.iCell, 2)} A = ${f(c.watts, 1)} Watts solar harvest`,
    main: (c) => ['Harvested power', c.watts, 'W'],
    read: (c) => [
      ['Panel current', `${f(c.iCell, 2)} A`],
      ['Output watts', `${f(c.watts, 1)} W`],
    ],
    idea: (_s, c) =>
      `Pulling voltage too close to 0 V drops watts (0×6A = 0W); letting voltage hit open-circuit 21V stalls current (21V×0A = 0W)! MPPT chargers hunt the 17 V knee delivering ${f(c.watts, 1)} W peak!`,
    goal: G(
      'Lock the MPPT tracker onto peak power delivering ≥ 82.0 Watts.',
      ['Sweep converter voltage past 12 V toward the ~17 V power knee.', 'Watch watts climb then fall past 18 V.', 'Press Track solar knee.'],
      ['Try 16 V or 17 V → ~83–84 Watts peak!'],
      (_s, c) => c.watts >= 82,
      (_s, c) => `Harvesting ${f(c.watts, 1)} W. Hunt around 16–18 V for peak >82 W!`
    ),
    predict: Q('What happens if you connect a 21 V solar panel straight onto a drained 12 V car battery without an MPPT tracker?', ['The battery clamps panel voltage down to 12 V, leaving ~30% of free sunshine watts stranded', 'Watts double', 'Sunlight reflects'], 0, 'A DC-DC MPPT lets panels run at optimal 17 V while feeding 12 V batteries!'),
    quiz: [
      Q('MPPT stands for…', ['Maximum Power Point Tracking', 'Mega Pixel Photo Transfer', 'Magnetic Pulse Power'], 0, 'Continuously tracks V × I peak as clouds pass!'),
      Q('At Open-Circuit Voltage (Voc = 21 V) with zero current flowing, panel wattage equals…', ['Zero watts', 'Maximum watts', '21 watts'], 0, 'P = V × 0 = 0!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 2,
      xMax: 22,
      yMin: 0,
      yMax: 95,
      xLabel: 'Solar Operating Voltage (V)',
      yLabel: 'Harvested Watts (W)',
      fn: (v) => v * Math.max(0, 6.0 * (1 - Math.exp((v - 21.5) / 2.6))),
      curX: s.vLoad,
      curLabel: `${s.vLoad}V: ${f(c.watts, 0)}W`,
      targetY: 82,
      targetLabel: 'MPPT Peak Zone',
      step1: `${s.vLoad} V × ${f(c.iCell, 1)} A`,
      step2: `${f(c.watts, 1)} W`,
      banner: 'Smart MPPT converters hold solar panels right on the ~17 V peak-wattage knee!',
    }),
  }),
  makeExpLab({
    id: 'qr_reed_solomon',
    topic: 'Technology',
    lvl: 'Intermediate',
    name: 'QR code Reed-Solomon damage healing',
    blurb: 'Scratch or spill coffee over a QR code—watch error-correction parity squares reconstruct lost links cleanly!',
    btn: 'Scan damaged QR',
    vars: [
      ['dmg', 'Scratched damage %', 0, 35, 5, 15, '%'],
      ['ecc', 'QR recovery level (7=L, 15=M, 30=H)', 7, 30, 8, 15, '%'],
    ],
    calc: (s) => {
      const readsClean = s.dmg <= s.ecc;
      const intactPct = 100 - s.dmg;
      return { readsClean, intactPct };
    },
    formula: (s, c) => `${s.dmg}% Torn vs ${s.ecc}% Parity Budget → ${c.readsClean ? 'DECODED INSTANTLY ✓' : 'SCAN FAILED ✕'}`,
    main: (c) => ['Scan success', c.readsClean ? 1 : 0, 'ok'],
    read: (c) => [
      ['Code surviving', `${c.intactPct}%`],
      ['Camera decode', c.readsClean ? 'Error-free restore ✓' : 'Exceeded parity budget'],
    ],
    idea: (_s, c) =>
      `Even when coffee hides logos right over the middle of a QR square, Reed-Solomon polynomial algebra recovers 100% of lost bytes (${c.readsClean ? 'Decoded!' : 'Need higher ECC!'}).`,
    goal: G(
      'Survive heavy 25% coffee-spill damage and still scan cleanly!',
      ['Keep damage at 25%.', 'Switch QR error-correction parity budget to High (30%).', 'Press Scan damaged QR.'],
      ['Try ECC ≈ 30% (drag slider right)!'],
      (s, c) => s.dmg >= 25 && c.readsClean,
      (s, c) => `${s.dmg}% damage vs ${s.ecc}% ECC. Keep ≥25% damage and crank ECC ≥ 30%!`
    ),
    predict: Q('How can restaurant menus stick giant brand logos dead-center INSIDE a QR code and still scan cleanly?', ['High Reed-Solomon Level-H treats the centered logo like erasable missing squares and reconstructs the text mathematically', 'Logos transmit Wi-Fi', 'Cameras guess websites'], 0, 'Up to 30% surface coverage can be intentionally replaced with art!'),
    quiz: [
      Q('What do the 3 chunky bullseye squares in corners of every QR code do?', ['Orient rotation, tilt angle, and size for instant camera alignment', 'Store extra colors', 'Act as barcodes'], 0, 'Finder patterns let you scan upside-down in milliseconds!'),
      Q('Voyager deep-space probes and Blu-ray discs also defeat cosmic-ray static & scratches using…', ['Reed-Solomon error correction codes', 'Waterproofing', 'Faster lasers'], 0, 'Same mathematical polynomial check codes!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Scratch Loss %', value: s.dmg, max: 35, text: `${s.dmg}%`, col: '#dc2626' },
        { label: 'ECC Recovery %', value: s.ecc, max: 35, text: `${s.ecc}%`, col: '#059669' },
      ],
      dialPct: c.intactPct / 100,
      dialTitle: c.readsClean ? 'DECODED ✓' : 'BROKEN ✕',
      dialText: `${c.intactPct}%`,
      step1: `Lost ${s.dmg}% vs ECC ${s.ecc}%`,
      step2: c.readsClean ? 'Healed 100% ✓' : 'Scan Error ✕',
      banner: 'Reed-Solomon math reconstructs damaged squares cleanly up to your ECC budget!',
    }),
  }),
  makeExpLab({
    id: 'gyro_imu_drift',
    topic: 'Technology',
    lvl: 'Intermediate',
    name: 'Smartphone MEMS gyroscope & sensor fusion',
    blurb: 'Measure why tiny gyroscope drift ruins VR headset aim unless fused smoothly with compass/gravity accelerometers!',
    btn: 'Track VR headset',
    vars: [['fuse', 'Compass/Accel fusion (0=Raw Gyro, 1=Fused)', 0, 1, 1, 1, '']],
    calc: (s) => {
      const drift10Min = s.fuse ? 0.3 : 18.0;
      return { drift10Min };
    },
    formula: (s, c) => `${s.fuse ? 'Sensor Fusion ✓' : 'Raw Gyro Only'} → 10-min Aim Drift = ${f(c.drift10Min, 1)}°`,
    main: (c) => ['Heading drift', c.drift10Min, '°'],
    read: (c) => [
      ['10-min yaw drift', `${f(c.drift10Min, 1)}°`],
      ['VR tracking', c.drift10Min < 1 ? 'Rock-solid locked ✓' : 'View slowly spinning!'],
    ],
    idea: (_s, c) =>
      `Microscopic silicon MEMS gyroscopes measure turn speed fast—but tiny bias errors add up to 18° yaw drift in 10 minutes! Blending compass + gravity fixes drift cleanly down to ${f(c.drift10Min, 1)}°!`,
    goal: G(
      'Eliminate VR motion-sickness drift below 1.0° over a 10-minute session.',
      ['Turn Sensor Fusion ON (1).', 'Press Track VR headset.'],
      ['Set Sensor Fusion = 1!'],
      (_s, c) => c.drift10Min <= 1.0,
      (_s, c) => `Drift is ${f(c.drift10Min, 1)}°. Enable Sensor Fusion (1)!`
    ),
    predict: Q('Why do smartphones pack 3 sensors (Gyro + Accelerometer + Magnetometer) inside one IMU chip?', ['Each fixes the others’ weakness: gyros catch fast spins, accel catches gravity down, compass fixes slow horizontal drift', 'One runs Bluetooth', 'Backup spares'], 0, 'Complementary / Kalman sensor fusion!'),
    quiz: [
      Q('Integrating gyroscope angular velocity (°/s) over time gives…', ['Current turn angle (which drifts slowly without absolute reference)', 'Battery charge', 'Altitude'], 0, 'Small bias errors accumulate steadily over minutes.'),
      Q('Which MEMS physics phenomenon bends microscopic vibrating silicon forks inside phone gyros?', ['Coriolis force on vibrating tiny tines', 'Static friction', 'Boiling air'], 0, 'Vibrating Coriolis MEMS gyros weigh milligrams!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'spin',
      angleRad: 0.5,
      radiusPct: 0.8,
      speedScale: s.fuse ? 0.6 : 2.8,
      emoji: '🥽',
      centerLabel: `${f(c.drift10Min, 1)}° Drift`,
      step1: s.fuse ? '9-Axis Fused ✓' : 'Raw Gyro Drifting',
      step2: `10m Drift: ${f(c.drift10Min, 1)}°`,
      banner: 'Fusing fast gyro spins with steady compass & gravity locks VR aim rock steady!',
    }),
  }),
  makeExpLab({
    id: 'hash_salt_brute',
    topic: 'Technology',
    lvl: 'Intermediate',
    name: 'CPU cores vs GPU parallel password cracking',
    blurb: 'Compare serial 8-core CPUs vs 5,000-core graphics GPUs running hashes—see why long passphrases foil even supercomputers!',
    btn: 'Benchmark crackers',
    vars: [
      ['len', 'Password length', 6, 16, 1, 9, 'chars'],
      ['gpu', 'Hardware (0=8-Core CPU, 1=GPU Rig)', 0, 1, 1, 1, ''],
    ],
    calc: (s) => {
      const rateSec = s.gpu ? 1e10 : 5e7; // 10B/s GPU vs 50M/s CPU
      const combos = Math.pow(62, s.len);
      const secs = combos / rateSec;
      const yrs = secs / 3.15e7;
      return { rateSec, yrs };
    },
    formula: (s, c) => `${s.gpu ? '10B/s GPU Rig' : '50M/s CPU'} vs ${s.len}-char → ${c.yrs < 1 ? `${f(c.yrs * 365, 1)} days` : `${c.yrs.toExponential(1)} years`}`,
    main: (c) => ['Crack time', Math.min(1e9, c.yrs), 'yrs'],
    read: (c) => [
      ['Hardware speed', c.rateSec === 1e10 ? '10 Billion guesses/s' : '50 Million guesses/s'],
      ['Time to brute-force', c.yrs < 0.01 ? `${f(c.yrs * 8760, 1)} hours!` : c.yrs < 1 ? `${f(c.yrs * 365, 0)} days` : `${c.yrs.toExponential(1)} yrs ✓`],
    ],
    idea: (_s, c) =>
      `A 10B-guess/sec GPU melts 6-char passwords in under 6 seconds! Every extra character multiplies possibilities 62×—turning crack time against massive GPU rigs into ${c.yrs < 1 ? `${f(c.yrs * 365, 0)} days` : `${c.yrs.toExponential(1)} yrs`}!`,
    goal: G(
      'Defeat an all-out 10-Billion/sec GPU cluster so brute-forcing exceeds 10,000 years.',
      ['Keep GPU Rig active (1).', 'Lengthen the random passphrase.', 'Press Benchmark crackers.'],
      ['10+ random mixed characters tops 260,000 years against 10B/s GPUs!'],
      (s, c) => s.gpu === 1 && c.yrs >= 10000,
      (s, c) => `At ${s.len} chars against GPU, crack takes ~${c.yrs.toExponential(1)} yrs. Reach ≥ 10,000 yrs!`
    ),
    predict: Q('Why do modern GPUs crack simple hashes 200× faster than fast CPUs?', ['Thousands of tiny parallel ALU cores test millions of password candidates simultaneously', 'GPUs run at 500 GHz', 'GPUs skip hashing'], 0, 'Embarrassingly parallel workload fits GPU shaders perfectly!'),
    quiz: [
      Q('How do secure login systems (bcrypt / Argon2) slow GPU crackers down 1,000,000×?', ['Work-factor iterations + heavy RAM memory requirements per guess', 'Disabling keyboards', 'Using short passwords'], 0, 'Memory-hard slow hashing cripples parallel GPU rigs!'),
      Q('Adding just TWO random mixed characters to an 8-char password multiplies total search work by…', ['~3,844× (62²)', '2×', '100×'], 0, 'Exponential growth crushes brute-force!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Pass Length', value: s.len, max: 16, text: `${s.len} chars` },
        { label: 'Log₁₀ Years', value: Math.max(0, Math.min(12, Math.log10(Math.max(1e-4, c.yrs)) + 4)), max: 12, text: c.yrs >= 1 ? `${c.yrs.toExponential(1)}y` : '<1 yr' },
      ],
      dialPct: Math.min(1, s.len / 12),
      dialTitle: s.gpu ? 'VS GPU RIG' : 'VS CPU',
      dialText: c.yrs >= 10000 ? 'SAFE ✓' : 'WEAK',
      step1: `${s.len} Chars (${s.gpu ? 'GPU' : 'CPU'})`,
      step2: c.yrs >= 1 ? `${c.yrs.toExponential(1)} yrs` : `${f(c.yrs * 365, 1)} days`,
      banner: 'Each extra character multiplies search space ~62×, defeating massive GPU clusters!',
    }),
  }),

  // ===== Geography (+11 -> 20) =====
  makeExpLab({
    id: 'soil_drainage_flood',
    topic: 'Geography',
    lvl: 'Beginner',
    name: 'Flash flood lag time & city concrete',
    blurb: 'Pour storm rain over natural meadows vs concrete downtowns—watch flood crests spike sharper and faster!',
    btn: 'Pour catchment storm',
    vars: [['urban', 'City pavement coverage', 0, 100, 10, 80, '%']],
    calc: (s) => {
      const lagHrs = 5.5 - (s.urban / 100) * 4.2;
      const peakFlow = 40 + s.urban * 1.45;
      return { lagHrs, peakFlow };
    },
    formula: (s, c) => `${s.urban}% Pavement → Flood Crest ${f(c.peakFlow, 0)} m³/s in ONLY ${f(c.lagHrs, 1)} hrs!`,
    main: (c) => ['Peak river flow', c.peakFlow, 'm³/s'],
    read: (c) => [
      ['Storm-to-crest delay', `${f(c.lagHrs, 1)} hours`],
      ['Peak discharge', `${f(c.peakFlow, 0)} m³/s`],
    ],
    idea: (_s, c) =>
      `Grass & woodland soak storm rain slowly (5.5-hr gentle peak). Asphalt gutters dump 100% into rivers simultaneously—spiking crest to ${f(c.peakFlow, 0)} m³/s in just ${f(c.lagHrs, 1)} hrs!`,
    goal: G(
      'Tame a flash flood hydrograph so river crest stays ≤ 75 m³/s AND lag delay exceeds 4.0 hrs.',
      ['Lower city concrete & boost permeable parklands.', 'Press Pour catchment storm.'],
      ['Keep pavement ≤ 20%!'],
      (_s, c) => c.peakFlow <= 75 && c.lagHrs >= 4.0,
      (_s, c) => `Crest=${f(c.peakFlow, 0)} m³/s in ${f(c.lagHrs, 1)}h. Cut pavement ≤ 20%!`
    ),
    predict: Q('Replacing city marshland with asphalt parking lots shifts a storm’s river flood peak…', ['Earlier (shorter lag time) AND higher', 'Later and flatter', 'Eliminates rivers'], 0, 'Flashy urban hydrographs overwhelm storm drains rapidly!'),
    quiz: [
      Q('On a river hydrograph, "lag time" measures the delay between…', ['Peak rainfall and peak river flood height', 'Winter and summer', 'Sunrise and sunset'], 0, 'Shorter lag time gives emergency teams less warning.'),
      Q('How do "Sponge Cities" prevent urban flash floods?', ['Permeable sidewalks, bioswales, and retention parks store rainwater temporarily', 'Steeper concrete chutes', 'More roofs'], 0, 'Slowing infiltration restores natural hydrograph lag!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 0,
      xMax: 10,
      yMin: 0,
      yMax: 200,
      xLabel: 'Hours After Rainstorm Starts',
      yLabel: 'River Flow (m³/s)',
      fn: (t) => 20 + (c.peakFlow - 20) * Math.exp(-Math.pow((t - c.lagHrs) / (1.0 + (100 - s.urban) * 0.015), 2)),
      curX: c.lagHrs,
      curLabel: `Crest ${f(c.peakFlow, 0)} @ ${f(c.lagHrs, 1)}h`,
      targetY: 80,
      targetLabel: 'Safe River Bank',
      step1: `${s.urban}% Impervious Concrete`,
      step2: `Peak ${f(c.peakFlow, 0)} m³/s`,
      banner: 'Asphalt rushes storm runoff immediately; green parks spread floodwater gently!',
    }),
  }),
  makeExpLab({
    id: 'delta_sediment_deposit',
    topic: 'Geography',
    lvl: 'Intermediate',
    name: 'River delta silt deposition & velocity',
    blurb: 'Trace fast mountain rivers hitting flat ocean bays—see why slowing down forces gravel, sand, and mud to drop!',
    btn: 'Flow into sea',
    vars: [['dropMps', 'River speed hitting bay', 0.2, 3.0, 0.2, 0.6, 'm/s']],
    calc: (s) => {
      const depositedPct = Math.min(98, Math.max(10, 100 - s.dropMps * 28));
      const deltaGrowYr = Math.round(depositedPct * 0.8);
      return { depositedPct, deltaGrowYr };
    },
    formula: (s, c) => `Bay speed ${s.dropMps} m/s → ${f(c.depositedPct, 0)}% Silt Dropped (+${c.deltaGrowYr} m/yr delta growth)`,
    main: (c) => ['Silt dropped', c.depositedPct, '%'],
    read: (c) => [
      ['Sediment deposited', `${f(c.depositedPct, 0)}%`],
      ['Delta growth rate', `+${c.deltaGrowYr} m/yr`],
    ],
    idea: (_s, c) =>
      `Moving water carries sediment weight proportional to velocity! As rivers spread into standing seas, speed plunges—dropping heavy pebbles first, sand next, and fine mud (${f(c.depositedPct, 0)}%) into fertile triangular deltas!`,
    goal: G(
      'Deposit at least 88% of fertile alluvial silt to build a thriving river delta.',
      ['Slow river outflow speed sharply as it enters the flat sea bay.', 'Press Flow into sea.'],
      ['Speed ≤ 0.4 m/s drops ≥ 89% sediment!'],
      (_s, c) => c.depositedPct >= 88,
      (_s, c) => `Deposited ${f(c.depositedPct, 0)}%. Slow bay outflow ≤ 0.4 m/s!`
    ),
    predict: Q('When a flooded muddy river enters a calm lake or sea, which sediment drops out FIRST near shore?', ['Heavy gravel & coarse sand (finest clay drifts farthest out)', 'Light clay', 'Dissolved salt'], 0, 'Hjulström curve: larger grains require faster water to stay suspended!'),
    quiz: [
      Q('Why do upstream hydroelectric dams often cause coastal river deltas miles away to slowly shrink?', ['Dams trap river sand & silt behind reservoirs instead of feeding coastal beaches/deltas', 'Dams speed fish', 'Ocean salt melts sand'], 0, 'Sediment starvation accelerates coastal erosion.'),
      Q('Ancient Egyptian & Mesopotamian civilizations grew along river deltas mainly because…', ['Annual flood silt deposited ultra-fertile mineral topsoil naturally', 'Deserts had snow', 'Salt fertilized crops'], 0, 'Alluvial silt renews farmland every flood!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `River Outflow (${s.dropMps} m/s)`,
      midLbl: `Deposited Sand & Silt (${f(c.depositedPct, 0)}%)`,
      botLbl: `New Fertile Delta (+${c.deltaGrowYr} m/yr)`,
      passPct: c.depositedPct / 100,
      step1: `Speed: ${s.dropMps} m/s`,
      step2: `${f(c.depositedPct, 0)}% Settled`,
      banner: 'Sudden deceleration at sea drops suspended sand & clay into fan-shaped deltas!',
    }),
  }),
  makeExpLab({
    id: 'lapse_rate_mountain',
    topic: 'Geography',
    lvl: 'Beginner',
    name: 'Mountain lapse rate & alpine timberline',
    blurb: 'Climb a tropical mountain from warm sea-level beaches into freezing glaciers—air drops ~6.5 °C every kilometer up!',
    btn: 'Climb mountain peak',
    vars: [
      ['altKm', 'Mountain elevation', 0, 6.0, 0.5, 3.0, 'km'],
      ['baseC', 'Valley sea-level temp', 10, 35, 5, 25, '°C'],
    ],
    calc: (s) => {
      const peakC = s.baseC - 6.5 * s.altKm;
      const zone = peakC <= 0 ? 'Permanent Glacier Ice' : peakC <= 10 ? 'Alpine Tundra (No Trees)' : 'Temperate / Tropical Forest';
      return { peakC, zone };
    },
    formula: (s, c) => `${s.baseC}°C valley − (6.5 × ${s.altKm} km) = ${f(c.peakC, 1)}°C (${c.zone})`,
    main: (c) => ['Summit temp', c.peakC, '°C'],
    read: (c) => [
      ['Air temperature', `${f(c.peakC, 1)} °C`],
      ['Biome zone', c.zone],
    ],
    idea: (s, c) =>
      `As air rises up slopes, falling pressure lets parcels expand and cool adiabatically by ~6.5 °C/km—putting snowcaps (${f(c.peakC, 1)} °C at ${s.altKm} km) even right on Africa’s Equator (Kilimanjaro)!`,
    goal: G(
      'Put permanent freezing glacier snow (< 0 °C) atop a hot 30 °C tropical island volcano!',
      ['Set valley sea-level temp to 30 °C.', 'Raise mountain summit high enough to cross 0 °C.', 'Press Climb mountain peak.'],
      ['30 ÷ 6.5 = 4.62 km → Summit ≥ 5.0 km gives −2.5 °C snow!'],
      (s, c) => s.baseC >= 30 && c.peakC < 0,
      (_s, c) => `Summit=${f(c.peakC, 1)}°C. Keep base 30°C & climb ≥ 5.0 km!`
    ),
    predict: Q('Why is mountain summit air WAY colder than valley floors even though the peak sits closer to the Sun?', ['Lower atmospheric pressure expands rising air adiabatically and traps less greenhouse heat', 'Ice reflects Sun forever', 'Wind adds coldness'], 0, 'Environmental lapse rate averages −6.5 °C/km!'),
    quiz: [
      Q('Around what mean lapse rate does air temperature cool upward in Earth’s troposphere?', ['~6.5 °C cooler per kilometer climbed', '50 °C per km', '0 °C change'], 0, 'Kilometers × 6.5 gives instant mountain forecasts.'),
      Q('Above the alpine "Timberline" (~10 °C summer limit), why do tall trees stop growing?', ['Short freezing summers cannot sustain woody trunk cell growth', 'Zero oxygen exists', 'Rocks turn magnetic'], 0, 'Cushion tundra shrubs hug warm ground instead!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 0,
      xMax: 6,
      yMin: -20,
      yMax: 38,
      xLabel: 'Altitude Climbed (km)',
      yLabel: 'Air Temp (°C)',
      fn: (km) => s.baseC - 6.5 * km,
      curX: s.altKm,
      curLabel: `${s.altKm} km: ${f(c.peakC, 0)}°C`,
      targetY: 0,
      targetLabel: '0°C Freezing Snowline',
      step1: `Peak ${s.altKm} km (${f(c.peakC, 1)}°C)`,
      step2: c.zone,
      banner: 'Lower air pressure lets climbing air expand and chill 6.5 °C every kilometer!',
    }),
  }),
  makeExpLab({
    id: 'karst_sinkhole_cave',
    topic: 'Geography',
    lvl: 'Intermediate',
    name: 'Limestone cave & karst sinkhole dissolution',
    blurb: 'Filter mildly acidic rainwater down cracked limestone bedrock—watch tiny fissures hollow out giant caverns over millennia!',
    btn: 'Dissolve limestone',
    vars: [
      ['kyr', 'Millennia of rain drainage', 10, 200, 10, 60, 'kyr'],
      ['acid', 'Soil carbonic acid strength', 1, 5, 1, 3, 'lvl'],
    ],
    calc: (s) => {
      const caveWidthM = Math.round(s.kyr * s.acid * 0.08);
      const roofSafe = caveWidthM < 32;
      return { caveWidthM, roofSafe };
    },
    formula: (_s, c) => `Cave Span = ${c.caveWidthM} m (${c.roofSafe ? 'Stable Arch ✓' : 'SINKHOLE COLLAPSE RISK!'})`,
    main: (c) => ['Cavern span', c.caveWidthM, 'm'],
    read: (c) => [
      ['Underground chamber', `${c.caveWidthM} m wide`],
      ['Surface ground', c.roofSafe ? 'Stable bedrock ✓' : 'Sinkhole collapse risk!'],
    ],
    idea: (_s, c) =>
      `Rain picks up CO₂ in soil becoming weak carbonic acid that slowly dissolves Calcium Carbonate limestone—widening underground rivers (${c.caveWidthM} m) until heavy roofs collapse into sinkholes!`,
    goal: G(
      'Carve an impressive 24–30 meter wide show cavern that stays structurally safe without collapsing!',
      ['Balance centuries & carbonic acid strength.', 'Press Dissolve limestone.'],
      ['Try 100 kyr × acidity level 3 → 24 m cavern!'],
      (_s, c) => c.caveWidthM >= 24 && c.caveWidthM <= 30,
      (_s, c) => `Span=${c.caveWidthM} m. Aim cleanly between 24 and 30 m!`
    ),
    predict: Q('Which rock type forms nearly ALL spectacular stalactite caves and sinkholes worldwide?', ['Limestone / Marble (calcium carbonate soluble in mild carbonic acid)', 'Granite', 'Obsidian glass'], 0, 'Karst topography dissolves in mildly acidic groundwater!'),
    quiz: [
      Q('How do hanging cave stalactites grow back downward drop-by-drop?', ['CO₂ escapes inside airy caves, precipitating dissolved calcium back into stone icicles', 'Water freezes', 'Dust sticks'], 0, 'Reversible equilibrium: CaCO₃ + H₂O + CO₂ ⇌ Ca(HCO₃)₂!'),
      Q('Pumping groundwater suddenly out of a karst cavern often triggers sinkholes because…', ['Buoyant water pressure was helping support the thin weakened limestone ceiling', 'Pumps melt soil', 'Caves shrink'], 0, 'Dry drained roofs bear full overlying weight abruptly.'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `Acidic Soil Rain (Lvl ${s.acid})`,
      midLbl: `Limestone Roof (${c.roofSafe ? 'Intact' : 'Thin!'})`,
      botLbl: `Karst Cavern: ${c.caveWidthM} m (${s.kyr} kyr)`,
      passPct: Math.min(1, c.caveWidthM / 55),
      step1: `${s.kyr} kyr × Acid ${s.acid}`,
      step2: `Cave Span ${c.caveWidthM} m`,
      banner: 'CO₂-rich rainwater slowly dissolves soluble limestone bedrock into caves & sinkholes!',
    }),
  }),
  makeExpLab({
    id: 'soil_sand_silt_clay',
    topic: 'Geography',
    lvl: 'Beginner',
    name: 'Loam soil texture: Sand vs Silt vs Clay',
    blurb: 'Blend coarse Sand drainage with tiny Clay water-holding plates—craft rich Loam farmland balancing air and moisture!',
    btn: 'Blend soil texture',
    vars: [
      ['sand', 'Coarse Sand %', 10, 80, 5, 40, '%'],
      ['clay', 'Fine Clay %', 5, 60, 5, 20, '%'],
    ],
    calc: (s) => {
      const silt = Math.max(0, 100 - s.sand - s.clay);
      const cropScore = Math.max(20, Math.round(100 - Math.abs(s.sand - 40) * 0.9 - Math.abs(s.clay - 20) * 1.1));
      return { silt, cropScore };
    },
    formula: (s, c) => `${s.sand}% Sand · ${c.silt}% Silt · ${s.clay}% Clay → Fertility Score = ${c.cropScore}/100`,
    main: (c) => ['Crop fertility', c.cropScore, '/100'],
    read: (c) => [
      ['Loam balance score', `${c.cropScore}/100`],
      ['Remaining Silt', `${c.silt}%`],
    ],
    idea: (_s, c) =>
      `Pure sand drains dry instantly; heavy clay turns waterlogged cement! Blending ~40% Sand, 40% Silt, and 20% Clay creates rich Loam (${c.cropScore}/100) holding water AND root air cleanly!`,
    goal: G(
      'Blend a 95+/100 prize Loam garden soil mix balancing air drainage and mineral grip.',
      ['Tune Sand near 40% and Clay near 20% (leaving ~40% Silt).', 'Press Blend soil texture.'],
      ['40% Sand + 20% Clay + 40% Silt = 100/100 Loam!'],
      (_s, c) => c.cropScore >= 95,
      (_s, c) => `Score is ${c.cropScore}/100. Aim ~40% Sand & ~20% Clay!`
    ),
    predict: Q('Why do pure heavy-clay gardens drown plant roots during wet springs?', ['Microscopic clay plates pack tightly leaving few air pores for roots to breathe', 'Clay boils water', 'Roots dissolve'], 0, 'Roots need BOTH moisture AND oxygen pore space!'),
    quiz: [
      Q('Between Sand (2 mm), Silt (0.05 mm), and Clay (<0.002 mm), which holds water longest?', ['Tiny Clay particles (huge surface area per gram)', 'Sand', 'Gravel'], 0, 'Micro-pores trap water firmly.'),
      Q('The ideal agricultural soil blend (~40/40/20) is called…', ['Loam', 'Granite', 'Peat ash'], 0, 'Loam mixes fast drainage + moisture retention + nutrients.'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Sand (Air drain)', value: s.sand, max: 80, text: `${s.sand}%` },
        { label: 'Silt (Mid pore)', value: c.silt, max: 80, text: `${c.silt}%` },
        { label: 'Clay (Water grip)', value: s.clay, max: 80, text: `${s.clay}%` },
      ],
      dialPct: c.cropScore / 100,
      dialTitle: 'LOAM SCORE',
      dialText: `${c.cropScore}`,
      step1: `${s.sand}/${c.silt}/${s.clay}% Mix`,
      step2: `${c.cropScore}/100 Score`,
      banner: 'Ideal 40% Sand · 40% Silt · 20% Clay Loam breathes air yet holds moisture!',
    }),
  }),
  makeExpLab({
    id: 'seismic_p_s_warning',
    topic: 'Geography',
    lvl: 'Intermediate',
    name: 'Earthquake early warning lead seconds',
    blurb: 'Use fast P-waves traveling 6 km/s ahead of destructive 3.5 km/s S-waves to radio crucial shutdown alerts before shaking hits!',
    btn: 'Send quake alert',
    vars: [['distKm', 'City distance from epicenter', 30, 300, 15, 120, 'km']],
    calc: (s) => {
      const tp = s.distKm / 6.0;
      const ts = s.distKm / 3.5;
      const warningSec = Math.max(0, ts - tp - 4); // minus 4s detection overhead
      return { tp, ts, warningSec };
    },
    formula: (s, c) => `${s.distKm} km away → P arrives ${f(c.tp, 1)}s, S hits ${f(c.ts, 1)}s → ${f(c.warningSec, 1)}s Early Warning!`,
    main: (c) => ['Warning seconds', c.warningSec, 's'],
    read: (c) => [
      ['Shaking alert time', `${f(c.warningSec, 1)} s ahead of S-wave`],
      ['Safety use', c.warningSec >= 15 ? 'Stops trains & elevators ✓' : 'Drop/Cover seconds only'],
    ],
    idea: (s, c) =>
      `Fiber-optic alerts race at 200,000 km/s—miles faster than rock waves! Detecting harmless initial P-waves near ${s.distKm} km gives cities ${f(c.warningSec, 1)} crucial seconds to halt bullet trains and open firehouse doors!`,
    goal: G(
      'Deliver at least 20.0 seconds of early earthquake warning to brake high-speed trains safely.',
      ['Observe distant quakes farther out (>200 km) where P-to-S gap widens.', 'Press Send quake alert.'],
      ['At 210 km, P-S gap minus 4 s = 21.0 s alert!'],
      (_s, c) => c.warningSec >= 20,
      (_s, c) => `Warning is ${f(c.warningSec, 1)} s. Test epicenter ≥ 210 km away!`
    ),
    predict: Q('How can smartphone apps ping an earthquake alert SECONDS BEFORE you feel the floor shake?', ['Light/radio alerts outrun slower destructive 3.5 km/s seismic rock waves easily', 'Phones predict future stress', 'S-waves wait for alarms'], 0, 'Radio speed-of-light beats 3.5 km/s rock waves cleanly!'),
    quiz: [
      Q('Which seismic wave arrives FIRST at stations and causes gentler push-pull thumps?', ['P-wave (Primary compressional, ~6 km/s)', 'Surface Love wave', 'S-wave'], 0, 'P-waves travel fastest through solids & liquids.'),
      Q('Who sits inside the "Blind Zone" with nearly zero warning seconds?', ['Towns sitting directly atop the epicenter (<20 km)', 'Cities 250 km away', 'Coasts 500 km off'], 0, 'Very close to the break, P and S waves arrive almost simultaneously.'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'P-wave (6 km/s)', value: c.tp, max: 90, text: `${f(c.tp, 1)} s` },
        { label: 'S-wave (3.5 km/s)', value: c.ts, max: 90, text: `${f(c.ts, 1)} s`, col: '#dc2626' },
        { label: 'Warning Lead', value: c.warningSec, max: 40, text: `${f(c.warningSec, 1)} s`, col: '#059669' },
      ],
      dialPct: Math.min(1, c.warningSec / 35),
      dialTitle: 'EARLY WARNING',
      dialText: `${f(c.warningSec, 0)}s`,
      step1: `Epicenter ${s.distKm} km`,
      step2: `${f(c.warningSec, 1)} s Alert`,
      banner: 'Light-speed radio detects early P-waves to warn cities before heavy S-waves arrive!',
    }),
  }),
  makeExpLab({
    id: 'population_pyramid_growth',
    topic: 'Geography',
    lvl: 'Beginner',
    name: 'Demographic transition & doubling time',
    blurb: 'Slide national birth vs death rates—track demographic momentum and how fast population doubles or stabilizes!',
    btn: 'Project population',
    vars: [
      ['birth', 'Annual births per 1,000', 8, 42, 2, 18, '/1k'],
      ['death', 'Annual deaths per 1,000', 5, 25, 1, 9, '/1k'],
    ],
    calc: (s) => {
      const netPct = (s.birth - s.death) / 10;
      const dblYrs = netPct > 0.05 ? 70 / netPct : 999;
      return { netPct, dblYrs };
    },
    formula: (_s, c) => `Net Growth = ${f(c.netPct, 1)}%/yr → ${c.dblYrs >= 999 ? 'Stable / Zero Growth' : `Doubles every ${f(c.dblYrs, 0)} yrs`}`,
    main: (c) => ['Net growth %', c.netPct, '%/yr'],
    read: (c) => [
      ['Annual population change', `${f(c.netPct, 1)}%/yr`],
      ['Doubling horizon', c.dblYrs >= 999 ? 'Zero growth / Shrinking' : `${f(c.dblYrs, 0)} years`],
    ],
    idea: (_s, c) =>
      `High birth + falling infant deaths explode young populations (Stage 2, ~3% growth doubles in 23 yrs!), until Stage 4 urban education drops birth rates into calm equilibrium (${f(c.netPct, 1)}%/yr)!`,
    goal: G(
      'Demonstrate fast Stage-2 demographic expansion doubling population in ≤ 30 years (> 2.3% annual growth).',
      ['Keep high birth rates (~34+) with modern low death rates (~8).', 'Press Project population.'],
      ['(34 − 8)/10 = +2.6%/yr → doubles every 27 yrs!'],
      (_s, c) => c.netPct >= 2.35,
      (_s, c) => `Growth=${f(c.netPct, 1)}%/yr. Raise births and lower deaths ≥ 2.4%/yr!`
    ),
    predict: Q('Why do countries in Stage 2 of Demographic Transition grow fastest?', ['Medical care cuts death rates sharply BEFORE cultural family sizes shrink downward', 'Earth slows down', 'Cities ban travel'], 0, 'Death rate falls first; birth rate lags behind a generation or two.'),
    quiz: [
      Q('Using the Rule of 70, a country growing at 2.0%/yr doubles population in…', ['35 years', '70 years', '140 years'], 0, '70 ÷ 2.0 = 35 years!'),
      Q('Wide triangle population pyramids show…', ['Many children and rapid young expansion', 'Rapid shrinking', 'All elderly'], 0, 'Column/bell shapes mark stable low-growth Stage 4 nations.'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: 'Births /1k',
      rightLbl: 'Deaths /1k',
      leftVal: s.birth,
      rightVal: s.death,
      unit: '',
      tiltDeg: Math.max(-16, Math.min(16, (s.death - s.birth) * 0.45)),
      step1: `Births ${s.birth} vs Deaths ${s.death}`,
      step2: `Net ${f(c.netPct, 1)}%/yr`,
      banner: 'Gap between births and falling deaths drives Stage 2 growth until Stage 4 stabilizes!',
    }),
  }),
  makeExpLab({
    id: 'ocean_upwelling_fish',
    topic: 'Geography',
    lvl: 'Intermediate',
    name: 'Coastal upwelling & El Niño fisheries',
    blurb: 'Blow offshore trade winds along Peru’s coast—pull icy nutrient water from deep trenches to feed huge anchovy shoals!',
    btn: 'Blow trade winds',
    vars: [['wind', 'Trade-wind upwelling strength', 0, 100, 10, 75, '%']],
    calc: (s) => {
      const nitrate = Math.round(s.wind * 0.9);
      const fishTons = Math.round(nitrate * 120);
      const elNino = s.wind < 30;
      return { nitrate, fishTons, elNino };
    },
    formula: (s, c) => `Wind ${s.wind}% → Deep Nutrients ${c.nitrate}% · Catch = ${fm(c.fishTons)} tons (${c.elNino ? 'EL NIÑO CRASH!' : 'Rich Fishery ✓'})`,
    main: (c) => ['Fishery harvest', c.fishTons, 'tons'],
    read: (c) => [
      ['Deep nutrient upwelling', `${c.nitrate}%`],
      ['Climate state', c.elNino ? 'El Niño (Warm & barren!)' : 'Healthy cold upwelling ✓'],
    ],
    idea: (_s, c) =>
      `Coriolis pushes wind-blown warm surface ocean offshore, sucking ice-cold phosphate & nitrate up from the deep! When El Niño stalls winds, nutrients drop and fish shoals starve (${fm(c.fishTons)} t).`,
    goal: G(
      'Power a thriving 9,000+ ton upwelling ecosystem feeding seabirds and whales.',
      ['Keep strong coastal trade winds ≥ 85%.', 'Press Blow trade winds.'],
      ['Wind ≥ 85% yields ≥ 9,200 tons!'],
      (_s, c) => c.fishTons >= 9000,
      (_s, c) => `Fish=${fm(c.fishTons)} t. Boost trade winds ≥ 85%!`
    ),
    predict: Q('Why do arid desert coasts like Peru/Chile hold the richest fish stocks on Earth?', ['Coastal upwelling replaces blown warm surface water with nutrient-rich deep cold currents fueling giant plankton blooms', 'Desert sand feeds tuna', 'No waves exist'], 0, 'Ekman transport pulls deep cold fertilizer upward!'),
    quiz: [
      Q('During a strong El Niño event, weakened Pacific trade winds…', ['Pause cold upwelling off South America, warming surface seas and shrinking fish catches', 'Freeze the Equator', 'Double glaciers'], 0, 'Warm nutrient-poor caps block deep fertilizer.'),
      Q('Ekman spiral physics deflects wind-driven Northern Hemisphere surface water roughly…', ['Rightward of the wind (and leftward in Southern Hemisphere)', 'Straight down', 'Backward'], 0, 'Earth’s Coriolis spin steers ocean layers cleanly!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `Trade Winds: ${s.wind}%`,
      midLbl: `Upwelling Cold Nutrients: ${c.nitrate}%`,
      botLbl: `Shoals & Fish: ${fm(c.fishTons)} tons`,
      passPct: s.wind / 100,
      step1: c.elNino ? 'EL NIÑO STALL' : `Upwelling ${c.nitrate}% ✓`,
      step2: `${fm(c.fishTons)} tons`,
      banner: 'Offshore winds pull nutrient-packed deep water upward fueling rich marine chains!',
    }),
  }),
  makeExpLab({
    id: 'bay_of_fundy_tide',
    topic: 'Geography',
    lvl: 'Intermediate',
    name: 'Funnel bays & extreme 16m tidal resonance',
    blurb: 'Watch modest 1 m ocean tides squeeze up narrowing V-shaped bays—building world-record 16-meter water walls!',
    btn: 'Surge bay tide',
    vars: [
      ['funnel', 'Bay narrowing ratio', 1, 8, 1, 5, '×'],
      ['res', 'Basin slosh resonance match', 0.5, 2.0, 0.25, 1.5, '×'],
    ],
    calc: (s) => {
      const rangeM = 1.0 * Math.pow(s.funnel, 0.9) * s.res;
      return { rangeM };
    },
    formula: (_s, c) => `Ocean 1 m Swell → Funnel Bay Tide Range = ${f(c.rangeM, 1)} meters!`,
    main: (c) => ['Tidal range', c.rangeM, 'm'],
    read: (c) => [
      ['High-to-low swing', `${f(c.rangeM, 1)} meters`],
      ['Comparison', c.rangeM >= 12 ? 'Bay of Fundy World Class!' : 'Normal coastal tide'],
    ],
    idea: (_s, c) =>
      `Canada’s Bay of Fundy narrows AND matches the 12.4-hour natural slosh period of a giant bathtub—amplifying normal 1 m ocean tides into towering ${f(c.rangeM, 1)}-meter tides!`,
    goal: G(
      'Resonate a colossal 13+ meter extreme Bay-of-Fundy tidal range!',
      ['Pick a steeply narrowing V-shaped bay funnel.', 'Tune natural basin resonance match high.', 'Press Surge bay tide.'],
      ['Funnel 8× + resonance 1.75× amplifies cleanly past 13 m!'],
      (_s, c) => c.rangeM >= 13,
      (_s, c) => `Tidal swing = ${f(c.rangeM, 1)} m. Raise funnel & resonance match!`
    ),
    predict: Q('Why do wide open mid-Pacific islands have gentle <1 m tides while funneling bays hit 12–16 m?', ['Energy squeezing into narrow shallow channels + matching basin slosh resonance piles water sky-high', 'Stronger Moon over Canada', 'Salt weighs double'], 0, 'Geometry + standing-wave resonance!'),
    quiz: [
      Q('How many hours separate two consecutive High Tides on most coastlines?', ['~12 hours 25 minutes', '24 hours flat', '2 hours'], 0, 'Two tidal bulges spin under Earth slightly longer than 12h as Moon orbits.'),
      Q('Spring tides (highest high + lowest low) align at…', ['New Moon & Full Moon (Sun + Moon pull together)', 'Quarter Moons', 'Midnight only'], 0, 'Inline solar + lunar tug adds amplitudes!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 1.5 + s.res * 0.8,
      amp: Math.min(64, 14 + c.rangeM * 3.5),
      speed: 4,
      unitTag: `${f(c.rangeM, 1)} m Tide`,
      step1: `Funnel ${s.funnel}× · Res ${s.res}×`,
      step2: `${f(c.rangeM, 1)} m Range`,
      banner: 'Narrowing bay walls + slosh timing resonance pile modest tides 15 m high!',
    }),
  }),
  makeExpLab({
    id: 'urban_tree_cooling',
    topic: 'Geography',
    lvl: 'Beginner',
    name: 'City tree canopy shade & transpiration',
    blurb: 'Swap dark asphalt roofs for leafy tree avenues—watch scorching 45 °C street glare drop over 9 °C cooler!',
    btn: 'Plant street trees',
    vars: [['canopy', 'Neighborhood tree canopy', 5, 85, 5, 35, '%']],
    calc: (s) => {
      const surfC = 49 - s.canopy * 0.24;
      const airCoolC = (s.canopy / 100) * 6.5;
      return { surfC, airCoolC };
    },
    formula: (s, c) => `${s.canopy}% Trees → Pavement = ${f(c.surfC, 1)}°C (−${f(c.airCoolC, 1)}°C street air relief!)`,
    main: (c) => ['Pavement temp', c.surfC, '°C'],
    read: (c) => [
      ['Summer street surface', `${f(c.surfC, 1)} °C`],
      ['Air temp cooled by', `−${f(c.airCoolC, 1)} °C`],
    ],
    idea: (s, c) =>
      `A single mature urban tree transpires hundreds of liters daily like natural air-conditioning! Lifting canopy to ${s.canopy}% cools sidewalks to ${f(c.surfC, 1)} °C and slashes summer AC bills!`,
    goal: G(
      'Cool blazing summer street surfaces safely down below 32.0 °C with lush neighborhood trees.',
      ['Grow street tree canopy past 70%.', 'Press Plant street trees.'],
      ['Canopy ≥ 75% drops surface temp to 31.0 °C!'],
      (_s, c) => c.surfC <= 32,
      (_s, c) => `Pavement is ${f(c.surfC, 1)} °C. Grow canopy ≥ 75%!`
    ),
    predict: Q('Why do leafy park lawns stay up to 15 °C cooler than dark sun-baked asphalt across the street?', ['Shade blocks sun absorption AND leaves absorb heat evaporating water vapor (transpiration)', 'Grass is frozen inside', 'Trees blow cold wind'], 0, 'Evaporative transpiration consumes huge latent heat!'),
    quiz: [
      Q('White/reflective "Cool Roofs" lower city heat-island intensity mainly by…', ['Raising surface albedo so sunlight bounces back upward instead of warming asphalt', 'Pumping water', 'Generating shade'], 0, 'High solar reflectance stays cool at noon!'),
      Q('City neighborhoods with sparse trees often suffer hotter nights because…', ['Massive concrete/brick absorbs daytime heat and radiates it slowly past midnight', 'Stars heat cities', 'Wind stops completely'], 0, 'Thermal mass traps daytime heat!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Bare Asphalt', value: 49, max: 52, text: '49.0 °C', col: '#dc2626' },
        { label: 'Your Street', value: c.surfC, max: 52, text: `${f(c.surfC, 1)} °C`, col: c.surfC <= 34 ? '#059669' : '#d97706' },
      ],
      dialPct: s.canopy / 85,
      dialTitle: 'TREE CANOPY',
      dialText: `${s.canopy}%`,
      step1: `${s.canopy}% Street Canopy`,
      step2: `${f(c.surfC, 1)} °C (−${f(c.airCoolC, 1)}°C)`,
      banner: 'Leaf shade + natural transpiration act like zero-electricity city air conditioners!',
    }),
  }),
  makeExpLab({
    id: 'desalination_dead_sea',
    topic: 'Geography',
    lvl: 'Intermediate',
    name: 'Closed-basin lake saltiness (Dead Sea)',
    blurb: 'Pour desert rivers into an outlet-free basin under fierce sun—watch evaporated water leave pure concentrated brine!',
    btn: 'Evaporate desert lake',
    vars: [['evapFrac', 'River inflow evaporated %', 10, 99, 5, 85, '%']],
    calc: (s) => {
      const saltPct = Math.min(34, 0.25 / Math.max(0.01, 1 - s.evapFrac / 100));
      const floatEase = saltPct >= 20 ? 'Effortless zero-effort floating!' : saltPct >= 3.5 ? 'Normal ocean float' : 'Freshwater (sink easily)';
      return { saltPct, floatEase };
    },
    formula: (s, c) => `${s.evapFrac}% Evaporated → Lake Salinity = ${f(c.saltPct, 1)}% (${c.floatEase})`,
    main: (c) => ['Lake salinity', c.saltPct, '%'],
    read: (c) => [
      ['Saltiness', `${f(c.saltPct, 1)}% (Ocean = 3.5%)`],
      ['Human buoyancy', c.floatEase],
    ],
    idea: (_s, c) =>
      `Every mountain stream carries tiny trace salts! Open lakes flush salt out to the sea—whereas endorheic desert basins lose ONLY pure water vapor, stacking salinity up to ${f(c.saltPct, 1)}%!`,
    goal: G(
      'Concentrate lake brine past 25% salinity so swimmers bob effortlessly reading a book like the Dead Sea!',
      ['Evaporate 99% of incoming water inside the closed desert basin.', 'Press Evaporate desert lake.'],
      ['Set evaporation = 99%!'],
      (_s, c) => c.saltPct >= 25,
      (_s, c) => `Salinity=${f(c.saltPct, 1)}%. Set desert evaporation to 99%!`
    ),
    predict: Q('Why do the Dead Sea and Great Salt Lake stay 7–9× saltier than oceans while Lake Superior stays fresh?', ['They sit in closed desert basins with NO river outlet—pure water evaporates leaving all dissolved salt behind', 'Salt volcanoes inside lakes', 'Whales don’t drink it'], 0, 'Endorheic terminal lakes accumulate every river mineral!'),
    quiz: [
      Q('Open oceans average about what percent dissolved salt?', ['~3.5% (35 g/L)', '25%', '0.01%'], 0, '35 grams per kilogram seawater.'),
      Q('Swimmers float chest-high without kicking in 34% Dead Sea brine because…', ['Heavy salty water has higher density (~1.24 g/mL), boosting upward buoyant force above body weight', 'Salt lowers gravity', 'Surface freezes'], 0, 'Archimedes’ principle: denser fluid displaces heavier weight!'),
    ],
    viz: (s, c) => ({
      kind: 'particles',
      count: Math.round(6 + c.saltPct * 0.9),
      speedScale: 0.7 + s.evapFrac / 70,
      chamberLbl: `${f(c.saltPct, 1)}% Salt Brine`,
      hotness: s.evapFrac / 100,
      step1: `${s.evapFrac}% Evaporated`,
      step2: `${f(c.saltPct, 1)}% Salinity`,
      banner: 'Pure water escapes as clouds while river minerals stay trapped permanently in closed basins!',
    }),
  }),
];
