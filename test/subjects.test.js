// Subjects and their maps, the ratings per subject and of grasping, putting the progress of two devices together, and the build for the phone.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { tracks, units, lessons, needs, byId, unitsOf, lessonsOf, cardsOf } from '../app/content/index.js';
import { plan, rowsOf, allNeeds, direct, wirePath, bend, crossing } from '../app/core/tree.js';
import * as S from '../app/core/state.js';
import { shopById } from '../app/content/workshops/index.js';
import * as R from '../app/core/rating.js';
import { hasIcon } from '../app/icons.js';
import { files } from '../tools/build.mjs';
const day = 20800, q = (lesson, extra = {}) => ({ lesson, skill: 'facts', d: 900, guess: 0.25, weight: 1, ...extra });

test('every subject is complete, and every lesson belongs to exactly one', () => {
  const css = fs.readFileSync(new URL('../app/style.css', import.meta.url), 'utf8'), all = tracks.flatMap(t => lessonsOf(t.id).map(l => l.id));
  assert.equal(all.length, lessons.length); assert.equal(new Set(all).size, lessons.length); assert.equal(new Set(units.map(u => u.id)).size, units.length);
  for (const t of tracks) {
    assert.ok(t.name && t.about && t.ground && hasIcon(t.icon), t.id + ' misses its name, text, ground or icon'); assert.ok(unitsOf(t.id).length, t.id + ' has no units');
    assert.ok(!byId[t.id], `${t.id} is a subject and a lesson, so #/practice/${t.id} would be unclear`); assert.match(css, new RegExp(`\\.${t.id}\\b[^{}]*\\{[^}]*--accent`), t.id + ' has no colour in style.css');
  }
});
test('a lesson builds only on lessons that come before it', () => {
  const at = Object.fromEntries(lessons.map((l, i) => [l.id, i]));
  for (const [id, list] of Object.entries(needs)) { assert.ok(byId[id], id + ' is not a lesson'); for (const x of list) { assert.ok(byId[x], `${id} needs ${x}, which does not exist`); assert.ok(at[x] < at[id], `${id} needs ${x}, which comes later`); } assert.ok(!allNeeds(id, needs).has(id)); }
  // Only the first lesson of a subject may stand on its own.
  for (const t of tracks) for (const l of lessonsOf(t.id).slice(1)) assert.ok(needs[l.id]?.length, l.id + ' builds on nothing');
});
test('the map has every lesson once, in reach, above what it needs, and without overlaps', () => {
  for (const t of tracks) for (const width of [300, 336, 390, 640]) {
    const row = width > 520 ? 226 : 164, us = unitsOf(t.id), p = plan(us, needs, { width, row, shops: Object.keys(shopById) }), at = Object.fromEntries(p.parts.map(x => [x.id, x])), where = `${t.id} at ${width}`;
    assert.deepEqual(p.parts.map(x => x.id).sort(), lessonsOf(t.id).map(l => l.id).sort(), where); assert.equal(p.gates.length, us.length); assert.equal(p.heads.length, us.length);
    assert.deepEqual(p.benches.map(b => b.id), us.map(u => u.id).filter(id => shopById[id]), where); for (const a of [...p.parts, ...p.gates, ...p.heads, ...p.benches]) assert.ok(a.x >= 50 && a.x <= width - 50 && a.y >= 0 && a.y <= p.height, `${where}: ${a.id} is outside`);
    p.parts.forEach((a, i) => p.parts.slice(i + 1).forEach(b => assert.ok(Math.abs(a.x - b.x) >= 90 || Math.abs(a.y - b.y) >= 150, `${where}: ${a.id} and ${b.id} overlap`)));
    // No wire runs through a lesson, a workshop or a checkpoint that it does not belong to.
    for (const w of p.wires) { const m = bend(w.from.y - (w.a ? 40 : 0), w.to.y + (w.b ? 24 : 0), crossing(width > 520)), lo = Math.min(w.from.x, w.to.x) - 32, hi = Math.max(w.from.x, w.to.x) + 32; for (const a of [...p.parts, ...p.benches, ...p.gates]) { if (a === w.from || a === w.to) continue; assert.ok(!(Math.abs(a.y - m) < 32 && a.x > lo && a.x < hi), `${where}: the wire from ${w.a} to ${w.b} crosses ${a.id}`); for (const [x, y1, y2] of [[w.from.x, w.from.y, m], [w.to.x, m, w.to.y]]) assert.ok(!(Math.abs(a.x - x) < 32 && a.y < y1 - 5 && a.y > y2 + 5), `${where}: the wire from ${w.a} to ${w.b} runs through ${a.id}`); } }
    for (const w of p.wires) { assert.ok(w.to.y < w.from.y, `${where}: a wire runs down`); assert.doesNotMatch(wirePath(w.from.x, w.from.y, w.to.x, w.to.y), /NaN|undefined/); for (const id of [w.a, w.b]) assert.ok(id === null || at[id], where + ': a wire leads to no lesson'); }
    for (const l of lessonsOf(t.id)) { assert.ok(p.wires.some(w => w.b === l.id), `${where}: nothing leads to ${l.id}`); assert.ok(p.wires.some(w => w.a === l.id), `${where}: nothing leads on from ${l.id}`); }
  }
  assert.deepEqual(rowsOf(['a', 'b', 'c', 'd'], { b: ['a'], c: ['a'], d: ['b', 'c'] }), [['a'], ['b', 'c'], ['d']]); assert.deepEqual(direct('c', { b: ['a'], c: ['a', 'b'] }), ['b']);
});

test('every subject has its own rating, and only answers from it change it', () => {
  const s = S.blank(); for (let i = 0; i < 12; i++) R.rate(s, q('gates', { subject: 'hardware' }), true, day); const h = s.rating.subjects.hardware; assert.ok(h.r > 800 && h.n === 12); assert.equal(s.rating.subjects.ai, undefined);
  // A new subject starts a little below what the learner has shown so far.
  const from = s.rating.r - 80, was = h.r; R.rate(s, q('attention', { subject: 'ai' }), false, day); assert.equal(s.rating.subjects.hardware.r, was); assert.ok(s.rating.subjects.ai.r < Math.max(800, from) && s.rating.subjects.ai.n === 1);
});
test('grasping: quick is about new topics, deep about the harder skills, lasting about coming back', () => {
  const run = (list, s = S.blank()) => { for (const [x, good, d] of list) R.rate(s, x, good, d); return s.rating.grasp; }, many = (x, good, d, n) => Array.from({ length: n }, () => [x, good, d]);
  const fresh = run(many(q('gates'), true, day, 6)); assert.ok(fresh.quick.r > 800); assert.equal(fresh.deep, undefined); assert.equal(fresh.lasting, undefined);
  const s = S.blank(); run(many(q('gates'), true, day, 30), s); const n = s.rating.grasp.quick.n; assert.ok(n <= 10, 'a topic that is not new any more still counts as new');
  let top = s.rating.r; run(many(q('gates', { skill: 'causes' }), false, day, 3), s); assert.ok(s.rating.grasp.deep.r < top); assert.equal(s.rating.grasp.lasting, undefined);
  top = s.rating.r; run(many(q('gates'), false, day + 9, 5), s); assert.ok(s.rating.grasp.lasting?.r < top, 'forgetting after nine days is not noticed'); assert.equal(s.rating.grasp.quick.n, n);
});
test('a save from version 0.3 gets the new ratings from what it already knows', () => {
  const s = S.blank(); for (let i = 0; i < 20; i++) R.rate(s, q('gates', { subject: 'hardware', skill: i % 2 ? 'causes' : 'facts' }), true, day); const old = structuredClone(s); delete old.rating.subjects; delete old.rating.grasp;
  const n = S.upgrade(old, lessons); assert.ok(n.rating.subjects.hardware.r > 800); assert.equal(n.rating.subjects.ai, undefined); assert.ok(n.rating.grasp.deep.r > 800); assert.equal(n.rating.r, s.rating.r); assert.deepEqual(n.rating.topics, old.rating.topics); assert.deepEqual(S.upgrade(n, lessons), n);
});

// Two devices that were used apart from each other for a while.
const learn = (ids, start, note) => { const s = S.blank(); ids.forEach((id, i) => { const l = byId[id]; for (const x of S.NEEDED) S.finishStage(s, l, x, start + i, cardsOf(l), new Date((start + i) * 864e5)); for (let k = 0; k < 6; k++) R.rate(s, q(id, { subject: l.track }), k !== 2, start + i); s.stars[S.key(l.builds[0])] = 1 + i % 3; S.addLog(s, start + i, 'answers', 6); if (note) S.record(s, id).note = note; }); return s; };
test('two devices: nothing learned on either one is lost, in both directions, and doing it twice changes nothing', () => {
  const a = learn(['atoms', 'electricity', 'silicon'], day, 'from the PC'), b = learn(['atoms', 'bits', 'patterns', 'attention', 'gates'], day + 1, 'from the phone');
  b.ideas.push({ id: 'i1', at: '2026-01-02', idea: 'x', result: 'long result' }); a.ideas.push({ id: 'i1', at: '2026-01-02', idea: 'x', result: '' }, { id: 'i2', at: '2026-01-01', idea: 'y' }); a.lab.solved.not = 1; b.lab.solved.and = 2;
  S.finishStage(a, byId.memory, 'guess', day, []); for (const x of ['discover', 'play', 'dig', 'teach']) S.finishStage(b, byId.memory, x, day, []);
  const [ca, cb] = [structuredClone(a), structuredClone(b)];
  for (const [x, y] of [[a, b], [b, a]]) {
    const m = S.merge(x, y, lessons, cardsOf, day + 9); assert.deepEqual([a, b], [ca, cb], 'the two saves themselves must not change');
    for (const s of [a, b]) {
      for (const [id, r] of Object.entries(s.lessons)) { for (const [k, v] of Object.entries(r.done)) if (v) assert.ok(m.lessons[id].done[k], `${id} ${k} is lost`); if (r.doneAt) assert.ok(m.lessons[id].doneAt <= r.doneAt); if (r.note) assert.ok(m.lessons[id].note.includes(r.note)); }
      for (const id of Object.keys(s.cards)) assert.ok(m.cards[id]); for (const [k, v] of Object.entries(s.stars)) assert.ok(m.stars[k] >= v); for (const [k, v] of Object.entries(s.rating.topics)) assert.ok(m.rating.topics[k].n >= v.n); for (const k of Object.keys(s.log)) assert.ok(m.log[k]);
      for (const k of Object.keys(s.lab.solved)) assert.ok(m.lab.solved[k]); assert.ok(m.rating.n >= s.rating.n && m.rating.peak >= s.rating.peak); assert.ok(Object.keys(s.rating.subjects).every(k => m.rating.subjects[k]));
    }
    assert.ok(m.lessons.memory.doneAt, 'a lesson that was half done on each device is not complete'); assert.ok(cardsOf(byId.memory).every(c => m.cards[c.id]));
    assert.equal(m.ideas.length, 2); assert.equal(m.ideas.find(i => i.id === 'i1').result, 'long result'); assert.ok(S.isState(m)); assert.deepEqual(S.upgrade(m, lessons), m);
    assert.deepEqual(S.merge(m, y, lessons, cardsOf, day + 9), m, 'a second time changes something'); assert.deepEqual(S.merge(m, x, lessons, cardsOf, day + 9), m); assert.deepEqual(S.merge(m, m, lessons, cardsOf, day + 9), m);
  }
  assert.deepEqual(S.merge(a, S.blank(), lessons, cardsOf, day), a); assert.deepEqual(S.merge(S.blank(), a, lessons, cardsOf, day), a);
});

test('the phone build holds every file with the right fingerprint, and a change makes a new version', () => {
  const one = files(), two = files('other'), sum = d => crypto.createHash('sha256').update(d).digest('hex'), sw = one.files.get('sw.js').toString();
  assert.match(one.files.get('index.html').toString(), new RegExp(`<meta name="app-version" content="${one.name}">`)); assert.notEqual(one.name, two.name); assert.equal(files().name, one.name); assert.ok(sw.includes(`"${one.name}"`)); assert.doesNotMatch(sw, /'VERSION'|'CORE'|'PHOTOS'/);
  for (const [f, d] of one.files) if (f !== 'sw.js') assert.ok(sw.includes(`${JSON.stringify(f)}:"${sum(d)}"`), f + ' is not stored for offline use');
  const m = JSON.parse(one.files.get('app.webmanifest')); for (const i of m.icons) assert.ok(one.files.has(i.src), i.src + ' does not exist'); assert.ok(m.icons.some(i => i.purpose === 'maskable') && m.icons.some(i => i.sizes === '192x192'));
  // On GitHub Pages the app lives in a subfolder, so an address that starts with a slash would lead nowhere.
  for (const [f, d] of one.files) if (/\.(js|css|html)$/.test(f) && f !== 'storage.js') assert.doesNotMatch(d.toString(), /(?:src|href)[=:] ?["'`]\/(?!\/)|url\(["']?\/|(?:from|import\()\s*['"]\/|fetch\(['"`]\//, f + ' has an address that starts with a slash');
});
