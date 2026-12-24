// The five games of the unit "Steering code". The rules, and all programs that run in them, are in core/steering.js.
import { h, s, fill, btn, slider } from '../ui.js';
import { icon } from '../icons.js';
import { sfx } from '../fx.js';
import { levels, note, say, read, nice } from './kit.js';
import { codeLines, paint } from '../walker.js';
import * as G from '../core/steering.js';
const range = n => Array.from({ length: n }, (_, i) => i), text = (x, y, t, cls = '', anchor = 'middle') => s('text', { x, y, 'text-anchor': anchor, class: cls || null }, t);
const pic = (w, hh, label, ...kids) => s('svg', { viewBox: `0 0 ${w} ${hh}`, role: 'img', 'aria-label': label }, kids), stage = () => h('div', { class: 'stage dark mn-pic rg-pic' });
const chips = (label, list, on, pick, cls = '') => h('div', { class: 'surerow ' + cls, role: 'group', 'aria-label': label }, list.map(([k, t, off]) => h('button', { type: 'button', class: 'chip', 'data-pick': String(k), 'aria-pressed': String(!!on(k)), disabled: !!off, onclick: () => { sfx('tap'); pick(k); } }, t)));
const head = t => h('p', { class: 'st-head' }, t), row = (cls, sign, name, more) => h('li', { class: cls }, sign, h('div', {}, h('b', {}, name), more ? h('span', {}, more) : null)), mark = ok => icon(ok ? 'check' : 'close'), num = t => h('i', { class: 'st-nr' }, t);
const promise = t => h('p', { class: 'st-promise' }, h('b', {}, 'The promise'), t), tries = n => `You needed ${n} tries. Fewer are enough.`;

// ---------- What did you mean? ----------
export function readings(root, ctx) {
  root.classList.add('steering');
  return levels(root, ctx, G.WISH_LEVELS, (box, l, win) => {
    root.level = l; const out = note(), view = h('div'), acts = h('div', { class: 'actions' }); let clean = true;
    if (l.kind === 'readings') {
      const picks = [], draw = () => {
        const left = G.fits(l, picks), last = picks.at(-1);
        fill(view, head('Your examples'), chips('Examples', l.inputs.map((v, i) => [i, l.show(v), picks.includes(i)]), i => picks.includes(i), i => { picks.push(i); const n = G.fits(l, picks).length; say(out, n === left.length ? 'All that were left give the same here. This example told you nothing new.' : `That rules out ${left.length - n}.`); draw(); if (n === 1) win(l.win, picks.length <= l.best, `You needed ${picks.length} examples. ${l.best === 1 ? 'A single one is enough' : `${l.best} are enough`}, if you choose the right ${l.best === 1 ? 'one' : 'ones'}.`); }),
          last === undefined ? null : h('p', { class: 'st-answer' }, l.show(l.inputs[last]), h('span', {}, ' should give '), h('b', {}, l.out(G.gives(l, l.want, l.inputs[last])))),
          head(`Programs that fit: ${left.length} of ${l.programs.length}`), h('ul', { class: 'st-list' + (l.programs.length > 5 ? ' two' : '') }, l.programs.map((p, i) => { const on = left.includes(i); return row(on ? '' : 'out', on ? num(i + 1) : mark(false), p.name, last === undefined ? '' : `gives ${l.out(G.gives(l, i, l.inputs[last]))}`); })));
      };
      box.append(view, h('div', { class: 'actions' }, btn('Take the examples back', () => { picks.length = 0; say(out, ''); draw(); }, 'quiet')), out); draw(); return;
    }
    if (l.kind === 'blame') {
      let r = 0, done = false; const draw = () => { const x = l.rounds[r]; fill(view, h('p', { class: 'tick' }, `Call ${r + 1} of ${l.rounds.length}`), h('dl', { class: 'st-call' }, h('dt', {}, 'Called'), h('dd', {}, x.call), h('dt', {}, 'Came out'), h('dd', {}, x.gives), h('dt', {}, 'List afterwards'), h('dd', {}, x.after))); fill(acts, done ? btn('Next call', () => { r++; done = false; say(out, ''); draw(); }, 'primary') : [['caller', 'The one who called'], ['program', 'The program'], ['nobody', 'Nobody']].map(([k, t]) => h('button', { type: 'button', class: 'chip', 'data-pick': k, onclick: () => pick(k) }, t))); };
      const pick = k => { const x = l.rounds[r]; if (k !== x.who) { clean = false; sfx('bad'); return say(out, x.who === 'caller' ? 'First ask: was this list allowed to come in at all?' : k === 'caller' ? 'The list that came in was fine: numbers, and at least one.' : k === 'program' ? 'Calculate it once yourself, and compare the list before and after.' : 'Something is not as promised. Check the number, the rounding, and the list afterwards.', 'bad'); } if (r + 1 === l.rounds.length) { say(out, x.y); return win(l.win, clean, 'One of them was wrong at first. Judge all five right for the last star.'); } done = true; sfx('good'); say(out, x.y, 'good'); draw(); };
      box.append(view, acts, out); draw(); return;
    }
    const on = new Set(); let n = 0, seen = false; const draw = () => {
      const res = G.judged(l, [...on]); fill(view, head('Sentences of your promise'), chips('Sentences', l.clauses.map(c => [c.id, c.text]), k => on.has(k), k => { on.has(k) ? on.delete(k) : on.add(k); seen = false; draw(); }, 'st-wide'), head('Six programs'), h('ul', { class: 'st-list' }, l.programs.map((p, i) => { const r = res[i], ok = r.good === !r.broken.length; return row(!seen ? '' : ok ? 'ok' : 'no', seen ? mark(ok) : num(i + 1), p.name, `${p.good ? 'good' : 'bad'}${seen ? r.broken.length ? ', is kept out' : ', is let in' : ''}`); })));
    };
    const go = () => { n++; seen = true; draw(); const res = G.judged(l, [...on]), tight = res.some(r => r.good && r.broken.length), loose = res.some(r => !r.good && !r.broken.length); if (!tight && !loose) { say(out, ''); return win(l.win, n <= 3 && on.size <= l.best, on.size > l.best ? 'One sentence keeps nobody out, because nobody can check it. Leave it away.' : tries(n)); } sfx('bad'); say(out, tight ? 'Too tight: a good program is kept out, because you said how it has to work and not only what has to come out.' : 'Too loose: a bad program still keeps every sentence. What does it do wrong, and which sentence forbids that?', 'bad'); };
    box.append(view, h('div', { class: 'actions' }, btn('Try it on all six', go, 'primary')), out); draw();
  });
}

// ---------- Catch the broken copies ----------
export function copycatch(root, ctx) {
  root.classList.add('steering');
  return levels(root, ctx, G.TEST_LEVELS, (box, l, win) => {
    root.level = l; const out = note(), view = h('div'); let n = 0;
    if (l.kind === 'catch') {
      const picks = []; let over = false; const draw = () => {
        const got = G.caught(l, picks); fill(view, h('div', { class: 'cw' }, h('div', { class: 'cw-code' }, codeLines(l.code)), h('div', {}, head('Your tests'), chips('Tests', l.inputs.map((v, i) => [i, `${l.show(v)}${picks.includes(i) ? ` → ${l.f(v)}` : ''}`]), i => picks.includes(i), i => { const at = picks.indexOf(i); at < 0 ? picks.push(i) : picks.splice(at, 1); const now = G.caught(l, picks).filter(Boolean).length; over = false; say(out, at >= 0 ? '' : now === got.filter(Boolean).length ? 'This test catches nobody new.' : ''); draw(); done(); }))),
          head(`Caught: ${got.filter(Boolean).length} of ${got.length}, with ${picks.length} ${picks.length === 1 ? 'test' : 'tests'}`), h('ul', { class: 'st-list two' }, l.broken.map((m, i) => row(got[i] ? 'ok' : '', got[i] ? mark(true) : num('?'), got[i] ? m.name : `Broken copy ${i + 1}`, got[i] ? '' : 'still hidden'))));
      };
      const done = () => { if (over || !G.caught(l, picks).every(Boolean)) return; over = true; if (picks.length > l.most) return say(out, `All are caught, but with ${picks.length} tests. At most ${l.most} are allowed: which of them catches nobody that another one does not catch as well?`, 'bad'); say(out, ''); win(l.win, picks.length <= l.best, `You used ${picks.length} tests. ${l.best} are enough.`); };
      box.append(view, out); draw(); return;
    }
    if (l.kind === 'gap') {
      const draw = k => { const test = (v, given) => { const want = l.f(v), got = l.run(v), ok = want === got; return row(ok ? 'ok' : 'no', mark(ok), l.show(v), ok ? `gives ${got}, as promised` : `gives ${got}, promised is ${want}`); }; fill(view, h('div', { class: 'cw' }, h('div', { class: 'cw-code' }, codeLines(l.code)), h('div', {}, head('Lines that ran: 4 of 4'), h('ul', { class: 'st-list' }, l.given.map(v => test(v, true)), k === undefined ? null : test(l.inputs[k])))), head('One more test'), chips('Tests', l.inputs.map((v, i) => [i, l.show(v)]), i => i === k, i => { n++; draw(i); const v = l.inputs[i]; if (l.f(v) !== l.run(v)) { say(out, ''); return win(l.win, n === 1, tries(n)); } sfx('bad'); say(out, 'Green again. This case is handled by the lines that are there. Which case has no line at all?', 'bad'); })); };
      box.append(view, out); draw(); return;
    }
    const on = new Set(); let res = null; const show = a => a.length ? a.join(' ') : 'nothing', draw = () => fill(view, head('Laws that always have to hold'), chips('Laws', l.laws.map(w => [w.id, w.text]), k => on.has(k), k => { on.has(k) ? on.delete(k) : on.add(k); res = null; draw(); }, 'st-wide'), head('Five broken programs'), h('ul', { class: 'st-list' }, l.broken.map((m, i) => { const r = res?.[i]; return row(!res ? '' : r ? 'ok' : 'no', !res ? num(i + 1) : mark(!!r), `It ${m.name}`, !res ? '' : r ? `caught with ${show(r.list)}, which gave ${show(r.got)}` : 'gets through all 200 lists'); })));
    const go = () => { n++; res = G.lawful(l, [...on]); draw(); if (res.every(Boolean)) { say(out, ''); return win(l.win, on.size <= l.best && n <= 4, on.size > l.best ? `${l.best} laws are enough.` : tries(n)); } sfx('bad'); say(out, 'Somebody gets through. What does this program do to the list, and which law forbids exactly that?', 'bad'); };
    box.append(view, h('div', { class: 'actions' }, btn('Throw 200 lists', go, 'primary')), out); draw();
  });
}

// ---------- Foreign code ----------
const lineRow = (t, i, o) => h('button', { type: 'button', class: 'cw-line rd-line' + (o.on ? ' picked' : ''), 'data-line': i + 1, disabled: !!o.off, onclick: () => o.pick(i + 1) }, h('i', { 'aria-hidden': 'true' }, i + 1), h('span', {}, paint(t)));
export function foreign(root, ctx) {
  root.classList.add('steering');
  return levels(root, ctx, G.READ_LEVELS, (box, l, win) => {
    root.level = l; const out = note(), view = h('div'), acts = h('div', { class: 'actions' }); let clean = true;
    if (l.kind === 'line' || l.kind === 'missing') {
      let r = 0, done = false; const lines = l.kind === 'line', next = () => { r++; done = false; say(out, ''); draw(); };
      const right = () => { const x = l.rounds[r]; done = true; draw(); if (r + 1 === l.rounds.length) { say(out, x.y); fill(acts); return win(l.win, clean, 'You tapped a wrong one on the way. Find all three at the first go for the last star.'); } sfx('good'); say(out, x.y, 'good'); };
      const draw = () => { const x = l.rounds[r], src = x.code.split('\n'); if (lines && done) src[x.at - 1] = x.fix;
        fill(view, h('p', { class: 'tick' }, `Piece ${r + 1} of ${l.rounds.length}`), promise(x.promise), h('div', { class: 'cw-code' }, lines ? src.map((t, i) => lineRow(t, i, { off: done, on: done && i + 1 === x.at, pick: k => { if (k === x.at) return right(); clean = false; sfx('bad'); say(out, `Line ${k} does what it should. A hint: ${x.call} gives ${x.gives}, but ${x.right} was promised.`, 'bad'); } })) : codeLines(x.code)));
        fill(acts, done ? btn('Next piece', next, 'primary') : lines ? null : chips('Cases', x.o.map((t, i) => [i, t]), () => false, i => { if (i === x.a) return right(); clean = false; sfx('bad'); say(out, 'Go through the lines with this case. They handle it as promised.', 'bad'); }, 'st-wide')); };
      box.append(view, acts, out); draw(); return;
    }
    if (l.kind === 'flow') {
      let found = false; const src = l.code.split('\n'), draw = () => { fill(view, h('div', { class: 'cw-code' }, src.map((t, i) => lineRow(t, i, { off: found, on: found && i + 1 === l.at, pick: k => { if (k === l.at) { found = true; sfx('good'); say(out, ''); return draw(); } clean = false; sfx('bad'); say(out, k < l.at ? 'Here the text is only carried along. It is still nothing but a text.' : k === 5 ? 'Here it is too late: the command already carries the foreign text inside.' : 'The text of the visitor does not appear here at all.', 'bad'); } }))),
        found ? [head('Somebody types this as a name'), h('p', { class: 'st-evil' }, l.evil), head('And the database gets this command'), h('p', { class: 'st-evil' }, 'SELECT * FROM orders WHERE name = "', h('mark', {}, l.evil), '"'), h('p', { class: 'soft' }, '"1" = "1" is always true. So the database shows the orders of everybody. What closes the hole?')] : null); fill(acts, found ? chips('Repairs', l.o.map((t, i) => [i, t]), () => false, i => { if (i === l.a) { say(out, ''); return win(l.win, clean, 'You tapped a wrong line on the way. Try it once more.'); } clean = false; sfx('bad'); say(out, i === 1 ? 'The attack above has only 14 signs. It would still get through, and some real names would not.' : 'By the time somebody reads the warning, the orders are gone.', 'bad'); }, 'st-wide') : null); };
      box.append(view, acts, out); draw(); return;
    }
    if (l.kind === 'hour') {
      const t = l.files.map(() => 0); let n = 0; const used = () => t.reduce((a, b) => a + b, 0), big = l.files.reduce((m, f) => Math.max(m, f.p * f.cost), 0), draw = shown => { fill(view, h('div', { class: 'readings' }, read('Minutes left', (l.blocks - used()) * 10), read('Damage you can expect', shown ? `${nice(G.damage(l, t))} euros` : '?', shown && G.damage(l, t) > l.limit ? 'bad' : '')),
        h('ul', { class: 'st-list' }, l.files.map((f, i) => h('li', { class: 'st-file' }, h('div', {}, h('b', {}, f.name), h('span', {}, `a fault in ${Math.round(f.p * 100)} of 100, costs ${nice(f.cost)} euros`), shown ? h('i', { class: 'st-bar', style: `width:${Math.max(1, f.p * f.cost * (1 - l.share) ** t[i] / big * 100)}%` }) : null), h('div', { class: 'kitstep' }, h('button', { type: 'button', class: 'key', 'data-less': i, 'aria-label': `10 minutes less for ${f.name}`, disabled: !t[i], onclick: () => { t[i]--; sfx('step'); draw(); } }, '−'), h('b', {}, `${t[i] * 10} min`), h('button', { type: 'button', class: 'key', 'data-more': i, 'aria-label': `10 minutes more for ${f.name}`, disabled: used() === l.blocks, onclick: () => { t[i]++; sfx('step'); draw(); } }, '+')))))); };
      const go = () => { if (used() < l.blocks) { sfx('bad'); return say(out, `You still have ${(l.blocks - used()) * 10} minutes.`, 'bad'); } n++; draw(true); const d = G.damage(l, t), best = G.damage(l, G.bestHour(l)); if (d <= l.limit) { say(out, ''); return win(l.win, d <= best + 0.01, `${nice(d)} euros of damage are left. ${nice(best)} is possible: the next ten minutes always go where they save most.`); } sfx('bad'); say(out, `Still too much, ${nice(l.limit)} euros are allowed. Look at the longest bar: the chance times the damage of what is still hidden there.`, 'bad'); };
      box.append(view, h('div', { class: 'actions' }, btn('Read like this', go, 'primary')), out); draw(); return;
    }
    let v = 0, n = 0; const all = Math.round(G.total(l.a, l.b, l.both)), known = l.a + l.b - l.both, dots = (k, x0, cols, cls) => range(k).map(i => s('circle', { cx: x0 + i % cols * 24, cy: 62 + Math.floor(i / cols) * 24, r: 8, class: cls }));
    fill(view, pic(360, 176, `The first reader found ${l.a}, the second ${l.b}, and ${l.both} are on both lists`, s('ellipse', { cx: 138, cy: 88, rx: 118, ry: 62, class: 'st-ring' }), s('ellipse', { cx: 226, cy: 88, rx: 112, ry: 62, class: 'st-ring two' }), dots(l.a - l.both, 50, 3, 'st-dot'), dots(l.both, 158, 3, 'st-dot both'), dots(l.b - l.both, 270, 2, 'st-dot two'), text(78, 18, `first: ${l.a}`, 'rg-small'), text(286, 18, `second: ${l.b}`, 'rg-small'), text(182, 172, `both: ${l.both}`, 'rg-small')));
    view.className = 'stage dark mn-pic rg-pic'; const go = () => { n++; if (v === all - known) { say(out, ''); return win(l.win, n <= 2, tries(n)); } sfx('bad'); say(out, `Together they know ${known}. ${v < all - known ? 'But the second one missed many that the first one saw. So both of them miss things.' : 'That would mean they see much less than they do.'} What share of the first list did the second reader find?`, 'bad'); };
    box.append(view, slider('Still hidden', { min: 0, max: l.most, step: 1, value: 0, onchange: x => { v = x; } }), h('div', { class: 'actions' }, btn('That many are left', go, 'primary')), out);
  });
}

// ---------- The hunt ----------
export function halving(root, ctx) {
  root.classList.add('steering');
  return levels(root, ctx, G.HUNT_LEVELS, (box, l, win) => {
    root.level = l; const out = note(), view = h('div'), acts = h('div', { class: 'actions' });
    if (l.kind === 'versions') {
      let lo = 0, hi = l.n, n = 0, v = 0; const X = x => 14 + x / l.n * 332, draw = () => {
        const left = hi - lo, one = left === 1; v = Math.min(hi - 1, lo + Math.max(1, Math.round(left * 0.1))); const where = s('line', { x1: X(v), x2: X(v), y1: 22, y2: 74, class: 'st-here' }), svg = pic(360, 104, `Versions ${lo + 1} to ${hi} are still open`, s('rect', { x: 14, y: 30, width: 332, height: 36, rx: 6, class: 'rg-frame' }), s('rect', { x: 14, y: 30, width: Math.max(0, X(lo) - 14), height: 36, class: 'st-good' }), s('rect', { x: X(hi), y: 30, width: Math.max(0, 346 - X(hi)), height: 36, class: 'st-bad' }), one ? null : where, text(14, 94, 'works', 'tick', 'start'), text(346, 94, 'broken', 'tick', 'end'));
        fill(view, h('div', { class: 'stage dark mn-pic rg-pic' }, svg), h('div', { class: 'readings' }, read('Changes still open', nice(left)), read('Tries', `${n} of ${l.most}`)), one ? null : slider('Version', { min: lo + 1, max: hi - 1, step: 1, value: v, show: x => nice(x), onchange: x => { v = x; where.setAttribute('x1', X(x)); where.setAttribute('x2', X(x)); } }));
        fill(acts, n >= l.most && !one ? btn('Start again', () => { lo = 0; hi = l.n; n = 0; say(out, ''); draw(); }, 'primary') : one ? null : btn('Try this version', go, 'primary'));
      };
      const go = () => { n++; const at = v, was = hi - lo, r = G.reply(lo, hi, v); lo = r.lo; hi = r.hi; draw(); if (hi - lo === 1) { say(out, `Change number ${hi} did it.`); return win(l.win, n <= l.best, `You needed ${n} tries. With exact halves, ${l.best} are enough.`); } if (n >= l.most) { sfx('bad'); return say(out, `${l.most} tries, and ${nice(hi - lo)} changes are still open. Where do you have to look, so that both answers help you equally?`, 'bad'); } sfx(r.broken ? 'bad' : 'good'); say(out, `Version ${nice(at)} ${r.broken ? 'is broken, so the fault came before it' : 'works, so the fault came after it'}. ${nice(was)} open changes became ${nice(hi - lo)}.`); };
      box.append(view, acts, out); draw(); return;
    }
    if (l.kind === 'shrink') {
      const on = new Set(range(l.orders.length)); let n = 0, last = null; const draw = () => fill(view, head(`Orders: ${on.size}`), h('div', { class: 'st-cards' }, l.orders.map((o, i) => h('button', { type: 'button', class: 'st-card', 'data-order': i, 'aria-pressed': String(on.has(i)), onclick: () => { on.has(i) ? on.delete(i) : on.add(i); sfx('tap'); last = null; draw(); } }, h('small', {}, `No. ${o[0]}`), h('b', {}, o[1]), h('span', {}, `${o[2].toLocaleString('en')} euros`)))), h('p', { class: 'st-run ' + (last === null ? '' : last ? 'no' : 'ok') }, last === null ? `Runs so far: ${n}` : [mark(!last), last ? `Run ${n}: the program stops` : `Run ${n}: all is well`]));
      const go = () => { n++; last = G.crashes(l, [...on]); draw(); if (last && on.size === l.need.length) { say(out, ''); return win(l.win, n <= l.best, `You needed ${n} runs. Take out several at once, and look what still fails.`); } sfx(last ? 'good' : 'bad'); say(out, last ? 'The fault is still there. So nothing that you took out is needed for it. Take out more.' : 'Now it runs. So something that you took out belongs to the fault. Put it back.'); };
      box.append(view, h('div', { class: 'actions' }, btn('Run it', go, 'primary')), out); draw(); return;
    }
    if (l.kind === 'line') {
      let r = 0, seen = new Set(), clean = true, done = false; const draw = () => { const bad = l.rounds[r], val = G.stations(bad); fill(view, h('p', { class: 'tick' }, `Bill ${r + 1} of ${l.rounds.length}. Looks: ${seen.size} of ${l.looks}`), h('p', { class: 'st-answer' }, G.ORDER), h('ol', { class: 'st-line' }, G.STATIONS.map((t, i) => h('li', { class: done && i === bad ? 'no' : '' }, num(i + 1), h('div', {}, h('b', {}, t), seen.has(i) || i === 7 || done && i === bad ? h('span', { class: 'mono' }, val[i]) : h('button', { type: 'button', class: 'chip small', 'data-look': i, disabled: done || seen.size >= l.looks, onclick: () => { seen.add(i); sfx('tap'); draw(); } }, 'Look what comes out')))))); fill(acts, done ? btn('Next bill', () => { r++; seen = new Set(); done = false; say(out, ''); draw(); }, 'primary') : [h('span', { class: 'soft' }, 'The first wrong station is number'), chips('Stations', range(8).map(i => [i, i + 1]), () => false, pick)]); };
      const pick = i => { const bad = l.rounds[r]; if (i !== bad) { clean = false; sfx('bad'); return say(out, i < bad ? `What comes out of station ${i + 1} is still right. Calculate it yourself.` : `Something was already wrong before station ${i + 1}. It only passes the mistake on.`, 'bad'); } done = true; draw(); if (r + 1 === l.rounds.length) { say(out, ''); fill(acts); return win(l.win, clean, 'You guessed wrong once. Look first, then decide.'); } sfx('good'); say(out, 'Yes. Everything before it was right, and everything after it only passed the mistake on.', 'good'); };
      box.append(view, acts, out); draw(); return;
    }
    let v = 1, n = 0; const least = G.runsFor(l.p, l.risk), draw = shown => { const pass = (1 - l.p) ** v * 100, k = Math.round(pass); fill(view, h('div', { class: 'stage dark mn-pic rg-pic' }, pic(360, 150, 'A hundred broken versions, and how many of them get past you', range(100).map(i => s('circle', { cx: 24 + i % 20 * 16.4, cy: 22 + Math.floor(i / 20) * 22, r: 6.5, class: shown && i < k ? 'st-dot two' : 'st-dot gone' })), text(180, 142, shown ? `${pass < 10 ? pass.toFixed(1) : k} of 100 broken versions get past you` : '100 broken versions', 'rg-small')))); };
    const go = () => { n++; draw(true); const pass = (1 - l.p) ** v; if (pass > l.risk) { sfx('bad'); return say(out, `Too few. After ${v} good ${v === 1 ? 'run' : 'runs'}, a broken version still gets past you with ${(pass * 100).toFixed(1)} percent. Each run multiplies that by 0.8.`, 'bad'); } say(out, ''); win(v === least ? l.win : `${v} runs are safe enough.`, v === least, `It also goes with fewer. Find the smallest number.`); };
    box.append(view, slider('Good runs in a row', { min: 1, max: l.most, step: 1, value: 1, onchange: x => { v = x; draw(); } }), h('div', { class: 'actions' }, btn('Then I believe it', go, 'primary')), out); draw();
  });
}

// ---------- Where to cut ----------
export function borders(root, ctx) {
  root.classList.add('steering');
  return levels(root, ctx, G.CUT_LEVELS, (box, l, win) => {
    root.level = l; const out = note(), view = h('div'); let n = 0;
    if (l.kind === 'wires' || l.kind === 'wishes') {
      const at = [...l.start], best = G.bestCut(l), W = 360 / l.boxes, w = W - (l.boxes > 2 ? 12 : 30), rows = Math.max(l.max + 1, 5), H = 40 + rows * 52;
      const draw = () => {
        const place = [], fillBox = range(l.boxes).map(() => 0); l.items.forEach((_, i) => { place[i] = [at[i] * W + W / 2, 60 + fillBox[at[i]]++ * 52]; });
        const thread = ([a, b]) => { const [x, y] = place[a], [u, v] = place[b], cross = at[a] !== at[b], side = at[a] === 0 ? -1 : 1, d = cross ? '' : side * (w / 2 + 12 + Math.abs(y - v) / 52 * 5); return s('path', { d: cross ? `M${x + (x < u ? w / 2 : -w / 2)} ${y}L${u + (x < u ? -w / 2 : w / 2)} ${v}` : `M${x + side * w / 2} ${y}Q${x + d} ${(y + v) / 2} ${u + side * w / 2} ${v}`, class: 'st-thread' + (cross ? ' cross' : '') }); };
        const piece = i => { const [x, y] = place[i], move = () => { at[i] = (at[i] + 1) % l.boxes; sfx('step'); draw(); }; return s('g', { class: 'st-piece', 'data-piece': i, tabindex: 0, role: 'button', 'aria-label': `${l.items[i]}, in part ${at[i] + 1}`, onclick: move, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); move(); } } }, s('rect', { x: x - w / 2, y: y - 22, width: w, height: 44, rx: 10 }), text(x, y + 5, l.items[i], l.boxes > 2 ? 'rg-tiny' : 'rg-small')); };
        fill(view, h('div', { class: 'stage dark mn-pic rg-pic' }, pic(360, H, `${l.items.length} pieces in ${l.boxes} parts`, range(l.boxes).map(b => [s('rect', { x: b * W + 3, y: 24, width: W - 6, height: H - 28, rx: 14, class: 'st-part' + (fillBox[b] < l.min || fillBox[b] > l.max ? ' off' : '') }), text(b * W + W / 2, 17, `Part ${b + 1}: ${fillBox[b]}`, 'tick')]), l.wires ? l.wires.map(thread) : null, l.items.map((_, i) => piece(i)))), l.wires ? h('div', { class: 'readings' }, read('Threads between the parts', G.crossing(l, at))) : h('ul', { class: 'st-list two' }, l.wishes.map((x, k) => { const t = G.touched(l, at)[k]; return row(t === 1 ? 'ok' : '', t === 1 ? mark(true) : num(t), x.name, `${x.on.map(i => l.items[i]).join(', ')}: ${t === 1 ? 'one part' : t + ' parts'}`); })));
      };
      const go = () => { n++; if (!G.allowed(l, at)) { sfx('bad'); return say(out, `Each part holds ${l.min} to ${l.max} pieces.`, 'bad'); } const v = G.score(l, at); if (v === best.v) { say(out, ''); return win(l.win, n <= 3, tries(n)); } sfx('bad'); say(out, l.kind === 'wires' ? `${v} threads run between the parts. It goes with fewer: which pieces have most to do with each other?` : `The wishes touch ${v} parts altogether. It goes with ${best.v}. Put together what the same wish touches.`, 'bad'); };
      box.append(view, h('div', { class: 'actions' }, btn('Cut like this', go, 'primary')), out); draw(); return;
    }
    if (l.kind === 'hide') {
      const on = new Set(), draw = shown => fill(view, h('ul', { class: 'st-list' }, l.decisions.map((d, i) => h('li', { class: 'st-pickrow' }, h('button', { type: 'button', class: 'chip', 'data-pick': i, 'aria-pressed': String(on.has(i)), onclick: () => { on.has(i) ? on.delete(i) : on.size < l.pick && on.add(i); sfx('tap'); draw(); } }, h('b', {}, d.name), h('span', {}, `${d.places} places know it. It changes ${d.often < 1 ? `once in ${Math.round(1 / d.often)} years` : d.often === 1 ? 'once a year' : `${d.often} times a year`}. Hiding it takes ${d.cost} ${d.cost === 1 ? 'hour' : 'hours'}.`), shown && on.has(i) ? h('em', {}, `saves ${nice(G.saves(l, d))} hours in the first year`) : null)))), h('p', { class: 'soft' }, `Changing one place takes ${l.hours} hours.`));
      const go = () => { if (on.size < l.pick) { sfx('bad'); return say(out, `Choose ${l.pick}.`, 'bad'); } n++; draw(true); const best = G.bestHide(l); if (best.every(i => on.has(i))) { say(out, ''); return win(l.win, n <= 2, tries(n)); } sfx('bad'); say(out, 'Another pair saves more. For each one: changes in a year, times the places that would not have to be touched any more, times two hours, minus the work.', 'bad'); };
      box.append(view, h('div', { class: 'actions' }, btn('Hide these two', go, 'primary')), out); draw(); return;
    }
    let v = l.start; const seen = new Map(), X = x => 34 + x / l.most * 312, Y = m => 170 - Math.min(400, m) / 400 * 150, best = G.minutes(l, G.bestSize(l));
    const draw = () => { const parts = Math.min(v, 60); fill(view, h('div', { class: 'stage dark mn-pic rg-pic' }, pic(360, 206, 'Minutes for one change, for every number of parts you tried', s('line', { x1: 34, x2: 346, y1: 170, y2: 170, class: 'gridline' }), s('line', { x1: 34, x2: 34, y1: 16, y2: 170, class: 'gridline' }), text(34, 188, '1', 'tick'), text(346, 188, l.most, 'tick', 'end'), text(190, 202, 'number of parts', 'tick'), text(40, 24, 'minutes for a change', 'tick', 'start'), [...seen].map(([x, m]) => [s('circle', { cx: X(x), cy: Y(m), r: 5, class: 'mn-dry' }), text(X(x), Y(m) - 10, Math.round(m), 'rg-tiny')]))), h('div', { class: 'readings' }, read('Lines in each part', nice(l.lines / parts)), read('Parts', v))); };
    const go = () => { n++; const m = G.minutes(l, v); seen.set(v, m); draw(); if (m <= best * 1.05) { say(out, ''); return win(l.win, n <= 5, tries(n)); } sfx('bad'); say(out, v < G.bestSize(l) ? `${Math.round(m)} minutes. Most of it goes into reading a part with ${nice(l.lines / v)} lines.` : `${Math.round(m)} minutes. Most of it goes into the many promises between the parts.`, 'bad'); };
    box.append(view, slider('Parts', { min: 1, max: l.most, step: 1, value: v, onchange: x => { v = x; draw(); } }), h('div', { class: 'actions' }, btn('Try a change', go, 'primary')), out); draw();
  });
}
