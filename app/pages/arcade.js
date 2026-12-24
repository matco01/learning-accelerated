// Every game and every code mission, open from the start.
import { h } from '../ui.js';
import { icon } from '../icons.js';
import { state, key } from '../store.js';
import { units, lessons, trackById } from '../content/index.js';
import { subjectTabs, pageHead } from '../subjects.js';
import { films } from '../films.js';
import { screen, seconds, small, growth } from '../film.js';
import { deck } from '../deck.js';
import { missionCard, stars } from '../mission.js';
const all = () => lessons.flatMap(l => l.builds.map(b => ({ l, b, k: key(b) })));
function still(l) { const f = films[l.id], sc = f[Math.min(f.length - 1, 2)], { cv, g } = screen(''); cv.setAttribute('aria-hidden', 'true'); requestAnimationFrame(() => { if (!cv.isConnected) return; if (small()) g.grow = growth(sc, cv); g.clear(); sc.draw(g, 0.9, seconds(sc) * 0.9, false); }); return cv; }
export function arcade(id, onLeave) {
  const x = id && all().find(a => a.k === id);
  if (x) { const d = deck({ cards: [missionCard(x.l, x.b, { again: true })], onfinish: () => { location.hash = '#/arcade'; } }); onLeave(d.stop); queueMicrotask(d.begin); return h('div', { class: 'player ' + x.l.track }, h('header', { class: 'playtop' }, h('a', { class: 'iconbtn', href: '#/arcade', 'aria-label': 'Back to the games' }, icon('close')), h('span', { class: 'playname wide' }, x.l.short), h('a', { class: 'btn small quiet', href: `#/lesson/${x.l.id}/1` }, 'Open the lesson')), h('div', { class: 'scroller' }, d.el)); }
  const track = trackById[id] ? id : '', list = all().filter(a => !track || a.l.track === track), games = list.filter(a => a.b.kind === 'sim'), code = list.filter(a => a.b.kind === 'code'), got = list.reduce((n, a) => n + (state.stars[a.k] || 0), 0);
  return h('div', { class: 'page' }, pageHead('Build', '#/arcade'), h('div', { class: 'gamehead' }, subjectTabs(track, x => '#/arcade' + (x ? '/' + x : ''), 'All'), h('p', {}, h('b', { class: 'gotstars' }, icon('star'), `${got} of ${list.length * 3}`), 'One star each for solving, for predicting right, and for the best solution.')),
    units.filter(u => !track || u.track === track).map(u => { const g = games.filter(a => a.l.unit === u.id); return h('section', { class: u.track }, h('h2', {}, u.name), h('ul', { class: 'games' }, g.map(a => h('li', {}, h('a', { href: '#/arcade/' + a.k }, still(a.l), h('b', {}, a.b.title), stars(state.stars[a.k] || 0)))))); }),
    code.length ? h('section', {}, h('h2', {}, 'Expert room: write it yourself'), h('p', { class: 'soft' }, 'Real JavaScript, typed by hand, checked by tests. Hints are there when you need them.'), h('ul', { class: 'topics' }, code.map(a => h('li', {}, h('a', { href: '#/arcade/' + a.k, class: a.l.track }, icon('code'), h('span', {}, h('b', {}, a.b.title), a.l.short), stars(state.stars[a.k] || 0)))))) : null);
}
