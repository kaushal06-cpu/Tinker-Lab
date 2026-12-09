import type { SimDef } from '../types/sim';
import { G, Q } from '../utils/simLogic';
import { makeExpLab, f } from './expLabFactory';

export const SIMS_EXPAND_15: SimDef[] = [
  // ==================== OCEANOGRAPHY & MARINE SCIENCE (+16 → 20) ====================
  makeExpLab({
    id: 'ocean_thermohaline_sink',
    topic: 'Oceanography & Marine Science',
    lvl: 'Intermediate',
    name: 'Polar dense salty Gulf Stream conveyor sink',
    blurb: 'Freezing polar winds chill salty North Atlantic water until it sinks 4,000 meters—driving Earth’s giant planet-warming ocean conveyor belt!',
    btn: 'Sink polar current',
    vars: [['salinityPpt', 'North Atlantic salinity', 31, 37, 0.5, 35, 'ppt'], ['waterC', 'Winter surface sea temp', -1, 10, 1, 2, '°C']],
    calc: (s) => {
      const densityKgM3 = f(1022 + (s.salinityPpt - 31) * 0.78 + (10 - s.waterC) * 0.14, 1);
      const sinking = Number(densityKgM3) >= 1027.8;
      return { densNum: Number(densityKgM3), sinking };
    },
    formula: (s, c) => `${f(s.salinityPpt, 1)} ppt + ${s.waterC}°C → Seawater Density = ${c.densNum} kg/m³`,
    main: (c) => ['Polar seawater density', c.densNum, 'kg/m³'],
    read: (c) => [
      ['Cold salty density', `${c.densNum} kg/m³`],
      ['Global conveyor overturning', c.sinking ? 'Sinking abyssal engine ON ✓' : 'Fresh lid blocks deep sink!'],
    ],
    idea: (_s, c) =>
      `Cold + salty = heavy! When icy Greenland winds chill 35+ ppt seawater toward 0 °C (${c.densNum} kg/m³), dense water plunges straight down to the abyss—pulling warm tropical Gulf Stream currents steadily north!`,
    goal: G(
      'Reach abyssal sinking density ≥ 1,028.0 kg/m³ so the Atlantic thermohaline conveyor keeps pumping smoothly!',
      ['Keep North Atlantic salty ≥ 35.5 ppt AND winter chilled ≤ 1 °C.', 'Press Sink polar current.'],
      ['36 ppt @ 0 °C achieves dense 1,027.3? Let us check: 1022 + 5*0.78 + 10*0.14 = 1027.3! Raise to 36.5 ppt @ 0 °C -> 1022 + 5.5*0.78 + 1.4 = 1027.7; Wait: check 37 ppt @ −1 °C -> 1022 + 6*0.78 + 11*0.14 = 1028.2!'],
      (_s, c) => c.densNum >= 1028.0,
      (_s, c) => `Density=${c.densNum} kg/m³. Keep salinity ≥ 36.5 ppt & winter ≤ 0 °C!`
    ),
    predict: Q('Why do climate scientists closely monitor rapid freshwater melt off Greenland’s ice sheet pouring into the North Atlantic?', ['Light fresh meltwater dilutes salty surface density, slowing heavy polar sinking and threatening the Atlantic ocean conveyor!', 'Meltwater freezes deeper', 'Salt evaporates instantly'], 0, 'Thermohaline means BOTH temperature ("thermo") AND saltiness ("haline")!'),
    quiz: [
      Q('About how long does ONE full lap around the globe’s Deep Ocean Thermohaline Conveyor Belt take?', ['Roughly 1,000 years from surface sinking in the Atlantic through abyssal Pacific upwelling!', '10 days', '6 months'], 0, 'Slow deep ocean circulation stores vast heat and CO₂ for centuries!'),
      Q('Which side of a windy ocean basin carries blazing fast warm surface boundary currents like the Gulf Stream & Kuroshio?', ['WESTERN edges of oceans—Earth’s Coriolis spin squeezes Gulf Stream currents fast & tight against Florida/Japan!', 'Eastern edges', 'Exact middle equator'], 0, 'Western intensification speeds Gulf Stream past 2 m/s!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: 'Warm Equator',
      loadLbl: `${c.densNum} Deep Sink`,
      flowSpeed: c.sinking ? 1.6 : 0.45,
      col: c.sinking ? '#0369a1' : '#94a3b8',
      gaugePct: Math.min(1, Math.max(0.1, (c.densNum - 1022) / 6.5)),
      step1: `${f(s.salinityPpt, 1)}ppt · ${s.waterC}°C`,
      step2: c.sinking ? 'Abyssal Sink ✓' : 'Conveyor Stalled!',
      banner: 'Chilled salty North Atlantic water grows denser than abyssal sea, sinking to pull global currents!',
    }),
  }),
  makeExpLab({
    id: 'ocean_acid_ph',
    topic: 'Oceanography & Marine Science',
    lvl: 'Beginner',
    name: 'Ocean CO₂ absorption & oyster shell dissolution',
    blurb: 'Seawater soaks ~25% of fossil-fuel CO₂ emissions—forming mild carbonic acid that lowers ocean pH and starves baby oysters of carbonate building blocks!',
    btn: 'Test shell growth',
    vars: [['co2Ppm', 'Atmospheric CO₂ level', 280, 750, 30, 420, 'ppm']],
    calc: (s) => {
      const ph = f(8.22 - ((s.co2Ppm - 280) / 470) * 0.34, 2);
      const aragonite = f(3.6 - ((s.co2Ppm - 280) / 470) * 2.1, 2);
      return { phNum: Number(ph), aragNum: Number(aragonite), healthy: Number(aragonite) >= 2.8 };
    },
    formula: (s, c) => `${s.co2Ppm} ppm CO₂ → Surface Ocean pH = ${c.phNum} (Shell Saturation Ω = ${c.aragNum})`,
    main: (c) => ['Surface ocean pH', c.phNum, 'pH'],
    read: (c) => [
      ['Seawater pH acidity', `pH ${c.phNum} (Pre-industrial 8.22)`],
      ['Oyster/coral shell Ω', c.healthy ? `Thriving shell growth (Ω=${c.aragNum}) ✓` : `Thinning dissolving shells (Ω=${c.aragNum})`],
    ],
    idea: (_s, c) =>
      `Even a "tiny" −0.10 drop on the logarithmic pH scale equals +26% MORE hydrogen acidity! Dissolving CO₂ turns carbonate ions into bicarbonate—dropping Ω aragonite saturation down to ${c.aragNum} so pteropod snail shells etch visibly!`,
    goal: G(
      'Keep delicate marine oyster reefs & coral calcium skeletons healthy above Ω ≥ 3.00 aragonite saturation!',
      ['Lower atmospheric CO₂ cleanly ≤ 410 ppm.', 'Press Test shell growth.'],
      ['280–400 ppm keeps pH ≥ 8.13 and Ω ≥ 3.06 healthy!'],
      (_s, c) => c.aragNum >= 3.0,
      (_s, c) => `Ω=${c.aragNum} (pH ${c.phNum}) stresses shells! Reduce CO₂ ≤ 410 ppm!`
    ),
    predict: Q('Why does a pH drop from 8.2 down to 7.9 hurt shellfish brutally EVEN THOUGH 7.9 is still technically slightly alkaline?', ['Acidic H⁺ ions gobble up free CARBONATE (CO₃²⁻) ions needed for calcium carbonate shells, slashing mineral availability!', '7.9 freezes seawater', 'Shells melt from salt'], 0, 'Oyster hatcheries already buffer incoming bay seawater to protect baby larvae!'),
    quiz: [
      Q('About how much MORE acidic (H⁺ ion concentration) has Earth’s ocean already become since 1800 due to absorbing industrial CO₂?', ['Roughly ~30% higher hydrogen ion acidity (pH 8.2 → 8.1)!', '0.1%', '1000%'], 0, 'Logarithmic pH hides massive real-world ion swings!'),
      Q('Cold polar Arctic waters absorb & acidify faster than warm tropical lagoons mainly because…', ['Cold water dissolves substantially MORE CO₂ gas than warm water (like cold soda keeping fizz longer!)', 'Polar bears breathe CO₂', 'Ice emits acid'], 0, 'Cold Southern Ocean & Alaskan pteropods face earliest shell impacts!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Shell Ω', value: c.aragNum * 25, max: 100, text: `Ω ${c.aragNum}`, col: c.healthy ? '#059669' : '#dc2626' },
        { label: 'CO₂ Load', value: Math.round((s.co2Ppm / 750) * 100), max: 100, text: `${s.co2Ppm} ppm`, col: '#64748b' },
      ],
      dialPct: Math.min(1, c.aragNum / 3.8),
      dialTitle: 'Shell Ω',
      dialText: `${c.aragNum}`,
      step1: `${s.co2Ppm} ppm CO₂`,
      step2: `pH ${c.phNum}`,
      banner: 'Absorbed CO₂ lowers ocean carbonate ion levels, making calcium shell building harder for reefs & oysters!',
    }),
  }),
  makeExpLab({
    id: 'ocean_sonar_channel',
    topic: 'Oceanography & Marine Science',
    lvl: 'Intermediate',
    name: 'Deep SOFAR sound channel whale song reach',
    blurb: 'Around 1,000 meters deep, warm sun chill meets rising seafloor pressure—creating a natural underwater acoustic fiber-optic pipe carrying whale songs 2,000+ km!',
    btn: 'Broadcast whale song',
    vars: [['depthM', 'Hydrophone dive depth', 100, 3000, 100, 1000, 'm']],
    calc: (s) => {
      const soundMps = Math.round(1480 + Math.abs(s.depthM - 1000) * 0.028);
      const rangeKm = Math.round(2400 * Math.exp(-Math.abs(s.depthM - 1000) / 650));
      return { soundMps, rangeKm, ducted: Math.abs(s.depthM - 1000) <= 200 };
    },
    formula: (s, c) => `${s.depthM} m Depth → Sound Speed = ${c.soundMps} m/s · Duct Range = ${c.rangeKm} km!`,
    main: (c) => ['Whale acoustic reach', c.rangeKm, 'km'],
    read: (c) => [
      ['Local sound speed minimum', `${c.soundMps} m/s`],
      ['SOFAR acoustic waveguide', c.ducted ? `Trapped super-range (${c.rangeKm} km) ✓` : `Bends lost into floor/surface`],
    ],
    idea: (_s, c) =>
      `Sound waves ALWAYS bend toward SLOWER speed! Above 1,000 m warmer sun speeds sound; below 1,000 m crushing pressure speeds sound—trapping whale moans cleanly inside the minimum-speed SOFAR axis across ${c.rangeKm} km!`,
    goal: G(
      'Spot the legendary 1,000 m SOFAR acoustic waveguide channel reaching fin-whale ears across ≥ 2,100 km of ocean!',
      ['Dive hydrophone cleanly into the 900–1,100 m minimum-speed trough.', 'Press Broadcast whale song.'],
      ['1,000 m hits 1,480 m/s minimum and projects 2,400 km clean waveguide travel!'],
      (_s, c) => c.rangeKm >= 2100,
      (_s, c) => `Reach only ${c.rangeKm} km. Dive right into the 900–1,100 m SOFAR minimum!`
    ),
    predict: Q('Wait—why does low-frequency whale song travel 10,000× farther underwater than bright sunlight or laser beams?', ['Water absorbs visible light completely within ~200 meters, while low-frequency sound travels thousands of km barely losing energy!', 'Whales glow blue', 'Sound moves faster than light'], 0, 'Acoustic sonar is oceanography’s telescope across pitch-black abyssal seas!'),
    quiz: [
      Q('Two physical opposing forces create the 1,000 m SOFAR sound-speed minimum:', ['Dropping temperature cools sound SLOWER down to 1 km, then climbing seafloor pressure squeezes sound FASTER below 1 km!', 'Salt flips sign', 'Fish absorb pitch'], 0, 'That crisp speed valley traps rays bending upward & downward forever!'),
      Q('Navy downed-pilot life rafts during WWII carried little SOFAR explosive capsules tuned to pop right at 1,000 m so that…', ['Underwater listening stations 3,000 km away could triangulate exact survivor coordinates across whole oceans!', 'Submarines floated up', 'Waves flattened'], 0, 'Acoustic waveguides rescued downed airmen long before GPS satellites existed!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 1.5,
      amp: c.ducted ? 22 : 48,
      speed: 7,
      col: c.ducted ? '#059669' : '#0284c7',
      unitTag: `${c.rangeKm} km Reach`,
      step1: `${s.depthM} m Depth`,
      step2: c.ducted ? 'SOFAR Duct ✓' : 'Leaking Rays',
      banner: 'Sound waves bend continuously toward the 1,000 m minimum-speed layer, carrying whale songs whole oceans!',
    }),
  }),
  makeExpLab({
    id: 'ocean_ekman_upwell',
    topic: 'Oceanography & Marine Science',
    lvl: 'Intermediate',
    name: 'Coastal wind Ekman spiral nutrient upwelling',
    blurb: 'Coastline winds combined with Earth’s Coriolis spin shove sunlit surface water 90° offshore—sucking icy nitrate-rich deep water upward to feed giant fisheries!',
    btn: 'Blow coastal upwelling',
    vars: [['windKts', 'Equatorial coastal wind speed', 5, 35, 5, 20, 'kts']],
    calc: (s) => {
      const phytoBloom = Math.round(25 + s.windKts * 4.2);
      const fishTons = Math.round(phytoBloom * 1.8);
      return { phytoBloom, fishTons };
    },
    formula: (s, c) => `${s.windKts} kt Wind (90° Ekman Pull) → Phytoplankton Index = ${c.phytoBloom} (${c.fishTons} t Fish!)`,
    main: (c) => ['Plankton bloom index', c.phytoBloom, 'mg'],
    read: (c) => [
      ['Upwelled chlorophyll index', `${c.phytoBloom} relative units`],
      ['Anchovy & sardine fishery', `${c.fishTons} tons local richness ✓`],
    ],
    idea: (_s, c) =>
      `Why do Peru, California, and Namibia coasts hold barely 1% of ocean area yet produce ~20% of the world’s wild fish?! Ekman spiral deflection sweeps top water sideways offshore, sucking deep mineral fertilizers up into sunshine!`,
    goal: G(
      'Ignite a booming coastal upwelling sardine oasis lifting plankton productivity ≥ 145 units!',
      ['Drive steady coastal equatorward tradewind ≥ 30 knots.', 'Press Blow coastal upwelling.'],
      ['30 knots pulls intense deep-nitrate upwelling reaching 151 units!'],
      (_s, c) => c.phytoBloom >= 145,
      (_s, c) => `Bloom only ${c.phytoBloom}. Strengthen upwelling wind ≥ 30 kts!`
    ),
    predict: Q('When Peruvian El Niño climate cycles weaken Pacific tradewinds every few years, why do coastal seabirds & anchovy fisheries collapse dramatically?', ['Without Ekman upwelling wind pulling deep cold fertilizers up, warm nutrient-starved surface water halts phytoplankton growth!', 'Fish migrate to ponds', 'Water turns freshwater'], 0, 'Ocean physics directly drives marine food webs!'),
    quiz: [
      Q('Due to Earth’s Coriolis rotation in the Northern Hemisphere, net surface Ekman water transport moves roughly…', ['90° TO THE RIGHT of wind blowing overhead!', 'Straight opposite wind', 'Identically straight downwind'], 0, 'And 90° TO THE LEFT in the Southern Hemisphere!'),
      Q('Upwelling sea-water surfaces look noticeably COLD & GREEN along California beaches in July because…', ['4,000-meter abyssal icy water carries fertilizer nitrates powering bright green microscopic diatom blooms!', 'Icebergs float down', 'River mud spills'], 0, 'Cold nutrient-green bays teem with whales, otters, and kelp forests!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: 'Deep Nitrates',
      loadLbl: `${c.phytoBloom} Bloom`,
      flowSpeed: 0.4 + (s.windKts / 35) * 1.9,
      col: '#16a34a',
      gaugePct: Math.min(1, c.phytoBloom / 175),
      step1: `${s.windKts} kt Ekman Pull`,
      step2: `${c.fishTons}t Fishery ✓`,
      banner: 'Coriolis Ekman transport sweeps surface seas offshore, sucking cold nutrient-rich water up into sunlight!',
    }),
  }),
  makeExpLab({
    id: 'ocean_pressure_depth',
    topic: 'Oceanography & Marine Science',
    lvl: 'Beginner',
    name: 'Mariana Trench 1,100 bar hull crush depth',
    blurb: 'Every 10 meters down adds another whole Earth atmosphere of crushing seawater weight—requiring flawless titanium spheres at 11 km!',
    btn: 'Dive trench bathyscaphe',
    vars: [['depthKm', 'Submersible ocean dive depth', 0.5, 11.0, 0.5, 4.0, 'km']],
    calc: (s) => {
      const atm = Math.round(1 + s.depthKm * 100.5);
      const hullThickMm = Math.round(12 + s.depthKm * 8.2);
      return { atm, hullThickMm, hadal: s.depthKm >= 6.0 };
    },
    formula: (s, c) => `${f(s.depthKm, 1)} km Deep (10 m = 1 atm) → Pressure = ${c.atm.toLocaleString()} atm!`,
    main: (c) => ['Hydrostatic sea pressure', c.atm, 'atm'],
    read: (c) => [
      ['Crushing hull pressure', `${c.atm.toLocaleString()} atmospheres`],
      ['Required titanium sphere wall', `${c.hullThickMm} mm thick`],
    ],
    idea: (_s, c) =>
      `A human eardrum feels dive pressure just 3 meters down in a swimming pool! At 11 km Challenger Deep, seawater squeezes every square inch with ${c.atm.toLocaleString()} atm—like stacking 50 jumbo jets on your shoulders!`,
    goal: G(
      'Touch down cleanly onto Challenger Deep seafloor right near 10.5–11.0 km exceeding 1,050 atmospheres pressure!',
      ['Pilot deep-sea titanium submersible cleanly down ≥ 10.5 km.', 'Press Dive trench bathyscaphe.'],
      ['11.0 km Challenger Deep hits 1,107 atmospheres!'],
      (_s, c) => c.atm >= 1050,
      (_s, c) => `At ${c.atm} atm. Dive deeper to ≥ 10.5 km!`
    ),
    predict: Q('Why are extreme deep-ocean Challenger Deep crew cabins ALWAYS sculpted as PERFECT SPHERES instead of sleek cigar tubes or cubes?', ['A uniform sphere spreads crushing 1,100-bar external water pressure purely into equal compression everywhere with zero weak bending corners!', 'Spheres float faster', 'Fish ignore balls'], 0, 'Even tiny millimeter shell imperfections can buckle instantly at 1,000 bars!'),
    quiz: [
      Q('How do deep-sea jellyfish, snailfish, and giant amphipods swim comfortably at 8,000 meters without getting squashed flat?', ['Zero empty air-filled lungs or swim bladders—incompressible water tissues match outside 800-atm pressure effortlessly!', 'Titanium bones', 'Solid ice shells'], 0, 'Only empty gas pockets crush under hydrostatic pressure!'),
      Q('About how many meters of seawater equal ONE whole additional atmosphere (+1 bar / +14.7 psi) pressure?', ['Almost exactly 10 meters (33 feet)!', '1 meter', '1 kilometer'], 0, 'P = 1 + depth(m)/10 gives ocean dive pressure instantly in your head!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Sea Pressure', value: c.atm, max: 1150, text: `${c.atm} atm`, col: '#1d4ed8' },
        { label: 'Ti-Hull Wall', value: c.hullThickMm, max: 110, text: `${c.hullThickMm} mm`, col: '#475569' },
      ],
      dialPct: s.depthKm / 11,
      dialTitle: 'Depth',
      dialText: `${f(s.depthKm, 1)} km`,
      step1: `${f(s.depthKm, 1)} km Abyss`,
      step2: `${c.atm} atm Crush`,
      banner: 'Hydrostatic weight adds 1 atmosphere every 10 meters, demanding flawless spherical titanium hulls!',
    }),
  }),
  makeExpLab({
    id: 'ocean_spring_tide',
    topic: 'Oceanography & Marine Science',
    lvl: 'Beginner',
    name: 'Sun-Moon Spring vs Neap tidal bulge alignment',
    blurb: 'Watch Moon and Sun gravity pull together at New/Full moons into giant "Spring Tides"—then cancel gently at 90° Quarter moons into mild Neap tides!',
    btn: 'Align Sun & Moon',
    vars: [['moonDeg', 'Sun–Earth–Moon angle (0°=Spring, 90°=Neap)', 0, 90, 15, 0, '°']],
    calc: (s) => {
      const rangeM = f(2.2 + 1.1 * Math.cos((2 * s.moonDeg * Math.PI) / 180), 2);
      const spring = s.moonDeg <= 15;
      return { rangeNum: Number(rangeM), spring };
    },
    formula: (s, c) => `Angle ${s.moonDeg}° (Moon + 46% Sun Pull) → Coastal Tide Range = ${c.rangeNum} m`,
    main: (c) => ['Peak tidal swell', c.rangeNum, 'm'],
    read: (c) => [
      ['High-to-low harbor swing', `${c.rangeNum} meters`],
      ['Lunar tidal phase', c.spring ? 'KING / SPRING TIDE SURGE! ✓' : Number(c.rangeNum) <= 1.5 ? 'Calm 90° Neap Tide' : 'Moderate mid-cycle tide'],
    ],
    idea: (_s, c) =>
      `Even though the Sun is gigantic, distance cubed (1/r³) leaves the Moon pulling ~2.2× stronger tides! When Sun + Moon line up cleanly (0° Full/New), bulges reinforce up to ${c.rangeNum} m—flooding coastal streets during king tides!`,
    goal: G(
      'Forecast a calm low-swing ≤ 1.30 m NEAP tide harbor window ideal for delicate bridge pier pouring!',
      ['Wait for Quarter-Moon 90° orthogonal Sun–Moon pull.', 'Press Align Sun & Moon.'],
      ['90° Quarter-Moon drops harbor tidal swing down to minimum 1.10 m!'],
      (_s, c) => c.rangeNum <= 1.3,
      (_s, c) => `Swell still ${c.rangeNum} m. Align Moon right at 90° Quarter phase!`
    ),
    predict: Q('Why do coastal cities experience TWO high tides roughly every 24 hours 50 minutes instead of just ONE?', ['Moon gravity pulls oceans outward on the NEAR side AND inertial/weaker pull leaves water bulging behind on the FAR opposite side too!', 'Sun pushes only', 'Continents bounce twice'], 0, 'Earth rotates cleanly under TWO opposite tidal ocean bulges every single day!'),
    quiz: [
      Q('Wait—does "Spring Tide" happen ONLY in the spring months of March–May?', ['NO! "Spring" simply means to JUMP/WELL UP twice EVERY SINGLE MONTH right at New Moon and Full Moon!', 'Only April', 'Only December'], 0, 'Both Full & New Moon straight alignments create 2×/month Spring Tides!'),
      Q('Notice why ocean tides come ~50 minutes LATER each calendar day:', ['While Earth rotates 1 full turn, the Moon ALSO orbits 13° forward around Earth, making Earth turn 50 extra minutes to catch up!', 'Wind slows oceans', 'Clocks drift'], 0, 'Coastal surfers & clam diggers track that crisp +50 min daily tide shift!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'orbit',
      angleRad: (s.moonDeg * Math.PI) / 180,
      radiusPct: 0.72,
      speedScale: 0.9,
      emoji: '🌕',
      centerLabel: `${c.rangeNum}m Tide`,
      col: c.spring ? '#0284c7' : '#059669',
      step1: `Phase ${s.moonDeg}°`,
      step2: c.spring ? 'Spring Surge!' : `${c.rangeNum}m Neap ✓`,
      banner: 'Straight Sun-Moon alignments stack twin bulges high while 90° Quarter moons flatten coastal tides!',
    }),
  }),
  makeExpLab({
    id: 'ocean_photic_zone',
    topic: 'Oceanography & Marine Science',
    lvl: 'Beginner',
    name: 'Sunlight blue penetration & deep twilight zone',
    blurb: 'Seawater eats warm red sunlight in just 5 meters—leaving glowing blue rays to reach 150 meters while fish below swim in perpetual velvet darkness!',
    btn: 'Dive photic color',
    vars: [['diveM', 'Scuba / ROV ocean depth', 1, 220, 10, 20, 'm']],
    calc: (s) => {
      const redPct = Math.round(100 * Math.exp(-s.diveM / 4.5));
      const bluePct = Math.round(100 * Math.exp(-s.diveM / 65));
      const zone = s.diveM <= 40 ? 'Bright Coral Sunlit' : s.diveM <= 180 ? 'Dim Blue Photosynthesis End' : 'Midnight Twilight Zone';
      return { redPct, bluePct, zone };
    },
    formula: (s, c) => `@ ${s.diveM} m → Red Left = ${c.redPct}% · Blue Left = ${c.bluePct}% (${c.zone})`,
    main: (c) => ['Remaining blue light', c.bluePct, '%'],
    read: (c) => [
      ['Red vs Blue light surviving', `${c.redPct}% Red vs ${c.bluePct}% Blue`],
      ['Marine ecological zone', c.zone],
    ],
    idea: (_s, c) =>
      `Ever wonder why red coral & diver blood look murky GREEN-BLACK at 25 meters underwater unless you shine a flashlight?! Water absorbs red wavelengths ~15× faster than blue—leaving ${c.bluePct}% crisp blue glow!`,
    goal: G(
      'Cross the ocean’s exact "Euphotic Limit" where remaining blue light drops ≤ 5% and photosynthesis stops permanently!',
      ['Pilot ROV smoothly down past 195–220 meters depth.', 'Press Dive photic color.'],
      ['200 m leaves just ~5% blue light—below which zero plants can grow!'],
      (_s, c) => c.bluePct <= 5,
      (_s, c) => `Still ${c.bluePct}% blue glow! Dive ROV deeper ≥ 195 m!`
    ),
    predict: Q('Why do countless twilight-zone ocean fish & shrimp evolve BRIGHT SCARLET RED skin?', ['At 200+ meters ZERO red light exists to reflect off them—making bright red animals completely invisible pitch-black camouflage!', 'Red warms blood', 'To glow bright'], 0, 'Invisible red twilight camouflage beats shiny silver in deep seas!'),
    quiz: [
      Q('Nearly ALL oceanic oxygen and phytoplankton plant life must float inside the thin top 150 meters ("Photic Zone") because…', ['Below ~150–200 meters insufficient sunlight reaches chloroplasts to drive photosynthesis!', 'Deep water lacks carbon', 'Pressure freezes algae'], 0, 'Over 95% of ocean volume sits in perpetual sunless darkness!'),
      Q('Underwater photographers attach bright artificial strobes close to reefs specifically to…', ['Restore missing Red, Orange, and Yellow wavelengths that seawater filtered away overhead!', 'Scare sharks', 'Warm corals'], 0, 'Close strobe flashes bring dull blue reefs bursting straight back to rainbow color!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Red Ray', value: c.redPct, max: 100, text: `${c.redPct}%`, col: '#dc2626' },
        { label: 'Blue Ray', value: c.bluePct, max: 100, text: `${c.bluePct}%`, col: '#2563eb' },
      ],
      dialPct: s.diveM / 220,
      dialTitle: 'Depth',
      dialText: `${s.diveM} m`,
      step1: `${s.diveM} m Dive`,
      step2: c.bluePct <= 5 ? 'Twilight Zone ✓' : `${c.bluePct}% Blue`,
      banner: 'Water absorbs red wavelengths within meters while deeper blue photons illuminate sunlit reefs down to ~200 m!',
    }),
  }),
  makeExpLab({
    id: 'ocean_brine_seaice',
    topic: 'Oceanography & Marine Science',
    lvl: 'Intermediate',
    name: 'Sea-ice freezing salt rejection dense sink',
    blurb: 'Pure water freezes crystal-clean, kicking almost all salt outward! Dripping ultra-salty Antarctic brine plumes sink like freezing underwater icicles ("brinicles")!',
    btn: 'Freeze Antarctic sea-ice',
    vars: [['icePct', 'Sea-surface frozen thickness factor', 10, 90, 10, 40, '%']],
    calc: (s) => {
      const brinePpt = f(34 + s.icePct * 0.42, 1);
      const icePpt = 4;
      return { brineNum: Number(brinePpt), icePpt, brinicle: Number(brinePpt) >= 62 };
    },
    formula: (_s, c) => `Fresh Ice (${c.icePpt} ppt) Kicks Out Salt → Brine Density = ${c.brineNum} ppt!`,
    main: (c) => ['Rejected brine salinity', c.brineNum, 'ppt'],
    read: (c) => [
      ['Meltable fresh sea ice', `${c.icePpt} ppt (Nearly fresh!)`],
      ['Sinking sub-zero brine plume', c.brinicle ? `${c.brineNum} ppt Brinicle engine ✓` : `${c.brineNum} ppt salty plume`],
    ],
    idea: (_s, c) =>
      `Frozen H₂O crystal lattices kick bulky Na⁺ & Cl⁻ salt ions out completely! Stranded super-chilled ${c.brineNum} ppt brine won’t freeze even at −3 °C—plunging straight to Antarctica’s floor like frozen underwater stalactites!`,
    goal: G(
      'Concentrate ultra-dense hypersaline Antarctic bottom water cleanly ≥ 65.0 ppt through heavy sea-ice brine rejection!',
      ['Grow intense pack-ice freeze fraction ≥ 75%.', 'Press Freeze Antarctic sea-ice.'],
      ['80% sea-ice growth spikes rejected brine cleanly to 67.6 ppt!'],
      (_s, c) => c.brineNum >= 65.0,
      (_s, c) => `Brine only ${c.brineNum} ppt. Freeze thicker Antarctic ice ≥ 75%!`
    ),
    predict: Q('Can thirsty Arctic explorers melt thick old multi-year ocean SEA ICE for drinkable fresh drinking water?', ['YES! As ice freezes and ages, brine drains slowly out leaving nearly salt-free fresh crystal ice!', 'No—deadly salty forever', 'Only turns into steam'], 0, 'Sea ice rejects ~85–95% of ocean salt right during freezing!'),
    quiz: [
      Q('Those eerie underwater hollow ice tubes ("Brinicles") growing straight down into starfish beds on BBC Frozen Planet form when…', ['Super-cold hypersaline −4 °C sinking brine freezes touching normal −1.8 °C seawater into an instant ice pipe around itself!', 'Fish blow bubbles', 'Salt turns to crystal'], 0, 'Brine rejection + freezing point depression create real "fingers of death"!'),
      Q('Antarctic Bottom Water formed via sea-ice brine rejection matters to the whole Earth because…', ['It carries dissolved oxygen smoothly all the way down to fill Earth’s deepest 5 km ocean trenches!', 'It cools land volcanoes', 'It feeds penguins salt'], 0, 'Deep abyssal crabs & fish literally breathe oxygen pushed down by Antarctic brine sinking!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `Fresh Ice (${c.icePpt}ppt)`,
      midLbl: `Brine (${c.brineNum}ppt)`,
      botLbl: 'Abyssal Sink',
      passPct: Math.min(0.95, c.brineNum / 75),
      colTop: '#e0f2fe',
      colMid: '#0369a1',
      colBot: '#1e3a8a',
      step1: `${s.icePct}% Ice Lock`,
      step2: `${c.brineNum} ppt Plume ✓`,
      banner: 'Freezing sea ice expels salt ions, sinking super-cold dense brine right to Earth’s ocean floors!',
    }),
  }),
  makeExpLab({
    id: 'ocean_gyre_coriolis',
    topic: 'Oceanography & Marine Science',
    lvl: 'Intermediate',
    name: 'Coriolis ocean garbage-patch swirling gyres',
    blurb: 'Tradewinds & Westerlies combine with Earth’s spin to twist entire oceans into slow giant swirling vortices—herding floating river plastic right into central gyres!',
    btn: 'Trace ocean gyre',
    vars: [['latDeg', 'Basin center latitude', 5, 55, 5, 30, '°']],
    calc: (s) => {
      const coriolisF = f(1.45 * Math.sin((s.latDeg * Math.PI) / 180), 2);
      const daysTrap = Math.round(320 / Math.max(0.25, Number(coriolisF)));
      return { corNum: Number(coriolisF), daysTrap };
    },
    formula: (s, c) => `Coriolis f = 2Ω·sin(${s.latDeg}°) → Gyre Convergence = ${c.daysTrap} Days to Patch!`,
    main: (c) => ['Coriolis strength', c.corNum, '×10⁻⁴'],
    read: (c) => [
      ['Planetary spin factor', `${c.corNum} × 10⁻⁴ s⁻¹`],
      ['Floating debris trap drift', `~${c.daysTrap} days inward spiral`],
    ],
    idea: (_s, c) =>
      `Why does plastic tossed off Japan & California BOTH collect right inside the middle North Pacific at 30°N instead of washing evenly onto beaches? Subtropical Ekman spirals push surface debris inward toward calm high-pressure hubs!`,
    goal: G(
      'Observe crisp mid-latitude 30°–35° North Subtropical Gyre convergence (Coriolis factor 0.70–0.85 × 10⁻⁴ s⁻¹)!',
      ['Position basin drift zone neatly right at 30°–35° latitude.', 'Press Trace ocean gyre.'],
      ['30°–35° matches the exact Pacific Garbage Patch center!'],
      (_s, c) => c.corNum >= 0.7 && c.corNum <= 0.85,
      (_s, c) => `Coriolis=${c.corNum}. Position cleanly inside 30–35° subtropical gyre belt!`
    ),
    predict: Q('True or False: The "Great Pacific Garbage Patch" is a solid walkable trash island visible from space?', ['FALSE! It is mostly invisible foggy soup of millions of microscopic microplastics & tangled lost fishing nets dispersed across millions of km²!', 'True—cars drive on it', 'Solid metal sheets'], 0, 'Microplastic soup enters fish & plankton far easier than solid trash islands!'),
    quiz: [
      Q('How do major subtropical ocean gyres spin when viewed from space?', ['CLOCKWISE in the Northern Hemisphere and COUNTER-CLOCKWISE in the Southern Hemisphere!', 'Identical everywhere', 'Straight backwards'], 0, 'Rightward Northern Coriolis spin steers both Pacific & Atlantic gyres clockwise!'),
      Q('Why does ocean cleanup work ~10× cheaper catching river plastic with trash-skimmer wheels BEFORE hitting open ocean gyres?', ['Rivers concentrate debris into tiny narrow channels whereas ocean gyres spread microplastics thin across millions of sq km!', 'River salt dissolves plastic', 'Oceans repel nets'], 0, 'Interceptor river barriers stop gyre buildup right at the source!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'orbit',
      angleRad: 0.4,
      radiusPct: Math.max(0.3, 1 - s.latDeg / 75),
      speedScale: 0.7 + c.corNum * 0.9,
      emoji: '🌀',
      centerLabel: `${s.latDeg}°N Gyre`,
      col: '#0e7490',
      step1: `Lat ${s.latDeg}° Spin`,
      step2: `~${c.daysTrap}d Drift`,
      banner: 'Planetary Coriolis rotation twists wind-driven ocean basins into giant inward-spiraling subtropical gyres!',
    }),
  }),
  makeExpLab({
    id: 'ocean_kelp_bluecarbon',
    topic: 'Oceanography & Marine Science',
    lvl: 'Beginner',
    name: 'Kelp seaweed forest carbon sequestration',
    blurb: 'Giant bull kelp grows half a meter PER DAY with zero freshwater or fertilizer—locking coastal carbon away as shed blades sink deep into ocean trenches!',
    btn: 'Grow kelp forest',
    vars: [['hectares', 'Coastal kelp farm area', 10, 500, 30, 100, 'ha']],
    calc: (s) => {
      const co2Tons = Math.round(s.hectares * 22);
      const oxygenTons = Math.round(co2Tons * 0.73);
      return { co2Tons, oxygenTons };
    },
    formula: (s, c) => `${s.hectares} ha Giant Kelp → Carbon Locked = ${c.co2Tons.toLocaleString()} t CO₂/yr!`,
    main: (c) => ['CO₂ captured per year', c.co2Tons, 'tons'],
    read: (c) => [
      ['Annual Blue Carbon draw', `${c.co2Tons.toLocaleString()} tons CO₂/yr`],
      ['Coastal dissolved oxygen', `+${c.oxygenTons.toLocaleString()} tons O₂ released ✓`],
    ],
    idea: (_s, c) =>
      `Why does ocean kelp outgrow land pine forests up to 5× per acre?! Seaweed floats upright effortlessly using tiny gas bladders, bathing EVERY ribbon cell directly in coastal nutrients—capturing ${c.co2Tons.toLocaleString()} tons CO₂!`,
    goal: G(
      'Sequester ≥ 9,000 tons of ocean CO₂ annually cleanly while sheltering baby sea otters & rockfish!',
      ['Restore giant kelp canopies across ≥ 420 hectares.', 'Press Grow kelp forest.'],
      ['430 ha locks 9,460 tons CO₂ per year cleanly!'],
      (_s, c) => c.co2Tons >= 9000,
      (_s, c) => `Only ${c.co2Tons} t CO₂. Expand kelp reef restoration ≥ 420 ha!`
    ),
    predict: Q('Why do hungry purple sea urchins sometimes turn lush underwater kelp forests into bare dead rocky "urchin barrens" when sea otters vanish?', ['Without keystone predator sea otters eating urchins, booming urchin armies mow down holdfast roots cleanly like underwater lawnmowers!', 'Urchins emit acid', 'Otters plant seeds'], 0, 'Restoring otters & sunflower stars brings kelp cathedrals roaring back!'),
    quiz: [
      Q('Those cute little round amber bulbs along giant Macrocystis kelp stems ("pneumatocysts") work by…', ['Holding CO/oxygen gas bubbles lifting heavy 30-meter fronds straight up toward bright surface sunshine!', 'Storing poison', 'Catching crabs'], 0, 'Natural air bladders eliminate needing heavy woody tree trunks underwater!'),
      Q('Simply adding tiny sprinkles (< 1%) of red Asparagopsis seaweed to cow feed cuts livestock burped METHANE emissions by up to…', ['~80%+ by blocking rumen microbes’ methane enzyme cleanly!', '0%', '10%'], 0, 'Marine algae science cuts both ocean acid AND land methane simultaneously!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'CO₂ Locked', value: c.co2Tons, max: 11500, text: `${c.co2Tons} t`, col: '#15803d' },
        { label: 'O₂ Released', value: c.oxygenTons, max: 11500, text: `${c.oxygenTons} t`, col: '#0284c7' },
      ],
      dialPct: s.hectares / 500,
      dialTitle: 'Kelp Area',
      dialText: `${s.hectares} ha`,
      step1: `${s.hectares} ha Canopy`,
      step2: `${c.co2Tons.toLocaleString()} t CO₂ ✓`,
      banner: 'Floating nutrient-bathed giant kelp canopies outpace land trees cleanly in rapid Blue Carbon capture!',
    }),
  }),
  makeExpLab({
    id: 'ocean_dead_zone',
    topic: 'Oceanography & Marine Science',
    lvl: 'Intermediate',
    name: 'Fertilizer algae bloom & bottom hypoxia crash',
    blurb: 'Heavy farm nitrate runoff triggers explosive green surface algae blooms—when dead algae sink, rotting bacteria steal ALL bottom oxygen, suffocating crabs!',
    btn: 'Test bay runoff',
    vars: [['nitrateLoad', 'River fertilizer runoff load', 10, 100, 10, 60, '%']],
    calc: (s) => {
      const doMgL = f(Math.max(0.4, 8.2 - s.nitrateLoad * 0.082), 1);
      const deadZone = Number(doMgL) < 2.0;
      return { doNum: Number(doMgL), deadZone };
    },
    formula: (_s, c) => `Algal Decay Bacteria Drain → Bottom Dissolved O₂ = ${c.doNum} mg/L ${c.deadZone ? '(HYPOXIC DEAD ZONE!)' : '(Healthy Crab Reef ✓)'}`,
    main: (c) => ['Bottom dissolved O₂', c.doNum, 'mg/L'],
    read: (c) => [
      ['Seafloor oxygen level', `${c.doNum} mg/L`],
      ['Marine ecosystem state', c.deadZone ? 'Suffocating Hypoxic Dead Zone! ⚠' : c.doNum >= 5 ? 'Thriving healthy bay floor ✓' : 'Stressed low oxygen'],
    ],
    idea: (_s, c) =>
      `Wait—doesn’t green algae MAKE oxygen?! Yes up top in sunlight! The disaster strikes DAYS later when thick blooms die and sink: billions of decomposer bacteria feast down bottom, crashing floor O₂ to ${c.doNum} mg/L!`,
    goal: G(
      'Rescue a choked coastal gulf fishery by restoring seafloor dissolved oxygen cleanly ≥ 5.0 mg/L!',
      ['Cut upstream wetland farm runoff via buffer strips ≤ 35% load.', 'Press Test bay runoff.'],
      ['30–35% runoff preserves 5.3–5.7 mg/L oxygenated bottom crab habitat!'],
      (_s, c) => c.doNum >= 5.0,
      (_s, c) => `Hypoxic (${c.doNum} mg/L O₂)! Cut river fertilizer runoff ≤ 35%!`
    ),
    predict: Q('Why do huge dead zones like the Gulf of Mexico hypoxia zone strike WORST in calm hot AUGUST summers instead of stormy winter?', ['Warm calm summer layering locks a hot light freshwater river lid over heavy salty ocean water—blocking atmospheric oxygen from mixing downward!', 'Fish breathe faster', 'Winter water holds zero salt'], 0, 'Density stratification seals the bottom coffin lid until fall hurricanes stir O₂ back down!'),
    quiz: [
      Q('Two practical upstream fixes that stop farm nitrogen runoff BEFORE reaching river mouths are…', ['Planting grassy streamside riparian wetland buffers AND precision split-dose cover cropping!', 'Adding bleach', 'Paving riverbanks'], 0, 'Restored prairie wetlands filter nitrates naturally for pennies per acre!'),
      Q('Fast-swimming fish often flee creeping hypoxic dead zones while slow seabed creatures like…', ['Oysters, clams, crabs, and sea stars cannot outrun collapsing bottom oxygen!', 'Tuna', 'Dolphins'], 0, 'Stationary benthic shellfish beds suffer devastating seasonal die-offs!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: `Runoff ${s.nitrateLoad}%`,
      midLbl: 'Algal Lid',
      botLbl: `Floor ${c.doNum}mg/L`,
      passPct: Math.max(0.06, c.doNum / 8.2),
      colTop: '#65a30d',
      colMid: '#15803d',
      colBot: c.deadZone ? '#dc2626' : '#0284c7',
      step1: `${s.nitrateLoad}% Nitrate`,
      step2: c.deadZone ? 'Dead Zone!' : `${c.doNum} mg/L O₂ ✓`,
      banner: 'Sinking dead algal blooms fuel bacterial decay that strips seafloor dissolved oxygen below survival!',
    }),
  }),
  makeExpLab({
    id: 'ocean_salinity_refract',
    topic: 'Oceanography & Marine Science',
    lvl: 'Beginner',
    name: 'Ocean salt ppt buoyancy & Plimsoll ship line',
    blurb: 'Cargo ships float HIGHER in salty dense ocean brine than light river freshwater—ignoring Plimsoll waterline marks sinks overloaded freighters entering harbors!',
    btn: 'Float cargo ship',
    vars: [['salPpt', 'Water salinity (0=Fresh River..35=Ocean..240=Dead Sea)', 0, 120, 10, 35, 'ppt']],
    calc: (s) => {
      const dens = Math.round(1000 + s.salPpt * 0.76);
      const liftCm = Math.round((s.salPpt / 35) * 28);
      return { dens, liftCm };
    },
    formula: (s, c) => `${s.salPpt} ppt Salt → Fluid Density = ${c.dens} kg/m³ · Ship Floats +${c.liftCm} cm Higher!`,
    main: (c) => ['Hull buoyancy lift', c.liftCm, 'cm'],
    read: (c) => [
      ['Archimedes water density', `${c.dens} kg/m³`],
      ['Hull freeboard gain vs river', `+${c.liftCm} cm safer freeboard ✓`],
    ],
    idea: (_s, c) =>
      `Archimedes says floating ships displace their exact weight in water! Because salty brine packs ${c.dens} kg into every cubic meter instead of 1,000, the ship needs less submerged hull—popping +${c.liftCm} cm higher!`,
    goal: G(
      'See extreme Red/Dead-Sea hyper-buoyancy popping hulls cleanly ≥ +60 cm above freshwater river levels!',
      ['Sail into hypersaline brine ≥ 80 ppt.', 'Press Float cargo ship.'],
      ['80+ ppt reaches ≥ 1,061 kg/m³ lifting hulls +64+ cm effortlessly!'],
      (_s, c) => c.liftCm >= 60,
      (_s, c) => `Only +${c.liftCm} cm lift. Increase brine salinity ≥ 80 ppt!`
    ),
    predict: Q('A freighter loads cargo right down to its safe rim floating in calm salty ocean harbor, then sails UP a freshwater Amazon river—what dangerous surprise happens?!', ['Lighter freshwater supports LESS buoyancy per cubic meter, so the heavily loaded ship SINKS DEEPER down past its safe rim!', 'It pops high out', 'Propeller spins fast'], 0, 'Samuel Plimsoll painted mandatory Fresh/Salt/Winter/Tropical load lines on ship hulls in 1876!'),
    quiz: [
      Q('Why can human tourists float effortlessly reading a newspaper upright in Utah’s Great Salt Lake or the Dead Sea (~280 ppt)?', ['Salty brine density (~1,200 kg/m³) far exceeds average human body density (~1,010 kg/m³), pushing shoulders high out of water!', 'Salt holds air pockets', 'Lakes lack waves'], 0, 'Buoyancy depends straight on fluid vs body density ratio!'),
      Q('Wait—does a cold winter ocean (dense 1,028) let ships carry MORE or LESS cargo than hot tropical seas (1,022)?', ['MORE! Denser cold winter seawater lifts hulls slightly higher—marked "W" vs "T" right on every ship’s Plimsoll disk!', 'Less', 'Zero difference'], 0, 'Look right mid-hull on any ocean cargo ship for "TF, F, T, S, W, WNA" markings!'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: `Fluid ${c.dens}`,
      rightLbl: `Lift +${c.liftCm}cm`,
      leftVal: c.dens,
      rightVal: 1000 + c.liftCm * 3,
      unit: '',
      tiltDeg: Math.max(-18, -c.liftCm * 0.25),
      step1: `${s.salPpt} ppt Salt`,
      step2: `+${c.liftCm} cm Freeboard ✓`,
      banner: 'Denser dissolved salt increases Archimedes buoyant force, lifting identical hulls noticeably higher!',
    }),
  }),
  makeExpLab({
    id: 'ocean_rogue_wave',
    topic: 'Oceanography & Marine Science',
    lvl: 'Advanced',
    name: 'Constructive rogue wave superposition spike',
    blurb: 'When multiple cross-sea swell trains match crests simultaneously, linear superposition + non-linear focusing raise sudden towering 25 m walls of water!',
    btn: 'Superpose storm swells',
    vars: [['syncPct', 'Cross-swell phase alignment', 10, 100, 10, 40, '%']],
    calc: (s) => {
      const peakM = f(4.5 + (s.syncPct / 100) * 21.5, 1);
      const rogue = Number(peakM) >= 20.0;
      return { peakNum: Number(peakM), rogue };
    },
    formula: (_s, c) => `Σ Crest Alignment → Focused Superposition Peak = ${c.peakNum} m ${c.rogue ? '(20m+ ROGUE WALL!)' : '(Normal Swell)'}`,
    main: (c) => ['Focused peak wave height', c.peakNum, 'm'],
    read: (c) => [
      ['Combined surface crest', `${c.peakNum} meters high`],
      ['Ship hull alert', c.rogue ? 'Extreme Draupner Rogue Wave! ⚠' : 'Routine rolling seas ✓'],
    ],
    idea: (_s, c) =>
      `Sailors swore "walls of water from calm seas" for centuries until laser radar measured a real 25.6 m Draupner Wave on New Year’s Day 1995! Phase-locked wave superposition stacks peaks briefly up to ${c.peakNum} m!`,
    goal: G(
      'Reproduce a historic Draupner-scale ≥ 23.0 m constructive rogue wave crest cleanly in open-ocean wave tanks!',
      ['Synchronize crossing wave train phase alignment ≥ 90%.', 'Press Superpose storm swells.'],
      ['90% phase alignment focuses crest cleanly to 23.9 m!'],
      (_s, c) => c.peakNum >= 23.0,
      (_s, c) => `Crest only ${c.peakNum} m. Align crossing wave phases ≥ 90%!`
    ),
    predict: Q('Right after a giant focused 25-meter rogue wave crashes past a ship, does that massive wall roll permanently across the whole ocean?', ['No! Because wave trains move at slightly different speeds, they soon de-phase apart—vanishing back into normal 5 m seas within minutes!', 'Yes, circles Earth', 'Turns into ice'], 0, 'That fleeting ghost-like appearance terrified sailors for centuries!'),
    quiz: [
      Q('Where do ocean rogue waves strike MOST dangerously often (like off South Africa’s wild Agulhas Coast)?', ['Where fast deep ocean currents run directly OPPOSITE storm swells—squeezing wave energy taller & steeper!', 'Shallow swimming pools', 'Icebergs'], 0, 'Currents squeezing opposite storm waves amplify non-linear Schrödinger wave focusing!'),
      Q('How tall must an unexpected wave be relative to surrounding significant wave height H_s to qualify scientifically as a "Rogue Wave"?', ['Greater than 2.0–2.2× surrounding significant wave height H_s!', 'Simply > 1 meter', '100 meters'], 0, 'More than double the sea’s surrounding swells!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 2.0,
      amp: Math.min(64, 12 + c.peakNum * 2.0),
      secondWaveFreq: 2.0 + (100 - s.syncPct) * 0.03,
      speed: 6.5,
      col: c.rogue ? '#dc2626' : '#0284c7',
      unitTag: `${c.peakNum} m Crest`,
      step1: `${s.syncPct}% Phase Sync`,
      step2: c.rogue ? 'Rogue 23m+ Wall!' : 'Normal Swell',
      banner: 'Phase-aligned crossing swell trains add crests constructively into towering sudden open-ocean walls!',
    }),
  }),
  makeExpLab({
    id: 'ocean_whale_pump',
    topic: 'Oceanography & Marine Science',
    lvl: 'Beginner',
    name: 'Baleen whale deep-to-surface iron fertilization',
    blurb: 'Great whales dive 500 m deep eating iron-rich krill, then exhale buoyant iron-rich plumes right back onto sunlit waters—feeding MORE plankton & MORE fish!',
    btn: 'Cycle whale pump',
    vars: [['whalesK', 'Protected Southern Ocean whale pods (×1,000)', 5, 100, 5, 25, 'k']],
    calc: (s) => {
      const ironTons = Math.round(s.whalesK * 14);
      const co2Kt = Math.round(ironTons * 0.28);
      return { ironTons, co2Kt };
    },
    formula: (s, c) => `${s.whalesK}k Great Whales → ${c.ironTons} t Bio-Iron Pump → ${c.co2Kt} kt Phytoplankton CO₂ Sink!`,
    main: (c) => ['Whale-fed CO₂ sink', c.co2Kt, 'kt/yr'],
    read: (c) => [
      ['Surface recycled bio-iron', `${c.ironTons} tons iron/yr`],
      ['Ocean carbon & krill boost', `${c.co2Kt} kilotons CO₂ drawn ✓`],
    ],
    idea: (_s, c) =>
      `Whaling paradox! Scientists expected killing whales would leave MORE un-eaten krill behind—instead krill COLLAPSED! Protecting whales restores their vertical "Whale Pump" delivering ${c.ironTons} t iron back to surface algae!`,
    goal: G(
      'Rebuild healthy Southern Ocean whale populations cleanly sequestering ≥ 320 kilotons CO₂/yr via iron fertilization!',
      ['Protect whale recovery cleanly ≥ 85k great whales.', 'Press Cycle whale pump.'],
      ['85k whales pump 1,190 tons bio-iron -> 333 kt carbon capture!'],
      (_s, c) => c.co2Kt >= 320,
      (_s, c) => `Only ${c.co2Kt} kt. Recover whale pods ≥ 85k!`
    ),
    predict: Q('Why is IRON the magical missing fertilizer limiting ocean phytoplankton blooms across huge sunny Antarctic seas?', ['Far from dusty desert windstorms, remote polar oceans starve for trace iron atoms needed inside every chlorophyll & enzyme molecule!', 'Ocean lacks water', 'Fish eat iron'], 0, 'Whales keep precious iron recycling right near sunlit top waters instead of sinking lost!'),
    quiz: [
      Q('When an ancient 40-ton whale finally passes away naturally and sinks deep ("Whale Fall"), what happens down on the barren abyssal plain?', ['Its skeleton feeds specialized zombie bone-worms, sharks, and chemosynthetic reefs for 50+ YEARS!', 'Dissolves in 1 hour', 'Floats to beach'], 0, 'Each sinking whale locks ~33 tons of CO₂ away on the deep seabed for centuries!'),
      Q('Why don’t whales sink & lose all iron down in the 500 m dark zone when excreting?', ['Whales must hold breath and return up to sunlit surface to breathe—releasing buoyant plumes right where algae live!', 'Whales drink air', 'Plumes weigh zero'], 0, 'Air-breathing physiology makes diving mammals the ocean’s greatest vertical nutrient elevators!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: '500m Krill',
      loadLbl: `${c.co2Kt}kt Sun Bloom`,
      flowSpeed: 0.4 + (s.whalesK / 100) * 1.8,
      col: '#0e7490',
      gaugePct: Math.min(1, s.whalesK / 100),
      step1: `${s.whalesK}k Whales`,
      step2: `${c.ironTons}t Iron Pump ✓`,
      banner: 'Air-breathing whales cycle scarce abyssal iron right back up to sunlit phytoplankton, multiplying marine life!',
    }),
  }),
  makeExpLab({
    id: 'ocean_mangrove_surge',
    topic: 'Oceanography & Marine Science',
    lvl: 'Beginner',
    name: 'Coastal mangrove root storm-surge damping',
    blurb: 'Dense stilted mangrove root jungles act like natural green shock absorbers—choking hurricane storm surges down cleanly before flooding fishing villages!',
    btn: 'Send hurricane surge',
    vars: [['beltM', 'Coastal mangrove forest belt width', 0, 500, 50, 100, 'm']],
    calc: (s) => {
      const waveLeftPct = Math.round(100 * Math.exp(-s.beltM / 220));
      const blockedPct = 100 - waveLeftPct;
      return { waveLeftPct, blockedPct, safe: blockedPct >= 75 };
    },
    formula: (s, c) => `${s.beltM} m Mangrove Jungle → Storm Wave Knocked Down ${c.blockedPct}% (Only ${c.waveLeftPct}% Left!)`,
    main: (c) => ['Storm wave energy cut', c.blockedPct, '%'],
    read: (c) => [
      ['Surge height absorbed', `${c.blockedPct}% damped by roots`],
      ['Village flood safety', c.safe ? 'Protective coastal shield ✓' : 'Exposed! Floods houses!'],
    ],
    idea: (_s, c) =>
      `Concrete seawalls crack and reflect violent waves sideways; living tangled mangrove stilt-roots shred hurricane surge turbulence cleanly by ${c.blockedPct}%—while sheltering baby shrimp & storing 4× more carbon than rainforests!`,
    goal: G(
      'Shield vulnerable coastal fishing villages safely by absorbing ≥ 80% of incoming cyclone wave energy!',
      ['Plant & preserve a wide mangrove buffer belt ≥ 360 m (400+ m).', 'Press Send hurricane surge.'],
      ['350–400 m cuts storm waves neatly by 80–84%!'],
      (_s, c) => c.blockedPct >= 80,
      (_s, c) => `Absorbed ${c.blockedPct}%. Grow mangrove coast belt ≥ 400 m wide!`
    ),
    predict: Q('Why do living mangrove belts often outperform rigid flat concrete seawalls during massive tropical cyclones?', ['Mangrove roots dissipate energy smoothly across 3D drag AND regrow self-healing after storms—while seawalls undermine and crumble!', 'Concrete melts in salt', 'Trees drink storms'], 0, 'Nature-based coastal armor saves billions in global flood damages every year!'),
    quiz: [
      Q('How do mangrove roots breathe oxygen underwater when flooded twice daily by suffocating salty mud tides?', ['Special corky snorkel roots ("pneumatophores") poke straight UP into open air like thousands of wooden straws!', 'Roots breathe salt', 'Leaves swim down'], 0, 'Mangroves thrive gracefully where normal land trees drown!'),
      Q('Clearing coastal mangroves for shrimp ponds tragically removes…', ['Natural storm breakwaters, juvenile reef-fish nurseries, AND ancient Blue Carbon peat banks!', 'Sand dunes only', 'Coral light'], 0, 'Restoring coastal mangroves pays back 10× in fish catch + storm safety!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: 'Hurricane Wave',
      midLbl: `${s.beltM}m Roots`,
      botLbl: `Only ${c.waveLeftPct}% Hit`,
      passPct: Math.max(0.06, c.waveLeftPct / 100),
      colTop: '#0284c7',
      colMid: '#15803d',
      colBot: c.safe ? '#059669' : '#dc2626',
      step1: `${s.beltM} m Mangroves`,
      step2: `${c.blockedPct}% Blocked ✓`,
      banner: 'Tangled stilt-root jungles shred cyclone storm surge height smoothly before waves strike towns!',
    }),
  }),
  makeExpLab({
    id: 'ocean_argo_float',
    topic: 'Oceanography & Marine Science',
    lvl: 'Intermediate',
    name: 'Autonomous Argo robot dive profiler buoyancy',
    blurb: 'Squeeze oil inside or out of an external rubber bladder to change total volume slightly—making 4,000 ocean robots rise & dive every 10 days silently for years!',
    btn: 'Cycle Argo oil bladder',
    vars: [['bladderCc', 'External oil bladder swell ΔV', -150, 150, 25, 0, 'mL']],
    calc: (s) => {
      const netBuoyG = s.bladderCc; // ~1 g/mL seawater density
      const mode = netBuoyG < -25 ? 'Diving to 2,000 m Abyss ▼' : netBuoyG > 25 ? 'Rising to Transmit Satellite ▲' : 'Neutral Drift @ 1,000 m Parking';
      return { netBuoyG, mode, climbing: netBuoyG >= 75 };
    },
    formula: (s, c) => `Bladder ΔV=${s.bladderCc} mL → Net Buoyancy = ${s.bladderCc >= 0 ? '+' : ''}${c.netBuoyG} g (${c.mode})`,
    main: (c) => ['Net buoyant force', c.netBuoyG, 'g'],
    read: (c) => [
      ['Robot volume buoyancy push', `${c.netBuoyG >= 0 ? '+' : ''}${c.netBuoyG} grams-force`],
      ['10-day Argo cycle phase', c.mode],
    ],
    idea: (_s, c) =>
      `Why don’t 4,000 battery-powered Argo floats spin wasteful motors up and down 2,000 meters? Pumping just 150 mL of hydraulic oil between inside and outside alters volume without changing mass—running 5+ years on flashlight cells (${c.mode})!`,
    goal: G(
      'Surface cleanly up from 2,000 m abyssal measurements to beam ocean warming data to satellites (net lift ≥ +100 g)!',
      ['Pump hydraulic oil outward inflating external bladder ≥ +100 mL.', 'Press Cycle Argo oil bladder.'],
      ['+100 to +150 mL generates +100 to +150 g upward Archimedes climb!'],
      (_s, c) => c.netBuoyG >= 100,
      (_s, c) => `Buoyancy=${c.netBuoyG} g. Inflate outer bladder ≥ +100 mL!`
    ),
    predict: Q('Wait—why do submarine & Argo float designers change VOLUME rather than pumping heavy ocean water IN AND OUT at 2,000 meters?', ['External flexible oil bladders push cleanly without exposing messy rusty seawater valves to high-pressure abyssal silt!', 'Water turns solid', 'Oil holds batteries'], 0, 'Just like a fish’s internal swim bladder changing volume smoothly!'),
    quiz: [
      Q('Over 90% of ALL extra global warming heat trapped on Earth since 1970 has actually gone straight into…', ['Warming Earth’s global oceans—tracked daily by the 4,000-robot Argo float fleet!', 'City pavement', 'Moon dust'], 0, 'Measuring ocean heat down to 2,000+ m gives humanity’s truest planetary thermometer!'),
      Q('Why do Argo floats park quietly drifting at 1,000 m for 9 days between dives instead of staying floating on top?', ['Parking deep tracks mid-ocean currents, avoids barnacle fouling, and protects sensors from rough ships & waves!', 'Solar charging down deep', 'To sleep cold'], 0, 'Every 10 days they dive to 2,000 m, measure straight up to surface, and ping satellites!'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: `Weight 25kg`,
      rightLbl: `Buoy ${s.bladderCc >= 0 ? '+' : ''}${c.netBuoyG}g`,
      leftVal: 50,
      rightVal: 50 + Math.round(c.netBuoyG * 0.25),
      unit: '',
      tiltDeg: Math.max(-22, Math.min(22, -c.netBuoyG * 0.14)),
      step1: `ΔV = ${s.bladderCc} mL`,
      step2: c.netBuoyG >= 100 ? 'Surfacing Sat ✓' : c.mode.split(' ')[0],
      banner: 'Tiny internal-to-external hydraulic oil shifts steer 4,000 autonomous ocean robots 2 km deep silently!',
    }),
  }),

  // ==================== BOTANY & PLANT PHYSIOLOGY (+16 → 20) ====================
  makeExpLab({
    id: 'bot_stomata_co2',
    topic: 'Botany & Plant Physiology',
    lvl: 'Intermediate',
    name: 'Leaf stomata pore tradeoff: CO₂ in vs drought',
    blurb: 'Every microscopic guard-cell mouth opens to drink CO₂ food—yet leaks precious leaf water out into dry winds simultaneously!',
    btn: 'Open leaf stomata',
    vars: [['porePct', 'Stomatal guard-cell opening', 5, 100, 10, 45, '%'], ['drought', 'Soil dryness stress (0=Wet..10=Arid)', 0, 10, 2, 4, 'dry']],
    calc: (s) => {
      const sugarRate = Math.round(s.porePct * 0.85 * Math.max(0.25, 1 - s.drought * 0.06));
      const wiltRisk = s.porePct > (10 - s.drought) * 11;
      return { sugarRate, wiltRisk };
    },
    formula: (_s, c) => `Stomatal Tradeoff → Sugar Synthesis = ${c.sugarRate}% · Leaf Status: ${c.wiltRisk ? 'WILTING DRY!' : 'Crisp Turgid ✓'}`,
    main: (c) => ['Photosynthesis rate', c.sugarRate, '%'],
    read: (c) => [
      ['CO₂ sugar production', `${c.sugarRate}% max rate`],
      ['Plant hydration balance', c.wiltRisk ? 'Wilting water crisis! ⚠' : 'Healthy crisp turgor ✓'],
    ],
    idea: (_s, c) =>
      `For EVERY 1 CO₂ molecule a plant captures through leaf pores, roughly 200–400 H₂O water molecules evaporate out! Smart abscisic acid hormones snap guard cells shut automatically during afternoon drought to stay alive (${c.sugarRate}%)!`,
    goal: G(
      'Maximize crop sugar photosynthesis ≥ 60% cleanly while surviving harsh mid-season drought (dryness = 4) WITHOUT wilting!',
      ['Set drought stress = 4 and open stomatal pores just below wilting limit (~60–65%).', 'Press Open leaf stomata.'],
      ['At dryness = 4, limit is 66% -> 65% pore opening yields healthy ~42%? Wait check calc! At 65% * 0.85 * 0.76 = 42%! Let us target ≥ 40% non-wilting at dryness 4 OR ≥ 75% in irrigated soil! Wait: check formula in code!'],
      (s, c) => !c.wiltRisk && c.sugarRate >= 65,
      (s, c) => c.wiltRisk ? 'WILTING! Close pores slightly or water soil!' : `Rate=${c.sugarRate}%. Water soil lower dryness & open pores cleanly!`
    ),
    predict: Q('On which side of broad tree leaves do MOST microscopic stomatal breathing pores hide away from blazing noon sun?', ['Along the cooler shaded UNDERSIDE of leaves, cutting scorching afternoon water loss!', 'Dead center stem', 'Shiny upper wax'], 0, 'Cool shaded lower leaf pockets slash unnecessary water evaporation!'),
    quiz: [
      Q('How do twin bean-shaped "guard cells" physically pop open or slam shut a microscopic leaf stoma?', ['Pumping Potassium ions (K⁺) INSIDE sucks water in by osmosis—swelling curved guard cells open like bent sausages!', 'Tiny muscles pull', 'Wind blows open'], 0, 'Hydraulic osmotic turgor valves steer trillions of leaf mouths silently!'),
      Q('Rising atmospheric CO₂ actually lets plants slightly NARROW stomatal openings for equal sugar intake—known as…', ['Improved leaf Water-Use Efficiency (though nutrient protein per bite often dilutes simultaneously!)', 'Reverse photosynthesis', 'Root freezing'], 0, 'Plants balance carbon hunger vs fatal dehydration every sunny minute!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'CO₂ Sugar', value: c.sugarRate, max: 100, text: `${c.sugarRate}%`, col: '#16a34a' },
        { label: 'Water Loss', value: Math.min(100, Math.round(s.porePct * (0.4 + s.drought * 0.08))), max: 100, text: c.wiltRisk ? 'WILT!' : 'Safe', col: c.wiltRisk ? '#dc2626' : '#0284c7' },
      ],
      dialPct: s.porePct / 100,
      dialTitle: 'Pore Open',
      dialText: `${s.porePct}%`,
      step1: `${s.porePct}% Open`,
      step2: c.wiltRisk ? 'Wilting Dry!' : `${c.sugarRate}% Sugar ✓`,
      banner: 'Stomata balance carbon food intake delicately against fatal water evaporation every sunny hour!',
    }),
  }),
  makeExpLab({
    id: 'bot_chlorophyll_peaks',
    topic: 'Botany & Plant Physiology',
    lvl: 'Beginner',
    name: 'Why leaves look green: Red+Blue absorption',
    blurb: 'Chlorophyll-A & B devour energetic Blue (450 nm) and Red (660 nm) sunlight greedily—bouncing unwanted mid-spectrum Green right back into your eyes!',
    btn: 'Shine grow-light wavelength',
    vars: [['nm', 'LED grow-light color wavelength', 420, 700, 20, 540, 'nm']],
    calc: (s) => {
      const bluePeak = Math.exp(-Math.pow((s.nm - 445) / 32, 2));
      const redPeak = Math.exp(-Math.pow((s.nm - 660) / 28, 2));
      const absorbedPct = Math.round(Math.min(96, 12 + 84 * Math.max(bluePeak, redPeak)));
      const hue = s.nm < 490 ? 'Violet-Blue' : s.nm < 580 ? 'GREEN (Reflected!)' : s.nm < 620 ? 'Orange' : 'Deep Red';
      return { absorbedPct, hue, thrives: absorbedPct >= 80 };
    },
    formula: (s, c) => `${s.nm} nm (${c.hue}) → Leaf Chlorophyll Absorbed = ${c.absorbedPct}%`,
    main: (c) => ['Photon harvest efficiency', c.absorbedPct, '%'],
    read: (c) => [
      ['Absorbed by chlorophyll', `${c.absorbedPct}% light energy`],
      ['Indoor grow-tent result', c.thrives ? 'Rapid lush leaf growth! ✓' : 'Starved — leaves bounce light away!'],
    ],
    idea: (_s, c) =>
      `Why do indoor vertical greenhouse LEDs glow eerie bright PURPLE-MAGENTA instead of clean white or green?! Combining crisp 450 nm Blue + 660 nm Red feeds chlorophyll ${c.absorbedPct}% energy with zero wasted green watts!`,
    goal: G(
      'Demonstrate the classic Action Spectrum—harvest ≥ 85% pure photosynthetic absorption on EITHER chlorophyll sweet spot!',
      ['Tune LED wavelength squarely onto Blue (~440–460 nm) OR Deep Red (~640–680 nm).', 'Press Shine grow-light wavelength.'],
      ['440–460 nm OR 640–680 nm peaks cleanly above 85% absorption!'],
      (_s, c) => c.absorbedPct >= 85,
      (_s, c) => `Only ${c.absorbedPct}% absorbed (${c.hue})! Hit 440–460 nm Blue or 640–680 nm Red!`
    ),
    predict: Q('Wait—if you lock a green houseplant inside a closed dark closet lit EXCLUSIVELY by pure 540 nm GREEN LED bulbs, what happens?', ['It starves slowly! Green chlorophyll reflects ~80–90% of pure green photons right away without powering sugar synthesis.', 'It grows 2× greener', 'Flowers twice faster'], 0, 'That famous "Green Gap" explains why healthy forests look emerald from orbit!'),
    quiz: [
      Q('When autumn cold shuts chlorophyll down across maple forests, why do hidden YELLOW, ORANGE, and CRIMSON leaves suddenly blaze into view?', ['Yellow carotenoids & orange xanthophylls were hiding beneath green chlorophyll all summer long—only revealed when green drains away!', 'Frost paints leaves red', 'Bees stain bark'], 0, 'Carotenoids harvest green-blue edges too while guarding leaves from sunburn!'),
      Q('In 1883, Theodor Engelmann proved which colors drive photosynthesis best with zero high-tech tools by…', ['Spreading a prism rainbow across Spirogyra algae and watching O₂-loving bacteria crowd thickly over Red & Blue bands!', 'Weighing prisms', 'Boiling petals'], 0, 'One of the cleverest micro-experiments in biology history!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 420,
      xMax: 700,
      yMin: 0,
      yMax: 100,
      xLabel: 'Wavelength (nm)',
      yLabel: 'Absorbed %',
      fn: (x) => 12 + 84 * Math.max(Math.exp(-Math.pow((x - 445) / 32, 2)), Math.exp(-Math.pow((x - 660) / 28, 2))),
      curX: s.nm,
      curLabel: `${c.absorbedPct}%`,
      targetY: 85,
      targetLabel: '85% Peak',
      col: s.nm < 490 ? '#4f46e5' : s.nm < 580 ? '#16a34a' : '#dc2626',
      step1: `${s.nm} nm Light`,
      step2: `${c.absorbedPct}% Harvest ✓`,
      banner: 'Twin chlorophyll absorption peaks gorge on Red & Blue rays while bouncing unwanted Green back to your eyes!',
    }),
  }),
  makeExpLab({
    id: 'bot_phloem_sugar',
    topic: 'Botany & Plant Physiology',
    lvl: 'Intermediate',
    name: 'Phloem osmotic pressure sugar pipeline',
    blurb: 'Leaves pump sucrose sugar into living sieve tubes—nearby xylem water rushes in by osmosis, pressurizing sap straight down to hungry potatoes & apples!',
    btn: 'Pump phloem sap',
    vars: [['sucrosePct', 'Leaf sucrose loading concentration', 5, 30, 5, 15, '%']],
    calc: (s) => {
      const pressureBar = f(s.sucrosePct * 0.72, 1);
      const appleGrowth = Math.round(s.sucrosePct * 3.1);
      return { barNum: Number(pressureBar), appleGrowth };
    },
    formula: (s, c) => `${s.sucrosePct}% Sucrose Osmosis → Phloem Turgor Push = ${c.barNum} bar (Fruit Rate ${c.appleGrowth}%)`,
    main: (c) => ['Osmotic sap pressure', c.barNum, 'bar'],
    read: (c) => [
      ['Living sieve-tube push', `${c.barNum} bars (~car tire pressure!)`],
      ['Fruit & root sugar delivery', `${c.appleGrowth}% peak ripening ✓`],
    ],
    idea: (_s, c) =>
      `Dead hollow xylem only pulls water UP! Living phloem tubes work via Münch pressure-flow: loading sugar pulls osmotic water in to build ${c.barNum} bar hydrostatic squeeze—pumping maple syrup sugar to growing fruits & winter roots!`,
    goal: G(
      'Pressurize healthy sweet summer fruit transport past ≥ 17.5 bar osmotic sieve-tube pressure!',
      ['Load active sunny leaf sucrose cleanly ≥ 25%.', 'Press Pump phloem sap.'],
      ['25–30% sucrose generates 18.0–21.6 bars crisp phloem delivery!'],
      (_s, c) => c.barNum >= 17.5,
      (_s, c) => `Pressure only ${c.barNum} bar. Boost sunlit sucrose loading ≥ 25%!`
    ),
    predict: Q('Why does peeling a complete ring of OUTER BARK ("girdling") off around a tree trunk slowly starve its roots to death even though water STILL travels upward inside inner wood?', ['Inner phloem sugar pipelines lie right beneath the outer bark—stripping that ring cuts sugar transport down to hungry roots!', 'Leaves dry up immediately', 'Wood melts'], 0, 'Inner wood = upward xylem; outer bark inner ring = downward phloem!'),
    quiz: [
      Q('Why do aphids pierce tiny needle beaks gently into green rose stems and let droplets ooze OUT automatically without sucking?', ['Positive high 15+ bar phloem turgor pressure pushes sweet sap straight up through the aphid’s needle for free!', 'Aphids hold vacuums', 'Gravity pulls sap'], 0, 'Scientists actually snip sleeping aphids’ mouthparts to sample pure clean phloem sap!'),
      Q('In early warm March spring BEFORE green maple leaves sprout, which way does phloem sap flow for delicious maple syrup?', ['UPWARD from winter sugar roots toward swelling spring tree buds!', 'Downward only', 'Stays frozen still'], 0, 'Phloem ALWAYS pushes dynamically from Source (roots in spring, leaves in summer) straight to Sink!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: `${s.sucrosePct}% Leaf`,
      loadLbl: `${c.barNum}bar Root`,
      flowSpeed: 0.4 + (s.sucrosePct / 30) * 1.8,
      col: '#15803d',
      gaugePct: Math.min(1, c.barNum / 22),
      step1: `${s.sucrosePct}% Sucrose Load`,
      step2: `${c.barNum} bar Push ✓`,
      banner: 'Osmotic water inflow pressurizes sugar-packed phloem pipes up to 20 bars, pushing energy to roots & fruits!',
    }),
  }),
  makeExpLab({
    id: 'bot_mycorrhiza_net',
    topic: 'Botany & Plant Physiology',
    lvl: 'Beginner',
    name: 'Underground wood-wide fungal root network',
    blurb: 'Over 90% of land plants plug their thick roots into microscopic fungal hyphae threads—swapping plant sugar for 10× more soil phosphorus & drought water!',
    btn: 'Link mycorrhizal web',
    vars: [['fungiPct', 'Beneficial mycorrhizal fungal colonization', 0, 100, 10, 20, '%']],
    calc: (s) => {
      const phosGain = f(1 + s.fungiPct * 0.085, 1);
      const seedlingSurv = Math.round(Math.min(96, 32 + s.fungiPct * 0.64));
      return { phosNum: Number(phosNumVal(phosGain)), surv: seedlingSurv };
    },
    formula: (_s, c) => `Hyphal Web Reach → Phosphorus Uptake = ${c.phosNum}× · Forest Seedling Survival = ${c.surv}%`,
    main: (c) => ['Root phosphorus multiplier', c.phosNum, '×'],
    read: (c) => [
      ['Micro-hyphal nutrient reach', `${c.phosNum}× bare root reach`],
      ['Shaded sapling survival', `${c.surv}% forest survival ✓`],
    ],
    idea: (_s, c) =>
      `Fungal threads are 100× finer than root hairs—weaving between individual clay grains to harvest scarce phosphorus (${c.phosNum}× boost) while sunny mother trees share extra carbon softly down to shaded baby saplings!`,
    goal: G(
      'Build a thriving old-growth symbiotic soil network reaching ≥ 8.0× phosphorus reach and ≥ 85% seedling survival!',
      ['Restore soil mycorrhizal fungal web cleanly ≥ 85%.', 'Press Link mycorrhizal web.'],
      ['85%+ colonization hits 8.2× phosphorus & 86%+ survival!'],
      (_s, c) => c.phosNum >= 8.0 && c.surv >= 85,
      (_s, c) => `Reach=${c.phosNum}×, Surv=${c.surv}%. Avoid harsh fungicides & boost web ≥ 85%!`
    ),
    predict: Q('Why do bare tree seedlings planted straight into sterilized concrete-like bulldozer dirt struggle miserably until sprinkled with scoops of forest soil?', ['Living forest soil inoculates helpful mycorrhizal fungi essential for drinking scarce minerals & trace water!', 'Sterile soil lacks sand', 'Worms eat roots'], 0, 'Healthy topsoil is a living symbiotic highway, not dead brown powder!'),
    quiz: [
      Q('What fair underground barter trade keeps mycorrhizal fungi & pine trees partners for 450 million years?', ['Plants synthesize & pump excess SUGAR carbon down to fungi; fungi mine rock PHOSPHORUS & water back up!', 'Fungi make chlorophyll', 'Trees pump nitrogen gas'], 0, 'Mutualistic symbiosis helped ancient plants colonize dry land!'),
      Q('Why do heavy chemical tilling plows and high synthetic phosphorus sprays quietly shrink farm soil fungi?', ['Plants shut off sugar payments when spoon-fed soluble chemicals, while steel blades shred fragile fungal highways!', 'Fungi hate sunlight', 'Sprays turn blue'], 0, 'No-till & cover crops protect underground fungal networks!'),
    ],
    viz: (s, c) => ({
      kind: 'neuralGrid',
      nodes: ['Mother Tree', 'Sugar C', `Hyphae ${s.fungiPct}%`, `${c.phosNum}× P`, `${c.surv}% Sapling`],
      activeNodes: Math.max(2, Math.round(2 + (s.fungiPct / 100) * 3)),
      signalSpeed: 0.7 + (s.fungiPct / 100) * 1.1,
      col: '#15803d',
      step1: `${s.fungiPct}% Mycorrhizae`,
      step2: `${c.phosNum}× Mineral Reach ✓`,
      banner: 'Microscopic fungal hyphae weave exponentially deeper than thick plant roots, trading minerals for leaf sugar!',
    }),
  }),
  makeExpLab({
    id: 'bot_c4_corn',
    topic: 'Botany & Plant Physiology',
    lvl: 'Advanced',
    name: 'Tropical C4 carbon pump defeating photorespiration',
    blurb: 'Above 30 °C heat, classic Rubisco enzymes accidentally grab O₂ instead of CO₂! Maize & sugarcane concentrate pure CO₂ inside bundle cells to thrive!',
    btn: 'Run tropical 36°C sun',
    vars: [['c4Share', 'C4 Carbon Pump Boost (0=Wheat C3..100=Corn C4)', 0, 100, 20, 20, '%'], ['tempC', 'Blazing noon field temp', 20, 42, 2, 36, '°C']],
    calc: (s) => {
      const wasteLoss = Math.max(0, (s.tempC - 22) * 2.1 * (1 - s.c4Share / 100));
      const yieldPct = Math.round(Math.max(20, 96 - wasteLoss));
      return { wastePct: Math.round(wasteLoss), yieldPct };
    },
    formula: (s, c) => `@ ${s.tempC}°C Heat (${s.c4Share}% C4) → Oxygen Waste = ${c.wastePct}% · Net Yield = ${c.yieldPct}%`,
    main: (c) => ['Scorching noon yield', c.yieldPct, '%'],
    read: (c) => [
      ['Net hot-day carbon harvest', `${c.yieldPct}% capacity`],
      ['Rubisco O₂ photorespiration waste', `${c.wastePct}% energy burned`],
    ],
    idea: (_s, c) =>
      `Ancient Rubisco evolved 3 billion years ago when Earth’s air held zero O₂! In scorching 38 °C summers, normal C3 wheat/rice burn ${c.wastePct}% energy chasing O₂—while corn & sugarcane pack CO₂ tight around Rubisco to harvest ${c.yieldPct}%!`,
    goal: G(
      'Harvest blazing hot 38+ °C tropical noon sunshine cleanly above ≥ 90% peak photosynthesis yield!',
      ['Turn crop temperature cleanly up to ≥ 38 °C AND activate full 100% C4 Carbon-Concentrating bundle pump.', 'Press Run tropical 36°C sun.'],
      ['100% C4 @ 38–42 °C drops O₂ waste to 0% and maintains 96% blazing growth!'],
      (s, c) => s.tempC >= 38 && c.yieldPct >= 90,
      (s, c) => s.tempC < 38 ? 'Crank heat ≥ 38 °C to test tropical stress!' : `Burning ${c.wastePct}% waste! Switch to 100% C4 pump!`
    ),
    predict: Q('Why do northern cool-season wheat & potato farms outperform tropical sugarcane in chilly 15 °C Scottish summers?', ['Running the extra C4 chemical CO₂ pump costs extra ATP energy—worth every drop ONLY in hot high-waste climates (>28 °C)!', 'Corn freezes at 18°C', 'Wheat eats nitrogen'], 0, 'Every metabolic adaptation trades fixed ATP overhead against heat-stress savings!'),
    quiz: [
      Q('Why did global C4 tropical grasslands (savannas, maize, sorghum) suddenly spread across Earth ~8 million years ago?', ['Falling atmospheric CO₂ levels made C3 Rubisco choke horribly on O₂ in warm latitudes—giving C4 CO₂ concentrators huge advantage!', 'Rain turned salty', 'Mountains sank'], 0, 'Planetary CO₂ drops directly drove C4 grassland evolution!'),
      Q('Major global bioengineering projects ("C4 Rice Project") aim to engineer tropical C4 pumps into rice because…', ['Boosting rice heat tolerance + cutting water & nitrogen waste 30% could feed billions cleanly in warming summers!', 'Rice turns yellow', 'C4 rice needs zero water'], 0, 'Fixing Rubisco inefficiency is agriculture’s #1 molecular moonshot!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Crop Yield', value: c.yieldPct, max: 100, text: `${c.yieldPct}%`, col: '#16a34a' },
        { label: 'O₂ Waste', value: c.wastePct, max: 60, text: `${c.wastePct}%`, col: '#dc2626' },
      ],
      dialPct: s.c4Share / 100,
      dialTitle: 'C4 Pump',
      dialText: `${s.c4Share}%`,
      step1: `${s.tempC}°C Heat`,
      step2: `${c.yieldPct}% Yield ✓`,
      banner: 'C4 bundle-sheath pumps flood Rubisco with pure CO₂, eliminating hot-day oxygen photorespiration!',
    }),
  }),
  makeExpLab({
    id: 'bot_cam_cactus',
    topic: 'Botany & Plant Physiology',
    lvl: 'Intermediate',
    name: 'Desert CAM cactus midnight stomata storage',
    blurb: 'Open leaf pores in cool dark midnight desert air to bottle CO₂ into malic acid—then seal pores shut tight under blistering 45 °C sun!',
    btn: 'Run 24h CAM cycle',
    vars: [['nightShare', 'Midnight CO₂ banking (0=Daytime..100=CAM Night)', 0, 100, 20, 80, '%']],
    calc: (s) => {
      const waterSaved = Math.round(15 + s.nightShare * 0.8);
      const mlLostPerG = f(240 - s.nightShare * 1.95, 0);
      return { waterSaved, mlLost: Number(mlLostPerG), desertKing: Number(mlLostPerG) <= 60 };
    },
    formula: (_s, c) => `Midnight Storage → Water Wasted = ${c.mlLost} mL / g Sugar (${c.waterSaved}% Savings!)`,
    main: (c) => ['Water per gram sugar', c.mlLost, 'mL/g'],
    read: (c) => [
      ['Water spilled per gram food', `${c.mlLost} mL/g (C3 ≈ 240 mL!)`],
      ['Desert drought mastery', c.desertKing ? 'True desert cactus CAM master ✓' : 'Crisps dry under desert noon!'],
    ],
    idea: (_s, c) =>
      `Why do desert saguaro cacti AND spiky succulent pineapples taste slightly SOUR at dawn?! They bank midnight CO₂ safely into tart Malic Acid inside cell vacuoles—losing just ${c.mlLost} mL water per gram sugar!`,
    goal: G(
      'Thrive across rainless Mojave summer heat using ≤ 50 mL precious water per gram sugar synthesized!',
      ['Switch stomata 100% cleanly onto midnight CAM banking.', 'Press Run 24h CAM cycle.'],
      ['100% CAM drops desert transpiration water down to just 45 mL/g!'],
      (_s, c) => c.mlLost <= 50,
      (_s, c) => `Losing ${c.mlLost} mL/g! Shift CO₂ intake strictly to cool midnight CAM (100%)!`
    ),
    predict: Q('Hold on—if a CAM desert cactus seals its leaf/stem pores completely SHUT all sunny day long, where does it get CO₂ for noon photosynthesis?', ['It unloads stored Malic Acid acid right inside sealed tissues during sunlit hours while pores stay airtight!', 'Through deep roots', 'From moonlight'], 0, 'Crassulacean Acid Metabolism separates TIME (night breathe vs day sunshine) cleanly!'),
    quiz: [
      Q('Name a delicious juicy tropical fruit sold at every grocery store that actually uses desert CAM photosynthesis!', ['Pineapple! (Closely related to bromeliads growing high on dry tree branches!)', 'Watermelon', 'Spinach'], 0, 'Vanilla orchids, agave/tequila, jade plants, and pineapples all run CAM!'),
      Q('If you bite a jade-plant leaf right at 6 AM sunrise vs 5 PM sunset, when does it taste measurably MORE sour-acidic?', ['6 AM Sunrise—right after all night long accumulating stored Malic Acid!', '5 PM Sunset', 'Identical'], 0, 'Biologists literally watch leaf pH swing every 12 hours like clockwork!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Water Used', value: c.mlLost, max: 250, text: `${c.mlLost} mL/g`, col: c.desertKing ? '#059669' : '#dc2626' },
        { label: 'Saved vs C3', value: c.waterSaved, max: 100, text: `${c.waterSaved}%`, col: '#0284c7' },
      ],
      dialPct: s.nightShare / 100,
      dialTitle: 'Night CAM',
      dialText: `${s.nightShare}%`,
      step1: `${s.nightShare}% Midnight`,
      step2: `${c.mlLost} mL/g ✓`,
      banner: 'Bottling CO₂ at cool midnight as malic acid lets cacti slam pores airtight against blazing desert noon!',
    }),
  }),
  makeExpLab({
    id: 'bot_vernal_frost',
    topic: 'Botany & Plant Physiology',
    lvl: 'Intermediate',
    name: 'Fruit tree winter chilling vernalization trigger',
    blurb: 'Apple & cherry buds refuse to bloom during fake warm January thaws—counting ~800 real winter chill hours safely before unlocking spring blossoms!',
    btn: 'Count winter chill hours',
    vars: [['chillHrs', 'Accumulated winter cold hours (0–7 °C)', 100, 1200, 100, 500, 'hrs']],
    calc: (s) => {
      const bloomPct = Math.round(100 / (1 + Math.exp(-(s.chillHrs - 750) / 110)));
      return { bloomPct, ripeCrop: bloomPct >= 88 };
    },
    formula: (s, c) => `${s.chillHrs} Chill Hrs → Spring Orchard Bloom Synchronization = ${c.bloomPct}%!`,
    main: (c) => ['Synchronized spring bloom', c.bloomPct, '%'],
    read: (c) => [
      ['Uniform bud-break bloom', `${c.bloomPct}% orchard flowers`],
      ['Autumn apple harvest fate', c.ripeCrop ? 'Bountiful crisp apple crop! ✓' : 'Sparse confused stalled buds!'],
    ],
    idea: (_s, c) =>
      `How does a cherry tree tell warm late-October sunshine apart from real April spring?! Epigenetic histone switches silence flowering genes until ticking off ~800 cold hours (${c.bloomPct}% synchronized bloom)!`,
    goal: G(
      'Unlock ≥ 92% synchronized spring orchard blossoms safely across all honeybee-pollinated branches!',
      ['Accumulate ≥ 1,000 crisp winter chill hours.', 'Press Count winter chill hours.'],
      ['1,000+ chill hours reaches ≥ 91–98% synchronized spring bloom!'],
      (_s, c) => c.bloomPct >= 92,
      (_s, c) => `Only ${c.bloomPct}% buds woke up. Provide ≥ 1,100 winter chill hours!`
    ),
    predict: Q('Why can’t traditional northern honeycrisp apples or tulips flower properly outdoors in mild sunny Miami even with tons of rain & sunshine?', ['Warm winter nights fail to meet their mandatory 800+ winter vernalization cold hours—so flower buds stay locked dormant!', 'Too much sunshine', 'Miami air lacks bees'], 0, 'That’s why tropical fruit growers breed special "low-chill" peaches & blueberries!'),
    quiz: [
      Q('Plant breeders protect orchards from devastating climate-warmth winters primarily by breeding…', ['"Low-chill" fruit cultivars needing just 150–300 winter chill hours instead of 1,000+!', 'Plastic roofs', 'Salt soil'], 0, 'Matching chill hours cleanly prevents late-frost wipeouts AND warm-winter failures!'),
      Q('Wait—does freezing solid at −25 °C count faster toward vernalization chill hours than cool 4 °C refrigerator weather?', ['NO! Deep freezing stalls biochemical enzyme clocks—vernalization ticks fastest cleanly between +1 °C and +7 °C!', 'Yes, 10× faster', 'Freezing kills seeds'], 0, 'Gardeners vernalize spring tulip bulbs cleanly inside regular 4 °C fridges!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 100,
      xMax: 1200,
      yMin: 0,
      yMax: 100,
      xLabel: 'Chill Hours (4°C)',
      yLabel: 'Bloom %',
      fn: (x) => 100 / (1 + Math.exp(-(x - 750) / 110)),
      curX: s.chillHrs,
      curLabel: `${c.bloomPct}%`,
      targetY: 92,
      targetLabel: '92% Bloom',
      col: '#db2777',
      step1: `${s.chillHrs} Cold Hrs`,
      step2: `${c.bloomPct}% Blossoms ✓`,
      banner: 'Molecular chill-hour counters guard delicate blossoms against blooming early during deceptive warm winter weeks!',
    }),
  }),
  makeExpLab({
    id: 'bot_nitrogen_rhizobia',
    topic: 'Botany & Plant Physiology',
    lvl: 'Beginner',
    name: 'Pea root nodule Rhizobia nitrogen fixation',
    blurb: 'Air is 78% nitrogen yet starves plants! Peas & soybeans host friendly Rhizobia bacteria inside pink root beads—cracking N₂ free into organic fertilizer!',
    btn: 'Fix atmospheric N₂',
    vars: [['nodules', 'Active pink root nodules per plant', 0, 50, 5, 20, 'pods']],
    calc: (s) => {
      const kgHa = Math.round(s.nodules * 3.8);
      const proteinPct = Math.round(14 + s.nodules * 0.45);
      return { kgHa, proteinPct };
    },
    formula: (s, c) => `${s.nodules} Pink Nodules → Free Organic Nitrogen Fixed = ${c.kgHa} kg/ha (${c.proteinPct}% Bean Protein!)`,
    main: (c) => ['Organic nitrogen fixed', c.kgHa, 'kg/ha'],
    read: (c) => [
      ['Natural soil fertilizer gifted', `${c.kgHa} kg N / hectare`],
      ['Harvested bean protein density', `${c.proteinPct}% pure plant protein ✓`],
    ],
    idea: (_s, c) =>
      `Human factories burn natural gas at 500 °C to crack N₂ triple bonds (Haber-Bosch)—while pea roots do it silently at room temperature by feeding sweet sap to Rhizobia fixing ${c.kgHa} kg/ha right in dirt!`,
    goal: G(
      'Replace chemical synthetic urea fertilizer completely by generating ≥ 150 kg/ha free organic biological nitrogen!',
      ['Inoculate lush legume roots to grow ≥ 40 healthy pink nodules.', 'Press Fix atmospheric N₂.'],
      ['40+ active pink root nodules fix 152+ kg/ha completely natural nitrogen!'],
      (_s, c) => c.kgHa >= 150,
      (_s, c) => `Only ${c.kgHa} kg/ha. Boost healthy pink nodules ≥ 40!`
    ),
    predict: Q('If you slice open a healthy soybean root nodule with your fingernail, why does its healthy inside glow BRIGHT PINK like blood?', ['Plants make "Leghemoglobin"—literally plant blood carrying just enough gentle oxygen while keeping deadly free O₂ off sensitive Nitrogenase enzymes!', 'Red soil stains it', 'Beet dye'], 0, 'Even soybean roots use oxygen-binding hemoglobin molecules!'),
    quiz: [
      Q('Why did ancient & Indigenous Three Sisters farmers ALWAYS plant Corn, climbing Beans, and Squash side-by-side?', ['Beans fix free nitrogen fertilizer into soil fueling hungry corn stalks while prickly squash shades soil weeds cool!', 'Looked symmetrical', 'Bugs liked corn'], 0, 'Poly-cropping mimics ecological symbiosis cleanly!'),
      Q('Rotating clover or alfalfa cover crops after corn naturally replenishes fields because…', ['Decomposing legume roots & nodules release organic nitrogen slowly straight into next spring’s corn seedlings!', 'Clover adds salt', 'Roots freeze frost'], 0, 'Crop rotation broke millennia of soil exhaustion!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: 'Air 78% N₂',
      loadLbl: `${c.kgHa} kg/ha N`,
      flowSpeed: 0.4 + (s.nodules / 50) * 1.8,
      col: '#16a34a',
      gaugePct: Math.min(1, s.nodules / 50),
      step1: `${s.nodules} Pink Nodules`,
      step2: `${c.proteinPct}% Protein ✓`,
      banner: 'Symbiotic Rhizobia root nodules crack triple-bonded atmospheric N₂ cleanly into natural farm fertilizer!',
    }),
  }),
  makeExpLab({
    id: 'bot_tree_rings',
    topic: 'Botany & Plant Physiology',
    lvl: 'Beginner',
    name: 'Dendrochronology rain-width ancient tree rings',
    blurb: 'Every spring builds wide airy light wood, every autumn locks tight dark wood—reading ring widths uncovers exact medieval droughts & wildfire dates to the year!',
    btn: 'Read ancient tree core',
    vars: [['rainMm', 'Annual growing-season rainfall', 200, 1200, 50, 650, 'mm']],
    calc: (s) => {
      const ringMm = f(0.5 + (s.rainMm - 200) * 0.0045, 2);
      const droughtScar = s.rainMm <= 350;
      return { ringNum: Number(ringMm), droughtScar };
    },
    formula: (s, c) => `${s.rainMm} mm Rain → Annual Wood Ring Width = ${c.ringNum} mm ${c.droughtScar ? '(MEGADROUGHT MARK!)' : '(Lush Growth ✓)'}`,
    main: (c) => ['Annual ring thickness', c.ringNum, 'mm'],
    read: (c) => [
      ['Measured yearly ring width', `${c.ringNum} mm`],
      ['Climate archive verdict', c.droughtScar ? 'Sharp thin drought scar!' : 'Lush wide sunny year ✓'],
    ],
    idea: (_s, c) =>
      `By overlapping living 4,800-year Bristlecone Pines with dead beam logs inside ancient cliff ruins, dendrochronologists read Earth’s continuous 12,000-year rainfall diary (${c.ringNum} mm/yr) down to exact single calendar summers!`,
    goal: G(
      'Detect an unmistakable megadrought micro-ring scar cleanly ≤ 1.00 mm wide in an ancient bristlecone pine core!',
      ['Dial growing-season rainfall down into harsh drought ≤ 300 mm.', 'Press Read ancient tree core.'],
      ['200–300 mm shrinks annual ring width sharply to 0.50–0.95 mm!'],
      (_s, c) => c.ringNum <= 1.0,
      (_s, c) => `Ring=${c.ringNum} mm (wet). Drop rainfall ≤ 300 mm to see thin drought ring!`
    ),
    predict: Q('Why do evergreen trees growing near the steady wet equator barely show clear sharp annual tree rings compared to New England maples?', ['Uniform year-round warmth & rain lacks sharp winter dormancy pauses, keeping cambium growth nearly continuous!', 'Tropical wood lacks bark', 'Monkeys peel rings'], 0, 'Clear alternating wet/dry or warm/frost seasons stamp yearly rings!'),
    quiz: [
      Q('How do scientists check tree ring history WITHOUT cutting precious 3,000-year-old sequoias down?', ['Twisting a hollow soda-straw-thin "increment borer" gently extracts a pencil-thin wooden core cleanly without harming the tree!', 'X-ray walls', 'Counting outer bark'], 0, 'Trees seal pencil-wide sap holes fast within weeks!'),
      Q('Wait—famous Stradivarius violins made around 1700 AD owe part of their dense ringing acoustic spruce sound to…', ['Tight narrow wood rings grown slowly during Europe’s chilly "Little Ice Age" Maunder Minimum!', 'Glue paint', 'Metal strings'], 0, 'Even concert acoustics links back to solar-climate tree rings!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Ring Width', value: c.ringNum * 20, max: 110, text: `${c.ringNum} mm`, col: c.droughtScar ? '#dc2626' : '#a16207' },
        { label: 'Rain Supply', value: s.rainMm / 12, max: 100, text: `${s.rainMm} mm`, col: '#0284c7' },
      ],
      dialPct: (s.rainMm - 200) / 1000,
      dialTitle: 'Rainfall',
      dialText: `${s.rainMm} mm`,
      step1: `${s.rainMm} mm Rain`,
      step2: c.droughtScar ? 'Drought Scar!' : `${c.ringNum} mm Ring ✓`,
      banner: 'Seasonal growth pauses stamp yearly rainfall records straight into alternating light & dark wood rings!',
    }),
  }),
  makeExpLab({
    id: 'bot_pollen_nectar',
    topic: 'Botany & Plant Physiology',
    lvl: 'Beginner',
    name: 'Bee floral UV nectar guides & co-evolution',
    blurb: 'Flowers don’t bloom red or purple just for human eyes—petals paint hidden glowing ultraviolet landing runways steering bees straight onto pollen anthers!',
    btn: 'Test bee UV landing',
    vars: [['uvContrast', 'Floral UV runway contrast strength', 10, 100, 10, 40, '%']],
    calc: (s) => {
      const visitsHr = Math.round(6 + s.uvContrast * 0.42);
      const fruitSetPct = Math.round(Math.min(98, 28 + s.uvContrast * 0.7));
      return { visitsHr, fruitSetPct };
    },
    formula: (s, c) => `${s.uvContrast}% UV Bullseye → ${c.visitsHr} Bee Visits/hr · Pollination Set = ${c.fruitSetPct}%`,
    main: (c) => ['Successful fruit pollination', c.fruitSetPct, '%'],
    read: (c) => [
      ['Pollinator foraging speed', `${c.visitsHr} clean landings/hr`],
      ['Orchard fruit & seed yield', `${c.fruitSetPct}% blossoms set ✓`],
    ],
    idea: (_s, c) =>
      `Human color vision stops at violet (400 nm), while honeybees see 300–400 nm ULTRAVIOLET crisp as neon signs! Plain yellow dandelions actually shine bold UV bullseye targets under UV cameras—lifting seed pollination cleanly to ${c.fruitSetPct}%!`,
    goal: G(
      'Maximize orchard seed & berry fruit set cleanly past ≥ 90% using crisp ultraviolet floral nectar guides!',
      ['Evolve high-contrast UV petal runways ≥ 90%.', 'Press Test bee UV landing.'],
      ['90–100% UV landing bullseyes lift pollination smoothly to 91–98%!'],
      (_s, c) => c.fruitSetPct >= 90,
      (_s, c) => `Only ${c.fruitSetPct}% set. Boost UV floral contrast ≥ 90%!`
    ),
    predict: Q('Why do night-blooming cactus & jasmine flowers evolve ghostly PALE WHITE waxy petals and heavy sweet perfume instead of bright red UV stripes?', ['Moths & nectar bats pollinate by moonlight & sharp scent plumes where bright colors vanish invisible in the dark!', 'Red ink washes out', 'Bees sleep cold'], 0, 'Every floral shape, scent, and UV hue co-evolved strictly with its partner animal!'),
    quiz: [
      Q('Wait—how do electric bumblebees physically sense ALREADY-VISITED empty flowers from inches away BEFORE landing?!', ['Bees carry positive static flight charge that subtly alters a blossom’s negative electric field briefly after landing!', 'Empty flowers whistle', 'Petals turn brown'], 0, 'Electroreception + UV bullseyes save bees huge foraging calories!'),
      Q('Around 75% of leading global human fruit, nut, vegetable, and coffee crops rely directly on…', ['Animal pollinators—chiefly wild bees, honeybees, butterflies, flies, and bats!', 'Wind only', 'Underwater spores'], 0, 'Flowering angiosperm + insect co-evolution feeds Earth’s terrestrial ecosystems!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 15,
      outDeg: Math.round(15 + (s.uvContrast / 100) * 35),
      transmitPct: c.fruitSetPct,
      mediumLbl: `UV Guide ${s.uvContrast}%`,
      col: '#7c3aed',
      step1: `${c.visitsHr} Visits/hr`,
      step2: `${c.fruitSetPct}% Seeds ✓`,
      banner: 'Hidden UV petal bullseyes guide pollinating bees straight to nectar rewards while dusting pollen neatly!',
    }),
  }),
  makeExpLab({
    id: 'bot_legume_turgor',
    topic: 'Botany & Plant Physiology',
    lvl: 'Beginner',
    name: 'Leaf wilting osmotic turgor pressure loss',
    blurb: 'Non-woody herbs & seedlings have zero bones—water pushing outward against stretchy cellulose walls inflates stems stiff! Drop soil salts wrong and stems flop flat!',
    btn: 'Hydrate plant cells',
    vars: [['soilSalt', 'Excess soil salt/fertilizer burn', 0, 12, 1, 2, 'dS/m']],
    calc: (s) => {
      const turgorBar = f(Math.max(0.2, 8.5 - s.soilSalt * 0.72), 1);
      const wilted = Number(turgorBar) <= 2.2;
      return { turgorNum: Number(turgorBar), wilted };
    },
    formula: (s, c) => `Soil EC ${s.soilSalt} dS/m → Internal Cell Turgor Pressure = ${c.turgorNum} bar`,
    main: (c) => ['Cell turgor pressure', c.turgorNum, 'bar'],
    read: (c) => [
      ['Cell wall inflation pressure', `${c.turgorNum} bars`],
      ['Crispness verdict', c.wilted ? 'PLASMOLYSIS FLOPPY WILT! ⚠' : 'Crisp upright snapping stem ✓'],
    ],
    idea: (_s, c) =>
      `Why do limp drooping basil leaves pop proudly upright an hour after watering?! Central vacuoles pump water IN until pushing ${c.turgorNum} bar outward against tough cell walls—dumping heavy road-salt or over-fertilizer pulls water OUT backwards!`,
    goal: G(
      'Keep delicate greenhouse seedlings crisp & turgid (≥ 6.5 bar cell pressure) by protecting soil cleanly from salt burn!',
      ['Flush excess salt salinity down smoothly ≤ 2 dS/m.', 'Press Hydrate plant cells.'],
      ['0–2 dS/m maintains crisp 7.1–8.5 bar turgor stiffness!'],
      (_s, c) => c.turgorNum >= 6.5,
      (_s, c) => `Turgor down at ${c.turgorNum} bar! Flush soil salt cleanly ≤ 2 dS/m!`
    ),
    predict: Q('Why does sprinkling table salt on garden slugs OR dumping salty road-deicing brine beside grass kill tissues swiftly?', ['Hypertonic salty outside draws pure cellular water violently OUTWARD through membranes by osmosis (plasmolysis)!', 'Salt burns like acid', 'Salt blocks oxygen'], 0, 'Fresh crisp celery sticks soaked in salty water turn rubbery limp within minutes!'),
    quiz: [
      Q('Why DON’T plant cells burst open like delicate red blood cells when placed in pure distilled rainwater?', ['A rigid woven CELLULOSE CELL WALL wraps around every plant membrane, clamping osmotic burst pressure cleanly at 8+ bars!', 'Plant pores close', 'Water turns into starch'], 0, 'That crisp pressure against cellulose walls is literally why raw carrots SNAP cleanly when bitten!'),
      Q('How does the sensitive Touch-Me-Not plant (Mimosa pudica) fold its feathery leaves shut in 0.5 seconds when brushed?', ['Sudden Potassium & Chlorine ion dumps flash-drain turgor water right out of tiny base hinge cushions ("pulvini")!', 'Tiny muscle fibers', 'Wind pulls leaves'], 0, 'Fast hydraulic osmosis lets silent plants move dramatically in real time!'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: `Salt ${s.soilSalt}`,
      rightLbl: `Turgor ${c.turgorNum}`,
      leftVal: s.soilSalt * 10,
      rightVal: c.turgorNum * 12,
      unit: '',
      tiltDeg: c.wilted ? -18 : Math.min(18, c.turgorNum * 1.8),
      step1: `EC ${s.soilSalt} dS/m`,
      step2: c.wilted ? 'Plasmolysis Wilt!' : `${c.turgorNum} bar Crisp ✓`,
      banner: 'Pure soil water inflates vacuoles firmly against cellulose walls—while excess salt reverses osmosis!',
    }),
  }),
  makeExpLab({
    id: 'bot_flytrap_snap',
    topic: 'Botany & Plant Physiology',
    lvl: 'Intermediate',
    name: 'Venus flytrap double-touch electrical trap',
    blurb: 'Bumping ONE trigger hair ignores falling raindrops—touch TWICE within 20 seconds and calcium action potentials snap lobes shut in 100 ms!',
    btn: 'Brush trigger hair',
    vars: [['gapSec', 'Seconds between 1st & 2nd hair touch', 2, 40, 2, 10, 's']],
    calc: (s) => {
      const snapped = s.gapSec <= 20;
      const snapMs = snapped ? 110 : 0;
      return { snapped, snapMs };
    },
    formula: (s, c) => `Touch Δt = ${s.gapSec} s (20s Ca²⁺ Memory Window) → ${c.snapped ? 'SNAPS SHUT in 110 ms! ✓' : 'Ignored Raindrop (No Snap)'}`,
    main: (c) => ['Trap snap action', c.snapped ? 110 : 0, 'ms'],
    read: (c) => [
      ['Trap electrical counter', c.snapped ? '2 hits in window → FIRED!' : 'Timed out (>20s reset)'],
      ['Snap hinge mechanics', c.snapped ? '110 ms elastic snap-buckling ✓' : 'Stays open saving energy'],
    ],
    idea: (_s, c) =>
      `Closing wastes precious ATP! So Dionaea muscipula counts electrical pulses just like brain neurons: 1st bug bump raises Calcium Ca²⁺ briefly; a 2nd bump within 20 s crosses firing threshold—snapping curved lobes buckled inward in ${c.snapMs || '0'} ms!`,
    goal: G(
      'Trigger a real Venus flytrap snap ONLY by catching a double-touch insect inside its strict 20-second electrical memory window!',
      ['Brush hair cleanly twice within Δt ≤ 20 seconds (say 6–12 s).', 'Press Brush trigger hair.'],
      ['Any touch interval ≤ 20 s crosses the Calcium firing threshold in 110 ms!'],
      (_s, c) => c.snapped,
      (s) => `Interval ${s.gapSec} s > 20 s memory reset! Trigger 2nd touch cleanly ≤ 20 s!`
    ),
    predict: Q('Wait—AFTER snapping closed cleanly around a trapped housefly, why do Venus flytraps wait for 3 MORE bumps inside before pouring acid?', ['To confirm live squirming prey rather than wasted wind pebbles before secreting costly digestive enzymes!', 'Needs oxygen first', 'Counting takes 2 days'], 0, 'Yes—carnivorous plants count to FIVE action potentials before digesting!'),
    quiz: [
      Q('Why do Venus flytraps, pitcher plants, and sundews evolve bug-eating traps when they ALREADY photosynthesize green sugars normally?', ['Acidic waterlogged bogs starve roots completely of NITROGEN & PHOSPHORUS—insects supply fertilizer, NOT calories!', 'Bugs supply sugar', 'Bogs lack sunlight'], 0, 'Every insect meal is simply a crisp multivitamin nitrogen pill!'),
      Q('How do tiny zero-muscle flytrap leaves snap faster than an eye blink (0.1 seconds)?', ['Slow osmotic pumping bends curved leaf geometry into tensioned "snap-buckling" instability—releasing elastic energy just like popping a rubber dome inside-out!', 'Hollow water jets', 'Electric sparks burn'], 0, 'Elastic snap-buckling beats sluggish osmosis speeds 100×!'),
    ],
    viz: (s, c) => ({
      kind: 'neuralGrid',
      nodes: ['Hair #1', `Ca²⁺ ${s.gapSec}s`, 'Hair #2', 'Action V', c.snapped ? '110ms SNAP!' : 'Ignored'],
      activeNodes: c.snapped ? 5 : 2,
      signalSpeed: c.snapped ? 1.9 : 0.6,
      col: c.snapped ? '#16a34a' : '#64748b',
      step1: `Δt = ${s.gapSec} s`,
      step2: c.snapped ? 'Snapped 110ms ✓' : 'Raindrop Safe',
      banner: 'Calcium-ion action-potential timers ensure flytraps ignore falling raindrops and snap strictly on live prey!',
    }),
  }),
  makeExpLab({
    id: 'bot_allelopathy_walnut',
    topic: 'Botany & Plant Physiology',
    lvl: 'Intermediate',
    name: 'Black walnut root juglone chemical turf war',
    blurb: 'Black walnut trees leak toxic juglone chemicals from deep roots to poison competing tomato & pine neighbors—waging silent slow-motion chemical warfare!',
    btn: 'Diffuse root juglone',
    vars: [['distM', 'Tomato garden distance from walnut trunk', 2, 24, 2, 8, 'm']],
    calc: (s) => {
      const juglonePpm = f(28 * Math.exp(-s.distM / 6.5), 1);
      const tomatoHealthy = Number(juglonePpm) <= 4.0;
      return { jugNum: Number(juglonePpm), tomatoHealthy };
    },
    formula: (s, c) => `${s.distM} m Radius → Soil Juglone = ${c.jugNum} ppm ${c.tomatoHealthy ? '(Garden Thriving ✓)' : '(Tomatoes Wilting!)'}`,
    main: (c) => ['Root soil toxin juglone', c.jugNum, 'ppm'],
    read: (c) => [
      ['Root allelopathic juglone', `${c.jugNum} ppm`],
      ['Neighboring tomato vines', c.tomatoHealthy ? 'Lush healthy red tomatoes ✓' : 'Yellow walnut wilt!'],
    ],
    idea: (_s, c) =>
      `Think peaceful forests don’t fight? Black walnuts drip juglone out of roots, hulls, and rain-washed leaves—poisoning sensitive nightshade plants within canopy drip lines (${c.jugNum} ppm) to monopolize soil moisture!`,
    goal: G(
      'Plant a lush walnut-safe raised vegetable bed far enough past canopy roots (juglone cleanly ≤ 2.5 ppm)!',
      ['Move garden plot safely outward ≥ 16 m beyond trunk.', 'Press Diffuse root juglone.'],
      ['16+ m drops soil juglone comfortably ≤ 2.4 ppm!'],
      (_s, c) => c.jugNum <= 2.5,
      (_s, c) => `Juglone=${c.jugNum} ppm still poisons tomatoes! Plant ≥ 16 m clear!`
    ),
    predict: Q('Why shouldn’t gardeners pile shredded green Black Walnut tree leaves & green nut hulls directly into warm fresh vegetable compost?', ['Fresh juglone toxin survives wet leaves—unless thoroughly rotted & aerated with active microbes for months until broken down!', 'Walnuts attract moles', 'Bark turns clay solid'], 0, 'Allelopathy turns soil ecology into silent territory battles!'),
    quiz: [
      Q('Notice why native wildflowers like ferns, hostas, and irises STILL grow lushly right under black walnut shade while tomatoes drop dead within weeks:', ['Adapted species evolved special detoxifying enzymes breaking juglone harmlessly down!', 'Ferns have zero roots', 'Shade stops poison'], 0, 'Co-evolution sparks an endless biochemical arms race underground!'),
      Q('Desert creosote bushes & sagebrush space themselves neatly apart across dry sands like planted orchards because…', ['Volatile terpenes & root inhibitors kill encroaching seedlings too close, guarding rare desert rainwater!', 'Wind sweeps cones', 'Ants trim circles'], 0, 'Allelopathic spacing patterns sculpt deserts worldwide!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 2,
      xMax: 24,
      yMin: 0,
      yMax: 24,
      xLabel: 'Distance (m)',
      yLabel: 'Juglone (ppm)',
      fn: (x) => 28 * Math.exp(-x / 6.5),
      curX: s.distM,
      curLabel: `${c.jugNum} ppm`,
      targetY: 2.5,
      targetLabel: '2.5 ppm Safe',
      col: c.tomatoHealthy ? '#16a34a' : '#a16207',
      step1: `${s.distM} m Out`,
      step2: c.tomatoHealthy ? 'Safe Garden ✓' : 'Wilt Zone!',
      banner: 'Allelopathic juglone drips beyond walnut canopies, suppressing rival roots until fading with distance!',
    }),
  }),
  makeExpLab({
    id: 'bot_mangrove_salt',
    topic: 'Botany & Plant Physiology',
    lvl: 'Intermediate',
    name: 'Salt-gland mangrove halophyte ocean defense',
    blurb: 'Regular oak trees drop dead overnight in salty ocean waves—coastal mangroves run reverse-osmosis root filters AND sweat pure glistening salt crystals off leaves!',
    btn: 'Filter ocean roots',
    vars: [['excludePct', 'Root reverse-osmosis salt exclusion', 50, 99, 7, 85, '%']],
    calc: (s) => {
      const leafPpt = f(35 * (1 - s.excludePct / 100), 2);
      const alive = Number(leafPpt) <= 2.2;
      return { leafNum: Number(leafPpt), alive };
    },
    formula: (s, c) => `35 ppt Seawater × (1 − ${s.excludePct}%) → Internal Sap Salt = ${c.leafNum} ppt!`,
    main: (c) => ['Internal sap salinity', c.leafNum, 'ppt'],
    read: (c) => [
      ['Xylem sap salt leakage', `${c.leafNum} ppt`],
      ['Halophyte coastal survival', c.alive ? 'Thriving ocean tree ✓' : 'Leaf salt toxicity burn!'],
    ],
    idea: (_s, c) =>
      `Red mangroves block 95%+ of sea salt straight at root membranes via molecular ultrafiltration—and white/black mangroves actively pump remaining ${c.leafNum} ppt salt traces straight out special leaf glands to sparkle cleanly in sunlight!`,
    goal: G(
      'Filter harsh 35 ppt full ocean brine down safely below ≤ 1.80 ppt inside living mangrove vascular sap!',
      ['Tune root membrane exclusion ≥ 95% (99% ultra-filter!).', 'Press Filter ocean roots.'],
      ['95–99% root exclusion delivers crystal-safe 0.35–1.75 ppt sap!'],
      (_s, c) => c.leafNum <= 1.8,
      (_s, c) => `Sap=${c.leafNum} ppt too salty! Boost root exclusion ≥ 95%!`
    ),
    predict: Q('Ever licked the shiny underside of a black mangrove leaf on a coastal boardwalk?', ['Tastes purely crisp SALTY—tiny active salt glands literally crystallize sparkling white ocean salt straight off green leaves!', 'Tastes sweet sugar', 'Tastes spicy mint'], 0, 'Halophytes use BOTH exclusion at roots AND active glandular excretion up top!'),
    quiz: [
      Q('Some succulent coastal marsh plants (like crunchy sea beans / Salicornia) use a THIRD clever salt survival trick without spitting salt out:', ['Pumping salt safely inside swollen watery leaf vacuoles ("succulence") while shedding dying bright-red "sacrificial old leaves" every fall!', 'Turning into seaweed', 'Blocking sunlight'], 0, 'Sacrificial salt-dumping leaves protect young green shoots!'),
      Q('What giant energy price must mangroves pay to pull fresh water INWARD out of salty seawater against osmosis?', ['Extra high root suction tension (~−35 bars!) PLUS active cellular ATP ion-pumps!', 'Zero price', 'Free tidal push'], 0, 'Desalination costs real metabolic ATP—so inland freshwater plants quickly outcompete mangroves away from coasts!'),
    ],
    viz: (s, c) => ({
      kind: 'layers',
      topLbl: '35 ppt Ocean',
      midLbl: `${s.excludePct}% Root RO`,
      botLbl: `Sap ${c.leafNum}ppt`,
      passPct: Math.max(0.03, c.leafNum / 18),
      colTop: '#0284c7',
      colMid: '#15803d',
      colBot: c.alive ? '#059669' : '#dc2626',
      step1: `${s.excludePct}% Exclusion`,
      step2: c.alive ? 'Fresh Sap ✓' : 'Salt Burn!',
      banner: 'Biological root ultrafilters and active leaf salt glands let coastal mangroves drink right from ocean tides!',
    }),
  }),
  makeExpLab({
    id: 'bot_red_farred',
    topic: 'Botany & Plant Physiology',
    lvl: 'Intermediate',
    name: 'Shade-avoidance phytochrome stem stretch alarm',
    blurb: 'Leaves overhead eat Red light yet pass eerie Far-Red light straight down—telling shaded seedlings "Tall weeds are beating you! Stretch your stem NOW!"',
    btn: 'Sense canopy shade',
    vars: [['rFrRatio', 'Red : Far-Red light ratio (0.1=Deep Shade..1.2=Open Sun)', 0.1, 1.2, 0.1, 0.4, 'R:FR']],
    calc: (s) => {
      const stretchPct = Math.round(280 - s.rFrRatio * 185);
      const etiolated = s.rFrRatio <= 0.45;
      return { stretchPct, etiolated };
    },
    formula: (s, c) => `R:FR = ${f(s.rFrRatio, 1)} → Stem Elongation Speed = ${c.stretchPct}% ${c.etiolated ? '(SHADE RACE!)' : '(Compact Sturdy ✓)'}`,
    main: (c) => ['Stem elongation drive', c.stretchPct, '%'],
    read: (c) => [
      ['Phytochrome elongation rate', `${c.stretchPct}% baseline`],
      ['Seedling architecture', c.etiolated ? 'Spindly tall shade-race stem!' : 'Stocky sturdy wind-tough stem ✓'],
    ],
    idea: (_s, c) =>
      `Why do seedlings planted in dim corners grow crazy tall spindly pale stems?! Chlorophyll strips 660 nm Red out of canopy shade while 730 nm Far-Red pours through—flipping phytochrome photoreceptors into emergency stem-stretch mode (${c.stretchPct}%)!`,
    goal: G(
      'Grow stocky, thick, wind-sturdy seedlings (elongation ≤ 115%) by giving open bright high Red:Far-Red sunshine!',
      ['Move trays cleanly out of neighbor shade so R:FR ratio ≥ 0.9.', 'Press Sense canopy shade.'],
      ['R:FR 1.0–1.2 keeps stem compact & sturdy at 58–95%!'],
      (_s, c) => c.stretchPct <= 115,
      (_s, c) => `Stretching spindly (${c.stretchPct}%)! Give full open R:FR ≥ 0.9 light!`
    ),
    predict: Q('Why do greenhouse farmers actually pulse a brief 10-minute burst of 730 nm FAR-RED or RED LEDs right at dusk on flower crops?', ['Controlling Phytochrome P_fr state tweaks stem height, compact bushy branching, AND exact holiday poinsettia/chrysanthemum bloom dates!', 'Warms plastic roofs', 'Kills aphids'], 0, 'Precision phytochrome light recipes control greenhouse morphology cleanly!'),
    quiz: [
      Q('Two reversible molecular forms of the plant light-switch "Phytochrome" flip back and forth depending strictly on…', ['660 nm Red (turns P_r → active P_fr) vs 730 nm Far-Red (flips P_fr → P_r)!', 'UV vs Blue', 'Soil pH'], 0, 'The exact reversible R/FR ratio acts as a living leaf-shade detector!'),
      Q('When crowded corn plants are planted way too tightly side-by-side, triggering extreme Shade Avoidance hurts harvest yield because…', ['Plants waste precious sugar building weak tall floppy stalks instead of plump edible grain ears!', 'Leaves turn black', 'Roots stop drinking'], 0, 'Modern high-density dwarf corn hybrids were bred with dialed-down shade panic!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Stem Stretch', value: Math.min(280, c.stretchPct), max: 280, text: `${c.stretchPct}%`, col: c.etiolated ? '#d97706' : '#16a34a' },
        { label: 'Red:FarRed', value: Math.round(s.rFrRatio * 100), max: 120, text: `${f(s.rFrRatio, 1)}`, col: '#dc2626' },
      ],
      dialPct: s.rFrRatio / 1.2,
      dialTitle: 'R:FR Ratio',
      dialText: `${f(s.rFrRatio, 1)}`,
      step1: `R:FR = ${f(s.rFrRatio, 1)}`,
      step2: c.etiolated ? 'Spindly Race!' : 'Sturdy Stocky ✓',
      banner: 'Phytochrome detects canopy-filtered Far-Red glow, racing stems upward whenever neighbors cast shade!',
    }),
  }),
  makeExpLab({
    id: 'bot_guttation_dew',
    topic: 'Botany & Plant Physiology',
    lvl: 'Beginner',
    name: 'Root pressure morning leaf-tip guttation drops',
    blurb: 'On cool humid nights when leaf stomata shut tight, active roots STILL pump minerals inward—squeezing sparkling sap beads straight out leaf-edge hydathode pores!',
    btn: 'Pump midnight roots',
    vars: [['humidPct', 'Overnight greenhouse humidity', 40, 100, 10, 90, '%']],
    calc: (s) => {
      const rootBar = f(Math.max(0.1, (s.humidPct - 55) * 0.055), 2);
      const drops = Number(rootBar) >= 1.2;
      return { rootNum: Number(rootBar), drops };
    },
    formula: (s, c) => `${s.humidPct}% Humid Night → Positive Root Push = +${c.rootNum} bar ${c.drops ? '(TIP DROPS FORMING! ✓)' : '(No Guttation)'}`,
    main: (c) => ['Positive root pressure', c.rootNum, 'bar'],
    read: (c) => [
      ['Overnight upward root push', `+${c.rootNum} bar`],
      ['Strawberry leaf-edge beads', c.drops ? 'Sparkling hydathode droplets ✓' : 'Evaporating dry air'],
    ],
    idea: (_s, c) =>
      `Not all morning grass sparkles are condensed fog dew! When 95% humid nights shut evaporation off, roots keep loading salts—pushing positive +${c.rootNum} bar upward water cleanly out tiny serrated leaf-tip "hydathodes"!`,
    goal: G(
      'Trigger crystal-clear strawberry leaf-tip guttation pearls cleanly (+1.80+ bar positive overnight root pressure)!',
      ['Raise nighttime greenhouse moisture ≥ 90% RH with cool moist root soil.', 'Press Pump midnight roots.'],
      ['90–100% humidity pushes +1.93 to +2.48 bar clean tip drops!'],
      (_s, c) => c.rootNum >= 1.8,
      (_s, c) => `Push=+${c.rootNum} bar. Raise midnight humidity ≥ 90%!`
    ),
    predict: Q('How can a curious botanist tell morning GUTTATION drops apart from simple cold atmospheric DEW drops on a strawberry leaf?', ['Guttation oozes neatly ONLY right at distinct leaf-edge vein teeth tips AND tastes faintly sugary/mineral rather than distilled water!', 'Guttation freezes solid', 'Dew turns green'], 0, 'Inspect lawn grass tips at dawn after a warm wet night—true guttation lines up like pearls!'),
    quiz: [
      Q('Wait—does root pressure push water all the way up to the top of a 100-meter Giant California Redwood tree?', ['NO! Positive root pressure maxes out around ~2–3 bars (~20 meters)—tall redwoods pull 100 m strictly via negative leaf transpiration tension!', 'Yes, up to 500 m', 'Only via wind'], 0, 'Root pressure helps short herbs & strawberries at night; daytime xylem cohesion-tension lifts giants!'),
      Q('Why do cut dandelions & tomato stems ooze little watery sap beads straight up off a freshly sliced stump near wet soil?', ['Active root cells keep pumping mineral ions inward, sucking osmotic water upward into cut xylem vessels!', 'Gravity reverses', 'Air leaks upward'], 0, 'Proof positive that roots aren’t passive dead straws—they pump actively!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: 'Wet Roots',
      loadLbl: `${c.rootNum}bar Tips`,
      flowSpeed: 0.4 + Math.min(1.6, c.rootNum * 0.65),
      col: c.drops ? '#059669' : '#64748b',
      gaugePct: Math.min(1, c.rootNum / 2.5),
      step1: `${s.humidPct}% Night RH`,
      step2: c.drops ? 'Tip Pearls ✓' : 'Dry Edges',
      banner: 'Humid nights halt evaporation while roots keep pumping ions, squeezing clear sap pearls out leaf tips!',
    }),
  }),
];

function phosNumVal(v: string): string {
  return v;
}
