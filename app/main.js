import { h, fill } from './ui.js';
import { icon } from './icons.js';
import { load, onStatus } from './store.js';
import { byId, unitById } from './content/index.js';
import { STAGES } from './core/state.js';
import { quiet, redraw } from './film.js';
import { lessonPage } from './lesson.js';
import { home, due } from './pages/home.js';
import { practice, checkpoint } from './pages/practice.js';
import { arcade } from './pages/arcade.js';
import { forge } from './pages/forge.js';
import { notes } from './pages/notes.js';
import { progress } from './pages/progress.js';
const main = document.getElementById('main'), nav = document.getElementById('nav'), statusBox = document.getElementById('status');
let cleanups = []; const onLeave = f => cleanups.push(f);
const NAV = [['', 'home', 'Map'], ['practice', 'review', 'Practice'], ['arcade', 'play', 'Arcade'], ['forge', 'invent', 'Forge'], ['notes', 'book', 'Library'], ['progress', 'progress', 'Progress']];
function drawNav(at) { const n = due().length; fill(nav, NAV.map(([p, i, t]) => h('a', { href: '#/' + p, 'aria-current': at === p ? 'page' : null }, icon(i), h('span', {}, t), p === 'practice' && n ? h('b', { class: 'dotnum', 'aria-label': `${n} to recall` }, n) : null))); }
// Old addresses from version 1 still lead somewhere sensible.
const OLD = { review: 'practice', lab: 'arcade', ideas: 'forge' };
function route() {
  cleanups.forEach(f => typeof f === 'function' && f()); cleanups = []; quiet();
  let [, page = '', a, b] = location.hash.split('/').map(decodeURIComponent); page = OLD[page] || page; let el; document.querySelectorAll('dialog[open]').forEach(d => d.close());
  if (page === 'lesson' && byId[a]) el = lessonPage(byId[a], Math.min(STAGES.length - 1, Math.max(0, (+b || 1) - 1)), onLeave);
  else if (page === 'checkpoint' && unitById[a]) el = checkpoint(a, onLeave);
  else el = ({ practice: () => practice(a, onLeave), arcade: () => arcade(a, onLeave), forge, notes: () => notes(a, b), progress }[page] || (() => home(onLeave)))();
  document.body.classList.toggle('focus', el.classList.contains('player')); fill(main, el); drawNav(page); document.title = `${page === 'lesson' && byId[a] ? byId[a].short + ' | ' : ''}Learn Accelerated`; if (page) window.scrollTo(0, 0);
}
onStatus((kind, text) => { statusBox.textContent = text; statusBox.className = kind; });
document.getElementById('theme').addEventListener('click', () => { const dark = getComputedStyle(document.documentElement).colorScheme.includes('dark'), t = dark ? 'light' : 'dark'; document.documentElement.dataset.theme = t; redraw(); try { localStorage.setItem('theme', t); } catch {} });
// Paper is white, also when the screen is dark.
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
let screenTheme; const root = document.documentElement;
window.addEventListener('beforeprint', () => { screenTheme = root.dataset.theme; root.dataset.theme = 'light'; redraw(); });
window.addEventListener('afterprint', () => { if (screenTheme) root.dataset.theme = screenTheme; else delete root.dataset.theme; redraw(); });
// Listen only after loading: a page drawn from empty progress could save that emptiness.
try { await load(); route(); window.addEventListener('hashchange', () => { route(); main.focus({ preventScroll: true }); }); } catch (e) { console.error(e); fill(main, h('div', { class: 'page' }, h('h1', {}, 'The app could not start'), h('p', {}, e.message), h('p', {}, 'Your progress file is in the data folder. A backup called progress.json.bak is next to it.'))); }
