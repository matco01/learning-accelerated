// The arcade: every game and every code mission, open from the start.
import { h, inline } from '../ui.js';
import { icon } from '../icons.js';
import { state, key } from '../store.js';
import { units, lessons, trackById } from '../content/index.js';
import { subjectTabs } from '../subjects.js';
import { shops } from '../content/workshops/index.js';
import { unitById } from '../content/index.js';
import { films } from '../films.js';
import { screen, seconds, small, growth } from '../film.js';
import { deck } from '../deck.js';
import { missionCard, stars } from '../mission.js';
const all = () => lessons.flatMap(l => l.builds.map(b => ({ l, b, k: key(b) })));
function still(l) { const f = films[l.id], sc = f[Math.min(f.length - 1, 2)], { cv, g } = screen(''); cv.setAttribute('aria-hidden', 'true'); requestAnimationFrame(() => { if (!cv.isConnected) return; if (small()) g.grow = growth(sc, cv); g.clear(); sc.draw(g, 0.9, seconds(sc) * 0.9, false); }); return cv; }
export function arcade(id, onLeave) {
  const x = id && all().find(a => a.k === id);
  if (x) { const d = deck({ cards: [missionCard(x.l, x.b, { again: true })], onfinish: () => { location.hash = '#/arcade'; } }); onLeave(d.stop); queueMicrotask(d.begin); return h('div', { class: 'player ' + x.l.track }, h('header', { class: 'playtop' }, h('a', { class: 'iconbtn', href: '#/arcade', 'aria-label': 'Back to the arcade' }, icon('close')), h('span', { class: 'playname wide' }, x.l.short), h('a', { class: 'btn small quiet', href: `#/lesson/${x.l.id}/1` }, 'Open the lesson')), h('div', { class: 'scroller' }, d.el)); }
  const track = trackById[id] ? id : '', list = all().filter(a => !track || a.l.track === track), games = list.filter(a => a.b.kind === 'sim'), code = list.filter(a => a.b.kind === 'code'), got = list.reduce((n, a) => n + (state.stars[a.k] || 0), 0);
  return h('div', { class: 'page wide' }, h('h1', {}, 'Arcade'), h('p', { class: 'intro' }, h('b', { class: 'gotstars' }, icon('star'), `${got} of ${list.length * 3}`), ' One star for solving it, one for predicting right, one for the best solution.'), subjectTabs(track, x => '#/arcade' + (x ? '/' + x : ''), 'All'),
    shops.some(w => !track || unitById[w.id].track === track) ? h('section', {}, h('h2', {}, 'Workshops'), h('p', { class: 'soft' }, 'Bigger things in several steps, without answers to choose from.'), h('ul', { class: 'topics' }, shops.filter(w => !track || unitById[w.id].track === track).map(w => { const r = state.shops[w.id], n = Object.keys(r?.steps || {}).length; return h('li', {}, h('a', { href: '#/workshop/' + w.id, class: unitById[w.id].track }, icon('bench'), h('span', {}, h('b', {}, w.name), r?.doneAt ? 'Finished' : n ? `Step ${n + 1} of ${w.steps.length}` : w.time))); }))) : null,
    units.filter(u => !track || u.track === track).map(u => { const g = games.filter(a => a.l.unit === u.id); return h('section', { class: u.track }, h('h2', {}, u.name), h('ul', { class: 'games' }, g.map(a => h('li', {}, h('a', { href: '#/arcade/' + a.k }, still(a.l), h('b', {}, a.b.title), stars(state.stars[a.k] || 0)))))); }),
    code.length ? h('section', {}, h('h2', {}, 'Expert room: write it yourself'), h('p', { class: 'soft' }, 'Real JavaScript, typed by hand, checked by tests. Hints are there when you need them.'), h('ul', { class: 'topics' }, code.map(a => h('li', {}, h('a', { href: '#/arcade/' + a.k, class: a.l.track }, icon('code'), h('span', {}, h('b', {}, a.b.title), a.l.short), stars(state.stars[a.k] || 0)))))) : null);
}
