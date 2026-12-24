// Lessons that keep everything in one file: text, film, tasks, facts, problems and icon. New lessons go here.
import lines from './lines.js';
import choices from './choices.js';
import loops from './loops.js';
import functions from './functions.js';
import lists from './lists.js';
import bands from './bands.js';
import diodes from './diodes.js';
import branches from './branches.js';
import nodes from './nodes.js';
import overlay from './overlay.js';
import blackbox from './blackbox.js';
import capacitor from './capacitor.js';
import coils from './coils.js';
import ringing from './ringing.js';
import filters from './filters.js';
import impedance from './impedance.js';
import heat from './heat.js';
import meters from './meters.js';
import amplifier from './amplifier.js';
import supply from './supply.js';
const list = [lines, choices, loops, functions, lists, bands, diodes, branches, nodes, overlay, blackbox, capacitor, coils, ringing, filters, impedance, heat, meters, amplifier, supply];
export default list;
// One part of all of them, by lesson id, for the places that collect that part from everywhere.
export const extra = part => Object.fromEntries(list.filter(l => l[part]).map(l => [l.id, l[part]]));
