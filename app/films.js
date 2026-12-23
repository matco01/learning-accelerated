import base from './content/films-foundations.js';
import hw from './content/films-hardware.js';
import sw from './content/films-software.js';
import ai from './content/films-ai.js';
import { extra } from './content/lessons/index.js';
export const films = { ...extra('film'), ...base, ...hw, ...sw, ...ai };
