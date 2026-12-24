// A robot that cleans rooms it does not know, for the open challenge of the unit Programs.
// Blocks: f step, l and r turn, if: a wall is ahead, cl: ahead is clean already, co: a coin decides, one half of the times. The whole program repeats until the battery is empty.
import { rng } from './ai.js';
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
// A room with furniture. Corners that cannot be reached become furniture as well, so that every free place can be cleaned.
export function room(seed, things) {
  const r = rng(seed), w = 6 + Math.floor(r() * 4), h = 5 + Math.floor(r() * 3), g = Array.from({ length: h }, () => Array(w).fill(0));
  for (let i = 0; i < things; i++) { const x = Math.floor(r() * w), y = Math.floor(r() * h), n = 1 + Math.floor(r() * 2), down = r() < 0.5; for (let k = 0; k <= n; k++) { const X = x + (down ? 0 : k), Y = y + (down ? k : 0); if (X < w && Y < h && (X || Y)) g[Y][X] = 1; } }
  const seen = new Set(['0,0']), todo = [[0, 0]]; while (todo.length) { const [x, y] = todo.pop(); for (const [a, b] of DIRS) { const X = x + a, Y = y + b, k = `${X},${Y}`; if (X >= 0 && Y >= 0 && X < w && Y < h && !g[Y][X] && !seen.has(k)) { seen.add(k); todo.push([X, Y]); } } }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!seen.has(`${x},${y}`)) g[y][x] = 1; return { w, h, g, free: seen.size, wall: (x, y) => x < 0 || y < 0 || x >= w || y >= h || !!g[y][x] };
}
// Runs the program until the battery is empty. Every step and every turn takes one part of it, looking takes nothing.
export function walk(R, program, battery, seed = 1, keep = true) {
  let x = 0, y = 0, d = 0, left = battery, bumps = 0, looks = 0; const r = rng(seed), clean = new Set([0]), steps = keep ? [{ x, y, d, clean: 1, at: null }] : null;
  const act = at => { left--; keep && steps.push({ x, y, d, clean: clean.size, at }); };
  const exec = (list, path) => { for (let i = 0; i < list.length && left > 0; i++) {
    if (++looks > battery * 40) { left = 0; return; } const b = list[i], at = keep ? [...path, i] : path, X = x + DIRS[d][0], Y = y + DIRS[d][1];
    if (b.t === 'f') { if (R.wall(X, Y)) bumps++; else { x = X; y = Y; clean.add(y * R.w + x); } act(at); } else if (b.t === 'l' || b.t === 'r') { d = (d + (b.t === 'r' ? 1 : 3)) % 4; act(at); }
    else if (b.t === 'if' ? R.wall(X, Y) : b.t === 'cl' ? !R.wall(X, Y) && clean.has(Y * R.w + X) : r() < 0.5) exec(b.b, at);
  } };
  while (left > 0 && program.length) { const was = left; exec(program, []); if (left === was && ++looks > battery * 40) break; } return { share: clean.size / R.free, bumps, steps };
}
