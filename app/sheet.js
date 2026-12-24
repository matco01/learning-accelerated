// The sheet: everything about one lesson on one page, like a page in a notebook. Everything the app asks is on it.
import { h, fill, inline, btn } from './ui.js';
import { icon } from './icons.js';
import { rec, save, state } from './store.js';
import { LABELS, unitById } from './content/index.js';
import { bank, pics } from './content/bank.js';
import { films } from './films.js';
import { still, scenePlayer } from './film.js';
const cap = t => t[0].toUpperCase() + t.slice(1), dot = t => /[.!?]$/.test(t) ? t : t + '.';
export const picOf = (l, j) => { const i = pics[l.id][j]; return i === null || i === undefined ? null : films[l.id][i]; };
const part = (name, cls, ...kids) => h('section', { class: 'part ' + cls }, h('h3', {}, name), kids);
// hid marks what the "cover" button hides. Tapping a covered line shows it.
const hid = (tag, ...kids) => h(tag, { class: 'hid' }, kids);

export function sheet(l, { note = true } = {}) {
  const b = bank[l.id], r = state.lessons[l.id], end = LABELS[l.end];
  const mine = note ? h('textarea', { rows: 2, class: 'ownnote', 'aria-label': 'Your own note on this sheet', placeholder: 'Your own note: a picture in your head, a question, something to remember.', value: r?.note || '', oninput: e => { rec(l.id).note = e.target.value; save(); } }) : null;
  const el = h('article', { class: `sheet ${l.track}` },
    h('header', {}, h('span', { class: 'corner' }, icon(l.id)), h('p', { class: 'sheetunit' }, unitById[l.unit].name), h('h2', {}, l.short), h('p', { class: 'inshort' }, inline(l.answer))),
    h('div', { class: 'steps' }, b.steps.map((s, j) => { const p = picOf(l, j); return h('section', { class: 'step' }, h('h3', {}, l.study[j].h), p ? h('button', { type: 'button', class: 'stillbtn', 'aria-label': `Play the scene: ${l.study[j].h}`, title: 'Play this scene', onclick: () => playScene(p) }, still(p), icon('playing')) : null, h('ul', {}, s.l.map(x => h('li', {}, inline(x)))), h('p', { class: 'like' }, s.k)); })),
    h('div', { class: 'cols' },
      h('div', {},
        part('Words', 'words', h('dl', {}, b.terms.map(([t, d]) => h('div', {}, h('dt', {}, cap(t)), hid('dd', d))))),
        b.forms.length ? part('Formulas and numbers', 'forms', h('dl', {}, b.forms.map(([n, f, x]) => h('div', {}, h('dt', {}, n), hid('dd', h('b', {}, f), h('span', {}, x)))))) : null),
      h('div', {},
        part('From cause to effect', 'chain', h('ol', {}, l.play.chain.map(c => h('li', {}, c)))),
        part('Easy to get wrong', 'wrongs', h('ul', {}, b.lies.map(([w, g]) => h('li', {}, h('b', {}, w), hid('span', dot(g))))))),
      h('div', {},
        part('Remember', 'facts', h('ul', {}, b.facts.map(f => h('li', {}, f)))),
        h('div', { class: 'idealine' }, h('b', {}, l.play.idea.name), h('span', {}, dot(l.play.idea.rule) + ' ' + l.play.idea.seen)),
        h('div', { class: 'groundline' }, h('b', {}, l.maker.who), h('span', {}, dot(l.maker.o[0]))),
        h('div', { class: 'groundline' }, h('b', {}, `At the bottom: ${end.name.toLowerCase()}`), h('span', {}, inline(l.endNote))))),
    mine);
  el.addEventListener('click', e => { const x = e.target.closest('.hid'); if (x && el.classList.contains('covered')) x.classList.toggle('shown'); });
  return el;
}
export function coverButton(el) { const b = btn('Cover the answers', () => { const on = el.classList.toggle('covered'); el.querySelectorAll('.shown').forEach(x => x.classList.remove('shown')); b.textContent = on ? 'Show everything' : 'Cover the answers'; b.setAttribute('aria-pressed', String(on)); }, 'small', { 'aria-pressed': 'false', title: 'Hides the answers. Say one, then tap it to check.' }); return b; }
export function dialog(cls, label, tools, body, onclose = () => {}) {
  const d = h('dialog', { class: cls, 'aria-label': label }, h('div', { class: 'peekbar' }, tools, h('button', { type: 'button', class: 'iconbtn', 'aria-label': 'Close', onclick: () => d.close() }, icon('close'))), body);
  d.addEventListener('close', () => { onclose(); d.remove(); }); d.addEventListener('click', e => { if (e.target === d) d.close(); }); document.body.append(d); d.showModal(); d.scrollTop = 0; return d;
}
function playScene(scene) { const p = scenePlayer(scene); dialog('peek film', 'Scene', null, p.el, p.stop); }
// The sheet on top of whatever is open, for a quick look.
export function peek(l) { const page = sheet(l, { note: false }); return dialog('peek', `Sheet: ${l.short}`, coverButton(page), page); }
