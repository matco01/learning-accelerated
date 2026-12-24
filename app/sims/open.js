// Workbenches for the open challenges that are not about circuits. Each one is name(root, { c, v, judge, onchange, look }, box, save) and returns a cleanup function.
// c: the challenge, v: its numbers. The design lies in box.d and is a plain object or list. judge(design) is called by "Test it", onchange(design) after every change.
// look: a finished design that can only be looked at. The cleanup function has result(m), which hands the last measurement to the picture.
//   kit     choose and count parts. c.start(v), c.controls(v, d) and c.scene(g, v, d, m, t), which draws the design while it changes
//   gates   the board of the gate lab, with c.level(v)
//   blocks  a program made of blocks, with c.tools(v), c.max(v), c.rooms(v), c.shown and c.timeOf(v, room)
//   table   words as lists of numbers, with c.words(v)
import { h, fill, btn } from '../ui.js';
import { icon } from '../icons.js';
import { sfx } from '../fx.js';
import { screen, loop } from '../film.js';
import { gatelab } from './gatelab.js';
import { blocks as sizeOf } from '../core/games.js';
import { walk } from '../core/sweep.js';
import { editor, mazePicture } from './foundations.js';
import { note, say } from './kit.js';

const acts = (look, ...kids) => h('div', { class: 'boardacts', hidden: !!look }, kids);
// A picture that is drawn all the time, so that a change shows at once.
function stage(c, v, d, state) { const { cv, g } = screen('Picture of your design', 480, c.tall || 200), stop = loop(t => { g.clear(); c.scene(g, v, d(), state.m, t); }); return { el: h('div', { class: 'kitstage dark' }, cv), stop }; }

export function kit(root, { c, v, judge, onchange = () => {}, look }, box, save) {
  const d = look || (box.d ||= structuredClone(c.start(v))), state = { m: look ? c.measure(v, look) : null }, pic = stage(c, v, () => d, state), panel = h('div', { class: 'kit' });
  const set = (id, x) => { d[id] = x; c.tidy?.(v, d); state.m = null; sfx('step'); save(); draw(); onchange(d); };
  const rowOf = r => {
    const say = r.say || (x => typeof x === 'number' ? x.toLocaleString('en') : x), name = h('span', { class: 'kitname' }, h('b', {}, r.name), r.about ? h('small', {}, r.about) : null), i = r.values?.indexOf(d[r.id]);
    if (r.kind === 'many') return h('div', { class: 'kitrow kitwide' }, name, h('div', { class: 'kitpicks', role: 'group', 'aria-label': r.name }, r.values.map(([x, text]) => h('button', { type: 'button', class: 'choice', 'data-set': x, 'aria-pressed': String(!!d[x]), disabled: !!look, onclick: () => set(x, !d[x]) }, text))));
    if (r.kind === 'pick') return h('div', { class: 'kitrow kitwide' }, name, h('div', { class: 'kitpicks', role: 'group', 'aria-label': r.name }, r.values.map(x => h('button', { type: 'button', class: 'choice', 'data-set': r.id, 'data-v': String(x), 'aria-pressed': String(x === d[r.id]), disabled: !!look, onclick: () => set(r.id, x) }, say(x)))));
    const step = (k, sign, word) => h('button', { type: 'button', class: 'key', 'data-set': r.id, 'data-step': k, 'aria-label': `${r.name}: ${word}`, disabled: !!look || !r.values[i + k] && r.values[i + k] !== 0, onclick: () => { const f = `[data-set="${r.id}"][data-step="${k}"]`; set(r.id, r.values[i + k]); (panel.querySelector(f + ':not(:disabled)') || panel.querySelector(`[data-set="${r.id}"]:not(:disabled)`))?.focus({ preventScroll: true }); } }, sign);
    return h('div', { class: 'kitrow' }, name, h('div', { class: 'kitstep' }, step(-1, '−', 'less'), h('b', { 'aria-live': 'polite', 'data-now': r.id }, say(d[r.id])), step(1, '+', 'more')));
  };
  const draw = () => fill(panel, c.controls(v, d).map(q => h('section', { class: 'kitgroup' }, h('h3', {}, q.name), q.about ? h('p', { class: 'soft' }, q.about) : null, q.rows.map(rowOf))));
  root.append(h('div', { class: 'sim' }, pic.el, panel, acts(look, btn('Test it', () => judge(d), 'primary'), btn('Start again', () => { for (const k of Object.keys(d)) delete d[k]; Object.assign(d, structuredClone(c.start(v))); state.m = null; save(); draw(); onchange(d); }, 'quiet'))));
  draw(); onchange(d); const stop = () => pic.stop(); stop.result = m => { state.m = m; }; return stop;
}

// The gate lab with one task of our own. The circuit is { gates: [{ id, type, x, y }], wires: { pin: source }, n }. c.view shows what the inputs mean: { w, h, draw(g, v, inputs, outputs), picks(v): [[label, inputs]] }.
export function gates(root, { c, v, judge, onchange = () => {}, look }, box, save) {
  const d = look || (box.d ||= { gates: [], wires: {}, n: 0 }), sim = h('div', { class: 'sim' }), { cv, g } = screen('What the inputs mean, and what your circuit says', c.view.w, c.view.h), keys = c.view.picks(v).map(([text, ins]) => h('button', { type: 'button', class: 'key', 'data-ins': ins.join(''), onclick: () => { sfx('tap'); view.set([...ins]); } }, text));
  const view = { el: h('div', { class: 'gateview' }, h('div', { class: 'dark' }, cv), h('div', { class: 'gatekeys', role: 'group', 'aria-label': 'Set the inputs' }, keys)), show(ins, out) { const paint = () => { g.clear(); c.view.draw(g, v, ins, out); }; paint(); if (!cv.isConnected) requestAnimationFrame(paint); keys.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ins === ins.join('')))); } };
  root.append(sim); const lab = gatelab(sim, { save, lab: { solved: {}, circuits: { open: d } }, bench: { level: { ...c.level(v), id: 'open' }, judge, onchange, look: !!look, view } }); onchange(d);
  const stop = () => {}; stop.result = m => lab.result(m); return stop;
}

// A program for a robot that cleans. The rooms on the screen are only some of those it is tested in.
export function blocks(root, { c, v, judge, onchange = () => {}, look }, box, save) {
  const d = look || (box.d ||= []), rooms = c.rooms(v), seen = rooms.slice(0, c.shown), msg = note(''), pics = seen.map(r => mazePicture(r)), names = seen.map(() => h('b', {}, '0%')); let timer = null, on = false;
  const mark = at => ed.el.querySelectorAll('.block').forEach(b => b.classList.toggle('now', at?.join('.') === b.dataset.at)), halt = () => { clearTimeout(timer); on = false; mark(null); run.textContent = 'Watch it'; }, home = () => pics.forEach((p, i) => { p.reset(); names[i].textContent = '0%'; });
  // All rooms at the same time, so that a weakness in one of them is easy to see.
  const watch = () => { if (on) { halt(); return home(); } if (!d.length) { sfx('bad'); return say(msg, 'Your program is still empty.', 'bad'); } halt(); home(); on = true; run.textContent = 'Stop'; say(msg, ''); stage.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); const all = seen.map((r, i) => walk(r, d, c.timeOf(v, r), i + 1)), most = Math.max(...all.map(a => a.steps.length)); let k = 0; const tick = () => { all.forEach((a, i) => { const s = a.steps[Math.min(k, a.steps.length - 1)]; if (k < a.steps.length) { pics[i].put(s); names[i].textContent = Math.round(s.clean / seen[i].free * 100) + '%'; } }); mark(all[0].steps[k]?.at); if (++k < most) timer = setTimeout(tick, k > 30 ? 45 : 130); else { halt(); say(msg, `In the rooms you can see: ${all.map(a => Math.round(a.share * 100) + '%').join(', ')}. The test uses ${rooms.length - seen.length} more that you cannot see.`); } }; tick(); };
  const run = btn('Watch it', watch), ed = editor(d, { tools: c.tools(v), max: () => c.max(v), look: !!look, message: (t, cls) => say(msg, t, cls), changed: () => { halt(); home(); save(); onchange(d); } });
  const stage = h('div', { class: 'cleanrooms dark' }, pics.map((p, i) => h('div', { class: 'cleanroom' }, p.svg, h('p', {}, names[i], ' clean'))));
  root.append(h('div', { class: 'sim' }, stage, h('div', { class: 'simrow watchrow' }, run, msg), h('div', { class: 'coding cleancode' }, ed.head, ed.el, look ? null : ed.tools), acts(look, btn('Test it', () => { halt(); judge(d); }, 'primary'), btn('Clear', () => { d.length = 0; ed.restart(); }, 'quiet'))));
  onchange(d); return Object.assign(() => halt(), { result() {} });
}

// Words as lists of numbers. A tap on a number makes it one larger, and after the largest comes the smallest.
export function table(root, { c, v, judge, onchange = () => {}, look }, box, save) {
  const d = look || (box.d ||= structuredClone(c.start(v))), w = c.words(v), state = { m: look ? c.measure(v, look) : null }, pic = stage(c, v, () => d, state), grid = h('div', { class: 'numbers' }), list = h('ul', { class: 'saidlist' }), TOP = c.largest;
  const changed = () => { state.m = null; save(); draw(); onchange(d); };
  const cell = (row, k, word) => h('button', { type: 'button', class: `numcell ${row[k] > 0 ? 'plus' : row[k] < 0 ? 'minus' : ''}`, 'data-cell': `${word}.${k}`, disabled: !!look, 'aria-label': `${word}, place ${k + 1}: ${row[k]}`, onclick: () => { row[k] = row[k] >= TOP ? -TOP : row[k] + 1; sfx('step'); changed(); grid.querySelector(`[data-cell="${word}.${k}"]`)?.focus({ preventScroll: true }); } }, String(row[k]).replace('-', '−'));
  const half = (title, about, words, rows) => h('section', {}, h('h3', {}, title), h('p', { class: 'soft' }, about), words.map((x, i) => h('div', { class: 'numrow' }, h('b', {}, x), h('span', { class: 'numcells' }, rows[i].map((_, k) => cell(rows[i], k, x))))));
  const places = n => { for (const r of [...d.keys, ...d.asks]) { while (r.length < n) r.push(0); r.length = n; } sfx('tap'); changed(); };
  const draw = () => {
    const n = d.keys[0].length; fill(grid, half('Things', 'What each one offers', w.things, d.keys), half('Words after "it was"', 'What each one looks for', w.asks, d.asks));
    fill(size, h('span', {}, `${n} ${n === 1 ? 'place' : 'places'} for each word`), look ? null : btn('One place more', () => places(n + 1), 'small', { disabled: n >= 4 }), look ? null : btn('One place less', () => places(n - 1), 'small quiet', { disabled: n <= 1 }));
    fill(list, c.sentences(v).filter(s => s.shown).map((s, i) => { const x = state.m?.rows[i]; return h('li', { class: x ? x.ok ? 'yes' : 'no' : '' }, h('span', {}, s.text), h('em', {}, x ? `${w.things[s.a]} ${Math.round(x.p * 100)}%, ${w.things[s.b]} ${Math.round(100 - x.p * 100)}%` : s.want === 0 ? 'could be both' : `it = ${w.things[s.want > 0 ? s.a : s.b]}`)); }));
  };
  const size = h('div', { class: 'simrow' });
  root.append(h('div', { class: 'sim' }, pic.el, h('h3', {}, 'What it should understand'), list, size, grid, acts(look, btn('Test it', () => judge(d), 'primary'), btn('All to 0', () => { for (const r of [...d.keys, ...d.asks]) r.fill(0); changed(); }, 'quiet'))));
  draw(); onchange(d); return Object.assign(() => pic.stop(), { result(m) { state.m = m; draw(); } });
}
export const benches = { kit, gates, blocks, table }, programSize = sizeOf;
