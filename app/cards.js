// The kinds of cards a lesson, a practice round or a checkpoint can show.
import { h, fill, inline, rich, btn, shuffle } from './ui.js';
import { icon } from './icons.js';
import { sfx } from './fx.js';
import { scenePlayer, preview } from './film.js';
import { answer, tried } from './store.js';
import { byId } from './content/index.js';
import { bank } from './content/bank.js';
import { picOf, peek } from './sheet.js';
import { runner, codeLines } from './walker.js';
import { withWords } from './words.js';
import { moved, points } from './rank.js';
import { brief } from './deck.js';
const head = (eyebrow, q) => [eyebrow ? h('p', { class: 'eyebrow' }, eyebrow) : null, h('h1', { class: 'ask' }, inline(q))];
const shake = b => { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); sfx('bad'); };

// Answer buttons. Calls chosen(index) once.
export function options(list, right, chosen, { mix = false } = {}) {
  const order = mix ? shuffle(list.map((_, i) => i)) : list.map((_, i) => i), box = h('div', { class: 'opts', role: 'group', 'aria-label': 'Answers' });
  order.forEach((i, k) => box.append(h('button', { type: 'button', class: 'opt', 'data-key': String(k + 1), 'data-i': String(i), onclick: e => { [...box.children].forEach((b, j) => { b.disabled = true; if (order[j] === right) b.classList.add('right'); }); if (right !== null && i !== right) e.currentTarget.classList.add('wrong'); if (right === null) e.currentTarget.setAttribute('aria-pressed', 'true'); chosen(i); } }, h('kbd', { 'aria-hidden': 'true' }, String(k + 1)), h('span', {}, inline(list[i])))));
  box.show = () => [...box.children].forEach((b, j) => { b.disabled = true; if (order[j] === right) b.classList.add('right'); });
  box.want = right; return box; // want is for the tests
}
// Saying "I don't know" costs less than a wrong answer. So nobody has to guess, and the app learns more.
export const honest = (api, box, tell) => api.wait('Continue', btn("I don't know", () => { box.show(); tell(); }, 'quiet giveup'));
// onresult may return extras for the footer, such as the points won. giveup: offers "I don't know".
// onresult gets null instead of true or false then.
export const optionCard = ({ eyebrow, q, o, a, y, more, pre, mix, giveup = false }, onresult = () => {}) => api => {
  const box = options(o, a, i => { const good = i === a, extra = onresult(good, i); api.result(good, good ? 'Right' : 'Not quite', y, more, undefined, extra || {}); }, { mix });
  if (giveup) honest(api, box, () => { const extra = onresult(null); api.result(false, 'Now you know', y || `It is: ${o[a]}`, more, undefined, { ...extra, open: true }); });
  return h('div', { class: 'qcard' }, head(eyebrow, q), pre ? h('pre', { class: 'codebox' }, pre) : null, box);
};

const kinds = {
  pick(c, api, done) { const box = options(c.o, c.a, i => done(i === c.a), { mix: true }); if (c.giveup) honest(api, box, () => done(null, 'Now you know')); return box; },
  num(c, api, done) {
    const log = c.log, pos = v => log ? Math.log(v / c.min) / Math.log(c.max / c.min) : (v - c.min) / (c.max - c.min), val = p => { const v = log ? c.min * (c.max / c.min) ** p : c.min + p * (c.max - c.min); return log ? Number(v.toPrecision(2)) : Math.round(v); }, fmt = v => `${v.toLocaleString('en')} ${c.unit}`.trim();
    let p = 0.5; const now = h('output', { class: 'bignum' }, fmt(val(p))), mark = h('i', { class: 'truth-mark', hidden: true }, h('b', {}, fmt(c.a))), input = h('input', { type: 'range', min: 0, max: 1000, value: 500, 'aria-label': 'Your guess', oninput: e => { p = e.target.value / 1000; now.textContent = fmt(val(p)); input.style.setProperty('--v', p * 100 + '%'); } });
    api.cta('Check', () => { input.disabled = true; mark.hidden = false; const x = pos(c.a) * 100; mark.style.left = x + '%'; mark.classList.toggle('atleft', x < 12); mark.classList.toggle('atright', x > 88); const v = val(p), off = log ? Math.max(v / c.a, c.a / v) : 0, near = log ? off <= 3 : Math.abs(v - c.a) <= (c.max - c.min) * 0.07; done(near, near ? 'Close enough' : off > 50 ? 'Far off, so you will remember it' : 'Not quite'); });
    return h('div', { class: 'guessnum' }, now, h('div', { class: 'track' }, input, mark), h('div', { class: 'trackends' }, h('span', {}, fmt(c.min)), h('span', {}, fmt(c.max))));
  },
  order(c, api, done) {
    let picked = [], miss = false; const pool = shuffle(c.items); if (pool.every((x, i) => x === c.items[i])) pool.push(pool.shift()); const list = h('ol', { class: 'slots' }), rest = h('div', { class: 'pool' });
    const draw = () => { fill(list, c.items.map((_, i) => h('li', { class: picked[i] ? 'full' : i === picked.length ? 'now' : '' }, picked[i] || ''))); fill(rest, pool.filter(x => !picked.includes(x)).map((x, k) => h('button', { type: 'button', class: 'chip', 'data-key': String(k + 1), onclick: e => { if (x === c.items[picked.length]) { sfx('tap'); picked.push(x); draw(); if (picked.length === c.items.length) done(!miss, miss ? 'In order now' : 'Right'); } else { miss = true; shake(e.currentTarget); } } }, x))); };
    draw(); return h('div', { class: 'ordering' }, h('p', { class: 'how' }, 'Tap them in order. What comes first?'), list, rest);
  },
  match(c, api, done) {
    let from = 0, miss = false; const ok = new Set(), right = shuffle(c.pairs.map(p => p[1])), box = h('div', { class: 'match' });
    const draw = () => fill(box, h('div', {}, c.pairs.map(([l], i) => h('button', { type: 'button', class: `chip pair ${ok.has(i) ? 'n' + i : ''}`, disabled: ok.has(i), 'aria-pressed': String(from === i), onclick: () => { from = i; sfx('tap'); draw(); } }, l))), h('div', {}, right.map(r => { const i = c.pairs.findIndex(p => p[1] === r); return h('button', { type: 'button', class: `chip pair ${ok.has(i) ? 'n' + i : ''}`, disabled: ok.has(i), onclick: e => { if (from === i) { ok.add(i); sfx('tap'); from = c.pairs.findIndex((_, k) => !ok.has(k)); draw(); if (ok.size === c.pairs.length) done(!miss, miss ? 'All matched' : 'Right'); } else { miss = true; shake(e.currentTarget); } } }, r); })));
    draw(); return h('div', {}, h('p', { class: 'how' }, 'Pick one on the left, then its partner on the right.'), box);
  },
  sort(c, api, done) {
    const items = shuffle(c.items); let n = 0, miss = 0; const piles = [[], []], box = h('div', { class: 'sorting' });
    const put = i => { const [t, a] = items[n], good = a === i; if (!good) miss++; sfx(good ? 'tap' : 'bad'); piles[a].push([t, good]); n++; draw(); if (n === items.length) done(!miss, miss ? `${items.length - miss} of ${items.length} right` : 'All right'); };
    const draw = () => fill(box, h('div', { class: 'sortspot' }, n < items.length ? h('p', { class: 'sortcard' }, items[n][0]) : h('p', { class: 'sortcard empty' }, 'All sorted')), h('div', { class: 'bins' }, c.bins.map((b, i) => h('div', {}, h('button', { type: 'button', class: 'bin', 'data-key': String(i + 1), disabled: n >= items.length, onclick: () => put(i) }, b), h('ul', {}, piles[i].map(([t, g]) => h('li', { class: g ? '' : 'moved' }, t)))))));
    draw(); return box;
  },
};
// more is the study section behind the task.
export const taskCard = (c, { eyebrow, more } = {}, onresult = () => {}) => api => { const root = h('div', { class: 'qcard' }, head(eyebrow, c.q)); root.want = c; root.append(kinds[c.type](c, api, (good, title) => { const extra = onresult(good); api.result(!!good, title || (good ? 'Right' : 'Not quite'), c.y, more, undefined, { ...extra, open: good === null || !!extra?.open }); })); return root; };

// A claim: true or false.
export const truthCard = (c, { eyebrow, more } = {}, onresult = () => {}) => api => {
  const box = h('div', { class: 'opts two verdicts' }); ['True', 'False'].forEach((t, i) => box.append(h('button', { type: 'button', class: 'opt', 'data-key': String(i + 1), 'data-i': String(i), onclick: e => { const good = i === c.a; [...box.children].forEach((b, k) => { b.disabled = true; if (k === c.a) b.classList.add('right'); }); if (!good) e.currentTarget.classList.add('wrong'); const extra = onresult(good); api.result(good, good ? 'Right' : c.a ? 'It is false' : 'It is true', c.y, more, undefined, extra || {}); } }, h('kbd', { 'aria-hidden': 'true' }, String(i + 1)), h('span', {}, t)))); box.want = c.a;
  if (c.giveup) { box.show = () => [...box.children].forEach((b, k) => { b.disabled = true; if (k === c.a) b.classList.add('right'); }); honest(api, box, () => { const extra = onresult(null); api.result(false, c.a ? 'It is false' : 'It is true', c.y, more, undefined, { ...extra, open: true }); }); }
  return h('div', { class: 'qcard' }, h('p', { class: 'eyebrow' }, eyebrow ? eyebrow + ': true or false?' : 'True or false?'), h('h1', { class: 'ask claim' }, inline(c.q)), box);
};

// One section explained: a picture, three short lines one after the other, and what it is like. again: after a mistake, all lines at once.
export const explainCard = (l, j, again = false) => api => {
  const s = bank[l.id].steps[j], scene = picOf(l, j), pic = scene && preview(scene), list = h('ul', { class: 'lines' }), like = h('p', { class: 'likeline' }); let n = 0; if (pic) api.onleave(pic.stop);
  const more = () => { list.append(withWords(h('li', {}, inline(s.l[n])), l, j)); n++; if (n === s.l.length) { like.textContent = s.k; list.classList.add('all'); api.ok('Got it'); } else api.cta('Next', () => { sfx('step'); more(); }); };
  if (again) while (n < s.l.length) more(); else more();
  return h('div', { class: 'explain' + (pic ? '' : ' nopic') }, again ? h('p', { class: 'eyebrow' }, 'Look at it once more') : null, h('h1', { class: 'ask' }, l.study[j].h), pic ? h('div', { class: 'explainpic' }, pic.el) : null, list, like);
};

// A small first step: one idea in one to three sentences, and one example. c is an entry of content/basics.js or of the field basics of a lesson. The top of basics.js explains it.
// First it is only shown (learnCard). Its easy question comes some cards later in a quick check (checkCard), with the example but without the explanation.
// Everything is on one card (basicCard) when it was missed, and when a program should be predicted before it runs.
const example = (c, api) => {
  if (c.draw) { const pic = preview({ say: '', d: c.d || 4, draw: c.draw }); api.onleave(pic.stop); return h('div', { class: 'explainpic' }, pic.el); }
  if (c.eq) return h('p', { class: 'eqline' }, [c.eq].flat().map(t => h('span', {}, inline(t))));
  if (c.row) return h('dl', { class: 'rowline' }, c.row.map(([a, b]) => h('div', {}, h('dt', {}, inline(a)), h('dd', {}, inline(b)))));
  if (c.bars) { const top = Math.max(...c.bars.map(b => b[1])); return h('ul', { class: 'barline' }, c.bars.map(([t, v, s]) => h('li', {}, h('span', {}, t), h('i', { style: `width:${Math.max(1, v / top * 100)}%` }), h('b', {}, s ?? String(v))))); }
  return null;
};
export const learnCard = (l, c) => api => {
  let spot; if (c.code) { const r = runner(c.code, {}); api.onleave(r.stop); spot = r.el; } else spot = example(c, api);
  api.ok('Got it'); return h('div', { class: 'qcard basic' }, h('p', { class: 'eyebrow' }, 'Step by step'), h('h1', { class: 'ask' }, inline(c.h)), withWords(h('p', { class: 'basictext' }, inline(c.t)), l), spot);
};
export const checkCard = (c, eyebrow, onresult = () => {}) => api => {
  const box = options(c.o, c.a, i => { const good = i === c.a; api.result(good, good ? 'Right' : 'Not quite', c.y, null, undefined, onresult(good) || {}); }, { mix: true });
  honest(api, box, () => api.result(false, 'Now you know', c.y, null, undefined, { ...onresult(null), open: true }));
  return h('div', { class: 'qcard basic' }, h('p', { class: 'eyebrow' }, eyebrow), h('h1', { class: 'ask' }, inline(c.q)), c.code ? h('div', { class: 'cw' }, h('div', { class: 'cw-code' }, codeLines(c.code))) : example(c, api), box);
};
export const basicCard = (l, c, onresult = () => {}, again = false) => api => {
  const spot = h('div'), show = run => { const r = runner(c.code, { hint: c.guess ? '' : undefined }); api.onleave(r.stop); fill(spot, r.el); if (run) r.play(); };
  if (c.code) c.guess ? fill(spot, h('div', { class: 'cw' }, h('div', { class: 'cw-code' }, codeLines(c.code)))) : show(); else fill(spot, example(c, api));
  const box = options(c.o, c.a, i => { const good = i === c.a, extra = onresult(good); if (c.code && c.guess) show(true); api.result(good, good ? 'Right' : 'Not quite', c.y, null, undefined, extra || {}); }, { mix: true });
  return h('div', { class: 'qcard basic' }, h('p', { class: 'eyebrow' }, again ? 'Once more' : 'Try it'), h('h1', { class: 'ask' }, inline(c.h)), withWords(h('p', { class: 'basictext' }, inline(c.t)), l), spot, h('h2', { class: 'ask small' }, inline(c.q)), box);
};

// A rated question from the pool. pick() is called when the card is shown, so that it can depend on the answers before.
// w: how much the answer says about the learner. safe: somebody is still learning, so nothing is at stake. after(good, t, move, api) is called with the result.
export const ask = (pick, { eyebrow, w = 1, safe = false, after = () => {} } = {}) => api => {
  const t = pick(), c = { ...t.make(Math.random), giveup: true }, l = byId[t.lesson], label = eyebrow ? eyebrow(t) : l.short, sec = l.study[/\/task(\d+)$/.exec(t.id)?.[1]], full = sec ? () => [h('h3', {}, sec.h), rich(sec.t)] : null;
  // Without help and without a guess, an answer also checks the rating itself.
  const done = good => { if (safe) { tried(t, good); after(!!good, t, null, api); return { open: !good }; } const m = answer(t, !!good, { guess: c.type === 'option' ? 1 / c.o.length : t.guess, w: w * t.w * (good === null ? 0.5 : 1), check: w >= 1 && (good === null ? 'open' : true) }); moved(m); after(!!good, t, m, api); return { points: points(m), link: good ? null : h('button', { type: 'button', class: 'link', onclick: () => peek(l) }, 'Look at the sheet') }; };
  const [y, more] = c.why ? brief(c.why) : [c.y]; return (c.type === 'truth' ? truthCard(c, { eyebrow: label }, done) : c.type !== 'option' ? taskCard(c, { eyebrow: label, more: full }, done) : optionCard({ ...c, eyebrow: label, y, more, mix: !c.fixed }, done))(api);
};

export const sceneCard = (scene, eyebrow, onresult = () => {}) => api => {
  const quiz = h('div'), p = scenePlayer(scene, { onend: () => ready() }); let open = false; api.onleave(p.stop);
  const ready = () => { if (open) return; open = true; if (!scene.ask) return api.ok(); api.wait(); fill(quiz, h('h2', { class: 'ask small' }, scene.ask), options(scene.options, scene.right, i => { const extra = onresult(i === scene.right); api.result(i === scene.right, i === scene.right ? 'Right' : 'Not quite', scene.why, null, 'Show me', extra || {}); })); quiz.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  api.cta(scene.ask ? 'Skip to the question' : 'Skip', () => { p.skip(); scene.ask ? ready() : api.next(); }, true, null, 'quiet'); return h('div', { class: 'scenecard' }, h('h1', { class: 'sr' }, eyebrow || 'Watch'), p.el, quiz);
};
export const photoCard = p => api => { const out = h('div'); api.cta('Show the answer', () => { sfx('flip'); fill(out, h('p', { class: 'answerline' }, p.look[1])); api.ok(); }); return h('figure', { class: 'photocard' }, h('div', { class: 'photoframe' }, h('img', { src: 'media/' + p.file, alt: p.alt })), h('figcaption', {}, h('p', { class: 'soft' }, p.text), h('h1', { class: 'ask small' }, p.look[0]), out, h('a', { class: 'credit', href: p.page, target: '_blank', rel: 'noopener noreferrer' }, `Photo: ${p.by}, ${p.lic}`))); };

// Recall: think first, then turn the card and be honest.
export const flipCard = (card, grade) => api => {
  const inner = h('div', { class: 'flip' }, h('div', { class: 'face' }, h('span', { class: 'from' }, icon(card.lesson.id), card.lesson.short), h('h1', { class: 'ask' }, card.q), h('p', { class: 'soft' }, 'Say the answer in your head, or out loud. Then turn the card.')), h('div', { class: 'face back', 'aria-hidden': 'true' }, h('p', { class: 'from' }, card.q), h('div', { class: 'backtext' }, rich(card.a))));
  const g = v => () => { grade(v); api.next(); };
  const turn = () => { inner.classList.add('turned'); inner.lastChild.removeAttribute('aria-hidden'); sfx('flip'); api.actions(btn('Forgot', g('forgot'), 'grade forgot', { 'data-key': '1' }), btn('Hard', g('hard'), 'grade hard', { 'data-key': '2' }), btn('Knew it', g('good'), 'grade knew', { 'data-key': '3' })); };
  inner.addEventListener('click', () => { if (!inner.classList.contains('turned')) turn(); }); api.cta('Turn the card', turn); return h('div', { class: `flipwrap ${card.lesson.track}` }, inner);
};
export { head, brief };
