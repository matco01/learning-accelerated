// A tiny network that learns to tell two kinds of cases apart, from two measured values between -1 and 1. For the open challenge "tiny".
// Plain gradient descent, as in the lesson: every step looks at all examples and changes each weight a little against its share of the mistake.
import { rng } from './ai.js';
export const SHAPES = {
  ring: (x, y) => Math.hypot(x, y) < 0.62, corners: (x, y) => x * y > 0, band: (x, y) => Math.abs(x - y * 0.6) < 0.4,
  bow: (x, y) => y > 1.4 * x * x - 0.45, egg: (x, y) => (x - 0.25) ** 2 + 2.4 * (y + 0.1) ** 2 < 0.42, wave: (x, y) => Math.sin(4.2 * x) * 0.5 > y,
};
// Cases that lie right on the border would be a matter of luck, so there are none.
export function cases(shape, n, seed, gap = 0.04) { const r = rng(seed * 7919 + 13), f = SHAPES[shape], out = []; while (out.length < n) { const x = r() * 2 - 1, y = r() * 2 - 1, t = f(x, y); if ([[gap, 0], [-gap, 0], [0, gap], [0, -gap]].some(([a, b]) => f(x + a, y + b) !== t)) continue; out.push([x, y, t ? 1 : 0]); } return out; }
export const INPUTS = { x: (x, y) => x, y: (x, y) => y, xx: (x, y) => x * x, yy: (x, y) => y * y, xy: (x, y) => x * y }, NAMES = { x: 'x', y: 'y', xx: 'x × x', yy: 'y × y', xy: 'x × y' };
export const inputsOf = d => Object.keys(INPUTS).filter(k => d[k]);
// One weight for each connection and one more for each neuron and the output, which is where it starts from.
export const weights = d => { const n = inputsOf(d).length; return d.H ? d.H * (n + 2) + 1 : n + 1; };
export const sums = (d, points) => { const n = inputsOf(d).length; return d.steps * points * weights(d) * 2; };
function answer(p, q, H, n, a) { if (!H) { let z = p[n]; for (let i = 0; i < n; i++) z += p[i] * q[i]; return z; } let z = p[H * (n + 2)]; for (let h = 0; h < H; h++) { const o = h * (n + 2); let s = p[o + n]; for (let i = 0; i < n; i++) s += p[o + i] * q[i]; a[h] = Math.tanh(s); z += p[o + n + 1] * a[h]; } return z; }
// d: which inputs, H neurons, steps, rate. film: how many moments of the learning are kept.
export function train(d, points, seed = 1, film = 0) {
  const ks = inputsOf(d), n = ks.length, H = d.H, W = weights(d), r = rng(seed * 101 + 7), p = Float64Array.from({ length: W }, () => (r() * 2 - 1) * (H ? 1.2 : 0.1)), g = new Float64Array(W), a = new Float64Array(H), X = points.map(([x, y]) => ks.map(k => INPUTS[k](x, y))), shots = [], keep = film ? Array.from({ length: film }, (_, i) => Math.round((i / (film - 1)) ** 2 * d.steps)) : [];
  for (let s = 0; s <= d.steps; s++) {
    if (keep.includes(s)) shots.push(Float64Array.from(p)); if (s === d.steps) break; g.fill(0);
    for (let k = 0; k < X.length; k++) { const q = X[k], z = answer(p, q, H, n, a), e = 1 / (1 + Math.exp(-z)) - points[k][2]; if (!H) { for (let i = 0; i < n; i++) g[i] += e * q[i]; g[n] += e; } else { g[W - 1] += e; for (let h = 0; h < H; h++) { const o = h * (n + 2), b = e * p[o + n + 1] * (1 - a[h] * a[h]); for (let i = 0; i < n; i++) g[o + i] += b * q[i]; g[o + n] += b; g[o + n + 1] += e * a[h]; } } }
    for (let i = 0; i < W; i++) p[i] -= d.rate * g[i] / X.length;
  }
  return { p, shots, yes: (x, y, w = p) => answer(w, ks.map(k => INPUTS[k](x, y)), H, n, a) > 0 };
}
export const rightShare = (net, points) => points.filter(([x, y, t]) => net.yes(x, y) === (t === 1)).length / points.length * 100;
