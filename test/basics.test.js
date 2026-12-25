// The small first steps: every lesson has them, each is short, has one example and one question, and every program in them runs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { lessons } from '../app/content/index.js';
import { basics, basicsOf } from '../app/content/basics.js';
import { walk } from '../app/core/steps.js';
import { WORDS, PLAIN } from '../app/content/words.js';
// The films belong to the browser. To count their scenes, an empty window is enough.
globalThis.window ??= {}; globalThis.document ??= {}; const { films } = await import('../app/films.js');
const all = lessons.flatMap(l => basicsOf(l).map((c, i) => [l, c, `${l.id} ${i} "${c.h}"`]));
const plain = s => String(s).replace(/\[\[|\]\]|\*\*/g, '');

test('every lesson starts with small steps', () => {
  for (const l of lessons) assert.ok(basicsOf(l).length >= 3 && basicsOf(l).length <= 8, `${l.id}: ${basicsOf(l).length} first steps, 3 to 8 are right`);
  for (const id of Object.keys(basics)) assert.ok(lessons.some(l => l.id === id), `${id} is no lesson`);
});
test('each step has one idea, one example and one question', () => {
  for (const [l, c, name] of all) {
    const where = ['at', 'after', 'sec'].filter(k => c[k] !== undefined), n = where[0] === 'sec' ? l.study.length : films[l.id].length;
    assert.equal(where.length, 1, `${name}: exactly one place`); assert.ok(Number.isInteger(c[where[0]]) && c[where[0]] >= 0 && c[where[0]] < n, `${name}: no such place`);
    assert.equal(['code', 'eq', 'row', 'bars', 'draw'].filter(k => c[k]).length, 1, `${name}: exactly one example`);
    assert.ok(c.h.length <= 48, `${name}: heading too long`); assert.ok(plain(c.t).length <= 235, `${name}: ${plain(c.t).length} characters are too many`); assert.ok(plain(c.q).length <= 125, `${name}: question too long`); assert.ok(plain(c.y).length <= 190, `${name}: ${plain(c.y).length} in the explanation are too many`);
    assert.equal(c.o.length, 3, `${name}: three answers`); assert.equal(new Set(c.o).size, 3, `${name}: two answers are the same`); assert.ok(c.a >= 0 && c.a < 3, name);
    assert.ok(/[?:.]$/.test(plain(c.q)), `${name}: the question needs a question mark`); assert.ok(!/—|undefined|NaN/.test([c.h, c.t, c.q, c.y, ...c.o].join(' ')), name);
    for (const s of [c.t, c.y, c.q]) assert.equal((s.match(/\*\*/g) || []).length % 2, 0, `${name}: ** is not closed`);
    if (c.row) assert.ok(c.row.length >= 2 && c.row.length <= 4 && c.row.every(r => r.length === 2), `${name}: two to four pairs`); if (c.eq) assert.ok([c.eq].flat().every(s => plain(s).length <= 40), `${name}: a line is too long for a phone`);
  }
});
test('length gives nothing away', () => { const longest = all.filter(([, c]) => c.o.every((o, i) => i === c.a || plain(o).length < plain(c.o[c.a]).length)); assert.ok(longest.length / all.length < 0.42, `the right answer is the longest in ${Math.round(longest.length / all.length * 100)}% of the steps`); for (const [, c, name] of all) { const n = c.o.map(o => plain(o).length), rest = n.filter((_, i) => i !== c.a); assert.ok(n[c.a] <= Math.max(...rest) * 1.6 + 6, `${name}: the right answer is much longer`); } });
test('every program runs', () => { let n = 0; for (const [, c, name] of all) if (c.code) { n++; const r = walk(c.code); assert.ok(!r.error, `${name}: ${r.error?.text}`); assert.ok(r.steps.length >= 2, name); assert.ok(c.code.split('\n').every(x => x.length <= 44), `${name}: a line is too long for a phone`); } assert.ok(n > 20); });
test('the word list is short and has no doubles', () => {
  const seen = new Set(); for (const [w, m] of WORDS) { assert.ok(!seen.has(w.toLowerCase()), `${w} is there twice`); seen.add(w.toLowerCase()); assert.ok(m.length >= 15 && m.length <= 125, `${w}: ${m.length}`); assert.ok(!PLAIN.has(w.toLowerCase()), `${w} would never be shown`); }
});
test('the question of a small step makes sense without its explanation, because it comes some cards later', () => {
  for (const [, c, at] of all) if (!c.guess) assert.ok(!/^(And|But|So|Then)\b/.test(c.q), `${at}: "${c.q}" goes on from a text that is no longer there`);
});
