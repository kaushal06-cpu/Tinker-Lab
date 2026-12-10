import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALG,
  SRCH,
  calcHearingLimit,
  calcLens,
  calcProjectile,
  calcSafeHours,
  computeAnimState,
} from './simLogic.ts';
import { computeGainForSim, sanitizeTranscriptOutput } from './audio.ts';
import {
  cleanReadableText,
  markersToPlainText,
  FRAC_START,
  FRAC_MID,
  FRAC_END,
  SUP_START,
  SUP_END,
  SUB_START,
  SUB_END,
} from './tutorFormat.ts';
import {
  DAILY_GOAL,
  getLast7Days,
  getScientistRank,
  reconcileStreakForToday,
  recordStreakAction,
  type StreakState,
} from './streak.ts';
import { SIMS, SUBJECTS, SUBJECT_COLORS, SIM_BY_ID } from '../data/simsRegistry.ts';
import { MISSIONS } from '../data/missions.ts';
import {
  generateProceduralSimQuestion,
  generateUnlimitedQuizBatch,
  shuffleQuizOptions,
} from './quizGenerator.ts';

test('calcLens covers all 6 convex & concave optical cases accurately', () => {
  // 1. Beyond 2F (u > 2f) -> real, inverted, diminished
  const beyond2F = calcLens(3.5, 1.0, false);
  assert.equal(beyond2F.nature, 'Real');
  assert.equal(beyond2F.orientation, 'Inverted');
  assert.equal(beyond2F.sizeDesc, 'Diminished');
  assert.ok(beyond2F.v > 1 && beyond2F.v < 2);

  // 2. At 2F (u = 2f) -> real, inverted, same size (m = -1)
  const at2F = calcLens(2.0, 1.0, false);
  assert.equal(at2F.nature, 'Real');
  assert.equal(at2F.sizeDesc, 'Same size');
  assert.ok(Math.abs(at2F.m + 1) < 0.01);

  // 3. Between F and 2F -> real, inverted, magnified
  const betweenF2F = calcLens(1.5, 1.0, false);
  assert.equal(betweenF2F.nature, 'Real');
  assert.equal(betweenF2F.sizeDesc, 'Magnified');
  assert.ok(Math.abs(betweenF2F.m) > 1);

  // 4. At F -> infinity
  const atF = calcLens(1.0, 1.0, false);
  assert.equal(atF.atInfinity, true);
  assert.equal(atF.nature, 'Infinity');

  // 5. Inside F -> virtual, upright, magnified
  const insideF = calcLens(0.6, 1.0, false);
  assert.equal(insideF.nature, 'Virtual');
  assert.equal(insideF.orientation, 'Upright');
  assert.equal(insideF.sizeDesc, 'Magnified');
  assert.ok(insideF.v < 0 && insideF.m > 1);

  // 6. Concave diverging -> virtual, upright, diminished
  const concave = calcLens(2.0, 1.0, true);
  assert.equal(concave.nature, 'Virtual');
  assert.equal(concave.orientation, 'Upright');
  assert.equal(concave.sizeDesc, 'Diminished');
  assert.ok(concave.v < 0 && concave.m > 0 && concave.m < 1);
});

test('computeAnimState enforces stationary idle before click and clean stop on completion', () => {
  const idle = computeAnimState(12.5, null, 4, false);
  assert.equal(idle.runClock, 0);
  assert.equal(idle.p, 0);
  assert.equal(idle.active, false);
  assert.equal(idle.done, false);

  const running = computeAnimState(14.5, 12.5, 4, false);
  assert.equal(running.runClock, 2);
  assert.equal(running.p, 0.5);
  assert.equal(running.active, true);
  assert.equal(running.done, false);

  const finished = computeAnimState(20.0, 12.5, 4, false);
  assert.equal(finished.runClock, 4);
  assert.equal(finished.p, 1);
  assert.equal(finished.active, false);
  assert.equal(finished.done, true);
});

test('computeGainForSim scales decibel loudness strictly monotonically from 0 dB to 140 dB', () => {
  const snd = { w: 'sine' as const, a: 440, b: 440, d: 2 };
  const g0 = computeGainForSim(snd, { db: 0 }, {});
  const g30 = computeGainForSim(snd, { db: 30 }, {});
  const g70 = computeGainForSim(snd, { db: 70 }, {});
  const g120 = computeGainForSim(snd, { db: 120 }, {});
  assert.ok(g0 < g30 && g30 < g70 && g70 < g120);
});

test('Core STEM calculators, working memory 15 chunks, and algorithm tracers produce exact outputs', () => {
  const proj = calcProjectile(20, 45, 9.8, 0);
  assert.ok(Math.abs(proj.R - (400 / 9.8)) < 0.05);

  assert.ok(calcHearingLimit(15) > calcHearingLimit(65));
  assert.equal(calcSafeHours(85), 24);
  assert.equal(calcSafeHours(88), 4);

  const steps = SRCH(16, 10);
  assert.ok(steps.binary.length <= 5);
  assert.equal(steps.linear.length, 10);
  assert.ok(steps.interp.length >= 1);
  assert.ok(steps.expo.length >= 1);
  assert.ok(steps.tern.length >= 1);

  for (const key of ['bubble', 'selection', 'insertion', 'merge', 'quick', 'heap']) {
    const arr = [5, 2, 4, 1, 3];
    ALG[key](arr);
    assert.deepEqual(arr, [1, 2, 3, 4, 5], `${key} failed to sort`);
  }

  const wm = SIM_BY_ID['working_mem'];
  assert.ok(wm);
  const wm15 = wm.calc({ digits: 15, chunk: 1 });
  assert.equal(wm15.chunks, 15);
  const wmGrouped = wm.calc({ digits: 15, chunk: 3 });
  assert.equal(wmGrouped.chunks, 5);
  assert.equal(wmGrouped.fits, true);
});

test('Streak reconciliation, daily goal bonus XP, Scientist ranks, and 7-day heatmap work deterministically', () => {
  const day1: StreakState = {
    streak: 2,
    bestStreak: 2,
    lastDay: '2026-12-06',
    todayCount: 3,
    xp: 120,
    activeDates: { '2026-12-06': 3 },
  };
  const consecutive = reconcileStreakForToday(day1, '2026-12-07');
  assert.equal(consecutive.streak, 3);
  assert.equal(consecutive.bestStreak, 3);
  assert.equal(consecutive.todayCount, 0);

  const broken = reconcileStreakForToday(day1, '2026-12-09');
  assert.equal(broken.streak, 1);
  assert.equal(broken.bestStreak, 2);

  let state: StreakState = {
    streak: 1,
    bestStreak: 1,
    lastDay: '2026-12-08',
    todayCount: 0,
    xp: 0,
    activeDates: {},
  };
  for (let i = 1; i <= DAILY_GOAL; i++) {
    const res = recordStreakAction(state, { xpDelta: 25, today: '2026-12-08' });
    state = res.next;
    assert.equal(res.dailyGoalJustReached, i === DAILY_GOAL);
  }
  assert.equal(state.xp, 105);
  assert.equal(state.todayCount, 3);

  const r0 = getScientistRank(105);
  assert.equal(r0.title, 'Lab Apprentice');
  assert.equal(r0.nextTitle, 'Field Researcher');
  const r1 = getScientistRank(180);
  assert.equal(r1.title, 'Field Researcher');

  const heat = getLast7Days(state.activeDates, '2026-12-08');
  assert.equal(heat.length, 7);
  assert.equal(heat[6].isToday, true);
  assert.equal(heat[6].metGoal, true);
});

test('Full simulation registry has zero duplicate IDs or names, all 37 subjects mapped, valid missions & schemas', () => {
  assert.ok(SIMS.length >= 250, `Expected >=250 simulations, got ${SIMS.length}`);
  assert.equal(SUBJECTS.length, 37, `Expected 37 subjects, got ${SUBJECTS.length}: ${SUBJECTS.join(', ')}`);

  for (const topic of SUBJECTS) {
    assert.ok(Boolean(SUBJECT_COLORS[topic]), `Missing SUBJECT_COLORS entry for "${topic}"`);
  }

  for (const mission of MISSIONS) {
    assert.ok(mission.simIds.length >= 3, `Mission ${mission.id} should have >=3 sims`);
    for (const sid of mission.simIds) {
      assert.ok(Boolean(SIM_BY_ID[sid]), `Mission "${mission.id}" references missing simId "${sid}"`);
    }
  }

  const ids = new Set<string>();
  const names = new Set<string>();
  for (const sim of SIMS) {
    assert.ok(!ids.has(sim.id), `Duplicate simulation id: ${sim.id}`);
    ids.add(sim.id);

    const normName = sim.name.trim().toLowerCase();
    assert.ok(!names.has(normName), `Duplicate simulation name: ${sim.name} (${sim.id})`);
    names.add(normName);

    const defaults: Record<string, any> = {};
    for (const v of sim.vars) {
      defaults[v[0]] = v[5];
    }
    if (sim.init) Object.assign(defaults, sim.init);

    const c = sim.calc(defaults);
    assert.equal(typeof c, 'object');
    const [mLabel, mVal] = sim.main(c);
    assert.ok(mLabel.length > 0, `Missing main label on ${sim.id}`);
    assert.equal(typeof mVal, 'number', `Main value must be number on ${sim.id}`);
    assert.ok(!Number.isNaN(mVal), `Main value is NaN on ${sim.id}`);

    const reads = sim.read(c);
    assert.ok(reads.length >= 1, `Missing readouts on ${sim.id}`);
    for (const [rl, rv] of reads) {
      assert.ok(rl.length > 0 && !String(rv).includes('undefined') && !String(rv).includes('NaN'), `Invalid readout on ${sim.id}: ${rl}=${rv}`);
    }
    assert.ok(sim.idea(defaults, c).length > 10, `Missing idea copy on ${sim.id}`);
    assert.ok(sim.goal.steps.length >= 2, `Missing goal steps on ${sim.id}`);
    assert.ok(sim.goal.hints.length >= 1, `Missing goal hints on ${sim.id}`);
    assert.ok(sim.quiz.length >= 2, `Expected >=2 quiz questions on ${sim.id}`);
    assert.equal(typeof sim.draw, 'function', `Missing draw function on ${sim.id}`);
  }
});

test('Unlimited procedural quiz generator produces randomized valid questions & shuffled choices', () => {
  const sample = SIM_BY_ID['carnot_engine'] || SIMS[0];
  let seed = 42;
  const seededRng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const qSet = new Set<string>();
  for (let i = 0; i < 12; i++) {
    const q = generateProceduralSimQuestion(sample, seededRng);
    assert.ok(q.q.length > 10);
    assert.ok(q.o.length >= 3);
    assert.ok(q.a >= 0 && q.a < q.o.length);
    qSet.add(q.q);
  }
  assert.ok(qSet.size >= 4, `Expected multiple distinct generated prompts, got ${qSet.size}`);

  const shuffled = shuffleQuizOptions(sample.quiz[0], seededRng);
  assert.equal(shuffled.o[shuffled.a], sample.quiz[0].o[sample.quiz[0].a]);

  const batch = generateUnlimitedQuizBatch(SIMS, 10, 'Thermodynamics & Heat', seededRng);
  assert.equal(batch.length, 10);
  assert.ok(batch.every((item) => item.topic === 'Thermodynamics & Heat' && item.quiz.o.length >= 3));
});

test('sanitizeTranscriptOutput strips pure-silence timestamps and markers while keeping speech intact', () => {
  assert.equal(sanitizeTranscriptOutput('00:00'), '');
  assert.equal(sanitizeTranscriptOutput('00:00 - 00:03'), '');
  assert.equal(sanitizeTranscriptOutput('[silence]'), '');
  assert.equal(sanitizeTranscriptOutput('(no speech)'), '');
  assert.equal(sanitizeTranscriptOutput('[inaudible]'), '');
  assert.equal(sanitizeTranscriptOutput('  "Explain projectile range at 45 degrees."  '), 'Explain projectile range at 45 degrees.');
});

test('cleanReadableText converts nested LaTeX fractions, roots, powers, and subscripts cleanly without altering code blocks', () => {
  const quad = cleanReadableText('$t = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$');
  assert.ok(!quad.includes('\\frac') && !quad.includes('\\sqrt') && !quad.includes('\\pm') && !quad.includes('$') && !quad.includes('^'));
  assert.ok(quad.includes(`${FRAC_START}-b ± √(b${SUP_START}2${SUP_END} - 4ac)${FRAC_MID}2a${FRAC_END}`));

  const display = cleanReadableText('$$d_y = \\frac{1}{2} a_y t^2$$');
  assert.ok(display.includes('@@EQ@@') && display.includes('@@/EQ@@'));
  assert.ok(!display.includes('_') && !display.includes('^') && !display.includes('$'));
  assert.ok(display.includes(`d${SUB_START}y${SUB_END}`));
  assert.ok(display.includes(`t${SUP_START}2${SUP_END}`));

  const plain = markersToPlainText(quad);
  assert.equal(plain, 't = (-b ± √(b² - 4ac)) ÷ (2a)');

  const withCode = cleanReadableText('Formula: $x^2$\n```python\nmy_var = x ** 2 # d_y stays intact\n```');
  assert.ok(withCode.includes('my_var = x ** 2 # d_y stays intact'));
  assert.ok(withCode.includes(`x${SUP_START}2${SUP_END}`));
});
