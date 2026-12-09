import type { SimDef } from '../types/sim';
import { P, T, arrow, captionBanner, f, flow, fm, stepTag } from '../utils/canvasHelpers';
import { G, Q } from '../utils/simLogic';

export const SIMS_NEW_15: SimDef[] = [
  // ================= ARCHITECTURE & STRUCTURAL DESIGN =================
  {
    id: 'catenary_arch',
    topic: 'Architecture & Structural Design',
    lvl: 'Intermediate',
    name: 'Inverted catenary arch & stone thrust',
    blurb: 'Compare a heavy stone roof arch against pure catenary geometry—keep internal thrust inside the masonry to prevent collapse!',
    btn: 'Load arch bridge',
    dur: 3.0,
    snd: { w: 'triangle', a: 210, b: 360, d: 1.0 },
    vars: [
      ['riseM', 'Arch crown height', 4, 18, 1, 10, 'm'],
      ['spanM', 'Bridge clear span', 12, 30, 2, 20, 'm'],
    ],
    calc: (s) => {
      const horizThrustKn = (240 * s.spanM * s.spanM) / (8 * s.riseM);
      const ratio = s.riseM / s.spanM;
      const safe = ratio >= 0.35;
      return { horizThrustKn, ratio, safe };
    },
    formula: (s, c) => `Outward Abutment Thrust H = wL² / (8h) = ${fm(c.horizThrustKn)} kN (Rise/Span = ${f(c.ratio, 2)})`,
    main: (c) => ['Horizontal stone thrust', c.horizThrustKn, 'kN'],
    read: (c) => [
      ['Rise-to-span ratio', `${f(c.ratio, 2)}`],
      ['Masonry safety', c.safe ? 'Pure Compression ✓' : 'Shallow Arch — Needs Buttress!'],
    ],
    idea: (s, c) =>
      `Robert Hooke cracked the secret of St. Paul’s Cathedral: "As hangs a flexible chain, so—inverted—stands the ideal stone arch." Higher rise h slashes outward sideways thrust H = wL²/(8h) (${fm(c.horizThrustKn)} kN), channeling weight straight down into foundations!`,
    goal: G(
      'Design a lofty Gothic/Gateway catenary arch that reduces sideways abutment thrust below 1,000 kN.',
      ['Keep Clear Span ≤ 16 m.', 'Raise Arch Crown Height ≥ 11 m.', 'Press Load arch bridge.'],
      ['Taller arches push vertically down into the ground instead of spreading walls apart!'],
      (s, c) => c.horizThrustKn <= 1000 && c.safe,
      (s, c) => `Horizontal thrust = ${fm(c.horizThrustKn)} kN. Raise crown height or narrow span!`
    ),
    predict: Q(
      'Why did medieval Gothic cathedrals need external "flying buttresses" leaning against the upper walls?',
      ['To absorb the outward horizontal thrust pushed sideways by tall roof arches', 'To store rainwater', 'Only for decoration'],
      0,
      'Without buttresses pushing inward, tall arches push side walls outward until roofs collapse!'
    ),
    quiz: [
      Q('What curve does a heavy uniform cable form naturally under gravity—the exact inverse of a self-supporting stone arch?', ['A Catenary (hyperbolic cosine)', 'A zig-zag triangle', 'A square'], 0, 'Antoni Gaudí hung weighted chains upside-down to design Barcelona’s Sagrada Família!'),
      Q('If you cut an arch’s rise height in HALF at fixed span, sideways thrust at the walls…', ['DOUBLES (2× harder push outward)', 'Drops to zero', 'Turns upward'], 0, 'H ∝ 1/h — flat shallow bridges require massive concrete abutments.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const spanPx = 180 + (s.spanM - 12) * 14;
      const cx = 320;
      const baseY = 264;
      const risePx = s.riseM * 10.5;

      // Ground abutments
      x.fillStyle = k.gr;
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.fillRect(cx - spanPx / 2 - 44, baseY - 24, 44, 34);
      x.strokeRect(cx - spanPx / 2 - 44, baseY - 24, 44, 34);
      x.fillRect(cx + spanPx / 2, baseY - 24, 44, 34);
      x.strokeRect(cx + spanPx / 2, baseY - 24, 44, 34);

      // Masonry arch voussoir blocks
      x.strokeStyle = c.safe ? k.ok : k.am;
      x.lineWidth = 18;
      x.beginPath();
      for (let i = 0; i <= 24; i++) {
        const u = -1 + (2 * i) / 24;
        const ax = cx + (u * spanPx) / 2;
        const ay = baseY - risePx * (1 - u * u);
        if (i === 0) x.moveTo(ax, ay);
        else x.lineTo(ax, ay);
      }
      x.stroke();

      // Sideways thrust arrows
      const arrowLen = Math.min(90, (c.horizThrustKn / 40) * p);
      arrow(x, cx - spanPx / 2, baseY - 8, cx - spanPx / 2 - arrowLen, baseY - 8, k.no, 3.5);
      arrow(x, cx + spanPx / 2, baseY - 8, cx + spanPx / 2 + arrowLen, baseY - 8, k.no, 3.5);

      stepTag(x, k, 1, `Span ${s.spanM} m · Rise ${s.riseM} m`, 16, 16, k.ac);
      stepTag(x, k, 2, `Thrust H = ${fm(c.horizThrustKn)} kN`, 16, 44, c.safe ? k.ok : k.no);
      captionBanner(x, k, `Red arrows show ${fm(c.horizThrustKn)} kN sideways thrust pushing into stone abutments!`, 312, c.safe ? k.ok : k.no);
    },
  },

  {
    id: 'cable_stayed',
    topic: 'Architecture & Structural Design',
    lvl: 'Intermediate',
    name: 'Cable-stayed bridge tower tension',
    blurb: 'Support a heavy highway span from a tall central pylon—discover why steep tower angles slash dangerous cable stress!',
    btn: 'Test bridge traffic',
    dur: 3.0,
    snd: { w: 'triangle', a: 190, b: 320, d: 1.0 },
    vars: [
      ['towerH', 'Pylon tower height', 20, 90, 5, 50, 'm'],
      ['loadT', 'Deck traffic weight', 100, 600, 50, 300, 'tons'],
    ],
    calc: (s) => {
      const halfSpan = 60; // m
      const angRad = Math.atan2(s.towerH, halfSpan);
      const angDeg = (angRad * 180) / P;
      const vertWeightKn = s.loadT * 9.81;
      const cableTensionKn = vertWeightKn / (2 * Math.sin(angRad));
      const safe = cableTensionKn <= 2800;
      return { angDeg, cableTensionKn, safe };
    },
    formula: (s, c) => `Angle θ = ${f(c.angDeg, 1)}° → Cable Tension T = W / (2 sin θ) = ${fm(c.cableTensionKn)} kN`,
    main: (c) => ['Stay cable tension', c.cableTensionKn, 'kN'],
    read: (c) => [
      ['Cable angle θ', `${f(c.angDeg, 1)}°`],
      ['Steel cable status', c.safe ? 'Within Safe Limit ✓' : 'OVERLOAD RISK!'],
    ],
    idea: (s, c) =>
      `A steel stay cable can only pull ALONG its own length. A flat cable shares almost none of its tension upward (small sin θ), forcing huge tension! Raising the central pylon to ${s.towerH} m steepens θ to ${f(c.angDeg, 1)}° and cuts cable tension cleanly to ${fm(c.cableTensionKn)} kN!`,
    goal: G(
      'Carry a heavy 450-ton traffic load safely without exceeding 2,800 kN tension per stay pair.',
      ['Set Deck Traffic Weight = 450 tons.', 'Raise Pylon Tower Height ≥ 75 m to steepen stay angle θ.', 'Press Test bridge traffic.'],
      ['Tall pylons multiply vertical lifting power sin θ!'],
      (s, c) => s.loadT >= 450 && c.safe,
      (s, c) => `Load=${s.loadT} t, Tension=${fm(c.cableTensionKn)} kN. Boost tower height ≥ 75 m!`
    ),
    predict: Q(
      'Why do modern cable-stayed bridges build towering pylons far above the roadway deck?',
      ['Steeper cable angles dramatically reduce steel cable tension needed to hold up the heavy deck', 'To keep birds off the road', 'To shorten the river'],
      0,
      'T = W / (2 sin θ): steepening θ toward 55° drops cable tension in half compared to 20°!'
    ),
    quiz: [
      Q('In a cable-stayed bridge, the tall vertical concrete pylon itself is primarily under…', ['Compression (squashed downward by pulled cables)', 'Twisting torsion', 'Pure upward tension'], 0, 'Cables pull tension; towers push straight down in compression!'),
      Q('If tower height shrinks toward zero while holding the same deck weight, cable tension…', ['Shoots toward infinity because sin(0°) → 0', 'Drops to zero', 'Equals deck weight'], 0, 'You can never pull a sagging horizontal rope completely flat without infinite tension!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0 : k.p;
      const deckY = 236;
      const towerPx = s.towerH * 1.9;
      const cx = 320;

      // Deck
      const sag = c.safe ? 2 * p : 10 * p;
      x.strokeStyle = k.ink;
      x.lineWidth = 7;
      x.beginPath();
      x.moveTo(80, deckY);
      x.quadraticCurveTo(cx, deckY + sag, 560, deckY);
      x.stroke();

      // Pylon tower
      x.fillStyle = k.gr;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.fillRect(cx - 10, deckY - towerPx, 20, towerPx + 36);
      x.strokeRect(cx - 10, deckY - towerPx, 20, towerPx + 36);

      // Stay cables radiating from pylon top
      const anchors = [110, 175, 240, 400, 465, 530];
      x.strokeStyle = c.safe ? k.ac : k.no;
      x.lineWidth = Math.min(5, 1.5 + c.cableTensionKn / 1200);
      anchors.forEach((ax) => {
        x.beginPath();
        x.moveTo(cx, deckY - towerPx + 8);
        x.lineTo(ax, deckY);
        x.stroke();
      });

      stepTag(x, k, 1, `Tower ${s.towerH} m · Angle ${f(c.angDeg, 1)}°`, 16, 16, k.ac);
      stepTag(x, k, 2, `Tension = ${fm(c.cableTensionKn)} kN`, 16, 44, c.safe ? k.ok : k.no);
      captionBanner(x, k, c.safe ? `Steep stay angle (${f(c.angDeg, 1)}°) carries ${s.loadT} tons cleanly at ${fm(c.cableTensionKn)} kN!` : `Shallow angle overloads cables (${fm(c.cableTensionKn)} kN) — raise pylon height!`, 312, c.safe ? k.ok : k.no);
    },
  },

  {
    id: 'daylight_louvers',
    topic: 'Architecture & Structural Design',
    lvl: 'Beginner',
    name: 'Passive solar shading louvers & seasonal sun',
    blurb: 'Size window roof overhangs so high scorching summer sun stays 100% blocked while low cozy winter sun floods the room!',
    btn: 'Trace sun beams',
    dur: 3.0,
    snd: { w: 'sine', a: 380, b: 620, d: 1.0 },
    vars: [
      ['overhang', 'Roof overhang depth', 0.2, 2.0, 0.2, 1.0, 'm'],
      ['season', 'Sun (1=Summer 72°, 2=Winter 28°)', 1, 2, 1, 1, ''],
    ],
    calc: (s) => {
      const sunDeg = s.season === 1 ? 72 : 28;
      const winH = 2.0; // 2m glass window
      const shadowDrop = s.overhang * Math.tan((sunDeg * P) / 180);
      const shadedPct = Math.min(100, Math.max(0, (shadowDrop / winH) * 100));
      const solarHeatGain = 100 - shadedPct;
      return { sunDeg, shadowDrop, shadedPct, solarHeatGain };
    },
    formula: (s, c) => `Sun ${c.sunDeg}° · Shadow = ${f(c.shadowDrop, 2)} m → Window Shaded ${f(c.shadedPct, 0)}%`,
    main: (c) => ['Window shaded', c.shadedPct, '%'],
    read: (c) => [
      ['Solar angle altitude', `${c.sunDeg}° (${c.sunDeg > 50 ? 'Summer' : 'Winter'})`],
      ['Indoor solar heat gain', `${f(c.solarHeatGain, 0)}% entering glass`],
    ],
    idea: (s, c) =>
      `Smart passive architecture harnesses geometry instead of burning extra AC electricity! Because the high Summer sun sits at ~72° while Winter sun hovers low at ~28°, a calibrated overhang blocks 100% of summer glare yet invites warming winter rays deep onto the floor!`,
    goal: G(
      'Design an efficient passive overhang that shades ≥ 90% of the 2 m tall window in high Summer (Season 1).',
      ['Select Season = 1 (Summer 72°).', 'Extend Roof Overhang Depth ≥ 0.6 m.', 'Press Trace sun beams.'],
      ['0.8 m × tan(72°) = 2.46 m shadow — completely covers the 2.0 m glass!'],
      (s, c) => s.season === 1 && c.shadedPct >= 90,
      (s, c) => `Shaded ${f(c.shadedPct, 0)}% at ${c.sunDeg}°. Switch to Summer (1) and overhang ≥ 0.6 m!`
    ),
    predict: Q(
      'Why does a single fixed south-facing roof overhang cool a house in July yet STILL warm it in January?',
      ['Summer sun shines steeply overhead (hitting the overhang), while low winter sun ducks right underneath', 'Roof wood shrinks in winter', 'Glass reverses direction'],
      0,
      'Earth’s 23.5° axial tilt changes noon solar altitude by 47° between summer and winter!'
    ),
    quiz: [
      Q('If your overhang is way TOO deep (e.g. 3.0 m), what unintended downside happens in Winter?', ['It blocks free warming winter sunlight too, raising winter heating bills', 'Roof falls off', 'Sun turns colder'], 0, 'Passive solar design tunes overhang depth right to local latitude angles!'),
      Q('Which side of a Northern-Hemisphere building benefits most from horizontal roof overhangs?', ['South-facing windows', 'North-facing windows', 'Underground basement'], 0, 'High noon sun travels across the southern sky.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      // Room wall & 2m glass window cross-section
      const wallX = 240;
      const roofY = 110;
      const winTop = 124;
      const winBot = 244;
      const ohPx = s.overhang * 75;

      // Floor & room interior right
      x.fillStyle = k.sf;
      x.fillRect(wallX, roofY, 280, 150);
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(wallX - ohPx, roofY);
      x.lineTo(520, roofY);
      x.moveTo(wallX, 260);
      x.lineTo(520, 260);
      x.stroke();

      // Glass window
      x.fillStyle = k.ac + '44';
      x.fillRect(wallX - 4, winTop, 8, winBot - winTop);
      // Wall stubs
      x.fillStyle = k.ink;
      x.fillRect(wallX - 5, roofY, 10, winTop - roofY);
      x.fillRect(wallX - 5, winBot, 10, 260 - winBot);

      // Sun rays at sunDeg from top-left
      const rad = (c.sunDeg * P) / 180;
      const tanA = Math.tan(rad);
      const shadowPx = Math.min(134, ohPx * tanA);
      x.strokeStyle = k.am;
      x.lineWidth = 2.5;
      for (let i = 0; i < 4; i++) {
        const hitX = wallX - ohPx + i * 28;
        const startX = hitX - 95 * Math.cos(rad) * p;
        const startY = roofY - 95 * Math.sin(rad) * p;
        // Draw ray down from top-left toward overhang/window
        x.beginPath();
        x.moveTo(wallX - ohPx - 80, roofY - 80 * tanA + i * 28);
        const endY = roofY + i * 28;
        const endX = wallX - ohPx;
        if (i === 0) {
          x.moveTo(endX - 90 * Math.cos(rad), roofY - 90 * Math.sin(rad));
          x.lineTo(endX, roofY);
        }
        x.stroke();
      }
      // Clear key ray passing just past tip of overhang!
      const tipX = wallX - ohPx;
      const tipY = roofY;
      const reachX = wallX + (winBot - roofY) / Math.max(0.25, tanA);
      const hitWallY = Math.min(260, roofY + ohPx * tanA);
      x.strokeStyle = k.am;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(tipX - 70 * Math.cos(rad), tipY - 70 * Math.sin(rad));
      x.lineTo(tipX + (wallX - tipX) * p, tipY + (hitWallY - tipY) * p);
      if (hitWallY < winBot && p > 0.5) {
        x.lineTo(tipX + (260 - tipY) / Math.max(0.3, tanA), 260);
      }
      x.stroke();
      void shadowPx;

      // Shadow overlay on window
      const shadeH = Math.min(winBot - winTop, Math.max(0, hitWallY - winTop));
      x.fillStyle = k.ink + '26';
      x.fillRect(wallX - 4, winTop, 8, shadeH);

      stepTag(x, k, 1, `${c.sunDeg}° Sun · Overhang ${s.overhang} m`, 16, 16, k.am);
      stepTag(x, k, 2, `Window Shaded = ${f(c.shadedPct, 0)}%`, 16, 44, c.shadedPct >= 90 ? k.ok : k.ac);
      captionBanner(x, k, s.season === 1 ? `High 72° summer sun blocked ${f(c.shadedPct, 0)}% by ${s.overhang} m overhang!` : `Low 28° winter sun ducks under overhang to warm interior floor!`, 312, k.am);
    },
  },

  {
    id: 'foundation_bearing',
    topic: 'Architecture & Structural Design',
    lvl: 'Intermediate',
    name: 'Foundation soil bearing & footing size',
    blurb: 'Spread a skyscraper column’s massive weight across wider concrete footings so soft clay won’t sink unevenly!',
    btn: 'Apply column load',
    dur: 2.8,
    snd: { w: 'triangle', a: 150, b: 260, d: 1.0 },
    vars: [
      ['colKn', 'Column load force', 400, 2400, 200, 1200, 'kN'],
      ['widthM', 'Square footing width B', 1.0, 5.0, 0.5, 2.0, 'm'],
    ],
    calc: (s) => {
      const area = s.widthM * s.widthM;
      const pressureKpa = s.colKn / area;
      const clayLimit = 150; // kPa safe clay bearing
      const safe = pressureKpa <= clayLimit;
      const settleCm = Math.max(0.5, (pressureKpa / clayLimit) * 3.2);
      return { area, pressureKpa, clayLimit, safe, settleCm };
    },
    formula: (s, c) => `Bearing Stress q = ${s.colKn} / ${f(c.area, 1)} m² = ${f(c.pressureKpa, 1)} kPa (Limit ≤ 150 kPa)`,
    main: (c) => ['Soil bearing stress', c.pressureKpa, 'kPa'],
    read: (c) => [
      ['Footing pad area', `${f(c.area, 1)} m²`],
      ['Clay status', c.safe ? `Safe Settlement (~${f(c.settleCm, 1)} cm) ✓` : `SOIL FAILURE (~${f(c.settleCm, 1)} cm sink)!`],
    ],
    idea: (s, c) =>
      `Why do buildings stand on wide "spread footings" underground? Soft clay holds up to ~150 kPa safely before squeezing sideways. Doubling a square footing’s width B multiplies area B² by 4×, slashing ground pressure down to ${f(c.pressureKpa, 1)} kPa!`,
    goal: G(
      'Safely carry a heavy 2,000 kN building column on 150 kPa clay soil (Stress ≤ 150 kPa).',
      ['Set Column Load Force = 2,000 kN.', 'Widen Square Footing Width B ≥ 4.0 m (16 m² pad).', 'Press Apply column load.'],
      ['2,000 / (4 × 4) = 125 kPa ≤ 150 kPa!'],
      (s, c) => s.colKn >= 2000 && c.safe,
      (s, c) => `Load=${s.colKn} kN, Stress=${f(c.pressureKpa, 1)} kPa. Set Load ≥ 2000 kN & Footing ≥ 4.0 m!`
    ),
    predict: Q(
      'If you double the width B of a square concrete footing pad from 2 m to 4 m, soil pressure underneath…',
      ['Drops to ONE-QUARTER (4× reduction, because Area = B²)', 'Drops by half', 'Stays identical'],
      0,
      'Snowshoes use this exact P = F / Area principle to walk across deep powder!'
    ),
    quiz: [
      Q('What happened to Pisa’s famous Leaning Tower in Italy?', ['Thin footings over uneven soft clay settled deeper on the south side than the north', 'Wind bent the marble', 'Earthquake rotated it instantly'], 0, 'Differential soil settlement tilted the tower over centuries!'),
      Q('On which soil type can engineers safely pour the NARROWEST footings?', ['Solid bedrock (>2,000 kPa)', 'Soft marsh peat (<40 kPa)', 'Loose wet clay (100 kPa)'], 0, 'High-capacity bedrock tolerates intense concentrated load.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0 : k.p;
      const sinkPx = c.safe ? p * 6 : p * 26;
      const padW = s.widthM * 48;
      const cx = 320;
      const groundY = 192;

      // Clay soil layers
      x.fillStyle = c.safe ? '#d9770633' : '#dc262633';
      x.fillRect(54, groundY, 532, 86);
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(54, groundY);
      x.lineTo(586, groundY);
      x.stroke();

      // Concrete column + wider footing
      x.fillStyle = '#94a3b8';
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.fillRect(cx - 26, 76 + sinkPx, 52, 92);
      x.strokeRect(cx - 26, 76 + sinkPx, 52, 92);
      x.fillRect(cx - padW / 2, 168 + sinkPx, padW, 24);
      x.strokeRect(cx - padW / 2, 168 + sinkPx, padW, 24);

      arrow(x, cx, 38, cx, 72 + sinkPx, k.no, 4);
      T(x, `${s.colKn} kN`, cx + 16, 62, k.no, 12, 'left', 'bold ');
      T(x, `Stress: ${f(c.pressureKpa, 1)} kPa (Limit 150 kPa)`, cx, 246, c.safe ? k.ok : k.no, 13, 'center', 'bold ');

      stepTag(x, k, 1, `Pad ${s.widthM}×${s.widthM} m = ${f(c.area, 1)} m²`, 16, 16, k.ac);
      stepTag(x, k, 2, c.safe ? 'Safe Bearing ✓' : 'Overstressed Clay!', 16, 44, c.safe ? k.ok : k.no);
      captionBanner(x, k, c.safe ? `Wide ${f(c.area, 1)} m² footing spreads ${s.colKn} kN cleanly to ${f(c.pressureKpa, 1)} kPa!` : `Overloaded (${f(c.pressureKpa, 1)} kPa > 150 kPa) — widen footing pad B!`, 312, c.safe ? k.ok : k.no);
    },
  },

  {
    id: 'earthquake_damper',
    topic: 'Architecture & Structural Design',
    lvl: 'Advanced',
    name: 'Tuned mass damper skyscraper sway',
    blurb: 'Suspend a 700-ton pendulum sphere inside Taipei 101’s crown—swing out of phase to cancel earthquake building sway!',
    btn: 'Strike quake tremor',
    dur: 3.6,
    snd: { w: 'sine', a: 90, b: 180, d: 1.4 },
    vars: [
      ['massT', 'Pendulum damper mass', 0, 900, 100, 600, 'tons'],
      ['quake', 'Seismic ground shake', 2, 10, 1, 6, 'mag'],
    ],
    calc: (s) => {
      const dampingGain = 1 - Math.min(0.76, (s.massT / 900) * 0.76);
      const swayCm = s.quake * 8.5 * dampingGain;
      const safe = swayCm <= 25;
      return { dampingGain, swayCm, safe };
    },
    formula: (s, c) => `Damper ${s.massT} t cuts sway by ${f((1 - c.dampingGain) * 100, 0)}% → Top Sway = ±${f(c.swayCm, 1)} cm`,
    main: (c) => ['Roof peak sway', c.swayCm, 'cm'],
    read: (c) => [
      ['Sway reduction', `${f((1 - c.dampingGain) * 100, 0)}% absorbed`],
      ['Tower comfort', c.safe ? 'Calm & Safe ✓' : 'SEVERE SWAY ALERT!'],
    ],
    idea: (s, c) =>
      `Why doesn’t a 500-meter supertall tower snap in typhoons or earthquakes? Hanging a massive ${s.massT}-ton steel pendulum near the top swings OPPOSITE to the building’s motion, draining vibrational kinetic energy into hydraulic shock absorbers and slashing sway to ±${f(c.swayCm, 1)} cm!`,
    goal: G(
      'Survive a strong Quake Magnitude 9 tremor while keeping skyscraper roof sway under 24 cm.',
      ['Set Seismic Ground Shake = 9.', 'Increase Pendulum Damper Mass ≥ 800 tons.', 'Press Strike quake tremor.'],
      ['At 800+ tons, hydraulic TMD damping absorbs over 67% of building sway!'],
      (s, c) => s.quake >= 9 && c.swayCm <= 24,
      (s, c) => `Quake=${s.quake}, Sway=±${f(c.swayCm, 1)} cm. Set Quake ≥ 9 and Damper ≥ 800 tons!`
    ),
    predict: Q(
      'In which direction does a tuned mass damper swing relative to the skyscraper roof when fighting wind/quake sway?',
      ['Out of phase (opposite direction) to push back against each sway peak', 'Locked welded rigid to the floor', 'Spinning in circles'],
      0,
      'Newton’s inertia keeps the heavy pendulum lagging behind and opposing the tower’s sway!'
    ),
    quiz: [
      Q('Where inside a tall skyscraper is a Tuned Mass Damper ALWAYS hung for maximum leverage?', ['Near the very top floors where horizontal sway amplitude is largest', 'Deep in the basement', 'Outside on the sidewalk'], 0, 'Top floors experience the greatest displacement and velocity.'),
      Q('Where does the absorbed sway energy actually go inside a Tuned Mass Damper system?', ['Converted cleanly into warm oil inside hydraulic piston shock absorbers', 'Sent back underground', 'Radiated as radio waves'], 0, 'Fluid dampers turn dangerous kinetic sway into harmless mild heat.'),
    ],
    draw(x, s, c, k) {
      const swayPx = k.t0 == null ? 0 : Math.sin(k.runClock * 5.5) * Math.min(38, c.swayCm * 0.8) * (1 - 0.5 * k.p);
      const baseX = 320;
      const topX = baseX + swayPx;

      // Skyscraper silhouette
      x.fillStyle = k.sf;
      x.strokeStyle = c.safe ? k.ink : k.no;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(baseX - 44, 276);
      x.lineTo(topX - 30, 82);
      x.lineTo(topX + 30, 82);
      x.lineTo(baseX + 44, 276);
      x.closePath();
      x.fill();
      x.stroke();

      // Floor lines
      x.strokeStyle = k.gr;
      x.lineWidth = 1;
      for (let fIdx = 1; fIdx <= 6; fIdx++) {
        const t = fIdx / 7;
        const fy = 276 - t * 194;
        const fx = baseX + swayPx * t;
        const hw = 44 - t * 14;
        x.beginPath();
        x.moveTo(fx - hw, fy);
        x.lineTo(fx + hw, fy);
        x.stroke();
      }

      // Tuned Mass Damper golden sphere inside crown
      if (s.massT > 0) {
        const ballX = topX - swayPx * 0.65;
        x.strokeStyle = k.ink;
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(topX, 88);
        x.lineTo(ballX, 134);
        x.stroke();
        const rad = 8 + (s.massT / 900) * 12;
        x.fillStyle = k.am;
        x.beginPath();
        x.arc(ballX, 134, rad, 0, 2 * P);
        x.fill();
        x.stroke();
      }

      stepTag(x, k, 1, `Damper ${s.massT} t · Quake ${s.quake}`, 16, 16, k.ac);
      stepTag(x, k, 2, `Peak Sway = ±${f(c.swayCm, 1)} cm`, 16, 44, c.safe ? k.ok : k.no);
      captionBanner(x, k, s.massT > 0 ? `${s.massT}-ton pendulum swings out of phase, cutting sway to ±${f(c.swayCm, 1)} cm!` : `No damper (0 tons) — skyscraper whips violently to ±${f(c.swayCm, 1)} cm!`, 312, c.safe ? k.ok : k.no);
    },
  },

  {
    id: 'geodesic_dome',
    topic: 'Architecture & Structural Design',
    lvl: 'Intermediate',
    name: 'Geodesic triangle dome & span-to-weight',
    blurb: 'Subdivide a dome into rigid geodesic triangles—watch clear span strength surge while structural strut weight stays feather-light!',
    btn: 'Test dome load',
    dur: 3.0,
    snd: { w: 'sine', a: 320, b: 640, d: 1.0 },
    vars: [
      ['freq', 'Geodesic frequency (1V..4V)', 1, 4, 1, 2, 'V'],
      ['snowKn', 'Roof snow load', 50, 300, 25, 125, 'kN'],
    ],
    calc: (s) => {
      const triCount = 10 * s.freq * s.freq;
      const strutLenM = 12 / s.freq;
      const maxLoadKn = 90 + s.freq * 75;
      const safe = s.snowKn <= maxLoadKn;
      const ratio = s.snowKn / maxLoadKn;
      return { triCount, strutLenM, maxLoadKn, safe, ratio };
    },
    formula: (s, c) => `${s.freq}V Dome (${c.triCount} triangles) · Strut Max = ${c.maxLoadKn} kN vs ${s.snowKn} kN Load`,
    main: (c) => ['Dome triangle count', c.triCount, 'tris'],
    read: (c) => [
      ['Max strut length', `${f(c.strutLenM, 1)} m`],
      ['Load margin', c.safe ? `${f(c.ratio * 100, 0)}% capacity ✓` : 'BUCKLE LIMIT EXCEEDED!'],
    ],
    idea: (s, c) =>
      `Buckminster Fuller popularized geodesic domes because triangles CANNOT deform without stretching or crushing a bar—unlike flimsy rectangles! Higher frequency (1V→4V) multiplies load-sharing triangles (${c.triCount} faces) and shortens struts so domes span stadiums with zero interior columns!`,
    goal: G(
      'Support a brutal 300 kN blizzard snow load safely using high-frequency geodesic triangulation.',
      ['Set Roof Snow Load = 300 kN.', 'Upgrade Geodesic Frequency to 3V or 4V.', 'Press Test dome load.'],
      ['3V gives 90 triangles and 315 kN capacity!'],
      (s, c) => s.snowKn >= 300 && c.safe,
      (s, c) => `Load=${s.snowKn} kN, Capacity=${c.maxLoadKn} kN. Set Snow = 300 kN & upgrade frequency ≥ 3V!`
    ),
    predict: Q(
      'Why do geodesic domes enclose the LARGEST indoor volume with the LEAST building surface material?',
      ['A sphere/hemisphere has minimum surface-area-to-volume ratio, and triangles share every load across all struts', 'Triangles weigh less than air', 'Steel melts together'],
      0,
      'Spheres beat boxes on surface-to-volume efficiency, saving ~30% material!'
    ),
    quiz: [
      Q('What happens when you double a geodesic dome’s diameter while keeping triangle strut geometry identical?', ['Surface area grows 4× while enclosed air volume jumps 8×', 'Volume shrinks', 'Weight drops to zero'], 0, 'Square-cube scaling makes giant domes remarkably lightweight per cubic meter!'),
      Q('Why does a triangle stay rigid with pinned hinges at all 3 corners while a 4-bar square flops flat?', ['A triangle’s three side lengths uniquely lock all three angles (SSS congruence)', 'Glue holds corners', 'Squares have heavier sides'], 0, 'Triangles are the ONLY naturally rigid polygon!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0 : k.p;
      const cx = 320;
      const cy = 252;
      const R = 136;

      // Dome hemisphere outline
      x.fillStyle = c.safe ? k.ac + '1A' : k.no + '1A';
      x.strokeStyle = c.safe ? k.ink : k.no;
      x.lineWidth = 3;
      x.beginPath();
      x.arc(cx, cy, R, P, 0);
      x.closePath();
      x.fill();
      x.stroke();

      // Triangulated geodesic mesh lines scaled by frequency
      const rings = s.freq + 1;
      x.strokeStyle = c.safe ? k.ac : k.no;
      x.lineWidth = 1.6;
      for (let r = 1; r <= rings; r++) {
        const yRow = cy - (r / rings) * R;
        const halfW = Math.sqrt(Math.max(0, R * R - Math.pow(cy - yRow, 2)));
        x.beginPath();
        x.moveTo(cx - halfW, yRow);
        x.lineTo(cx + halfW, yRow);
        x.stroke();

        const prevY = cy - ((r - 1) / rings) * R;
        const prevW = Math.sqrt(Math.max(0, R * R - Math.pow(cy - prevY, 2)));
        const segs = s.freq * 3;
        for (let i = 0; i < segs; i++) {
          const x1 = -prevW + (2 * prevW * i) / segs + cx;
          const x2 = -prevW + (2 * prevW * (i + 1)) / segs + cx;
          const xm = -halfW + (2 * halfW * (i + 0.5)) / segs + cx;
          x.beginPath();
          x.moveTo(x1, prevY);
          x.lineTo(xm, yRow);
          x.lineTo(x2, prevY);
          x.stroke();
        }
      }

      // Snow load arrows pressing crown
      if (k.t0 != null) {
        for (let i = -2; i <= 2; i++) {
          arrow(x, cx + i * 36, 78 + p * 12, cx + i * 36, 108 + p * 12, k.am, 2.5);
        }
      }

      stepTag(x, k, 1, `${s.freq}V · ${c.triCount} Triangles`, 16, 16, k.ac);
      stepTag(x, k, 2, `Load ${s.snowKn}/${c.maxLoadKn} kN`, 16, 44, c.safe ? k.ok : k.no);
      captionBanner(x, k, c.safe ? `${c.triCount} geodesic triangles distribute ${s.snowKn} kN cleanly around the hemisphere!` : `Overloaded (${s.snowKn} > ${c.maxLoadKn} kN) — increase Geodesic Frequency!`, 312, c.safe ? k.ok : k.no);
    },
  },

  // ================= RENEWABLE ENERGY & SMART GRIDS =================
  {
    id: 'wind_betz',
    topic: 'Renewable Energy & Smart Grids',
    lvl: 'Intermediate',
    name: 'Wind turbine & Betz 59.3% physics limit',
    blurb: 'Spin giant turbine blades into incoming wind—discover why stopping 100% of wind actually drops power to ZERO!',
    btn: 'Spin wind rotor',
    dur: 3.2,
    snd: { w: 'sine', a: 140, b: 280, d: 1.2 },
    vars: [
      ['windMs', 'Wind speed v', 4, 18, 1, 10, 'm/s'],
      ['slowFrac', 'Wind slowdown ratio (v₂/v₁)', 0.0, 0.9, 0.05, 0.35, ''],
    ],
    calc: (s) => {
      // Cp = 0.5 * (1 - b^2) * (1 + b) where b = v2/v1
      const b = s.slowFrac;
      const cpPct = 0.5 * (1 - b * b) * (1 + b) * 100;
      const rho = 1.225;
      const area = 2000; // ~25m blade radius
      const powerKw = (0.5 * rho * area * Math.pow(s.windMs, 3) * (cpPct / 100)) / 1000;
      return { cpPct, powerKw };
    },
    formula: (s, c) => `Cp = ${f(c.cpPct, 1)}% (Betz Max 59.3%) · Wind ${s.windMs} m/s → Output = ${fm(c.powerKw)} kW`,
    main: (c) => ['Aerodynamic efficiency Cp', c.cpPct, '%'],
    read: (c) => [
      ['Electrical power out', `${fm(c.powerKw)} kW`],
      ['Betz limit peak', '59.26% at v₂/v₁ = 1/3'],
    ],
    idea: (s, c) =>
      `Why can’t a wind turbine capture 100% of passing wind energy? If blades stopped air completely (v₂/v₁ = 0), stagnant air would pile up like a brick wall and force wind around the rotor! Albert Betz proved maximum harvest occurs when wind slows to exactly 1/3 speed behind blades (Cp = 59.3%)!`,
    goal: G(
      'Hit the golden Betz peak (> 58% efficiency) and generate ≥ 1,400 kW cleanly.',
      ['Tune Wind Slowdown Ratio v₂/v₁ right near 0.30–0.35.', 'Boost Wind Speed v ≥ 13 m/s.', 'Press Spin wind rotor.'],
      ['Try v₂/v₁ = 0.35 (Cp = 59.2%) and Wind = 13 m/s!'],
      (s, c) => c.cpPct >= 58 && c.powerKw >= 1400,
      (s, c) => `Cp=${f(c.cpPct, 1)}%, Power=${fm(c.powerKw)} kW. Aim for v₂/v₁ ≈ 0.33 and Wind ≥ 13 m/s!`
    ),
    predict: Q(
      'Why does electrical power from a wind turbine jump 8× higher when wind speed DOUBLES from 5 m/s to 10 m/s?',
      ['Kinetic wind power scales with the CUBE of wind speed (P ∝ v³)', 'Blades double in length', 'Air doubles in density'],
      0,
      'Twice the speed brings 2× air mass per second with 4× kinetic energy per kg → 2 × 4 = 8× power!'
    ),
    quiz: [
      Q('What happens to wind turbine output if you pitch the blades flat to block 100% of wind (v₂ = 0)?', ['Fresh wind simply flows AROUND the blocked disk, collapsing power toward zero', 'Power hits 100%', 'Blades spin infinitely fast'], 0, 'Air must keep flowing through the swept disk to deliver momentum.'),
      Q('Why are offshore ocean wind turbines mounted on 100+ meter towers?', ['Wind blows faster and smoother higher above surface friction, boosting v³ power hugely', 'So whales can swim under them', 'To avoid clouds'], 0, 'Even a 26% wind speed gain doubles available power!'),
    ],
    draw(x, s, c, k) {
      const rot = k.t0 == null ? 0 : k.runClock * (1.2 + s.windMs * 0.25);
      // Tower & spinning rotor left
      const hx = 172;
      const hy = 152;
      x.strokeStyle = k.ink;
      x.lineWidth = 8;
      x.beginPath();
      x.moveTo(hx, hy);
      x.lineTo(hx, 274);
      x.stroke();

      for (let i = 0; i < 3; i++) {
        const a = rot + (i * 2 * P) / 3;
        x.strokeStyle = k.ac;
        x.lineWidth = 6;
        x.beginPath();
        x.moveTo(hx, hy);
        x.lineTo(hx + Math.cos(a) * 66, hy + Math.sin(a) * 66);
        x.stroke();
      }
      x.fillStyle = k.ink;
      x.beginPath();
      x.arc(hx, hy, 7, 0, 2 * P);
      x.fill();

      // Animated Wind Streamtube + Betz Cp Meter on right
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(274, 78, 324, 192, 12);
      x.fill();
      x.stroke();
      T(x, 'Wind Streamtube & Wake Expansion', 436, 102, k.ink, 12.5, 'center', 'bold ');

      // Expanding wake streamlines (stalled/bypassed if slowFrac < 0.15)
      const drift = k.t0 == null ? 0 : k.runClock * s.windMs * 10;
      const wakeExpand = 18 + (1 - s.slowFrac) * 34;
      for (let i = -2; i <= 2; i++) {
        const yIn = 172 + i * 16;
        const yOut = 172 + i * (16 + wakeExpand * 0.45);
        x.strokeStyle = s.slowFrac < 0.12 ? k.no : k.ac;
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(292, yIn);
        x.bezierCurveTo(380, yIn, 430, yOut, 578, yOut);
        x.stroke();
        const px = 294 + ((drift + (i + 2) * 52) % 280);
        const t = (px - 294) / 280;
        x.fillStyle = x.strokeStyle;
        x.beginPath();
        x.arc(px, yIn + (yOut - yIn) * t, 3.5, 0, 2 * P);
        x.fill();
      }
      // Mini rotor gate inside streamtube
      x.fillStyle = k.ink;
      x.fillRect(424, 126, 8, 92);
      T(x, `v₁=${s.windMs} → v₂=${f(s.windMs * s.slowFrac, 1)} m/s`, 436, 250, c.cpPct >= 58 ? k.ok : k.ink, 12, 'center', 'bold ');

      stepTag(x, k, 1, `Cp = ${f(c.cpPct, 1)}% (Max 59.3%)`, 16, 16, k.ok);
      stepTag(x, k, 2, `Output = ${fm(c.powerKw)} kW`, 16, 44, k.ac);
      captionBanner(x, k, `Slowing wind to ${f(s.slowFrac * 100, 0)}% extracts ${f(c.cpPct, 1)}% (${fm(c.powerKw)} kW) — Betz optimum is 33%!`, 312, k.ok);
    },
  },

  {
    id: 'mppt_solar',
    topic: 'Renewable Energy & Smart Grids',
    lvl: 'Intermediate',
    name: 'Solar panel I-V curve & MPPT tracking',
    blurb: 'Sweep solar inverter load voltage from 0 V to open circuit—lock right onto the knee to harvest Peak Watts (MPPT)!',
    btn: 'Track max power point',
    dur: 3.0,
    snd: { w: 'sine', a: 360, b: 720, d: 1.0 },
    vars: [
      ['sunWm2', 'Sunlight irradiance', 200, 1000, 100, 900, 'W/m²'],
      ['loadV', 'Inverter load voltage', 2, 42, 2, 20, 'V'],
    ],
    calc: (s) => {
      const voc = 42;
      const isc = (s.sunWm2 / 1000) * 10;
      const curAt = (v: number) => Math.max(0, isc * (1 - Math.exp((v - voc) / 5.2)));
      const iLoad = curAt(s.loadV);
      const watts = s.loadV * iLoad;
      let bestW = 0;
      let bestV = 30;
      for (let v = 2; v <= 42; v += 0.5) {
        const w = v * curAt(v);
        if (w > bestW) {
          bestW = w;
          bestV = v;
        }
      }
      const capturePct = bestW > 0 ? (watts / bestW) * 100 : 0;
      return { voc, isc, iLoad, watts, bestW, bestV, curAt, capturePct };
    },
    formula: (s, c) => `P = ${s.loadV} V × ${f(c.iLoad, 2)} A = ${f(c.watts, 0)} W (${f(c.capturePct, 0)}% of ${f(c.bestW, 0)} W Peak)`,
    main: (c) => ['Panel power out', c.watts, 'W'],
    read: (c) => [
      ['Optimal MPPT voltage', `~${f(c.bestV, 1)} V (${f(c.bestW, 0)} W)`],
      ['Tracker efficiency', `${f(c.capturePct, 1)}% captured`],
    ],
    idea: (s, c) =>
      `A solar panel gives ZERO watts at short-circuit (0 V) AND ZERO watts at open-circuit (42 V)! Maximum Power Point Tracking (MPPT) electronics hunt continuously for the "knee" voltage (~${f(c.bestV, 1)} V) where V × I peaks at ${f(c.bestW, 0)} W!`,
    goal: G(
      'Lock onto the solar MPPT knee to capture ≥ 95% of peak power under full 1,000 W/m² sunlight.',
      ['Set Sunlight Irradiance = 1,000 W/m².', 'Tune Inverter Load Voltage right near 32–34 V.', 'Press Track max power point.'],
      ['Near 32–34 V, both current and voltage stay high before the steep drop!'],
      (s, c) => s.sunWm2 >= 1000 && c.capturePct >= 95,
      (s, c) => `Capturing ${f(c.capturePct, 0)}% (${f(c.watts, 0)} W). Set sun 1000 W/m² and tune V near ${f(c.bestV, 0)} V!`
    ),
    predict: Q(
      'Why does a smart MPPT charge controller harvest 25–30% more energy than wiring a 32 V solar panel straight to a 12 V battery?',
      ['MPPT lets the panel run at its peak ~32 V knee while converting excess volts into extra amps for the 12 V battery', 'It makes sunlight brighter', 'It cools the glass'],
      0,
      'Direct 12 V clamping wastes the entire upper voltage headroom!'
    ),
    quiz: [
      Q('How does changing sunlight intensity from 1000 W/m² to 500 W/m² mainly affect a solar panel’s I-V curve?', ['Short-circuit current cuts roughly in HALF while open-circuit voltage drops only slightly', 'Voltage doubles', 'Power stays 100% identical'], 0, 'Photon flux drives current proportionally!'),
      Q('At open circuit (nothing plugged into a solar panel), current I = 0 A. Total electrical power P = V × I is…', ['0 Watts', 'Maximum Watts', 'Infinite Watts'], 0, 'Zero current means zero power delivered.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const shownV = k.t0 == null ? s.loadV : 2 + (s.loadV - 2) * p;
      const curAt = c.curAt as (v: number) => number;
      const shownI = curAt(shownV);
      const shownW = shownV * shownI;
      const capNow = c.bestW > 0 ? (shownW / c.bestW) * 100 : 0;

      // Sun -> Solar Array -> MPPT Converter Box -> Spinning Electric Motor Wheel
      x.fillStyle = '#f59e0b';
      x.beginPath();
      x.arc(96, 110, 22, 0, 2 * P);
      x.fill();
      for (let i = 0; i < 3; i++) {
        arrow(x, 118, 126 + i * 12, 164, 152 + i * 10, k.am, Math.max(1.5, (s.sunWm2 / 1000) * 3.5));
      }

      // Tilted Solar Panel Array
      x.fillStyle = '#1e3a8a';
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.moveTo(148, 228);
      x.lineTo(186, 134);
      x.lineTo(256, 148);
      x.lineTo(218, 242);
      x.closePath();
      x.fill();
      x.stroke();
      T(x, `${s.sunWm2} W/m²`, 202, 264, k.ink, 11.5, 'center', 'bold ');

      // Cable to MPPT Box
      x.strokeStyle = capNow >= 95 ? k.ok : k.ac;
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(240, 192);
      x.lineTo(312, 192);
      x.stroke();

      // MPPT Tracker Controller
      x.fillStyle = k.sf;
      x.strokeStyle = capNow >= 95 ? k.ok : k.am;
      x.lineWidth = 3;
      x.beginPath();
      x.roundRect(312, 128, 146, 118, 12);
      x.fill();
      x.stroke();
      T(x, 'MPPT Tracker', 385, 154, k.ink, 13, 'center', 'bold ');
      T(x, `${f(shownV, 0)} V × ${f(shownI, 1)} A`, 385, 182, k.ac, 12.5, 'center', 'bold ');
      T(x, `${f(shownW, 0)} W`, 385, 218, capNow >= 95 ? k.ok : k.no, 24, 'center', 'bold ');

      // Output Wire & Spinning Load Motor Wheel
      x.strokeStyle = capNow >= 95 ? k.ok : k.mu;
      x.beginPath();
      x.moveTo(458, 192);
      x.lineTo(506, 192);
      x.stroke();
      const spin = k.t0 == null ? 0 : k.runClock * Math.max(0.5, (shownW / 300) * 9);
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.arc(544, 192, 38, 0, 2 * P);
      x.stroke();
      for (let i = 0; i < 4; i++) {
        const a = spin + (i * P) / 2;
        x.beginPath();
        x.moveTo(544, 192);
        x.lineTo(544 + Math.cos(a) * 32, 192 + Math.sin(a) * 32);
        x.stroke();
      }
      T(x, `${f(capNow, 0)}% Peak`, 544, 250, capNow >= 95 ? k.ok : k.am, 12.5, 'center', 'bold ');

      stepTag(x, k, 1, `Load ${s.loadV} V · Output ${f(c.watts, 0)} W`, 16, 16, k.am);
      stepTag(x, k, 2, `MPPT Capture = ${f(c.capturePct, 0)}%`, 16, 44, c.capturePct >= 95 ? k.ok : k.ac);
      captionBanner(x, k, `Peak power hits ~${f(c.bestV, 0)} V (${f(c.bestW, 0)} W) — too low V or open-circuit drops power!`, 312, c.capturePct >= 95 ? k.ok : k.am);
    },
  },

  {
    id: 'pumped_hydro',
    topic: 'Renewable Energy & Smart Grids',
    lvl: 'Beginner',
    name: 'Pumped-hydro mountain grid battery',
    blurb: 'Pump river water uphill during sunny noon surpluses and release it down steel penstocks at dusk to power cities!',
    btn: 'Release upper reservoir',
    dur: 3.4,
    snd: { w: 'sine', a: 180, b: 320, d: 1.3 },
    vars: [
      ['headM', 'Mountain drop height h', 60, 400, 20, 200, 'm'],
      ['flowM3', 'Turbine water flow', 20, 120, 10, 60, 'm³/s'],
    ],
    calc: (s) => {
      const rho = 1000;
      const g = 9.81;
      const eta = 0.88;
      const powerMw = (eta * rho * g * s.flowM3 * s.headM) / 1e6;
      const homes = Math.round(powerMw * 800);
      return { powerMw, homes };
    },
    formula: (s, c) => `P = ηρgQh = 0.88 × 1000 × 9.81 × ${s.flowM3} × ${s.headM} = ${f(c.powerMw, 1)} MW`,
    main: (c) => ['Hydro turbine output', c.powerMw, 'MW'],
    read: (c) => [
      ['Cities/homes powered', `~${fm(c.homes)} homes`],
      ['Round-trip grid efficiency', '~78–82% (decades lifespan)'],
    ],
    idea: (s, c) =>
      `Over 90% of Earth’s grid-scale energy storage isn’t lithium—it’s Pumped Hydro! Surplus midday solar pumps water up a mountain lake (E = mgh); at evening peak, gravity drives ${s.flowM3} m³/s down ${s.headM} m into turbines producing ${f(c.powerMw, 1)} MW in seconds!`,
    goal: G(
      'Generate at least 250 MW cleanly to light up 200,000+ evening homes.',
      ['Raise Mountain Drop Height ≥ 320 m.', 'Open Turbine Water Flow ≥ 90 m³/s.', 'Press Release upper reservoir.'],
      ['P = ηρgQh scales linearly with both drop head h and flow rate Q!'],
      (s, c) => c.powerMw >= 250,
      (s, c) => `Output = ${f(c.powerMw, 1)} MW. Raise height h ≥ 320 m and flow ≥ 90 m³/s!`
    ),
    predict: Q(
      'What form of energy stores solar electricity inside an upper mountain pumped-hydro reservoir?',
      ['Gravitational potential energy (m · g · h)', 'Nuclear fission', 'Static electricity'],
      0,
      'Water stays safely stored for days or months with zero self-discharge!'
    ),
    quiz: [
      Q('Doubling the vertical mountain drop height h (at fixed water flow Q) changes hydro power output by…', ['Doubling output (2×)', 'Quadrupling output', 'Halving output'], 0, 'P = ηρgQh is directly proportional to vertical head h.'),
      Q('Why do electric grids pair giant pumped-hydro dams with intermittent wind & solar farms?', ['To absorb midday surplus power and dispatch hundreds of megawatts within seconds during calm evenings', 'To desalinate river water', 'Because water conducts lightning'], 0, 'Fast-ramping hydro smooths solar duck curves effortlessly.'),
    ],
    draw(x, s, c, k) {
      // Upper mountain lake top-left -> sloping penstock pipe -> powerhouse turbine bottom-right
      x.fillStyle = k.gr;
      x.beginPath();
      x.moveTo(40, 120);
      x.lineTo(190, 120);
      x.lineTo(420, 260);
      x.lineTo(40, 260);
      x.closePath();
      x.fill();

      // Upper lake
      const lakeY = 104 - (s.headM / 400) * 24;
      x.fillStyle = k.ac + 'AA';
      x.fillRect(46, lakeY, 134, 120 - lakeY);
      T(x, `Upper Lake (${s.headM} m)`, 112, lakeY - 8, k.ac, 11.5, 'center', 'bold ');

      // Penstock pipe
      x.strokeStyle = k.ink;
      x.lineWidth = 14;
      x.beginPath();
      x.moveTo(176, 118);
      x.lineTo(424, 248);
      x.stroke();
      if (k.t0 != null) {
        flow(x, k.runClock * (s.flowM3 / 50), [[176, 118], [424, 248]], 0.7, '#bae6fd', 10, 1);
      }

      // Powerhouse generator
      x.fillStyle = k.sf;
      x.strokeStyle = k.ok;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(426, 214, 150, 56, 8);
      x.fill();
      x.stroke();
      T(x, `${f(c.powerMw, 1)} MW`, 501, 242, k.ok, 18, 'center', 'bold ');
      T(x, `~${fm(c.homes)} homes`, 501, 260, k.mu, 11, 'center', 'bold ');

      stepTag(x, k, 1, `Head ${s.headM} m · Flow ${s.flowM3} m³/s`, 16, 16, k.ac);
      stepTag(x, k, 2, `Output = ${f(c.powerMw, 1)} MW`, 16, 44, c.powerMw >= 250 ? k.ok : k.am);
      captionBanner(x, k, `Gravity drops ${s.flowM3} m³/s down ${s.headM} m into turbines — ${f(c.powerMw, 1)} MW clean grid power!`, 312, k.ac);
    },
  },

  {
    id: 'lithium_c_rate',
    topic: 'Renewable Energy & Smart Grids',
    lvl: 'Intermediate',
    name: 'Battery fast-charge C-rate & I²R heat loss',
    blurb: 'Crank EV fast-charging C-rate up—watch internal resistance heat skyrocket as I²R and battery stress spike!',
    btn: 'Start fast charge',
    dur: 3.0,
    snd: { w: 'triangle', a: 260, b: 520, d: 1.0 },
    vars: [
      ['crate', 'Charge speed (C-rate)', 0.5, 5.0, 0.5, 1.5, 'C'],
      ['rMohm', 'Internal resistance R', 10, 80, 10, 30, 'mΩ'],
    ],
    calc: (s) => {
      const capAh = 100; // 100 Ah pack
      const amps = s.crate * capAh;
      const chargeMin = 60 / s.crate;
      const rOhm = s.rMohm / 1000;
      const heatW = amps * amps * rOhm;
      const safe = heatW <= 1200;
      return { amps, chargeMin, heatW, safe };
    },
    formula: (s, c) => `${s.crate}C (${c.amps} A) → Heat Loss = I²R = ${fm(c.heatW)} W · Time ≈ ${f(c.chargeMin, 0)} min`,
    main: (c) => ['Internal waste heat', c.heatW, 'W'],
    read: (c) => [
      ['0→100% Ideal charge time', `${f(c.chargeMin, 0)} minutes`],
      ['Thermal safety', c.safe ? 'Liquid Cooling Easy ✓' : 'OVERHEATING RISK (I²R)!'],
    ],
    idea: (s, c) =>
      `Why don’t electric cars safely charge in 3 minutes? Because charging 2× faster doubles current I, which quadruples waste heat inside battery cells (P_heat = I²R)! At ${s.crate}C and ${s.rMohm} mΩ, cells roast with ${fm(c.heatW)} W of internal heat!`,
    goal: G(
      'Fast-charge a 100 Ah pack in ≤ 20 minutes (≥ 3C) WITHOUT overheating past 1,200 W!',
      ['Keep Internal Resistance ultra-low (R ≤ 10 mΩ via thick busbars & cool cells).', 'Set Charge Speed to 3.0C (20 min).', 'Press Start fast charge.'],
      ['300² × 0.010 Ω = 900 W — low internal resistance makes ultra-fast charging possible!'],
      (s, c) => c.chargeMin <= 20 && c.safe,
      (s, c) => `Time=${f(c.chargeMin, 0)} min, Heat=${fm(c.heatW)} W. Drop R to 10 mΩ and set 3.0C!`
    ),
    predict: Q(
      'If an EV fast-charger doubles charging current I from 150 A to 300 A, how much MORE heat builds inside the battery cells?',
      ['4× more heat (2² = 4, because P_loss = I²R)', '2× more heat', 'Half the heat'],
      0,
      'Joule heating scales with current SQUARED!'
    ),
    quiz: [
      Q('What does a "2C" charge rate mean for ANY battery pack regardless of size?', ['Full capacity charged in 1/2 hour (30 minutes)', 'Two Celsius degrees', 'Two cells only'], 0, 'C-rate = Current / Capacity; 1C = 1 hour, 2C = 0.5 hour, 4C = 15 min.'),
      Q('Why do EVs pre-heat frozen batteries to ~25 °C right before arriving at a Supercharger?', ['Cold batteries have high internal resistance R and risk lithium metal plating if fast-charged cold', 'To save windshield fluid', 'Warm batteries weigh less'], 0, 'Lowering internal R prevents excessive I²R loss and chemical degradation.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.35 : k.p;
      // Battery pack diagram left
      x.fillStyle = k.sf;
      x.strokeStyle = c.safe ? k.ink : k.no;
      x.lineWidth = 3;
      x.beginPath();
      x.roundRect(64, 102, 236, 134, 10);
      x.fill();
      x.stroke();
      x.fillStyle = c.safe ? k.ok : k.am;
      x.fillRect(72, 110, 220 * Math.min(1, 0.15 + p * 0.85), 118);
      T(x, `${s.crate}C · ${c.amps} A`, 182, 166, '#fff', 18, 'center', 'bold ');
      T(x, `R = ${s.rMohm} mΩ`, 182, 192, '#fff', 12, 'center', 'bold ');

      // Thermal Cutaway & Cooling Fan Gauge on right
      x.fillStyle = c.safe ? '#dcfce7' : '#fee2e2';
      x.strokeStyle = c.safe ? k.ok : k.no;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(334, 92, 260, 164, 12);
      x.fill();
      x.stroke();
      T(x, 'Cell Thermal Core', 464, 118, k.ink, 13, 'center', 'bold ');

      // Rising heat shimmer / I²R bar
      const heatFrac = Math.min(1, c.heatW / 5000);
      x.fillStyle = k.gr;
      x.fillRect(364, 136, 120, 26);
      x.fillStyle = c.safe ? k.ok : k.no;
      x.fillRect(364, 136, 120 * heatFrac, 26);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(364, 136, 120, 26);
      T(x, `${fm(c.heatW)} W`, 496, 154, c.safe ? k.ok : k.no, 15, 'left', 'bold ');

      // Cooling Fan spinning faster with heat
      const fanSpin = k.t0 == null ? 0 : k.runClock * (2 + heatFrac * 14);
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      for (let i = 0; i < 4; i++) {
        const a = fanSpin + (i * P) / 2;
        x.beginPath();
        x.moveTo(410, 212);
        x.lineTo(410 + Math.cos(a) * 24, 212 + Math.sin(a) * 24);
        x.stroke();
      }
      T(x, c.safe ? 'Cooling Comfortable ✓' : 'OVERHEAT ALERT!', 510, 216, c.safe ? k.ok : k.no, 12, 'center', 'bold ');

      stepTag(x, k, 1, `Charge Time = ${f(c.chargeMin, 0)} min`, 16, 16, k.ac);
      stepTag(x, k, 2, `I²R Heat = ${fm(c.heatW)} W`, 16, 44, c.safe ? k.ok : k.no);
      captionBanner(x, k, c.safe ? `Fast ${f(c.chargeMin, 0)}-min charge stays cool (${fm(c.heatW)} W)!` : `Warning: ${fm(c.heatW)} W thermal spike — lower internal R or C-rate!`, 312, c.safe ? k.ok : k.no);
    },
  },

  {
    id: 'geothermal_loop',
    topic: 'Renewable Energy & Smart Grids',
    lvl: 'Intermediate',
    name: 'Deep geothermal borehole heat engine',
    blurb: 'Drill deep into hot crustal granite—balance rock temperature against Carnot efficiency for 24/7 baseload clean power!',
    btn: 'Circulate brine loop',
    dur: 3.4,
    snd: { w: 'sine', a: 200, b: 360, d: 1.2 },
    vars: [
      ['depthKm', 'Drilling depth', 1.0, 6.0, 0.5, 3.5, 'km'],
      ['gradC', 'Rock gradient', 25, 65, 5, 45, '°C/km'],
    ],
    calc: (s) => {
      const rockC = 15 + s.depthKm * s.gradC;
      const rockK = rockC + 273;
      const coldK = 298; // 25 C surface condenser
      const carnotPct = (1 - coldK / rockK) * 100;
      const realEff = carnotPct * 0.55;
      const mw = Math.max(0, (rockC - 90) * 0.32);
      return { rockC, carnotPct, realEff, mw };
    },
    formula: (s, c) => `Rock = ${f(c.rockC, 0)} °C · Real Plant Eff = ${f(c.realEff, 1)}% → Baseload = ${f(c.mw, 1)} MW`,
    main: (c) => ['Geothermal rock temp', c.rockC, '°C'],
    read: (c) => [
      ['Net plant efficiency', `${f(c.realEff, 1)}%`],
      ['24/7 Baseload output', c.mw > 0 ? `${f(c.mw, 1)} MW steady ✓` : 'Too cool (<90 °C binary threshold)'],
    ],
    idea: (s, c) =>
      `Unlike intermittent wind and clouds, deep Earth heat runs 24/7/365! Drilling ${s.depthKm} km where rock warms ${s.gradC} °C/km taps ${f(c.rockC, 0)} °C bedrock, boiling binary working fluid to spin turbines at ${f(c.mw, 1)} MW with near-zero land footprint!`,
    goal: G(
      'Reach a superheated 250 °C+ reservoir generating ≥ 50 MW steady baseload clean electricity.',
      ['Pick volcanic/enhanced site gradient ≥ 50 °C/km.', 'Drill Depth ≥ 5.0 km.', 'Press Circulate brine loop.'],
      ['15 + 5.0 × 50 = 265 °C → >55 MW baseload power!'],
      (s, c) => c.rockC >= 250 && c.mw >= 50,
      (s, c) => `Temp=${f(c.rockC, 0)} °C, Power=${f(c.mw, 1)} MW. Drill ≥ 5.0 km in ≥ 50 °C/km rock!`
    ),
    predict: Q(
      'What makes Geothermal uniquely valuable compared to Solar & Wind on a clean electrical grid?',
      ['It runs 24 hours a day year-round regardless of darkness, rain, or calm winds', 'It only works at noon', 'It creates fossil oil'],
      0,
      'Geothermal provides firm 24/7 baseload renewable power!'
    ),
    quiz: [
      Q('How do Binary-Cycle geothermal plants generate electricity from moderate 120–160 °C rock water?', ['Hot brine heats a low-boiling secondary organic fluid so it flashes cleanly into vapor to spin turbines', 'They burn natural gas', 'Magnets pump mud'], 0, 'Closed-loop binary turbines prevent underground mineral scaling and emit zero gas!'),
      Q('Why does drilling 2× deeper dramatically raise geothermal plant efficiency?', ['Hotter deep rock boosts Carnot thermal gap (T_hot − T_cold)/T_hot', 'Surface air turns hotter', 'Gravity reverses'], 0, 'Thermodynamics always rewards higher boiler temperature.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.5 : k.p;
      // Ground layers left -> Powerhouse right
      x.fillStyle = '#94a3b833';
      x.fillRect(54, 120, 532, 48);
      x.fillStyle = '#d9770633';
      x.fillRect(54, 168, 532, 54);
      x.fillStyle = '#dc262644';
      x.fillRect(54, 222, 532, 54);

      const boreDepth = 120 + (s.depthKm / 6) * 142;
      // Cold injection pipe down left, hot steam pipe up right
      x.strokeStyle = k.ac;
      x.lineWidth = 6;
      x.beginPath();
      x.moveTo(160, 108);
      x.lineTo(160, boreDepth);
      x.stroke();

      x.strokeStyle = k.no;
      x.beginPath();
      x.moveTo(160, boreDepth);
      x.lineTo(310, boreDepth);
      x.lineTo(310, 108);
      x.stroke();

      if (k.t0 != null) {
        x.fillStyle = k.no;
        x.beginPath();
        x.arc(310, boreDepth - p * (boreDepth - 108), 5.5, 0, 2 * P);
        x.fill();
      }

      // Surface turbine box
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(140, 74, 210, 40, 8);
      x.fill();
      x.stroke();
      T(x, `Turbine: ${f(c.mw, 1)} MW (${f(c.rockC, 0)} °C)`, 245, 99, c.mw > 0 ? k.ok : k.mu, 12.5, 'center', 'bold ');

      T(x, `Depth ${s.depthKm} km · ${f(c.rockC, 0)} °C`, 460, Math.min(262, boreDepth), k.no, 12.5, 'center', 'bold ');

      stepTag(x, k, 1, `${s.depthKm} km · ${f(c.rockC, 0)} °C`, 16, 16, k.no);
      stepTag(x, k, 2, `24/7 Power = ${f(c.mw, 1)} MW`, 16, 44, c.mw >= 50 ? k.ok : k.am);
      captionBanner(x, k, c.mw > 0 ? `Looping down ${s.depthKm} km taps ${f(c.rockC, 0)} °C granite for ${f(c.mw, 1)} MW clean baseload power!` : `Below 90 °C threshold — drill deeper or pick hotter rock!`, 312, c.mw > 0 ? k.ok : k.no);
    },
  },

  {
    id: 'hvdc_transmission',
    topic: 'Renewable Energy & Smart Grids',
    lvl: 'Intermediate',
    name: 'HVDC power grid transmission & I²R loss',
    blurb: 'Ship 1,000 MW from remote desert solar farms across 500 km cables—step voltage sky-high to stop line heat waste!',
    btn: 'Energize power corridor',
    dur: 3.0,
    snd: { w: 'sine', a: 220, b: 440, d: 1.0 },
    vars: [
      ['kv', 'Transmission voltage', 50, 800, 50, 200, 'kV'],
      ['distKm', 'Corridor length', 100, 1000, 100, 500, 'km'],
    ],
    calc: (s) => {
      const powerW = 1e9; // 1000 MW
      const amps = powerW / (s.kv * 1000);
      const rTotal = s.distKm * 0.035; // 0.035 ohm/km double conductor
      const lossMw = Math.min(1000, (amps * amps * rTotal) / 1e6);
      const delivPct = Math.max(0, ((1000 - lossMw) / 1000) * 100);
      return { amps, lossMw, delivPct };
    },
    formula: (s, c) => `I = 1 GW / ${s.kv} kV = ${fm(c.amps)} A → Line Loss = ${f(c.lossMw, 1)} MW (${f(c.delivPct, 1)}% Delivered)`,
    main: (c) => ['Grid delivery efficiency', c.delivPct, '%'],
    read: (c) => [
      ['Line current I', `${fm(c.amps)} A`],
      ['Wire heat wasted', `${f(c.lossMw, 1)} MW`],
    ],
    idea: (s, c) =>
      `Why do cross-country power towers run at terrifying 500,000–800,000 Volts? Because sending 1,000 MW at 10× higher voltage slashes line current I by 10×—and since cable heat loss is I²R, losses plunge 100×! At ${s.kv} kV across ${s.distKm} km, ${f(c.delivPct, 1)}% arrives cleanly!`,
    goal: G(
      'Ship 1,000 MW across an ultra-long 1,000 km desert corridor with ≥ 95% arrival efficiency!',
      ['Set Corridor Length = 1,000 km.', 'Step Transmission Voltage ≥ 650 kV (ultra-high-voltage HVDC).', 'Press Energize power corridor.'],
      ['At 650+ kV, current drops near 1,500 A so losses stay under 5%!'],
      (s, c) => s.distKm >= 1000 && c.delivPct >= 95,
      (s, c) => `Distance=${s.distKm} km, Delivered=${f(c.delivPct, 1)}%. Set Distance=1000 km & Voltage ≥ 650 kV!`
    ),
    predict: Q(
      'If engineers upgrade a power line from 100 kV to 400 kV while carrying the exact same 1,000 MW of power, wire heat losses…',
      ['Drop by 16× (4² = 16 reduction!)', 'Increase 4×', 'Drop by 2×'],
      0,
      'Current drops 4×, so I²R drops 16×!'
    ),
    quiz: [
      Q('Why do 800 km+ undersea power cables use High-Voltage DC (HVDC) instead of alternating current (AC)?', ['Submerged cables act like huge capacitors that waste reactive AC charge every 60 Hz cycle, whereas DC loses zero capacitive energy', 'DC cables glow underwater', 'AC freezes saltwater'], 0, 'HVDC links offshore wind farms and nations cleanly across oceans!'),
      Q('What makes low-voltage home lines safe while power towers stay high-voltage?', ['Step-down transformers at neighborhood substations drop 500 kV cleanly down to 120/240 V right near homes', 'Homes convert volts to amps', 'Wires slow electrons down'], 0, 'Step-up → transmit → step-down is the backbone of modern electricity!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      // Solar station left -> High voltage line -> City right
      x.fillStyle = k.am + '33';
      x.strokeStyle = k.am;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(42, 126, 110, 88, 10);
      x.fill();
      x.stroke();
      T(x, '1,000 MW', 97, 166, k.ink, 14, 'center', 'bold ');
      T(x, `${s.kv} kV`, 97, 188, k.ac, 12, 'center', 'bold ');

      // Cable span
      x.strokeStyle = c.delivPct >= 95 ? k.ok : k.no;
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(152, 168);
      x.quadraticCurveTo(320, 198, 488, 168);
      x.stroke();
      T(x, `${s.distKm} km · ${fm(c.amps)} A · Loss ${f(c.lossMw, 1)} MW`, 320, 152, k.ink, 12, 'center', 'bold ');

      if (k.t0 != null) {
        const px = 152 + p * 336;
        const py = 168 + Math.sin(p * P) * 15;
        x.fillStyle = k.am;
        x.beginPath();
        x.arc(px, py, 6, 0, 2 * P);
        x.fill();
      }

      // City right
      x.fillStyle = k.sf;
      x.strokeStyle = c.delivPct >= 95 ? k.ok : k.no;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(488, 126, 110, 88, 10);
      x.fill();
      x.stroke();
      T(x, `${f(c.delivPct, 1)}%`, 543, 170, c.delivPct >= 95 ? k.ok : k.no, 20, 'center', 'bold ');
      T(x, 'Delivered', 543, 192, k.mu, 11, 'center', 'bold ');

      stepTag(x, k, 1, `Voltage = ${s.kv} kV (${fm(c.amps)} A)`, 16, 16, k.ac);
      stepTag(x, k, 2, `Efficiency = ${f(c.delivPct, 1)}%`, 16, 44, c.delivPct >= 95 ? k.ok : k.no);
      captionBanner(x, k, `Step-up to ${s.kv} kV slashes current to ${fm(c.amps)} A, saving ${f(c.delivPct, 1)}% over ${s.distKm} km!`, 312, c.delivPct >= 95 ? k.ok : k.no);
    },
  },
];
