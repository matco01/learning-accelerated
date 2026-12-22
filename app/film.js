// Moving pictures: scenes drawn on a canvas, with spoken narration and words that appear as they are said.
import { h, fill, color } from './ui.js';
import { icon } from './icons.js';
export const W = 800, H = 380;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (p, a = 0, b = 1) => { const x = clamp((p - a) / (b - a)); return x * x * (3 - 2 * x); };
export const mix = (a, b, t) => a + (b - a) * t;
export const range = n => Array.from({ length: n }, (_, i) => i);
// The same "random" number every time, so that nothing jumps between frames.
export const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// Lighter (k > 0) or darker (k < 0) version of a #rrggbb colour, optionally see-through.
const shades = new Map();
export function shade(hex, k, a = 1) {
  const id = hex + k + '|' + a; if (shades.has(id)) return shades.get(id); const m = /^#(..)(..)(..)$/.exec(hex); let out = hex;
  if (m) { const v = m.slice(1).map(x => parseInt(x, 16)).map(x => Math.round(k > 0 ? x + (255 - x) * k : x * (1 + k))); out = `rgba(${v.join(',')},${a})`; } shades.set(id, out); return out;
}
// The drawing tools of all films and of several games. el decides which colours are used.
export function pen(c, scale, log, el, w = W, hh = H) {
  let seen = new Map(); const TAU = Math.PI * 2;
  const col = n => { if (!n) return 'transparent'; if (!/^[a-z]+$/.test(n)) return n; if (!seen.has(n)) seen.set(n, color(n, el) || color(n)); return seen.get(n); };
  const g = {
    c, col, w, h: hh,
    clear() { seen = new Map(); c.setTransform(scale, 0, 0, scale, 0, 0); c.globalAlpha = 1; c.fillStyle = col('panel'); c.fillRect(0, 0, w, hh); },
    text(x, y, s, { size = 18, fill = 'ink', align = 'center', bold = false, mono = false, a = 1 } = {}) { if (a <= 0.01) return; c.globalAlpha = a; c.fillStyle = col(fill); c.textAlign = align; c.textBaseline = 'middle'; c.font = `${bold ? '600 ' : ''}${size}px ${mono ? '"Cascadia Mono",Consolas,monospace' : bold ? 'Bahnschrift,"Segoe UI",sans-serif' : '"Segoe UI",sans-serif'}`; c.fillText(s, x, y); if (log && a > 0.5) { const w = c.measureText(s).width; log.push({ s: String(s), x: align === 'center' ? x - w / 2 : align === 'right' ? x - w : x, y: y - size / 2, w, h: size }); } c.globalAlpha = 1; },
    // Boxes get a light top edge, so they look like parts and not like stickers.
    box(x, y, w, h, { fill, line, r = 7, lw = 2, a = 1 } = {}) {
      if (a <= 0.01 || w <= 0 || h <= 0) return; c.globalAlpha = a; c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
      if (fill) { const f = col(fill); if (fill === 'panel' || h < 14) c.fillStyle = f; else { const gr = c.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, shade(f, 0.14)); gr.addColorStop(1, shade(f, -0.12)); c.fillStyle = gr; } c.fill(); if (fill !== 'panel' && !line && h >= 14 && w > 12) { c.strokeStyle = shade(f, 0.35, 0.5); c.lineWidth = 1; c.stroke(); } }
      if (line) { c.strokeStyle = col(line); c.lineWidth = lw; c.stroke(); } c.globalAlpha = 1;
    },
    // Dots become little spheres. Charge and signals glow.
    dot(x, y, r, fill = 'sig', a = 1, line) {
      if (a <= 0.01 || r <= 0) return; c.globalAlpha = a;
      if (fill) {
        const f = col(fill); if ((fill === 'sig' || fill === 'hot') && r >= 3 && r < 26 && a > 0.55) { const gl = c.createRadialGradient(x, y, r * 0.6, x, y, r * 2.6); gl.addColorStop(0, shade(f, 0, 0.42)); gl.addColorStop(1, shade(f, 0, 0)); c.fillStyle = gl; c.beginPath(); c.arc(x, y, r * 2.6, 0, TAU); c.fill(); }
        c.beginPath(); c.arc(x, y, r, 0, TAU); if (r >= 3.5 && a > 0.4 && fill !== 'panel') { const gr = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r); gr.addColorStop(0, shade(f, 0.55)); gr.addColorStop(0.45, f); gr.addColorStop(1, shade(f, -0.28)); c.fillStyle = gr; } else c.fillStyle = f; c.fill();
      } else { c.beginPath(); c.arc(x, y, r, 0, TAU); }
      if (line) { c.strokeStyle = col(line); c.lineWidth = 2; c.stroke(); } c.globalAlpha = 1;
    },
    path(pts, { line = 'soft', lw = 3, dash = [], a = 1, fill, close = false } = {}) {
      if (a <= 0.01 || pts.length < 2) return; c.globalAlpha = a; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); if (close) c.closePath(); if (fill) { c.fillStyle = col(fill); c.fill(); }
      if (line) { c.lineJoin = c.lineCap = 'round'; c.setLineDash(dash); if ((line === 'sig' || line === 'hot') && lw < 12) { c.strokeStyle = shade(col(line), 0, 0.2); c.lineWidth = lw * 3.2; c.stroke(); } c.strokeStyle = col(line); c.lineWidth = lw; c.stroke(); c.setLineDash([]); } c.globalAlpha = 1;
    },
    line(x1, y1, x2, y2, o) { g.path([[x1, y1], [x2, y2]], o); },
    arrow(x1, y1, x2, y2, o = {}) { const an = Math.atan2(y2 - y1, x2 - x1), s = 6 + (o.lw || 3) * 1.6; g.line(x1, y1, x2 - Math.cos(an) * s * 0.7, y2 - Math.sin(an) * s * 0.7, o); g.path([[x2, y2], [x2 - Math.cos(an - 0.45) * s, y2 - Math.sin(an - 0.45) * s], [x2 - Math.cos(an + 0.45) * s, y2 - Math.sin(an + 0.45) * s]], { fill: o.line || 'soft', line: null, close: true, a: o.a }); },
    // A labelled box, the most common thing in these films.
    card(x, y, w, hh, s, { fill = 'code', line, ink = 'ink', size = 18, a = 1, mono, bold } = {}) { g.box(x, y, w, hh, { fill, line, a }); const n = log?.length; g.text(x + w / 2, y + hh / 2 + 1, s, { fill: ink, size, a, mono, bold }); if (log && log.length > n) log.at(-1).room = w; },
  };
  return g;
}
export const seconds = s => Math.max(s.d || 0, s.say.split(/\s+/).length / 2.5 + 0.8);

// A canvas that always looks like a dark instrument screen, in the light theme too.
export function screen(label, w = W, hh = H) {
  const cv = h('canvas', { class: 'screen dark', role: 'img', 'aria-label': label, style: `aspect-ratio:${w}/${hh}` }), ratio = Math.min(2, window.devicePixelRatio || 1); cv.width = w * ratio; cv.height = hh * ratio;
  return { cv, g: pen(cv.getContext('2d'), ratio, null, cv, w, hh) };
}
// Calls draw(seconds since start, step) for every picture until stopped.
export function loop(draw) { let raf, last = performance.now(), t = 0, on = true; const tick = now => { if (!on) return; const dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now; t += dt; draw(t, dt); if (on) raf = requestAnimationFrame(tick); }; draw(0, 0); raf = requestAnimationFrame(tick); return () => { on = false; cancelAnimationFrame(raf); }; }

let voices = []; const synth = window.speechSynthesis;
const loadVoices = () => { voices = synth ? synth.getVoices().filter(v => /^en/i.test(v.lang)) : []; };
loadVoices(); synth?.addEventListener?.('voiceschanged', loadVoices);
const bestVoice = () => voices.find(v => /natural/i.test(v.name) && /en-(US|GB)/.test(v.lang)) || voices.find(v => v.localService) || voices[0];
let voice = true; try { voice = localStorage.getItem('narration') !== 'off'; } catch {}
export const voiceOn = () => voice;
export const quiet = () => synth?.cancel();
export function setVoice(v) { voice = v; try { localStorage.setItem('narration', v ? 'on' : 'off'); } catch {} if (!v) quiet(); }

// A silent moving picture of one scene, for headers and cards. It plays once and then keeps gently moving.
export function preview(scene) { const { cv, g } = screen('Moving picture for this lesson'), T = seconds(scene); const stop = loop(t => { g.clear(); scene.draw(g, clamp(t / T * 1.6), t, false); }); return { el: cv, stop }; }

// One finished picture of a scene, drawn once, in the light colours of the paper it is printed on.
export function still(scene, cls = 'still') { const { cv, g } = screen('Sketch: ' + scene.say.split(/(?<=[.!?])\s/)[0]); cv.className = cls; cv.redraw = () => { g.clear(); scene.draw(g, 1, seconds(scene), false); }; requestAnimationFrame(() => cv.isConnected && cv.redraw()); return cv; }
export const redraw = () => document.querySelectorAll('canvas.still').forEach(c => c.redraw?.());

// Plays one scene. onend is called once, when it has been said and shown.
export function scenePlayer(scene, { onend = () => {} } = {}) {
  const { cv, g } = screen('Animated explanation. The words are shown below.'), T = seconds(scene), words = scene.say.split(' ').map(w => h('span', {}, w + ' ')), cap = h('p', { class: 'caption' }, words), bar = h('i');
  let t = 0, idle = 0, playing = true, speaking = false, ended = false, run = 0, stopLoop = () => {};
  const speak = () => { quiet(); const v = bestVoice(); if (!voice || !v) return; const u = new SpeechSynthesisUtterance(scene.say), mine = ++run; u.voice = v; u.lang = v.lang; u.rate = 1.03; speaking = true; u.onend = u.onerror = () => { if (mine === run) speaking = false; }; synth.speak(u); };
  const draw = (_, dt) => {
    if (playing && dt) { t += dt; idle += dt; } g.clear(); scene.draw(g, clamp(t / T), idle, false); bar.style.width = clamp(t / T) * 100 + '%'; const said = clamp(t / (T - 0.8)) * words.length; words.forEach((w, i) => w.classList.toggle('on', i <= said));
    if (!ended && t >= T && (!speaking || t > T * 2.2)) { ended = true; onend(); }
  };
  const start = () => { t = 0; idle = 0; playing = true; speak(); label(); }, label = () => { pause.textContent = playing ? 'Pause' : 'Play'; };
  const pause = h('button', { type: 'button', class: 'mini', onclick: () => { playing = !playing; playing ? synth?.resume() : synth?.pause(); label(); } }, 'Pause'), again = h('button', { type: 'button', class: 'mini', 'aria-label': 'Watch this scene again', onclick: start }, icon('replay'), 'Again'), sound = h('button', { type: 'button', class: 'mini', onclick: () => { setVoice(!voice); sound.textContent = voice ? 'Voice on' : 'Voice off'; if (voice) start(); } }, voice ? 'Voice on' : 'Voice off');
  cv.addEventListener('click', () => pause.click());
  const el = h('div', { class: 'scene' }, h('div', { class: 'screenwrap' }, cv, h('div', { class: 'scenebar' }, bar)), h('div', { class: 'scenetools' }, pause, again, sound), cap);
  speak(); stopLoop = loop(draw);
  return { el, skip() { t = Math.max(t, T); quiet(); speaking = false; }, stop() { stopLoop(); run++; quiet(); } };
}
