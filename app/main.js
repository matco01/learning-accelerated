import { h, fill } from './ui.js';
import { icon } from './icons.js';
import { load, onStatus } from './store.js';
import { byId, unitById, trackById } from './content/index.js';
import { shopById } from './content/workshops/index.js';
import { challengeById } from './content/challenges/index.js';
import { STAGES } from './core/state.js';
import { quiet, redraw, regrow } from './film.js';
import { isDark, setTheme, paintBar } from './theme.js';
import * as app from './install.js';
import { chip, sideRank } from './rank.js';
import { lessonPage } from './lesson.js';
import { home, due } from './pages/home.js';
import { map } from './pages/map.js';
import { practice, checkpoint, problemSet } from './pages/practice.js';
import { problems } from './content/problems/index.js';
import { workshop } from './pages/workshop.js';
import { challenge } from './pages/challenge.js';
import { arcade } from './pages/arcade.js';
import { forge } from './pages/forge.js';
import { notes } from './pages/notes.js';
import { progress } from './pages/progress.js';
import { compare } from './pages/compare.js';
import { settings } from './pages/settings.js';
const at = id => document.getElementById(id), main = at('main'), nav = at('nav'), statusBox = at('status'), rank = at('rank'), side = at('siderank');
let cleanups = []; const onLeave = f => cleanups.push(f);
// The last one is only in the sidebar of a wide screen. On a phone it is at the top.
const NAV = [['', 'home', 'Learn'], ['practice', 'review', 'Practice'], ['progress', 'progress', 'Rating'], ['arcade', 'play', 'Arcade'], ['forge', 'invent', 'Forge'], ['notes', 'book', 'Library'], ['settings', 'gear', 'Settings', 1]];
function drawNav(page) { const n = due().length, on = page === 'map' ? '' : page === 'compare' ? 'progress' : page; fill(nav, NAV.map(([p, i, t, wide]) => h('a', { href: '#/' + p, class: wide ? 'wideonly' : null, 'aria-current': on === p ? 'page' : null }, h('span', { class: 'navicon' }, icon(i), p === 'practice' && n ? h('b', { class: 'dotnum', 'aria-label': `${n} to recall` }, n) : null), h('span', {}, t)))); }
// Old addresses from version 1 still lead somewhere sensible.
const OLD = { review: 'practice', lab: 'arcade', ideas: 'forge' };
function route() {
  cleanups.forEach(f => typeof f === 'function' && f()); cleanups = []; quiet(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  let [, page = '', a, b] = location.hash.split('/').map(decodeURIComponent); page = OLD[page] || page; let el; document.querySelectorAll('dialog[open]').forEach(d => d.close());
  if (page === 'lesson' && byId[a]) el = lessonPage(byId[a], Math.min(STAGES.length - 1, Math.max(0, (+b || 1) - 1)), onLeave);
  else if (page === 'checkpoint' && unitById[a]) el = checkpoint(a, onLeave);
  else if (page === 'problems' && problems[a]) el = problemSet(a, onLeave);
  else if (page === 'workshop' && shopById[a]) el = workshop(a, onLeave);
  else if (page === 'challenge' && challengeById[a]) el = challenge(a, onLeave);
  else if (page === 'map' && trackById[a]) el = map(a, b, onLeave);
  else el = ({ practice: () => practice(a, b, onLeave), arcade: () => arcade(a, onLeave), forge, notes: () => notes(a, b), progress: () => progress(a), compare: () => compare(a), settings: () => settings(onLeave) }[page] || (() => { page = ''; return home(onLeave); }))();
  const player = el.classList.contains('player'); document.body.classList.toggle('focus', player); if (!player) { fill(rank, chip()); fill(side, sideRank()); } window.scrollTo(0, 0); fill(main, el); drawNav(page);
  document.title = `${page === 'lesson' && byId[a] ? byId[a].short + ' | ' : page === 'workshop' && shopById[a] ? shopById[a].name + ' | ' : page === 'challenge' && challengeById[a] ? challengeById[a].name + ' | ' : page === 'map' && trackById[a] ? trackById[a].name + ' | ' : ''}Learn Accelerated`;
}
onStatus((kind, text) => { statusBox.textContent = text; statusBox.className = kind; });
at('theme').addEventListener('click', () => setTheme(isDark() ? 'light' : 'dark')); paintBar();
// Films and sketches are drawn with these fonts, so they are drawn once more when the fonts have arrived.
document.fonts?.load('600 18px "Learn Display"').then(() => { regrow(); redraw(); }, () => {});
app.onChange(() => { at('gear').classList.toggle('news', app.hasUpdate()); }); app.start();
// Listen only after loading: a page drawn from empty progress could save that emptiness.
try { await load(); route(); window.addEventListener('hashchange', () => { route(); main.focus({ preventScroll: true }); }); } catch (e) { console.error(e); fill(main, h('div', { class: 'page' }, h('h1', {}, 'The app could not start'), h('p', {}, e.message), h('p', {}, app.HOSTED ? 'Close the app and open it again. If that does not help, send this message to whoever looks after the app.' : 'Your progress file is in the data folder. A backup called progress.json.bak is next to it.'))); }
