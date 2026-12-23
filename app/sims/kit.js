// What all games share: readings, a status line, and a row of levels.
import { h, fill, btn } from '../ui.js';
import { icon } from '../icons.js';
import { sfx, sparks } from '../fx.js';
export const read = (label, value, cls = '') => h('div', { class: 'reading ' + cls }, h('span', {}, label), h('b', {}, value));
// A finger that starts on one of these parts of a drawing moves the part, and does not scroll the page. Browsers ignore touch-action inside a drawing.
export const grab = (svg, parts) => svg.addEventListener('touchstart', e => { if (e.target.closest?.(parts)) e.preventDefault(); }, { passive: false });
export const note = (t = '') => h('p', { class: 'simnote', role: 'status' }, t);
export const say = (el, text, cls = '') => { el.textContent = text; el.className = 'simnote ' + cls; };
export const nice = n => Math.round(n).toLocaleString('en');

// Plays a list of levels one after the other. play(box, level, win, index) may return a cleanup function.
// win(text, clean, tip): clean means solved in the best way. When every level is solved the mission is done.
export function levels(root, ctx, list, play) {
  const d = ctx.data; d.ok ||= {}; d.clean ||= {}; let at = list.findIndex((_, i) => !d.ok[i]), stop = () => {}; if (at < 0) at = 0;
  const tabs = h('div', { class: 'ladder', role: 'group', 'aria-label': 'Levels', hidden: list.length < 2 }), goal = h('p', { class: 'goal' }), box = h('div'), end = h('div'); root.append(tabs, goal, box, end);
  const tab = () => fill(tabs, list.map((l, i) => h('button', { type: 'button', class: `rung ${d.ok[i] ? 'done' : ''}`, 'aria-pressed': String(i === at), disabled: i > 0 && !d.ok[i] && !d.ok[i - 1], onclick: () => open(i) }, h('i', {}, d.ok[i] ? icon('check') : i + 1), h('span', {}, l.name))));
  function open(i) {
    stop(); at = i; let over = false; const l = list[i]; tab(); goal.textContent = l.goal; fill(end); box.replaceChildren();
    const win = (text, clean = true, tip = '') => {
      if (over) return; over = true; d.ok[i] = true; d.clean[i] = d.clean[i] || !!clean; if (d.clean[i]) tip = ''; ctx.save(); tab(); const next = list[i + 1], all = list.every((_, k) => d.ok[k]);
      fill(end, h('div', { class: 'winbox' }, icon('check'), h('div', {}, h('p', {}, text), tip ? h('p', { class: 'soft' }, tip) : null), next ? btn(`Next: ${next.name}`, () => open(i + 1), 'primary', { class: 'btn primary nextlevel' }) : null));
      if (all) ctx.done(list.every((_, k) => d.clean[k]), tip || 'Some levels have a better solution.'); else { sfx('good'); sparks(tabs.children[i], 18); } end.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    stop = play(box, l, win, i) || (() => {});
  }
  open(at); return () => stop();
}
// A plus and minus control with a number between.
export function stepper(label, cls, value, max, change) {
  let v = value; const out = h('b', { 'aria-live': 'polite' }, v), set = x => { const n = Math.max(0, Math.min(max, x)); if (n === v) return; const up = n > v; v = n; out.textContent = v; less.disabled = !v; more.disabled = v === max; sfx('step'); change(v, up); };
  const less = h('button', { type: 'button', class: 'key', 'aria-label': `One ${label} less`, disabled: !v, onclick: () => set(v - 1) }, '−'), more = h('button', { type: 'button', class: 'key', 'aria-label': `One ${label} more`, onclick: () => set(v + 1) }, '+');
  return h('div', { class: 'stepper ' + cls }, h('span', {}, h('i'), label + 's'), h('div', {}, less, out, more));
}
