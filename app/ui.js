const NS = 'http://www.w3.org/2000/svg';
function build(el, props, kids) {
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v;
    else if (k === 'checked') el.checked = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(9).filter(k => k !== null && k !== undefined && k !== false));
  return el;
}
export const h = (tag, props, ...kids) => build(document.createElement(tag), props, kids);
export const s = (tag, props, ...kids) => build(document.createElementNS(NS, tag), props, kids);
export const fill = (el, ...kids) => { el.replaceChildren(...kids.flat(9).filter(k => k !== null && k !== undefined && k !== false)); return el; };
export const color = (name, el = document.documentElement) => getComputedStyle(el).getPropertyValue('--' + name).trim();
export const btn = (text, onclick, cls = '', extra = {}) => h('button', { type: 'button', class: 'btn ' + cls, onclick, ...extra }, text);
export const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Inline markup: **bold** and [[code]]
export function inline(text) {
  return text.split(/(\*\*[^*]+\*\*|\[\[.+?\]\](?!\]))/g).filter(Boolean).map(p =>
    p.startsWith('**') ? h('strong', {}, p.slice(2, -2)) : p.startsWith('[[') ? h('code', {}, p.slice(2, -2)) : p);
}
export function rich(text) {
  return text.split(/\n\n+/).map(block => {
    const out = []; let list = null, para = [];
    const flush = () => { if (para.length) out.push(h('p', {}, inline(para.join(' ')))); para = []; };
    for (const line of block.split('\n')) {
      if (line.startsWith('- ')) { flush(); if (!list) out.push(list = h('ul')); list.append(h('li', {}, inline(line.slice(2)))); }
      else { list = null; para.push(line); }
    }
    flush(); return out;
  });
}
export function slider(label, { min, max, step, value, show = v => v, onchange }) {
  const out = h('output', {}, show(value)), input = h('input', { type: 'range', min, max, step, 'aria-label': label });
  input.value = value;
  input.addEventListener('input', () => { out.textContent = show(+input.value); onchange(+input.value); });
  const el = h('label', { class: 'slider' }, h('span', {}, label), input, out);
  el.set = v => { input.value = v; out.textContent = show(v); };
  return el;
}
export function area(label, value, oninput, { rows = 3, placeholder = '', hidden = false } = {}) {
  return h('label', { class: 'field' }, h('span', { class: hidden ? 'sr' : 'label' }, label), h('textarea', { rows, placeholder, value: value || '', oninput: e => oninput(e.target.value) }));
}
export function choices(options, current, pick, label) {
  return h('div', { class: 'choices', role: 'group', 'aria-label': label }, options.map(([v, text]) => h('button', { class: 'choice', type: 'button', 'aria-pressed': String(v === current), onclick: () => pick(v) }, text)));
}
export async function copy(text, button) {
  const old = button.textContent;
  try { await navigator.clipboard.writeText(text); button.textContent = 'Copied. Paste it into Claude.'; }
  catch { button.after(h('textarea', { rows: 6, class: 'copybox', value: text })); button.textContent = 'Copy the text below'; }
  setTimeout(() => { button.textContent = old; }, 3000);
}
