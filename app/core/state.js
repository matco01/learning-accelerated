// The saved state: its shape, its conversion from older versions, and what counts as learned.
import { newCard } from './review.js';
import { blankRating, blend, DEEP } from './rating.js';
import { mergeShop } from './shops.js';
export const STAGES = [
  { id: 'guess', name: 'Guess', about: 'Commit to an answer first' },
  { id: 'discover', name: 'Discover', about: 'See it move, and answer as you go' },
  { id: 'play', name: 'Play', about: 'Do it with your own hands' },
  { id: 'dig', name: 'Dig', about: 'Ask why until you hit the bottom' },
  { id: 'teach', name: 'Teach', about: 'Put it into your own words, out loud' },
  { id: 'invent', name: 'Invent', about: 'Break a rule and see what follows' },
];
export const NEEDED = ['guess', 'discover', 'play', 'dig', 'teach'];
export const blank = () => ({ version: 2, lessons: {}, cards: {}, ideas: [], questions: [], lab: { solved: {}, circuits: {}, sims: {} }, drills: {}, units: {}, log: {}, stars: {}, settings: {}, rating: blankRating(), asked: {}, climb: { best: 0, runs: 0 }, shops: {} });
export const isState = x => !!x && typeof x === 'object' && (x.version === 1 || x.version === 2) && !!x.lessons && typeof x.lessons === 'object' && !!x.cards && Array.isArray(x.ideas) && Array.isArray(x.questions);
export const key = b => `${b.kind}-${b.id}${b.levels ? '-' + b.levels[0] : ''}`;

// Version 1 had other steps and typed answers. Everything is kept, and finished steps stay finished.
export function upgrade(old, lessons) {
  const b = blank(), s = { ...b, ...structuredClone(old), lab: { ...b.lab, ...structuredClone(old.lab || {}) } };
  if (old.version === 2) return fillRating(s, lessons);
  s.version = 2;
  for (const l of lessons) {
    const r = s.lessons[l.id]; if (!r) continue;
    const done = b => !!r.builds?.[key(b)]?.done;
    r.done = { guess: !!r.grade, discover: !!r.studied, play: l.builds.some(done) && l.builds.filter(b => r.builds?.[key(b)]).every(done), dig: l.whys.every((_, i) => r.whys?.[i]?.seen) && !!r.endGuess, teach: !!r.explainDone, invent: !!r.challenged };
    for (const x of l.builds) if (done(x)) s.stars[key(x)] ||= 1;
  }
  return s;
}
// Subjects and the three sides of grasping are rated since version 0.4. Older saves start from what they already know about the learner.
function fillRating(s, lessons) {
  const R = s.rating; if (R.subjects) return s; R.subjects = {}; R.grasp = {};
  for (const t of new Set(lessons.map(l => l.track))) { const x = blend(lessons.filter(l => l.track === t).map(l => R.topics[l.id])); if (x) R.subjects[t] = x; }
  const deep = blend(DEEP.map(k => R.skills[k])); if (deep) R.grasp.deep = deep; return s;
}
export const record = (s, id) => { const r = (s.lessons[id] ||= {}); r.done ||= {}; r.builds ||= {}; r.whys ||= []; return r; };
export const doneCount = (s, id) => STAGES.filter(x => s.lessons[id]?.done?.[x.id]).length;
export const nextStage = (s, id) => STAGES.findIndex(x => !s.lessons[id]?.done?.[x.id]);
// Marks a stage as done. When all the needed ones are, the lesson is learned and its questions start coming back.
export function finishStage(s, l, stage, today, cards, now = new Date()) {
  const r = record(s, l.id); r.done[stage] = true;
  if (r.doneAt || !NEEDED.every(x => r.done[x])) return false;
  r.doneAt = now.toISOString(); for (const c of cards) s.cards[c.id] ||= newCard(today); return true;
}
// Puts the progress of two devices together. Nothing that was learned on either of them is lost, and doing it twice changes nothing.
// Where the two disagree, the one with more behind it counts: more stages, more answers, more repetitions. a wins when they are equal.
export function merge(a, b, lessons, cardsOf, today) {
  const out = structuredClone(a), other = structuredClone(b), keys = (x, y) => [...new Set([...Object.keys(x || {}), ...Object.keys(y || {})])];
  const each = (x, y, f) => Object.fromEntries(keys(x, y).map(k => [k, x?.[k] === undefined ? y[k] : y?.[k] === undefined ? x[k] : f(x[k], y[k])])), more = by => (x, y) => by(y) > by(x) ? y : x, early = (x, y) => !x ? y : !y ? x : x < y ? x : y, count = x => x?.n || 0;
  const list = (x, y) => [...x, ...y.filter(i => !x.some(j => j.id === i.id))].map(i => { const j = y.find(k => k.id === i.id); return j && (j.result || j.answer || '').length > (i.result || i.answer || '').length ? j : i; }).sort((i, j) => (j.at || '') < (i.at || '') ? -1 : 1);
  out.lessons = each(a.lessons, other.lessons, (x, y) => {
    const n = r => Object.values(r.done || {}).filter(Boolean).length + (r.doneAt ? 10 : 0), [best, rest] = n(y) > n(x) ? [y, x] : [x, y], r = { ...rest, ...best };
    r.done = each(x.done, y.done, (p, q) => p || q); r.builds = each(best.builds, rest.builds, (p, q) => q.done && !p.done ? q : p); const at = early(x.doneAt, y.doneAt); if (at) r.doneAt = at;
    r.whys = Array.from({ length: Math.max(x.whys?.length || 0, y.whys?.length || 0) }, (_, i) => best.whys?.[i]?.seen ? best.whys[i] : rest.whys?.[i] || best.whys?.[i] || {});
    const notes = [best.note, rest.note].map(t => (t || '').trim()).filter(Boolean); if (notes.length) r.note = notes.length > 1 && !notes[0].includes(notes[1]) && !notes[1].includes(notes[0]) ? notes.sort().join('\n') : notes.sort((p, q) => q.length - p.length)[0]; return r;
  });
  out.cards = each(out.cards, other.cards, more(c => c.seen || 0)); out.drills = each(out.drills, other.drills, more(count)); out.asked = each(out.asked, other.asked, more(q => q[0] + q[2] / 1e6));
  out.ideas = list(out.ideas, other.ideas); out.questions = list(out.questions, other.questions); out.stars = each(a.stars, other.stars, Math.max);
  out.units = each(a.units, other.units, (x, y) => ({ best: Math.max(x.best || 0, y.best || 0), passed: !!(x.passed || y.passed), at: early(x.at, y.at) }));
  out.shops = each(a.shops, other.shops, mergeShop);
  out.log = each(a.log, other.log, (x, y) => each(x, y, Math.max)); out.climb = { best: Math.max(a.climb.best, other.climb.best), runs: Math.max(a.climb.runs, other.climb.runs) };
  out.lab = { solved: { ...other.lab.solved, ...a.lab.solved }, circuits: { ...other.lab.circuits, ...a.lab.circuits }, sims: { ...other.lab.sims, ...a.lab.sims } };
  out.settings = { ...other.settings, ...a.settings }; const own = [...new Set([...(a.settings.problems || []), ...(other.settings.problems || [])])]; if (own.length) out.settings.problems = own;
  const R = a.rating, Q = other.rating, big = structuredClone(more(count)(R, Q)); out.rating = { ...big, peak: Math.max(R.peak, Q.peak), topics: each(R.topics, Q.topics, more(count)), skills: each(R.skills, Q.skills, more(count)), subjects: each(R.subjects, Q.subjects, more(count)), grasp: each(R.grasp, Q.grasp, more(count)) };
  // A lesson can become complete only by putting both halves together.
  for (const l of lessons) { const r = out.lessons[l.id]; if (!r?.done || r.doneAt) continue; if (NEEDED.every(x => r.done[x])) finishStage(out, l, 'teach', today, cardsOf(l)); }
  return structuredClone(out);
}
export const DRILLS_NEEDED = 5;
export function addDrill(s, id, right) { const d = (s.drills[id] ||= { n: 0, right: 0, last: [] }); d.n++; if (right) d.right++; d.last = [...d.last, right ? 1 : 0].slice(-DRILLS_NEEDED); }
// Three honest signs of knowing something: finished it, solved fresh problems, still remembered it weeks later.
export function strength(s, l, cards) {
  const d = s.drills[l.id], mine = cards.map(c => s.cards[c.id]);
  return { learned: !!s.lessons[l.id]?.doneAt, practised: !!d && d.last.length >= DRILLS_NEEDED && d.last.reduce((a, b) => a + b, 0) >= DRILLS_NEEDED - 1, lasting: mine.length > 0 && mine.every(c => c && c.step >= 4) };
}
export function addLog(s, day, what, n = 1) { const d = (s.log[day] ||= {}); d[what] = (d[what] || 0) + n; }
