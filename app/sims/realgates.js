// The five games of the unit "Gates in depth". The rules, and everything that is calculated, are in core/realgates.js.
import { h, s, fill, btn, slider } from '../ui.js';
import { icon } from '../icons.js';
import { sfx } from '../fx.js';
import { levels, note, say, read } from './kit.js';
import * as G from '../core/realgates.js';
const volts = v => v.toFixed(2) + ' V', ps = t => `${Math.round(t).toLocaleString('en')} ps`, range = n => Array.from({ length: n }, (_, i) => i);
const pic = (w, hh, label, ...kids) => s('svg', { viewBox: `0 0 ${w} ${hh}`, role: 'img', 'aria-label': label }, kids), text = (x, y, t, cls = '', anchor = 'middle') => s('text', { x, y, 'text-anchor': anchor, class: cls || null }, t);
const chips = (label, list, on, pick) => h('div', { class: 'surerow', role: 'group', 'aria-label': label }, list.map(([k, t]) => h('button', { type: 'button', class: 'chip', 'data-pick': String(k), 'aria-pressed': String(on(k)), onclick: () => { sfx('tap'); pick(k); } }, t)));
const stage = () => h('div', { class: 'stage dark mn-pic rg-pic' }), tries = n => `You needed ${n} tries.`;

// ---------- A million copies ----------
// The curve of a gate in a square: input to the right, output up. X and Y give the place of a voltage.
const plot = (V, g, mid, X, Y, cls = 'curve') => s('path', { d: range(61).map(i => { const v = i / 60 * V; return `${i ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(G.curve(v, V, g, mid)).toFixed(1)}`; }).join(''), class: cls });
export function copies(root, ctx) {
  root.classList.add('realgates');
  return levels(root, ctx, G.COPY_LEVELS, (box, l, win) => {
    root.level = l; const out = note(), view = stage(), nums = h('div', { class: 'readings' }); let n = 0;
    if (l.kind === 'chain') {
      let g = l.start, ways = null; const Y = v => 142 - v * 116, X = k => 18 + k * 324 / l.n;
      const draw = () => { fill(view, pic(360, 214, `Eight bits on their way through ${l.n} stations`, [0, 1].map(v => [s('line', { x1: 14, x2: 346, y1: Y(v), y2: Y(v), class: 'gridline' }), text(8, Y(v) + 4, v, 'tick')]), s('rect', { x: 18, y: Y(0.7), width: 324, height: Y(0.3) - Y(0.7), class: 'rg-forbid' }), text(180, Y(0.5) + 5, ways ? '' : 'neither 0 nor 1', 'tick'),
        ways ? ways.map((w, i) => s('path', { d: w.map((v, k) => `${k ? 'L' : 'M'}${X(k).toFixed(1)} ${Y(v).toFixed(1)}`).join(''), class: `rg-way ${l.bits[i] ? 'one' : 'nil'}` })) : l.bits.map((b, i) => s('circle', { cx: 18, cy: Y(b) + (i % 4 - 1.5) * 3, r: 3, class: b ? 'mn-dry' : 'mn-wet' })),
        text(18, 166, 'start', 'tick', 'start'), text(342, 166, `after ${l.n} stations`, 'tick', 'end'), l.bits.map((b, i) => { const v = ways?.[i].at(-1), got = v === undefined ? '' : v > 0.7 ? 1 : v < 0.3 ? 0 : '?'; return [text(78 + i * 29, 188, b, 'rg-bit'), text(78 + i * 29, 208, got, 'rg-bit ' + (got === b ? 'good' : 'bad'))]; }), text(18, 188, 'sent', 'tick', 'start'), text(18, 208, 'arrived', 'tick', 'start'))); };
      const send = () => { n++; ways = G.relay(l.bits, l.n, g, l.noise); draw(); const ok = G.arrived(l.bits, ways); if (ok === l.bits.length) return say(out, ''), win(l.win, n <= 3, tries(n)); sfx('bad'); say(out, g <= 1 ? 'A station with steepness 1 passes everything on as it is, noise included. So it piles up.' : `${ok} of ${l.bits.length} bits arrived. The stations push the values back too weakly. Make the middle steeper.`, 'bad'); };
      box.append(view, slider('Steepness in the middle', { min: 1, max: 8, step: 0.5, value: g, show: v => v.toFixed(1), onchange: v => { g = v; if (ways) { ways = null; draw(); } } }), h('div', { class: 'actions' }, btn('Send the message', send, 'primary')), out); draw(); return;
    }
    const X = v => 40 + v * 190, Y = v => 206 - v * 180;
    if (l.kind === 'limits') {
      let [a, b] = l.start; const draw = () => {
        const m = G.margins(a, b, 1, l.g, l.mid), bar = (x, lo, hi, name) => { const good = hi > lo; return [s('rect', { x, y: Y(Math.max(lo, hi)), width: 26, height: Math.max(2, Math.abs(Y(lo) - Y(hi))), rx: 3, class: good ? 'rg-margin' : 'rg-margin none' }), text(x + 13, Y(Math.max(lo, hi)) - 6, (hi - lo).toFixed(2), 'rg-small'), text(x + 13, 222, name, 'tick')]; };
        fill(view, pic(360, 246, 'The curve of a gate with the limits for 0 and 1', s('rect', { x: X(0), y: Y(1), width: 190, height: 180, class: 'rg-frame' }), s('rect', { x: X(a), y: Y(1), width: Math.max(0, X(b) - X(a)), height: 180, class: 'rg-forbid' }), plot(1, l.g, l.mid, X, Y, 'rg-curve'), [[a, m.top], [b, m.bottom]].map(([v, o]) => [s('path', { d: `M${X(v)} ${Y(0)}V${Y(o)}H${X(0)}`, class: 'rg-guide' }), s('circle', { cx: X(v), cy: Y(o), r: 5, class: 'mn-dry' })]), text(X(a) - 4, Y(0) + 16, '0 up to', 'tick', a < 0.2 ? 'middle' : 'end'), text(X(b) + 4, Y(0) + 16, '1 from', 'tick', b > 0.8 ? 'middle' : 'start'), text(135, 242, 'input', 'tick'), text(30, Y(m.top) + 4, m.top.toFixed(2), 'rg-small', 'end'), text(30, Y(m.bottom) + 4, m.bottom.toFixed(2), 'rg-small', 'end'), bar(258, m.bottom, a, 'at 0'), bar(312, b, m.top, 'at 1')));
        fill(nums, read('Margin at 0', volts(m.L), m.L < l.need ? 'bad' : ''), read('Margin at 1', volts(m.H), m.H < l.need ? 'bad' : ''));
      };
      const go = () => { n++; const m = G.margins(a, b, 1, l.g, l.mid); if (m.all >= l.need) return say(out, ''), win(l.win, n <= 4, tries(n)); sfx('bad'); say(out, a >= b ? 'The limit for 1 has to lie above the one for 0.' : m.L < 0 || m.H < 0 ? 'A margin below zero: this gate can send something that the next one does not understand.' : m.L < l.need && m.H < l.need ? 'Both are too small. Move the limits towards the bends of the curve.' : m.L < l.need ? 'The margin at 0 is too small. The input could accept more as a 0, or the output has to go lower.' : 'The margin at 1 is too small. The input could accept less as a 1, or the output has to go higher.', 'bad'); };
      box.append(view, slider('Counts as 0 up to', { min: 0, max: 1, step: 0.01, value: a, show: volts, onchange: v => { a = v; draw(); } }), slider('Counts as 1 from', { min: 0, max: 1, step: 0.01, value: b, show: volts, onchange: v => { b = v; draw(); } }), nums, h('div', { class: 'actions' }, btn('Use these limits', go, 'primary')), out); draw(); return;
    }
    let V = l.start; const draw = () => {
      const m = G.bestMargins(V, l.g), z = G.noiseAt(V), row = (y, v, name, cls) => [text(8, y - 8, name, 'tick', 'start'), s('rect', { x: 8, y, width: v * 1000, height: 22, rx: 4, class: cls }), text(14 + v * 1000, y + 16, volts(v), 'rg-small', 'start')];
      fill(view, pic(360, 176, 'Margin, noise and energy at this voltage', row(24, m.all, 'room for noise in the gap', 'rg-margin'), row(80, z, 'noise on the wire', 'mn-dry'), text(8, 128, 'energy of one switch', 'tick', 'start'), s('rect', { x: 8, y: 136, width: 268, height: 22, rx: 4, class: 'rg-frame' }), s('rect', { x: 8, y: 136, width: 268 * V * V, height: 22, rx: 4, class: 'rg-bar' }), text(284, 152, Math.round(V * V * 100) + '%', 'rg-small', 'start')));
    };
    const go = () => { const m = G.bestMargins(V, l.g); if (m.all < G.noiseAt(V)) { sfx('bad'); return say(out, `Bits break: the noise needs ${volts(G.noiseAt(V))}, and the gap has room for ${volts(m.all)}. The gap shrinks with the voltage, but part of the noise does not.`, 'bad'); } const best = Math.abs(V - G.lowest(l.g)) < 1e-9; say(out, ''); win(best ? l.win : 'It works, and no bit breaks.', best, 'It also works with less voltage. Try it again, one step at a time.'); };
    box.append(view, slider('Supply', { min: 0.3, max: 1, step: 0.05, value: V, show: volts, onchange: v => { V = v; draw(); } }), h('div', { class: 'actions' }, btn('Build it like this', go, 'primary')), out); draw();
  });
}

// ---------- Two nets ----------
const COL = [118, 218], ROW = { up: [70, 146], down: [262, 338] }, MID = { up: 108, down: 300 };
export function nets(root, ctx) {
  root.classList.add('realgates');
  return levels(root, ctx, G.NET_LEVELS, (box, l, win) => {
    root.level = l; const lab = { up: G.emptyNet(), down: l.given ? structuredClone(l.given) : G.emptyNet() }; let tool = l.ins[0], sel = G.rowsOf(l.ins)[0], seen = null, n = 0; const out = note('Choose a part, then tap a place. Tap a line of the table to try these inputs.'), view = stage(), side = h('div'), tools = h('div');
    const put = (net, i) => { const x = lab[net].s; x[i] = tool === 'none' || x[i] === tool ? null : tool; seen = null; sfx('step'); draw(); };
    const part = (net, i) => {
      const what = lab[net].s[i], x = COL[i % 2], y = ROW[net][i >> 1], fixed = net === 'down' && l.given, on = what === 'wire' || !!what && (net === 'up' ? !sel[what] : !!sel[what]), kind = net === 'up' ? 'PMOS' : 'NMOS';
      const g = s('g', { class: `rg-part ${on ? 'on' : ''} ${what ? '' : 'empty'}`, ...(fixed ? {} : { 'data-slot': `${net}-${i}`, tabindex: 0, role: 'button', onclick: () => put(net, i), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); put(net, i); } } }), 'aria-label': `${net === 'up' ? 'Upper' : 'Lower'} net, ${i > 1 ? 'second' : 'first'} row, ${i % 2 ? 'right' : 'left'}: ${what === 'wire' ? 'wire' : what ? `${kind} with ${what}` : 'empty'}` },
        s('rect', { x: x - 46, y: y - 32, width: 80, height: 64, rx: 10, class: 'rg-place' + (fixed ? ' fixed' : '') }),
        !what ? null : what === 'wire' ? s('line', { x1: x, y1: y - 38, x2: x, y2: y + 38 }) : [s('line', { x1: x, y1: y - 38, x2: x, y2: y - 14 }), s('line', { x1: x, y1: y + 14, x2: x, y2: y + 38 }), on ? s('line', { x1: x, y1: y - 14, x2: x, y2: y + 14 }) : s('line', { x1: x, y1: y + 14, x2: x + 17, y2: y - 11 }), s('circle', { cx: x, cy: y - 14, r: 3.5 }), s('circle', { cx: x, cy: y + 14, r: 3.5 }), text(x - 25, y + 1, what, 'rg-letter'), text(x - 25, y + 17, kind[0] === 'P' ? 'at 0' : 'at 1', 'rg-tiny')]);
      return g;
    };
    const bridge = net => { const y = MID[net], on = lab[net].bridge, fixed = net === 'down' && l.given; return fixed && !on ? null : s('g', { class: `rg-part ${on ? 'on' : 'empty'}`, ...(fixed ? {} : { 'data-bridge': net, tabindex: 0, role: 'button', onclick: () => { lab[net].bridge = !on; seen = null; sfx('step'); draw(); }, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lab[net].bridge = !on; seen = null; draw(); } } }), 'aria-label': `Bridge in the ${net === 'up' ? 'upper' : 'lower'} net: ${on ? 'closed' : 'open'}` }, s('rect', { x: COL[0] + 38, y: y - 22, width: 24, height: 44, class: 'grip' }), s('line', { x1: COL[0], y1: y, x2: COL[1], y2: y, class: on ? '' : 'rg-dash' }), COL.map(x => s('circle', { cx: x, cy: y, r: 3.5 }))); };
    function draw() {
      const o = G.output(lab, sel), rail = (y, to, on) => s('path', { d: `M${COL[0]} ${to}V${y}H${COL[1]}V${to}`, class: 'wire' + (on ? ' on' : '') });
      fill(view, pic(360, 408, `Inputs ${l.ins.map(x => `${x} = ${sel[x]}`).join(', ')}. Output: ${o.out}`, text(168, 16, 'supply (1)', 'tick'), rail(30, 32, o.up), text(168, 402, 'minus (0)', 'tick'), rail(382, 376, o.down), ['up', 'down'].map(net => [range(4).map(i => part(net, i)), bridge(net)]), s('path', { d: `M${COL[0]} 204H292M${COL[0]} 184V224M${COL[1]} 184V224`, class: 'wire' + (o.out === 1 || o.out === 0 ? ' on' : '') }),
        s('circle', { cx: 314, cy: 204, r: 23, class: `rg-out ${o.out === 1 ? 'one' : o.out === 0 ? 'nil' : 'bad'}` }), text(314, 211, o.out === 'short' ? '!' : o.out === 'open' ? '?' : o.out, 'rg-letter'), text(314, 172, 'output', 'tick'), text(314, 244, o.out === 'short' ? 'short circuit' : o.out === 'open' ? 'hangs free' : '', 'rg-small')));
      fill(tools, chips('Part', [...l.ins.map(x => [x, x]), ['wire', 'Wire'], ['none', 'Remove']], k => k === tool, k => { tool = k; draw(); }));
      fill(side, h('table', { class: 'truth rg-table' }, h('thead', {}, h('tr', {}, l.ins.map(x => h('th', {}, x)), h('th', {}, 'needed'), h('th', {}, 'yours'))), h('tbody', {}, G.rowsOf(l.ins).map((ins, i) => { const r = seen?.[i]; return h('tr', { class: `${l.ins.every(x => ins[x] === sel[x]) ? 'sel' : ''} ${r ? r.ok ? 'ok' : 'no' : ''}`, 'data-row': i, tabindex: 0, onclick: () => { sel = ins; draw(); }, onkeydown: e => { if (e.key === 'Enter') { sel = ins; draw(); } } }, l.ins.map(x => h('td', {}, ins[x])), h('td', {}, l.f(ins) ? 1 : 0), h('td', {}, r ? r.out === 'short' ? 'short' : r.out === 'open' ? 'free' : r.out : '')); }))));
    }
    const check = () => {
      n++; seen = G.checkNets(l, lab); const bad = seen.filter(r => !r.ok), k = G.parts(lab); if (!bad.length) { draw(); say(out, ''); return win(l.win, k <= l.best, `You used ${k} transistors. ${l.best} are enough.`); }
      sel = bad[0].ins; draw(); sfx('bad'); const at = l.ins.map(x => `${x} = ${sel[x]}`).join(', '); say(out, bad[0].out === 'short' ? `${at}: both nets conduct. That is a short circuit from the supply to minus.` : bad[0].out === 'open' ? `${at}: no net conducts. The output is connected to nothing, and nobody knows what it is.` : `${at}: the output is ${bad[0].out} and should be ${bad[0].want}. Follow the closed switches.`, 'bad');
    };
    box.append(h('div', { class: 'rg-lab' }, h('div', {}, tools, view), h('div', {}, side, h('div', { class: 'actions' }, btn('Check all cases', check, 'primary')), out))); draw();
  });
}

// ---------- The big load ----------
const amp = (x, y, r, cls = '') => s('path', { d: `M${x - r} ${y - r}L${x + r} ${y}L${x - r} ${y + r}Z`, class: 'rg-amp ' + cls }), sizeOf = a => 7 + 5.2 * Math.log2(Math.max(1, a));
export function bigload(root, ctx) {
  root.classList.add('realgates');
  return levels(root, ctx, G.LOAD_LEVELS, (box, l, win) => {
    root.level = l; const out = note(), view = stage(), nums = h('div', { class: 'readings' }), pick = h('div'); let n = 0;
    if (l.kind === 'size' || l.kind === 'count') {
      let x = null, shown = false; const count = l.kind === 'count', sizes = () => x === null ? [1] : count ? G.evenChain(x, l.load) : [1, x];
      const draw = () => {
        const list = sizes(), k = list.length, X = i => 30 + i * (268 / k), y = 82; fill(view, pic(360, 170, `${k} inverters in front of a load of ${l.load}`, s('line', { x1: 6, x2: 322, y1: y, y2: y, class: 'wire' }), list.map((a, i) => [amp(X(i), y, Math.min(sizeOf(a), 124 / k)), text(X(i), 158, a < 10 && a % 1 ? a.toFixed(1) : Math.round(a), 'rg-small'), shown ? text(X(i) + 134 / k, 24, ps(G.stageTime(a, list[i + 1] ?? l.load)), 'tick') : null]), s('rect', { x: 306, y: y - 46, width: 40, height: 92, rx: 8, class: 'rg-load' }), text(326, y + 5, l.load, 'rg-letter'), text(6, 142, 'size', 'tick', 'start')));
        fill(nums, shown ? read('Until the load is switched', ps(G.chainTime(list, l.load)), x === l.best ? '' : 'bad') : null);
        fill(pick, chips(count ? 'Number of inverters' : 'Size of the second inverter', (count ? range(l.most).map(i => i + 1) : l.sizes).map(v => [v, count ? v : `${v} ×`]), k => k === x, v => { x = v; shown = false; say(out, ''); draw(); }));
      };
      const go = () => { if (x === null) return say(out, 'Choose something first.'); n++; shown = true; draw(); const list = sizes(), t = G.chainTime(list, l.load); if (x === l.best) return win(l.win, n <= 2, tries(n)); sfx('bad'); say(out, count ? x < l.best ? `Each one still has to drive a load ${(l.load ** (1 / x)).toFixed(1)} times as large as itself. That takes long.` : `Each step is small now, but every inverter also costs time of its own. ${x} of them add up.` : `${ps(t)}. The first inverter sees ${x} times its own size, the second one ${l.load / x} times. Who has more work?`, 'bad'); };
      box.append(view, pick, h('div', { class: 'actions' }, btn('Switch it', go, 'primary')), nums, out); draw(); return;
    }
    if (l.kind === 'path') {
      let fast = [], ran = false; const X = g => 78 + g.x * 100, Y = g => 42 + g.y * 74, by = id => l.list.find(g => g.id === id);
      const tap = id => { if (fast.includes(id)) fast = fast.filter(x => x !== id); else if (fast.length >= l.may) return say(out, `Only ${l.may} gates. Tap one of the larger ones to take it back.`); else fast = [...fast, id]; ran = false; sfx('step'); say(out, ''); draw(); };
      const draw = () => {
        const at = G.arrival(l.list, fast), way = ran ? G.slowWay(l.list, fast) : []; const wire = (x1, y1, x2, y2, hot) => s('path', { d: `M${x1} ${y1}H${(x1 + x2) / 2}V${y2}H${x2}`, class: 'wire' + (hot ? ' mn-back' : '') });
        fill(view, pic(360, 236, 'Six gates and the ways between them', l.list.map(g => g.of.length ? g.of.map((o, k) => wire(X(by(o)) + 27, Y(by(o)), X(g) - 27, Y(g) + (k ? 10 : -10), way.includes(o) && way.includes(g.id))) : wire(8, Y(g), X(g) - 27, Y(g), way.includes(g.id))), wire(X(by('F')) + 27, Y(by('F')), 352, Y(by('F')), ran),
          l.list.map(g => { const quick = fast.includes(g.id), t = g.t * (quick ? G.FASTER : 1); return s('g', { class: `rg-gate ${quick ? 'fast' : ''} ${way.includes(g.id) ? 'slow' : ''}`, 'data-gate': g.id, tabindex: 0, role: 'button', 'aria-pressed': String(quick), 'aria-label': `Gate ${g.id}, ${t} ps${quick ? ', larger' : ''}`, onclick: () => tap(g.id), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(g.id); } } }, s('rect', { x: X(g) - 27, y: Y(g) - 25, width: 54, height: 50, rx: 9 }), text(X(g), Y(g) - 4, g.id, 'rg-letter'), text(X(g), Y(g) + 15, `${t} ps`, 'rg-small'), ran ? text(X(g) + (g.id === 'F' ? 0 : 6), Y(g) + (g.id === 'F' ? 42 : -31), `ready at ${at[g.id]}`, 'rg-tiny') : null); })));
        fill(nums, read('Larger gates', `${fast.length} of ${l.may}`), ran ? read('Answer after', ps(at.F), at.F <= l.limit ? '' : 'bad') : null);
      };
      const go = () => { n++; ran = true; draw(); const t = G.arrival(l.list, fast).F; if (t <= l.limit) return say(out, ''), win(l.win, n <= 3, tries(n)); sfx('bad'); say(out, `${ps(t)}. The slowest way is marked now. Changing a gate that is not on it makes nothing faster.`, 'bad'); };
      box.append(view, nums, h('div', { class: 'actions' }, btn('Run it', go, 'primary')), out); draw(); return;
    }
    let k = 0; const draw = () => {
      const m = k + 1, w = 300 / m, all = G.wireTime(l.mm, k), own = k * 20; fill(view, pic(360, 128, `A wire of ${l.mm} millimetres with ${k} repeaters`, s('line', { x1: 24, x2: 336, y1: 44, y2: 44, class: 'wire on' }), amp(18, 44, 11), range(k).map(i => amp(30 + (i + 1) * w, 44, Math.min(10, w * 0.4))), text(180, 14, `${m} ${m === 1 ? 'piece' : 'pieces'} of ${(l.mm / m).toFixed(m === 1 || l.mm % m === 0 ? 0 : 2)} mm`, 'tick'), s('rect', { x: 24, y: 84, width: Math.max(2, (all - own) / 1280 * 312), height: 18, rx: 3, class: 'mn-wet' }), s('rect', { x: 26 + (all - own) / 1280 * 312, y: 84, width: own / 1280 * 312, height: 18, rx: 3, class: 'mn-dry' }), text(24, 120, 'wires', 'tick', 'start'), text(336, 120, 'repeaters', 'tick', 'end'))); fill(nums, read('Wires', ps(all - own)), read('Repeaters', ps(own)), read('Together', ps(all)));
    };
    const go = () => { n++; if (k === l.best) return say(out, ''), win(l.win, n <= 3, tries(n)); sfx('bad'); say(out, k < l.best ? 'It can be faster. The wires still take longer than the repeaters.' : 'It can be faster. Now the repeaters take longer than the wires.', 'bad'); };
    box.append(view, slider('Repeaters', { min: 0, max: l.most, step: 1, value: 0, onchange: v => { k = v; draw(); } }), nums, h('div', { class: 'actions' }, btn('Build it like this', go, 'primary')), out); draw();
  });
}

// ---------- The map of a table ----------
export function logicmap(root, ctx) {
  root.classList.add('realgates');
  return levels(root, ctx, G.MAP_LEVELS, (box, l, win) => {
    root.level = l; let kept = (l.start || []).map(c => G.group(c, l.n)), picked = [], look = null; const own = kept.length, out = note(l.gap ? 'Tap the cells of the new group.' : 'Tap ones that belong together. The smallest group that holds them all lights up.'), grid = h('div', { class: `rg-map n${l.n}`, role: 'group', 'aria-label': 'Map of the table' }), list = h('div'), acts = h('div', { class: 'actions' });
    const val = c => l.ones.includes(c) ? 1 : l.free.includes(c) ? 'x' : 0, code = (v, n) => v.toString(2).padStart(n, '0'), letters = () => kept.reduce((n, g) => n + G.lettersOf(g, l.n), 0), side = l.n - 2;
    const now = () => picked.length ? G.group(picked, l.n) : null;
    const tap = c => { picked = picked.includes(c) ? picked.filter(x => x !== c) : [...picked, c]; look = null; sfx('tap'); say(out, ''); draw(); };
    const keep = () => { const g = now(), zero = g.cells.filter(c => val(c) === 0); if (zero.length) { sfx('bad'); return say(out, `This group also holds ${zero.length === 1 ? 'a 0' : zero.length + ' zeros'}. There the output would be wrong. Groups have 1, 2, 4 or 8 cells and only ones${l.free.length ? ' or free cells' : ''} in them.`, 'bad'); } if (kept.some(x => x.keep === g.keep && x.value === g.value)) return say(out, 'You already have this group.'); kept.push(g); picked = []; sfx('good'); draw(); done(); };
    const done = () => { const left = l.ones.length - G.covered(kept, l.ones).length, open = l.gap ? G.gaps(kept, l.ones, l.n).length : 0; if (left) return say(out, `${left} ${left === 1 ? 'one is' : 'ones are'} not covered yet.`); if (open) return say(out, 'There is still a place where two neighbours have no group in common.'); if (letters() <= l.best) return say(out, ''), win(`${G.formula(kept, l.n)}. ${l.win}`); say(out, `Every one is covered, with ${letters()} letters. It works with fewer. Can a group be larger, or be left out?`); fill(acts, btn('Leave it like this', () => win('The circuit is right, but not the smallest one.', false, `It works with ${l.best} letters.`), 'quiet')); };
    function draw() {
      const g = now() || look, rows = G.cellsOf(l.n); fill(grid, h('span', { class: 'rg-corner' }, h('b', {}, G.LETTERS.slice(0, side).join('')), h('b', {}, G.LETTERS.slice(side, l.n).join(''))), G.GRAY.map(c => h('span', { class: 'rg-head' }, code(c, 2))), rows.map((r, i) => [h('span', { class: 'rg-head' }, code(l.n === 3 ? i : G.GRAY[i], side)), r.map(c => { const v = val(c), mine = kept.map((x, k) => x.cells.includes(c) ? k + 1 : 0).filter(Boolean); return h('button', { type: 'button', class: `rg-cell ${v === 1 ? 'one' : v === 'x' ? 'free' : 'nil'} ${mine.length ? 'held' : ''} ${g?.cells.includes(c) ? v === 0 ? 'wrong' : 'lit' : ''}`, 'data-cell': c, 'aria-pressed': String(picked.includes(c)), 'aria-label': `${G.LETTERS.slice(0, l.n).map((x, k) => `${x} ${c >> (l.n - 1 - k) & 1}`).join(', ')}: ${v === 'x' ? 'free' : v}${mine.length ? `, in group ${mine.join(' and ')}` : ''}`, onclick: () => tap(c) }, h('b', {}, v), h('small', {}, mine.join(' '))); })]));
      fill(acts, btn('Keep this group', () => now() && keep(), 'primary', { class: 'btn primary', disabled: !picked.length }), picked.length ? btn('Clear', () => { picked = []; draw(); }, 'quiet') : null);
      fill(list, h('p', { class: 'rg-term' }, picked.length ? ['This group: ', h('b', {}, G.term(now(), l.n)), ` (${now().cells.length} cells)`] : kept.length ? ['Output = ', h('b', {}, G.formula(kept, l.n))] : 'Output = 0 so far'), kept.length ? h('ul', { class: 'rg-groups' }, kept.map((x, k) => h('li', {}, h('button', { type: 'button', class: 'chip', onclick: () => { look = look === x ? null : x; picked = []; draw(); } }, `${k + 1}: ${G.term(x, l.n)}`), k >= own ? h('button', { type: 'button', class: 'key small', 'aria-label': `Remove group ${k + 1}`, onclick: () => { kept.splice(k, 1); look = null; say(out, ''); draw(); } }, icon('close')) : null))) : null);
    }
    box.append(h('div', { class: 'rg-lab' }, grid, h('div', {}, list, acts, out))); draw();
  });
}

// ---------- Find the flipped bit ----------
// The places of the seven bits in three circles.
const SPOT = { 7: [180, 140], 3: [180, 84], 5: [130, 168], 6: [230, 168], 1: [104, 78], 2: [256, 78], 4: [180, 234] }, RING = { 1: [142, 112], 2: [218, 112], 4: [180, 178] };
export function flipped(root, ctx) {
  root.classList.add('realgates');
  return levels(root, ctx, G.FLIP_LEVELS, (box, l, win) => {
    root.level = l; let r = 0, wrong = 0; const out = note(), view = h('div'), rounds = l.rounds?.length || l.data.length, step = h('p', { class: 'tick' });
    const next = msg => { if (++r === rounds) { say(out, ''); return win(l.win, wrong < 2, `${wrong} wrong ${wrong === 1 ? 'try' : 'tries'} on the way.`); } sfx('good'); say(out, msg, 'good'); draw(); }, miss = t => { wrong++; sfx('bad'); say(out, t, 'bad'); };
    const rings = (bits, { tap, state = {}, label = p => `Bit ${p}`, can = () => true, extra = null }) => pic(360, 300, 'Seven bits in three circles', [1, 2, 4].map(k => s('circle', { cx: RING[k][0], cy: RING[k][1], r: 92, class: `rg-ring ${state[k] || ''}` })), range(7).map(i => i + 1).map(p => { const [x, y] = SPOT[p], ok = can(p); return s('g', { class: `rg-dot ${bits[p - 1] ? 'on' : ''} ${ok ? '' : 'still'} ${G.CHECKS.includes(p) ? 'check' : ''}`, ...(ok ? { 'data-bit': p, tabindex: 0, role: 'button', 'aria-label': `${label(p)}: ${bits[p - 1]}`, onclick: () => tap(p), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(p); } } } : {}) }, s('circle', { cx: x, cy: y, r: 22 }), text(x, y + 7, bits[p - 1], 'rg-letter')); }), extra);
    const odds = bits => Object.fromEntries([1, 2, 4].map(k => [k, G.failing(bits).includes(k) ? 'odd' : 'even']));
    function draw() {
      fill(step, rounds > 1 ? `Message ${r + 1} of ${rounds}` : ''); const x = l.rounds?.[r];
      if (l.kind === 'table') { const t = x.sent.map(a => [...a]); t[x.at[0]][x.at[1]] ^= 1; const last = t.length - 1; fill(view, h('div', { class: 'rg-bits t5', role: 'group', 'aria-label': 'Table of bits' }, t.map((row, a) => row.map((b, c) => h('button', { type: 'button', class: `rg-b ${b ? 'on' : ''} ${a === last || c === last ? 'check' : ''}`, 'data-bit': `${a}-${c}`, 'aria-label': `Row ${a + 1}, column ${c + 1}: ${b}`, onclick: () => a === x.at[0] && c === x.at[1] ? next('Found. The next one.') : miss(G.odd(t[a]) ? `Row ${a + 1} is odd, that is right. But column ${c + 1} has an even number of ones.` : `Row ${a + 1} has an even number of ones. Look for the odd one.`) }, b))))); return; }
      if (l.kind === 'send') { const want = l.sent[r], bits = want.map((b, i) => G.CHECKS.includes(i + 1) ? 0 : b); let state = {}; const paint = () => fill(view, h('div', { class: 'stage dark mn-pic rg-pic' }, rings(bits, { state, can: p => G.CHECKS.includes(p), label: p => 'Check bit ' + p, tap: p => { bits[p - 1] ^= 1; state = {}; sfx('tap'); paint(); } })), h('div', { class: 'actions' }, btn('Send it', () => { const bad = G.failing(bits); if (!bad.length) return next('Right. One more message.'); state = odds(bits); paint(); miss(`${bad.length === 1 ? 'One circle holds' : bad.length + ' circles hold'} an odd number of ones.`); }, 'primary'))); paint(); return; }
      if (l.kind === 'find') { const got = G.flip(x.sent, x.at); fill(view, h('div', { class: 'stage dark mn-pic rg-pic' }, rings(got, { tap: p => { if (p === x.at) return next('Found. The next one.'); const bad = G.failing(got); miss(`Bit by bit: ${bad.length === 3 ? 'all three circles are odd' : bad.length === 2 ? 'two circles are odd' : 'only one circle is odd'}. Which place lies in exactly ${bad.length === 1 ? 'this one' : 'these'}?`); } }))); return; }
      if (l.kind === 'number') { const got = G.flip(x.sent, x.at); let see = 0; const paint = () => { const of = range(15).map(i => i + 1).filter(p => p & see), ones = of.filter(p => got[p - 1]).length; fill(view, h('div', { class: 'rg-bits n15', role: 'group', 'aria-label': 'Fifteen bits' }, got.map((b, i) => h('button', { type: 'button', class: `rg-b ${b ? 'on' : ''} ${G.CHECKS.includes(i + 1) ? 'check' : ''} ${see && of.includes(i + 1) ? 'seen' : see ? 'dim' : ''}`, 'data-bit': i + 1, 'aria-label': `Place ${i + 1}: ${b}`, onclick: () => i + 1 === x.at ? next('Found. The next one.') : miss(`Place ${i + 1} is only looked at by the checks ${G.CHECKS.filter(k => i + 1 & k).join(' and ')}. Do exactly these fail?`) }, h('small', {}, i + 1), b))), chips('Show what a check looks at', G.CHECKS.map(k => [k, `Check ${k}`]), k => k === see, k => { see = see === k ? 0 : k; paint(); }), h('p', { class: 'rg-term' }, see ? [`Check ${see} looks at ${of.join(', ')}: `, h('b', {}, `${ones} ones`)] : 'Tap a check to see its places.')); }; paint(); return; }
      const got = G.flip(x.sent, ...x.at), all = G.odd([...got, x.extra]), right = G.verdict(got, x.extra), total = got.reduce((a, b) => a + b, 0) + x.extra;
      fill(view, h('div', { class: 'stage dark mn-pic rg-pic' }, rings(got, { state: odds(got), can: () => false, extra: [s('g', { class: `rg-dot still ${x.extra ? 'on' : ''}` }, s('circle', { cx: 322, cy: 250, r: 22 }), text(322, 257, x.extra, 'rg-letter')), text(322, 286, 'over all', 'tick')] })), h('p', { class: 'rg-term' }, 'Ones in the whole message: ', h('b', {}, `${total}, ${all ? 'odd' : 'even'}`), `. Circles that do not fit: ${G.failing(got).length}`), h('div', { class: 'surerow', role: 'group', 'aria-label': 'What to do' }, [['fine', 'All is well'], ['repair', 'Repair one bit'], ['again', 'Ask for it again']].map(([k, t]) => h('button', { type: 'button', class: 'chip', 'data-pick': k, onclick: () => k === right ? next('Right. The next message.') : miss(right === 'fine' ? 'Every circle is even, and so is the whole. Nothing happened here.' : right === 'repair' ? 'The whole is odd, so one bit has flipped. The circles say which one.' : 'The whole is even, but circles are odd. So two bits have flipped, and the circles point at a wrong place.') }, t))));
    }
    box.append(step, view, out); draw();
  });
}
