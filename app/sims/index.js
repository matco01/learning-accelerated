import * as hw from './hardware.js';
import * as sw from './software.js';
import * as ai from './ai.js';
import { gatelab } from './gatelab.js';
export const sims = { ...hw, ...sw, ...ai, gatelab };
