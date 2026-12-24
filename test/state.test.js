import test from 'node:test';
import assert from 'node:assert/strict';
import { lessons } from '../app/content/index.js';
import { poolOf } from '../app/content/bank.js';
import { drillsOf } from '../app/core/bank.js';
import { rng } from '../app/core/ai.js';
import * as R from '../app/core/rating.js';
import * as S from '../app/core/state.js';
import { calendar, shadeOf, weekday, yearOf } from '../app/core/days.js';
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
  const copy = structuredClone(old), n = S.upgrade(old, lessons, poolOf); assert.deepEqual(old, copy, 'the old save was changed'); assert.equal(n.version, 5); assert.ok(n.rating.topics.electricity.n > 3, 'what was done in the old lessons does not count'); assert.ok(S.isState(n) && S.isState(old));
  assert.deepEqual(n.lessons.electricity.done, { guess: true, discover: true, play: true, dig: true, teach: true, invent: true }); assert.equal(n.stars[k], 1); assert.deepEqual(n.lessons.transistor.done, { guess: false, discover: false, play: false, dig: false, teach: false, invent: false });
  assert.equal(n.lessons.electricity.explain, 'mine'); assert.equal(n.lessons.electricity.doneAt, '2026-01-01'); assert.deepEqual([n.cards, n.ideas, n.questions, n.lab.solved], [old.cards, old.ideas, old.questions, old.lab.solved]);
  assert.deepEqual(S.upgrade(n, lessons), n, 'converting twice must change nothing'); assert.ok(!S.isState({}) && !S.isState(null) && !S.isState({ version: 9, lessons: {}, cards: {}, ideas: [], questions: [] }));
});
test('a lesson is learned when the needed stages are done, or when somebody proves enough without them', () => {
  const s = S.blank(), l = lessons[0]; assert.equal(S.nextStage(s, l.id), 0); let last; for (const x of S.NEEDED) { assert.ok(!s.lessons[l.id]?.doneAt); last = S.finishStage(s, l, x, 100); } assert.ok(last && s.lessons[l.id].doneAt); assert.equal(S.STAGES[S.nextStage(s, l.id)].id, 'invent'); assert.ok(!S.finishStage(s, l, 'invent', 101), 'learned twice'); assert.equal(S.doneCount(s, l.id), 7);
  const quick = right => { const s = S.blank(); for (let i = 0; i < 2; i++) for (const k of R.KINDS) if (k !== 'build') R.rate(s, { lesson: l.id, skill: k, d: 1250, guess: 0.25 }, right, 100); return [S.finishStage(s, l, 'prove', 100), R.todayOf(s.rating.topics[l.id], 100)]; };
  const [yes, p] = quick(1), [no, q] = quick(0); assert.ok(yes && p >= S.PROVEN, `ten hard questions right bring ${p}`); assert.ok(!no && q < S.PROVEN); for (let i = 0; i < 5; i++) S.addDrill(s, l.id, i % 2); assert.deepEqual(s.drills[l.id], { n: 5, right: 2, last: [0, 1, 0, 1, 0] });
});
// A save as version 0.5 wrote it: a rating of the old kind, one lesson learned, one with mistakes.
const version2 = () => {
  const l = lessons[0], m = lessons[1], k = l.builds.map(S.key), s = S.blank(); s.version = 2; delete s.friends; delete s.me; s.rating = { r: 757.4, n: 4, peak: 800, line: [800, 780, 757], days: [[20000, 757, 4]], topics: { [m.id]: { r: 700, n: 4 } }, skills: { facts: { r: 700, n: 4 } }, subjects: { hardware: { r: 700, n: 4 } }, grasp: {} };
  s.lessons[l.id] = { done: { guess: true, discover: true, play: true, dig: true, teach: true }, grade: 'right', pick: l.play.guess.a, confidence: 75, builds: Object.fromEntries(k.map(x => [x, { done: true, started: true, pick: l.play.predict[x]?.a ?? 0, data: {} }])), whys: l.whys.map((_, i) => ({ seen: true, text: l.play.whys[i][0] })), endGuess: l.end, miss: [], doneAt: new Date(20000 * 864e5 + 4e7).toISOString() };
  s.lessons[m.id] = { done: { guess: true, discover: true }, grade: 'wrong', pick: 2, confidence: 50, builds: {}, whys: [] }; for (let i = 0; i < 4; i++) s.asked[`${m.id}/task${i}`] = [1, 0, 20000, 0]; s.log[20000] = { stages: 7 }; s.cards[l.id + ':0'] = { step: 2, due: 20010, seen: 3 }; return s;
};
test('a save from version 2: everything done in the lessons counts now, and the old rating is kept', () => {
  const old = version2(), copy = structuredClone(old), n = S.upgrade(old, lessons, poolOf), T = n.rating.topics; assert.deepEqual(old, copy, 'the old save was changed'); assert.equal(n.version, 5); assert.ok(S.isState(n)); assert.deepEqual(S.upgrade(n, lessons, poolOf), n, 'converting twice must change nothing');
  assert.deepEqual([n.lessons, n.asked, n.cards, n.log, n.stars], [old.lessons, old.asked, old.cards, old.log, old.stars]); assert.deepEqual([n.friends, n.me], [[], {}]); assert.deepEqual(n.rating.before, { r: 757, n: 4, peak: 800, days: [[20000, 757, 4]] });
  assert.ok(R.todayOf(T[lessons[0].id], 20000) >= 35, `a whole lesson without a mistake counts ${R.todayOf(T[lessons[0].id], 20000)}`); assert.ok(R.pointsOf(T[lessons[1].id], 20000) <= 3); assert.equal(R.total(n.rating, 20000), R.pointsOf(T[lessons[0].id], 20000) + R.pointsOf(T[lessons[1].id], 20000));
  // Version 3 had points for the same day instead of a month later, and other weights. Everything stays, and the line of the past is put on the new scale.
  const v3 = structuredClone(n); v3.version = 3; delete v3.me; delete v3.rating.check; v3.rating.v = 3; for (const t of Object.values(v3.rating.topics)) t.open = [3, 1, 0]; const day3 = Object.values(T).reduce((a, t) => a + R.todayOf(t, 20000), 0); v3.rating.days = [[19999, 30, 5, 30, 0], [20000, day3, 9, day3 - 28, -2]]; v3.rating.line = [10, day3]; v3.rating.peak = day3; v3.friends = [{ name: 'Ann', day: 20000, r: 70, topics: {} }];
  const copy3 = structuredClone(v3), w = S.upgrade(v3, lessons, poolOf), now = R.total(w.rating, 20000); assert.deepEqual(v3, copy3, 'the save of version 3 was changed'); assert.equal(w.version, 5); assert.deepEqual([w.lessons, w.asked, w.cards, w.log], [v3.lessons, v3.asked, v3.cards, v3.log]); const like = Math.round(day3 * now / w.rating.was); assert.ok(now < w.rating.was && now > w.rating.was * 0.35, `${w.rating.was} became ${now}`); assert.equal(w.rating.days.at(-1)[1], like); assert.equal(w.rating.line.at(-1), like); assert.equal(w.rating.peak, like); assert.deepEqual(w.friends, [], 'a card from before cannot be compared'); for (const [id, t] of Object.entries(w.rating.topics)) assert.deepEqual([t.m, t.v, t.n, t.s, t.a, t.k], [v3.rating.topics[id].m, v3.rating.topics[id].v, v3.rating.topics[id].n, v3.rating.topics[id].s, v3.rating.topics[id].a, v3.rating.topics[id].k]); assert.deepEqual(S.upgrade(w, lessons, poolOf), w);
  // Version 4 had other weights and nothing for open challenges. The number changes once, the line with it, and the start page explains it.
  const v4 = structuredClone(w); v4.version = 4; v4.rating.v = 4; delete v4.help; delete v4.designs; delete v4.rating.was; v4.rating.days = [[20000, 60, 9, 60, 0]]; v4.rating.line = [60]; v4.friends = [{ id: 'x', name: 'Ann', day: 20000, r: 70, later: [90], subjects: {}, topics: {} }];
  const up = S.upgrade(v4, lessons, poolOf); assert.equal(up.version, 5); assert.deepEqual([up.help, up.designs, up.friends[0].old], [{}, {}, true]); assert.ok(up.rating.was > 0 && up.rating.days[0][1] > 0 && up.rating.days[0][1] !== 60); assert.deepEqual(Object.values(up.rating.topics).map(t => [t.m, t.v, t.s]), Object.values(v4.rating.topics).map(t => [t.m, t.v, t.s])); assert.deepEqual(S.upgrade(up, lessons, poolOf), up);
  // Until version 0.15 people saw the plain sum. The save stays as it is, and the start page explains the new scale once.
  const plain = structuredClone(up); delete plain.rating.scale; plain.rating.was = 777; const seen = S.upgrade(plain, lessons, poolOf, 20009); assert.equal(seen.rating.was, R.total(plain.rating, 20009)); assert.deepEqual({ ...seen, rating: { ...seen.rating, was: 0 } }, { ...up, rating: { ...up.rating, was: 0 } }, 'something else changed'); const read = structuredClone(seen); delete read.rating.was; assert.equal(S.upgrade(read, lessons, poolOf).rating.was, undefined, 'it is explained twice'); const empty = S.blank(); delete empty.rating.scale; assert.equal(S.upgrade(empty, lessons, poolOf).rating.was, undefined);
  // One day long there were duels, a level test and questions from studies. They go, and everything that was learned stays.
  const extra = structuredClone(w); Object.assign(extra, { duels: [], world: { x: [1, 20000] } }); extra.rating.level = []; extra.rating.topics.guessed = { ...R.blankTopic(20000), g: 1 }; assert.deepEqual(S.upgrade(extra, lessons, poolOf), w);
  const none = S.upgrade({ version: 2, lessons: {}, cards: {}, ideas: [], questions: [] }, lessons, poolOf); assert.equal(none.rating.n, 0); assert.equal(none.rating.before, undefined); assert.deepEqual(none, S.blank());
});
test('calendar: every day has its place, the shade follows the work, and days to come stay empty', () => {
  const today = 20804 /* a Thursday */, s = S.blank(); s.log = { [today]: { drills: 3 }, [today - 1]: { drills: 40, stages: 7 }, [today - 2]: { drills: 90, stages: 14 }, [today - 400]: { drills: 5 }, [today - 8]: { recall: 16 } };
  s.lessons.atoms = { done: {}, doneAt: new Date((today - 1) * 864e5 + 4e7).toISOString() }; s.rating.days = [[today - 1, 50, 40, 55, -5]];
  const c = calendar(s, today, 53), flat = c.flat(); assert.equal(c.length, 53); assert.ok(c.every(w => w.length === 7)); assert.equal(flat.filter(Boolean).at(-1).day, today); assert.equal(flat.indexOf(null), flat.filter(Boolean).length, 'only days to come are empty, and they are at the end');
  assert.ok(flat.filter(Boolean).every((d, i) => d.day === flat[0].day + i && weekday(d.day) === i % 7)); assert.equal(new Date(flat[0].day * 864e5).getUTCDay(), 1, 'the first row is Monday');
  const of = d => flat.find(x => x?.day === d); assert.deepEqual([of(today).shade, of(today - 1).shade, of(today - 2).shade, of(today - 3).shade, of(today - 8).shade], [1, 3, 4, 0, 2]); assert.deepEqual(of(today - 1).lessons, ['atoms']); assert.equal(of(today - 1).won, 253, 'from 0 to 55, on the scale'); assert.deepEqual(yearOf(s, today), { days: 4, answers: 133 }); assert.equal(shadeOf(undefined), 0);
});
