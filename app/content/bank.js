// All question pools together, and the templates for a lesson, made once.
import hardware from './bank-hardware.js';
import software from './bank-software.js';
import ai from './bank-ai.js';
import checks from './checks.js';
import older from './because.js';
import { lessons } from './index.js';
import { extra } from './lessons/index.js';
import { templates } from '../core/bank.js';
export const bank = { ...hardware, ...software, ...ai, ...extra('bank') };
export const because = Object.assign({ ...older }, ...Object.values(extra('because')));
const names = Object.fromEntries(lessons.map(l => [l.id, l.play.idea.name])), made = {};
export const poolOf = l => made[l.id] ||= templates(l, bank, checks[l.id], names, because);
// Which film scene shows what a study section says. null: none does.
const _ = null;
export const pics = {
  ...extra('pics'),
  atoms: [1, 2, 3, 4], electricity: [0, 2, 4, _], silicon: [0, 1, 4, _], transistor: [1, _, 4, _], bits: [1, 3, 4, _], gates: [2, 1, _, 3], adder: [0, 1, _, _], memory: [0, _, 1, 4], cpu: [1, _, _, _], hierarchy: [2, _, _, 3], limits: [0, _, _, 3],
  program: [0, 1, 3, 4], code: [0, 3, _, _], variables: [1, _, _, _], algorithms: [3, 2, _, _], os: [3, 1, _, _], networks: [_, 1, _, _], databases: [3, 1, _, _], security: [2, _, _, _],
  patterns: [1, 2, _, 4], model: [0, _, 2, 3], learning: [0, 1, _, _], 'networks-deep': [3, _, 2, _], embeddings: [_, 3, 2, _], attention: [1, 2, 3, _], generation: [0, 3, _, _], assistant: [1, _, 3, _], running: [0, 1, 2, _],
};
