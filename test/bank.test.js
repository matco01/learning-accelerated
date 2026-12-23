// The fact files (app/content/bank-*.js), the questions made from them, and the rating.
import test from 'node:test';
import assert from 'node:assert/strict';
import { lessons } from '../app/content/index.js';
import { bank, poolOf, pics } from '../app/content/bank.js';
import because from '../app/content/because.js';
import { choose, remember, near } from '../app/core/bank.js';
import { hard } from '../app/core/hard.js';
import { rng } from '../app/core/drills.js';
import * as R from '../app/core/rating.js';

test('every lesson has a complete sheet: an explanation for each section, words, facts, mistakes and cases', () => {
  for (const l of lessons) {
    const b = bank[l.id]; assert.ok(b, l.id + ' has no facts'); assert.equal(b.steps.length, l.study.length, l.id + ': one explanation per study section'); assert.equal(pics[l.id]?.length, l.study.length, l.id + ' pictures');
    b.steps.forEach((s, i) => { const words = s.l.join(' ').split(/\s+/).length; assert.ok(s.l.length === 3 && s.k && words <= 62, `${l.id} section ${i}: three short lines and a comparison, now ${words} words`); });
    assert.ok(b.terms.length >= 7 && b.facts.length >= 7 && b.lies.length >= 5 && b.cases.length >= 5 && b.uses.length >= 2, l.id + ' has too few facts');
    assert.equal(new Set(b.terms.map(t => t[1])).size, b.terms.length, l.id + ': two words with the same meaning');
    for (const [t, d] of b.terms) assert.ok(!d.toLowerCase().includes(t.toLowerCase()) && d.length <= 75, `${l.id} ${t}: the meaning is long or contains the word`);
    for (const f of [...b.facts, ...b.lies.map(x => x[0])]) assert.ok(f.length <= 100 && !f.endsWith('.'), `${l.id}: ${f}`);
    for (const f of b.facts) assert.ok(because[f] || near(f, b.steps), `${l.id}: nothing explains "${f}"`);
    for (const [q, ids] of b.uses) assert.ok(ids.length === 3 && !ids.includes(l.id) && ids.every(x => bank[x]), `${l.id}: ${q}`);
    const [, bins, items] = b.sort; assert.ok(bins.length === 2 && [0, 1].every(k => items.filter(x => x[1] === k).length >= 3) && new Set(items.map(x => x[0])).size === items.length, l.id + ' sorting');
    assert.ok(hard[l.id]?.length >= 2, l.id + ' has no harder problems');
  }
  const all = new Set(lessons.flatMap(l => bank[l.id].facts)); for (const f of Object.keys(because)) assert.ok(all.has(f), 'an explanation for a fact that does not exist: ' + f);
});
test('the length of an answer does not give it away', () => {
  let out = 0, n = 0;
  for (const l of lessons) for (const [q, a, w] of bank[l.id].cases) { n++; const m = Math.max(...w.map(x => x.length)); assert.equal(new Set([a, ...w]).size, 4, q); assert.ok(a.length <= m * 1.45 + 3, `${l.id}: the right answer stands out: ${a}`); if (a.length > m * 1.12 && a.length > m + 2) out++; }
  assert.ok(out / n < 0.25, `the right answer is clearly the longest in ${out} of ${n} cases`);
});
test('every kind of question can be made, again and again, with different answers and no broken text', () => {
  const r = rng(1);
  for (const l of lessons) {
    const pool = poolOf(l); assert.ok(pool.length >= 60, `${l.id}: only ${pool.length} kinds of questions`); assert.equal(new Set(pool.map(t => t.id)).size, pool.length, l.id + ': the same id twice');
    for (const s of Object.keys(R.SKILLS)) assert.ok(pool.filter(t => t.skill === s).length >= 3, `${l.id}: hardly anything for "${s}"`);
    for (const t of pool) for (let k = 0; k < 8; k++) {
      const c = t.make(r), at = `${t.id}: ${c.q}`; assert.ok(c.q && t.d >= 700 && t.d <= 1800 && t.guess >= 0 && t.guess <= 0.5, at);
      if (c.type === 'option') { assert.ok(c.o.length >= 2 && c.o[c.a] !== undefined && new Set(c.o).size === c.o.length, `${at} | ${c.o.join(' | ')}`); assert.ok(c.y || c.why, at + ' has no explanation'); }
      else if (c.type === 'truth') assert.ok((c.a === 0 || c.a === 1) && c.y, at);
      else assert.ok(['pick', 'num', 'order', 'match', 'sort'].includes(c.type), at);
      assert.doesNotMatch([c.q, c.y || '', c.pre || '', ...(c.o || []), ...(c.items || []).flat(), ...(c.pairs || []).flat()].join(' '), /undefined|NaN|Infinity|\[object/, at);
    }
  }
});

const day = 20000, blank = () => ({ rating: R.blankRating(), asked: {} });
// A learner with a known ability answers questions chosen by the app. Returns what the app thinks of them.
function simulate(ability, n, seed, pool, s = blank()) { const r = rng(seed); let last = null, now = []; for (let i = 0; i < n; i++) { if (i % 10 === 0) now = []; const d = day + Math.floor(i / 20), t = choose(pool, s, d, { now, last, r }), good = r() < R.expected(typeof ability === 'function' ? ability(t) : ability, t.d, t.guess); R.rate(s, t, good, d); remember(s, t.id, good, d); now.push(t.id); last = t; } return s; }
const some = lessons.slice(0, 6).flatMap(poolOf), mean = a => a.reduce((x, y) => x + y, 0) / a.length;
test('the rating finds out how good somebody is, whatever that is', () => {
  for (const ability of [800, 1100, 1400]) { const got = mean([1, 2, 3, 4, 5, 6, 7, 8].map(seed => simulate(ability, 120, seed * 77, some).rating.r)); assert.ok(Math.abs(got - ability) < 80, `somebody at ${ability} is rated ${Math.round(got)}`); }
});
test('right answers raise it, wrong ones lower it, and hard questions count for more', () => {
  const q = (d, extra = {}) => ({ lesson: 'atoms', skill: 'facts', d, guess: 0.25, weight: 1, ...extra }), change = (d, good, extra) => R.rate(blank(), q(d, extra), good, day).change;
  for (const d of [700, 900, 1200, 1600]) { assert.ok(change(d, true) >= 0 && change(d, false) < 0, 'difficulty ' + d); }
  assert.ok(change(1200, true) > change(800, true) * 1.5); assert.ok(change(800, false) < change(1200, false)); assert.ok(Math.abs(change(900, true, { weight: 0.5 })) < change(900, true)); assert.ok(change(900, true, { guess: 0.5 }) < change(900, true));
  const s = blank(); for (let i = 0; i < 200; i++) R.rate(s, q(900), true, day); const top = s.rating.r; assert.ok(top < 1900, 'easy questions alone must not lead to the top: ' + top); assert.equal(s.rating.line.length, 150); assert.equal(s.rating.days.length, 1); assert.equal(s.rating.n, 200);
});
test('it knows which skill and which topic are weak, and says nothing without enough answers', () => {
  assert.deepEqual(R.weakSpots(blank(), day), { skill: null, best: null, topic: null, grasp: null, rusty: [] });
  let skill = 0, topic = 0; for (let seed = 1; seed <= 6; seed++) { const s = simulate(t => 1250 - (t.skill === 'causes' ? 350 : 0) - (t.lesson === 'silicon' ? 350 : 0), 260, seed * 31, some), w = R.weakSpots(s, day + 13); if (w.skill?.id === 'causes') skill++; if (w.topic?.id === 'silicon') topic++; } assert.ok(skill >= 4 && topic >= 4, `found the weak skill in ${skill} and the weak topic in ${topic} of 6 runs`);
  const s = simulate(1000, 60, 3, some); assert.ok(R.weakSpots(s, day + 90).rusty.length >= 3); assert.ok(!R.settled(s.rating, day + 90) && R.settled(s.rating, day + 3));
});
test('titles need points and breadth', () => {
  const at = (r, topics) => R.titleOf({ ...R.blankRating(), r, n: 99, topics: Object.fromEntries(lessons.slice(0, topics).map(l => [l.id, { r, n: 9 }])) });
  assert.equal(at(800, 1).name, 'Newcomer'); assert.equal(at(1300, 1).name, 'Explorer'); assert.equal(at(1300, 6).name, 'Builder'); assert.equal(at(2200, 28).name, 'Inventor'); assert.equal(at(2200, 28).next, undefined);
  assert.ok(R.TITLES.at(-1)[2] <= lessons.length); for (let i = 1; i < R.TITLES.length; i++) assert.ok(R.TITLES[i][0] > R.TITLES[i - 1][0] && R.TITLES[i][2] >= R.TITLES[i - 1][2]);
  for (const r of [500, 800, 1049, 1500, 2300]) { const t = at(r, 28); assert.ok(t.part >= 0 && t.part <= 1); }
});
test('coming back brings other questions, and mistakes return', () => {
  for (const l of [lessons[0], lessons[9], lessons[20]]) {
    const pool = poolOf(l), s = blank(), r = rng(4), rounds = []; let last = null;
    for (let k = 0; k < 3; k++) { const now = []; for (let i = 0; i < 10; i++) { const t = choose(pool, s, day + k, { now, last, r }); R.rate(s, t, true, day + k); remember(s, t.id, true, day + k); now.push(t.id); last = t; } rounds.push(now.filter(id => !/\/(calc|match|sort)/.test(id))); }
    for (const now of rounds) assert.equal(new Set(now).size, now.length, l.id + ': the same question twice in one round'); const again = rounds[1].filter(id => rounds[0].includes(id)).length; assert.ok(again <= 1, `${l.id}: ${again} questions of yesterday came back although they were right`);
    { const s1 = blank(), now = [], few = pool.filter(t => t.skill === 'causes'); for (let i = 0; i < few.length; i++) { const t = choose(few, s1, day, { now, r }); remember(s1, t.id, false, day); now.push(t.id); } const fixed = now.filter(id => !/\/(calc|match|sort)/.test(id)); assert.equal(new Set(fixed).size, fixed.length, l.id + ': a question answered wrongly came back in the same round, with its answer still in view'); }
    const s2 = blank(), missed = pool.find(t => t.id.endsWith('/case0')); remember(s2, missed.id, false, day); s2.rating.r = missed.d; s2.rating.n = 50; let back = 0; for (let seed = 1; seed <= 20; seed++) { const now = []; for (let i = 0; i < 10; i++) now.push(choose(pool, s2, day + 1, { now, r: rng(seed * 50 + i) }).id); if (now.includes(missed.id)) back++; } assert.ok(back >= 15, `${l.id}: a mistake came back in only ${back} of 20 rounds`);
  }
});
