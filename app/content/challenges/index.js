// Open challenges, one or more for each unit. A challenge has a goal and limits, but no steps. Its rules and how it is judged are in core/designs.js.
// id, unit, name, time, about. uses: the lessons it needs, which all win by it. from: the lesson an idea is filed under.
// make(r)      the numbers of one round, from a random number generator. Everybody gets other ones.
// goal(v)      one or two sentences.
// limits(v)    3 to 5 of them: { id, name, want: what is asked for, ok(m), got(m): what was measured }
// bench        which workbench it is designed on: kit, gates, blocks or table, see sims/open.js, which also says what else each of them needs. Without it: the circuit board
// level(v)     the board of the circuit simulator, with prices. measure(v, parts) runs the design and returns what was measured as m.
// best         what makes one design better than another: key of the value in m, of(m), from(v) the limit, top(v) the best design we know, say(x) in words. low: true when less is better
// predict      what is asked before the first test: q, unit, of(m)
// plan(v)      the decisions of an engineer, asked one after the other in the first challenge: { id, name, q, kind: 'pick' (o, a), 'many' (items: [text, needed]) or 'number' (a, unit, how, tol, nudge: said after a first wrong answer), why }
// hints(v)     three, from a nudge to the way itself
// ways         the ways we know: { id, name, is(parts), say }
// known(v)     the parts of the best design we know, and because(v) why it is good. test/challenges.test.js checks that it keeps all limits, whatever the numbers are.
import dusk from './dusk.js';
import radio from './radio.js';
import voice from './voice.js';
import sun from './sun.js';
import digit from './digit.js';
import votes from './votes.js';
import chip from './chip.js';
import link from './link.js';
import calm from './calm.js';
import sweep from './sweep.js';
import store from './store.js';
import shop from './shop.js';
import ship from './ship.js';
import tiny from './tiny.js';
import clinic from './clinic.js';
import itself from './itself.js';
import names from './names.js';
import helper from './helper.js';
export const challenges = [sun, dusk, radio, voice, digit, votes, chip, link, calm, sweep, store, shop, ship, tiny, itself, names, helper, clinic];
export const challengeById = Object.fromEntries(challenges.map(c => [c.id, c]));
// The open challenges that need a topic, and those of a unit.
export const challengesFor = id => challenges.filter(c => c.uses.includes(id)), challengesOf = unit => challenges.filter(c => c.unit === unit);
