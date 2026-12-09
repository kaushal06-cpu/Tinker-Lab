import type { SimDef } from '../types/sim';
import { G, Q } from '../utils/simLogic';
import { makeExpLab, f } from './expLabFactory';

export const SIMS_EXPAND_14: SimDef[] = [
  // ==================== RENEWABLE ENERGY & SMART GRIDS (+14 → 20) ====================
  makeExpLab({
    id: 'ren_blade_sweep',
    topic: 'Renewable Energy & Smart Grids',
    lvl: 'Beginner',
    name: 'Wind turbine blade length squared power',
    blurb: 'Stretch turbine blades twice as long and catch 4× the sky area—powering whole towns smoothly from gentle coastal breezes!',
    btn: 'Spin wind rotor',
    vars: [['bladeM', 'Single blade length R', 15, 95, 10, 45, 'm'], ['windMs', 'Steady hub wind speed', 5, 14, 1, 9, 'm/s']],
    calc: (s) => {
      const areaM2 = Math.round(Math.PI * s.bladeM * s.bladeM);
      const mw = f((0.5 * 1.225 * areaM2 * Math.pow(s.windMs, 3) * 0.42) / 1e6, 2);
      const homes = Math.round(Number(mw) * 720);
      return { mwNum: Number(mw), homes };
    },
    formula: (s, c) => `P = ½ρ(π·${s.bladeM}²)·${s.windMs}³·Cp → ${c.mwNum} MW (${c.homes.toLocaleString()} Homes!)`,
    main: (c) => ['Clean turbine output', c.mwNum, 'MW'],
    read: (c) => [
      ['Generated wind electricity', `${c.mwNum} MW`],
      ['Homes powered continuously', `${c.homes.toLocaleString()} homes`],
    ],
    idea: (_s, c) =>
      `Swept circle area πR² scales with BLADE SQUARED, while wind energy grows with WIND SPEED CUBED! Modern 90 m offshore megaturbines capture ${c.mwNum} MW cleanly off one single tower!`,
    goal: G(
      'Reach massive offshore gigawatt-class scale delivering ≥ 8.00 MW from ONE single wind turbine at 11 m/s breeze!',
      ['Set wind speed cleanly ≥ 11 m/s and stretch blade length ≥ 85 m.', 'Press Spin wind rotor.'],
      ['85 m blade @ 11 m/s hits 7.77 MW — use 95 m blade @ 11 m/s for 9.70 MW!'],
      (s, c) => s.windMs >= 11 && c.mwNum >= 8.0,
      (s, c) => `Output=${c.mwNum} MW. Stretch blade length ≥ 95 m at ≥ 11 m/s wind!`
    ),
    predict: Q('Why do modern offshore wind turbines keep growing taller and wider (100+ m blades) instead of just planting 50 tiny roof fans?', ['Doubling blade length quadruples swept sky area AND reaches smoother faster steady winds higher above ocean waves!', 'Big blades glow warmer', 'Roof fans spin backwards'], 0, 'One 15 MW offshore turbine powers ~10,000 homes in a single ocean rotation!'),
    quiz: [
      Q('If steady wind speed picks up cleanly from 6 m/s to 12 m/s (2× faster), available wind power jumps by…', ['8×! (2³ = 8 because both air mass flow AND kinetic energy per kg grow with wind speed!)', '2×', '4×'], 0, 'That steep v³ law explains why hilltop siting doubles annual electricity!'),
      Q('Why do huge wind blades feather/twist flat edge-on once hurricanes top 25 m/s?', ['Beyond rated generator output, feathering spills fierce storm power safely so gears don’t shred!', 'To catch raindrops', 'To pause magnets'], 0, 'Active pitch blades cap power flat like airplane propellers!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'spin',
      angleRad: 0.2,
      radiusPct: Math.min(0.95, 0.28 + s.bladeM / 135),
      speedScale: 0.7 + s.windMs * 0.22,
      emoji: '🌬️',
      centerLabel: `${c.mwNum} MW`,
      col: '#15803d',
      step1: `${s.bladeM}m Blade @ ${s.windMs}m/s`,
      step2: `${c.homes.toLocaleString()} Homes ✓`,
      banner: 'Swept πR² rotor circle and v³ wind scaling turn taller offshore blades into multi-megawatt generators!',
    }),
  }),
  makeExpLab({
    id: 'ren_tidal_lunar',
    topic: 'Renewable Energy & Smart Grids',
    lvl: 'Intermediate',
    name: 'Bay-gate tidal barrage quadratic head power',
    blurb: 'Trap high Moon-pulled Bay of Fundy ocean tides behind a sea gate—energy scales as TIDAL RANGE SQUARED (H²) twice every single day!',
    btn: 'Release tidal sluice',
    vars: [['tideM', 'Bay high-to-low tidal drop H', 2, 14, 1, 7, 'm']],
    calc: (s) => {
      const mwhCycle = Math.round(6.5 * s.tideM * s.tideM);
      return { mwhCycle, viable: mwhCycle >= 260 };
    },
    formula: (s, c) => `E = ½ ρ·g·A·(${s.tideM}m)² → Energy per Tide = ${c.mwhCycle} MWh!`,
    main: (c) => ['Energy per tidal drop', c.mwhCycle, 'MWh'],
    read: (c) => [
      ['Tidal cycle output (every 12.4h)', `${c.mwhCycle} MWh`],
      ['Grid reliability superpower', '100% forecastable decades ahead ✓'],
    ],
    idea: (_s, c) =>
      `Unlike cloudy afternoons or calm winds, lunar ocean tides are predictable to the exact second for 1,000 years ahead! Raising basin height doubles BOTH water mass AND drop head, yielding ${c.mwhCycle} MWh cleanly!`,
    goal: G(
      'Harvest ≥ 600 MWh clean clockwork tidal power every 12.4-hour lunar cycle!',
      ['Site barrage cleanly in a giant funnel estuary with ≥ 10 m tide drop.', 'Press Release tidal sluice.'],
      ['10 m tide generates 650 MWh twice daily!'],
      (_s, c) => c.mwhCycle >= 600,
      (_s, c) => `Only ${c.mwhCycle} MWh. Pick estuary tide range ≥ 10 m!`
    ),
    predict: Q('Why does doubling tidal height H from 4 m to 8 m multiply potential energy per tide FOURFOLD (4× instead of 2×)?', ['Twice as high a slice holds 2× MORE water volume AND falls an average 2× FARTHER downhill (2 × 2 = 4×)!', 'Salt doubles density', 'Moon pulls harder'], 0, 'Quadratic H² scaling explains why funnel bays like Fundy & La Rance excel!'),
    quiz: [
      Q('Where does Earth’s ocean tidal energy ultimately come from physically?', ['Moon-Earth orbital rotation energy—slowly lengthening Earth’s day by ~1.7 milliseconds per century!', 'Sunlight only', 'Volcano heat'], 0, 'Tidal turbines tap celestial mechanics directly!'),
      Q('Modern underwater "tidal stream turbines" look like submerged underwater windmills primarily to…', ['Spin smoothly inside free ocean currents without damming entire coastal fish estuaries!', 'Trap whales', 'Warm sea salt'], 0, 'Open-channel tidal turbines protect mudflats and migrating salmon cleanly!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 2,
      xMax: 14,
      yMin: 0,
      yMax: 1300,
      xLabel: 'Tide Drop (m)',
      yLabel: 'MWh / Tide',
      fn: (x) => 6.5 * x * x,
      curX: s.tideM,
      curLabel: `${c.mwhCycle} MWh`,
      targetY: 600,
      targetLabel: '600 MWh',
      col: '#0e7490',
      step1: `${s.tideM}m Lunar Tide`,
      step2: `${c.mwhCycle} MWh Clockwork`,
      banner: 'Quadratic H² trapped basin physics delivers 100% predictable lunar electricity twice daily!',
    }),
  }),
  makeExpLab({
    id: 'ren_ev_v2g',
    topic: 'Renewable Energy & Smart Grids',
    lvl: 'Intermediate',
    name: 'Electric car Vehicle-to-Grid evening peak shave',
    blurb: 'Plug parked solar-charged EVs into evening neighborhood grids—just 10% of each car battery shaves costly gas peaker plants off completely!',
    btn: 'Dispatch EV fleet',
    vars: [['evsK', 'Parked V2G smart EVs (×1,000 cars)', 5, 80, 5, 25, 'k cars']],
    calc: (s) => {
      const mwPeak = Math.round(s.evsK * 7.2); // 7.2 kW per car
      const peakersSaved = Math.floor(mwPeak / 120);
      return { mwPeak, peakersSaved };
    },
    formula: (s, c) => `${s.evsK}k Parked EVs × 7.2 kW = ${c.mwPeak} MW Evening Peak → ${c.peakersSaved} Gas Plants Retired!`,
    main: (c) => ['Shaved evening peak', c.mwPeak, 'MW'],
    read: (c) => [
      ['Fleet V2G peak support', `${c.mwPeak} MW clean power`],
      ['Fossil peaker plants avoided', `${c.peakersSaved} dirty plants off ✓`],
    ],
    idea: (_s, c) =>
      `Average cars sit parked 95% of every day! Sharing just 10 kWh from parked batteries during 6–9 PM dinner spikes injects ${c.mwPeak} MW back cleanly—then recharges cheaply off midnight wind!`,
    goal: G(
      'Retire ≥ 3 dirty evening fossil peaker plants cleanly (shaving ≥ 360 MW evening grid surge)!',
      ['Enlist ≥ 50k neighborhood V2G bidirectional electric vehicles.', 'Press Dispatch EV fleet.'],
      ['50k cars inject 360 MW, shutting 3 fossil peaker plants down cleanly!'],
      (_s, c) => c.mwPeak >= 360 && c.peakersSaved >= 3,
      (_s, c) => `Only ${c.mwPeak} MW (${c.peakersSaved} plants). Enroll ≥ 50k smart EVs!`
    ),
    predict: Q('Why do commuters barely notice 10% V2G evening battery sharing when waking up next morning?', ['Cars recharge full again by 6 AM using cheap surplus midnight wind/off-peak power—and only plug-in cars above owners’ minimum range limit join!', 'Batteries recharge free', 'Motors unplug brakes'], 0, 'Bidirectional EVs turn city parking lots into multi-gigawatt grid shock absorbers!'),
    quiz: [
      Q('During sunny noon hours when solar panels flood lines faster than demand, smart EV chargers…', ['Ramp car charging UP fast to soak free noon sunshine instead of curtailing solar farms!', 'Disconnect power lines', 'Burn extra oil'], 0, 'Dynamic solar-soaking EV charging flattens California’s famous "Duck Curve"!'),
      Q('Vehicle-to-Home (V2H) keeps a family’s fridge, Wi-Fi, and lights glowing during a 3-day storm blackout because…', ['One 75 kWh EV battery holds roughly 6–7× more energy than a typical wall-mounted home battery!', 'Cars burn rainwater', 'Wheels spin generators'], 0, 'Your electric car doubles effortlessly as an emergency house backup generator!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: `${s.evsK}k EVs`,
      loadLbl: `${c.mwPeak} MW Grid`,
      flowSpeed: 0.5 + (s.evsK / 80) * 1.8,
      col: '#16a34a',
      gaugePct: Math.min(1, c.mwPeak / 580),
      step1: `${s.evsK}k V2G Fleet`,
      step2: `${c.peakersSaved} Plants Off ✓`,
      banner: 'Bidirectional parked EVs feed solar-stored electricity back smoothly across evening dinner surges!',
    }),
  }),
  makeExpLab({
    id: 'ren_microgrid_island',
    topic: 'Renewable Energy & Smart Grids',
    lvl: 'Intermediate',
    name: 'Hospital solar+battery blackout islanding',
    blurb: 'When downed storm trees kill city power lines, fast microgrid switches "island" the hospital cleanly in milliseconds onto rooftop solar & LFP storage!',
    btn: 'Test grid blackout',
    vars: [['battMwh', 'On-site hospital LFP battery', 2, 24, 2, 8, 'MWh']],
    calc: (s) => {
      const backupHrs = f(s.battMwh * 1.6 + 6, 1);
      const safe48h = Number(backupHrs) >= 36;
      return { hrsNum: Number(backupHrs), safe48h };
    },
    formula: (s, c) => `${s.battMwh} MWh LFP + Rooftop Solar → Blackout Ride-Through = ${c.hrsNum} hrs!`,
    main: (c) => ['Hospital blackout autonomy', c.hrsNum, 'hrs'],
    read: (c) => [
      ['Islanded storm runtime', `${c.hrsNum} hours continuous`],
      ['ICU & operating-room uptime', c.safe48h ? 'Multi-day storm resilient ✓' : 'Short reserve — needs diesel!'],
    ],
    idea: (_s, c) =>
      `Ordinary home solar shuts OFF during city blackouts to protect repair crews on wires! Automated microgrid isolation relays disconnect cleanly from broken streets within 16 ms—running critical ICUs ${c.hrsNum} hrs silently!`,
    goal: G(
      'Keep critical hospital ICUs & freezers humming safely for ≥ 38.0 hours straight during a multi-day storm blackout!',
      ['Size hospital LFP battery reserve ≥ 20 MWh.', 'Press Test grid blackout.'],
      ['20 MWh + solar sustains 38.0 hours uninterrupted islanded power!'],
      (_s, c) => c.hrsNum >= 38,
      (_s, c) => `Lasts only ${c.hrsNum} hrs. Expand hospital LFP reserve ≥ 20 MWh!`
    ),
    predict: Q('Wait—why MUST standard grid-tied rooftop solar panels shut completely OFF automatically during a neighborhood power outage?', ['"Anti-islanding": without disconnecting from street wires, rooftop solar would accidentally electrocute utility linemen fixing fallen cables!', 'Panels lack sunlight', 'Inverters freeze'], 0, 'Microgrids add a certified automatic isolation gateway separating campus wires safely from utility poles!'),
    quiz: [
      Q('Lithium Iron Phosphate (LFP) microgrid stationary batteries beat older cobalt EV cells for buildings because…', ['LFP resists thermal runaway fire stubbornly, lasts 4,000+ deep cycles, and uses zero scarce cobalt!', 'LFP holds 10× less', 'Cobalt stays colder'], 0, 'Iron & phosphate keep grid banks ultra-safe and affordable!'),
      Q('Grid-forming inverters inside microgrids take over a vital missing job once the utility grid disconnects:', ['Generating rock-steady 60 Hz / 50 Hz sine-wave voltage rhythm that solar panels lock onto!', 'Spinning roof fans', 'Increasing resistance'], 0, 'Grid-following panels need a grid-forming pacemaker signal!'),
    ],
    viz: (s, c) => ({
      kind: 'neuralGrid',
      nodes: ['Storm Out', '16ms Trip', 'Solar PV', `${s.battMwh}MWh`, `${c.hrsNum}h`],
      activeNodes: 5,
      signalSpeed: 1.5,
      col: c.safe48h ? '#059669' : '#d97706',
      step1: `${s.battMwh} MWh LFP`,
      step2: c.safe48h ? `${c.hrsNum}h Resilient ✓` : 'Needs Bigger Bank',
      banner: 'Fast isolation relays disconnect broken utility poles so solar+LFP batteries keep local campuses alive!',
    }),
  }),
  makeExpLab({
    id: 'ren_flywheel_hz',
    topic: 'Renewable Energy & Smart Grids',
    lvl: 'Advanced',
    name: 'Grid spinning flywheel inertia frequency hold',
    blurb: 'When a giant power plant trips offline unexpectedly, grid 60.00 Hz sags! Vacuum carbon flywheels inject instant megawatts in 5 ms to save blackouts!',
    btn: 'Catch plant trip',
    vars: [['inertiaSec', 'Synthetic grid inertia reserve', 1, 10, 1, 3, 's']],
    calc: (s) => {
      const dipHz = f(60 - 1.15 / Math.sqrt(s.inertiaSec), 2);
      const safe = Number(dipHz) >= 59.55;
      return { dipNum: Number(dipHz), safe };
    },
    formula: (_s, c) => `Sudden 1 GW Trip → Grid Frequency Nadir = ${c.dipNum} Hz ${c.safe ? '(STABLE ✓)' : '(BLACKOUT TRIP!)'}`,
    main: (c) => ['Minimum frequency dip', c.dipNum, 'Hz'],
    read: (c) => [
      ['Lowest AC grid frequency', `${c.dipNum} Hz (Nominal 60.00 Hz)`],
      ['Cascade blackout guard', c.safe ? 'Caught smoothly ≥ 59.55 Hz ✓' : 'Under-frequency relay crash!'],
    ],
    idea: (_s, c) =>
      `Heavy coal/hydro turbines naturally resisted sudden power drops with spinning metal momentum! As grids replace heavy turbines with solar panels, spinning synchronous condensers & vacuum flywheels hold drops cleanly above ${c.dipNum} Hz!`,
    goal: G(
      'Survive a sudden 1 GW power plant loss without letting AC grid frequency crash below 59.60 Hz!',
      ['Deploy fast flywheel / synchronous inertia cleanly ≥ 9 s.', 'Press Catch plant trip.'],
      ['9–10 s holds frequency dip safely at 59.62–59.64 Hz!'],
      (_s, c) => c.dipNum >= 59.6,
      (_s, c) => `Nadir dropped to ${c.dipNum} Hz! Boost grid flywheel inertia ≥ 9 s!`
    ),
    predict: Q('Why is keeping AC power grids hovering right near 60.00 Hz (or 50.00 Hz in Europe/Asia) literally an instant balance meter between supply and demand?', ['Any instant electricity generation drops even 1% behind demand, every generator slows slightly—dropping frequency immediately!', 'Wires shrink in heat', 'Transformers change pitch'], 0, 'Every fridge compressor & turbine spins locked directly to grid frequency!'),
    quiz: [
      Q('Vacuum magnetic-bearing flywheels store rotational kinetic energy proportional to angular speed…', ['SQUARED (½·I·ω²)—so spinning 2× faster stores 4× the blackout rescue energy!', 'Halved', 'Linearly'], 0, 'Lightweight carbon-fiber rotors whirl cleanly past 30,000 RPM in vacuum!'),
      Q('Besides physical flywheels, how can modern grid battery inverters deliver instant "synthetic inertia"?', ['Power electronics detect frequency slopes in 5 milliseconds and inject opposing battery current immediately!', 'By boiling steam', 'By dropping voltage 50%'], 0, 'Grid-forming battery inverters respond even faster than heavy steel!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'spin',
      angleRad: 0.4,
      radiusPct: 0.72,
      speedScale: 0.8 + s.inertiaSec * 0.25,
      emoji: '⚙️',
      centerLabel: `${c.dipNum} Hz`,
      col: c.safe ? '#059669' : '#dc2626',
      step1: `${s.inertiaSec}s Inertia`,
      step2: c.safe ? 'Blackout Saved ✓' : 'Hz Sag Trip!',
      banner: 'Spinning rotational inertia bridges the critical first seconds after sudden generator outages!',
    }),
  }),
  makeExpLab({
    id: 'ren_csp_salt',
    topic: 'Renewable Energy & Smart Grids',
    lvl: 'Intermediate',
    name: 'Molten-salt solar tower 24-hour heat tank',
    blurb: 'Bounce 10,000 desert mirrors onto glowing 565 °C liquid salt—store massive solar heat cheaply in insulated tanks to generate steam all night long!',
    btn: 'Store molten solar heat',
    vars: [['saltHrs', 'Insulated hot salt tank capacity', 2, 16, 2, 6, 'hrs']],
    calc: (s) => {
      const capFactor = Math.min(82, Math.round(28 + s.saltHrs * 3.6));
      return { capFactor, roundClock: s.saltHrs >= 12 };
    },
    formula: (s, c) => `${s.saltHrs}h 565°C Salt Tank → Annual Plant Capacity Factor = ${c.capFactor}%!`,
    main: (c) => ['24/7 capacity factor', c.capFactor, '%'],
    read: (c) => [
      ['Plant annual capacity factor', `${c.capFactor}% day+night`],
      ['Midnight turbine status', c.roundClock ? 'Spinning solar steam at 2 AM ✓' : 'Offline dark hours'],
    ],
    idea: (_s, c) =>
      `Why store solar energy in pricey batteries when insulated tanks of molten sodium/potassium nitrate salt hold 565 °C heat 10× cheaper per kWh?! Expanding hot tanks lifts reliable plant uptime to ${c.capFactor}%!`,
    goal: G(
      'Run a clean desert solar power tower reliably past midnight—achieving ≥ 72% annual capacity factor!',
      ['Size insulated molten-salt thermal tank ≥ 14 hours.', 'Press Store molten solar heat.'],
      ['14 hours delivers 78% round-the-clock dispatchable clean steam!'],
      (_s, c) => c.capFactor >= 72,
      (_s, c) => `Only ${c.capFactor}% capacity. Expand molten salt tank ≥ 14 hrs!`
    ),
    predict: Q('Why do Concentrated Solar Power towers use MOLTEN NITRATE SALTS at 565 °C instead of simple hot boiling water?', ['Water needs ultra-dangerous crushing pressure to stay liquid at 565 °C, while molten salt stays calm & unpressurized in thin tanks!', 'Salt reflects sunbeams', 'Salt never freezes'], 0, 'Unpressurized liquid salt makes giant thermal tanks simple and safe—just keep pipes above 240 °C melting!'),
    quiz: [
      Q('How do thousands of "heliostat" mirrors track the Sun smoothly across the desert floor all day?', ['Dual-axis motors tilt every mirror halfway between the Sun’s angle and the blazing central tower receiver!', 'Wind spins them', 'Water floats mirrors'], 0, 'Law of reflection keeps every beam pinned straight onto the glowing tower!'),
      Q('Storing thermal energy FIRST as heat before making steam beats storing solar electricity later because…', ['Insulated hot steel tanks store gigawatt-hours of clean energy for a tiny fraction of chemical battery cost!', 'Heat travels faster', 'Salt generates voltage'], 0, 'Thermal energy storage powers industrial steel/glass kilns and round-the-clock turbines!'),
    ],
    viz: (s, c) => ({
      kind: 'particles',
      count: 20,
      speedScale: 1.5,
      chamberLbl: `565°C · ${s.saltHrs}h Tank`,
      hotness: Math.min(1, 0.35 + s.saltHrs / 18),
      col: '#ea580c',
      step1: `${s.saltHrs}h Salt Tank`,
      step2: `${c.capFactor}% Uptime ✓`,
      banner: 'Insulated 565 °C molten salt stores sunny desert heat cheaply to spin clean steam turbines past midnight!',
    }),
  }),
  makeExpLab({
    id: 'ren_hydrogen_electrolyzer',
    topic: 'Renewable Energy & Smart Grids',
    lvl: 'Intermediate',
    name: 'Green hydrogen surplus wind splitting',
    blurb: 'Instead of wasting extra windy midnight power, split pure H₂O inside PEM electrolyzers—stashing clean H₂ fuel for steel mills & ships!',
    btn: 'Split H₂O molecules',
    vars: [['mwWind', 'Curtailed wind power fed', 10, 100, 10, 40, 'MW']],
    calc: (s) => {
      const kgHr = Math.round(s.mwWind * 18.2);
      const co2SavedT = f(kgHr * 0.01, 1);
      return { kgHr, co2Num: Number(co2SavedT) };
    },
    formula: (s, c) => `${s.mwWind} MW @ 55 kWh/kg → Clean H₂ Output = ${c.kgHr} kg/hr (−${c.co2Num} t CO₂/hr!)`,
    main: (c) => ['Green H₂ produced', c.kgHr, 'kg/hr'],
    read: (c) => [
      ['Clean hydrogen gas rate', `${c.kgHr} kg H₂ / hour`],
      ['Heavy industry CO₂ cut', `${c.co2Num} tons/hr displaced`],
    ],
    idea: (_s, c) =>
      `Batteries can’t fly transoceanic jets or melt green iron ore directly! Using surplus wind electricity (55 kWh/kg) cleanly cracks water into ${c.kgHr} kg/hr zero-carbon hydrogen leaving ONLY pure Oxygen bubbles!`,
    goal: G(
      'Supply a zero-carbon steel furnace cleanly with ≥ 1,450 kg/hr pure Green Hydrogen!',
      ['Channel ≥ 80 MW curtailed renewable power into the PEM stack.', 'Press Split H₂O molecules.'],
      ['80 MW produces 1,456 kg/hr green hydrogen continuously!'],
      (_s, c) => c.kgHr >= 1450,
      (_s, c) => `Only ${c.kgHr} kg/hr. Feed ≥ 80 MW clean surplus wind!`
    ),
    predict: Q('Today over 95% of industrial "Grey" hydrogen (for fertilizer & refining) still releases massive CO₂ because…', ['Steam-methane reforming cracks natural gas fossil methane instead of clean renewable water electrolysis!', 'Water weighs too heavy', 'Hydrogen comes from coal air'], 0, 'Electrolyzers powered by wind/solar/nuclear swap dirty methane for clean water!'),
    quiz: [
      Q('During electrolysis (2 H₂O → 2 H₂ + O₂), twice as much HYDROGEN gas bubbles out by volume as Oxygen because…', ['Every water molecule holds TWO hydrogen atoms per ONE oxygen atom (Avogadro’s gas law!)', 'H₂ moves half speed', 'Oxygen freezes'], 0, 'Watch two test tubes in class: the H₂ tube ALWAYS fills twice as fast!'),
      Q('Why shouldn’t passenger sedans burn hydrogen when normal Lithium-Ion EV batteries charge straight off wires?', ['Round-trip electricity → H₂ → fuel cell wastes ~65% of energy vs ~15% battery loss—save H₂ for heavy ships, steel, and fertilizer!', 'H₂ runs only cold', 'Batteries hold infinite miles'], 0, 'Hydrogen shines where batteries are far too heavy!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: `${s.mwWind} MW Wind`,
      loadLbl: `${c.kgHr} kg/h H₂`,
      flowSpeed: 0.5 + (s.mwWind / 100) * 1.8,
      col: '#0284c7',
      gaugePct: Math.min(1, s.mwWind / 100),
      step1: `${s.mwWind} MW PEM Stack`,
      step2: `${c.kgHr} kg/hr H₂ ✓`,
      banner: 'Surplus renewable electricity splits pure water into green hydrogen fuel for steel and ocean shipping!',
    }),
  }),
  makeExpLab({
    id: 'ren_agrivoltaics',
    topic: 'Renewable Energy & Smart Grids',
    lvl: 'Beginner',
    name: 'Elevated solar panels shading leafy crops',
    blurb: 'Raise tilted solar panels 3 meters over farm lettuce—gentle partial shade boosts crop water retention while cool soil cools panels faster!',
    btn: 'Harvest sun & crops',
    vars: [['coverPct', 'Overhead solar canopy spacing', 10, 80, 10, 40, '%']],
    calc: (s) => {
      const solarPct = Math.round(s.coverPct * 1.15);
      const cropPct = Math.round(Math.min(112, 100 + s.coverPct * 0.55 - Math.max(0, s.coverPct - 35) * 1.4));
      const landEff = solarPct + cropPct;
      return { solarPct, cropPct, landEff };
    },
    formula: (_s, c) => `${c.solarPct}% Solar Power + ${c.cropPct}% Lettuce Yield = ${c.landEff}% Land Productivity!`,
    main: (c) => ['Combined land yield', c.landEff, '%'],
    read: (c) => [
      ['Solar harvest + Cool crop', `${c.solarPct}% Elec + ${c.cropPct}% Food`],
      ['Combined dual-use efficiency', `${c.landEff}% land value ✓`],
    ],
    idea: (_s, c) =>
      `Why fight farms vs solar? Many crops hit "light saturation" past noon and scorch! Elevated semi-spaced solar panels shade soil cooler, saving irrigation water while delivering ${c.landEff}% combined food+power off one acre!`,
    goal: G(
      'Achieve ≥ 150% double-duty land productivity WITHOUT starving leafy crops below ≥ 90% food harvest!',
      ['Space overhead solar canopies thoughtfully around 40–50%.', 'Press Harvest sun & crops.'],
      ['40% spacing hits 46% solar + 112% heat-protected lettuce = 158% total land yield!'],
      (_s, c) => c.landEff >= 150 && c.cropPct >= 90,
      (_s, c) => `Land=${c.landEff}%, Crop=${c.cropPct}%. Space panels around 40–50%!`
    ),
    predict: Q('Wait—why do silicon solar panels under green growing farm crops actually generate ~3% MORE electricity per panel than panels over hot bare gravel?', ['Cool moist transpiring leaves keep panel backsides cooler, lifting solar silicon voltage efficiency!', 'Plants reflect green light', 'Roots ground current'], 0, 'True win-win symbiosis between agriculture and clean electrons!'),
    quiz: [
      Q('Which crops thrive BEST beneath spaced agrivoltaic shade panels in hot sunny climates?', ['Leafy greens (lettuce, kale, spinach), berries, tomatoes, and sheep-grazed clover!', 'Desert cacti only', 'Deep sea kelp'], 0, 'Cooler microclimates cut irrigation water use up to 30%!'),
      Q('Mounting panels high on tall posts lets farmers drive…', ['Tractors and hay equipment smoothly underneath while grazing sheep mow weeds naturally!', 'Airplanes', 'Submarines'], 0, 'Dual-use solar sheep pastures are booming across rural grids!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Solar Elec', value: c.solarPct, max: 120, text: `${c.solarPct}%`, col: '#eab308' },
        { label: 'Crop Food', value: c.cropPct, max: 120, text: `${c.cropPct}%`, col: '#16a34a' },
      ],
      dialPct: Math.min(1, c.landEff / 170),
      dialTitle: 'Land Gain',
      dialText: `${c.landEff}%`,
      step1: `${s.coverPct}% Canopy`,
      step2: `${c.landEff}% Synergy ✓`,
      banner: 'Elevated solar panels shield heat-stressed crops while cool leaf transpiration boosts PV efficiency!',
    }),
  }),
  makeExpLab({
    id: 'ren_reactive_pf',
    topic: 'Renewable Energy & Smart Grids',
    lvl: 'Advanced',
    name: 'Grid power factor phase-angle capacitor fix',
    blurb: 'Factory motors pull lagging reactive current that heats power lines without doing real work—snap capacitor banks across lines to align phase!',
    btn: 'Align grid phase',
    vars: [['pf', 'Factory Power Factor cos(φ)', 0.55, 1.0, 0.05, 0.7, 'PF']],
    calc: (s) => {
      const amps = Math.round(100 / s.pf);
      const wireHeatPct = Math.round((amps * amps) / 100);
      return { amps, wireHeatPct, clean: s.pf >= 0.95 };
    },
    formula: (s, c) => `PF=${f(s.pf, 2)} → Wire Current = ${c.amps} A · Line Heat Loss = ${c.wireHeatPct}%`,
    main: (c) => ['Line heat loss', c.wireHeatPct, '%'],
    read: (c) => [
      ['Required line current', `${c.amps} A for identical 100 kW work`],
      ['Grid I²R copper waste', `${c.wireHeatPct}% baseline (${c.clean ? 'Corrected ✓' : 'Utility penalty!'})`],
    ],
    idea: (_s, c) =>
      `Inductive motors slosh "reactive energy" back and forth every 60 Hz cycle! At PF=0.60, wires haul 167 A and burn ${c.wireHeatPct}% extra heat—local capacitor banks cancel sloshing locally down to 100%!`,
    goal: G(
      'Eliminate reactive utility grid fees by pulling line I²R copper losses cleanly down ≤ 111% (PF ≥ 0.95)!',
      ['Switch capacitor banks in until Power Factor reaches ≥ 0.95.', 'Press Align grid phase.'],
      ['PF 0.95–1.00 cuts wire loss down cleanly to 100–111%!'],
      (_s, c) => c.wireHeatPct <= 111 && c.clean,
      (_s, c) => `Loss=${c.wireHeatPct}% @ ${c.amps}A. Correct PF cleanly ≥ 0.95!`
    ),
    predict: Q('Why do electric utilities slap hefty extra penalty charges on big factories running at sloppy 0.65 Power Factor?', ['The factory still draws huge wasteful Amps heating city transformers & power lines even though kilowatt-hour meters miss reactive sloshing!', 'Meters spin faster', 'Capacitors cost less'], 0, 'Correcting PF frees giant grid cable capacity instantly without stringing new copper!'),
    quiz: [
      Q('Factory motors act inductively (current LAGS voltage). Engineers fix lagging PF cleanly using parallel…', ['Capacitor banks (whose current LEADS voltage, canceling magnetic slosh right at the building!)', 'Giant heaters', 'Longer wires'], 0, 'Inductive lag + Capacitive lead = crisp unity 1.00 Power Factor!'),
      Q('Resistive devices like plain incandescent bulbs and toasters naturally maintain Power Factor equal to…', ['1.00 (voltage and current peak strictly in step together!)', '0.00', '0.50'], 0, 'Only spinning coils and switching rectifiers pull phase out of sync!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 2.2,
      amp: 28,
      secondWaveFreq: 2.2,
      speed: 5.5,
      col: c.clean ? '#059669' : '#d97706',
      col2: '#64748b',
      unitTag: `PF ${f(s.pf, 2)} · ${c.amps}A`,
      step1: `PF = ${f(s.pf, 2)}`,
      step2: c.clean ? 'Phase Locked ✓' : `${c.wireHeatPct}% Heat Waste!`,
      banner: 'Adding capacitor banks aligns current back in step with voltage, slashing wasted I²R line losses!',
    }),
  }),
  makeExpLab({
    id: 'ren_heat_network',
    topic: 'Renewable Energy & Smart Grids',
    lvl: 'Beginner',
    name: 'District waste-heat hot-water city loop',
    blurb: 'Stop dumping scorching power-plant & data-center warmth into empty rivers—pipe 80 °C water directly underneath neighborhoods to heat apartments!',
    btn: 'Pump city heat loop',
    vars: [['recoveredPct', 'Data-center / plant heat captured', 0, 90, 10, 30, '%']],
    calc: (s) => {
      const totalEff = Math.round(38 + s.recoveredPct * 0.58);
      const co2Cut = Math.round(s.recoveredPct * 0.85);
      return { totalEff, co2Cut };
    },
    formula: (_s, c) => `38% Electric + ${c.totalEff - 38}% District Heat → Total Fuel Efficiency = ${c.totalEff}%!`,
    main: (c) => ['Combined energy yield', c.totalEff, '%'],
    read: (c) => [
      ['Combined heat+power efficiency', `${c.totalEff}%`],
      ['Apartment boiler fuel saved', `${c.co2Cut}% CO₂ cut ✓`],
    ],
    idea: (_s, c) =>
      `Lone power stations throw ~60% of fuel heat straight out cooling towers! Nordic cities pipe that warm water safely under snowy sidewalks & apartments—skyrocketing net efficiency to ${c.totalEff}%!`,
    goal: G(
      'Upgrade lonely 38% thermal efficiency into a Nordic-grade ≥ 84% Combined Heat & Power district loop!',
      ['Capture ≥ 80% industrial / data-center waste heat into insulated neighborhood pipes.', 'Press Pump city heat loop.'],
      ['80% captured lifts net system efficiency right up to 84%!'],
      (_s, c) => c.totalEff >= 84,
      (_s, c) => `Efficiency=${c.totalEff}%. Capture ≥ 80% waste heat into district pipes!`
    ),
    predict: Q('In Copenhagen, over 98% of city buildings connect cleanly to insulated district hot-water pipes because…', ['Storing & pumping centralized geothermal, biomass, or server waste heat costs far less than thousands of tiny gas boilers!', 'Pipes melt cars', 'Water boils cold'], 0, 'Modern AI data-center server cooling now heats thousands of nearby European homes!'),
    quiz: [
      Q('If AI training server racks output warm 45 °C cooling liquid, how do modern "5th-generation" networks boost it to 65 °C showers?', ['Electric heat pumps boost lukewarm district pipes smoothly up to hot-water taps with 4× COP efficiency!', 'Gas torches', 'Chemical bombs'], 0, 'Warm-loop heat pumps make even low-grade server warmth super valuable!'),
      Q('How do insulated steel underground district heating pipes lose less than 1 °C per kilometer?', ['Thick polyurethane foam jackets inside sealed waterproof outer casings!', 'Heating wires', 'Salt water'], 0, 'Giant city water loops even act as giant seasonal thermal batteries!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: 'Data Center',
      loadLbl: `${c.totalEff}% Warm City`,
      flowSpeed: 0.4 + (s.recoveredPct / 90) * 1.8,
      col: '#ea580c',
      gaugePct: c.totalEff / 100,
      step1: `${s.recoveredPct}% Recovered`,
      step2: `${c.totalEff}% Net Yield ✓`,
      banner: 'Piping server & plant waste heat under city streets lifts total energy utilization above 85%!',
    }),
  }),
  makeExpLab({
    id: 'ren_bifacial_snow',
    topic: 'Renewable Energy & Smart Grids',
    lvl: 'Beginner',
    name: 'Two-sided bifacial solar snow-bounce gain',
    blurb: 'Swap opaque white backsheets for clear glass underneath solar panels—catch crisp snow & sand ground reflections on BOTH sides simultaneously!',
    btn: 'Flip bifacial sun',
    vars: [['groundAlb', 'Ground bounce albedo (Asphalt=0.1..Snow=0.8)', 0.1, 0.8, 0.1, 0.2, 'α']],
    calc: (s) => {
      const gainPct = Math.round(s.groundAlb * 38);
      const totalKwh = Math.round(400 * (1 + gainPct / 100));
      return { gainPct, totalKwh };
    },
    formula: (s, c) => `Albedo ${f(s.groundAlb, 1)} Rear Bounce → +${c.gainPct}% Bonus Gain (${c.totalKwh} W/panel!)`,
    main: (c) => ['Rear-side bonus yield', c.gainPct, '%'],
    read: (c) => [
      ['Backside reflection bonus', `+${c.gainPct}% extra free watts`],
      ['Peak total panel output', `${c.totalKwh} Watts`],
    ],
    idea: (_s, c) =>
      `Why waste sunlight bouncing harmlessly off white snow or bright desert sand underneath panels? Double-glass bifacial modules absorb front sky + rear ground bounce simultaneously (+${c.gainPct}% bonus power)!`,
    goal: G(
      'Harvest ≥ +25% FREE extra backside bonus solar watts over bright reflective alpine snow or white gravel!',
      ['Mount panels high over bright snow or white crushed stone (albedo ≥ 0.7).', 'Press Flip bifacial sun.'],
      ['Albedo 0.7–0.8 unlocks +27–30% extra bifacial generation!'],
      (_s, c) => c.gainPct >= 25,
      (_s, c) => `Only +${c.gainPct}% bonus. Brighten ground albedo ≥ 0.7!`
    ),
    predict: Q('Why do utility-scale solar farms across snowy winter states actually set clean single-day records right after crisp spring snowfalls?', ['Bifacial backsides drink bright 80% snow reflections while freezing winter air keeps silicon voltage super crisp!', 'Snow feeds silicon', 'Clouds double UV'], 0, 'Cold bright snowy sunshine is solar silicon paradise!'),
    quiz: [
      Q('Vertical East-West bifacial solar fences running along highway sound barriers harvest peak sun twice daily:', ['Both morning sunrise (East face) AND late-afternoon commuter surge (West face)!', 'Midnight only', 'Underground'], 0, 'Vertical fences also stay snow-free all winter long!'),
      Q('Mounting a bifacial panel tightly flat directly against dark asphalt roof shingles kills rear bonus because…', ['Zero daylight reaches underneath AND dark tar absorbs 90% of light anyway!', 'Glass snaps', 'Shingles invert polarity'], 0, 'Elevated racks + bright white TPO roof membranes unlock real bifacial gains!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 35,
      outDeg: 35,
      transmitPct: Math.min(98, 70 + c.gainPct),
      mediumLbl: `+${c.gainPct}% Rear Side`,
      col: '#eab308',
      step1: `Albedo ${f(s.groundAlb, 1)}`,
      step2: `${c.totalKwh} W Total ✓`,
      banner: 'Double-glass bifacial solar captures sky sun on top AND snow/sand reflections straight underneath!',
    }),
  }),
  makeExpLab({
    id: 'ren_offshore_hub',
    topic: 'Renewable Energy & Smart Grids',
    lvl: 'Intermediate',
    name: 'Deeper ocean steady wind capacity factor',
    blurb: 'Float giant wind turbines far out past deep coastal shelves—smooth uninterrupted ocean winds boost steady capacity factor past 55%!',
    btn: 'Tow floating turbine',
    vars: [['distKm', 'Distance offshore past coastline', 1, 80, 5, 10, 'km']],
    calc: (s) => {
      const capFactor = Math.round(30 + 28 * (1 - Math.exp(-s.distKm / 28)));
      return { capFactor, steady: capFactor >= 52 };
    },
    formula: (s, c) => `${s.distKm} km Offshore Smoothness → Capacity Factor = ${c.capFactor}%`,
    main: (c) => ['Steady capacity factor', c.capFactor, '%'],
    read: (c) => [
      ['Annual average output share', `${c.capFactor}% of nameplate max`],
      ['Coastal wind quality', c.steady ? 'Baseload-grade ocean tradewind ✓' : 'Gusty tree/hill turbulence'],
    ],
    idea: (_s, c) =>
      `Trees, hills, and buildings brake onshore wind unevenly—capping onshore wind around ~30–35% capacity! Towed past deep coastal shelves, flat seas let massive rotors hum steadily at ${c.capFactor}%!`,
    goal: G(
      'Unlock baseload-caliber ≥ 54% wind capacity factor far beyond shallow coastal turbulence!',
      ['Tow floating spar-buoy farms ≥ 55 km out to open sea.', 'Press Tow floating turbine.'],
      ['55+ km offshore pushes steady annual capacity factor cleanly ≥ 54%!'],
      (_s, c) => c.capFactor >= 54,
      (_s, c) => `Only ${c.capFactor}%. Move floating wind farm ≥ 55 km offshore!`
    ),
    predict: Q('Why are engineers inventing FLOATING wind turbine pontoons moored by chains instead of hammering monopiles into the ocean floor everywhere?', ['Past ~60 meters ocean depth (like California, Japan, & Norway coasts), seabed steel piles become impossibly long—floating rigs unlock deep oceans worldwide!', 'Steel melts deep down', 'Fish climb piles'], 0, '80% of the world’s prime coastal wind blows above deep offshore waters!'),
    quiz: [
      Q('Sending 2 GW of offshore power 60 km underwater back to shore switches from AC to High-Voltage DC cables because…', ['Long undersea AC cables waste giant charging currents into ocean capacitance every 60 Hz cycle!', 'Water cools AC dead', 'DC uses sea salt'], 0, 'Subsea HVDC brings deep ocean wind ashore with minimal cable loss!'),
      Q('Surprisingly, underwater wind farm foundations often boost local fish populations because…', ['Rock scour-protection piles act as protected artificial reefs banning bottom-trawler nets!', 'Turbines glow fish food', 'Magnets herd tuna'], 0, 'Well-sited reefs turn turbine bases into marine nurseries!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 1,
      xMax: 80,
      yMin: 25,
      yMax: 62,
      xLabel: 'Offshore (km)',
      yLabel: 'Capacity %',
      fn: (x) => 30 + 28 * (1 - Math.exp(-x / 28)),
      curX: s.distKm,
      curLabel: `${c.capFactor}%`,
      targetY: 54,
      targetLabel: '54% Steady',
      col: '#0369a1',
      step1: `${s.distKm} km Out`,
      step2: `${c.capFactor}% Baseload ✓`,
      banner: 'Unobstructed ocean horizons deliver smoother faster tradewinds, lifting turbine output past 54%!',
    }),
  }),
  makeExpLab({
    id: 'ren_smart_thermostat',
    topic: 'Renewable Energy & Smart Grids',
    lvl: 'Beginner',
    name: 'Peak-hour smart AC demand-response shift',
    blurb: 'Pre-cool a million homes 2 °C early at sunny 2 PM when solar power overflows, then coast compressors quietly off during scorching 6 PM peaks!',
    btn: 'Shift peak cooling',
    vars: [['preCoolPct', 'Homes pre-cooling at 2 PM solar peak', 0, 100, 10, 20, '%']],
    calc: (s) => {
      const mwShaved = Math.round(s.preCoolPct * 14.5);
      const billSaved = Math.round(12 + s.preCoolPct * 0.24);
      return { mwShaved, billSaved };
    },
    formula: (s, c) => `${s.preCoolPct}% Virtual Thermal Battery → ${c.mwShaved} MW Shaved · −${c.billSaved}% Peak Bill`,
    main: (c) => ['Evening peak shaved', c.mwShaved, 'MW'],
    read: (c) => [
      ['6 PM grid demand cut', `${c.mwShaved} MW virtual power plant`],
      ['Average household savings', `${c.billSaved}% lower electric bill ✓`],
    ],
    idea: (_s, c) =>
      `Drywall, carpets, and furniture hold cooling cold like a free house battery! Pre-chilling rooms slightly at sunny 2 PM shifts ${c.mwShaved} MW off evening blackouts without sacrificing comfort!`,
    goal: G(
      'Build a clean ≥ 1,100 MW "Virtual Power Plant" purely by shifting home smart thermostats into sunny afternoon hours!',
      ['Enroll ≥ 80% of neighborhood smart thermostats.', 'Press Shift peak cooling.'],
      ['80% participation shaves 1,160 MW cleanly without digging a single wire!'],
      (_s, c) => c.mwShaved >= 1100,
      (_s, c) => `Only ${c.mwShaved} MW shaved. Enroll ≥ 80% neighborhood smart thermostats!`
    ),
    predict: Q('Why do utilities happily PAY households cash rebates to let smart thermostats bump temperatures +2 °C for 2 hours during heatwaves?', ['Paying customers $50/summer costs 10× LESS than building billion-dollar gas peaker plants used just 40 hours/year!', 'AC blows warmer dust', 'Meters run backwards'], 0, 'Flexible "negawatts" beat dirty peak megawatts every single time!'),
    quiz: [
      Q('Hot water heaters inside insulated home basements are ALSO brilliant smart thermal batteries because…', ['Heating tank water extra hot at noon stores clean solar kilowatt-hours safely all night for morning showers!', 'Water makes electricity', 'Pipes hold lithium'], 0, 'Simple mixing valves keep tap showers safe at 48 °C while tanks hold 60 °C solar heat!'),
      Q('Pre-cooling works ONLY without miserably hot 7 PM rooms if…', ['Homes maintain basic roof insulation & closed blinds so afternoon cold coasts gently through 6–8 PM!', 'Windows stay open', 'Fans blow upward'], 0, 'Weatherization + smart scheduling make buildings glide over grid peaks!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Raw Peak', value: 1600, max: 1800, text: '1,600 MW', col: '#dc2626' },
        { label: 'Shifted', value: Math.max(150, 1600 - c.mwShaved), max: 1800, text: `${1600 - c.mwShaved} MW`, col: '#059669' },
      ],
      dialPct: s.preCoolPct / 100,
      dialTitle: 'Homes Active',
      dialText: `${s.preCoolPct}%`,
      step1: `${s.preCoolPct}% Pre-Cool`,
      step2: `−${c.mwShaved} MW Peak ✓`,
      banner: 'Pre-cooling homes on cheap sunny noon electricity turns neighborhood walls into clean grid batteries!',
    }),
  }),
  makeExpLab({
    id: 'ren_sodium_battery',
    topic: 'Renewable Energy & Smart Grids',
    lvl: 'Intermediate',
    name: 'Salt-abundant grid sodium-ion storage pack',
    blurb: 'Swap scarce mined Lithium for earth-abundant common Sodium salt—power freezing winter sub-zero grids at 30% lower mineral cost!',
    btn: 'Cycle sodium-ion pack',
    vars: [['tempC', 'Operating winter outdoor temp', -30, 30, 10, -10, '°C']],
    calc: (s) => {
      const capRetain = Math.round(Math.min(100, 99 - Math.max(0, 10 - s.tempC) * 0.45));
      const liRetain = Math.round(Math.min(100, 99 - Math.max(0, 10 - s.tempC) * 1.45));
      return { capRetain, liRetain, winterWin: capRetain - liRetain };
    },
    formula: (s, c) => `@ ${s.tempC}°C → Sodium Retains ${c.capRetain}% vs Standard Li-Ion ${c.liRetain}%!`,
    main: (c) => ['Cold sodium retention', c.capRetain, '%'],
    read: (c) => [
      ['Sodium-ion cold capacity', `${c.capRetain}% available`],
      ['Cold advantage over Li-ion', `+${c.winterWin}% extra winter power ✓`],
    ],
    idea: (_s, c) =>
      `Sodium sits right below Lithium on Column 1 of the Periodic Table—except Earth’s oceans hold INFINITE sodium salt! Hard-carbon anodes keep Sodium-ion batteries running cleanly down to −20 °C (${c.capRetain}%!) at bargain cost!`,
    goal: G(
      'Prove Sodium-ion’s brutal sub-zero Arctic edge—outperforming Lithium by ≥ +35% retained energy in deep −30 °C winter!',
      ['Test pack operation down in freezing −30 °C Arctic cold.', 'Press Cycle sodium-ion pack.'],
      ['At −30 °C, Sodium holds 81% vs Lithium’s frozen 41% (+40% lead)!'],
      (s, c) => s.tempC <= -30 && c.winterWin >= 35,
      (s, c) => `Gap=${c.winterWin}% at ${s.tempC}°C. Chill pack down to −30 °C!`
    ),
    predict: Q('Why CAN’T tiny city scooters just swap Lithium for Sodium-ion and gain 2× longer driving range?', ['Sodium ions & atoms are heavier & carry slightly lower cell voltage (~3.1 V vs 3.7 V), making packs heavier per kWh—ideal for grid containers & budget EVs!', 'Sodium freezes warm', 'Salt dissolves copper'], 0, 'Weight matters least inside stationary solar sheds & entry-level city cars!'),
    quiz: [
      Q('A killer safety shipping trick: completely discharged Sodium-ion cells can ship at ZERO volts (0.0 V!) safely without dying because…', ['Sodium doesn’t corrode cheap aluminum current foils on EITHER electrode at 0 V!', 'Air turns inert', 'Water fills inside'], 0, 'Both anode & cathode foils use cheap abundant aluminum—ditching pricey copper too!'),
      Q('Zero reliance on mined Lithium, Cobalt, or Nickel frees grid battery supply chains from…', ['Mineral bottlenecks, toxic mining geopolitics, and sharp commodity price spikes!', 'Sunlight clouds', 'Gravity'], 0, 'Salt, iron, manganese, and plant-derived hard carbon scale cleanly everywhere!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Sodium-Ion', value: c.capRetain, max: 100, text: `${c.capRetain}%`, col: '#059669' },
        { label: 'Std Li-Ion', value: c.liRetain, max: 100, text: `${c.liRetain}%`, col: '#64748b' },
      ],
      dialPct: (s.tempC + 30) / 60,
      dialTitle: 'Temp',
      dialText: `${s.tempC}°C`,
      step1: `${s.tempC} °C Cold`,
      step2: `+${c.winterWin}% Na Advantage`,
      banner: 'Abundant salt-derived Sodium-ion grids ditch scarce cobalt & copper while shrugging off sub-zero cold!',
    }),
  }),

  // ==================== AEROSPACE & ROCKETRY (+16 → 20) ====================
  makeExpLab({
    id: 'aero_tsiolkovsky',
    topic: 'Aerospace & Rocketry',
    lvl: 'Intermediate',
    name: 'Tsiolkovsky rocket fuel mass & delta-V',
    blurb: 'To reach Earth orbit at 9,400 m/s, rockets must pack over 85% pure propellant by mass—logarithmic Tsiolkovsky tyranny punishes every extra gram!',
    btn: 'Ignite orbital burn',
    vars: [['fuelPct', 'Rocket propellant mass fraction', 50, 92, 2, 78, '%'], ['isp', 'Engine exhaust efficiency Isp', 280, 450, 15, 340, 's']],
    calc: (s) => {
      const ratio = 1 / (1 - s.fuelPct / 100);
      const dv = Math.round(s.isp * 9.81 * Math.log(ratio));
      return { dv, orbit: dv >= 9300 };
    },
    formula: (s, c) => `Δv = ${s.isp}·g₀·ln(${f(1 / (1 - s.fuelPct / 100), 1)}) = ${c.dv.toLocaleString()} m/s!`,
    main: (c) => ['Rocket delta-V reach', c.dv, 'm/s'],
    read: (c) => [
      ['Total delta-V speed budget', `${c.dv.toLocaleString()} m/s`],
      ['Low Earth Orbit (9,300+ m/s)', c.orbit ? 'ORBIT ACHIEVED! ✓' : 'Falls back into ocean!'],
    ],
    idea: (_s, c) =>
      `Why do rockets look like giant flying soda cans with tiny capsules perched on top? You must burn fuel to lift ALL the later fuel! Reaching ${c.dv.toLocaleString()} m/s orbital speed takes ~90% propellant or high-Isp hydrogen!`,
    goal: G(
      'Shatter the fierce "Tyranny of the Rocket Equation" and reach Low Earth Orbit cleanly (Δv ≥ 9,400 m/s)!',
      ['Push propellant mass fraction ≥ 88% AND upgrade Isp ≥ 385 s (or max 92% kerosene).', 'Press Ignite orbital burn.'],
      ['90% propellant + 415 s Methalox/Hydrolox sails past 9,370 m/s!'],
      (_s, c) => c.dv >= 9400,
      (_s, c) => `Only ${c.dv} m/s (need 9,400 m/s). Lighten dry tank % or raise Isp!`
    ),
    predict: Q('Why do orbital rockets ALWAYS drop empty lower booster stages into the sea instead of hauling one single giant tank all the way to orbit?', ['Carrying dead empty metal tank mass kills the mass ratio inside ln(M_full/M_empty)—dumping empty tanks shoots Δv skyward!', 'Empty tanks melt', 'Air pulls empty fins'], 0, 'Multi-staging resets the Tsiolkovsky logarithm cleanly mid-flight!'),
    quiz: [
      Q('Liquid Hydrogen/Oxygen (Isp ≈ 450 s) packs ~30% MORE Δv per kg than dense Kerosene (Isp ≈ 310 s), yet first-stage boosters often still pick Kerosene/Methane because…', ['Fluffy low-density hydrogen demands gigantic heavy balloons of tank metal & ultra-cold −253 °C plumbing!', 'Hydrogen burns green', 'Kerosene floats'], 0, 'Kerosene/Methane shine off launchpads; Hydrogen dominates sleek upper vacuum stages!'),
      Q('Wait—does a rocket launch faster by "pushing against thick launchpad air"?', ['NO! Newton’s 3rd Law throws hot exhaust backward cleanly EVEN BETTER inside pure empty outer-space vacuum!', 'Yes—needs air pressure', 'Air lifts thrust'], 0, 'Air actually slows exhaust slightly; rockets run peak Isp in vacuum!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 50,
      xMax: 92,
      yMin: 2000,
      yMax: 12000,
      xLabel: 'Fuel % of Rocket',
      yLabel: 'Delta-V (m/s)',
      fn: (x) => s.isp * 9.81 * Math.log(1 / (1 - x / 100)),
      curX: s.fuelPct,
      curLabel: `${c.dv} m/s`,
      targetY: 9400,
      targetLabel: 'LEO Orbit',
      col: c.orbit ? '#059669' : '#1d4ed8',
      step1: `${s.fuelPct}% Fuel @ ${s.isp}s`,
      step2: c.orbit ? 'Orbit Reached ✓' : 'Suborbital Fall!',
      banner: 'Logarithmic Tsiolkovsky physics demands >88% pure propellant or high-Isp engines to break Earth gravity!',
    }),
  }),
  makeExpLab({
    id: 'aero_bell_nozzle',
    topic: 'Aerospace & Rocketry',
    lvl: 'Intermediate',
    name: 'Vacuum vs sea-level rocket nozzle flare',
    blurb: 'Match exhaust pressure strictly to outside air pressure—pinched bells lose vacuum thrust, while huge vacuum bells wobble & tear on launchpads!',
    btn: 'Fire bell nozzle',
    vars: [['expRatio', 'Nozzle exit expansion ratio', 10, 120, 10, 30, ':1'], ['altKm', 'Flight altitude', 0, 100, 10, 0, 'km']],
    calc: (s) => {
      const idealRatio = 14 + s.altKm * 0.95;
      const err = Math.abs(s.expRatio - idealRatio);
      const effPct = Math.round(Math.max(55, 100 - err * 0.45));
      return { effPct, ideal: Math.round(idealRatio), matched: effPct >= 95 };
    },
    formula: (s, c) => `Alt ${s.altKm} km (Ideal ${c.ideal}:1) vs ${s.expRatio}:1 Bell → Nozzle Thrust = ${c.effPct}%`,
    main: (c) => ['Nozzle thrust efficiency', c.effPct, '%'],
    read: (c) => [
      ['Bell pressure match', `${c.effPct}% peak efficiency`],
      ['Plume expansion shape', c.matched ? 'Crisp straight Mach diamonds ✓' : 'Flow separation / under-expanded'],
    ],
    idea: (_s, c) =>
      `Why does SpaceX fit tiny narrow bells on sea-level Falcon boosters yet giant wide vacuum bells on upper stages?! Air squeezes sea-level flames tight; high vacuum lets plumes flare wide—matching boosts thrust to ${c.effPct}%!`,
    goal: G(
      'Maximize rocket exhaust efficiency ≥ 97% cleanly way up in near-vacuum 90 km upper-stage flight!',
      ['Fly upper stage up at 90 km altitude AND swap onto a giant wide vacuum bell (~100:1).', 'Press Fire bell nozzle.'],
      ['At 90 km (ideal ~100:1), a 100:1 expansion bell hits 100% crisp thrust!'],
      (s, c) => s.altKm >= 90 && c.effPct >= 97,
      (s, c) => s.altKm < 90 ? 'Climb upper stage ≥ 90 km!' : `Eff=${c.effPct}% (ideal ~${c.ideal}:1). Flare nozzle wider!`
    ),
    predict: Q('Why CAN’T rockets simply bolt ONE huge 120:1 vacuum bell onto the bottom first-stage launchpad engines?', ['Dense 1-atmosphere sea-level air crushes sideways inside huge bells, ripping unstable flame shockwaves violently off nozzle walls!', 'Wide bells hit ground', 'Air freezes bells'], 0, 'Aerospike nozzles or dual-bell stages try to self-adjust cleanly across all altitudes!'),
    quiz: [
      Q('Those crisp glowing shock-diamond rings visible inside supersonic rocket flames show…', ['Standing supersonic expansion & re-compression pressure waves bouncing across the exhaust jet!', 'Unburned solid sparks', 'Broken engine rings'], 0, 'Under-expanded exhaust balloons wider in vacuum until turning invisible!'),
      Q('Inside a De Laval hourglass rocket throat, hot gas breaks Mach 1 strictly right at…', ['The tight narrowest pinch ("throat") before accelerating supersonic outward through the flared bell!', 'The very outer lip', 'Inside fuel tanks'], 0, 'Subsonic shrinks to Mach 1; supersonic accelerates by expanding wider!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 10,
      outDeg: Math.min(72, Math.round(12 + s.expRatio * 0.5)),
      transmitPct: c.effPct,
      mediumLbl: `${s.expRatio}:1 @ ${s.altKm}km`,
      col: c.matched ? '#059669' : '#ea580c',
      step1: `${s.expRatio}:1 Bell`,
      step2: `${c.effPct}% Thrust ✓`,
      banner: 'Matching nozzle bell flare to outside ambient air pressure extracts 100% supersonic exhaust momentum!',
    }),
  }),
  makeExpLab({
    id: 'aero_hohmann_mars',
    topic: 'Aerospace & Rocketry',
    lvl: 'Intermediate',
    name: 'Fuel-optimal Hohmann Mars transfer ellipse',
    blurb: 'Don’t aim a rocket straight at Mars like a bullet—coast softly along a Sun-orbiting half-ellipse tangent to BOTH Earth & Mars every 26 months!',
    btn: 'Launch Mars window',
    vars: [['phaseDeg', 'Earth-to-Mars launch lead angle', 0, 90, 4, 24, '°']],
    calc: (s) => {
      const missMkm = Math.round(Math.abs(s.phaseDeg - 44) * 3.8);
      const hit = missMkm <= 16;
      return { missMkm, hit };
    },
    formula: (s, c) => `Lead Angle ${s.phaseDeg}° (Ideal 44°) → Mars Arrival Miss = ${c.missMkm}M km`,
    main: (c) => ['Mars encounter miss', c.missMkm, 'M km'],
    read: (c) => [
      ['Orbital arrival error', `${c.missMkm} Million km`],
      ['259-day Hohmann rendezvous', c.hit ? 'Direct Mars capture! ✓' : 'Missed! Mars ahead or behind!'],
    ],
    idea: (_s, c) =>
      `A spacecraft takes ~259 days coasting half an ellipse outward from 1.0 AU Earth orbit to 1.52 AU Mars! Firing only right when Mars sits exactly 44° ahead brings rover & Red Planet together cleanly (${c.missMkm}M km)!`,
    goal: G(
      'Nailed Mars orbital insertion cleanly within ≤ 10 Million km error on a minimum-fuel Hohmann coast!',
      ['Wait for planetary alignment right at 44° Mars lead angle.', 'Press Launch Mars window.'],
      ['44° exact transfer alignment hits 0M km dead-on rendezvous!'],
      (_s, c) => c.missMkm <= 10,
      (_s, c) => `Missed Mars by ${c.missMkm}M km! Align launch angle right at 44°!`
    ),
    predict: Q('Why do NASA, SpaceX, ESA, and China ALL launch Mars missions bunched inside the exact same 4-week window once every 26 months?', ['Earth laps Mars every ~780 days—passing through the unique 44° fuel-minimal Hohmann transfer alignment!', 'Mars sunlight freezes otherwise', 'Asteroids block space'], 0, 'Missing that 26-month orbital window costs vastly more rocket propellant!'),
    quiz: [
      Q('During the 8.5-month coast out to Mars, are the spacecraft’s main rocket engines firing continuously?', ['NO! Engines burn ~10 minutes leaving Earth, then coast completely silent along Kepler’s ellipse!', 'Full thrust 24/7', 'Only braking backward'], 0, 'Gravity does 100% of steering along orbital ellipses!'),
      Q('A Hohmann transfer fires BOTH engine burns strictly tangent to the orbit path (forward or backward) because…', ['Adding speed parallel to motion boosts orbital energy maximally per drop of fuel!', 'Engines cannot tilt', 'Planets stay square'], 0, 'Prograde burns raise the opposite side (aphelion) of your ellipse cleanly!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'orbit',
      angleRad: (s.phaseDeg * Math.PI) / 180,
      radiusPct: 0.78,
      speedScale: 1.2,
      emoji: '🚀',
      centerLabel: `☀️ (${s.phaseDeg}°)`,
      col: c.hit ? '#059669' : '#dc2626',
      step1: `Lead ${s.phaseDeg}°`,
      step2: c.hit ? 'Mars Capture ✓' : `Miss ${c.missMkm}M km`,
      banner: 'Firing tangent right at Earth-Mars 44° phase lets Sun gravity swing probes out to Mars fuel-free!',
    }),
  }),
  makeExpLab({
    id: 'aero_gravity_assist',
    topic: 'Aerospace & Rocketry',
    lvl: 'Intermediate',
    name: 'Voyager Jupiter slingshot orbital speed boost',
    blurb: 'Fly close behind moving Jupiter’s gravity well—steal a tiny invisible hair of Jupiter’s speed to slingshot probes cleanly out of the Solar System!',
    btn: 'Flyby Jupiter slingshot',
    vars: [['passKm', 'Closest flyby pass altitude (×10k km)', 10, 120, 10, 60, '×10k km']],
    calc: (s) => {
      const gainKps = f(14.5 * Math.exp(-s.passKm / 65), 1);
      const escapeSun = Number(gainKps) >= 8.5;
      return { gainNum: Number(gainKps), escapeSun };
    },
    formula: (s, c) => `Pass ${s.passKm}0,000 km Behind Jupiter → Free Solar Δv = +${c.gainNum} km/s!`,
    main: (c) => ['Free slingshot speed', c.gainNum, 'km/s'],
    read: (c) => [
      ['Gained heliocentric velocity', `+${c.gainNum} km/s (Zero fuel!)`],
      ['Interstellar solar escape', c.escapeSun ? 'Voyager escapes Solar System! ✓' : 'Stays bound inside Saturn!'],
    ],
    idea: (_s, c) =>
      `No chemical rocket built in 1977 could push Voyager straight to Uranus & Neptune! Whipping closely behind speeding Jupiter’s gravity slingshot bounced solar speed up +${c.gainNum} km/s totally fuel-free!`,
    goal: G(
      'Steal ≥ +10.5 km/s FREE gravitational slingshot speed cleanly to escape our Solar System toward interstellar stars!',
      ['Thread probe close past Jupiter ≤ 200,000 km (20 ×10k km).', 'Press Flyby Jupiter slingshot.'],
      ['10–20 (100k–200k km) boosts solar velocity +10.7–12.4 km/s!'],
      (_s, c) => c.gainNum >= 10.5,
      (_s, c) => `Only +${c.gainNum} km/s boost. Skim flyby closer ≤ 20 (×10k km)!`
    ),
    predict: Q('Where does a probe’s HUGE free +10 km/s slingshot speed boost actually come from so Energy stays conserved?', ['Jupiter itself slows down in its orbit around the Sun by an utterly microscopic 0.0000000000000000001 mm/s!', 'Vacuum energy', 'Sun pulls harder'], 0, 'Just like a tennis ball bouncing off an oncoming freight train!'),
    quiz: [
      Q('Wait—what happens if mission planners intentionally fly IN FRONT OF a moving planet instead of BEHIND it?', ['It BRAKES the spacecraft down cleanly—how Parker Solar Probe drops inward close to scorch-kiss the Sun!', 'Explodes immediately', 'Doubles speed upward'], 0, 'Gravity assists steer outward (behind planet) OR inward (ahead of planet)!'),
      Q('How rare was Voyager 2’s 1977 "Grand Tour" alignment linking Jupiter, Saturn, Uranus, and Neptune cleanly?', ['Once every 176 YEARS! Missing 1977 meant waiting until 2153.', 'Every month', 'Every 5 years'], 0, 'Gary Flandro spotted that golden 176-year alignment in 1965!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'arc',
      angleRad: 0.7,
      radiusPct: Math.max(0.25, 1 - s.passKm / 140),
      speedScale: 0.8 + c.gainNum * 0.14,
      emoji: '🛰️',
      centerLabel: '🪐 Jupiter',
      col: c.escapeSun ? '#059669' : '#4f46e5',
      step1: `${s.passKm}×10k km Flyby`,
      step2: `+${c.gainNum} km/s Free ✓`,
      banner: 'Passing behind a moving giant planet steals momentum cleanly like a tennis ball off a speeding train!',
    }),
  }),
  makeExpLab({
    id: 'aero_wing_aspect',
    topic: 'Aerospace & Rocketry',
    lvl: 'Beginner',
    name: 'High-aspect-ratio glider sailplane wingtips',
    blurb: 'Long narrow wings starve wasteful swirling wingtip vortices—soaring sailplanes glide 50+ meters forward per single meter drop!',
    btn: 'Launch glider ridge',
    vars: [['ar', 'Wing Aspect Ratio (Span² / Area)', 4, 36, 2, 10, 'AR']],
    calc: (s) => {
      const glideRatio = Math.round(6 + s.ar * 1.45);
      const sinkMps = f(1.9 / (1 + s.ar * 0.09), 2);
      return { glideRatio, sinkNum: Number(sinkMps) };
    },
    formula: (s, c) => `Aspect Ratio ${s.ar} → Induced Drag Cut → Glide Ratio = ${c.glideRatio}:1 (Sink ${c.sinkNum} m/s)`,
    main: (c) => ['Best glide ratio', c.glideRatio, ':1'],
    read: (c) => [
      ['Distance flown per 1 km drop', `${c.glideRatio} km glide range`],
      ['Minimum sink rate', `${c.sinkNum} m/s feather glide ✓`],
    ],
    idea: (_s, c) =>
      `Under-wing high pressure tries curling over stubby wingtips into energy-robbing tornadoes! Stretching long skinny albatross & U-2 glider wings slices tip vortex drag—soaring ${c.glideRatio} km per 1 km altitude!`,
    goal: G(
      'Engineer an Olympic competition cross-country sailplane reaching ≥ 50:1 motorless glide ratio!',
      ['Stretch wing Aspect Ratio cleanly ≥ 32.', 'Press Launch glider ridge.'],
      ['AR 32 achieves 52:1 motorless cross-country glide!'],
      (_s, c) => c.glideRatio >= 50,
      (_s, c) => `Glide ${c.glideRatio}:1. Stretch sleek wing Aspect Ratio ≥ 32!`
    ),
    predict: Q('Why do modern Boeing 787 & Airbus A350 airliners curl up swept "winglets" on every wingtip instead of flat square ends?', ['Winglets block high-pressure air curling around tips, cutting swirling induced drag & saving ~4–5% jet fuel!', 'For runway balance lights', 'To block rain'], 0, 'Eagle & hawk splayed primary feathers work the exact same aerodynamics!'),
    quiz: [
      Q('Compare wandering ocean ALBATROSS birds vs nimble forest FALCONS: why does the albatross have super-long narrow wings?', ['Open-ocean dynamic soaring maximizes Aspect Ratio L/D glide efficiency (22:1), while stubby fighter-jet wings snap tight forest rolls!', 'Albatrosses fly slower backwards', 'Falcons weigh more'], 0, 'Wing geometry matches mission cleanly across nature and aviation!'),
      Q('At 50:1 glide ratio starting 2 km high over mountains, a completely engine-off glider can cruise smoothly…', ['100 kilometers horizontally across calm valleys!', '2 km', '10 km'], 0, 'That’s why airliners like the famous "Gimli Glider" can reach distant runways unpowered!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 4,
      xMax: 36,
      yMin: 10,
      yMax: 62,
      xLabel: 'Aspect Ratio',
      yLabel: 'Glide L/D',
      fn: (x) => 6 + x * 1.45,
      curX: s.ar,
      curLabel: `${c.glideRatio}:1`,
      targetY: 50,
      targetLabel: '50:1 Glider',
      col: '#0284c7',
      step1: `Wing AR = ${s.ar}`,
      step2: `${c.glideRatio}:1 Glide ✓`,
      banner: 'High-aspect-ratio long narrow wings slash swirling tip vortex drag, multiplying glide distance!',
    }),
  }),
  makeExpLab({
    id: 'aero_angle_stall',
    topic: 'Aerospace & Rocketry',
    lvl: 'Beginner',
    name: 'Airplane wing Angle-of-Attack lift vs stall',
    blurb: 'Tilt a wing gently into oncoming air to multiply upward lift—tilt PAST ~16° critical angle and airflow tears turbulent, collapsing lift into stall!',
    btn: 'Pitch aircraft wing',
    vars: [['aoa', 'Wing Angle of Attack α', 0, 24, 1, 6, '°']],
    calc: (s) => {
      const stalled = s.aoa > 16;
      const cl = stalled ? f(1.55 - (s.aoa - 16) * 0.14, 2) : f(0.2 + s.aoa * 0.095, 2);
      return { clNum: Number(cl), stalled };
    },
    formula: (s, c) => `α = ${s.aoa}° → Lift Coefficient Cl = ${c.clNum} ${c.stalled ? '⚠ AIRFLOW STALL!' : '(Smooth Attached Flow)'}`,
    main: (c) => ['Wing lift coefficient Cl', c.clNum, 'Cl'],
    read: (c) => [
      ['Aerodynamic Lift Cl', `${c.clNum}`],
      ['Top-wing airflow boundary', c.stalled ? 'BURBLING TURBULENT STALL! ⚠' : 'Smooth attached Coandă lift ✓'],
    ],
    idea: (_s, c) =>
      `Air clings smoothly down curved upper wings thanks to momentum & Coandă viscosity—until steep angles > 16° starve boundary air! Pushing the nose slightly DOWN immediately re-attaches smooth flow (${c.clNum} Cl)!`,
    goal: G(
      'Extract peak pre-stall landing lift (Cl ≥ 1.50) WITHOUT crossing the 16° airflow separation cliff!',
      ['Pitch wing right into 14–16° peak sweet spot.', 'Press Pitch aircraft wing.'],
      ['15° achieves 1.62 peak attached lift safely!'],
      (s, c) => !c.stalled && c.clNum >= 1.5 && s.aoa <= 16,
      (s, c) => c.stalled ? `STALLED past 16°! Drop nose smoothly to 14–16°!` : `Cl=${c.clNum}. Pitch gently higher up toward 14–16°!`
    ),
    predict: Q('Wait—can an airplane stall even while flying fast at 500 km/h, OR can a plane fly smoothly upside down?', ['YES to both! Stalls depend strictly on CRITICAL ANGLE OF ATTACK (~16°), never airspeed alone—and upside-down jets simply pitch nose cleanly positive!', 'Only slow planes stall', 'Wings only lift right-side up'], 0, 'Angle of Attack governs stall at EVERY speed!'),
    quiz: [
      Q('When cockpit stall horns blare urgently on approach, what is a pilot’s FIRST instant lifesaving control reaction?', ['Push the control stick slightly FORWARD to lower Angle of Attack back below 16°!', 'Yank stick hard back', 'Turn engines off'], 0, 'Lowering nose restores smooth wing airflow within one second!'),
      Q('Why do airliners slide giant slatted front "leading-edge flaps" forward when landing slowly?', ['Slats funnel high-speed bottom air smoothly over top wing surfaces, delaying stall safely past 20°+!', 'They act as parachutes', 'They cool wheels'], 0, 'Leading-edge slots let massive 400-ton jets touch down gently!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 0,
      xMax: 24,
      yMin: 0,
      yMax: 1.9,
      xLabel: 'Angle α (°)',
      yLabel: 'Lift Coeff Cl',
      fn: (x) => (x > 16 ? Math.max(0.2, 1.55 - (x - 16) * 0.14) : 0.2 + x * 0.095),
      curX: s.aoa,
      curLabel: `Cl ${c.clNum}`,
      targetY: 1.5,
      targetLabel: 'Peak Lift',
      col: c.stalled ? '#dc2626' : '#0284c7',
      step1: `Pitch α = ${s.aoa}°`,
      step2: c.stalled ? 'Wing Stalled!' : `Cl = ${c.clNum} ✓`,
      banner: 'Lift climbs cleanly with wing angle until ~16° separation tears boundary airflow into stall!',
    }),
  }),
  makeExpLab({
    id: 'aero_ion_xenon',
    topic: 'Aerospace & Rocketry',
    lvl: 'Intermediate',
    name: 'Hall-effect Xenon ion thruster marathon push',
    blurb: 'Accelerate ionized Xenon gas to 35 km/s using solar electric fields—tiny feather-light thrust running 4 years nonstop reaches crazy interplanetary speeds!',
    btn: 'Fire blue Xenon beam',
    vars: [['months', 'Continuous electric burn duration', 1, 48, 3, 12, 'mos']],
    calc: (s) => {
      const dv = Math.round(s.months * 285);
      const xenonKg = Math.round(s.months * 8.5);
      return { dv, xenonKg };
    },
    formula: (s, c) => `${s.months} Months @ Isp 3,200 s → Δv = +${c.dv.toLocaleString()} m/s (Only ${c.xenonKg} kg Xenon!)`,
    main: (c) => ['Cumulative ion Δv', c.dv, 'm/s'],
    read: (c) => [
      ['Total delta-V gained', `+${c.dv.toLocaleString()} m/s`],
      ['Xenon propellant burned', `${c.xenonKg} kg (vs tons of hydrazine!)`],
    ],
    idea: (_s, c) =>
      `A Hall thruster pushes softly like a single sheet of paper resting on your palm—yet electric solar power blasts exhaust 10× faster (3,200 s Isp!) than rockets, stacking +${c.dv.toLocaleString()} m/s cleanly on pennies of Xenon!`,
    goal: G(
      'Rendezvous with BOTH Vesta and Ceres belt dwarf planets (Dawn Mission!) by stacking ≥ +10,000 m/s Δv cleanly!',
      ['Burn continuous blue Xenon ion beam ≥ 36 months.', 'Press Fire blue Xenon beam.'],
      ['36 months stacks +10,260 m/s using just 306 kg Xenon gas!'],
      (_s, c) => c.dv >= 10000,
      (_s, c) => `Only +${c.dv} m/s. Run continuous ion marathon ≥ 36 months!`
    ),
    predict: Q('Wait—why CAN’T high-efficiency 3,200 s Isp Xenon ion engines ever lift a rocket straight off a launchpad off Earth?', ['Tiny millinewton electric thrust can’t lift even 1/1000th of its own weight against 1 g gravity—ion thrusters rule ONLY weightless orbit!', 'Xenon burns oxygen', 'Nozzles melt on pads'], 0, 'Chemical rockets blast into orbit; ion thrusters win the deep-space marathon!'),
    quiz: [
      Q('Over 12,000 Starlink satellites orbit cleanly using electric Hall-effect thrusters burning Krypton/Argon instead of Xenon because…', ['Argon & Krypton cost 10×–100× cheaper than ultra-rare Xenon gas when building giant satellite fleets!', 'Argon floats higher', 'Xenon turns dark'], 0, 'Cost engineering scales space constellations rapidly!'),
      Q('Why must an ion thruster fire a glowing side "neutralizer cathode" spilling stray electrons right into the exiting positive Xenon beam?', ['Without neutral electrons leaving too, the spacecraft would charge massively negative and suck positive ions straight back inward!', 'To light cameras', 'To cool panels'], 0, 'Charge balance keeps thrust pushing outward cleanly forever!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: 'Solar 5 kW',
      loadLbl: `${c.dv} m/s Ion`,
      flowSpeed: 1.6,
      col: '#2563eb',
      gaugePct: Math.min(1, s.months / 48),
      step1: `${s.months} mo Marathon`,
      step2: `${c.xenonKg}kg Xenon ✓`,
      banner: 'Electric solar acceleration blasts Xenon ions 10× faster than rockets, winning marathon deep-space Δv!',
    }),
  }),
  makeExpLab({
    id: 'aero_prop_blade',
    topic: 'Aerospace & Rocketry',
    lvl: 'Intermediate',
    name: 'Variable-pitch airplane propeller climb bite',
    blurb: 'Twist prop blade pitch flat for fierce low-speed takeoff climbing, then twist steep like high-gear highway cruising at 450 km/h!',
    btn: 'Adjust blade pitch',
    vars: [['pitchDeg', 'Propeller blade pitch angle', 10, 45, 5, 25, '°'], ['cruiseKph', 'Airspeed', 80, 400, 40, 240, 'km/h']],
    calc: (s) => {
      const idealPitch = 10 + (s.cruiseKph - 80) * 0.085;
      const effPct = Math.round(Math.max(45, 88 - Math.abs(s.pitchDeg - idealPitch) * 1.4));
      return { effPct, ideal: Math.round(idealPitch), sharp: effPct >= 82 };
    },
    formula: (s, c) => `@ ${s.cruiseKph} km/h (Ideal ~${c.ideal}°) → Prop Efficiency = ${c.effPct}%`,
    main: (c) => ['Propeller efficiency', c.effPct, '%'],
    read: (c) => [
      ['Thrust power conversion', `${c.effPct}% efficiency`],
      ['Gearbox analogy', c.sharp ? 'Matched crisp blade bite ✓' : 'Revving dry or lugging stalled!'],
    ],
    idea: (_s, c) =>
      `A fixed wooden propeller acts like a single-gear bicycle! Variable-pitch hubs work like a multi-speed car transmission—flattening fine for steep runway climbs and coarsening to steep bite at high cruise (${c.effPct}%)!`,
    goal: G(
      'Hit ≥ 85% cruise propeller efficiency cleanly at blistering 360+ km/h airspeed!',
      ['Fly fast at ≥ 360 km/h AND shift blade pitch cleanly into high-gear 30–35°.', 'Press Adjust blade pitch.'],
      ['360 km/h + 35° coarse cruise pitch hits 86–88% efficiency!'],
      (s, c) => s.cruiseKph >= 360 && c.effPct >= 85,
      (s, c) => s.cruiseKph < 360 ? 'Accelerate to ≥ 360 km/h cruise!' : `Eff=${c.effPct}%. Shift blade pitch cleanly toward ~${c.ideal}°!`
    ),
    predict: Q('Why do twisted propeller blades change angle steadily from chunky ~45° near the hub down to flat ~15° out at spinning tips?', ['Tips whip through air much faster radially than slow hubs—twisting keeps optimal lift Angle of Attack smoothly along the ENTIRE blade!', 'Heat warps tips', 'To look sleek'], 0, 'Every fan, wind turbine, and boat prop uses geometric blade twist!'),
    quiz: [
      Q('If a twin-engine propeller engine fails mid-air, pilots immediately "FEATHER" its dead blades edge-on parallel to flight wind so that…', ['Dead windmilling flat blades don’t create gigantic parachute braking drag spinning useless pistons!', 'Fuel pumps restart', 'Cabin stays warm'], 0, 'Feathering cuts single-engine emergency drag ~80%!'),
      Q('Why do commercial jets switch from propellers to turbofans above ~750 km/h?', ['Spinning propeller tips hit supersonic Mach 1 shockwave drag, roaring deafeningly while losing efficiency!', 'Props freeze cold', 'Jets hold less seats'], 0, 'High-bypass turbofans hide quieter fan blades inside slowed duct scoops!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'spin',
      angleRad: (s.pitchDeg * Math.PI) / 180,
      radiusPct: 0.72,
      speedScale: 0.8 + s.cruiseKph / 250,
      emoji: '✈️',
      centerLabel: `${s.pitchDeg}° Pitch`,
      col: c.sharp ? '#059669' : '#ea580c',
      step1: `${s.cruiseKph} km/h`,
      step2: `${c.effPct}% Bite ✓`,
      banner: 'Variable blade pitch keeps spinning propellers at optimal aerodynamic angles from runway takeoff to fast cruise!',
    }),
  }),
  makeExpLab({
    id: 'aero_scramjet_inlet',
    topic: 'Aerospace & Rocketry',
    lvl: 'Advanced',
    name: 'Hypersonic scramjet shock-wave air squeeze',
    blurb: 'Squeeze Mach 7 air automatically using sharp shockwave ramps—burn hydrogen while air STILL screams supersonically through the engine!',
    btn: 'Ignite Mach 7 scramjet',
    vars: [['mach', 'Hypersonic flight Mach number', 2, 10, 1, 6, 'M']],
    calc: (s) => {
      const viable = s.mach >= 5 && s.mach <= 9;
      const ramRatio = Math.round(1 + s.mach * s.mach * 1.4);
      return { ramRatio, viable };
    },
    formula: (s, c) => `Mach ${s.mach} Shock Inlet → Compression = ${c.ramRatio}:1 ${c.viable ? '(Supersonic Burn ✓)' : '(Stalled / Melted!)'}`,
    main: (c) => ['Shock compression ratio', c.ramRatio, ':1'],
    read: (c) => [
      ['Shock-wave pressure squeeze', `${c.ramRatio}:1 (Zero spinning blades!)`],
      ['Hypersonic scramjet flight', c.viable ? 'Sustained Mach 5–9 scramjet ✓' : 'Too slow or thermal limit!'],
    ],
    idea: (_s, c) =>
      `Normal jet turbine compressor blades melt above Mach 3! Scramjets ditch ALL spinning wheels completely—letting the plane’s own sharp nose shockwaves ram air to ${c.ramRatio}:1 compression while hydrogen ignites inside a hurricane!`,
    goal: G(
      'Ignite true hypersonic Mach 6–8 scramjet flight cleanly above 50:1 zero-blade shock compression!',
      ['Boost booster rocket cleanly into Mach 6–8 flight window.', 'Press Ignite Mach 7 scramjet.'],
      ['Mach 6–8 achieves 51–91:1 pure supersonic ramjet flight!'],
      (s, c) => s.mach >= 6 && s.mach <= 8 && c.viable,
      (s, c) => s.mach < 6 ? 'Too slow (< Mach 6) for scramjet shock compression!' : 'Above Mach 9 melts titanium! Hold cleanly inside Mach 6–8!'
    ),
    predict: Q('Why MUST a scramjet rocket-plane first ride a booster rocket or carrier jet past Mach 4 BEFORE lighting its scramjet?', ['Sitting still at 0 km/h on a runway, a bladeless scramjet pipe draws ZERO air compression—it needs extreme speed to compress air!', 'Scramjets burn cold', 'Runways stay short'], 0, 'Combined-cycle "TBCC" jets switch smoothly from turbines → ramjet → scramjet!'),
    quiz: [
      Q('How fast must hydrogen fuel mix and ignite inside a Mach 7 scramjet combustion chamber?', ['In roughly ONE millisecond—literally like lighting a match inside a Category 5 supersonic hurricane!', 'Over 5 seconds', 'Only every minute'], 0, 'Fast-diffusing hydrogen burns cleanly even at supersonic millisecond speeds!'),
      Q('Why do scramjets beat pure orbital rockets on fuel mass fraction through Earth’s lower sky?', ['Scramjets breathe FREE atmospheric Oxygen straight from air instead of hauling heavy liquid-oxygen tanks!', 'Scramjets weigh zero', 'Air slows gravity'], 0, 'Liquid oxygen makes up ~75% of normal rocket propellant weight!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 10,
      outDeg: Math.max(8, Math.round(62 - s.mach * 5)),
      transmitPct: c.viable ? 94 : 42,
      mediumLbl: `Mach ${s.mach} Shock`,
      col: c.viable ? '#1d4ed8' : '#dc2626',
      step1: `Mach ${s.mach} Inlet`,
      step2: `${c.ramRatio}:1 Squeeze ✓`,
      banner: 'Bladeless sharp wedges use hypersonic shockwaves directly to squeeze incoming air past 50:1!',
    }),
  }),
  makeExpLab({
    id: 'aero_solar_sail',
    topic: 'Aerospace & Rocketry',
    lvl: 'Intermediate',
    name: 'Photon-pressure gossamer spacecraft solar sail',
    blurb: 'Unfurl paper-thin aluminized Mylar acres in sunlight—massless solar photons bounce off mirrors with REAL momentum, pushing probes endlessly fuel-free!',
    btn: 'Unfurl solar sail',
    vars: [['sideM', 'Square mirror sail side width', 10, 120, 10, 40, 'm']],
    calc: (s) => {
      const areaM2 = s.sideM * s.sideM;
      const forceMn = f(areaM2 * 0.009, 1); // ~9 uN/m2 -> 0.009 mN/m2
      const yrKps = f(Number(forceMn) * 0.28, 1);
      return { forceNum: Number(forceMn), yrNum: Number(yrKps), areaM2 };
    },
    formula: (_s, c) => `${c.areaM2.toLocaleString()} m² Mirror → Photon Push = ${c.forceNum} mN (+${c.yrNum} km/s per Year!)`,
    main: (c) => ['Annual speed gained', c.yrNum, 'km/s'],
    read: (c) => [
      ['Continuous sunlight thrust', `${c.forceNum} millinewtons`],
      ['Annual fuel-free delta-V', `+${c.yrNum} km/s gained/year ✓`],
    ],
    idea: (_s, c) =>
      `Even though photons have zero rest mass, E = pc gives every sunlight ray real momentum! Catching sunlight across ${c.areaM2.toLocaleString()} m² shiny foil builds +${c.yrNum} km/s yearly speed with literally ZERO fuel tanks ever!`,
    goal: G(
      'Gather ≥ +25.0 km/s annual continuous speed gain fuel-free—matching whole chemical rockets within one year!',
      ['Unfurl massive gossamer sail side width ≥ 100 m (10,000+ m²).', 'Press Unfurl solar sail.'],
      ['100 m × 100 m = 10,000 m² catches 90 mN -> +25.2 km/s per year!'],
      (_s, c) => c.yrNum >= 25.0,
      (_s, c) => `Only +${c.yrNum} km/s/yr. Unfurl wider sail side ≥ 100 m!`
    ),
    predict: Q('WAIT—if a light-sail reflects sunlight purely off its shiny aluminum mirror instead of absorbing light onto flat black cloth, how does thrust compare?', ['REFLECTING doubles thrust (2× momentum flip: +p in, −p out = 2p!), whereas black absorption gives only 1p!', 'Black gives 2×', 'Equal 1×'], 0, 'That’s why NASA’s ACS3 & IKAROS sails gleam ultra-bright mirror-silver!'),
    quiz: [
      Q('How can a solar sail possibly steer INWARD closer toward the Sun instead of only blowing straight outward?', ['Tilting the mirror slightly backward brakes orbital speed—dropping spacecraft neatly inward down Sun gravity!', 'Reverse sunlight', 'Solar winds pull'], 0, 'Just like tacking a sailboat cleanly across lake winds!'),
      Q('Does a solar sail push via the charged particle "solar wind" protons OR pure visible sunlight photons?', ['Over 99.9% pure sunlight PHOTON radiation pressure—solar wind protons are over 1,000× weaker!', 'Only solar wind', 'Magnetism only'], 0, 'Pure electromagnetic light momentum p = E/c drives photon sails!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 25,
      outDeg: 25,
      transmitPct: Math.min(99, 25 + Math.round(s.sideM * 0.62)),
      mediumLbl: `${s.sideM}×${s.sideM}m Sail`,
      col: '#eab308',
      step1: `${c.forceNum} mN Photons`,
      step2: `+${c.yrNum} km/s/yr ✓`,
      banner: 'Mirror-silver gossamer sails reflect sunlight momentum p = E/c for infinite zero-fuel thrust!',
    }),
  }),
  makeExpLab({
    id: 'aero_mars_chute',
    topic: 'Aerospace & Rocketry',
    lvl: 'Intermediate',
    name: 'Thin Martian 1% air parachute landing sprint',
    blurb: 'Mars holds barely 1% of Earth’s atmosphere—ordinary parachutes scream down at 300 km/h unless supersonic chutes & retro-rockets fire together!',
    btn: 'Deploy Mars chute',
    vars: [['chuteM', 'Supersonic Mars canopy diameter', 10, 35, 5, 15, 'm']],
    calc: (s) => {
      const termMps = Math.round(285 / (s.chuteM / 12));
      const fuelSafe = termMps <= 115;
      return { termMps, fuelSafe };
    },
    formula: (s, c) => `${s.chuteM}m Disk-Gap-Band @ 0.015 kg/m³ → Terminal Drop = ${c.termMps} m/s!`,
    main: (c) => ['Chute descent speed', c.termMps, 'm/s'],
    read: (c) => [
      ['Thin Martian parachute speed', `${c.termMps} m/s (${Math.round(c.termMps * 3.6)} km/h!)`],
      ['Sky-Crane rocket handoff', c.fuelSafe ? 'Safe handoff ≤ 115 m/s ✓' : 'Too fast — retro-rockets run dry!'],
    ],
    idea: (_s, c) =>
      `Why did Perseverance & Curiosity need dramatic rocket Sky Cranes on Mars?! Even a giant 21.5 m supersonic chute slows rovers only down to ~${c.termMps} m/s (~320 km/h!) in ultra-thin Martian air—rockets finish the last mile!`,
    goal: G(
      'Slow a heavy Mars rover cleanly under ≤ 115 m/s so Sky-Crane hover rockets finish touchdown safely!',
      ['Unfurl giant supersonic Mars canopy ≥ 30 m wide.', 'Press Deploy Mars chute.'],
      ['30 m canopy drops terminal descent cleanly to 114 m/s!'],
      (_s, c) => c.termMps <= 115,
      (_s, c) => `Still screaming at ${c.termMps} m/s! Widen supersonic Mars chute ≥ 30 m!`
    ),
    predict: Q('Why do Mars landers refer to final entry-descent-landing as the "7 Minutes of Terror"?', ['Radio lightspeed lag from Mars takes 10+ minutes one-way—meaning every heatshield, supersonic chute, and Sky-Crane burn MUST run 100% autonomously!', 'Dust freezes timers', 'Wind lasts 7 min'], 0, 'By the time Earth receives "Entering atmosphere," the rover is already landed (or crashed)!'),
    quiz: [
      Q('How did Mars Pathfinder & Spirit/Opportunity survive final impact cleanly WITHOUT delicate hover Sky Cranes?', ['Surrounded inside giant inflatable Kevlar-cloth airbags bouncing 15 meters high like giant beach balls!', 'Soft mud lakes', 'Long bungee cords'], 0, 'Heavy 1-ton nuclear rovers like Perseverance outgrew airbags into powered Sky Cranes!'),
      Q('Perseverance’s "Terrain Relative Navigation" saved it from crashing onto steep Martian boulders by…', ['Snapping live descent ground photos and steering retro-rockets mid-air onto smooth safe sand patches!', 'Bouncing sideways', 'Turning headlights up'], 0, 'Real-time vision navigation landed right inside Jezero Crater’s treacherous delta!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'arc',
      angleRad: 1.35,
      radiusPct: Math.max(0.35, 1 - s.chuteM / 55),
      speedScale: Math.max(0.6, c.termMps / 110),
      emoji: '🪂',
      centerLabel: `${c.termMps} m/s`,
      col: c.fuelSafe ? '#059669' : '#dc2626',
      step1: `${s.chuteM}m Mars Chute`,
      step2: c.fuelSafe ? 'Sky-Crane OK ✓' : 'Too Fast!',
      banner: 'Mars’s wispy 1% atmosphere leaves even huge parachutes falling fast, requiring powered rocket landing!',
    }),
  }),
  makeExpLab({
    id: 'aero_gyro_reaction',
    topic: 'Aerospace & Rocketry',
    lvl: 'Intermediate',
    name: 'Satellite spinning reaction-wheel attitude turn',
    blurb: 'Spin heavy internal motor flywheels inside Hubble or Webb—conservation of angular momentum twists telescopes smoothly across stars using ZERO fuel!',
    btn: 'Spin reaction wheel',
    vars: [['wheelRpm', 'Internal motor wheel spin delta', 500, 6000, 500, 2000, 'RPM']],
    calc: (s) => {
      const slewsPerHr = f(s.wheelRpm / 750, 1);
      const degMin = f(s.wheelRpm * 0.015, 1);
      return { slewNum: Number(slewsPerHr), degNum: Number(degMin) };
    },
    formula: (s, c) => `L_sat + L_wheel = 0 → ${s.wheelRpm} RPM Spin = ${c.degNum}°/min Precision Slew!`,
    main: (c) => ['Telescope turn rate', c.degNum, '°/min'],
    read: (c) => [
      ['Crisp star-slewing turn speed', `${c.degNum}° per minute`],
      ['Propellant spent', '0.00 kg (Pure solar electricity!) ✓'],
    ],
    idea: (_s, c) =>
      `Sit on a swivel chair holding a spinning bike wheel—twist the wheel left and YOU spin right! Hubble & James Webb steer cleanly across the cosmos at ${c.degNum}°/min without blurring mirrors with exhaust smoke!`,
    goal: G(
      'Point the space telescope briskly ≥ 60.0°/min across galaxies using zero rocket gas!',
      ['Command internal reaction flywheel speed ≥ 4,000 RPM.', 'Press Spin reaction wheel.'],
      ['4,000 RPM delivers 60.0°/min fuel-free telescope rotation!'],
      (_s, c) => c.degNum >= 60.0,
      (_s, c) => `Turning slowly at ${c.degNum}°/min. Spin internal flywheel ≥ 4,000 RPM!`
    ),
    predict: Q('Why do satellites mount THREE reaction wheels mutually perpendicular at 90° (plus a 4th backup tilted diagonally)?', ['Spinning wheels along X, Y, and Z axes steers full 3D Pitch, Roll, and Yaw—and 1 tilted spare saves the mission if a bearing wears out!', 'Magnets need cubes', 'To cool solar cells'], 0, 'Kepler’s spare reaction-wheel trick famously extended exoplanet hunting for years!'),
    quiz: [
      Q('Wait—if external solar-light pressure keeps pushing a reaction wheel faster until it hits 6,000 RPM MAX ("saturation"), how do satellites dump speed fuel-free in Earth orbit?', ['Magnetorquer coils push gently off Earth’s magnetic field while briefly braking the spinning wheel back down!', 'Vent water ice', 'Turn mirrors upside'], 0, 'Magnetorquer momentum-dumping keeps LEO satellites steering decades cleanly!'),
      Q('Why do precision cameras like Hubble avoid firing thruster gas whenever possible?', ['Even tiny thruster bangs blur razor-sharp optical pointing AND spray smoky propellant film onto cold mirrors!', 'Fuel freezes inside', 'Gas steals radio'], 0, 'Sub-arcsecond stillness demands whisper-smooth spinning reaction wheels!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'spin',
      angleRad: 0.3,
      radiusPct: 0.65,
      speedScale: 0.5 + s.wheelRpm / 2200,
      emoji: '🔭',
      centerLabel: `${s.wheelRpm} RPM`,
      col: '#4338ca',
      step1: `${s.wheelRpm} RPM Wheel`,
      step2: `${c.degNum}°/min Slew ✓`,
      banner: 'Spinning internal reaction flywheels counter-rotates satellites cleanly to star targets with zero propellant!',
    }),
  }),
  makeExpLab({
    id: 'aero_maxq_throttle',
    topic: 'Aerospace & Rocketry',
    lvl: 'Intermediate',
    name: 'Rocket throttle-down right through Max-Q',
    blurb: 'Speed climbs while air thins—the brutal product q = ½ρv² peaks around 12 km up! Throttle engines down briefly right through Max-Q so wings & fairings don’t crush!',
    btn: 'Fly through Max-Q',
    vars: [['throttlePct', 'Engine throttle during 12 km Max-Q', 50, 100, 5, 100, '%']],
    calc: (s) => {
      const peakKpa = f(22 + (s.throttlePct / 100) * 18, 1);
      const safe = Number(peakKpa) <= 34.5;
      return { kpaNum: Number(peakKpa), safe };
    },
    formula: (s, c) => `${s.throttlePct}% Max-Q Throttle → Air Ram Stress q = ${c.kpaNum} kPa ${c.safe ? '(Safe! ✓)' : '(OVER-STRESSED!)'}`,
    main: (c) => ['Max-Q aerodynamic stress', c.kpaNum, 'kPa'],
    read: (c) => [
      ['Peak structural ram pressure', `${c.kpaNum} kPa`],
      ['Fairing & skin integrity', c.safe ? 'Clean passage! "Throttle up!" ✓' : 'Danger! Exceeds 34.5 kPa limit!'],
    ],
    idea: (_s, c) =>
      `Why do NASA & SpaceX launch broadcasts ALWAYS announce "Throttling down for Max-Q... Max-Q passed, throttling up!"? Air density falls while speed rockets upward—peaking aerodynamic crushing stress (${c.kpaNum} kPa) right at supersonic ~12 km!`,
    goal: G(
      'Shepherd the rocket fairing cleanly past Max-Q under its 34.5 kPa structural limit WITHOUT wasting excessive slow gravity losses!',
      ['Throttle engines temporarily down cleanly to 65–68% (≤ 65%).', 'Press Fly through Max-Q.'],
      ['65% throttle caps Max-Q nicely at 33.7 kPa!'],
      (s, c) => c.safe && s.throttlePct >= 60,
      (s, c) => !c.safe ? `Crushing stress ${c.kpaNum} kPa! Throttle down ≤ 65% through Max-Q!` : 'Too timid (<60%) wastes gravity drag—hold 60–65%!'
    ),
    predict: Q('Why does dynamic air pressure q = ½ρv² drop straight back down to ZERO a few minutes AFTER passing Max-Q even though the rocket goes MUCH faster?', ['Atmospheric air density ρ plummets exponentially down toward zero vacuum high up in space!', 'Rockets shrink wider', 'Gravity reverses'], 0, 'Density ρ → 0 beats huge v² once climbing out of the stratosphere!'),
    quiz: [
      Q('During NASA Space Shuttle launches, astronauts felt throttles drop smoothly from 104% down to 67% right around 50 seconds after liftoff to protect…', ['Thin aluminum external tank struts and delicate wings from peak supersonic aerodynamic pressure!', 'Shuttle tires', 'Launchpad concrete'], 0, 'Throttling down saves structural steel weight across the entire vehicle!'),
      Q('Just seconds AFTER clearing the Max-Q zone into thin upper sky, Mission Control calls "Go at throttle up!" because…', ['Thin air can no longer hurt the hull, so pouring 100% thrust minimizes gravity drag upward to orbit!', 'Oxygen doubles', 'Fuel warms up'], 0, 'Peak thrust early + gentle Max-Q dip + full power afterward optimizes payload mass!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 50,
      xMax: 100,
      yMin: 25,
      yMax: 42,
      xLabel: 'Throttle %',
      yLabel: 'Max-Q (kPa)',
      fn: (x) => 22 + (x / 100) * 18,
      curX: s.throttlePct,
      curLabel: `${c.kpaNum} kPa`,
      targetY: 34.5,
      targetLabel: '34.5kPa Max',
      col: c.safe ? '#059669' : '#dc2626',
      step1: `${s.throttlePct}% Throttle`,
      step2: c.safe ? 'Throttle Up! ✓' : 'Fairing Stress!',
      banner: 'Brief engine throttle-down cuts peak ½ρv² air crushing force cleanly around 12 km altitude!',
    }),
  }),
  makeExpLab({
    id: 'aero_lagrange_jwst',
    topic: 'Aerospace & Rocketry',
    lvl: 'Intermediate',
    name: 'L2 Lagrange orbit sunshield thermal hideout',
    blurb: 'Park James Webb 1.5 million km beyond Earth at L2—Sun, Earth, and Moon all sit together behind ONE 5-layer silver umbrella, chilling mirrors to −233 °C!',
    btn: 'Unfold L2 sunshield',
    vars: [['layers', 'Reflective Kapton sunshield foils', 1, 5, 1, 2, 'foils']],
    calc: (s) => {
      const mirrorK = Math.round(280 * Math.pow(0.62, s.layers - 1));
      const mirrorC = mirrorK - 273;
      return { mirrorK, mirrorC, ready: mirrorK <= 48 };
    },
    formula: (s, c) => `${s.layers} Vacuum Gap Foils → Mirror Side = ${c.mirrorK} K (${c.mirrorC}°C!)`,
    main: (c) => ['Webb cold mirror temp', c.mirrorK, 'K'],
    read: (c) => [
      ['Telescope cryogenic temp', `${c.mirrorK} K (${c.mirrorC} °C)`],
      ['Faint infrared sky view', c.ready ? 'First-galaxies crystal clear ✓' : 'Warm mirror glows blinding IR!'],
    ],
    idea: (_s, c) =>
      `Why freeze a space telescope? Warm mirrors glow brightly in infrared—blinding faint 13.5-billion-year galaxies! Spacing five vacuum-gapped tennis-court Kapton shields drops +85 °C sunshine down to ${c.mirrorK} K!`,
    goal: G(
      'Chill James Webb’s giant gold hexagon mirrors passively below ≤ 45 K (−228 °C) using zero liquid helium!',
      ['Deploy all 5 ultra-thin vacuum-spaced Kapton shield layers.', 'Press Unfold L2 sunshield.'],
      ['5 layers drop telescope temp cleanly down to 41 K (−232 °C)!'],
      (_s, c) => c.mirrorK <= 45,
      (_s, c) => `Too warm (${c.mirrorK} K) — blinds infrared cameras! Deploy all 5 Kapton layers!`
    ),
    predict: Q('Why did NASA launch James Webb 1.5 MILLION km out to L2 instead of orbiting close to Earth like Hubble?', ['Close around Earth, hot sunlit Earth fills HALF the sky shining infrared warmth everywhere—at L2, Sun + Earth + Moon all stay together behind one single umbrella!', 'Hubble blocked L2', 'L2 has zero gravity'], 0, 'Co-orbiting L2 lets Webb stare effortlessly into dark cold deep space 24/7!'),
    quiz: [
      Q('Wait—does James Webb literally sit frozen dead-still AT point L2, or trace a big loop around L2?', ['It loops gracefully in a huge "Halo Orbit" around L2 so Earth NEVER eclipses sunlight off its solar panels!', 'Dead-still glue', 'Bounces off Moon'], 0, 'Halo orbits keep uninterrupted solar electricity AND steady radio line-of-sight!'),
      Q('Why are Webb’s primary beryllium hexagon mirrors coated in razor-thin GOLD instead of silver/aluminum?', ['Gold reflects ~98% of long-wavelength INFRARED light effortlessly!', 'Gold costs less', 'Silver melts at 40K'], 0, 'Optical blue absorbs on gold (making gold look yellow), yet infrared gleams brightly!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: 'Sun +85°C',
      midLbl: `${s.layers}-Layer Kapton`,
      botLbl: `${c.mirrorK} K Mirror`,
      passPct: Math.max(0.05, c.mirrorK / 300),
      colTop: '#eab308',
      colMid: '#94a3b8',
      colBot: c.ready ? '#0284c7' : '#dc2626',
      step1: `${s.layers} Foil Gaps`,
      step2: c.ready ? `${c.mirrorK} K Deep Cold ✓` : 'Too Warm IR!',
      banner: 'Five vacuum-separated Kapton foil sheets shed blazing +85°C sunlight down to cryogenic −232°C!',
    }),
  }),
  makeExpLab({
    id: 'aero_hover_rotor',
    topic: 'Aerospace & Rocketry',
    lvl: 'Intermediate',
    name: 'Helicopter blade disk-loading hover efficiency',
    blurb: 'To hover efficiently using minimum engine Watts, shove a MASSIVE gentle cylinder of air slowly down—not a fierce narrow leaf-blower jet!',
    btn: 'Hover rotor craft',
    vars: [['rotorR', 'Helicopter main rotor radius', 1.0, 6.0, 0.5, 2.5, 'm']],
    calc: (s) => {
      const powerKw = Math.round(115 / s.rotorR);
      return { powerKw, light: powerKw <= 25 };
    },
    formula: (s, c) => `P_hover = T^(3/2) / √(2ρ·π·${f(s.rotorR, 1)}²) → Hover Power = ${c.powerKw} kW!`,
    main: (c) => ['Required hover power', c.powerKw, 'kW'],
    read: (c) => [
      ['Engine power to hover 600 kg', `${c.powerKw} kW`],
      ['Downwash rotor efficiency', c.light ? 'Whisper-efficient helicopter ✓' : 'Loud gas-guzzling jetpack!'],
    ],
    idea: (_s, c) =>
      `Momentum lift = m·v, while energy cost scales as ½·m·v²! Accelerating small jets super-fast burns terrible quadratic power—stretching wide rotor blades catches huge gentle air columns using only ${c.powerKw} kW!`,
    goal: G(
      'Achieve whisper-efficient electric hovercraft power cleanly ≤ 23 kW without shrinking rotor safety!',
      ['Maximize wide low-disk-loading rotor blade radius ≥ 5.0 m.', 'Press Hover rotor craft.'],
      ['5.0–6.0 m rotor hover draws just 19–23 kW!'],
      (_s, c) => c.powerKw <= 23,
      (_s, c) => `Burning ${c.powerKw} kW! Widen helicopter rotor blades ≥ 5.0 m!`
    ),
    predict: Q('Compare a tiny loud Harrier jump-jet hovering on narrow jet nozzles vs a big quiet helicopter holding identical weight—why does the jet burn ~10× MORE fuel per minute hovering?', ['Small nozzles must blast narrow exhaust super fast (wasting ½mv² kinetic energy!), while wide rotors push giant slow air smoothly!', 'Jets use colder fuel', 'Rotors hit zero drag'], 0, 'Low disk loading explains why eVTOL air-taxis use wide multi-rotors rather than pure jet engines!'),
    quiz: [
      Q('How do tiny drones & helicopters hover effortlessly WITHOUT flipping forward or backward?', ['Long rotor airframes tilt blade pitch slightly cyclically every turn, steering thrust vector cleanly!', 'Magnet locks', 'Rear tails only'], 0, 'Swashplate cyclic control tilts thrust instantly in any direction!'),
      Q('Hovering barely 1 meter off a flat concrete runway ("Ground Effect") suddenly cuts required power ~20% because…', ['The ground blocks downward rotor air jets from escaping freely, building a supportive air cushion!', 'Concrete reflects wind up', 'Gravity weakens'], 0, 'That’s why loaded helicopters skim slightly off grass cleanly before climbing out!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 1.0,
      xMax: 6.0,
      yMin: 15,
      yMax: 120,
      xLabel: 'Rotor Radius (m)',
      yLabel: 'Hover kW',
      fn: (x) => 115 / x,
      curX: s.rotorR,
      curLabel: `${c.powerKw} kW`,
      targetY: 23,
      targetLabel: '23kW Low',
      col: c.light ? '#059669' : '#1d4ed8',
      step1: `${f(s.rotorR, 1)} m Rotor`,
      step2: `${c.powerKw} kW Hover ✓`,
      banner: 'Wide low-disk-loading rotor circles move massive gentle air columns at fraction of narrow-jet power!',
    }),
  }),
  makeExpLab({
    id: 'aero_aerobrake_orbit',
    topic: 'Aerospace & Rocketry',
    lvl: 'Advanced',
    name: 'Mars upper-atmosphere aerobraking fuel save',
    blurb: 'Dip gently through Mars’s wispy upper fringe over 200 orbits—let gentle atmospheric drag trim towering loops into tight circular mapping orbits free!',
    btn: 'Dip upper fringe',
    vars: [['periKm', 'Closest atmospheric skim altitude', 85, 160, 5, 110, 'km']],
    calc: (s) => {
      const heatW = Math.round(1.6 * Math.exp(-(s.periKm - 85) / 16));
      const days = Math.round(45 * Math.exp((s.periKm - 95) / 22));
      const goldilocks = s.periKm >= 100 && s.periKm <= 115;
      return { heatW, days, goldilocks };
    },
    formula: (s, c) => `${s.periKm} km Skim → Solar Panel Heat = ${c.heatW} W/cm² · Circularized in ${c.days} Days`,
    main: (c) => ['Aerobrake mission time', c.days, 'days'],
    read: (c) => [
      ['Solar-array friction heating', `${c.heatW} W/cm²`],
      ['Circularization corridor', c.goldilocks ? 'Goldilocks sweet corridor ✓' : 'Too low or too high!'],
    ],
    idea: (_s, c) =>
      `Why carry 500 kg of dead rocket brake fuel all the way from Florida just to shrink Mars orbit? Mars Odyssey & MRO skimmed cleanly inside a tight ~105 km corridor for ${c.days} days—saving ~40% arrival mass free!`,
    goal: G(
      'Circularize an elliptical Mars probe cleanly within ≤ 95 days WITHOUT scorching fragile solar panels (skim ≥ 100 km)!',
      ['Fly the delicate Goldilocks aerobraking corridor cleanly between 100 and 110 km altitude.', 'Press Dip upper fringe.'],
      ['105 km trims orbit cleanly in 71 days with zero solar scorching!'],
      (s, c) => s.periKm >= 100 && c.days <= 95,
      (s, c) => s.periKm < 100 ? `Too low (${s.periKm}km) — panels melt!` : `Taking ${c.days} days too slow! Dip cleanly between 100–110 km!`
    ),
    predict: Q('When an aerobraking satellite grazes Mars’s thin atmosphere at its LOWEST orbit point ("periapsis"), which side of its oval orbit shrinks down closer?', ['The OPPOSITE farthest high point ("apoapsis") drops steadily inward until the giant oval turns cleanly circular!', 'Low point climbs higher', 'Orbit flips vertical'], 0, 'Dragging at periapsis lowers apoapsis cleanly every single lap!'),
    quiz: [
      Q('Wait—why couldn’t MRO just plunge fast down to 70 km and circularize in ONE single dramatic pass?', ['Fragile deployed solar wings built for vacuum aren’t covered in heatshields—dipping deep rips & melts them off instantly!', 'Gravity stops at 70 km', 'Dust freezes clocks'], 0, 'Gentle ~105 km skimming spreads heat harmlessly across hundreds of passes!'),
      Q('Once Mars Reconnaissance Orbiter’s far side dropped cleanly down to a tight 300 km mapping circle, engineers permanently stopped aerobraking simply by…', ['Firing tiny thrusters once at apoapsis to nudge lowest skim safely UP above 250 km vacuum!', 'Folding wings', 'Dropping lead anchors'], 0, 'One tiny puff raises periapsis out of air forever!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'orbit',
      angleRad: 0.9,
      radiusPct: Math.min(0.95, 0.35 + (s.periKm - 85) / 110),
      speedScale: 1.4,
      emoji: '🛰️',
      centerLabel: `${s.periKm} km Skim`,
      col: c.goldilocks ? '#059669' : s.periKm < 100 ? '#dc2626' : '#d97706',
      step1: `${s.periKm} km Corridor`,
      step2: c.goldilocks ? `${c.days}d Clean Save ✓` : s.periKm < 100 ? 'Panel Melt!' : 'Too High!',
      banner: 'Careful atmospheric grazing trims giant fuel-hungry ellipses gently into circular science orbits!',
    }),
  }),
];
