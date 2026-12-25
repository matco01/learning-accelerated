// The saved state: its shape, its conversion from older versions, and what counts as learned.
import { blankRating, rate, total, knownOf, tested, stay, lasts, KINDS } from './rating.js';
import { dayNumber, INTERVALS } from './review.js';
import { mergeShop } from './shops.js';
import { mergeDesign } from './designs.js';
import { mergeHelp } from './help.js';
import * as M from './moments.js';
export const STAGES = [
  { id: 'guess', name: 'Start', about: 'What it is about, and what it is good for' },
  { id: 'discover', name: 'Discover', about: 'See it and understand it, step by step' },
  { id: 'play', name: 'Play', about: 'Do it with your own hands' },
  { id: 'dig', name: 'Dig', about: 'Ask why until you hit the bottom' },
  { id: 'teach', name: 'Teach', about: 'Put it into your own words, out loud' },
  { id: 'invent', name: 'Invent', about: 'Break a rule and see what follows' },
  { id: 'prove', name: 'Prove', about: 'Without help. Here it counts' },
];
export const NEEDED = ['guess', 'discover', 'play', 'dig', 'teach', 'prove'];
// Who can answer this many of 100 questions about a topic today has learned it, on whatever way.
export const PROVEN = 40;
export const blank = () => ({ version: 5, lessons: {}, cards: {}, ideas: [], questions: [], lab: { solved: {}, circuits: {}, sims: {} }, drills: {}, units: {}, log: {}, stars: {}, settings: {}, rating: blankRating(), asked: {}, climb: { best: 0, runs: 0 }, shops: {}, friends: [], me: {}, help: {}, designs: {} });
export const isState = x => !!x && typeof x === 'object' && [1, 2, 3, 4, 5].includes(x.version) && !!x.lessons && typeof x.lessons === 'object' && !!x.cards && Array.isArray(x.ideas) && Array.isArray(x.questions);
export const key = b => `${b.kind}-${b.id}${b.levels ? '-' + b.levels[0] : ''}`;

// Version 1 had other steps and typed answers. Version 2 had another rating. Everything is kept, and finished steps stay finished.
// poolOf(lesson) gives the questions of a lesson, to know how hard the answered ones were.
export function upgrade(old, lessons, poolOf = () => [], today = dayNumber()) {
  const b = blank(), s = { ...b, ...structuredClone(old), lab: { ...b.lab, ...structuredClone(old.lab || {}) } };
  // Version 0.7 of the app had duels, a level test and questions from studies for one day. Nothing of what somebody learned is in these fields.
  delete s.duels; delete s.world; delete s.rating.level; for (const [id, T] of Object.entries(s.rating.topics || {})) { delete T.g; delete T.lv; if (!T.n) delete s.rating.topics[id]; }
  s.friends = s.friends.filter(f => f.id && f.later);
  // Until version 0.15 the number was the plain sum of all topics. Nothing in the save changes, only how the number is shown. R.was is the number the learner knew.
  if (old.version === 5) { const R = s.rating; if (!R.scale) { R.scale = 1; if (R.n) R.was = total(R, today); } return s; }
  s.version = 5; if (old.version >= 3) return reweigh(s, old.version); if (old.version === 2) return replay(s, lessons, poolOf);
  for (const l of lessons) {
    const r = s.lessons[l.id]; if (!r) continue;
    const done = b => !!r.builds?.[key(b)]?.done;
    r.done = { guess: !!r.grade, discover: !!r.studied, play: l.builds.some(done) && l.builds.filter(b => r.builds?.[key(b)]).every(done), dig: l.whys.every((_, i) => r.whys?.[i]?.seen) && !!r.endGuess, teach: !!r.explainDone, invent: !!r.challenged };
    for (const x of l.builds) if (done(x)) s.stars[key(x)] ||= 1;
  }
  return replay(s, lessons, poolOf);
}
// Until version 3 the points said what somebody knew on that day, and not what will be left in a month. Until version 4 the six kinds of thinking had these weights, and nothing was for open challenges.
// Ability and memory stay as they are, and the past is put on the new scale, so that the line does not jump. R.was is the number the learner knew: the start page explains the change once.
const WEIGHTS = { facts: 18, causes: 20, numbers: 14, apply: 20, errors: 14, build: 14 };
function reweigh(s, from) {
  const R = s.rating = { ...blankRating(), ...s.rating, v: 5 }, day = R.days.at(-1)?.[0], all = Object.values(R.topics); if (from === 3) for (const T of all) delete T.open;
  const then = all.reduce((a, T) => a + Math.round(KINDS.reduce((x, k) => x + WEIGHTS[k] * tested(T, k), 0) * (from === 3 ? stay : lasts)(T, day)), 0), k = then ? total(R, day) / then : 1, on = x => Math.round(x * k) || 0; if (then) R.was ??= then;
  // Cards of others were written with the old weights too. They stay until a new one comes, but are marked.
  for (const f of s.friends) f.old = true;
  R.days = R.days.map(([d, v, n, won, lost]) => [d, on(v), n, on(won), on(lost)]); R.line = R.line.map(on); R.peak = on(R.peak); for (const r of Object.values(s.lessons)) delete r.was; return s;
}
// Until version 2 only a few questions counted. The save still knows most of what happened in the lessons, so all of it is rated now, in the order of the days.
// The old rating is on another scale. It is kept, but not used any more.
function replay(s, lessons, poolOf) {
  const old = s.rating, days = Object.keys(s.log).map(Number), all = []; s.rating = blankRating(); if (old?.n) s.rating.before = { r: Math.round(old.r), n: old.n, peak: old.peak, days: old.days };
  for (const l of lessons) {
    const r = s.lessons[l.id] || {}, own = Object.entries(s.asked).filter(([id]) => id.startsWith(l.id + '/')), at = r.doneAt ? dayNumber(new Date(r.doneAt)) : Math.max(0, ...own.map(x => x[1][2])) || Math.max(0, ...days), add = (q, score, day = at) => day && all.push({ q, score, day, nr: all.length });
    if (r.grade === 'right' && r.pick !== undefined) add(M.guessed(l, r.confidence), 1);
    const pool = Object.fromEntries((r.done || own.length ? poolOf(l) : []).map(t => [t.id, t]));
    // Tasks that were done before every answer was written down: the ones still missing were wrong, the others right.
    if (r.done?.discover && !own.length) for (let j = 0; pool[`${l.id}/task${j}`]; j++) add({ ...pool[`${l.id}/task${j}`], w: 0.6 }, r.miss?.includes(j) ? 0 : 1);
    for (const b of l.builds) { const k = key(b), x = r.builds?.[k], p = l.play.predict[k]; if (!x?.done) continue; if (p && p.a !== null && x.pick !== undefined) add(M.predicted(l, k, p.o.length), x.pick === p.a ? 1 : 0); add(M.solved(l, k, b.kind === 'code'), 1); }
    l.play.whys.forEach((o, i) => { const k = o.indexOf(r.whys?.[i]?.text), t = pool[`${l.id}/why${i}`]; if (k >= 0 && t) add({ ...t, w: M.W.why }, k ? 0 : 1); });
    if (r.endGuess && r.done?.dig) add(M.ground(l), r.endGuess === l.end ? 1 : 0);
    for (const [id, [n, right, day, last]] of own) { const t = pool[id] || (/work|shop/.test(id) ? { lesson: l.id, skill: 'numbers', d: 1200, guess: 0 } : null); if (!t) continue; const list = Array.from({ length: Math.min(n, 6) }, (_, i) => i < Math.min(n, 6) * (1 - right / n) ? 0 : 1); if (!last) list.reverse(); for (const x of list) add({ ...t, w: /task/.test(id) ? M.W.task : 1 }, x, day); }
  }
  all.sort((a, b) => a.day - b.day || a.nr - b.nr); for (const x of all) rate(s, x.q, x.score, x.day);
  // Old cards say how long something was already remembered.
  for (const l of lessons) { const T = s.rating.topics[l.id], mine = Object.entries(s.cards).filter(([id, c]) => id.startsWith(l.id + ':') && c.seen).map(x => x[1]); if (!T || !mine.length) continue; const gap = c => INTERVALS[Math.max(0, Math.min(c.step, INTERVALS.length) - 1)]; T.s = Math.max(T.s, mine.reduce((a, c) => a + gap(c), 0) / mine.length); T.day = Math.max(T.day, ...mine.map(c => c.due - gap(c))); }
  return s;
}
export const record = (s, id) => { const r = (s.lessons[id] ||= {}); r.done ||= {}; r.builds ||= {}; r.whys ||= []; return r; };
export const doneCount = (s, id) => STAGES.filter(x => s.lessons[id]?.done?.[x.id]).length;
export const nextStage = (s, id) => STAGES.findIndex(x => !s.lessons[id]?.done?.[x.id]);
// Marks a stage as done. The lesson is learned when all the needed ones are, or when somebody proves enough without them.
export function finishStage(s, l, stage, today, now = new Date()) {
  const r = record(s, l.id); r.done[stage] = true;
  if (r.doneAt || !NEEDED.every(x => r.done[x]) && !(stage === 'prove' && knownOf(s.rating.topics[l.id], today) >= PROVEN)) return false;
  r.doneAt = now.toISOString(); return true;
}
// Puts the progress of two devices together. Nothing that was learned on either of them is lost, and doing it twice changes nothing.
// Where the two disagree, the one with more behind it counts: more stages, more answers, more repetitions. a wins when they are equal.
export function merge(a, b, lessons, today) {
  const out = structuredClone(a), other = structuredClone(b), keys = (x, y) => [...new Set([...Object.keys(x || {}), ...Object.keys(y || {})])];
  const each = (x, y, f) => Object.fromEntries(keys(x, y).map(k => [k, x?.[k] === undefined ? y[k] : y?.[k] === undefined ? x[k] : f(x[k], y[k])])), more = by => (x, y) => by(y) > by(x) ? y : x, early = (x, y) => !x ? y : !y ? x : x < y ? x : y, count = x => x?.n || 0;
  const list = (x, y) => [...x, ...y.filter(i => !x.some(j => j.id === i.id))].map(i => { const j = y.find(k => k.id === i.id); return j && (j.result || j.answer || '').length > (i.result || i.answer || '').length ? j : i; }).sort((i, j) => (j.at || '') < (i.at || '') ? -1 : 1);
  out.lessons = each(a.lessons, other.lessons, (x, y) => {
    const n = r => Object.values(r.done || {}).filter(Boolean).length + (r.doneAt ? 10 : 0), [best, rest] = n(y) > n(x) ? [y, x] : [x, y], r = { ...rest, ...best };
    r.done = each(x.done, y.done, (p, q) => p || q); r.builds = each(best.builds, rest.builds, (p, q) => q.done && !p.done ? q : p); const at = early(x.doneAt, y.doneAt); if (at) r.doneAt = at;
    r.whys = Array.from({ length: Math.max(x.whys?.length || 0, y.whys?.length || 0) }, (_, i) => best.whys?.[i]?.seen ? best.whys[i] : rest.whys?.[i] || best.whys?.[i] || {});
    const notes = [best.note, rest.note].map(t => (t || '').trim()).filter(Boolean); if (notes.length) r.note = notes.length > 1 && !notes[0].includes(notes[1]) && !notes[1].includes(notes[0]) ? notes.sort().join('\n') : notes.sort((p, q) => q.length - p.length)[0];
    // How a lesson felt: [answer, day] for each of the two questions. The newer answer counts.
    if (x.felt || y.felt) r.felt = each(x.felt, y.felt, more(f => f[1])); return r;
  });
  out.cards = each(out.cards, other.cards, more(c => c.seen || 0)); out.drills = each(out.drills, other.drills, more(count)); out.asked = each(out.asked, other.asked, more(q => q[0] + q[2] / 1e6));
  out.ideas = list(out.ideas, other.ideas); out.questions = list(out.questions, other.questions); out.stars = each(a.stars, other.stars, Math.max);
  out.units = each(a.units, other.units, (x, y) => ({ best: Math.max(x.best || 0, y.best || 0), passed: !!(x.passed || y.passed), at: early(x.at, y.at), ...(x.sets || y.sets ? { sets: Math.max(x.sets || 0, y.sets || 0), setDay: Math.max(x.setDay || 0, y.setDay || 0) } : {}) }));
  out.shops = each(a.shops, other.shops, mergeShop); out.designs = each(a.designs, other.designs, mergeDesign); out.help = each(a.help, other.help, mergeHelp);
  out.log = each(a.log, other.log, (x, y) => each(x, y, Math.max)); out.climb = { best: Math.max(a.climb.best, other.climb.best), runs: Math.max(a.climb.runs, other.climb.runs) };
  out.lab = { solved: { ...other.lab.solved, ...a.lab.solved }, circuits: { ...other.lab.circuits, ...a.lab.circuits }, sims: { ...other.lab.sims, ...a.lab.sims } };
  out.settings = { ...other.settings, ...a.settings }; const own = [...new Set([...(a.settings.problems || []), ...(other.settings.problems || [])])]; if (own.length) out.settings.problems = own;
  // Every topic comes from the device where more was answered about it.
  const R = a.rating, Q = other.rating; out.rating = { ...structuredClone(more(count)(R, Q)), peak: Math.max(R.peak, Q.peak), topics: each(R.topics, Q.topics, more(count)) };
  // Open challenges from both devices count, whichever of them knows more about a topic.
  for (const [id, T] of Object.entries(out.rating.topics)) { const o = each(R.topics[id]?.o, Q.topics[id]?.o, Math.max); if (Object.keys(o).length) T.o = o; }
  out.friends = [...a.friends, ...other.friends.filter(f => !a.friends.some(g => g.id === f.id))].map(f => { const g = other.friends.find(x => x.id === f.id); return g && g.day > f.day ? g : f; });
  // One person is the same person for others on all devices, so both devices have to choose the same number.
  const [first = {}, second = {}] = [a.me, other.me].sort((x, y) => (x.id || '~') < (y.id || '~') ? -1 : 1), name = first.name || second.name; out.me = { ...second, ...first, ...(name && { name }) };
  // A lesson can become complete only by putting both halves together.
  for (const l of lessons) { const r = out.lessons[l.id]; if (!r?.done || r.doneAt) continue; if (NEEDED.every(x => r.done[x])) finishStage(out, l, 'teach', today); }
  return structuredClone(out);
}
export function addDrill(s, id, right) { const d = (s.drills[id] ||= { n: 0, right: 0, last: [] }); d.n++; if (right) d.right++; d.last = [...d.last, right ? 1 : 0].slice(-5); }
export function addLog(s, day, what, n = 1) { const d = (s.log[day] ||= {}); d[what] = (d[what] || 0) + n; }
