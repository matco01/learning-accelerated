// The fact files (app/content/bank-*.js), the questions made from them, and the rating.
import test from 'node:test';
import assert from 'node:assert/strict';
import { lessons } from '../app/content/index.js';
import { bank, poolOf, pics, because } from '../app/content/bank.js';
import { choose, remember, near, hardOf } from '../app/core/bank.js';
import { rng } from '../app/core/drills.js';
import * as R from '../app/core/rating.js';
import { learner } from '../tools/learners.mjs';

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
    assert.ok(hardOf(l).length >= 2, l.id + ' has no harder problems');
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
    for (const s of R.KINDS) if (s !== 'build') assert.ok(pool.filter(t => t.skill === s).length >= 3, `${l.id}: hardly anything for "${s}"`);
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
test('coming back brings other questions, and mistakes return', () => {
  for (const l of [lessons[0], lessons[9], lessons[20]]) {
    const pool = poolOf(l), s = blank(), r = rng(4), rounds = []; let last = null;
    for (let k = 0; k < 3; k++) { const now = []; for (let i = 0; i < 10; i++) { const t = choose(pool, s, day + k, { now, last, r }); R.rate(s, t, true, day + k); remember(s, t.id, true, day + k); now.push(t.id); last = t; } rounds.push(now.filter(id => !/\/(calc|match|sort)/.test(id))); }
    for (const now of rounds) assert.equal(new Set(now).size, now.length, l.id + ': the same question twice in one round'); const again = rounds[1].filter(id => rounds[0].includes(id)).length; assert.ok(again <= 1, `${l.id}: ${again} questions of yesterday came back although they were right`);
    { const s1 = blank(), now = [], few = pool.filter(t => t.skill === 'causes'); for (let i = 0; i < few.length; i++) { const t = choose(few, s1, day, { now, r }); remember(s1, t.id, false, day); now.push(t.id); } const fixed = now.filter(id => !/\/(calc|match|sort)/.test(id)); assert.equal(new Set(fixed).size, fixed.length, l.id + ': a question answered wrongly came back in the same round, with its answer still in view'); }
    const s2 = blank(), missed = pool.find(t => t.id.endsWith('/case0')); R.rate(s2, missed, 0, day); remember(s2, missed.id, false, day); let back = 0; for (let seed = 1; seed <= 20; seed++) { const now = []; for (let i = 0; i < 10; i++) now.push(choose(pool, s2, day + 1, { now, r: rng(seed * 50 + i) }).id); if (now.includes(missed.id)) back++; } assert.ok(back >= 15, `${l.id}: a mistake came back in only ${back} of 20 rounds`);
  }
});
test('questions fit the learner: about two of three are known, and a mistake is followed by something easier', () => {
  for (const talent of [900, 1100, 1300]) { let right = 0, n = 0; for (let seed = 1; seed <= 10; seed++) { const w = learner(talent, seed * 9), id = lessons[seed].id; w.lesson(id, day); const before = w.s.rating.back.slice(); w.round([id], 10, day + 4); n += w.s.rating.back[0] - before[0]; right += w.s.rating.back[1] - before[1]; } const p = right / n; assert.ok(p > 0.5 && p < 0.9, `somebody at ${talent} gets ${Math.round(p * 100)}% right`); }
  const l = lessons[0], pool = poolOf(l), w = learner(1100, 5); w.lesson(l.id, day); for (const t of pool.slice(0, 40)) remember(w.s, t.id, false, day); const last = pool[60]; remember(w.s, last.id, false, day + 1); const me = R.ability(w.s.rating, l.id, 'facts', day + 1).m, far = []; for (let i = 0; i < 20; i++) far.push(choose(pool, w.s, day + 1, { now: [last.id], last, r: rng(i) }).d - me); assert.ok(far.reduce((a, b) => a + b, 0) / 20 < 60, 'after a mistake the next question is hard again');
});
