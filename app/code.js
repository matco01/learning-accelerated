// Missions where the learner writes real code. It runs in a separate worker, so an endless loop cannot freeze the app.
import { h, fill, btn } from './ui.js';
import { save } from './store.js';
import { missions } from './core/missions.js';
export function codeMission(root, b, d, done) {
  const m = missions[b.id]; d.hints ||= 0; const out = h('div', { class: 'results', role: 'status' }), hints = h('div'); let armed = true, worker, timer;
  const ed = h('textarea', { class: 'code', rows: Math.max(16, m.starter.split('\n').length + 3), spellcheck: 'false', autocapitalize: 'off', 'aria-label': 'Your code', value: d.code ?? m.starter, oninput: e => { d.code = e.target.value; save(); } });
  // Code from outside cannot be pasted, but somebody may move their own lines around.
  let mine = ''; const keep = () => { mine = ed.value.slice(ed.selectionStart, ed.selectionEnd); }; ed.addEventListener('copy', keep); ed.addEventListener('cut', keep); ed.addEventListener('drop', e => e.preventDefault());
  ed.addEventListener('paste', e => { const t = (e.clipboardData?.getData('text') || '').replace(/\r/g, ''); if (t.length <= 12 || t === mine) return; e.preventDefault(); fill(out, h('p', {}, h('strong', {}, 'Type it yourself. '), 'Pasting from outside is switched off here. Writing each line is how you find out whether you understand it.')); });
  const put = t => { ed.setRangeText(t, ed.selectionStart, ed.selectionEnd, 'end'); d.code = ed.value; save(); };
  ed.addEventListener('keydown', e => { if (e.key === 'Escape') { armed = false; return; } if (e.key === 'Tab' && armed && !e.shiftKey) { e.preventDefault(); put('  '); } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); go(); } else if (e.key === 'Enter') { const line = ed.value.slice(0, ed.selectionStart).split('\n').at(-1); e.preventDefault(); put('\n' + line.match(/^\s*/)[0] + (/\{\s*$/.test(line) ? '  ' : '')); } if (e.key !== 'Tab') armed = true; });
  const show = r => { run.disabled = false; fill(out, r.error ? h('p', { class: 'bad' }, r.error) : h('ul', { class: 'tests' }, r.results.map(t => h('li', { class: t.ok ? 'ok' : 'no' }, h('b', {}, t.ok ? 'Passed: ' : 'Not yet: '), t.name, t.ok ? null : h('span', {}, 'Expected ', h('code', {}, t.want), ' but got ', h('code', {}, t.got))))), r.logs?.length ? [h('p', { class: 'label' }, 'Printed with console.log'), h('pre', {}, r.logs.join('\n'))] : null, r.ok ? h('p', {}, h('strong', {}, 'All tests pass.')) : null); if (r.ok) done(); };
  const go = () => { if (run.disabled) return; run.disabled = true; fill(out, h('p', {}, 'Running.')); const stop = () => { clearTimeout(timer); worker.terminate(); }; worker = new Worker(new URL('./core/worker.js', import.meta.url), { type: 'module' });
    worker.onerror = () => { stop(); show({ error: 'The code could not be run.' }); };
    worker.onmessage = e => { if (e.data.ready) { timer = setTimeout(() => { stop(); show({ error: 'Stopped after 3 seconds. A loop probably never ends: check what makes its condition false.' }); }, 3000); worker.postMessage({ id: b.id, code: ed.value }); } else { stop(); show(e.data); } }; };
  // On a phone the signs of a programming language are hard to reach.
  const signs = h('div', { class: 'signkeys', role: 'group', 'aria-label': 'Signs' }, ['{', '}', '(', ')', '[', ']', '=', ';', '<', '>', '+', '-', '*', '/', '.', ',', "'", '&', '|', '!'].map(c => h('button', { type: 'button', onpointerdown: e => e.preventDefault(), onclick: () => { ed.focus({ preventScroll: true }); put(c); } }, c)));
  const run = btn('Run the tests', go, 'primary');
  const drawHints = () => fill(hints, d.hints ? h('ol', { class: 'hints' }, m.hints.slice(0, d.hints).map(t => h('li', {}, t))) : null, d.hints < m.hints.length ? h('button', { type: 'button', class: 'link', onclick: () => { d.hints++; save(); drawHints(); } }, d.hints ? 'Show another hint' : 'Show a hint') : null); drawHints();
  let sure = false; const reset = btn('Start over', () => { if (!sure) { sure = true; reset.textContent = 'Really delete my code?'; setTimeout(() => { sure = false; reset.textContent = 'Start over'; }, 3000); return; } ed.value = m.starter; d.code = m.starter; sure = false; reset.textContent = 'Start over'; save(); }, 'quiet');
  root.append(ed, signs, h('div', { class: 'actions' }, run, reset, h('span', { class: 'said' }, 'Ctrl + Enter runs the tests')), out, hints, h('details', {}, h('summary', {}, 'The JavaScript you need here'), h('pre', { class: 'crib' }, CRIB)));
}
const CRIB = `let total = 0;              // a value that can change
const list = [4, 8, 15];    // a list; positions start at 0
list[0]                     // 4
list.length                 // 3
list.push(16);              // add at the end

for (let i = 0; i < list.length; i++) {
  total = total + list[i];  // runs once for each position
}
for (const item of list) { }  // runs once for each item

if (total === 43) { } else { }  // === asks "is it equal?"

const person = { name: 'Eva', age: 20 };
person.name                 // 'Eva'

function double(x) { return x * 2; }
console.log(double(4));     // print something to check it`;
