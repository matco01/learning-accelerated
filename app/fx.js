// Sounds and small celebrations. Everything is made in code, there are no sound files.
let ctx, on = true; try { on = localStorage.getItem('sounds') !== 'off'; } catch {}
export const soundsOn = () => on;
export function setSounds(v) { on = v; try { localStorage.setItem('sounds', v ? 'on' : 'off'); } catch {} }
// A short buzz in the hand, on devices that can.
let buzz = true; try { buzz = localStorage.getItem('buzz') !== 'off'; } catch {}
export const canBuzz = () => !!navigator.vibrate && matchMedia('(pointer: coarse)').matches, buzzOn = () => buzz;
export function setBuzz(v) { buzz = v; try { localStorage.setItem('buzz', v ? 'on' : 'off'); } catch {} if (v) navigator.vibrate?.(15); }
const BUZZ = { good: 14, bad: [28, 50, 28], win: [14, 60, 14, 60, 40], step: 6 };
function note(f, at, len, { type = 'triangle', vol = 0.09, to } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + 0.02);
}
const SETS = {
  tap: () => note(520, 0, 0.05, { vol: 0.035 }), good: () => { note(587, 0, 0.13); note(880, 0.08, 0.2); }, bad: () => note(220, 0, 0.2, { to: 165, vol: 0.07 }), step: () => note(330, 0, 0.05, { type: 'sine', vol: 0.05 }),
  win: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.09, 0.28)), flip: () => note(300, 0, 0.09, { to: 520, type: 'sine', vol: 0.05 }),
};
export function sfx(name) { if (buzz && BUZZ[name] && canBuzz() && navigator.userActivation?.hasBeenActive) navigator.vibrate(BUZZ[name]); if (!on) return; try { ctx ||= new AudioContext(); if (ctx.state === 'suspended') ctx.resume(); SETS[name]?.(); } catch {} }
// Several tones at once, to hear what a filter does. tones: [waves per second, how strong from 0 to 1].
export function chord(tones, len = 1.6) { try { ctx ||= new AudioContext(); if (ctx.state === 'suspended') ctx.resume(); for (const [f, v] of tones) if (v > 0.01) { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(Math.min(1, v) * (f > 2000 ? 0.05 : 0.14), t + 0.05); g.gain.setValueAtTime(Math.min(1, v) * (f > 2000 ? 0.05 : 0.14), t + len - 0.15); g.gain.linearRampToValueAtTime(0.0001, t + len); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + 0.02); } } catch {} }
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// Sparks fly from the middle of an element, like from a contact that closes.
export function sparks(el, n = 42) {
  if (calm() || !el?.isConnected) return; const b = el.getBoundingClientRect(), cv = document.createElement('canvas'), W = cv.width = innerWidth, H = cv.height = innerHeight; cv.className = 'sparks'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv);
  const g = cv.getContext('2d'), st = getComputedStyle(el), cols = ['--accent', '--hot', '--sig'].map(v => st.getPropertyValue(v).trim() || '#f90'), ps = Array.from({ length: n }, (_, i) => { const a = Math.random() * 7, v = 160 + Math.random() * 420; return { x: b.left + b.width / 2, y: b.top + b.height / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 130, l: 0.5 + Math.random() * 0.6, c: cols[i % 3] }; });
  let last = performance.now(), t = 0; const tick = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt; g.clearRect(0, 0, W, H); g.lineCap = 'round'; for (const p of ps) { if (t > p.l) continue; p.vy += 620 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = 1 - t / p.l; g.strokeStyle = p.c; g.lineWidth = 2.5; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); g.stroke(); } if (t < 1.1) requestAnimationFrame(tick); else cv.remove(); }; requestAnimationFrame(tick);
}
