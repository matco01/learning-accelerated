import { h, s, fill, slider, choices } from '../ui.js';
import { screen, loop, small } from '../film.js';
import { cacheRun, chipPower } from '../core/machine.js';
const row = (...k) => h('div', { class: 'simrow' }, ...k);
const read = (label, value, cls = '') => h('div', { class: 'reading ' + cls }, h('span', {}, label), h('b', {}, value));

export function ohm(root, ctx) {
  let v = 5, r = 1000; const hit = {}, { cv, g } = screen('Circuit with a battery, a resistor and an LED', 800, 300), out = h('div', { class: 'readings' }), note = h('p', { class: 'simnote', role: 'status' });
  const amps = () => Math.max(0, (v - 2) / r * 1000), way = [[120, 230], [120, 60], [660, 60], [660, 230], [120, 230]], legs = way.slice(1).map((p, i) => Math.hypot(p[0] - way[i][0], p[1] - way[i][1])), all = legs.reduce((a, b) => a + b, 0);
  const at = d => { d = ((d % all) + all) % all; let i = 0; while (d > legs[i]) d -= legs[i++]; const k = d / legs[i]; return [way[i][0] + (way[i + 1][0] - way[i][0]) * k, way[i][1] + (way[i + 1][1] - way[i][1]) * k]; };
  if (small()) g.grow = () => 1.5;
  let shift = 0; const stop = loop((t, dt) => {
    const mA = amps(), dead = mA > 30, glow = dead ? 0 : Math.min(1, mA / 20), heat = Math.min(1, Math.max(0, v - 2) * mA / 160); shift += dt * (dead ? 0 : Math.min(260, mA * 9)); g.clear();
    g.path(way, { line: 'line', lw: 12 }); if (!dead && mA > 0) for (let i = 0; i < 26; i++) { const [x, y] = at(i * all / 26 - shift); g.dot(x, y, 5.5, 'sig'); }
    g.box(76, 112, 88, 76, { fill: 'code', r: 10 }); g.text(120, 140, `${v} V`, { size: 24, bold: true }); g.text(120, 166, 'battery', { size: 14, fill: 'soft' }); g.text(96, 100, '+', { size: 20, fill: 'hot' }); g.text(96, 204, '−', { size: 20, fill: 'sig' });
    if (heat > 0.05 && !dead) { const gl = g.c.createRadialGradient(390, 60, 10, 390, 60, 110); gl.addColorStop(0, `rgba(245,110,60,${heat * 0.6})`); gl.addColorStop(1, 'rgba(245,110,60,0)'); g.c.fillStyle = gl; g.c.fillRect(270, 0, 240, 180); }
    g.box(320, 38, 140, 44, { fill: 'code', r: 10 }); for (const [i, c] of ['hot', 'sig', 'ink'].entries()) g.box(345 + i * 32, 38, 10, 44, { fill: c, r: 0, a: 0.75 }); g.text(390, 104, `${r} Ω`, { size: 20, bold: true });
    if (glow > 0.02) { const R = 60 + glow * 90, gl = g.c.createRadialGradient(660, 145, 6, 660, 145, R); gl.addColorStop(0, `rgba(255,190,90,${0.25 + glow * 0.65})`); gl.addColorStop(1, 'rgba(255,170,70,0)'); g.c.fillStyle = gl; g.c.fillRect(660 - R, 145 - R, R * 2, R * 2); }
    g.box(634, 112, 52, 66, { fill: dead ? 'line' : 'hot', r: 24, a: dead ? 1 : 0.35 + glow * 0.65 }); g.box(628, 170, 64, 10, { fill: 'soft', r: 3 }); if (dead) { g.path([[645, 125], [675, 160]], { line: 'bad', lw: 4 }); g.path([[675, 125], [645, 160]], { line: 'bad', lw: 4 }); for (let i = 0; i < 4; i++) { const k = (t * 0.5 + i / 4) % 1; g.dot(660 + Math.sin(i * 9 + k * 5) * 12, 105 - k * 80, 6 + k * 12, 'soft', 0.35 * (1 - k)); } }
    g.text(735, 145, dead ? 'burnt' : 'LED', { size: 17, fill: dead ? 'bad' : 'soft', a: 1 }); g.text(390, 262, dead ? 'too much current' : `${mA.toFixed(1)} mA`, { size: 24, bold: true, fill: dead ? 'bad' : mA >= 13 && mA <= 17 ? 'sig' : 'ink' });
  });
  const draw = () => {
    const mA = amps(), dead = mA > 30; fill(out, read('Current', `${mA.toFixed(1)} mA`, dead ? 'bad' : ''), read('Heat in the resistor', `${(Math.max(0, v - 2) * mA).toFixed(0)} mW`), read('Power in the LED', `${dead ? 0 : (2 * mA).toFixed(0)} mW`));
    if (mA >= 13 && mA <= 17 && (v === 5 || v === 12)) hit[v] = true;
    note.textContent = dead ? 'Too much current. The LED is gone. Raise the resistance.' : hit[5] && hit[12] ? 'Both done. Compare the heat in the resistor at 5 V and at 12 V.' : hit[5] ? '5 V works. Now set the supply to 12 V.' : hit[12] ? '12 V works. Now do it with 5 V.' : 'Aim for 13 to 17 mA.';
    if (hit[5] && hit[12]) ctx.done();
  };
  root.append(cv, slider('Supply voltage', { min: 1, max: 12, step: 1, value: v, show: x => x + ' V', onchange: x => { v = x; draw(); } }), slider('Resistor', { min: 20, max: 1200, step: 10, value: r, show: x => x + ' Ω', onchange: x => { r = x; draw(); } }), out, note); draw(); return stop;
}

export function doping(root, ctx) {
  const W = 10, H = 5, cells = Array(W * H).fill(0), names = ['Silicon', 'Phosphorus', 'Boron'], sy = ['Si', 'P', 'B']; let bat = null; const tried = {};
  const grid = h('div', { class: 'lattice dark' }), out = h('div', { class: 'readings' }), note = h('p', { class: 'simnote', role: 'status' }), bats = h('div');
  const count = (l, k) => cells.filter((c, i) => c === k && (i % W < W / 2) === l).length;
  const draw = () => {
    const LB = count(true, 2), LP = count(true, 1), RB = count(false, 2), RP = count(false, 1), diode = LB >= 3 && !LP && RP >= 3 && !RB, type = (p, n) => p > n ? 'P-type' : n > p ? 'N-type' : p ? 'balanced out' : 'undoped';
    const on = diode && bat === 'p'; grid.classList.toggle('flow', on);
    cells.forEach((c, i) => { const b = grid.children[i]; b.className = `atom a${c}${i % W === W / 2 - 1 ? ' edge' : ''}`; b.textContent = sy[c]; b.setAttribute('aria-label', `${names[c]}, ${i % W < W / 2 ? 'left' : 'right'} half. Press to change.`); });
    fill(out, read('Left half', type(LB, LP)), read('Right half', type(RB, RP)), read('Current', !bat ? 'battery off' : on ? 'flows' : diode ? 'blocked' : 'unclear'));
    if (diode && bat) tried[bat] = true; if (!diode) { delete tried.p; delete tried.n; }
    note.textContent = !diode ? 'Press an atom to change it: silicon, phosphorus (one free electron), boron (one hole).' : tried.p && tried.n ? 'You built a diode. Plus on the P side pushes the carriers to the border, where they meet. The other way pulls them apart.' : 'That is a P-N junction. Connect the battery both ways.';
    fill(bats, choices([[null, 'Battery off'], ['p', 'Plus on the left'], ['n', 'Plus on the right']], bat, x => { bat = x; draw(); }, 'Battery'));
    if (tried.p && tried.n) ctx.done();
  };
  cells.forEach((_, i) => grid.append(h('button', { type: 'button', onclick: () => { cells[i] = (cells[i] + 1) % 3; draw(); } })));
  root.append(grid, bats, out, note); draw();
}

export function mosfet(root, ctx) {
  const vt = 0.35 + Math.round(Math.random() * 50) / 100, seen = new Map(); let vg = 0, guess = '';
  // Smooth transistor model: exponential leakage below the threshold, square law above it. It gives 0.1 µA at the threshold.
  const amps = v => 1e-7 * (Math.log(1 + Math.exp((v - vt) / 0.0695)) / Math.LN2) ** 2;
  const fmt = a => a < 1e-9 ? (a * 1e12).toFixed(1) + ' pA' : a < 1e-6 ? (a * 1e9).toFixed(1) + ' nA' : (a * 1e6).toFixed(1) + ' µA';
  const stage = h('div', { class: 'stage two dark' }), note = h('p', { class: 'simnote', role: 'status' }, 'Move the slider slowly and watch the dots. The left scale is logarithmic: each line is 100 times more current.');
  const draw = () => {
    seen.set(vg, amps(vg)); const on = Math.max(0, Math.min(1, (vg - vt + 0.12) / 0.4)), y = a => 150 - (Math.log10(a) + 13) * 14;
    fill(stage, s('svg', { viewBox: '0 0 300 190', role: 'img', 'aria-label': `Transistor cross-section with ${vg.toFixed(2)} volts on the gate` },
      s('rect', { x: 10, y: 90, width: 280, height: 85, class: 'ptype' }), s('rect', { x: 20, y: 90, width: 80, height: 36, class: 'ntype' }), s('rect', { x: 200, y: 90, width: 80, height: 36, class: 'ntype' }), s('rect', { x: 96, y: 90, width: 108, height: 9, class: 'ntype', opacity: on }),
      s('rect', { x: 98, y: 80, width: 104, height: 8, class: 'oxide' }), s('rect', { x: 98, y: 46, width: 104, height: 33, class: 'gatebox' }),
      Array.from({ length: Math.round(on * 9) }, (_, i) => s('circle', { cx: 106 + i * 11, cy: 94, r: 2.6, class: 'electron' })),
      s('text', { x: 150, y: 67, 'text-anchor': 'middle', class: 'inv' }, 'Gate'), s('text', { x: 60, y: 112, 'text-anchor': 'middle', class: 'inv' }, 'Source'), s('text', { x: 240, y: 112, 'text-anchor': 'middle', class: 'inv' }, 'Drain'), s('text', { x: 150, y: 160, 'text-anchor': 'middle' }, 'P-type silicon'), s('text', { x: 150, y: 34, 'text-anchor': 'middle' }, `${vg.toFixed(2)} V`)),
    s('svg', { viewBox: '0 0 300 190', role: 'img', 'aria-label': 'Current against gate voltage' },
      [-12, -10, -8, -6, -4].map((e, i) => [s('line', { x1: 48, x2: 290, y1: y(10 ** e), y2: y(10 ** e), class: 'gridline' }), s('text', { x: 44, y: y(10 ** e) + 4, 'text-anchor': 'end', class: 'tick' }, ['1 pA', '100 pA', '10 nA', '1 µA', '100 µA'][i])]),
      [0, 0.5, 1].map(v => s('text', { x: 50 + v * 195, y: 172, class: 'tick', 'text-anchor': 'middle' }, v + ' V')),
      [...seen].filter(([, a]) => a > 5e-14).map(([v, a]) => s('circle', { cx: 50 + v * 195, cy: y(a), r: v === vg ? 5 : 2.4, class: v === vg ? 'dot now' : 'dot' }))));
    reading.replaceChildren(read('Current', fmt(amps(vg))));
  };
  const reading = h('div', { class: 'readings' });
  const input = h('input', { type: 'number', min: 0, max: 1.2, step: 0.01, oninput: e => { guess = e.target.value; } });
  const check = () => { const g = parseFloat(String(guess).replace(',', '.')); if (isNaN(g)) { note.textContent = 'Type a voltage first, for example 0.50.'; return; } if (seen.size < 8) { note.textContent = 'Try more gate voltages before you decide.'; return; } const d = Math.abs(g - vt); if (d <= 0.0501) { note.textContent = `Yes. The threshold is ${vt.toFixed(2)} V. Below it, the current falls ten times for every 80 mV. It never reaches zero.`; ctx.done(); } else note.textContent = `Not there yet: your value is too ${g > vt ? 'high' : 'low'}. Look for the voltage where the current passes 0.1 µA (100 nA).`; };
  root.append(stage, slider('Gate voltage', { min: 0, max: 1.2, step: 0.01, value: 0, show: x => x.toFixed(2) + ' V', onchange: x => { vg = x; draw(); } }), reading, row(h('label', { class: 'inlinefield' }, 'Threshold in volts ', input), h('button', { class: 'btn', type: 'button', onclick: check }, 'Check')), note); draw();
}

export function cmos(root, ctx) {
  let kind = 'NAND', sel = [0, 0]; const ans = { NAND: {}, NOR: {} }, solved = {}; const box = h('div'), rows = [[0, 0], [0, 1], [1, 0], [1, 1]];
  const f = { NAND: (a, b) => +!(a && b), NOR: (a, b) => +!(a || b) };
  const T = (x, y, name, p, g) => { const on = p ? !g : !!g; return s('g', { class: on ? 'tr on' : 'tr' }, s('line', { x1: x, y1: y - 24, x2: x, y2: y - 11 }), s('line', { x1: x, y1: y + 11, x2: x, y2: y + 24 }), on ? s('line', { x1: x, y1: y - 11, x2: x, y2: y + 11, class: 'bridge' }) : s('line', { x1: x, y1: y + 11, x2: x + 13, y2: y - 8 }), s('circle', { cx: x, cy: y - 11, r: 3 }), s('circle', { cx: x, cy: y + 11, r: 3 }), s('text', { x: x - 12, y: y + 5, 'text-anchor': 'end' }, `${name} ${p ? 'PMOS' : 'NMOS'}`)); };
  const draw = () => {
    const [a, b] = sel, nand = kind === 'NAND', tested = Object.keys(ans[kind]).length === 4, showOut = solved[kind];
    const par = (y, p) => [T(140, y, 'A', p, a), T(280, y, 'B', p, b), s('path', { d: `M140 ${y - 24}H280M140 ${y + 24}H280`, class: 'wire' })], ser = (y, p) => [T(210, y, 'A', p, a), T(210, y + 48, 'B', p, b)];
    const svg = s('svg', { viewBox: '0 0 420 300', class: 'dark', role: 'img', 'aria-label': `${kind} gate with A = ${a} and B = ${b}` }, s('text', { x: 210, y: 14, 'text-anchor': 'middle' }, 'Power (1)'), s('line', { x1: 210, y1: 20, x2: 210, y2: 32, class: 'wire' }),
      nand ? [par(56, true), s('line', { x1: 210, y1: 80, x2: 210, y2: 152, class: 'wire' }), s('path', { d: 'M210 116H350', class: 'wire' }), s('text', { x: 356, y: 120 }, `Out ${showOut ? f[kind](a, b) : '?'}`), ser(176, false), s('line', { x1: 210, y1: 248, x2: 210, y2: 272, class: 'wire' })]
        : [ser(56, true), s('line', { x1: 210, y1: 128, x2: 210, y2: 194, class: 'wire' }), s('path', { d: 'M210 160H350', class: 'wire' }), s('text', { x: 356, y: 164 }, `Out ${showOut ? f[kind](a, b) : '?'}`), par(218, false), s('line', { x1: 210, y1: 242, x2: 210, y2: 272, class: 'wire' })],
      s('text', { x: 210, y: 290, 'text-anchor': 'middle' }, 'Ground (0)'));
    const msg = h('p', { class: 'simnote', role: 'status' }, solved[kind] ? (solved.NAND && solved.NOR ? 'Both are right. Transistors in a row on one side stand side by side on the other.' : 'Right. Now do the other gate.') : 'For each row, follow the closed switches. Does the output reach power or ground?');
    fill(box, choices([['NAND', 'NAND'], ['NOR', 'NOR']], kind, k => { kind = k; draw(); }, 'Gate'), h('div', { class: 'stage two' }, svg, h('div', {}, h('table', { class: 'truth' }, h('thead', {}, h('tr', {}, h('th', {}, 'A'), h('th', {}, 'B'), h('th', {}, 'Your output'))), h('tbody', {}, rows.map(r => { const k = r.join(''), v = ans[kind][k]; return h('tr', { class: k === sel.join('') ? 'sel' : '', onclick: () => { sel = r; draw(); } }, h('td', {}, r[0]), h('td', {}, r[1]), h('td', {}, [0, 1].map(o => h('button', { class: 'bit', type: 'button', 'aria-label': `A ${r[0]}, B ${r[1]}: output ${o}`, 'aria-pressed': String(v === o), onclick: e => { e.stopPropagation(); sel = r; ans[kind][k] = o; solved[kind] = false; draw(); } }, o)))); }))),
      h('button', { class: 'btn', type: 'button', disabled: !tested, onclick: () => { const bad = rows.filter(r => ans[kind][r.join('')] !== f[kind](...r)); solved[kind] = !bad.length; if (bad.length) sel = bad[0]; draw(); if (bad.length) box.querySelector('.simnote').textContent = `${bad.length} of 4 ${bad.length === 1 ? 'is' : 'are'} wrong. Look at A = ${bad[0][0]}, B = ${bad[0][1]} again.`; if (solved.NAND && solved.NOR) ctx.done(); } }, 'Check the table'))), msg);
  };
  root.append(box); draw();
}

export function dram(root, ctx) {
  let word = 'LIFE', charge, bits, left = 20, playing = false, auto = false, last = 0, raf, lost; const box = h('div', { class: 'dram dark' }), note = h('p', { class: 'simnote', role: 'status' }, 'Each bar is the charge of one bit. A 1 starts full and leaks. Refresh a row before a bar drops below the line.');
  const input = h('input', { type: 'text', maxlength: 4, value: word, oninput: e => { word = e.target.value; } });
  const load = () => { const w = (word.replace(/[^\x20-\x7e]/g, '') + '    ').slice(0, 4); bits = [...w].map(c => c.charCodeAt(0).toString(2).padStart(8, '0').split('').map(Number)); charge = bits.map(r => r.map(b => b)); };
  const rates = Array.from({ length: 4 }, () => Array.from({ length: 8 }, () => 0.09 + Math.random() * 0.09));
  const refresh = i => { charge[i] = charge[i].map(c => c > 0.5 ? 1 : 0); };
  const text = () => charge.map(r => { const n = parseInt(r.map(c => c > 0.5 ? 1 : 0).join(''), 2); return n > 31 && n < 127 ? String.fromCharCode(n) : '□'; });
  const bars = [];
  const make = () => { bars.length = 0; fill(box, charge.map((r, i) => { const letter = h('b', { class: 'letter' }); const cells = r.map(() => h('i', { class: 'cell' }, h('span'))); bars.push({ cells, letter }); return h('div', { class: 'dramrow' }, letter, h('div', { class: 'cells' }, cells), h('button', { class: 'btn small', type: 'button', onclick: () => { refresh(i); paint(); } }, `Refresh ${i + 1}`)); })); };
  const paint = () => { const t = text(); bars.forEach(({ cells, letter }, i) => { letter.textContent = t[i]; cells.forEach((c, j) => { c.firstChild.style.transform = `scaleY(${charge[i][j]})`; c.className = 'cell' + (bits[i][j] && charge[i][j] <= 0.5 ? ' lost' : ''); }); }); clock.textContent = `${left.toFixed(1)} s`; };
  const clock = h('b', {}, '20.0 s');
  const tick = now => { const dt = Math.min(0.1, (now - last) / 1000); last = now; left = Math.max(0, left - dt); charge.forEach((r, i) => r.forEach((c, j) => { charge[i][j] = c * Math.exp(-rates[i][j] * dt); })); if (auto) charge.forEach((r, i) => { if (Math.min(...r.filter((_, j) => bits[i][j]).concat(1)) < 0.75) refresh(i); }); lost = bits.flat().filter((b, k) => b && charge.flat()[k] <= 0.5).length; paint(); if (left > 0) raf = requestAnimationFrame(tick); else { playing = false; start.disabled = false; if (!lost) { note.textContent = auto ? 'The automatic refresh never misses. Real memory does this for every row, many times a second.' : `"${text().join('')}" survived. Real memory does this for thousands of rows, typically every 64 milliseconds. Try the automatic refresh.`; if (!auto) ctx.done(); } else note.textContent = `${lost} ${lost === 1 ? 'bit was' : 'bits were'} lost, so the word changed. Refreshing cannot bring a lost bit back. Try again.`; } };
  const start = h('button', { class: 'btn', type: 'button', onclick: () => { cancelAnimationFrame(raf); load(); make(); left = 20; playing = true; start.disabled = true; note.textContent = 'Go.'; last = performance.now(); raf = requestAnimationFrame(tick); } }, 'Start 20 seconds');
  load(); make(); root.append(row(h('label', { class: 'inlinefield' }, 'Four letters ', input), start, h('label', { class: 'check' }, h('input', { type: 'checkbox', onchange: e => { auto = e.target.checked; } }), 'Automatic refresh'), clock), box, note); paint();
  return () => cancelAnimationFrame(raf);
}

export function cache(root, ctx) {
  const N = 16; let timer = null; const done = {}, grid = h('div', { class: 'cachegrid dark', role: 'img', 'aria-label': 'A grid of 256 memory cells' }, Array.from({ length: 256 }, () => h('i'))), out = h('div', { class: 'readings' }), note = h('p', { class: 'simnote', role: 'status' }, 'A cache hit takes 1 unit of time, a trip to memory takes 100. Each trip brings 8 neighbouring cells, and the cache holds 8 such groups.');
  const show = () => fill(out, ['rows', 'columns'].map(k => read(k === 'rows' ? 'Row by row' : 'Column by column', done[k] ? `${done[k].time.toLocaleString('en')} units, ${done[k].misses} trips` : 'not run')));
  const go = order => { clearInterval(timer); const r = cacheRun(order); [...grid.children].forEach(c => { c.className = ''; }); let i = 0; timer = setInterval(() => { for (let k = 0; k < 2 && i < 256; k++, i++) grid.children[r.steps[i].cell].className = r.steps[i].hit ? 'hit' : 'miss'; if (i >= 256) { clearInterval(timer); done[order] = r; show(); if (done.rows && done.columns) { note.textContent = `Same 256 cells, ${(done.columns.time / done.rows.time).toFixed(1)} times slower. Going down a column, every step needs a new group, and the cache throws out each group before it is used again.`; ctx.done(); } } }, 16); };
  root.append(row(h('button', { class: 'btn', type: 'button', onclick: () => go('rows') }, 'Read row by row'), h('button', { class: 'btn', type: 'button', onclick: () => go('columns') }, 'Read column by column')), grid, h('p', { class: 'legend' }, h('i', { class: 'hit' }), ' from the cache ', h('i', { class: 'miss' }), ' trip to memory'), out, note); show();
  return () => clearInterval(timer);
}

export function power(root, ctx) {
  let v = 1.2, n = 1, p = 0.9; const out = h('div', { class: 'readings' }), bar = h('div', { class: 'meter' }, h('span')), cores = h('div', { class: 'cores dark' }), note = h('p', { class: 'simnote', role: 'status' });
  const draw = () => { const r = chipPower(v, n, p), hot = r.watts > 15; bar.firstChild.style.width = Math.min(100, r.watts / 30 * 100) + '%'; bar.classList.toggle('bad', hot); fill(cores, Array.from({ length: n }, () => h('i', { style: `opacity:${0.25 + (v - 0.6) * 1.2}` }))); fill(out, read('Clock', r.ghz.toFixed(1) + ' GHz'), read('Power', r.watts.toFixed(1) + ' W', hot ? 'bad' : ''), read('Speed', r.speed.toFixed(1))); const ok = !hot && r.speed >= 7 && p === 0.9; note.textContent = hot ? 'Over 15 W. This chip would overheat.' : ok ? 'That works. Now set the splittable part to 50% and look for the best design again.' : `Within the limit. The speed must reach 7${p === 0.9 ? '' : ' with 90% splittable'}.`; if (ok) ctx.done(); };
  root.append(cores, slider('Voltage', { min: 0.6, max: 1.2, step: 0.01, value: v, show: x => x.toFixed(2) + ' V', onchange: x => { v = x; draw(); } }), slider('Cores', { min: 1, max: 16, step: 1, value: n, onchange: x => { n = x; draw(); } }), slider('Part of the job that can be split', { min: 0, max: 1, step: 0.05, value: p, show: x => Math.round(x * 100) + '%', onchange: x => { p = Math.round(x * 100) / 100; draw(); } }), bar, h('p', { class: 'tick' }, 'The mark shows 15 W.'), out, note); draw();
}
