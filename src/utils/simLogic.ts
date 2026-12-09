import { P } from './canvasHelpers';
import type { SimGoal, SimQuiz } from '../types/sim';

export const G = (
  text: string,
  steps: string[],
  hints: string[],
  ok: SimGoal['ok'],
  miss: SimGoal['miss']
): SimGoal => ({ text, steps, hints, ok, miss });

export const Q = (q: string, o: string[], a: number, w: string): SimQuiz => ({ q, o, a, w });

export const earth = (s: Record<string, any>) => Math.abs(s.g - 9.8) < 0.05;

export const NAMES: Record<string, string> = {
  bubble: 'Bubble sort',
  selection: 'Selection sort',
  insertion: 'Insertion sort',
  merge: 'Merge sort',
  quick: 'Quick sort',
  heap: 'Heap sort',
};

export const ALG: Record<string, (a: number[]) => number[][]> = {
  bubble: (a) => {
    const o: number[][] = [];
    let sw = 1;
    for (let e = a.length; sw && e > 1; e--) {
      sw = 0;
      for (let i = 1; i < e; i++) {
        o.push([0, i - 1, i]);
        if (a[i - 1] > a[i]) {
          [a[i - 1], a[i]] = [a[i], a[i - 1]];
          o.push([1, i - 1, i]);
          sw = 1;
        }
      }
    }
    return o;
  },
  selection: (a) => {
    const o: number[][] = [];
    for (let i = 0; i < a.length - 1; i++) {
      let m = i;
      for (let j = i + 1; j < a.length; j++) {
        o.push([0, m, j]);
        if (a[j] < a[m]) m = j;
      }
      if (m !== i) {
        [a[i], a[m]] = [a[m], a[i]];
        o.push([1, i, m]);
      }
    }
    return o;
  },
  insertion: (a) => {
    const o: number[][] = [];
    for (let i = 1; i < a.length; i++) {
      for (let j = i; j > 0; j--) {
        o.push([0, j - 1, j]);
        if (a[j - 1] > a[j]) {
          [a[j - 1], a[j]] = [a[j], a[j - 1]];
          o.push([1, j - 1, j]);
        } else break;
      }
    }
    return o;
  },
  merge: (a) => {
    const o: number[][] = [];
    const m = (l: number, h: number) => {
      if (h <= l) return;
      const d = (l + h) >> 1;
      m(l, d);
      m(d + 1, h);
      const b = a.slice();
      let i = l;
      let j = d + 1;
      let k = l;
      while (i <= d && j <= h) {
        o.push([0, i, j]);
        if (b[i] <= b[j]) {
          a[k] = b[i];
          o.push([2, k++, b[i++]]);
        } else {
          a[k] = b[j];
          o.push([2, k++, b[j++]]);
        }
      }
      while (i <= d) {
        a[k] = b[i];
        o.push([2, k++, b[i++]]);
      }
      while (j <= h) {
        a[k] = b[j];
        o.push([2, k++, b[j++]]);
      }
    };
    m(0, a.length - 1);
    return o;
  },
  quick: (a) => {
    const o: number[][] = [];
    const q = (l: number, h: number) => {
      if (l >= h) return;
      const p = a[h];
      let i = l;
      for (let j = l; j < h; j++) {
        o.push([0, j, h]);
        if (a[j] < p) {
          [a[i], a[j]] = [a[j], a[i]];
          o.push([1, i, j]);
          i++;
        }
      }
      [a[i], a[h]] = [a[h], a[i]];
      o.push([1, i, h]);
      q(l, i - 1);
      q(i + 1, h);
    };
    q(0, a.length - 1);
    return o;
  },
  heap: (a) => {
    const o: number[][] = [];
    const n = a.length;
    const sf = (i: number, e: number) => {
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < e) {
          o.push([0, l, m]);
          if (a[l] > a[m]) m = l;
        }
        if (r < e) {
          o.push([0, r, m]);
          if (a[r] > a[m]) m = r;
        }
        if (m === i) return;
        [a[i], a[m]] = [a[m], a[i]];
        o.push([1, i, m]);
        i = m;
      }
    };
    for (let i = (n >> 1) - 1; i >= 0; i--) sf(i, n);
    for (let e = n - 1; e > 0; e--) {
      [a[0], a[e]] = [a[e], a[0]];
      o.push([1, 0, e]);
      sf(0, e);
    }
    return o;
  },
};

export const EL: Array<[string, string]> =
  'H Hydrogen,He Helium,Li Lithium,Be Beryllium,B Boron,C Carbon,N Nitrogen,O Oxygen,F Fluorine,Ne Neon,Na Sodium,Mg Magnesium,Al Aluminium,Si Silicon,P Phosphorus,S Sulfur,Cl Chlorine,Ar Argon,K Potassium,Ca Calcium,Sc Scandium,Ti Titanium,V Vanadium,Cr Chromium,Mn Manganese,Fe Iron,Co Cobalt,Ni Nickel,Cu Copper,Zn Zinc,Ga Gallium,Ge Germanium,As Arsenic,Se Selenium,Br Bromine,Kr Krypton,Rb Rubidium,Sr Strontium,Y Yttrium,Zr Zirconium,Nb Niobium,Mo Molybdenum,Tc Technetium,Ru Ruthenium,Rh Rhodium,Pd Palladium,Ag Silver,Cd Cadmium,In Indium,Sn Tin,Sb Antimony,Te Tellurium,I Iodine,Xe Xenon,Cs Caesium,Ba Barium,La Lanthanum,Ce Cerium,Pr Praseodymium,Nd Neodymium,Pm Promethium,Sm Samarium,Eu Europium,Gd Gadolinium,Tb Terbium,Dy Dysprosium,Ho Holmium,Er Erbium,Tm Thulium,Yb Ytterbium,Lu Lutetium,Hf Hafnium,Ta Tantalum,W Tungsten,Re Rhenium,Os Osmium,Ir Iridium,Pt Platinum,Au Gold,Hg Mercury,Tl Thallium,Pb Lead,Bi Bismuth,Po Polonium,At Astatine,Rn Radon,Fr Francium,Ra Radium,Ac Actinium,Th Thorium,Pa Protactinium,U Uranium,Np Neptunium,Pu Plutonium,Am Americium,Cm Curium,Bk Berkelium,Cf Californium,Es Einsteinium,Fm Fermium,Md Mendelevium,No Nobelium,Lr Lawrencium,Rf Rutherfordium,Db Dubnium,Sg Seaborgium,Bh Bohrium,Hs Hassium,Mt Meitnerium,Ds Darmstadtium,Rg Roentgenium,Cn Copernicium,Nh Nihonium,Fl Flerovium,Mc Moscovium,Lv Livermorium,Ts Tennessine,Og Oganesson'
    .split(',')
    .map((q) => {
      const [sym, nm] = q.split(' ');
      return [sym, nm];
    });

export const SN: Record<string, string> = {
  linear: 'Linear search',
  binary: 'Binary search',
  jump: 'Jump search',
  interp: 'Interpolation search',
  expo: 'Exponential search',
  tern: 'Ternary search',
};

export const SD: Record<string, string> = {
  linear: 'Linear: check items one by one from the start.',
  binary: 'Binary: check the middle and drop the half that cannot hold the target.',
  jump: 'Jump: leap ahead in blocks of √n, then scan the last block.',
  interp: 'Interpolation: guess the position from the value, like opening a dictionary near the right letter.',
  expo: 'Exponential: gallop 1, 2, 4, 8… until you overshoot, then binary search that stretch.',
  tern: 'Ternary: probe two points and keep the third that can hold the target.',
};

export function SRCH(n: number, idx: number): Record<string, Array<[number, number, number, string]>> {
  const tv = idx * 3;
  const st = (p: number, lo: number, hi: number, nt: string): [number, number, number, string] => [
    p,
    lo,
    hi,
    'checks ' + p * 3 + (p * 3 === tv ? ' = target. Found it!' : p * 3 < tv ? ' (too small)' : ' (too big)') + nt,
  ];
  const R: Record<string, Array<[number, number, number, string]>> = {};
  R.linear = [];
  for (let k = 1; k <= idx; k++) R.linear.push(st(k, k, n, ' → next item'));

  const bin = (lo: number, hi: number, o: Array<[number, number, number, string]>, nt: string) => {
    while (lo <= hi) {
      const m = (lo + hi) >> 1;
      o.push(st(m, lo, hi, m === idx ? '' : nt));
      if (m === idx) break;
      if (m < idx) lo = m + 1;
      else hi = m - 1;
    }
  };

  R.binary = [];
  bin(1, n, R.binary, ' → drop half');

  R.jump = [];
  {
    const b = Math.max(1, Math.floor(Math.sqrt(n)));
    let prev = 0;
    let p = b;
    let pp = 1;
    for (;;) {
      pp = Math.min(p, n);
      R.jump.push(
        st(pp, prev + 1, n, pp === idx ? '' : pp * 3 < tv ? ' → jump ahead ' + b : ' → overshot, scan back')
      );
      if (pp * 3 >= tv || pp === n) break;
      prev = pp;
      p += b;
    }
    if (pp !== idx) {
      for (let k = prev + 1; k < pp; k++) {
        R.jump.push(st(k, prev + 1, pp, k === idx ? '' : ' → scan block'));
        if (k === idx) break;
      }
    }
  }

  R.interp = [];
  {
    let lo = 1;
    let hi = n;
    while (lo <= hi) {
      const q = hi > lo ? lo + Math.floor(((tv - lo * 3) * (hi - lo)) / (hi * 3 - lo * 3)) : lo;
      const m = Math.min(hi, Math.max(lo, q));
      R.interp.push(st(m, lo, hi, m === idx ? '' : ' → guess by value'));
      if (m === idx) break;
      if (m * 3 < tv) lo = m + 1;
      else hi = m - 1;
    }
  }

  R.expo = [];
  {
    let prev = 0;
    let b = 1;
    let pos = 1;
    for (;;) {
      pos = Math.min(b, n);
      R.expo.push(
        st(pos, 1, pos, pos === idx ? '' : pos * 3 < tv ? ' → gallop 1, 2, 4, 8…' : ' → overshot, binary search inside')
      );
      if (pos * 3 >= tv || pos === n) break;
      prev = pos;
      b *= 2;
    }
    if (pos !== idx) bin(prev + 1, pos - 1, R.expo, ' → binary inside');
  }

  R.tern = [];
  {
    let lo = 1;
    let hi = n;
    while (lo <= hi) {
      const t = Math.floor((hi - lo) / 3);
      const a = lo + t;
      const b = hi - t;
      R.tern.push(st(a, lo, hi, a === idx ? '' : ' → probe'));
      if (a === idx) break;
      if (b !== a) {
        R.tern.push(st(b, lo, hi, b === idx ? '' : ' → probe'));
        if (b === idx) break;
      }
      if (idx < a) hi = a - 1;
      else if (idx > b) lo = b + 1;
      else {
        lo = a + 1;
        hi = b - 1;
      }
    }
  }
  return R;
}

export const PL: Array<[string, string, number, number, number, string, number]> = [
  ['mercury', 'Mercury', 0.387, 0.241, 47.4, '#9CA3AF', 3],
  ['venus', 'Venus', 0.723, 0.615, 35, '#F5B35A', 4.5],
  ['earth', 'Earth', 1, 1, 29.8, '#3B82F6', 5],
  ['mars', 'Mars', 1.524, 1.881, 24.1, '#EF4444', 4],
  ['jupiter', 'Jupiter', 5.203, 11.86, 13.1, '#D69E6B', 8],
  ['saturn', 'Saturn', 9.537, 29.46, 9.7, '#E3C977', 7],
  ['uranus', 'Uranus', 19.19, 84.01, 6.8, '#67E8F9', 6],
  ['neptune', 'Neptune', 30.07, 164.8, 5.4, '#6366F1', 6],
];

export const PN: Record<string, string> = Object.fromEntries(PL.map((p) => [p[0], p[1]]));

export function PCAT(z: number): string {
  if ([3, 11, 19, 37, 55, 87].includes(z)) return 'Alkali metal';
  if ([4, 12, 20, 38, 56, 88].includes(z)) return 'Alkaline earth metal';
  if ([2, 10, 18, 36, 54, 86, 118].includes(z)) return 'Noble gas';
  if ([9, 17, 35, 53, 85, 117].includes(z)) return 'Halogen';
  if ([1, 6, 7, 8, 15, 16, 34].includes(z)) return 'Nonmetal';
  if ([5, 14, 32, 33, 51, 52].includes(z)) return 'Metalloid';
  if (z >= 57 && z <= 71) return 'Lanthanide';
  if (z >= 89 && z <= 103) return 'Actinide';
  if ((z >= 21 && z <= 30) || (z >= 39 && z <= 48) || (z >= 72 && z <= 80) || (z >= 104 && z <= 112)) {
    return 'Transition metal';
  }
  return 'Post-transition metal';
}

export function MSH(d: number, g: number): number {
  let p = 0.5;
  const ed = 0.1 + 0.5 * (1 - d / 10);
  const el = 0.1 + 0.5 * (d / 10);
  for (let i = 0; i < g; i++) {
    const a = p * (1 - ed);
    const b = (1 - p) * (1 - el);
    p = a / (a + b);
  }
  return p;
}

export function MN(d: number): string {
  if (d < 1 || d > 28.5) return 'New Moon';
  if (d < 6.4) return 'Waxing crescent';
  if (d < 8.4) return 'First quarter';
  if (d < 13.8) return 'Waxing gibbous';
  if (d < 15.8) return 'Full Moon';
  if (d < 21.2) return 'Waning gibbous';
  if (d < 23.2) return 'Last quarter';
  return 'Waning crescent';
}

export interface LensResult {
  type: 'convex' | 'concave';
  caseName: string;
  nature: 'Real' | 'Virtual' | 'Infinity';
  orientation: 'Inverted' | 'Upright' | 'Parallel';
  sizeDesc: 'Diminished' | 'Same size' | 'Magnified' | 'Infinity';
  v: number;
  m: number;
  atInfinity: boolean;
  isVirtual: boolean;
}

export function calcLens(u: number, fVal: number, isConcave = false): LensResult {
  if (isConcave) {
    // Diverging lens: f is negative (-fVal)
    const fSigned = -fVal;
    const v = (u * fSigned) / (u - fSigned); // negative (virtual, same side as object)
    const m = -v / u; // positive, < 1
    return {
      type: 'concave',
      caseName: 'Concave lens (any distance): Virtual, upright, diminished',
      nature: 'Virtual',
      orientation: 'Upright',
      sizeDesc: 'Diminished',
      v,
      m,
      atInfinity: false,
      isVirtual: true,
    };
  }

  // Convex (converging) lens: all 5 cases
  if (Math.abs(u - fVal) < 0.05) {
    return {
      type: 'convex',
      caseName: 'Object at F (u = f): Rays emerge parallel — image at infinity',
      nature: 'Infinity',
      orientation: 'Parallel',
      sizeDesc: 'Infinity',
      v: Infinity,
      m: Infinity,
      atInfinity: true,
      isVirtual: false,
    };
  }
  const v = (u * fVal) / (u - fVal);
  const m = -v / u;
  if (u < fVal) {
    return {
      type: 'convex',
      caseName: 'Inside F (u < f): Virtual, upright, magnified',
      nature: 'Virtual',
      orientation: 'Upright',
      sizeDesc: 'Magnified',
      v,
      m,
      atInfinity: false,
      isVirtual: true,
    };
  }
  if (Math.abs(u - 2 * fVal) < 0.05) {
    return {
      type: 'convex',
      caseName: 'At 2F (u = 2f): Real, inverted, same size (×1.00)',
      nature: 'Real',
      orientation: 'Inverted',
      sizeDesc: 'Same size',
      v,
      m,
      atInfinity: false,
      isVirtual: false,
    };
  }
  if (u > 2 * fVal) {
    return {
      type: 'convex',
      caseName: 'Beyond 2F (u > 2f): Real, inverted, diminished',
      nature: 'Real',
      orientation: 'Inverted',
      sizeDesc: 'Diminished',
      v,
      m,
      atInfinity: false,
      isVirtual: false,
    };
  }
  return {
    type: 'convex',
    caseName: 'Between F and 2F (f < u < 2f): Real, inverted, magnified',
    nature: 'Real',
    orientation: 'Inverted',
    sizeDesc: 'Magnified',
    v,
    m,
    atInfinity: false,
    isVirtual: false,
  };
}

export function calcProjectile(v: number, angleDeg: number, g: number, h0 = 0) {
  const r = (angleDeg * P) / 180;
  const vx = v * Math.cos(r);
  const vy = v * Math.sin(r);
  const T = (vy + Math.sqrt(vy * vy + 2 * g * h0)) / g;
  const R = vx * T;
  const H = h0 + (vy * vy) / (2 * g);
  return { vx, vy, T, R, H };
}

export function calcHearingLimit(age: number): number {
  return Math.max(6000, 20000 - 160 * (age - 10) * 1.5);
}

export function calcSafeHours(db: number): number {
  return db <= 85 ? 24 : 8 * Math.pow(2, (85 - db) / 3);
}

export function computeAnimState(
  clock: number,
  t0: number | null,
  dur: number,
  continuous = false
): { el: number; runClock: number; p: number; active: boolean; done: boolean } {
  if (continuous) {
    const el = t0 == null ? clock : Math.max(0, clock - t0);
    return { el, runClock: el, p: 1, active: true, done: false };
  }
  if (t0 == null) {
    return { el: 0, runClock: 0, p: 0, active: false, done: false };
  }
  const el = Math.max(0, clock - t0);
  const runClock = Math.min(el, dur);
  const p = dur > 0 ? Math.min(1, el / dur) : 1;
  return {
    el,
    runClock,
    p,
    active: el < dur,
    done: el >= dur,
  };
}
