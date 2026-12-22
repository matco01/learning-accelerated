// The saved state: its shape, its conversion from older versions, and what counts as learned.
import { newCard } from './review.js';
import { blankRating } from './rating.js';
export const STAGES = [
  { id: 'guess', name: 'Guess', about: 'Commit to an answer first' },
  { id: 'discover', name: 'Discover', about: 'See it move, and answer as you go' },
  { id: 'play', name: 'Play', about: 'Do it with your own hands' },
  { id: 'dig', name: 'Dig', about: 'Ask why until you hit the bottom' },
  { id: 'teach', name: 'Teach', about: 'Put it into your own words, out loud' },
  { id: 'invent', name: 'Invent', about: 'Break a rule and see what follows' },
];
export const NEEDED = ['guess', 'discover', 'play', 'dig', 'teach'];
export const blank = () => ({ version: 2, lessons: {}, cards: {}, ideas: [], questions: [], lab: { solved: {}, circuits: {}, sims: {} }, drills: {}, units: {}, log: {}, stars: {}, settings: {}, rating: blankRating(), asked: {}, climb: { best: 0, runs: 0 } });
export const isState = x => !!x && typeof x === 'object' && (x.version === 1 || x.version === 2) && !!x.lessons && typeof x.lessons === 'object' && !!x.cards && Array.isArray(x.ideas) && Array.isArray(x.questions);
export const key = b => `${b.kind}-${b.id}${b.levels ? '-' + b.levels[0] : ''}`;

// Version 1 had other steps and typed answers. Everything is kept, and finished steps stay finished.
export function upgrade(old, lessons) {
  const b = blank(), s = { ...b, ...structuredClone(old), lab: { ...b.lab, ...structuredClone(old.lab || {}) } };
  if (old.version === 2) return s;
  s.version = 2;
  for (const l of lessons) {
    const r = s.lessons[l.id]; if (!r) continue;
    const done = b => !!r.builds?.[key(b)]?.done;
    r.done = { guess: !!r.grade, discover: !!r.studied, play: l.builds.some(done) && l.builds.filter(b => r.builds?.[key(b)]).every(done), dig: l.whys.every((_, i) => r.whys?.[i]?.seen) && !!r.endGuess, teach: !!r.explainDone, invent: !!r.challenged };
    for (const x of l.builds) if (done(x)) s.stars[key(x)] ||= 1;
  }
  return s;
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
export const DRILLS_NEEDED = 5;
export function addDrill(s, id, right) { const d = (s.drills[id] ||= { n: 0, right: 0, last: [] }); d.n++; if (right) d.right++; d.last = [...d.last, right ? 1 : 0].slice(-DRILLS_NEEDED); }
// Three honest signs of knowing something: finished it, solved fresh problems, still remembered it weeks later.
export function strength(s, l, cards) {
  const d = s.drills[l.id], mine = cards.map(c => s.cards[c.id]);
  return { learned: !!s.lessons[l.id]?.doneAt, practised: !!d && d.last.length >= DRILLS_NEEDED && d.last.reduce((a, b) => a + b, 0) >= DRILLS_NEEDED - 1, lasting: mine.length > 0 && mine.every(c => c && c.step >= 4) };
}
export function addLog(s, day, what, n = 1) { const d = (s.log[day] ||= {}); d[what] = (d[what] || 0) + n; }
