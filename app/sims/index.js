import * as hw from './hardware.js';
import * as sw from './software.js';
import * as ai from './ai.js';
import { gatelab } from './gatelab.js';
import * as base from './foundations.js';
import * as games from './games.js';
export const sims = { ...hw, ...sw, ...ai, ...base, ...games, gatelab };
