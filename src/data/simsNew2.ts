import type { SimDef } from '../types/sim';
import { P, T, arrow, f } from '../utils/canvasHelpers';
import { G, Q } from '../utils/simLogic';

export const SIMS_NEW_2: SimDef[] = [
  {
    id: 'act_energy',
    topic: 'Chemistry',
    lvl: 'Intermediate',
    name: 'Catalysts & activation energy',
    blurb: 'See how a catalyst lowers the energy hill so colliding molecules react far faster.',
    btn: 'Collide molecules',
    dur: 3,
    snd: { w: 'triangle', a: 260, b: 520, d: 2, n: [523, 659] },
    vars: [
      ['ea', 'Activation barrier E_a', 20, 100, 5, 70, 'kJ'],
      ['cat', 'Catalyst added', 0, 1, 1, 0, ''],
      ['ke', 'Collision energy', 20, 100, 5, 50, 'kJ'],
    ],
    calc: (s) => {
      const effEa = s.cat ? s.ea * 0.55 : s.ea;
      const clears = s.ke >= effEa;
      return { effEa, clears };
    },
    formula: (s, c) => `Effective E_a = ${f(c.effEa, 1)} kJ · Molecule KE = ${s.ke} kJ (${c.clears ? 'Reacts' : 'Bounces'})`,
    main: (c) => ['Effective barrier', c.effEa, 'kJ'],
    read: (c) => [
      ['Effective E_a', `${f(c.effEa, 1)} kJ`],
      ['Outcome', c.clears ? 'Product formed ✓' : 'Insufficient energy'],
    ],
    idea: (s, c) =>
      `Reactants must climb an activation hill (E_a) before sliding into products. Adding a catalyst provides an alternate lower pathway (${f(c.effEa, 1)} kJ instead of ${s.ea} kJ) without being consumed.`,
    goal: G(
      'Make a 50 kJ collision succeed using a catalyst.',
      ['Set collision energy to 50 kJ and barrier to 70 kJ.', 'Turn the catalyst on (1).', 'Press Collide molecules to climb the lowered hill.'],
      ['A catalyst cuts the barrier to 55%.', '70 × 0.55 = 38.5 kJ < 50 kJ.'],
      (s, c) => Boolean(s.cat) && s.ke <= 55 && c.clears,
      (_s, c) => `Effective barrier is ${f(c.effEa, 1)} kJ. Add the catalyst and keep collision energy around 50 kJ.`
    ),
    predict: Q(
      'A catalyst speeds up a reaction by…',
      ['Lowering activation energy', 'Heating the flask', 'Being used up permanently'],
      0,
      'Catalysts open a lower-energy pathway and emerge unchanged.'
    ),
    quiz: [
      Q('Does a catalyst change the final energy of the products?', ['No, only the barrier height', 'Yes, it doubles product energy', 'It destroys the products'], 0, 'Start and end energy levels stay fixed.'),
      Q('If collision energy < activation energy, colliding molecules…', ['Bounce apart unchanged', 'Explode', 'Turn into catalyst'], 0, 'They lack energy to break old bonds.'),
    ],
    draw(x, s, c, k) {
      const anim = k.t0 == null ? 0 : k.p;
      // Reaction Energy Barrier Apparatus: Reactant Flask -> Energy Ramp/Gate -> Product Flask
      const hillH = (c.effEa / 100) * 140;
      const baseH = (s.ea / 100) * 140;
      const gx = 320;
      const floorY = 256;

      // Baseline uncatalyzed barrier outline when catalyst is added
      if (s.cat) {
        x.save();
        x.setLineDash([5, 5]);
        x.strokeStyle = k.mu;
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(90, floorY - 30);
        x.quadraticCurveTo(gx, floorY - 30 - baseH * 1.65, 550, floorY);
        x.stroke();
        x.restore();
        T(x, `Uncatalyzed: ${s.ea} kJ`, gx, floorY - 36 - baseH * 0.9, k.mu, 11, 'center', 'bold ');
      }

      // Solid physical reaction ramp / hill
      x.fillStyle = s.cat ? k.ok + '22' : k.ac + '22';
      x.strokeStyle = s.cat ? k.ok : k.ac;
      x.lineWidth = 3.5;
      x.beginPath();
      x.moveTo(90, floorY - 30);
      x.quadraticCurveTo(gx, floorY - 30 - hillH * 1.65, 550, floorY);
      x.lineTo(550, floorY + 12);
      x.lineTo(90, floorY + 12);
      x.closePath();
      x.fill();
      x.beginPath();
      x.moveTo(90, floorY - 30);
      x.quadraticCurveTo(gx, floorY - 30 - hillH * 1.65, 550, floorY);
      x.stroke();

      // Reactant & Product chamber pads
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.fillRect(46, floorY - 34, 68, 44);
      x.strokeRect(46, floorY - 34, 68, 44);
      T(x, 'Reactants', 80, floorY - 42, k.ink, 12, 'center', 'bold ');

      x.fillRect(526, floorY - 8, 72, 24);
      x.strokeRect(526, floorY - 8, 72, 24);
      T(x, 'Products', 562, floorY - 16, k.ink, 12, 'center', 'bold ');

      // Rolling / colliding reactant molecule pair
      const u = k.t0 == null ? 0.06 : c.clears ? 0.06 + 0.88 * anim : 0.06 + 0.34 * Math.sin(anim * P);
      const mx = 90 + u * 460;
      const hillY = floorY - 30 * (1 - u) - hillH * 0.84 * Math.sin(u * P);
      const keLift = Math.max(0, (s.ke - c.effEa) * 0.25);
      const my = hillY - 11 - (c.clears ? keLift * Math.sin(u * P) : 0);

      x.fillStyle = c.clears ? k.ok : k.no;
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.beginPath();
      x.arc(mx - 7, my, 9, 0, 2 * P);
      x.arc(mx + 7, my, 9, 0, 2 * P);
      x.fill();
      x.stroke();

      T(x, `Effective Barrier: ${f(c.effEa, 1)} kJ · Collision KE: ${s.ke} kJ`, 20, 34, k.ink, 16, 'left', 'bold ');
      T(x, c.clears ? 'CLEARS BARRIER → Bonds rearrange into Products!' : 'INSUFFICIENT KE → Molecules bounce backward!', 20, 332, c.clears ? k.ok : k.no, 12, 'left', 'bold ');
    },
  },

  {
    id: 'osmosis',
    topic: 'Biology',
    lvl: 'Beginner',
    name: 'Osmosis & cell tonicity',
    blurb: 'Drop a living cell into fresh or salty water and watch water cross the membrane.',
    btn: 'Immerse cell',
    dur: 3,
    snd: { w: 'sine', a: 280, b: 360, d: 2, n: [392] },
    vars: [
      ['outSalt', 'Outside salt concentration', 0, 20, 1, 9, 'g/L'],
      ['inSalt', 'Inside cell salt', 5, 15, 1, 9, 'g/L'],
    ],
    calc: (s) => {
      const diff = s.inSalt - s.outSalt;
      const state = Math.abs(diff) <= 0.5 ? 'Isotonic (balanced)' : diff > 0 ? 'Hypotonic (cell swells)' : 'Hypertonic (cell shrinks)';
      return { diff, state, radius: Math.max(36, Math.min(98, 66 + diff * 2.5)) };
    },
    formula: (s, c) => `Inside ${s.inSalt} vs Outside ${s.outSalt} g/L → ${c.state}`,
    main: (c) => ['Salt gap', c.diff, 'g/L'],
    read: (c) => [
      ['Tonicity', c.state],
      ['Cell size shift', c.diff > 0 ? 'Swells +' : c.diff < 0 ? 'Shrivels −' : 'Steady'],
    ],
    idea: (s, c) =>
      `Water moves across a semi-permeable membrane from low solute (more water) toward high solute. At ${s.outSalt} g/L outside vs ${s.inSalt} g/L inside, the cell is ${c.state}.`,
    goal: G(
      'Achieve isotonic balance so the cell stays healthy without swelling or shrinking.',
      ['Match outside salt to inside salt.', 'Press Immerse cell to check net water flow.'],
      ['Set Outside salt equal to Inside salt.'],
      (_s, c) => Math.abs(c.diff) <= 0.5,
      (s) => `Outside ${s.outSalt} g/L vs Inside ${s.inSalt} g/L. Match them.`
    ),
    predict: Q(
      'Placed in pure distilled water (0 g/L salt), an animal cell will…',
      ['Swell as water rushes in', 'Shrink immediately', 'Turn into salt'],
      0,
      'Water enters to dilute the salty interior.'
    ),
    quiz: [
      Q('Osmosis specifically describes the movement of…', ['Water across a semi-permeable membrane', 'Solid salt crystals', 'Light rays'], 0, 'Water diffuses down its own concentration gradient.'),
      Q('Why do IV hospital drips use 0.9% saline instead of pure water?', ['To stay isotonic with blood cells', 'To taste salty', 'To freeze the blood'], 0, 'Pure water would burst red blood cells.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0 : k.p;
      const pulse = k.t0 != null ? Math.sin(p * 4 * P) * 2.5 : 0;
      const rNow = (k.t0 == null ? 66 : 66 + (c.radius - 66) * p) + pulse;
      x.fillStyle = '#0ea5e9';
      x.globalAlpha = 0.14 + (s.outSalt / 25) * 0.25;
      x.fillRect(60, 56, 520, 232);
      x.globalAlpha = 1;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(60, 56, 520, 232);

      // Cell membrane
      x.fillStyle = c.diff === 0 ? k.ok : c.diff > 0 ? k.ac : k.am;
      x.globalAlpha = 0.45;
      x.beginPath();
      x.arc(320, 172, rNow, 0, 2 * P);
      x.fill();
      x.globalAlpha = 1;
      x.strokeStyle = k.ink;
      x.lineWidth = 4;
      x.beginPath();
      x.arc(320, 172, rNow, 0, 2 * P);
      x.stroke();

      // Animated water droplets crossing membrane
      const dir = c.diff > 0.5 ? -1 : c.diff < -0.5 ? 1 : 0;
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * 2 * P;
        const localPhase = ((p * 2 + i * 0.125) % 1);
        const radSpan =
          dir < 0
            ? rNow + 36 * (1 - localPhase)
            : dir > 0
            ? rNow + 36 * localPhase
            : rNow + (i % 2 === 0 ? 18 * (1 - localPhase) : 18 * localPhase) - 9;
        const wx = 320 + Math.cos(ang) * radSpan;
        const wy = 172 + Math.sin(ang) * radSpan;
        x.fillStyle = '#0284c7';
        x.beginPath();
        x.arc(wx, wy, 4.5, 0, 2 * P);
        x.fill();
      }

      T(x, `${s.inSalt} g/L`, 320, 176, k.ink, 14, 'center', 'bold ');
      T(x, `${c.state}`, 20, 36, k.ink, 18, 'left', 'bold ');
      T(x, dir < 0 ? 'Water rushes IN → cell swells' : dir > 0 ? 'Water leaves OUT → cell shrinks' : 'Equal H₂O exchange ↔ balanced cell!', 320, 276, k.ink, 12, 'center', 'bold ');
      T(x, `Outside solution: ${s.outSalt} g/L`, 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'pred_prey',
    topic: 'Biology',
    lvl: 'Advanced',
    name: 'Predator–prey population cycles',
    blurb: 'Simulate rabbits and foxes locked in an oscillating Lotka–Volterra food web.',
    btn: 'Run ecosystem',
    dur: 4,
    snd: { w: 'triangle', a: 240, b: 380, d: 2.5, n: [330, 440] },
    vars: [
      ['r0', 'Starting rabbits', 20, 100, 5, 50, ''],
      ['f0', 'Starting foxes', 5, 40, 5, 15, ''],
      ['birth', 'Rabbit birth rate', 0.4, 1.4, 0.1, 0.9, ''],
    ],
    calc: (s) => {
      let r = s.r0;
      let fx = s.f0;
      let maxR = r;
      const pts: Array<[number, number, number]> = [[0, r, fx]];
      const dt = 0.1;
      for (let i = 1; i <= 120; i++) {
        const dr = (s.birth * r - 0.03 * r * fx) * dt;
        const df = (0.012 * r * fx - 0.55 * fx) * dt;
        r = Math.max(2, r + dr);
        fx = Math.max(1, fx + df);
        if (r > maxR) maxR = r;
        pts.push([i * dt, r, fx]);
      }
      return { pts, maxR, endR: r, endF: fx };
    },
    formula: (_s, c) => `Peak rabbits = ${f(c.maxR, 0)} · End: ${f(c.endR, 0)} rabbits, ${f(c.endF, 0)} foxes`,
    main: (c) => ['Peak rabbits', c.maxR, ''],
    read: (c) => [
      ['Peak rabbit count', f(c.maxR, 0)],
      ['Final rabbits', f(c.endR, 0)],
      ['Final foxes', f(c.endF, 0)],
    ],
    idea: () =>
      `Lots of rabbits feed more foxes. As foxes multiply, they eat rabbits faster than rabbits breed—causing rabbits to crash, followed closely by foxes starving, which lets rabbits rebound.`,
    goal: G(
      'Keep the ecosystem balanced so peak rabbits never exceed 90.',
      ['Adjust initial predators or rabbit birth rate.', 'Press Run ecosystem to watch the wave cycle.'],
      ['More foxes or slightly lower birth rate tames rabbit spikes.', 'Try 40 rabbits, 25 foxes, birth rate 0.8.'],
      (_s, c) => c.maxR <= 90 && c.endR >= 10,
      (_s, c) => `Peak rabbits hit ${f(c.maxR, 0)}. Balance predators/birth rate so peak ≤ 90.`
    ),
    predict: Q(
      'In predator–prey cycles, the predator population peak happens…',
      ['Slightly after the prey peak', 'Before prey even exist', 'At the exact moment prey hits zero'],
      0,
      'Predators need time to reproduce on abundant prey.'
    ),
    quiz: [
      Q('If all predators suddenly vanished, prey populations would initially…', ['Boom rapidly until food/space limits hit', 'Die out immediately', 'Stay frozen'], 0, 'Predation pressure disappears.'),
      Q('Lotka–Volterra curves show that ecosystems often exhibit…', ['Repeating boom-and-bust cycles', 'Linear growth forever', 'Random noise only'], 0, 'Coupled feedback creates phase-lagged waves.'),
    ],
    draw(x, _s, c, k) {
      const idx = k.t0 == null ? 0 : Math.min(c.pts.length - 1, Math.floor(k.p * (c.pts.length - 1)));
      const [yr, rabbits, foxes] = c.pts[idx];
      // Meadow enclosure on left
      x.fillStyle = '#dcfce7';
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(42, 62, 340, 214, 14);
      x.fill();
      x.stroke();

      const rabDraw = Math.min(36, Math.max(1, Math.round(rabbits / 3)));
      const foxDraw = Math.min(20, Math.max(1, Math.round(foxes / 2)));
      const hopPhase = k.t0 == null ? 0 : k.runClock * 5;
      for (let i = 0; i < rabDraw; i++) {
        const rx = 64 + ((i * 73 + idx * 9) % 296);
        const ry = 88 + ((i * 53) % 166) - Math.abs(Math.sin(hopPhase + i)) * 6;
        x.fillStyle = k.ok;
        x.beginPath();
        x.arc(rx, ry, 6.5, 0, 2 * P);
        x.fill();
        x.strokeStyle = '#14532d';
        x.lineWidth = 1.5;
        x.stroke();
      }
      for (let i = 0; i < foxDraw; i++) {
        const fx = 72 + ((i * 97 + idx * 14) % 280);
        const fy = 94 + ((i * 67 + idx * 5) % 156);
        x.fillStyle = k.no;
        x.beginPath();
        x.moveTo(fx, fy - 9);
        x.lineTo(fx + 9, fy + 8);
        x.lineTo(fx - 9, fy + 8);
        x.closePath();
        x.fill();
        x.strokeStyle = '#7f1d1d';
        x.lineWidth = 1.5;
        x.stroke();
      }

      // Live population gauges on right
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(402, 62, 198, 214, 12);
      x.fill();
      x.stroke();
      T(x, `Year ${f(yr, 1)} / 12.0`, 501, 90, k.ink, 14, 'center', 'bold ');

      // Rabbit bar
      T(x, `Rabbits: ${f(rabbits, 0)}`, 420, 122, k.ok, 13, 'left', 'bold ');
      x.fillStyle = k.gr;
      x.fillRect(420, 130, 160, 22);
      x.fillStyle = k.ok;
      x.fillRect(420, 130, Math.min(160, (rabbits / Math.max(110, c.maxR)) * 160), 22);

      // Fox bar
      T(x, `Foxes: ${f(foxes, 0)}`, 420, 184, k.no, 13, 'left', 'bold ');
      x.fillStyle = k.gr;
      x.fillRect(420, 192, 160, 22);
      x.fillStyle = k.no;
      x.fillRect(420, 192, Math.min(160, (foxes / 60) * 160), 22);

      T(x, `Peak rabbits: ${f(c.maxR, 0)}`, 501, 250, k.mu, 12, 'center', 'bold ');
      T(x, 'Green circles = Rabbits · Red triangles = Hunting Foxes', 20, 332, k.ink, 12, 'left', 'bold ');
    },
  },

  {
    id: 'beats',
    topic: 'Waves & Light',
    lvl: 'Intermediate',
    name: 'Sound wave beats',
    blurb: 'Play two nearly matching notes together and hear the rhythmic wah-wah beat frequency.',
    btn: 'Play both tones',
    dur: 3,
    snd: { real: 1, a: (s) => s.f1, b: (s) => s.f2, d: 2.5 },
    vars: [
      ['f1', 'Tone 1', 200, 440, 1, 220, 'Hz'],
      ['f2', 'Tone 2', 200, 440, 1, 224, 'Hz'],
    ],
    calc: (s) => ({ beat: Math.abs(s.f1 - s.f2), tuned: s.f1 === s.f2 }),
    formula: (s, c) => `f_beat = |${s.f1} − ${s.f2}| = ${c.beat} Hz`,
    main: (c) => ['Beat rate', c.beat, 'Hz'],
    read: (c) => [
      ['Beat frequency', `${c.beat} beats/s`],
      ['Tuning status', c.tuned ? 'In tune (0 beats) ✓' : 'Wobbling'],
    ],
    idea: (s, c) =>
      `Two close frequencies drift in and out of phase, alternating loud and quiet ${c.beat} times per second (|${s.f1} − ${s.f2}|). Musicians listen for beats to vanish when tuning strings.`,
    goal: G(
      'Tune Tone 2 to match Tone 1 so beats slow to exactly 0 Hz.',
      ['Listen and adjust Tone 2 toward Tone 1.', 'Watch the envelope smooth out.', 'Press Play both tones.'],
      ['Match f2 exactly to f1.'],
      (_s, c) => c.tuned,
      (_s, c) => `Hearing ${c.beat} beats/sec. Eliminate beats by matching both frequencies.`
    ),
    predict: Q(
      'Playing 300 Hz and 305 Hz together creates how many beats per second?',
      ['5 beats/s', '605 beats/s', '0 beats/s'],
      0,
      'Beat frequency equals |f₁ − f₂| = 5 Hz.'
    ),
    quiz: [
      Q('Piano tuners know two strings are in tune when…', ['The beat wobble disappears', 'The volume doubles forever', 'Pitch drops to 0 Hz'], 0, 'Zero frequency gap means zero beats.'),
      Q('Beats are caused by alternating…', ['Constructive and destructive interference', 'Doppler shifts', 'Refraction'], 0, 'Waves add up then cancel periodically.'),
    ],
    draw(x, s, c, k) {
      const cy = 175;
      const ph = k.t0 == null ? 0 : k.runClock * 1.5;
      x.strokeStyle = k.gr;
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(20, cy);
      x.lineTo(620, cy);
      x.stroke();

      x.strokeStyle = k.ac;
      x.lineWidth = 2.5;
      x.beginPath();
      for (let u = 0; u <= 580; u += 2) {
        const t = u / 580;
        const y1 = Math.sin(2 * P * ((s.f1 / 25) * t - ph));
        const y2 = Math.sin(2 * P * ((s.f2 / 25) * t - ph));
        const y = cy - 42 * (y1 + y2);
        if (u === 0) x.moveTo(30 + u, y);
        else x.lineTo(30 + u, y);
      }
      x.stroke();
      T(x, `f₁ = ${s.f1} Hz · f₂ = ${s.f2} Hz · Beats = ${c.beat} Hz`, 20, 36, k.ink, 18, 'left', 'bold ');
      T(x, c.tuned ? 'Perfect unison—smooth steady amplitude!' : 'Notice the loud/quiet wave packets.', 20, 332, c.tuned ? k.ok : k.mu, 13, 'left', 'bold ');
    },
  },


  {
    id: 'escape_v',
    topic: 'Earth & Space',
    lvl: 'Intermediate',
    name: 'Escape velocity',
    blurb: 'Launch a rocket from Earth, Moon, or Mars and see how fast it must go never to fall back.',
    btn: 'Fire rocket',
    dur: 3.5,
    snd: { w: 'sawtooth', a: 110, b: (_s, c) => (c.escapes ? 480 : 180), d: 2.5, n: [523] },
    vars: [
      ['mass', 'Planet mass (Earths)', 0.01, 2.5, 0.05, 1, 'M⊕'],
      ['v', 'Launch speed', 2, 16, 0.5, 9, 'km/s'],
    ],
    calc: (s) => {
      const r = Math.cbrt(s.mass);
      const vEsc = 11.2 * Math.sqrt(s.mass / r);
      return { vEsc, escapes: s.v >= vEsc };
    },
    formula: (s, c) => `v_esc = 11.2 × √(${s.mass} / r) = ${f(c.vEsc, 1)} km/s · Rocket = ${s.v} km/s`,
    main: (c) => ['Escape speed', c.vEsc, 'km/s'],
    read: (c) => [
      ['Escape velocity', `${f(c.vEsc, 1)} km/s`],
      ['Launch result', c.escapes ? 'Escapes into space ✓' : 'Falls back to ground'],
    ],
    idea: (s, c) =>
      `To break free of gravity without continuous thrust, kinetic energy must beat gravitational potential energy. Here escape speed is ${f(c.vEsc, 1)} km/s; your ${s.v} km/s launch ${c.escapes ? 'breaks free!' : 'arcs back down.'}`,
    goal: G(
      'Escape from an Earth-mass planet (1.0 M⊕).',
      ['Set planet mass to 1.0 M⊕.', 'Raise launch speed above 11.2 km/s.', 'Press Fire rocket.'],
      ['Earth escape velocity is 11.2 km/s.', 'Try 11.5 km/s or higher.'],
      (s, c) => Math.abs(s.mass - 1) < 0.06 && c.escapes,
      (_s, c) => `Escape speed is ${f(c.vEsc, 1)} km/s. Set mass to 1.0 M⊕ and launch fast enough.`
    ),
    predict: Q(
      'Earth’s escape velocity is roughly 11.2 km/s. The Moon’s escape velocity is…',
      ['Much lower (~2.4 km/s)', 'Much higher', 'Exactly the same'],
      0,
      'Lower gravity means a weaker gravitational well to climb out of.'
    ),
    quiz: [
      Q('Does escape velocity depend on the rocket’s mass?', ['No, heavy and light rockets need the same speed', 'Yes, heavy rockets need double speed', 'Only at night'], 0, 'Rocket mass cancels out of ½mv² = GMm/R.'),
      Q('Launch slower than escape velocity and faster than orbital speed gives…', ['An elliptical return/orbit path', 'Instant teleportation', 'Zero gravity everywhere'], 0, 'It stays bound to the planet.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0 : k.p;
      const dist = c.escapes ? p * 380 : Math.sin(p * P) * (s.v / c.vEsc) * 240;
      const rx = 140 + dist;
      const ry = 170 - (c.escapes ? p * 55 : 0);

      // Planet
      const pr = Math.max(26, Math.min(72, 46 * Math.cbrt(s.mass)));
      x.fillStyle = s.mass < 0.2 ? k.mu : k.ac;
      x.beginPath();
      x.arc(92, 170, pr, 0, 2 * P);
      x.fill();
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.stroke();

      // Trajectory arc
      x.setLineDash([4, 4]);
      x.strokeStyle = c.escapes ? k.ok : k.no;
      x.beginPath();
      x.moveTo(92 + pr, 170);
      x.lineTo(rx, ry);
      x.stroke();
      x.setLineDash([]);

      T(x, '🚀', rx, ry + 8, k.ink, 28, 'center');
      T(x, `v = ${s.v} km/s (needs ${f(c.vEsc, 1)} km/s)`, 20, 36, k.ink, 18, 'left', 'bold ');
      T(x, k.t0 == null ? 'Ready on pad' : c.escapes ? 'ESCAPED GRAVITY WELL!' : 'Falling back toward planet', 20, 332, c.escapes ? k.ok : k.no, 13, 'left', 'bold ');
    },
  },

  {
    id: 'kepler3',
    topic: 'Earth & Space',
    lvl: 'Intermediate',
    name: 'Kepler’s third law (T² = a³)',
    blurb: 'Place a planet at any distance from the Sun and see how orbital period scales as a^(1.5).',
    btn: 'Orbit one cycle',
    dur: 4,
    snd: { w: 'sine', a: 180, b: 300, d: 2, n: [330] },
    vars: [['a', 'Orbital radius a', 0.4, 6.0, 0.2, 1.0, 'AU']],
    calc: (s) => ({ T: Math.pow(s.a, 1.5), t2: Math.pow(s.a, 3) }),
    formula: (s, c) => `T = ${s.a}^(1.5) = ${f(c.T, 2)} years · (T² = a³ = ${f(c.t2, 2)})`,
    main: (c) => ['Orbital period', c.T, 'years'],
    read: (c) => [
      ['Orbital period T', `${f(c.T, 2)} Earth yr`],
      ['T² = a³ check', f(c.t2, 2)],
    ],
    idea: (s, c) =>
      `Kepler discovered that orbital period squared equals distance cubed (T² = a³). At ${s.a} AU from the Sun, one full year takes ${f(c.T, 2)} Earth years.`,
    goal: G(
      'Find an orbit whose year lasts 8.0 Earth years.',
      ['Solve T² = 64 = a³.', 'Adjust orbital distance a.', 'Press Orbit one cycle.'],
      ['4³ = 64 = 8².', 'Set distance a = 4.0 AU.'],
      (_s, c) => Math.abs(c.T - 8) <= 0.3,
      (_s, c) => `Period is ${f(c.T, 2)} years. Target is 8.0 years.`
    ),
    predict: Q(
      'A planet 4 AU from the Sun has an orbital period of…',
      ['8 years', '4 years', '16 years'],
      0,
      '4^(3/2) = 8.'
    ),
    quiz: [
      Q('Outer planets take longer to orbit because…', ['Both their path is longer AND gravity pulls them slower', 'They are heavier', 'They spin backwards'], 0, 'Circumference grows while orbital speed falls as 1/√a.'),
      Q('At 1 AU (Earth’s distance), orbital period T equals…', ['1 year', '365 years', '0.5 years'], 0, '1³ = 1² = 1.'),
    ],
    draw(x, s, c, k) {
      const cx = 190;
      const cy = 172;
      const rPx = 22 + s.a * 19;
      const earthR = 22 + 1.0 * 19;

      // Sun
      x.fillStyle = k.am;
      x.beginPath();
      x.arc(cx, cy, 16, 0, 2 * P);
      x.fill();

      // Earth 1 AU dashed reference orbit
      x.save();
      x.setLineDash([4, 4]);
      x.strokeStyle = k.ok;
      x.lineWidth = 1.5;
      x.beginPath();
      x.arc(cx, cy, earthR, 0, 2 * P);
      x.stroke();
      x.restore();
      const earthAng = k.t0 == null ? 0 : k.runClock * 2 * P;
      x.fillStyle = k.ok;
      x.beginPath();
      x.arc(cx + earthR * Math.cos(earthAng), cy + earthR * Math.sin(earthAng), 6, 0, 2 * P);
      x.fill();

      // Target Planet orbit
      x.strokeStyle = k.ac;
      x.lineWidth = 2;
      x.beginPath();
      x.arc(cx, cy, rPx, 0, 2 * P);
      x.stroke();

      const ang = k.t0 == null ? 0 : (k.runClock * 2 * P) / Math.max(0.6, c.T);
      x.fillStyle = k.ac;
      x.beginPath();
      x.arc(cx + rPx * Math.cos(ang), cy + rPx * Math.sin(ang), 9, 0, 2 * P);
      x.fill();
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.stroke();

      // Orbital Stopwatch + T² = a³ Balance Panel on right
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(356, 62, 244, 212, 12);
      x.fill();
      x.stroke();
      T(x, 'Kepler Lap Stopwatch', 478, 88, k.ink, 14, 'center', 'bold ');
      const clockX = 478;
      const clockY = 148;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.arc(clockX, clockY, 38, 0, 2 * P);
      x.stroke();
      arrow(x, clockX, clockY, clockX + Math.cos(ang - P / 2) * 30, clockY + Math.sin(ang - P / 2) * 30, k.ac, 3);
      T(x, `T = ${f(c.T, 2)} Earth yr`, 478, 210, k.ac, 15, 'center', 'bold ');
      T(x, `T² = ${f(c.t2, 2)}   |   a³ = ${f(c.t2, 2)}`, 478, 236, k.ok, 12, 'center', 'bold ');
      T(x, 'Green inner ring = Earth (1 AU, 1.0 yr)', 478, 258, k.mu, 11, 'center', 'bold ');

      T(x, `a = ${s.a} AU → T = ${f(c.T, 2)} yr`, 20, 36, k.ink, 18, 'left', 'bold ');
      T(x, 'Outer planets move slower along longer orbits: T² always equals a³!', 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'albedo',
    topic: 'Earth & Space',
    lvl: 'Intermediate',
    name: 'Ice–albedo feedback',
    blurb: 'Adjust polar ice cover and watch reflected sunlight shift Earth’s equilibrium temperature.',
    btn: 'Measure energy balance',
    dur: 2.5,
    snd: { w: 'sine', a: 220, b: 330, d: 2, n: [392] },
    vars: [['ice', 'Ice & cloud reflectivity (albedo)', 0.1, 0.7, 0.05, 0.3, '']],
    calc: (s) => {
      const absorbed = 342 * (1 - s.ice);
      const tNoGH = Math.pow(absorbed / 5.67e-8, 0.25) - 273.15;
      const tEarth = tNoGH + 33; // natural greenhouse lift
      return { absorbed, tEarth };
    },
    formula: (s, c) => `Absorbed = 342 × (1 − ${s.ice}) = ${f(c.absorbed, 0)} W/m² → T ≈ ${f(c.tEarth, 1)}°C`,
    main: (c) => ['Surface temp', c.tEarth, '°C'],
    read: (c) => [
      ['Solar absorbed', `${f(c.absorbed, 0)} W/m²`],
      ['Average Earth temp', `${f(c.tEarth, 1)}°C`],
    ],
    idea: (s, c) =>
      `White snow reflects ~80% of sunlight while dark ocean absorbs ~90%. At planetary albedo ${s.ice}, Earth absorbs ${f(c.absorbed, 0)} W/m² and settles near ${f(c.tEarth, 1)}°C.`,
    goal: G(
      'Find Earth’s modern average temperature of roughly +15°C (±2°C).',
      ['Adjust reflectivity (albedo).', 'Press Measure energy balance.'],
      ['Modern Earth albedo is about 0.30.'],
      (_s, c) => Math.abs(c.tEarth - 15) <= 2,
      (_s, c) => `Earth temp is ${f(c.tEarth, 1)}°C. Modern climate sits near +15°C.`
    ),
    predict: Q(
      'When white polar ice melts into dark ocean water, Earth’s reflectivity…',
      ['Drops, absorbing more heat (positive feedback)', 'Rises, cooling Earth', 'Stays identical'],
      0,
      'Dark ocean absorbs much more sunlight than reflective snow.'
    ),
    quiz: [
      Q('Fresh snow has a high albedo, meaning it…', ['Reflects most incoming sunlight', 'Absorbs 100% of heat', 'Emits X-rays'], 0, 'High albedo = high reflectivity.'),
      Q('Ice–albedo feedback is called a positive feedback because…', ['Warming melts ice which causes further warming', 'It is always good news', 'Ice creates more ice when heated'], 0, 'Positive feedback amplifies the initial change.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      // Planet disc
      x.fillStyle = '#1d4ed8';
      x.beginPath();
      x.arc(200, 175, 85, 0, 2 * P);
      x.fill();
      // Polar ice caps scaled by albedo
      x.fillStyle = '#f8fafc';
      const capAngle = Math.min(P / 2, s.ice * 1.45);
      x.beginPath();
      x.arc(200, 175, 85, -P / 2 - capAngle, -P / 2 + capAngle);
      x.closePath();
      x.fill();
      x.beginPath();
      x.arc(200, 175, 85, P / 2 - capAngle, P / 2 + capAngle);
      x.closePath();
      x.fill();
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.arc(200, 175, 85, 0, 2 * P);
      x.stroke();

      // Sun rays hitting and bouncing
      x.strokeStyle = k.am;
      x.lineWidth = 4;
      for (let i = -1; i <= 1; i++) {
        const y = 175 + i * 42;
        x.beginPath();
        x.moveTo(40, y);
        x.lineTo(40 + 70 * p, y);
        x.stroke();
      }
      T(x, `Reflected: ${f(s.ice * 100, 0)}%`, 355, 130, k.ink, 18, 'left', 'bold ');
      T(x, `Earth Temp: ${f(c.tEarth, 1)}°C`, 355, 170, c.tEarth > 20 ? k.no : c.tEarth < 0 ? k.ac : k.ok, 24, 'left', 'bold ');
      T(x, 'Less white ice = darker planet = more heat absorbed.', 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },

  {
    id: 'elasticity',
    topic: 'Economics',
    lvl: 'Intermediate',
    name: 'Price elasticity of demand',
    blurb: 'Raise or lower ticket prices and discover whether total revenue goes up or crashes.',
    btn: 'Test price change',
    dur: 2,
    snd: { w: 'triangle', a: 320, b: 480, d: 1.5, n: [523] },
    vars: [
      ['p', 'Ticket price', 5, 50, 1, 20, '$'],
      ['elas', 'Buyer sensitivity (elasticity)', 0.3, 2.5, 0.1, 1.2, ''],
    ],
    calc: (s) => {
      const q = 1000 * Math.pow(20 / s.p, s.elas);
      const rev = s.p * q;
      return { q, rev, type: s.elas > 1 ? 'Elastic (> 1)' : s.elas < 1 ? 'Inelastic (< 1)' : 'Unit elastic' };
    },
    formula: (s, c) => `Q = 1000 × (20/${s.p})^${s.elas} = ${f(c.q, 0)} · Rev = $${f(c.rev, 0)}`,
    main: (c) => ['Revenue', c.rev, '$'],
    read: (c) => [
      ['Units sold', f(c.q, 0)],
      ['Total revenue', `$${f(c.rev, 0)}`],
      ['Demand type', c.type],
    ],
    idea: (s, c) =>
      `When demand is elastic (E = ${s.elas} > 1), raising price drives away more buyers than the higher price makes up for, shrinking revenue. Inelastic goods (medicine, utilities) behave oppositely.`,
    goal: G(
      'Earn over $24,000 in revenue when elasticity is 1.5 (elastic).',
      ['Keep elasticity at 1.5.', 'Remember: with elastic demand, cutting price boosts revenue.', 'Press Test price change.'],
      ['For E > 1, lower price attracts huge extra sales.', 'Try Elasticity 1.5 and Price ≤ $12.'],
      (s, c) => Math.abs(s.elas - 1.5) < 0.08 && c.rev >= 24000,
      (_s, c) => `Revenue is $${f(c.rev, 0)}. Lower price with E = 1.5 to reach $24,000.`
    ),
    predict: Q(
      'If demand is elastic (E > 1), raising the price causes total revenue to…',
      ['Fall', 'Rise', 'Stay constant'],
      0,
      'Sales volume drops faster in percentage terms than price rose.'
    ),
    quiz: [
      Q('Lifesaving insulin typically has what kind of demand?', ['Inelastic', 'Perfectly elastic', 'Zero demand'], 0, 'Patients need it regardless of moderate price shifts.'),
      Q('At unit elasticity (E = 1), small price changes leave total revenue…', ['Unchanged', 'Zero', 'Infinite'], 0, 'Price gain balances volume loss.'),
    ],
    draw(x, s, c, k) {
      const anim = k.t0 == null ? 1 : k.p;
      // Animated Concert Box-Office Queue + Revenue Cash Column
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(42, 68, 310, 206, 12);
      x.fill();
      x.stroke();
      T(x, `Box Office · Ticket $${s.p}`, 197, 94, k.ink, 15, 'center', 'bold ');

      // Draw queue of buyers scaled by Q (up to 36 buyer silhouettes)
      const buyerCount = Math.min(36, Math.max(2, Math.round(c.q / 100)));
      const walkShift = k.t0 == null ? 0 : (k.runClock * 28) % 24;
      for (let i = 0; i < buyerCount; i++) {
        const col = i % 9;
        const row = Math.floor(i / 9);
        const bx = 66 + col * 30 + (row % 2 === 0 ? walkShift * 0.25 : 0);
        const by = 126 + row * 36;
        x.fillStyle = s.elas > 1 ? k.ac : k.ok;
        x.beginPath();
        x.arc(bx, by - 7, 5.5, 0, 2 * P);
        x.fill();
        x.fillRect(bx - 5, by, 10, 11);
      }
      T(x, `${f(c.q, 0)} tickets sold (${c.type})`, 197, 260, k.mu, 12, 'center', 'bold ');

      // Revenue Vault Meter on right
      x.fillStyle = k.sf;
      x.strokeStyle = k.ln;
      x.beginPath();
      x.roundRect(378, 68, 222, 206, 12);
      x.fill();
      x.stroke();
      T(x, 'Box-Office Revenue', 489, 94, k.ink, 14, 'center', 'bold ');

      const revH = Math.min(110, (c.rev / 40000) * 110) * anim;
      x.fillStyle = k.gr;
      x.fillRect(454, 114, 70, 110);
      x.fillStyle = c.rev >= 24000 ? k.ok : k.am;
      x.fillRect(454, 224 - revH, 70, revH);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(454, 114, 70, 110);
      T(x, `$${f(c.rev, 0)}`, 489, 256, c.rev >= 24000 ? k.ok : k.ink, 19, 'center', 'bold ');

      T(x, s.elas > 1 ? 'Elastic (>1): Higher prices scare off too many buyers!' : 'Inelastic (<1): Buyers stay even when prices climb.', 20, 332, k.mu, 12, 'left', 'bold ');
    },
  },
];
