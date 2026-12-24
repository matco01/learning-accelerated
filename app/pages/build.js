// Building things: open challenges, where everything is up to the learner, and workshops, where every step is given. Games and ideas are the other two tabs.
import { h } from '../ui.js';
import { icon } from '../icons.js';
import { state, today } from '../store.js';
import { byId, unitById } from '../content/index.js';
import { shops } from '../content/workshops/index.js';
import { challenges } from '../content/challenges/index.js';
import { bestRun, handed, isBack } from '../core/designs.js';
import { designWorth } from '../core/coach.js';
import { screen, loop } from '../film.js';
import { topicOf } from '../rank.js';
import { isDone, pageHead } from '../subjects.js';

// One thing to build: its picture, what it is, and how far it is. The pictures only move while the mouse is on them, or a finger.
function card({ href, track, draw, name, about, time, gain, uses, now, done }, onLeave) {
  const { cv, g } = screen('', 480, 200), missing = uses.filter(x => !isDone(byId[x])); let stop = null; cv.setAttribute('aria-hidden', 'true');
  requestAnimationFrame(() => draw(g, 2.4)); const halt = () => { stop?.(); stop = null; }; onLeave(halt);
  return h('a', { class: `project ${track}`, href, onpointerenter: () => { stop ||= loop(t => draw(g, 2.4 + t)); }, onpointerleave: halt }, h('span', { class: 'projectpic dark' }, cv, now ? h('b', { class: done ? 'done' : '' }, done ? icon('check') : null, now) : null),
    h('span', { class: 'projecttext' }, h('b', {}, name), h('span', {}, about)),
    h('span', { class: 'projectfoot' }, gain ? h('b', { class: 'pt' }, `+${gain}`) : null, h('span', {}, time), !now && missing.length ? h('span', {}, `after ${missing.length > 1 ? `${missing.length} lessons` : byId[missing[0]].short}`) : null));
}
export function build(onLeave) {
  const day = today();
  const design = c => { const r = state.designs[c.id], best = bestRun(r), back = isBack(r, day); return card({ href: '#/challenge/' + c.id, track: unitById[c.unit].track, draw: (g, t) => c.draw(g, t), name: c.name, about: c.about, time: c.time, uses: c.uses, gain: !best || back ? Math.max(1, Math.round(c.uses.reduce((a, x) => a + designWorth(topicOf(x), day), 0))) : 0, now: back ? 'Back with new numbers' : r && !handed(r) ? 'Begun' : best ? `${Math.round(best * 100)} of 100` : '', done: best && !back && handed(r) }, onLeave); };
  const shop = w => { const r = state.shops[w.id], n = Object.keys(r?.steps || {}).length; return card({ href: '#/workshop/' + w.id, track: unitById[w.id].track, draw: (g, t) => w.draw(g, r?.d || {}, t, () => true), name: w.name, about: w.about, time: w.time, uses: w.uses, now: r?.doneAt ? 'Finished' : n ? `Step ${n + 1} of ${w.steps.length}` : '', done: !!r?.doneAt }, onLeave); };
  return h('div', { class: 'page' }, pageHead('Build', '#/build'),
    h('section', {}, h('h2', {}, 'Open challenges'), h('p', { class: 'soft' }, 'A goal and limits, and no steps. How you do it is up to you, and there is more than one way that works.'), h('div', { class: 'projects' }, challenges.map(design))),
    h('section', {}, h('h2', {}, 'Workshops'), h('p', { class: 'soft' }, 'One bigger thing, step by step, with hints when you want them. A good start before a challenge.'), h('div', { class: 'projects' }, shops.map(shop))));
}
