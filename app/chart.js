// The rating over time: one line, with a crosshair that shows each value.
import { h, s, fill } from './ui.js';
export function lineChart(points, { name, w = innerWidth < 760 ? 380 : 760, H = innerWidth < 760 ? 210 : 240 } = {}) { // points: [label, value]
  // The axis gets about four round steps, and never goes below zero.
  const vals = points.map(p => p[1]), low = Math.min(...vals), high = Math.max(...vals), room = Math.max(8, high - low), stepY = [2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000].find(x => room / x <= 4) || 5000, lo = Math.max(0, Math.floor((low - room * 0.1) / stepY) * stepY), hi = Math.ceil((high + room * 0.08) / stepY) * stepY, L = 44, R = 58, T = 14, B = 28;
  const x = i => L + (points.length < 2 ? 0 : i / (points.length - 1) * (w - L - R)), y = v => T + (hi - v) / (hi - lo) * (H - T - B), ticks = []; for (let v = lo; v <= hi; v += stepY) ticks.push(v);
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p[1]).toFixed(1)}`).join(''), n = points.length - 1, hair = s('line', { class: 'hair', y1: T, y2: H - B, visibility: 'hidden' }), dot = s('circle', { class: 'dot', r: 5, visibility: 'hidden' }), tip = h('div', { class: 'tip', hidden: true });
  const show = i => { at = Math.max(0, Math.min(n, i)); const [label, v] = points[at]; hair.setAttribute('x1', x(at)); hair.setAttribute('x2', x(at)); dot.setAttribute('cx', x(at)); dot.setAttribute('cy', y(v)); for (const e of [hair, dot]) e.setAttribute('visibility', 'visible'); fill(tip, h('b', {}, v.toLocaleString('en')), h('span', {}, label)); tip.hidden = false; tip.style.left = x(at) / w * 100 + '%'; tip.style.top = y(v) / H * 100 + '%'; tip.classList.toggle('flip', x(at) > w * 0.7); }, hide = () => { for (const e of [hair, dot]) e.setAttribute('visibility', 'hidden'); tip.hidden = true; };
  let at = n; const svg = s('svg', { viewBox: `0 0 ${w} ${H}`, class: 'line', role: 'img', tabindex: 0, 'aria-label': `${name}: from ${vals[0]} to ${vals[n]}. Use the arrow keys to read single values.` },
    ticks.map(v => [s('line', { class: 'grid', x1: L, x2: w - R, y1: y(v), y2: y(v) }), s('text', { x: L - 8, y: y(v) + 4, 'text-anchor': 'end' }, v.toLocaleString('en'))]),
    s('text', { x: L, y: H - 6 }, points[0][0]), n ? s('text', { x: w - R, y: H - 6, 'text-anchor': 'end' }, points[n][0]) : null,
    s('path', { class: 'wash', d: `${d}L${x(n)} ${H - B}L${x(0)} ${H - B}Z` }), s('path', { class: 'curve', d }), hair, s('circle', { class: 'enddot', cx: x(n), cy: y(vals[n]), r: 5 }), dot, s('text', { class: 'end', x: x(n) + 11, y: y(vals[n]) + 5 }, vals[n].toLocaleString('en')));
  svg.addEventListener('pointermove', e => { const b = svg.getBoundingClientRect(); show(Math.round(((e.clientX - b.left) / b.width * w - L) / (w - L - R) * n)); }); svg.addEventListener('pointerleave', hide); svg.addEventListener('focus', () => show(at)); svg.addEventListener('blur', hide);
  svg.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); show(at + k); } });
  return h('div', { class: 'linebox' }, svg, tip);
}
