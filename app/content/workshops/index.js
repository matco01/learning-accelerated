// The workshops: one thing to build at the end of a unit, in several steps. The id is the id of the unit.
// Everything the learner decides is kept in one object d, and every step can use what came before.
// name, about, time, from (the lesson an idea is filed under), uses (lessons), end(d) the title at the end,
// caption(has) and draw(g, d, t, has) make the picture, 480 by 200. has(id) says whether a step is done.
// Kinds of steps:
//   set     one value to choose: key, label, min, max, step, start, show(v), button, and maybe word(v) and tone(v) for a colour
//   number  worked out by hand: q, unit, a(d) the answer, how(d) the calculation, tol, skillAt the lesson it is rated under, d its difficulty
//   sim     a game: sim(d) says which one, take(d, data) keeps what was built, sol(d) places the parts of a circuit board
//   idea    one sentence of one's own, with sparks as a start. It goes to the forge.
// Every number and game has three hints, from a nudge to the way itself. why is shown after the step, row(d) is a line of the data sheet.
// more: where the numbers come from, shown at the end.
// Texts can be functions of d.
import matter from './matter.js';
import circuits from './circuits.js';
export const shops = [matter, circuits];
export const shopById = Object.fromEntries(shops.map(w => [w.id, w]));
export const graded = w => w.steps.filter(s => s.kind === 'number' || s.kind === 'sim');
