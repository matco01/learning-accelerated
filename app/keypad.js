// Numbers without a keyboard: a display and twelve large keys. The keys of a real keyboard work too.
import { h, fill } from './ui.js';
import { sfx } from './fx.js';
export function keypad({ unit = '', label = 'Your answer', minus = false, onchange = () => {} } = {}) {
  let text = ''; const out = h('output', { class: 'padnum', 'aria-label': label }), draw = () => { fill(out, h('b', {}, text || '?'), unit ? h('span', {}, unit) : null); onchange(text); };
  const press = k => { if (k === '⌫') text = text.slice(0, -1); else if (k === '−') text = text.startsWith('−') ? text.slice(1) : '−' + text; else if (k === '.') { if (!text.includes('.')) text += text && text !== '−' ? '.' : '0.'; } else if (text.replace(/\D/g, '').length < 9) text += k; sfx('step'); draw(); };
  const names = { '⌫': 'Delete', '.': 'Decimal point', '−': 'Minus' }, el = h('div', { class: 'pad' }, out, h('div', { class: 'padkeys' + (minus ? ' four' : '') }, [...(minus ? '789−456.123⌫0' : '789456123.0⌫')].map(k => h('button', { type: 'button', class: 'padkey', 'aria-label': names[k] || k, onclick: () => press(k) }, k))));
  const onkey = e => { if (!el.isConnected || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || /^(TEXTAREA|SELECT)$/.test(e.target.tagName)) return; const k = e.key === ',' ? '.' : e.key === 'Backspace' ? '⌫' : e.key === '-' && minus ? '−' : e.key; if (/^[\d.⌫−]$/.test(k)) { e.preventDefault(); e.stopImmediatePropagation(); press(k); } };
  document.addEventListener('keydown', onkey, true); draw();
  return { el, get value() { return text && text !== '−' ? parseFloat(text.replace('−', '-')) : NaN; }, set(v) { text = String(v).replace('-', '−'); draw(); }, clear() { text = ''; draw(); }, lock() { el.querySelectorAll('button').forEach(b => { b.disabled = true; }); document.removeEventListener('keydown', onkey, true); }, stop() { document.removeEventListener('keydown', onkey, true); } };
}
// Rounded answers count: 3 percent either way, unless the task says otherwise.
export const close = (v, a, tol = 0.03) => Math.abs(v - a) <= Math.abs(a) * tol + 1e-9;
// A whole number stays exact: 65,536 and not 65,540.
export const say = v => { if (v !== 0 && Math.abs(v) < 0.001) return v.toExponential(1).replace('-', '−'); if (Number.isInteger(v)) return (Math.abs(v) >= 10000 ? v.toLocaleString('en') : String(v)).replace('-', '−'); const n = Number(v.toPrecision(4)); return (Math.abs(n) >= 10000 ? Math.round(n).toLocaleString('en') : String(n)).replace('-', '−'); };
