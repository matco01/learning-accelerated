// Shows a program line by line: the code, the boxes with their values, what is on the screen, the board of lamps, and one sentence about each step.
import { h, fill, inline } from './ui.js';
import { icon } from './icons.js';
import { sfx } from './fx.js';
import { walk, show } from './core/steps.js';
const WORDS = /('[^']*'|"[^"]*"|\/\/.*$|\b(?:let|const|if|else|while|for|of|function|return|break)\b)/;
export const paint = line => line.split(WORDS).filter(Boolean).map(p => /^['"]/.test(p) ? h('q', {}, p) : p.startsWith('//') ? h('em', {}, p) : WORDS.test(p) ? h('b', {}, p) : p);
export const codeLines = code => code.split('\n').map((t, i) => h('div', { class: 'cw-line' }, h('i', { 'aria-hidden': 'true' }, i + 1), h('span', {}, paint(t))));
// A board of lamps. on and want are sets of "column,row". pick(cell) makes the lamps buttons.
export function lamps([w, hh], { on = new Set(), want = null, pick = null, mini = false, label = 'Board' } = {}) {
  const cell = (x, y) => { const k = `${x},${y}`, cls = `${on.has(k) ? 'on ' : ''}${want?.has(k) ? 'want' : ''}`; return pick ? h('button', { type: 'button', class: cls, 'data-cell': k, 'aria-label': `Column ${x}, row ${y}`, 'aria-pressed': String(on.has(k)), onclick: () => pick(k) }) : h('i', { class: cls }); };
  const cols = Array.from({ length: w }, (_, x) => x), rows = Array.from({ length: hh }, (_, y) => y);
  return h('div', { class: 'cw-board' + (mini ? ' cw-mini' : ''), style: `--n:${w}`, role: pick ? 'group' : 'img', 'aria-label': pick ? label : `${label}: ${on.size} lamps are on` }, mini ? null : [h('span'), cols.map(x => h('span', {}, x))], rows.map(y => [mini ? null : h('span', {}, y), cols.map(x => cell(x, y))]));
}
const value = (v, ids, name) => {
  if (v?.list || v?.obj) { const first = ids.get(v.id); if (first && first !== name) return h('span', { class: 'cw-same' }, `the same as ${first}`); ids.set(v.id, name); }
  if (v?.list) return h('span', { class: 'cw-list' }, v.list.length ? v.list.map((x, i) => h('span', {}, x?.obj || x?.list ? value(x, new Map(), '') : h('b', {}, show(x)), h('i', {}, i))) : h('em', {}, 'empty'));
  if (v?.obj) return h('span', { class: 'cw-obj' }, v.obj.map(([k, x]) => h('span', {}, h('i', {}, k), h('b', {}, x?.obj || x?.list ? '…' : show(x)))));
  return h('b', { class: 'cw-value' }, v === undefined ? '' : show(v));
};
// size: [columns, rows] of the board, if the program uses one. want: the lamps that should be on. onend is called when the last line was shown.
export function runner(code, { size = null, want = null, onend = () => {}, hint = 'Tap "Next line" and watch what each line does.' } = {}) {
  const w = walk(code, { size }), n = w.steps.length, last = n - 1 + (w.error ? 1 : 0); let at = -1, timer = 0, over = false;
  const rows = codeLines(code), note = h('p', { class: 'cw-note', role: 'status' }), boxes = h('div', { class: 'cw-boxes', hidden: !w.steps.some(s => s.frames.some(f => f.vars.length)) }), screen = h('div', { class: 'cw-out', hidden: !w.out.length, style: `min-height:${Math.min(w.out.length, 8) * 1.55 + 1}em` }), board = h('div', { hidden: !size });
  const halt = () => { clearInterval(timer); timer = 0; run.replaceChildren(icon('playing'), 'Run'); };
  const draw = () => {
    const s = w.steps[Math.min(at, n - 1)], broken = w.error && at === last, line = broken ? w.error.line : s?.line, old = w.steps[at - 1]; rows.forEach((r, i) => { r.classList.toggle('now', i + 1 === line); r.classList.toggle('bad', !!broken && i + 1 === line); }); rows[line - 1]?.scrollIntoView?.({ block: 'nearest' });
    note.className = 'cw-note' + (broken ? ' bad' : ''); fill(note, at < 0 ? hint : inline(broken ? w.error.text : s.note)); back.disabled = at < 0; next.disabled = run.disabled = at >= last;
    const frames = at < 0 ? [] : s.frames; fill(boxes, frames.map((f, k) => { const ids = new Map(); return h('div', { class: 'cw-frame' + (f.name ? ' in' : '') }, f.name ? h('span', { class: 'cw-in' }, `inside ${f.name}`) : null, f.vars.map(([name, v]) => { const was = old?.frames[k]?.vars.find(x => x[0] === name); return h('div', { class: 'cw-box' + (!broken && (!was || JSON.stringify(was[1]) !== JSON.stringify(v)) ? ' new' : '') }, value(v, ids, name), h('span', { class: 'cw-name' }, name)); })); }));
    fill(screen, w.out.slice(0, at < 0 ? 0 : s.out).map(t => h('div', {}, t || ' '))); if (size) fill(board, lamps(size, { want, on: new Set(w.lights.slice(0, at < 0 ? 0 : s.lights).map(([x, y]) => `${x},${y}`)) }));
    if (at >= last) { halt(); if (!over) { over = true; onend(w); } }
  };
  const go = d => { at = Math.max(-1, Math.min(last, at + d)); draw(); };
  const back = h('button', { type: 'button', class: 'chip', onclick: () => { halt(); go(-1); } }, 'Back'), next = h('button', { type: 'button', class: 'chip cw-next', onclick: () => { halt(); sfx('step'); go(1); } }, 'Next line'), run = h('button', { type: 'button', class: 'chip cw-run', onclick: () => play() });
  function play() { if (timer) return halt(); if (at >= last) at = -1; const pace = Math.max(60, Math.min(700, 9000 / (last + 1))); run.replaceChildren(icon('pause'), 'Stop'); timer = setInterval(() => go(1), pace); go(1); }
  halt(); draw(); return { el: h('div', { class: 'cw' }, h('div', { class: 'cw-left' }, h('div', { class: 'cw-code' }, rows), h('div', { class: 'cw-acts' }, back, next, run)), h('div', { class: 'cw-side' }, note, board, boxes, screen)), w, play, end: () => { halt(); at = last; draw(); }, stop: () => clearInterval(timer) };
}
