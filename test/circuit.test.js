// The circuit simulator against formulas, every level of the circuit board, and the numbers of the worked examples.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Circuit, diode } from '../app/core/circuit.js';
import { LEVELS, PARTS, Sim, test as check, free, covers, ends, show, ldrOhm } from '../app/core/board.js';
import { lessons } from '../app/content/index.js';
import { rng } from '../app/core/drills.js';
import { close, say } from '../app/keypad.js';
import * as P from '../app/core/physics.js';
const near = (a, b, t, what) => assert.ok(Math.abs(a - b) <= t * Math.abs(b) + 1e-9, `${what}: ${a} instead of ${b}`), bat = (e, a = 1) => ({ k: 'V', a, b: 0, e, r: 0.01 }), R = (a, b, r) => ({ k: 'R', a, b, r });
test('resistors, diodes and transistors agree with the formulas', () => {
  near(new Circuit(3, [bat(9), R(1, 2, 2000), R(2, 0, 1000)]).settle().v[2], 3, 1e-4, 'divider');
  let c = new Circuit(3, [bat(5), R(1, 2, 200), { k: 'D', a: 2, b: 0, ...diode(2, 0.015, 0.052) }]).settle(); near(c.parts[2].i, 0.015, 1e-3, 'LED');
  c = new Circuit(4, [bat(9), bat(3, 2), R(1, 3, 1000), { k: 'M', d: 3, g: 2, s: 0, vt: 2, kp: 0.004 }]).settle(); near(c.parts[3].i, 0.00214, 0.01, 'transistor');
  for (const e of [9, -9]) { const d = (a, b) => ({ k: 'D', a, b, ...diode(0.7, 0.1, 0.045) }); near(new Circuit(4, [{ k: 'V', a: 1, b: 2, e, r: 0.05 }, d(1, 3), d(2, 3), d(0, 1), d(0, 2), R(3, 0, 100)]).settle().v[3], 7.62, 0.01, 'bridge'); }
});
test('capacitors and coils take the time they should', () => {
  let c = new Circuit(3, [bat(9), R(1, 2, 1e4), { k: 'C', a: 2, b: 0, c: 1e-4 }]); for (let i = 0; i < 1000; i++) c.step(0.001); near(c.v[2], 9 * (1 - Math.exp(-1)), 2e-3, 'charging');
  for (const smooth of [false, true]) { c = new Circuit(2, [{ k: 'C', a: 1, b: 0, c: 1e-6, u: 1 }, { k: 'L', a: 1, b: 0, l: 1e-3, r: 0.001 }]); c.smooth = smooth; let last = 1; const cross = []; for (let i = 0; i < 40000; i++) { c.step(1e-8); if (last > 0 && c.v[1] <= 0) cross.push(c.t); last = c.v[1]; } near(1 / (cross[1] - cross[0]), 1 / (2 * Math.PI * Math.sqrt(1e-9)), 1e-3, 'swinging'); }
});
test('amplifiers with feedback are exact, and a comparator holds its decision', () => {
  for (const [e, gain, want] of [[0.3, 2e4, 3], [-0.3, 1e5, -3], [0, 1e5, 0], [-2, 1e5, -9], [0.89, 1e6, 8.9]]) near(new Circuit(5, [bat(e), { k: 'O', p: 1, n: 2, o: 3, gain, lo: -9, hi: 9 }, R(3, 2, 9000), R(2, 0, 1000)]).settle().v[3], want, 0.004, `amplifier ${e}`);
  const parts = [bat(0), { k: 'K', p: 2, n: 4, o: 3, lo: 0, hi: 9 }, R(1, 2, 1e4), R(3, 2, 5e4), bat(4.5, 4)], c = new Circuit(5, parts), at = (from, to, high) => { for (let e = from; from < to ? e <= to : e >= to; e += from < to ? 0.01 : -0.01) { parts[0].e = e; c.settle(); if (parts[1].high === high) return e; } }; near(at(0, 9, true), 5.4, 0.01, 'on'); near(at(9, 0, false), 3.6, 0.01, 'off');
});
test('every level of the board can be won, not by an empty board, and its solution fits onto it', () => {
  for (const [id, l] of Object.entries(LEVELS)) {
    const open = new Set(free(l)), used = {}; for (const p of l.sol) { assert.ok(open.has(p.at), `${id}: ${p.at} is not free`); open.delete(p.at); used[p.t] = (used[p.t] || 0) + 1; const v = l.values?.[p.t] || PARTS[p.t].values; if (v) assert.ok(v.includes(p.v), `${id}: ${p.v} is not on offer`); }
    for (const [t, n] of Object.entries(used)) assert.ok(n <= (l.tools[t] || 0), `${id}: too many of ${t}`); for (const p of l.fixed) for (const e of covers(p)) for (const [x, y] of ends(e)) assert.ok(x < l.cols && y < l.rows, `${id}: ${p.t} is outside`);
    const r = check(l, l.sol, l.knob); assert.ok(r.ok, `${id}: ${r.lines.map(x => x.got).join(' | ')}`); assert.ok(r.clean, id + ' has a better solution'); assert.ok(!check(l, [], {}).ok, id + ' is won by an empty board'); assert.ok(l.goal && l.hint && l.win && l.name, id);
    // What is already on the board must not sit on a wire.
    const seen = new Set(); for (const e of [...l.wires.flatMap(w => w.split(' ').length > 1 ? [w] : []), ...l.fixed.flatMap(covers)]) { assert.ok(!seen.has(e), `${id}: ${e} twice`); seen.add(e); }
  }
});
test('the board notices short circuits and burnt parts, and typical mistakes do not win', () => {
  const wires = path => path.map(at => ({ t: 'wire', at }));
  assert.match(check(LEVELS.side, wires(['2,0,v', '2,1,v', '2,2,v'])).lines[0].got, /both lamps/i); const s = new Sim(LEVELS.side, wires(['2,0,v', '2,1,v', '2,2,v'])).settle(); assert.match(s.trouble(), /Short circuit/);
  assert.match(check(LEVELS.duskled, [{ t: 'wire', at: '3,0,v' }, { t: 'led', at: '3,1,v' }, { t: 'wire', at: '3,2,v' }]).lines[0].got, /burns out/);
  const swap = (id, k, change) => check(LEVELS[id], LEVELS[id].sol.map((p, i) => i === k ? { ...p, ...change } : p), LEVELS[id].knob).ok; for (const [id, k, change] of [['oneway', 0, { flip: true }], ['bridge', 1, { flip: false }], ['tau', 0, { v: 50000 }], ['glow', 1, { v: 1e-4 }], ['spark', 1, { flip: false }], ['load', 0, { v: 2000 }], ['cloud', 0, { v: 50 }], ['low', 1, { v: 1e-8 }], ['exact', 1, { v: 10000 }], ['duskflicker', 1, { v: 10000 }], ['duskflicker', 1, { v: 100000 }], ['dusksense', 0, { v: 2000 }]]) assert.ok(!swap(id, k, change), `${id} is won with a mistake`);
});
test('units and the light sensor', () => { assert.equal(show(4700, 'Ω'), '4.7 kΩ'); assert.equal(show(0.015, 'A'), '15 mA'); assert.equal(show(1e-4, 'F'), '100 µF'); assert.equal(show(0.001, 'F'), '1 mF'); assert.equal(show(6.4e-10, 'F'), '640 pF'); assert.equal(show(0, 'V'), '0 V'); assert.equal(show(-6, 'V'), '-6 V'); assert.ok(ldrOhm(10) === 14e3 && ldrOhm(0) === 1e6 && Math.abs(ldrOhm(100) - 2793) < 5); });
test('worked examples: every step has a number that can be typed, and rounding between the steps does no harm', () => {
  for (const l of lessons) for (const w of l.work || []) { assert.ok(w.name && w.d >= 700 && w.d <= 1800, l.id); const seen = new Set(); for (let seed = 1; seed <= 200; seed++) {
    const p = w.make(rng(seed)), at = `${l.id}, ${w.name}: ${p.q}`; assert.ok(p.q.length > 20 && p.steps.length >= 2 && p.steps.length <= 5, at); seen.add(p.q);
    for (const s of p.steps) { assert.ok(s.t && s.f && Number.isFinite(s.a) && Math.abs(s.a) >= 0.001 && Math.abs(s.a) < 1e9, `${at} | ${s.t} ${s.a}`); assert.doesNotMatch(s.t + s.f + (s.unit || ''), /undefined|NaN|Infinity|\d\.\d{7,}/, at); assert.ok(close(parseFloat(say(s.a).replace(/,/g, '').replace('−', '-')), s.a, s.tol), at); }
  } assert.ok(seen.size >= 6, `${l.id}, ${w.name}: only ${seen.size} different ones`); }
});
test('the gap: which light lifts electrons, and how much heat a crystal stands', () => {
  near(P.photon(620), 2, 0.001, 'red'); assert.equal(Math.round(P.limitOf(1.12)), 1107); near(P.freed(1.12, 27), 1e10, 0.2, 'silicon at room temperature');
  const at = t => P.HOT.map(c => P.verdict(c.gap, t)).join(); assert.equal(at(27), 'fine,fine,fine,fine,dead'); assert.equal(at(500), 'wild,wild,wild,fine,dead'); assert.equal(P.verdict(1.12, 150), 'fine'); assert.equal(P.verdict(1.12, 300), 'wild');
  assert.deepEqual([0, 5, 999, 1e10, 2.4e16, 9.7e13].map(P.power10), ['none', '5', '999', '10¹⁰', '2 × 10¹⁶', '10¹⁴']); for (let nm = 200; nm <= 2000; nm += 10) { assert.match(P.colorOf(nm), /^#[0-9a-f]{6}$/); assert.ok(P.kindOf(nm)); }
});
test('the motor turns only if the current turns around in time, and backwards it obeys energy', () => {
  const still = new P.Motor(); still.step(20); assert.ok(still.turns < 1); const m = new P.Motor(); while (m.turns < 4 && m.t < 30) { m.step(0.016); if (m.late) m.flip(); } assert.ok(m.turns >= 4 && m.flips <= 11 && m.t < 15, `${m.turns} turns, ${m.flips} flips, ${m.t} s`);
  assert.equal(P.motorSpeed(90), 1); for (const c of [0, 20, 45, 135, 180]) assert.ok(P.motorSpeed(c) < 0.1, String(c)); assert.ok(P.motorSpeed(70) < 0.965 && P.motorSpeed(85) >= 0.965);
  const g = P.generator(2, 300); near(g.volts, 6, 1e-9, 'volts'); near(g.force * 0.1 * 2 * Math.PI * 2, g.watts, 1e-9, 'force and power'); assert.ok(P.generator(0.9, 670).force > 10 && g.force <= 5);
});
test('one volt: there is a smallest coil and a best strength of the control, and both ends fail', () => {
  const good = P.COILS.flatMap(L => P.SPEEDS.filter(f => { const b = P.buck(L, f); return b.ripple <= 0.01 && b.efficiency >= 0.88; }).map(() => L)); assert.equal(Math.min(...good), 0.47); assert.ok(good.length < P.COILS.length * P.SPEEDS.length / 3);
  const r = P.GAINS.map(P.respond), ok = r.map(x => x.ok); assert.ok(ok.some(x => x) && !ok[0] && !ok.at(-1)); assert.ok(r[0].lo < 0.94 && r[0].wobble < 0.005 && r.at(-1).wobble > 0.05); assert.equal(ok.lastIndexOf(true) - ok.indexOf(true) + 1, ok.filter(x => x).length);
});
