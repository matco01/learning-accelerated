// The game about code: every level can be won, nothing is won by accident, and the wrong answers are wrong.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SETS, SIZE, build, solution, judge, target, guess, casesOf, run } from '../app/core/reader.js';
import { lessons } from '../app/content/index.js';
const all = Object.entries(SETS).flatMap(([set, ls]) => ls.map(l => [l, `${set}: ${l.name}`]));
const won = (l, code) => judge(l, code).every(r => r.good);
// Every way to fill the gaps.
const ways = l => l.opts.reduce((out, o) => out.flatMap(w => o.map((_, i) => [...w, i])), [[]]);

test('every level can be won, and its picture fits on the board', () => {
  for (const [l, name] of all) {
    assert.ok(won(l, solution(l)), `${name}: the solution does not win`); assert.ok(l.goal && l.win, name);
    for (const cells of target(l)) { assert.ok(cells.size > 0, `${name}: no lamp at all`); for (const c of cells) { const [x, y] = c.split(',').map(Number); assert.ok(x >= 0 && x < SIZE[0] && y >= 0 && y < SIZE[1], `${name}: lamp ${c} is not on the board`); } }
    for (const v of casesOf(l)) assert.equal(run(solution(l), v).error, null, `${name}: the solution stops with a mistake`);
    assert.ok(solution(l).split('\n').every(t => t.length <= 40), `${name}: a line is too long for a phone`);
  }
});
test('nothing is won by accident', () => {
  for (const [l, name] of all) {
    if (l.kind === 'predict') { assert.ok(!guess(l, []), name); assert.ok(guess(l, [...target(l)[0]]), name); }
    if (l.kind === 'gaps') { const right = ways(l).filter(w => won(l, build(l, w))); assert.deepEqual(right, [l.sol], `${name}: other answers win too`); }
    if (l.kind === 'bug') { assert.ok(!won(l, build(l, null)), `${name}: the program has no mistake`); assert.deepEqual(l.opts.map((_, i) => i).filter(i => won(l, build(l, i))), [l.sol], `${name}: other answers win too`); }
    if (l.kind === 'order') { assert.ok(!l.extra.some(x => l.pieces.includes(x)), name); for (const [i] of l.pieces.entries()) assert.ok(!won(l, l.pieces.filter((_, k) => k !== i).join('\n')), `${name}: works without piece ${i + 1}`); }
  }
});
test('every set belongs to a lesson', () => { const used = lessons.flatMap(l => l.builds.filter(b => b.id === 'reader').flatMap(b => b.levels)); assert.deepEqual([...used].sort(), Object.keys(SETS).sort()); });
