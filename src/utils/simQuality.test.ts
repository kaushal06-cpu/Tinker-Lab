import test from 'node:test';
import assert from 'node:assert/strict';
import {
  describeSimSound,
  getLatestAudioCaption,
  playBeatSound,
  playCorrectSound,
  playSimSound,
  playWinChime,
  playWrongSound,
  subscribeAudioCaptions,
} from './audio.ts';
import { SIMS, SUBJECTS } from '../data/simsRegistry.ts';

test('Audio caption system emits descriptive live captions across sound cues and supports unsubscribe', () => {
  const seen: string[] = [];
  const unsub = subscribeAudioCaptions((cap) => seen.push(cap));

  const sampleSim = SIMS[0];
  const defs: Record<string, any> = {};
  for (const v of sampleSim.vars) defs[v[0]] = v[5];
  if (sampleSim.init) Object.assign(defs, sampleSim.init);
  const calc = sampleSim.calc(defs);

  const desc = describeSimSound(sampleSim, defs, calc);
  assert.ok(desc.includes(sampleSim.name));
  assert.ok(desc.includes('Hz'));

  playSimSound(sampleSim, defs, calc);
  playBeatSound(220, 224, 1);
  playWinChime();
  playCorrectSound();
  playWrongSound();

  assert.equal(seen.length, 5);
  assert.ok(seen[1].includes('4.0 Hz pulse rate'));
  assert.ok(seen[2].includes('Goal achieved chime'));
  assert.ok(seen[3].includes('Correct answer chime'));
  assert.ok(seen[4].includes('Incorrect cue'));
  assert.equal(getLatestAudioCaption(), seen[4]);

  unsub();
  playWinChime();
  assert.equal(seen.length, 5);
});

test('All subjects maintain balanced coverage and every simulation satisfies pedagogical & accessibility contracts', () => {
  const countsBySubject: Record<string, number> = {};
  for (const sim of SIMS) {
    countsBySubject[sim.topic] = (countsBySubject[sim.topic] || 0) + 1;

    assert.ok(sim.blurb.trim().length >= 10, `${sim.id}: blurb too short`);
    assert.ok(sim.btn.trim().length >= 2, `${sim.id}: primary button label missing`);
    assert.ok(sim.goal.text.trim().length >= 8, `${sim.id}: goal text missing`);
    assert.ok(sim.goal.steps.length >= 2, `${sim.id}: needs >=2 guided steps`);
    assert.ok(sim.goal.hints.length >= 1, `${sim.id}: needs >=1 hint`);

    const defs: Record<string, any> = {};
    for (const v of sim.vars) defs[v[0]] = v[5];
    if (sim.init) Object.assign(defs, sim.init);
    const calc = sim.calc(defs);

    const missMsg = sim.goal.miss(defs, calc);
    assert.equal(typeof missMsg, 'string', `${sim.id}: goal.miss must return string`);
    assert.ok(missMsg.trim().length > 0, `${sim.id}: goal.miss empty`);

    assert.ok(sim.predict.q.trim().length >= 6, `${sim.id}: predict.q missing`);
    assert.ok(sim.predict.o.length >= 2, `${sim.id}: predict options missing`);
    assert.ok(sim.predict.a >= 0 && sim.predict.a < sim.predict.o.length, `${sim.id}: predict answer out of bounds`);
    assert.ok(sim.predict.w.trim().length >= 5, `${sim.id}: predict explanation missing`);

    for (const q of sim.quiz) {
      assert.ok(q.q.trim().length >= 6, `${sim.id}: quiz.q missing`);
      assert.ok(q.o.length >= 2, `${sim.id}: quiz options missing`);
      assert.ok(q.a >= 0 && q.a < q.o.length, `${sim.id}: quiz answer out of bounds`);
      assert.ok(q.w.trim().length >= 5, `${sim.id}: quiz explanation missing`);
    }
  }

  const perSubject = Object.values(countsBySubject);
  assert.equal(Object.keys(countsBySubject).length, SUBJECTS.length);
  assert.ok(perSubject.every((n) => n >= 20), `Expected >= 20 labs per subject, got: ${JSON.stringify(countsBySubject)}`);
});
