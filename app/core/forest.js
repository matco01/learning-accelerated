// Decision trees and forests that really learn, for the game "Many weak judges" and the open challenge "Who needs a second look?".
// A row is a list of numbers, y a list of 0 and 1. Everything is random in the same way for the same seed.
import { rng } from './ai.js';
const range = n => Array.from({ length: n }, (_, i) => i);
// How mixed a group is: the chance that two members drawn at random differ. n members, k of them with a 1.
export const mixed = (n, k) => n ? 2 * (k / n) * (1 - k / n) : 0;
// The best question for some rows: "is column c at most v?" Only the given columns are looked at.
// bins: all values are whole numbers from 0 to bins − 1. Then counting is enough and nothing has to be sorted, which is about ten times as fast.
export function question(X, y, rows, cols, least = 1, bins = 0) {
  const n = rows.length, all = rows.reduce((s, i) => s + y[i], 0); let best = null;
  if (bins) for (const c of cols) { const N = new Uint32Array(bins), K = new Uint32Array(bins); for (const i of rows) { N[X[i][c]]++; K[X[i][c]] += y[i]; } let i = 0, k = 0, last = -1; for (let v = 0; v < bins; v++) { if (!N[v]) continue; if (last >= 0 && i >= least && n - i >= least) { const m = (i * mixed(i, k) + (n - i) * mixed(n - i, all - k)) / n; if (!best || m < best.m - 1e-12) best = { c, v: (last + v) / 2, m }; } i += N[v]; k += K[v]; last = v; } }
  else   for (const c of cols) {
    const L = [...rows].sort((a, b) => X[a][c] - X[b][c]); let k = 0;
    for (let i = 1; i < n; i++) { k += y[L[i - 1]]; const a = X[L[i - 1]][c], b = X[L[i]][c]; if (a === b || i < least || n - i < least) continue; const m = (i * mixed(i, k) + (n - i) * mixed(n - i, all - k)) / n; if (!best || m < best.m - 1e-12) best = { c, v: (a + b) / 2, m }; }
  }
  return best && best.m < mixed(n, all) - 1e-12 ? best : null;
}
// A tree: { p } at the end, the share of 1, or { c, v, no, yes }. look: how many columns it may choose from at each question.
export function grow(X, y, rows, { depth = 3, look = 0, cols, least = 1, bins = 0, r } = {}) {
  const k = rows.reduce((s, i) => s + y[i], 0), end = { p: rows.length ? k / rows.length : 0, n: rows.length }; if (!depth || !k || k === rows.length) return end;
  let choice = cols || range(X[0].length); if (look && look < choice.length) { choice = [...choice]; for (let i = 0; i < look; i++) { const j = i + Math.floor(r() * (choice.length - i)); [choice[i], choice[j]] = [choice[j], choice[i]]; } choice = choice.slice(0, look); }
  const q = question(X, y, rows, choice, least, bins); if (!q) return end; const o = { depth: depth - 1, look, cols, least, bins, r };
  return { ...end, c: q.c, v: q.v, yes: grow(X, y, rows.filter(i => X[i][q.c] <= q.v), o), no: grow(X, y, rows.filter(i => X[i][q.c] > q.v), o) };
}
export const ask = (t, x) => { while (t.yes) t = x[t.c] <= t.v ? t.yes : t.no; return t.p; };
// Each tree sees as many rows as there are, drawn with putting back, so about 63% of the different ones.
export function forest(X, y, { trees = 10, seed = 1, rows = range(X.length), own = true, ...o } = {}) {
  const r = rng(seed); return range(trees).map(() => grow(X, y, own ? rows.map(() => rows[Math.floor(r() * rows.length)]) : rows, { ...o, r }));
}
// The share of the trees' opinions for a 1. vote: each tree only says yes or no.
export const opinion = (F, x) => F.reduce((s, t) => s + ask(t, x), 0) / F.length;
export const vote = (F, x) => F.reduce((s, t) => s + (ask(t, x) > 0.5), 0) / F.length;
export const wrong = (F, X, y) => X.reduce((s, x, i) => s + ((opinion(F, x) > 0.5) !== !!y[i]), 0) / X.length;
