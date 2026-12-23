// Problems that mix the lessons of a unit. Each unit that has some gets a problem set on the map: one problem for each lesson, with as much help as the learner needs there.
// { id, name, from: the lesson it counts for, uses: what it needs, d: difficulty, make(r) }. make returns the same as the worked examples of a lesson: { q, steps: [{ t, f, a, unit, tol }] }.
import circuits from './circuits.js';
export const problems = { circuits };
