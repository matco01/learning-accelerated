import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { lessons, tracks, LABELS, allCards } from '../app/content/index.js';
import { missions } from '../app/core/missions.js';
import { LEVELS } from '../app/core/logic.js';
import checks from '../app/content/checks.js';
import { photos, videos } from '../app/content/media.js';
test('every lesson is complete and points to things that exist', () => {
  const simSource = ['hardware', 'software', 'ai', 'gatelab'].map(f => fs.readFileSync(new URL(`../app/sims/${f}.js`, import.meta.url), 'utf8')).join('\n');
  const ids = new Set();
  for (const l of lessons) {
    assert.ok(!ids.has(l.id), 'duplicate ' + l.id); ids.add(l.id);
    assert.ok(tracks.some(t => t.id === l.track) && LABELS[l.end], l.id);
    for (const k of ['short', 'title', 'hook', 'answer', 'endNote']) assert.ok(l[k]?.length > 3, `${l.id}.${k}`);
    assert.ok(l.whys.length >= 5 && l.study.length >= 3 && l.cards.length >= 4 && l.challenges.length === 2 && l.builds.length && l.explain.points.length >= 4 && l.trap.wrong && l.trap.right, l.id);
    for (const j of l.explain.jargon) assert.equal(j, j.toLowerCase(), l.id);
    for (const b of l.builds) { assert.ok(b.title && b.goal && b.predict, l.id); if (b.kind === 'code') assert.ok(missions[b.id], b.id); else assert.match(simSource, new RegExp(`export function ${b.id}\\(`)); for (const v of b.levels || []) assert.ok(LEVELS.some(x => x.id === v), v); }
    const text = JSON.stringify(l); assert.equal((text.match(/\*\*/g) || []).length % 2, 0, 'unbalanced ** in ' + l.id); assert.equal(text.split('[[').length, text.split(']]').length, 'unbalanced [[ in ' + l.id);
  }
  assert.equal(Object.keys(allCards).length, lessons.reduce((n, l) => n + l.cards.length, 0));
});
test('every part of the text has a task that can be solved', () => {
  for (const l of lessons) {
    const list = checks[l.id]; assert.equal(list?.length, l.study.length, l.id + ': one task per part');
    for (const c of list) {
      const at = `${l.id}: ${c.q}`; assert.ok(c.q && c.y, at);
      if (c.type === 'pick') assert.ok(c.o.length >= 2 && c.o[c.a], at);
      else if (c.type === 'num') assert.ok(c.a >= c.min && c.a <= c.max && (!c.log || c.min > 0), at);
      else if (c.type === 'order') assert.equal(new Set(c.items).size, c.items.length, at);
      else if (c.type === 'match') assert.equal(new Set(c.pairs.map(p => p[1])).size, c.pairs.length, at);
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
    assert.match(p.page,/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/, at); assert.match(p.lic, /^(CC0|CC BY|Public domain)/, at);
    assert.ok(fs.statSync(new URL('../app/media/' + p.file, import.meta.url)).size < 700_000, at);
  }
  for (const [id, v] of Object.entries(videos)) assert.ok(lessons.some(l => l.id === id) && /^[\w-]{11}$/.test(v.id) && v.title && v.by, id);
});
