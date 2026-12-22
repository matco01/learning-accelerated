// Shows the rating: a small counter for the top of a player, and what an answer was worth.
import { h, calm } from './ui.js';
import { state, today } from './store.js';
import { titleOf, settled, START } from './core/rating.js';
let live = null;
export const shown = () => Math.round(state.rating.r);
// Fewer than ten answers say little, so the number carries a question mark until then.
export const rated = x => (x && x.n ? Math.round(x.r) + (settled(x, today()) ? '' : '?') : 'not rated');
export function chip() { const num = h('b', {}, shown()), el = h('a', { class: 'rankchip', href: '#/progress', 'aria-label': 'Your rating' }, num, h('span', {}, titleOf(state.rating).name)); live = { el, num, title: el.lastChild, at: shown() }; return el; }
// Counts to the new value, so that the change can be seen.
export function moved(m) {
  if (!m || !live) return; const { el, num, title } = live, from = live.at, to = live.at = m.after; title.textContent = titleOf(state.rating).name;
  el.classList.remove('up', 'down'); void el.offsetWidth; if (m.change) el.classList.add(m.change > 0 ? 'up' : 'down'); if (calm() || from === to) { num.textContent = to; return; }
  const t0 = performance.now(), mine = live, step = now => { if (live !== mine || mine.at !== to) return; const p = Math.min(1, (now - t0) / 600); num.textContent = Math.round(from + (to - from) * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
}
export const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '±') + Math.abs(n);
export const points = m => m ? h('span', { class: 'points ' + (m.change > 0 ? 'up' : m.change < 0 ? 'down' : ''), 'aria-label': `Rating ${signed(m.change)}` }, signed(m.change)) : null;
export const bar = (part, cls = '') => h('span', { class: 'rbar ' + cls, 'aria-hidden': 'true' }, h('i', { style: `width:${Math.round(part * 100)}%` }));
// The card with number, title and the way to the next title.
export function rankCard({ link = true } = {}) {
  const R = state.rating, t = titleOf(R), body = [h('div', { class: 'ranktop' }, h('b', { class: 'ranknum' }, R.n ? rated(R) : START), h('div', {}, h('strong', {}, t.name), h('span', {}, R.n ? nextLine(t) : 'Your rating starts here. Answer questions and it moves.'))), bar(R.n ? t.part : 0)];
  return link ? h('a', { class: 'rankcard', href: '#/progress' }, body) : h('div', { class: 'rankcard' }, body);
}
export function nextLine(t) { if (!t.next) return 'The highest title there is.'; const need = []; if (t.r < t.next.at) need.push(`${t.next.at - t.r} points`); if (t.topics < t.next.topics) { const n = t.next.topics - t.topics; need.push(`${n} more ${n === 1 ? 'topic' : 'topics'}`); } return `${need.join(' and ')} to ${t.next.name}`; }
