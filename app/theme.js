// Light, dark, or like the device.
import { redraw } from './film.js';
const root = document.documentElement, bars = document.querySelectorAll('meta[name=theme-color]');
export const themeNow = () => root.dataset.theme || '';
export const isDark = () => getComputedStyle(root).colorScheme.includes('dark');
// The bar at the top of the phone takes the colour of the page.
export function paintBar() { const c = getComputedStyle(root).getPropertyValue('--bg').trim(); bars.forEach(m => { m.content = c; }); }
export function setTheme(v) { if (v) root.dataset.theme = v; else delete root.dataset.theme; try { v ? localStorage.setItem('theme', v) : localStorage.removeItem('theme'); } catch {} redraw(); paintBar(); }
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { redraw(); paintBar(); });
// Paper is white, also when the screen is dark.
let before; window.addEventListener('beforeprint', () => { before = root.dataset.theme; root.dataset.theme = 'light'; redraw(); });
window.addEventListener('afterprint', () => { if (before) root.dataset.theme = before; else delete root.dataset.theme; redraw(); });
