// Five games about how language models work. The rules, and everything that is calculated, are in core/minds.js.
import { h, s, fill, btn, slider, shuffle, calm } from '../ui.js';
import { icon } from '../icons.js';
import { sfx } from '../fx.js';
import { levels, note, say, read } from './kit.js';
import { softmax } from '../core/ai.js';
import * as M from '../core/minds.js';
import { bank } from '../content/bank.js';
import { lessons } from '../content/index.js';
const bits = x => x === Infinity ? 'endless' : `${x.toFixed(2)} bits`, num = x => String(Math.round(x * 1000) / 1000).replace('-', '−');
const chips = (label, list, on, pick, off = () => false) => h('div', { class: 'surerow', role: 'group', 'aria-label': label }, list.map(([k, t]) => h('button', { type: 'button', class: 'chip', 'data-pick': String(k), 'aria-pressed': String(on(k)), disabled: off(k), onclick: () => { sfx('tap'); pick(k); } }, t)));

// ---------- How sure should you be? ----------
export function forecast(root, ctx) {
  root.classList.add('mind');
  return levels(root, ctx, M.CHANCE_LEVELS, (box, l, win) => {
    root.level = l; let clean = true; const out = note(), pic = h('div', { class: 'stage dark mn-pic' }), nums = h('div', { class: 'readings' }); // level: for the tests
    if (l.kind === 'days') {
      let p = l.start / 100; const n = l.yes + l.no, wet = Array.from({ length: n }, (_, i) => Math.floor((i + 1) * l.yes / n) > Math.floor(i * l.yes / n)), best = Math.min(...Array.from({ length: 21 }, (_, i) => M.average(l.yes, l.no, i / 20)));
      const draw = () => {
        const w = 340 / n, top = 6; fill(pic, s('svg', { viewBox: '0 0 360 196', role: 'img', 'aria-label': `${l.yes} days with rain, ${l.no} without. The bars show the surprise of each day` }, wet.map((r, i) => { const v = M.surprise(r ? p : 1 - p), hh = Math.min(top, v) / top * 122, x = 10 + i * w; return [s('rect', { x: x + w * 0.16, y: 150 - Math.max(2, hh), width: w * 0.68, height: Math.max(2, hh), rx: 2, class: r ? 'mn-wet' : 'mn-dry' }), v > top ? s('text', { x: x + w / 2, y: 20, 'text-anchor': 'middle' }, v === Infinity ? '∞' : '') : null, r ? s('path', { d: `M${x + w / 2} 160c4 6 7 10 7 14a7 7 0 0 1-14 0c0-4 3-8 7-14z`, class: 'mn-wet' }) : s('circle', { cx: x + w / 2, cy: 172, r: 6.5, class: 'mn-dry' })]; }), s('line', { x1: 8, x2: 352, y1: 150, y2: 150, class: 'gridline' })));
        fill(nums, read('Average surprise', bits(M.average(l.yes, l.no, p))), read('When it rains', bits(M.surprise(p))), read('When it stays dry', bits(M.surprise(1 - p))));
      };
      const go = () => { const a = M.average(l.yes, l.no, p); if (a <= best + 1e-9) return say(out, ''), win(l.win, clean, 'You needed more than one try.'); clean = false; sfx('bad'); say(out, a === Infinity ? 'One single day that you called impossible, and the average is endless.' : `It can be less than ${a.toFixed(2)}. Which bars are too high now, and how many days are they?`, 'bad'); };
      box.append(pic, slider('Chance of rain', { min: 0, max: 100, step: 5, value: l.start, show: v => v + '%', onchange: v => { p = v / 100; draw(); } }), nums, h('div', { class: 'actions' }, btn('This is my forecast', go, 'primary')), out); draw(); return;
    }
    let sc = [...l.scores], used = 0, over = false; const rows = h('div', { class: 'mn-scores' });
    const draw = () => {
      const p = softmax(sc), push = M.pushes(sc, l.right), v = M.surprise(p[l.right]);
      fill(rows, l.of.map((name, i) => h('div', { class: i === l.right ? 'right' : '' }, h('b', {}, name, i === l.right ? icon('check') : null), h('div', { class: 'mn-step' }, h('button', { type: 'button', class: 'key', 'aria-label': `One point less for ${name}`, 'data-less': i, onclick: () => move(i, -1) }, '−'), h('strong', {}, num(sc[i])), h('button', { type: 'button', class: 'key', 'aria-label': `One point more for ${name}`, 'data-more': i, onclick: () => move(i, 1) }, '+')), h('div', { class: 'mn-share' }, h('i', { style: `width:${Math.max(1, p[i] * 100)}%` }), h('span', {}, Math.round(p[i] * 100) + '%')), h('small', { class: 'mn-push ' + (push[i] > 0 ? 'up' : 'down') }, Math.abs(push[i]) < 0.005 ? 'stays' : `${push[i] > 0 ? '↑' : '↓'} ${Math.abs(push[i]).toFixed(2)}`))));
      fill(nums, read('Surprise at the ' + l.of[l.right], bits(v), v < l.below ? '' : 'bad'), read('Clicks', `${used} of ${l.clicks}`));
      if (v < l.below && !over) { over = true; win(l.win, used <= l.clicks, `You needed ${used} clicks. ${l.clicks} are enough.`); }
    };
    const move = (i, d) => { if (over) return; sc[i] += d; used++; sfx('step'); draw(); if (!over && used >= l.clicks) say(out, 'Not there yet. Go on, or start again and push the right ones first.'); };
    box.append(rows, nums, h('div', { class: 'actions' }, btn('Start again', () => { if (over) return; sc = [...l.scores]; used = 0; say(out, ''); draw(); }, 'quiet')), out); draw();
  });
}

// ---------- The blame flows back ----------
const SIGN = { mul: '×', add: '+', bend: 'bend' }, named = id => id === 'out' ? 'The result' : id;
export function blame(root, ctx) {
  root.classList.add('mind');
  return levels(root, ctx, M.BLAME_LEVELS, (box, l, win) => {
    root.level = l; let k = 0, clean = true, net = l.net, late = 0, done = false; const { g, loss } = M.backward(l.net, l.want), out = note(), pic = h('div', { class: 'stage dark mn-pic' }), q = h('div'), known = new Set();
    const cols = Math.max(...l.net.map(n => n.x)) + 1, X = n => 38 + n.x * (284 / (cols - 1)), Y = n => 48 + n.y * 78, H = 74 + Math.max(...l.net.map(n => n.y)) * 78;
    const draw = () => {
      const { val } = M.backward(net, l.want), now = l.ask[k]?.[0], by = Object.fromEntries(l.net.map(n => [n.id, n]));
      fill(pic, s('svg', { viewBox: `0 0 360 ${H}`, role: 'img', 'aria-label': 'How the result is calculated, from left to right' },
        l.net.flatMap(n => (n.of || []).map(o => { const a = by[o], back = known.has(n.id) && (known.has(o) || o === now); return s('line', { x1: X(a), y1: Y(a), x2: X(n), y2: Y(n), class: 'wire' + (back ? ' mn-back' : '') }); })),
        l.net.map(n => [n.op === 'w' ? s('rect', { x: X(n) - 21, y: Y(n) - 21, width: 42, height: 42, rx: 9, class: 'mn-node w' + (now === n.id ? ' now' : '') }) : s('circle', { cx: X(n), cy: Y(n), r: 21, class: 'mn-node' + (now === n.id ? ' now' : '') }), s('text', { x: X(n), y: Y(n) + 5, 'text-anchor': 'middle', class: 'mn-val' }, num(val[n.id])), s('text', { x: X(n), y: Y(n) - 27, 'text-anchor': 'middle', class: 'tick' }, n.op === 'in' ? `${n.id}, input` : n.op === 'w' ? `${n.id}, weight` : n.id === 'out' ? `result ${SIGN[n.op]}` : n.op === 'bend' ? 'bend' : `${n.id}  ${SIGN[n.op]}`), known.has(n.id) ? s('text', { x: X(n), y: Y(n) + 37, 'text-anchor': 'middle', class: 'mn-blame' }, `blame ${num(g[n.id])}`) : null])));
    };
    const ask = () => {
      if (k === l.ask.length) return learn(); const [id, wrong] = l.ask[k], n = l.net.find(x => x.id === id), after = l.net.filter(x => x.of?.includes(id)), way = after.map(a => a.op === 'mul' ? `${named(a.id)} is a product. Take its blame times the other number` : a.op === 'add' ? `${named(a.id)} is a sum. It passes its blame on as it is` : 'A bend passes blame on only if something came through').join('. ');
      fill(q, h('p', { class: 'mn-q' }, id === 'out' ? `The result is ${num(M.forward(l.net).out)}, and ${l.want} would be right. The loss is the squared miss. Its slope is 2 × the miss. How large is it?` : after.length > 1 ? `Blame reaches ${id} on two ways. How large is it together?` : after[0].op === 'bend' ? `Behind ${id} there is a bend. How much blame reaches ${id}?` : `How large is the blame of ${id}?`), h('div', { class: 'surerow', role: 'group', 'aria-label': 'Answers' }, shuffle([g[id], ...wrong]).map(v => h('button', { type: 'button', class: 'chip mono', 'data-v': v, onclick: e => {
        if (v !== g[id]) { clean = false; e.currentTarget.disabled = true; sfx('bad'); return say(out, id === 'out' ? `The miss is ${num(M.forward(l.net).out)} − ${l.want}. Twice that is the slope.` : way + '.', 'bad'); }
        known.add(id); if (n.op === 'bend' || after[0]?.op === 'bend') known.add(after[0].id); k++; sfx('good'); say(out, id === 'out' ? 'So much does the loss grow if the result grows by a little.' : ''); draw(); ask(); } }, num(v)))));
      draw();
    };
    const learn = () => { net = M.step(l.net, l.want, l.rate); const fresh = M.backward(net, l.want).loss; draw(); fill(q, h('div', { class: 'readings' }, read('Loss before', num(loss)), read('After one step', num(fresh))), h('p', { class: 'soft' }, `Every weight took a step against its blame: ${l.net.filter(n => n.op === 'w').map(n => `${n.id} from ${num(n.v)} to ${num(net.find(x => x.id === n.id).v)}`).join(', ')}.`)); say(out, ''); late = setTimeout(() => { if (!done) { done = true; win(l.win, clean, 'You had a wrong answer on the way. Try it again without one.'); } }, calm() ? 0 : 500); };
    box.append(pic, q, out); ask(); return () => clearTimeout(late);
  });
}

// ---------- Where does a word stand? ----------
const HAND = ['hot', 'sig', 'ink', 'soft'];
const clock = (place, turns, size, twin) => s('svg', { viewBox: '0 0 40 40', class: 'mn-clock' + (twin ? ' twin' : ''), 'aria-hidden': 'true' }, s('circle', { cx: 20, cy: 20, r: 18 }), turns.map((t, i) => { const a = M.direction(place, t) * Math.PI / 2, r = 16 - i * 3.6; return s('line', { x1: 20, y1: 20, x2: 20 + Math.sin(a) * r, y2: 20 - Math.cos(a) * r, style: `stroke:var(--${HAND[i]});stroke-width:${2.4 + i * 1.3}` }); }));
export function hands(root, ctx) {
  root.classList.add('mind');
  return levels(root, ctx, M.PLACE_LEVELS, (box, l, win) => {
    root.level = l; const out = note();
    if (l.kind === 'order') {
      let words = ['dog', 'bites', 'man'], places = false; const seen = { false: new Set(), true: new Set() }, view = h('div'), log = h('div', { class: 'scrollx' }), acts = h('div', { class: 'simrow' });
      const draw = () => {
        seen[places].add(words.join(' ')); const both = p => seen[p].size === 2;
        fill(view, h('div', { class: 'attwords dark' }, words.map((w, i) => h('span', { class: w === 'bites' ? 'self' : '', style: `--w:${w === 'bites' ? 0 : 50}%` }, h('b', {}, w), h('i', {}, places ? `place ${i + 1}` : 'no place')))), h('p', {}, '"bites" takes in: ', h('b', {}, M.taken(words, places).join(' and '))));
        fill(log, h('table', { class: 'truth' }, h('thead', {}, h('tr', {}, h('th', {}, 'Sentence'), h('th', {}, 'Without places'), h('th', {}, 'With places'))), h('tbody', {}, [['dog', 'bites', 'man'], ['man', 'bites', 'dog']].map(w => h('tr', {}, h('td', {}, w.join(' ')), [false, true].map(p => h('td', {}, seen[p].has(w.join(' ')) ? M.taken(w, p).join(', ') : '?')))))));
        fill(acts, btn('Swap dog and man', () => { words = [words[2], words[1], words[0]]; sfx('tap'); draw(); }, 'primary'), chips('Places', [[false, 'Without places'], [true, 'With places']], k => k === places, k => { places = k; draw(); }));
        if (both(false) && both(true)) { say(out, ''); win(l.win); } else say(out, both(places) ? (places ? 'Now it is different: the same words, but at other places. Try it without places, too.' : 'Exactly the same. For the model, both sentences mean the same. Now try it with places.') : 'Swap the two and compare.');
      };
      box.append(view, acts, log, out); draw(); return;
    }
    if (l.kind === 'hands') {
      let on = [], clean = true; const pick = h('div'), grid = h('div', { class: 'mn-clocks dark n' + l.places }), nums = h('div', { class: 'readings' });
      const draw = () => {
        const tw = M.twins(l.places, on), same = new Set(tw.flat()); fill(pick, h('p', { class: 'label' }, 'One full turn takes'), chips('Hands', M.TURNS.map(t => [t, `${t} places`]), t => on.includes(t), t => { on = on.includes(t) ? on.filter(x => x !== t) : [...on, t].sort((a, b) => a - b); draw(); }, t => !on.includes(t) && on.length >= l.most));
        fill(grid, Array.from({ length: l.places }, (_, i) => h('figure', { class: same.has(i) ? 'twin' : '' }, clock(i, on, 0, same.has(i)), h('figcaption', {}, i)))); fill(nums, read('Hands', on.length), read('Places that look like another one', same.size, same.size ? 'bad' : ''));
        if (!same.size) return say(out, ''), win(l.win, on.length <= l.best, `It works with ${l.best} hands. Which one does nothing new?`);
        say(out, !on.length ? 'Without hands, all places look the same. Give them a first one.' : on.length >= l.most ? 'That is the most hands you may use. Take one away and try another.' : `For example, the places ${tw[0].join(' and ')} look the same. Each hand can only point in four directions.`);
      };
      box.append(pick, grid, nums, out); draw(); return;
    }
    let a = l.from, b = l.from + 4, clean = true; const want = M.fits(l.a, l.b), pic = h('div', { class: 'stage dark mn-pic' }), nums = h('div', { class: 'readings' });
    const arrow = (x, y, place, c, t) => { const r = 2 * Math.PI * place / 12; return [s('circle', { cx: x, cy: y, r: 40, class: 'mn-dial' }), s('line', { x1: x, y1: y, x2: x + Math.sin(r) * 34, y2: y - Math.cos(r) * 34, style: `stroke:var(--${c});stroke-width:5` }), s('text', { x, y: y + 60, 'text-anchor': 'middle', class: 'tick' }, t)]; };
    const draw = () => { fill(pic, s('svg', { viewBox: '0 0 360 122', role: 'img', 'aria-label': 'The arrows of two pairs of words, turned by their places' }, arrow(48, 48, l.a, 'soft', `place ${l.a}`), arrow(134, 48, l.b, 'soft', `place ${l.b}`), arrow(226, 48, a, 'hot', `place ${a}`), arrow(312, 48, b, 'sig', `place ${b}`))); fill(nums, read(`Fit of ${l.a} and ${l.b}`, num(Math.round(want * 100) / 100)), read(`Fit of ${a} and ${b}`, num(Math.round(M.fits(a, b) * 100) / 100))); };
    const go = () => { const d = Math.abs(a - b); if (Math.abs(M.fits(a, b) - want) < 1e-9) { say(out, ''); return win(l.win, d === 2, `Right, although they are ${d} places apart. One hand alone cannot tell this from 2 places, because it has turned further. That is why models use many hands.`); } clean = false; sfx('bad'); say(out, 'They do not fit each other equally well. Compare the angle between the two left arrows with the one between yours.', 'bad'); };
    box.append(pic, slider('First word', { min: l.from, max: l.from + 20, step: 1, value: a, onchange: v => { a = v; draw(); } }), slider('Second word', { min: l.from, max: l.from + 20, step: 1, value: b, onchange: v => { b = v; draw(); } }), nums, h('div', { class: 'actions' }, btn('These two', go, 'primary')), out); draw();
  });
}

// ---------- Wire a small transformer ----------
const PARTS = [['cover', 'Cover the later words'], ['keep', 'Add to the old notes, do not replace them'], ['places', 'Write the places into the words'], ['third', 'Put a third layer on top']];
export function stack(root, ctx) {
  root.classList.add('mind');
  return levels(root, ctx, M.STACK_LEVELS, (box, l, win) => {
    root.level = l; let clean = true, set = { ask: null, show: null }, ran = false, design = l.start ? { ...l.start } : null, at = 0, text = l.text || (l.noise ? M.NOISE : M.PATTERNS[0]); const out = note(), wires = h('div'), view = h('div'), acts = h('div', { class: 'actions' });
    at = text.length - 1; const of = d => l.kind === 'one' ? { layers: [{ ...set, write: 'before' }] } : l.kind === 'two' ? { layers: [M.WIRED[0], { ...set, write: 'guess' }] } : d;
    // What the machine does with the chosen text: where the picked word looks, and what every word knows in the end.
    const inside = () => {
      const d = of(design), r = M.transformer(text, d), top = (v, need) => { const i = v.indexOf(Math.max(...v)); return v[i] > need ? r.vocab[i] : '–'; };
      fill(view, l.kind === 'one' ? null : h('div', { class: 'surerow', role: 'group', 'aria-label': 'Texts' }, [...M.PATTERNS, ...(l.noise ? [M.NOISE] : [])].map(t => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(t === text), onclick: () => { text = t; at = t.length - 1; sfx('tap'); inside(); } }, t === M.NOISE ? 'Noise' : t.join(' ')))),
        d.layers.map((L, k) => h('div', {}, h('p', { class: 'label' }, Math.max(...r.shares[k][at]) < 0.5 ? `Layer ${k + 1}: "${text[at]}" finds nothing that fits` : `Layer ${k + 1}: where "${text[at]}" looks`), h('div', { class: 'attwords dark' }, text.map((w, i) => h('button', { type: 'button', class: (i === at ? 'self' : '') + (r.shares[k][at][i] > 0.6 ? ' lit' : ''), style: `--w:${Math.round(r.shares[k][at][i] * 100)}%`, 'aria-label': `${w}, ${Math.round(r.shares[k][at][i] * 100)} percent`, onclick: () => { at = i; inside(); } }, h('b', {}, w), h('i', {}, Math.round(r.shares[k][at][i] * 100) + '%')))))),
        h('div', { class: 'scrollx' }, h('table', { class: 'truth' }, h('thead', {}, h('tr', {}, [l.kind === 'one' ? 'Word' : 'Really there', 'Still knows itself', 'Stood before it', ...(l.kind === 'one' ? [] : ['Its guess for the next'])].map(t => h('th', {}, t)))), h('tbody', {}, text.map((w, i) => h('tr', { class: i === at ? 'sel' : '' }, h('td', {}, w), h('td', {}, top(r.xs[i].word, 0.6)), h('td', {}, top(r.xs[i].before, 0.6)), l.kind === 'one' ? null : h('td', {}, r.next[i].sure ? r.next[i].word : '?')))))));
    };
    const good = () => l.kind === 'one' ? M.knowsBefore(l.text, of()).every(Boolean) : M.solved(of(design)).every(Boolean) && (!l.noise || M.hits(M.NOISE, of(design)) === 0);
    const run = () => { ran = true; inside(); if (good()) { say(out, ''); return win(l.win, clean, 'You needed more than one try.'); } clean = false; sfx('bad'); say(out, l.kind === 'one' ? 'Not every word found the one before it. Do question and label speak about the same thing?' : `It gets ${M.solved(of()).filter(Boolean).length} of 4 right. The last word is "red" and looks for something. For what, and where is it written down?`, 'bad'); };
    if (l.kind === 'fault') {
      const report = () => fill(wires, h('div', { class: 'readings' }, read('Patterns solved', `${M.solved(design).filter(Boolean).length} of 4`, M.solved(design).every(Boolean) ? '' : 'bad'), l.noise ? read('Noise "predicted"', Math.round(M.hits(M.NOISE, design) * 100) + '%', M.hits(M.NOISE, design) ? 'bad' : '') : null), h('p', { class: 'mn-q' }, 'Which part is missing?'), h('div', { class: 'rd-opts surerow', role: 'group', 'aria-label': 'Parts' }, PARTS.map(([k, t]) => h('button', { type: 'button', class: 'chip', 'data-part': k, onclick: e => {
        if (k === l.fix) { design[k] = true; report(); inside(); sfx('good'); say(out, ''); return win(l.win, clean, 'You tried another part first.'); }
        clean = false; e.currentTarget.disabled = true; sfx('bad'); say(out, k === 'third' ? 'A third layer has the same problem as the first two. More of it does not help.' : k === 'cover' ? 'The later words are already covered. Look at the column "Still knows itself".' : k === 'keep' ? 'It does that already: every word still knows itself. Where does it look in layer 2, before or behind its own place?' : 'The places are already there: in layer 1, every word finds the one before it.', 'bad'); } }, t))));
      report(); inside(); box.append(view, wires, out); return;
    }
    const wire = () => {
      fill(wires, l.kind === 'two' ? h('p', { class: 'soft' }, 'Layer 1 is ready: every word knows which one stood before it. Now layer 2.') : null, h('p', { class: 'mn-q' }, 'Every word asks for'), chips('Question', Object.entries(M.ASKS).map(([k, v]) => [k, v[0]]), k => k === set.ask, k => { set.ask = k; wire(); }), h('p', { class: 'mn-q' }, 'and every word shows'), chips('Label', Object.entries(M.SHOWS).map(([k, v]) => [k, v[0]]), k => k === set.show, k => { set.show = k; wire(); }), h('p', { class: 'soft' }, l.kind === 'one' ? 'Where both fit, the word is noted down as "stood before it".' : 'Where both fit, the word becomes the guess for what comes next.'));
      fill(acts, btn('Run it', run, 'primary', { disabled: !set.ask || !set.show })); if (ran && set.ask && set.show) inside();
    };
    fill(view, h('div', { class: 'attwords dark' }, text.map(w => h('span', { style: '--w:0%' }, h('b', {}, w))), l.kind === 'two' ? h('span', { class: 'self', style: '--w:0%' }, h('b', {}, '?')) : null)); wire(); box.append(view, wires, acts, out);
  });
}

// ---------- A model learns to write ----------
let read_ = null; // the texts of this app, prepared once
const texts = () => read_ ||= M.sentences(M.textsOf(lessons, bank));
export function trainer(root, ctx) {
  root.classList.add('mind');
  return levels(root, ctx, M.LETTER_LEVELS, (box, l, win) => {
    root.level = l; let pick = null, raf = 0, m = null, data = null, curve = [], after = [], clean = true, busy = false; const out = note(), opts = h('div'), pic = h('div', { class: 'stage dark mn-pic' }), page = h('blockquote', { class: 'gen dark mn-gen' }), nums = h('div', { class: 'readings' }), acts = h('div', { class: 'actions' }), every = l.steps / 40, top = 5.4;
    const line = (list, k, c) => s('polyline', { points: list.map(p => `${34 + p[0] / l.steps * 314},${12 + (1 - Math.min(top, p[k]) / top) * 142}`).join(' '), class: 'mn-line ' + c });
    const draw = () => {
      fill(pic, s('svg', { viewBox: '0 0 360 180', role: 'img', 'aria-label': 'The surprise for each letter while the model learns' }, [0, 1, 2, 3, 4, 5].map(v => { const y = 12 + (1 - v / top) * 142; return [s('line', { x1: 34, x2: 348, y1: y, y2: y, class: 'gridline' }), s('text', { x: 28, y: y + 4, 'text-anchor': 'end', class: 'tick' }, v)]; }), l.below ? s('line', { x1: 34, x2: 348, y1: 12 + (1 - l.below / top) * 142, y2: 12 + (1 - l.below / top) * 142, class: 'mn-goal' }) : null, after.length ? [line([curve.at(-1), ...after], 1, 'seen late'), line([curve.at(-1), ...after], 2, 'hidden late')] : null, curve.length ? [line(curve, 1, 'seen'), line(curve, 2, 'hidden')] : null, s('text', { x: 348, y: 174, 'text-anchor': 'end', class: 'tick' }, `${l.steps} steps`), s('text', { x: 34, y: 174, class: 'tick' }, '0')));
      const last = curve.at(-1); fill(nums, read('Steps', m ? m.t : 0), read('Hidden sentences', last ? bits(Math.min(99, last[2])) : '?'), last ? read('As unsure as with', `${last[2] > 7 ? 'a wrong favourite' : `${Math.round(2 ** last[2])} equal letters`}`) : null, m ? read('Weights', m.size.toLocaleString('en')) : null);
    };
    const mark = list => list.push([m.t, m.test(data.train, 400), m.test(data.test, 800)]);
    const make = () => { data = M.split(texts(), l.letters); m = new M.Letters({ n: l.looks ? pick : l.n, hidden: l.hidden, e: l.e, seed: 1 }); curve = []; after = []; mark(curve); page.textContent = m.write(90); }, rate = () => l.rates ? pick : l.rate;
    const work = n => { for (let i = 0; i < n && m.t < l.steps; i++) { m.train(data.train, rate(), l.batch); if (m.t % every === 0) mark(curve); } };
    const start = () => { make(); busy = true; say(out, l.kind === 'stop' ? 'It learns. Press Stop at the right moment.' : 'It reads, guesses the next letter, and corrects its numbers.'); opt(); let shown = 0; const tick = () => { if (l.kind === 'stop') work(3); else { const t0 = performance.now(); while (performance.now() - t0 < 14 && m.t < l.steps) work(5); } draw(); if (m.t - shown >= l.steps / 12) { shown = m.t; page.textContent = m.write(90); } if (m.t >= l.steps) return stop(); raf = requestAnimationFrame(tick); }; tick(); };
    const stop = () => {
      cancelAnimationFrame(raf); busy = false; page.textContent = m.write(90); const got = curve.at(-1)[2];
      if (l.kind !== 'stop') { draw(); opt(); if (got < l.below) { say(out, ''); return win(l.win, clean, 'You needed more than one try.'); } clean = false; return say(out, l.rates ? (got > 6 ? 'It got worse than at the start. Its steps jump over every valley.' : `It got only from 4.8 to ${got.toFixed(2)} bits. With steps this small, it would need far longer.`) : `It got to ${got.toFixed(2)} bits. With so few letters in view, it cannot know more. "th" is easier to continue than "h".`, 'bad'); }
      mark(curve); const own = curve.at(-1)[2], when = m.t; while (m.t < l.steps) { m.train(data.train, rate(), l.batch); if (m.t % every === 0) mark(after); } const least = Math.min(...[...curve, ...after].map(p => p[2])); draw(); opt();
      if (own <= least + l.within) { say(out, `You stopped after ${when} steps with ${own.toFixed(2)} bits. The dashed lines show how it would have gone on.`); return win(l.win, clean, 'You needed more than one try.'); } clean = false; say(out, `At ${own.toFixed(2)} bits it was ${when < l.steps / 5 ? 'too early: it was still learning real patterns' : 'too late: the sentences it had never seen were already getting worse'}. The best was ${least.toFixed(2)}.`, 'bad');
    };
    const opt = () => { fill(opts, l.kind === 'stop' ? h('p', { class: 'soft' }, `It gets only ${M.split(texts(), l.letters).letters.toLocaleString('en')} letters to read, about a page and a half.`) : [h('p', { class: 'label' }, l.rates ? 'Size of its steps' : 'How many letters it sees'), chips('Choice', (l.rates || l.looks).map(v => [v, String(v)]), v => v === pick, v => { pick = v; opt(); }, () => busy)]); fill(acts, busy ? (l.kind === 'stop' ? btn('Stop', stop, 'primary') : btn('It is learning...', () => {}, '', { disabled: true })) : btn(curve.length ? 'Train again' : 'Train', start, 'primary', { disabled: l.kind !== 'stop' && pick === null })); };
    page.textContent = '...'; box.append(opts, acts, pic, h('p', { class: 'legend' }, h('i', { class: 'hit' }), ' hidden sentences ', h('i', { class: 'miss' }), ' sentences it learns from'), nums, h('p', { class: 'label' }, 'What it writes now'), page, out); opt(); draw(); return () => cancelAnimationFrame(raf);
  });
}
