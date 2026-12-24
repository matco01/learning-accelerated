import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { lessons, tracks, units, LABELS, cardsOf } from '../app/content/index.js';
import { missions } from '../app/core/missions.js';
import { LEVELS } from '../app/core/logic.js';
import { LEVELS as BOARD } from '../app/core/board.js';
import { SETS } from '../app/core/reader.js';
import { hasIcon } from '../app/icons.js';
import { key, STAGES } from '../app/core/state.js';
import checks from '../app/content/checks.js';
import { PROBLEMS, TWISTS, RISKS } from '../app/content/forge.js';
import { photos, videos } from '../app/content/media.js';
const read = p => fs.readFileSync(new URL('../app/' + p, import.meta.url), 'utf8');
const distinct = (list, at) => assert.equal(new Set(list).size, list.length, at + ': two options are the same');
test('every lesson is complete and points to things that exist', () => {
  const simSource = ['hardware', 'software', 'ai', 'gatelab', 'foundations', 'games', 'board', 'physics', 'reader', 'minds', 'realgates', 'steering', 'evidence'].map(f => read(`sims/${f}.js`)).join('\n'), ids = new Set();
  for (const l of lessons) {
    assert.ok(!ids.has(l.id), 'duplicate ' + l.id); ids.add(l.id);
    assert.ok(tracks.some(t => t.id === l.track) && LABELS[l.end], l.id);
    for (const k of ['short', 'title', 'hook', 'answer', 'endNote']) assert.ok(l[k]?.length > 3, `${l.id}.${k}`);
    assert.ok(l.whys.length >= 5 && l.study.length >= 3 && l.cards.length >= 4 && l.challenges.length === 2 && l.builds.length && l.explain.points.length >= 4 && l.trap.wrong && l.trap.right, l.id);
    for (const j of l.explain.jargon) assert.equal(j, j.toLowerCase(), l.id);
    for (const b of l.builds) { assert.ok(b.title && b.goal, l.id); if (b.kind === 'code') assert.ok(missions[b.id], b.id); else assert.ok(new RegExp(`export (function|const) ${b.id}\\b`).test(simSource), `${l.id}: there is no game ${b.id}`); for (const v of b.levels || []) assert.ok(b.id === 'reader' ? SETS[v] : b.id === 'board' ? BOARD[v] : LEVELS.some(x => x.id === v), v); }
    assert.ok(l.builds.some(b => b.kind === 'sim'), l.id + ' has no game'); assert.ok(hasIcon(l.id), l.id + ' has no icon');
    const text = ['short', 'title', 'hook', 'answer', 'whys', 'endNote', 'study', 'trap', 'explain', 'challenges', 'cards'].map(k => JSON.stringify(l[k])).join('\n'); assert.equal((text.match(/\*\*/g) || []).length % 2, 0, 'unbalanced ** in ' + l.id); assert.equal(text.split('[[').length, text.split(']]').length, 'unbalanced [[ in ' + l.id);
  }
  for (const s of STAGES) assert.ok(hasIcon(s.id), s.id);
  assert.equal(new Set(lessons.flatMap(cardsOf).map(c => c.id)).size, lessons.reduce((n, l) => n + l.cards.length, 0));
  assert.deepEqual(units.flatMap(u => u.ids), lessons.map(l => l.id), 'the units and the order of the lessons do not agree');
});
test('the short, playable form of every lesson is complete', () => {
  for (const l of lessons) {
    const p = l.play, at = l.id; assert.ok(p, at);
    assert.ok(p.guess.o.length >= 3 && p.guess.o[p.guess.a] && (p.guess.near === undefined || p.guess.o[p.guess.near] && p.guess.near !== p.guess.a), at + ' guess'); distinct(p.guess.o, at + ' guess');
    assert.equal(p.at.length, l.study.length, at + ': each task needs its place in the film'); assert.ok(p.at.every(x => Number.isInteger(x) && x >= 0), at + ': at');
    assert.equal(p.whys.length, l.whys.length, at + ' whys'); p.whys.forEach((o, i) => { assert.equal(o.length, 3, `${at} why ${i}`); distinct(o, `${at} why ${i}`); });
    assert.equal(p.chain.length, 5, at + ' chain'); distinct(p.chain, at + ' chain'); for (const k of ['name', 'rule', 'seen']) assert.ok(p.idea[k].length > 3, `${at} idea.${k}`);
    for (const b of l.builds) { const q = p.predict[key(b)]; assert.ok(q && q.o.length >= 2 && (q.a === null || q.o[q.a]) && (q.q || b.predict), `${at} ${key(b)} has no prediction`); distinct(q.o, `${at} ${key(b)}`); }
    for (const k of Object.keys(p.predict)) assert.ok(l.builds.some(b => key(b) === k), `${at}: prediction for unknown ${k}`);
    // The right answer must not give itself away by being much longer than the others.
    for (const [i, o] of p.whys.entries()) assert.ok(o[0].length <= 1.45 * Math.max(o[1].length, o[2].length), `${at}: the right answer to why ${i} is much longer than the others`);
  }
  assert.ok(PROBLEMS.length >= 20 && TWISTS.length >= 12); for (const r of RISKS) assert.ok(r.ask && r.tests.length === 3); distinct(PROBLEMS, 'problems'); distinct(TWISTS, 'twists');
});
test('every lesson says what it is good for, how an inventor thought, and what is still open', () => {
  const whos = new Set();
  for (const l of lessons) { const m = l.maker; assert.ok(m, l.id + ': no maker'); for (const k of ['can', 'who', 'was', 'q', 'y', 'open']) assert.ok(m[k]?.length > 8 || k === 'who' && m[k], `${l.id}: maker.${k}`); assert.ok(!/[.!?]$/.test(m.can) && m.can[0] === m.can[0].toLowerCase(), l.id + ': can ends the sentence "After this you can ..."');
    assert.match(m.who, /\d{4}/, l.id + ': a person and a year'); assert.ok(!whos.has(m.who), 'twice: ' + m.who); whos.add(m.who); assert.ok(m.q.endsWith('?') && m.o.length === 3 && new Set(m.o).size === 3, l.id + ': a decision with three ways'); const [a, ...rest] = m.o.map(x => x.length); assert.ok(a <= 1.45 * Math.max(...rest) && a >= 0.6 * Math.min(...rest), `${l.id}: the length gives the answer away`); assert.ok(m.was.length < 330 && m.y.length < 330 && m.open.length < 260, `${l.id}: too long for one screen (${m.was.length}, ${m.y.length}, ${m.open.length})`); assert.ok(m.src[0] && /^https:/.test(m.src[1]), l.id + ': no source'); }
});
test('every part of the text has a task that can be solved', () => {
  for (const l of lessons) {
    const list = checks[l.id]; assert.equal(list?.length, l.study.length, l.id + ': one task per part');
    for (const c of list) {
      const at = `${l.id}: ${c.q}`; assert.ok(c.q && c.y, at);
      if (c.type === 'pick') { assert.ok(c.o.length >= 2 && c.o[c.a], at); distinct(c.o, at); }
      else if (c.type === 'num') assert.ok(c.a >= c.min && c.a <= c.max && (!c.log || c.min > 0) && (c.log || Math.abs(Math.round(c.a) - c.a) <= (c.max - c.min) * 0.06), at + ': the slider only knows whole numbers');
      else if (c.type === 'order') assert.equal(new Set(c.items).size, c.items.length, at);
      else if (c.type === 'match') { assert.equal(new Set(c.pairs.map(p => p[1])).size, c.pairs.length, at); assert.ok(c.pairs.length <= 4, at + ': only four colours'); }
      else if (c.type === 'sort') assert.ok(c.items.every(i => c.bins[i[1]]) && new Set(c.items.map(i => i[1])).size === c.bins.length, at);
      else assert.fail('unknown type in ' + at);
    }
  }
});
test('every photo exists, is not huge, and names its author and licence', () => {
  for (const [id, list] of Object.entries(photos)) for (const p of list) {
    const l = lessons.find(x => x.id === id), at = `${id}: ${p.file}`; assert.ok(l?.study[p.at], at);
    for (const k of ['alt', 'text', 'by', 'lic']) assert.ok(p[k]?.length > 2, `${at} has no ${k}`);
    assert.ok(p.look?.length === 2 && p.look[0].endsWith('?'), at + ' has no question');
    assert.match(p.page, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/, at); assert.match(p.lic, /^(CC0|CC BY|Public domain)/, at);
    assert.ok(fs.statSync(new URL('../app/media/' + p.file, import.meta.url)).size < 700_000, at);
  }
  for (const [id, v] of Object.entries(videos)) assert.ok(lessons.some(l => l.id === id) && /^[\w-]{11}$/.test(v.id) && v.title && v.by, id);
});
