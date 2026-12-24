// Games of the four lessons that lay the ground: atoms, bits, programs and patterns.
import { h, s, fill, btn, slider, shuffle, calm } from '../ui.js';
import { icon } from '../icons.js';
import { sfx } from '../fx.js';
import { screen, loop, small } from '../film.js';
import { bohr, shellsOf } from '../draw.js';
import { ELEMENTS, ATOM_LEVELS, isStable, ROBOT_LEVELS, readMap, blocks, runRobot, fitData, fitPoly, missOf } from '../core/games.js';
import { levels, note, say, stepper, grab } from './kit.js';

export const atomlab = (root, ctx) => levels(root, ctx, ATOM_LEVELS, (box, L, win) => {
  let [p, n, e] = L.start, miss = 0, fly = []; const tall = small(), { cv, g } = tall ? screen('Your atom', 520, 520) : screen('Your atom', 800, 360), msg = note('Add and remove particles, then check your atom.');
  const charge = () => p - e, sign = c => c === 0 ? 'neutral' : `charge ${c > 0 ? '+' : '−'}${Math.abs(c)}`;
  const stop = loop((t, dt) => {
    g.clear(); const el = ELEMENTS[p], ok = isStable(p, n), x = tall ? 260 : 250, y = tall ? 202 : 180, from = tall ? [260, 520] : [560, 330], shake = p && !ok ? Math.sin(t * 40) * 2.2 : 0;
    if (p + n + e) bohr(g, x + shake, y, { p, n, e }, t, { size: p + n > 24 ? 7.5 : 9 }); else g.text(x, y, 'Empty. Add a proton.', { fill: 'soft', size: tall ? 26 : 18 });
    fly = fly.filter(f => (f.t += dt * 3.2) < 1); for (const f of fly) { const k = f.t * f.t; g.dot(from[0] + (x - from[0]) * k, from[1] + (y - from[1]) * k - Math.sin(f.t * 3) * 40, 8, f.c); }
    const sh = shellsOf(e), last = sh.findLastIndex(k => k > 0), room = last ? 8 : 2, seats = (sx, sy, step) => { for (let i = 0; i < room; i++) g.dot(sx + (i - (room - 1) / 2) * step, sy, 7, i < sh[last] ? 'sig' : null, 1, i < sh[last] ? null : 'line'); };
    if (tall) {
      if (last >= 0) { g.text(18, 24, `Outer shell: ${sh[last]} of ${room}`, { size: 23, align: 'left' }); seats(410, 24, 24); }
      g.box(16, 358, 488, 146, { line: 'line', r: 14 }); g.text(84, 432, el ? el[1] : '–', { size: 74, bold: true, fill: ok ? 'sig' : 'ink' }); g.text(160, 392, el ? el[0] : 'Nothing yet', { size: 31, align: 'left', bold: true });
      g.text(160, 432, p + e ? [p ? `mass ${p + n}` : '', sign(charge())].filter(Boolean).join(', ') : '', { size: 25, align: 'left', fill: charge() ? 'hot' : 'soft' }); if (p) g.text(160, 470, ok ? 'stable nucleus' : 'unstable nucleus', { size: 25, align: 'left', fill: ok ? 'sig' : 'hot' });
      return;
    }
    g.box(490, 40, 270, 130, { line: 'line', r: 12 }); g.text(560, 106, el ? el[1] : '–', { size: 64, bold: true, fill: ok ? 'sig' : 'ink' }); g.text(620, 86, el ? el[0] : 'Nothing yet', { size: 20, align: 'left', bold: true }); g.text(620, 116, p ? `mass ${p + n}` : '', { size: 16, align: 'left', fill: 'soft' }); g.text(620, 140, p + e ? sign(charge()) : '', { size: 16, align: 'left', fill: charge() ? 'hot' : 'soft' });
    if (p) g.text(625, 205, ok ? 'The nucleus is stable' : 'The nucleus is unstable', { size: 18, fill: ok ? 'sig' : 'hot' });
    if (last >= 0) { g.text(625, 245, `Outer shell: ${sh[last]} of ${room}`, { size: 18 }); seats(625, 280, 26); }
  });
  const add = c => (v, up) => { if (up) fly.push({ t: 0, c }); msg.textContent = ''; };
  box.append(cv, h('div', { class: 'steppers' }, stepper('proton', 'p', p, 18, (v, up) => { p = v; add('hot')(v, up); }), stepper('neutron', 'n', n, 22, (v, up) => { n = v; add('soft')(v, up); }), stepper('electron', 'e', e, 18, (v, up) => { e = v; add('sig')(v, up); })),
    h('div', { class: 'simrow' }, btn('Check my atom', () => { const a = { p, n, e }; if (L.ok(a)) { say(msg, 'That is it.', 'good'); win(L.win, miss < 2, 'Try to get it with at most one wrong check.'); } else { miss++; sfx('bad'); say(msg, L.fix(a), 'bad'); } }, 'primary')), msg);
  return stop;
});

const BITS = [
  { name: 'Five', goal: 'Each switch is worth twice as much as the one to its right. Make 5.', n: 4, target: 5, win: '4 + 1. There is only one way to make each number, so nobody can misread it.' },
  { name: 'Thirteen', goal: 'Now make 13.', n: 4, target: 13, win: '8 + 4 + 1. In switches that is 1101.' },
  { name: 'A whole byte', goal: 'Eight switches are one byte. Make 200.', n: 8, target: 200, win: '128 + 64 + 8. A quick way: always take the largest value that still fits.' },
  { name: 'A letter', goal: 'A computer sent this byte. It is a letter: 65 means A, 66 means B, and so on. Which one?', n: 8, letter: 75, o: ['I', 'K', 'M', 'S'], win: '64 + 8 + 2 + 1 = 75, the 11th letter. The switches never knew it was a letter. That was our agreement.' },
  { name: 'Speed run', goal: 'Five numbers in under a minute. The clock starts with your first switch.', n: 6, speed: true },
];
function bank(n, change, fixed) {
  let v = fixed ?? 0; const row = h('div', { class: 'bank', style: `--n:${n}` }), sum = h('output', { class: 'banksum' });
  const show = () => { const on = []; [...row.children].forEach((b, k) => { const bit = 1 << (n - 1 - k), is = !!(v & bit); b.setAttribute('aria-checked', String(is)); b.querySelector('b').textContent = is ? 1 : 0; if (is) on.push(bit); }); sum.textContent = fixed !== undefined ? [...row.children].map(b => b.querySelector('b').textContent).join('') : v ? `${on.length > 1 ? on.join(' + ') + ' = ' : ''}${v}` : '0'; };
  for (let k = n - 1; k >= 0; k--) row.append(h('button', { type: 'button', role: 'switch', class: 'toggle', disabled: fixed !== undefined, 'aria-label': `Switch worth ${1 << k}`, onclick: () => { v ^= 1 << k; sfx('step'); show(); change(v); } }, h('i', { class: 'lamp' }), h('span', {}, 1 << k), h('b', {}, 0)));
  show(); return { el: h('div', { class: 'bankwrap dark' }, row, sum), clear() { v = 0; show(); } };
}
export const bitflip = (root, ctx) => levels(root, ctx, BITS, (box, L, win) => {
  if (L.letter) { let miss = 0; const msg = note('Add up the values of the switches that are on.'); box.append(bank(L.n, () => {}, L.letter).el, h('div', { class: 'surerow big' }, L.o.map(o => h('button', { type: 'button', class: 'chip', onclick: e => { if (o === String.fromCharCode(L.letter)) win(L.win, miss === 0, 'Try to read it without a miss.'); else { miss++; sfx('bad'); e.currentTarget.disabled = true; say(msg, `${o} would be ${o.charCodeAt(0)}. Add up the lit switches again.`, 'bad'); } } }, o))), msg); return; }
  if (!L.speed) { let over = false; const b = bank(L.n, v => { if (!over && v === L.target) { over = true; win(L.win); } }); box.append(h('p', { class: 'targetnum' }, 'Make ', h('b', {}, L.target)), b.el); return; }
  const make = () => { const out = []; while (out.length < 5) { const x = 5 + Math.floor(Math.random() * 58); if (!out.includes(x) && (x & (x - 1))) out.push(x); } return out; };
  let list = make(), k = 0, t = 0, on = false; const target = h('b', {}, list[0]), clock = h('span', { class: 'clock' }, '0.0 s'), dots = h('span', { class: 'runpips' }), msg = note('');
  const pips = () => fill(dots, list.map((_, i) => h('i', { class: i < k ? 'on' : '' }))), reset = m => { list = make(); k = t = 0; on = false; target.textContent = list[0]; b.clear(); pips(); say(msg, m, 'bad'); };
  const b = bank(L.n, v => { if (k >= 5) return; on = true; if (v !== list[k]) return; k++; pips(); if (k < 5) { sfx('good'); target.textContent = list[k]; b.clear(); } else { on = false; win(`Five numbers in ${t.toFixed(1)} seconds. You now read binary, which most people who use computers every day never learn.`, t <= 35, 'Can you do it in under 35 seconds?'); } });
  pips(); box.append(h('p', { class: 'targetnum' }, 'Make ', target, dots, clock), b.el, msg);
  return loop((_, dt) => { if (!on) return; t += dt; clock.textContent = t.toFixed(1) + ' s'; if (t > 60) { sfx('bad'); reset('Time is up. Start with the largest value that fits, then the next.'); } });
});

const BLOCK = { f: ['Step', 'up'], l: ['Turn left', 'turnl'], r: ['Turn right', 'turnr'], rep: ['Repeat until the light', 'replay'], if: ['If a wall is ahead', 'guess'], cl: ['If ahead is clean already', 'check'], co: ['Half of the times', 'shuffle'] };
const robotBody = () => s('g', { class: 'bot' }, s('g', { class: 'turn' }, s('rect', { x: -17, y: -19, width: 34, height: 6, rx: 3, class: 'wheel' }), s('rect', { x: -17, y: 13, width: 34, height: 6, rx: 3, class: 'wheel' }), s('rect', { x: -19, y: -15, width: 38, height: 30, rx: 9, class: 'botbody' }), s('path', { d: 'M20-6 28 0 20 6z', class: 'nose' }), s('circle', { cx: 8, cy: -6, r: 3.6, class: 'eye' }), s('circle', { cx: 8, cy: 6, r: 3.6, class: 'eye' })));
function mazeView(text) {
  const m = readMap(text), C = 56, W = m.w * C, H = m.h * C, cells = []; let ang = m.d * 90;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) cells.push(m.wall(x, y) ? [s('rect', { x: x * C + 2, y: y * C + 2, width: C - 4, height: C - 4, rx: 8, class: 'mwall' }), s('rect', { x: x * C + 2, y: y * C + 2, width: C - 4, height: 7, rx: 3.5, class: 'mtop' })] : s('rect', { x: x * C + 1, y: y * C + 1, width: C - 2, height: C - 2, rx: 4, class: 'mfloor' }));
  const bot = robotBody();
  const [gx, gy] = m.goal, svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'maze', style: `max-width:${Math.min(W * 1.25, 620)}px`, role: 'img', 'aria-label': 'Maze with a robot and a light' }, cells, s('circle', { cx: (gx + 0.5) * C, cy: (gy + 0.5) * C, r: 25, class: 'halo' }), s('circle', { cx: (gx + 0.5) * C, cy: (gy + 0.5) * C, r: 11, class: 'bulb' }), bot);
  const put = (st, fast) => { const want = st.d * 90; let diff = ((want - ang) % 360 + 540) % 360 - 180; ang += diff; const d = calm() ? '0s' : fast ? '.09s' : '.2s'; bot.style.transition = bot.firstChild.style.transition = `transform ${d}`; bot.style.transform = `translate(${(st.x + 0.5) * C}px,${(st.y + 0.5) * C}px)`; bot.firstChild.style.transform = `rotate(${ang}deg)`; bot.classList.toggle('crash', !!st.crash); };
  put(m, true); return { m, svg, put };
}
// A room to clean, with the places that are done. put(step) moves the robot, reset() starts again.
export function mazePicture(R) {
  const C = 56, W = R.w * C, H = R.h * C, floor = new Map(), cells = []; let ang = 0;
  for (let y = 0; y < R.h; y++) for (let x = 0; x < R.w; x++) { if (R.wall(x, y)) cells.push(s('rect', { x: x * C + 2, y: y * C + 2, width: C - 4, height: C - 4, rx: 8, class: 'mwall' }), s('rect', { x: x * C + 2, y: y * C + 2, width: C - 4, height: 7, rx: 3.5, class: 'mtop' })); else { const f = s('rect', { x: x * C + 1, y: y * C + 1, width: C - 2, height: C - 2, rx: 4, class: 'mfloor' }); floor.set(`${x},${y}`, f); cells.push(f); } }
  const bot = robotBody(), svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'maze', role: 'img', 'aria-label': 'A room with furniture and a cleaning robot' }, cells, bot);
  const put = (st, fast) => { let diff = ((st.d * 90 - ang) % 360 + 540) % 360 - 180; ang += diff; bot.style.transition = bot.firstChild.style.transition = `transform ${fast || calm() ? '0s' : '.05s'}`; bot.style.transform = `translate(${(st.x + 0.5) * C}px,${(st.y + 0.5) * C}px)`; bot.firstChild.style.transform = `rotate(${ang}deg)`; floor.get(`${st.x},${st.y}`)?.classList.add('swept'); };
  const reset = () => { floor.forEach(f => f.classList.remove('swept')); put({ x: 0, y: 0, d: 0 }, true); }; reset(); return { svg, put, reset };
}
// The editor for a program made of blocks: el is the program, tools the blocks to add, head how many there are. max() is how many fit.
export function editor(prog, { tools, max, look = false, message = () => {}, changed = () => {} }) {
  let cur = prog; const el = h('div', { class: 'program', role: 'group', 'aria-label': 'Your program' }), count = h('span', { class: 'blockcount' }), head = h('div', { class: 'codehead' }, h('h4', {}, 'Your program'), count);
  const add = t => { if (blocks(prog) >= max()) { sfx('bad'); return message(`There is only room for ${max()} blocks. Remove one, or find something that repeats.`, 'bad'); } const b = { t }; if (!/^[flr]$/.test(t)) b.b = []; cur.push(b); if (b.b) cur = b.b; sfx('step'); message(b.b ? 'New blocks now go inside this one. Tap below it to continue outside.' : ''); draw(); changed(); };
  const has = (list, x) => list === x || list.some(b => b.b && has(b.b, x));
  const view = (list, path) => list.map((b, k) => { const at = [...path, k], [name, ic] = BLOCK[b.t], del = look ? null : h('button', { type: 'button', class: 'del', 'aria-label': `Remove ${name}`, onclick: e => { e.stopPropagation(); list.splice(k, 1); if (!has(prog, cur)) cur = prog; sfx('flip'); draw(); changed(); } }, icon('close')); return h('div', { class: `block b-${b.t}`, 'data-at': at.join('.') }, h('div', { class: 'blockhead' }, icon(ic), h('span', {}, name), del), b.b ? inner(b.b, at, name) : null); });
  const inner = (list, path, name) => h('div', { class: `slot ${cur === list && !look ? 'active' : ''}`, onclick: e => { e.stopPropagation(); if (cur !== list && !look) { cur = list; draw(); } } }, view(list, path), look ? null : h('button', { type: 'button', class: 'addhere', 'aria-pressed': String(cur === list), onclick: e => { e.stopPropagation(); cur = list; draw(); } }, cur === list ? 'Next block goes here' : name ? 'Add inside' : 'Add at the end'));
  const draw = () => { fill(el, inner(prog, [], '')); count.textContent = `${blocks(prog)} of ${max()} blocks`; }, restart = () => { cur = prog; draw(); changed(); };
  const box = h('div', {}, h('h4', {}, 'Blocks'), h('div', { class: 'palette' }, tools.map(t => h('button', { type: 'button', class: `block add b-${t}`, 'data-add': t, onclick: () => add(t) }, h('span', { class: 'blockhead' }, icon(BLOCK[t][1]), h('span', {}, BLOCK[t][0]))))));
  draw(); return { el, head, tools: box, restart, draw };
}
export const robot = (root, ctx) => levels(root, ctx, ROBOT_LEVELS, (box, L, win, i) => {
  const all = (ctx.data.prog ||= {}), prog = (all[i] ||= []); let timer = null, running = false; const mazes = L.maps.map(mazeView), msg = note('Tap a block to add it to your program.');
  const home = () => mazes.forEach(z => z.put(z.m)), ed = editor(prog, { tools: L.tools, max: () => L.max, message: (t, cls) => say(msg, t, cls), changed: () => { halt(); home(); ctx.save(); } });
  const mark = at => ed.el.querySelectorAll('.block').forEach(b => b.classList.toggle('now', at?.join('.') === b.dataset.at)), halt = () => { clearTimeout(timer); running = false; mark(null); run.textContent = 'Run'; };
  const END = { crash: 'Bump. There is a wall in front of the robot at the marked block.', loop: 'It goes on forever and never reaches the light. Something inside the repeat has to move it.', short: 'The program is over, but the robot has not arrived.' };
  const go = () => {
    if (running) { halt(); return home(); } if (!prog.length) { sfx('bad'); return say(msg, 'Your program is still empty.', 'bad'); } halt(); running = true; run.textContent = 'Stop'; say(msg, ''); home(); let z = 0;
    const maze = () => { const r = runRobot(mazes[z].m, prog), steps = r.end === 'loop' ? r.steps.slice(0, 26) : r.steps; let k = 0; const tick = () => { const st = steps[k++]; if (!st) { if (r.won) { if (++z < mazes.length) { say(msg, 'It works in the first maze. Now the same program in the second.'); timer = setTimeout(maze, 600); return; } halt(); say(msg, ''); const n = blocks(prog); win(L.win, n <= L.best, `It works with ${n} blocks. ${L.best} are enough.`); return; } const last = steps.at(-1).at; halt(); mark(last); sfx('bad'); say(msg, END[r.end] + (mazes.length > 1 && z ? ' It worked in the first maze, but not in this one.' : ''), 'bad'); return; } mazes[z].put(st, k > 14); mark(st.at); if (k > 1) sfx('step'); timer = setTimeout(tick, k > 14 ? 110 : 250); }; tick(); }; maze();
  };
  const run = btn('Run', go, 'primary');
  box.append(h('div', { class: 'robotlab' }, h('div', { class: 'mazes dark' }, mazes.map(z => z.svg)), h('div', { class: 'coding' }, ed.head, ed.el, ed.tools, h('div', { class: 'simrow' }, run, btn('Clear', () => { prog.length = 0; ed.restart(); }, 'quiet')), msg))); return halt;
});

const FITS = [
  { name: 'Find the line', goal: 'Drag the two ends until the line fits the points as well as possible.', win: 'You just did what training does: change the rule a little, look at the error, repeat.' },
  { name: 'The odd one out', goal: 'One measurement is broken and pulls every line towards it. Tap it to throw it out, then fit the rest.', win: 'With the broken point in, even the best line misses by 34. Without it, by 2. Bad data beats a good method.' },
  { name: 'How much bend?', goal: 'A rule that bends more fits the known points better. Which bend will do best on new points?', win: 'One bend follows the pattern. Nine bends follow every accident as well, and that is called overfitting. Only new examples can show the difference.' },
];
export const linefit = (root, ctx) => levels(root, ctx, FITS, (box, L, win, level) => {
  const W = 800, H = 400, big = small(), X = x => 400 + x * 350, Y = y => 360 - y * 300, { train, test } = fitData(level), svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'plotsvg dark', role: 'group', 'aria-label': 'Points and your line' }), msg = note(''), grid = () => [0, 0.25, 0.5, 0.75, 1].map(v => s('line', { x1: 30, x2: 770, y1: Y(v), y2: Y(v), class: 'gridline' }));
  if (level < 2) {
    const start = level ? [0.35, 0.8] : [0.8, 0.35], end = [...start]; let out = null, drag = null, wrongTap = 0, live = () => train.filter((_, i) => i !== out), best = () => missOf(live(), fitPoly(live(), 1)), f = x => end[0] + (end[1] - end[0]) * (x + 1) / 2, won = false; const bar = h('div', { class: 'missbar' }, h('i'), h('b')), num = h('b'), sl = ['Left end', 'Right end'].map((n, i) => slider(n, { min: 0, max: 1.1, step: 0.01, value: start[i], show: v => v.toFixed(2), onchange: v => { end[i] = v; draw(); check(); } }));
    const draw = () => {
      const m = missOf(live(), f), goalMiss = level ? 2.9 : 4.3; num.textContent = m.toFixed(1); bar.children[0].style.width = Math.min(100, Math.sqrt(m) / Math.sqrt(120) * 100) + '%'; bar.children[1].style.left = Math.sqrt(goalMiss) / Math.sqrt(120) * 100 + '%'; bar.classList.toggle('ok', m <= goalMiss);
      svg.replaceChildren(...[grid(), train.map(([x, y], i) => i === out ? null : s('line', { x1: X(x), x2: X(x), y1: Y(y), y2: Y(f(x)), class: 'missline' })), s('line', { x1: X(-1), y1: Y(end[0]), x2: X(1), y2: Y(end[1]), class: 'fitline' }), big ? end.map((v, i) => s('circle', { cx: X(i ? 1 : -1), cy: Y(v), r: 62, class: 'grip', 'data-end': i })) : null, train.map(([x, y], i) => s('circle', { cx: X(x), cy: Y(y), r: big ? 13 : 9, class: `pt ${i === out ? 'gone' : ''}`, 'data-pt': i, ...(level ? { tabindex: 0, role: 'button', 'aria-label': `Point ${i + 1}`, onclick: () => toss(i), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toss(i); } } } : {}) })), end.map((v, i) => s('circle', { cx: X(i ? 1 : -1), cy: Y(v), r: big ? 26 : 15, class: 'handle', 'data-end': i }))].flat(3).filter(Boolean));
    };
    const toss = i => { if (won || out !== null) return; if (i === 10) { out = i; sfx('flip'); say(msg, 'Out it goes. Now fit the line to the rest.', 'good'); draw(); check(); } else { wrongTap++; sfx('bad'); say(msg, 'That one agrees with its neighbours. Look for one that does not.', 'bad'); } };
    if (level && big) svg.addEventListener('click', e => { if (e.target.closest('[data-pt],[data-end]')) return; const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height, near = train.map((p, i) => [Math.hypot(X(p[0]) - x, Y(p[1]) - y), i]).sort((a, b) => a[0] - b[0])[0]; if (near[0] < 80) toss(near[1]); });
    const check = () => { if (won || drag !== null || level && out === null) return; const m = missOf(live(), f); if (m <= (level ? 2.9 : 4.3)) { won = true; win(`${L.win} Your miss is ${m.toFixed(1)}, the best possible is ${best().toFixed(1)}.`, !wrongTap); } };
    grab(svg, '[data-end]'); svg.addEventListener('pointercancel', () => { drag = null; }); svg.addEventListener('pointerdown', e => { const k = e.target.dataset?.end; if (k === undefined) return; drag = +k; svg.setPointerCapture(e.pointerId); e.preventDefault(); }); svg.addEventListener('pointermove', e => { if (drag === null) return; const r = svg.getBoundingClientRect(); end[drag] = Math.max(0, Math.min(1.1, (360 - (e.clientY - r.top) * H / r.height) / 300)); sl[drag].set(end[drag]); draw(); }); svg.addEventListener('pointerup', () => { if (drag === null) return; drag = null; check(); });
    box.append(svg, h('div', { class: 'missrow' }, h('span', {}, 'Miss: '), num, bar), ...sl, msg); say(msg, 'The red lines are the errors. Miss is the average of their squares. Bring the bar to the mark.'); draw(); return;
  }
  let deg = 9, tried = {}, shown = false; const table = h('div'), range = [...Array(141)].map((_, i) => -1 + i / 70), fitOf = k => fitPoly(train, k), missN = k => missOf(test, fitOf(k)), show = v => v < 0.05 ? '0.0' : v.toFixed(1);
  const draw = () => {
    const f = fitOf(deg), path = range.map((x, i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Math.max(-60, Math.min(460, Y(f(x)))).toFixed(1)}`).join(''); svg.replaceChildren(...[grid(), shown ? test.map(([x, y]) => s('line', { x1: X(x), x2: X(x), y1: Y(y), y2: Math.max(0, Math.min(400, Y(f(x)))), class: 'missline' })) : null, s('path', { d: path, class: 'fitline' }), train.map(([x, y]) => s('circle', { cx: X(x), cy: Y(y), r: 9, class: 'pt' })), shown ? test.map(([x, y]) => s('rect', { x: X(x) - 7, y: Y(y) - 7, width: 14, height: 14, rx: 2, class: 'pt new' })) : null].flat(3).filter(Boolean));
    const ks = Object.keys(tried); fill(table, h('table', { class: 'truth bends' }, h('thead', {}, h('tr', {}, ['Bend', 'Miss on known points', 'Miss on new points'].map(t => h('th', {}, t)))), h('tbody', {}, ks.length ? ks.map(k => h('tr', { class: +k === deg ? 'sel' : '' }, h('td', {}, k), h('td', {}, show(tried[k][0])), h('td', {}, show(tried[k][1])))) : h('tr', {}, h('td', { colspan: 3 }, 'Nothing tested yet')))));
  };
  const probe = () => { shown = true; tried[deg] = [missOf(train, fitOf(deg)), missN(deg)]; sfx('step'); draw(); say(msg, deg >= 8 ? 'Every known point is hit, and the new ones are missed by far.' : 'Squares are new points. The rule has never seen them.'); };
  box.append(svg, slider('How much it may bend', { min: 1, max: 9, step: 1, value: deg, onchange: v => { deg = v; shown = false; draw(); say(msg, `On the known points it misses by ${show(missOf(train, fitOf(deg)))}. What about new ones?`); } }), h('div', { class: 'simrow' }, btn('Test on new points', probe), btn('Use this rule', () => { const n = Object.keys(tried).length; if (n < 3) { sfx('bad'); return say(msg, 'Test at least three different bends on new points first.', 'bad'); } if (deg === 2) win(L.win, n <= 5, 'You can find it with five tests or fewer.'); else { sfx('bad'); say(msg, 'Another bend does better on new points. Look at the last column.', 'bad'); } }, 'primary')), table, msg); say(msg, 'This rule goes through every single point. Is it a good rule?'); draw();
});
