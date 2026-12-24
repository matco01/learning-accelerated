// The library: one sheet for every lesson, a search over all words and formulas, and the full texts.
import { h, fill, rich, inline, btn } from '../ui.js';
import { icon } from '../icons.js';
import { state } from '../store.js';
import { byId, lessons, units, trackById, LABELS } from '../content/index.js';
import { subjectTabs } from '../subjects.js';
import { bank } from '../content/bank.js';
import { photos, videos } from '../content/media.js';
import { sheet, coverButton, peek } from '../sheet.js';
import { dial } from '../rank.js';
import { courses } from './schools.js';
import { schools } from '../content/schools.js';
const cap = t => t[0].toUpperCase() + t.slice(1);
function outside(v) { const box = h('div', { class: 'outside' }); box.append(h('button', { type: 'button', class: 'opt', onclick: () => fill(box, h('iframe', { src: `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1`, title: v.title, allow: 'autoplay; encrypted-media; fullscreen', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin' }), h('p', { class: 'soft' }, 'If it does not play here, ', h('a', { href: `https://www.youtube.com/watch?v=${v.id}`, target: '_blank', rel: 'noopener noreferrer' }, 'open it on YouTube'), '.')) }, icon('play'), h('span', {}, h('b', {}, v.title), ` ${v.by}, on YouTube. Needs the internet.`))); return box; }

// Words, formulas and lesson names. Matches at the start of a word come first.
const entries = lessons.flatMap(l => [...bank[l.id].terms.map(([t, d]) => [cap(t), d, l]), ...bank[l.id].forms.map(([n, f, x]) => [n, `${f}, for example ${x}`, l])]);
export function find(text) { const q = text.trim().toLowerCase(); if (q.length < 2) return []; const rank = ([t, d]) => { const a = t.toLowerCase(); return a === q ? 0 : a.startsWith(q) ? 1 : (' ' + a).includes(' ' + q) ? 2 : a.includes(q) ? 3 : (' ' + d.toLowerCase()).includes(' ' + q) ? 4 : 9; }; return entries.map(e => [rank(e), e]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]).slice(0, 8).map(x => x[1]); }
function index(track) {
  const out = h('ul', { class: 'found', 'aria-live': 'polite' }), box = h('input', { type: 'search', class: 'wide', placeholder: 'Find a word or a formula', 'aria-label': 'Find a word or a formula', oninput: () => { const list = find(box.value); fill(out, list.map(([t, d, l]) => h('li', {}, h('button', { type: 'button', class: 'opt ' + l.track, onclick: () => peek(l) }, h('span', {}, h('b', {}, t), d), h('small', {}, l.short)))), !list.length && box.value.trim().length > 1 ? h('li', { class: 'soft' }, 'Nothing found. Try a shorter word.') : null); } });
  return h('div', { class: 'page' }, h('h1', {}, 'Library'), h('p', { class: 'intro' }, 'Every lesson on one sheet. Quick to look up, and made for printing.'), h('div', { class: 'searchbox' }, icon('search'), box), out, subjectTabs(track, x => '#/notes' + (x ? '/' + x : ''), 'All'),
    units.filter(u => !track || u.track === track).map(u => h('section', { class: u.track }, h('h2', {}, u.name), h('ul', { class: 'topics' }, u.ids.map(x => h('li', {}, h('a', { href: '#/notes/' + x, class: u.track }, icon(x), h('span', {}, h('b', {}, byId[x].short), byId[x].title), state.rating.topics[x]?.n ? dial(x, { size: 38 }) : null)))))),
    h('a', { class: 'offer', href: '#/notes/courses' }, icon('school'), h('span', {}, h('b', {}, 'University courses'), `${schools.length} free courses of MIT, Stanford and others, and which of our lessons prepare you for each lecture.`), icon('right')));
}
function full(l) {
  const pics = i => (photos[l.id] || []).filter(p => p.at === i).map(p => h('figure', { class: 'notephoto' }, h('img', { src: 'media/' + p.file, alt: p.alt, loading: 'lazy' }), h('figcaption', {}, p.text, ' ', h('b', {}, p.look[0]), ' ', p.look[1], ' ', h('a', { href: p.page, target: '_blank', rel: 'noopener noreferrer' }, `Photo: ${p.by}, ${p.lic}`))));
  return [h('p', { class: 'intro' }, inline(l.answer)),
    l.study.map((s, i) => h('section', {}, h('h2', {}, s.h), rich(s.t), pics(i))),
    h('section', {}, h('h2', {}, 'All the way down'), h('ol', { class: 'whylist' }, l.whys.map(w => h('li', {}, h('b', {}, w.q), rich(w.a)))), h('p', {}, h('b', {}, `The ground: ${LABELS[l.end].name.toLowerCase()}. `), inline(l.endNote))),
    h('section', {}, h('h2', {}, `In their place: ${l.maker.who}`), h('p', {}, l.maker.was, ' ', l.maker.q, ' ', h('b', {}, l.maker.o[0] + '.')), h('p', {}, l.maker.y), h('p', {}, h('b', {}, 'Still open today. '), l.maker.open), h('p', {}, h('a', { href: l.maker.src[1], target: '_blank', rel: 'noopener noreferrer' }, l.maker.src[0]))),
    videos[l.id] || l.more?.length ? h('section', {}, h('h2', {}, 'Go further'), videos[l.id] ? outside(videos[l.id]) : null, l.more?.length ? h('ul', {}, l.more.map(m => h('li', {}, m.u ? h('a', { href: m.u, target: '_blank', rel: 'noopener noreferrer' }, m.t) : m.t))) : null) : null];
}
export function notes(id, view) {
  const l = byId[id]; if (id === 'courses') return h('div', { class: 'page coursepage' }, h('div', { class: 'maptitle' }, h('a', { class: 'iconbtn', href: '#/notes', 'aria-label': 'Back to the library' }, icon('left')), h('h1', {}, 'University courses')), courses()); if (!l) return index(trackById[id] ? id : '');
  const long = view === 'full', page = long ? null : sheet(l), i = lessons.indexOf(l), done = state.lessons[id]?.doneAt, side = (x, name) => x ? h('a', { class: 'iconbtn', href: `#/notes/${x.id}${long ? '/full' : ''}`, 'aria-label': `${name}: ${x.short}`, title: x.short }, icon(name === 'Before' ? 'left' : 'right')) : null;
  return h('div', { class: `page notes ${long ? '' : 'sheetpage'} ${l.track}` }, h('h1', { class: 'sr' }, `${l.short}: ${long ? 'full text' : 'sheet'}`),
    h('div', { class: 'sheettools' }, h('nav', { class: 'crumb', 'aria-label': 'Sheets' }, h('a', { href: '#/notes' }, 'Library'), side(lessons[i - 1], 'Before'), h('span', {}, l.short), side(lessons[i + 1], 'Next')), h('div', { class: 'choices' }, [['', 'Sheet'], ['/full', 'Full text']].map(([v, t]) => h('a', { class: 'choice', href: `#/notes/${id}${v}`, 'aria-current': (v === '/full') === long ? 'page' : null }, t)))),
    long ? h('div', { class: 'fulltext' }, full(l)) : page,
    h('div', { class: 'endacts sheetacts' }, h('a', { class: 'btn primary main', href: done ? '#/practice/' + id : `#/lesson/${id}/1` }, done ? 'Test yourself' : 'Start this lesson'), long ? null : coverButton(page), done ? h('a', { class: 'btn small', href: `#/lesson/${id}/2` }, 'Lesson again') : null, h('a', { class: 'btn small', href: '#/arcade' + (l.builds[0] ? '/' + (l.builds[0].kind + '-' + l.builds[0].id + (l.builds[0].levels ? '-' + l.builds[0].levels[0] : '')) : '') }, 'Its game'), long ? null : btn('Print', () => window.print(), 'small quiet')));
}
