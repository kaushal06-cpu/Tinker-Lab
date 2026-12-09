import type { SimDef } from '../types/sim';
import { G, Q } from '../utils/simLogic';
import { makeExpLab, f } from './expLabFactory';

export const SIMS_EXPAND_11: SimDef[] = [
  // ==================== THERMODYNAMICS & HEAT (+14 → 20) ====================
  makeExpLab({
    id: 'thermo_bimetallic_strip',
    topic: 'Thermodynamics & Heat',
    lvl: 'Beginner',
    name: 'Bimetallic thermostat curl switch',
    blurb: 'Bond brass and steel back-to-back—brass expands faster when heated, forcing the strip to curl and snap switches open!',
    btn: 'Heat bimetallic strip',
    vars: [['temp', 'Strip temperature', 20, 180, 10, 60, '°C']],
    calc: (s) => {
      const bendMm = f(Math.abs(s.temp - 25) * 0.14, 1);
      const tripped = s.temp >= 110;
      return { bendNum: Number(bendMm), tripped };
    },
    formula: (s, c) => `ΔT=${s.temp - 25}°C (Brass vs Steel Δα) → Tip Curl = ${c.bendNum} mm ${c.tripped ? '(SWITCH OPEN!)' : '(Closed)'}`,
    main: (c) => ['Tip deflection', c.bendNum, 'mm'],
    read: (c) => [
      ['Coil bend distance', `${c.bendNum} mm`],
      ['Toaster contact state', c.tripped ? 'Tripped OFF cleanly ✓' : 'Heating ON'],
    ],
    idea: (_s, c) =>
      `Brass stretches ~55% more per degree than steel! Welded side-by-side, heating forces brass onto the longer outside curve—curling ${c.bendNum} mm cleanly without any electronics!`,
    goal: G(
      'Trip the thermal safety cutout switch cleanly (deflection ≥ 12.0 mm).',
      ['Warm the bimetallic blade ≥ 115 °C.', 'Press Heat bimetallic strip.'],
      ['120 °C yields 13.3 mm curl past the trip peg!'],
      (_s, c) => c.tripped && c.bendNum >= 12,
      (_s, c) => `Bend=${c.bendNum} mm. Warm strip ≥ 115 °C to trip switch!`
    ),
    predict: Q('Which side faces the OUTSIDE of the curved arc when a Brass-Steel strip heats up?', ['Brass, because its higher thermal expansion coefficient grows longer!', 'Steel, because steel stays stiffer', 'Neither—it stays dead flat'], 0, 'Just like outer lanes on a running track are longer than inner lanes!'),
    quiz: [
      Q('Why do old dial thermostats use a coiled spiral bimetallic spring instead of a short flat strip?', ['Longer strip length multiplies tiny bending displacement into wide smooth dial sweeps!', 'Spirals store electricity', 'Spirals hold ice'], 0, 'Coiling packs huge length into a tiny wall box!'),
      Q('Railroad tracks leave small expansion gaps between summer rails so that…', ['Hot steel expansion doesn’t buckle rails sideways in summer heatwaves!', 'Trains brake faster', 'Rain drains'], 0, 'Thermal stress can warp solid steel tracks like ribbons without gaps!'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: `Steel (α=12 ppm)`,
      rightLbl: `Brass (α=19 ppm)`,
      leftVal: Math.round(100 + (s.temp - 20) * 0.25),
      rightVal: Math.round(100 + (s.temp - 20) * 0.45),
      unit: 'μm',
      tiltDeg: Math.min(24, (s.temp - 20) * 0.14),
      step1: `${s.temp} °C Heating`,
      step2: `${c.bendNum} mm Curl`,
      banner: 'Mismatch between Brass and Steel expansion bends heat straight into mechanical switching!',
    }),
  }),
  makeExpLab({
    id: 'thermo_entropy_mix',
    topic: 'Thermodynamics & Heat',
    lvl: 'Intermediate',
    name: 'Mixing coffee & entropy arrow of time',
    blurb: 'Pour cold milk into hot black coffee—heat flows one way toward equilibrium as total entropy climbs forever!',
    btn: 'Stir hot & cold',
    vars: [['hotC', 'Hot coffee temp', 50, 95, 5, 85, '°C'], ['milkPct', 'Cold milk fraction (4 °C)', 10, 50, 5, 25, '%']],
    calc: (s) => {
      const fM = s.milkPct / 100;
      const eqC = f((1 - fM) * s.hotC + fM * 4, 1);
      const dS = f((1 - fM) * Math.log((Number(eqC) + 273) / (s.hotC + 273)) + fM * Math.log((Number(eqC) + 273) / 277), 4);
      const entropyJ = Number(f(Number(dS) * 4184, 1));
      return { eqNum: Number(eqC), entropyJ };
    },
    formula: (s, c) => `Eq Temp=${c.eqNum}°C · Net Entropy Gain ΔS = +${c.entropyJ} J/(kg·K) > 0`,
    main: (c) => ['Mixed equilibrium', c.eqNum, '°C'],
    read: (c) => [
      ['Final drink temp', `${c.eqNum} °C`],
      ['Universe entropy gain ΔS', `+${c.entropyJ} J/K`],
    ],
    idea: (_s, c) =>
      `Heat energy never jumps backwards out of lukewarm coffee (${c.eqNum} °C) to re-separate boiling coffee and icy milk—mixed molecules hold vastly more microstates (+${c.entropyJ} J/K entropy)!`,
    goal: G(
      'Blend a smooth sippable 55–62 °C latte while maximizing mixed entropy ≥ +80 J/(kg·K).',
      ['Balance coffee near 80–90 °C with 30–40% cold milk.', 'Press Stir hot & cold.'],
      ['Try 85 °C coffee + 35% cold milk!'],
      (_s, c) => c.eqNum >= 55 && c.eqNum <= 62 && c.entropyJ >= 80,
      (_s, c) => `Mix=${c.eqNum}°C, ΔS=+${c.entropyJ} J/K. Aim for 55–62 °C & ΔS ≥ 80!`
    ),
    predict: Q('Why does a lukewarm cup of coffee NEVER spontaneously split itself back into a boiling half and a frozen ice cube?', ['Statistically, mixed thermal energy has trillions more molecular arrangements than separated hot/cold halves!', 'Coffee cups block cold atoms', 'Gravity pulls heat down'], 0, 'Thermodynamics’ Second Law is pure probability at atomic scale!'),
    quiz: [
      Q('Entropy S increases whenever two bodies at different temperatures reach thermal equilibrium because…', ['Heat entering cold fluid creates MORE entropy than identical heat leaving hot fluid removes!', 'Cold water loses mass', 'Energy is destroyed'], 0, 'ΔS = Q/T_cold − Q/T_hot is strictly positive whenever T_hot > T_cold!'),
      Q('An ideal reversible Carnot heat cycle achieves total net universe ΔS equal to…', ['Zero (0 J/K)', 'Infinity', '−100 J/K'], 0, 'Real irreversible mixing always creates ΔS > 0!'),
    ],
    viz: (s, c) => ({
      kind: 'particles',
      count: 26,
      speedScale: 0.7 + (c.eqNum / 95) * 1.8,
      chamberLbl: `${c.eqNum} °C Mix`,
      hotness: Math.min(1, c.eqNum / 95),
      step1: `${s.milkPct}% Cold Milk`,
      step2: `ΔS +${c.entropyJ} J/K`,
      banner: 'Molecular collisions spread fast hot kinetic energy irreversibly across cold molecules!',
    }),
  }),
  makeExpLab({
    id: 'thermo_dewpoint_cloud',
    topic: 'Thermodynamics & Heat',
    lvl: 'Beginner',
    name: 'Dew point & indoor window condensation',
    blurb: 'Chilled glass panes drop humid air below its saturation dew point—forcing invisible vapor into gleaming water droplets!',
    btn: 'Chill window pane',
    vars: [['roomC', 'Room air temp', 18, 30, 1, 22, '°C'], ['rh', 'Relative humidity', 20, 95, 5, 65, '%']],
    calc: (s) => {
      const dew = f(s.roomC - (100 - s.rh) / 5, 1);
      const paneC = 10;
      const fogged = Number(dew) >= paneC;
      return { dewNum: Number(dew), fogged, margin: Number(f(Number(dew) - paneC, 1)) };
    },
    formula: (s, c) => `Air ${s.roomC}°C @ ${s.rh}% RH → Dew Point ≈ ${c.dewNum}°C vs 10°C Glass`,
    main: (c) => ['Air dew point', c.dewNum, '°C'],
    read: (c) => [
      ['Condensation threshold', `${c.dewNum} °C`],
      ['10 °C window state', c.fogged ? 'Sweating & foggy drops!' : 'Crystal dry & clear ✓'],
    ],
    idea: (_s, c) =>
      `Cold air holds far less water vapor! Whenever a window pane cools below ${c.dewNum} °C, excess vapor condenses straight onto the glass—causing foggy bathroom mirrors and frosty mornings!`,
    goal: G(
      'Dehumidify indoor air enough to keep the 10 °C cold winter window completely clear & fog-free!',
      ['Lower Relative Humidity RH until Dew Point falls below 10.0 °C.', 'Press Chill window pane.'],
      ['At 22 °C room air, RH ≤ 35% puts dew point ≤ 9 °C!'],
      (_s, c) => !c.fogged && c.dewNum < 10,
      (_s, c) => `Dew point ${c.dewNum}°C ≥ 10°C glass -> fogging! Lower RH or warm room.`
    ),
    predict: Q('Why does a cold soda can suddenly grow wet beads on its outside in humid summer air?', ['The aluminum chills touching air below its dew point, condensing invisible water vapor right out of the room!', 'Water leaks through metal pores', 'Sugar pulls moisture'], 0, 'Warm humid air holds plenty of invisible water until chilled!'),
    quiz: [
      Q('At 100% Relative Humidity, the air temperature equals…', ['Exactly the Dew Point temperature!', 'Absolute zero', 'Twice the boiling point'], 0, 'That’s why morning fog forms right when outdoor temperature drops to the dew point!'),
      Q('Double-pane insulated windows prevent indoor fogging mainly because…', ['The inner glass surface stays warmer than the indoor dew point!', 'Glass absorbs water', 'Argon freezes mist'], 0, 'Trapped dry gas slows winter heat escape so inner glass stays warm!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Room Air', value: s.roomC, max: 35, text: `${s.roomC} °C`, col: '#ea580c' },
        { label: 'Dew Point', value: Math.max(0, c.dewNum), max: 35, text: `${c.dewNum} °C`, col: '#0284c7' },
        { label: 'Glass Pane', value: 10, max: 35, text: '10 °C', col: '#475569' },
      ],
      dialPct: s.rh / 100,
      dialTitle: 'Humidity RH',
      dialText: `${s.rh}%`,
      step1: `Dew Pt ${c.dewNum}°C`,
      step2: c.fogged ? 'Fogged Drops!' : 'Dry Glass ✓',
      banner: 'Keeping glass warmer than the dew point (or drying indoor air) stops condensation instantly!',
    }),
  }),
  makeExpLab({
    id: 'thermo_otto_comp',
    topic: 'Thermodynamics & Heat',
    lvl: 'Intermediate',
    name: 'Engine compression ratio & fuel efficiency',
    blurb: 'Squeezing fuel-air mixture tighter before ignition raises Otto-cycle efficiency—until knock sets a limit!',
    btn: 'Run cylinder stroke',
    vars: [['rc', 'Compression ratio r (Vol_max / Vol_min)', 6, 15, 1, 10, ':1']],
    calc: (s) => {
      const eta = f((1 - 1 / Math.pow(s.rc, 0.4)) * 100, 1);
      const knockRisk = s.rc >= 13;
      return { etaNum: Number(eta), knockRisk };
    },
    formula: (_s, c) => `η_Otto = 1 − r^(1−γ) → Ideal Thermal Efficiency = ${c.etaNum}%`,
    main: (c) => ['Otto cycle efficiency', c.etaNum, '%'],
    read: (c) => [
      ['Ideal thermal efficiency', `${c.etaNum}%`],
      ['Engine knock alert', c.knockRisk ? 'Pre-ignition knock risk!' : 'Smooth clean burn ✓'],
    ],
    idea: (_s, c) =>
      `Higher compression squeezes combustion gases tighter so expansion extracts more mechanical push (${c.etaNum}% theoretical)—modern direct-injection cars run right near 12:1 before fuel knocks!`,
    goal: G(
      'Achieve ≥ 62.0% ideal Otto efficiency WITHOUT triggering engine pre-ignition knock (r ≤ 12:1).',
      ['Raise compression ratio r to 11:1 or 12:1.', 'Press Run cylinder stroke.'],
      ['r = 12:1 reaches ~63.0% smoothly without knock!'],
      (_s, c) => c.etaNum >= 62 && !c.knockRisk,
      (_s, c) => c.knockRisk ? 'Ratio ≥ 13:1 triggers gasoline knock! Step back to 11–12:1.' : `Efficiency=${c.etaNum}%. Raise ratio closer to 12:1!`
    ),
    predict: Q('Why do Diesel engines achieve higher fuel economy than regular gasoline cars?', ['Diesels squeeze pure air up to ~18:1 compression without pre-ignition knock before injecting fuel!', 'Diesel burns cold', 'Diesel uses 3 gears'], 0, 'No fuel during compression = zero premature spark knock!'),
    quiz: [
      Q('In a real car engine, why isn’t actual efficiency the full ~63% Otto ideal?', ['Heat loss through cylinder walls, exhaust heat, and friction leave ~30–38% at the flywheel!', 'Gravity slows pistons', 'Spark plugs drain power'], 0, 'Hybrid Atkinson engines recover even more expansion work!'),
      Q('High-octane fuel doesn’t hold more calories—it simply…', ['Resists premature self-ignition knock under high cylinder compression!', 'Doubles engine RPM', 'Turns fuel blue'], 0, 'High-compression turbo engines require high octane strictly to prevent knock!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 6,
      xMax: 15,
      yMin: 40,
      yMax: 72,
      xLabel: 'Compression Ratio r',
      yLabel: 'Efficiency %',
      fn: (x) => (1 - 1 / Math.pow(x, 0.4)) * 100,
      curX: s.rc,
      curLabel: `r=${s.rc}:1 (${c.etaNum}%)`,
      targetY: 62,
      targetLabel: '62% Target',
      col: c.knockRisk ? '#dc2626' : '#ea580c',
      step1: `Ratio ${s.rc}:1`,
      step2: `${c.etaNum}% Work`,
      banner: 'Tighter compression before ignition extracts larger expansion work from every drop of fuel!',
    }),
  }),
  makeExpLab({
    id: 'thermo_black_albedo',
    topic: 'Thermodynamics & Heat',
    lvl: 'Beginner',
    name: 'Black vs white roof albedo & urban heat',
    blurb: 'Paint dark asphalt rooftops bright cool-white—bounce 80% of scorching noon sunbeams skyward instead of baking rooms!',
    btn: 'Expose roof to sun',
    vars: [['albedo', 'Roof solar reflectance (Albedo)', 0.05, 0.9, 0.05, 0.1, 'α']],
    calc: (s) => {
      const absorbedW = Math.round(950 * (1 - s.albedo));
      const roofC = f(26 + absorbedW * 0.052, 1);
      return { absorbedW, roofNum: Number(roofC) };
    },
    formula: (s, c) => `950 W/m² × (1 − ${f(s.albedo, 2)}) = ${c.absorbedW} W/m² Absorbed → Roof = ${c.roofNum}°C`,
    main: (c) => ['Summer roof temp', c.roofNum, '°C'],
    read: (c) => [
      ['Peak roof surface', `${c.roofNum} °C`],
      ['Solar heat trapped', `${c.absorbedW} W/m²`],
    ],
    idea: (_s, c) =>
      `Black tar roofs absorb 95% of noon sunshine and bake past 72 °C! Bright white elastomeric coatings reflect sunlight skyward, dropping roof heat right down to ${c.roofNum} °C and slashing AC bills!`,
    goal: G(
      'Slash sizzling rooftop summer temperature safely under 40.0 °C using cool reflective coatings!',
      ['Increase roof albedo reflectance ≥ 0.75.', 'Press Expose roof to sun.'],
      ['Albedo 0.80 absorbs only 190 W/m² (~35.9 °C)!'],
      (_s, c) => c.roofNum <= 40,
      (_s, c) => `Roof=${c.roofNum}°C is hot! Paint roof albedo ≥ 0.75!`
    ),
    predict: Q('On a sunny 32 °C summer day, wearing a crisp white shirt feels noticeably cooler than a black shirt because…', ['White fabric reflects most incoming visible sunlight (high albedo) while black absorbs it into heat!', 'White shirts trap ice', 'Black absorbs sound'], 0, 'Cool-roof city programs cut urban heat islands by several degrees!'),
    quiz: [
      Q('In winter snow climates, why does fresh snow keep daytime temperatures much colder than dark plowed soil?', ['Snow’s ~0.85 high albedo bounces sunlight straight back into space!', 'Snow conducts lightning', 'Soil glows'], 0, 'Ice-albedo feedback amplifies polar warming whenever white snow melts!'),
      Q('Astronaut spacesuits use bright white outer fabrics primarily to…', ['Reflect brutal unfiltered sunlight in space so astronauts don’t overheat!', 'Glow in dark', 'Block gravity'], 0, 'In vacuum, radiation is the main heat path!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 30,
      outDeg: 30,
      transmitPct: Math.round(s.albedo * 100),
      mediumLbl: `${Math.round(s.albedo * 100)}% Reflected`,
      col: '#f59e0b',
      step1: `Albedo ${f(s.albedo, 2)}`,
      step2: `Roof ${c.roofNum}°C`,
      banner: 'High-albedo cool roofs bounce scorching solar photons cleanly away before heating the building!',
    }),
  }),
  makeExpLab({
    id: 'thermo_wind_chill',
    topic: 'Thermodynamics & Heat',
    lvl: 'Beginner',
    name: 'Wind chill convective heat loss',
    blurb: 'Moving winter wind rips away your thin cozy blanket of warm skin air—freezing bare cheeks dramatically faster!',
    btn: 'Gust freezing wind',
    vars: [['airC', 'Calm air temperature', -20, 5, 1, -5, '°C'], ['windKph', 'Wind speed', 5, 70, 5, 30, 'km/h']],
    calc: (s) => {
      const v016 = Math.pow(s.windKph, 0.16);
      const wc = f(13.12 + 0.6215 * s.airC - 11.37 * v016 + 0.3965 * s.airC * v016, 1);
      return { wcNum: Number(wc), frostRisk: Number(wc) <= -20 };
    },
    formula: (s, c) => `Air ${s.airC}°C @ ${s.windKph} km/h → Wind Chill Feels Like ${c.wcNum}°C`,
    main: (c) => ['Wind chill temp', c.wcNum, '°C'],
    read: (c) => [
      ['Feels-like temperature', `${c.wcNum} °C`],
      ['Skin safety alert', c.frostRisk ? 'High frostbite hazard!' : 'Safe with windbreaker ✓'],
    ],
    idea: (_s, c) =>
      `Calm air traps a warm 1 mm boundary layer over skin; 40 km/h gusts strip it away continuously, making skin lose heat as fast as calm ${c.wcNum} °C air!`,
    goal: G(
      'See how blocking wind keeps "feels-like" warmth safely milder than −10.0 °C even on a −5 °C winter ridge!',
      ['Set air temperature to −5 °C and drop exposed wind speed down ≤ 10 km/h (with a windproof shell).', 'Press Gust freezing wind.'],
      ['At −5 °C and 5 km/h calm breeze, feels-like stays −7.2 °C!'],
      (s, c) => s.airC <= -5 && c.wcNum > -10,
      (s, c) => `Feels like ${c.wcNum}°C @ ${s.windKph} km/h. Cut wind speed ≤ 10 km/h at −5 °C!`
    ),
    predict: Q('Can wind chill at −5 °C freeze a bottle of water colder than −5 °C?', ['No! Wind speeds UP cooling toward −5 °C, never below the actual air temperature!', 'Yes—down to −25 °C', 'Only saltwater freezes'], 0, 'Thermodynamics forbids cooling an object below its ambient air without evaporation!'),
    quiz: [
      Q('How does a windproof jacket keep hikers warm in fierce winter gusts?', ['It preserves your body’s warm boundary air pocket by blocking forced convection!', 'Nylon makes heat', 'It attracts sunbeams'], 0, 'Fleece traps still air; outer shells stop wind stripping it!'),
      Q('Blowing across hot soup cools it faster because forced air currents…', ['Sweep rising steam and heated air away continually, boosting convective heat transfer!', 'Add cold nitrogen', 'Shrink the spoon'], 0, 'Forced convection cuts boundary-layer insulation dramatically!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: '37°C Skin',
      loadLbl: `${s.airC}°C Gust`,
      flowSpeed: 0.5 + (s.windKph / 70) * 1.9,
      dotCount: 4,
      col: c.frostRisk ? '#2563eb' : '#0ea5e9',
      gaugePct: Math.min(1, Math.max(0.1, (10 - c.wcNum) / 45)),
      step1: `${s.windKph} km/h Wind`,
      step2: `Feels ${c.wcNum}°C`,
      banner: 'Faster winds strip warm boundary air off skin, accelerating heat drain cleanly into winter air!',
    }),
  }),
  makeExpLab({
    id: 'thermo_vacuum_flask',
    topic: 'Thermodynamics & Heat',
    lvl: 'Beginner',
    name: 'Vacuum thermos triple heat barrier',
    blurb: 'Strip air out between stainless steel walls, silver the inner mirror, and cap the lid—defeat conduction, convection, AND radiation!',
    btn: 'Test thermos drink',
    vars: [['vacPct', 'Wall vacuum seal quality', 0, 100, 10, 95, '%'], ['silverPct', 'Inner silver mirror reflection', 10, 98, 8, 90, '%']],
    calc: (s) => {
      const lossW = f(14 * (1 - 0.85 * (s.vacPct / 100)) + 5 * (1 - s.silverPct / 100), 1);
      const hotHrs = f(28 / Number(lossW), 1);
      return { lossNum: Number(lossW), hotHrs: Number(hotHrs) };
    },
    formula: (_s, c) => `Leakage=${c.lossNum} W → Coffee Stays Piping Hot (>60°C) for ${c.hotHrs} hrs!`,
    main: (c) => ['Piping hot retention', c.hotHrs, 'hrs'],
    read: (c) => [
      ['Total heat leak', `${c.lossNum} W`],
      ['Hot beverage hold time', `${c.hotHrs} hours`],
    ],
    idea: (_s, c) =>
      `A vacuum eliminates molecules needed for conduction and convection; shiny mirror walls bounce infrared photons back inside—stretching hot soup warmth to ${c.hotHrs} hours!`,
    goal: G(
      'Engineer an all-day thermos keeping coffee piping hot for ≥ 10.0 hours!',
      ['Pull vacuum seal ≥ 90% and mirror inner walls ≥ 90%.', 'Press Test thermos drink.'],
      ['100% vacuum + 98% silver mirror achieves > 12 hrs!'],
      (_s, c) => c.hotHrs >= 10,
      (_s, c) => `Hot only ${c.hotHrs} hrs (${c.lossNum} W leak). Raise vacuum & silver mirror!`
    ),
    predict: Q('Why does a broken thermos lose its insulating power immediately if a tiny pinhole lets air fill the middle space?', ['Air restores gas convection and conduction straight across the inner and outer walls!', 'Air weighs down lid', 'Mirror rusts immediately'], 0, 'Only vacuum stops molecular heat bouncing!'),
    quiz: [
      Q('Which of the three heat transfer modes CAN cross an empty outer-space vacuum inside a thermos?', ['Infrared thermal radiation (solved by shiny silver lining!)', 'Gas convection', 'Metal conduction'], 0, 'That’s why space satellites use shiny gold/silver foil!'),
      Q('Keeping the plastic screw lid tightly shut on a thermos primarily blocks…', ['Rising hot steam & humid convective air currents escaping from the top!', 'Radiation through floor', 'Earth gravity'], 0, 'Even the best vacuum loses heat fast out an open neck!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `Vacuum (${s.vacPct}%)`,
      midLbl: `Mirror (${s.silverPct}%)`,
      botLbl: `Leak: ${c.lossNum} W`,
      passPct: Math.max(0.05, c.lossNum / 18),
      colTop: '#334155',
      colMid: '#eab308',
      colBot: '#ef4444',
      step1: `Vac ${s.vacPct}% + Foil`,
      step2: `Hot ${c.hotHrs} hrs ✓`,
      banner: 'Vacuum blocks air collisions while mirror lining bounces infrared radiation cleanly back in!',
    }),
  }),
  makeExpLab({
    id: 'thermo_pressure_cooker',
    topic: 'Thermodynamics & Heat',
    lvl: 'Intermediate',
    name: 'Pressure cooker boiling elevation',
    blurb: 'Seal steam inside a heavy pot lid—higher pressure raises water’s boiling temperature past 120 °C so beans cook 3× faster!',
    btn: 'Build pot pressure',
    vars: [['gaugePsi', 'Steam valve pressure (gauge)', 0, 15, 1, 12, 'psi']],
    calc: (s) => {
      const boilC = f(100 + s.gaugePsi * 1.4, 1);
      const cookMin = Math.round(60 / Math.pow(2, (Number(boilC) - 100) / 10));
      return { boilNum: Number(boilC), cookMin };
    },
    formula: (s, c) => `${s.gaugePsi} psi Seal → Boiling Point = ${c.boilNum}°C · Beans Done in ${c.cookMin} min!`,
    main: (c) => ['Boiling temperature', c.boilNum, '°C'],
    read: (c) => [
      ['Pressurized water boiling pt', `${c.boilNum} °C`],
      ['Dried bean simmer time', `${c.cookMin} min`],
    ],
    idea: (_s, c) =>
      `Open pots stop rising at 100 °C because steam bubbles escape! Sealing 15 psi overhead squeezes vapor back down, raising boiling temperature to ${c.boilNum} °C and doubling cooking speed every +10 °C!`,
    goal: G(
      'Cook tough dried beans under 16 minutes by raising boiling water cleanly ≥ 120.0 °C.',
      ['Lock pressure relief valve at 14–15 psi.', 'Press Build pot pressure.'],
      ['15 psi reaches 121.0 °C (~14 min cook time)!'],
      (_s, c) => c.boilNum >= 120 && c.cookMin <= 16,
      (_s, c) => `Boil=${c.boilNum}°C (${c.cookMin} min). Push valve ≥ 15 psi!`
    ),
    predict: Q('Why do hikers atop 4,500 m mountains struggle to boil pasta in an open pot?', ['Thinner mountain air drops water’s boiling point near ~85 °C so noodles cook excruciatingly slowly!', 'Mountain water freezes at 85°C', 'Stoves lose oxygen only'], 0, 'Less atmospheric weight = easier bubble escape = lower boiling temperature!'),
    quiz: [
      Q('Hospital surgical autoclaves sterilize instruments using pressurized steam at 121 °C because…', ['Tough bacterial spores survive 100 °C boiling water easily, but collapse rapidly above 121 °C!', '100 °C turns steel dark', 'Steam weighs more'], 0, 'Standard hospital autoclaves run right at 15 psi (121 °C)!'),
      Q('Why does a pressure cooker rattle & hiss steadily through its little top weight?', ['Excess steam vents right when internal pressure reaches the safe spring/weight limit!', 'Air sucks inward', 'Water freezes'], 0, 'That steady whistle proves the self-regulating pressure safety limit works!'),
    ],
    viz: (s, c) => ({
      kind: 'particles',
      count: 14 + Math.round(s.gaugePsi * 0.9),
      speedScale: 1.0 + (c.boilNum - 90) / 25,
      chamberLbl: `${c.boilNum}°C · ${s.gaugePsi} psi`,
      hotness: Math.min(1, (c.boilNum - 90) / 35),
      step1: `${s.gaugePsi} psi Lid Seal`,
      step2: `${c.boilNum}°C (${c.cookMin}m)`,
      banner: 'Trapped steam pressure forces water hotter past 100 °C, speeding kitchen chemistry!',
    }),
  }),
  makeExpLab({
    id: 'thermo_seebeck_peltier',
    topic: 'Thermodynamics & Heat',
    lvl: 'Advanced',
    name: 'Thermoelectric Seebeck generator',
    blurb: 'Hold a glowing candle under one side of a semiconductor tile and ice on the other—temperature difference directly drives electric volts!',
    btn: 'Power Seebeck tile',
    vars: [['dT', 'Hot-to-cold temperature gap ΔT', 10, 140, 10, 70, '°C']],
    calc: (s) => {
      const mV = Math.round(s.dT * 42);
      const powerMw = f((mV * mV) / 4000, 1);
      return { mV, powerNum: Number(powerMw) };
    },
    formula: (s, c) => `ΔT=${s.dT}°C × 42 mV/K → Open Voltage = ${c.mV} mV · Power = ${c.powerNum} mW`,
    main: (c) => ['Generated voltage', c.mV, 'mV'],
    read: (c) => [
      ['Seebeck output', `${c.mV} mV (${f(c.mV / 1000, 2)} V)`],
      ['Clean load power', `${c.powerNum} mW`],
    ],
    idea: (_s, c) =>
      `No moving turbines needed! Warm electrons diffuse fast away from the hot plate toward the ice side, pumping continuous DC electricity (${c.mV} mV) across Voyager space probes powered by plutonium decay!`,
    goal: G(
      'Spin a campfire stove USB fan cleanly by reaching ≥ 5.0 V (5,000 mV) with ≥ 6,000 mW power!',
      ['Drive the hot-to-cold ΔT temperature gap ≥ 120 °C.', 'Press Power Seebeck tile.'],
      ['ΔT = 120 °C produces 5,040 mV and 6,350 mW!'],
      (_s, c) => c.mV >= 5000,
      (_s, c) => `Output ${c.mV} mV. Grow temperature gap ΔT ≥ 120 °C!`
    ),
    predict: Q('Why do outer-planet spacecraft like Voyager & Curiosity Mars Rover rely on Seebeck thermoelectric generators instead of solar panels?', ['Sunlight out past Jupiter & Saturn is dozens of times too weak, while plutonium heat + cold space runs nonstop for 50+ years!', 'Solar cells freeze solid', 'Planets block batteries'], 0, 'RTG nuclear-Seebeck generators power every deep outer-solar-system probe!'),
    quiz: [
      Q('Running current IN REVERSE through a Seebeck module (the Peltier effect) causes…', ['One ceramic face to freeze icy cold while the opposite face heats sizzling hot!', 'Light emission only', 'Zero thermal change'], 0, 'Solid-state mini beverage coolers & DNA PCR cyclers work this way!'),
      Q('Why does a Seebeck generator STOP producing electricity if you let both sides warm up to the exact same 90 °C temperature?', ['Zero ΔT removes the thermal electron diffusion push—only temperature DIFFERENCE drives power!', 'Heat melts wires', 'Electrons boil'], 0, 'Heat engines always need both a hot source AND a cold sink!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: `Hot +${s.dT}°C`,
      loadLbl: `${c.mV} mV Fan`,
      flowSpeed: 0.4 + (s.dT / 140) * 1.8,
      col: '#d97706',
      gaugePct: Math.min(1, c.mV / 5800),
      step1: `ΔT = ${s.dT} °C`,
      step2: `${c.powerNum} mW Out`,
      banner: 'Hot-to-cold electron diffusion generates solid-state electricity directly with zero moving blades!',
    }),
  }),
  makeExpLab({
    id: 'thermo_radiator_fins',
    topic: 'Thermodynamics & Heat',
    lvl: 'Intermediate',
    name: 'CPU heatsink fin surface cooling',
    blurb: 'Slice a solid aluminum block into dozens of thin tall fins—multiply surface area touching air so processors stay cool under heavy gaming!',
    btn: 'Benchmark CPU fins',
    vars: [['fins', 'Number of aluminum cooling fins', 2, 36, 2, 12, 'fins'], ['watt', 'CPU thermal power', 35, 180, 15, 95, 'W']],
    calc: (s) => {
      const rTh = f(0.15 + 3.2 / s.fins, 2);
      const cpuC = f(25 + s.watt * Number(rTh), 1);
      return { rTh: Number(rTh), cpuNum: Number(cpuC), safe: Number(cpuC) <= 75 };
    },
    formula: (s, c) => `25°C Ambient + (${s.watt}W × ${c.rTh}°C/W) = CPU Die ${c.cpuNum}°C!`,
    main: (c) => ['CPU core temp', c.cpuNum, '°C'],
    read: (c) => [
      ['Silicon core temperature', `${c.cpuNum} °C`],
      ['Thermal resistance', `${c.rTh} °C/W`],
    ],
    idea: (_s, c) =>
      `Convection cooling scales directly with surface area touching cool air! Slicing aluminum into thin fins lowers thermal resistance to ${c.rTh} °C/W—preventing 100 °C thermal throttling!`,
    goal: G(
      'Keep a roaring 125 W gaming processor safely chilled under 65.0 °C!',
      ['Set CPU load ≥ 125 W and add enough aluminum fins so core temp ≤ 65 °C.', 'Press Benchmark CPU fins.'],
      ['At 125 W, ≥ 20–24 fins keeps CPU smoothly below 63 °C!'],
      (s, c) => s.watt >= 125 && c.cpuNum <= 65,
      (s, c) => s.watt < 125 ? 'Set CPU power ≥ 125 W first!' : `CPU sizzling at ${c.cpuNum}°C! Add more cooling fins!`
    ),
    predict: Q('Why do thin copper or aluminum heatpipes beat thick solid plastic blocks on electronics coolers?', ['High thermal conductivity conducts heat swiftly out to massive fin area before silicon overheats!', 'Plastic melts at 26°C', 'Aluminum radiates light'], 0, 'Fast conduction + giant fin convection area = cool silicon!'),
    quiz: [
      Q('Why do computer builders spread a paper-thin dab of thermal paste between CPU and heatsink?', ['Microscopic air pockets insulate badly; paste fills gaps for crisp metal contact!', 'Paste turns into glue', 'Paste cools electricity'], 0, 'Air conducts heat ~30× worse than thermal compound!'),
      Q('If fins are packed TOO close (< 0.5 mm apart) without a strong fan, what happens?', ['Boundary layers choke air movement right between fins, trapping hot air!', 'Fins absorb cold', 'Electricity shorts'], 0, 'That’s why fanless coolers space fins wide, while high-RPM radiators pack dense fins!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Ambient', value: 25, max: 110, text: '25 °C', col: '#0284c7' },
        { label: 'CPU Temp', value: Math.min(110, c.cpuNum), max: 110, text: `${c.cpuNum} °C`, col: c.safe ? '#059669' : '#dc2626' },
      ],
      dialPct: Math.min(1, s.fins / 36),
      dialTitle: 'Fin Area',
      dialText: `${s.fins} fins`,
      step1: `${s.watt}W @ ${s.fins} Fins`,
      step2: c.safe ? `${c.cpuNum}°C Cool ✓` : 'Throttling!',
      banner: 'More cooling fins slash thermal resistance, dumping CPU watts rapidly into passing airflow!',
    }),
  }),
  makeExpLab({
    id: 'thermo_adiabatic_pump',
    topic: 'Thermodynamics & Heat',
    lvl: 'Intermediate',
    name: 'Bicycle pump adiabatic compression heat',
    blurb: 'Slam a bike pump down fast—compressing air faster than heat can escape spikes gas temperature past 200 °C!',
    btn: 'Slam bike pump',
    vars: [['compX', 'Fast volume squeeze factor (V1/V2)', 1.5, 10, 0.5, 4, '×']],
    calc: (s) => {
      const tempK = 295 * Math.pow(s.compX, 0.4);
      const tempC = f(tempK - 273.15, 1);
      return { tempNum: Number(tempC), fire: Number(tempC) >= 240 };
    },
    formula: (s, c) => `22°C × ${f(s.compX, 1)}^(γ−1) → Nozzle Air Temp = ${c.tempNum}°C!`,
    main: (c) => ['Compressed gas temp', c.tempNum, '°C'],
    read: (c) => [
      ['Adiabatic air temperature', `${c.tempNum} °C`],
      ['Fire piston ignition test', c.fire ? 'Ignites cotton tinder! ✓' : 'Warm metal nozzle'],
    ],
    idea: (_s, c) =>
      `Pushing the plunger does mechanical work W directly onto bouncing air molecules—raising internal kinetic energy straight to ${c.tempNum} °C! That’s how fire pistons & diesel engines ignite without sparks!`,
    goal: G(
      'Ignite dry cotton tinder purely by squeezing air adiabatically past 250 °C (Fire Piston physics)!',
      ['Slam compression squeeze ≥ 8.0× inside the fast piston.', 'Press Slam bike pump.'],
      ['8.5× compression spikes air temperature cleanly past 260 °C!'],
      (_s, c) => c.tempNum >= 250,
      (_s, c) => `Gas reached ${c.tempNum}°C. Squeeze ≥ 8.5× faster to ignite tinder!`
    ),
    predict: Q('Why does a spray-paint or CO₂ inflator can turn icy cold in your hand while spraying rapidly?', ['Rapid adiabatic gas expansion spends internal molecular thermal energy pushing outside air away!', 'Propellant eats heat from light', 'Metal attracts frost'], 0, 'Compression heats gas; rapid expansion chills gas!'),
    quiz: [
      Q('Rising humid air expanding smoothly in the upper sky cools adiabatically—creating…', ['Puffy white cumulus clouds once cooling hits the dew point!', 'Lightning sparks first', 'Ozone holes'], 0, 'Cloud bases sit flat right at the adiabatic lifting condensation altitude!'),
      Q('Why does a bike pump nozzle feel hotter after rapid hard pumping than super-slow pumping?', ['Rapid strokes allow zero time for heat to leak out through brass walls (truly adiabatic!)', 'Friction doubles', 'Air weighs more'], 0, 'Slow isothermal pumping lets warmth escape quietly into the room!'),
    ],
    viz: (s, c) => ({
      kind: 'particles',
      count: Math.round(12 + s.compX * 2),
      speedScale: 0.9 + (c.tempNum / 260) * 2.0,
      chamberLbl: `${c.tempNum}°C (${f(s.compX, 1)}×)`,
      hotness: Math.min(1, c.tempNum / 260),
      step1: `${f(s.compX, 1)}× Fast Squeeze`,
      step2: c.fire ? 'Sparkless Fire! ✓' : `${c.tempNum} °C`,
      banner: 'Piston work slams directly into molecular speed during rapid adiabatic compression!',
    }),
  }),
  makeExpLab({
    id: 'thermo_evap_sweat',
    topic: 'Thermodynamics & Heat',
    lvl: 'Beginner',
    name: 'Evaporative sweat cooling breeze',
    blurb: 'Each gram of sweat evaporating off hot skin steals 2,260 Joules of body heat—far outperforming dry air cooling alone!',
    btn: 'Evaporate sweat',
    vars: [['sweatG', 'Sweat evaporated per min', 2, 25, 1, 10, 'g/min'], ['humidPct', 'Outdoor air humidity', 15, 95, 5, 35, '%']],
    calc: (s) => {
      const effFactor = Math.max(0.05, (100 - s.humidPct) / 85);
      const coolW = Math.round(((s.sweatG * effFactor) / 60) * 2260);
      return { coolW, heatStroke: coolW < 180 };
    },
    formula: (_s, c) => `Evaporation × H_vap (2,260 J/g) → Skin Cooling Power = ${c.coolW} W!`,
    main: (c) => ['Evaporative cooling', c.coolW, 'W'],
    read: (c) => [
      ['Latent heat removed', `${c.coolW} Watts`],
      ['Runner thermal balance', c.heatStroke ? 'Overheating danger!' : 'Cool & safe sprint ✓'],
    ],
    idea: (_s, c) =>
      `Only the fastest, hottest water molecules break hydrogen bonds to leap into vapor—stealing massive latent heat (${c.coolW} W)! But muggy 95% humid air blocks evaporation completely!`,
    goal: G(
      'Sustain ≥ 450 W of runner evaporative cooling power in dry breezy air!',
      ['Run with outdoor humidity ≤ 40% and steady sweat output ≥ 16 g/min.', 'Press Evaporate sweat.'],
      ['16 g/min @ 35% humidity removes ~461 W continuously!'],
      (_s, c) => c.coolW >= 450,
      (_s, c) => `Only ${c.coolW} W cooling. Lower humidity or raise sweat evaporation!`
    ),
    predict: Q('Why does a muggy 35 °C jungle feel deadlier than a scorching 40 °C dry desert?', ['Saturated jungle humidity prevents sweat from evaporating off skin, shutting down your 500+ W evaporative AC!', 'Jungles lack oxygen', 'Dry air carries ice'], 0, 'Above 35 °C wet-bulb temperature, human skin can no longer shed heat at all!'),
    quiz: [
      Q('Swamp coolers (evaporative desert air coolers) work brilliantly in Arizona yet fail miserably in humid Florida because…', ['Humid Florida air already holds near-maximum water vapor so pads cannot evaporate more!', 'Florida fans spin slower', 'Copper rusts'], 0, 'Evaporative cooling thrives strictly in dry low-humidity climates!'),
      Q('Why does wiping rubbing alcohol across your wrist feel dramatically colder than lukewarm water?', ['Alcohol’s weaker molecular bonds evaporate much faster, draining heat quickly!', 'Alcohol is stored frozen', 'Alcohol blocks skin nerves'], 0, 'Fast evaporation rate = fast latent heat draw!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: 'Hot Runner',
      loadLbl: `${c.coolW} W Mist`,
      flowSpeed: 0.4 + Math.min(2.0, c.coolW / 320),
      col: c.heatStroke ? '#dc2626' : '#0891b2',
      gaugePct: Math.min(1, c.coolW / 700),
      step1: `${s.humidPct}% Humidity`,
      step2: `${c.coolW} W Cooled`,
      banner: 'Breaking liquid water bonds into vapor carries away 2,260 Joules per single gram of sweat!',
    }),
  }),
  makeExpLab({
    id: 'thermo_maxwell_tails',
    topic: 'Thermodynamics & Heat',
    lvl: 'Advanced',
    name: 'Hot molecular tail & reaction speed',
    blurb: 'Raising oven temperature just 20 °C barely nudges average speed—yet EXPLODES the rare high-energy Boltzmann tail that breaks bonds!',
    btn: 'Scatter speed bell-curve',
    vars: [['tempC', 'Reaction vessel temp', 20, 120, 10, 40, '°C']],
    calc: (s) => {
      const k = s.tempC + 273;
      const tailPct = f(100 * Math.exp(-3200 / k) * 40, 2);
      return { tailNum: Number(tailPct), fast: Number(tailPct) >= 1.5 };
    },
    formula: (s, c) => `Boltzmann Factor e^(−Ea/RT) @ ${s.tempC}°C → Reactive Tail = ${c.tailNum}%`,
    main: (c) => ['Reactive hot tail', c.tailNum, '%'],
    read: (c) => [
      ['Molecules above threshold', `${c.tailNum}%`],
      ['Reaction speed status', c.fast ? 'Swift exponential rate ✓' : 'Sluggish cold reaction'],
    ],
    idea: (_s, c) =>
      `Even at 100 °C, average molecular speed only rises ~13%, yet the rare supersonic tail clearing activation energy explodes exponentially (${c.tailNum}%)—the Arrhenius secret behind cooking & refrigeration!`,
    goal: G(
      'Boost the super-energetic Arrhenius molecule tail cleanly past 2.00%!',
      ['Heat reaction vessel cleanly ≥ 100 °C.', 'Press Scatter speed bell-curve.'],
      ['100 °C clears 2.10% active collisions!'],
      (_s, c) => c.tailNum >= 2.0,
      (_s, c) => `Tail=${c.tailNum}%. Heat vessel ≥ 100 °C to swell the hot Boltzmann tail!`
    ),
    predict: Q('Why does a refrigerator at 4 °C keep milk fresh ~4× longer than a 24 °C kitchen counter?', ['Cooling shrinks the high-energy tail of bacteria enzyme reactions exponentially!', 'Fridge air kills oxygen', 'Plastic thickens'], 0, 'Every −10 °C halves roughly how fast spoilage reactions happen!'),
    quiz: [
      Q('On a Maxwell-Boltzmann speed distribution graph, heating gas causes the bell curve peak to…', ['Flatten lower and shift rightward, stretching a much fatter high-speed right tail!', 'Shrink into a needle', 'Move straight left'], 0, 'Area stays 100% of molecules, so stretching right flattens the peak!'),
      Q('Even room-temperature puddles slowly vanish dry because…', ['The tiny fraction of fastest surface molecules in the right tail constantly escape vapor pressure!', 'Puddles soak straight down only', 'Air sucks liquid'], 0, 'Evaporation happens well below 100 °C thanks to the Boltzmann speed tail!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 20,
      xMax: 120,
      yMin: 0,
      yMax: 4,
      xLabel: 'Temp °C',
      yLabel: 'Hot Tail %',
      fn: (x) => Math.min(4, 100 * Math.exp(-3200 / (x + 273)) * 40),
      curX: s.tempC,
      curLabel: `${c.tailNum}%`,
      targetY: 2,
      targetLabel: '2% Fast',
      col: '#dc2626',
      step1: `Vessel ${s.tempC}°C`,
      step2: `${c.tailNum}% Hot Tail`,
      banner: 'Small temperature gains exponentially swell the supersonic Boltzmann tail crossing activation barriers!',
    }),
  }),
  makeExpLab({
    id: 'thermo_joule_thomson',
    topic: 'Thermodynamics & Heat',
    lvl: 'Intermediate',
    name: 'Refrigerator capillary expansion chill',
    blurb: 'Force pressurized liquid refrigerant through a microscopic throttle nozzle—flashing into cold mist that chills your freezer!',
    btn: 'Throttle cold valve',
    vars: [['highBar', 'Compressor high-side pressure', 5, 22, 1, 14, 'bar']],
    calc: (s) => {
      const evapC = f(5 - (s.highBar - 4) * 1.65, 1);
      const frozen = Number(evapC) <= -15;
      return { evapNum: Number(evapC), frozen };
    },
    formula: (s, c) => `${s.highBar} bar → 1.5 bar Nozzle Drop → Evaporator Temp = ${c.evapNum}°C!`,
    main: (c) => ['Freezer coil temp', c.evapNum, '°C'],
    read: (c) => [
      ['Evaporator coil temp', `${c.evapNum} °C`],
      ['Ice cream freezer test', c.frozen ? 'Rock-solid −15°C freezer ✓' : 'Chilled fridge only'],
    ],
    idea: (_s, c) =>
      `High-pressure liquid flashes through a pinhole valve—boiling violently inside the low-pressure freezer tube and absorbing room heat right down to ${c.evapNum} °C!`,
    goal: G(
      'Chill the Joule-Thomson evaporator coil safely down to −18.0 °C or colder for solid ice cream!',
      ['Drive compressor head pressure ≥ 18 bar across the expansion nozzle.', 'Press Throttle cold valve.'],
      ['18 bar drops evaporator boiling cleanly down to −18.1 °C!'],
      (_s, c) => c.evapNum <= -18,
      (_s, c) => `Coil at ${c.evapNum}°C. Raise compressor push ≥ 18 bar!`
    ),
    predict: Q('Where does ALL the heat removed from inside your kitchen refrigerator actually go?', ['Radiated warm off the black condenser grill behind/underneath the fridge into your kitchen air!', 'Destroyed cleanly', 'Drained down sink pipe'], 0, 'Your fridge actually warms the kitchen slightly because of electrical work!'),
    quiz: [
      Q('Leaving a refrigerator door wide open inside a sealed room will eventually make the room…', ['WARMER overall, because compressor electric watts add on top of extracted box heat!', 'Ice cold forever', 'Unchanged'], 0, 'Thermodynamics’ First & Second Laws always balance electric input + pumped heat!'),
      Q('Air conditioners drip steady water out a drain pipe because humid indoor air…', ['Hits icy evaporator coils below the dew point and condenses liquid water!', 'Melts the coolant', 'Splits oxygen'], 0, 'Cooling + dehumidifying comfort happen together on cold fins!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: `${s.highBar} bar Liq`,
      loadLbl: `${c.evapNum}°C Coil`,
      flowSpeed: 0.6 + (s.highBar / 22) * 1.6,
      col: c.frozen ? '#0284c7' : '#38bdf8',
      gaugePct: Math.min(1, s.highBar / 22),
      step1: `${s.highBar} → 1.5 bar Drop`,
      step2: `${c.evapNum} °C Frost`,
      banner: 'Sudden nozzle pressure drop flashes liquid refrigerant cold inside evaporator freezer coils!',
    }),
  }),

  // ==================== OPTICS, LASERS & PHOTONICS (+14 → 20) ====================
  makeExpLab({
    id: 'optics_snell_prism',
    topic: 'Optics, Lasers & Photonics',
    lvl: 'Beginner',
    name: 'Glass prism dispersion & rainbow angle',
    blurb: 'Blue photons travel slower through glass than red photons—splitting white sunbeams into crisp colored bands!',
    btn: 'Split white beam',
    vars: [['apex', 'Prism glass apex angle', 30, 75, 5, 60, '°'], ['glassN', 'Glass refractive index (Crown=1.5..Flint=1.7)', 1.45, 1.75, 0.05, 1.6, 'n']],
    calc: (s) => {
      const spreadDeg = f((s.glassN - 1.35) * (s.apex / 60) * 11.2, 2);
      return { spreadNum: Number(spreadDeg), wide: Number(spreadDeg) >= 3.2 };
    },
    formula: (s, c) => `${s.apex}° Glass (n=${f(s.glassN, 2)}) → Red-to-Violet Spread = ${c.spreadNum}°`,
    main: (c) => ['Rainbow fan angle', c.spreadNum, '°'],
    read: (c) => [
      ['Red–Violet angular spread', `${c.spreadNum}°`],
      ['Spectrum crispness', c.wide ? 'Wide crisp spectrum ✓' : 'Narrow faint rainbow'],
    ],
    idea: (_s, c) =>
      `Newton proved white sunlight holds every hue! High-dispersion flint glass bends short violet wavelengths noticeably more than long red waves, fanning colors cleanly across ${c.spreadNum}°!`,
    goal: G(
      'Spread a super-wide ≥ 3.50° crisp optical rainbow fan across the lab screen!',
      ['Pick high-dispersion flint glass (n ≥ 1.65) with a steep 65–75° prism.', 'Press Split white beam.'],
      ['Try apex 70° + n = 1.70!'],
      (_s, c) => c.spreadNum >= 3.5,
      (_s, c) => `Spread=${c.spreadNum}°. Boost glass index n & apex angle!`
    ),
    predict: Q('Passing just the isolated RED ray from a prism straight into a second identical prism produces…', ['Only bent RED light—proving colors are pure properties of light, not stained by glass!', 'Another full rainbow', 'White beam again'], 0, 'Newton’s famous Experimentum Crucis settled light’s true nature in 1672!'),
    quiz: [
      Q('Which visible color slows down MOST inside dense prism glass (bending farthest from the original beam)?', ['Short-wavelength Violet light!', 'Long-wavelength Red light', 'Infrared heat'], 0, 'Violet n > Red n across normal optical glasses!'),
      Q('Why do cut diamonds sparkle with vivid rainbow "fire" flashes?', ['Diamond’s huge n = 2.42 refractive index creates extreme wavelength dispersion!', 'Diamonds absorb green', 'Fluorescent dye'], 0, 'Cubic zirconia and diamond disperse colors spectacularly!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: Math.round(s.apex * 0.6),
      outDeg: Math.round(s.apex * 0.6 + c.spreadNum * 8),
      transmitPct: 92,
      mediumLbl: `Prism n=${f(s.glassN, 2)}`,
      col: '#7c3aed',
      step1: `${s.apex}° Glass Apex`,
      step2: `${c.spreadNum}° Rainbow Fan`,
      banner: 'Violet waves slow down slightly more in glass than red waves, fanning white beams into rainbows!',
    }),
  }),
  makeExpLab({
    id: 'optics_pinhole_cam',
    topic: 'Optics, Lasers & Photonics',
    lvl: 'Beginner',
    name: 'Pinhole camera aperture sharpness',
    blurb: 'Shrink a dark box’s pinhole just right—too wide blurs light rays together, too tiny diffracts waves fuzzy!',
    btn: 'Capture pinhole photo',
    vars: [['holeMm', 'Pinhole aperture diameter', 0.1, 3.0, 0.1, 0.5, 'mm']],
    calc: (s) => {
      const geomBlur = s.holeMm * 1.15;
      const diffBlur = 0.24 / s.holeMm;
      const blur = f(Math.sqrt(geomBlur * geomBlur + diffBlur * diffBlur), 2);
      return { blurNum: Number(blur), razor: Number(blur) <= 0.78 };
    },
    formula: (s, c) => `d=${f(s.holeMm, 1)} mm → Ray Overlap + Diffraction Blur = ${c.blurNum} mm`,
    main: (c) => ['Image blur spot', c.blurNum, 'mm'],
    read: (c) => [
      ['Total blur diameter', `${c.blurNum} mm`],
      ['Photo sharpness verdict', c.razor ? 'Razor-crisp sweet spot ✓' : 'Blurred ray or diffraction'],
    ],
    idea: (_s, c) =>
      `Giant pinholes let wide cone bundles overlap cleanly; microscopic pinholes spread light via wave diffraction! Balancing both hits an exact sweet spot (${c.blurNum} mm spot) around ~0.4–0.5 mm!`,
    goal: G(
      'Hit the exact pinhole optical sweet spot minimizing total image blur ≤ 0.75 mm!',
      ['Sweep aperture right around 0.4–0.5 mm.', 'Press Capture pinhole photo.'],
      ['d = 0.4 or 0.5 mm balances geometry vs diffraction around ~0.75 mm!'],
      (_s, c) => c.blurNum <= 0.75,
      (_s, c) => `Spot blur=${c.blurNum} mm. Sweep near 0.4–0.5 mm sweet spot!`
    ),
    predict: Q('Why does a tiny pinhole camera project the tree OUTSIDE completely UPSIDE DOWN onto the back wall?', ['Straight light rays from treetops travel diagonally downward through the single tiny hole, while root rays travel upward!', 'Air mirrors flip light', 'Gravity bends rays down'], 0, 'Rectilinear straight-line ray geometry—zero glass lens needed!'),
    quiz: [
      Q('Solar eclipse viewers let you stare safely at a crescent Sun projected onto sidewalk shadows because…', ['Every tiny leaf gap acts as a natural pinhole camera imaging the Sun’s disk!', 'Leaves polarize light', 'Shadows glow'], 0, 'Tree shade during an eclipse turns into hundreds of tiny crescent Suns!'),
      Q('Squeezing a pinhole even smaller below ~0.15 mm actually makes the image MORE blurry because…', ['Wave diffraction spreads passing light outward wider through ultra-narrow slits!', 'Darkness absorbs rays', 'Dust clogs light'], 0, 'Lord Rayleigh’s optimal pinhole formula balances geometric ray cone vs wave diffraction!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 0.1,
      xMax: 3.0,
      yMin: 0,
      yMax: 3.5,
      xLabel: 'Pinhole (mm)',
      yLabel: 'Blur (mm)',
      fn: (x) => Math.sqrt((x * 1.15) ** 2 + (0.24 / x) ** 2),
      curX: s.holeMm,
      curLabel: `${c.blurNum} mm`,
      targetY: 0.75,
      targetLabel: 'Sharpest',
      col: '#0284c7',
      step1: `${f(s.holeMm, 1)} mm Hole`,
      step2: c.razor ? 'Razor Crisp ✓' : `Blur ${c.blurNum}mm`,
      banner: 'Optimal pinhole width hits the U-shaped valley between ray overlap and wave diffraction!',
    }),
  }),
  makeExpLab({
    id: 'optics_diffraction_grating',
    topic: 'Optics, Lasers & Photonics',
    lvl: 'Intermediate',
    name: 'Diffraction grating spectrometer',
    blurb: 'Etch 1,000 tiny grooves per millimeter on foil—diffraction fans laser wavelengths into razor-sharp spectral angles!',
    btn: 'Fire grating beam',
    vars: [['linesMm', 'Grooves per millimeter', 200, 1200, 100, 600, '/mm'], ['nm', 'Laser wavelength', 400, 700, 20, 532, 'nm']],
    calc: (s) => {
      const dNm = 1e6 / s.linesMm;
      const sinTheta = Math.min(0.99, s.nm / dNm);
      const deg = f((Math.asin(sinTheta) * 180) / Math.PI, 1);
      return { degNum: Number(deg), highDisp: Number(deg) >= 30 };
    },
    formula: (s, c) => `sin θ = λ/d = ${s.nm}nm ÷ ${Math.round(1e6 / s.linesMm)}nm → 1st Order θ = ${c.degNum}°`,
    main: (c) => ['Diffraction angle θ', c.degNum, '°'],
    read: (c) => [
      ['1st-order beam angle', `${c.degNum}°`],
      ['Spectral resolving power', c.highDisp ? 'Ultra-sharp spectrometer ✓' : 'Compact narrow fan'],
    ],
    idea: (_s, c) =>
      `DVD discs shimmer rainbows because spiral tracks act as a diffraction grating! Packing ${Math.round(1e6 / Number(c.degNum || 1))} grooves/mm spreads colors cleanly out to ${c.degNum}° so astronomers read distant star elements!`,
    goal: G(
      'Spread red 660+ nm starlight cleanly past 42.0° for high-precision exoplanet spectroscopy!',
      ['Select deep red λ ≥ 660 nm and dense grating ≥ 1,000 lines/mm.', 'Press Fire grating beam.'],
      ['660 nm @ 1,100 lines/mm reaches 46.6° diffraction angle!'],
      (s, c) => s.nm >= 660 && c.degNum >= 42,
      (s, c) => `θ=${c.degNum}° @ ${s.nm}nm. Try λ ≥ 660 nm + ≥ 1,100 lines/mm!`
    ),
    predict: Q('Under a diffraction grating, which color bends to a LARGER outer angle θ (opposite to a glass prism!)?', ['Red (longest wavelength λ gives largest sin θ = λ/d!)', 'Violet bends widest', 'Both land identically'], 0, 'Gratings fan RED widest; glass prisms bend VIOLET widest!'),
    quiz: [
      Q('How can James Webb Space Telescope determine whether an exoplanet atmosphere contains methane or water?', ['Starlight passing through planet air misses specific wavelengths—dark barcode lines split out by gratings!', 'By zooming on trees', 'By hearing radio'], 0, 'Spectroscopy fingerprints every atom & molecule across the cosmos!'),
      Q('If 1st-order sin θ formula computes > 1.0 (say d = 500 nm and λ = 650 nm), what happens?', ['Zero 1st-order side beam can emerge—only the straight-through 0th order beam transmits!', 'Light freezes', 'Colors turn UV'], 0, 'Grooves finer than half a wavelength suppress diffraction orders completely!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 0,
      outDeg: Math.min(75, Math.round(c.degNum)),
      transmitPct: 88,
      mediumLbl: `${s.linesMm}/mm Grating`,
      col: s.nm > 600 ? '#dc2626' : s.nm > 500 ? '#16a34a' : '#4f46e5',
      step1: `${s.nm} nm @ ${s.linesMm}/mm`,
      step2: `1st Order ${c.degNum}°`,
      banner: 'Constructive wave interference across thousands of micro-grooves splits wavelengths at exact angles!',
    }),
  }),
  makeExpLab({
    id: 'optics_rayleigh_sky',
    topic: 'Optics, Lasers & Photonics',
    lvl: 'Intermediate',
    name: 'Rayleigh blue sky & red sunset scattering',
    blurb: 'Air molecules scatter short 450 nm blue waves 5× harder than long 650 nm red light—painting daytime skies blue and sunsets fiery crimson!',
    btn: 'Sweep sun elevation',
    vars: [['sunAlt', 'Sun angle above horizon', 2, 90, 4, 55, '°']],
    calc: (s) => {
      const airMass = f(1 / Math.sin(Math.max(4, s.sunAlt) * (Math.PI / 180)), 1);
      const redRatio = Math.min(100, Math.round(18 + Number(airMass) * 7.2));
      return { airMassNum: Number(airMass), redRatio };
    },
    formula: (_s, c) => `Path = ${c.airMassNum}× Atmosphere → Direct Beam Redness = ${c.redRatio}%`,
    main: (c) => ['Atmospheric air mass', c.airMassNum, '×'],
    read: (c) => [
      ['Sunlight air path thickness', `${c.airMassNum}× vertical`],
      ['Sky color signature', c.airMassNum >= 6 ? 'Deep fiery sunset red!' : 'Crisp daytime blue sky ✓'],
    ],
    idea: (_s, c) =>
      `Rayleigh scattering goes as 1/λ⁴! At low horizon angles sunbeams slice through ${c.airMassNum}× more air—scattering all blue light away to leave glowing orange-red (${c.redRatio}%) directly ahead!`,
    goal: G(
      'Trigger a vivid deep-crimson sunset by stretching sunlight through ≥ 8.0× atmospheric thickness!',
      ['Lower sun angle down near 2–6° above the horizon.', 'Press Sweep sun elevation.'],
      ['Sun at 2–6° drives atmospheric path cleanly ≥ 9.6×!'],
      (_s, c) => c.airMassNum >= 8.0,
      (_s, c) => `Air path ${c.airMassNum}× (still daytime). Lower sun ≤ 6° toward horizon!`
    ),
    predict: Q('Why is the Moon’s daytime sky pitch-black even with a blazing Sun overhead?', ['No air atmosphere exists on the Moon to Rayleigh-scatter blue sunbeams sideways into astronauts’ eyes!', 'Moon dust absorbs blue', 'Space is painted'], 0, 'Rayleigh scattering requires tiny gas molecules much smaller than light waves!'),
    quiz: [
      Q('Because Rayleigh scattering scales as 1/λ⁴, how much stronger does air scatter 450 nm blue light vs 650 nm red?', ['Roughly (650/450)⁴ ≈ 4.4× stronger!', 'Equal 1×', '100× weaker'], 0, 'Even tiny wavelength drops multiply scattering power dramatically!'),
      Q('Why do milky storm clouds look bright white instead of blue?', ['Cloud water droplets are much larger than wavelengths, scattering ALL colors equally (Mie scattering!)', 'Clouds emit white lasers', 'Ice traps blue'], 0, 'Large droplets scatter every visible color evenly—producing pure white mist!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Blue Pass', value: Math.max(5, 100 - c.redRatio), max: 100, text: `${Math.max(5, 100 - c.redRatio)}%`, col: '#2563eb' },
        { label: 'Red Pass', value: c.redRatio, max: 100, text: `${c.redRatio}%`, col: '#dc2626' },
      ],
      dialPct: Math.min(1, s.sunAlt / 90),
      dialTitle: 'Sun Angle',
      dialText: `${s.sunAlt}°`,
      step1: `Path ${c.airMassNum}× Air`,
      step2: c.airMassNum >= 8 ? 'Crimson Sunset!' : 'Blue Noon Sky',
      banner: 'Long atmospheric horizon paths scatter short blue waves out, leaving red-orange sunset hues!',
    }),
  }),
  makeExpLab({
    id: 'optics_telescope_mag',
    topic: 'Optics, Lasers & Photonics',
    lvl: 'Beginner',
    name: 'Astronomical telescope magnification',
    blurb: 'Pair a huge long-focus objective mirror with a tight short-focus eyepiece—magnify Jupiter’s cloud belts effortlessly!',
    btn: 'Focus planetary scope',
    vars: [['fObj', 'Primary objective focal length', 400, 1500, 100, 1000, 'mm'], ['fEye', 'Eyepiece focal length', 4, 25, 1, 10, 'mm']],
    calc: (s) => {
      const mag = Math.round(s.fObj / s.fEye);
      const sharp = mag <= 220;
      return { mag, sharp };
    },
    formula: (s, c) => `M = ${s.fObj} mm ÷ ${s.fEye} mm = ${c.mag}× Magnification`,
    main: (c) => ['Telescope magnification', c.mag, '×'],
    read: (c) => [
      ['Angular magnification', `${c.mag}×`],
      ['Air clarity verdict', c.sharp ? 'Crisp Saturn rings ✓' : 'Blurry empty over-zoom!'],
    ],
    idea: (_s, c) =>
      `Dividing objective focal length by eyepiece focal length zooms planets ${c.mag}× larger! Above ~220×, wavy Earth atmosphere turns magnification into fuzzy soup ("empty magnification")!`,
    goal: G(
      'Frame crisp, clear Saturn rings cleanly between 160× and 210× magnification without blurry over-zoom!',
      ['Pair objective & eyepiece near 180–200×.', 'Press Focus planetary scope.'],
      ['Try f_obj = 1,000 mm + f_eye = 5 mm (200×) or 1,200 / 6!'],
      (_s, c) => c.mag >= 160 && c.mag <= 210 && c.sharp,
      (_s, c) => `Mag=${c.mag}×. Aim inside crisp 160–210× window!`
    ),
    predict: Q('Why are giant observatory telescopes built with 8–30 METER wide mirrors instead of tiny 5 cm mirrors?', ['Wider mirrors gather tens of thousands of times MORE faint starlight photons and sharpen diffraction detail!', 'Big mirrors weigh scopes still', 'Wide mirrors resist rain'], 0, 'Light-gathering aperture diameter rules astronomy far more than raw zoom!'),
    quiz: [
      Q('Swapping a 25 mm wide-view eyepiece for a shorter 10 mm eyepiece on the same telescope tube…', ['Increases magnification 2.5× while narrowing your sky field of view!', 'Dims mirrors permanently', 'Reverses colors'], 0, 'Always locate targets wide at 25 mm first, then zoom tight at 10 mm!'),
      Q('Why does a space telescope like Hubble outperform a larger mountain telescope at visible clarity?', ['Zero turbulent Earth atmosphere above orbit stops twinkling starlight blur completely!', 'Vacuum cools pixels only', 'Space zooms 10×'], 0, 'Or adaptive-optics lasers flex ground mirrors 1,000×/sec to cancel twinkling!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 18,
      outDeg: Math.min(70, Math.round(10 + c.mag * 0.16)),
      transmitPct: c.sharp ? 95 : 55,
      mediumLbl: `${c.mag}× Zoom`,
      col: c.sharp ? '#4f46e5' : '#ef4444',
      step1: `f=${s.fObj} / ${s.fEye} mm`,
      step2: c.sharp ? `${c.mag}× Crisp ✓` : 'Over-Zoom Blur!',
      banner: 'Long objective focal length divided by short eyepiece magnifies distant planetary disks!',
    }),
  }),
  makeExpLab({
    id: 'optics_fresnel_lens',
    topic: 'Optics, Lasers & Photonics',
    lvl: 'Intermediate',
    name: 'Compact lighthouse Fresnel stepped lens',
    blurb: 'Carve out dead thick middle glass and collapse curved lens rings flat—same bright beam at 10% glass weight!',
    btn: 'Flash lighthouse beacon',
    vars: [['rings', 'Stepped Fresnel prism rings', 4, 24, 2, 12, 'rings']],
    calc: (s) => {
      const massSave = Math.round((1 - 1 / Math.sqrt(s.rings)) * 100);
      const rangeKm = f(14 + s.rings * 1.15, 1);
      return { massSave, rangeNum: Number(rangeKm) };
    },
    formula: (s, c) => `${s.rings} Stepped Zones → ${c.massSave}% Glass Saved · Beam Range = ${c.rangeNum} km!`,
    main: (c) => ['Beacon sea visibility', c.rangeNum, 'km'],
    read: (c) => [
      ['Horizon sea visibility', `${c.rangeNum} km`],
      ['Glass mass saved', `${c.massSave}% lighter ✓`],
    ],
    idea: (_s, c) =>
      `Only the angled outer GLASS SURFACE actually bends light—thick solid interiors waste glass & trap heat! Folding curved glass into concentric steps cuts weight ${c.massSave}% while firing beams ${c.rangeNum} km!`,
    goal: G(
      'Build a coastal super-lighthouse reaching ships cleanly ≥ 38.0 km while cutting glass weight ≥ 75%!',
      ['Carve ≥ 22 sharp concentric Fresnel zones.', 'Press Flash lighthouse beacon.'],
      ['22 rings hit 39.3 km range and 79% glass mass savings!'],
      (_s, c) => c.rangeNum >= 38 && c.massSave >= 75,
      (_s, c) => `Range=${c.rangeNum} km, Mass saved=${c.massSave}%. Add ≥ 22 concentric rings!`
    ),
    predict: Q('Where else do thin plastic Fresnel lenses appear every day besides towering sea lighthouses?', ['Traffic lights, solar concentrators, VR headset optics, and motion-sensor domes!', 'Bathroom mirrors', 'Copper wires'], 0, 'Ultra-thin stamped Fresnel lenses focus light everywhere cleanly!'),
    quiz: [
      Q('Why does light bend ONLY at the curved surfaces of a glass lens rather than while traveling deep inside?', ['Refraction requires crossing a boundary where refractive index n changes suddenly (Snell’s Law)!', 'Center glass turns opaque', 'Edges reflect heat'], 0, 'Fresnel kept every curved surface angle and discarded all redundant flat interior bulk!'),
      Q('Who famously saved countless shipwrecked sailors in 1822 by inventing stepped bullseye lighthouse lenses?', ['Augustin-Jean Fresnel!', 'Isaac Newton', 'Michael Faraday'], 0, 'Fresnel’s wave-optics breakthrough lit every coastline worldwide!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 1 + s.rings * 0.25,
      amp: 26,
      speed: 7,
      col: '#eab308',
      unitTag: `${c.rangeNum} km Beam`,
      step1: `${s.rings} Stepped Rings`,
      step2: `${c.massSave}% Lighter ✓`,
      banner: 'Collapsing lens curvature into thin concentric ridges focuses distant beams with minimal glass!',
    }),
  }),
  makeExpLab({
    id: 'optics_birefringence_stress',
    topic: 'Optics, Lasers & Photonics',
    lvl: 'Advanced',
    name: 'Polarized plastic stress rainbows',
    blurb: 'Place clear bent plastic between crossed polarizing filters—internal tension twists light colors cleanly, revealing hidden cracks!',
    btn: 'Load plastic beam',
    vars: [['stressMpa', 'Applied bending tension', 0, 50, 5, 20, 'MPa']],
    calc: (s) => {
      const fringes = f(s.stressMpa * 0.18, 1);
      return { fringeNum: Number(fringes), danger: s.stressMpa >= 35 };
    },
    formula: (s, c) => `${s.stressMpa} MPa Stress × Thickness → ${c.fringeNum} Photoelastic Rainbow Fringes!`,
    main: (c) => ['Stress fringe bands', c.fringeNum, 'bands'],
    read: (c) => [
      ['Visible rainbow fringes', `${c.fringeNum} bands`],
      ['Structural part safety', c.danger ? 'High crack-concentration zone!' : 'Low even stress ✓'],
    ],
    idea: (_s, c) =>
      `Squeezed plastic molecules become doubly refractive—retarding horizontal vs vertical light waves differently so crossed polarizers turn invisible stress into vivid (${c.fringeNum}-band) stress maps!`,
    goal: G(
      'Detect structural crack-tip failure cleanly once stress concentration sparks ≥ 7.0 photoelastic rainbow fringes!',
      ['Bend sample past 40 MPa tensile load.', 'Press Load plastic beam.'],
      ['40 MPa exhibits 7.2 vivid photoelastic color fringes!'],
      (_s, c) => c.fringeNum >= 7.0,
      (_s, c) => `Only ${c.fringeNum} bands. Increase bending tension ≥ 40 MPa!`
    ),
    predict: Q('If you cross two sunglasses lenses at 90° with NOTHING in between, what happens to passing light?', ['Pitch black! Vertical filter + horizontal filter block nearly 100% of light.', 'Bright white beam', 'Only yellow passes'], 0, 'Only stress-twisted waves from plastic placed between them leak color through!'),
    quiz: [
      Q('How can engineers pinpoint dangerous hidden stress cracks inside bridge models BEFORE building in steel?', ['Build clear acrylic models, apply loads between crossed polarizers, and count tightly crowded fringes!', 'Paint black dots', 'Tap with hammers'], 0, 'Tightly bunched colorful fringes scream peak stress concentration!'),
      Q('Why do ordinary car windshields look checkered or spotted when viewed through polarized sunglasses?', ['Tempered glass manufacturing left frozen internal stress birefringence patterns!', 'Glass contains soap', 'Sunglasses glitch'], 0, 'That hidden checkerboard proves glass was properly heat-tempered!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 1.4 + c.fringeNum * 0.65,
      amp: 20 + s.stressMpa * 0.6,
      secondWaveFreq: 1.4 + c.fringeNum * 0.45,
      col: '#c026d3',
      col2: '#06b6d4',
      unitTag: `${c.fringeNum} Fringes`,
      step1: `${s.stressMpa} MPa Load`,
      step2: c.danger ? 'Stress Hotspot!' : 'Low Stress ✓',
      banner: 'Internal mechanical strain shifts light polarization phase, painting invisible tension as bright rainbows!',
    }),
  }),
  makeExpLab({
    id: 'optics_mirror_parabolic',
    topic: 'Optics, Lasers & Photonics',
    lvl: 'Beginner',
    name: 'Parabolic solar dish focal hotspot',
    blurb: 'Every parallel sunbeam striking a true y = x²/4f parabola bounces straight onto ONE blazing pinpoint focus!',
    btn: 'Focus solar dish',
    vars: [['dishM', 'Parabolic mirror dish width', 0.5, 4.0, 0.5, 1.5, 'm']],
    calc: (s) => {
      const area = Math.PI * (s.dishM / 2) ** 2;
      const thermalW = Math.round(area * 820);
      const focusC = Math.round(180 + thermalW * 0.24);
      return { thermalW, focusC };
    },
    formula: (_s, c) => `Area × 820 W/m² → Pinpoint Heat = ${c.thermalW} W (${c.focusC}°C Kettle Spot!)`,
    main: (c) => ['Focal thermal power', c.thermalW, 'W'],
    read: (c) => [
      ['Focused beam power', `${c.thermalW} Watts`],
      ['Target kettle spot', `${c.focusC} °C`],
    ],
    idea: (_s, c) =>
      `Doubling a parabolic mirror’s width quadruples sun-catching area! A wide dish packs ${c.thermalW} Watts right onto a skillet or molten-salt power tower at ${c.focusC} °C!`,
    goal: G(
      'Concentrate clean solar-oven heat past 4,000 W (> 1,100 °C) to melt aluminum ore cleanly without fossil fuels!',
      ['Scale solar mirror dish diameter ≥ 2.5 m.', 'Press Focus solar dish.'],
      ['2.5 m dish gathers ~4,025 W right onto the focus!'],
      (_s, c) => c.thermalW >= 4000,
      (_s, c) => `Power=${c.thermalW} W. Expand parabolic mirror ≥ 2.5 m wide!`
    ),
    predict: Q('Why do satellite TV dishes and solar ovens ALWAYS use curved PARABOLAS instead of flat or circular arcs?', ['Only a parabola sends ALL parallel incoming waves cleanly into ONE sharp focal point with zero aberration!', 'Circles reflect backward', 'Squares shatter'], 0, 'Spherical mirrors smear outer rays off-focus (spherical aberration)!'),
    quiz: [
      Q('Placing a tiny bright LED bulb AT the exact focal point of a parabolic mirror sends outgoing rays…', ['Straight outward in an ultra-tight parallel searchlight beam for kilometers!', 'Back inward', 'Randomly sideways'], 0, 'Car headlights & flashlights work exactly backwards from solar cookers!'),
      Q('Why doesn’t doubling dish width just double focused sunlight Watts?', ['Circle area scales with DIAMETER SQUARED (2² = 4× sun-catching power!)', 'Mirrors get cleaner', 'Sun grows hotter'], 0, 'A 3 m dish collects 9× the power of a 1 m dish!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 15,
      outDeg: Math.round(25 + s.dishM * 10),
      transmitPct: Math.min(99, Math.round(c.thermalW / 100)),
      mediumLbl: `${c.focusC} °C Focus`,
      col: '#ea580c',
      step1: `${f(s.dishM, 1)}m Dish`,
      step2: `${c.thermalW} W Spot`,
      banner: 'Parabolic geometry converges every incoming parallel ray onto a single blazing focus!',
    }),
  }),
  makeExpLab({
    id: 'optics_lidar_tof',
    topic: 'Optics, Lasers & Photonics',
    lvl: 'Intermediate',
    name: 'LiDAR speed-of-light depth ranging',
    blurb: 'Fire billionth-of-a-second infrared laser pulses—measure nanosecond echo delay to map 3D roads to millimeter accuracy!',
    btn: 'Ping LiDAR laser',
    vars: [['distM', 'Target car distance', 5, 150, 5, 45, 'm']],
    calc: (s) => {
      const ns = Math.round((2 * s.distM * 1e9) / 299792458);
      return { ns, cmErr: f(0.15 + s.distM * 0.01, 2) };
    },
    formula: (s, c) => `2 × ${s.distM}m ÷ c = ${c.ns} ns Round-Trip Echo (±${c.cmErr} cm)`,
    main: (c) => ['Laser round-trip time', c.ns, 'ns'],
    read: (c) => [
      ['Photon echo flight time', `${c.ns} nanoseconds`],
      ['3D range precision', `±${c.cmErr} cm`],
    ],
    idea: (_s, c) =>
      `Light flies ~30 cm EVERY single nanosecond! Timing a ${c.ns} ns laser echo maps cyclists, curbs, and lane lines cleanly at night without relying on daylight cameras!`,
    goal: G(
      'Detect an obstacle vehicle right at 600 ns laser echo time (90 meters highway braking range)!',
      ['Place target car at 90 m range.', 'Press Ping LiDAR laser.'],
      ['90 m × 2 ÷ c ≈ 600 ns round-trip!'],
      (s, c) => s.distM === 90 && Math.abs(c.ns - 600) <= 2,
      (s, c) => `Echo=${c.ns} ns @ ${s.distM} m. Place target precisely at 90 m!`
    ),
    predict: Q('About how far does a laser pulse zip during ONE single nanosecond (0.000000001 s)?', ['About 30 centimeters (1 foot)!', '300 kilometers', '1 micrometer'], 0, 'That means 3 cm depth resolution demands 0.2 nanosecond picosecond timing clocks!'),
    quiz: [
      Q('Why do modern self-driving LiDAR sensors fire invisible 905 nm or 1550 nm infrared beams instead of bright red lasers?', ['Human eyes don’t see infrared dazzle—and 1550 nm focuses harmlessly before reaching the retina!', 'Red light moves slower', 'IR bounces faster'], 0, 'Eye safety dictates laser power budgets on city streets!'),
      Q('Why is dividing the measured round-trip flight time by TWO (d = c·t / 2) essential?', ['The laser pulse had to fly BOTH out to the car AND all the way back to the sensor!', 'Light slows bouncing', 'Clocks run 2× fast'], 0, 'Same round-trip factor of 2 applies to radar and submarine sonar!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: 'Laser TX',
      loadLbl: `${s.distM}m Car`,
      flowSpeed: 2.2 - (s.distM / 150) * 1.1,
      col: '#06b6d4',
      gaugePct: Math.min(1, s.distM / 150),
      step1: `${s.distM} m Target`,
      step2: `${c.ns} ns Echo`,
      banner: 'Light travels 30 cm per nanosecond—converting picosecond echo timers straight into crisp 3D depth!',
    }),
  }),
  makeExpLab({
    id: 'optics_chromatic_doublet',
    topic: 'Optics, Lasers & Photonics',
    lvl: 'Advanced',
    name: 'Achromatic doublet color-error fix',
    blurb: 'Single lenses focus blue light closer than red, fringing photos purple—cement Crown + Flint glass together to snap colors aligned!',
    btn: 'Align RGB lens',
    vars: [['flintPct', 'Flint negative glass strength', 0, 100, 10, 0, '%']],
    calc: (s) => {
      const fringingPx = f(Math.abs(1 - s.flintPct / 60) * 18 + 0.4, 1);
      return { fringeNum: Number(fringingPx), sharp: Number(fringingPx) <= 1.2 };
    },
    formula: (_s, c) => `Crown (+) + Flint (−) Dispersion Match → Color Blur = ${c.fringeNum} px`,
    main: (c) => ['Chromatic color blur', c.fringeNum, 'px'],
    read: (c) => [
      ['Red–Blue focus mismatch', `${c.fringeNum} pixels`],
      ['Camera lens verdict', c.sharp ? 'Achromatic crisp align ✓' : 'Purple halo fringes!'],
    ],
    idea: (_s, c) =>
      `A lone positive crown lens leaves red & blue focusing yards apart! Gluing a carefully weaker high-dispersion negative flint glass behind it cancels color dispersion while preserving net positive focusing (${c.fringeNum} px)!`,
    goal: G(
      'Eliminate purple color-fringing halos cleanly below 1.0 px using balanced Crown + Flint lens cancellation!',
      ['Dial Flint compensation glass right to 60%.', 'Press Align RGB lens.'],
      ['60% Flint hits exact dispersion cancellation (0.4 px)!'],
      (_s, c) => c.fringeNum <= 1.0,
      (_s, c) => `Blur=${c.fringeNum} px. Tune Flint correction right onto 60%!`
    ),
    predict: Q('Why didn’t early 1600s refracting telescopes simply avoid chromatic color halos by gluing two identical crown lenses together?', ['Identical glasses both spread colors proportionally to their net focus—two opposing glass types with DIFFERENT dispersion are needed!', 'Glue melts glass', 'Two lenses stay flat'], 0, 'John Dollond patented the Crown-Flint achromatic doublet in 1758!'),
    quiz: [
      Q('Why do giant astronomical telescopes switch from glass lenses to curved MIRRORS (Reflectors)?', ['Mirrors bounce ALL colors at the exact same angle—zero chromatic color error ever!', 'Mirrors cost free', 'Lenses burn stars'], 0, 'Reflection angle θ_out = θ_in is 100% independent of wavelength!'),
      Q('Camera "APO" apochromatic telephoto lenses pack three exotic fluorite/ED elements to…', ['Align Red, Green, AND Blue light onto the exact same pixel focal plane!', 'Zoom electronically', 'Block wind'], 0, 'Cleanest sharpness right at pixel level!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 0,
      xMax: 100,
      yMin: 0,
      yMax: 20,
      xLabel: 'Flint Comp %',
      yLabel: 'RGB Halo (px)',
      fn: (x) => Math.abs(1 - x / 60) * 18 + 0.4,
      curX: s.flintPct,
      curLabel: `${c.fringeNum} px`,
      targetY: 1,
      targetLabel: 'APO Clear',
      col: c.sharp ? '#059669' : '#9333ea',
      step1: `${s.flintPct}% Flint Element`,
      step2: c.sharp ? 'Zero Halo ✓' : `${c.fringeNum} px Halo`,
      banner: 'Matching opposite dispersions between Crown and Flint glass snaps Red and Blue straight onto one focus!',
    }),
  }),
  makeExpLab({
    id: 'optics_retroreflector',
    topic: 'Optics, Lasers & Photonics',
    lvl: 'Intermediate',
    name: 'Corner-cube bike reflector bounce',
    blurb: 'Tilted 90° triple-mirror pockets bounce car headlights straight back toward the driver regardless of your bike tilt!',
    btn: 'Shine car headlights',
    vars: [['tiltDeg', 'Bike reflector tilt angle', -40, 40, 5, 25, '°']],
    calc: (s) => {
      const returnDeg = 0; // Retro-reflection returns exact antiparallel vector
      const effPct = Math.round(100 * Math.cos((s.tiltDeg * Math.PI) / 180));
      return { returnDeg, effPct };
    },
    formula: (s, c) => `Input ${s.tiltDeg}° → 3 Orthogonal Bounces (−1, −1, −1) → Return Off-Axis = 0° (${c.effPct}% Bright)!`,
    main: (c) => ['Return brightness', c.effPct, '%'],
    read: (c) => [
      ['Headlight return accuracy', '0.0° exact back-bounce ✓'],
      ['Captured beam share', `${c.effPct}% brightness`],
    ],
    idea: (_s, c) =>
      `A flat mirror tilted 25° bounces headlights 50° away into ditches! Corner-cube 90° mirrors flip light velocity vectors x, y, z all to (−x, −y, −z), returning ${c.effPct}% straight back into drivers’ eyes!`,
    goal: G(
      'See how keeping reflector tilt within ±15° bounces ≥ 96% pure corner-cube headlight glow back toward oncoming cars!',
      ['Aim bike reflector near ±0–15°.', 'Press Shine car headlights.'],
      ['±15° still keeps 97% straight back-return!'],
      (s, c) => Math.abs(s.tiltDeg) <= 15 && c.effPct >= 96,
      (s, c) => `Tilt ${s.tiltDeg}° clips side view (${c.effPct}%). Align within ±15°!`
    ),
    predict: Q('Apollo astronauts left special corner-cube prism panels sitting on the Moon so scientists on Earth can…', ['Fire Earth observatory lasers and catch exact straight-back Moon-to-Earth echoes measuring Moon drift to millimeter precision!', 'Power lunar rovers', 'Light craters up'], 0, 'Apollo 11/14/15 retroreflectors prove the Moon spirals 3.8 cm farther away every year!'),
    quiz: [
      Q('How many perpendicular mirror bounces flip a 3D laser ray backward antiparallel in every direction?', ['Three (3) mutually 90° perpendicular corner mirrors!', 'One flat glass', 'Two parallel sheets'], 0, '(vx, vy, vz) becomes (−vx, −vy, −vz) cleanly after bouncing all three corner walls!'),
      Q('Highway reflective road paint stripes glow brightly at night by sprinkling tiny…', ['High-index spherical glass microbeads acting as miniature retroreflectors!', 'Batteries in glue', 'Phosphorus fire'], 0, 'Micro-beads focus headlights off paint back to the driver!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: Math.abs(s.tiltDeg),
      outDeg: Math.abs(s.tiltDeg),
      transmitPct: c.effPct,
      mediumLbl: '90° Corner Cube',
      col: '#ef4444',
      step1: `Bike Tilt ${s.tiltDeg}°`,
      step2: `${c.effPct}% Straight Back`,
      banner: 'Three perpendicular 90° reflections send incoming headlights directly back toward the driver!',
    }),
  }),
  makeExpLab({
    id: 'optics_lcd_twist',
    topic: 'Optics, Lasers & Photonics',
    lvl: 'Intermediate',
    name: 'LCD twisted nematic shutter pixels',
    blurb: 'Apply tiny pixel volts to untwist liquid crystal helices—shutting backlight smoothly off between crossed polarizers to paint pixels dark!',
    btn: 'Drive pixel voltage',
    vars: [['volt', 'Pixel liquid-crystal drive', 0, 5, 0.5, 1.5, 'V']],
    calc: (s) => {
      const passPct = Math.round(Math.max(1, Math.min(98, 98 * Math.exp(-Math.pow(s.volt / 2.6, 2.5)))));
      return { passPct, blackPixel: passPct <= 5 };
    },
    formula: (s, c) => `${f(s.volt, 1)} V Crystal Untwist → Pixel Backlight Pass = ${c.passPct}%`,
    main: (c) => ['Pixel brightness', c.passPct, '%'],
    read: (c) => [
      ['Transmitted backlight', `${c.passPct}%`],
      ['Pixel shutter state', c.blackPixel ? 'Deep pitch-black pixel ✓' : 'Bright lit subpixel'],
    ],
    idea: (_s, c) =>
      `At 0 V, helical liquid crystal spirals smoothly twist light polarization 90° to slip right past crossed filters! Applying 5 V snaps rods upright straight, blocking ${100 - c.passPct}% so pixels turn crisp black!`,
    goal: G(
      'Snap liquid crystal molecules upright to create a deep pitch-black pixel (≤ 5% light leakage)!',
      ['Raise subpixel electrode voltage ≥ 4.5 V.', 'Press Drive pixel voltage.'],
      ['4.5–5.0 V flattens helical rotation cleanly down to 1–3% transmission!'],
      (_s, c) => c.passPct <= 5,
      (_s, c) => `Still leaking ${c.passPct}% glow. Push drive ≥ 4.5 V to snap crystal shut!`
    ),
    predict: Q('Why do laptop LCD screens suddenly turn solid black if you tilt your head 90° while wearing polarized sunglasses?', ['LCD screens emit linearly polarized light—your sunglasses cross at 90° and block the entire screen!', 'Glass thickens sideways', 'Eyes drop voltage'], 0, 'Twist your polarized sunglasses 45–90° at any ATM or phone screen to see it live!'),
    quiz: [
      Q('An LCD display cannot glow in total darkness WITHOUT a rear white LED backlight because…', ['Liquid crystal pixels only act as fast optical shutters blocking or passing rear light!', 'Crystals glow only cold', 'Polarizers emit blue'], 0, 'That contrasts directly with self-emissive OLED displays!'),
      Q('Inside each color screen pixel, vivid millions of shades come from just three tiny side-by-side filters:', ['Red, Green, and Blue (RGB) LCD shutters!', 'Cyan, Brown, White', 'Yellow only'], 0, 'Varying shutter brightness across RGB mixes every perceived color!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: 'Vertical Pol',
      midLbl: `LC Helix (${f(s.volt, 1)}V)`,
      botLbl: 'Horizontal Pol',
      passPct: c.passPct / 100,
      colTop: '#334155',
      colMid: '#0284c7',
      colBot: '#1e293b',
      step1: `${f(s.volt, 1)} V Gate`,
      step2: `${c.passPct}% Bright`,
      banner: 'Tiny voltage switches twist or align helical molecules to open and close optical pixel shutters!',
    }),
  }),
  makeExpLab({
    id: 'optics_bragg_peacock',
    topic: 'Optics, Lasers & Photonics',
    lvl: 'Intermediate',
    name: 'Photonic crystal structural feather color',
    blurb: 'Peacock feathers & Morpho butterflies hold ZERO blue paint—nanoscale stacked layers reflect pure iridescent wavelengths forever!',
    btn: 'Stack nano-crystal',
    vars: [['stepNm', 'Melanin nano-layer spacing', 120, 260, 10, 175, 'nm']],
    calc: (s) => {
      const peakNm = Math.round(2 * 1.48 * s.stepNm);
      const color = peakNm < 450 ? 'Deep Violet' : peakNm < 495 ? 'Morpho Blue' : peakNm < 570 ? 'Emerald Green' : peakNm < 610 ? 'Copper Gold' : 'Ruby Red';
      return { peakNm, color };
    },
    formula: (s, c) => `λ_Bragg = 2 × n_eff(1.48) × ${s.stepNm}nm = ${c.peakNm} nm (${c.color})`,
    main: (c) => ['Bragg reflected wave', c.peakNm, 'nm'],
    read: (c) => [
      ['Reflected optical peak', `${c.peakNm} nm`],
      ['Iridescent plumage hue', c.color],
    ],
    idea: (_s, c) =>
      `Pigment dyes fade in UV sunshine over years; structural photonic crystals stay electric-vivid for millennia inside fossilized beetles by constructively reinforcing λ = ${c.peakNm} nm (${c.color})!`,
    goal: G(
      'Tune feather nanoscale spacing to engineer classic 520–560 nm iridescent Emerald Green peacock shimmer!',
      ['Adjust nano-layer spacing right near 180 nm.', 'Press Stack nano-crystal.'],
      ['180 nm gives λ = 533 nm pure Emerald Green!'],
      (_s, c) => c.peakNm >= 520 && c.peakNm <= 560,
      (_s, c) => `Peak ${c.peakNm} nm (${c.color}). Adjust spacing to 180 nm for Emerald Green!`
    ),
    predict: Q('If you grind up a brilliant blue Morpho butterfly wing into fine powder under a hammer, what color is the dust?', ['Dull brown/grey—destroying the nanoscale spacing erases the structural blue interference completely!', 'Neon blue paint', 'White'], 0, 'Structural colors live strictly in geometry, never chemical dye!'),
    quiz: [
      Q('Why does a hummingbird throat or soap bubble shift colors dramatically as you tilt your viewing angle?', ['Slanted viewing shortens optical path difference, blueshifting constructive Bragg interference!', 'Birds change dyes', 'Sunlight rotates'], 0, 'Angle-shifting color iridescence is the hallmark of optical wave interference!'),
      Q('Why do fossilized beetles locked in rock for 40 million years STILL gleam brilliant metallic green?', ['Mineral nano-lattices reflect structural wavelengths physically—impossible to chemically bleach!', 'Wax preserved paint', 'Sunlight charged shells'], 0, 'Geometry outlives organic dye molecules by tens of millions of years!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 700 / c.peakNm,
      amp: 30,
      speed: 6.5,
      col: c.peakNm < 495 ? '#2563eb' : c.peakNm < 570 ? '#059669' : '#d97706',
      unitTag: `${c.peakNm}nm ${c.color}`,
      step1: `${s.stepNm} nm Pitch`,
      step2: c.color,
      banner: 'Periodic nano-stacks reinforce one pure wavelength constructively with zero chemical pigment!',
    }),
  }),
  makeExpLab({
    id: 'optics_speckle_coherence',
    topic: 'Optics, Lasers & Photonics',
    lvl: 'Advanced',
    name: 'Laser speckle & coherence length',
    blurb: 'Bounce coherent laser light off rough paper—millions of tiny height bumps interfere into dancing grainy light & dark speckles!',
    btn: 'Scan laser speckle',
    vars: [['bwNm', 'Source spectral linewidth Δλ', 0.01, 20, 0.5, 0.05, 'nm']],
    calc: (s) => {
      const cohMm = f((532 * 532) / (s.bwNm * 1e6), 2);
      const sharpSpeckle = Number(cohMm) >= 1.5;
      return { cohNum: Number(cohMm), sharpSpeckle };
    },
    formula: (s, c) => `L_c = λ²/Δλ (Δλ=${f(s.bwNm, 2)}nm) → Coherence Length = ${c.cohNum} mm`,
    main: (c) => ['Coherence length', c.cohNum, 'mm'],
    read: (c) => [
      ['Wave phase memory length', `${c.cohNum} mm`],
      ['Speckle & hologram status', c.sharpSpeckle ? 'Crisp 3D holography ready ✓' : 'Smooth LED glow (no speckle)'],
    ],
    idea: (_s, c) =>
      `Regular flashlight waves scramble phases after micrometers—washing out interference! Narrow single-color lasers stay in lockstep across ${c.cohNum} mm, unlocking crisp speckle interferometry and 3D holograms!`,
    goal: G(
      'Achieve ≥ 2.50 mm laser coherence length required to record razor-sharp 3D optical holograms!',
      ['Narrow source wavelength linewidth down cleanly near ≤ 0.10 nm.', 'Press Scan laser speckle.'],
      ['Drop linewidth slider all the way down (≤ 0.10 nm) for ~2.8–28 mm coherence!'],
      (_s, c) => c.cohNum >= 2.5,
      (_s, c) => `L_c=${c.cohNum} mm. Narrow spectral linewidth Δλ ≤ 0.10 nm!`
    ),
    predict: Q('Why does a laser pointer spot on a painted wall look curiously grainy and sparkling when you wobble your head?', ['Scattered waves from microscopic rough wall bumps constructively and destructively interfere right onto your retina!', 'Laser diodes flicker', 'Paint glitters'], 0, 'Moving your eye shifts your retina interference nodes—proof of wave optics right in your living room!'),
    quiz: [
      Q('Why CAN’T an ordinary white LED flashlight record a sharp 3D laser hologram?', ['Wide white-light linewidth collapses coherence length below a single micron, blurring interference fringes instantly!', 'LEDs move slower', 'White misses mirrors'], 0, 'Holograms record frozen wave-phase interference across object depth!'),
      Q('Doctors shine laser speckle scanners across skin burns because…', ['Fast-moving red blood cells blur & shimmer the speckle pattern swiftly where blood flows healthily!', 'Lasers freeze skin', 'Speckles vanish in heat'], 0, 'Laser speckle contrast imaging maps live blood flow touch-free!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 2.5,
      amp: c.sharpSpeckle ? 32 : 12,
      speed: c.sharpSpeckle ? 8 : 3,
      col: '#dc2626',
      unitTag: `${c.cohNum} mm L_c`,
      step1: `Δλ = ${f(s.bwNm, 2)} nm`,
      step2: c.sharpSpeckle ? 'Hologram Ready ✓' : 'Incoherent LED',
      banner: 'Ultra-narrow wavelength spread locks wave crests in phase across long optical distances!',
    }),
  }),
];
