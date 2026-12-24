// The moments of a lesson that count for the rating and are not questions from the pool: guesses, film questions, games.
// d: how hard it is, on the scale of the questions. guess: the chance of getting it without knowing. w: how much it says about the learner.
// Right after an explanation an answer says less than later and without help, so w is below 1 there.
export const W = { task: 0.8, retry: 0.35, why: 0.8, chain: 0.8, trap: 0.8 };
const of = (l, id, skill, d, guess, w) => ({ id: `${l.id}/${id}`, lesson: l.id, skill, d, guess, w });
// Before a lesson nothing can be lost. A right guess counts, and the surer somebody was, the more.
export const SURENESS = { 25: 0.15, 50: 0.5, 75: 0.8, 95: 1 };
export const guessed = (l, sure) => of(l, 'guess', 'causes', 1000, 1 / l.play.guess.o.length, SURENESS[sure] ?? 0.5);
export const scene = (l, i, options) => of(l, 'scene' + i, 'facts', 820, 1 / options, 0.6);
// A small first step: one word or one idea, asked right after it was shown. It is easy, so it says little.
export const basic = (l, i, options) => of(l, 'basic' + i, 'facts', 720, 1 / options, 0.3);
export const ground = l => of(l, 'ground', 'causes', 1080, 0.25, 0.6);
// The decision of an inventor. Nobody can know it for sure, but whoever understood the lesson sees which way makes sense.
export const maker = l => of(l, 'maker', 'apply', 1120, 1 / l.maker.o.length, 0.6);
export const trap = l => of(l, 'trap', 'errors', 1000, 0.25, W.trap);
// A calculation with help. level 1: only the last step is missing. level 2: everything after the first step. It counts by the share of steps that were right at once.
export const helped = (l, k, d = 1200, level = 2) => of(l, 'help' + k, 'numbers', d - (level === 1 ? 250 : 150), 0, level === 1 ? 0.4 : 0.6);
// d of a code mission: how hard it is, for the first ones with a single line to write.
// Games. The prediction is a question of its own. Solving it shows that you can build it, and the best solution shows more.
export const predicted = (l, k, options) => of(l, k + '/predict', 'apply', 1000, 1 / options, 0.6);
export const solved = (l, k, code, d = 1350) => code ? of(l, k + '/solved', 'build', d, 0, 1.2) : of(l, k + '/solved', 'build', 920, 0.25, 1.2);
export const best = (l, k) => of(l, k + '/best', 'build', 1200, 0.2, 1);
