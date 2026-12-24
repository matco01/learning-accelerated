// The five games of the unit "Gates in depth": every level can be won, nothing is won by accident, and what they calculate agrees with a second way.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../app/core/realgates.js';
const near = (a, b, e = 1e-6, at = '') => assert.ok(Math.abs(a - b) <= e, `${at} ${a} instead of ${b}`), range = n => Array.from({ length: n }, (_, i) => i);

test('clean signals: a steep station saves every bit, a flat one loses them', () => {
  const l = G.COPY_LEVELS[0], ok = g => G.arrived(l.bits, G.relay(l.bits, l.n, g, l.noise)); assert.ok(ok(l.start) < 6, 'it starts solved'); assert.equal(ok(8), 8); assert.ok(ok(1.5) < 8); const first = range(15).map(i => 1 + i / 2).find(g => ok(g) === 8); assert.ok(first >= 2 && first <= 5, 'needs ' + first); for (let g = first; g <= 8; g += 0.5) assert.equal(ok(g), 8, 'steeper is worse at ' + g);
  // The slope in the middle is the number that is written there.
  for (const g of [1, 2, 4, 8]) near((G.curve(0.5 + 1e-6, 1, g) - G.curve(0.5 - 1e-6, 1, g)) / 2e-6, -g, 1e-3);
});
test('margins: the best limits lie where the curve has the slope of minus one, and the levels can be won', () => {
  const l = G.COPY_LEVELS[1], b = G.bestMargins(1, l.g, l.mid); assert.ok(b.all >= l.need && b.all < l.need + 0.04, 'best ' + b.all); assert.ok(G.margins(...l.start, 1, l.g, l.mid).all < l.need); let n = 0; for (let x = 1; x < 99; x++) for (let y = x + 1; y < 100; y++) if (G.margins(x / 100, y / 100, 1, l.g, l.mid).all >= l.need) n++; assert.ok(n > 5 && n < 200, n + ' pairs win');
  const s = G.bestMargins(1, 4, 0.5), slope = v => (G.curve(v + 1e-5) - G.curve(v - 1e-5)) / 2e-5; near(slope(s.low), -1, 0.12); near(slope(s.high), -1, 0.12); near(s.L, s.H, 0.011);
  // Positive margins need a curve that is steeper than one somewhere.
  assert.ok(G.bestMargins(1, 0.9).all <= 0 && G.bestMargins(1, 2).all > 0); const V = G.lowest(4); near(V, 0.6, 1e-9); assert.ok(G.bestMargins(V, 4).all >= G.noiseAt(V) && G.bestMargins(V - 0.05, 4).all < G.noiseAt(V - 0.05)); assert.match(G.COPY_LEVELS[2].win, /36%/); near(V * V, 0.36, 1e-9);
});
test('two nets: the stored ways work, fewer transistors do not, and a wrong net is called a short circuit or open', () => {
  for (const l of G.NET_LEVELS) {
    const good = lab => G.checkNets(l, lab).every(r => r.ok); assert.ok(good(l.sol), l.name); assert.equal(G.parts(l.sol), l.best, l.name); if (l.given) assert.deepEqual(l.given, l.sol.down); assert.ok(!good({ up: G.emptyNet(), down: l.given || G.emptyNet() }), l.name + ' starts solved');
    // Every net of four places: the smallest that conducts exactly when it should.
    const kinds = [null, 'wire', ...l.ins], least = side => { let best = 99; for (const a of kinds) for (const b of kinds) for (const c of kinds) for (const d of kinds) for (const bridge of [false, true]) { const x = { s: [a, b, c, d], bridge }, n = x.s.filter(y => y && y !== 'wire').length; if (n < best && G.rowsOf(l.ins).every(ins => !!G.conducts(x, y => side ? !ins[y] : !!ins[y]) === (side ? !!l.f(ins) : !l.f(ins)))) best = n; } return best; };
    assert.equal(least(true) + least(false), l.best, l.name + ': there is a smaller one');
  }
  assert.equal(G.output({ up: G.NET_LEVELS[1].sol.up, down: G.emptyNet() }, { A: 1, B: 0 }).out, 'open'); assert.equal(G.output({ up: { s: ['wire', null, 'wire', null] }, down: { s: ['A', null, 'wire', null] } }, { A: 1 }).out, 'short');
});
test('the big load: the stored numbers are the best ones, and exactly one pair of gates is fast enough', () => {
  const [size, count, path, wire] = G.LOAD_LEVELS; const by = (list, f) => [...list].sort((a, b) => f(a) - f(b));
  assert.equal(by(size.sizes, x => G.chainTime([1, x], size.load))[0], size.best); near(G.chainTime([1], size.load), 325); near(G.chainTime([1, 8], 64), 90);
  const t = n => G.chainTime(G.evenChain(n, count.load), count.load); assert.equal(by(range(count.most).map(i => i + 1), t)[0], count.best); near(t(4), 4 * (4 + 1) * 5); near(t(3), 3 * (256 ** (1 / 3) + 1) * 5, 1e-6);
  const end = fast => Math.max(...Object.values(G.arrival(path.list, fast))), ids = path.list.map(g => g.id), pairs = ids.flatMap((a, i) => ids.slice(i + 1).map(b => [a, b])), wins = pairs.filter(p => end(p) <= path.limit); near(end([]), 100); assert.deepEqual(G.slowWay(path.list), ['F', 'E', 'C']); assert.deepEqual(wins, [path.best]); assert.ok(ids.every(a => end([a]) > path.limit));
  const w = n => G.wireTime(wire.mm, n); near(w(0), 1280); assert.equal(by(range(wire.most + 1), w)[0], wire.best); near(w(7), 300); assert.ok(w(6) > 300 && w(8) > 300);
});
test('the smallest circuit: no cover with fewer letters exists, and every group has neighbours only', () => {
  for (const l of G.MAP_LEVELS) {
    const list = l.sol.concat(l.start || []).map(c => G.group(c, l.n)), all = range(2 ** l.n), zero = all.filter(c => !l.ones.includes(c) && !l.free.includes(c)); assert.deepEqual(G.cellsOf(l.n).flat().sort((a, b) => a - b), all);
    for (const g of list) assert.ok(!g.cells.some(c => zero.includes(c)), l.name + ': a group holds a zero'); assert.deepEqual(G.covered(list, l.ones), l.ones, l.name); assert.equal(list.reduce((n, g) => n + G.lettersOf(g, l.n), 0), l.best, l.name); if (l.gap) { assert.deepEqual(G.gaps(list, l.ones, l.n), []); assert.ok(G.gaps(l.start.map(c => G.group(c, l.n)), l.ones, l.n).length); }
    // Every group there is, and then the cheapest way to cover all ones, from few letters to many.
    const groups = []; for (let keep = 0; keep < 2 ** l.n; keep++) for (let v = 0; v < 2 ** l.n; v++) if ((v & keep) === v) { const cells = all.filter(c => (c & keep) === v); if (!cells.some(c => zero.includes(c)) && cells.some(c => l.ones.includes(c))) groups.push({ keep, value: v, cells }); }
    let best = Infinity; const go = (left, cost) => { if (cost >= best) return; if (!left.length) { best = cost; return; } for (const g of groups.filter(g => g.cells.includes(left[0]))) go(left.filter(c => !g.cells.includes(c)), cost + G.lettersOf(g, l.n)); }; go(l.ones, 0); assert.equal(best, l.gap ? 4 : l.best, l.name);
    // The formula really gives the table.
    for (const c of all) if (!l.free.includes(c)) assert.equal(list.some(g => g.cells.includes(c)), l.ones.includes(c), `${l.name}: ${c}`);
  }
  const days = m => new Date(2027, m, 0).getDate(); assert.deepEqual(range(12).map(i => i + 1).filter(m => days(m) === 31), G.MAP_LEVELS[2].ones); assert.equal(G.formula([G.group([1, 7], 4), G.group([8, 14], 4)], 4), 'A′D + AD′');
});
test('flipped bits: every single mistake is found, and two are noticed', () => {
  for (let n = 0; n < 16; n++) { const d = [3, 2, 1, 0].map(k => n >> k & 1), m = G.pack(d); assert.deepEqual(G.unpack(m), d); assert.deepEqual(G.failing(m), []); for (const c of G.CIRCLES) assert.equal(G.odd(c.of.map(p => m[p - 1])), 0);
    const extra = G.odd(m); assert.equal(G.verdict(m, extra), 'fine'); assert.equal(G.verdict(m, 1 - extra), 'repair'); for (let a = 1; a <= 7; a++) { assert.equal(G.failing(G.flip(m, a)).reduce((x, y) => x + y, 0), a); assert.equal(G.verdict(G.flip(m, a), extra), 'repair'); for (let b = a + 1; b <= 7; b++) assert.equal(G.verdict(G.flip(m, a, b), extra), 'again'); } }
  for (const l of G.FLIP_LEVELS) for (const r of l.rounds || []) {
    if (l.kind === 'table') { const t = r.sent.map(x => [...x]); assert.ok(t.every(x => !G.odd(x)) && t[0].every((_, c) => !G.odd(t.map(x => x[c])))); t[r.at[0]][r.at[1]] ^= 1; assert.deepEqual([t.findIndex(x => G.odd(x)), t[0].findIndex((_, c) => G.odd(t.map(x => x[c])))], r.at); }
    if (l.kind === 'find' || l.kind === 'number') assert.equal(G.failing(G.flip(r.sent, r.at)).reduce((a, b) => a + b, 0), r.at); if (l.kind === 'number') assert.equal(r.sent.length, 15);
  }
  assert.deepEqual(new Set(G.FLIP_LEVELS[4].rounds.map(r => G.verdict(G.flip(r.sent, ...r.at), r.extra))).size, 3);
});
