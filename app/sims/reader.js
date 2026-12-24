// Reading and writing the first programs: every level paints a picture on a board of lamps. The rules are in core/reader.js.
import { h, fill, btn, shuffle } from '../ui.js';
import { icon } from '../icons.js';
import { sfx } from '../fx.js';
import { levels, note, say } from './kit.js';
import { runner, lamps, codeLines, paint } from '../walker.js';
import { SETS, SIZE, build, judge, target, guess, casesOf } from '../core/reader.js';
export function reader(root, ctx) {
  root.classList.add('reader');
  return levels(root, ctx, SETS[ctx.build.levels[0]], (box, l, win) => {
    const want = target(l), cases = casesOf(l), out = note(), place = h('div'), acts = h('div', { class: 'actions' }); let clean = true, live = null; root.level = l; // for the tests
    const halt = () => { live?.stop(); live = null; }, caseName = v => `${l.cases.name} = ${v}`;
    const goals = () => l.cases ? h('div', { class: 'rd-cases' }, cases.map((v, i) => h('figure', {}, lamps(SIZE, { on: new Set(), want: want[i], mini: true, label: 'Goal' }), h('figcaption', {}, caseName(v))))) : lamps(SIZE, { want: want[0], label: 'Goal' });
    // Runs the finished program where the learner can watch it. With several cases, the first one that fails is shown.
    // look: running the broken program first is what a good programmer does, so it costs nothing.
    const show = (code, back, look = false) => {
      halt(); const res = judge(l, code), good = res.every(r => r.good), first = Math.max(0, res.findIndex(r => !r.good)); sfx('tap');
      const open = i => { halt(); let told = false; live = runner(res[i].code, { size: SIZE, want: want[i], onend: () => { if (told) return; told = true; if (good) { if (i === first) { say(out, ''); win(l.win, clean, 'You needed more than one try. Solve it again at the first go for the last star.'); } } else say(out, res[i].good ? 'This one works.' : res[i].error ? 'The program stopped with a mistake. Read the last sentence.' : 'Not the picture you want yet. Go back line by line and find where it goes wrong.', res[i].good ? '' : 'bad'); } });
        fill(place, l.cases ? h('div', { class: 'surerow', role: 'group', 'aria-label': 'Cases' }, res.map((r, k) => h('button', { type: 'button', class: 'chip rd-case ' + (r.good ? 'ok' : 'no'), 'aria-pressed': String(k === i), onclick: () => open(k) }, icon(r.good ? 'check' : 'close'), caseName(r.value)))) : null, live.el); live.play(); };
      if (!good && !look) clean = false; say(out, ''); fill(acts, back ? btn('Change the code', () => { halt(); say(out, ''); back(); }, 'quiet') : null, btn('To the end', () => live?.end(), 'quiet rd-end')); open(first);
    };
    const side = (...left) => fill(place, h('div', { class: 'cw' }, h('div', { class: 'cw-code' }, left), h('div', { class: 'cw-side' }, goals())));
    if (l.kind === 'predict') {
      const on = new Set(), panel = h('div', { class: 'cw-side' }), draw = () => fill(panel, lamps(SIZE, { on, label: 'Your lamps', pick: k => { on.has(k) ? on.delete(k) : on.add(k); sfx('tap'); draw(); } }));
      const edit = () => { fill(place, h('div', { class: 'cw' }, h('div', { class: 'cw-code' }, codeLines(l.code)), panel)); draw(); fill(acts, btn('Check', check, 'primary')); };
      const check = () => { if (guess(l, on)) return show(l.code); clean = false; say(out, `Not yet. ${on.size === want[0].size ? 'The number of lamps is right, but not every place.' : on.size < want[0].size ? 'Some lamps are missing.' : 'You have too many lamps.'} Go through the program line by line, or watch it run.`, 'bad'); fill(acts, btn('Check', check, 'primary'), btn('Watch it run', watch, 'quiet')); };
      const watch = () => { halt(); live = runner(l.code, { size: SIZE }); fill(place, live.el); say(out, ''); fill(acts, btn('Back to my lamps', () => { halt(); edit(); }, 'quiet')); live.play(); };
      edit();
    } else if (l.kind === 'gaps') {
      const a = l.opts.map(() => null);
      const edit = () => { side(l.code.replace('@', '…').split('\n').map((t, i) => h('div', { class: 'cw-line' }, h('i', { 'aria-hidden': 'true' }, i + 1), h('span', {}, t.split(/(«\d»)/).map(p => { const k = /^«(\d)»$/.exec(p)?.[1]; return k === undefined ? paint(p) : h('span', { class: 'rd-gap' + (a[k] === null ? '' : ' rd-set') }, a[k] === null ? '?' : l.opts[k][a[k]]); }))))); place.querySelector('.cw-side').prepend(h('div', { class: 'rd-opts' }, l.opts.map((o, k) => h('div', { class: 'surerow', role: 'group', 'aria-label': `Gap ${k + 1}` }, l.opts.length > 1 ? h('span', { class: 'soft' }, `Gap ${k + 1}`) : null, o.map((t, i) => h('button', { type: 'button', class: 'chip mono', 'data-gap': `${k}-${i}`, 'aria-pressed': String(a[k] === i), onclick: () => { a[k] = i; sfx('tap'); edit(); } }, t)))))); fill(acts, btn('Run', () => show(build(l, a), edit), 'primary', { disabled: a.includes(null) })); };
      edit();
    } else if (l.kind === 'order') {
      const all = shuffle([...l.pieces, ...l.extra]), used = []; if (l.pieces.every((p, i) => all[i] === p)) all.push(all.shift());
      const piece = (p, f, cls) => h('button', { type: 'button', class: 'rd-piece ' + cls, 'data-piece': p, onclick: () => { f(); sfx('tap'); edit(); } }, p.replace('@', '…').split('\n').map(t => h('span', {}, paint(t))));
      const edit = () => { side(h('p', { class: 'soft' }, 'Your program. Tap a piece to take it out again.'), used.length ? used.map((p, i) => piece(p, () => used.splice(i, 1), 'in')) : h('p', { class: 'rd-empty' }, 'Still empty')); place.append(h('div', { class: 'rd-rest' }, all.filter(p => !used.includes(p)).map(p => piece(p, () => used.push(p), 'out')))); fill(acts, btn('Run', () => show(build(l, used), edit), 'primary', { disabled: used.length < 2 })); };
      edit();
    } else {
      let a = null, found = false;
      const edit = () => { side(l.code.replace('@', '…').split('\n').map((t, i) => { const mine = found && i + 1 === l.at; return h('button', { type: 'button', class: 'cw-line rd-line' + (mine ? ' picked' : ''), 'data-line': i + 1, disabled: found, onclick: () => { if (i + 1 === l.at) { found = true; say(out, 'Yes, this one. What belongs there?'); sfx('good'); } else { clean = false; say(out, `Line ${i + 1} does its job. Go through the program step by step: where does it go wrong?`, 'bad'); sfx('bad'); return; } edit(); } }, h('i', { 'aria-hidden': 'true' }, i + 1), h('span', {}, paint(mine && a !== null ? t.match(/^\s*/)[0] + l.opts[a] : t))); })); if (found) place.querySelector('.cw-side').prepend(h('div', { class: 'rd-opts surerow' }, l.opts.map((t, i) => h('button', { type: 'button', class: 'chip mono', 'data-gap': `0-${i}`, 'aria-pressed': String(a === i), onclick: () => { a = i; sfx('tap'); edit(); } }, t)))); fill(acts, btn(found ? 'Run' : 'Run it to look', () => show(build(l, a), edit, a === null), found ? 'primary' : 'quiet', { disabled: found && a === null })); };
      edit();
    }
    box.append(place, acts, out); return halt;
  });
}
