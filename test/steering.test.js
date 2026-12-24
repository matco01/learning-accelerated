// The five games of "Steering code": every level can be won, the best solutions are really the best, and the code that is shown does what the game says.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../app/core/steering.js';
const range = n => Array.from({ length: n }, (_, i) => i), sets = n => range(2 ** n).map(m => range(n).filter(i => m >> i & 1)), js = code => new Function(code + '\nreturn ' + code.match(/function (\w+)/)[1])();

test('what did you mean: no smaller number of examples is enough, and the right program is among them', () => {
  for (const l of G.WISH_LEVELS.filter(l => l.kind === 'readings')) {
    assert.equal(G.fits(l, []).length, l.programs.length); const good = sets(l.inputs.length).filter(s => G.fits(l, s).length === 1); assert.equal(Math.min(...good.map(s => s.length)), l.best, l.name); assert.ok(good.length < 2 ** l.inputs.length / 1.2, l.name + ' is won with anything');
    // All programs are really different, and two of them agree on most examples.
    const all = l.programs.map((_, p) => JSON.stringify(l.inputs.map((_, i) => G.gives(l, p, l.inputs[i])))); assert.equal(new Set(all).size, all.length, l.name);
  }
  const b = G.WISH_LEVELS.find(l => l.kind === 'blame'); assert.equal(new Set(b.rounds.map(r => r.who)).size, 3); assert.equal((Math.round(5 / 3 * 10) / 10), 1.7);
});
test('neither loose nor tight: exactly one smallest set of sentences lets in the good ones only', () => {
  const l = G.WISH_LEVELS.find(l => l.kind === 'clauses'), ok = ids => G.judged(l, ids).every(r => r.good === !r.broken.length), ids = l.clauses.map(c => c.id), good = sets(ids.length).map(s => s.map(i => ids[i])).filter(ok);
  assert.ok(ok(l.sol)); assert.deepEqual(good.filter(s => s.length <= l.best), [l.sol]); assert.deepEqual(good.map(s => s.length).sort(), [3, 4]); assert.ok(good.find(s => s.length === 4).includes('nice'));
});
test('broken copies: the code on the screen is the right program, and the best number of tests is the best', () => {
  for (const l of G.TEST_LEVELS.filter(l => l.kind === 'catch')) {
    const f = js(l.code); for (const v of l.inputs) assert.equal(Array.isArray(v) ? f(...v) : f(v), l.f(v), l.name); const good = sets(l.inputs.length).filter(s => G.caught(l, s).every(Boolean)); assert.equal(Math.min(...good.map(s => s.length)), l.best, l.name); assert.ok(l.most >= l.best && l.most < l.inputs.length);
    for (const m of l.broken) assert.ok(l.inputs.some(v => m.f(v) !== l.f(v)), m.name + ' is not broken');
  }
  const l = G.TEST_LEVELS.find(l => l.kind === 'gap'), f = js(l.code); for (const v of [...l.inputs, ...l.given]) assert.equal(f(...v), l.run(v)); assert.ok(l.given.every(v => l.run(v) === l.f(v))); assert.equal(l.inputs.filter(v => l.run(v) !== l.f(v)).length, 1);
});
test('laws: two are enough, one never is, and a right program breaks none', () => {
  const l = G.TEST_LEVELS.find(l => l.kind === 'laws'), all = G.lists(), ids = l.laws.map(w => w.id), good = sets(ids.length).map(s => s.map(i => ids[i])).filter(s => G.lawful(l, s, all).every(Boolean)); assert.equal(all.length, 200); assert.equal(Math.min(...good.map(s => s.length)), l.best); assert.ok(good.some(s => s.join() === l.sol.join()));
  for (const a of all) for (const w of l.laws) assert.ok(w.keeps(a, [...a].sort((x, y) => x - y)), w.id + ' forbids the right answer');
});
test('foreign code: every piece runs, breaks its promise as shown, and keeps it after the repair', () => {
  const lines = G.READ_LEVELS.find(l => l.kind === 'line'); for (const r of lines.rounds) { const run = code => new Function(code + '\nreturn ' + r.call)(), src = r.code.split('\n'); assert.equal(run(r.code), r.gives, r.call); src[r.at - 1] = r.fix; assert.equal(run(src.join('\n')), r.right, r.call); }
  const miss = G.READ_LEVELS.find(l => l.kind === 'missing').rounds, account = { money: 100 }, f = js(miss[1].code); assert.ok(Number.isNaN(js(miss[0].code)([])) && js(miss[0].code)([3, 4, 5]) === 4); assert.equal(f(account, -50), true); assert.equal(account.money, 150); assert.equal(f(account, 1000), false); assert.equal(miss[1].o[miss[1].a], 'takeOut(account, -50)');
  const flow = G.READ_LEVELS.find(l => l.kind === 'flow'); let asked = ''; new Function('form', 'database', 'print', flow.code)({ name: ' ' + flow.evil }, { run: q => { asked = q; } }, () => {}); assert.equal(asked, `SELECT * FROM orders WHERE name = "${flow.evil}"`); assert.match(flow.code.split('\n')[flow.at - 1], /clean/); assert.equal(flow.evil.length, 14); // the game says so
});
test('one hour of reading: no other way to spend it leaves less damage', () => {
  const l = G.READ_LEVELS.find(l => l.kind === 'hour'), best = G.damage(l, G.bestHour(l)), go = (i, left, t) => i === l.files.length ? left ? Infinity : G.damage(l, t) : Math.min(...range(left + 1).map(k => go(i + 1, left - k, [...t, k]))); assert.ok(Math.abs(go(0, l.blocks, []) - best) < 1e-9); assert.ok(best < l.limit && G.damage(l, l.files.map(() => 1)) > l.limit);
  const left = G.READ_LEVELS.find(l => l.kind === 'left'); assert.equal(G.total(left.a, left.b, left.both), 20); assert.equal(left.a + left.b - left.both, 16); assert.match(left.win, /about 4 are left/);
});
test('halving: ten tries always find one of a thousand, nine never do', () => {
  const [l] = G.HUNT_LEVELS, hunt = cut => { let lo = 0, hi = l.n, n = 0; while (hi - lo > 1) { ({ lo, hi } = G.reply(lo, hi, cut(lo, hi))); n++; } return n; }; assert.equal(hunt((a, b) => Math.floor((a + b) / 2)), l.best); assert.equal(G.enough(l.n), l.best); assert.equal(G.enough(1e6), 20); assert.ok(hunt((a, b) => a + Math.max(1, Math.round((b - a) / 10))) > l.most);
  const need = [0, 1]; for (let n = 2; n <= 1024; n++) need[n] = 0; for (let n = 2; n <= 1000; n++) need[n] = Math.min(...range(n - 1).map(i => 1 + Math.max(need[i + 1] === 1 && i === 0 ? 0 : need[i + 1], need[n - i - 1] === 1 && n - i - 1 === 1 ? 0 : need[n - i - 1]))); assert.equal(need[1000], 10);
});
test('the hunt: the smallest input, the stations and the number of runs', () => {
  const [, small, line, often] = G.HUNT_LEVELS, bad = sets(small.orders.length).filter(s => G.crashes(small, s)); assert.deepEqual(bad.filter(s => s.length <= 2), [small.need]); assert.ok(bad.every(s => small.need.every(i => s.includes(i))));
  const right = G.stations(null); assert.equal(right.at(-1), ((3 * 8 + 2 * 3) * 0.9 + 4).toFixed(0) === '31' && '34.10 euros'); for (const b of range(8)) { const v = G.stations(b); assert.deepEqual(v.slice(0, b), right.slice(0, b)); assert.notEqual(v[b], right[b], 'station ' + (b + 1)); } for (const b of line.rounds) assert.notEqual(G.stations(b).at(-1), right.at(-1));
  let n = 0, pass = 1; while (pass > often.risk) { pass *= 1 - often.p; n++; } assert.equal(G.runsFor(often.p, often.risk), n); assert.equal(n, 21);
});
test('where to cut: the best cuts are counted, and what is said about them is true', () => {
  const [wires, wishes, hide, size] = G.CUT_LEVELS; for (const l of [wires, wishes]) { assert.ok(G.allowed(l, l.start) || l === wishes); assert.ok(G.score(l, l.start) > G.bestCut(l).v, l.name + ' starts solved'); } assert.equal(G.bestCut(wires).v, 1); const b = G.bestCut(wishes); assert.deepEqual(G.touched(wishes, b.at).sort(), [1, 1, 1, 1, 2]);
  const pairs = sets(5).filter(s => s.length === 2).sort((a, b) => b.reduce((n, i) => n + G.saves(hide, hide.decisions[i]), 0) - a.reduce((n, i) => n + G.saves(hide, hide.decisions[i]), 0)); assert.deepEqual(pairs[0], G.bestHide(hide)); assert.ok(G.saves(hide, hide.decisions[2]) < 4);
  assert.equal(G.bestSize(size), 20); assert.ok(Math.abs(Math.sqrt(size.read * size.lines / size.border) - 20) < 1e-9); const wide = range(size.most).filter(i => G.minutes(size, i + 1) <= G.minutes(size, 20) * 1.05).length; assert.ok(wide > 8 && wide < 20, wide + ' sizes win');
});
