// Small maths for moving pictures, without anything from the browser, so that lesson files can be read by the tests too.
export const W = 800, H = 380;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (p, a = 0, b = 1) => { const x = clamp((p - a) / (b - a)); return x * x * (3 - 2 * x); };
export const mix = (a, b, t) => a + (b - a) * t;
export const range = n => Array.from({ length: n }, (_, i) => i);
// The same "random" number every time, so that nothing jumps between frames.
export const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
