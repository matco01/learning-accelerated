// The workshops: complete, solvable for every choice, and their progress is safe.
import test from 'node:test';
import assert from 'node:assert/strict';
import { shops, shopById, graded } from '../app/content/workshops/index.js';
import { units, byId, unitById, lessons, cardsOf } from '../app/content/index.js';
import { LEVELS, test as check, ldrOhm } from '../app/core/board.js';
import * as P from '../app/core/physics.js';
import * as S from '../app/core/state.js';
import { startShop, shopDone, alone, mergeShop } from '../app/core/shops.js';
const val = (x, d) => typeof x === 'function' ? x(d) : x, best = nm => { let b; for (const [m, M] of Object.entries(P.MIXES)) for (let s = 0; s <= M.max; s += M.step) { const c = P.grown(m, s); if (P.judge(c, nm) === 'ok' && (!b || Math.abs(c.nm - nm) < Math.abs(b.nm - nm))) b = c; } return b; };
// Everything a learner can decide in a workshop.
const ways = { matter: () => { const out = []; for (let nm = 400; nm <= 645; nm += 5) out.push({ nm, crystal: best(nm), ohms: 150 }); return out; }, circuits: () => Array.from({ length: 11 }, (_, i) => ({ hours: i + 2 })) };

test('every workshop is complete and belongs to a unit', () => {
  for (const w of shops) {
    const u = unitById[w.id]; assert.ok(u && w.name && w.about && w.time && byId[w.from], w.id); assert.deepEqual(w.uses, u.ids, w.id + ' uses the lessons of its unit'); assert.equal(new Set(w.steps.map(s => s.id)).size, w.steps.length); assert.ok(graded(w).length >= 5); assert.ok(w.more.length && w.more.every(m => m.t && /^https:/.test(m.u))); assert.equal(w.steps[0].kind, 'set'); assert.equal(w.steps.at(-1).kind, 'idea');
    for (const d of ways[w.id]()) for (const s of w.steps) {
      const at = `${w.id} ${s.id} ${JSON.stringify(d)}`, texts = [s.name, val(s.say, d), val(s.q, d), val(s.why, d), ...(s.hints || []).map(x => val(x, d)), ...(s.sparks || []), ...(s.row?.(d) || []), w.end(d)].filter(x => x !== undefined);
      for (const t of texts) assert.ok(typeof t === 'string' && t.length && !/undefined|NaN|Infinity|null|\[object|\d\.\d{4,}/.test(t), `${at}: ${t}`); assert.ok(s.kind === 'idea' || val(s.why, d), at + ' has no explanation');
      if (s.kind === 'set') { assert.ok(s.start >= s.min && s.start <= s.max && s.button && s.key, at); continue; } if (s.kind === 'idea') { assert.equal(s.sparks.length, 3); continue; }
      assert.equal(s.hints.length, 3, at + ' needs three hints'); for (const x of [...(s.look || []), s.skillAt].filter(Boolean)) assert.ok(byId[x], at + ' ' + x);
      if (s.kind === 'number') {
        // The calculation that is shown gives the answer, and the last hint says it.
        const a = s.a(d), how = s.how(d), js = how.replace(/÷/g, '/').replace(/×/g, '*').replace(/−/g, '-'); assert.match(js, /^[\d\s+\-*/().]+$/, at); assert.ok(Math.abs(Function('return ' + js)() / a - 1) < 0.006, `${at}: ${how} is not ${a}`); assert.ok(a > 0.05 && a < 1e5 && s.unit && s.d >= 800, at); assert.match(val(s.hints[2], d), /÷|×/);
      } else { assert.ok(s.take, at); const q = s.sim(d); assert.ok(q.id && (q.levels || []).every(l => LEVELS[l]), at); }
    }
    for (const id of ['', ...w.steps.map(s => s.id)]) assert.ok(w.caption(x => w.steps.findIndex(s => s.id === x) <= w.steps.findIndex(s => s.id === id)).length > 5);
  }
});
test('every colour can be made, and the hint for the crystal is right', () => {
  const step = shopById.matter.steps.find(s => s.id === 'crystal');
  for (const { nm, crystal } of ways.matter()) { assert.ok(crystal, nm + ' nm cannot be made'); const [, m, share] = step.hints[2]({ nm }).match(/^(.*) with about ([\d.]+)%/), id = Object.keys(P.MIXES).find(k => P.MIXES[k].name === m); assert.equal(P.judge(P.grown(id, +share), nm), 'ok', `the hint for ${nm} nm`); }
  // Pure gallium nitride is ultraviolet, blue needs about 18 percent of indium, and phosphide with much aluminium stays dark.
  assert.ok(Math.abs(P.grown('nitride', 0).nm - 363) < 2); assert.ok(Math.abs(P.grown('nitride', 18).nm - 455) < 5); assert.equal(P.judge(P.grown('phosphide', 55), 552), 'dark'); assert.equal(P.judge(P.grown('nitride', 42), 640), 'weak'); assert.equal(P.familyFor(620), 'phosphide');
  assert.ok(P.yieldAt('nitride', 460) > 0.5 && Math.max(P.yieldAt('nitride', 575), P.yieldAt('phosphide', 575)) < 0.1, 'the green gap is missing');
  assert.equal(P.shines({ top: 'mg', low: 'si', plus: 'top' }), 'ok'); assert.equal(P.shines({ top: 'si', low: 'mg', plus: 'low' }), 'ok'); assert.equal(P.shines({ top: 'mg', low: 'si', plus: 'low' }), 'turned'); assert.equal(P.shines({ top: 'si', low: 'si', plus: 'low' }), 'same'); assert.equal(P.shines({ top: 'none', low: 'si', plus: 'low' }), 'half');
});
test('the boards of the workshops work with the parts the app would place, and the hints tell the truth', () => {
  for (const w of shops) for (const d of ways[w.id]()) for (const s of w.steps) if (s.sol) { const [id, parts] = s.sol(d), level = { ...LEVELS[id], ...s.sim(d).opts }; assert.ok(check(level, parts).ok, `${w.id} ${s.id} ${JSON.stringify(d)}: ${JSON.stringify(check(level, parts).lines)}`); if (w.id === 'circuits') break; }
  for (const s of shopById.circuits.steps) if (s.sol) { const [id, parts] = s.sol({ hours: 5 }); assert.ok(check(LEVELS[id], parts).ok, id); }
  const flick = v => check(LEVELS.duskflicker, LEVELS.duskflicker.sol.map(p => p.t === 'resistor' ? { ...p, v } : p)).lines[0]; assert.match(flick(10000).got, /never/); assert.match(flick(100000).got, /changes/); assert.ok(Math.abs(ldrOhm(10) - 14000) < 1);
});
test('progress: starting over keeps the best result, and two devices lose nothing', () => {
  const s = S.blank(), w = shopById.matter; let r = startShop(s, 'matter'); for (const x of w.steps) r.steps[x.id] = { hints: x.id === 'light' ? 3 : 1, tries: 1, shown: x.id === 'build' }; const own = alone(r, w); assert.equal(own, graded(w).length - 2);
  assert.ok(shopDone(s, 'matter', own, new Date('2026-12-23'))); assert.ok(!shopDone(s, 'matter', own)); assert.equal(s.shops.matter.runs, 1); r = startShop(s, 'matter', true); assert.deepEqual([r.best, r.runs, Object.keys(r.steps).length, !!r.over], [own, 1, 0, false]); assert.equal(startShop(s, 'matter'), s.shops.matter);
  const a = S.blank(), b = S.blank(); Object.assign(startShop(a, 'matter'), { best: 2, runs: 1, doneAt: '2026-12-01' }); startShop(a, 'matter').steps = { colour: {} }; startShop(a, 'matter').d.nm = 600; Object.assign(startShop(b, 'matter'), { best: 4, runs: 2, doneAt: '2026-12-05', d: { nm: 450 }, steps: { colour: {}, energy: {} } }); startShop(b, 'circuits').d.hours = 7;
  const keep = structuredClone([a, b]); for (const [x, y] of [[a, b], [b, a]]) { const m = S.merge(x, y, lessons, cardsOf, 20800); assert.equal(m.shops.matter.d.nm, 450); assert.equal(m.shops.matter.best, 4); assert.equal(m.shops.matter.doneAt, '2026-12-01'); assert.equal(m.shops.circuits.d.hours, 7); assert.deepEqual(S.merge(m, y, lessons, cardsOf, 20800), m); assert.deepEqual(S.merge(m, x, lessons, cardsOf, 20800), m); } assert.deepEqual([a, b], keep);
  // A save from before the workshops opens as well.
  const old = S.blank(); delete old.shops; assert.deepEqual(S.upgrade(old, lessons).shops, {}); assert.ok(units.length);
});
