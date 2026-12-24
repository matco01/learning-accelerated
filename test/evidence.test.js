// The five games of "Learning from data": every level can be won, the best answers are found by trying everything, and the trees and curves really learn.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../app/core/evidence.js';
import * as F from '../app/core/forest.js';
import { rng } from '../app/core/ai.js';
const range = n => Array.from({ length: n }, (_, i) => i), sum = l => l.reduce((a, b) => a + b, 0), near = (a, b, tol, text) => assert.ok(Math.abs(a - b) <= tol, `${text}: ${a} and ${b}`), lowest = l => l.indexOf(Math.min(...l)), level = (L, kind) => L.find(l => l.kind === kind);
// The squares of a line y = c + k x, added up without any formula.
const squares = (pts, c, k) => sum(pts.map(([x, y]) => (y - c - k * x) ** 2));

test('the best line: no line near it has a smaller area, and it balances', () => {
  for (const pts of [E.SQUARE_LEVELS[0].pts, ...E.SQUARE_LEVELS[2].rounds.map(r => r.pts)]) { const b = E.best(pts), c = b.my - b.a * b.mx, own = squares(pts, c, b.a); for (const dc of [-0.3, -0.01, 0, 0.01, 0.3]) for (const dk of [-0.1, -0.003, 0, 0.003, 0.1]) assert.ok(squares(pts, c + dc, b.a + dk) >= own - 1e-12); near(sum(E.misses(pts, b.a, b.mx, b.my)), 0, 1e-9, 'misses'); }
  const [h, t] = E.SQUARE_LEVELS, b = E.best(h.pts); assert.deepEqual([b.mx, b.my, b.xx], [4, 6, 30]); near(b.a, 0.8, 1e-9, 'tilt'); assert.ok(h.start !== 6 && t.start !== 0.8);
  assert.equal(lowest(range(29).map(i => E.area(E.misses(t.pts, -0.6 + i / 10, 4, 6)))), 14);
});
test('who pulls most, and which picture: one answer stands out', () => {
  for (const r of level(E.SQUARE_LEVELS, 'pull').rounds) { const p = E.pull(r.pts), s = [...p].sort((a, b) => b - a), miss = E.misses(r.pts, E.best(r.pts).a, E.best(r.pts).mx, E.best(r.pts).my).map(Math.abs); assert.ok(s[0] > 2 * s[1], 'too close'); for (const [x, y] of r.pts) assert.ok(x >= 0 && x <= 10 && y >= 0 && y <= 10); if (r === level(E.SQUARE_LEVELS, 'pull').rounds[0]) assert.notEqual(p.indexOf(s[0]), miss.indexOf(Math.max(...miss)), 'the largest miss should be another point'); }
  const [a, b] = level(E.SQUARE_LEVELS, 'share').rounds, shares = r => r.plots.map(p => E.explained(E.plot(p))); const s = shares(a), top = Math.max(...s); assert.equal(s.indexOf(top), E.plotOf(a)); assert.ok(s.filter(x => x > top - 0.15).length === 1); assert.ok(shares(b)[E.plotOf(b)] < 0.03);
  const bow = E.plot(b.plots[E.plotOf(b)]), f = E.curve(bow.map(([x, y]) => [(x - 5) / 5, y]), 3); assert.ok(E.off(f, bow.map(([x, y]) => [(x - 5) / 5, y])) < 0.4, 'a bent curve fits'); for (const p of [...a.plots, ...b.plots]) for (const [x, y] of E.plot(p)) assert.ok(y > 0 && y < 10.2, p.name);
});
test('yes or no: points become chances, and the wall lies where the formula says', () => {
  const l = level(E.YES_LEVELS, 'evidence'); for (const r of l.rounds) { let odds = 1 / 64; for (const k of r.on) odds *= 2 ** l.clues[k][1]; assert.equal(r.o[r.a], `${Math.round(odds / (1 + odds) * 100)}%`); assert.equal(new Set(r.o).size, 3); }
  for (const l of E.YES_LEVELS.filter(l => l.kind === 'wall')) { const c = E.crowd(l.rare, l.spread, l.seed), w = E.wall(l.alarm, l.miss), i = E.CUT_AT.indexOf(w); assert.ok(i >= 0); assert.equal(lowest(E.CUT_AT.map(t => E.bill(c, t, l.alarm, l.miss).cost)), i, l.name); assert.equal(lowest(E.CUT_AT.map(t => E.expected(c, t, l.alarm, l.miss))), i, l.name + ' on average'); const b = E.bill(c, w, l.alarm, l.miss); assert.equal(b.hit + b.missed, c.filter(x => x.t).length); assert.equal(b.cost, b.alarms * l.alarm + b.missed * l.miss); }
  const { curves: [A, B], rounds } = level(E.YES_LEVELS, 'curves'), found = (c, x) => { const i = c.at.findIndex(p => p[0] >= x), [a, b] = [c.at[Math.max(0, i - 1)], c.at[i]]; return i ? a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]) : b[1]; }, alarms = (c, y) => range(1001).map(i => i / 1000).find(x => found(c, x) >= y - 1e-9);
  assert.ok(alarms(A, 0.9) > 0.5 && Math.abs(alarms(B, 0.9) - 0.3) < 0.002 && rounds[0].a === 1); near(found(A, 0.05), 0.62, 1e-9, 'A'); near(found(B, 0.05), 0.38, 1e-9, 'B'); assert.equal(rounds[1].a, 0); for (const c of [A, B]) c.at.forEach((p, i) => i && assert.ok(p[0] > c.at[i - 1][0] && p[1] >= c.at[i - 1][1]));
});
test('honest tests: leaks, splits, rare things, margins and luck', () => {
  const [c, s, r, z, l] = E.LEAK_LEVELS; assert.equal(c.columns.length, c.y.length); assert.equal(c.y.filter(t => t === 'known at the door').length, c.columns.length - c.bad.length); for (const i of c.bad) assert.notEqual(c.y[i], 'known at the door'); assert.deepEqual(s.rounds.map(x => x.a).sort(), s.o.map(x => x[0]).sort());
  assert.equal(Math.round(990 * 0.09), r.false); assert.equal(Math.round(r.hit / (r.hit + r.false) * 100), r.a); const need = z.sizes.findIndex(n => E.apart(z.p, z.q, n)); assert.ok(need > 2 && need < z.sizes.length - 1); near(E.swing(0.9, 100), 0.06, 1e-9, 'swing');
  // The swing by tossing: about 95 of 100 results lie inside.
  const toss = rng(3), inside = range(400).filter(() => Math.abs(range(100).filter(() => toss() < 0.9).length / 100 - 0.9) <= E.swing(0.9, 100) + 1e-9).length; assert.ok(inside > 370 && inside < 397, String(inside));
  const got = E.coins(l), top = Math.max(...got); assert.ok(top >= 60 && top <= 65); assert.equal(got.filter(x => x === top).length, 1); near(sum(got) / l.n, 50, 3, 'average');
});
test('too many knobs: the own error always falls, the hidden one has a lowest point in between', () => {
  const [k, m, h, x, d] = E.WIGGLE_LEVELS, P = E.points(k.n, k.seed), own = range(k.most).map(i => E.off(E.curve(P, i + 1), P)), hid = range(k.most).map(i => E.off(E.curve(P, i + 1), E.hidden())); own.forEach((v, i) => i && assert.ok(v <= own[i - 1] + 1e-6, 'knob ' + i)); const b = E.knobsBest(k); assert.equal(b, lowest(hid) + 1); assert.ok(b > 2 && b < 9 && hid.at(-1) > 2 * hid[b - 1]);
  const f = E.curve(P, 4); for (const j of [0, 1, 2, 3]) near(sum(P.map(([x, y]) => (y - f(x)) * x ** j)), 0, 1e-4, 'what is left has nothing to do with x to the power of ' + j);
  const more = E.moreBest(m), hold = E.holdBest(h); assert.ok(more > 0 && more < m.sizes.length - 1); assert.ok(hold > 0 && hold < E.HOLDS.length - 1); assert.equal(E.crossBest(x), 2); assert.equal((sum(x.rows[2][1]) / 5).toFixed(2), '1.06'); assert.equal(lowest(x.rows.map(r => r[1][0])), 4); assert.deepEqual(d.rounds.map(r => r.a), [0, 1, 2, 3]);
});
test('trees take the best question, by trying all of them, and counting gives the same as sorting', () => {
  const r = rng(8), X = range(60).map(() => range(3).map(() => Math.floor(r() * 12))), y = X.map(x => x[0] + x[1] > 11 !== r() < 0.1 ? 1 : 0), rows = range(60), score = (c, v) => { const side = [rows.filter(i => X[i][c] <= v), rows.filter(i => X[i][c] > v)]; return sum(side.map(s => { const k = s.filter(i => y[i]).length; return s.length ? 2 * k * (s.length - k) / s.length : 0; })) / 60; };
  const q = F.question(X, y, rows, [0, 1, 2]), all = range(3).flatMap(c => range(11).map(v => score(c, v + 0.5))); near(q.m, Math.min(...all), 1e-12, 'mixture'); near(score(q.c, q.v), q.m, 1e-12, 'its own question'); const o = { depth: 6, least: 2 }; assert.deepEqual(F.grow(X, y, rows, o), F.grow(X, y, rows, { ...o, bins: 12 }));
  const full = F.grow(X, y, rows, { depth: 30 }), same = new Map(); X.forEach((x, i) => { const k = x.join(); same.set(k, [...(same.get(k) || []), y[i]]); }); X.forEach((x, i) => { const s = same.get(x.join()); near(F.ask(full, x), sum(s) / s.length, 1e-9, 'a full tree knows every row'); });
  const [a, b] = [F.forest(X, y, { trees: 5, seed: 4 }), F.forest(X, y, { trees: 5, seed: 4 })]; assert.deepEqual(a, b); assert.notDeepEqual(a[0], a[1]);
});
test('many judges: one best question, a tree of three, a team, and the smallest forest', () => {
  const [c, t, v, f] = E.JUDGE_LEVELS, p = E.CUTS.map(q => E.purity(c.field, q)), low = Math.min(...p); assert.equal(p.filter(x => x < low + 1e-9).length, 1); assert.equal(E.CUTS[p.indexOf(low)].join(), 'x,4');
  const trees = E.CUTS.flatMap(a => E.CUTS.flatMap(b => E.CUTS.map(c => E.treeWrong(t.field, [a, b, c])))); assert.ok(Math.min(...trees) <= 2); assert.ok(Math.min(...E.CUTS.map(q => E.treeWrong(t.field, [q]))) > 10, 'one question would be enough');
  const share = j => [...v.judges[j][1]].filter(x => x === '1').length, order = range(7).sort((a, b) => share(b) - share(a)), good = E.teams(v); assert.ok(good.length > 2 && good.length < 18); assert.ok(!E.right(v, order.slice(0, 3)).every(Boolean), 'the best three win'); assert.ok(order.slice(0, 3).every(j => v.judges[j][1][2] === '0'), 'the third case');
  const best = E.forestBest(f); assert.equal(best.trees, 10); assert.ok(best.looks.length < f.looks.length && !best.looks.includes(8)); assert.ok(E.forestWrong(80, 8) > f.limit, 'all columns must not be enough'); assert.ok(E.forestWrong(1, 8) > E.forestWrong(80, 2) + 0.04);
});
