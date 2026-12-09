import type { SimDef } from '../types/sim';
import { P, T, arrow, captionBanner, drawInstrumentCard, f, flow, stepTag } from '../utils/canvasHelpers';
import { G, Q } from '../utils/simLogic';

export const SIMS_NEW_7: SimDef[] = [
  {
    id: 'mendel_punnett',
    topic: 'Biology',
    lvl: 'Beginner',
    name: 'Mendelian Punnett genetics',
    blurb: 'Cross two parent pea plants (AA, Aa, aa) and see exact dominant vs recessive offspring percentages.',
    btn: 'Cross parent alleles',
    dur: 2.5,
    snd: { w: 'sine', a: 330, b: 440, d: 1.5, n: [392, 523] },
    vars: [
      ['p1', 'Parent 1 alleles (0=aa, 1=Aa, 2=AA)', 0, 2, 1, 1, ''],
      ['p2', 'Parent 2 alleles (0=aa, 1=Aa, 2=AA)', 0, 2, 1, 1, ''],
    ],
    calc: (s) => {
      const a1 = s.p1 === 2 ? ['A', 'A'] : s.p1 === 1 ? ['A', 'a'] : ['a', 'a'];
      const a2 = s.p2 === 2 ? ['A', 'A'] : s.p2 === 1 ? ['A', 'a'] : ['a', 'a'];
      const grid: string[] = [];
      let dom = 0;
      for (const x1 of a1) {
        for (const x2 of a2) {
          const pair = [x1, x2].sort().join('');
          grid.push(pair);
          if (pair.includes('A')) dom++;
        }
      }
      return { a1, a2, grid, domPct: (dom / 4) * 100, recPct: ((4 - dom) / 4) * 100 };
    },
    formula: (_s, c) => `${c.a1.join('')} × ${c.a2.join('')} → ${c.domPct}% Purple (A_) · ${c.recPct}% White (aa)`,
    main: (c) => ['Purple dominant', c.domPct, '%'],
    read: (c) => [
      ['Parents', `${c.a1.join('')} × ${c.a2.join('')}`],
      ['Purple flowers (AA/Aa)', `${c.domPct}%`],
      ['White flowers (aa)', `${c.recPct}%`],
    ],
    idea: (_s, c) =>
      `Each parent passes one random allele into the 2×2 Punnett grid. Crossing ${c.a1.join('')} × ${c.a2.join('')} yields ${c.domPct}% dominant Purple flowers and ${c.recPct}% recessive White (aa).`,
    goal: G(
      'Produce the classic Mendelian 3:1 ratio (75% Purple, 25% White).',
      ['Set both parents to heterozygous carriers (Aa = 1).', 'Press Cross parent alleles.'],
      ['1 (Aa) × 1 (Aa) gives AA, Aa, Aa, aa → 75% / 25%.'],
      (s, c) => s.p1 === 1 && s.p2 === 1 && c.domPct === 75,
      (_s, c) => `Ratio is ${c.domPct}% Purple / ${c.recPct}% White. Cross Aa × Aa for 75% / 25%.`
    ),
    predict: Q(
      'Can two purple-flowered carrier plants (Aa × Aa) have a white-flowered baby (aa)?',
      ['Yes — 25% (1 in 4) chance', 'No — impossible', '100% white'],
      0,
      'Each parent carries a hidden recessive "a" allele.'
    ),
    quiz: [
      Q('An AA parent crossed with an aa parent produces what % purple offspring?', ['100% (all Aa)', '50%', '0%'], 0, 'Every offspring receives one dominant A.'),
      Q('Mendel discovered inheritance passes down as…', ['Discrete units (genes/alleles), not blended liquids', 'Sunlight weight', 'Muscle speed'], 0, 'Recessive traits reappear intact in later generations.'),
    ],
    draw(x, _s, c, k) {
      const reveal = k.t0 == null ? 4 : Math.ceil(k.p * 4);
      T(x, `Parent 1: ${c.a1.join('')}`, 330, 56, k.ac, 16, 'center', 'bold ');
      T(x, `Parent 2: ${c.a2.join('')}`, 120, 175, k.am, 16, 'center', 'bold ');
      c.a1.forEach((al: string, i: number) => T(x, al, 260 + i * 130, 88, k.ac, 20, 'center', 'bold '));
      c.a2.forEach((al: string, i: number) => T(x, al, 172, 148 + i * 95, k.am, 20, 'center', 'bold '));

      for (let r = 0; r < 2; r++) {
        for (let col = 0; col < 2; col++) {
          const idx = r * 2 + col;
          const bx = 200 + col * 130;
          const by = 102 + r * 95;
          const geno = c.grid[idx];
          const isDom = geno.includes('A');
          x.fillStyle = idx < reveal ? (isDom ? '#7c3aed' : k.sf) : k.gr;
          x.fillRect(bx, by, 120, 85);
          x.strokeStyle = k.ink;
          x.lineWidth = 2.5;
          x.strokeRect(bx, by, 120, 85);
          if (idx < reveal) {
            T(x, geno, bx + 60, by + 42, isDom ? '#fff' : k.ink, 22, 'center', 'bold ');
            T(x, isDom ? 'Purple' : 'White', bx + 60, by + 68, isDom ? '#ede9fe' : k.mu, 12.5, 'center', 'bold ');
          }
        }
      }
      captionBanner(x, k, `Result: ${c.domPct}% Purple (contains A) · ${c.recPct}% White (aa)`, 312);
    },
  },

  {
    id: 'plate_subduct',
    topic: 'Earth & Space',
    lvl: 'Intermediate',
    name: 'Tectonic subduction & volcanoes',
    blurb: 'Slide heavy oceanic crust underneath a continent to dig deep ocean trenches and feed volcanic arcs.',
    btn: 'Slide tectonic plate',
    dur: 3.5,
    snd: { w: 'sawtooth', a: 70, b: 130, d: 2, n: [196] },
    vars: [
      ['speed', 'Plate convergence rate', 2, 12, 1, 6, 'cm/yr'],
      ['dip', 'Subduction angle', 20, 65, 5, 40, '°'],
    ],
    calc: (s) => {
      const depthAt1Myr = (s.speed * 1e-5 * 1e6) * Math.sin((s.dip * P) / 180); // km
      const arcDistKm = Math.round(110 / Math.tan((s.dip * P) / 180)); // 110 km magma melt zone
      return { depthAt1Myr, arcDistKm };
    },
    formula: (_s, c) => `Volcanic arc forms ~${c.arcDistKm} km inland (where slab hits 110 km magma depth)`,
    main: (c) => ['Volcano distance', c.arcDistKm, 'km'],
    read: (c) => [
      ['1 Myr slab descent', `${f(c.depthAt1Myr, 1)} km`],
      ['Volcanic arc inland', `${c.arcDistKm} km`],
    ],
    idea: (_s, c) =>
      `Dense basalt ocean crust sinks beneath lighter granite continents. Once the diving slab reaches ~110 km depth, trapped water melts rock into rising magma—building chains of volcanoes ${c.arcDistKm} km inland from the trench!`,
    goal: G(
      'Place the volcanic mountain range close to the coast (≤ 100 km inland).',
      ['Steepen the subduction dip angle.', 'Press Slide tectonic plate.'],
      ['Steeper dip hits 110 km depth closer inland (try angle ≥ 50°).'],
      (_s, c) => c.arcDistKm <= 100,
      (_s, c) => `Volcanoes form ${c.arcDistKm} km inland. Steepen subduction angle to bring them ≤ 100 km.`
    ),
    predict: Q(
      'Why does oceanic crust sink beneath continental crust rather than the reverse?',
      ['Oceanic basalt is denser (~3.0 vs ~2.7 g/cm³)', 'Ocean water pushes it down', 'Continents have helium inside'],
      0,
      'Heavier density wins when two plates collide.'
    ),
    quiz: [
      Q('The deepest trenches on Earth (like the Mariana Trench) form at…', ['Subduction zones where an ocean plate bends downward', 'Mid-ocean spreading ridges', 'River deltas'], 0, 'Down-going plates pull the seafloor deep.'),
      Q('Earth’s Pacific "Ring of Fire" volcanoes wrap around…', ['Active subduction plate boundaries', 'Equator weather belts', 'Magnetic poles'], 0, 'Water-triggered melting creates explosive arc volcanoes.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      // Mantle
      x.fillStyle = '#ea580c';
      x.globalAlpha = 0.22;
      x.fillRect(30, 175, 580, 120);
      x.globalAlpha = 1;
      // Continental crust right
      x.fillStyle = k.am;
      x.fillRect(280, 128, 330, 52);
      // Diving oceanic slab
      const ang = (s.dip * P) / 180;
      const push = 90 + 95 * p;
      x.strokeStyle = '#334155';
      x.lineWidth = 22;
      x.beginPath();
      x.moveTo(40, 152);
      x.lineTo(250, 152);
      x.lineTo(250 + push * Math.cos(ang), 152 + push * Math.sin(ang));
      x.stroke();
      // Rising magma plume + volcano
      const vx = Math.min(570, 290 + c.arcDistKm * 0.9);
      arrow(x, vx, 240, vx, 130, k.no, 4);
      x.fillStyle = k.mu;
      x.beginPath();
      x.moveTo(vx - 30, 128);
      x.lineTo(vx, 88);
      x.lineTo(vx + 30, 128);
      x.closePath();
      x.fill();
      T(x, '🌋 Volcano arc', vx, 78, k.no, 12, 'center', 'bold ');
      captionBanner(x, k, `Diving at ${s.dip}° (${s.speed} cm/yr) triggers magma plumes ${c.arcDistKm} km inland!`, 312);
    },
  },

  {
    id: 'greenwich_tz',
    topic: 'Earth & Space',
    lvl: 'Beginner',
    name: 'Longitude & solar time zones',
    blurb: 'Spin East or West from Greenwich (0°) and see Earth’s 15°/hour rotation shift local solar clocks.',
    btn: 'Compare noon clock',
    dur: 2.5,
    snd: { w: 'sine', a: 392, b: 523, d: 1.5, n: [440] },
    vars: [
      ['lon', 'Longitude (−West / +East)', -180, 180, 15, 75, '°'],
      ['utc', 'UTC hour at Greenwich', 0, 23, 1, 12, 'h'],
    ],
    calc: (s) => {
      const offsetH = s.lon / 15;
      const localH = ((s.utc + offsetH) % 24 + 24) % 24;
      return { offsetH, localH };
    },
    formula: (s, c) => `${s.lon >= 0 ? '+' : ''}${s.lon}° ÷ 15°/h = ${c.offsetH >= 0 ? '+' : ''}${c.offsetH} h → Local ${f(c.localH, 0)}:00`,
    main: (c) => ['Local hour', c.localH, ':00'],
    read: (c) => [
      ['Timezone offset', `${c.offsetH >= 0 ? '+' : ''}${c.offsetH} hours`],
      ['Local clock', `${String(Math.round(c.localH)).padStart(2, '0')}:00`],
    ],
    idea: (s, c) =>
      `Earth spins 360° every 24 hours, which equals 15° of longitude per hour! Moving ${Math.abs(s.lon)}° ${s.lon >= 0 ? 'East' : 'West'} shifts local solar time by ${c.offsetH >= 0 ? '+' : ''}${c.offsetH} hours.`,
    goal: G(
      'Find a longitude where it is already 18:00 (6 PM) when Greenwich UTC is 12:00 noon.',
      ['Keep UTC at 12:00.', 'Move East until local time reaches 18:00.', 'Press Compare noon clock.'],
      ['+6 hours East × 15°/h = +90° East longitude.'],
      (s, c) => s.utc === 12 && Math.round(c.localH) === 18,
      (_s, c) => `Local hour is ${Math.round(c.localH)}:00. Move East to +90° at 12:00 UTC.`
    ),
    predict: Q(
      'Earth rotates 360° in 24 hours. How many degrees equals ONE hour of time zone?',
      ['15°', '30°', '60°'],
      0,
      '360 ÷ 24 = 15° per hour.'
    ),
    quiz: [
      Q('When you fly East across several time zones, your watch moves…', ['Forward (later in the day)', 'Backward', 'Stops completely'], 0, 'Eastern longitudes see sunrise earlier.'),
      Q('Greenwich, London (0° longitude) defines…', ['Prime Meridian / UTC', 'The North Pole', 'Equator'], 0, 'Global clocks synchronize relative to UTC.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const curLon = s.lon * p;
      const curOffset = curLon / 15;
      const curLocal = ((s.utc + curOffset) % 24 + 24) % 24;

      // Rotating globe + longitude map band
      x.fillStyle = '#e0f2fe';
      x.fillRect(46, 98, 360, 146);
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.strokeRect(46, 98, 360, 146);
      for (let gLon = -150; gLon <= 150; gLon += 30) {
        const gx = 226 + (gLon / 180) * 168;
        x.strokeStyle = gLon === 0 ? k.ink : k.ln;
        x.lineWidth = gLon === 0 ? 2.5 : 1;
        x.beginPath();
        x.moveTo(gx, 98);
        x.lineTo(gx, 244);
        x.stroke();
      }
      const px = 226 + (curLon / 180) * 168;
      const sunX = 226 + (((12 - s.utc) * 15) / 180) * 168;
      x.fillStyle = '#fbbf24';
      x.beginPath();
      x.arc(Math.max(58, Math.min(394, sunX)), 58, 20, 0, 2 * P);
      x.fill();
      T(x, 'Solar Noon ☀', Math.max(82, Math.min(370, sunX)), 30, k.am, 12, 'center', 'bold ');

      // Pin sliding along longitude
      x.fillStyle = k.ac;
      x.beginPath();
      x.arc(px, 172, 9, 0, 2 * P);
      x.fill();
      x.strokeStyle = '#fff';
      x.lineWidth = 2;
      x.stroke();
      T(x, '0° UTC', 226, 260, k.mu, 11.5, 'center', 'bold ');
      T(x, `${s.lon >= 0 ? '+' : ''}${Math.round(curLon)}°`, px, 154, k.ac, 12.5, 'center', 'bold ');

      // Live rotating analog clock face on right
      const cx = 508;
      const cy = 168;
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.beginPath();
      x.arc(cx, cy, 58, 0, 2 * P);
      x.fill();
      x.stroke();
      const hrAng = -P / 2 + ((curLocal % 12) / 12) * 2 * P;
      const minAng = -P / 2 + (curLocal % 1) * 2 * P;
      x.strokeStyle = k.ac;
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(cx, cy);
      x.lineTo(cx + 34 * Math.cos(hrAng), cy + 34 * Math.sin(hrAng));
      x.stroke();
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(cx, cy);
      x.lineTo(cx + 46 * Math.cos(minAng), cy + 46 * Math.sin(minAng));
      x.stroke();
      T(x, `${String(Math.round(curLocal) % 24).padStart(2, '0')}:00`, cx, 248, k.ac, 16, 'center', 'bold ');
      T(x, 'Local Solar Time', cx, 98, k.ink, 12.5, 'center', 'bold ');

      captionBanner(x, k, `360° ÷ 24h = 15° per hour · ${s.lon}° sits at UTC${c.offsetH >= 0 ? '+' : ''}${c.offsetH}h`, 312);
    },
  },

  {
    id: 'gini_lorenz',
    topic: 'Economics',
    lvl: 'Intermediate',
    name: 'Lorenz curve & Gini index',
    blurb: 'Visualize how evenly income is shared across households—zero Gini means total equality, 1 means one person holds all.',
    btn: 'Measure inequality',
    dur: 2.5,
    snd: { w: 'triangle', a: 280, b: 440, d: 1.5, n: [392] },
    vars: [['exp', 'Income skew exponent α', 1.0, 5.0, 0.2, 2.2, '']],
    calc: (s) => {
      // Lorenz L(x) = x^alpha -> Gini = (alpha - 1)/(alpha + 1)
      const gini = (s.exp - 1) / (s.exp + 1);
      const top20Share = (1 - Math.pow(0.8, s.exp)) * 100;
      return { gini, top20Share };
    },
    formula: (s, c) => `L(x) = x^${s.exp} → Gini = (${s.exp}−1)÷(${s.exp}+1) = ${f(c.gini, 2)}`,
    main: (c) => ['Gini index', c.gini, ''],
    read: (c) => [
      ['Gini coefficient (0–1)', f(c.gini, 2)],
      ['Top 20% income share', `${f(c.top20Share, 0)}%`],
    ],
    idea: (s, c) =>
      `The straight 45° line represents perfect equality (bottom 50% earn 50%). Real economies bow downward into a Lorenz curve L(x)=x^${s.exp}, giving a Gini of ${f(c.gini, 2)} where the top 20% earn ${f(c.top20Share, 0)}%.`,
    goal: G(
      'Model a balanced Nordic-style Gini around 0.25–0.30.',
      ['Adjust income skew exponent α.', 'Press Measure inequality.'],
      ['Try α = 1.6 or 1.8 → Gini ≈ 0.23–0.29.'],
      (_s, c) => c.gini >= 0.24 && c.gini <= 0.31,
      (_s, c) => `Gini is ${f(c.gini, 2)}. Tune exponent for 0.24–0.31.`
    ),
    predict: Q(
      'If every citizen in a town earned the exact same salary, the Gini index would be…',
      ['0.00 (Lorenz curve hugs the 45° diagonal)', '1.00', '0.50'],
      0,
      'Zero gap area between 45° line and Lorenz curve.'
    ),
    quiz: [
      Q('As a nation’s Lorenz curve bows deeper away from the 45° diagonal, inequality…', ['Rises toward Gini = 1', 'Drops to zero', 'Disappears'], 0, 'Gini equals the gap area divided by the triangle under 45°.'),
      Q('With Gini = 0.28 vs 0.60, which economy distributes income more evenly?', ['0.28', '0.60', 'Identical'], 0, 'Lower Gini means closer to the equality diagonal.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      // Visual 5-household income quintile stacks (20% chunks of town) instead of dry line plot
      const quintiles = [0, 1, 2, 3, 4].map((q) => {
        const lo = Math.pow(q * 0.2, s.exp);
        const hi = Math.pow((q + 1) * 0.2, s.exp);
        return (hi - lo) * 100;
      });
      const labels = ['Poorest 20%', 'Lower-Mid', 'Middle 20%', 'Upper-Mid', 'Top 20%'];
      T(x, `Town Income Shared Across 5 Groups (Gini = ${f(c.gini, 2)})`, 40, 44, k.ink, 16, 'left', 'bold ');

      // 20% equal benchmark dashed line
      const eqY = 266 - (20 / 85) * 185;
      x.strokeStyle = k.ok;
      x.setLineDash([6, 4]);
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(40, eqY);
      x.lineTo(596, eqY);
      x.stroke();
      x.setLineDash([]);
      T(x, 'Equal 20% each (Gini 0.00)', 592, eqY - 7, k.ok, 11.5, 'right', 'bold ');

      quintiles.forEach((share, i) => {
        const bx = 54 + i * 108;
        const animShare = 20 + (share - 20) * p;
        const barH = Math.max(4, (animShare / 85) * 185);
        const col = i === 4 && c.gini > 0.35 ? k.no : i === 0 && share < 10 ? k.am : k.ac;
        x.fillStyle = k.sf;
        x.strokeStyle = k.ln;
        x.lineWidth = 1.5;
        x.fillRect(bx, 74, 82, 192);
        x.strokeRect(bx, 74, 82, 192);
        x.fillStyle = col;
        x.fillRect(bx + 8, 266 - barH, 66, barH);
        T(x, `${f(animShare, 0)}%`, bx + 41, 256 - barH, col, 14, 'center', 'bold ');
        T(x, labels[i], bx + 41, 286, k.ink, 11, 'center', 'bold ');
      });

      stepTag(x, k, 1, `Bottom 20%: ${f(quintiles[0], 1)}%`, 40, 294, k.am);
      stepTag(x, k, 2, `Top 20%: ${f(c.top20Share, 0)}%`, 430, 294, c.gini <= 0.35 ? k.ok : k.no);
      captionBanner(x, k, `Equal shares = 20% in every bucket (Gini 0) · Skew α=${s.exp} concentrates ${f(c.top20Share, 0)}% in top tier!`, 312);
    },
  },

  {
    id: 'prisoners_dilemma',
    topic: 'Economics',
    lvl: 'Intermediate',
    name: 'Prisoner’s dilemma & game theory',
    blurb: 'Watch two rational rivals betray each other into a worse outcome—unless repeated trust flips the incentive!',
    btn: 'Play the dilemma',
    dur: 2.5,
    snd: { w: 'square', a: 260, b: 390, d: 1.5, n: [330] },
    vars: [
      ['coopA', 'Player A choice (0=Defect, 1=Coop)', 0, 1, 1, 1, ''],
      ['coopB', 'Player B choice (0=Defect, 1=Coop)', 0, 1, 1, 0, ''],
    ],
    calc: (s) => {
      // Payoff years in prison (lower is better) or reward points (0..5)
      const pts: Record<string, [number, number]> = {
        '1,1': [3, 3],
        '1,0': [0, 5],
        '0,1': [5, 0],
        '0,0': [1, 1],
      };
      const [pA, pB] = pts[`${s.coopA},${s.coopB}`];
      const total = pA + pB;
      return { pA, pB, total, optimal: s.coopA === 1 && s.coopB === 1, nash: s.coopA === 0 && s.coopB === 0 };
    },
    formula: (_s, c) => `Payoff: Player A = +${c.pA}, Player B = +${c.pB} (Joint Total = ${c.total})`,
    main: (c) => ['Joint payoff', c.total, 'pts'],
    read: (c) => [
      ['Player A reward', `${c.pA} pts`],
      ['Player B reward', `${c.pB} pts`],
      ['Outcome type', c.optimal ? 'Social Optimum (6 pts) ✓' : c.nash ? 'Nash Equilibrium Trap (2 pts)' : 'One-sided betrayal'],
    ],
    idea: (_s, c) =>
      `Even though mutual cooperation gives the highest combined score (3+3=${c.total === 6 ? '6' : '6 vs ' + c.total}), each player individually tempts themselves to defect (5 > 3 and 1 > 0)—trapping both at (1, 1)!`,
    goal: G(
      'Find both the Social Optimum (Coop, Coop) OR inspect the Nash Equilibrium trap (Defect, Defect). Reach joint payoff 6!',
      ['Set both Player A and Player B to Cooperate (1).', 'Press Play the dilemma.'],
      ['Cooperate (1) + Cooperate (1) gives 3 + 3 = 6 total points.'],
      (_s, c) => c.optimal,
      (_s, c) => `Total payoff is ${c.total}. Make both cooperate to reach 6.`
    ),
    predict: Q(
      'In a one-shot Prisoner’s Dilemma, mutual defection (1, 1) is the Nash Equilibrium because…',
      ['Neither player can gain by switching alone once the other defects', 'It gives the maximum combined total', 'It is illegal to cooperate'],
      0,
      'Switching unilaterally drops you from 1 to 0.'
    ),
    quiz: [
      Q('How do real businesses, ecosystems, and nations escape the Prisoner’s Dilemma?', ['Repeated interaction ("tit-for-tat") and enforceable contracts', 'Playing blindfolded once', 'Deleting payoffs'], 0, 'Future retaliation rewards long-term trust.'),
      Q('Price wars where two rival airlines cut profits together are a real-world…', ['Prisoner’s Dilemma', 'Ohm’s Law', 'Bernoulli tube'], 0, 'Individually tempting undercutting hurts both jointly.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 1 : k.p;
      const revealed = k.t0 == null || p > 0.35;
      const cells = [
        [0, 0, '1, 1', 'Nash Trap (2)'],
        [0, 1, '5, 0', 'A betrays B'],
        [1, 0, '0, 5', 'B betrays A'],
        [1, 1, '3, 3', 'Best Joint (6)'],
      ] as const;

      // Player decision reveal cards on left
      x.fillStyle = revealed ? (s.coopA ? k.ok : k.no) : k.gr;
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect(26, 78, 128, 72, 8);
      x.fill();
      x.stroke();
      T(x, 'Player A', 90, 104, revealed ? '#fff' : k.ink, 12.5, 'center', 'bold ');
      T(x, revealed ? (s.coopA ? 'COOPERATE' : 'DEFECT') : 'Choosing…', 90, 130, revealed ? '#fff' : k.mu, 13, 'center', 'bold ');

      x.fillStyle = revealed ? (s.coopB ? k.ok : k.no) : k.gr;
      x.beginPath();
      x.roundRect(26, 174, 128, 72, 8);
      x.fill();
      x.stroke();
      T(x, 'Player B', 90, 200, revealed ? '#fff' : k.ink, 12.5, 'center', 'bold ');
      T(x, revealed ? (s.coopB ? 'COOPERATE' : 'DEFECT') : 'Choosing…', 90, 226, revealed ? '#fff' : k.mu, 13, 'center', 'bold ');

      T(x, 'Player B:   Defect (0)      Cooperate (1)', 395, 58, k.am, 13.5, 'center', 'bold ');
      T(x, 'A: Defect', 178, 130, k.ac, 12.5, 'left', 'bold ');
      T(x, 'A: Coop', 178, 224, k.ac, 12.5, 'left', 'bold ');

      cells.forEach(([r, col, score, lbl]) => {
        const active = revealed && s.coopA === r && s.coopB === col;
        const bx = 252 + col * 160;
        const by = 78 + r * 98;
        x.fillStyle = active ? (r === 1 && col === 1 ? k.ok : r === 0 && col === 0 ? k.no : k.ac) : k.sf;
        x.fillRect(bx, by, 144, 86);
        x.strokeStyle = active ? k.ink : k.ln;
        x.lineWidth = active ? 3.5 : 1.5;
        x.strokeRect(bx, by, 144, 86);
        T(x, score, bx + 72, by + 38, active ? '#fff' : k.ink, 22, 'center', 'bold ');
        T(x, lbl, bx + 72, by + 64, active ? '#fff' : k.mu, 11.5, 'center', 'bold ');
      });
      captionBanner(x, k, revealed ? `Joint score = ${c.total} — mutual trust scores 6, but individual greed pulls to (1,1)!` : 'Both rivals locking in secret simultaneous choices…', 312);
    },
  },

  {
    id: 'spirometer',
    topic: 'Human Body',
    lvl: 'Beginner',
    name: 'Lung volumes & spirometer',
    blurb: 'Measure normal tidal breathing vs deep vital capacity and see the air your lungs never fully empty.',
    btn: 'Record breath trace',
    dur: 3.5,
    snd: { w: 'sine', a: 140, b: 220, d: 2, n: [262] },
    vars: [['depth', 'Breath effort % (20=calm, 100=max)', 20, 100, 10, 40, '%']],
    calc: (s) => {
      const residual = 1.2; // L never emptied
      const vitalMax = 4.6;
      const breathL = 0.5 + ((s.depth - 20) / 80) * 4.1;
      return { residual, vitalMax, breathL, totalLung: residual + vitalMax };
    },
    formula: (s, c) => `Effort ${s.depth}% → Breath volume = ${f(c.breathL, 2)} L (Residual 1.20 L stays inside!)`,
    main: (c) => ['Measured breath', c.breathL, 'L'],
    read: (c) => [
      ['Moved air volume', `${f(c.breathL, 2)} L`],
      ['Max Vital Capacity', `${f(c.vitalMax, 1)} L`],
      ['Residual Volume (trapped)', `${f(c.residual, 1)} L`],
    ],
    idea: (_s, c) =>
      `Calm resting tidal breaths move just ~0.50 L. A maximal inhale-and-exhale recruits your full Vital Capacity (${f(c.breathL, 2)} L up to 4.6 L), while 1.2 L of Residual Volume stays behind so air sacs never collapse!`,
    goal: G(
      'Demonstrate full Vital Capacity by exhaling ≥ 4.20 L in one breath.',
      ['Raise breath effort near 90–100%.', 'Press Record breath trace.'],
      ['Set breath effort ≥ 90%.'],
      (_s, c) => c.breathL >= 4.2,
      (_s, c) => `Moved ${f(c.breathL, 2)} L. Boost breath effort to reach ≥ 4.20 L.`
    ),
    predict: Q(
      'After blowing out as hard as you possibly can, how much air stays trapped inside your lungs?',
      ['About 1.2 liters (Residual Volume) keeping alveoli open', '0.00 liters — totally flat', '10 liters'],
      0,
      'Ribcage structure prevents total lung collapse.'
    ),
    quiz: [
      Q('Calm resting breath volume (~0.5 L) is called…', ['Tidal volume', 'Residual surge', 'Vital overload'], 0, 'Like gentle ocean tides moving in and out.'),
      Q('Sum of all air you CAN move in a single deepest breath is…', ['Vital capacity', 'Tidal echo', 'Dead pulse'], 0, 'Total capacity minus residual volume.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.62 : k.p;
      // Two-phase breathing cycle: inhale expands lungs (0..0.42), exhale pushes air into water bell (0.42..1)
      const inhale = p < 0.42 ? p / 0.42 : Math.max(0, 1 - (p - 0.42) / 0.58);
      const bellLift = k.t0 == null ? 0.7 : p < 0.42 ? 0.15 : Math.min(1, (p - 0.42) / 0.55);
      const movedL = k.t0 == null ? c.breathL : c.breathL * bellLift;

      // Left instrument card: Ribcage & Twin Lungs
      drawInstrumentCard(x, k, 32, 46, 250, 246, k.ac);
      T(x, 'Lungs & Alveoli', 157, 68, k.ink, 14, 'center', 'bold ');

      // Trachea & mouthpiece tube
      x.strokeStyle = k.ln;
      x.lineWidth = 10;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(157, 84);
      x.lineTo(157, 132);
      x.moveTo(157, 102);
      x.lineTo(356, 102);
      x.lineTo(356, 224);
      x.stroke();

      // Animated breath air particles through mouthpiece hose
      if (k.t0 != null) {
        flow(
          x,
          k.runClock,
          [
            [157, 118],
            [157, 102],
            [356, 102],
            [356, 224],
          ],
          p < 0.42 ? -1.4 : 1.6,
          p < 0.42 ? k.ok : k.ac,
          10,
          1
        );
      }

      // Twin expandable lungs with permanent Residual Volume pocket at bottom
      const expand = 1 + 0.24 * inhale * (s.depth / 100);
      [-42, 42].forEach((dx) => {
        const cx = 157 + dx;
        const cy = 190;
        const rx = 34 * expand;
        const ry = 56 * expand;
        x.save();
        x.fillStyle = '#fce7f3';
        x.strokeStyle = '#db2777';
        x.lineWidth = 2.5;
        x.beginPath();
        x.ellipse(cx, cy, rx, ry, dx < 0 ? 0.08 : -0.08, 0, 2 * P);
        x.fill();
        x.stroke();

        // Clip inside lung to show Residual Volume floor (1.2 L trapped) + Tidal/Vital zone above
        x.clip();
        x.fillStyle = 'rgba(239, 68, 68, 0.28)';
        x.fillRect(cx - rx - 4, cy + ry * 0.44, rx * 2 + 8, ry);
        x.strokeStyle = k.no;
        x.setLineDash([4, 3]);
        x.beginPath();
        x.moveTo(cx - rx, cy + ry * 0.44);
        x.lineTo(cx + rx, cy + ry * 0.44);
        x.stroke();
        x.setLineDash([]);
        x.restore();
      });

      T(x, '1.2 L Residual (stays!)', 157, 272, k.no, 11.5, 'center', 'bold ');
      stepTag(x, k, 1, p < 0.42 && k.t0 != null ? 'Inhaling air' : 'Exhaling into tube', 52, 82, k.ac);

      // Right instrument card: Water-Seal Bell Spirometer
      drawInstrumentCard(x, k, 306, 46, 302, 246, k.ok);
      T(x, 'Water-Bell Spirometer', 457, 68, k.ink, 14, 'center', 'bold ');

      // Outer water tank
      x.fillStyle = '#e0f2fe';
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.fillRect(342, 168, 128, 110);
      x.strokeRect(342, 168, 128, 110);

      // Floating rising measurement bell
      const liftPx = (movedL / 4.8) * 76;
      const bellTop = 178 - liftPx;
      x.fillStyle = 'rgba(37, 99, 235, 0.14)';
      x.strokeStyle = k.ac;
      x.lineWidth = 3;
      x.fillRect(362, bellTop, 88, 92);
      x.strokeRect(362, bellTop, 88, 92);
      T(x, `${f(movedL, 2)} L`, 406, bellTop + 44, k.ac, 17, 'center', 'bold ');
      T(x, 'Moved Air', 406, bellTop + 62, k.mu, 11, 'center', 'bold ');

      // Volume gauge scale beside bell
      const meterX = 528;
      x.fillStyle = k.gr;
      x.fillRect(meterX, 94, 34, 176);
      x.strokeStyle = k.ink;
      x.lineWidth = 1.8;
      x.strokeRect(meterX, 94, 34, 176);
      // Residual bottom band (1.2 L of 5.8 L total)
      const resH = (1.2 / 5.8) * 176;
      x.fillStyle = k.no;
      x.fillRect(meterX + 2, 270 - resH, 30, resH - 2);
      // Exhaled breath stack above residual
      const airH = Math.min(176 - resH, (movedL / 5.8) * 176);
      x.fillStyle = k.ok;
      x.fillRect(meterX + 2, 270 - resH - airH, 30, airH);
      T(x, `${f(c.breathL, 2)} L`, meterX + 17, 86, k.ok, 12.5, 'center', 'bold ');
      T(x, '1.2L', meterX + 17, 286, k.no, 11, 'center', 'bold ');

      captionBanner(x, k, `Moved ${f(c.breathL, 2)} L (${s.depth}% effort) · 1.2 L Residual Volume stays trapped so alveoli never collapse!`, 312);
    },
  },

  {
    id: 'reflex_arc',
    topic: 'Human Body',
    lvl: 'Beginner',
    name: 'Spinal reflex arc vs brain',
    blurb: 'Touch something hot and watch your spinal cord yank your hand away BEFORE the brain even feels pain!',
    btn: 'Touch hot pan',
    dur: 3,
    snd: { w: 'triangle', a: 360, b: 680, d: 1.5, n: [587] },
    vars: [['dist', 'Arm nerve length', 0.5, 1.2, 0.1, 0.8, 'm']],
    calc: (s) => {
      // Nerve conduction ~60 m/s; spinal loop = 2*dist/60 + 2ms synapse; brain loop adds +0.06s
      const spinalMs = (2 * s.dist) / 60 * 1000 + 3;
      const brainMs = spinalMs + 45;
      return { spinalMs, brainMs, savedMs: brainMs - spinalMs };
    },
    formula: (_s, c) => `Spinal hand yank = ${f(c.spinalMs, 1)} ms · Brain feels pain = ${f(c.brainMs, 1)} ms`,
    main: (c) => ['Reflex time', c.spinalMs, 'ms'],
    read: (c) => [
      ['Spinal muscle yank', `${f(c.spinalMs, 1)} ms`],
      ['Brain "Ouch!" notice', `${f(c.brainMs, 1)} ms`],
      ['Time saved', `${f(c.savedMs, 0)} ms faster ✓`],
    ],
    idea: (_s, c) =>
      `Pain signals speed at ~60 m/s to your spinal cord, which IMMEDIATELY fires motor neurons back to yank your hand in ${f(c.spinalMs, 1)} ms—saving ${f(c.savedMs, 0)} ms of burn damage before the message even climbs up to your brain!`,
    goal: G(
      'See how a short 0.5 m arm fires a reflex under 22 ms.',
      ['Set arm length to 0.5 m.', 'Press Touch hot pan.'],
      ['2 × 0.5 / 60s + 3ms = 19.7 ms.'],
      (s, c) => s.dist <= 0.55 && c.spinalMs <= 22,
      (_s, c) => `Reflex time ${f(c.spinalMs, 1)} ms. Reduce arm length to 0.5 m.`
    ),
    predict: Q(
      'Why do you pull your hand off a hot stove BEFORE you consciously think "ouch"?',
      ['The spinal cord loops directly to arm muscles without waiting for the brain', 'Muscles think independently with eyes', 'Heat teleports straight into muscles'],
      0,
      'Short spinal reflex arcs bypass slower brain processing.'
    ),
    quiz: [
      Q('Which neuron carries the pain alert FROM skin TOWARD the spinal cord?', ['Sensory neuron', 'Motor neuron', 'Red blood cell'], 0, 'Sensory IN → Interneuron → Motor OUT.'),
      Q('Typical myelinated human nerve signal speed is around…', ['50–100 m/s (~200 mph)', '1 km/h', 'Speed of light'], 0, 'Myelin insulation speeds electrical impulses dramatically.'),
    ],
    draw(x, _s, c, k) {
      const p = k.t0 == null ? 0 : k.p;
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.strokeRect(42, 145, 110, 62);
      x.strokeRect(275, 145, 110, 62);
      x.strokeRect(275, 42, 110, 56);
      x.strokeRect(490, 145, 110, 62);
      T(x, '🔥 Skin Finger', 97, 180, k.no, 13.5, 'center', 'bold ');
      T(x, 'Spinal Cord', 330, 180, k.ac, 14, 'center', 'bold ');
      T(x, '🧠 Brain', 330, 74, k.mu, 14, 'center', 'bold ');
      T(x, '💪 Muscle Yank', 545, 180, k.ok, 13.5, 'center', 'bold ');

      arrow(x, 152, 176, 273, 176, k.no, 3);
      arrow(x, 385, 176, 488, 176, k.ok, 3);
      arrow(x, 330, 145, 330, 100, k.mu, 2.5);
      if (p > 0.05) {
        const sx = p < 0.4 ? 152 + (p / 0.4) * 120 : 385 + Math.min(1, (p - 0.4) / 0.4) * 103;
        x.fillStyle = p < 0.4 ? k.no : k.ok;
        x.beginPath();
        x.arc(sx, 176, 8, 0, 2 * P);
        x.fill();
      }
      stepTag(x, k, 1, `Spinal yank: ${f(c.spinalMs, 1)} ms`, 34, 24, k.ok);
      stepTag(x, k, 2, `Brain notices: ${f(c.brainMs, 1)} ms`, 390, 24, k.mu);
      captionBanner(x, k, 'Fast spinal shortcut saves tissue BEFORE the conscious "Ouch!" arrives at your brain!', 312);
    },
  },

  {
    id: 'adsr_synth',
    topic: 'Music & Sound',
    lvl: 'Intermediate',
    name: 'Synthesizer ADSR envelope',
    blurb: 'Shape Attack, Decay, Sustain & Release to turn one synth wave into a plucked guitar, piano, or soft violin!',
    btn: 'Play shaped note',
    dur: 3,
    snd: { w: 'triangle', a: 440, b: 440, d: 2, n: [440] },
    vars: [
      ['att', 'Attack time (fade in)', 0.02, 0.8, 0.04, 0.06, 's'],
      ['sus', 'Sustain level', 0.0, 1.0, 0.1, 0.6, ''],
      ['rel', 'Release tail (fade out)', 0.1, 1.2, 0.1, 0.5, 's'],
    ],
    calc: (s) => {
      const style = s.att < 0.1 && s.sus < 0.2 ? 'Percussive pluck (guitar/piano)' : s.att > 0.35 ? 'Slow bowed pad (violin/choir)' : 'Brass / Synth lead';
      return { style, att: s.att, sus: s.sus };
    },
    formula: (s, c) => `A=${s.att}s · S=${f(s.sus * 100, 0)}% · R=${s.rel}s → ${c.style}`,
    main: (c) => ['Sustain level', c.sus * 100, '%'],
    read: (c) => [
      ['Attack speed', `${c.att} s`],
      ['Instrument character', c.style],
    ],
    idea: (s, c) =>
      `Even with the exact same pitch, volume shape over time defines an instrument! Sharp attack (${s.att}s) + low sustain mimics a plucked string; slow fade-in (${s.att}s) + lush release (${s.rel}s) turns it into a violin pad (${c.style}).`,
    goal: G(
      'Design a slow bowed violin/pad envelope (Attack ≥ 0.40 s, Sustain ≥ 0.7).',
      ['Slow down Attack time.', 'Raise Sustain level.', 'Press Play shaped note.'],
      ['Set Attack ≥ 0.40 s and Sustain ≥ 0.7.'],
      (s) => s.att >= 0.4 && s.sus >= 0.7,
      (s) => `Attack ${s.att}s, Sustain ${s.sus}. Make Attack ≥ 0.40s and Sustain ≥ 0.7.`
    ),
    predict: Q(
      'Which instrument has near-zero Attack time (instant burst) and near-zero Sustain?',
      ['A struck drum or plucked guitar', 'A pipe organ held steady', 'A swelling cello bow'],
      0,
      'Plucks peak instantaneously and fade out smoothly.'
    ),
    quiz: [
      Q('ADSR stands for…', ['Attack, Decay, Sustain, Release', 'Amplitude, Density, Speed, Radius', 'Audio Digital Sound Ratio'], 0, 'The four stages of every synthesizer note envelope.'),
      Q('What happens during the Release stage?', ['Volume fades smoothly to zero after you lift your finger off the key', 'Pitch jumps an octave', 'Filter turns off'], 0, 'Release controls the echo-like tail after key-up.'),
    ],
    draw(x, s, c, k) {
      const tCur = k.t0 == null ? 1.0 : k.p * 3.0;
      const decayEnd = s.att + 0.4;
      const keyOff = 1.8;
      const env = (t: number) => {
        if (t < s.att) return t / s.att;
        if (t < decayEnd) return 1 - ((t - s.att) / 0.4) * (1 - s.sus);
        if (t < keyOff) return s.sus;
        if (t < keyOff + s.rel) return s.sus * (1 - (t - keyOff) / s.rel);
        return 0;
      };
      const vol = Math.max(0, Math.min(1, env(tCur)));
      const stageIdx = tCur < s.att ? 0 : tCur < decayEnd ? 1 : tCur < keyOff ? 2 : tCur < keyOff + s.rel ? 3 : 4;
      const keyDown = k.t0 != null && tCur < keyOff;

      // Left hardware synth panel: Piano Key + 4 ADSR Stage Sliders/LEDs
      drawInstrumentCard(x, k, 28, 46, 356, 246, k.ac);
      T(x, 'Synthesizer Key & ADSR Stages', 206, 68, k.ink, 14, 'center', 'bold ');

      // Interactive synth key switch
      x.fillStyle = keyDown ? k.ac : k.gr;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(46, keyDown ? 90 : 84, 72, 134, 8);
      x.fill();
      x.stroke();
      T(x, keyDown ? 'HELD' : k.t0 == null ? 'KEY' : 'LIFTED', 82, keyDown ? 162 : 156, keyDown ? '#fff' : k.ink, 13, 'center', 'bold ');
      T(x, 'C4 · 440 Hz', 82, 238, k.mu, 11, 'center', 'bold ');

      // 4 animated ADSR stage columns
      const stages = [
        { code: 'A', name: 'Attack', val: 1 - s.att / 0.85, col: k.ac, tag: `${s.att}s` },
        { code: 'D', name: 'Decay', val: 0.65, col: k.am, tag: '0.4s' },
        { code: 'S', name: 'Sustain', val: s.sus, col: k.ok, tag: `${Math.round(s.sus * 100)}%` },
        { code: 'R', name: 'Release', val: s.rel / 1.2, col: k.no, tag: `${s.rel}s` },
      ];
      stages.forEach((st, i) => {
        const bx = 140 + i * 58;
        const active = k.t0 != null && stageIdx === i;
        x.fillStyle = active ? 'rgba(37, 99, 235, 0.08)' : k.sf;
        x.strokeStyle = active ? st.col : k.ln;
        x.lineWidth = active ? 2.5 : 1.5;
        x.beginPath();
        x.roundRect(bx, 86, 48, 134, 6);
        x.fill();
        x.stroke();

        const barH = Math.max(8, st.val * 86);
        x.fillStyle = st.col;
        x.fillRect(bx + 10, 198 - barH, 28, barH);
        T(x, st.code, bx + 24, 104, active ? st.col : k.ink, 14, 'center', 'bold ');
        T(x, st.tag, bx + 24, 214, k.mu, 10.5, 'center', 'bold ');
        T(x, st.name, bx + 24, 238, active ? st.col : k.mu, 10.5, 'center', 'bold ');
      });

      // Right cabinet: Pulsing Acoustic Speaker Cone + Live Output Meter
      drawInstrumentCard(x, k, 402, 46, 208, 246, vol > 0.05 ? k.ok : k.ln);
      T(x, 'Speaker Loudness', 506, 68, k.ink, 14, 'center', 'bold ');

      const spkX = 506;
      const spkY = 160;
      const pulseR = 44 + vol * 10 * Math.sin((k.runClock || 0) * 28);
      x.fillStyle = '#1e293b';
      x.beginPath();
      x.arc(spkX, spkY, 54, 0, 2 * P);
      x.fill();
      x.fillStyle = '#334155';
      x.beginPath();
      x.arc(spkX, spkY, Math.max(20, pulseR), 0, 2 * P);
      x.fill();
      x.fillStyle = vol > 0.1 ? k.am : '#64748b';
      x.beginPath();
      x.arc(spkX, spkY, 16 + vol * 6, 0, 2 * P);
      x.fill();

      // Sound shock rings proportional to real-time volume
      for (let r = 1; r <= 3; r++) {
        if (vol > r * 0.25) {
          x.strokeStyle = k.ac;
          x.globalAlpha = Math.max(0.15, vol - r * 0.18);
          x.lineWidth = 2.5;
          x.beginPath();
          x.arc(spkX, spkY, 58 + r * 11, -0.5, 0.5);
          x.stroke();
          x.beginPath();
          x.arc(spkX, spkY, 58 + r * 11, P - 0.5, P + 0.5);
          x.stroke();
          x.globalAlpha = 1;
        }
      }

      T(x, `Output: ${Math.round(vol * 100)}%`, 506, 244, vol > 0.05 ? k.ok : k.mu, 16, 'center', 'bold ');
      T(x, c.style.split('(')[0].trim(), 506, 266, k.ac, 11.5, 'center', 'bold ');
      captionBanner(x, k, `Character: ${c.style}`, 312);
    },
  },

  {
    id: 'resonance_tube',
    topic: 'Music & Sound',
    lvl: 'Intermediate',
    name: 'Resonance air column',
    blurb: 'Hold a tuning fork over a water-filled glass tube and adjust air length until standing waves boom loud!',
    btn: 'Strike tuning fork',
    dur: 3,
    snd: { w: 'sine', a: 512, b: 512, d: 2, n: [512] },
    vars: [
      ['freq', 'Tuning fork frequency', 256, 640, 64, 512, 'Hz'],
      ['len', 'Air column length L', 10, 45, 1, 17, 'cm'],
    ],
    calc: (s) => {
      // Speed of sound 343 m/s -> fundamental L1 = 343/(4*f) in cm
      const targetCm = (343 / (4 * s.freq)) * 100;
      const err = Math.abs(s.len - targetCm);
      const loud = Math.exp(-Math.pow(err / 2.2, 2)) * 100;
      return { targetCm, err, loud };
    },
    formula: (s, c) => `λ/4 = 34,300 ÷ (4×${s.freq} Hz) = ${f(c.targetCm, 1)} cm · Loudness = ${f(c.loud, 0)}%`,
    main: (c) => ['Resonance boom', c.loud, '%'],
    read: (c) => [
      ['Ideal quarter-wave L', `${f(c.targetCm, 1)} cm`],
      ['Volume boost', `${f(c.loud, 0)}%`],
    ],
    idea: (s, c) =>
      `A closed water tube traps a quarter-wavelength standing wave when air column L = v ÷ 4f = ${f(c.targetCm, 1)} cm! Matching L=${s.len} cm amplifies ${s.freq} Hz into a booming resonance (${f(c.loud, 0)}%).`,
    goal: G(
      'Tune the water column to hit ≥ 90% resonance for a 384 Hz tuning fork.',
      ['Set fork frequency to 384 Hz.', 'Adjust air length L to match λ/4.', 'Press Strike tuning fork.'],
      ['34,300 ÷ (4 × 384) ≈ 22.3 cm → try 22 cm.'],
      (s, c) => s.freq === 384 && c.loud >= 90,
      (s, c) => `Fork=${s.freq} Hz, L=${s.len} cm (${f(c.loud, 0)}%). Set 384 Hz and L ≈ 22 cm.`
    ),
    predict: Q(
      'Why does a quarter-wavelength standing wave happen in a bottle closed at one end?',
      ['Open top lets air vibrate freely (antinode) while closed water reflects a still node', 'Water sings independently', 'Sound stops moving'],
      0,
      'Node at closed bottom to antinode at open mouth spans λ/4.'
    ),
    quiz: [
      Q('If you use a higher-pitched tuning fork, the resonant air length gets…', ['Shorter (higher f = shorter λ)', 'Longer', 'Unchanged'], 0, 'L = v / (4f).'),
      Q('Blowing across a half-empty soda bottle makes a deeper note than a nearly full bottle because…', ['Longer air column traps longer wavelengths', 'More soda weighs down sound', 'Glass shrinks'], 0, 'More air = deeper resonance.'),
    ],
    draw(x, s, c, k) {
      const tubeTop = 76;
      const tubeH = 210;
      const airPx = (s.len / 45) * tubeH;
      // Glass cylinder
      x.fillStyle = k.ac;
      x.globalAlpha = 0.25;
      x.fillRect(250, tubeTop + airPx, 100, tubeH - airPx);
      x.globalAlpha = 1;
      x.strokeStyle = k.ink;
      x.lineWidth = 3;
      x.strokeRect(250, tubeTop, 100, tubeH);

      // Standing wave quarter-sine inside air column
      const osc = k.t0 == null ? 0.6 : Math.sin(k.runClock * 16) * (0.4 + 0.6 * (c.loud / 100));
      x.strokeStyle = c.loud >= 80 ? k.ok : k.am;
      x.lineWidth = 3;
      x.beginPath();
      for (let py = 0; py <= airPx; py += 2) {
        const amp = 32 * Math.cos(((py / airPx) * P) / 2) * osc;
        const px = 300 + amp;
        if (py === 0) x.moveTo(px, tubeTop + py);
        else x.lineTo(px, tubeTop + py);
      }
      x.stroke();

      T(x, `L = ${s.len} cm`, 235, tubeTop + airPx / 2, k.ink, 14, 'right', 'bold ');
      T(x, `Boom: ${f(c.loud, 0)}%`, 385, 150, c.loud >= 80 ? k.ok : k.mu, 22, 'left', 'bold ');
      T(x, `Target L = ${f(c.targetCm, 1)} cm`, 385, 180, k.ink, 14, 'left', 'bold ');
      captionBanner(x, k, 'Match air length L to λ/4 so reflected sound crests reinforce every vibration!', 312);
    },
  },
];
