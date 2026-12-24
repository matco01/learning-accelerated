// The circuit board: place parts, watch the current, and test what you built. The rules and levels are in core/board.js.
import { h, fill, btn, slider, choices } from '../ui.js';
import { icon } from '../icons.js';
import { sfx, chord } from '../fx.js';
import { screen, loop, pen } from '../film.js';
import { LEVELS, PARTS, Sim, test, tones, show, ends, free, covers, edgesOf, fits, need, turnPart } from '../core/board.js';
import { symbol, transistor, triangle, tint, flow, LIGHTS } from '../symbols.js';
import { base, body, wire, chip, housing, legs3 } from '../parts.js';
import { ringNames } from '../core/rings.js';
import { levels, read, note, say } from './kit.js';
const Q = 90, at = v => 45 + v * Q, cap = t => t[0].toUpperCase() + t.slice(1);
// Real parts, or the diagram that engineers draw. The choice counts for every board, and is kept on this device.
let view = 'real'; try { view = localStorage.getItem('board-view') || 'real'; } catch {}
// One level reads the board as heat: degrees instead of volts, watts instead of amps.
const unitFor = level => (v, u) => level.units ? `${Number(v.toPrecision(3))} ${level.units[u] || u}` : show(v, u);
export function board(root, ctx) { return levels(root, ctx, ctx.build.levels.map(id => ({ ...LEVELS[id], ...ctx.build.opts })), (box, level, win) => play(box, ctx, level, win)); }
// An open board, for the challenges: its level comes from outside, and so does the judge. level.judge(parts) is called by "Test it", level.onchange(parts) after every change.
export const bench = (root, level, data, save) => { const box = h('div', { class: 'sim' }); root.append(box); return play(box, { data, save, build: {} }, level, () => {}); };

function play(box, ctx, level, win) {
  const own = ((ctx.data.boards ||= {})[level.id] ||= { parts: [], knobs: {} }), W = level.cols * Q, H = level.rows * Q, below = level.scope ? 132 : 0, { cv, g } = screen('Circuit board. The places are listed as buttons.', W, H + below), open = new Set(free(level)), limit = level.tools, tell = unitFor(level);
  const nameOf = t => level.names?.[t] || PARTS[t].name, low = t => nameOf(t) === 'LED' ? 'LED' : nameOf(t).toLowerCase(), looks = t => !level.units ? t : { battery: 'fan', resistor: 'sink' }[t] || t, seeing = h('div', { class: 'seeing' });
  const spots = h('div', { class: 'spots' }), wrap = h('div', { class: 'circuit dark', style: `max-width:${Math.round(W * 1.3)}px` }, cv, spots), tray = h('div', { class: 'tray', role: 'group', 'aria-label': 'Parts' }), panel = h('div', { class: 'partpanel' }), out = h('ul', { class: 'proof', 'aria-live': 'polite' }), msg = note(''), knobs = h('div');
  let tool = Object.keys(limit)[0], sel = null, sim, trace = [], phase = new Map(), dead = '', since = 0;
  const left = t => (limit[t] || 0) - own.parts.filter(p => p.t === t).length, mine = e => own.parts.find(p => covers(p).includes(e)), fixedAt = e => sim.recs.find(r => r.fixed && r.t !== 'wire' && PARTS[r.t].name && covers(r).includes(e)), valuesOf = t => level.values?.[t] || PARTS[t].values;
  const same = (r, o) => r.t === o.t && r.at === o.at && r.fixed === o.fixed;
  // A change makes a new circuit. Charge in capacitors, current in coils and the switches stay as they were.
  function renew(fresh = false) {
    const old = sim; sim = new Sim(level, own.parts, own.knobs); dead = '';
    if (old && !fresh) { sim.t = old.t; for (const r of sim.recs) { const o = old.recs.find(x => same(r, x)); if (!o) continue; if (r.t === 'switch') r.on = o.on; if (r.el.k === 'C') r.el.u = o.el.u; if (r.el.k === 'L') r.el.i = o.el.i; } } else trace = [];
    if (!speed()) sim.settle();
  }
  const rebuild = fresh => { renew(fresh); drawSpots(); drawTray(); drawPanel(); level.onchange?.(own.parts); };
  const speed = () => typeof level.speed === 'function' ? level.speed(sim) : level.speed || 0, changed = () => { fill(out); ctx.save(); rebuild(); };
  function act(e) {
    if (level.look) { const p = mine(e); sel = p && p.t !== 'wire' ? p.at : null; drawPanel(); return; }
    const p = mine(e), f = p ? null : fixedAt(e);
    if (p?.t === 'wire') { own.parts.splice(own.parts.indexOf(p), 1); sel = null; sfx('flip'); changed(); }
    else if (p) { if (p.t === 'switch') { const r = sim.recs.find(r => r.own !== undefined && r.at === e); r.on = !r.on; } sel = p.at; sfx('tap'); if (!speed()) sim.settle(); drawPanel(); drawSpots(); }
    else if (f) { if (f.t === 'switch' && !f.auto) { f.on = !f.on; sfx('tap'); if (!speed()) sim.settle(); say(msg, `The switch is ${f.on ? 'closed' : 'open'}.`); } sel = e; drawPanel(); }
    else if (open.has(e)) {
      if (!tool || left(tool) <= 0) { const next = Object.keys(limit).find(t => left(t) > 0); say(msg, tool ? `No ${low(tool)} left.${next ? ` Choose another part, or tap one on the board to take it off.` : ''}` : 'Choose a part first.'); sfx('bad'); return; }
      const v = valuesOf(tool), q = { t: tool, at: e }; if (level.open && !fits(level, own.parts, q)) { say(msg, need(tool)); sfx('bad'); return; } if (v) q.v = v.includes(PARTS[tool].v) ? PARTS[tool].v : v[Math.floor(v.length / 2)]; if (tool === 'nmos' && ends(e)[1][1] === level.rows - 1) q.up = true; /* its gate would lie on the minus line */ own.parts.push(q); sel = tool === 'wire' ? null : e; sfx('step'); say(msg, ''); if (left(tool) <= 0) tool = Object.keys(limit).find(t => left(t) > 0) || tool; changed();
    }
  }
  // Invisible buttons, one for each place: for the keyboard, for screen readers and for the tests. Fingers and mouse go to the nearest place.
  const where = e => { const [[x, y], [u]] = ends(e); return u > x ? `row ${y + 1}, between column ${x + 1} and ${x + 2}` : `column ${x + 1}, between row ${y + 1} and ${y + 2}`; };
  function drawSpots() {
    const f = document.activeElement?.dataset?.edge, seen = new Set(), list = [...open, ...sim.recs.filter(r => r.fixed && r.t !== 'wire' && PARTS[r.t].name).map(r => r.at)].filter(e => !seen.has(e) && seen.add(e));
    fill(spots, list.map(e => { const [[x, y], [u, w]] = ends(e), p = mine(e), r = p ? null : fixedAt(e), name = p && p.at !== e ? `Part of the ${low(p.t)}` : p ? `${nameOf(p.t)}${p.v ? ' ' + tell(p.v, PARTS[p.t].unit) : ''}` : r ? nameOf(r.t) : 'Empty place'; return h('button', { type: 'button', 'data-edge': e, 'aria-label': `${name}, ${where(e)}`, style: `left:${(at(x) + at(u)) / 2 / W * 100}%;top:${(at(y) + at(w)) / 2 / (H + below) * 100}%`, onclick: () => act(e) }); }));
    if (f) spots.querySelector(`[data-edge="${f}"]`)?.focus();
  }
  const priceOf = (t, v) => { const p = level.prices[t], x = typeof p === 'function' ? p(v ?? valuesOf(t)[0]) : p; return !x ? 'free' : `${typeof p === 'function' && v === undefined ? 'from ' : ''}€${x.toFixed(2)}`; };
  function drawTray() {
    fill(tray, Object.keys(limit).map(t => { const n = left(t), pic = h('canvas', { width: 116, height: 72, 'aria-hidden': 'true' }); requestAnimationFrame(() => { if (!pic.isConnected) return; const p = pen(pic.getContext('2d'), 1, null, pic); if (view === 'real') { if (t === 'nmos') { legs3(p, [72, 3], [72, 69], [18, 36], {}); return housing(p, 72, 36, 0.7); } if (t === 'comp' || t === 'amp') return chip(p, [0, 2], [0, 70], [116, 36]); if (t === 'wire') return wire(p, 14, 42, 102, 42, 'sig', 'sig', true); p.line(6, 42, 110, 42, { line: 'soft', lw: 5 }); return body(p, looks(t), 6, 42, 110, 42, { v: valuesOf(t)?.includes(PARTS[t].v) ? PARTS[t].v : valuesOf(t)?.[0], light: level.colors?.light || LIGHTS[level.colors?.led || 'red'], open: true }); }
      if (t === 'nmos') return transistor(p, [72, 3], [72, 69], [18, 36]); if (t === 'comp' || t === 'amp') return triangle(p, [6, 6], [6, 66], [108, 36]); symbol(p, t, 6, 42, 110, 42, { light: level.colors?.light || LIGHTS[level.colors?.led || 'red'], open: true }); });
      return h('button', { type: 'button', class: 'traypart', 'data-tool': t, 'aria-pressed': String(tool === t), disabled: n <= 0, onclick: () => { tool = t; sel = null; sfx('tap'); drawTray(); drawPanel(); } }, pic, h('span', {}, nameOf(t), h('small', {}, n <= 0 ? 'used up' : level.prices ? priceOf(t) : `${n} left`))); }));
  }
  function drawPanel() {
    const now = () => sim.recs.find(x => x.at === sel && x.t !== 'wire' && PARTS[x.t].name) || fixedAt(sel), r = sel && now(); if (!r) { sel = null; fill(panel, h('p', { class: 'soft' }, level.look ? `Tap a part to read it.${level.knobs ? ' Change what is outside, and watch the current.' : ''}` : own.parts.length ? 'Tap a part to read or change it. Tap a wire to remove it.' : `Choose a part, then tap a free place between two dots.${limit.wire ? ' You can also draw wires from dot to dot.' : ''}`)); return; }
    const p = r.own === undefined || level.look ? null : own.parts[r.own], v = p && valuesOf(p.t), un = PARTS[r.t].unit;
    const meters = h('div', { class: 'meters' }); panel.meters = () => { const x = sel && now(); if (x) fill(meters, x.t === 'ldr' ? h('span', {}, show(x.el.r, 'Ω')) : null, ['nmos', 'comp', 'amp'].includes(x.t) ? null : [[sim.V(x), 'V', 1e-4], [sim.I(x), 'A', 1e-7], [sim.P(x), 'W', 1e-5]].slice(0, level.units ? 2 : 3).map(([n, u, tiny]) => h('span', {}, tell(Math.abs(n) < tiny ? 0 : PARTS[x.t].turns && u !== 'W' ? n : Math.abs(n), u).replace('-', '−')))); };
    const code = h('small', { class: 'rings' }), tellRings = () => { code.textContent = view === 'real' && r.t === 'resistor' && !level.units ? ringNames(p?.v ?? r.v ?? PARTS.resistor.v) : ''; }; tellRings();
    fill(panel, h('div', { class: 'parthead' }, h('b', {}, nameOf(r.t) + (v ? '' : un && !p && typeof r.v !== 'function' ? `, ${tell(r.v ?? PARTS[r.t].v, un)}` : ''), code), meters),
      v ? slider(`Value of the ${low(p.t)}`, { min: 0, max: v.length - 1, step: 1, value: v.indexOf(p.v), show: i => tell(v[i], un) + (typeof level.prices?.[p.t] === 'function' ? `, ${priceOf(p.t, v[i])}` : ''), onchange: i => { p.v = v[i]; tellRings(); fill(out); ctx.save(); renew(); level.onchange?.(own.parts); panel.meters(); } }) : null,
      p ? h('div', { class: 'partacts' }, PARTS[p.t].turns ? btn('Turn around', () => { turnPart(p); sfx('flip'); changed(); }, 'small') : null, btn('Take off', () => { own.parts.splice(own.parts.indexOf(p), 1); sel = null; sfx('flip'); changed(); }, 'small quiet')) : null); panel.meters();
  }
  fill(knobs, (level.knobs || []).map(k => { const v = () => own.knobs[k.id] ?? k.start, words = x => k.say ? k.say(x) : `${String(x).replace('-', '−')} ${k.unit || ''}`.trim(), set = x => { own.knobs[k.id] = x; ctx.save(); if (!k.live) fill(out); sim.k[k.id] = x; dead = ''; sim.burnt = sim.short = false; if (!speed()) sim.settle(); };
    if (k.values.length > 3) return slider(k.label, { min: 0, max: k.values.length - 1, step: 1, value: k.values.indexOf(v()), show: i => words(k.values[i]), onchange: i => set(k.values[i]) });
    const row = h('div', { class: 'knobrow' }), draw = () => fill(row, h('span', {}, k.label), choices(k.values.map(x => [x, words(x)]), v(), x => { set(x); sfx('tap'); draw(); }, k.label)); draw(); return row; }));

  // Fingers and mouse. With the wire in hand, a line can be drawn from dot to dot.
  const point = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * (H + below)]; }, dotAt = ([x, y], far = 30) => { const c = Math.round((x - 45) / Q), r = Math.round((y - 45) / Q); return c >= 0 && r >= 0 && c < level.cols && r < level.rows && Math.hypot(x - at(c), y - at(r)) < far ? [c, r] : null; };
  const nearest = ([x, y]) => { let best = null, d = 40; const try_ = e => { const [[a, b], [c, f]] = ends(e), k = Math.hypot((at(a) + at(c)) / 2 - x, (at(b) + at(f)) / 2 - y); if (k < d) { d = k; best = e; } }; open.forEach(try_); sim.recs.forEach(r => { if (r.fixed && r.t !== 'wire' && PARTS[r.t].name) covers(r).forEach(try_); }); return best; };
  let pull = null; wrap.addEventListener('touchstart', e => { const t = e.touches[0]; if (tool === 'wire' && t && dotAt(point(t))) e.preventDefault(); }, { passive: false });
  wrap.addEventListener('pointerdown', e => { const p = point(e); pull = { from: p, dot: tool === 'wire' ? dotAt(p) : null, made: 0, x: e.clientX, y: e.clientY }; if (pull.dot) wrap.setPointerCapture(e.pointerId); });
  wrap.addEventListener('pointermove', e => { if (!pull?.dot) return; const p = pull.now = point(e), d = dotAt(p, 34); if (!d || (d[0] === pull.dot[0] && d[1] === pull.dot[1])) return; const path = d[0] === pull.dot[0] || d[1] === pull.dot[1] ? `${pull.dot} ${d}` : null; pull.dot = d; if (!path) return; for (const x of edgesOf(path)) if (open.has(x) && !mine(x) && left('wire') > 0) { own.parts.push({ t: 'wire', at: x }); pull.made++; sfx('step'); } if (pull.made) { sel = null; changed(); } });
  wrap.addEventListener('pointerup', e => { const p = pull; pull = null; if (!p || p.made || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 14) return; const n = nearest(point(e)); if (n) act(n); }); wrap.addEventListener('pointercancel', () => { pull = null; });

  const vtop = level.top || (level.scope?.max && level.speed && level.scope.unit === 'V' && level.id !== 'spark' ? level.scope.max : 9), vlow = level.scope?.min ?? 0, tone = v => tint(g, (v - vlow) / (vtop - vlow)), volt = n => tone(sim.c.v[n]);
  const label = (x, y, d, s, o = {}) => o.tag && d === 'v' ? (label(x, y - 5, d, o.tag, { ...o, tag: '' }), label(x, y + 16, d, s, { ...o, tag: '' })) : d === 'h' ? g.text(x, y - (o.up || 27), s, { size: 17, ...o }) : x > W - 80 ? g.text(x - 28, y - 9, s, { size: 17, align: 'right', ...o }) : g.text(x + (o.off || 28), y - 9, s, { size: 17, align: 'left', ...o });
  // Is there a wide chip above this place? Then the value goes below the part.
  const under = (x, y) => sim.recs.some(q => (q.t === 'amp' || q.t === 'comp') && covers(q).some(e => e === `${x},${y - 1},v` || e === `${x + 1},${y - 1},v`));
  function paint(t, dt) {
    const real = view === 'real', later = [], dots = []; for (let y = 0; y < level.rows; y++) for (let x = 0; x < level.cols; x++) dots.push([at(x), at(y)]);
    g.clear(); if (real) base(g, W, H, dots); else for (const [x, y] of dots) g.dot(x, y, 4, 'line');
    if (!own.parts.length || tool) for (const e of open) if (!mine(e)) { const [[a, b], [c, d]] = ends(e); g.line(at(a) + (c > a ? 22 : 0), at(b) + (d > b ? 22 : 0), at(c) - (c > a ? 22 : 0), at(d) - (d > b ? 22 : 0), { line: real ? 'soft' : 'line', lw: 2, dash: [3, 7], a: real ? 0.42 : 0.75 }); }
    if (sel) { const [[a, b], [c, d]] = ends(sel); g.box((at(a) + at(c)) / 2 - 36, (at(b) + at(d)) / 2 - 36, 72, 72, { fill: real ? null : 'code', line: real ? 'ink' : null, r: 14, a: real ? 0.5 : 0.9 }); }
    const legsAt = {}; for (const r of sim.recs) if (r.a !== undefined && r.t !== 'stray' && r.t !== 'core') for (const [x, y] of ends(r.at)) legsAt[x + ',' + y] = (legsAt[x + ',' + y] || 0) + 1;
    for (const r of sim.recs) {
      if (r.t === 'stray' || r.t === 'core') continue; const [[a, b], [c, d]] = ends(r.at), x1 = at(a), y1 = at(b), x2 = at(c), y2 = at(d), way = c > a ? 'h' : 'v', mx = (x1 + x2) / 2, my = (y1 + y2) / 2, i = sim.I(r);
      if (r.t === 'nmos') { const o = { d: volt(r.d), s: volt(r.s), g: volt(r.g), on: Math.min(1, i / 0.002) }, gate = [x1 - Q, r.up ? y1 : y2]; if (real) { legs3(g, [x1, y1], [x2, y2], gate, o); later.push(() => housing(g, x1, my, o.on)); } else transistor(g, [x1, y1], [x2, y2], gate, o); label(x1, my, 'v', 'T', { fill: 'soft' }); }
      else if (r.t === 'amp' || r.t === 'comp') { (real ? chip : triangle)(g, [x1, y1], [x2, y2], [x1 + 2 * Q, r.up ? y1 : y2], { t: volt(r.turned ? r.n : r.p), l: volt(r.turned ? r.p : r.n), o: volt(r.o), turned: r.turned, name: r.t === 'comp' ? 'compare' : 'amplify' }); continue; }
      else {
        const [p, q] = r.flip ? [[x2, y2], [x1, y1]] : [[x1, y1], [x2, y2]], light = !r.color && level.colors?.light || LIGHTS[r.color || level.colors?.led || 'red'], on = r.t === 'speaker' ? Math.min(1, Math.abs(sim.V(r)) / 1.2) : r.t === 'heat' ? 0.6 : r.t === 'lamp' ? Math.min(1, Math.abs(sim.P(r)) / 0.8) ** 0.7 : r.t === 'led' ? Math.min(1, Math.max(0, i) / 0.018) ** 0.6 : r.t === 'coil' ? Math.min(1, Math.abs(i) / 0.1) : 0;
        const looksLike = { a: volt(r.a), b: volt(r.b), v: r.v ?? PARTS[r.t].v, n: t, live: Math.abs(i) / 0.003, on: dead && r.t === 'led' ? 0 : on, light, open: r.t === 'switch' && !r.on, q: r.t === 'capacitor' ? sim.V(r) / Math.max(4, vtop) : 0, dead: r.t === 'led' && sim.burnt, hot: r.t === 'resistor' && !level.units ? Math.min(1, Math.abs(sim.P(r)) / 0.5) : 0 };
        if (real) wire(g, ...p, ...q, looksLike.a, looksLike.b, r.t === 'wire' && !r.fixed); else symbol(g, r.t, ...p, ...q, looksLike);
        const top = () => { if (real && r.t !== 'wire') body(g, level.units && r.t === 'resistor' && r.fixed ? 'paste' : looks(r.t), ...p, ...q, looksLike);
        if (r.t === 'meter') g.text(mx, my, Math.abs(sim.V(r)) >= 9.95 ? sim.V(r).toFixed(0) : Math.abs(sim.V(r)) < 0.95 && Math.abs(sim.V(r)) > 0.004 ? sim.V(r).toFixed(2).replace('-', '−').replace('0.', '.') : sim.V(r).toFixed(1).replace('-', '−'), { size: 15, bold: true }); const v = r.t === 'ldr' ? r.el.r : typeof r.v === 'function' ? (r.t === 'battery' || r.t === 'device' || (r.t === 'source' && !level.scope) ? sim.val(r) : null) : r.v ?? (r.t === 'lamp' || r.t === 'solar' ? null : PARTS[r.t].v);
        const own = r.t === 'speaker' ? '' : r.t === 'heat' ? tell(v, 'A') : v === null || v === undefined ? '' : tell(v, PARTS[r.t].unit || 'V').replace('-', '−'), words = r.quiet ? null : r.tag ? own || r.tag : r.t === 'lamp' ? r.n : r.t === 'solar' ? null : r.t === 'meter' ? null : v === null || v === undefined ? (r.t === 'source' ? r.n === 'in' ? 'in' : r.n : null) : tell(v, PARTS[r.t].unit || (r.t === 'ldr' ? 'Ω' : r.t === 'source' ? 'V' : '')).replace('-', '−'); if (r.read) label(mx, my + 23, way, tell(sim.V(r), 'V'), { bold: true, fill: 'sig' }); if (words && r.t === 'ldr' && way === 'v' && sim.recs.some(q => q.t === 'comp' && q.at === `${a + 1},${b},v`)) g.text(mx - 26, my - 9, words, { size: 17, align: 'right' }); else if (words) label(mx, my + (way === 'h' && under(a, b) ? 54 : way === 'v' && mx > W - 80 && sim.recs.some(q => q.at === `${a - 1},${b},v` && q.t !== 'wire' && q.t !== 'meter') ? 34 : 0), way, words, { tag: own && r.tag, fill: r.fixed ? 'soft' : 'ink', up: r.t === 'led' ? 42 : 27, off: r.t === 'ldr' ? 46 : r.t === 'resistor' ? 18 : r.t === 'coil' ? 20 : r.t === 'speaker' && real ? 42 : 28 }); }; if (real) later.push(top); else top();
      }
      if (Math.abs(i) > 2e-6 && !(dead && sim.burnt)) { const s = (r.flip ? -1 : 1) * Math.sign(i), rate = Math.min(120, 16 * Math.log10(1 + Math.abs(i) / 1e-5)); phase.set(r.at, (phase.get(r.at) || 0) + s * rate * dt); if (r.t === 'nmos') flow(g, x1, y1, x2, y2, phase.get(r.at)); else if (real || r.t !== 'capacitor' && r.t !== 'battery' && r.t !== 'meter' && r.t !== 'source' && r.t !== 'speaker' && r.t !== 'heat') flow(g, x1, y1, x2, y2, phase.get(r.at)); }
    }
    for (const f of later) f();
    for (const [k, n] of Object.entries(legsAt)) if (n > 2) { const [x, y] = k.split(',').map(Number), v = sim.at(k); g.dot(at(x), at(y), 7, v === null ? 'soft' : tone(v)); }
    if (dead) { g.box(20, H / 2 - 24, W - 40, 48, { fill: 'panel', line: 'bad', r: 12 }); g.text(W / 2, H / 2 + 1, sim.burnt ? 'The LED has burnt out' : 'Short circuit', { bold: true, size: 20, fill: 'bad' }); }
    if (level.scope) scope();
  }
  function scope() {
    const fs = W > 460 ? 17 : 15, S = level.scope, lo = S.min ?? 0, top = H + 26, bot = H + below - 22, L = 50, R = W - 14, now = Math.max(S.span, sim.t), y = v => bot - (Math.max(lo, Math.min(S.max, v)) - lo) / (S.max - lo) * (bot - top), x = t => L + (t - now + S.span) / S.span * (R - L);
    g.box(6, H + 2, W - 12, below - 8, { fill: 'sunk', r: 10 }); g.c.strokeStyle = g.col('line'); g.c.lineWidth = 1; g.c.globalAlpha = 0.5; for (let i = 0; i <= 10; i++) { const u = L + i * (R - L) / 10; g.c.beginPath(); g.c.moveTo(u, top); g.c.lineTo(u, bot); g.c.stroke(); } for (let i = 1; i < 4; i++) { const u = top + i * (bot - top) / 4; g.c.beginPath(); g.c.moveTo(L, u); g.c.lineTo(R, u); g.c.stroke(); } g.c.globalAlpha = 1; for (const v of [lo, S.max]) g.line(L, y(v), R, y(v), { line: 'line', lw: 1 }); if (lo < 0) g.line(L, y(0), R, y(0), { line: 'line', lw: 1 });
    g.text(L - 6, top + 2, String(S.max), { size: fs, align: 'right', fill: 'soft' }); g.text(L - 6, bot - 3, String(lo).replace('-', '−'), { size: fs, align: 'right', fill: 'soft' }); g.text(L - 6, (top + bot) / 2, S.unit, { size: fs, align: 'right', fill: 'soft' });
    for (const [v, s] of S.marks || []) { g.line(L, y(v), R, y(v), { line: 'soft', lw: 1.5, dash: [5, 6] }); g.text(R, y(v) - 10, s, { size: fs, align: 'right', fill: 'soft' }); }
    S.traces.forEach(([name, col], k) => { const pts = trace.filter(p => p[0] >= now - S.span).map(p => [x(p[0]), y(p[1][k])]); if (pts.length > 1) g.path(pts, { line: col, lw: 2.5 }); const w = S.traces.slice(0, k).reduce((s, q) => s + q[0].length * 0.61 * fs + 44, 0); g.line(L + w, H + 13, L + w + 18, H + 13, { line: col, lw: 3 }); g.text(L + w + 24, H + 14, name, { size: fs, align: 'left', fill: 'soft' }); });
    g.text(R, bot + 9, show(S.span, 's') + ' ', { size: fs, align: 'right', fill: 'soft' });
  }
  renew(true); const stop = loop((t, dt) => {
    const sp = dt && !dead ? speed() : 0; if (sp) { const n = Math.min(120, Math.ceil(dt * 60 * (level.fine || 5))), step = dt * sp / n; for (let k = 0; k < n && !sim.trouble(); k++) { sim.step(step); if (level.scope) trace.push([sim.t, level.scope.traces.map(q => q[2](sim))]); } if (trace.length > 3000) trace = trace.filter(p => p[0] > sim.t - level.scope.span * 1.02); }
    if (!dead && sim.trouble()) { dead = sim.trouble(); say(msg, dead, 'bad'); sfx('bad'); } paint(t, dt); since += dt; if (since > 0.2 && sel) { since = 0; panel.meters?.(); }
  });
  const check = () => {
    if (level.judge) return level.judge(own.parts);
    const r = test(level, own.parts, own.knobs); say(msg, ''); fill(out, r.lines.map(l => h('li', { class: l.ok ? 'yes' : 'no' }, icon(l.ok ? 'check' : 'close'), h('span', {}, h('b', {}, l.name), cap(l.got)))));
    if (r.ok) win(level.win, r.clean, level.tip); else { sfx('bad'); hintBtn?.classList.add('wanted'); }
  };
  const hintBtn = level.hint ? btn('Hint', () => say(msg, level.hint), 'quiet') : null;
  const ears = (level.ears || [['in', 'Hear the input'], ['out', 'Hear the output']]).filter(([n]) => level.fixed.some(p => p.n === n));
  const hear = (part, name) => btn(name, () => { const [f, o, as = f] = level.listen, s = new Sim(level, own.parts, own.knobs); chord(tones(s, part, f, o).map((v, i) => [as[i], v])); }, 'small');
  const drawSeeing = () => fill(seeing, choices([['real', 'Real parts'], ['plan', 'Diagram']], view, x => { view = x; try { localStorage.setItem('board-view', x); } catch {} sfx('tap'); drawSeeing(); drawTray(); drawPanel(); }, 'Show the board as')); drawSeeing();
  box.append(tray, wrap, seeing, panel, knobs, h('div', { class: 'boardacts', hidden: !!level.look }, btn('Test it', check, 'primary'), hintBtn, level.scope && !level.scope.min ? btn('Start again', () => rebuild(true), 'quiet') : null, btn('Clear the board', () => { own.parts.length = 0; sel = null; changed(); }, 'quiet'), level.listen ? h('div', { class: 'hear' }, ears.map(([p, name]) => hear(p, name))) : null), out, msg); rebuild(true); return stop;
}
