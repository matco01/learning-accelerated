// What the open challenge "A second look" runs: invented patients of three clinics, a machine that really learns from them, and the first week in a fourth clinic.
import { rng } from './ai.js';
import { grow, opinion } from './forest.js';
import { solve, normal } from './evidence.js';
// What can be measured, in the order of the columns. rolling: an X-ray with the rolling device, which the three clinics use for people who cannot stand. The new clinic has none, so there it says nothing. drip: given on day 2, when a doctor has already found the illness.
export const COLUMNS = ['age', 'pulse', 'temp', 'blood', 'rolling', 'drip'];
export const VISITS = 3, SPREAD = [0.8, 0.9, 1.3];
const near = (x, r) => x + normal(r) * 0.4, step = x => Math.round(x * 5) / 5;
// One patient: sick or not decides about the values. A sick person is often hot, and sometimes too cold: a line cannot see that.
const person = (r, share, clinic) => { const sick = r() < share, k = sick ? 1 : 0; return { sick: k, clinic, base: [0.6 * k + normal(r), 1.1 * k + normal(r), sick ? (r() < 0.6 ? 1.9 : -1.9) + normal(r) * 0.6 : normal(r) * 0.8, 1.9 * k + normal(r)] }; };
const visit = (p, r, door) => [...p.base.map(x => step(near(x, r))), !door && r() < (p.sick ? 0.85 : 0.1) ? 1 : 0, !door && r() < (p.sick ? 0.97 : 0.02) ? 1 : 0];
const group = (n, shares, seed, door) => { const r = rng(seed); return Array.from({ length: n }, (_, i) => { const c = i % shares.length; return person(r, shares[c], shares.length > 1 ? c : 3); }).map(p => ({ ...p, door })); };
const rows = (people, times, seed) => { const r = rng(seed), X = [], y = [], c = []; for (let t = 0; t < times; t++) for (const p of people) { X.push(visit(p, r, p.door)); y.push(p.sick); c.push(p.clinic); } return { X, y, c }; };
// All data of a round. n counts rows, and each patient has three of them.
const kept = new Map(), once = (k, f) => { if (!kept.has(k)) { if (kept.size > 400) kept.clear(); kept.set(k, f()); } return kept.get(k); };
export const data = (share, seed) => once(`d${share}|${seed}`, () => { const known = SPREAD.map(k => k * share), own = group(800, known, seed, false); return { own, table: n => once(`t${share}|${seed}|${n}`, () => rows(own.slice(0, n / VISITS), VISITS, seed + 1)), again: n => rows(own.slice(0, n / VISITS), Math.max(1, Math.round(4000 / n)), seed + 2), others: rows(group(1500, known, seed + 3, false), 1, seed + 4), fresh: rows(group(3000, [share], seed + 5, true), 1, seed + 6) }; });
// A line: points for each column, added up and bent into a chance. Found with a few exact steps downhill, and held back a little.
export function line(X, y, cols) {
  const Z = X.map(x => [1, ...cols.map(c => x[c])]), k = cols.length + 1; let w = Array(k).fill(0);
  for (let it = 0; it < 12; it++) { const A = Array.from({ length: k }, () => Array(k).fill(0)), b = Array(k).fill(0); Z.forEach((z, i) => { const p = 1 / (1 + Math.exp(-z.reduce((s, v, j) => s + v * w[j], 0))), h = Math.max(p * (1 - p), 1e-6); for (let a = 0; a < k; a++) { b[a] += (y[i] - p) * z[a]; for (let c = 0; c < k; c++) A[a][c] += h * z[a] * z[c]; } }); for (let a = 1; a < k; a++) { A[a][a] += 1; b[a] -= w[a]; } A[0][0] += 1e-6; const s = solve(A, b); w = w.map((v, i) => v + s[i]); if (Math.max(...s.map(Math.abs)) < 1e-7) break; }
  return x => 1 / (1 + Math.exp(-(w[0] + cols.reduce((s, c, j) => s + x[c] * w[j + 1], 0))));
}
// All values are steps of 0.2, so they can be counted in 100 boxes. Every tree gets its own draw of the patients, and at each question about half of the columns.
export function learn(T, d, seed = 1) {
  const cols = COLUMNS.map((k, i) => d[k] ? i : -1).filter(i => i >= 0); if (!cols.length) return null; if (d.kind === 'line') return line(T.X, T.y, cols);
  const box = x => x.map(v => Math.max(0, Math.min(99, Math.round(v * 5) + 45))), X = T.X.map(box), r = rng(seed * 77 + 5), n = X.length, look = Math.ceil(cols.length / 2 + 0.01), F = Array.from({ length: d.trees }, () => grow(X, T.y, d.trees === 1 ? X.map((_, i) => i) : X.map(() => Math.floor(r() * n)), { depth: d.depth, cols, least: 3, bins: 100, look: d.trees === 1 ? 0 : look, r })); return x => opinion(F, box(x));
}
// What the machine says about many cases: how sure, and what was true.
const says = (f, T) => T.X.map((x, i) => [f(x), T.y[i]]), key = d => COLUMNS.map(k => d[k] ? 1 : 0).join('') + (d.kind === 'line' ? 'L' : `T${d.trees}|${d.depth}`) + '|' + d.n;
export const real = (share, seed, d) => once(`r${share}|${seed}|${key(d)}`, () => { const D = data(share, seed), f = learn(D.table(d.n), d); return f && says(f, D.fresh); });
// The own test. chance: other visits of patients it has learned from. person: new patients of the same clinics. clinic: each clinic is kept out once.
export const own = (share, seed, d) => once(`o${share}|${seed}|${key(d)}|${d.split}`, () => { const D = data(share, seed), T = D.table(d.n); if (d.split !== 'clinic') { const f = learn(T, d); return says(f, d.split === 'chance' ? D.again(d.n) : D.others); } return [0, 1, 2].flatMap(c => { const keep = T.c.map((x, i) => x === c ? -1 : i).filter(i => i >= 0), f = learn({ X: keep.map(i => T.X[i]), y: keep.map(i => T.y[i]) }, d, c + 2), test = D.others.c.map((x, i) => x === c ? i : -1).filter(i => i >= 0); return says(f, { X: test.map(i => D.others.X[i]), y: test.map(i => D.others.y[i]) }); }); });
// Of the sick, how many are caught, and of the healthy, how many get a false alarm.
export const rates = (list, wall) => { let s = 0, h = 0, c = 0, a = 0; for (const [p, t] of list) { if (t) { s++; if (p >= wall) c++; } else { h++; if (p >= wall) a++; } } return { caught: c / s, alarms: a / h }; };
