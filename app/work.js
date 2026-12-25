// Working something out by hand, each time with new numbers and with as much help as fits: core/help.js decides it for every topic.
// lesson.work: [{ name, d: difficulty, make(r) }]. make returns { q, steps: [{ t: what to work out, f: how, a: result, unit }] }. The last step is the answer.
import { h, fill, inline, btn } from './ui.js';
import { sfx } from './fx.js';
import { keypad, close, say } from './keypad.js';
import { state, today, answer, tried, save } from './store.js';
import { helped as byHand } from './core/moments.js';
import { HELP, ALONE, helpOf, solvedOne } from './core/help.js';
import { hardOf } from './core/bank.js';
import { options } from './cards.js';
import { moved, points, knownIn } from './rank.js';
const line = s => h('li', {}, h('span', {}, inline(s.t)), h('b', {}, `${s.f} = ${say(s.a)} ${s.unit || ''}`.trim())), full = p => h('ol', { class: 'worked' }, p.steps.map(line)), typed = t => !!t && t !== '−';
const helpIn = id => helpOf(state, id, knownIn(id), today());
// Five dots: how much of the problem is the learner's own.
const dots = l => h('p', { class: 'helpdots' }, h('span', { 'aria-hidden': 'true' }, HELP.map((_, i) => h('i', { class: i <= l ? 'on' : '' }))), HELP[l].say);
// A number and its unit stay on one line.
const tight = q => q.replace(/(\d) (?=[munpkMGµ]?(?:Ω|V|A|W|F|H|Hz|J|s|m|%)(?:[\s,.?!:;)]|$))/g, '$1\u00a0');
// A problem of several sentences: first the situation, then the question on its own in large type. Whatever follows the question belongs to the situation.
export const parts = q => { const all = q.split(/(?<=[.?!])\s+(?=[A-Z\d])/), n = all.findLastIndex(s => s.endsWith('?')); return n < 0 || q.length < 110 ? ['', q] : [all.filter((_, i) => i !== n).join(' '), all[n]]; };
const card = (l, level, name, q, ...kids) => { const [given, asked] = parts(tight(q)); return h('div', { class: 'qcard workcard', 'data-help': level }, h('p', { class: 'eyebrow' }, name ? `${l.short}: ${name}` : l.short), dots(level), given ? h('p', { class: 'given' }, inline(given)) : null, h('h1', { class: 'ask' }, inline(asked)), kids); };
// What is wrong with a number, as far as the number itself shows it.
export const diagnose = (v, a) => { const near = [10, 100, 1000, 1e6].find(q => close(v / a, q, 0.05) || close(v / a, 1 / q, 0.05)); return near ? `The digits are right, but you are off by a factor of ${near.toLocaleString('en')}. Look at the units.` : close(v, 1 / a, 0.03) ? 'Upside down: you divided the wrong way round.' : close(v, -a, 0.03) ? 'Right size, wrong sign.' : v > a ? 'Too much.' : 'Too little.'; };
// A hard problem from the pool as an open one: the answer is typed instead of chosen. Some answers are words, and then it stays a choice.
function hardOne(l) { const list = hardOf(l), i = Math.floor(Math.random() * list.length), f = list[i]; if (!f) return null; const p = f(Math.random), m = p.o[p.a].match(/^([−-]?[\d,]*\.?\d+)\s?([^\d]*)$/), a = m && Number(m[1].replace(/,/g, '').replace('−', '-')); return { ...p, d: f.d || 1400, id: `${l.id}/work-hard${i}`, num: m && Number.isFinite(a) && a !== 0 ? { a, unit: m[2].trim() } : null }; }

// In a lesson somebody is still learning (safe): nothing is at stake there, and a mistake looks like a step on the way.
const count = (safe, t, score, opts) => { if (!safe) return answer(t, score, opts); tried(t, score >= 0.5); return null; };
// One problem. k: which one of the lesson, or a problem of the unit. on(result, m) is called once: 'watched', 'right' or 'wrong'.
export const problem = (l, k, level, on = () => {}, safe = false) => api => {
  const own = typeof k === 'object', w = own ? k : l.work[k % l.work.length], key = own ? '-' + w.id : k % l.work.length, top = level === HELP.length - 1, hard = top && !own && hardOne(l), d = w.d || 1200; if (hard) return alone(api, l, hard, on, '', safe);
  const p = w.make(Math.random), last = p.steps.length - 1; if (top && own) return alone(api, l, { id: `${l.id}/work${key}`, d, q: p.q, y: '', steps: p.steps, num: p.steps[last] }, on, w.name, safe);
  if (level === 0) { const list = h('ol', { class: 'worked' }); let n = 0; const more = () => { list.append(line(p.steps[n++])); if (n <= last) return api.cta('Next step', () => { sfx('step'); more(); }); on('watched'); api.ok('Now me'); }; more(); return card(l, level, w.name, p.q, list); }
  if (level < ALONE) return stepwise(api, l, w, key, p, level === 1 ? last : 1, level, on, safe);
  // The whole problem. A hint shows the way of the next step without its result. The last one gives the solution away, so then the problem does not count.
  const end = p.steps[last], result = `${end.f} = ${say(end.a)} ${end.unit || ''}`.trim(), clue = h('ol', { class: 'worked clues' }), msg = h('p', { class: 'soft clue', role: 'status' }), out = h('div'); let hints = 0, tries = 0, over = false, judged = false, text = '';
  const acts = () => { if (!over) api.cta('Check', check, typed(text), hints <= last ? btn(hints ? 'Another hint' : 'Hint', hint, 'quiet') : null); };
  // Only the first answer counts, right or wrong.
  const judge = (score, what) => { if (judged) return null; judged = true; const m = score === null ? null : count(safe, { id: `${l.id}/work${key}`, lesson: l.id, skill: 'numbers', d, guess: 0, w: hints ? 0.7 : 1 }, score); moved(m); on(what, m); return m; };
  const hint = () => { sfx('tap'); const s = p.steps[hints]; clue.append(h('li', { class: 'shown' }, h('span', {}, inline(s.t)), h('b', {}, hints === last ? result : s.f))); if (hints++ < last) return acts(); over = true; pad.lock(); judge(null, 'wrong'); api.result(false, 'Now you have the whole way', safe ? 'The next one is like it.' : 'With the last hint it does not count. The next one is like it.', null, undefined, { open: true }); };
  const finish = good => { over = true; pad.lock(); const m = judge(good ? 1 - 0.3 * hints / (last + 1) : 0, good ? 'right' : 'wrong'); if (!good) fill(out, full(p)); api.result(good, !good ? `It is ${say(end.a)} ${end.unit || ''}`.trim() : tries ? 'Right at the second try' : hints ? 'Right' : 'Right, and all by yourself', good ? result : 'Compare your way with the steps.', null, undefined, { points: points(m), open: safe && !good }); };
  // After the first wrong answer there is one more try, with a word about what is wrong.
  const check = () => { const good = close(pad.value, end.a, end.tol); if (good || tries) return finish(good); tries++; sfx(safe ? 'tap' : 'bad'); fill(msg, points(judge(0, 'wrong')), ` Not yet. ${diagnose(pad.value, end.a)}`); pad.clear(); };
  const pad = keypad({ unit: end.unit, minus: end.a < 0, onchange: t => { text = t; acts(); } }); pad.el.want = end.a; api.onleave(pad.stop); return card(l, level, w.name, p.q, clue, out, pad.el, msg);
};
// Step by step. The first steps are given, from: the step where the learner takes over.
function stepwise(api, l, w, key, p, from, level, on, safe) {
  const list = h('ol', { class: 'worked' }, p.steps.slice(0, from).map(line)), task = h('h2', { class: 'ask small' }), clue = h('p', { class: 'soft clue', role: 'status' }), place = h('div'), own = p.steps.length - from; let n = from, pad, tries = 0, once = 0; api.onleave(() => pad?.stop());
  const next = () => { pad?.stop(); const s = p.steps[n]; tries = 0; fill(task, inline(s.t)); fill(clue); pad = keypad({ unit: s.unit, label: s.t.replace(/\*/g, ''), minus: s.a < 0, onchange: t => api.cta('Check', check, typed(t)) }); pad.el.want = s.a; fill(place, pad.el); };
  const check = () => { const s = p.steps[n]; if (close(pad.value, s.a, s.tol)) { if (!tries) once++; sfx('good'); list.append(line(s)); done(); } else if (!tries++) { sfx('bad'); fill(clue, `Not yet. ${diagnose(pad.value, s.a)} This way: ${s.f}`); pad.clear(); } else { sfx('bad'); const li = line(s); li.className = 'shown'; list.append(li); done(); } };
  const done = () => { if (++n < p.steps.length) return next(); pad.stop(); fill(task); fill(clue); fill(place); const all = once === own, well = all || once * 2 >= own && own > 1, m = count(safe, byHand(l, key, w.d, level), once / own); moved(m); on(all ? 'right' : 'wrong', m); api.result(well, own === 1 ? (all ? 'Right' : 'Now you know the step') : all ? 'Every step right' : `${once} of ${own} steps right at once`, null, null, undefined, { points: points(m), open: safe && !well }); };
  next(); return card(l, level, w.name, p.q, list, task, clue, place);
}
// Without any help: a hard problem that needs the same idea in another way.
function alone(api, l, p, on, name = '', safe = false) {
  const out = h('div');
  const t = { id: p.id, lesson: l.id, skill: 'numbers', d: p.d, guess: p.num ? 0 : 1 / p.o.length, w: 1 }, done = good => { const m = count(safe, t, good); moved(m); on(good ? 'right' : 'wrong', m); if (p.steps) fill(out, full(p)); api.result(good, good ? 'Right, without any help' : `It is ${p.o ? p.o[p.a] : `${say(p.num.a)} ${p.num.unit || ''}`.trim()}`, p.y, null, undefined, { points: points(m), open: safe && !good }); };
  if (!p.num) { api.wait(); return card(l, HELP.length - 1, '', p.q, options(p.o, p.a, i => done(i === p.a))); }
  const check = () => { pad.lock(); done(close(pad.value, p.num.a, p.num.tol)); }, pad = keypad({ unit: p.num.unit, minus: p.num.a < 0, onchange: v => api.cta('Check', check, typed(v)) }); pad.el.want = p.num.a; api.onleave(pad.stop); return card(l, HELP.length - 1, name, p.q, out, pad.el);
}
// One problem of a unit's set. Whoever has watched one gets the next one to solve, a little of it alone.
export const setProblem = (l, w, on) => api => problem(l, w, helpIn(l.id), (result, m) => { const next = solvedOne(state, l.id, knownIn(l.id), today(), result); save(); if (result === 'watched') api.then(problem(l, w, next, (x, q) => { solvedOne(state, l.id, knownIn(l.id), today(), x); save(); on(x, q); })); else on(result, m); })(api);
// Problems in a lesson, one after the other, with nothing at stake, until two were solved without the steps, or after MOST. The next one always fits the result of the last one.
const MOST = 6; export function workRun(l, { most = MOST, aim = 2, first = 0 } = {}) {
  if (!l.work?.length) return []; let n = 0, own = 0, k = first;
  const one = level => api => problem(l, k, level, (result, m) => { const next = solvedOne(state, l.id, knownIn(l.id), today(), result); save(); n++; if (level >= ALONE && result === 'right') own++; if (result !== 'watched') k++; if (own < aim && n < most) api.then(one(next)); }, true)(api);
  return [api => one(helpIn(l.id))(api)];
}
