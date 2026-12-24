// Pictures for games whose rules are elsewhere. Each returns { el, set(what to show), stop }. On a phone they are drawn narrower, so that the text stays readable.
import { h } from '../ui.js';
import { screen, loop, small, shade, clamp } from '../film.js';
import { body, wire } from '../parts.js';
import { flow } from '../symbols.js';
import { nice } from './kit.js';
const TAU = Math.PI * 2, HEAT = ['#23424d', '#3f8f8a', '#e8a35a', '#ff6a3d', '#ff3b30'];
const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
export const heat = u => { const x = clamp(u) * (HEAT.length - 1), i = Math.min(HEAT.length - 2, Math.floor(x)); return mix(HEAT[i], HEAT[i + 1], x - i); };
const glow = (g, x, y, r, rgb, a) => { if (a < 0.01) return; const gl = g.c.createRadialGradient(x, y, 2, x, y, r); gl.addColorStop(0, `rgba(${rgb},${a})`); gl.addColorStop(1, `rgba(${rgb},0)`); g.c.fillStyle = gl; g.c.fillRect(x - r, y - r, 2 * r, 2 * r); };
// Even but not regular: the same numbers every time.
const seed = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

// --- A chip seen from above, and next to it the job: what each core works on, and for how long.
export function chipView() {
  const up = small(), W = up ? 420 : 800, H = up ? 500 : 306, { cv, g } = screen('A chip with its cores, and how long the job takes on them', W, H); let q = { v: 1.2, n: 1, p: 0.9, ghz: 4.8, watts: 15, speed: 4.8 }, beat = 0;
  const X = up ? 40 : 20, Y = 16, D = up ? 340 : 316, E = up ? 250 : 274, jx = up ? 24 : 372, jy = up ? 316 : 40, jw = W - jx - 22, jh = up ? 130 : 200, span = 0.3;
  const stop = loop((t, dt) => {
    g.clear(); beat += dt * q.ghz * 0.55; const each = q.watts / q.n, hot = q.watts > 15; for (let i = 0; i < 16; i++) { g.c.fillStyle = '#6d7a84'; g.c.fillRect(X + 12 + i * (D - 24) / 16, Y - 6, 8, E + 12); } g.box(X, Y, D, E, { fill: '#1c252c', line: '#4a5862', r: 8 });
    g.box(X + 10, Y + 10, D - 20, 34, { fill: '#2b3a44', r: 5 }); for (let i = 0; i < 18; i++) g.line(X + 16 + i * (D - 32) / 18, Y + 14, X + 16 + i * (D - 32) / 18, Y + 40, { line: 'rgba(255,255,255,.06)', lw: 2 }); g.text(X + D / 2, Y + 28, 'memory shared by all cores', { size: 14, fill: 'soft' });
    const cw = (D - 20 - 24) / 4, ch = (E - 54 - 34) / 4; for (let k = 0; k < 16; k++) {
      const x = X + 10 + (k % 4) * (cw + 8), y = Y + 54 + Math.floor(k / 4) * (ch + 8), on = k < q.n; if (!on) { g.box(x, y, cw, ch, { fill: null, line: '#33424c', r: 5, lw: 1.5 }); continue; }
      const u = clamp(each / 14), c = heat(0.12 + u * 0.88); glow(g, x + cw / 2, y + ch / 2, cw * 0.95, u > 0.5 ? '255,96,60' : '110,200,190', 0.12 + 0.5 * u); g.box(x, y, cw, ch, { fill: c, r: 5 }); const dark = shade(c, -0.35); for (const [a, b, w, hh] of [[0.08, 0.14, 0.34, 0.32], [0.08, 0.54, 0.34, 0.32], [0.5, 0.14, 0.42, 0.2], [0.5, 0.42, 0.42, 0.44]]) g.box(x + a * cw, y + b * ch, w * cw, hh * ch, { fill: dark, r: 2, a: 0.8 });
      const z = (beat + seed(k) * 0.4) % 1; g.box(x + 0.5 * cw, y + 0.42 * ch, 0.42 * cw * z, 0.44 * ch, { fill: '#fff', r: 2, a: 0.32 * (1 - z) + 0.06 });
    }
    if (hot) { glow(g, X + D / 2, Y + E / 2, D * 0.62, '255,60,40', 0.22 + 0.08 * Math.sin(t * 6)); for (let i = 0; i < 6; i++) { const z = (t * 0.45 + i / 6) % 1; g.dot(X + D * (0.2 + 0.12 * i) + Math.sin(z * 6 + i) * 9, Y + 40 - z * 46, 6 + z * 13, 'soft', 0.3 * (1 - z)); } g.box(X + D / 2 - 70, Y + E / 2 - 20, 140, 40, { fill: 'panel', line: 'bad', r: 10 }); g.text(X + D / 2, Y + E / 2 + 1, 'too hot', { size: 20, bold: true, fill: 'bad' }); }
    const serial = (1 - q.p) / q.ghz, part = q.p / q.ghz / q.n, px = s => s / span * jw, rh = Math.min(26, jh / q.n), end = serial + part; g.text(jx, jy - 20, 'What the cores do', { size: 16, align: 'left', bold: true });
    for (let k = 0; k < q.n; k++) { const y = jy + k * rh, a = Math.min(jw, px(serial)), b = Math.min(jw, px(end)); if (k) g.box(jx, y + 1, a, rh - 3, { fill: '#222d35', r: 3 }); else if (serial > 0) g.box(jx, y + 1, a, rh - 3, { fill: '#b9812e', r: 3 }); if (b > a) g.box(jx + a, y + 1, b - a, rh - 3, { fill: 'sig', r: 3 }); }
    const gx = jx + px(1 / 7), foot = jy + jh; g.line(gx, jy - 6, gx, foot + 6, { line: 'ink', lw: 2, dash: [5, 5] }); g.text(gx + 7, foot + 2, 'goal', { size: 15, align: 'left' }); g.line(jx, foot + 14, jx + jw, foot + 14, { line: 'soft', lw: 1.5 }); g.text(jx + jw, foot + 29, end > span ? 'far too long →' : 'time →', { size: 15, align: 'right', fill: end > span ? 'bad' : 'soft' });
    g.box(jx, foot + 23, 12, 12, { fill: '#b9812e', r: 3 }); g.text(jx + 18, foot + 30, 'cannot be split', { size: 14, align: 'left', fill: 'soft' }); g.box(jx + 128, foot + 23, 12, 12, { fill: 'sig', r: 3 }); g.text(jx + 146, foot + 30, 'split', { size: 14, align: 'left', fill: 'soft' });
  });
  return { el: cv, set: x => { q = { ...q, ...x }; }, stop };
}

// --- Searching: every row shows what is left, stretched to the full width again. What was thrown away stays dark.
export function zoomView(n, max) {
  const up = small(), W = up ? 420 : 800, rh = max > 10 ? (up ? 22 : 18) : 38, H = 20 + max * rh, { cv, g } = screen('What is left after each look', W, H), L = up ? 78 : 96, R = W - (up ? 122 : 170), fs = up ? 15 : 14; let st = { steps: [], lo: 1, hi: n, at: null, found: false }, born = 0, now = 0;
  const X = (v, lo, hi) => L + (v - lo) / Math.max(1, hi - lo + 1) * (R - L);
  const row = k => ({ y: 14 + k * rh, b: rh * 0.52 });
  const stop = loop(t => {
    now = t; g.clear(); const S = st.steps;
    S.forEach((s, k) => {
      const { y, b } = row(k), nx = X(s.nlo, s.lo, s.hi), ny = X(s.nhi + 1, s.lo, s.hi), last = k === S.length - 1, z = last ? clamp((t - born) / 0.35) : 1; g.box(L, y, R - L, b, { fill: '#26333c', r: 3 }); g.box(nx, y, Math.max(3, ny - nx), b, { fill: 'sig', r: 3 });
      if (!s.found) { const e = z * z * (3 - 2 * z); g.path([[nx, y + b], [Math.max(nx + 3, ny), y + b], [ny + (R - ny) * e, y + b + (rh - b) * e], [nx + (L - nx) * e, y + b + (rh - b) * e]], { fill: 'rgba(79,214,193,.16)', line: null, close: true }); }
      const x = X(s.x + 0.5, s.lo, s.hi); g.line(x, y - 4, x, y + b + 4, { line: s.found ? 'good' : 'hot', lw: 3 }); g.text(L - 10, y + b / 2 + 1, nice(s.x), { size: fs, align: 'right' }); g.text(R + 10, y + b / 2 + 1, s.found ? 'found' : `${s.said}, ${nice(s.nhi - s.nlo + 1)} left`, { size: fs, align: 'left', fill: s.found ? 'good' : 'soft', bold: s.found });
    });
    if (!st.found && S.length < max) { const { y, b } = row(S.length), z = S.length ? clamp((t - born - 0.2) / 0.3) : 1; if (z > 0) { g.box(L, y, R - L, b, { fill: 'sig', r: 3, a: z }); const count = st.hi - st.lo + 1; if (count <= 34) for (let i = 1; i < count; i++) { const x = X(st.lo + i, st.lo, st.hi); g.line(x, y, x, y + b, { line: 'rgba(10,18,24,.55)', lw: 1.5 }); } if (st.at) { const x = X(st.at + 0.5, st.lo, st.hi); g.line(x, y - 6, x, y + b + 6, { line: 'ink', lw: 3 }); g.text(L - 10, y + b / 2 + 1, nice(st.at), { size: fs, align: 'right', bold: true }); } g.text(R + 10, y + b / 2 + 1, `${nice(count)} possible`, { size: fs, align: 'left', fill: 'soft', a: z }); } }
    for (let k = S.length + (st.found ? 0 : 1); k < max; k++) { const { y, b } = row(k); g.box(L, y, R - L, b, { fill: null, line: '#22303a', r: 3, lw: 1.5 }); }
  });
  return { el: cv, set: x => { if (x.steps && x.steps.length !== st.steps.length) born = now; st = { ...st, ...x }; }, stop };
}

// --- A core, its cache and the large memory far away. A block of eight cells travels at once.
export function cacheView() {
  const up = small(), W = up ? 420 : 800, H = up ? 618 : 340, { cv, g } = screen('A core that reads cells: from the cache next to it, or from the memory far away', W, H), mc = up ? 21 : 18, mx = up ? 42 : 484, my = up ? 254 : 22, cx = up ? 188 : 190, cy = up ? 28 : 62, cs = up ? 21 : 22, rh = up ? 22 : 24, kx = up ? 24 : 26, ky = up ? 70 : 108;
  let steps = null, i = 0, spent = 0, run = 0, done, state = new Map(), slots = Array(8).fill(null), order = [], fly = null, last = null, hits = 0;
  const cell = c => [mx + (c % 16) * mc, my + Math.floor(c / 16) * mc], reset = () => { i = spent = run = 0; state = new Map(); slots = Array(8).fill(null); order = []; fly = last = null; hits = 0; };
  const take = s => { let at = slots.indexOf(s.line); if (at < 0) { at = slots.indexOf(null); if (at < 0) { at = slots.indexOf(order[0]); order.shift(); } slots[at] = s.line; fly = { line: s.line, at, t: 0 }; } else { order.splice(order.indexOf(s.line), 1); hits++; } order.push(s.line); state.set(s.cell, s.hit ? 'sig' : 'hot'); last = { ...s, at }; };
  const stop = loop((t, dt) => {
    if (steps && i < steps.length) { run += dt; spent += dt * (250 + 9000 * Math.min(1, run / 3) ** 2); let k = 0; while (i < steps.length && spent >= (steps[i].hit ? 1 : 100) && k++ < 400) { spent -= steps[i].hit ? 1 : 100; take(steps[i++]); } if (i >= steps.length) { const f = done; done = null; f?.(); } }
    if (fly) fly.t += dt * (0.8 + run * 6);
    g.clear(); g.box(kx, ky, up ? 118 : 116, 86, { fill: '#2b3a44', line: '#5a6a75', r: 10 }); g.text(kx + 58, ky + 28, 'core', { size: 18, bold: true }); g.text(kx + 58, ky + 56, last ? `reads ${last.cell}` : 'waits', { size: 15, fill: last ? (last.hit ? 'sig' : 'hot') : 'soft' });
    g.box(cx - 12, cy - 12, cs * 8 + 24, rh * 8 + 20, { fill: '#202b33', line: '#4b5a64', r: 9 }); g.text(cx + cs * 4, cy + rh * 8 + 24, 'cache: 1 step', { size: 15, fill: 'soft' });
    slots.forEach((line, k) => { const y = cy + k * rh, on = last && last.at === k; for (let j = 0; j < 8; j++) { const c = line === null ? null : line * 8 + j, hit = on && last.cell === c, full = c !== null && !(fly && fly.at === k && fly.t < 1); g.box(cx + j * cs, y, cs - 3, rh - 5, { fill: full ? (hit ? '#fff' : state.get(c) ? 'sig' : '#3f7f78') : '#17212a', r: 3 }); } });
    const x0 = kx + (up ? 118 : 116), y0 = ky + 43; g.line(x0 + 4, y0, cx - 14, y0, { line: 'soft', lw: 3 }); if (steps && i < steps.length) flow(g, x0 + 4, y0, cx - 14, y0, -t * 120, { gap: 16, r: 3 });
    g.box(mx - 10, my - 10, mc * 16 + 18, mc * 16 + 18, { fill: '#1a232a', line: '#3a4750', r: 8 }); for (let c = 0; c < 256; c++) { const [x, y] = cell(c); g.c.fillStyle = g.col(state.get(c) || '#2a3740'); g.c.globalAlpha = state.get(c) === 'sig' ? 0.75 : 1; g.c.fillRect(x, y, mc - 3, mc - 3); } g.c.globalAlpha = 1; g.text(mx + mc * 8, my + mc * 16 + 20, up ? 'memory: 100 steps' : 'the large memory', { size: 15, fill: 'soft' });
    const busY = up ? cy + rh * 8 + 40 : cy + rh * 4; if (!up) { g.line(cx + cs * 8 + 14, busY, mx - 12, busY, { line: '#4b5a64', lw: 10 }); g.text((cx + cs * 8 + mx) / 2, busY - 50, 'a long way:', { size: 15, fill: 'soft' }); g.text((cx + cs * 8 + mx) / 2, busY - 30, '100 steps', { size: 15, fill: 'soft' }); }
    if (fly && fly.t < 1) { const [a, b] = cell(fly.line * 8), z = clamp(fly.t), e = z * z * (3 - 2 * z), x = a + (cx - a) * e, y = b + (cy + fly.at * rh - b) * e, s = mc + (cs - mc) * e; for (let j = 0; j < 8; j++) g.box(x + j * s, y, s - 3, s - 5, { fill: 'hot', r: 3 }); }
  });
  return { el: cv, start: (list, then) => { reset(); steps = list; done = then; }, stop };
}

// --- A transistor cut open, and the curve that an instrument would draw of it.
export function cutView() {
  const { cv, g } = screen('A transistor cut open: source, gate, drain, and the electrons in it', 400, 290), p = screen('Current against the voltage at the gate', 400, 290); let q = { vg: 0, on: 0, amps: 1e-13, seen: [] }, run = 0;
  const stop = loop((t, dt) => {
    const lg = Math.log10(q.amps) + 13, rate = Math.max(0, lg - 2) * 0.09; run += dt * rate; g.clear(); const top = 148;
    g.box(14, top, 372, 128, { fill: '#4b3c3a', r: 10 }); for (let i = 0; i < 26; i++) { let x = 26 + seed(i) * 348, y = top + 24 + seed(i + 40) * 92; const near = Math.abs(x - 200) < 92; if (near) y += q.on * 34; if (y < top + 118 && !(x < 142 && y < top + 58) && !(x > 258 && y < top + 58)) { g.c.globalAlpha = 0.55; g.c.strokeStyle = g.col('hot'); g.c.lineWidth = 1.8; g.c.beginPath(); g.c.arc(x + Math.sin(t + i) * 2, y, 4, 0, TAU); g.c.stroke(); g.c.globalAlpha = 1; } }
    for (const x of [28, 262]) { g.box(x, top, 110, 52, { fill: '#1f6b60', r: 12 }); for (let i = 0; i < 12; i++) g.dot(x + 12 + (i % 6) * 17 + Math.sin(t * 2 + i * 2) * 2.5, top + 16 + Math.floor(i / 6) * 18 + Math.cos(t * 1.7 + i) * 2.5, 3.4, 'sig', 0.95); }
    g.box(138, top, 124, 9 + 5 * q.on, { fill: 'sig', r: 3, a: 0.42 * q.on }); if (q.vg > 0.02) for (let i = 0; i < 9; i++) g.arrow(150 + i * 12.6, top - 8, 150 + i * 12.6, top + 8 + q.vg * 18, { line: 'hot', lw: 1.4, a: 0.2 + q.vg * 0.4 });
    const N = Math.round(q.on * 13) || (lg > 2.6 ? 1 : 0); for (let i = 0; i < N; i++) { const u = (i / Math.max(1, N) + run) % 1; g.dot(136 + u * 128, top + 7 + Math.sin(i * 5 + t * 4) * 2, 3.6, 'sig'); }
    g.box(134, top - 14, 132, 13, { fill: '#cfe6ee', r: 2, a: 0.85 }); g.box(134, top - 58, 132, 44, { fill: '#8d99a3', r: 5 }); for (const x of [62, 298]) g.box(x, top - 40, 42, 40, { fill: '#b98a4a', r: 3 }); for (const [x, y] of [[83, top - 40], [200, top - 58], [319, top - 40]]) g.line(x, y, x, 42, { line: '#b98a4a', lw: 5 });
    g.text(200, top - 35, 'gate', { size: 17, bold: true, fill: '#10181f' }); g.text(83, 26, 'source', { size: 16 }); g.text(319, 26, 'drain', { size: 16 }); g.text(200, 26, `${q.vg.toFixed(2)} V`, { size: 18, bold: true, fill: 'hot' }); g.text(200, top + 108, 'P-type silicon', { size: 15, fill: 'soft' }); g.line(130, top - 9, 116, top - 58, { line: 'soft', lw: 1.5 }); g.text(112, top - 68, 'glass', { size: 14, fill: 'soft' });
    const k = p.g, X = v => 76 + v / 1.2 * 304, Y = a => 250 - (Math.log10(a) + 13) / 10 * 225; k.clear(); for (let i = 0; i <= 12; i++) k.line(X(i / 10), 18, X(i / 10), 250, { line: 'line', lw: 1, a: 0.6 }); for (let e = -13; e <= -3; e++) k.line(76, Y(10 ** e), 380, Y(10 ** e), { line: 'line', lw: 1, a: e % 2 ? 0.45 : 1 });
    ['1 pA', '100 pA', '10 nA', '1 µA', '100 µA'].forEach((s, i) => k.text(68, Y(10 ** (-12 + 2 * i)), s, { size: 14, align: 'right', fill: 'soft' })); for (const v of [0, 0.4, 0.8, 1.2]) k.text(X(v) - (v === 1.2 ? 8 : 0), 269, `${v} V`, { size: 14, fill: 'soft' }); k.line(76, Y(1e-7), 380, Y(1e-7), { line: 'hot', lw: 2, dash: [6, 5] }); k.text(376, Y(1e-7) - 11, '0.1 µA', { size: 14, align: 'right', fill: 'hot' });
    const pts = q.seen.filter(([, a]) => a > 5e-14).sort((a, b) => a[0] - b[0]).map(([v, a]) => [X(v), Y(a)]); pts.forEach(([x, y], i) => { if (i && x - pts[i - 1][0] < 20) k.line(...pts[i - 1], x, y, { line: 'sig', lw: 2.5 }); }); pts.forEach(([x, y]) => k.dot(x, y, 2.6, 'sig')); if (q.amps > 5e-14) k.dot(X(q.vg), Y(q.amps), 7, 'hot');
  });
  return { el: h('div', { class: 'stage two dark' }, cv, p.cv), set: x => { q = { ...q, ...x }; }, stop };
}

// --- Free electrons and holes on top of the crystal. They come from the foreign atoms and follow the battery.
export function carriersView(columns, rows) {
  const { cv, g } = screen('Free electrons and holes', 700, 300); let q = { cells: [], diode: false, bat: null }, list = [], sparks = [];
  const home = i => [(i % columns + 0.5) / columns * 700, (Math.floor(i / columns) + 0.5) / rows * 300];
  const sync = () => { const old = list; list = q.cells.flatMap((c, i) => c ? [old.find(o => o.i === i && o.e === (c === 1)) || (([x, y]) => ({ i, e: c === 1, x, y, a: Math.random() * TAU, s: seed(i) }))(home(i))] : []); };
  const stop = loop((t, dt) => {
    const wide = cv.clientWidth, tall = cv.clientHeight; if (!wide) return; if (cv.width !== wide * 2 || cv.height !== tall * 2) { cv.width = wide * 2; cv.height = tall * 2; } const sx = wide * 2 / 700, sy = tall * 2 / 300, near = wide < 500 ? 1.5 : 1, at = f => (o, ...r) => { g.c.save(); g.c.translate(o.x, o.y); g.c.scale(2 * near / sx, 2 * near / sy); f(...r); g.c.restore(); }, ball = at(() => g.dot(0, 0, 5.4, 'sig')), ring = at(() => { glow(g, 0, 0, 15, '255,154,94', 0.35); g.c.strokeStyle = '#ffd2b0'; g.c.lineWidth = 2.4; g.c.beginPath(); g.c.arc(0, 0, 5, 0, TAU); g.c.stroke(); });
    g.c.setTransform(sx, 0, 0, sy, 0, 0); g.c.clearRect(0, 0, 700, 300); const gap = !q.diode ? 0 : q.bat === 'n' ? 105 : q.bat === 'p' ? 0 : 34; if (gap) { const gr = g.c.createLinearGradient(350 - gap, 0, 350 + gap, 0); gr.addColorStop(0, 'rgba(230,240,246,0)'); gr.addColorStop(0.5, 'rgba(230,240,246,.2)'); gr.addColorStop(1, 'rgba(230,240,246,0)'); g.c.fillStyle = gr; g.c.fillRect(350 - gap, 0, 2 * gap, 300); }
    for (const o of list) {
      o.a += (Math.random() - 0.5) * 6 * dt * 4; const sp = 46; o.x += Math.cos(o.a) * sp * dt; o.y += Math.sin(o.a) * sp * dt; const drift = !q.bat || !q.diode ? 0 : q.bat === 'p' ? 95 : -130; o.x += (o.e ? -1 : 1) * drift * dt; // plus on the left pushes holes to the right and draws electrons to the left
      const lo = q.diode && o.e ? 350 + gap : 8, hi = q.diode && !o.e ? 350 - gap : 692; if (q.diode && q.bat === 'p') { if (o.e ? o.x < 350 : o.x > 350) { sparks.push([350, o.y, 0]); o.x = o.e ? 692 - Math.random() * 60 : 8 + Math.random() * 60; o.y = 20 + Math.random() * 260; } } else { if (o.x < lo) { o.x = lo; o.a = Math.random() * 2 - 1; } if (o.x > hi) { o.x = hi; o.a = Math.PI + Math.random() * 2 - 1; } } o.y = clamp(o.y, 10, 290); if (o.y < 12 || o.y > 288) o.a = -o.a; o.x = clamp(o.x, 6, 694);
      if (o.e) ball(o); else ring(o);
    }
    sparks = sparks.filter(s => (s[2] += dt * 2.4) < 1); for (const [x, y, z] of sparks) glow(g, x, y, 12 + 34 * z, '255,240,200', 0.8 * (1 - z));
  });
  cv.classList.add('overlay'); cv.classList.remove('screen'); cv.removeAttribute('role'); cv.setAttribute('aria-hidden', 'true'); cv.removeAttribute('aria-label');
  return { el: cv, set: x => { q = { ...q, ...x }; sync(); }, stop };
}

// --- The circuit of a voltage converter, with the parts as they look. phase: 0 to 1 within one turn of the switch.
export function converter(g, { input = 12, duty = 0.1, phase = 0, coil = 1, heat: hot = 0, out = 1, t = 0 }) {
  const on = phase < duty, y1 = 34, y2 = 122, A = on ? 'hot' : 'soft'; wire(g, 46, y2, 434, y2, 'sig', 'sig'); wire(g, 46, y1, 100, y1, 'hot', 'hot'); wire(g, 46, y1, 46, y2, 'hot', 'sig'); wire(g, 100, y1, 176, y1, 'hot', A); wire(g, 176, y1, 290, y1, A, '#a9b58a'); wire(g, 290, y1, 434, y1, '#a9b58a', '#a9b58a'); wire(g, 340, y1, 340, y2, '#a9b58a', 'sig'); wire(g, 434, y1, 434, y2, '#a9b58a', 'sig'); wire(g, 192, y1, 192, y2, A, 'sig');
  if (on) flow(g, 46, y1, 192, y1, t * 90); else flow(g, 192, y2, 192, y1, t * 90); flow(g, 192, y1, 434, y1, t * 90); flow(g, 434, y1, 434, y2, t * 90); flow(g, 434, y2, on ? 46 : 192, y2, t * 90);
  if (hot > 0.02) glow(g, 140, y1, 60, '255,96,60', hot); body(g, 'battery', 46, y1, 46, y2); body(g, 'switch', 100, y1, 180, y1, { open: !on }); body(g, 'diode', 192, y2, 192, y1); g.c.save(); const k = 0.62 + 0.42 * Math.sqrt(coil); g.c.translate(252, y1); g.c.scale(k, k); body(g, 'coil', -45, 0, 45, 0, { on: 0.35 }); g.c.restore(); body(g, 'capacitor', 340, y1, 340, y2, { v: 1e-4, q: 0 }); body(g, 'device', 434, y1, 434, y2, { live: 1 });
  g.text(74, 78, `${input} V`, { size: 15, align: 'left', fill: 'soft' }); g.text(406, 78, out, { size: 15, align: 'right', fill: 'ink', bold: true });
}

// --- Who had the core, second by second. Engineers call such a picture a trace.
export function traceView(names, total) {
  const up = small(), W = up ? 420 : 800, rh = 26, H = 34 + names.length * rh + 22, { cv, g } = screen('Which program had the core, and when', W, H), L = up ? 92 : 120, R = W - 14, col = ['sig', '#6aa8ff', 'hot', '#ab9eff']; let runs = [], now = 0, marks = [];
  const X = t => L + t / total * (R - L), draw = () => {
    g.clear(); g.text(12, 17, 'the core', { size: 14, align: 'left', fill: 'soft' }); for (let s = 0; s <= total; s += up ? 10 : 5) { g.line(X(s), 28, X(s), H - 20, { line: 'line', lw: 1 }); g.text(X(s) - (s === total ? 8 : 0), H - 9, `${s} s`, { size: 14, fill: 'soft' }); }
    names.forEach((n, k) => { const y = 30 + k * rh; g.box(L, y + 3, R - L, rh - 6, { fill: '#1d272e', r: 3 }); g.text(L - 10, y + rh / 2, n, { size: 14, align: 'right', fill: 'soft' }); }); for (const r of runs) { const y = 30 + r.k * rh, a = X(r.a), b = X(r.b ?? now); if (b - a > 0.6) g.box(a, y + 3, b - a, rh - 6, { fill: r.wait ? '#55636e' : col[r.k], r: 2 }); }
    for (const m of marks) g.path([[X(m) - 5, 21], [X(m) + 5, 21], [X(m), 29]], { fill: 'hot', line: null, close: true }); g.line(X(now), 24, X(now), H - 18, { line: 'ink', lw: 2 });
  };
  return { el: cv, clear: () => { runs = []; marks = []; now = 0; draw(); }, click: t => marks.push(t), add: (t, k, wait) => { now = t; const l = runs.at(-1); if (k === null || k < 0) { if (l && l.b === undefined) l.b = t; } else if (!l || l.k !== k || l.wait !== wait || l.b !== undefined) { if (l && l.b === undefined) l.b = t; runs.push({ k, wait, a: t }); } draw(); }, draw };
}

// --- Walking downhill: the landscape on the left, and the curve that every training run is judged by on the right.
export function slopeView(F, D) {
  const up = small(), a = screen('The loss for every value of the weight. The ball stands on it', up ? 420 : 480, 290), b = screen('The loss after each step', up ? 420 : 300, up ? 200 : 290); let q = { path: [-4], lr: 0.2 }, born = 0, now = 0; const W = a.g.w, X = x => 26 + (x + 8) / 22 * (W - 52), Y = y => 262 - Math.min(42, y) * 6.3;
  const stop = loop(t => {
    now = t; const g = a.g, path = q.path, x = path.at(-1), k = path.length - 1; g.clear(); const pts = Array.from({ length: 111 }, (_, i) => { const u = -8 + i * 0.2; return [X(u), Y(F(u))]; }); const gr = g.c.createLinearGradient(0, 40, 0, 270); gr.addColorStop(0, 'rgba(255,154,94,.30)'); gr.addColorStop(1, 'rgba(79,214,193,.30)'); g.c.fillStyle = gr; g.c.beginPath(); pts.forEach(([u, v], i) => i ? g.c.lineTo(u, v) : g.c.moveTo(u, v)); g.c.lineTo(X(14), 282); g.c.lineTo(X(-8), 282); g.c.closePath(); g.c.fill(); g.path(pts, { line: 'ink', lw: 3 }); g.line(X(3), 262, X(3), 276, { line: 'sig', lw: 3 }); g.text(X(3), 24, 'best', { size: 15, fill: 'sig' }); g.line(X(3), 36, X(3), 252, { line: 'sig', lw: 1.5, dash: [3, 7], a: 0.7 });
    const inside = v => v >= -8 && v <= 14; for (let i = 1; i < path.length; i++) if (inside(path[i - 1]) && inside(path[i])) { const [u, v] = [path[i - 1], path[i]], m = (X(u) + X(v)) / 2, top = Math.min(Y(F(u)), Y(F(v))) - 26, arc = Array.from({ length: 13 }, (_, j) => { const s = j / 12; return [(1 - s) ** 2 * X(u) + 2 * s * (1 - s) * m + s * s * X(v), (1 - s) ** 2 * Y(F(u)) + 2 * s * (1 - s) * top + s * s * Y(F(v))]; }); g.path(arc, { line: 'soft', lw: 1.8, dash: [4, 5], a: i > path.length - 4 ? 0.9 : 0.35 }); g.dot(X(u), Y(F(u)), 4, 'soft'); }
    if (inside(x)) { const z = k ? clamp((t - born) / 0.35) : 1, from = path[Math.max(0, k - 1)], u = inside(from) ? from + (x - from) * z : x, lift = Math.sin(z * Math.PI) * 20 * (k ? 1 : 0), d = D(x), len = Math.min(70, Math.abs(d) * 16); if (Math.abs(d) > 0.06 && z === 1) { const e = X(x) - Math.sign(d) * len; g.arrow(X(x), Y(F(x)) - 12, e, Y(F(x)) - 12, { line: 'hot', lw: 4 }); } g.dot(X(u), Y(F(u)) - 11 - lift, 11, 'hot'); } else { g.box(W / 2 - 86, 98, 172, 44, { fill: 'panel', line: 'bad', r: 10 }); g.text(W / 2, 121, 'off the chart', { size: 21, bold: true, fill: 'bad' }); }
    const p = b.g, w = p.w, h2 = p.h, n = Math.max(12, k), high = Math.max(2, Math.min(9, Math.ceil(Math.log10(Math.max(...path.map(F)))))), PX = i => 62 + i / n * (w - 82), PY = l => { const v = clamp((Math.log10(Math.max(0.3, l)) + 0.55) / (high + 0.75)); return h2 - 40 - v * (h2 - 78); }; p.clear(); p.text(14, 20, 'loss after each step', { size: 15, align: 'left', fill: 'soft' }); for (let e = 0; e <= high; e += high > 4 ? 3 : 1) { const l = 10 ** e; p.line(62, PY(l), w - 18, PY(l), { line: 'line', lw: 1 }); p.text(54, PY(l), e < 4 ? nice(l) : e < 7 ? `${10 ** (e - 3)} T` : `${10 ** (e - 6)} M`, { size: 14, align: 'right', fill: 'soft' }); } p.line(62, PY(0.4), w - 18, PY(0.4), { line: 'sig', lw: 1.5, dash: [3, 6] }); for (const i of [0, 6, 12]) if (i <= n) p.text(PX(i), h2 - 20, String(i), { size: 14, fill: 'soft' }); const L = path.map((v, i) => [PX(i), PY(F(v))]); if (L.length > 1) p.path(L, { line: Math.abs(x) > 14 ? 'bad' : 'hot', lw: 3 }); p.dot(...L.at(-1), 6, 'hot');
  });
  return { el: h('div', { class: 'stage slope dark' }, a.cv, b.cv), set: x => { if ((x.path?.length || 0) !== q.path.length) born = now; q = { ...q, ...x }; }, stop };
}

// --- A processor for AI with its memory chips. They fill up with the model, and the words come out as fast as it would really write.
const WORDS = 'The sky looks blue because the air scatters short waves of light much more than long ones. Blue light therefore reaches your eyes from every direction, while red light travels almost straight on. In the evening the light has to cross far more air, and only the red is left over.'.split(' ');
export function cardView() {
  const up = small(), W = up ? 420 : 800, H = up ? 300 : 230, { cv, g } = screen('A processor with eight memory chips around it', W, H), line = h('p', { class: 'typed dark', 'aria-hidden': 'true' }); let q = { ram: 8, weights: 16, cache: 1, bw: 40, tokens: 0, ok: false }, shown = -1, start = 0, run = 0;
  const cx = W / 2, cy = up ? 150 : 104, cw = up ? 74 : 92, chh = up ? 62 : 68, spots = up ? [0, 1, 2, 3].flatMap(k => [[14 + k * 102, 16], [14 + k * 102, H - 78]]) : [0, 1].flatMap(k => [0, 1].flatMap(j => [[30 + j * 112, 24 + k * 88], [W - 30 - cw - j * 112, 24 + k * 88]])).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const stop = loop((t, dt) => {
    run += dt * (20 + 60 * Math.log10(q.bw / 10)); g.clear(); g.box(8, 8, W - 16, H - 16, { fill: '#16312c', r: 12 }); const each = q.ram / 8, total = q.weights + q.cache; for (const [x, y] of spots) { const a = x + cw / 2, b = y + chh / 2; if (up) { const ex = clamp(a, cx - 46, cx + 46); g.line(a, b, ex, cy, { line: '#8a6d33', lw: 3 }); if (q.ok) flow(g, a, b, ex, cy, run, { gap: 18, r: 2.6 }); } else { const ex = cx + Math.sign(a - cx) * 60; g.line(a, b, ex, clamp(b, cy - 34, cy + 34), { line: '#8a6d33', lw: 3 }); if (q.ok) flow(g, a, b, ex, clamp(b, cy - 34, cy + 34), run, { gap: 18, r: 2.6 }); } }
    spots.forEach(([x, y], k) => { g.box(x, y, cw, chh, { fill: '#20272d', line: '#56636d', r: 5 }); const top = v => clamp((v - k * each) / each), w = top(q.weights), c = top(total), hh = chh - 10, bad = total > q.ram; if (w > 0) g.box(x + 5, y + 5 + hh * (1 - w), cw - 10, hh * w, { fill: bad ? '#a8413a' : '#2f8f83', r: 2 }); if (c > w) g.box(x + 5, y + 5 + hh * (1 - c), cw - 10, hh * (c - w), { fill: 'hot', r: 2 }); g.text(x + cw / 2, y + chh / 2 + 1, `${Number(each.toFixed(1))} GB`, { size: 15, bold: true }); });
    const s = up ? 92 : 120, b = up ? 84 : 128; g.box(cx - s / 2, cy - b / 2, s, b, { fill: '#8f9aa3', r: 6 }); g.box(cx - s / 2 + 14, cy - b / 2 + 14, s - 28, b - 28, { fill: '#27323a', r: 4 }); for (let i = 0; i < 12; i++) { const z = q.ok ? 0.25 + 0.75 * Math.abs(Math.sin(t * 5 + i * 1.7)) : 0.12, gw = (s - 40) / 4, gh = (b - 40) / 3; g.box(cx - s / 2 + 20 + (i % 4) * gw, cy - b / 2 + 20 + Math.floor(i / 4) * gh, gw - 4, gh - 4, { fill: 'sig', r: 2, a: z }); }
    if (total > q.ram) { g.box(cx - 130, H - (up ? 118 : 40), 260, 30, { fill: 'panel', line: 'bad', r: 8 }); g.text(cx, H - (up ? 102 : 24), `${(total - q.ram).toFixed(1)} GB too much`, { size: 16, bold: true, fill: 'bad' }); } else if (!up) g.text(cx, H - 24, `${total.toFixed(1)} of ${q.ram} GB used, ${q.bw} GB move each second`, { size: 15, fill: 'soft' });
    const n = q.ok ? Math.floor((t - start) * q.tokens) % (WORDS.length + Math.ceil(q.tokens)) : 0; if (n !== shown) { shown = n; line.textContent = q.ok ? WORDS.slice(0, n).join(' ') + ' ▌' : 'No room, no words.'; }
  });
  return { el: h('div', { class: 'stage dark' }, cv, line), set: x => { q = { ...q, ...x }; }, stop };
}
