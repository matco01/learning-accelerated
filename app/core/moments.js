// Learning and testing are two different things in a lesson. Until the last stage nothing can be lost: answers there only show what was understood, see tried in store.js.
// What counts are the questions of the last stage. This file has everything else that counts: a right guess before the lesson, games that were won, and calculations of a problem set.
// d: how hard it is, on the scale of the questions. guess: the chance of getting it without knowing. w: how much it says about the learner.
// PROVE: the questions of the last stage come without help and after a break, and they stand for the whole lesson. So each of them says more than a single question in between.
// Tried with simulated learners: with 1.5 the points after weeks are about the same as before, when every answer of a lesson counted. The points of one topic right after its lesson are a little less exact, and a recall evens that out.
export const PROVE = 1.5;
// Until version 0.18 questions right after an explanation counted too. This is only for old saves, which are calculated again.
export const W = { task: 0.8, why: 0.8 };
const of = (l, id, skill, d, guess, w) => ({ id: `${l.id}/${id}`, lesson: l.id, skill, d, guess, w });
// Before a lesson nothing can be lost. A right guess counts, and the surer somebody was, the more.
export const SURENESS = { 25: 0.15, 50: 0.5, 75: 0.8, 95: 1 };
export const guessed = (l, sure) => of(l, 'guess', 'causes', 1000, 1 / l.play.guess.o.length, SURENESS[sure] ?? 0.5);
export const ground = l => of(l, 'ground', 'causes', 1080, 0.25, 0.6);
// A calculation with help. level 1: only the last step is missing. level 2: everything after the first step. It counts by the share of steps that were right at once.
export const helped = (l, k, d = 1200, level = 2) => of(l, 'help' + k, 'numbers', d - (level === 1 ? 250 : 150), 0, level === 1 ? 0.4 : 0.6);
// d of a code mission: how hard it is, for the first ones with a single line to write.
// Games. Solving one shows that you can build it, and the best solution shows more. The prediction before it is a guess, so it no longer counts. It is only for old saves.
export const predicted = (l, k, options) => of(l, k + '/predict', 'apply', 1000, 1 / options, 0.6);
export const solved = (l, k, code, d = 1350) => code ? of(l, k + '/solved', 'build', d, 0, 1.2) : of(l, k + '/solved', 'build', 920, 0.25, 1.2);
export const best = (l, k) => of(l, k + '/best', 'build', 1200, 0.2, 1);
// Where the learning stops for a quick check. flow says for each card whether a section ends with it. Explaining comes first, at least LEAST cards of it, and never so that only a few are left over.
const LEAST = 4;
export function stops(flow) { const out = []; let from = 0; flow.forEach((end, i) => { if (end && i + 1 - from >= LEAST && flow.length - i - 1 >= LEAST) { out.push(i + 1); from = i + 1; } }); return [...out, flow.length]; }
