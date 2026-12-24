import { h, s, fill } from '../ui.js';
import { LEVELS, PARTS, evaluate, checkLevel, cost } from '../core/logic.js';
import { small } from '../film.js';
import { grab } from './kit.js';
// Saved places are always for the wide board, W by H, with the signal running from left to right.
// On a phone the board stands upright and the signal runs down. place and unplace translate between the two.
const W = 760, H = 400, GW = 78, GH = 50, TW = 400, TH = 580;
// ctx.bench is a task from outside, for the open challenges: { level: with parts to choose from, judge(circuit), onchange(circuit), look, view: { el, show(inputs, outputs), set } }.
export function gatelab(root, ctx) {
  const lab = ctx.bench, levels = lab ? [lab.level] : LEVELS.filter(l => !ctx.build?.levels || ctx.build.levels.includes(l.id)), { solved, circuits } = ctx.lab;
  let level = levels.find(l => !solved[l.id]) || levels[0], inputs, prev = {}, from = null, picked = null, drag = null, result = null, hint = false;
  const tall = small(), place = (x, y) => tall ? [4 + (y - 4) * (TW - GW - 8) / (H - GH - 8), 104 + (x - 110) * (TH - 208 - GH) / (W - 300)] : [x, y], unplace = (x, y) => tall ? [110 + (y - 104) * (W - 300) / (TH - 208 - GH), 4 + (x - 4) * (H - GH - 8) / (TW - GW - 8)] : [x, y];
  const svg = s('svg', { viewBox: tall ? `0 0 ${TW} ${TH}` : `0 0 ${W} ${H}`, class: 'board' + (tall ? ' tall' : ''), role: 'group', 'aria-label': 'Circuit board' }), tabs = h('div', { class: 'choices' }), tools = h('div', { class: 'simrow' }), info = h('div', { class: 'gateinfo' });
  const c = () => (circuits[level.id] ||= { gates: [], wires: {}, n: 0 });
  const spread = (i, n) => (tall ? TW : H) * (i + 1) / (n + 1);
  // A gate with three inputs is larger, so that a finger can hit each of its dots.
  const wide = g => tall && PARTS[g.type].pins > 2 ? GW * 1.45 : GW, high = g => !tall && PARTS[g.type].pins > 2 ? GH * 1.4 : GH, seat = g => { const [x, y] = place(g.x, g.y); return [Math.min(x, (tall ? TW : W) - wide(g) - 4), Math.min(y, (tall ? TH : H) - high(g) - 4)]; };
  const srcPos = id => { if (id.startsWith('in.')) { const v = spread(+id.slice(3), level.inputs.length); return tall ? [v, 74] : [64, v]; } const g = c().gates.find(g => g.id === id), [x, y] = seat(g); return tall ? [x + wide(g) / 2, y + GH] : [x + GW, y + high(g) / 2]; };
  const pinPos = pin => { const [a, i] = pin.split('.'); if (a === 'out') { const v = spread(+i, level.outputs.length); return tall ? [v, TH - 74] : [W - 64, v]; } const g = c().gates.find(g => g.id === a), n = PARTS[g.type].pins, [x, y] = seat(g); return tall ? [x + wide(g) * (+i + 0.5) / n, y] : [x, y + (n > 2 ? high(g) * (+i + 0.5) / n : GH * (+i + 1) / (n + 1))]; };
  const change = () => { result = null; ctx.save(); draw(); lab?.onchange(c()); };
  const open = l => { level = l; inputs = l.inputs.map(() => l.sequence ? 1 : 0); prev = {}; from = picked = result = null; hint = false; draw(); };
  const connect = (src, pin) => { c().wires[pin] = src; from = null; change(); };
  const remove = () => { if (!picked) return; const k = c(); k.gates = k.gates.filter(g => g.id !== picked); for (const [p, v] of Object.entries(k.wires)) if (v === picked || p.startsWith(picked + '.')) delete k.wires[p]; picked = null; change(); };
  const add = type => { const k = c(), i = k.gates.length; k.gates.push({ id: 'g' + (++k.n), type, x: 150 + (i % 4) * 128, y: 24 + (Math.floor(i / 4) % 4) * 92 + (i % 2) * 42 }); change(); };
  const press = (kind, id) => { picked = null; if (kind === 'src') { from = from === id ? null : id; draw(); } else if (from) connect(from, id); else if (c().wires[id]) { delete c().wires[id]; change(); } else { result = { msg: `Choose where the signal comes from first (a dot ${tall ? 'below' : 'on the right side of'} a part, or an input).` }; draw(); } };
  const point = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * (tall ? TW : W) / r.width, (e.clientY - r.top) * (tall ? TH : H) / r.height]; };
  const hitOf = e => { const t = document.elementFromPoint(e.clientX, e.clientY); return t && svg.contains(t) ? t.closest('[data-src],[data-pin],[data-gate],[data-in]') : null; };
  grab(svg, '[data-src],[data-pin],[data-gate]'); svg.addEventListener('pointercancel', () => { drag = from = null; draw(); });
  svg.addEventListener('pointerdown', e => { const t = hitOf(e); if (!t) { from = picked = null; draw(); return; } const d = t.dataset; if (d.src) drag = { src: d.src, was: from, moved: false }; else if (d.pin) press('pin', d.pin); else if (d.in) { inputs[+d.in] ^= 1; draw(); } else { const g = c().gates.find(g => g.id === d.gate), [x, y] = point(e), [px, py] = seat(g); drag = { g, dx: x - px, dy: y - py }; picked = g.id; from = null; draw(); } if (drag) svg.setPointerCapture(e.pointerId); e.preventDefault(); });
  svg.addEventListener('pointermove', e => { if (!drag) return; const [x, y] = point(e); if (drag.g) { const [px, py] = unplace(x - drag.dx, y - drag.dy); drag.g.x = Math.max(110, Math.min(W - 190, px)); drag.g.y = Math.max(4, Math.min(H - GH - 4, py)); drag.moved = true; draw(); } else { drag.moved = true; from = drag.src; drag.at = [x, y]; draw(); } });
  svg.addEventListener('pointerup', e => { const d = drag; drag = null; if (!d) return; if (d.g) { if (d.moved) ctx.save(); return; } const t = hitOf(e); if (d.moved && t?.dataset.pin) connect(d.src, t.dataset.pin); else { from = d.was === d.src ? null : d.src; draw(); } });
  svg.addEventListener('keydown', e => { const d = e.target.dataset || {}; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (d.src) press('src', d.src); else if (d.pin) press('pin', d.pin); else if (d.in) { inputs[+d.in] ^= 1; draw(); } else if (d.gate) { picked = d.gate; draw(); } } if (e.key === 'Delete' || e.key === 'Backspace') { if (d.gate) picked = d.gate; remove(); } });
  function draw() {
    const k = c(), ev = evaluate(k, inputs, level.sequence ? prev : {}); prev = ev.v; const val = id => id.startsWith('in.') ? !!inputs[+id.slice(3)] : !!ev.v[id];
    const curve = ([x1, y1], [x2, y2]) => { if (tall) { const m = Math.max(24, Math.abs(y2 - y1) / 2); return `M${x1} ${y1}C${x1} ${y1 + m} ${x2} ${y2 - m} ${x2} ${y2}`; } const m = Math.max(30, Math.abs(x2 - x1) / 2); return `M${x1} ${y1}C${x1 + m} ${y1} ${x2 - m} ${y2} ${x2} ${y2}`; };
    // A finger is bigger than a dot, so the place that reacts is bigger than what is drawn.
    const hit = (x, y, rx, ry, data) => tall ? s('ellipse', { cx: x, cy: y, rx, ry, class: 'grip', ...data }) : null;
    const pin = (p, label) => { const [x, y] = pinPos(p), out = p.startsWith('out.'); return [hit(x, y + (out ? 0 : -8), out ? 30 : 19, 24, { 'data-pin': p }), s('circle', { cx: x, cy: y, r: 8, class: `pin ${ev.read(p) ? 'on' : ''} ${from ? 'target' : ''}`, 'data-pin': p, tabindex: 0, role: 'button', 'aria-label': label })]; };
    const src = (id, label) => { const [x, y] = srcPos(id); return [hit(x, y + 8, 30, 22, { 'data-src': id }), s('circle', { cx: x, cy: y, r: 8, class: `pin ${val(id) ? 'on' : ''} ${from === id ? 'from' : ''}`, 'data-src': id, tabindex: 0, role: 'button', 'aria-label': label })]; };
    // The box of an input or output: x and y of the box, and where its name stands.
    const spot = (v, out) => tall ? { bx: v - 24, by: out ? TH - 58 : 22, tx: v, ty: out ? TH - 5 : 14, anchor: 'middle' } : out ? { bx: W - 52, by: v - 18, tx: W - 8, ty: v - 26, anchor: 'end' } : { bx: 8, by: v - 18, tx: 8, ty: v - 26, anchor: 'start' };
    const f = document.activeElement, focus = svg.contains(f) ? ['src', 'pin', 'gate', 'in'].map(a => f.dataset[a] && `[data-${a}="${f.dataset[a]}"]`).find(Boolean) : null;
    svg.replaceChildren(...[
      Object.entries(k.wires).map(([p, id]) => s('path', { d: curve(srcPos(id), pinPos(p)), class: `wire ${val(id) ? 'on' : ''}` })), drag?.at ? s('path', { d: curve(srcPos(drag.src), drag.at), class: 'wire draft' }) : [],
      level.inputs.map((n, i) => { const q = spot(spread(i, level.inputs.length), false); return [s('g', { 'data-in': i, tabindex: 0, role: 'switch', 'aria-checked': String(!!inputs[i]), 'aria-label': `Input ${n}`, class: `io ${inputs[i] ? 'on' : ''}` }, s('rect', { x: q.bx, y: q.by, width: tall ? 48 : 44, height: 36, rx: 4 }), s('text', { x: q.bx + (tall ? 24 : 22), y: q.by + 23, 'text-anchor': 'middle' }, inputs[i])), s('text', { x: q.tx, y: q.ty, 'text-anchor': q.anchor }, n), src('in.' + i, `Signal from input ${n}`)]; }),
      level.outputs.map((n, i) => { const q = spot(spread(i, level.outputs.length), true), on = ev.read('out.' + i); return [s('g', { class: `io ${on ? 'on' : ''}` }, s('rect', { x: q.bx, y: q.by, width: tall ? 48 : 44, height: 36, rx: 4 }), s('text', { x: q.bx + (tall ? 24 : 22), y: q.by + 23, 'text-anchor': 'middle' }, on ? 1 : 0)), s('text', { x: q.tx, y: q.ty, 'text-anchor': q.anchor }, n), pin('out.' + i, `Output ${n}`)]; }),
      k.gates.map(g => [g, ...seat(g)]).map(([g, gx, gy]) => [s('g', { 'data-gate': g.id, tabindex: 0, role: 'button', 'aria-label': `${g.type} gate`, class: `gate ${picked === g.id ? 'picked' : ''}` }, s('rect', { x: gx, y: gy, width: wide(g), height: high(g), rx: 5 }), s('text', { x: gx + wide(g) / 2, y: gy + high(g) / 2 + 5, 'text-anchor': 'middle' }, g.type)), Array.from({ length: PARTS[g.type].pins }, (_, i) => pin(`${g.id}.${i}`, `${g.type} input ${i + 1}`)), src(g.id, `${g.type} output`)]),
    ].flat(9).filter(Boolean)); if (focus) svg.querySelector(focus)?.focus();
    lab?.view?.show(inputs, level.outputs.map((_, i) => ev.read('out.' + i)));
    if (lab) fill(tools, lab.look ? null : level.parts.map(p => h('button', { class: 'btn small', type: 'button', 'data-add': p, onclick: () => add(p) }, `${p} `, h('small', {}, PARTS[p].t))), lab.look ? null : h('button', { class: 'btn small quiet', type: 'button', disabled: !picked, onclick: remove }, 'Delete part'));
    else fill(tabs, levels.map(l => h('button', { class: 'choice', type: 'button', 'aria-pressed': String(l === level), onclick: () => open(l) }, (solved[l.id] ? '✓ ' : '') + l.name)));
    if (!lab) fill(tools, Object.keys(PARTS).filter(p => p === 'NAND' || LEVELS.some(l => l.unlocks === p && solved[l.id] && l.id !== level.id)).map(p => h('button', { class: 'btn small', type: 'button', onclick: () => add(p) }, `Add ${p}`)), h('button', { class: 'btn small quiet', type: 'button', disabled: !picked, onclick: remove }, 'Delete part'), h('button', { class: 'btn small quiet', type: 'button', disabled: !k.gates.length, onclick: () => { circuits[level.id] = { gates: [], wires: {}, n: 0 }; picked = from = null; change(); } }, 'Clear board'), h('button', { class: 'btn small primary', type: 'button', onclick: check }, 'Test circuit'));
    fill(info, h('p', { class: 'simnote', role: 'status' }, result?.msg || (from ? 'Now choose the input it should go to.' : ev.stable ? `${tall ? 'The signal runs down. Tap a dot below a part, then a dot on top of another one, or drag from one to the other.' : 'Drag from a dot on the right of a part to a dot on the left of another.'} Tap a connected input to remove its wire. Tap an input box to switch it.` : 'This circuit keeps flipping and never settles.')),
      result?.rows ? h('table', { class: 'truth' }, h('thead', {}, h('tr', {}, level.inputs.map(n => h('th', {}, n)), level.outputs.map(n => h('th', {}, n)), h('th', {}, 'Needed'))), h('tbody', {}, result.rows.map(r => h('tr', { class: r.ok ? 'ok' : 'no' }, r.ins.map(x => h('td', {}, x)), r.got.map(x => h('td', {}, x)), h('td', {}, r.want.join(' ')))))) : null,
      lab ? null : h('p', {}, hint ? h('span', {}, 'Hint: ', level.hint) : h('button', { class: 'link', type: 'button', onclick: () => { hint = true; draw(); } }, 'Show a hint')));
    goal.textContent = level.goal;
  }
  function check() {
    const r = checkLevel(level, c()), n = cost(c());
    if (r.ok) { solved[level.id] = Math.min(solved[level.id] || 999, n); const next = levels.find(l => !solved[l.id]); result = { rows: r.rows, msg: `${level.name} works with ${n} NAND ${n === 1 ? 'gate' : 'gates'} in total. ${n > level.best ? `It can be done with ${level.best}.` : 'That is the best possible.'}${level.unlocks ? ` You can now use ${level.unlocks} as a part.` : ''}${next ? ` Next: ${next.name}.` : ''}` }; ctx.save(); if (!next) ctx.done(); }
    else result = { rows: r.rows, msg: `${r.rows.filter(x => !x.ok).length} of ${r.rows.length} rows are wrong. Set the inputs to one of the marked rows and follow the signal.` };
    draw();
  }
  const goal = h('p', { class: 'goal' });
  if (lab) root.append(...[lab.view?.el, tools, h('div', { class: 'boardwrap dark' }, svg), info, h('div', { class: 'boardacts', hidden: lab.look }, h('button', { class: 'btn primary', type: 'button', onclick: () => lab.judge(c()) }, 'Test it'), h('button', { class: 'btn quiet', type: 'button', onclick: () => { Object.assign(c(), { gates: [], wires: {}, n: 0 }); picked = from = null; change(); } }, 'Clear the board'))].filter(Boolean));
  else root.append(tabs, goal, tools, h('div', { class: 'boardwrap dark' }, svg), info);
  if (lab?.view) lab.view.set = ins => { inputs = ins; draw(); };
  open(level); if (lab) return { result(m) { result = m.rows ? { msg: m.rows.every(r => r.ok) ? '' : 'The marked rows are wrong. Set the inputs to one of them and follow the signal.', rows: m.rows } : null; draw(); } };
}
