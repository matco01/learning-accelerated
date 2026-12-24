// A small circuit simulator. It finds the voltage of every point so that at each one as much current arrives as leaves.
// Points are numbers, and point 0 is ground. A part is { k, a, b, ... } and its current i counts from a to b.
// k: R resistor (r), V source (e, r), I pushes a fixed current (e) from a to b, C capacitor (c), L coil (l, r), D diode or solar cell (is, nv, ph), M transistor (d, g, s, vt, kp),
// O amplifier (p, n, o, gain, lo, hi), K comparator (the same, but it only knows low and high).
const LEAK = 1e-9, OUT = 1;
export class Circuit {
  constructor(n, parts) { this.n = n; this.parts = parts; this.v = new Float64Array(n); this.t = 0; this.A = new Float64Array(n * n); this.b = new Float64Array(n); for (const e of parts) { e.i = 0; if (e.k === 'C') e.u ??= 0; if (e.k === 'L') e.i = e.i0 || 0; if (e.k === 'K') e.high ??= false; } }
  between(a, b) { return this.v[a] - this.v[b]; }
  // smooth: averages over each step, which is exact enough for fast waves, but rings when a switch opens.
  // One step of dt seconds. dt = 0 finds the state after a very long time: capacitors block, coils are plain wire.
  step(dt) {
    const { n, A, b, parts } = this, G = (p, q, g) => { A[p * n + p] += g; A[q * n + q] += g; A[p * n + q] -= g; A[q * n + p] -= g; }, J = (p, q, i) => { b[p] -= i; b[q] += i; }, D = (row, col, g) => { A[row * n + col] += g; };
    let x = Float64Array.from(this.v); for (const e of parts) if (e.k === 'D') e.w = x[e.a] - x[e.b];
    for (let turn = 0; turn < 160; turn++) {
      A.fill(0); b.fill(0); for (let i = 1; i < n; i++) A[i * n + i] = LEAK; let off = 0;
      for (const e of parts) {
        if (e.k === 'R') G(e.a, e.b, 1 / e.r);
        else if (e.k === 'I') J(e.a, e.b, e.e);
        else if (e.k === 'V') { G(e.a, e.b, 1 / e.r); J(e.a, e.b, -e.e / e.r); }
        else if (e.k === 'C') { if (dt) { const g = e.c / dt * (this.smooth ? 2 : 1); G(e.a, e.b, g); J(e.a, e.b, -g * e.u - (this.smooth ? e.i : 0)); } }
        else if (e.k === 'L') { const k = dt / e.l / (this.smooth ? 2 : 1), m = 1 + e.r * k; if (dt) { G(e.a, e.b, k / m); J(e.a, e.b, (this.smooth ? e.i * (1 - e.r * k) + k * (e.u || 0) : e.i) / m); } else G(e.a, e.b, 1 / e.r); }
        else if (e.k === 'D') {
          let u = x[e.a] - x[e.b]; const old = e.w, top = e.nv * Math.log(e.nv / (1.414 * e.is)); if (u > top && Math.abs(u - old) > 2 * e.nv) { u = old > 0 ? (1 + (u - old) / e.nv > 0 ? old + e.nv * Math.log(1 + (u - old) / e.nv) : top) : e.nv * Math.log(Math.max(u, 1e-12) / e.nv); off = 1; }
          e.w = u; const ex = Math.exp(Math.max(-80, u / e.nv)), g = e.is / e.nv * ex + 1e-12, i = e.is * (ex - 1) - (e.ph || 0); G(e.a, e.b, g); J(e.a, e.b, i - g * u);
        } else if (e.k === 'M') {
          // Works in both directions, like a real one: the end with the lower voltage acts as the source.
          const turned = x[e.d] < x[e.s], d = turned ? e.s : e.d, s = turned ? e.d : e.s, o = x[e.g] - x[s] - e.vt, u = x[d] - x[s]; let i = 0, gm = 0, gd = 1e-9;
          if (o > 0) { const l = 1 + 0.01 * u; if (u < o) { i = e.kp * (o * u - u * u / 2) * l; gm = e.kp * u * l; gd = e.kp * (o - u) * l + i * 0.01 + 1e-9; } else { i = e.kp / 2 * o * o * l; gm = e.kp * o * l; gd = e.kp / 2 * o * o * 0.01 + 1e-9; } }
          G(d, s, gd); D(d, e.g, gm); D(d, s, -gm); D(s, e.g, -gm); D(s, s, gm); J(d, s, i - gm * (o + e.vt) - gd * u);
        } else if (e.k === 'O') {
          // With a gain of 100,000 a hair's breadth at the input decides everything. So the guess is made for the output y, and the input that belongs to it follows.
          const half = (e.hi - e.lo) / 2, y = e.y ??= 0, slope = e.gain * (1 - y * y), at = Math.atanh(y) * half / e.gain; A[e.o * n + e.o] += 1 / OUT; D(e.o, e.p, -slope / OUT); D(e.o, e.n, slope / OUT); b[e.o] += ((e.hi + e.lo) / 2 + half * y - slope * at) / OUT;
        } else if (e.k === 'K') { A[e.o * n + e.o] += 1 / OUT; b[e.o] += (e.high ? e.hi : e.lo) / OUT; }
      }
      const y = this.solve(); let far = 0; for (const e of parts) if (e.k === 'O') { const half = (e.hi - e.lo) / 2, was = e.y, next = was + e.gain * (1 - was * was) * (y[e.p] - y[e.n] - Math.atanh(was) * half / e.gain) / half; e.y = Math.max((was - 1) / 2, Math.min((was + 1) / 2, next)); e.y = Math.max(-1 + 1e-9, Math.min(1 - 1e-9, e.y)); if (Math.abs(e.y - was) > 1e-9) off = 1; } for (let i = 1; i < n; i++) far = Math.max(far, Math.abs(y[i] - x[i])); const slow = turn > 30 ? 0.4 : 1; for (let i = 0; i < n; i++) x[i] += (y[i] - x[i]) * slow; if (far < 1e-7 && !off) break;
    }
    this.v = x; this.t += dt;
    for (const e of parts) {
      const u = e.a === undefined ? 0 : x[e.a] - x[e.b];
      if (e.k === 'R') e.i = u / e.r; else if (e.k === 'I') e.i = e.e; else if (e.k === 'V') e.i = (u - e.e) / e.r; else if (e.k === 'C') { e.i = !dt ? 0 : this.smooth ? 2 * e.c * (u - e.u) / dt - e.i : e.c * (u - e.u) / dt; e.u = u; } else if (e.k === 'K') e.i = ((e.high ? e.hi : e.lo) - x[e.o]) / OUT; else if (e.k === 'L') { const k = dt / e.l / (this.smooth ? 2 : 1); e.i = !dt ? u / e.r : (this.smooth ? e.i * (1 - e.r * k) + k * ((e.u || 0) + u) : e.i + k * u) / (1 + e.r * k); e.u = u; }
      else if (e.k === 'D') e.i = e.is * (Math.exp(Math.min(700, u / e.nv)) - 1) - (e.ph || 0);
      else if (e.k === 'M') { const turned = x[e.d] < x[e.s], s = turned ? e.d : e.s, o = x[e.g] - x[s] - e.vt, w = Math.abs(x[e.d] - x[e.s]), i = o <= 0 ? 0 : (w < o ? e.kp * (o * w - w * w / 2) : e.kp / 2 * o * o) * (1 + 0.01 * w); e.i = turned ? -i : i; }
    }
    // A comparator decides with a tiny delay, so that it can hold its own state through a path back to its input.
    let flipped = false; for (const e of parts) if (e.k === 'K') { const d = x[e.p] - x[e.n], h = d > 0 ? true : d < 0 ? false : e.high; if (h !== e.high) { e.high = h; flipped = true; } } return flipped;
  }
  settle() { for (let k = 0; k < 12; k++) if (!this.step(0)) break; for (const e of this.parts) if (e.k === 'C') e.u = this.between(e.a, e.b); return this; }
  // Elimination with the largest pivot. Row and column 0 are ground and stay out.
  solve() {
    const { n, A, b } = this, x = new Float64Array(n);
    for (let c = 1; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r * n + c]) > Math.abs(A[p * n + c])) p = r; if (p !== c) { for (let k = c; k < n; k++) { const t = A[c * n + k]; A[c * n + k] = A[p * n + k]; A[p * n + k] = t; } const t = b[c]; b[c] = b[p]; b[p] = t; }
      const d = A[c * n + c] || 1e-30; for (let r = c + 1; r < n; r++) { const f = A[r * n + c] / d; if (!f) continue; for (let k = c; k < n; k++) A[r * n + k] -= f * A[c * n + k]; b[r] -= f * b[c]; }
    }
    for (let r = n - 1; r > 0; r--) { let v = b[r]; for (let k = r + 1; k < n; k++) v -= A[r * n + k] * x[k]; x[r] = v / (A[r * n + r] || 1e-30); } return x;
  }
}
// One frequency at a time, without waiting: how large the wave between a and b is when the source sends one of 1 volt. Exact for resistors, capacitors, coils and sources.
// Every voltage has two parts, in step with the source and a quarter of a wave behind it. So there are twice as many unknowns.
export function response(c, source, f, a, b) {
  const n = c.n, N = 2 * n, w = 2 * Math.PI * f, A = Array.from({ length: N }, () => new Float64Array(N + 1)), put = (p, q, g, s) => { for (const [i, j, k] of [[p, p, 1], [q, q, 1], [p, q, -1], [q, p, -1]]) { A[i][j] += k * g; A[i + n][j + n] += k * g; A[i][j + n] -= k * s; A[i + n][j] += k * s; } };
  for (const e of c.parts) if (e.k === 'R') put(e.a, e.b, 1 / e.r, 0); else if (e.k === 'C') put(e.a, e.b, 0, w * e.c); else if (e.k === 'L') { const z = e.r * e.r + w * w * e.l * e.l; put(e.a, e.b, e.r / z, -w * e.l / z); } else if (e.k === 'V') { put(e.a, e.b, 1 / e.r, 0); if (e === source) { A[e.a][N] += 1 / e.r; A[e.b][N] -= 1 / e.r; } }
  for (let i = 0; i < N; i++) if (i % n === 0) { A[i].fill(0); A[i][i] = 1; } else A[i][i] += LEAK;
  for (let k = 0; k < N; k++) { let p = k; for (let r = k + 1; r < N; r++) if (Math.abs(A[r][k]) > Math.abs(A[p][k])) p = r; [A[k], A[p]] = [A[p], A[k]]; const d = A[k][k] || 1e-30; for (let r = 0; r < N; r++) { const m = r === k ? 0 : A[r][k] / d; if (m) for (let j = k; j <= N; j++) A[r][j] -= m * A[k][j]; } }
  const x = i => A[i][N] / (A[i][i] || 1e-30); return Math.hypot(x(a) - x(b), x(a + n) - x(b + n));
}
// The current of a diode that lets through i amps at v volts.
export const diode = (v, i, nv) => ({ nv, is: i / (Math.exp(v / nv) - 1) });
