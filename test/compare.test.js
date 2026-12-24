import test from 'node:test';
import assert from 'node:assert/strict';
import * as X from '../app/core/compare.js';
import * as R from '../app/core/rating.js';
import { lessons, tracks } from '../app/content/index.js';
import { learner } from '../tools/learners.mjs';
const day = 20000, ids = lessons.map(l => l.id), subjects = tracks.map(t => t.id), read = text => X.readCard(text, ids, subjects), card = (s, name = 'Ann', id = 'ann12345', d = day) => X.cardOf(s, d, { id, name }, lessons);
const someone = (() => { const w = learner(1200, 4); [...ids.slice(0, 6), 'program'].forEach((id, i) => w.lesson(id, day - 7 + i)); return w.s; })();

test('a card says the same after it was written, sent and read', () => {
  const c = card(someone, '  Zoë  O\'Neil. '), text = X.writeCard(c); assert.equal(c.name, "Zoë O'Neil."); assert.equal(c.r, R.total(someone.rating, day)); assert.equal(c.r, Object.values(c.topics).reduce((a, x) => a + x, 0)); assert.deepEqual(Object.keys(c.subjects).sort(), ['hardware', 'software']); assert.deepEqual(read(text), c);
  // In the middle of a chat message, with something behind it.
  assert.deepEqual(read(`Look at this!\n${text}\nsent from my phone`), c); assert.deepEqual(read(`<${text}>`), c);
  // Chat programs change stars, underscores and tildes into bold, italic and struck text, and a colon with a letter into a smiley.
  assert.match(text, /^[A-Za-z0-9.%-]+$/); assert.ok(text.length < 200, `too long: ${text.length}`); for (const list of [ids, subjects]) assert.equal(new Set(list.map(X.tag)).size, list.length, 'two topics have the same short name');
  for (const name of ['', '李雷', 'a.b-c~d*e_f:g', '<b>x</b>', 'x'.repeat(99), '😀 Kim', '\u0000\u202Eevil']) { const back = read(X.writeCard(card(someone, name))); assert.equal(back.name, X.cleanName(name) || 'Somebody'); assert.ok(back.name.length <= 20); }
  const none = card({ rating: R.blankRating() }); assert.equal(none.r, 0); assert.deepEqual(read(X.writeCard(none)), none);
});
test('broken and foreign texts are noticed', () => {
  const c = card(someone), text = X.writeCard(c); for (const t of ['', 'hello', 'LA9.x', null]) assert.equal(read(t), null); for (const t of [text.slice(0, -3), text.slice(0, 30), text.replace('Ann', 'Bob'), 'LA5.']) assert.equal(read(t), 'broken');
  for (const old of ['LA1.Ann.fd4.fk0.5k.1-2-3-4-5-6.abc12.x1y2', text.replace('LA5', 'LA4')]) assert.equal(read('Ann: ' + old), 'version');
  // A card from a newer version with a topic and a subject that do not exist here: the points still count.
  const back = read(X.writeCard({ ...c, subjects: { ...c.subjects, hardware: c.subjects.hardware + 60, physics: 300 }, topics: { ...c.topics, 'not-yet-built': 60 } })); assert.equal(back.r, c.r + 360); assert.deepEqual(back.topics, c.topics); assert.deepEqual(Object.keys(back.subjects).sort(), ['hardware', 'software']);
});
test('the number of others fades like the own one, also on an old card', () => {
  const c = read(X.writeCard(card(someone))); assert.deepEqual(X.aged(c, day), c); assert.equal(X.aged(c, day - 2).r, c.r, 'a clock that is wrong must not add points'); let last = c.r;
  for (const d of [1, 3, 7, 12, 30, 60, 90, 200, 365, 2000]) { const now = X.aged(c, day + d), real = R.total(someone.rating, day + d); assert.ok(now.r <= last, 'it rises by itself'); last = now.r; assert.ok(Math.abs(now.r - real) <= Math.max(4, real * 0.04), `after ${d} days the card says ${now.r}, really it is ${real}`); assert.ok(Math.abs(Object.values(now.subjects).reduce((a, x) => a + x, 0) - now.r) <= 2); }
  assert.ok(last < c.r * 0.75 && last > 0);
});
test('everybody in one list: the most points first, for everything and for one subject', () => {
  const p = (id, d, r, hardware) => ({ id, name: id, day: d, r, later: [80, 40, 30, 20, 20, 20], subjects: { hardware, ai: r - hardware }, topics: {} }), list = [p('a', day, 100, 10), p('b', day, 90, 90), p('c', day - 3, 113, 0), p('d', day, 40, 40)];
  assert.deepEqual(X.ranked(list, day).map(x => [x.id, x.n, x.place]), [['a', 400, 1], ['b', 370, 2], ['c', 370, 2], ['d', 194, 4]]); assert.deepEqual(X.ranked(list, day, 'hardware').map(x => [x.id, x.n, x.place]), [['b', 370, 1], ['d', 194, 2], ['a', 55, 3], ['c', 0, 4]]);
});
test('a new card replaces the old one of the same person, and the differences are right', () => {
  const a = { id: 'x1', name: 'Ann', day, r: 50, topics: { atoms: 50 } }, b = { ...a, name: 'Anna', day: day + 3, r: 70 }, list = X.addFriend(X.addFriend([], a), b); assert.deepEqual(list, [b]); assert.deepEqual(X.addFriend(list, a), [b], 'an old card must not replace a newer one'); assert.equal(X.addFriend(list, { ...a, id: 'x2' }).length, 2, 'two people with the same name');
  const d = X.apart({ topics: { atoms: 50, bits: 10 } }, { topics: { atoms: 20, bits: 40, gates: 5 } }, ids); assert.deepEqual(d.map(x => [x.id, x.a, x.b]), [['bits', 10, 40], ['gates', 0, 5], ['atoms', 50, 20]]);
});
