// Subjects and their maps, the ratings per subject and of grasping, putting the progress of two devices together, and the build for the phone.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { tracks, units, lessons, needs, byId, unitsOf, lessonsOf, levelsOf, levelName, levelText, mapOf } from '../app/content/index.js';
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
    // Levels count up from 1 without a gap, every one has its texts, and its units come in order.
    const ls = levelsOf(t.id); assert.deepEqual(ls, ls.map((_, i) => i + 1), t.id + ' has a gap between its levels, or its units are not in order'); assert.equal((t.more || []).length, ls.length - 1, t.id + ' needs one entry in more for each level after the first'); assert.equal(new Set(ls.map(n => levelText(t.id, n).about)).size, ls.length);
    for (const n of ls) { assert.ok(levelText(t.id, n).about && levelText(t.id, n).ground, levelName(t.id, n) + ' misses a text'); assert.equal(levelName(t.id, n), ls.length > 1 ? `${t.name} ${n}` : t.name); for (const l of lessonsOf(t.id, n)) { assert.equal(l.level, n); assert.equal(mapOf(l), ls.length > 1 ? `#/map/${t.id}/${n}` : `#/map/${t.id}`); } }
  }
});
test('a lesson builds only on lessons that come before it', () => {
  const at = Object.fromEntries(lessons.map((l, i) => [l.id, i]));
  for (const [id, list] of Object.entries(needs)) { assert.ok(byId[id], id + ' is not a lesson'); for (const x of list) { assert.ok(byId[x], `${id} needs ${x}, which does not exist`); assert.ok(at[x] < at[id], `${id} needs ${x}, which comes later`); } assert.ok(!allNeeds(id, needs).has(id)); }
  // Only the first lesson of a subject may stand on its own.
  for (const t of tracks) for (const l of lessonsOf(t.id).slice(1)) assert.ok(needs[l.id]?.length, l.id + ' builds on nothing');
});
test('the map has every lesson once, in reach, above what it needs, and without overlaps', () => {
  for (const t of tracks) for (const level of levelsOf(t.id)) for (const width of [300, 336, 390, 640]) {
    const row = width > 520 ? 226 : 164, us = unitsOf(t.id, level), p = plan(us, needs, { width, row, stations: Object.fromEntries(Object.keys(shopById).map(u => [u, [{ kind: 'shop', id: u }, { kind: 'design', id: 'x' }]])) }), at = Object.fromEntries(p.parts.map(x => [x.id, x])), where = `${levelName(t.id, level)} at ${width}`;
    assert.deepEqual(p.parts.map(x => x.id).sort(), lessonsOf(t.id, level).map(l => l.id).sort(), where); assert.equal(p.gates.length, us.length); assert.equal(p.heads.length, us.length);
    assert.deepEqual(p.benches.filter(b => b.kind === 'shop').map(b => b.id), us.map(u => u.id).filter(id => shopById[id]), where); assert.equal(p.benches.length, 2 * p.benches.filter(b => b.kind === 'shop').length); for (const a of [...p.parts, ...p.gates, ...p.heads, ...p.benches]) assert.ok(a.x >= 50 && a.x <= width - 50 && a.y >= 0 && a.y <= p.height, `${where}: ${a.id} is outside`);
    p.parts.forEach((a, i) => p.parts.slice(i + 1).forEach(b => assert.ok(Math.abs(a.x - b.x) >= 90 || Math.abs(a.y - b.y) >= 150, `${where}: ${a.id} and ${b.id} overlap`)));
    // No wire runs through a lesson, a workshop or a checkpoint that it does not belong to.
    for (const w of p.wires) { const m = bend(w.from.y - (w.a ? 40 : 0), w.to.y + (w.b ? 24 : 0), crossing(width > 520)), lo = Math.min(w.from.x, w.to.x) - 32, hi = Math.max(w.from.x, w.to.x) + 32; for (const a of [...p.parts, ...p.benches, ...p.gates]) { if (a === w.from || a === w.to) continue; assert.ok(!(Math.abs(a.y - m) < 32 && a.x > lo && a.x < hi), `${where}: the wire from ${w.a} to ${w.b} crosses ${a.id}`); for (const [x, y1, y2] of [[w.from.x, w.from.y, m], [w.to.x, m, w.to.y]]) assert.ok(!(Math.abs(a.x - x) < 32 && a.y < y1 - 5 && a.y > y2 + 5), `${where}: the wire from ${w.a} to ${w.b} runs through ${a.id}`); } }
    for (const w of p.wires) { assert.ok(w.to.y < w.from.y, `${where}: a wire runs down`); assert.doesNotMatch(wirePath(w.from.x, w.from.y, w.to.x, w.to.y), /NaN|undefined/); for (const id of [w.a, w.b]) assert.ok(id === null || at[id], where + ': a wire leads to no lesson'); }
    for (const l of lessonsOf(t.id, level)) { assert.ok(p.wires.some(w => w.b === l.id), `${where}: nothing leads to ${l.id}`); assert.ok(p.wires.some(w => w.a === l.id), `${where}: nothing leads on from ${l.id}`); }
  }
  assert.deepEqual(rowsOf(['a', 'b', 'c', 'd'], { b: ['a'], c: ['a'], d: ['b', 'c'] }), [['a'], ['b', 'c'], ['d']]); assert.deepEqual(direct('c', { b: ['a'], c: ['a', 'b'] }), ['b']);
});

// Two devices that were used apart from each other for a while.
const learn = (ids, start, note) => { const s = S.blank(); ids.forEach((id, i) => { const l = byId[id]; for (const x of S.NEEDED) S.finishStage(s, l, x, start + i, new Date((start + i) * 864e5)); for (let k = 0; k < 6; k++) R.rate(s, { lesson: id, skill: R.KINDS[k], d: 1000, guess: 0.25, w: 1 }, k !== 2, start + i); s.cards[`${id}:0`] = { step: 1, due: start + i, seen: 1 }; s.stars[S.key(l.builds[0])] = 1 + i % 3; S.addLog(s, start + i, 'answers', 6); if (note) S.record(s, id).note = note; }); return s; };
test('two devices: nothing learned on either one is lost, in both directions, and doing it twice changes nothing', () => {
  const a = learn(['atoms', 'electricity', 'silicon'], day, 'from the PC'), b = learn(['atoms', 'bits', 'patterns', 'attention', 'gates'], day + 1, 'from the phone');
  b.ideas.push({ id: 'i1', at: '2026-01-02', idea: 'x', result: 'long result' }); a.ideas.push({ id: 'i1', at: '2026-01-02', idea: 'x', result: '' }, { id: 'i2', at: '2026-01-01', idea: 'y' }); a.lab.solved.not = 1; b.lab.solved.and = 2;
  const card = (name, d, r) => ({ id: name + 1, name, day: d, r, later: [90, 80, 70, 60], subjects: {}, topics: {} }); a.friends = [card('Ann', 5, 50), card('Bo', 3, 30)]; b.friends = [card('Ann', 9, 90)]; a.me = { id: 'bbb', name: 'Kim' }; b.me = { id: 'aaa' }; a.units.circuits = { best: 7, sets: 2, setDay: day }; b.units.circuits = { sets: 1, setDay: day + 4 }; b.units.matter = { best: 9, passed: true, at: '2026-02-01' };
  S.finishStage(a, byId.memory, 'guess', day); for (const x of ['discover', 'play', 'dig', 'teach', 'prove']) S.finishStage(b, byId.memory, x, day);
  a.lessons.atoms.felt = { level: ['hard', day], fun: ['no', day + 3] }; b.lessons.atoms.felt = { level: ['right', day + 2], fun: ['yes', day] }; b.lessons.bits.felt = { fun: ['some', day] };
  const [ca, cb] = [structuredClone(a), structuredClone(b)];
  for (const [x, y] of [[a, b], [b, a]]) {
    const m = S.merge(x, y, lessons, day + 9); assert.deepEqual([a, b], [ca, cb], 'the two saves themselves must not change');
    for (const s of [a, b]) {
      for (const [id, r] of Object.entries(s.lessons)) { for (const [k, v] of Object.entries(r.done)) if (v) assert.ok(m.lessons[id].done[k], `${id} ${k} is lost`); if (r.doneAt) assert.ok(m.lessons[id].doneAt <= r.doneAt); if (r.note) assert.ok(m.lessons[id].note.includes(r.note)); }
      for (const id of Object.keys(s.cards)) assert.ok(m.cards[id]); for (const [k, v] of Object.entries(s.stars)) assert.ok(m.stars[k] >= v); for (const [k, v] of Object.entries(s.rating.topics)) assert.ok(m.rating.topics[k].n >= v.n); for (const k of Object.keys(s.log)) assert.ok(m.log[k]);
      for (const k of Object.keys(s.lab.solved)) assert.ok(m.lab.solved[k]); assert.ok(m.rating.n >= s.rating.n && m.rating.peak >= s.rating.peak); assert.ok(R.total(m.rating, day + 9) >= R.total(s.rating, day + 9), 'the rating is lower than on one of the devices');
    }
    assert.ok(m.lessons.memory.doneAt, 'a lesson that was half done on each device is not complete'); assert.deepEqual(m.friends.map(f => [f.name, f.r]).sort(), [['Ann', 90], ['Bo', 30]]); assert.deepEqual(m.me, { id: 'aaa', name: 'Kim' }, 'both devices must be the same person for others');
    assert.deepEqual([m.units.circuits.best, m.units.circuits.sets, m.units.circuits.setDay], [7, 2, day + 4], 'the problem sets of a unit'); assert.deepEqual(m.units.matter, { best: 9, passed: true, at: '2026-02-01' });
    assert.deepEqual(m.lessons.atoms.felt, { level: ['right', day + 2], fun: ['no', day + 3] }, 'the newer answer about a lesson counts'); assert.deepEqual(m.lessons.bits.felt, { fun: ['some', day] });
    assert.equal(m.ideas.length, 2); assert.equal(m.ideas.find(i => i.id === 'i1').result, 'long result'); assert.ok(S.isState(m)); assert.deepEqual(S.upgrade(m, lessons), m);
    assert.deepEqual(S.merge(m, y, lessons, day + 9), m, 'a second time changes something'); assert.deepEqual(S.merge(m, x, lessons, day + 9), m); assert.deepEqual(S.merge(m, m, lessons, day + 9), m);
  }
  assert.deepEqual(S.merge(a, S.blank(), lessons, day), a); assert.deepEqual(S.merge(S.blank(), a, lessons, day), a);
});

test('the phone build holds every file with the right fingerprint, and a change makes a new version', () => {
  const one = files(), two = files('other'), sum = d => crypto.createHash('sha256').update(d).digest('hex'), sw = one.files.get('sw.js').toString();
  assert.match(one.files.get('index.html').toString(), new RegExp(`<meta name="app-version" content="${one.name}">`)); assert.notEqual(one.name, two.name); assert.equal(files().name, one.name); assert.ok(sw.includes(`"${one.name}"`)); assert.doesNotMatch(sw, /'VERSION'|'CORE'|'PHOTOS'/);
  for (const [f, d] of one.files) if (f !== 'sw.js') assert.ok(sw.includes(`${JSON.stringify(f)}:"${sum(d)}"`), f + ' is not stored for offline use');
  const m = JSON.parse(one.files.get('app.webmanifest')); for (const i of m.icons) assert.ok(one.files.has(i.src), i.src + ' does not exist'); assert.ok(m.icons.some(i => i.purpose === 'maskable') && m.icons.some(i => i.sizes === '192x192'));
  // On GitHub Pages the app lives in a subfolder, so an address that starts with a slash would lead nowhere.
  for (const [f, d] of one.files) if (/\.(js|css|html)$/.test(f) && f !== 'storage.js') assert.doesNotMatch(d.toString(), /(?:src|href)[=:] ?["'`]\/(?!\/)|url\(["']?\/|(?:from|import\()\s*['"]\/|fetch\(['"`]\//, f + ' has an address that starts with a slash');
});
