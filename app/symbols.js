// The symbols of circuit diagrams, for the circuit board and for films. A part is drawn from (x1, y1), its first end, to (x2, y2).
const TAU = Math.PI * 2, rgb = c => /^#/.test(c) ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : (c.match(/\d+/g) || [128, 128, 128]).slice(0, 3).map(Number);
// The colour of a voltage: from cool at 0 to warm at 1.
export function tint(g, u) { const a = rgb(g.col('sig')), b = rgb(g.col('hot')), k = Math.max(0, Math.min(1, u)); return `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * k)).join(',')})`; }
export const LIGHTS = { red: '#ff5a4d', green: '#4fe07a', blue: '#5b9bff', white: '#fff6df', infrared: '#a0606a', yellow: '#ffd24d' };
// o: a and b are the colours of the two leads. on: how bright (0 to 1). open: switch. q: charge from -1 to 1. dead: burnt. body: main colour. lw: line width.
export function symbol(g, kind, x1, y1, x2, y2, o = {}) {
  const c = g.c, half = Math.hypot(x2 - x1, y2 - y1) / 2, A = o.a || 'soft', B = o.b || A, ink = o.body || 'ink', lw = o.lw || 4, on = o.on || 0, lead = b => { g.line(-half, 0, -b, 0, { line: A, lw }); g.line(b, 0, half, 0, { line: B, lw }); };
  const glow = (r, col) => { if (on < 0.02) return; const gl = c.createRadialGradient(0, 0, 2, 0, 0, r), [p, q, s] = rgb(col); gl.addColorStop(0, `rgba(${p},${q},${s},${0.25 + 0.6 * on})`); gl.addColorStop(1, `rgba(${p},${q},${s},0)`); c.fillStyle = gl; c.fillRect(-r, -r, 2 * r, 2 * r); };
  const rays = out => { for (const k of [-1, 1]) { const x = k * 7 - 2, [p, q] = out ? [-20, -34] : [-34, -20]; g.arrow(x + (out ? 0 : -8), p, x + (out ? 8 : 0), q, { line: out ? (on > 0.05 ? o.light : 'soft') : 'hot', lw: 1.8 }); } };
  c.save(); c.translate((x1 + x2) / 2, (y1 + y2) / 2); c.rotate(Math.atan2(y2 - y1, x2 - x1));
  if (kind === 'wire') { g.line(-half, 0, 0, 0, { line: A, lw }); g.line(0, 0, half, 0, { line: B, lw }); }
  else if (kind === 'resistor' || kind === 'ldr' || kind === 'device') { lead(22); if (o.hot > 0.02) { const s = on; o.on = 0; const gl = c.createRadialGradient(0, 0, 4, 0, 0, 44), [p, q, r] = rgb(g.col('bad')); gl.addColorStop(0, `rgba(${p},${q},${r},${o.hot * 0.7})`); gl.addColorStop(1, `rgba(${p},${q},${r},0)`); c.fillStyle = gl; c.fillRect(-44, -44, 88, 88); o.on = s; } g.box(-22, -10, 44, 20, { fill: kind === 'device' ? 'code' : 'panel', line: ink, r: 3, lw: 3 }); if (kind === 'ldr') rays(false); }
  else if (kind === 'lamp') { glow(58, '#ffc864'); lead(17); g.dot(0, 0, 17, on > 0.05 ? '#ffd98a' : 'panel', on > 0.05 ? 0.25 + 0.75 * on : 1); g.dot(0, 0, 17, null, 1, ink); for (const k of [1, -1]) g.line(-12, -12 * k, 12, 12 * k, { line: on > 0.4 ? '#3a2a10' : ink, lw: 2.6 }); }
  else if (kind === 'led' || kind === 'diode') { const col = kind === 'led' ? o.light || LIGHTS.red : ink; if (kind === 'led') glow(62, col); lead(12); g.path([[-12, -14], [-12, 14], [11, 0]], { fill: kind === 'led' ? (on > 0.05 ? col : 'code') : ink, line: kind === 'led' ? col : ink, lw: 2.5, close: true }); g.line(12, -14, 12, 14, { line: kind === 'led' ? col : ink, lw: 3.5 }); if (kind === 'led') rays(true); if (o.dead) for (const k of [1, -1]) g.line(-15, -15 * k, 15, 15 * k, { line: 'bad', lw: 4 }); }
  else if (kind === 'switch') { lead(20); g.dot(-20, 0, 5, 'ink'); g.dot(20, 0, 5, 'ink'); g.line(-20, 0, o.open ? 15 : 20, o.open ? -21 : 0, { line: o.open ? 'soft' : ink, lw: 4.5 }); }
  else if (kind === 'capacitor') { lead(6); const q = o.q || 0; for (const k of [-1, 1]) { g.line(6 * k, -19, 6 * k, 19, { line: ink, lw: 5 }); const n = Math.round(Math.min(1, Math.abs(q)) * 4); for (let i = 0; i < n; i++) { const y = -14 + i * 9.3, plus = (q > 0) === (k < 0); g.line(13 * k - 3, y, 13 * k + 3, y, { line: plus ? 'hot' : 'sig', lw: 2 }); if (plus) g.line(13 * k, y - 3, 13 * k, y + 3, { line: 'hot', lw: 2 }); } } }
  else if (kind === 'coil') { lead(26); if (on > 0.02) glow(46, g.col('sig')); const p = []; for (let i = 0; i <= 80; i++) { const u = i / 80, w = u * 4 * Math.PI; p.push([-26 + u * 52, -Math.abs(Math.sin(w)) * 13]); } g.path(p, { line: ink, lw: 4 }); }
  else if (kind === 'battery') { lead(6); g.line(-6, -20, -6, 20, { line: 'hot', lw: 4 }); g.line(6, -11, 6, 11, { line: 'sig', lw: 7 }); g.line(-20, -17, -12, -17, { line: 'hot', lw: 2.5 }); g.line(-16, -21, -16, -13, { line: 'hot', lw: 2.5 }); }
  else if (kind === 'solar') { lead(20); g.box(-20, -20, 40, 40, { fill: '#1d3c6b', line: ink, r: 3, lw: 2 }); for (const k of [-7, 7]) { g.line(-20, k, 20, k, { line: 'soft', lw: 1 }); g.line(k, -20, k, 20, { line: 'soft', lw: 1 }); } c.save(); c.translate(0, -6); rays(false); c.restore(); }
  else if (kind === 'meter' || kind === 'source') { lead(19); g.dot(0, 0, 19, 'panel', 1, kind === 'meter' ? 'sig' : 'hot'); if (kind === 'source') { const p = []; for (let i = 0; i <= 24; i++) p.push([-11 + i * 22 / 24, -Math.sin(i / 24 * TAU) * 7]); c.rotate(-Math.atan2(y2 - y1, x2 - x1)); g.path(p, { line: 'ink', lw: 2.5 }); } }
  else if (kind === 'ref') { lead(19); g.dot(0, 0, 19, 'panel', 1, 'hot'); g.line(-5, -10, -5, 10, { line: ink, lw: 3 }); g.line(5, -5, 5, 5, { line: ink, lw: 5 }); g.line(-31, -13, -23, -13, { line: 'hot', lw: 2.5 }); g.line(-27, -17, -27, -9, { line: 'hot', lw: 2.5 }); }
  c.restore();
}
// A transistor used as a valve. d: upper end, s: lower end, gate: where the control wire comes from.
export function transistor(g, [dx, dy], [sx, sy], [gx, gy], o = {}) {
  const my = (dy + sy) / 2, x = dx - 16; g.dot(dx - 6, my, 27, 'code', 0.9, 'line'); g.path([[dx, dy], [dx, my - 14], [x, my - 14]], { line: o.d || 'soft', lw: 4 }); g.path([[sx, sy], [sx, my + 14], [x, my + 14]], { line: o.s || 'soft', lw: 4 });
  g.line(x, my - 19, x, my + 19, { line: o.on > 0.03 ? 'hot' : 'ink', lw: 5 }); g.line(x - 9, my - 15, x - 9, my + 15, { line: 'ink', lw: 4 }); g.path([[x - 9, my], [gx, my], [gx, gy]], { line: o.g || 'soft', lw: 4 });
}
// An amplifier or a comparator: two inputs on the left, one exit on the right. top and low are the two inputs, out is the exit.
export function triangle(g, [x, y1], [, y2], [ox, oy], o = {}) {
  const my = (y1 + y2) / 2, d = (y2 - y1) / 90; g.path([[x, y1], [x, my - 18 * d], [x + 28 * d, my - 18 * d]], { line: o.t || 'soft', lw: 4 }); g.path([[x, y2], [x, my + 18 * d], [x + 28 * d, my + 18 * d]], { line: o.l || 'soft', lw: 4 }); g.path([[x + 132 * d, my], [ox, my], [ox, oy]], { line: o.o || 'soft', lw: 4 });
  g.path([[x + 28 * d, my - 38 * d], [x + 28 * d, my + 38 * d], [x + 134 * d, my]], { fill: 'code', line: 'ink', lw: 3, close: true }); g.text(x + 41 * d, my - 17 * d, o.turned ? '−' : '+', { bold: true, size: 20 }); g.text(x + 41 * d, my + 18 * d, o.turned ? '+' : '−', { bold: true, size: 20 }); if (o.name) g.text(x + 74 * d, my + 1, o.name, { size: 16, fill: 'soft' });
}
// Several lines in a row, with dots that run along all of them.
export function run(g, pts, phase, { line = 'soft', lw = 4, a = 1, dots = true, ...o } = {}) { g.path(pts, { line, lw, a }); if (!dots) return; const gap = o.gap || 30; let k = phase; for (let i = 1; i < pts.length; i++) { const [p, q] = [pts[i - 1], pts[i]]; flow(g, ...p, ...q, k, { a, ...o }); k = (((k - Math.hypot(q[0] - p[0], q[1] - p[1])) % gap) + gap) % gap; } }
// Dots that run along a line and show the current. phase counts in pixels.
export function flow(g, x1, y1, x2, y2, phase, { gap = 30, r = 4, fill = '#ffe2b0', a = 1 } = {}) { const L = Math.hypot(x2 - x1, y2 - y1); for (let d = ((phase % gap) + gap) % gap; d < L; d += gap) g.dot(x1 + (x2 - x1) * d / L, y1 + (y2 - y1) * d / L, r, fill, a); }
