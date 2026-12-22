// Drawings that both films and games use.
const TAU = Math.PI * 2;
// A simple shell picture of an atom. Shells hold 2, 8 and 8.
export const SHELLS = [2, 8, 8];
export const shellsOf = e => SHELLS.map((cap, i) => Math.max(0, Math.min(cap, e - SHELLS.slice(0, i).reduce((a, b) => a + b, 0))));
export function bohr(g, x, y, { p, n, e }, t, { first = 58, gap = 40, size = 9, shells = true } = {}) {
  if (shells && e) shellsOf(e).forEach((k, i) => { if (!k) return; const r = first + i * gap; g.dot(x, y, r, null, 0.45, 'soft'); for (let j = 0; j < k; j++) { const a = j / k * TAU + t * (0.9 - i * 0.22) * (i % 2 ? -1 : 1); g.dot(x + Math.cos(a) * r, y + Math.sin(a) * r, 6.5, 'sig'); } });
  // Protons and neutrons packed in a spiral, mixed so that both are visible.
  const kinds = nucleus(p, n);
  for (let i = kinds.length - 1; i >= 0; i--) { const a = i * 2.39996, r = size * 1.08 * Math.sqrt(i); g.dot(x + Math.cos(a) * r + Math.sin(t * 9 + i) * 0.5, y + Math.sin(a) * r + Math.cos(t * 8 + i * 2) * 0.5, size, kinds[i] ? 'hot' : 'soft'); }
}
export function nucleus(p, n) { const out = []; while (p || n) { if (p >= n) { out.push(1); p--; } else { out.push(0); n--; } } return out; }
