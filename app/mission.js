// A mission: a short briefing with a prediction, the game itself, and stars at the end.
import { h, fill, inline, btn, shuffle } from './ui.js';
import { icon } from './icons.js';
import { sfx, sparks } from './fx.js';
import { options } from './cards.js';
import { state, save, rec, key, answer } from './store.js';
import { predicted, solved, best } from './core/moments.js';
import { moved, points, together } from './rank.js';
import { sims } from './sims/index.js';
import { codeMission } from './code.js';
export const stars = (n, max = 3) => h('span', { class: 'stars', role: 'img', 'aria-label': `${n} of ${max} stars` }, Array.from({ length: max }, (_, i) => icon('star', i < n ? 'lit' : '')));
export function mountSim(root, build, data, done) {
  const box = h('div', { class: 'sim' }); root.append(box);
  try { return sims[build.id](box, { build, data, lab: state.lab, save, done }) || (() => {}); }
  catch (e) { console.error(e); fill(box, h('p', { class: 'simnote' }, 'This simulator stopped working: ' + e.message)); return () => {}; }
}
export const missionCard = (l, b, { again = false, onwin = () => {} } = {}) => api => {
  const r = rec(l.id), k = key(b), d = (r.builds[k] ||= { data: {} }), p = l.play.predict[k], root = h('div', { class: 'mission is-' + b.kind });
  d.data ||= {}; const skip = again ? null : btn(b.kind === 'code' ? 'Go on without it' : 'Skip for now', api.next, 'quiet');
  const play = () => {
    const place = h('div', { class: 'gameplace' }), won = h('div'); let over = false; if (d.done && !again) api.ok(); else api.actions(skip);
    fill(root, h('div', { class: 'missionhead' }, h('h1', {}, b.title), stars(state.stars[k] || 0)), h('p', { class: 'goal' }, inline(b.goal)), place, won);
    // bonus is false when the game was solved, but not in the best way.
    const done = (bonus = true, tip = 'There is an even better solution.') => {
      if (over) return; over = true; const said1 = p && p.a !== null && d.pick !== undefined, pred = !said1 || d.pick === p.a, n = 1 + (pred ? 1 : 0) + (bonus ? 1 : 0), before = state.stars[k] || 0, code = b.kind === 'code', guess = said1 && predicted(l, k, p.o.length); state.stars[k] = Math.max(before, n); d.done = true;
      // The prediction counts once. Solving the game shows that you can build it, and the best solution shows more.
      const m = together([guess && !state.asked[guess.id] && answer(guess, pred, { free: true }), answer(solved(l, k, code, b.d), true, { free: true }), bonus && !code && answer(best(l, k), true, { free: true })]); moved(m); save(); onwin(n);
      setTimeout(() => { sfx('win'); sparks(place); }, 150); fill(root.querySelector('.missionhead'), h('h1', {}, b.title), stars(state.stars[k]));
      const said = p && d.pick !== undefined && p.a !== null ? (d.pick === p.a ? 'Your prediction was right.' : `You predicted "${p.o[d.pick]}". It was "${p.o[p.a]}". Remember this one.`) : '';
      api.result(true, `Mission complete: ${n} of 3 stars`, `${said}${bonus ? '' : ' ' + tip}`.trim(), null, undefined, { points: points(m) }); fill(won, h('div', { class: 'donebox' }, icon('check'), 'Mission complete. You can keep playing, or go on.')); root.querySelector('.donebox').scrollIntoView({ block: 'nearest' });
    };
    if (b.kind === 'code') codeMission(place, b, d, done); else api.onleave(mountSim(place, b, d.data, done));
  };
  if (d.started || !p) play();
  else {
    api.actions(skip); fill(root, h('div', { class: 'briefing' }, h('span', { class: 'badge' }, icon(b.kind === 'code' ? 'code' : 'play')), h('p', { class: 'eyebrow' }, b.kind === 'code' ? b.d ? 'Extra, if you like: write it yourself' : 'Extra for experts: write real code' : 'Mission'), h('h1', { class: 'ask' }, b.title), h('p', { class: 'goal' }, inline(b.goal)), b.kind === 'code' && !again ? h('p', { class: 'soft' }, 'Nobody needs this to understand the lesson. Reading code is enough.') : null,
      h('div', { class: 'predict' }, h('h2', { class: 'ask small' }, inline(p.q || b.predict)), h('p', { class: 'soft' }, p.a === null ? 'Choose one. There is no wrong answer here.' : 'Predict first. You will find out by playing.'), h('div', { class: 'opts' }, shuffle(p.o.map((o, i) => [o, i])).map(([o, i], n) => h('button', { type: 'button', class: 'opt', 'data-key': String(n + 1), 'data-i': String(i), onclick: () => { d.pick = i; d.predict = o; d.started = true; save(); sfx('tap'); play(); } }, h('kbd', { 'aria-hidden': 'true' }, String(n + 1)), h('span', {}, o)))))));
  }
  return root;
};
