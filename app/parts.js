// The same parts as in symbols.js, but as they look on a real board. A part lies between two ends, along the x axis of its own little drawing.
// The board draws the wires first, then the running dots, then body(): so the current disappears into a part and comes out again.
import { shade } from './film.js';
import { rings } from './core/rings.js';
const TAU = Math.PI * 2;
// A rounded body that light falls on from one side.
function tube(c, x, y, w, h, r, col) { const gr = c.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, shade(col, 0.1)); gr.addColorStop(0.26, shade(col, 0.42)); gr.addColorStop(0.55, col); gr.addColorStop(1, shade(col, -0.5)); c.fillStyle = gr; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function plate(c, x, y, w, h, r, col, edge) { const gr = c.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, shade(col, 0.16)); gr.addColorStop(1, shade(col, -0.25)); c.fillStyle = gr; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); c.strokeStyle = edge || shade(col, 0.4, 0.55); c.lineWidth = 1.2; c.stroke(); }
function shine(c, r, rgb, on) { if (on < 0.02) return; const gl = c.createRadialGradient(0, 0, 2, 0, 0, r); gl.addColorStop(0, `rgba(${rgb},${0.25 + 0.6 * on})`); gl.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = gl; c.fillRect(-r, -r, 2 * r, 2 * r); }
const rgbOf = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).join(',');
function round(c, r, col, a = 1) { c.globalAlpha = a; const gr = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r); gr.addColorStop(0, shade(col, 0.55)); gr.addColorStop(0.5, col); gr.addColorStop(1, shade(col, -0.35)); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.globalAlpha = 1; }

// The board itself: dark lacquer, a gold ring around every hole, screws in the corners.
export function base(g, W, H, dots) {
  const c = g.c, gr = c.createLinearGradient(0, 0, W * 0.4, H); gr.addColorStop(0, '#1c2b36'); gr.addColorStop(1, '#13202a'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
  for (const [x, y] of [[15, 15], [W - 15, 15], [15, H - 15], [W - 15, H - 15]]) { c.fillStyle = '#a9812f'; c.beginPath(); c.arc(x, y, 7.5, 0, TAU); c.fill(); c.fillStyle = '#0b1116'; c.beginPath(); c.arc(x, y, 4.2, 0, TAU); c.fill(); }
  for (const [x, y] of dots) { c.fillStyle = '#8c6f35'; c.beginPath(); c.arc(x, y, 6.5, 0, TAU); c.fill(); c.fillStyle = '#0b1116'; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); }
}
// Copper of the board is flat. A wire that the learner puts on it is a cable with a skin.
export function wire(g, x1, y1, x2, y2, a, b, own) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, half = (p, q, r, s, line) => g.line(p, q, r, s, { line: g.col(line), lw: own ? 8 : 5 }); if (own) g.line(x1, y1, x2, y2, { line: 'rgba(0,0,0,.45)', lw: 11 }); half(x1, y1, mx, my, a); half(mx, my, x2, y2, b);
  if (own) { const [u, v] = x1 === x2 ? [-1.8, 0] : [0, -1.8]; g.line(x1 + u, y1 + v, x2 + u, y2 + v, { line: 'rgba(255,255,255,.32)', lw: 1.8 }); }
}
// o is the same as for symbol(). v: the value. n: seconds, for things that turn.
export function body(g, kind, x1, y1, x2, y2, o = {}) {
  const c = g.c, on = o.on || 0, turn = Math.atan2(y2 - y1, x2 - x1), ink = g.col('ink'), upright = () => c.rotate(-turn), sign = (x, s, col) => { c.save(); c.translate(x, 0); upright(); g.text(0, 1, s, { size: 17, bold: true, fill: col || 'ink' }); c.restore(); };
  const sun = () => { for (const k of [-1, 1]) g.arrow(k * 8 - 14, -36, k * 8 - 5, -23, { line: 'hot', lw: 1.8 }); };
  c.save(); c.translate((x1 + x2) / 2, (y1 + y2) / 2); c.rotate(turn);
  if (kind === 'resistor') {
    if (o.hot > 0.02) shine(c, 46, '255,96,72', o.hot * 0.8 - 0.2 > 0 ? o.hot * 0.8 - 0.2 : 0.01);
    const col = '#d8bd92', r = rings(o.v), xs = r.length > 3 ? [-19, -10, -2.5, 5] : [-19, -8, 1]; tube(c, -22, -7.5, 44, 15, 4, col); tube(c, -26, -10, 15, 20, 6, col); tube(c, 11, -10, 15, 20, 6, col);
    r.forEach(([, k], i) => { const big = xs[i] < -11, y = big ? -10 : -7.5, gr = c.createLinearGradient(0, y, 0, -y); gr.addColorStop(0, k); gr.addColorStop(0.28, shade(k, 0.3)); gr.addColorStop(0.55, k); gr.addColorStop(1, shade(k, -0.45)); c.fillStyle = gr; c.fillRect(xs[i] - 2.4, y, 4.8, -2 * y); }); c.fillStyle = '#c99f45'; c.fillRect(15.5, -10, 4.2, 20);
  }
  else if (kind === 'sink') { plate(c, -30, 6, 60, 9, 2, '#7f8d98'); for (let i = 0; i < 9; i++) plate(c, -29 + i * 6.8, -18, 3.6, 25, 1, '#93a1ab'); }
  else if (kind === 'paste') { plate(c, -26, -10, 52, 20, 5, '#8d9aa5'); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-20, -5, 40, 3); }
  else if (kind === 'fan') { upright(); plate(c, -23, -23, 46, 46, 6, '#2a343c'); c.fillStyle = '#0d1419'; c.beginPath(); c.arc(0, 0, 20, 0, TAU); c.fill(); c.rotate((o.n || 0) * 5); for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); c.fillStyle = '#7d8c97'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(6, -19, 15, -11); c.quadraticCurveTo(11, -2, 0, 0); c.fill(); } round(c, 6, '#46545f'); }
  else if (kind === 'lamp') { shine(c, 62, '255,200,100', on); round(c, 20, '#59646d'); c.fillStyle = '#12191e'; c.beginPath(); c.arc(0, 0, 16.5, 0, TAU); c.fill(); if (on > 0.02) { c.globalAlpha = Math.min(1, 0.2 + on); round(c, 16.5, '#ffd27a', Math.min(1, 0.2 + on)); } const p = []; for (let i = 0; i <= 40; i++) p.push([-10 + i / 2, Math.sin(i / 40 * TAU * 4) * 3.4]); g.line(-16, 0, -10, 0, { line: '#c3cdd4', lw: 2 }); g.line(10, 0, 16, 0, { line: '#c3cdd4', lw: 2 }); g.path(p, { line: on > 0.03 ? '#fff4d2' : '#9d8a78', lw: 1.8 }); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 13, 3.5, 4.6); c.stroke(); }
  else if (kind === 'led') {
    const col = o.light, lit = on > 0.04; shine(c, 66, rgbOf(col), on); c.fillStyle = shade(col, lit ? 0.05 : -0.55); c.beginPath(); c.arc(0, 0, 18, 0.55, TAU - 0.55); c.closePath(); c.fill(); round(c, 14, lit ? col : shadeHex(col, -0.38), lit ? 1 : 0.92);
    c.fillStyle = lit ? '#fff' : 'rgba(20,26,31,.75)'; if (lit) { c.globalAlpha = Math.min(1, 0.35 + on); c.beginPath(); c.arc(1, 0, 5 + 3 * on, 0, TAU); c.fill(); c.globalAlpha = 1; } else { c.fillRect(0, -6, 7, 12); c.fillRect(-7, -2.5, 5, 5); } c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 10.5, 3.6, 4.7); c.stroke();
    g.path([[-5, -31], [-5, -22], [3, -26.5]], { fill: 'soft', line: null, close: true }); g.line(4.5, -31, 4.5, -22, { line: 'soft', lw: 2 }); if (o.dead) for (const k of [1, -1]) g.line(-13, -13 * k, 13, 13 * k, { line: 'bad', lw: 4 });
  }
  else if (kind === 'diode') { tube(c, -20, -9.5, 40, 19, 3, '#30363b'); const gr = c.createLinearGradient(0, -9.5, 0, 9.5); gr.addColorStop(0, '#aeb8bf'); gr.addColorStop(0.3, '#fff'); gr.addColorStop(1, '#6f7a82'); c.fillStyle = gr; c.fillRect(10, -9.5, 5.5, 19); g.path([[-10, -4.5], [-10, 4.5], [-2, 0]], { fill: 'soft', line: null, close: true }); g.line(0, -4.5, 0, 4.5, { line: 'soft', lw: 1.8 }); }
  else if (kind === 'switch') { plate(c, -31, -10, 62, 20, 4, '#3b2f2a'); for (const x of [-22, 22]) { c.save(); c.translate(x, 0); round(c, 6.5, '#d79a4c'); c.restore(); } c.save(); c.translate(-22, 0); c.rotate(o.open ? -0.62 : 0); tube(c, 0, -3, 44, 6, 2, '#d9a05a'); tube(c, 27, -6.5, 20, 13, 5, '#c8402f'); c.restore(); c.save(); c.translate(-22, 0); round(c, 3, '#8a5a26'); c.restore(); }
  else if (kind === 'capacitor') {
    const q = o.q || 0, can = !(o.v < 1e-6), k = Math.min(1, Math.abs(q)); if (can) { tube(c, -25, -14, 50, 28, 5, '#2d4f7c'); tube(c, -25, -14, 7, 28, 3, '#a9b6c0'); c.fillStyle = 'rgba(8,14,19,.6)'; c.beginPath(); c.roundRect(-13, -4, 32, 8, 4); c.fill(); if (k > 0.02) { c.fillStyle = g.col('hot'); c.beginPath(); c.roundRect(-12, -3, Math.max(4, 30 * k), 6, 3); c.fill(); } }
    else { plate(c, -17, -15, 34, 30, 7, '#c9702f'); c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.roundRect(-12, -11, 24, 4, 2); c.fill(); if (k > 0.02) { c.fillStyle = 'rgba(8,14,19,.5)'; c.beginPath(); c.roundRect(-12, 3, 24, 7, 3.5); c.fill(); c.fillStyle = '#ffe0b8'; c.beginPath(); c.roundRect(-11, 4, Math.max(4, 22 * k), 5, 2.5); c.fill(); } }
    if (k > 0.04) { g.c.globalAlpha = 1; const s = q > 0 ? 1 : -1; c.globalAlpha = Math.min(1, 0.3 + k); sign(-35 * s, '+', 'hot'); sign(35 * s, '−', 'sig'); c.globalAlpha = 1; }
  }
  else if (kind === 'coil') { if (on > 0.02) shine(c, 50, '79,214,193', on * 0.8); tube(c, -29, -6.5, 58, 13, 3, '#454b50'); for (let i = 0; i < 9; i++) { const x = -21 + i * 5.2; c.strokeStyle = '#7a4420'; c.lineWidth = 5.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 1.4, 11); c.lineTo(x + 1.4, -11); c.stroke(); c.strokeStyle = '#d98b4c'; c.lineWidth = 3.6; c.stroke(); c.strokeStyle = '#ffd2a3'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x + 0.5, -4); c.lineTo(x + 1.1, -9); c.stroke(); } }
  else if (kind === 'battery') { tube(c, -30, -5, 6, 10, 2, '#c6d0d7'); tube(c, -26, -13.5, 54, 27, 4, '#333d46'); tube(c, -26, -13.5, 17, 27, 4, '#d9783a'); tube(c, 24, -13.5, 5, 27, 2, '#c6d0d7'); sign(-17, '+', '#1b130c'); sign(15, '−', 'ink'); }
  else if (kind === 'ref') { plate(c, -17, -14, 34, 28, 4, '#20272d'); upright(); g.text(0, 1, 'REF', { size: 13, bold: true }); }
  else if (kind === 'solar') { plate(c, -25, -22, 50, 44, 3, '#aab6bf'); const gr = c.createLinearGradient(-22, -19, 22, 19); gr.addColorStop(0, '#2b5aa0'); gr.addColorStop(0.5, '#173766'); gr.addColorStop(1, '#0f2748'); c.fillStyle = gr; c.fillRect(-22, -19, 44, 38); c.strokeStyle = 'rgba(210,225,240,.55)'; c.lineWidth = 1; for (const k of [-7.3, 7.3]) { c.beginPath(); c.moveTo(k, -19); c.lineTo(k, 19); c.stroke(); } for (const k of [-9.5, 0, 9.5]) { c.beginPath(); c.moveTo(-22, k); c.lineTo(22, k); c.stroke(); } c.save(); c.translate(0, -8); sun(); c.restore(); }
  else if (kind === 'ldr') { round(c, 17, '#c9a27a'); c.strokeStyle = '#6b2d1c'; c.lineWidth = 2.2; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-10, -9); for (let i = 0; i < 5; i++) { const x = -10 + i * 4.6; c.lineTo(x, i % 2 ? -9 : 9); c.lineTo(x + 4.6, i % 2 ? -9 : 9); } c.stroke(); sun(); }
  else if (kind === 'meter' || kind === 'source') { upright(); plate(c, -23, -20, 46, 40, 6, kind === 'meter' ? '#3a4650' : '#4a3a30'); c.fillStyle = '#081013'; c.beginPath(); c.roundRect(-19, -13, 38, 24, 3); c.fill(); if (kind === 'source') { const p = []; for (let i = 0; i <= 30; i++) p.push([-15 + i * 30 / 30, -1 - Math.sin(i / 30 * TAU * 1.5) * 7]); g.path(p, { line: 'hot', lw: 2 }); } for (const x of [-7, 7]) { c.fillStyle = kind === 'meter' ? '#c33' : '#d9a05a'; c.beginPath(); c.arc(x, 15.5, 1.8, 0, TAU); c.fill(); } }
  else if (kind === 'speaker') { upright(); plate(c, -23, -23, 46, 46, 5, '#2a333a'); round(c, 20, '#59656e'); const p = 1 + 0.06 * on * Math.sin((o.n || 0) * 60); c.scale(p, p); const gr = c.createRadialGradient(0, 0, 4, 0, 0, 17); gr.addColorStop(0, '#0c1115'); gr.addColorStop(1, '#3b464e'); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, 17, 0, TAU); c.fill(); round(c, 6.5, '#77858f'); c.scale(1 / p, 1 / p); for (let i = 1; i < 3; i++) if (on > 0.1 * i) { c.globalAlpha = on; c.strokeStyle = g.col('hot'); c.lineWidth = 2.5; c.beginPath(); c.arc(8, 0, 16 + i * 8, -0.7, 0.7); c.stroke(); c.globalAlpha = 1; } }
  else if (kind === 'heat') { upright(); shine(c, 52, '255,106,61', on); for (let i = 0; i < 5; i++) for (const k of [-1, 1]) { c.fillStyle = '#b9c3ca'; c.fillRect(-17 + i * 7.6, k * 22 - 2.5, 3.6, 5); c.fillRect(k * 22 - 2.5, -17 + i * 7.6, 5, 3.6); } plate(c, -21, -21, 42, 42, 4, '#232a30'); plate(c, -13, -13, 26, 26, 3, '#b2562f'); }
  else { upright(); for (let i = 0; i < 4; i++) for (const k of [-1, 1]) { c.fillStyle = '#b9c3ca'; c.fillRect(k * 18 - 4, -15 + i * 9, 8, 3.6); } plate(c, -17, -20, 34, 40, 4, '#262e35'); c.fillStyle = g.col('good'); c.globalAlpha = 0.25 + 0.75 * Math.min(1, o.live || 0); c.beginPath(); c.arc(-9, -12, 2.6, 0, TAU); c.fill(); c.globalAlpha = 1; }
  c.restore();
}
const shadeHex = (col, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(col.slice(i, i + 2), 16) * (1 + k)).toString(16).padStart(2, '0')).join('');
// A transistor in its black housing: the orange stripe is the way that the gate opens.
export function housing(g, x, my, on = 0) { const c = g.c; c.save(); c.translate(x - 8, my); plate(c, -23, -23, 46, 46, 8, '#20272d'); c.fillStyle = '#12181c'; c.beginPath(); c.roundRect(-1, -17, 11, 34, 4); c.fill(); if (on > 0.02) { c.globalAlpha = Math.min(1, 0.2 + on); c.fillStyle = g.col('hot'); c.beginPath(); c.roundRect(4.5 - 4 * Math.min(1, 0.3 + on * 0.7), -15, 8 * Math.min(1, 0.3 + on * 0.7), 30, 3); c.fill(); c.globalAlpha = 1; } g.text(-12, 1, 'G', { size: 14, bold: true, fill: 'soft' }); c.restore(); }
// The legs of a transistor, in the colours of their voltages.
export function legs3(g, [dx, dy], [sx, sy], [gx, gy], o) { const my = (dy + sy) / 2; g.path([[dx, dy], [dx, my]], { line: o.d || 'soft', lw: 5 }); g.path([[sx, sy], [sx, my]], { line: o.s || 'soft', lw: 5 }); g.path([[dx - 20, my], [gx, my], [gx, gy]], { line: o.g || 'soft', lw: 5 }); }
// Amplifier and comparator: a chip with eight feet. The triangle of the diagram is printed on it.
export function chip(g, [x, y1], [, y2], [ox, oy], o = {}) {
  const c = g.c, my = (y1 + y2) / 2, d = (y2 - y1) / 90, lw = 5; g.path([[x, y1], [x, my - 20 * d], [x + 34 * d, my - 20 * d]], { line: o.t || 'soft', lw }); g.path([[x, y2], [x, my + 20 * d], [x + 34 * d, my + 20 * d]], { line: o.l || 'soft', lw }); g.path([[x + 126 * d, my], [ox, my], [ox, oy]], { line: o.o || 'soft', lw });
  for (const k of [-1, 1]) for (let i = 0; i < 4; i++) { c.fillStyle = '#b9c3ca'; c.fillRect(x + (42 + i * 21) * d, my + k * 36 * d - 5 * d, 9 * d, 10 * d); } c.save(); c.translate(x, my); c.scale(d, d); plate(c, 28, -34, 104, 68, 5, '#20272d'); c.fillStyle = '#12181c'; c.beginPath(); c.arc(28, 0, 7, -Math.PI / 2, Math.PI / 2); c.fill(); c.restore();
  g.path([[x + 58 * d, my - 26 * d], [x + 58 * d, my + 26 * d], [x + 122 * d, my]], { line: 'line', lw: 2, close: true }); g.text(x + 45 * d, my - 20 * d, o.turned ? '−' : '+', { bold: true, size: 19 }); g.text(x + 45 * d, my + 20 * d, o.turned ? '+' : '−', { bold: true, size: 19 }); if (o.name) g.text(x + 82 * d, my + 1, o.name, { size: 15, fill: 'soft' });
}
