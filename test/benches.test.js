// The open challenges that are not built on the circuit board: every number that decides is calculated here in a second way.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../app/core/designs.js';
import { rng } from '../app/core/ai.js';
import { challenges, challengeById, challengesFor } from '../app/content/challenges/index.js';
import { above } from '../app/content/challenges/sun.js';
import { priceOf } from '../app/content/challenges/chip.js';
import { circuit } from '../app/content/challenges/gates.js';
import { room, walk } from '../app/core/sweep.js';
import { cases, train, weights, INPUTS } from '../app/core/tiny.js';
import { LISTS, invent } from '../app/core/naming.js';
import { lessons } from '../app/content/index.js';
const people = ['a1', 'b2', 'c3', 'd4', 'e5', 'f6', 'g7', 'h8'], rounds = id => people.flatMap(p => [1, 2, 3].map(nr => D.numbers(challengeById[id], p, nr))), near = (a, b, tol, text) => assert.ok(Math.abs(a - b) <= tol * Math.abs(b), `${text}: ${a} and ${b}`);
const passes = (c, v, d) => D.judge(c, v, c.measure(v, d), {}).ok;

// The first two are only the letters of the alphabet: nothing can be designed with them alone. The four about networks from the inside have no challenge yet.
test('every topic outside Circuits has a challenge', () => { const open = lessons.filter(l => l.unit !== 'circuits' && !['lines', 'functions', 'chances', 'blame', 'places', 'stack'].includes(l.id) && !challengesFor(l.id).length).map(l => l.id); assert.deepEqual(open, []); });
test('kits: the best design only uses what can be chosen, and the start does not work', () => {
  for (const c of challenges.filter(c => c.bench)) {
    const v = D.numbers(c, 'someone', 1), start = c.start ? c.start(v) : c.bench === 'blocks' ? [] : { gates: [], wires: {} }; for (const v of people.map(p => D.numbers(c, p, 1))) assert.ok(!passes(c, v, c.start ? c.start(v) : start), `${c.id}: the start already works`); assert.ok(c.describe(c.known(v), v)); if (c.bench !== 'kit') continue;
    for (const p of people) { const v = D.numbers(c, p, 2), d = c.known(v); for (const g of c.controls(v, d)) for (const r of g.rows) { if (r.kind === 'many') r.values.forEach(([k]) => assert.equal(typeof d[k], 'boolean', `${c.id}: ${k}`)); else assert.ok(r.values.includes(d[r.id]), `${c.id}: ${r.id} = ${d[r.id]} cannot be chosen`); assert.ok(r.name && (r.kind === 'many' || r.values.length > 1), c.id); } const same = structuredClone(d); c.tidy?.(v, same); assert.deepEqual(same, d, c.id + ': the best design would be changed'); }
  }
});
test('there is more than one way: random designs that work are of different kinds', () => {
  for (const [id, least] of [['tiny', 2], ['store', 3], ['helper', 2], ['names', 2], ['sun', 2]]) { const c = challengeById[id], r = rng(3), found = new Set(); search: for (const v of rounds(id).slice(0, 14)) for (let i = 0; i < (id === 'tiny' ? 25 : id === 'names' ? 60 : 400); i++) { const d = structuredClone(c.known(v)); for (let k = 0; k < (id === 'sun' ? 6 : 3); k++) { const q = c.controls(v, d).flatMap(g => g.rows), w = q[Math.floor(r() * q.length)]; if (w.kind === 'many') { const [x] = w.values[Math.floor(r() * w.values.length)]; d[x] = !d[x]; } else d[w.id] = w.values[Math.floor(r() * w.values.length)]; c.tidy?.(v, d); } if (passes(c, v, d)) found.add(c.ways.find(w => w.is(d, v))?.id); if (found.size >= least) break search; } assert.ok(found.size >= least, `${id}: only ${[...found]}`); }
});
test('the solar cell: light above a gap, counted from the curve of a glowing body', () => {
  // Planck: the number of particles goes with E² ÷ (e^(E/kT) − 1), the energy with E³.
  const kT = 5778 * 8.617e-5, sum = (f, from) => { let s = 0; for (let E = from + 0.0005; E < 12; E += 0.001) s += f(E) / (Math.exp(E / kT) - 1) * 0.001; return s; }, scale = 1000 / sum(E => E ** 3, 0); for (const gap of [0.67, 1.12, 1.42, 1.68]) near(above(gap), scale * sum(E => E * E, gap), 0.01, `amperes above ${gap} eV`);
  const c = challengeById.sun, cell = { m1: 'pero', g1: 1.7, t1: 0.8, m2: 'si', g2: 1.65, t2: 200, m3: 'none', g3: 1.65, t3: 0, row: 'row' }, m = c.measure({}, cell); assert.ok(m.watts > 300 && m.watts < 360, `two layers: ${m.watts}`); assert.ok(c.measure({}, { ...cell, m1: 'si', t1: 200, m2: 'pero', t2: 0.8 }).amps[1] < 3, 'below silicon nothing is left for a larger gap');
});
test('the chip: price and time of a design, by hand', () => {
  const c = challengeById.chip, A = 11 + 2 * 3 + 4 * 0.7 + 16 / 4 + 2, n = Math.PI * 150 ** 2 / A - Math.PI * 300 / Math.sqrt(2 * A); near(priceOf(A, 0.2).price, 16000 / (n * Math.exp(-A / 100 * 0.2)), 1e-9, 'price');
  const m = c.measure({ progs: ['game'], flaws: 0.2 }, { big: 1, small: 0, cache: 8, ways: 4, f: 2 }), wait = 0.8 / 1000 * 80 * 0.5; near(m.times[0], 12 * (1 / (4 * 2) + wait), 0.001, 'one big core, all steps');
});
test('gates: the circuits we know, worked out on paper, and nothing with three gates is smaller', () => {
  const F = { NOT: a => 1 - a, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), AND: (a, b) => a & b, OR: (a, b) => a | b, XOR: (a, b) => a ^ b }, T = { NOT: 2, NAND: 4, NOR: 4, AND: 6, OR: 6, XOR: 12 };
  for (const id of ['digit', 'votes']) for (const v of rounds(id)) {
    const c = challengeById[id], k = c.known(v), m = c.measure(v, k), rows = m.rows, val = ins => { const at = {}, of = s => s.startsWith('in.') ? ins[+s.slice(3)] : at[s] ??= (g => F[g.type](...(g.type === 'NOT' ? [0] : [0, 1]).map(i => of(k.wires[`${g.id}.${i}`]))))(k.gates.find(g => g.id === s)); return of(k.wires['out.0']); }; for (const r of rows) assert.equal(val(r.ins), r.want[0], `${id} ${r.ins}`); assert.equal(m.t, k.gates.reduce((a, g) => a + T[g.type], 0));
    assert.ok(k.gates.every((g, i) => g.x >= 110 && g.x <= 570 && g.y >= 4 && g.y <= 346 && k.gates.every((q, j) => j <= i || Math.abs(q.x - g.x) >= 78 || Math.abs(q.y - g.y) >= 50)), `${id}: gates lie on top of each other`);
    if (m.t > 16) continue; const signals = [3, 2, 1, 0].map(b => rows.map((_, d) => id === 'digit' ? d >> b & 1 : d >> b & 1).reduce((a, x, i) => a | x << i, 0)), full = (1 << rows.length) - 1, want = rows.reduce((a, r, i) => a | r.want[0] << i, 0), op = { NOT: a => full & ~a, NAND: (a, b) => full & ~(a & b), NOR: (a, b) => full & ~(a | b), AND: (a, b) => a & b, OR: (a, b) => a | b, XOR: (a, b) => a ^ b }; let least = 99;
    const go = (have, cost, left) => { if (have.includes(want)) { least = Math.min(least, cost); return; } if (!left) return; for (const [n, f] of Object.entries(op)) for (let i = 0; i < have.length; i++) for (let j = n === 'NOT' ? i : i + 1; j < (n === 'NOT' ? i + 1 : have.length); j++) if (cost + T[n] < m.t) go([...have, f(have[i], have[j])], cost + T[n], left - 1); }; go(signals, 0, 3); if (v.ps >= 60) assert.ok(least >= m.t, `${id}: ${least} transistors are enough`);
  }
  const c = challengeById.digit, v = D.numbers(c, 'a1', 1), k = circuit('NAND 0 1'); assert.ok(c.measure(v, { gates: [], wires: {} }).trouble); assert.ok(c.measure(v, { ...k, wires: { ...k.wires, 'g1.0': undefined } }).trouble); assert.ok(/circle/.test(c.measure(v, { gates: k.gates, wires: { 'g1.0': 'g1', 'g1.1': 'in.0', 'out.0': 'g1' } }).trouble));
});
test('the robot: every place in every room can be reached, and a rule that hugs the wall misses the middle', () => {
  for (let s = 1; s < 60; s++) { const R = room(s, 2 + s % 3), seen = new Set(['0,0']), todo = [[0, 0]]; while (todo.length) { const [x, y] = todo.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!R.wall(x + a, y + b) && !seen.has(`${x + a},${y + b}`)) { seen.add(`${x + a},${y + b}`); todo.push([x + a, y + b]); } } assert.equal(seen.size, R.free); }
  const hug = [{ t: 'f' }, { t: 'if', b: [{ t: 'r' }] }], empty = { w: 7, h: 6, free: 42, wall: (x, y) => x < 0 || y < 0 || x > 6 || y > 5 }, a = walk(empty, hug, 400); assert.equal(Math.round(a.share * 42), 22); assert.equal(a.steps.length, 401); assert.ok(walk(empty, [{ t: 'cl', b: [{ t: 'cl', b: [] }] }], 50).share < 0.1, 'a program that never moves has to end');
});
test('the store: a thousand-fold list takes ten more looks, and two shapes make each change twice', () => {
  const c = challengeById.store, v = { n: 1e6, size: 16, find: 1, add: 1, out: 0, top: 0 }, d = { shape: 'sorted', also: 'none', lang: 'comp', near: 'side', grow: 'all' }, m = c.measure(v, d), big = c.measure({ ...v, n: 1e9 }, d); near(big.find / m.find, 30 / 20 * (m.far === 90 ? 1 : 91 / 16), 0.03, 'looks'); const h = c.measure(v, { ...d, shape: 'hash' }), t = c.measure(v, { ...d, shape: 'tree' }), both = c.measure(v, { ...d, shape: 'hash', also: 'tree' }); assert.ok(both.add > h.add && both.add > t.add && both.find <= Math.min(h.find, t.find) * 6.5 && both.mb > h.mb); assert.ok(c.measure(v, { ...d, lang: 'inter' }).find > m.find && c.measure(v, { ...d, lang: 'inter' }).days < m.days);
});
test('the shop: the line in front of the servers, counted with 60,000 visitors', () => {
  // Erlang assumes that both the visits and the work are irregular, so that is what is thrown here.
  const c = challengeById.shop, v = { rate: 200, cpu: 20, logins: 0, orders: 0, rows: 1, far: 0 }, d = { n: 3, cores: 2, threads: 256, db: 16, copies: 0, cache: 0, hash: 1, near: false, byName: true, byBuyer: true, byDay: true }, m = c.measure(v, d), r = rng(9), free = Array(6).fill(0), waits = []; let t = 0; for (let i = 0; i < 60000; i++) { t += -Math.log(1 - r()) / 200; free.sort((a, b) => a - b); const from = Math.max(t, free[0]); waits.push(from - t); free[0] = from - Math.log(1 - r()) * 0.02; } waits.sort((a, b) => a - b); near(m.ms - 20 - (0.2 + 0.4 * 0.2 + 0.003 * 0.2), waits[57000] * 1000, 0.12, 'the slowest 5 of 100');
  assert.ok(!isFinite(c.measure(v, { ...d, n: 1 }).ms) && !isFinite(c.measure(v, { ...d, cores: 4 }).lost) && isFinite(c.measure(v, { ...d, cores: 4, copies: 1 }).lost));
});
test('the tiny network: the correction of each weight points down the slope', () => {
  const pts = cases('wave', 12, 1), d = { x: 1, y: 1, xx: 0, yy: 1, xy: 0, H: 2, steps: 1, rate: 1e-3 }, ks = ['x', 'y', 'yy'], loss = p => pts.reduce((a, [x, y, t]) => { const q = ks.map(k => INPUTS[k](x, y)); let z = p[10]; for (let h = 0; h < 2; h++) z += p[h * 5 + 4] * Math.tanh(q.reduce((s, u, i) => s + u * p[h * 5 + i], p[h * 5 + 3])); return a + Math.log(1 + Math.exp(t ? -z : z)); }, 0) / pts.length;
  assert.equal(weights(d), 11); const before = train({ ...d, steps: 0 }, pts).p, after = train(d, pts).p; before.forEach((w, i) => { const e = 1e-5, up = Float64Array.from(before), down = Float64Array.from(before); up[i] += e; down[i] -= e; const slope = (loss(up) - loss(down)) / 2 / e; assert.ok(Math.abs((before[i] - after[i]) / 1e-3 - slope) < 1e-4, `weight ${i}`); });
});
test('names: what counts as usable is new, and looking back far means copying', () => {
  const list = new Set(LISTS.moons.toLowerCase().split(' ')), d = { list: 'moons', mix: 'none', temp: 1, keep: 30, min: 4, max: 11 }, two = invent({ ...d, n: 2 }, 200), four = invent({ ...d, n: 4 }, 200), share = (x, k) => x.out.filter(o => o[1] === k).length / 200; for (const [w, kind] of two.out) { assert.equal(list.has(w), kind === 'copy', w); assert.ok(w.length >= 4 && w.length <= 11); } assert.ok(share(four, 'copy') > 0.7 && share(two, 'copy') < 0.2 && share(two, 'good') > 0.5);
  for (const l of Object.values(LISTS)) { const w = l.split(' '); assert.ok(w.length >= 40 && new Set(w).size === w.length && w.every(x => /^[A-Z][a-z]+$/.test(x))); }
});
test('attention: the shares of the best table, by hand, for sentences that are not shown too', () => {
  const c = challengeById.itself; for (const v of rounds('itself')) { const d = c.known(v), all = c.sentences(v), n = d.keys[0].length, shown = all.filter(s => s.shown), w = c.words(v); assert.ok(shown.length >= 4 && shown.length < all.length, `${shown.length} of ${all.length} are shown`); for (const s of all) { let x = 0; for (let k = 0; k < n; k++) x += (d.keys[s.a][k] - d.keys[s.b][k]) * d.asks[s.q][k]; const p = 1 / (1 + Math.exp(-x / Math.sqrt(n))); assert.ok(s.want === 0 ? p >= 0.4 && p <= 0.6 : s.want > 0 ? p >= 0.8 : p <= 0.2, s.text); } for (const q of w.asks) assert.ok(shown.some(s => s.text.endsWith(`It was ${q}.`)), `${q} is never shown`); }
});
test('the assistant: finding the right piece, tried out with dice', () => {
  const c = challengeById.helper, v = { pages: 200, day: 10, home: 1, sec: 9, eur: 99, need: 1 }, d = { model: 3, bits: 8, place: 'big', piece: 400, k: 4, check: false }, m = c.measure(v, d), r = rng(4), bell = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), all = Math.ceil(200 * 530 / 400), more = 5.2 / Math.sqrt(2); let hits = 0; for (let i = 0; i < 4000; i++) { const mine = bell() + more; let better = 0; for (let k = 1; k < all; k++) if (bell() > mine) better++; if (better < 4) hits++; } near(m.find / 100 / (1 - 60 / 400 * 0.4), hits / 4000, 0.03, 'found');
  assert.ok(/does not fit/.test(c.measure(v, { ...d, model: 70 }).trouble)); near(m.sec, (1900 * 3 * 2e9 / (900 * 5e10) + 200 * 3 / 900), 1e-9, 'seconds'); assert.equal(c.measure(v, { ...d, place: 'cloud' }).home, 0);
});
