// The open challenges that are not built on the circuit board: every number that decides is calculated here in a second way.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../app/core/designs.js';
import { rng } from '../app/core/ai.js';
import { challenges, challengeById, challengesFor } from '../app/content/challenges/index.js';
import { above } from '../app/content/challenges/sun.js';
import { priceOf } from '../app/content/challenges/chip.js';
import { beyond, slower, checksOf } from '../app/content/challenges/link.js';
import { READ } from '../app/content/challenges/ship.js';
import { circuit } from '../app/content/challenges/gates.js';
import { room, walk } from '../app/core/sweep.js';
import { cases, train, weights, INPUTS } from '../app/core/tiny.js';
import { LISTS, invent } from '../app/core/naming.js';
import { lessons } from '../app/content/index.js';
import { data, line, real, own, learn, COLUMNS } from '../app/core/clinic.js';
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
  for (const [id, least] of [['tiny', 2], ['store', 3], ['helper', 2], ['names', 2], ['sun', 2], ['link', 3]]) { const c = challengeById[id], r = rng(3), found = new Set(); search: for (const v of rounds(id).slice(0, 14)) for (let i = 0; i < (id === 'tiny' ? 25 : id === 'names' ? 60 : 400); i++) { const d = structuredClone(c.known(v)); for (let k = 0; k < (id === 'sun' ? 6 : 3); k++) { const q = c.controls(v, d).flatMap(g => g.rows), w = q[Math.floor(r() * q.length)]; if (w.kind === 'many') { const [x] = w.values[Math.floor(r() * w.values.length)]; d[x] = !d[x]; } else d[w.id] = w.values[Math.floor(r() * w.values.length)]; c.tidy?.(v, d); } if (passes(c, v, d)) found.add(c.ways.find(w => w.is(d, v))?.id); if (found.size >= least) break search; } assert.ok(found.size >= least, `${id}: only ${[...found]}`); }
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
test('across the chip: mistakes, time and energy of a design, counted in a second way', () => {
  const c = challengeById.link, v0 = { L: 8, noise: 40, ps: 1e9, years: 1, room: 99, budget: 1e9 };
  // The bell of the noise, added up in small steps, and every pattern of flips in a word of 8 bits with its checks, one by one.
  const bell = x => { let s = 0; for (let q = x + 0.0005; q < x + 9; q += 0.001) s += Math.exp(-q * q / 2) * 0.001; return s / Math.sqrt(2 * Math.PI); }; for (const x of [2, 4, 5, 6, 7]) near(beyond(x), bell(x), 0.001, `noise above ${x}`); for (const [x, n] of [[4, 32e3], [5, 3.5e6], [6, 1e9], [7, 780e9]]) near(1 / beyond(x), n, 0.02, `once in how many, ${x}`);
  for (const [code, checks, bad] of [['none', 0, n => n > 0], ['see', 1, n => n > 0 && n % 2 === 0], ['fix', 4, n => n > 1], ['both', 5, n => n > 2]]) for (const [gap, C, room, part] of [['close', 200, 0.4, 0.2], ['wide', 170, 0.6, 0.27]]) {
    const V = 0.5, reps = 3, m = c.measure(v0, { V, reps, gap, code, word: 8 }), n = 8 + checks, p = bell(part * V / 0.04); let lost = 0, twice = 0; for (let k = 1; k < 2 ** n; k++) { const f = k.toString(2).replace(/0/g, '').length, q = p ** f * (1 - p) ** (n - f); if (bad(f)) lost += q; else if (code === 'see' || code === 'both' && f === 2) twice += q; }
    near(m.years, 1 / (lost * 8 * 1e9 * 365.25 * 86400), 0.01, `${code} ${gap}: years`); assert.equal(m.wires, 8 * n); near(m.room, 8 * n * room, 1e-9, 'room');
    const slow = (0.5 / 0.2 ** 1.3) / (1 / 0.7 ** 1.3), piece = 20 * C / 200 * 2 * 2, way = piece * 4 + 3 * 20 * slow, calc = checks ? (24 * 3 * 2 + (code === 'see' ? 0 : 60)) * slow : 0; near(m.ps, code === 'see' || code === 'both' ? way + calc + way + way + calc : way + calc, 1e-6, `${code} ${gap}: time`);
    near(m.E, (8 * n * (C * 8 + 90) * V * V / 4 * (1 + twice) + 64 * checks * V * V) / 64, 1e-6, `${code} ${gap}: energy`);
  }
  assert.deepEqual([8, 16, 32, 64].map(word => ['see', 'fix', 'both'].map(code => checksOf({ code, word }))), [[1, 4, 5], [1, 5, 6], [1, 6, 7], [1, 7, 8]]); near(slower(0.7), 1.4, 0.05, 'gates at 0.7 V'); near(slower(0.5), 2.5, 0.03, 'gates at 0.5 V');
});
test('a week of code: faults, hours, waiting and damage of a design, followed wish by wish', () => {
  const c = challengeById.ship, r = rng(5), any = l => l[Math.floor(r() * l.length)], v = { n: 24, f: 10, C: 5000, e: 0.05, rel: 0.5, damage: 1e9, days: 9, wrong: 99, budget: 999 };
  for (let i = 0; i < 40; i++) {
    const d = { cuts: any([0, 1, 2, 3]), spec: any([0, 10, 20, 40]), batch: any([1, 2, 4, 12]), tests: any([0, 15, 30, 60]), read: any(Object.keys(READ)), readers: 1 + (r() < 0.5), share: any([2, 10, 50, 100]), undo: r() < 0.5 }, m = c.measure(v, d); if (d.read === 'none') d.readers = 1;
    let hours = d.cuts * 3 + (d.undo ? 6 : 0), left = 0, wrong = 0, lines = d.batch * 150, more = 0.8; for (let k = 0; k < d.cuts; k++) more /= 2;
    for (let w = 0; w < v.n; w++) { hours += (d.spec + d.tests) / 60; let miss = 0.4; for (let t = 0; t < d.spec; t += 10) miss /= 2; wrong += miss; hours += miss * 3; let f = 1.5 * (1 + more), rest = 0.85; for (let t = 0; t < d.tests; t += 15) rest /= 2; f *= rest + 0.15; let eye = { none: 0, fast: 0.35, calm: 0.5, slow: 0.65 }[d.read] * (lines > 300 ? Math.sqrt(300 / lines) : 1); for (let k = 0; k < d.readers; k++) { if (d.read !== 'none') hours += 150 / { fast: 1000, calm: 500, slow: 250 }[d.read]; f -= f * eye; eye /= 2; } left += f; hours += f * 2; if (w % d.batch === 0) hours += v.rel; }
    const people = 5000 * d.share / 100; near(m.hours, hours, 1e-9, 'hours'); near(m.left, left, 1e-9, 'faults that get through'); near(m.wrong, wrong, 1e-9, 'misunderstood'); near(m.days * 8, 40 / 24 * d.batch + 1000 / people, 1e-9, 'waiting'); near(m.damage, left * (1000 + people * (d.undo ? 0.25 : 8)) * 0.05, 1e-9, 'damage');
  }
});
test('a second look: the week is counted patient by patient, the line is really the best one, and the traps are traps', () => {
  const c = challengeById.clinic, r = rng(9), any = l => l[Math.floor(r() * l.length)], seen = new Set();
  for (const v of rounds('clinic')) {
    if (seen.has(v.seed)) continue; seen.add(v.seed); const d = c.known(v), m = c.measure(v, d), list = real(v.share / 100, v.seed, d); let cost = 0, sick = 0; for (const [p, t] of list) { sick += t; cost += (d.pulse ? 1 : 0) + (d.temp ? 1 : 0) + (d.blood ? v.blood : 0) + (t ? p < d.wall / 100 ? v.M : 0 : p >= d.wall / 100 ? v.F : 0) * (t ? v.share / 100 / (list.filter(x => x[1]).length / list.length) : (1 - v.share / 100) / (list.filter(x => !x[1]).length / list.length)); } near(m.cost, cost / list.length * 500, 1e-9, 'cost of a week'); near(sick / list.length, v.share / 100, 0.15, 'sick people');
    if (seen.size > 5) continue; for (const trap of ['drip', 'rolling']) { const x = c.measure(v, { ...d, [trap]: true }); assert.ok(x.said < x.cost * 0.75 && !x.honest, `${trap}: ${x.said} and ${x.cost}`); if (trap === 'drip') assert.ok(x.cost > 1.8 * m.cost, 'the drip does no harm'); }
    for (let i = 0; i < 12; i++) { const o = { age: r() < 0.6, pulse: r() < 0.6, temp: true, blood: r() < 0.5, rolling: false, drip: false, kind: any(['line', 'trees', 'trees']), trees: any([1, 3, 10]), depth: any([2, 3, 5]), n: any([300, 600].filter(n => n <= v.most)), wall: any([2, 5, 7, 10, 15, 20]), split: 'clinic' }, y = c.measure(v, o); assert.ok(y.cost >= m.cost - 1e-6 || y.caught < v.need / 100 || !y.honest, 'cheaper than the best design we know: ' + c.describe(o)); }
  }
  // At the best line, what is left has nothing to do with any column, apart from the small price for large points.
  const T = data(0.15, 1).table(600), f = line(T.X, T.y, [1, 3]), rest = T.X.map((x, i) => T.y[i] - f(x)); assert.ok(Math.abs(rest.reduce((a, b) => a + b, 0)) < 1e-3); for (const k of [1, 3]) { const pull = T.X.reduce((a, x, i) => a + rest[i] * x[k], 0), at = Math.log(f([0, 1, 0, 1]) / (1 - f([0, 1, 0, 1]))) - Math.log(f([0, k === 1 ? 0 : 1, 0, k === 3 ? 0 : 1]) / (1 - f([0, k === 1 ? 0 : 1, 0, k === 3 ? 0 : 1]))); near(pull, at, 1e-3, COLUMNS[k]); }
  // Nobody is on both sides when a clinic is left out, and at the door there is no drip and no rolling device.
  assert.ok(data(0.15, 1).fresh.X.every(x => x[4] === 0 && x[5] === 0)); assert.ok(T.X.length === 600 && T.c.every(x => x < 3)); assert.equal(learn(T, { kind: 'line' }), null); assert.ok(own(0.15, 1, { ...c.known(rounds('clinic')[0]), split: 'clinic' }).length > 1000);
});
test('no flicker: with gates of any speed the output really stands still, and the smallest circuit without this limit does twitch', () => {
  const c = challengeById.calm, r = rng(11), seen = new Set(), F = { NOT: a => 1 - a, NAND: (a, b) => 1 - a * b, NOR: (a, b) => (1 - a) * (1 - b), AND: (a, b) => a * b, OR: (a, b) => a || b, XOR: (a, b) => a ^ b, AOI: (a, b, x) => (1 - a * b) * (1 - x), OAI: (a, b, x) => 1 - (a || b) * x };
  // Runs a circuit in time: every gate has its own delay. Returns how often the output changes after input k did.
  const twitches = (k, ins, bit, late) => { const val = {}, get = s => s.startsWith('in.') ? now[+s.slice(3)] : val[s], calc = g => F[g.type](...Array.from({ length: g.type === 'NOT' ? 1 : /OI|AI/.test(g.type) ? 3 : 2 }, (_, i) => get(k.wires[`${g.id}.${i}`]))), now = [...ins]; for (let n = 0; n <= k.gates.length; n++) for (const g of k.gates) val[g.id] = calc(g); now[bit] = 1 - now[bit]; const queue = k.gates.map((g, i) => [late[i], i, calc(g)]); let n = 0; while (queue.length) { queue.sort((a, b) => a[0] - b[0]); const [t, i, v] = queue.shift(), g = k.gates[i]; if (val[g.id] === v) continue; val[g.id] = v; if (k.wires['out.0'] === g.id) n++; k.gates.forEach((h, j) => { if (Object.entries(k.wires).some(([pin, s]) => s === g.id && pin.startsWith(h.id + '.'))) queue.push([t + late[j], j, calc(h)]); }); } return n; };
  for (const v of rounds('calm')) {
    const k = c.known(v), m = c.measure(v, k); if (seen.has(v.want + v.nr)) continue; seen.add(v.want + v.nr); assert.ok(m.wrong === 0 && !m.flicker.length && m.ps <= v.ps && m.t <= v.most, v.want); const moves = [...v.want].flatMap((x, a) => [0, 1, 2, 3].map(i => [a, a ^ 8 >> i, i])).filter(([a, b]) => v.want[a] !== 'x' && v.want[a] === v.want[b]);
    for (let n = 0; n < 40; n++) { const late = k.gates.map(() => 1 + r() * 9); for (const [a, , i] of moves) assert.equal(twitches(k, [3, 2, 1, 0].map(b => a >> b & 1), i, late), 0, `${v.want}: flickers at ${a}`); }
  }
  assert.ok(seen.size >= 10); const v = { want: '110xx1111x011000', nr: 0, ps: 60, most: 30 }, bad = circuit('NAND 0 1,OAI 1 3 4,OAI 2 3 5'), m = c.measure(v, bad); assert.ok(m.wrong === 0 && m.t === 16 && m.flicker.length > 0); const [a, , i] = m.flicker[0]; let most = 0; for (let n = 0; n < 200; n++) most = Math.max(most, twitches(bad, [3, 2, 1, 0].map(b => a >> b & 1), i, bad.gates.map(() => 1 + r() * 9))); assert.ok(most >= 2, 'the test says it can flicker, but it never does');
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
