// Lessons that keep everything in one file: text, film, tasks, facts, problems and icon. New lessons go here.
import bands from './bands.js';
import diodes from './diodes.js';
import branches from './branches.js';
import capacitor from './capacitor.js';
import coils from './coils.js';
import filters from './filters.js';
import amplifier from './amplifier.js';
import supply from './supply.js';
const list = [bands, diodes, branches, capacitor, coils, filters, amplifier, supply];
export default list;
// One part of all of them, by lesson id, for the places that collect that part from everywhere.
export const extra = part => Object.fromEntries(list.filter(l => l[part]).map(l => [l.id, l[part]]));
