import test from 'node:test';
import assert from 'node:assert/strict';
import { walk } from '../app/core/steps.js';
import * as D from '../app/core/designs.js';
import { mergeDesign } from '../app/core/designs.js';
import * as H from '../app/core/help.js';
import { response } from '../app/core/circuit.js';
import { fits, covers, free, Sim, tones } from '../app/core/board.js';
import { challenges, challengesFor } from '../app/content/challenges/index.js';
import { problems } from '../app/content/problems/index.js';
import { byId, unitById, units, lessons } from '../app/content/index.js';
import { blank, merge, isState } from '../app/core/state.js';
import { hardOf } from '../app/core/bank.js';
import { softmax } from '../app/core/ai.js';
const day = 20000, people = ['a1', 'b2', 'c3', 'd4', 'e5', 'f6', 'g7', 'h8'];

test('every open challenge is complete', () => {
  for (const c of challenges) {
    assert.ok(unitById[c.unit] && byId[c.from] && c.uses.length && c.uses.every(x => byId[x]), c.id); assert.ok(c.name && c.about && c.time && c.facts.length >= 2 && c.ways.length >= 2 && typeof c.draw === 'function', c.id); assert.ok(challengesFor(c.uses[0]).includes(c));
    const v = D.numbers(c, 'someone', 1), plan = c.plan(v), limits = c.limits(v); assert.ok(limits.length >= 3 && limits.length <= 5, `${c.id}: ${limits.length} limits`); assert.equal(c.hints(v).length, 3); for (const x of [c.best.say(c.best.top(v)), ...c.ways.map(w => w.name + w.say), c.goal(v), c.story(v), c.because(v), ...c.hints(v), ...c.facts, ...limits.map(l => l.name + l.want), ...plan.map(p => p.q + p.why)]) assert.ok(x && !/undefined|NaN|\[object/.test(x), `${c.id}: ${x}`); assert.ok(c.goal(v) && c.story(v) && c.predict.q && c.predict.how(v) && c.because(v)); assert.ok(plan.length >= 4 && new Set(plan.map(p => p.id)).size === plan.length);
    for (const p of plan) { assert.ok(p.name && p.q && p.why, p.id); if (p.kind === 'pick') { assert.ok(p.o.length >= 3 && p.o[p.a], p.id); const wrong = Math.max(...p.o.filter((_, i) => i !== p.a).map(x => x.length)); assert.ok(p.o[p.a].length <= wrong * 1.45 + 3, `${c.id}/${p.id}: the right answer is much longer`); } else if (p.kind === 'many') assert.ok(p.items.some(x => x[1]) && p.items.some(x => !x[1])); else assert.ok(p.kind === 'number' && p.a > 0 && p.unit && p.how && p.nudge, p.id); }
  }
});
test('whatever the numbers are: the best design we know keeps all limits, and it can really be placed on the board', () => {
  for (const c of challenges) {
    const seen = new Set();
    for (const who of people) for (const nr of [1, 2, 3]) {
      const v = D.numbers(c, who, nr), at = `${c.id} ${JSON.stringify(v)}`, key = JSON.stringify(v); if (seen.has(key)) continue; seen.add(key); assert.deepEqual(D.numbers(c, who, nr), v, 'the same round has to have the same numbers'); const parts = c.known(v), level = c.bench ? null : c.level(v), m = c.measure(v, parts), j = D.judge(c, v, m, { said: c.predict.of(m) }); assert.ok(j.ok, `${at}: ${j.lines.filter(l => !l.ok).map(l => `${l.name}: ${l.got}`)}`); assert.equal(j.score, 1, at); assert.ok(!j.beaten);
      assert.ok(c.ways.some(w => w.is(parts, v)), 'the best design is not among the ways we know'); if (c.bench) continue;
      for (const p of parts) assert.ok(level.tools[p.t] && fits(level, parts, p), `${at}: ${p.t} at ${p.at} does not fit`); for (const t of Object.keys(level.tools)) assert.ok(parts.filter(p => p.t === t).length <= level.tools[t]);
      // An empty board is not enough, and nothing in the best design is superfluous. This takes a while, so it is done for some of the rounds.
      assert.ok(!D.judge(c, v, c.measure(v, []), {}).ok, at); if (seen.size < 3) for (const p of parts.filter(p => p.t !== 'wire')) { const w = D.judge(c, v, c.measure(v, parts.filter(q => q !== p)), {}); assert.ok(!w.ok || w.how < j.how, `${at}: as good without the ${p.t} at ${p.at}`); }
    }
    assert.ok(seen.size >= 12, `${c.id}: only ${seen.size} different sets of numbers`);
  }
});
test('the lamp: one LED is not enough, three fail with an old battery, and a comparator works too', () => {
  const c = challenges.find(x => x.id === 'dusk'), v = { hours: 7, need: 10, budget: 2, nights: 9 }, lamp = (n, r) => { const own = c.known(v).filter(p => p.at.startsWith('1,') || p.at === '2,3,h' || p.t === 'nmos'), list = [{ t: 'resistor', v: r }, ...Array(n).fill({ t: 'led' }), { t: 'wire' }, { t: 'wire' }].slice(0, 3); return n < 3 ? [...own, ...list.map((p, i) => ({ ...p, at: `4,${i},v` }))] : [...own, { t: 'resistor', v: r, at: '3,0,v' }, { t: 'led', at: '3,1,h' }, { t: 'led', at: '4,1,v' }, { t: 'led', at: '4,2,v' }]; };
  const fails = parts => D.judge(c, v, c.measure(v, parts), {}).lines.filter(l => !l.ok).map(l => l.id); for (const r of [330, 470, 680]) assert.ok(fails(lamp(1, r)).length, 'one LED is enough'); assert.ok(fails(lamp(1, 470)).includes('nights')); assert.ok(fails(lamp(3, 100)).includes('old')); assert.deepEqual(fails(lamp(2, 470)), [], 'simple values are not enough');
  const comp = back => [{ t: 'resistor', at: '1,0,v', v: 33000 }, { t: 'ldr', at: '1,1,v' }, { t: 'wire', at: '1,2,v' }, { t: 'wire', at: '1,3,v' }, { t: 'wire', at: '1,1,h' }, { t: 'comp', at: '2,1,v', up: true }, { t: 'ref', at: '2,2,v' }, { t: 'wire', at: '2,3,v' }, ...(back ? [{ t: 'wire', at: '2,1,h' }, { t: 'resistor', at: '3,1,h', v: 100000 }] : []), { t: 'wire', at: '4,1,h' }, { t: 'resistor', at: '5,1,v', v: 470 }, { t: 'led', at: '5,2,v' }, { t: 'led', at: '5,3,v' }];
  assert.deepEqual(fails(comp(true)), []); assert.ok(fails(comp(false)).includes('day'), 'without the way back it has to flicker'); assert.equal(c.ways.find(w => w.is(comp(true))).id, 'comparator'); const all = comp(true); assert.ok(all.every(p => fits(c.level(v), all, p)));
});
test('the voice: a filter with one capacitor is never enough, a coil and a capacitor are, and more stages are better', () => {
  const c = challenges.find(x => x.id === 'voice'), row = list => { let x = 0; const out = []; for (const [t, v, line] of list) if (line) out.push({ t, v, at: `${x++},0,h` }); else out.push({ t, v, at: `${x},0,v` }, { t: 'wire', at: `${x},1,v` }); while (x < 6) out.push({ t: 'wire', at: `${x++},0,h` }); return out; };
  for (const who of ['a1', 'b2', 'c3', 'd4', 'e5']) {
    const v = D.numbers(c, who, 1), run = list => D.judge(c, v, c.measure(v, row(list)), {}), fails = j => j.lines.filter(l => !l.ok).map(l => l.id); for (const r of [100, 330, 1000]) for (const f of [1e-8, 1e-7, 4.7e-7, 1e-6]) assert.ok(!run([['resistor', r, 1], ['capacitor', f], ['capacitor', 1e-6, 1]]).ok, 'a coil is not needed');
    // The third hint gives the values of a design that works, and that is not the best one.
    const [L, C, S] = [.../coil of ([\d.]+) mH.*? capacitor of ([\d.]+ [nµ])F.*? capacitor of ([\d.]+ [nµ])F/.exec(c.hints(v)[2]).slice(1)].map((x, i) => i ? parseFloat(x) * (x.endsWith('n') ? 1e-9 : 1e-6) : x / 1000), simple = [['coil', L, 1], ['capacitor', C], ['capacitor', S, 1]], j = run(simple); assert.deepEqual(fails(j), [], JSON.stringify(v)); assert.ok(j.how < 0.8 && !j.beaten); assert.deepEqual(fails(run(simple.slice(0, 2).concat([['wire', undefined, 1]]))), ['steady']);
  }
  // Both ways of measuring a filter have to agree: one frequency at a time, and the wave that is drawn on the screen.
  const v = D.numbers(c, 'a1', 1), parts = c.known(v), l = c.level(v), s = new Sim(l, parts, {}).settle(), hear = tones(s, 'out', ...l.listen), m = c.measure(v, parts); assert.ok(Math.abs(hear[2] / 0.5 * 100 - m.left) < 0.1, `${hear[2] * 200} and ${m.left}`); assert.ok(hear[0] / 0.6 * 100 >= m.low - 2 && hear[1] / 0.5 * 100 <= m.high + 2);
});
test('the radio: one diode, four diodes and a second stage each fit some of the rounds', () => {
  const c = challenges.find(x => x.id === 'radio'), best = new Set(); for (const who of people) for (const nr of [1, 2, 3]) best.add(c.ways.find(w => w.is(c.known(D.numbers(c, who, nr))))?.id); assert.ok(best.size >= 3, [...best].join());
  // Turned diodes: the radio gets a voltage the wrong way round, and the app says so.
  const v = D.numbers(c, 'a1', 1), turned = c.known(v).map(p => p.t === 'diode' ? { ...p, flip: false } : p), j = D.judge(c, v, c.measure(v, turned), {}); assert.ok(!j.ok && /swapped/.test(j.lines[0].got), j.lines[0].got); assert.ok(c.measure(v, []).trouble);
});
test('judging: limits first, then how good it is, then the prediction, and hints cost', () => {
  const c = { limits: () => [{ id: 'a', name: 'A', want: '', ok: m => m.x >= 10, got: m => m.x }], best: { of: m => m.x, from: () => 10, top: () => 20 }, predict: { of: m => m.x } }, score = (x, o = {}) => D.judge(c, {}, { x }, o).score;
  const less = { ...c, best: { low: true, of: m => 40 - m.x, from: () => 30, top: () => 20 } }; assert.equal(D.judge(less, {}, { x: 15 }, {}).score, 0.75); assert.ok(D.judge(less, {}, { x: 21 }, {}).beaten && !D.judge(less, {}, { x: 20 }, {}).beaten && !D.judge(less, {}, { x: 12 }, {}).beaten);
  assert.equal(score(9, { said: 9 }), 0); assert.equal(score(10), 0.6); assert.equal(score(15), 0.75); assert.equal(score(20, { said: 20 }), 1); assert.ok(score(30, { said: 30 }) === 1 && D.judge(c, {}, { x: 30 }, {}).beaten); assert.equal(score(20, { said: 20, hints: 3 }), 0.76); assert.equal(score(10, { hints: 3 }), D.LEAST); assert.deepEqual([[10, 10], [12, 10], [15, 10], [30, 10], [0, 10]].map(x => D.closeness(...x)), [1, 0.7, 0.3, 0, 0]); assert.equal(D.judge(c, {}, { x: 20, trouble: 'burnt' }).ok, false);
});
test('rounds: handing in keeps the best result, the challenge comes back with new numbers, and two devices add up', () => {
  const s = blank(); assert.equal(D.guidance(s, 'dusk'), 'ask'); const r = D.designOf(s, 'dusk'); assert.equal(D.handed(r), undefined); assert.equal(D.backOn(r), null); r.said = 5; r.hints = 1; D.handIn(s, 'dusk', { score: 0.7, how: 0.3, way: 'x' }, day); D.handIn(s, 'dusk', { score: 0.6, how: 0.1, way: 'y' }, day + 1); assert.deepEqual([D.handed(r).score, r.runs.length, D.bestRun(r)], [0.7, 1, 0.7]); D.handIn(s, 'dusk', { score: 0.9, how: 0.9, way: 'z' }, day + 1); assert.equal(D.bestRun(r), 0.9); assert.equal(D.guidance(s, 'dusk'), 'ask', 'the round that is open must not count');
  assert.ok(!D.isBack(r, day + 20) && D.isBack(r, day + 21)); const next = D.again(s, 'dusk'); assert.deepEqual([next.nr, next.hints, next.said, next.runs.length, D.isBack(next, day + 99)], [2, 0, undefined, 1, false]); assert.equal(D.guidance(s, 'dusk'), 'look back'); assert.equal(D.guidance(s, 'radio', ['dusk', 'radio', 'voice']), 'look back', 'the same unit'); assert.equal(D.guidance(s, 'chip', ['chip']), 'ask', 'a new unit starts with every decision');
  const other = structuredClone(s); D.handIn(s, 'dusk', { score: 0.8 }, day + 30); other.designs.dusk.runs[0].score = 0.95; const m = merge(s, other, lessons, day + 40); assert.ok(isState(m)); assert.deepEqual(m.designs.dusk.runs.map(x => [x.nr, x.score]), [[1, 0.95], [2, 0.8]]); assert.deepEqual(merge(m, other, lessons, day + 40).designs, m.designs); assert.deepEqual(merge(other, s, lessons, day + 40).designs.dusk.runs, m.designs.dusk.runs); assert.equal(mergeDesign({ nr: 1, runs: [] }, { nr: 2, runs: [] }).nr, 2);
  assert.notDeepEqual(D.numbers(challenges[0], 'a', 1), D.numbers(challenges[0], 'b', 1));
});
test('help fades with every two problems solved, and comes back after two that were too hard', () => {
  const s = blank(), go = (...list) => list.map(x => H.solvedOne(s, 'branches', 0, day, x)); assert.deepEqual([0, 14, 15, 30, 49, 50, 70, 100].map(H.startAt), [0, 0, 1, 2, 2, 3, 4, 4]); assert.equal(H.helpOf(s, 'branches', 35, day), 2); assert.deepEqual(go('watched', 'right', 'right', 'right', 'wrong', 'right', 'right'), [1, 1, 2, 2, 2, 2, 3]); assert.deepEqual(go('wrong', 'wrong', 'right', 'right', 'right', 'right', 'right', 'right'), [3, 2, 2, 3, 3, 4, 4, 4]);
  assert.equal(H.helpOf(s, 'branches', 0, day + 14), 4); assert.equal(H.helpOf(s, 'branches', 0, day + 15), 3); const b = { l: 1, up: 0, down: 0, day: day + 3 }; assert.equal(H.mergeHelp(s.help.branches, b), b); assert.equal(H.mergeHelp(b, s.help.branches), b); assert.equal(H.HELP.length, 5);
});
test('problems have steps for every level of help, and hard ones for those who need none', () => {
  for (const l of lessons) { assert.ok(l.work?.length >= 2 && l.more.length >= 2, `${l.id} needs two worked problems and two sources`); assert.ok(hardOf(l).length >= 2, l.id); for (const w of l.work) for (let i = 0; i < 20; i++) { const p = w.make(Math.random); assert.ok(p.steps.length >= 2, `${l.id}: ${w.name} has only one step`); for (const x of p.steps) assert.ok(x.t && x.f && Number.isFinite(x.a) && x.a !== 0, `${l.id}: ${w.name}`); } }
});
test('problem sets: one problem for each lesson, each needs several steps and ideas, and every result agrees with a second way of calculating', () => {
  const close = (a, b, at) => assert.ok(Math.abs(a / b - 1) < 0.025, `${at}: ${a} instead of ${b}`), num = s => s.replace(/,(?=\d{3})/g, ''), check = {
    sag: q => { const [U, i, a, b] = q.match(/\d+(\.\d+)?/g).map(Number); const L = { id: 'x', cols: 4, rows: 3, fixed: [{ t: 'source', at: '0,0,v', v: U, ohm: i, n: 'S' }, { t: 'device', at: '1,0,v', v: a, n: 'A' }, { t: 'device', at: '2,0,v', v: b }], wires: ['0,0 2,0', '0,1 2,1'], tools: {} }; return new Sim(L).settle().V('A'); },
    box: q => { const [U, R, u, M] = q.match(/[\d.]+(?= [VΩ])/g).map(Number), s = R * (U / u - 1); return U * M / (M + s); },
    relay: q => { const [U, on, c, L, need] = q.match(/[\d.]+(?= (?:V|Ω|H|mA))/g).map(Number), I = U / (on + c) * 1000; return -Math.log(1 - need / I) * L / (on + c) * 1000; },
    clock: q => { const [C, R] = q.match(/[\d.]+(?= (?:nF|kΩ))/g).map(Number); return 1e6 / (2 * Math.log(2) * R * C); },
    stages: q => { const [a, b, c, d, top] = q.match(/[\d.]+(?= (?:kΩ|V))/g).map(Number); return top * 1000 * b / (a + b) * d / (c + d); },
    dial: q => { const [, f, L] = q.match(/to ([\d.]+) kHz.*? ([\d.]+) µH/).map(Number); return 1e18 / ((2 * Math.PI * f * 1e3) ** 2 * L); },
    noise: q => { const [U, F, R, C] = q.match(/[\d.]+(?= (?:mV|Hz|kΩ|nF))/g).map(Number), w = 2 * Math.PI * F * R * C * 1e-6; return U / Math.hypot(1, w); },
    gulp: q => { const [L, U, t, C] = q.match(/[\d.]+(?= (?:µH|V|µs|µF))/g).map(Number); return U * t / Math.sqrt(L * C); },
    knot: q => { const [U, a, W, b, c] = q.match(/[\d.]+(?= (?:V|kΩ))/g).map(Number), at = (E, R, S) => E * (S * c / (S + c)) / (R + S * c / (S + c)), V = at(U, a, b) + at(W, b, a); return V * V / c; },
    steps: q => { const [U] = q.match(/[\d.]+(?= V)/g).map(Number), [, a, b, c] = q.match(/through (\d+), (\d+) and (\d+)/).map(Number), L = Number(q.match(/device of (\d+)/)[1]), k = Number(q.match(/number (\d)/)[1]), f = [[a, k >> 2 & 1], [b, k >> 1 & 1], [c, k & 1]].map(([R, on], i) => [{ t: 'source', at: `${i},1,v`, v: on * U, n: 'S' + i }, { t: 'device', at: `${i},0,v`, v: R * 1000 }]).flat(); return new Sim({ id: 'x', cols: 5, rows: 3, fixed: [...f, { t: 'device', at: '3,0,v', v: L * 1000, n: 'out' }], wires: ['0,0 3,0', '0,2 3,2 3,1'], tools: {}, ground: [0, 2] }).settle().V('out'); },
    across: q => { const [U, a, b, c, d, m] = q.match(/[\d.]+(?= (?:V|kΩ))/g).map(Number), dev = (at, v, n) => ({ t: 'device', at, v: v * 1000, n }); return new Sim({ id: 'x', cols: 4, rows: 3, fixed: [{ t: 'source', at: '0,0,v', v: U, n: 'S' }, dev('1,0,v', a), dev('1,1,v', b), dev('2,0,v', c), dev('2,1,v', d), dev('1,1,h', m, 'M')], wires: ['0,0 2,0', '0,1 0,2 2,2'], tools: {} }).settle().I('M') * 1000; },
    calmer: q => { const [L, C, s] = q.match(/[\d.]+(?= (?:nH|pF|Ω))/g).map(Number); return 2 * L * 1e-9 / Math.sqrt(L * 1e-9 * C * 1e-12) - s; },
    share: q => { const [R, C, f, U] = q.match(/[\d.]+(?= (?:Ω|µF|Hz|V))/g).map(Number), s = new Sim({ id: 'x', cols: 3, rows: 2, fixed: [{ t: 'source', at: '0,0,v', v: 1, ohm: 1e-4, n: 'S' }, { t: 'capacitor', at: '0,0,h', v: C * 1e-6 }, { t: 'speaker', at: '1,0,v', v: R, n: 'out' }], wires: ['0,1 1,1'], tools: {} }), o = s.rec('out'); return U * response(s.c, s.rec('S').el, f, o.a, o.b); },
    throttle: q => { const [C, V, f, l, th, air] = q.match(/[\d.]+(?= (?:nF|V|GHz|W|°C))/g).map(Number); return air + th * (l + f * 1e9 * C * 1e-9 * V ** 2); },
    peek: q => { const [U, i, a, b] = q.match(/[\d.]+(?= (?:V|kΩ))/g).map(Number), seen = U / (i + a + b) * (a + b); return (1 - seen / U) * 100; },
    heat: q => { const [, U] = q.match(/gets ([\d.]+) V/).map(Number); return 100 * U / (U + 1.4); },
    // Matter
    crawl: q => { const [, A, I] = q.match(/wire of ([\d.]+) mm² carries (\d+) A/).map(Number); return I / (8.5e28 * 1.602e-19 * A * 1e-6) * 86400; },
    glow: q => { const [nm, U, i] = q.match(/[\d.]+(?= (?:nm|V|mA))/g).map(Number), v = U - 1239.84 / nm, R = [100, 150, 220, 330, 470, 680, 1000, 1500].filter(x => v / x * 1000 <= i)[0]; return v * v / R * 1000; },
    panel: q => { const [nm] = q.match(/[\d.]+(?= nm)/g).map(Number), [, k] = q.match(/(\d+)% of these/).map(Number); return k * 0.6 * nm / 1239.84; },
    lucky: q => { const [, a, b, c, N] = q.match(/block of (\d+) × (\d+) × (\d+) nm.*one in (\d+)/).map(Number), m = a * b * c * 50 / N, p = 1 / N, n = a * b * c * 50; return 100 * Math.sqrt(n * p * (1 - p)) / m; },
    guard: q => { const [Q, I, v, R] = q.match(/\d[\d.]*(?= (?:Ah|A|V|Ω))/g).map(Number); return Q * v - Q * I * R; },
    // Switches
    sum: q => { const [, n] = q.match(/adder has (\d+)/).map(Number), [C, V, f] = q.match(/[\d.]+(?= (?:fF|V|GHz))/g).map(Number); return n * 7 * C * 1e-15 * V * V * f * 1e9 * 1e6; },
    screen: q => { const [, w, h] = q.match(/(\d+) × (\d+) dots/).map(Number), [, F] = q.match(/shows (\d+)/).map(Number), [, n, d] = q.match(/has (\d+) gates in its longest chain, (\d+) ps/).map(Number); return Math.ceil(w * h * 24 * F * n * d * 1e-12); },
    same: q => { const [, n] = q.match(/with (\d+) bits/).map(Number), [x, a] = q.match(/\d+(?= ps)/g).map(Number), [, room] = q.match(/room for (\d+)/).map(Number); let left = n, gates = 0, t = x; while (left > 1) { gates += left / 2; left /= 2; t += a; } return Math.floor(room / (10 * n + 6 * gates)) * 1000 / t; },
    wall: q => { const [, n] = q.match(/with (\d+) bits/).map(Number), [, M] = q.match(/uses (\d+) million/).map(Number), [, f] = q.match(/multiplies (\d+) billion/).map(Number); let T = 0; for (let i = 0; i < n; i++) T += n * 6 + (i ? n * 28 : 0); return Math.floor(M * 1e6 / T) * f / 1000; },
    // The machine
    die: q => { const [, a, M] = q.match(/has (\d+) mm² of logic and gets (\d+) MB/).map(Number), [, D] = q.match(/are ([\d.]+) flaws/).map(Number), x = (a + M * 8e6 * 0.021 * 1.4 / 1e6) * D / 100; let s = 1, term = 1; for (let i = 1; i < 40; i++) { term *= -x / i; s += term; } return s * 100; },
    stall: q => { const [, f] = q.match(/at (\d+) GHz/).map(Number), [, w, M] = q.match(/(\d+)% of these reads miss all caches and take (\d+) ns/).map(Number), [, N] = q.match(/do (\d+) billion/).map(Number); return N / 4 / f + N * 0.3 * w / 100 * M; },
    fetch: q => { const [, p] = q.match(/pJ\. (\d+)%/).map(Number); return 460 / (640 - 6.35 * p + 4.6); },
    crew: q => { const [V, W] = q.match(/[\d.]+(?= V)/g).map(Number), [, n] = q.match(/take (\d+) cores/).map(Number), [, p] = q.match(/(\d+)% of the job/).map(Number); return 1 / (2 * (100 - p) + 2 * p / n) * 100 / (n * W * W / V / V / 2); },
    // Gates in depth
    lowest: q => { const [, a, b, c, e] = q.match(/VOL = ([\d.]+) V, VIL = ([\d.]+) V, VIH = ([\d.]+) V and VOH = ([\d.]+) V/).map(Number), [, u] = q.match(/stays at ([\d.]+) V/).map(Number); let V = 1; while (Math.min(V * b - V * a, V * e - V * c) >= u) V -= 1e-4; return (1 - V * V) * 100; },
    // The longest rows from the truth table: a row of NMOS is a smallest set of ones that pulls the output down, a row of PMOS a smallest set of zeros that lets it up.
    inrow: q => { const [, rule] = q.match(/output 0 when (.*?) is true/), [, R] = q.match(/has (\d+) kΩ/).map(Number), [, k, c] = q.match(/hang (\d+) gates with ([\d.]+) fF/).map(Number), L = [...new Set(rule.match(/[A-E]/g))], f = m => rule.split(' + ').some(t => t.split('·').every(x => m >> L.indexOf(x) & 1)), all = 2 ** L.length - 1, bits = m => m.toString(2).replace(/0/g, '').length, sets = on => Array.from({ length: all + 1 }, (_, m) => m).filter(m => on(m) && L.every((_, i) => !(m >> i & 1) || !on(m & ~(1 << i)))).map(bits); return 0.69 * k * c * Math.max(R * Math.max(...sets(f)), 2 * R * Math.max(...sets(m => !f(all & ~m)))); },
    journey: q => { const [, n, g] = q.match(/has (\d+) columns, and the carry needs (\d+) ps/).map(Number), [, L] = q.match(/wire of (\d+) mm/).map(Number), [, w] = q.match(/millimetre takes (\d+) ps/).map(Number), [, rep] = q.match(/repeater with (\d+) ps/).map(Number), [, f] = q.match(/at (\d) GHz/).map(Number); let t = 0, ticks = 0; for (let i = 0; i < n; i++) t += g; for (let i = 1; i <= L; i++) t += w + (i < L ? rep : 0); while (ticks * 1000 / f < t - 1e-9) ticks++; return ticks; },
    groups: q => { const [, m] = q.match(/with (\d) inputs/).map(Number), [, ones] = q.match(/is 1 in (\d+) cases/).map(Number), n = s => s === 'one' ? 1 : Number(s), [, a, b] = q.match(/map, (\w+) groups? of four and (\w+) groups? of two/), nand = k => 2 * k, gates = l => l.reduce((s, k) => s + nand(k), nand(l.length)); return 100 - 100 * gates([...Array(n(a)).fill(m - 2), ...Array(n(b)).fill(m - 1)]) / gates(Array(ones).fill(m)); },
    twice: q => { const [, G] = q.match(/has (\d+) GB/).map(Number), [, per] = q.match(/gigabyte, (\d+) bits/).map(Number), [, days] = q.match(/Every (\d+) days/).map(Number), words = G * 1e9 / 8, N = G * per * days; let pairs = 0; for (let i = 0; i < N; i++) pairs += i / words; return days / 365 / pairs; },
    // Programs
    till: q => Number(walk([...q.matchAll(/\[\[(.*?)\]\]/g)].slice(0, 5).map(m => m[1]).join('\n') + '\nprint(sum)').out[0]),
    fares: q => { const [, n] = q.match(/to (\d+), both/).map(Number), [, k, a, b] = q.match(/divided by (\d+), it adds (\d+) .*?adds (\d+)/).map(Number); let c = 0; for (let i = 1; i <= n; i++) c += i % k ? b : a; return c; },
    stairs: q => { const [, n] = q.match(/up to (\d+)/).map(Number), [t, p] = q.match(/\d+(?= ms)/g).map(Number); let ms = 0; for (let i = 1; i <= n; i++) { for (let j = 0; j < i; j++) ms += t; ms += p; } return ms / 1000; },
    nested: q => { const [, a, b, c, t] = q.match(/prints (\d+) lines.*?row (\d+) times.*?block (\d+) times.*?takes (\d+) ms/).map(Number); let n = 0; const row = () => { n += a; }, block = () => { n++; for (let i = 0; i < b; i++) row(); }; for (let i = 0; i < c; i++) block(); return (n + 2) * t; },
    above: q => { const L = JSON.parse(q.match(/\[\[(\[.*?\])\]\]/)[1]), [, k] = q.match(/sum times (\d+)/).map(Number), m = L.reduce((a, x) => a + x, 0) / L.length; let s = 0; for (const x of L) if (x > m) s += x; return s * k; },
    pairs: q => { const [, n] = q.match(/has (\d+) balls/).map(Number), [, k] = q.match(/takes (\d+) steps/).map(Number), [, c] = q.match(/about (\d) times/).map(Number); let s = 0; for (let i = 0; i < c * n; i++) s += c * n - 1 - i; return s * k / 1e6; },
    engine: q => { const [, e, N] = q.match(/\[\[(.*?)\]\] (\d+) million/), [, k] = q.match(/needs (\d+) ns/).map(Number), [, T] = q.match(/needs ([\d.]+) s /).map(Number); return e.match(/[a-z+*-]/g).length * k * N / 1000 / (T + 2 * N / 1000); },
    table: q => { const [, at] = q.match(/address (\d+)/).map(Number), [, w, s] = q.match(/has (\d+) entries of (\d) bytes/).map(Number), [, y, x] = q.match(/row (\d+), column (\d+)/).map(Number); let a = at; for (let i = 0; i < y; i++) for (let j = 0; j < w; j++) a += s; for (let j = 0; j < x; j++) a += s; return a; },
    twins: q => { const [, n] = q.match(/has (\d+) entries/).map(Number); return n / 2 / Math.log2(n); },
    // Systems
    queue: q => { const [, n] = q.match(/has (\d+) cores/).map(Number), [c, w] = q.match(/\d+(?= ms)/g).map(Number); return n * 1000 / c * w / 1000; },
    order: q => { const [, S] = q.match(/send (\d+) GB/).map(Number), [, v] = q.match(/of (\d+) Mbit/).map(Number), [, k] = q.match(/saves (\d+)%/).map(Number); return S * 1e9 * 8 * k / 100 / (v * 1e6) / 60; },
    trips: q => { const [, n] = q.match(/shows (\d+) posts/).map(Number), [t, w] = q.match(/[\d.]+(?= ms)/g).map(Number); let a = 0; for (let i = 0; i <= n; i++) a += t + w; return a / (a - (n - 1) * t); },
    thief: q => { const [, U] = q.match(/of (\d+) users/).map(Number), [, h] = q.match(/core (\d+) ms/).map(Number), [, k] = q.match(/has (\d+) cores/).map(Number), [, L] = q.match(/the (\d+) most/).map(Number); return U * L * h / k / 3.6e6; },
    // Learning machines
    gap: q => { const [, a, b] = q.match(/y = (\d+)x \+ (\d+)/).map(Number), p = [...q.matchAll(/\(([−\d]+), ([−\d]+)\)/g)].map(m => [1, 2].map(i => Number(m[i].replace('−', '-')))), L = l => l.reduce((s, [x, y]) => s + (y - a * x - b) ** 2, 0) / l.length; assert.equal(p.length, 5); return L(p.slice(3)) / L(p.slice(0, 3)); },
    forward: q => { const [, x, y] = q.match(/x = (\d) and y = (\d)/).map(Number), run = e => Function('x', 'y', `return Math.max(0, ${e.replace(/(\d)([xy])/g, '$1*$2').replace(/−/g, '-')})`)(x, y), [, a, b] = q.match(/neuron gives (.*?), the second one (.*?)\. Both/), [, v] = q.match(/takes (\d) times/).map(Number), T = Number(q.match(/would be (\d+)/)[1]); return (v * run(a) - run(b) - T) ** 2; },
    bill: q => { const [, P] = q.match(/with (\d+) billion/).map(Number), [, T] = q.match(/from (\d+) trillion/).map(Number), [, d] = q.match(/for (\d) dollars/).map(Number); return P * 1e9 * T * 1e12 * 6 / 400e12 / 3600 * d / 1000; },
    round: q => { const [, a, b, x, T] = q.match(/a = (\d), b = (\d) and x = (\d), and the right answer would be (\d+)/).map(Number), L = (a, b) => (b * a * x - T) ** 2, e = 1e-6, sa = (L(a + e, b) - L(a - e, b)) / 2 / e, sb = (L(a, b + e) - L(a, b - e)) / 2 / e; return L(a - 0.01 * sa, b - 0.01 * sb); },
    spam: q => { const [, w] = q.match(/is ([\d.]+) for each/).map(Number), [, x] = q.match(/comes with (\d)/).map(Number), [, k] = q.match(/rate is (\d\.\d)/).map(Number), t = /it is spam/.test(q) ? 0 : 1, L = v => -Math.log(softmax([v * x, 0])[t]), e = 1e-6, W = w - k * (L(w + e) - L(w - e)) / 2 / e; return softmax([W * x, 0])[0] * 100; },
    shared: q => { const m = q.match(/calculates (.*?), the second (.*?), the third (.*?)\. Everything.*?The result is (.*?)\. Right would be (\d+)/).slice(1), f = m.slice(0, 3).map(e => Function('w', `return Math.max(0, ${e.replace(/×/g, '*').replace(/−/g, '-')})`)), end = Function('first', 'second', 'third', `return ${m[3].replace(/×/g, '*')}`), L = w => (end(...f.map(g => g(w))) - m[4]) ** 2, w = Number(q.match(/w = (\d)/)[1]), e = 1e-6; return (L(w + e) - L(w - e)) / 2 / e; },
    // Language
    near: q => { const [, at] = q.match(/at place (\d+)/).map(Number), [, a, b] = q.match(/places (\d+) and (\d+)/).map(Number), [, s] = q.match(/by (\d+)°/).map(Number), [, k] = q.match(/is (\d) times/).map(Number), arrow = p => [Math.cos(p * s * Math.PI / 180), Math.sin(p * s * Math.PI / 180)], fit = (p, o) => k * arrow(p).reduce((t, x, i) => t + x * arrow(o)[i], 0); return softmax([fit(at, a), fit(at, b)])[0] * 100; },
    shelf: q => { const [, L] = q.match(/with (\d+) blocks/).map(Number), [, d] = q.match(/lists of (\d+)/).map(Number), [, V] = q.match(/has (\d+) thousand rows/).map(Number), [, T] = q.match(/about (\d+) thousand tokens/).map(Number); let n = V * 1000 * d; for (let i = 0; i < L; i++) n += 4 * d * d + 2 * d * 4 * d; return n * 20 / (T * 1000) / 1000; },
    squeeze: q => { const [, N] = q.match(/has (\d+) million letters/).map(Number), [, L] = q.match(/loss of ([\d.]+)/).map(Number), [, P] = q.match(/too: (\d+) million/).map(Number); return N * 1e6 * 8 / (N * 1e6 * L + P * 1e6 * 32); },
    closer: q => { const [Q, A, B] = [...q.matchAll(/\(([\d, ]+)\)/g)].map(m => m[1].split(', ').map(Number)), cos = v => v.reduce((s, x, i) => s + x * Q[i], 0) / Math.hypot(...v) / Math.hypot(...Q); return Math.max(cos(A), cos(B)); },
    million: q => { const [, N, d] = q.match(/has (\d+) million texts, each one a list of (\d+)/).map(Number), [, v] = q.match(/at (\d+) GB/).map(Number), [, g] = q.match(/into (\d+) groups/).map(Number), [, k] = q.match(/the (\d+) closest/).map(Number); return (N * 1e6 / g * k + g) * d * 4 / (v * 1e9) * 1000; },
    glance: q => { const [Q, K, L] = [...q.matchAll(/\(([\d, ]+)\)/g)].map(m => m[1].split(', ').map(Number)), [, a] = q.match(/the value (\d+)/).map(Number), [, b] = q.match(/it offers (\d+)\./).map(Number), s = v => v.reduce((t, x, i) => t + x * Q[i], 0) / Math.sqrt(v.length), [m, c] = softmax([s(K), s(L)]); return m * a + c * b; },
    root: q => { const [, d] = q.match(/with (\d+) numbers/).map(Number), [, k] = q.match(/lies ([\d.]+) times/).map(Number); return softmax([k, 0])[1] / softmax([k * Math.sqrt(d), 0])[1]; },
    greedy: q => { const [, D, T] = q.match(/higher by ([\d.]+), and the temperature is (\d(?:\.\d)?)/).map(Number), [p, z] = q.match(/\d+(?=%)/g).map(Number), [a, b] = softmax([D / T, 0]); return b * z / (a * p); },
    chat: q => { const [, a, b] = q.match(/has (\d+) tokens and each answer (\d+)/).map(Number), [, n] = q.match(/during (\d+)/).map(Number); let all = 0, talk = 0; for (let i = 0; i < n; i++) { talk += a; all += talk; talk += b; } return all / (n * a); },
    // AI in real life
    manual: q => { const [, P] = q.match(/of (\d+) pages/).map(Number), [, c] = q.match(/costs (\d+) dollars/).map(Number), [, k] = q.match(/the (\d+) pieces/).map(Number), [, n] = q.match(/With (\d+) questions/).map(Number); return (P * 400 / 0.75 - k * 500) * n * c / 1e6; },
    sure: q => { const [a, b] = q.match(/\d+(?=%)/g).map(Number), [, s] = q.match(/takes (\d+) seconds/).map(Number); return 4 * (100 / (b - a)) ** 2 * s / 3600; },
    slower: q => { const [, B] = q.match(/has (\d+) billion/).map(Number), [, k] = q.match(/keeps ([\d.]+) MB/).map(Number), [, v] = q.match(/delivers (\d+)/).map(Number), [, N] = q.match(/already has (\d+)/).map(Number), [, m] = q.match(/answer of (\d+)/).map(Number); return m * (B * 0.5e9 + N * k * 1e6) / (v * 1e9); },
    home: q => { const [, v] = q.match(/writes (\d+) tokens/).map(Number), [, W] = q.match(/takes (\d+) W/).map(Number), [, e] = q.match(/hour costs ([\d.]+)/).map(Number), [, c] = q.match(/model costs (\d+)/).map(Number), [, G] = q.match(/card costs (\d+)/).map(Number); return G / (c - W / v / 3.6e6 * 1e6 * e); },
  };
  assert.deepEqual(Object.keys(problems), units.map(u => u.id), 'a unit has no problem set'); assert.equal(new Set(Object.values(problems).flat().map(w => w.id)).size, Object.values(problems).flat().length);
  for (const [u, list] of Object.entries(problems)) {
    const { ids } = unitById[u]; assert.ok(ids.every(x => list.filter(w => w.from === x).length >= (ids.length < 4 ? 2 : 1)), `${u}: a lesson has too few problems`); assert.equal(new Set(list.map(w => w.id)).size, list.length);
    for (const w of list) { assert.ok(w.uses.length >= 2 && w.uses.includes(w.from) && w.uses.every(x => byId[x]) && w.d >= 1200 && w.d <= 1800, w.id); assert.ok(check[w.id], `${w.id} has no second way`); const seen = new Set(), ends = new Set(); for (let i = 0; i < 60; i++) { const p = w.make(Math.random), end = p.steps.at(-1); seen.add(p.q); ends.add(end.a.toPrecision(3)); assert.ok(p.steps.length >= 4 && p.steps.every(s => s.t && s.f && s.a > 0 && Number.isFinite(s.a)), w.id); assert.ok(!/undefined|NaN/.test(p.q + p.steps.map(s => s.t + s.f).join()), p.q); close(end.a, check[w.id](num(p.q)), `${w.id}: ${p.q}`); } assert.ok(seen.size >= 12, `${w.id}: only ${seen.size} different ones`); assert.ok(ends.size >= 4, `${w.id}: only ${ends.size} different results`); }
  }
});
test('parts with three legs need their whole place', () => {
  const level = challenges.find(x => x.id === 'dusk').level(), on = (t, at, placed = []) => fits(level, placed, { t, at }); assert.ok(on('nmos', '3,1,v') && on('comp', '2,1,v') && !on('comp', '5,1,v') && !on('comp', '6,1,v') && !on('nmos', '0,0,v')); assert.ok(!on('nmos', '3,1,v', [{ t: 'led', at: '2,1,v' }]) && !on('led', '3,1,v', [{ t: 'comp', at: '2,1,v' }])); for (const e of free(level)) assert.ok(on('led', e)); assert.equal(covers({ t: 'comp', at: '2,1,v' }).length, 3);
});
