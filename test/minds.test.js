// The five games about language models: every level can be won, nothing is won by accident, and what they calculate agrees with a second way.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../app/core/minds.js';
import { softmax } from '../app/core/ai.js';
import { lessons } from '../app/content/index.js';
import { bank } from '../app/content/bank.js';
const near = (a, b, e = 1e-6, at = '') => assert.ok(Math.abs(a - b) <= e, `${at} ${a} instead of ${b}`);

test('surprise: counting halvings, and the honest chance costs least', () => {
  for (let k = 0, p = 1; k < 12; k++, p /= 2) near(M.surprise(p), k); assert.equal(M.surprise(0), Infinity); near(M.surprise(0.5 * 0.25), M.surprise(0.5) + M.surprise(0.25));
  for (const l of M.CHANCE_LEVELS.filter(l => l.kind === 'days')) {
    const all = Array.from({ length: 21 }, (_, i) => [M.average(l.yes, l.no, i / 20), i * 5]).sort((a, b) => a[0] - b[0]); near(all[0][1], l.yes / (l.yes + l.no) * 100, 1e-9, l.name); assert.ok(all[1][0] - all[0][0] > 1e-4, l.name + ': two forecasts are equally good'); assert.notEqual(l.start, all[0][1], l.name + ' starts solved'); assert.match(l.win, new RegExp(`${all[0][1]}%`));
    let sum = 0; for (let i = 0; i < l.yes + l.no; i++) sum += M.surprise(i < l.yes ? 0.6 : 0.4); near(M.average(l.yes, l.no, 0.6), sum / (l.yes + l.no));
  }
});
test('scores: the push is the slope, and the allowed clicks are just enough', () => {
  const loss = (s, r) => -Math.log(softmax(s)[r]), e = 1e-6; for (const [s, r] of [[[2, 1, 0], 2], [[4, 1, 0], 1], [[0.5, -3, 1.2], 0]]) M.pushes(s, r).forEach((p, i) => near(p, -(loss(s.map((x, k) => k === i ? x + e : x), r) - loss(s.map((x, k) => k === i ? x - e : x), r)) / 2 / e, 1e-5));
  for (const l of M.CHANCE_LEVELS.filter(l => l.kind === 'scores')) {
    const won = s => M.surprise(softmax(s)[l.right]) < l.below; let list = [l.scores]; for (let k = 0; k < l.clicks; k++) { assert.ok(!list.some(won), `${l.name}: ${k} clicks are enough`); list = list.flatMap(s => s.flatMap((_, i) => [1, -1].map(d => s.map((x, j) => j === i ? x + d : x)))); } assert.ok(list.some(won), l.name + ' cannot be won with its clicks');
    // Whoever always follows the strongest push needs no more clicks than that.
    let s = [...l.scores]; for (let k = 0; k < l.clicks; k++) { const p = M.pushes(s, l.right), i = p.map(Math.abs).indexOf(Math.max(...p.map(Math.abs))); s[i] += Math.sign(p[i]); } assert.ok(won(s), `${l.name}: following the push gives ${s}`);
  }
});
test('blame: every slope agrees with trying it out, one step makes the loss smaller, and wrong answers are wrong', () => {
  for (const l of M.BLAME_LEVELS) {
    const { g, loss, val } = M.backward(l.net, l.want), from = (id, d) => { const v = {}; for (const n of l.net) { v[n.id] = n.op === 'mul' ? n.of.reduce((a, k) => a * v[k], 1) : n.op === 'add' ? n.of.reduce((a, k) => a + v[k], 0) : n.op === 'bend' ? Math.max(0, v[n.of[0]]) : n.v; if (n.id === id) v[n.id] += d; } return (v.out - l.want) ** 2; }, e = 1e-6;
    for (const n of l.net) near(g[n.id], (from(n.id, e) - from(n.id, -e)) / 2 / e, 1e-4, `${l.name}, ${n.id}:`); near(loss, from('', 0)); assert.ok(val.out !== l.want);
    assert.ok(M.backward(M.step(l.net, l.want, l.rate), l.want).loss < loss * 0.9, l.name + ': the step hardly helps'); assert.equal(l.ask[0][0], 'out'); const asked = new Set();
    for (const [id, wrong] of l.ask) { assert.equal(new Set([g[id], ...wrong]).size, 4, `${l.name}, ${id}: an answer is there twice`); assert.ok(l.net.filter(n => n.of?.includes(id)).every(n => asked.has(n.id) || n.op === 'bend' || l.net.filter(m => m.of?.includes(n.id)).every(m => m.op === 'bend')), `${l.name}: ${id} is asked before what follows it`); asked.add(id); } assert.ok(l.net.filter(n => n.op === 'w').every(n => asked.has(n.id)), l.name + ': a weight is not asked');
  }
});
test('hands: the solution makes every place different, with fewer it is impossible, and the angle only knows distances', () => {
  const subsets = M.TURNS.reduce((a, t) => a.flatMap(s => [s, [...s, t]]), [[]]);
  for (const l of M.PLACE_LEVELS.filter(l => l.kind === 'hands')) {
    const good = subsets.filter(s => { const seen = new Set(Array.from({ length: l.places }, (_, i) => M.reading(i, s))); assert.equal(seen.size === l.places, !M.twins(l.places, s).length); return seen.size === l.places; }); assert.equal(Math.min(...good.map(s => s.length)), l.best, l.name); assert.ok(l.most > l.best && 4 ** l.best === l.places);
  }
  for (const [a, b] of [[3, 5], [103, 105], [7, 1]]) { const v = p => [Math.cos(p * Math.PI / 6), Math.sin(p * Math.PI / 6)], [p, q] = [v(a), v(b)]; near(M.fits(a, b), p[0] * q[0] + p[1] * q[1], 1e-9); } const l = M.PLACE_LEVELS.at(-1); assert.notEqual(Math.round(M.fits(l.from, l.from + 4) * 1e6), Math.round(M.fits(l.a, l.b) * 1e6), 'the start already fits');
  assert.deepEqual(M.taken(['dog', 'bites', 'man'], false), M.taken(['man', 'bites', 'dog'], false)); assert.notDeepEqual(M.taken(['dog', 'bites', 'man'], true), M.taken(['man', 'bites', 'dog'], true));
});
test('the small transformer: only the right wiring works, each missing part breaks it, and it can do patterns nobody has shown', () => {
  const asks = Object.keys(M.ASKS), shows = Object.keys(M.SHOWS), [first] = M.WIRED, one = [], two = [];
  for (const ask of asks) for (const show of shows) { if (M.knowsBefore(M.STACK_LEVELS[0].text, { layers: [{ ask, show, write: 'before' }] }).every(Boolean)) one.push(ask + show); if (M.solved({ layers: [first, { ask, show, write: 'guess' }] }).every(Boolean)) two.push(ask + show); } assert.deepEqual([one, two], [['backplace'], ['wordbefore']]);
  const d = { layers: M.WIRED }, count = x => M.solved(x).filter(Boolean).length; assert.equal(count(d), 4); assert.equal(count({ ...d, keep: false }), 0); assert.ok(count({ ...d, places: false }) < 4); assert.ok(count({ layers: [M.WIRED[1]] }) === 0, 'one layer is enough');
  assert.equal(M.hits(M.NOISE, d), 0); assert.equal(M.hits(M.NOISE, { ...d, cover: false }), 1); assert.equal(new Set(M.NOISE).size, M.NOISE.length);
  // The answers of the patterns, found by looking for the last earlier place with the same word. Then with words made up here.
  const look = t => { const i = t.slice(0, -1).lastIndexOf(t.at(-1)); return t[i + 1]; }; assert.deepEqual(M.PATTERNS.map(look), M.ANSWERS); for (const t of [['x', 'q', 'y', 'w', 'z', 'x'], ['one', 'two', 'three', 'four', 'three']]) { const g = M.transformer(t, d).next.at(-1); assert.ok(g.sure && g.word === look(t), t.join(' ')); }
  for (const l of M.STACK_LEVELS.filter(l => l.kind === 'fault')) { const works = x => count(x) === 4 && M.hits(M.NOISE, x) === 0; assert.ok(!works(l.start), l.name); assert.ok(works({ ...l.start, [l.fix]: true }), l.name); }
});
test('the letter model: its slopes are right, and every level can only be won with the right choice', () => {
  const texts = M.sentences(M.textsOf(lessons, bank)), all = M.split(texts); assert.ok(all.train.every(i => i < M.ALPHABET.length) && all.test.length > 8000 && texts.length > 1000);
  // One step without the tricks of the optimiser: the slopes are compared with trying it out.
  const m = new M.Letters({ n: 2, e: 3, hidden: 5, seed: 3 }), ids = all.train.slice(0, 40), i = 20, loss = () => -Math.log(m.forward(ids, i)[ids[i]]); m.r = () => (i - 2 + 0.5) / 38; m.train(ids, 0, 1); for (const k of [0, 30, m.at.a + 4, m.at.b + 1, m.at.c + 7, m.at.d + 3, ids[i - 1] * 3 + 1]) { const e = 1e-5, was = m.p[k]; m.p[k] = was + e; const up = loss(); m.p[k] = was - e; const down = loss(); m.p[k] = was; near(m.g[k], (up - down) / 2 / e, 1e-5, `number ${k}:`); }
  const run = (l, pick, data, mark = 0) => { const x = new M.Letters({ n: l.looks ? pick : l.n, hidden: l.hidden, e: l.e, seed: 1 }), curve = [x.test(data.test, 800)]; for (let s = 1; s <= l.steps; s++) { x.train(data.train, l.rates ? pick : l.rate, l.batch); if (mark && s % mark === 0) curve.push(x.test(data.test, 800)); } return mark ? curve : [curve[0], x.test(data.test, 800)]; };
  const [rate, look, stop] = M.LETTER_LEVELS; for (const [l, list] of [[rate, rate.rates], [look, look.looks]]) for (const v of list) { const [start, end] = run(l, v, all); near(start, Math.log2(M.ALPHABET.length), 0.15, 'the start:'); assert.equal(end < l.below, v === l.best, `${l.name}, ${v}: ${end.toFixed(2)}`); if (v === l.best) assert.ok(end < l.below - 0.05, `${l.name}: ${end.toFixed(2)} is too close to ${l.below}`); }
  const few = M.split(texts, stop.letters), curve = run(stop, 0, few, stop.steps / 40), best = Math.min(...curve), at = curve.map((v, i) => v <= best + stop.within ? i : -1).filter(i => i >= 0); assert.ok(at.length >= 6 && at[0] > 1 && at.at(-1) < 36, `the moment to stop: ${at}`); assert.ok(curve.at(-1) > best + 2 * stop.within, 'it does not learn by heart');
});
test('the texts name what the games can really do', () => {
  for (const l of [...M.CHANCE_LEVELS, ...M.BLAME_LEVELS, ...M.PLACE_LEVELS, ...M.STACK_LEVELS, ...M.LETTER_LEVELS]) assert.ok(l.name && l.goal.length < 260 && l.win.length < 230, l.name);
});
