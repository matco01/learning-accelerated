// Simulated learners, to see whether the rating and the coach do what they should. Run: node tools/learners.mjs
// A learner has a real ability in every topic and really forgets. The app sees only right and wrong answers, like with a person.
// The learner is a model with my assumptions: it shows whether the parts fit together, not how people learn.
import * as R from '../app/core/rating.js';
import { toRecall } from '../app/core/coach.js';
import { PROVE } from '../app/core/moments.js';
import { choose, remember } from '../app/core/bank.js';
import { rng } from '../app/core/drills.js';
import { lessons } from '../app/content/index.js';
import { poolOf } from '../app/content/bank.js';
const L = x => 1 / (1 + 10 ** (-x / 400)), byId = Object.fromEntries(lessons.map(l => [l.id, l]));
// What somebody answers in one lesson while learning. It teaches, but the app does not count it: [kind of thinking, difficulty, chance of guessing right].
const LEARN = [['facts', 820, 1 / 3], ['facts', 1040, .1], ['facts', 820, 1 / 3], ['numbers', 1040, .1], ['apply', 980, 1 / 3], ['apply', 980, 1 / 3], ['numbers', 1000, 0], ['numbers', 1200, 0], ['causes', 940, 1 / 3], ['causes', 1030, 1 / 3], ['causes', 1120, 1 / 3], ['causes', 1210, 1 / 3], ['causes', 1300, 1 / 3], ['causes', 1080, .25], ['causes', 980, .02], ['errors', 1000, .25]];
// What counts before the last stage: a game that was solved, and solved in the best way. The last number is the weight.
export const LESSON = [['build', 950, .1, 1.2], ['build', 1200, .1, 1]], LAST = 10;
// talent: the ability after a lesson, on the scale of the questions. weak: { kind or topic: how much worse }.
export function learner(talent, seed, weak = {}) {
  const r = rng(seed), bell = () => { let x = 0; for (let i = 0; i < 6; i++) x += r(); return (x - 3) / .707; }, s = { rating: R.blankRating(), asked: {} }, mind = {}, time = { min: 0 };
  const kept = (m, day) => Math.max(.25, (1 + 19 / 81 * Math.max(0, day - m.day) / m.s) ** -.5), knows = (id, k, d, day) => mind[id] ? kept(mind[id], day) * L(mind[id].a + mind[id].off[k] - d) : L(talent - 500 - d);
  // The points this learner really deserves in a topic, without open challenges: the share of all questions that will be known in a month, from easy to hard, of all kinds. now: the share known today.
  const now = (id, day) => mind[id] ? R.KINDS.reduce((a, k) => a + R.asked(k) * R.SKILLS[k].ladder.reduce((x, d) => x + knows(id, k, d, day), 0) / R.SKILLS[k].ladder.length, 0) : 0, real = (id, day) => now(id, day + R.MONTH);
  // counts: whether the app takes the answer into account. The learner learns from it in any case.
  const answer = (q, day, counts = true) => {
    const good = r() < q.guess + (1 - q.guess - .03) * knows(q.lesson, q.skill, q.d, day), m = mind[q.lesson], out = counts ? R.rate(s, q, good ? 1 : 0, day) : null; time.min += .45;
    if (m) { m.a += good ? 3 : 8; if (day > m.day) { m.open = [m.s, kept(m, day), 0]; m.day = day; } if (good && m.open) { m.open[2] = Math.min(1, m.open[2] + .4); m.s = Math.max(m.s, m.open[0] * R.longer(m.open[0], m.open[1]) ** m.open[2]); } } return out;
  };
  const round = (ids, n, day) => { const pool = ids.flatMap(id => poolOf(byId[id])), now = [], before = R.total(s.rating, day); let last = null; for (let i = 0; i < n; i++) { const t = choose(pool, s, day, { now, last, r }), good = answer({ ...t, check: true }, day).good; remember(s, t.id, good, day); now.push(t.id); last = t; } return R.total(s.rating, day) - before; };
  // The last stage: every kind of thinking once, the least proven one first, then whatever is still unclear.
  const prove = (id, day) => { const pool = poolOf(byId[id]), T = s.rating.topics[id], now = [], kinds = R.KINDS.filter(k => k !== 'build').sort((a, b) => R.tested(T, a) - R.tested(T, b)); let last = null; for (let i = 0; i < LAST; i++) { const t = choose(kinds[i] ? pool.filter(t => t.skill === kinds[i]) : pool, s, day, { now, last, r }), good = answer({ ...t, w: (t.w ?? 1) * PROVE, check: true }, day).good; remember(s, t.id, good, day); now.push(t.id); last = t; } };
  const lesson = (id, day) => { mind[id] = { a: talent + bell() * 110 - (weak[id] || 0), off: Object.fromEntries(R.KINDS.map(k => [k, bell() * 90 - (weak[k] || 0)])), s: 2.5 * Math.exp(bell() * .3), day }; LEARN.forEach(([skill, d, guess]) => answer({ lesson: id, skill, d, guess }, day, false)); LESSON.forEach(([skill, d, guess, w]) => answer({ lesson: id, skill, d, guess, w }, day)); prove(id, day); time.min += 7; };
  const recall = (day, most = 5) => { const due = toRecall(s, day).slice(0, most); for (const x of due) round([x.id], 3, day); return due.length; };
  return { s, mind, time, lesson, round, recall, real, now, answer, all: day => Object.keys(mind).reduce((a, id) => a + real(id, day), 0) };
}
if (process.argv[1]?.endsWith('learners.mjs')) {
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length, days = [7, 28, 60, 90];
  console.log('One new lesson a day for 36 days, then nothing new. Points really deserved / points shown:');
  for (const talent of [900, 1100, 1300]) for (const way of ['with recall', 'lessons only']) {
    const out = {}; let min = 0, high = 0, n = 0;
    for (let seed = 1; seed <= 4; seed++) { const w = learner(talent, seed * 101); for (let d = 0; d <= 90; d++) { if (way === 'with recall') w.recall(1000 + d); if (d < 36) w.lesson(lessons[d].id, 1000 + d); if (days.includes(d)) { (out[d] ||= []).push([w.all(1000 + d), R.total(w.s.rating, 1000 + d)]); for (const id of Object.keys(w.mind)) { n++; if (R.pointsOf(w.s.rating.topics[id], 1000 + d) > w.real(id, 1000 + d) + 1) high++; } } } min += w.time.min / 4; }
    console.log(`ability ${talent}, ${way.padEnd(12)}: ${days.map(d => `day ${d}: ${mean(out[d].map(x => x[0])).toFixed(0)}/${mean(out[d].map(x => x[1])).toFixed(0)}`).join('  ')}  ${min.toFixed(0)} minutes, shown too high in ${(high / n * 100).toFixed(0)}%`);
  }
}
