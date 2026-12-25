// One card at a time: a body, a progress bar, and a footer with feedback and one main button.
// A card is a function (api) => element. It calls api.ok() or api.result() when the learner may go on.
import { h, fill, inline, rich, btn, calm } from './ui.js';
import { icon } from './icons.js';
import { sfx } from './fx.js';
import { newQuestion } from './focus.js';
export function deck({ cards, start = 0, onmove = () => {}, onfinish = () => {} }) {
  let at = start, leave = [], action = null, list = [...cards];
  const bar = h('i'), body = h('div', { class: 'deckbody', tabindex: '-1' }), note = h('div', { class: 'note', role: 'status' }), acts = h('div', { class: 'acts' }), foot = h('footer', { class: 'deckfoot' }, h('div', { class: 'footin' }, note, acts));
  const el = h('div', { class: 'deck' }, h('div', { class: 'deckbar', hidden: cards.length < 2, role: 'progressbar', 'aria-label': 'Progress', 'aria-valuemin': 0, 'aria-valuemax': 100 }, bar), body, foot);
  const main = (label, f, on = true, cls = 'primary') => { action = on ? f : null; const b = btn(label, () => action?.(), cls + ' main', { disabled: !on }); return b; };
  const clean = () => { leave.forEach(f => f()); leave = []; };
  const next = () => { sfx('tap'); at++; if (at >= list.length) { clean(); onfinish(); } else show(); };
  const api = {
    next, get index() { return at; }, get total() { return list.length; }, onleave: f => leave.push(f), add: (...c) => { list.push(...c); progress(); }, then: (...c) => { list.splice(at + 1, 0, ...c); progress(); },
    wait: (label = 'Continue', extra = null) => fill(acts, extra, main(label, next, false)),
    ok: (label = 'Continue', extra) => { fill(acts, extra, main(label, next)); },
    cta: (label, f, on = true, extra = null, cls = 'primary') => { fill(acts, extra, main(label, f, on, cls)); },
    actions: (...b) => { action = null; fill(acts, b); },
    hush: () => { fill(note); foot.className = 'deckfoot'; },
    // Right or wrong, one short reason, and the full text for those who want it. open: the learner said "I don't know", which is not a mistake.
    result(good, title, text, more, label, { points = null, link = null, open: honest = false } = {}) {
      sfx(good ? 'good' : honest ? 'flip' : 'bad'); foot.className = 'deckfoot ' + (good ? 'good' : honest ? 'honest' : 'bad');
      const open = more ? h('button', { type: 'button', class: 'link', onclick: e => { const t = h('div', { class: 'moretext' }, more()); e.currentTarget.replaceWith(t); } }, 'Tell me more') : null;
      fill(note, h('span', { class: 'mark' }, icon(good ? 'check' : honest ? 'discover' : 'close')), h('div', {}, h('strong', {}, title), points, text ? h('p', {}, inline(text)) : null, open, link)); api.ok(label);
      // The bar at the bottom has just grown. The right answer must not stay hidden behind it.
      const right = good ? null : body.querySelector('.opt.right'); if (right) { right.style.scrollMarginBottom = foot.offsetHeight + 14 + 'px'; right.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); }
    },
  };
  const progress = () => { const p = Math.round(at / list.length * 100); bar.style.width = p + '%'; bar.parentNode.setAttribute('aria-valuenow', p); };
  function show() { newQuestion(); clean(); api.hush(); api.wait(); onmove(at); progress(); body.className = 'deckbody'; const c = list[at](api); fill(body, c); void body.offsetWidth; body.classList.add('enter'); el.closest('.scroller')?.scrollTo(0, 0); window.scrollTo(0, 0); body.focus({ preventScroll: true }); }
  const onkey = e => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return; const t = e.target, typing = /^(TEXTAREA|INPUT|SELECT)$/.test(t.tagName) && t.type !== 'range';
    if (e.key === 'Enter' && !typing && (t.tagName !== 'BUTTON' || t.disabled) && t.tagName !== 'A' && !t.closest('svg') && action) { e.preventDefault(); action(); }
    else if (/^[1-9]$/.test(e.key) && !typing) { const b = [...el.querySelectorAll('[data-key]')].find(b => b.dataset.key === e.key && !b.disabled); if (b) { e.preventDefault(); b.click(); } }
  };
  document.addEventListener('keydown', onkey);
  return { el, begin: show, stop() { clean(); document.removeEventListener('keydown', onkey); } };
}
// The first sentences of a text, and the rest on request.
export function brief(text, min = 70) { const s = text.replace(/\n+/g, ' ').match(/[^.!?]+[.!?]+["']?(?=\s|$)|.+$/g) || [text]; let out = ''; for (const x of s) { out += x; if (out.length >= min) break; } out = out.trim(); return [out, out.length < text.trim().length - 5 ? () => rich(text) : null]; }
