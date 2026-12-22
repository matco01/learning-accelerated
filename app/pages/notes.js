// Everything about one lesson to look up again: full texts, photos, video and links.
import { h, fill, rich, inline } from '../ui.js';
import { icon } from '../icons.js';
import { byId, lessons, units, LABELS } from '../content/index.js';
import { photos, videos } from '../content/media.js';
import { ideaCard } from '../lesson.js';
function outside(v) { const box = h('div', { class: 'outside' }); box.append(h('button', { type: 'button', class: 'opt', onclick: () => fill(box, h('iframe', { src: `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1`, title: v.title, allow: 'autoplay; encrypted-media; fullscreen', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin' }), h('p', { class: 'soft' }, 'If it does not play here, ', h('a', { href: `https://www.youtube.com/watch?v=${v.id}`, target: '_blank', rel: 'noopener noreferrer' }, 'open it on YouTube'), '.')) }, icon('play'), h('span', {}, h('b', {}, v.title), ` ${v.by}, on YouTube. Needs the internet.`))); return box; }
export function notes(id) {
  const l = byId[id];
  if (!l) return h('div', { class: 'page' }, h('h1', {}, 'Library'), h('p', { class: 'intro' }, 'The full texts behind the lessons, for looking things up.'), units.map(u => h('section', { class: u.track }, h('h2', {}, u.name), h('ul', { class: 'topics' }, u.ids.map(x => h('li', {}, h('a', { href: '#/notes/' + x, class: u.track }, icon(x), h('span', {}, h('b', {}, byId[x].short), byId[x].title))))))));
  const pics = i => (photos[id] || []).filter(p => p.at === i).map(p => h('figure', { class: 'notephoto' }, h('img', { src: '/media/' + p.file, alt: p.alt, loading: 'lazy' }), h('figcaption', {}, p.text, ' ', h('b', {}, p.look[0]), ' ', p.look[1], ' ', h('a', { href: p.page, target: '_blank', rel: 'noopener noreferrer' }, `Photo: ${p.by}, ${p.lic}`))));
  return h('article', { class: `page notes ${l.track}` }, h('p', { class: 'crumb' }, h('a', { href: '#/notes' }, 'Library'), ' / ', l.short), h('h1', {}, l.title), h('p', { class: 'intro' }, inline(l.answer)), h('div', { class: 'endacts left' }, h('a', { class: 'btn primary', href: `#/lesson/${id}/1` }, 'Open the lesson'), h('a', { class: 'btn', href: '#/practice/' + id }, 'Practise')), l.study.map((x, i) => h('section', {}, h('h2', {}, x.h), rich(x.t), pics(i))),
    h('section', {}, h('h2', {}, 'Down to the bottom'), h('ol', { class: 'whylist' }, l.whys.map(w => h('li', {}, h('h3', {}, inline(w.q)), rich(w.a)))), h('p', {}, h('b', {}, LABELS[l.end].name + '. '), inline(l.endNote))), h('section', {}, h('h2', {}, 'A common mistake'), h('p', {}, h('s', {}, l.trap.wrong)), h('p', {}, inline(l.trap.right))), h('section', {}, h('h2', {}, 'The principle'), ideaCard(l)),
    videos[id] || l.more?.length ? h('section', {}, h('h2', {}, 'Go further'), videos[id] ? outside(videos[id]) : null, l.more?.length ? h('ul', {}, l.more.map(m => h('li', {}, m.u ? h('a', { href: m.u, target: '_blank', rel: 'noopener noreferrer' }, m.t) : m.t))) : null) : null);
}
