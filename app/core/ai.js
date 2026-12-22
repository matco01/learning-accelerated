export const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
export function softmax(xs, temperature = 1) {
  const m = Math.max(...xs), e = xs.map(x => Math.exp((x - m) / temperature)), s = e.reduce((a, b) => a + b, 0);
  return e.map(x => x / s);
}
export function rng(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function makePoints(kind, n = 140, seed = 3) {
  const r = rng(seed), pts = [];
  while (pts.length < n) {
    const x = r() * 2 - 1, y = r() * 2 - 1, d = Math.hypot(x, y);
    if (kind === 'ring') { if (d < 0.45) pts.push([x, y, 1]); else if (d > 0.62 && d < 1) pts.push([x, y, 0]); }
    else if (kind === 'xor') { if (Math.min(Math.abs(x), Math.abs(y)) > 0.08) pts.push([x, y, x * y > 0 ? 1 : 0]); }
    else { const s = x * 0.8 - y * 0.6 - 0.15; if (Math.abs(s) > 0.12) pts.push([x, y, s > 0 ? 1 : 0]); }
  }
  return pts;
}
// A network with 2 inputs, one hidden layer and 1 output, trained with backpropagation (Adam).
export class Net {
  constructor(hidden, seed = 1) { const r = rng(seed); this.h = hidden; this.p = Array.from({ length: hidden * 4 + 1 }, () => (r() * 2 - 1) * 1.2); this.m = this.p.map(() => 0); this.v = this.p.map(() => 0); this.t = 0; }
  forward(x, y) {
    const p = this.p, a = []; let z = p[this.h * 4];
    for (let i = 0; i < this.h; i++) { a[i] = Math.tanh(p[i * 4] * x + p[i * 4 + 1] * y + p[i * 4 + 2]); z += p[i * 4 + 3] * a[i]; }
    return { a, out: 1 / (1 + Math.exp(-z)) };
  }
  train(points, lr = 0.03) {
    const g = this.p.map(() => 0); let loss = 0;
    for (const [x, y, t] of points) {
      const { a, out } = this.forward(x, y), e = out - t;
      loss -= Math.log(Math.max(1e-9, t ? out : 1 - out)); g[this.h * 4] += e;
      for (let i = 0; i < this.h; i++) { const back = e * this.p[i * 4 + 3] * (1 - a[i] * a[i]); g[i * 4] += back * x; g[i * 4 + 1] += back * y; g[i * 4 + 2] += back; g[i * 4 + 3] += e * a[i]; }
    }
    this.t++;
    this.p.forEach((_, i) => { const gi = g[i] / points.length; this.m[i] = 0.9 * this.m[i] + 0.1 * gi; this.v[i] = 0.999 * this.v[i] + 0.001 * gi * gi; this.p[i] -= lr * (this.m[i] / (1 - 0.9 ** this.t)) / (Math.sqrt(this.v[i] / (1 - 0.999 ** this.t)) + 1e-8); });
    return loss / points.length;
  }
  accuracy(points) { return points.filter(([x, y, t]) => (this.forward(x, y).out > 0.5) === (t === 1)).length / points.length; }
}
export function bestPair(tokens) {
  const n = new Map();
  for (let i = 0; i < tokens.length - 1; i++) { const k = JSON.stringify([tokens[i], tokens[i + 1]]); n.set(k, (n.get(k) || 0) + 1); }
  let best = null; for (const [k, c] of n) if (c > 1 && (!best || c > best.count)) best = { pair: JSON.parse(k), count: c };
  return best;
}
export function merge(tokens, [a, b]) { const out = []; for (let i = 0; i < tokens.length; i++) if (tokens[i] === a && tokens[i + 1] === b) { out.push(a + b); i++; } else out.push(tokens[i]); return out; }
export function trainNgram(text, n) {
  const m = new Map();
  for (let i = 0; i + n < text.length; i++) { const k = text.slice(i, i + n), c = text[i + n]; if (!m.has(k)) m.set(k, new Map()); m.get(k).set(c, (m.get(k).get(c) || 0) + 1); }
  return m;
}
export function nextChars(model, context, n, temperature) {
  const c = model.get(context.slice(-n)); if (!c) return [];
  const e = [...c], p = softmax(e.map(x => Math.log(x[1])), temperature);
  return e.map((x, i) => [x[0], p[i]]).sort((a, b) => b[1] - a[1]);
}
// Layers, key/value heads and head size follow the published Llama 3 family shapes.
export const MODELS = [
  { name: '1 billion', params: 1.24e9, kv: 2 * 16 * 8 * 64 * 2 }, { name: '3 billion', params: 3.2e9, kv: 2 * 28 * 8 * 128 * 2 },
  { name: '8 billion', params: 8.0e9, kv: 2 * 32 * 8 * 128 * 2 }, { name: '70 billion', params: 70.6e9, kv: 2 * 80 * 8 * 128 * 2 },
];
export function fit(model, bits, context, bandwidthGB) {
  const weights = model.params * bits / 8 / 1e9, cache = model.kv * context / 1e9;
  return { weights, cache, total: weights + cache, tokens: bandwidthGB / (weights + cache) };
}
