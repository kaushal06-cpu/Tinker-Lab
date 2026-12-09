import type { SimDef } from '../types/sim';
import { P, T, arrow, captionBanner, f, fm, flow, stepTag } from '../utils/canvasHelpers';
import { G, Q } from '../utils/simLogic';

export const SIMS_NEW_12: SimDef[] = [
  // 2. Economics
  {
    id: 'elasticity_tax',
    topic: 'Economics',
    lvl: 'Intermediate',
    name: 'Price elasticity & who pays a sales tax',
    blurb: 'Impose a $4/unit tax on goods—discover whether consumers or sellers absorb the bill based on demand steepness!',
    btn: 'Apply unit tax',
    dur: 3.0,
    snd: { w: 'sine', a: 300, b: 450, d: 1.0 },
    vars: [
      ['elast', 'Demand elasticity (0.3=insulin..2.5=soda)', 0.3, 2.5, 0.2, 1.1, ''],
      ['tax', 'Government tax per unit', 1, 8, 1, 4, '$'],
    ],
    calc: (s) => {
      const supSlope = 1.0;
      const buyerShare = supSlope / (supSlope + s.elast);
      const buyerPays = s.tax * buyerShare;
      const sellerPays = s.tax - buyerPays;
      const qtyDrop = (s.tax * s.elast) / (supSlope + s.elast);
      return { buyerShare: buyerShare * 100, buyerPays, sellerPays, qtyDrop };
    },
    formula: (s, c) => `Buyer pays $${f(c.buyerPays, 2)} (${f(c.buyerShare, 0)}%) · Seller pays $${f(c.sellerPays, 2)} of $${s.tax} tax`,
    main: (c) => ['Buyer tax burden', c.buyerShare, '%'],
    read: (c) => [
      ['Paid by buyers (+price)', `$${f(c.buyerPays, 2)}/unit`],
      ['Paid by sellers (-margin)', `$${f(c.sellerPays, 2)}/unit`],
      ['Sales volume drop', `${f(c.qtyDrop * 8, 0)}% shrink`],
    ],
    idea: (s, c) =>
      `It doesn’t matter who writes the tax check to the government—economic incidence depends on who can walk away! For inelastic necessities (elasticity = 0.3, like insulin), buyers can’t walk away so they absorb ${f(c.buyerShare, 0)}% via higher prices.`,
    goal: G(
      'Model a steep medical necessity where consumers end up bearing ≥ 75% of the tax burden.',
      ['Lower Demand Elasticity to 0.3 (steep inelastic curve).', 'Apply any tax and click Apply unit tax.'],
      ['Lower elasticity means buyers have few substitutes, so price rises almost by the full tax!'],
      (s, c) => c.buyerShare >= 75,
      (s, c) => `Buyers currently pay ${f(c.buyerShare, 0)}%. Lower Demand Elasticity ≤ 0.3.`
    ),
    predict: Q(
      'When demand is very INELASTIC (steep vertical line, few substitutes), who bears most of a new product tax?',
      ['Buyers through higher shelf prices', 'Sellers exclusively', 'Nobody pays'],
      0,
      'Because buyers still have to buy the necessity, sellers can pass the tax forward!'
    ),
    quiz: [
      Q('What happens to total quantity sold when a tax hits a super-ELASTIC luxury (many substitutes)?', ['Sales volume drops sharply because buyers easily switch to alternatives', 'Sales rise', 'Price doubles with zero drop in sales'], 0, 'High elasticity means big buyer reaction to price hikes.'),
      Q('Economic tax incidence depends primarily on…', ['Relative elasticity of buyers vs sellers (not who legally mails the tax)', 'Storefront paint color', 'Day of the week'], 0, 'The more inelastic side absorbs the bigger slice.'),
    ],
    draw(x, s, c, k) {
      const ox = 84;
      const oy = 270;
      const w = 260;
      const h = 195;
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(ox, oy - h);
      x.lineTo(ox, oy);
      x.lineTo(ox + w, oy);
      x.stroke();
      T(x, 'Price $', ox - 8, oy - h + 10, k.mu, 11, 'right', 'bold ');
      T(x, 'Quantity', ox + w, oy + 16, k.mu, 11, 'right', 'bold ');

      // Supply line (slope +1)
      x.strokeStyle = k.ac;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(ox + 20, oy - 20);
      x.lineTo(ox + 230, oy - 190);
      x.stroke();
      T(x, 'Supply', ox + 225, oy - 196, k.ac, 11, 'right', 'bold ');

      // Demand line (steep if inelastic, flat if elastic)
      const dSteep = Math.min(140, 48 / s.elast);
      x.strokeStyle = k.am;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(ox + 20, oy - 105 - dSteep * 0.7);
      x.lineTo(ox + 230, oy - 105 + dSteep * 0.7);
      x.stroke();
      T(x, 'Demand', ox + 228, oy - 95 + dSteep * 0.7, k.am, 11, 'right', 'bold ');

      // Tax wedge animation on right bar chart
      const anim = k.t0 == null ? 0 : k.p;
      const bx = 408;
      const totalH = 175 * (0.2 + 0.8 * anim);
      const buyerH = totalH * (c.buyerShare / 100);
      const sellerH = totalH - buyerH;

      x.fillStyle = k.no;
      x.fillRect(bx, 250 - totalH, 160, buyerH);
      x.fillStyle = k.ac;
      x.fillRect(bx, 250 - sellerH, 160, sellerH);
      T(x, `Buyer: $${f(c.buyerPays, 2)} (${f(c.buyerShare, 0)}%)`, bx + 80, 250 - totalH + buyerH / 2 + 4, '#fff', 11.5, 'center', 'bold ');
      T(x, `Seller: $${f(c.sellerPays, 2)}`, bx + 80, 250 - sellerH / 2 + 4, '#fff', 11.5, 'center', 'bold ');

      stepTag(x, k, 1, `Elasticity = ${s.elast}`, 16, 16, k.am);
      stepTag(x, k, 2, `Tax Wedge = $${s.tax}/unit`, 16, 44, k.no);
      captionBanner(x, k, `Inelastic side pays more: Buyers absorb ${f(c.buyerShare, 0)}% · Sellers absorb ${f(100 - c.buyerShare, 0)}%.`, 312, k.ac);
    },
  },

  // 3. Human Body
  {
    id: 'kidney_nephron',
    topic: 'Human Body',
    lvl: 'Intermediate',
    name: 'Kidney nephron filtration & ADH balance',
    blurb: 'Pump blood into a nephron loop—watch glomerulus filtration push water in while ADH hormones reclaim it!',
    btn: 'Filter blood',
    dur: 3.5,
    snd: { w: 'sine', a: 260, b: 390, d: 1.3 },
    vars: [
      ['bp', 'Arterial pressure', 70, 140, 5, 100, 'mmHg'],
      ['adh', 'ADH hormone (0=hydrated..1=thirsty)', 0.1, 1.0, 0.1, 0.6, ''],
    ],
    calc: (s) => {
      const gfr = Math.max(40, Math.min(160, 125 * (s.bp / 100)));
      const reabsorbPct = 85 + s.adh * 14.2;
      const urineRate = (gfr * (100 - reabsorbPct)) / 100;
      return { gfr, reabsorbPct, urineRate };
    },
    formula: (s, c) => `GFR = ${f(c.gfr, 0)} mL/min · Reabsorbed = ${f(c.reabsorbPct, 1)}% → Output = ${f(c.urineRate, 2)} mL/min`,
    main: (c) => ['Filtration rate (GFR)', c.gfr, 'mL/min'],
    read: (c) => [
      ['Water reclaimed', `${f(c.reabsorbPct, 1)}%`],
      ['Final urine flow', `${f(c.urineRate, 2)} mL/min`],
      ['Hydration mode', c.reabsorbPct > 96 ? 'Water-saving (thirsty)' : 'Flushing excess water'],
    ],
    idea: (s, c) =>
      `Each of your 2 million kidney nephrons filters ~${f(c.gfr, 0)} mL/min of plasma at the glomerulus sieve—that would dehydrate you in 25 minutes unless the collecting duct reabsorbs ${f(c.reabsorbPct, 1)}% back into the blood! High ADH hormone opens aquaporin water doors to save water.`,
    goal: G(
      'Activate maximum dehydration-survival mode reclaiming ≥ 98% of filtered water.',
      ['Keep normal blood pressure around 100 mmHg.', 'Boost ADH hormone to 1.0.', 'Press Filter blood.'],
      ['ADH = 1.0 pulls ~99.2% of water back into bloodstream!'],
      (s, c) => c.reabsorbPct >= 98,
      (s, c) => `Currently reclaiming ${f(c.reabsorbPct, 1)}%. Boost ADH ≥ 0.92!`
    ),
    predict: Q(
      'Why does caffeine or drinking tons of plain water increase urine output quickly?',
      ['They suppress ADH hormone, closing water-reclaiming channels so more water exits', 'Kidneys stop filtering completely', 'Heart rate drops to zero'],
      0,
      'Less ADH = less water reclaimed in the collecting duct!'
    ),
    quiz: [
      Q('Which structures keep big blood cells & proteins OUT of the initial urine filtrate?', ['Glomerular basement membrane slits acting as a molecular sieve', 'Stomach acid', 'Alveoli sacs'], 0, 'Small salts, glucose, and urea pass; red blood cells stay inside blood vessels.'),
      Q('What healthy organ filters roughly 180 liters of fluid per day yet releases only ~1.5 L?', ['Kidneys (over 99% reabsorbed!)', 'Lungs', 'Liver'], 0, 'Massive filtration + massive selective reabsorption keeps blood chemistry spotless.'),
    ],
    draw(x, s, c, k) {
      // Glomerulus capillary ball left -> Nephron tubule -> Collecting duct right
      const pipe: Array<[number, number]> = [
        [95, 130],
        [200, 130],
        [235, 250],
        [310, 250],
        [345, 130],
        [490, 130],
        [490, 260],
      ];
      x.strokeStyle = k.gr;
      x.lineWidth = 22;
      x.lineCap = 'round';
      x.lineJoin = 'round';
      x.beginPath();
      x.moveTo(...pipe[0]);
      pipe.slice(1).forEach((p) => x.lineTo(...p));
      x.stroke();

      // Glomerulus tuft
      x.fillStyle = k.no + '44';
      x.strokeStyle = k.no;
      x.lineWidth = 3;
      x.beginPath();
      x.arc(95, 130, 32, 0, 2 * P);
      x.fill();
      x.stroke();
      T(x, 'Glomerulus', 95, 180, k.no, 11.5, 'center', 'bold ');

      if (k.t0 != null) {
        flow(x, k.runClock * (0.25 + c.gfr / 280), pipe, 1, k.ac, 14, 1);
      }

      // ADH aquaporin arrows pulling water back to blood at collecting duct
      const reclaimN = Math.round(1 + s.adh * 4);
      for (let i = 0; i < reclaimN; i++) {
        arrow(x, 476, 152 + i * 22, 412, 152 + i * 22, k.ok, 2.5);
      }
      T(x, `ADH Reabsorbs ${f(c.reabsorbPct, 1)}%`, 380, 224, k.ok, 11.5, 'right', 'bold ');
      T(x, `Urine: ${f(c.urineRate, 2)} mL/min`, 490, 282, k.ink, 11.5, 'center', 'bold ');

      stepTag(x, k, 1, `Pressure ${s.bp} mmHg → GFR ${f(c.gfr, 0)}`, 16, 16, k.no);
      stepTag(x, k, 2, `ADH = ${s.adh} reclaims H₂O`, 16, 44, k.ok);
      captionBanner(x, k, `Nephrons filter ${f(c.gfr, 0)} mL/min and salvage ${f(c.reabsorbPct, 1)}% back to blood!`, 312, k.ac);
    },
  },

  // 4. Music & Sound
  {
    id: 'guitar_fretboard',
    topic: 'Music & Sound',
    lvl: 'Intermediate',
    name: '12-tone musical ratios & octaves',
    blurb: 'Climb semitones up a musical scale—hear 2^(n/12) spacing lock into pure 3:2 fifths and 2:1 octaves!',
    btn: 'Play interval',
    dur: 2.2,
    snd: { w: 'triangle', a: 261.6, b: 392, d: 1.1 },
    vars: [
      ['semi', 'Semitones above C4', 0, 12, 1, 7, 'semitones'],
      ['base', 'Root frequency', 220, 440, 20, 260, 'Hz'],
    ],
    calc: (s) => {
      const ratio = Math.pow(2, s.semi / 12);
      const noteFreq = s.base * ratio;
      const names = ['Unison (1:1)', 'Min 2nd', 'Maj 2nd', 'Min 3rd', 'Maj 3rd', 'Perf 4th', 'Tritone', 'Perf 5th (3:2)', 'Min 6th', 'Maj 6th', 'Min 7th', 'Maj 7th', 'Octave (2:1)'];
      return { ratio, noteFreq, name: names[s.semi] || 'Interval' };
    },
    formula: (s, c) => `f = ${s.base} × 2^(${s.semi}/12) = ${f(c.noteFreq, 1)} Hz (${c.name}, ${f(c.ratio, 3)}×)`,
    main: (c) => ['Interval pitch', c.noteFreq, 'Hz'],
    read: (c) => [
      ['Interval name', c.name],
      ['Frequency ratio', `${f(c.ratio, 3)}× root`],
    ],
    idea: (s, c) =>
      `Modern keyboards split every 2:1 octave into 12 equal logarithmic jumps of 2^(1/12) ≈ 1.05946! Landing on 7 semitones gives 2^(7/12) = 1.4983—shockingly close to Pythagoras’s ultra-smooth 3:2 Perfect Fifth (${f(c.noteFreq, 1)} Hz).`,
    goal: G(
      'Locate the silky-smooth Perfect Fifth (7 semitones, ~1.50× ratio) above C4 (260 Hz).',
      ['Keep root around 260 Hz.', 'Set semitones = 7.', 'Press Play interval to hear both waves align!'],
      ['7 semitones out of 12 equals ~1.498× (almost exact 3:2)!'],
      (s) => s.semi === 7,
      (s, c) => `Currently at ${s.semi} semitones (${c.name}). Slide semitones to 7!`
    ),
    predict: Q(
      'Why do frets near the guitar nut sit far apart while frets near the body sit tightly packed?',
      ['Pitch is exponential — each semitone always shortens the remaining string by the same ~5.6% fraction', 'Fingers are smaller near the body', 'Wood stretches more near the nut'],
      0,
      'Constant percentage shrinkage (1 / 2^(1/12)) makes physical gaps shrink toward the bridge!'
    ),
    quiz: [
      Q('How many semitones make one full 2:1 musical octave?', ['12 semitones', '8 semitones', '10 semitones'], 0, 'Count all white + black piano keys from C to C: 12 steps!'),
      Q('If A4 is 440 Hz, what frequency is A5 one octave higher?', ['880 Hz (2 × 440)', '660 Hz', '452 Hz'], 0, 'One octave always doubles frequency.'),
    ],
    draw(x, s, c, k) {
      const ph = k.t0 == null ? 0 : k.runClock * 6;
      // Guitar fretboard neck
      x.fillStyle = '#78350f';
      x.fillRect(54, 86, 532, 62);
      for (let i = 0; i <= 12; i++) {
        const fx = 54 + 532 * (1 - Math.pow(2, -i / 12)) * 2;
        if (fx <= 586) {
          x.strokeStyle = i === s.semi ? k.am : '#e5e7eb';
          x.lineWidth = i === s.semi ? 4 : 2;
          x.beginPath();
          x.moveTo(fx, 86);
          x.lineTo(fx, 148);
          x.stroke();
          if (i === s.semi) {
            x.fillStyle = k.am;
            x.beginPath();
            x.arc(fx - 8, 117, 7, 0, 2 * P);
            x.fill();
          }
        }
      }

      // Dual wave comparison bottom
      x.strokeStyle = k.ac;
      x.lineWidth = 2.5;
      x.beginPath();
      for (let i = 0; i <= 140; i++) {
        const u = i / 140;
        const py = 225 + Math.sin(u * 4 * P - ph) * 26;
        if (i === 0) x.moveTo(54 + u * 532, py);
        else x.lineTo(54 + u * 532, py);
      }
      x.stroke();

      x.strokeStyle = k.ok;
      x.lineWidth = 2.5;
      x.beginPath();
      for (let i = 0; i <= 140; i++) {
        const u = i / 140;
        const py = 225 + Math.sin(u * 4 * c.ratio * P - ph * c.ratio) * 26;
        if (i === 0) x.moveTo(54 + u * 532, py);
        else x.lineTo(54 + u * 532, py);
      }
      x.stroke();

      stepTag(x, k, 1, `Blue = Root ${s.base} Hz`, 16, 16, k.ac);
      stepTag(x, k, 2, `Green = ${c.name} (${f(c.noteFreq, 1)} Hz)`, 220, 16, k.ok);
      captionBanner(x, k, `Ratio ${f(c.ratio, 3)}× — frets shrink exponentially along the neck!`, 312, k.ac);
    },
  },

  // 5. Environment
  {
    id: 'watershed_runoff',
    topic: 'Environment',
    lvl: 'Beginner',
    name: 'Watershed sponge & urban flash floods',
    blurb: 'Pour a heavy rainstorm onto forest soil vs paved city concrete—watch flood peaks spike or soak gently!',
    btn: 'Start storm',
    dur: 3.6,
    snd: { w: 'triangle', a: 180, b: 360, d: 1.4 },
    vars: [
      ['paved', 'Impervious concrete %', 0, 95, 5, 65, '%'],
      ['rain', 'Storm intensity', 20, 100, 10, 60, 'mm/hr'],
    ],
    calc: (s) => {
      const runoffFrac = 0.12 + (s.paved / 100) * 0.78;
      const peakFlow = s.rain * runoffFrac * 2.4;
      const soakedPct = (1 - runoffFrac) * 100;
      const floodDanger = peakFlow > 120;
      return { runoffFrac, peakFlow, soakedPct, floodDanger };
    },
    formula: (s, c) => `Peak River Flow = ${f(c.peakFlow, 0)} m³/s (${f(c.soakedPct, 0)}% soaked into soil)`,
    main: (c) => ['Peak river flow', c.peakFlow, 'm³/s'],
    read: (c) => [
      ['Groundwater recharge', `${f(c.soakedPct, 0)}% soaked`],
      ['Levee flood status', c.floodDanger ? 'OVERFLOW DANGER!' : 'Safe channel ✓'],
    ],
    idea: (s, c) =>
      `Forest soils act like a giant sponge absorbing up to 88% of rainfall and releasing it slowly to streams. Covering ${s.paved}% with roofs and asphalt blocks infiltration, rushing water directly into rivers at ${f(c.peakFlow, 0)} m³/s and triggering flash floods!`,
    goal: G(
      'Survive an intense 80 mm/hr cloudburst safely (peak river flow ≤ 80 m³/s) using green permeable land.',
      ['Raise storm intensity to 80 mm/hr.', 'Lower impervious pavement below 35% with parks/wetlands.', 'Press Start storm.'],
      ['Less asphalt = far more rainfall soaked harmlessly underground!'],
      (s, c) => s.rain >= 80 && c.peakFlow <= 80,
      (s, c) => `Storm=${s.rain} mm/hr, Peak=${f(c.peakFlow, 0)} m³/s. Keep rain ≥ 80 and slash pavement %!`
    ),
    predict: Q(
      'Why do heavily paved cities flood faster AND suffer drier streams in summer droughts?',
      ['Concrete rushes storm runoff straight out to sea instead of recharging underground aquifers', 'Concrete creates extra clouds', 'Trees drink river water instantly'],
      0,
      'Paved land bypasses underground groundwater storage completely!'
    ),
    quiz: [
      Q('Which city feature acts as "sponge infrastructure" to cut flash floods?', ['Permeable pavers, bioswales, rain gardens, and restored wetlands', 'Wider blacktop parking lots', 'Faster concrete drains only'], 0, 'Giving rain a path back into soil flattens flood hydrographs.'),
      Q('How does adding more asphalt change a river’s storm hydrograph?', ['Shorter lag time and much higher, sharper flood peak', 'Flatter, gentler wave', 'Zero change'], 0, 'Fast surface runoff arrives all at once.'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.55 : k.p;
      // Rain drops falling across watershed sky
      if (k.t0 != null && k.active) {
        x.strokeStyle = k.ac;
        x.lineWidth = 2;
        for (let i = 0; i < Math.round(8 + (s.rain / 100) * 18); i++) {
          const rx = 44 + ((i * 29) % 520);
          const ry = 46 + ((i * 31 + k.runClock * 200) % 95);
          x.beginPath();
          x.moveTo(rx, ry);
          x.lineTo(rx - 4, ry + 11);
          x.stroke();
        }
      }

      // Left watershed apparatus: Paved Asphalt vs Forest Soil Sponge above Aquifer Tank
      const landW = 350;
      const pavedW = (s.paved / 100) * landW;
      x.fillStyle = '#64748b';
      x.fillRect(46, 146, pavedW, 24);
      x.fillStyle = '#16a34a';
      x.fillRect(46 + pavedW, 146, landW - pavedW, 24);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(46, 146, landW, 24);
      if (s.paved > 14) T(x, `Paved ${s.paved}%`, 46 + pavedW / 2, 162, '#fff', 10.5, 'center', 'bold ');
      if (s.paved < 86) T(x, `Forest Soil ${100 - s.paved}%`, 46 + pavedW + (landW - pavedW) / 2, 162, '#fff', 10.5, 'center', 'bold ');

      // Surface runoff stream racing into river channel on right
      const runoffThick = Math.max(2, (c.runoffFrac * s.rain) / 14);
      x.strokeStyle = c.floodDanger ? k.no : k.ac;
      x.lineWidth = runoffThick;
      x.beginPath();
      x.moveTo(54, 142);
      x.lineTo(426, 142);
      x.stroke();
      T(x, `Fast Runoff → ${f(c.peakFlow, 0)} m³/s`, 220, 132, c.floodDanger ? k.no : k.ac, 11.5, 'center', 'bold ');

      // Underground soil sponge + groundwater aquifer box
      x.fillStyle = '#fef3c7';
      x.fillRect(46, 170, landW, 110);
      const waterLevel = Math.min(82, (c.soakedPct / 100) * 82 * p + 10);
      x.fillStyle = '#0ea5e955';
      x.fillRect(46, 280 - waterLevel, landW, waterLevel);
      x.strokeStyle = k.ink;
      x.strokeRect(46, 170, landW, 110);
      T(x, `Underground Aquifer (${f(c.soakedPct, 0)}% soaked)`, 221, 252, k.ac, 12, 'center', 'bold ');

      // Slow percolating blue drops through forest section
      if (s.paved < 95) {
        for (let i = 0; i < 5; i++) {
          const dx = 46 + pavedW + ((i + 0.5) / 5) * (landW - pavedW);
          const dy = 176 + ((k.runClock * 45 + i * 17) % 68);
          x.fillStyle = k.ac;
          x.beginPath();
          x.arc(dx, dy, 4, 0, 2 * P);
          x.fill();
        }
      }

      // River Levee Gauge Channel right
      x.fillStyle = k.sf;
      x.strokeStyle = c.floodDanger ? k.no : k.ink;
      x.lineWidth = 3;
      x.fillRect(436, 94, 140, 186);
      x.strokeRect(436, 94, 140, 186);
      const riverH = Math.min(182, (c.peakFlow / 200) * 182 * (0.25 + 0.75 * p));
      x.fillStyle = c.floodDanger ? k.no + '99' : k.ac + '99';
      x.fillRect(438, 278 - riverH, 136, riverH);
      // Levee danger mark at 120 m3/s
      const dangerY = 278 - (120 / 200) * 182;
      x.strokeStyle = k.no;
      x.lineWidth = 2;
      x.setLineDash([5, 4]);
      x.beginPath();
      x.moveTo(430, dangerY);
      x.lineTo(582, dangerY);
      x.stroke();
      x.setLineDash([]);
      T(x, 'Levee Top (120)', 506, dangerY - 7, k.no, 10.5, 'center', 'bold ');
      T(x, `${f(c.peakFlow, 0)} m³/s`, 506, 226, '#fff', 18, 'center', 'bold ');

      stepTag(x, k, 1, `Soil soaked: ${f(c.soakedPct, 0)}%`, 16, 16, k.ok);
      stepTag(x, k, 2, `River crest: ${f(c.peakFlow, 0)} m³/s`, 16, 44, c.floodDanger ? k.no : k.ac);
      captionBanner(x, k, c.floodDanger ? 'FLASH FLOOD! Replace pavement with porous soil to recharge aquifers & drop crest.' : 'Green soil sponge absorbs rainfall slowly — river stays safely below levee!', 312, c.floodDanger ? k.no : k.ok);
    },
  },

  // 6. Geography
  {
    id: 'ocean_thermohaline',
    topic: 'Geography',
    lvl: 'Intermediate',
    name: 'Global thermohaline ocean conveyor',
    blurb: 'Cool and salinate polar seawater—watch dense North Atlantic water plunge to drive Earth’s climate belt!',
    btn: 'Run ocean loop',
    dur: 3.8,
    snd: { w: 'sine', a: 180, b: 280, d: 1.5 },
    vars: [
      ['sal', 'Polar salinity', 31, 37, 0.5, 35, 'PSU'],
      ['temp', 'Polar water temp', -1, 12, 1, 2, '°C'],
    ],
    calc: (s) => {
      const density = 1000 + 0.8 * s.sal - 0.18 * s.temp;
      const sinkRate = Math.max(0, (density - 1025.5) * 4.2);
      return { density, sinkRate, stalled: sinkRate < 4 };
    },
    formula: (s, c) => `Seawater ρ = ${f(c.density, 1)} kg/m³ → Overturning Pump = ${f(c.sinkRate, 1)} Sv`,
    main: (c) => ['Circulation flow', c.sinkRate, 'Sv'],
    read: (c) => [
      ['Polar water density', `${f(c.density, 1)} kg/m³`],
      ['Conveyor belt state', c.stalled ? 'WEAK / STALLED!' : 'Strong deep sinking ✓'],
    ],
    idea: (s, c) =>
      `"Thermo" (temperature) + "haline" (salt) control seawater density (${f(c.density, 1)} kg/m³)! When warm tropical Gulf Stream water reaches the icy North Atlantic, evaporation + sea-ice formation leave behind cold, extra-salty water heavy enough to sink 4 km deep and pull global heat northward!`,
    goal: G(
      'Watch fresh glacial meltwater stall the ocean conveyor (< 3.0 Sv) by diluting polar salinity.',
      ['Drop polar salinity down to 31–32 PSU (simulating freshwater melt).', 'Raise polar temp slightly above 4 °C.', 'Press Run ocean loop.'],
      ['Low salt + warmer water stays buoyant on top instead of sinking!'],
      (s, c) => c.sinkRate < 3.0,
      (s, c) => `Current flow = ${f(c.sinkRate, 1)} Sv. Dilute salinity or warm water to drop < 3.0 Sv.`
    ),
    predict: Q(
      'Why does massive freshwater melting from Greenland ice sheets threaten to slow Europe’s Gulf Stream?',
      ['Freshwater dilutes ocean saltiness, making surface water too light to sink at the poles', 'Icebergs physically block ships', 'Saltwater evaporates faster'],
      0,
      'Without heavy salty sinking in the North Atlantic, the global pump weakens!'
    ),
    quiz: [
      Q('What makes polar surface seawater DENSEST so it plunges to the ocean floor?', ['Very COLD and very SALTY', 'Warm and fresh', 'Warm and salty'], 0, 'Both cold temperature and extra salt pack molecules tighter.'),
      Q('About how long does one water parcel take to complete the full global ocean conveyor belt?', ['~1,000 years', '~1 week', '~6 months'], 0, 'It moves slowly across the deep Atlantic, Indian, and Pacific basins.'),
    ],
    draw(x, s, c, k) {
      // Equator left -> Polar right ocean cross-section
      x.fillStyle = k.ac + '1a';
      x.fillRect(54, 88, 532, 186);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.strokeRect(54, 88, 532, 186);
      T(x, 'Equator (Warm Surface)', 72, 108, k.no, 11.5, 'left', 'bold ');
      T(x, 'Arctic Sink (Cold & Salty)', 568, 108, k.ac, 11.5, 'right', 'bold ');

      const loop: Array<[number, number]> = [
        [95, 130],
        [525, 130],
        [525, 240],
        [95, 240],
      ];
      x.strokeStyle = k.gr;
      x.lineWidth = 10;
      x.beginPath();
      x.moveTo(...loop[0]);
      loop.slice(1).forEach((p) => x.lineTo(...p));
      x.closePath();
      x.stroke();

      if (k.t0 != null) {
        const sp = Math.max(0.03, c.sinkRate / 35);
        flow(x, k.runClock * sp, loop, 1, c.stalled ? k.mu : k.ac, 16, 0);
      }
      arrow(x, 180, 130, 380, 130, k.no, 3);
      T(x, 'Warm Surface Current', 280, 120, k.no, 11, 'center', 'bold ');
      arrow(x, 420, 240, 200, 240, k.ac, 3);
      T(x, 'Cold Deep Abyssal Return', 310, 260, k.ac, 11, 'center', 'bold ');

      stepTag(x, k, 1, `Density = ${f(c.density, 1)} kg/m³`, 16, 16, k.ac);
      stepTag(x, k, 2, c.stalled ? 'Pump Stalled (< 4 Sv)' : `Conveyor Pumping ${f(c.sinkRate, 1)} Sv`, 16, 44, c.stalled ? k.no : k.ok);
      captionBanner(x, k, c.stalled ? 'Light fresh surface water refuses to sink — deep overturning stalls!' : 'Dense cold salty water plunges 4 km deep, driving global heat flow!', 312, c.stalled ? k.no : k.ok);
    },
  },

  // 9. Brain & Mind
  {
    id: 'dopamine_reward',
    topic: 'Brain & Mind',
    lvl: 'Intermediate',
    name: 'Dopamine & reward prediction error',
    blurb: 'Compare expected vs actual reward—see why dopamine spikes on SURPRISES rather than predictable payouts!',
    btn: 'Deliver trial',
    dur: 3.0,
    snd: { w: 'sine', a: 380, b: 760, d: 1.0 },
    vars: [
      ['exp', 'Expected reward (0..100)', 0, 100, 10, 30, 'pts'],
      ['got', 'Actual reward delivered (0..100)', 0, 100, 10, 80, 'pts'],
    ],
    calc: (s) => {
      const rpe = s.got - s.exp;
      const response =
        rpe > 15 ? 'Positive Burst! (Better than expected)' : rpe < -15 ? 'Dip Below Baseline! (Disappointment)' : 'Flat Baseline (Fully predicted)';
      return { rpe, response };
    },
    formula: (s, c) => `RPE = Actual (${s.got}) − Expected (${s.exp}) = ${c.rpe >= 0 ? '+' : ''}${c.rpe} (${c.response})`,
    main: (c) => ['Prediction error δ', c.rpe, 'pts'],
    read: (c) => [
      ['Dopamine firing', c.response],
      ['Brain learning signal', c.rpe > 10 ? 'Strengthen habit!' : c.rpe < -10 ? 'Weaken prediction!' : 'No update needed'],
    ],
    idea: (s, c) =>
      `Neuroscience discovered dopamine isn’t simple "pleasure juice"—it encodes Reward Prediction Error (RPE = Actual − Expected)! When a bonus arrives unexpectedly (${s.got} > ${s.exp}), dopamine surges +${c.rpe} to stamp that action into memory. Once a reward is 100% expected, the payout causes ZERO spike!`,
    goal: G(
      'Trigger a classic dopamine disappointment dip (RPE ≤ −50 pts) when an expected reward fails to arrive.',
      ['Set Expected reward high (≥ 70 pts).', 'Set Actual reward low (≤ 20 pts).', 'Press Deliver trial.'],
      ['Missing an anticipated reward drops firing below baseline!'],
      (s, c) => c.rpe <= -50,
      (s, c) => `RPE = ${c.rpe}. Set Expected high and Actual low to see RPE ≤ −50.`
    ),
    predict: Q(
      'After a dog learns that a bell ALWAYS predicts a 100% certain treat, when does its dopamine spike highest?',
      ['When the BELL rings (the surprise predictive cue), NOT when eating the expected treat!', 'Only after swallowing', 'Twice as high at bedtime'],
      0,
      'Prediction shifts the dopamine burst forward to the earliest unexpected predictor!'
    ),
    quiz: [
      Q('Why do variable slot-machine / loot-box schedules trigger larger dopamine spikes than fixed paychecks?', ['Unpredictable outcomes keep Positive Prediction Error (+δ) firing every win', 'They pay more total money', 'Screens glow brighter'], 0, 'Uncertainty prevents expectation from rising to match the reward.'),
      Q('In AI reinforcement learning (Q-learning), which equation directly mirrors brain dopamine?', ['Temporal-difference error: Actual Reward − Predicted Value', 'Bubble sort', 'Ohm’s law'], 0, 'Neuroscience and AI converged on the exact same prediction-error math!'),
    ],
    draw(x, s, c, k) {
      const p = k.t0 == null ? 0.45 : k.p;
      const col = c.rpe > 15 ? k.ok : c.rpe < -15 ? k.no : k.ac;
      // Animated Presynaptic Axon Terminal (left) -> Synaptic Cleft -> Dopamine Receptors + Brain Habit Meter (right)
      x.fillStyle = k.sf;
      x.strokeStyle = k.ink;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(52, 92, 152, 170, 22);
      x.fill();
      x.stroke();
      T(x, 'VTA Neuron', 128, 120, k.ink, 13, 'center', 'bold ');
      T(x, `Expected: ${s.exp}`, 128, 154, k.mu, 12, 'center', 'bold ');
      T(x, `Actual: ${s.got}`, 128, 176, col, 13, 'center', 'bold ');
      T(x, `δ = ${c.rpe >= 0 ? '+' : ''}${c.rpe}`, 128, 212, col, 20, 'center', 'bold ');

      // Synaptic cleft vesicle bursts flying across!
      const vesicles = c.rpe > 15 ? 12 : c.rpe < -15 ? 1 : 5;
      for (let i = 0; i < vesicles; i++) {
        const vx = 216 + (((p * 1.4 + i / vesicles) % 1) * 96);
        const vy = 122 + ((i * 23) % 110);
        x.fillStyle = col;
        x.beginPath();
        x.arc(vx, vy, 5.5, 0, 2 * P);
        x.fill();
      }

      // Postsynaptic Striatum Receptors + Firing Tachometer bar
      x.fillStyle = k.sf;
      x.strokeStyle = col;
      x.lineWidth = 2.5;
      x.beginPath();
      x.roundRect(326, 92, 260, 170, 14);
      x.fill();
      x.stroke();
      T(x, 'Nucleus Accumbens Firing', 456, 120, k.ink, 13, 'center', 'bold ');

      // Baseline horizontal meter with center 0
      x.fillStyle = k.gr;
      x.fillRect(352, 160, 208, 26);
      const midX = 456;
      const fillW = Math.min(100, Math.abs(c.rpe)) * p;
      x.fillStyle = col;
      if (c.rpe >= 0) x.fillRect(midX, 160, fillW, 26);
      else x.fillRect(midX - fillW, 160, fillW, 26);
      x.strokeStyle = k.ink;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(midX, 152);
      x.lineTo(midX, 194);
      x.stroke();
      T(x, '−100', 354, 204, k.no, 10.5, 'left', 'bold ');
      T(x, '0 Baseline', midX, 204, k.mu, 10.5, 'center', 'bold ');
      T(x, '+100', 558, 204, k.ok, 10.5, 'right', 'bold ');
      T(x, c.rpe > 15 ? 'BURST: Stamp habit in!' : c.rpe < -15 ? 'DIP: Unlearn prediction!' : 'Steady baseline', 456, 236, col, 12.5, 'center', 'bold ');

      stepTag(x, k, 1, `Expected = ${s.exp} · Actual = ${s.got}`, 16, 16, k.ac);
      stepTag(x, k, 2, `RPE = ${c.rpe >= 0 ? '+' : ''}${c.rpe} pts`, 16, 44, col);
      captionBanner(x, k, `Dopamine signal = ${c.response}`, 312, col);
    },
  },

];
