import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../app/core/games.js';
import { nucleus, shellsOf } from '../app/draw.js';
test('atom levels: the start does not win, the solution does', () => {
  for (const l of G.ATOM_LEVELS) { const a = ([p, n, e]) => ({ p, n, e }); assert.ok(!l.ok(a(l.start)), l.name); assert.ok(l.ok(a(l.sol)), l.name); assert.ok(l.fix(a(l.start)).length > 5); }
  assert.deepEqual(shellsOf(14), [2, 8, 4]); assert.equal(nucleus(6, 8).filter(x => x === 1).length, 6); assert.equal(nucleus(6, 8).length, 14);
});
test('robot levels: solvable within the best count, on every map, and not by an empty program', () => {
  for (const l of G.ROBOT_LEVELS) { assert.equal(G.blocks(l.sol), l.best, l.name); assert.ok(l.best <= l.max); for (const m of l.maps) { const r = G.runRobot(G.readMap(m), l.sol); assert.ok(r.won, l.name + ' ' + r.end); assert.ok(!G.runRobot(G.readMap(m), []).won); } }
  const m = G.readMap(G.ROBOT_LEVELS[2].maps[0]); assert.equal(G.runRobot(m, [{ t: 'rep', b: [{ t: 'l' }] }]).end, 'loop'); assert.equal(G.runRobot(m, [{ t: 'rep', b: [] }]).end, 'loop'); assert.equal(G.runRobot(m, [{ t: 'l' }, { t: 'f' }]).end, 'crash'); assert.equal(G.runRobot(m, [{ t: 'f' }]).end, 'short');
});
test('curve fitting: the most flexible curve is best on old points and bad on new ones', () => {
  const d = G.fitData(2), at = k => { const f = G.fitPoly(d.train, k); return [G.missOf(d.train, f), G.missOf(d.test, f)]; }, all = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(at);
  assert.ok(all[8][0] < 0.01, 'degree 9 hits all ten points'); const best = all.map(x => x[1]).indexOf(Math.min(...all.map(x => x[1]))) + 1; assert.ok([2, 3].includes(best), 'best degree ' + best); assert.ok(all[8][1] > 5 * all[best - 1][1]); assert.ok(all[0][1] > 1.5 * all[best - 1][1], 'a line should be clearly worse');
  for (const k of [0, 1]) assert.ok(G.missOf(G.fitData(k).train, G.fitPoly(G.fitData(k).train, 1)) > 0.1);
});
test('number hunt: halving needs 7 and 20 looks, and luck does not help', () => {
  for (const [n, max] of [[100, 7], [1000000, 20]]) { let s = G.huntStart(n); while (!s.found) s = G.huntLook(s, Math.floor((s.lo + s.hi) / 2)); assert.ok(s.looks <= max, `${n}: ${s.looks}`); let t = G.huntStart(n), k = 0; while (!t.found && k++ < 200) t = G.huntLook(t, t.lo); assert.ok(t.looks > max * 3 || !t.found); }
});
test('juggler: a sensible player wins, a lazy one loses, and a good slice exists', () => {
  for (let seed = 1; seed <= 40; seed++) { const g = new G.Juggler(seed); while (g.left > 0 && !g.lost) { g.choose(G.Juggler.policy(g)); for (let i = 0; i < 6; i++) g.step(1 / 60); } assert.ok(g.won, `seed ${seed}: ${g.lost}`); const lazy = new G.Juggler(seed); lazy.choose('video'); while (lazy.left > 0 && !lazy.lost) lazy.step(1 / 60); assert.ok(lazy.lost); }
  assert.ok([10].every(s => { const m = G.sliceModel(s); return m.lag <= 100 && m.waste <= 5; })); assert.ok(G.sliceModel(1).waste > 5 && G.sliceModel(50).lag > 100);
});
test('network levels can be won, and the obvious way is not enough', () => {
  assert.equal(G.shortest('you', 'srv').time, 47); assert.equal(G.ROUTER_LEVELS[0].best, 47); assert.equal(9 + G.shortest('b', 'srv', ['b-d']).time, G.ROUTER_LEVELS[1].best);
  const l = G.ROUTER_LEVELS[2], load = {}; let sum = 0; for (let i = 0; i < 4; i++) { const p = G.shortest('you', 'srv', [], load, l.extra); sum += p.time; p.path.slice(1).forEach((n, k) => { const id = G.linkId(p.path[k], n); load[id] = (load[id] || 0) + 1; }); }
  assert.ok(sum <= l.limit, 'greedy total ' + sum); assert.ok(sum >= l.best); const same = [0, 1, 2, 3].reduce((s, i) => s + 47 + 4 * 12 * i, 0); assert.ok(same > l.limit);
});
test('database: exactly two of four indexes are worth it, and the page path ends at the row', () => {
  const b = G.bestIndexes(); assert.deepEqual(b.on, ['email', 'date']); assert.ok(G.dbLoad(['email', 'date', 'city', 'note']).total > b.total);
  const key = 482913207, last = G.pagePath(key).at(-1); assert.equal(last.base + last.right, key); assert.equal(G.PAGES[0] * 200, 1e9);
});
test('memory puzzles and secret colours are consistent', () => {
  for (const p of G.REFS) { assert.equal(p.code.length, p.after.length); assert.ok(p.o[p.a]); for (const s of p.after) for (const v of [...Object.values(s.n), ...Object.values(s.x || {}).flat()]) if (String(v).startsWith('#')) assert.ok(s.x[v]); }
  const { red, blue } = G.PAINTS; assert.equal(G.mixPaint([G.PUBLIC, red, blue]), G.mixPaint([G.PUBLIC, blue, red])); assert.equal(G.powMod(G.powMod(5, 6, 23), 15, 23), G.powMod(G.powMod(5, 15, 23), 6, 23));
});
