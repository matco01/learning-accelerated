// Problems that mix the lessons of a unit. Every unit has a problem set on the map: one problem for each lesson and at least four, with as much help as the learner needs there.
// { id, name, from: the lesson it counts for, uses: what it needs, d: difficulty, make(r) }. make returns the same as the worked examples of a lesson: { q, steps: [{ t, f, a, unit, tol }] }.
// The question asks for the result of the last step: with little help, nothing else is typed. A unit with fewer than four lessons needs two problems for each.
import matter from './matter.js';
import circuits from './circuits.js';
import switches from './switches.js';
import machine from './machine.js';
import logic from './logic.js';
import programs from './programs.js';
import systems from './systems.js';
import steer from './steer.js';
import learning from './learning.js';
import language from './language.js';
import real from './real.js';
import data from './data.js';
export const problems = { matter, circuits, switches, machine, logic, programs, systems, steer, learning, language, real, data };
