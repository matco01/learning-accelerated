// Plays a lesson film: scenes drawn on a canvas, with spoken narration, captions and questions in between.
import { h, fill, color } from './ui.js';
export const W = 800, H = 380;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (p, a = 0, b = 1) => { const x = clamp((p - a) / (b - a)); return x * x * (3 - 2 * x); };
export const mix = (a, b, t) => a + (b - a) * t;
export const range = n => Array.from({ length: n }, (_, i) => i);
// The same "random" number every time, so that nothing jumps between frames.
export const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function pen(c, scale, log) {
  const col = n => !n ? 'transparent' : /^[a-z]+$/.test(n) ? color(n) : n;
  const g = {
    c, clear() { c.setTransform(scale, 0, 0, scale, 0, 0); c.globalAlpha = 1; c.fillStyle = col('panel'); c.fillRect(0, 0, W, H); },
    text(x, y, s, { size = 18, fill = 'ink', align = 'center', bold = false, mono = false, a = 1 } = {}) { if (a <= 0.01) return; c.globalAlpha = a; c.fillStyle = col(fill); c.textAlign = align; c.textBaseline = 'middle'; c.font = `${bold ? '600 ' : ''}${size}px ${mono ? '"Cascadia Mono",Consolas,monospace' : bold ? 'Bahnschrift,"Segoe UI",sans-serif' : '"Segoe UI",sans-serif'}`; c.fillText(s, x, y); if (log && a > 0.5) { const w = c.measureText(s).width; log.push({ s: String(s), x: align === 'center' ? x - w / 2 : align === 'right' ? x - w : x, y: y - size / 2, w, h: size }); } c.globalAlpha = 1; },
    box(x, y, w, hh, { fill, line, r = 5, lw = 2, a = 1 } = {}) { if (a <= 0.01) return; c.globalAlpha = a; c.beginPath(); c.roundRect(x, y, w, hh, r); if (fill) { c.fillStyle = col(fill); c.fill(); } if (line) { c.strokeStyle = col(line); c.lineWidth = lw; c.stroke(); } c.globalAlpha = 1; },
    dot(x, y, r, fill = 'sig', a = 1, line) { if (a <= 0.01) return; c.globalAlpha = a; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); if (fill) { c.fillStyle = col(fill); c.fill(); } if (line) { c.strokeStyle = col(line); c.lineWidth = 2; c.stroke(); } c.globalAlpha = 1; },
    path(pts, { line = 'soft', lw = 3, dash = [], a = 1, fill, close = false } = {}) { if (a <= 0.01 || pts.length < 2) return; c.globalAlpha = a; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); if (close) c.closePath(); if (fill) { c.fillStyle = col(fill); c.fill(); } if (line) { c.strokeStyle = col(line); c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.setLineDash(dash); c.stroke(); c.setLineDash([]); } c.globalAlpha = 1; },
    line(x1, y1, x2, y2, o) { g.path([[x1, y1], [x2, y2]], o); },
    arrow(x1, y1, x2, y2, o = {}) { const an = Math.atan2(y2 - y1, x2 - x1), s = 6 + (o.lw || 3) * 1.6; g.line(x1, y1, x2 - Math.cos(an) * s * 0.7, y2 - Math.sin(an) * s * 0.7, o); g.path([[x2, y2], [x2 - Math.cos(an - 0.45) * s, y2 - Math.sin(an - 0.45) * s], [x2 - Math.cos(an + 0.45) * s, y2 - Math.sin(an + 0.45) * s]], { fill: o.line || 'soft', line: null, close: true, a: o.a }); },
    // A labelled box, the most common thing in these films.
    card(x, y, w, hh, s, { fill = 'code', line, ink = 'ink', size = 18, a = 1, mono, bold } = {}) { g.box(x, y, w, hh, { fill, line, a }); const n = log?.length; g.text(x + w / 2, y + hh / 2 + 1, s, { fill: ink, size, a, mono, bold }); if (log && log.length > n) log.at(-1).room = w; },
  };
  return g;
}
export const seconds = s => Math.max(s.d || 0, s.say.split(/\s+/).length / 2.5 + 0.8);

let voices = []; const synth = window.speechSynthesis;
const loadVoices = () => { voices = synth ? synth.getVoices().filter(v => /^en/i.test(v.lang)) : []; };
loadVoices(); synth?.addEventListener?.('voiceschanged', loadVoices);
const bestVoice = () => voices.find(v => /natural/i.test(v.name) && /en-(US|GB)/.test(v.lang)) || voices.find(v => v.localService) || voices[0];
let sound = true; try { sound = localStorage.getItem('narration') !== 'off'; } catch {}

export function film(root, scenes, { onend = () => {}, onanswer = () => {} } = {}) {
  const cv = h('canvas', { class: 'screen', role: 'img', 'aria-label': 'Animated explanation. The narration is shown as text below.' }), cap = h('p', { class: 'caption', 'aria-live': 'polite' }), quiz = h('div', { class: 'filmquiz' }), marks = h('div', { class: 'marks' });
  const ratio = Math.min(2, window.devicePixelRatio || 1); cv.width = W * ratio; cv.height = H * ratio; const g = pen(cv.getContext('2d'), ratio);
  let i = 0, t = 0, idle = 0, playing = false, raf = 0, last = 0, speaking = false, finished = false, said = -1; const answered = new Set();
  const quiet = () => { speaking = false; synth?.cancel(); };
  const speak = () => { quiet(); said = i; const v = bestVoice(); if (!sound || !v) return; const u = new SpeechSynthesisUtterance(scenes[i].say); u.voice = v; u.lang = v.lang; u.rate = 1.02; const mine = i; speaking = true; const end = () => { if (said === mine) speaking = false; }; u.onend = end; u.onerror = end; synth.speak(u); };
  const draw = () => { const s = scenes[i]; g.clear(); s.draw(g, clamp(t / seconds(s)), idle, answered.has(i)); [...marks.children].forEach((m, k) => { m.firstChild.style.width = (k < i || finished ? 100 : k > i ? 0 : clamp(t / seconds(s)) * 100) + '%'; m.setAttribute('aria-current', String(k === i)); }); };
  const label = () => { play.textContent = playing ? 'Pause' : finished ? 'Watch again' : i || t ? 'Continue' : 'Play'; root.classList.toggle('playing', playing); };
  const show = n => { quiet(); i = n; t = 0; said = -1; cap.textContent = scenes[i].say; fill(quiz); draw(); };
  const ask = () => { const s = scenes[i]; playing = false; label(); fill(quiz, h('p', { class: 'askline' }, s.ask), h('div', { class: 'choices' }, s.options.map((o, k) => h('button', { type: 'button', class: 'choice', onclick: () => { answered.add(i); onanswer(k === s.right); fill(quiz, h('p', { class: k === s.right ? 'yes' : 'notyet' }, h('strong', {}, k === s.right ? 'Right. ' : `Not quite: ${s.options[s.right]}. `), s.why), h('button', { type: 'button', class: 'btn small primary', onclick: next }, i < scenes.length - 1 ? 'Show me' : 'Finish')); quiz.querySelector('button').focus(); } }, o)))); quiz.querySelector('button').focus({ preventScroll: true }); };
  const next = () => { if (i < scenes.length - 1) { show(i + 1); start(); } else { playing = false; finished = true; quiet(); fill(quiz); draw(); label(); onend(); } };
  const tick = now => { if (!playing) return; const dt = Math.min(0.1, (now - last) / 1000); last = now; t += dt; idle += dt; draw(); const s = scenes[i]; if (t >= seconds(s) && (!speaking || t > seconds(s) * 2.2)) { if (s.ask && !answered.has(i)) return ask(); return next(); } raf = requestAnimationFrame(tick); };
  const start = () => { cancelAnimationFrame(raf); if (finished) { finished = false; answered.clear(); show(0); } fill(quiz); playing = true; label(); if (said !== i) speak(); else synth?.resume(); last = performance.now(); raf = requestAnimationFrame(tick); };
  const pause = () => { playing = false; cancelAnimationFrame(raf); synth?.pause(); label(); };
  const play = h('button', { type: 'button', class: 'btn small primary', onclick: () => playing ? pause() : start() }, 'Play');
  const voice = h('button', { type: 'button', class: 'btn small quiet', onclick: () => { sound = !sound; try { localStorage.setItem('narration', sound ? 'on' : 'off'); } catch {} voice.textContent = sound ? 'Voice on' : 'Voice off'; if (sound && playing) speak(); else quiet(); } }, sound ? 'Voice on' : 'Voice off');
  fill(marks, scenes.map((s, k) => h('button', { type: 'button', class: s.ask ? 'mark q' : 'mark', 'aria-label': `Scene ${k + 1}${s.ask ? ', with a question' : ''}`, onclick: () => { finished = false; answered.delete(k); show(k); start(); } }, h('i'))));
  cv.addEventListener('click', () => play.click()); root.classList.add('film'); root.append(h('div', { class: 'screenwrap' }, cv), marks, cap, quiz, h('div', { class: 'filmbar' }, play, voice)); show(0); label();
  // Not started yet: show a full picture instead of an empty first frame.
  t = seconds(scenes[0]); draw(); t = 0;
  // Windows can switch between light and dark while a film is paused.
  const scheme = matchMedia('(prefers-color-scheme: dark)'), repaint = () => { if (!playing) draw(); }; scheme.addEventListener('change', repaint);
  return () => { playing = false; cancelAnimationFrame(raf); quiet(); scheme.removeEventListener('change', repaint); };
}
