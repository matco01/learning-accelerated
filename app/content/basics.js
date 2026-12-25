// Small first steps for each lesson: every word and every idea that a lesson needs, before it needs it. Nobody has to know anything, and whoever does only taps.
// { at or after: number of the film scene it comes before or right after, or sec: number of the section whose explanation it comes before, h: heading, t: one to three short sentences,
//   one example: code (a program to go through line by line), eq (one line or several, large), row ([word, what it means] side by side), bars ([name, value, text]) or draw(g, p, t) like in a film,
//   guess: true shows the program only after the answer, q: one easy question, o: answers, a: number of the right one, y: why }
// The question comes some cards later, in a quick check, together with the example but without heading and text. So it has to make sense without them: no "And this one?".
// New lessons keep theirs in their own file, in the field basics. A test checks each of them, and runs every program.
import { hardware } from './basics-hardware.js';
import { circuits } from './basics-circuits.js';
import { software } from './basics-software.js';
import { ai } from './basics-ai.js';
export const basics = { ...hardware, ...circuits, ...software, ...ai };
export const basicsOf = l => l.basics || basics[l.id] || [];
