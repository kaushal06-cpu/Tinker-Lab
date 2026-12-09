import type { SimDef } from '../types/sim';
import { P, T, arrow, captionBanner, f, fm, flow, plot, stepTag } from '../utils/canvasHelpers';
import { G, Q } from '../utils/simLogic';

export const SIMS_NEW_13: SimDef[] = [
  // ================= THERMODYNAMICS & HEAT =================
  {
    id: 'carnot_engine',
    topic: 'Thermodynamics & Heat',
    lvl: 'Intermediate',
    name: 'Carnot heat engine & efficiency limit',
    blurb: 'Harvest mechanical work from heat flowing hot-to-cold—discover why no engine can hit 100% efficiency!',
    btn: 'Run heat cycle',
    dur: 3.4,
    snd: { w: 'sine', a: 180, b: 360, d: 1.3 },
    vars: [
      ['th', 'Hot boiler T_H', 400, 1200, 50, 800, 'K'],
      ['tc', 'Cold exhaust T_C', 200, 500, 25, 300, 'K'],
    ],
    calc: (s) => {
      const safeTc = Math.min(s.tc, s.th - 50);
      const eff = (1 - safeTc / s.th) * 100;
      const qIn = 1000;
      const work = qIn * (eff / 100);
      const qCold = qIn - work;
      return { safeTc, eff, qIn, work, qCold };
    },
    formula: (s, c) => `η_max = 1 − (T_C/T_H) = 1 − (${c.safeTc}/${s.th}) = ${f(c.eff, 1)}% (${fm(c.work)} J Work)`,
    main: (c) => ['Max Carnot efficiency', c.eff, '%'],
    read: (c) => [
      ['Useful Work out (per 1000 J)', `${fm(c.work)} J`],
      ['Waste Heat dumped', `${fm(c.qCold)} J`],
    ],
    idea: (s, c) =>
      `Carnot proved the universal speed limit of heat engines: efficiency depends solely on Kelvin temperature ratio 1 − T_C/T_H (${f(c.eff, 1)}%). Unless your cold exhaust sinks to impossible Absolute Zero (0 K), some energy MUST dump as waste heat!`,
    goal: G(
      'Push Carnot theoretical efficiency past 75% using a super-hot furnace and cool condenser.',
      ['Raise Hot Boiler T_H ≥ 1000 K.', 'Lower Cold Exhaust T_C ≤ 250 K.', 'Press Run heat cycle.'],
      ['1 − 250/1000 = 75%!'],
      (s, c) => c.eff >= 75,
      (s, c) => `Efficiency = ${f(c.eff, 1)}%. Widen gap between T_H and T_C to hit ≥ 75%!`
    ),
    predict: Q(
      'Why does a car engine lose efficiency in scorching desert heat compared to crisp winter air (assuming warm engine)?',
      ['Higher outdoor T_C narrows the temperature gap T_H − T_C, lowering 1 − T_C/T_H', 'Gasoline freezes', 'Tires get heavier'],
      0,
      'Cold ambient exhaust lets heat engines extract more work per Joule!'
    ),
    quiz: [
      Q('In Carnot’s formula η = 1 − T_C/T_H, which temperature scale MUST you plug in?', ['Kelvin (absolute temperature)', 'Celsius', 'Fahrenheit'], 0, '0 °C is 273 K, not zero thermal energy!'),
      Q('What would happen if an inventor claimed a heat engine with 100% efficiency running between 600 K and 300 K?', ['Impossible — violates the 2nd Law of Thermodynamics (max is 50%)', 'Runs twice as fast', 'Freezes the boiler'], 0, 'Max efficiency between 600 K and 300 K is strictly 50%.'),
    ],
    draw(x, s, c, k) {
      // Hot reservoir top -> Engine circle -> Cold reservoir bottom + Work right
      x.fillStyle = k.no + '22';
      x.strokeStyle = k.no;
      x.lineWidth = 2.5;
      x.fillRect(150, 32, 220, 50);
      x.strokeRect(150, 32, 220, 50);
      T(x, `Hot Boiler T_H = ${s.th} K`, 260, 62, k.no, 13, 'center', 'bold ');

      x.fillStyle = k.ac + '22';
      x.strokeStyle = k.ac;
      x.fillRect(150, 240, 220, 50);
      x.strokeRect(150, 240, 220, 50);
      T(x, `Cold Sink T_C = ${c.safeTc} K`, 260, 270, k.ac, 13, 'center', 'bold ');

      // Engine core
      const rot = k.t0 == null ? 0 : k.runClock * 3.5;
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.arc(260, 162, 42, 0, 2 * P);
      x.fill();
      x.stroke();
      T(x, `${f(c.eff, 0)}%`, 260, 168, k.ok, 16, 'center', 'bold ');
      if (k.t0 != null) {
        x.strokeStyle = k.ok;
        x.beginPath();
        x.arc(260, 162, 34, rot, rot + 1.8);
        x.stroke();
      }

      // Energy arrows scaled by Joules + moving heat packets
      arrow(x, 260, 82, 260, 118, k.no, 5);
      T(x, 'Q_in 1000 J', 248, 106, k.no, 11, 'right', 'bold ');
      arrow(x, 260, 206, 260, 238, k.ac, 2 + (c.qCold / 1000) * 5);
      T(x, `Waste ${fm(c.qCold)} J`, 248, 228, k.ac, 11, 'right', 'bold ');
      arrow(x, 304, 162, 460, 162, k.ok, 2 + (c.work / 1000) * 6);
      T(x, `Work = ${fm(c.work)} J`, 470, 167, k.ok, 13, 'left', 'bold ');
      if (k.t0 != null) {
        flow(x, k.runClock, [[260, 82], [260, 120]], 0.25, k.no, 3, 1);
        flow(x, k.runClock, [[260, 204], [260, 238]], 0.2, k.ac, 2, 1);
        flow(x, k.runClock, [[304, 162], [456, 162]], 0.28, k.ok, 4, 1);
      }

      stepTag(x, k, 1, `1 − ${c.safeTc}/${s.th} = ${f(c.eff, 1)}%`, 16, 16, k.ok);
      captionBanner(x, k, `Out of 1000 J thermal heat, ${fm(c.work)} J becomes motion and ${fm(c.qCold)} J exhausts cold.`, 312, k.ac);
    },
  },

  {
    id: 'stefan_boltzmann',
    topic: 'Thermodynamics & Heat',
    lvl: 'Intermediate',
    name: 'Thermal glow & Stefan-Boltzmann T⁴ law',
    blurb: 'Heat a tungsten filament in Kelvin—watch radiated wattage skyrocket by the 4th power (16× when doubled)!',
    btn: 'Heat filament',
    dur: 3.0,
    snd: { w: 'sine', a: 280, b: 700, d: 1.2 },
    vars: [
      ['temp', 'Surface temperature T', 300, 3000, 100, 1200, 'K'],
      ['eps', 'Emissivity ε (0.2=shiny..1.0=matte)', 0.2, 1.0, 0.1, 0.9, ''],
    ],
    calc: (s) => {
      const sigma = 5.67e-8;
      const area = 0.001; // 10 cm²
      const power = s.eps * sigma * area * Math.pow(s.temp, 4);
      const power300 = s.eps * sigma * area * Math.pow(300, 4);
      const mult = Math.pow(s.temp / 300, 4);
      return { power, mult, power300 };
    },
    formula: (s, c) => `P = εσAT⁴ = ${f(c.power, 1)} W (${fm(c.mult)}× brighter than 300 K room temp!)`,
    main: (c) => ['Radiated power', c.power, 'W'],
    read: (c) => [
      ['Glow vs 300 K room', `${fm(c.mult)}× output`],
      ['Color spectrum', 'Red → Orange → White-hot'],
    ],
    idea: (s, c) =>
      `EVERY object warmer than Absolute Zero radiates thermal photons! Because radiated power scales as Temperature to the 4TH power (P = εσAT⁴), doubling temperature from 1000 K to 2000 K explodes emitted radiation 2⁴ = 16× higher!`,
    goal: G(
      'Reach a blazing 1000 W+ halogen glow by cranking temperature past 2,100 K.',
      ['Set Emissivity ε ≥ 0.9 (matte radiator).', 'Slide Temperature T ≥ 2,100 K.', 'Press Heat filament.'],
      ['Even a tiny 10 cm² coil pumps out >1000 W once T⁴ kicks in!'],
      (s, c) => c.power >= 1000,
      (s, c) => `Current output = ${f(c.power, 1)} W. Raise temperature ≥ 2,100 K and emissivity ≥ 0.9!`
    ),
    predict: Q(
      'If Star B has the exact same radius as Star A, but 2× the surface temperature, how much MORE energy does Star B radiate?',
      ['16× more energy (2⁴ = 16)', '2× more', '4× more'],
      0,
      'Stefan-Boltzmann’s T⁴ scaling makes hot stars dazzlingly luminous!'
    ),
    quiz: [
      Q('Why are shiny emergency space blankets coated in reflective foil (low ε ≈ 0.05)?', ['Low emissivity slashes infrared heat radiation loss by ~95%', 'Foil creates friction heat', 'It blocks oxygen'], 0, 'Emissivity ε=0.05 radiates 20× less than matte skin (ε≈0.98).'),
      Q('Which surface cools fastest in deep space vacuum?', ['Matte black (ε = 1.0)', 'Polished silver mirror (ε = 0.02)', 'Both zero'], 0, 'Good absorbers are equally good thermal emitters!'),
    ],
    draw(x, s, c, k) {
      const tNorm = Math.min(1, (s.temp - 300) / 2700);
      const col = s.temp < 800 ? '#991b1b' : s.temp < 1400 ? '#ea580c' : s.temp < 2200 ? '#facc15' : '#fef9c3';
      const glowAlpha = k.t0 == null ? 0.35 : 0.25 + 0.75 * k.p;

      x.fillStyle = '#0f172a';
      x.fillRect(54, 72, 240, 206);
      // Radiant halo
      x.fillStyle = col;
      x.globalAlpha = glowAlpha * (0.2 + tNorm * 0.6);
      x.beginPath();
      x.arc(174, 175, 40 + tNorm * 58, 0, 2 * P);
      x.fill();
      x.globalAlpha = 1;
      // Filament coil
      x.strokeStyle = col;
      x.lineWidth = 5;
      x.beginPath();
      for (let i = 0; i <= 18; i++) {
        const px = 114 + (i / 18) * 120;
        const py = 175 + (i % 2 === 0 ? -18 : 18);
        if (i === 0) x.moveTo(px, py);
        else x.lineTo(px, py);
      }
      x.stroke();
      T(x, `${s.temp} K`, 174, 260, '#fff', 14, 'center', 'bold ');

      // Crookes Radiometer Bulb + T^4 Flux Meter on right
      const rx = 432;
      const ry = 166;
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.arc(rx, ry, 62, 0, 2 * P);
      x.fill();
      x.stroke();

      // Spinning radiometer vanes proportional to T^4 power
      const spin = k.t0 == null ? 0 : k.runClock * Math.min(18, 1.5 + Math.pow(s.temp / 700, 2));
      for (let i = 0; i < 4; i++) {
        const a = spin + (i * P) / 2;
        x.strokeStyle = k.ink;
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(rx, ry);
        x.lineTo(rx + Math.cos(a) * 42, ry + Math.sin(a) * 42);
        x.stroke();
        x.fillStyle = i % 2 === 0 ? k.ink : k.am;
        x.fillRect(rx + Math.cos(a) * 34 - 6, ry + Math.sin(a) * 34 - 6, 12, 12);
      }
      T(x, 'Radiometer Vanes', rx, 250, k.mu, 11.5, 'center', 'bold ');

      // Vertical T^4 Output Column
      const pFrac = Math.min(1, Math.pow(c.power / 4200, 0.55));
      x.fillStyle = k.gr;
      x.fillRect(536, 90, 42, 152);
      x.fillStyle = c.power >= 1000 ? k.no : k.am;
      x.fillRect(536, 242 - 152 * pFrac, 42, 152 * pFrac);
      x.strokeStyle = k.ink;
      x.strokeRect(536, 90, 42, 152);
      T(x, `${f(c.power, 0)} W`, 557, 260, k.ink, 12, 'center', 'bold ');

      stepTag(x, k, 1, `P = ${f(c.power, 1)} W (ε=${s.eps})`, 16, 16, k.no);
      stepTag(x, k, 2, `${fm(c.mult)}× room-temp glow`, 220, 16, k.am);
      captionBanner(x, k, `Radiated photons spin vanes faster as T⁴ climbs to ${f(c.power, 1)} W!`, 312, k.am);
    },
  },

  {
    id: 'latent_ice_steam',
    topic: 'Thermodynamics & Heat',
    lvl: 'Beginner',
    name: 'Phase change & latent heat plateaus',
    blurb: 'Pump heat steadily into −30 °C ice—watch the thermometer FREEZE flat at 0 °C and 100 °C while bonds snap!',
    btn: 'Apply burner heat',
    dur: 3.8,
    snd: { w: 'sine', a: 220, b: 440, d: 1.4 },
    vars: [
      ['heat', 'Heat added (kJ/kg)', 0, 3200, 50, 1500, 'kJ/kg'],
      ['pAtm', 'Air pressure (0.7=mountain..1.5=cooker)', 0.7, 1.5, 0.1, 1.0, 'atm'],
    ],
    calc: (s) => {
      const boilT = 100 + (s.pAtm - 1.0) * 18;
      // 0..63 = ice warming (-30..0)
      // 63..397 = melting plateau at 0C (334 kJ/kg)
      // 397..397+4.18*boilT = water warming
      // +2260 = boiling plateau
      const qMeltEnd = 63 + 334;
      const qBoilStart = qMeltEnd + 4.18 * boilT;
      const qBoilEnd = qBoilStart + 2260;
      const tempAt = (q: number) => {
        if (q < 63) return -30 + (q / 63) * 30;
        if (q <= qMeltEnd) return 0;
        if (q < qBoilStart) return ((q - qMeltEnd) / (qBoilStart - qMeltEnd)) * boilT;
        if (q <= qBoilEnd) return boilT;
        return boilT + (q - qBoilEnd) / 2.0;
      };
      const curT = tempAt(s.heat);
      const phase =
        s.heat < 63 ? 'Solid Ice' : s.heat <= qMeltEnd ? 'Melting (0 °C Plateau)' : s.heat < qBoilStart ? 'Liquid Water' : s.heat <= qBoilEnd ? `Boiling (${f(boilT, 0)} °C Plateau)` : 'Superheated Steam';
      return { boilT, curT, phase, tempAt };
    },
    formula: (s, c) => `Heat = ${s.heat} kJ/kg → T = ${f(c.curT, 1)} °C (${c.phase})`,
    main: (c) => ['Temperature', c.curT, '°C'],
    read: (c) => [
      ['Current matter state', c.phase],
      ['Boiling plateau temp', `${f(c.boilT, 1)} °C`],
    ],
    idea: (s, c) =>
      `Adding heat usually raises temperature—EXCEPT during melting (334 kJ/kg) and boiling (2,260 kJ/kg)! On those flat plateaus, 100% of burner energy goes into ripping crystal bonds or vaporizing liquid molecules apart instead of speeding them up!`,
    goal: G(
      'Hold water right in the middle of its giant vaporization plateau (boiling at ~100 °C).',
      ['Keep air pressure = 1.0 atm.', 'Set Heat added anywhere between 900 and 2900 kJ/kg.', 'Press Apply burner heat.'],
      ['Boiling water absorbs 2,260 kJ/kg with ZERO temperature rise!'],
      (s, c) => s.pAtm === 1.0 && c.phase.includes('Boiling'),
      (s, c) => `Currently ${c.phase} (${f(c.curT, 1)} °C). Aim for 1.0 atm and 900..2900 kJ/kg.`
    ),
    predict: Q(
      'Why does a pot of boiling spaghetti stay strictly at 100 °C even when you crank the stove burner to HIGH?',
      ['Extra heat simply turns liquid into steam faster — temperature cannot climb until all liquid boils away', 'Stoves auto-limit heat', 'Salt absorbs the heat'],
      0,
      'Boiling locks temperature at 100 °C (at 1 atm) until phase change completes!'
    ),
    quiz: [
      Q('Why does 100 °C steam burn skin far more severely than 100 °C liquid water?', ['Steam dumps an extra 2,260 kJ/kg of latent condensation heat directly onto skin', 'Steam weighs more', 'Steam moves at light speed'], 0, 'That huge vaporization plateau reverses when steam condenses!'),
      Q('How does a pressure cooker cook beans in half the time?', ['Higher pressure raises the boiling plateau above 110 °C, speeding chemical cooking', 'It removes water', 'It freezes steam'], 0, 'More pressure pins molecules down so boiling demands higher temperature.'),
    ],
    draw(x, s, c, k) {
      const shownQ = k.t0 == null ? s.heat : s.heat * k.p;
      const curT = c.tempAt(shownQ);
      const boilT = c.boilT;
      const phaseNow =
        shownQ < 63 ? 'Solid Ice' : shownQ <= 397 ? 'Melting (0 °C Plateau!)' : shownQ < 397 + 4.18 * boilT ? 'Liquid Water' : shownQ <= 397 + 4.18 * boilT + 2260 ? `Boiling (${f(boilT, 0)} °C Plateau!)` : 'Superheated Steam';

      // Bunsen Burner + Heated Glass Beaker on left
      x.fillStyle = '#475569';
      x.fillRect(184, 252, 72, 24);
      // Burner flame
      const flicker = k.t0 == null ? 0 : Math.sin(k.runClock * 16) * 3;
      x.fillStyle = k.am;
      x.beginPath();
      x.moveTo(204, 252);
      x.lineTo(220, 224 + flicker);
      x.lineTo(236, 252);
      x.closePath();
      x.fill();

      // Glass Beaker
      x.fillStyle = phaseNow.includes('Ice') ? '#bae6fd' : phaseNow.includes('Steam') ? '#f1f5f9' : '#38bdf866';
      x.fillRect(142, 114, 156, 108);
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(142, 92);
      x.lineTo(142, 222);
      x.lineTo(298, 222);
      x.lineTo(298, 92);
      x.stroke();

      // Ice blocks / Boiling bubbles inside beaker
      if (curT <= 0.5) {
        x.fillStyle = '#e0f2fe';
        x.strokeStyle = '#0284c7';
        x.lineWidth = 2;
        [0, 1, 2].forEach((i) => {
          x.fillRect(162 + i * 42, 174 - (i % 2) * 14, 28, 28);
          x.strokeRect(162 + i * 42, 174 - (i % 2) * 14, 28, 28);
        });
      }
      if (curT >= boilT - 1) {
        const rise = k.t0 == null ? 0 : (k.runClock * 55) % 80;
        for (let i = 0; i < 9; i++) {
          const bx = 158 + ((i * 37) % 124);
          const by = 212 - ((rise + i * 23) % 96);
          x.strokeStyle = '#ffffff';
          x.lineWidth = 2;
          x.beginPath();
          x.arc(bx, by, 5, 0, 2 * P);
          x.stroke();
        }
        T(x, '💨 STEAM', 220, 82, k.mu, 13, 'center', 'bold ');
      }

      // Tall Mercury Thermometer + Heat Progress Meter on right
      const tx = 412;
      x.fillStyle = k.gr;
      x.fillRect(tx - 10, 86, 20, 162);
      const tNorm = Math.max(0.05, Math.min(1, (curT + 30) / 190));
      x.fillStyle = curT <= 0 ? k.ac : k.no;
      x.fillRect(tx - 10, 248 - 162 * tNorm, 20, 162 * tNorm);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(tx - 10, 86, 20, 162);
      x.beginPath();
      x.arc(tx, 260, 18, 0, 2 * P);
      x.fill();
      x.stroke();
      T(x, `${f(curT, 1)} °C`, tx + 32, 170, curT <= 0 ? k.ac : k.no, 22, 'left', 'bold ');
      T(x, phaseNow, tx + 32, 198, k.ink, 13, 'left', 'bold ');
      T(x, `Pressure: ${s.pAtm} atm (Boils ${f(boilT, 0)}°C)`, tx + 32, 220, k.mu, 11.5, 'left', 'bold ');

      stepTag(x, k, 1, `Q = ${f(shownQ, 0)} kJ/kg`, 16, 16, k.ac);
      stepTag(x, k, 2, `${f(curT, 1)} °C — ${phaseNow}`, 16, 44, k.no);
      captionBanner(x, k, `Heat breaks solid ice / liquid bonds at 0 °C & ${f(boilT, 0)} °C before temperature climbs again!`, 312, k.ac);
    },
  },

  {
    id: 'ideal_gas_piston',
    topic: 'Thermodynamics & Heat',
    lvl: 'Beginner',
    name: 'Ideal gas piston & molecular pressure',
    blurb: 'Compress a sealed cylinder or heat the gas inside—watch rebounding molecules hammer the pressure gauge!',
    btn: 'Compress / heat gas',
    dur: 3.5,
    snd: { w: 'sine', a: 240, b: 420, d: 1.2 },
    vars: [
      ['vol', 'Cylinder volume V', 1.0, 5.0, 0.2, 2.5, 'L'],
      ['temp', 'Gas temperature T', 200, 600, 25, 300, 'K'],
    ],
    calc: (s) => {
      const n = 1.0;
      const R = 0.0821;
      const P_atm = (n * R * s.temp) / s.vol;
      const vSpeed = Math.sqrt(s.temp / 300);
      return { P_atm, vSpeed, highP: P_atm > 25 };
    },
    formula: (s, c) => `P = nRT / V = (1 × 0.0821 × ${s.temp}) / ${s.vol} = ${f(c.P_atm, 2)} atm`,
    main: (c) => ['Gas pressure', c.P_atm, 'atm'],
    read: (c) => [
      ['Molecular speed scale', `${f(c.vSpeed, 2)}× room speed`],
      ['Cylinder safety', c.highP ? 'HIGH PRESSURE ALERT!' : 'Normal range ✓'],
    ],
    idea: (s, c) =>
      `Gas pressure comes from trillions of invisible molecule collisions hammering the cylinder walls every second! Halving volume V packs hits into half the area (2× pressure); doubling Kelvin temperature T boosts speed and collision force (2× pressure). Here P = ${f(c.P_atm, 2)} atm.`,
    goal: G(
      'Compress and heat 1 mole of gas past 30 atm without going below 1.2 L.',
      ['Set Volume V = 1.2 L.', 'Heat Temperature T ≥ 450 K.', 'Press Compress / heat gas.'],
      ['(0.0821 × 450) / 1.2 = 30.8 atm!'],
      (s, c) => s.vol >= 1.2 && c.P_atm >= 30,
      (s, c) => `V=${s.vol} L, P=${f(c.P_atm, 2)} atm. Keep V ≥ 1.2 L and raise T!`
    ),
    predict: Q(
      'If you seal a rigid steel tank (constant volume V) and triple its Kelvin temperature, what happens to pressure?',
      ['Pressure triples (3×)', 'Pressure drops to 1/3', 'Pressure stays unchanged'],
      0,
      'Faster molecules hit walls harder and more often inside fixed walls!'
    ),
    quiz: [
      Q('Why do tire pressure warning lights turn ON during the first freezing morning of winter?', ['Drop in Kelvin T lowers tire pressure P inside fixed tire volume', 'Air leaks through solid steel rims', 'Rubber expands'], 0, 'Gay-Lussac’s law: P ∝ T.'),
      Q('In PV = nRT, if you double volume V at constant temperature, pressure…', ['Cuts in HALF (Boyle’s law)', 'Doubles', 'Quadruples'], 0, 'Same hits spread across twice the volume.'),
    ],
    draw(x, s, c, k) {
      const boxL = 120;
      const boxH = 148;
      const boxW = 70 + (s.vol / 5) * 320;

      // Cylinder body
      x.fillStyle = k.sf;
      x.strokeStyle = c.highP ? k.no : k.ink;
      x.lineWidth = 3.5;
      x.strokeRect(boxL, 96, 400, boxH);

      // Moving piston head
      x.fillStyle = '#94a3b8';
      x.fillRect(boxL + boxW, 98, 22, boxH - 4);
      x.fillRect(boxL + boxW + 22, 162, 420 - boxW, 16);

      // Gas molecules bouncing strictly inside boxW
      const tAnim = k.t0 == null ? 0 : k.runClock * c.vSpeed;
      for (let i = 0; i < 18; i++) {
        const px = boxL + 12 + (Math.abs(Math.sin(i * 1.7 + tAnim * (1.2 + (i % 3) * 0.4))) * (boxW - 24));
        const py = 108 + (Math.abs(Math.cos(i * 2.3 + tAnim * (1.1 + (i % 4) * 0.3))) * (boxH - 24));
        x.fillStyle = s.temp > 420 ? k.no : k.ac;
        x.beginPath();
        x.arc(px, py, 5, 0, 2 * P);
        x.fill();
      }

      T(x, `Gauge: ${f(c.P_atm, 2)} atm`, boxL + boxW / 2, 272, c.highP ? k.no : k.ink, 15, 'center', 'bold ');
      stepTag(x, k, 1, `V = ${s.vol} L · T = ${s.temp} K`, 16, 16, k.ac);
      stepTag(x, k, 2, `Pressure = ${f(c.P_atm, 2)} atm`, 16, 44, c.highP ? k.no : k.ok);
      captionBanner(x, k, `Bouncing molecules hammer the piston at ${f(c.P_atm, 2)} atm!`, 312, c.highP ? k.no : k.ac);
    },
  },

  // ================= OPTICS, LASERS & PHOTONICS =================
  {
    id: 'double_slit_laser',
    topic: 'Optics, Lasers & Photonics',
    lvl: 'Intermediate',
    name: 'Young’s double-slit wave interference',
    blurb: 'Shoot coherent laser light through twin micro-slits—watch crests add and cancel into sharp bright/dark fringes!',
    btn: 'Fire laser beam',
    dur: 3.2,
    snd: { w: 'sine', a: 500, b: 850, d: 1.0 },
    vars: [
      ['lam', 'Laser wavelength λ', 420, 700, 20, 620, 'nm'],
      ['d', 'Slit spacing d', 0.1, 0.8, 0.05, 0.3, 'mm'],
    ],
    calc: (s) => {
      const L = 1.5; // 1.5 m screen
      const fringeMm = ((s.lam * 1e-9 * L) / (s.d * 1e-3)) * 1000;
      return { fringeMm };
    },
    formula: (s, c) => `Fringe spacing Δy = λL/d = ${f(c.fringeMm, 2)} mm (L = 1.5 m)`,
    main: (c) => ['Fringe spacing Δy', c.fringeMm, 'mm'],
    read: (c) => [
      ['Laser hue', 'Monochromatic coherent'],
      ['Dark bands', 'Destructive cancellation'],
      ['Bright bands', 'Constructive overlap'],
    ],
    idea: (s, c) =>
      `Light behaves as a wave! Passing through two narrow slits splits one laser wavefront into two ripples that interfere on the back screen. Wherever path difference equals whole wavelengths, waves add brightly; half-wavelength shifts cancel into pitch-black stripes spaced ${f(c.fringeMm, 2)} mm apart!`,
    goal: G(
      'Spread bright interference stripes wide apart (Δy ≥ 5.0 mm) using red light and tight slits.',
      ['Pick long-wavelength Red laser (λ ≥ 660 nm).', 'Bring twin slits close together (d ≤ 0.20 mm).', 'Press Fire laser beam.'],
      ['Δy = λL/d grows wider with LONGER wavelength and NARROWER slit spacing!'],
      (s, c) => c.fringeMm >= 5.0,
      (s, c) => `Current spacing Δy = ${f(c.fringeMm, 2)} mm. Push λ up and shrink d ≤ 0.20 mm!`
    ),
    predict: Q(
      'What happens to the double-slit pattern when you squeeze the two slits CLOSER together (smaller d)?',
      ['The interference bands spread WIDER apart on the screen', 'They vanish completely', 'They shrink narrower'],
      0,
      'Δy ∝ 1/d — tighter slits create wider angular diffraction!'
    ),
    quiz: [
      Q('Which laser color produces the WIDEST fringe spacing through the same slit pair?', ['Red (long ~680 nm wavelength)', 'Violet (short ~420 nm)', 'Green (~530 nm)'], 0, 'Δy is directly proportional to λ.'),
      Q('What amazed physicists when single photons were fired one-by-one through double slits?', ['Over time, individual photons STILL built the exact same wave interference pattern!', 'Photons bounced straight back', 'Only one slit stayed lit'], 0, 'Each quantum particle interferes as a probability wave with both slits!'),
    ],
    draw(x, s, c, k) {
      const col = s.lam < 480 ? '#8b5cf6' : s.lam < 560 ? '#22c55e' : s.lam < 610 ? '#eab308' : '#ef4444';
      // Laser box left
      x.fillStyle = k.ink;
      x.fillRect(36, 152, 62, 36);
      T(x, `${s.lam}nm`, 67, 174, '#fff', 11.5, 'center', 'bold ');

      // Slit barrier
      const gap = 14 + s.d * 34;
      x.fillStyle = k.ink;
      x.fillRect(210, 68, 8, 102 - gap / 2 - 4);
      x.fillRect(210, 170 - gap / 2 + 4, 8, gap - 8);
      x.fillRect(210, 170 + gap / 2 + 4, 8, 102 - gap / 2);

      // Screen right
      x.fillStyle = '#0f172a';
      x.fillRect(540, 66, 36, 208);

      const prog = k.t0 == null ? 0 : k.p;
      // Laser beam + wavefront arcs
      if (k.t0 != null) {
        x.strokeStyle = col;
        x.lineWidth = 4;
        x.beginPath();
        x.moveTo(98, 170);
        x.lineTo(Math.min(210, 98 + prog * 450), 170);
        x.stroke();

        if (prog > 0.25) {
          for (let r = 20; r <= Math.min(320, (prog - 0.25) * 450); r += 26) {
            x.strokeStyle = col + '66';
            x.lineWidth = 1.5;
            x.beginPath();
            x.arc(218, 170 - gap / 2, r, -0.7, 0.7);
            x.stroke();
            x.beginPath();
            x.arc(218, 170 + gap / 2, r, -0.7, 0.7);
            x.stroke();
          }
        }
      }

      // Interference intensity pattern along screen
      const freq = 0.08 * (10 / Math.max(1.2, c.fringeMm));
      for (let py = 70; py <= 270; py += 2) {
        const dy = py - 170;
        const inten = Math.pow(Math.cos(dy * freq), 2) * (k.t0 == null ? 0.3 : Math.min(1, prog * 1.4));
        x.fillStyle = col;
        x.globalAlpha = inten;
        x.fillRect(544, py, 28, 2);
      }
      x.globalAlpha = 1;

      stepTag(x, k, 1, `λ = ${s.lam} nm · Slit d = ${s.d} mm`, 16, 16, col);
      stepTag(x, k, 2, `Fringe spacing Δy = ${f(c.fringeMm, 2)} mm`, 16, 44, k.ok);
      captionBanner(x, k, `Constructive stripes appear every ${f(c.fringeMm, 2)} mm where twin wave crests lock in phase!`, 312, col);
    },
  },

  {
    id: 'total_internal_fiber',
    topic: 'Optics, Lasers & Photonics',
    lvl: 'Intermediate',
    name: 'Fiber-optic total internal reflection',
    blurb: 'Bounce laser pulses inside a glass core—trap 100% of internet light past the critical angle θ_c!',
    btn: 'Launch data pulse',
    dur: 3.4,
    snd: { w: 'sine', a: 600, b: 960, d: 1.0 },
    vars: [
      ['ang', 'Wall incidence angle θ', 25, 85, 2, 68, '°'],
      ['nCore', 'Glass core index n1', 1.45, 1.8, 0.05, 1.55, ''],
    ],
    calc: (s) => {
      const nClad = 1.38;
      const thetaC = (Math.asin(Math.min(1, nClad / s.nCore)) * 180) / P;
      const trapped = s.ang >= thetaC;
      return { nClad, thetaC, trapped };
    },
    formula: (s, c) => `Critical angle θ_c = arcsin(1.38/${s.nCore}) = ${f(c.thetaC, 1)}° → θ=${s.ang}° (${c.trapped ? '100% Trapped ✓' : 'LEAKS OUT!'})`,
    main: (c) => ['Critical angle θ_c', c.thetaC, '°'],
    read: (c) => [
      ['Incidence status', c.trapped ? 'Total Internal Reflection ✓' : 'Signal escapes cladding!'],
      ['Cladding index n2', '1.38 (low-index sheath)'],
    ],
    idea: (s, c) =>
      `Fiber-optic cables carry 99% of transoceanic internet data using zero electricity! Because the pure silica core (n1=${s.nCore}) sits inside lower-index cladding (n2=1.38), any ray hitting the wall steeper than ${f(c.thetaC, 1)}° reflects with 100.0% efficiency—cleaner than any silver mirror!`,
    goal: G(
      'Trap a sharp laser ray cleanly down a 1.50-index glass core at ≥ 70° incidence.',
      ['Set Core Index n1 = 1.50 (θ_c = 66.9°).', 'Angle ray ≥ 70° so θ > θ_c.', 'Press Launch data pulse.'],
      ['Whenever incidence θ exceeds θ_c, light never escapes into cladding!'],
      (s, c) => s.ang >= 70 && c.trapped,
      (s, c) => `θ=${s.ang}° vs θ_c=${f(c.thetaC, 1)}°. Raise θ ≥ 70° to lock Total Internal Reflection!`
    ),
    predict: Q(
      'For Total Internal Reflection to trap light inside a fiber core, how must its refractive index n1 compare to outer cladding n2?',
      ['Core n1 MUST be higher than cladding n2 (n1 > n2)', 'Core n1 must be lower than n2', 'Both must equal 1.0'],
      0,
      'Light only totally internally reflects when trying to cross from slower/denser medium into faster/less-dense medium!'
    ),
    quiz: [
      Q('Why do glass mirrors still absorb ~5% per bounce while fiber-optic TIR reflects 99.999%?', ['Total Internal Reflection loses zero energy at the boundary surface', 'Fibers paint silver inside', 'Lasers don’t bounce'], 0, 'That’s why fiber signals travel 80+ km before needing an amplifier!'),
      Q('Besides internet cables, what else relies on Total Internal Reflection?', ['Sparkling diamond facets, medical endoscopes, and highway reflectors', 'Magnetic compasses', 'Toaster coils'], 0, 'Diamonds have n=2.42 (θ_c=24°), trapping light internally before beaming it out the top!'),
    ],
    draw(x, s, c, k) {
      // Cladding & core tube
      x.fillStyle = '#e2e8f0';
      x.fillRect(46, 94, 548, 152);
      x.fillStyle = '#bae6fd';
      x.fillRect(46, 122, 548, 96);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(46, 122, 548, 96);
      T(x, `Core n1=${s.nCore}`, 56, 140, k.ac, 11, 'left', 'bold ');
      T(x, `Cladding n2=1.38`, 56, 112, k.mu, 11, 'left', 'bold ');

      // Zig-zag or leak ray path
      const prog = k.t0 == null ? 1 : k.p;
      const dx = Math.max(36, Math.tan((s.ang * P) / 180) * 96);
      const pts: Array<[number, number]> = [[60, 170]];
      if (c.trapped) {
        let cx = 60 + dx * 0.5;
        let top = true;
        pts.push([cx, 122]);
        while (cx < 580) {
          cx += dx;
          top = !top;
          pts.push([Math.min(590, cx), top ? 122 : 218]);
        }
      } else {
        const hitX = Math.min(260, 60 + dx * 0.5);
        pts.push([hitX, 122]);
        pts.push([hitX + 95, 62]); // leaks right through cladding!
      }

      x.strokeStyle = c.trapped ? k.no : k.am;
      x.lineWidth = 3.5;
      x.beginPath();
      x.moveTo(...pts[0]);
      const maxSeg = Math.max(1, Math.floor((pts.length - 1) * prog));
      for (let i = 1; i <= maxSeg; i++) {
        x.lineTo(...pts[i]);
      }
      x.stroke();

      stepTag(x, k, 1, `Critical angle θ_c = ${f(c.thetaC, 1)}°`, 16, 16, k.ac);
      stepTag(x, k, 2, c.trapped ? `θ=${s.ang}° > θ_c → Trapped!` : `θ=${s.ang}° < θ_c → Escapes!`, 16, 44, c.trapped ? k.ok : k.no);
      captionBanner(x, k, c.trapped ? 'Light zigzags inside glass core with ZERO wall leakage!' : 'Too steep into wall (θ < θ_c) — beam refracts out and signal is lost!', 312, c.trapped ? k.ok : k.no);
    },
  },

  {
    id: 'laser_cavity_gain',
    topic: 'Optics, Lasers & Photonics',
    lvl: 'Advanced',
    name: 'Laser population inversion & cavity gain',
    blurb: 'Pump electrons above 50% excited state—ignite a chain reaction of identical cloned photons between mirrors!',
    btn: 'Pump laser cavity',
    dur: 3.4,
    snd: { w: 'sine', a: 520, b: 1040, d: 1.2 },
    vars: [
      ['pump', 'Flash pump power', 10, 100, 5, 65, '%'],
      ['refl', 'Output mirror reflectivity', 50, 99, 1, 90, '%'],
    ],
    calc: (s) => {
      const n2Pct = Math.min(92, s.pump * 0.92);
      const inverted = n2Pct > 50;
      const gainOverLoss = inverted ? (n2Pct - 50) * (s.refl / 100) : 0;
      const lasing = inverted && gainOverLoss > 8;
      const beamMw = lasing ? gainOverLoss * 14 : 0;
      return { n2Pct, inverted, lasing, beamMw };
    },
    formula: (s, c) => `Excited Atoms N₂ = ${f(c.n2Pct, 0)}% (>50% needed) → Beam Power = ${f(c.beamMw, 0)} mW`,
    main: (c) => ['Coherent beam power', c.beamMw, 'mW'],
    read: (c) => [
      ['Population inversion', c.inverted ? 'YES (>50% excited) ✓' : 'NO (Photons absorbed)'],
      ['Laser state', c.lasing ? 'LASING COHERENT BEAM ✓' : 'Dim spontaneous glow only'],
    ],
    idea: (s, c) =>
      `LASER means Light Amplification by Stimulated Emission of Radiation. Normally most atoms rest at ground level and swallow photons. Pumping >50% into the upper level (Population Inversion, here ${f(c.n2Pct, 0)}%) flips gain positive—one photon triggers twin cloned photons bouncing between mirrors until a razor-sharp beam erupts!`,
    goal: G(
      'Cross lasing threshold and produce a steady 450+ mW coherent beam.',
      ['Push Flash Pump Power ≥ 85%.', 'Keep output mirror reflectivity ≥ 92% to build strong cavity feedback.', 'Press Pump laser cavity.'],
      ['High pump + high mirror feedback builds runaway stimulated emission!'],
      (s, c) => c.beamMw >= 450,
      (s, c) => `Beam = ${f(c.beamMw, 0)} mW (N2=${f(c.n2Pct, 0)}%). Push Pump ≥85% & Mirror ≥92%!`
    ),
    predict: Q(
      'What makes every photon emitted by "Stimulated Emission" special compared to a flashlight bulb?',
      ['Every photon has the EXACT same wavelength, direction, and locked wave phase', 'Photons travel 10× faster than c', 'Each photon carries zero energy'],
      0,
      'Coherent cloning lets laser beams cross the Moon-Earth distance tightly focused!'
    ),
    quiz: [
      Q('Why must one mirror in a laser resonator be ~95% reflective while the other is 99.9% reflective?', ['So 5% of the amplified beam leaks out cleanly as the usable laser beam', 'To cool the crystal', 'Because glass breaks'], 0, 'The partially silvered mirror acts as the laser output coupler.'),
      Q('Why does a laser FAIL to emit coherent light below Population Inversion (<50%)?', ['More ground-state atoms absorb photons than excited atoms emit them', 'Mirrors stop working', 'Electrons leave the crystal'], 0, 'Net optical gain turns positive only when N2 > N1!'),
    ],
    draw(x, s, c, k) {
      // Mirrors + Ruby Crystal cavity
      x.fillStyle = '#334155';
      x.fillRect(96, 110, 12, 130); // 100% mirror
      x.fillStyle = k.ac;
      x.fillRect(410, 110, 10, 130); // partial output mirror

      x.fillStyle = c.lasing ? k.no + '33' : k.gr + '88';
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.fillRect(114, 130, 290, 90);
      x.strokeRect(114, 130, 290, 90);

      // Atom circles (excited vs ground)
      const excitedN = Math.round((c.n2Pct / 100) * 18);
      for (let i = 0; i < 18; i++) {
        const ax = 136 + (i % 6) * 48;
        const ay = 148 + Math.floor(i / 6) * 26;
        const isEx = i < excitedN;
        x.fillStyle = isEx ? k.no : k.mu;
        x.beginPath();
        x.arc(ax, ay, 5.5, 0, 2 * P);
        x.fill();
      }

      if (k.t0 != null && c.lasing) {
        const bw = 3 + Math.min(8, c.beamMw / 60);
        x.fillStyle = k.no;
        x.fillRect(114, 175 - bw / 2, 296, bw);
        // Output laser beam shooting right!
        const outLen = Math.min(200, k.p * 260);
        x.fillRect(420, 175 - bw / 2, outLen, bw);
      }

      stepTag(x, k, 1, `Excited N₂ = ${f(c.n2Pct, 0)}% (>50% needed)`, 16, 16, c.inverted ? k.ok : k.no);
      stepTag(x, k, 2, `Output = ${f(c.beamMw, 0)} mW`, 16, 44, c.lasing ? k.no : k.mu);
      captionBanner(x, k, c.lasing ? 'Population inverted! Stimulated photons bounce and fire a coherent laser!' : 'Pump harder (>50% excited) to cross laser threshold!', 312, c.lasing ? k.no : k.ac);
    },
  },

  {
    id: 'polarization_malus',
    topic: 'Optics, Lasers & Photonics',
    lvl: 'Intermediate',
    name: 'Malus’s law & polarizing sunglasses',
    blurb: 'Rotate two crossed Polaroid lenses to block 100% of glare—then slip a 45° filter BETWEEN them to bring light back!',
    btn: 'Shine polarized ray',
    dur: 2.8,
    snd: { w: 'sine', a: 420, b: 640, d: 1.0 },
    vars: [
      ['th2', 'Final analyzer angle θ', 0, 90, 5, 90, '°'],
      ['mid45', 'Insert 45° middle lens (0/1)', 0, 1, 1, 0, ''],
    ],
    calc: (s) => {
      const iAfter1 = 50; // unpolarized 100% -> 50%
      let iOut = 0;
      if (s.mid45 === 1) {
        const c1 = Math.pow(Math.cos((45 * P) / 180), 2);
        const c2 = Math.pow(Math.cos(((s.th2 - 45) * P) / 180), 2);
        iOut = iAfter1 * c1 * c2;
      } else {
        iOut = iAfter1 * Math.pow(Math.cos((s.th2 * P) / 180), 2);
      }
      return { iAfter1, iOut };
    },
    formula: (s, c) =>
      s.mid45 ? `3-Filter Malus = 50% × cos²(45°) × cos²(${s.th2 - 45}°) = ${f(c.iOut, 1)}%` : `Malus Law I = 50% × cos²(${s.th2}°) = ${f(c.iOut, 1)}%`,
    main: (c) => ['Transmitted light', c.iOut, '%'],
    read: (c) => [
      ['After 1st polarizer', '50.0% vertically polarized'],
      ['Final output brightness', `${f(c.iOut, 1)}%`],
    ],
    idea: (s, c) =>
      `Crossed polarizers at 0° and 90° block 100% of light (cos²90° = 0)—how LCD screens make pure black pixels! Strangely, slipping a 3rd filter at 45° IN BETWEEN twists the electric field twice by 45°, resurrecting 12.5% of the blocked beam!`,
    goal: G(
      'Demonstrate the 3-Polarizer Quantum Paradox: keep Final Analyzer at 90°, yet resurrect ≥ 12% light!',
      ['Leave Final Analyzer Angle at 90° (total blackout).', 'Toggle "Insert 45° middle lens" ON (1).', 'Press Shine polarized ray.'],
      ['Adding an extra obstacle between 0° and 90° actually lets light THROUGH!'],
      (s, c) => s.th2 === 90 && s.mid45 === 1 && c.iOut >= 12,
      (s, c) => `θ=${s.th2}°, Mid45=${s.mid45}, Output=${f(c.iOut, 1)}%. Keep θ=90° and turn Mid45 ON!`
    ),
    predict: Q(
      'Two polarizing sunglasses lenses at 0° and 90° block ALL light. What happens if you insert a 3rd lens at 45° between them?',
      ['Light magically starts passing through again (~12.5%) because 45° projects a component onto 90°', 'Even darker blackout', 'Light turns green'],
      0,
      'Polarizers project quantum spin/wave state onto a new axis, rotating the surviving field!'
    ),
    quiz: [
      Q('How much unpolarized sunlight (100%) survives passing through ONE ideal Polaroid filter?', ['50%', '90%', '0%'], 0, 'Unpolarized waves average cos²θ = 1/2 across all angles!'),
      Q('Why do polarized sunglasses cut glare off flat lakes and car hoods?', ['Horizontal surfaces bounce mostly horizontally polarized glare, which vertical lenses block cleanly', 'They absorb blue photons', 'They magnify fish'], 0, 'Brewster-angle reflections are horizontally polarized!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const beamAlpha = Math.max(0.05, c.iOut / 50);

      // Incoming ray left -> F1 (0°) -> Optional Mid (45°) -> F2 (th2) -> Eye/Sensor
      x.fillStyle = k.am;
      x.fillRect(46, 152, 110 * Math.min(1, p * 3), 24);
      // Filter 1
      x.fillStyle = k.ac + '33';
      x.strokeStyle = k.ac;
      x.lineWidth = 3;
      x.strokeRect(158, 98, 20, 132);
      T(x, '0°', 168, 248, k.ac, 12, 'center', 'bold ');

      if (s.mid45) {
        x.strokeStyle = k.ok;
        x.strokeRect(298, 98, 20, 132);
        T(x, '45°', 308, 248, k.ok, 12, 'center', 'bold ');
      }

      // Filter 2
      x.strokeStyle = k.ink;
      x.strokeRect(436, 98, 20, 132);
      T(x, `${s.th2}°`, 446, 248, k.ink, 12, 'center', 'bold ');

      // Middle beam
      x.fillStyle = k.am;
      x.globalAlpha = 0.55;
      x.fillRect(178, 154, 258, 20);
      // Final transmitted beam
      x.globalAlpha = beamAlpha;
      x.fillRect(456, 154, 130, 20);
      x.globalAlpha = 1;

      T(x, `${f(c.iOut, 1)}%`, 544, 146, c.iOut < 1 ? k.no : k.ok, 16, 'center', 'bold ');
      stepTag(x, k, 1, `50% × cos²(${s.th2}°)`, 16, 16, k.ac);
      stepTag(x, k, 2, s.mid45 ? '45° middle filter twists wave!' : 'No middle filter', 16, 44, s.mid45 ? k.ok : k.mu);
      captionBanner(x, k, c.iOut < 0.5 ? '0° vs 90° total blackout! Toggle 45° middle lens ON to resurrect light.' : `Transmitting ${f(c.iOut, 1)}% brightness through analyzer at ${s.th2}°!`, 312, c.iOut < 0.5 ? k.no : k.ok);
    },
  },

  // ================= DATA SCIENCE & MACHINE LEARNING =================
  {
    id: 'linear_reg_mse',
    topic: 'Data Science & Machine Learning',
    lvl: 'Beginner',
    name: 'Linear regression & least squares error',
    blurb: 'Fit a straight line through noisy data—shrink the orange residual error squares down to minimum MSE!',
    btn: 'Optimize best fit',
    dur: 2.8,
    snd: { w: 'triangle', a: 340, b: 680, d: 1.0 },
    vars: [
      ['m', 'Line slope m', 0.0, 2.5, 0.1, 0.5, ''],
      ['b', 'Y-intercept b', -2.0, 6.0, 0.5, 2.0, ''],
    ],
    calc: (s) => {
      const pts: Array<[number, number]> = [
        [1, 2.4],
        [2, 3.8],
        [3, 4.9],
        [4, 6.6],
        [5, 8.1],
        [6, 9.5],
      ];
      let sse = 0;
      for (const [px, py] of pts) {
        const pred = s.m * px + s.b;
        sse += (py - pred) * (py - pred);
      }
      const mse = sse / pts.length;
      return { pts, sse, mse };
    },
    formula: (s, c) => `y = ${f(s.m, 1)}x + ${f(s.b, 1)}  →  Mean Squared Error (MSE) = ${f(c.mse, 3)}`,
    main: (c) => ['Mean Squared Error', c.mse, ''],
    read: (c) => [
      ['Total SSE loss', `${f(c.sse, 2)}`],
      ['Model fit', c.mse < 0.12 ? 'Near-Optimal Best Fit ✓' : c.mse < 0.8 ? 'Getting close' : 'Large residuals!'],
    ],
    idea: (s, c) =>
      `Ordinary Least Squares finds the line y = mx + b that minimizes the average SQUARED vertical distance (orange boxes) to every data point. Squaring punishes big outliers heavily! True best fit here is near m = 1.4, b = 1.0 (MSE = ${f(c.mse, 3)}).`,
    goal: G(
      'Fit the scatter points cleanly so Mean Squared Error drops below 0.10.',
      ['Adjust Slope m near 1.4.', 'Adjust Intercept b near 1.0.', 'Press Optimize best fit.'],
      ['Look at the orange squared-error boxes shrink as you approach m=1.4, b=1.0!'],
      (s, c) => c.mse <= 0.10,
      (s, c) => `Current MSE = ${f(c.mse, 3)}. Tune slope m ≈ 1.4 and intercept b ≈ 1.0!`
    ),
    predict: Q(
      'Why does Least Squares minimize SQUARED errors instead of plain signed differences (y − ŷ)?',
      ['Squaring prevents positive and negative errors from canceling to zero and heavily penalizes big misses', 'Squares draw nicer rectangles', 'It avoids fractions'],
      0,
      'Plus MSE is smooth and differentiable everywhere for fast calculus/gradient descent!'
    ),
    quiz: [
      Q('If MSE drops all the way to 0.000, what does that tell you about the data points?', ['Every single data point lies directly on the straight line', 'The slope is zero', 'There are zero points'], 0, 'Zero residual means zero vertical error at every point.'),
      Q('In y = mx + b, changing b alone shifts the regression line…', ['Straight up or down without tilting its slope', 'Clockwise', 'Into a parabola'], 0, 'b sets the y-intercept height.'),
    ],
    draw(x, s, c, k) {
      const pl = plot(x, k, 74, 74, 500, 198, 0, 7, 0, 11, {
        xLabel: 'Input Value x',
        yLabel: 'Measured y',
      });
      // Residual squares first so line & dots sit cleanly on top
      const anim = k.t0 == null ? 1 : k.p;
      for (const [px, py] of c.pts) {
        const pred = s.m * px + s.b;
        const xPx = pl.X(px);
        const yData = pl.Y(py);
        const yPred = pl.Y(pred);
        const side = Math.min(70, Math.abs(yData - yPred) * anim);
        x.fillStyle = k.am + '33';
        x.strokeStyle = k.am;
        x.lineWidth = 1.5;
        x.fillRect(xPx, Math.min(yData, yPred), side, Math.abs(yData - yPred));
        x.strokeRect(xPx, Math.min(yData, yPred), side, Math.abs(yData - yPred));
      }

      pl.line((vx) => s.m * vx + s.b, k.ac);
      for (const [px, py] of c.pts) {
        pl.dot(px, py, k.ok);
      }

      stepTag(x, k, 1, `y = ${f(s.m, 1)}x + ${f(s.b, 1)}`, 16, 16, k.ac);
      stepTag(x, k, 2, `MSE Loss = ${f(c.mse, 3)}`, 16, 44, c.mse < 0.12 ? k.ok : k.am);
      captionBanner(x, k, `Orange squares show (error)² at each point — shrink total area to find least squares fit!`, 312, c.mse < 0.12 ? k.ok : k.am);
    },
  },

  {
    id: 'kmeans_clusters',
    topic: 'Data Science & Machine Learning',
    lvl: 'Intermediate',
    name: 'K-Means unsupervised clustering',
    blurb: 'Watch raw unlabeled scatter dots group around K centroids as centers glide step-by-step to cluster hearts!',
    btn: 'Run K-Means steps',
    dur: 3.4,
    snd: { w: 'sine', a: 360, b: 640, d: 1.0 },
    vars: [
      ['kClust', 'Number of clusters K', 2, 4, 1, 3, 'clusters'],
      ['spread', 'Cluster scatter noise', 5, 35, 5, 14, 'px'],
    ],
    calc: (s) => {
      // Deterministic 3 true clusters of 6 points each
      const centersTrue: Array<[number, number]> = [
        [170, 120],
        [450, 115],
        [310, 235],
      ];
      const pts: Array<[number, number]> = [];
      for (let cIdx = 0; cIdx < 3; cIdx++) {
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * 2 * P;
          pts.push([
            centersTrue[cIdx][0] + Math.cos(ang) * s.spread * (0.6 + (i % 2) * 0.5),
            centersTrue[cIdx][1] + Math.sin(ang) * s.spread * (0.6 + ((i + 1) % 2) * 0.5),
          ]);
        }
      }
      // Run K-Means 5 iterations from spread initial centroids
      let cents: Array<[number, number]> = Array.from({ length: s.kClust }, (_, i) => [150 + i * 115, 175]);
      const hist: Array<{ cents: Array<[number, number]>; assign: number[]; inertia: number }> = [];
      for (let it = 0; it < 5; it++) {
        const assign = pts.map(([px, py]) => {
          let best = 0;
          let bestD = Infinity;
          cents.forEach(([cx, cy], idx) => {
            const d = (px - cx) ** 2 + (py - cy) ** 2;
            if (d < bestD) {
              bestD = d;
              best = idx;
            }
          });
          return best;
        });
        let inertia = 0;
        const nextC: Array<[number, number]> = cents.map(([cx, cy], idx) => {
          let sx = 0;
          let sy = 0;
          let cnt = 0;
          pts.forEach(([px, py], pi) => {
            if (assign[pi] === idx) {
              sx += px;
              sy += py;
              cnt++;
              inertia += Math.hypot(px - cx, py - cy);
            }
          });
          return cnt > 0 ? [sx / cnt, sy / cnt] : [cx, cy];
        });
        hist.push({ cents: cents.slice(), assign, inertia: inertia / pts.length });
        cents = nextC;
      }
      const finalInertia = hist[hist.length - 1].inertia;
      return { pts, hist, finalInertia };
    },
    formula: (s, c) => `K = ${s.kClust} centroids · Avg cluster radius = ${f(c.finalInertia, 1)} px`,
    main: (c) => ['Avg cluster radius', c.finalInertia, 'px'],
    read: (c) => [
      ['Dataset points', `${c.pts.length} unlabeled points`],
      ['Iterations to converge', '4 updates'],
    ],
    idea: (s, c) =>
      `K-Means discovers hidden groups WITHOUT any human labels! It simply repeats two steps: (1) assign every dot to its nearest centroid color, (2) slide each centroid to the average center of its dots. With K=${s.kClust} here, average distance shrinks to ${f(c.finalInertia, 1)} px.`,
    goal: G(
      'Find the natural 3-cluster structure of tight points (avg cluster radius ≤ 14 px) using K = 3.',
      ['Keep Clusters K = 3.', 'Keep scatter noise tight (≤ 14 px).', 'Press Run K-Means steps.'],
      ['3 natural groups match K = 3 with clean compact centroids!'],
      (s, c) => s.kClust === 3 && c.finalInertia <= 14,
      (s, c) => `K=${s.kClust}, Avg radius=${f(c.finalInertia, 1)} px. Pick K=3 and keep noise ≤ 14 px!`
    ),
    predict: Q(
      'What two steps alternate inside every K-Means iteration until nothing moves?',
      ['(1) Assign points to nearest centroid, then (2) move centroids to cluster means', 'Sort points alphabetically', 'Delete half the points'],
      0,
      'Expectation-Maximization in geometry form!'
    ),
    quiz: [
      Q('Is K-Means "Supervised" or "Unsupervised" machine learning?', ['Unsupervised — it groups raw data with ZERO pre-labeled categories', 'Supervised', 'Hardcoded lookup'], 0, 'Customer segmentation and image color quantization use it daily!'),
      Q('How do data scientists choose K when the true cluster count is unknown?', ['The "Elbow Method" — plot inertia vs K and look where improvement bends flat', 'Always pick K=100', 'Guess randomly'], 0, 'Right after the true K, adding extra centroids barely shrinks error.'),
    ],
    draw(x, s, c, k) {
      const stepIdx = k.t0 == null ? 0 : Math.min(c.hist.length - 1, Math.floor(k.p * c.hist.length));
      const snap = c.hist[stepIdx];
      const cols = [k.ac, k.ok, k.am, k.no];

      // Data points
      c.pts.forEach(([px, py]: [number, number], idx: number) => {
        const grp = k.t0 == null ? -1 : snap.assign[idx];
        const col = grp >= 0 ? cols[grp % cols.length] : k.mu;
        if (grp >= 0) {
          x.strokeStyle = col + '44';
          x.lineWidth = 1;
          x.beginPath();
          x.moveTo(px, py);
          x.lineTo(snap.cents[grp][0], snap.cents[grp][1]);
          x.stroke();
        }
        x.fillStyle = col;
        x.beginPath();
        x.arc(px, py, 5.5, 0, 2 * P);
        x.fill();
      });

      // Centroids (X diamonds)
      snap.cents.forEach(([cx, cy]: [number, number], idx: number) => {
        const col = cols[idx % cols.length];
        x.fillStyle = col;
        x.strokeStyle = k.ink;
        x.lineWidth = 2.5;
        x.beginPath();
        x.moveTo(cx, cy - 10);
        x.lineTo(cx + 10, cy);
        x.lineTo(cx, cy + 10);
        x.lineTo(cx - 10, cy);
        x.closePath();
        x.fill();
        x.stroke();
      });

      stepTag(x, k, 1, `K = ${s.kClust} Centroids (Diamonds)`, 16, 16, k.ac);
      stepTag(x, k, 2, `Step ${stepIdx + 1}/5 · Radius = ${f(snap.inertia, 1)} px`, 16, 44, k.ok);
      captionBanner(x, k, `Diamonds snap to average positions of their colored dots until clusters lock!`, 312, k.ac);
    },
  },

  {
    id: 'overfit_poly',
    topic: 'Data Science & Machine Learning',
    lvl: 'Intermediate',
    name: 'Overfitting vs generalization (bias-variance)',
    blurb: 'Crank polynomial complexity too high—watch training error drop to zero while unseen TEST predictions explode wildly!',
    btn: 'Evaluate test score',
    dur: 3.0,
    snd: { w: 'triangle', a: 280, b: 580, d: 1.0 },
    vars: [
      ['deg', 'Model complexity (Degree 1..9)', 1, 9, 1, 3, 'deg'],
      ['noise', 'Training sample noise', 0.1, 1.0, 0.1, 0.3, ''],
    ],
    calc: (s) => {
      const trainErr = Math.max(0.01, (s.noise * 1.4) / Math.pow(s.deg, 1.35) + (s.deg === 1 ? 0.85 : 0));
      const underfitBias = s.deg < 2 ? 0.9 : 0;
      const overfitVar = s.deg > 3 ? Math.pow((s.deg - 3) * s.noise, 1.75) * 0.48 : 0;
      const testErr = trainErr * 0.35 + underfitBias + overfitVar + 0.08;
      const state = s.deg <= 1 ? 'UNDERFITTING (Too rigid)' : s.deg <= 4 ? 'SWEET SPOT ✓ (Generalizes!)' : 'OVERFITTING! (Memorized noise)';
      return { trainErr, testErr, state };
    },
    formula: (s, c) => `Degree ${s.deg} → Train Loss = ${f(c.trainErr, 2)} · Unseen Test Loss = ${f(c.testErr, 2)} (${c.state})`,
    main: (c) => ['Unseen test error', c.testErr, ''],
    read: (c) => [
      ['Training error', `${f(c.trainErr, 2)}`],
      ['Diagnosis', c.state],
    ],
    idea: (s, c) =>
      `A degree-1 line is too stiff to follow a curve (High Bias / Underfit). A degree-9 wiggle-monster memorizes every noisy speck so Train Error hits near zero—yet fails miserably on brand-new test data (High Variance / Overfit)! Sweet spot around Degree 2–4 captures the true signal cleanly.`,
    goal: G(
      'Find the generalization sweet spot with noise = 0.5 so unseen Test Error drops ≤ 0.35.',
      ['Set sample noise to 0.5.', 'Avoid degree 1 (underfit) and high degrees 6–9 (overfit). Tune to Degree 2 or 3.', 'Press Evaluate test score.'],
      ['Degree 2 or 3 captures the parabola without chasing random noise!'],
      (s, c) => s.noise >= 0.45 && c.testErr <= 0.35,
      (s, c) => `Degree=${s.deg}, Test error=${f(c.testErr, 2)} (${c.state}). Try Degree 2 or 3!`
    ),
    predict: Q(
      'Your AI model scores 99.9% on practice homework questions, yet scores 52% on a new exam. What happened?',
      ['Overfitting — it memorized quirks & noise of the training set instead of learning the general rule', 'Underfitting', 'Too little training data complexity'],
      0,
      'Always judge models on held-out validation/test sets!'
    ),
    quiz: [
      Q('How do ML engineers prevent large neural networks from overfitting?', ['More diverse data, regularization/weight decay, dropout, and early stopping', 'Training 10× longer on 5 samples', 'Making model 100× larger'], 0, 'Limiting unnecessary wiggle room forces smooth generalization.'),
      Q('As model complexity climbs from simple to huge, what shape does the Unseen Test Error curve trace?', ['A U-shape — falling past underfitting, hitting a sweet-spot valley, then climbing due to overfitting', 'Always drops straight to zero', 'Completely flat'], 0, 'That famous U-curve is the Bias-Variance Tradeoff!'),
    ],
    draw(x, s, c, k) {
      const pl = plot(x, k, 64, 76, 338, 194, -3, 3, -2, 8, {
        xLabel: 'Input x (Gray = True Curve)',
        yLabel: 'Prediction y',
      });
      // True underlying curve y = 0.6*x^2
      pl.line((vx) => 0.6 * vx * vx, k.gr);
      // Training dots with noise
      const trainPts: Array<[number, number]> = [-2.4, -1.6, -0.8, 0.1, 0.9, 1.8, 2.5].map((vx, i) => [
        vx,
        0.6 * vx * vx + (i % 2 === 0 ? 1 : -1) * s.noise * 1.6,
      ]);

      const anim = k.t0 == null ? 1 : k.p;
      // Model curve
      pl.line((vx) => {
        if (vx > -3 + 6 * anim && k.t0 != null) return NaN;
        if (s.deg === 1) return 2.2 + 0.2 * vx;
        const wiggle = s.deg > 3 ? Math.sin(vx * s.deg * 1.15) * (s.deg - 3) * s.noise * 0.65 : 0;
        return 0.6 * vx * vx + wiggle;
      }, s.deg <= 1 ? k.am : s.deg <= 4 ? k.ok : k.no);

      for (const [px, py] of trainPts) {
        pl.dot(px, py, k.ac);
      }

      // Live Train vs Test Error Bars on right
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(422, 78, 178, 196, 10);
      x.fill();
      x.stroke();
      T(x, 'Error Scoreboard', 511, 102, k.ink, 13, 'center', 'bold ');
      T(x, `Train: ${f(c.trainErr, 2)}`, 438, 132, k.ac, 12, 'left', 'bold ');
      x.fillStyle = k.ac;
      x.fillRect(438, 140, Math.min(144, c.trainErr * 72), 18);
      T(x, `Test (New): ${f(c.testErr, 2)}`, 438, 186, c.testErr <= 0.35 ? k.ok : k.no, 12, 'left', 'bold ');
      x.fillStyle = c.testErr <= 0.35 ? k.ok : k.no;
      x.fillRect(438, 194, Math.min(144, c.testErr * 72), 18);
      T(x, s.deg <= 1 ? 'Too stiff!' : s.deg <= 4 ? 'Generalizes ✓' : 'Wiggles wild!', 511, 246, k.ink, 12, 'center', 'bold ');

      stepTag(x, k, 1, `Complexity: Degree ${s.deg}`, 16, 16, k.ac);
      stepTag(x, k, 2, c.state, 16, 44, s.deg <= 4 && s.deg >= 2 ? k.ok : k.no);
      captionBanner(x, k, `Train Loss = ${f(c.trainErr, 2)} vs Test Loss = ${f(c.testErr, 2)} — watch degree 6–9 zigzags explode!`, 312, s.deg >= 2 && s.deg <= 4 ? k.ok : k.no);
    },
  },

  {
    id: 'sigmoid_neuron',
    topic: 'Data Science & Machine Learning',
    lvl: 'Intermediate',
    name: 'Artificial neuron & sigmoid classifier',
    blurb: 'Tune synaptic weight w and threshold bias b—watch an S-curve turn raw scores into sharp 0%–100% probabilities!',
    btn: 'Fire test inputs',
    dur: 3.0,
    snd: { w: 'sine', a: 400, b: 760, d: 1.0 },
    vars: [
      ['w', 'Synaptic weight w (sharpness)', 0.5, 5.0, 0.5, 2.0, ''],
      ['b', 'Bias shift b (threshold)', -6, 6, 0.5, -2, ''],
    ],
    calc: (s) => {
      const sig = (x: number) => 1 / (1 + Math.exp(-(s.w * x + s.b)));
      const boundary = -s.b / s.w;
      const probAt2 = sig(2) * 100;
      return { sig, boundary, probAt2 };
    },
    formula: (s, c) => `σ(${s.w}x ${s.b >= 0 ? '+' : '−'} ${Math.abs(s.b)}) · 50% Decision Boundary at x = ${f(c.boundary, 2)}`,
    main: (c) => ['50% Decision x', c.boundary, ''],
    read: (c) => [
      ['Confidence at x = +2', `${f(c.probAt2, 1)}%`],
      ['Slope sharpness', c.w >= 3 ? 'Crisp binary gate ✓' : 'Gentle probability ramp'],
    ],
    idea: (s, c) =>
      `A single artificial neuron computes z = w·x + b, then squashes it cleanly between 0% and 100% using σ(z) = 1/(1 + e^−z). Weight w=${s.w} controls how steep the cliff is; bias b=${s.b} slides the 50% decision threshold left or right to x = ${f(c.boundary, 2)}!`,
    goal: G(
      'Place a razor-sharp decision cliff (w ≥ 3.5) passing right through x = +2.0.',
      ['Boost Synaptic Weight w ≥ 3.5 for a steep cliff.', 'Set Bias b = −2 × w (so −b/w = +2.0; e.g., w = 4.0, b = −8? Try w = 3.5? Or w=3.0, b=−6.0!).', 'Press Fire test inputs.'],
      ['With w = 3.0 and b = −6.0, w·2 + b = 0 → boundary lands cleanly at x = 2.0!'],
      (s, c) => s.w >= 3.0 && Math.abs(c.boundary - 2.0) <= 0.15,
      (s, c) => `w=${s.w}, boundary x=${f(c.boundary, 2)}. Set w ≥ 3.0 and tune b so −b/w ≈ 2.0!`
    ),
    predict: Q(
      'What happens when you double an artificial neuron’s weight w while adjusting bias to keep the center fixed?',
      ['The sigmoid S-curve becomes 2× steeper—making sharper confident classifications', 'The output exceeds 1.0', 'The boundary shifts to infinity'],
      0,
      'Huge weights turn smooth probabilities into crisp step-like yes/no gates!'
    ),
    quiz: [
      Q('What output range does the Sigmoid function σ(z) ALWAYS guarantee, even if z = +1000 or −1000?', ['Strictly between 0 and 1 (clean probability!)', '−∞ to +∞', '0 to 100'], 0, 'That’s why logistic regression and binary classifiers end with Sigmoid.'),
      Q('If w·x + b = 0 exactly, what probability does σ(0) output?', ['0.50 (50% coin-flip boundary)', '1.00', '0.00'], 0, '1 / (1 + e⁰) = 1 / 2 = 0.50.'),
    ],
    draw(x, s, c, k) {
      const pl = plot(x, k, 236, 76, 352, 194, -4, 5, 0, 1, {
        xLabel: 'Input Score x',
        yLabel: 'AI Confidence (0–1)',
      });
      pl.hLine(0.5, k.am, '50% Decision Flip');
      const anim = k.t0 == null ? 1 : k.p;
      pl.line((vx) => (vx <= -4 + 9 * anim || k.t0 == null ? c.sig(vx) : NaN), k.ac);
      if (c.boundary >= -4 && c.boundary <= 5) {
        pl.labelDot(c.boundary, 0.5, k.am, `Flip x=${f(c.boundary, 1)}`);
      }
      pl.labelDot(2, c.sig(2), k.ok, `Out(x=2): ${f(c.probAt2, 0)}%`);

      // Neuron schematic diagram on left
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(38, 78, 164, 196, 10);
      x.fill();
      x.stroke();
      T(x, 'Perceptron Node', 120, 102, k.ink, 12, 'center', 'bold ');
      arrow(x, 54, 152, 92, 164, k.ac, 2.5);
      T(x, `×w(${s.w})`, 70, 144, k.ac, 11, 'center', 'bold ');
      x.fillStyle = c.probAt2 >= 50 ? k.ok + '33' : k.am + '33';
      x.strokeStyle = c.probAt2 >= 50 ? k.ok : k.am;
      x.beginPath();
      x.arc(124, 170, 32, 0, 2 * P);
      x.fill();
      x.stroke();
      T(x, 'σ(z)', 124, 175, k.ink, 14, 'center', 'bold ');
      T(x, `Bias ${s.b >= 0 ? '+' : ''}${s.b}`, 124, 222, k.mu, 11, 'center', 'bold ');
      T(x, `Out(x=2): ${f(c.probAt2, 0)}%`, 124, 250, k.ok, 12, 'center', 'bold ');

      stepTag(x, k, 1, `Weight w = ${s.w} · Bias b = ${s.b}`, 16, 16, k.ac);
      stepTag(x, k, 2, `50% Threshold at x = ${f(c.boundary, 2)}`, 16, 44, k.am);
      captionBanner(x, k, `σ(${s.w}x ${s.b >= 0 ? '+' : '−'} ${Math.abs(s.b)}) predicts ${f(c.probAt2, 1)}% at x = +2!`, 312, k.ac);
    },
  },
];
