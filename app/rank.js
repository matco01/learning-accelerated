// Shows the rating: the number at the top, what an answer was worth, and a dial for each topic.
import { h, s, calm } from './ui.js';
import { state, today, notCounted } from './store.js';
import { SKILLS, KINDS, titleOf, total, scale, scaled, brings, pointsOf, todayOf, knownOf, partsOf, levelOf, since, margin, started } from './core/rating.js';
import { roots, ROOTS, isDue } from './core/coach.js';
import { challengesFor } from './content/challenges/index.js';
let live = null;
// sum: the plain points of all topics, or of some. rating: the same on the scale, which is the number people see. gain: what some points in topics bring there.
export const sum = ids => total(state.rating, today(), ids && ids.filter(id => state.rating.topics[id])), rating = ids => scaled(sum(ids)), gain = more => brings(sum(), more), topicOf = id => state.rating.topics[id], pointsIn = id => pointsOf(topicOf(id), today()), nowIn = id => todayOf(topicOf(id), today()), knownIn = id => knownOf(topicOf(id), today());
// How far the sum may be off, up or down.
export const off = ids => margin(state.rating, today(), ids && ids.filter(id => state.rating.topics[id]));
export const num = n => Math.round(n).toLocaleString('en');
export function chip() { const now = rating(), n = h('b', {}, num(now)), el = h('a', { class: 'rankchip', href: '#/progress', 'aria-label': 'Your rating' }, n, h('span', {}, titleOf(now).name)); live = { el, n, title: el.lastChild, at: now }; return el; }
// Counts from one number to another, so that the change can be seen.
// Only the last call counts: an older one that is still running stops.
export function count(el, from, to, ms = 600, show = num) { const nr = el.counting = (el.counting || 0) + 1; if (calm() || from === to) { el.textContent = show(to); return; } const t0 = performance.now(), step = now => { if (el.counting !== nr) return; const p = Math.min(1, Math.max(0, (now - t0) / ms)); el.textContent = show(from + (to - from) * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
export function moved(m) {
  if (!m || !live) return; const { el, n, title } = live, from = live.at, now = scaled(m.after); live.at = now; title.textContent = titleOf(now).name; el.classList.remove('up', 'down'); void el.offsetWidth; if (m.change) el.classList.add(m.change > 0 ? 'up' : 'down'); count(n, from, now);
  document.querySelectorAll(`.dial[data-topic="${m.topic.id}"]`).forEach(d => setDial(d, m.topic.after));
}
// Several changes at once, for example a prediction and the game after it, shown as one.
export function together(list) { const all = list.filter(Boolean); return all.length ? { good: true, before: all[0].before, after: all.at(-1).after, change: all.at(-1).after - all[0].before, exact: all.reduce((a, m) => a + m.exact, 0), topic: { id: all[0].topic.id, before: all[0].topic.before, after: all.at(-1).topic.after }, skill: all[0].skill } : null; }
export const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '±') + Math.abs(n);
// What an answer was worth on the scale. A right answer to something easy can be worth less than one point.
export function points(m) { if (!m) return notCounted() ? h('span', { class: 'awaynote' }, 'Only practice, because you left the window') : null; const change = scaled(m.after) - scaled(m.before), exact = scale(m.before + m.exact) - scale(m.before), small = !change && Math.abs(exact) >= 0.05, t = small ? signed(Number(exact.toFixed(1))) : signed(change), up = change || exact; return h('span', { class: 'points ' + (up > 0.04 ? 'up' : up < -0.04 ? 'down' : ''), 'aria-label': `Rating ${t}` }, t); }
export const bar = (part, cls = '') => h('span', { class: 'rbar ' + cls, 'aria-hidden': 'true' }, h('i', { style: `width:${Math.round(Math.max(0, Math.min(1, part)) * 100)}%` }));

// The dial of a topic: how many of its 100 points are yours, which means what is left in a month. The pale part is there today as well, but will fade without a recall.
const ARC = 100.53, dialText = (p, now) => `${p} of 100${now > p ? `, ${now} today` : ''}`;
const setDial = (d, p) => { const now = Math.max(p, nowIn(d.dataset.topic)); d.classList.toggle('none', !p && !now); d.querySelector('.won').style.strokeDashoffset = ARC * (1 - p / 100); d.querySelector('.faded').style.strokeDashoffset = ARC * (1 - now / 100); const b = d.querySelector('b'); if (b) count(b, +b.textContent || 0, p, 500); d.setAttribute('aria-label', dialText(p, now)); };
export function dial(id, { size = 44, from = null, number = true } = {}) {
  const p = from ?? pointsIn(id), now = Math.max(p, from === null ? nowIn(id) : 0), ring = (cls, v) => { const c = s('circle', { cx: 18, cy: 18, r: 16, class: cls, 'stroke-dasharray': ARC }); c.style.strokeDashoffset = ARC * (1 - v / 100); return c; };
  return h('span', { class: `dial ${p || now ? '' : 'none'}`, role: 'img', 'aria-label': dialText(p, now), title: now > p ? `${now} of 100 today, ${p} still in a month` : null, 'data-topic': id, style: `--size:${size}px` }, s('svg', { viewBox: '0 0 36 36', 'aria-hidden': 'true' }, s('circle', { cx: 18, cy: 18, r: 16, class: 'all' }), ring('faded', now), ring('won', p)), number ? h('b', {}, p) : null);
}
export const turn = (d, p) => requestAnimationFrame(() => requestAnimationFrame(() => setDial(d, p)));
export const isFading = id => isDue(topicOf(id), today());
// Three lights: how long a topic stays by now. For days, for weeks, for months.
export const lights = id => { const n = roots(topicOf(id)), t = n ? `stays for ${ROOTS[n - 1][1]}` : started(topicOf(id)) ? 'still fresh, recall it soon' : 'not started'; return h('span', { class: 'pips', role: 'img', 'aria-label': t, title: t }, ROOTS.map((_, i) => h('i', { class: i < n ? 'on' : '' }))); };
// The six kinds of thinking in one topic. low marks the one that is missing most.
export function kindList(id, low = null) {
  const T = topicOf(id), p = partsOf(T, today()), open = KINDS.filter(k => !T?.k[k]?.[2]);
  return h('div', { class: 'kindbox' }, h('ul', { class: 'kinds' }, KINDS.map(k => h('li', { class: open.includes(k) ? 'unshown' : k === low ? 'low' : null }, h('span', {}, SKILLS[k].name), bar(p[k] / SKILLS[k].max), h('span', {}, `${p[k]} of ${SKILLS[k].max}`)))), open.length && open.length < KINDS.length ? h('p', { class: 'soft palenote' }, 'Pale means: not shown yet. It counts half until you show it.') : null, T && !T.o ? h('p', { class: 'soft palenote' }, `${SKILLS.build.own} of the ${SKILLS.build.max} points for building come from an open challenge. `, challengesFor(id)[0] ? h('a', { href: '#/challenge/' + challengesFor(id)[0].id }, challengesFor(id)[0].name) : 'The one for this topic is not made yet.') : null);
}
export const level = id => levelOf(pointsIn(id));

// Small, for the side of a wide screen.
export function sideRank() { const now = rating(), t = titleOf(now), week = since(state.rating, today()); return state.rating.n ? h('a', { class: 'siderate dark', href: '#/progress' }, h('b', {}, num(now)), week.change ? h('em', {}, `${signed(week.change)} in 7 days`) : null, h('strong', {}, t.name), bar(t.part), h('span', {}, nextLine(t))) : null; }
export const nextLine = t => t.next ? `${num(t.next.at - t.r)} ${t.next.at - t.r === 1 ? 'point' : 'points'} to ${t.next.name}` : 'The highest title there is.';
