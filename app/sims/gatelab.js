import { h, s, fill } from '../ui.js';
import { LEVELS, PARTS, evaluate, checkLevel, cost } from '../core/logic.js';
const W = 760, H = 400, GW = 78, GH = 50;
export function gatelab(root, ctx) {
  const levels = LEVELS.filter(l => !ctx.build?.levels || ctx.build.levels.includes(l.id)), { solved, circuits } = ctx.lab;
  let level = levels.find(l => !solved[l.id]) || levels[0], inputs, prev = {}, from = null, picked = null, drag = null, result = null, hint = false;
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'board', role: 'group', 'aria-label': 'Circuit board' }), tabs = h('div', { class: 'choices' }), tools = h('div', { class: 'simrow' }), info = h('div');
  const c = () => (circuits[level.id] ||= { gates: [], wires: {}, n: 0 });
  const spread = (i, n) => H * (i + 1) / (n + 1);
  const srcPos = id => id.startsWith('in.') ? [64, spread(+id.slice(3), level.inputs.length)] : (g => [g.x + GW, g.y + GH / 2])(c().gates.find(g => g.id === id));
  const pinPos = pin => { const [a, i] = pin.split('.'); if (a === 'out') return [W - 64, spread(+i, level.outputs.length)]; const g = c().gates.find(g => g.id === a), n = PARTS[g.type].pins; return [g.x, g.y + GH * (+i + 1) / (n + 1)]; };
  const change = () => { result = null; ctx.save(); draw(); };
  const open = l => { level = l; inputs = l.inputs.map(() => l.sequence ? 1 : 0); prev = {}; from = picked = result = null; hint = false; draw(); };
  const connect = (src, pin) => { c().wires[pin] = src; from = null; change(); };
  const remove = () => { if (!picked) return; const k = c(); k.gates = k.gates.filter(g => g.id !== picked); for (const [p, v] of Object.entries(k.wires)) if (v === picked || p.startsWith(picked + '.')) delete k.wires[p]; picked = null; change(); };
  const add = type => { const k = c(), i = k.gates.length; k.gates.push({ id: 'g' + (++k.n), type, x: 150 + (i % 4) * 128, y: 24 + (Math.floor(i / 4) % 4) * 92 + (i % 2) * 42 }); change(); };
  const press = (kind, id) => { picked = null; if (kind === 'src') { from = from === id ? null : id; draw(); } else if (from) connect(from, id); else if (c().wires[id]) { delete c().wires[id]; change(); } else { result = { msg: 'Choose where the signal comes from first (a dot on the right side of a part, or an input).' }; draw(); } };
  const point = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  const hitOf = e => { const t = document.elementFromPoint(e.clientX, e.clientY); return t && svg.contains(t) ? t.closest('[data-src],[data-pin],[data-gate],[data-in]') : null; };
  svg.addEventListener('pointerdown', e => { const t = hitOf(e); if (!t) { from = picked = null; draw(); return; } const d = t.dataset; if (d.src) drag = { src: d.src, was: from, moved: false }; else if (d.pin) press('pin', d.pin); else if (d.in) { inputs[+d.in] ^= 1; draw(); } else { const g = c().gates.find(g => g.id === d.gate), [x, y] = point(e); drag = { g, dx: x - g.x, dy: y - g.y }; picked = g.id; from = null; draw(); } if (drag) svg.setPointerCapture(e.pointerId); e.preventDefault(); });
  svg.addEventListener('pointermove', e => { if (!drag) return; const [x, y] = point(e); if (drag.g) { drag.g.x = Math.max(110, Math.min(W - 190, x - drag.dx)); drag.g.y = Math.max(4, Math.min(H - GH - 4, y - drag.dy)); drag.moved = true; draw(); } else { drag.moved = true; from = drag.src; drag.at = [x, y]; draw(); } });
  svg.addEventListener('pointerup', e => { const d = drag; drag = null; if (!d) return; if (d.g) { if (d.moved) ctx.save(); return; } const t = hitOf(e); if (d.moved && t?.dataset.pin) connect(d.src, t.dataset.pin); else { from = d.was === d.src ? null : d.src; draw(); } });
  svg.addEventListener('keydown', e => { const d = e.target.dataset || {}; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (d.src) press('src', d.src); else if (d.pin) press('pin', d.pin); else if (d.in) { inputs[+d.in] ^= 1; draw(); } else if (d.gate) { picked = d.gate; draw(); } } if (e.key === 'Delete' || e.key === 'Backspace') { if (d.gate) picked = d.gate; remove(); } });
  function draw() {
    const k = c(), ev = evaluate(k, inputs, level.sequence ? prev : {}); prev = ev.v; const val = id => id.startsWith('in.') ? !!inputs[+id.slice(3)] : !!ev.v[id];
    const curve = ([x1, y1], [x2, y2]) => { const m = Math.max(30, Math.abs(x2 - x1) / 2); return `M${x1} ${y1}C${x1 + m} ${y1} ${x2 - m} ${y2} ${x2} ${y2}`; };
    const pin = (p, label) => { const [x, y] = pinPos(p); return s('circle', { cx: x, cy: y, r: 8, class: `pin ${ev.read(p) ? 'on' : ''} ${from ? 'target' : ''}`, 'data-pin': p, tabindex: 0, role: 'button', 'aria-label': label }); };
    const src = (id, label) => { const [x, y] = srcPos(id); return s('circle', { cx: x, cy: y, r: 8, class: `pin ${val(id) ? 'on' : ''} ${from === id ? 'from' : ''}`, 'data-src': id, tabindex: 0, role: 'button', 'aria-label': label }); };
    const f = document.activeElement, focus = svg.contains(f) ? ['src', 'pin', 'gate', 'in'].map(a => f.dataset[a] && `[data-${a}="${f.dataset[a]}"]`).find(Boolean) : null;
    svg.replaceChildren(...[
      Object.entries(k.wires).map(([p, id]) => s('path', { d: curve(srcPos(id), pinPos(p)), class: `wire ${val(id) ? 'on' : ''}` })), drag?.at ? s('path', { d: curve(srcPos(drag.src), drag.at), class: 'wire draft' }) : [],
      level.inputs.map((n, i) => { const y = spread(i, level.inputs.length); return [s('g', { 'data-in': i, tabindex: 0, role: 'switch', 'aria-checked': String(!!inputs[i]), 'aria-label': `Input ${n}`, class: `io ${inputs[i] ? 'on' : ''}` }, s('rect', { x: 8, y: y - 18, width: 44, height: 36, rx: 4 }), s('text', { x: 30, y: y + 5, 'text-anchor': 'middle' }, inputs[i])), s('text', { x: 8, y: y - 26 }, n), src('in.' + i, `Signal from input ${n}`)]; }),
      level.outputs.map((n, i) => { const y = spread(i, level.outputs.length), on = ev.read('out.' + i); return [s('g', { class: `io ${on ? 'on' : ''}` }, s('rect', { x: W - 52, y: y - 18, width: 44, height: 36, rx: 4 }), s('text', { x: W - 30, y: y + 5, 'text-anchor': 'middle' }, on ? 1 : 0)), s('text', { x: W - 8, y: y - 26, 'text-anchor': 'end' }, n), pin('out.' + i, `Output ${n}`)]; }),
      k.gates.map(g => [s('g', { 'data-gate': g.id, tabindex: 0, role: 'button', 'aria-label': `${g.type} gate`, class: `gate ${picked === g.id ? 'picked' : ''}` }, s('rect', { x: g.x, y: g.y, width: GW, height: GH, rx: 5 }), s('text', { x: g.x + GW / 2, y: g.y + GH / 2 + 5, 'text-anchor': 'middle' }, g.type)), Array.from({ length: PARTS[g.type].pins }, (_, i) => pin(`${g.id}.${i}`, `${g.type} input ${i + 1}`)), src(g.id, `${g.type} output`)]),
    ].flat(9)); if (focus) svg.querySelector(focus)?.focus();
    fill(tabs, levels.map(l => h('button', { class: 'choice', type: 'button', 'aria-pressed': String(l === level), onclick: () => open(l) }, (solved[l.id] ? '✓ ' : '') + l.name)));
    fill(tools, Object.keys(PARTS).filter(p => p === 'NAND' || LEVELS.some(l => l.unlocks === p && solved[l.id] && l.id !== level.id)).map(p => h('button', { class: 'btn small', type: 'button', onclick: () => add(p) }, `Add ${p}`)), h('button', { class: 'btn small quiet', type: 'button', disabled: !picked, onclick: remove }, 'Delete part'), h('button', { class: 'btn small quiet', type: 'button', disabled: !k.gates.length, onclick: () => { circuits[level.id] = { gates: [], wires: {}, n: 0 }; picked = from = null; change(); } }, 'Clear board'), h('button', { class: 'btn small primary', type: 'button', onclick: check }, 'Test circuit'));
    fill(info, h('p', { class: 'simnote', role: 'status' }, result?.msg || (from ? 'Now choose the input it should go to.' : ev.stable ? 'Drag from a dot on the right of a part to a dot on the left of another. Click a connected input to remove its wire. Click an input box to switch it.' : 'This circuit keeps flipping and never settles.')),
      result?.rows ? h('table', { class: 'truth' }, h('thead', {}, h('tr', {}, level.inputs.map(n => h('th', {}, n)), level.outputs.map(n => h('th', {}, n)), h('th', {}, 'Needed'))), h('tbody', {}, result.rows.map(r => h('tr', { class: r.ok ? 'ok' : 'no' }, r.ins.map(x => h('td', {}, x)), r.got.map(x => h('td', {}, x)), h('td', {}, r.want.join(' ')))))) : null,
      h('p', {}, hint ? h('span', {}, 'Hint: ', level.hint) : h('button', { class: 'link', type: 'button', onclick: () => { hint = true; draw(); } }, 'Show a hint')));
    goal.textContent = level.goal;
  }
  function check() {
    const r = checkLevel(level, c()), n = cost(c());
    if (r.ok) { solved[level.id] = Math.min(solved[level.id] || 999, n); const next = levels.find(l => !solved[l.id]); result = { rows: r.rows, msg: `${level.name} works with ${n} NAND ${n === 1 ? 'gate' : 'gates'} in total. ${n > level.best ? `It can be done with ${level.best}.` : 'That is the best possible.'}${level.unlocks ? ` You can now use ${level.unlocks} as a part.` : ''}${next ? ` Next: ${next.name}.` : ''}` }; ctx.save(); if (!next) ctx.done(); }
    else result = { rows: r.rows, msg: `${r.rows.filter(x => !x.ok).length} of ${r.rows.length} rows are wrong. Set the inputs to one of the marked rows and follow the signal.` };
    draw();
  }
  const goal = h('p', { class: 'goal' }); root.append(tabs, goal, tools, h('div', { class: 'boardwrap dark' }, svg), info); open(level);
}
