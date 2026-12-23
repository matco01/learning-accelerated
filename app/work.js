// Working something out by hand. First watch one, then do one step by step, then one alone, each with new numbers.
// lesson.work: [{ name, d: difficulty, make(r) }]. make returns { q, steps: [{ t: what to work out, f: how, a: result, unit }] }. The last step is the answer.
import { h, fill, inline } from './ui.js';
import { sfx } from './fx.js';
import { keypad, close, say } from './keypad.js';
import { answer } from './store.js';
import { helped as byHand } from './core/moments.js';
import { moved, points } from './rank.js';
const line = s => h('li', {}, h('span', {}, inline(s.t)), h('b', {}, `${s.f} = ${say(s.a)} ${s.unit || ''}`.trim())), full = p => h('ol', { class: 'worked' }, p.steps.map(line));
const card = (eyebrow, p, ...kids) => h('div', { class: 'qcard workcard' }, h('p', { class: 'eyebrow' }, eyebrow), h('h1', { class: 'ask' }, inline(p.q)), kids);
const example = w => api => { const p = w.make(Math.random), list = h('ol', { class: 'worked' }); let n = 0; const more = () => { list.append(line(p.steps[n++])); n < p.steps.length ? api.cta('Next step', () => { sfx('step'); more(); }) : api.ok('Now me'); }; more(); return card('Watch one', p, list); };
const helped = (l, w, k) => api => {
  const p = w.make(Math.random), list = h('ol', { class: 'worked' }), task = h('h2', { class: 'ask small' }), clue = h('p', { class: 'soft clue', role: 'status' }), place = h('div'); let n = 0, pad, tries = 0, once = 0; api.onleave(() => pad?.stop());
  const next = () => { pad?.stop(); const s = p.steps[n]; tries = 0; fill(task, inline(s.t)); fill(clue); pad = keypad({ unit: s.unit, label: s.t.replace(/\*/g, ''), onchange: t => api.cta('Check', check, !!t && t !== '−') }); pad.el.want = s.a; fill(place, pad.el); };
  const check = () => { const s = p.steps[n]; if (close(pad.value, s.a, s.tol)) { if (!tries) once++; sfx('good'); list.append(line(s)); done(); } else if (!tries++) { sfx('bad'); fill(clue, `Not yet. This way: ${s.f}`); pad.clear(); } else { sfx('bad'); const li = line(s); li.className = 'shown'; list.append(li); done(); } };
  const done = () => { if (++n < p.steps.length) return next(); pad.stop(); fill(task); fill(clue); fill(place); const all = p.steps.length, m = answer(byHand(l, k, w.d), once / all); moved(m); api.result(once * 2 >= all, once === all ? 'Every step right' : `${once} of ${all} steps right at once`, null, null, 'Now without help', { points: points(m) }); };
  next(); return card('Now you, step by step', p, list, task, clue, place);
};
const alone = (l, w, k, again = 1) => api => {
  const p = w.make(Math.random), last = p.steps.at(-1), out = h('div');
  const check = () => { const good = close(pad.value, last.a, last.tol), t = { id: `${l.id}/work${k}`, lesson: l.id, skill: 'numbers', d: w.d || 1200, guess: 0, w: 1 }, m = answer(t, good); moved(m); pad.lock(); if (!good && again) api.add(alone(l, w, k, again - 1)); fill(out, good ? null : full(p)); api.result(good, good ? 'Right, and all by yourself' : `It is ${say(last.a)} ${last.unit || ''}`.trim(), good ? `${last.f} = ${say(last.a)} ${last.unit || ''}`.trim() : 'Compare your way with the steps. Then you get one more.', null, undefined, { points: points(m) }); };
  const pad = keypad({ unit: last.unit, onchange: t => api.cta('Check', check, !!t && t !== '−') }); pad.el.want = last.a; api.onleave(pad.stop);
  return card('On your own', p, out, pad.el);
};
export const workCards = (l, short = false) => (l.work || []).flatMap((w, k) => short ? [alone(l, w, k)] : [example(w), helped(l, w, k), alone(l, w, k)]);
