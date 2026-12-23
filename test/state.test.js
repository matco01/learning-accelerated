import test from 'node:test';
import assert from 'node:assert/strict';
import { lessons, cardsOf } from '../app/content/index.js';
import { drillsOf } from '../app/core/bank.js';
import { rng } from '../app/core/ai.js';
import { gradeCard } from '../app/core/review.js';
import * as S from '../app/core/state.js';
test('fresh problems: every lesson has some, and each has exactly one right answer among different options', () => {
  for (const l of lessons) {
    assert.ok(drillsOf(l).length, l.id + ' has no problems'); const seen = new Set();
    for (let seed = 1; seed <= 400; seed++) {
      const r = rng(seed), all = drillsOf(l), d = all[Math.floor(r() * all.length)](r), at = `${l.id} seed ${seed}: ${d.q}`;
      assert.ok(d.q && d.y && d.o.length >= 2 && d.o.length <= 4, at); assert.ok(Number.isInteger(d.a) && d.o[d.a] !== undefined, at);
      assert.equal(new Set(d.o.map(String)).size, d.o.length, at + ' | ' + d.o.join(' | ')); assert.doesNotMatch([d.q, d.y, d.pre || '', ...d.o].join(' '), /undefined|NaN|Infinity|\d\.\d{6,}/, at); seen.add(d.q + (d.pre || '') + d.o.join());
    }
    assert.ok(seen.size >= 12, `${l.id}: only ${seen.size} different problems`);
  }
});
test('a save from version 1 is converted, and nothing is lost', () => {
  const l = lessons.find(x => x.id === 'electricity'), k = S.key(l.builds[0]), old = { version: 1, lessons: { electricity: { guess: 'x', grade: 'partly', confidence: 50, studied: true, whys: l.whys.map(() => ({ text: 'a', seen: true })), endGuess: 'law', builds: { [k]: { done: true, predict: 'p', data: { a: 1 } } }, explain: 'mine', explainDone: true, challenged: true, doneAt: '2026-01-01' }, transistor: { guess: 'y' } }, cards: { 'electricity:0': { step: 2, due: 5 } }, ideas: [{ id: 'i', idea: 'z' }], questions: [{ id: 'q', text: 'why' }], lab: { solved: { not: 1 }, circuits: { not: { gates: [] } }, sims: {} } };
  const copy = structuredClone(old), n = S.upgrade(old, lessons); assert.deepEqual(old, copy, 'the old save was changed'); assert.equal(n.version, 2); assert.ok(S.isState(n) && S.isState(old));
  assert.deepEqual(n.lessons.electricity.done, { guess: true, discover: true, play: true, dig: true, teach: true, invent: true }); assert.equal(n.stars[k], 1); assert.deepEqual(n.lessons.transistor.done, { guess: false, discover: false, play: false, dig: false, teach: false, invent: false });
  assert.equal(n.lessons.electricity.explain, 'mine'); assert.equal(n.lessons.electricity.doneAt, '2026-01-01'); assert.deepEqual([n.cards, n.ideas, n.questions, n.lab.solved], [old.cards, old.ideas, old.questions, old.lab.solved]);
  assert.deepEqual(S.upgrade(n, lessons), n, 'converting twice must change nothing'); assert.ok(!S.isState({}) && !S.isState(null) && !S.isState({ version: 9, lessons: {}, cards: {}, ideas: [], questions: [] }));
});
test('a lesson is learned when the five needed stages are done, and only then its questions start', () => {
  const s = S.blank(), l = lessons[0], cards = cardsOf(l); assert.equal(S.nextStage(s, l.id), 0); let last;
  for (const x of S.NEEDED) { assert.equal(Object.keys(s.cards).length, 0); last = S.finishStage(s, l, x, 100, cards); } assert.ok(last); assert.equal(Object.keys(s.cards).length, cards.length); assert.equal(S.nextStage(s, l.id), 5); assert.ok(!S.finishStage(s, l, 'invent', 101, cards)); assert.equal(S.doneCount(s, l.id), 6);
  assert.deepEqual(S.strength(s, l, cards), { learned: true, practised: false, lasting: false }); for (const r of [false, true, true, true, true]) S.addDrill(s, l.id, r); assert.ok(S.strength(s, l, cards).practised); S.addDrill(s, l.id, false); assert.ok(S.strength(s, l, cards).practised); S.addDrill(s, l.id, false); assert.ok(!S.strength(s, l, cards).practised);
  let day = 100; for (let i = 0; i < 6; i++) { for (const c of cards) s.cards[c.id] = gradeCard(s.cards[c.id], 'good', day); day = s.cards[cards[0].id].due; } assert.ok(S.strength(s, l, cards).lasting);
});
test('a save from before the rating opens with everything it had, and gets an empty rating', () => {
  const s = S.blank(); s.lessons.atoms = { done: { guess: true }, note: 'mine' }; s.stars.a = 2; for (const k of ['rating', 'asked', 'climb']) delete s[k]; const copy = structuredClone(s), n = S.upgrade(s, lessons);
  assert.deepEqual(s, copy); assert.deepEqual(n.lessons, copy.lessons); assert.deepEqual(n.stars, copy.stars); assert.equal(n.version, 2); assert.equal(n.rating.r, 800); assert.equal(n.rating.n, 0); assert.deepEqual(n.asked, {}); assert.equal(n.climb.best, 0); assert.deepEqual(S.upgrade(n, lessons), n);
});
