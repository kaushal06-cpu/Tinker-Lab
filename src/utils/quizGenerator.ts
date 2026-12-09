import type { SimDef, SimQuiz } from '../types/sim';
import { f } from './canvasHelpers';

export interface ArenaQuestion {
  id: string;
  simId: string;
  simName: string;
  topic: string;
  source: 'procedural' | 'ai' | 'curated';
  quiz: SimQuiz;
}

/**
 * Deterministically or randomly shuffles an array without mutating input.
 */
export function shuffleArray<T>(items: T[], rng: () => number = Math.random): T[] {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Shuffles option positions (A, B, C, ...) while updating the correct answer index `a`.
 */
export function shuffleQuizOptions(quiz: SimQuiz, rng: () => number = Math.random): SimQuiz {
  const indexed = quiz.o.map((text, idx) => ({ text, isCorrect: idx === quiz.a }));
  const shuffled = shuffleArray(indexed, rng);
  const newAns = Math.max(0, shuffled.findIndex((item) => item.isCorrect));
  return {
    q: quiz.q,
    o: shuffled.map((item) => item.text),
    a: newAns,
    w: quiz.w,
  };
}

function buildDefaults(sim: SimDef): Record<string, any> {
  const vals: Record<string, any> = {};
  for (const v of sim.vars) {
    vals[v[0]] = v[5];
  }
  if (sim.init) Object.assign(vals, sim.init);
  return vals;
}

function snapToStep(raw: number, min: number, max: number, step: number): number {
  const s = step > 0 ? step : 1;
  const k = Math.round((raw - min) / s);
  const clamped = Math.min(max, Math.max(min, min + k * s));
  return Number(clamped.toFixed(6));
}

function formatNumUnit(val: number, unit: string): string {
  const abs = Math.abs(val);
  const dec = abs >= 100 ? 0 : abs >= 10 ? 1 : 2;
  return `${f(val, dec)}${unit ? ' ' + unit : ''}`;
}

function numericDistractors(correctVal: number, unit: string, rng: () => number): string[] {
  const candidates = new Set<string>();
  const correctStr = formatNumUnit(correctVal, unit);
  const multipliers = [0.5, 0.72, 1.35, 1.8, 2.2, 0.35];
  const shuffledMults = shuffleArray(multipliers, rng);

  for (const m of shuffledMults) {
    if (candidates.size >= 3) break;
    let fake = correctVal === 0 ? (m > 1 ? 12 : 4) : correctVal * m;
    if (unit === '%' && correctVal >= 0 && correctVal <= 100) {
      fake = Math.min(100, Math.max(0, fake));
    }
    const str = formatNumUnit(fake, unit);
    if (str !== correctStr) {
      candidates.add(str);
    }
  }

  let pad = 1;
  while (candidates.size < 3) {
    const fallbackVal = correctVal + pad * (Math.abs(correctVal) > 10 ? 7 : 1.5);
    const str = formatNumUnit(fallbackVal, unit);
    if (str !== correctStr) candidates.add(str);
    pad++;
  }
  return Array.from(candidates).slice(0, 3);
}

/**
 * Generates an unlimited stream of randomized numerical AND directional scenario
 * questions directly from a simulation's live mathematical engine (`sim.calc`).
 */
export function generateProceduralSimQuestion(
  sim: SimDef,
  rng: () => number = Math.random
): SimQuiz {
  const base = buildDefaults(sim);

  // If the lab has no sliders, fall back to a shuffled curated question
  if (sim.vars.length === 0) {
    const bank = [sim.predict, ...sim.quiz];
    const picked = bank[Math.floor(rng() * bank.length)];
    return shuffleQuizOptions(picked, rng);
  }

  // Pick randomized slider values within bounds
  const valsA: Record<string, any> = { ...base };
  for (const [k, , min, max, step] of sim.vars) {
    const r = min + rng() * (max - min);
    valsA[k] = snapToStep(r, min, max, step);
  }

  const calcA = sim.calc(valsA);
  const [mainLabel, mainValA, mainUnit] = sim.main(calcA);

  // Decide between:
  // 0 -> Exact calculation under randomized parameters
  // 1 -> Sensitivity comparison when doubling/maximizing one random parameter
  // 2 -> Curated conceptual question with shuffled choices (keeps qualitative concepts rich)
  const modeRoll = rng();

  if (modeRoll < 0.5 && Number.isFinite(mainValA)) {
    const paramSummary = sim.vars
      .map(([k, lbl, , , , , unit]) => `${lbl} = ${valsA[k]}${unit ? ' ' + unit : ''}`)
      .join(', ');
    const correctAns = formatNumUnit(mainValA, mainUnit);
    const distractors = numericDistractors(mainValA, mainUnit, rng);
    const formulaText = sim.formula ? sim.formula(valsA, calcA) : `${mainLabel} = ${correctAns}`;

    return shuffleQuizOptions(
      {
        q: `In "${sim.name}", if ${paramSummary}, what is ${mainLabel}?`,
        o: [correctAns, ...distractors],
        a: 0,
        w: `Live model equation: ${formulaText}.`,
      },
      rng
    );
  }

  if (modeRoll < 0.82 && Number.isFinite(mainValA)) {
    const targetVar = sim.vars[Math.floor(rng() * sim.vars.length)];
    const [vk, vLabel, vMin, vMax, vStep, , vUnit] = targetVar;

    const lowVal = snapToStep(vMin + (vMax - vMin) * (0.1 + rng() * 0.2), vMin, vMax, vStep);
    const highVal = snapToStep(vMin + (vMax - vMin) * (0.7 + rng() * 0.25), vMin, vMax, vStep);

    if (highVal > lowVal) {
      const sLow = { ...valsA, [vk]: lowVal };
      const sHigh = { ...valsA, [vk]: highVal };
      const cLow = sim.calc(sLow);
      const cHigh = sim.calc(sHigh);
      const yLow = sim.main(cLow)[1];
      const yHigh = sim.main(cHigh)[1];
      const tol = Math.max(1e-4, Math.abs(yLow) * 0.015);
      const diff = yHigh - yLow;

      const correctText =
        Math.abs(diff) <= tol
          ? `${mainLabel} stays nearly unchanged (${formatNumUnit(yLow, mainUnit)})`
          : diff > 0
            ? `${mainLabel} increases from ${formatNumUnit(yLow, mainUnit)} to ${formatNumUnit(yHigh, mainUnit)}`
            : `${mainLabel} decreases from ${formatNumUnit(yLow, mainUnit)} to ${formatNumUnit(yHigh, mainUnit)}`;

      const wrongOptions = [
        diff > 0
          ? `${mainLabel} decreases below ${formatNumUnit(yLow, mainUnit)}`
          : `${mainLabel} increases above ${formatNumUnit(yLow, mainUnit)}`,
        Math.abs(diff) <= tol
          ? `${mainLabel} always doubles`
          : `${mainLabel} remains completely constant regardless of ${vLabel}`,
        `${mainLabel} drops immediately to zero`,
      ];

      return shuffleQuizOptions(
        {
          q: `In "${sim.name}", as you raise ${vLabel} from ${lowVal}${vUnit ? ' ' + vUnit : ''} to ${highVal}${vUnit ? ' ' + vUnit : ''}, what happens to ${mainLabel}?`,
          o: [correctText, ...wrongOptions],
          a: 0,
          w: `${vLabel} shifts ${mainLabel} from ${formatNumUnit(yLow, mainUnit)} to ${formatNumUnit(yHigh, mainUnit)}.`,
        },
        rng
      );
    }
  }

  // Fallback: shuffled curated concept question from sim bank
  const bank = [sim.predict, ...sim.quiz];
  const picked = bank[Math.floor(rng() * bank.length)];
  return shuffleQuizOptions(picked, rng);
}

/**
 * Generates an unlimited batch of fresh random questions across all matching labs.
 */
export function generateUnlimitedQuizBatch(
  sims: SimDef[],
  count: number,
  topicFilter: string = '',
  rng: () => number = Math.random
): ArenaQuestion[] {
  const matching = topicFilter ? sims.filter((s) => s.topic === topicFilter) : sims;
  const pool = matching.length > 0 ? matching : sims;
  const shuffledPool = shuffleArray(pool, rng);
  const out: ArenaQuestion[] = [];

  for (let i = 0; i < count; i++) {
    const sim = shuffledPool[i % shuffledPool.length];
    const quiz = generateProceduralSimQuestion(sim, rng);
    out.push({
      id: `proc-${sim.id}-${i}-${Math.floor(rng() * 1e9)}`,
      simId: sim.id,
      simName: sim.name,
      topic: sim.topic,
      source: 'procedural',
      quiz,
    });
  }
  return out;
}
