import test from 'node:test';
import assert from 'node:assert/strict';
import { newCard, gradeCard, dueCards, dayNumber } from '../app/core/review.js';
import { LEVELS, checkLevel, cost } from '../app/core/logic.js';
import { CPU_MISSIONS, checkCpu, compile, cacheRun, chipPower } from '../app/core/machine.js';
import { Net, makePoints, bestPair, merge, trainNgram, nextChars, softmax, fit, MODELS } from '../app/core/ai.js';
import { missions, runMission } from '../app/core/missions.js';

test('reviews spread out after success and restart after forgetting', () => {
  let c = newCard(100); assert.equal(c.due, 101);
  c = gradeCard(c, 'good', 101); assert.equal(c.due, 104);
  c = gradeCard(c, 'good', 104); assert.equal(c.due, 111);
  assert.equal(gradeCard(c, 'hard', 111).due, 118);
  c = gradeCard(c, 'forgot', 111); assert.equal(c.due, 111);
  assert.deepEqual(dueCards({ a: c, b: newCard(111) }, 111), ['a']);
  c = gradeCard(c, 'good', 111); assert.equal(c.due, 112);
  for (let i = 0; i < 20; i++) c = gradeCard(c, 'good', c.due);
  assert.ok(Number.isInteger(c.due)); assert.ok(Number.isInteger(gradeCard(c, 'hard', c.due).due));
  assert.equal(dayNumber(new Date(2026, 0, 2, 0, 5)) - dayNumber(new Date(2026, 0, 1, 23, 55)), 1);
});
const g = (list, wires) => ({ gates: list.map((type, i) => ({ id: 'g' + (i + 1), type })), wires });
const N = 'NAND', best = {
  not: g([N], { 'g1.0': 'in.0', 'g1.1': 'in.0', 'out.0': 'g1' }),
  and: g([N, N], { 'g1.0': 'in.0', 'g1.1': 'in.1', 'g2.0': 'g1', 'g2.1': 'g1', 'out.0': 'g2' }),
  or: g([N, N, N], { 'g1.0': 'in.0', 'g1.1': 'in.0', 'g2.0': 'in.1', 'g2.1': 'in.1', 'g3.0': 'g1', 'g3.1': 'g2', 'out.0': 'g3' }),
  xor: g([N, N, N, N], { 'g1.0': 'in.0', 'g1.1': 'in.1', 'g2.0': 'in.0', 'g2.1': 'g1', 'g3.0': 'in.1', 'g3.1': 'g1', 'g4.0': 'g2', 'g4.1': 'g3', 'out.0': 'g4' }),
  half: g([N, N, N, N, N], { 'g1.0': 'in.0', 'g1.1': 'in.1', 'g2.0': 'in.0', 'g2.1': 'g1', 'g3.0': 'in.1', 'g3.1': 'g1', 'g4.0': 'g2', 'g4.1': 'g3', 'g5.0': 'g1', 'g5.1': 'g1', 'out.0': 'g4', 'out.1': 'g5' }),
  full: g([N, N, N, N, N, N, N, N, N], { 'g1.0': 'in.0', 'g1.1': 'in.1', 'g2.0': 'in.0', 'g2.1': 'g1', 'g3.0': 'in.1', 'g3.1': 'g1', 'g4.0': 'g2', 'g4.1': 'g3', 'g5.0': 'g4', 'g5.1': 'in.2', 'g6.0': 'g4', 'g6.1': 'g5', 'g7.0': 'in.2', 'g7.1': 'g5', 'g8.0': 'g6', 'g8.1': 'g7', 'g9.0': 'g5', 'g9.1': 'g1', 'out.0': 'g8', 'out.1': 'g9' }),
  latch: g([N, N], { 'g1.0': 'in.0', 'g1.1': 'g2', 'g2.0': 'in.1', 'g2.1': 'g1', 'out.0': 'g1' }),
};
test('every Gate Lab level is solvable with its stated best count, and empty circuits fail', () => {
  for (const l of LEVELS) { assert.ok(checkLevel(l, best[l.id]).ok, l.id); assert.equal(cost(best[l.id]), l.best, l.id); assert.ok(!checkLevel(l, g([], {})).ok, l.id); }
});
test('CPU missions: starters fail, solutions pass, endless loops are caught', () => {
  const sol = { add: 'LDA 0\nADD 1\nOUT\nHLT', multiply: 'LDI 1\nSTA 15\nloop:\nLDA 0\nJZ done\nSUB 15\nSTA 0\nLDA 2\nADD 1\nSTA 2\nJMP loop\ndone:\nLDA 2\nOUT\nHLT' };
  for (const m of CPU_MISSIONS) { assert.ok(!checkCpu(m, m.start).ok); assert.equal(checkCpu(m, sol[m.id]).ok, true, m.id); }
  assert.match(checkCpu(CPU_MISSIONS[0], 'x: JMP x').msg, /never stops/); assert.match(checkCpu(CPU_MISSIONS[0], 'FOO 1').msg, /not an instruction/);
});
test('compiler respects precedence, brackets and errors', () => {
  assert.equal(compile('2+3*4').value, 14); assert.equal(compile('(2+3)*4').value, 20); assert.equal(compile('10-3-2').value, 5);
  assert.deepEqual(compile('2+3*4').code, ['PUSH 2', 'PUSH 3', 'PUSH 4', 'MUL', 'ADD']);
  for (const b of ['', '2+', '(2', '2 3', 'x+1', '2)']) assert.throws(() => compile(b), b);
});
test('cache and power models give the lesson numbers', () => {
  assert.equal(cacheRun('rows').misses, 32); assert.equal(cacheRun('columns').misses, 256);
  let one = 0, many = 0;
  for (let v = 0.6; v <= 1.201; v += 0.01) for (let n = 1; n <= 16; n++) { const p = chipPower(v, n); if (p.watts <= 15) n === 1 ? one = Math.max(one, p.speed) : many = Math.max(many, p.speed); }
  assert.ok(one < 5 && many > 7.2, `${one} ${many}`);
});
test('a network needs several neurons to learn the ring', () => {
  const pts = makePoints('ring'); let good = 0;
  { const three = new Net(3, 1); for (let i = 0; i < 600; i++) three.train(pts); assert.ok(three.accuracy(pts) >= 0.97, 'the first start with 3 neurons must work'); }
  for (let s = 1; s <= 6; s++) { const a = new Net(6, s), b = new Net(1, s); for (let i = 0; i < 1500; i++) { a.train(pts); b.train(pts); } if (a.accuracy(pts) >= 0.97) good++; assert.ok(b.accuracy(pts) < 0.9, 'one neuron should fail'); }
  assert.ok(good >= 5, `${good}/6`);
});
test('language helpers', () => {
  let tk = [...'the then them']; const p = bestPair(tk); tk = merge(tk, p.pair); assert.ok(tk.length < 13); assert.equal(tk.join(''), 'the then them');
  const m = trainNgram('abababac', 1), cold = nextChars(m, 'a', 1, 0.2), hot = nextChars(m, 'a', 1, 2); assert.equal(cold[0][0], 'b'); assert.ok(cold[0][1] > hot[0][1]);
  assert.ok(Math.abs(softmax([1, 2, 3]).reduce((a, b) => a + b) - 1) < 1e-9);
  const f = fit(MODELS[2], 4, 8192, 100); assert.ok(Math.abs(f.weights - 4) < 0.1 && Math.abs(f.cache - 1.07) < 0.05);
});
test('code missions: starters fail, solutions pass', () => {
  for (const id of Object.keys(missions)) { const s = runMission(id, missions[id].solution); assert.ok(s.ok, id + JSON.stringify(s)); assert.ok(!runMission(id, missions[id].starter).ok, id + ' starter'); }
  assert.match(runMission('search', 'function (').error, /could not start/);
});
