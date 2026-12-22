import { h, s, fill, choices } from '../ui.js';
import { OPS, assemble, boot, step, CPU_MISSIONS, checkCpu, compile } from '../core/machine.js';
export function cpu(root, ctx) {
  const d = ctx.data; d.src ||= {}; d.ok ||= {}; let m = CPU_MISSIONS.find(x => !d.ok[x.id]) || CPU_MISSIONS[0], prog, st, timer, msg = ''; const box = h('div'); let ed, list, regs, mem, note;
  const reset = () => { clearInterval(timer); timer = null; prog = assemble(d.src[m.id] ?? m.start); st = boot(m.tests[0]); };
  const show = () => {
    fill(regs, [['A', st.a], ['Next line', prog.program[st.pc]?.line + 1 || 'end'], ['Steps', st.steps], ['Output', st.out.join(' ') || 'nothing']].map(([k, v]) => h('div', { class: 'reading' }, h('span', {}, k), h('b', {}, v))));
    fill(mem, st.mem.map((v, i) => h('div', { class: v ? 'mem full' : 'mem' }, h('span', {}, i), v)));
    const now = prog.program[st.pc]?.line; fill(list, (d.src[m.id] ?? m.start).split('\n').map((l, i) => h('div', { class: i === now && !st.halted ? 'now' : '' }, l || ' ')));
    note.textContent = msg || (prog.errors.length ? prog.errors.join(' ') : st.halted ? `Stopped after ${st.steps} steps.` : 'Press Step to follow each instruction.');
  };
  const go = many => { if (prog.errors.length) { msg = ''; return show(); } if (st.halted) st = boot(m.tests[0]); msg = ''; if (!many) { step(st, prog.program); return show(); } clearInterval(timer); timer = setInterval(() => { step(st, prog.program); show(); if (st.halted || st.steps > 2000) { clearInterval(timer); if (!st.halted) { msg = 'Stopped after 2,000 steps. The loop does not seem to end.'; show(); } } }, 40); };
  const draw = () => {
    reset(); ed = h('textarea', { class: 'code', rows: 17, spellcheck: 'false', 'aria-label': 'Program', value: d.src[m.id] ?? m.start, oninput: e => { d.src[m.id] = e.target.value; msg = ''; ctx.save(); reset(); show(); } }); list = h('div', { class: 'listing dark', 'aria-hidden': 'true' }); regs = h('div', { class: 'readings' }); mem = h('div', { class: 'memory' }); note = h('p', { class: 'simnote', role: 'status' });
    fill(box, choices(CPU_MISSIONS.map(x => [x.id, (d.ok[x.id] ? '✓ ' : '') + x.name]), m.id, id => { m = CPU_MISSIONS.find(x => x.id === id); msg = ''; draw(); }, 'Program'), h('p', { class: 'goal' }, m.goal), h('div', { class: 'cpu' }, ed, h('div', {}, regs, h('p', { class: 'label' }, 'Memory cells'), mem, list)),
      h('div', { class: 'simrow' }, h('button', { class: 'btn small', type: 'button', onclick: () => go(false) }, 'Step'), h('button', { class: 'btn small', type: 'button', onclick: () => go(true) }, 'Run'), h('button', { class: 'btn small quiet', type: 'button', onclick: () => { reset(); msg = ''; show(); } }, 'Back to start'), h('button', { class: 'btn small primary', type: 'button', onclick: () => { clearInterval(timer); const r = checkCpu(m, d.src[m.id] ?? m.start); msg = r.msg; if (r.ok) { d.ok[m.id] = true; ctx.save(); if (CPU_MISSIONS.every(x => d.ok[x.id])) ctx.done(); draw(); note.textContent = r.msg; } else show(); } }, 'Check program')), note,
      h('details', {}, h('summary', {}, 'The nine instructions'), h('dl', { class: 'ops' }, Object.entries(OPS).map(([k, v]) => [h('dt', {}, k), h('dd', {}, v)])), h('p', {}, 'A is the only register. Cells and results hold 0 to 255. Text after ; is ignored. A name followed by : is a label you can jump to.'))); show();
  };
  root.append(box); draw(); return () => clearInterval(timer);
}
export function compiler(root, ctx) {
  let text = '2 + 3 * 4'; const out = h('div'), input = h('input', { type: 'text', class: 'wide mono', value: text, 'aria-label': 'Expression', maxlength: 60, oninput: e => { text = e.target.value; draw(); } });
  const layout = n => { if ('n' in n) return { w: 1, d: 1, label: n.n, kids: [] }; const l = layout(n.l), r = layout(n.r); return { w: l.w + r.w, d: Math.max(l.d, r.d) + 1, label: n.op, kids: [l, r] }; };
  const draw = () => {
    try {
      const r = compile(text), t = layout(r.tree), W = Math.max(260, t.w * 58), nodes = [], lines = [];
      const place = (n, x, y) => { const cx = (x + n.w / 2) * W / t.w; let at = x; n.kids.forEach(k => { lines.push(s('line', { x1: cx, y1: y, x2: (at + k.w / 2) * W / t.w, y2: y + 54, class: 'wire' })); place(k, at, y + 54); at += k.w; }); nodes.push(s('g', { class: n.kids.length ? 'node op' : 'node' }, s('circle', { cx, cy: y, r: 17 }), s('text', { x: cx, y: y + 5, 'text-anchor': 'middle' }, n.label))); }; place(t, 0, 24);
      const ok = r.value === 20 && r.tokens.filter(x => /\d/.test(x)).join(' ') === '2 3 4' && r.tokens.every(x => /[\d+*()]/.test(x)); if (ok) ctx.done();
      fill(out, h('div', { class: 'phases' }, h('section', {}, h('h4', {}, '1. Tokens'), h('p', { class: 'tokens' }, r.tokens.map(x => h('span', {}, x)))), h('section', {}, h('h4', {}, '2. Tree'), s('svg', { viewBox: `0 0 ${W} ${t.d * 54}`, class: 'tree dark', style: `max-width:${W}px`, role: 'img', 'aria-label': 'Tree of the expression' }, lines, nodes)), h('section', {}, h('h4', {}, '3. Instructions'), h('pre', {}, r.code.join('\n'))), h('section', {}, h('h4', {}, 'Result'), h('p', { class: 'big' }, Number.isInteger(r.value) ? r.value : r.value.toFixed(3)))), h('p', { class: 'simnote', role: 'status' }, ok ? 'The brackets are not in the tree at all. They only changed its shape, and that was their whole job.' : 'PUSH puts a number on a pile. ADD and MUL take the top two numbers and put back the result.'));
    } catch (e) { fill(out, h('p', { class: 'simnote', role: 'status' }, e.message)); }
  };
  root.append(h('label', { class: 'field' }, h('span', { class: 'label' }, 'Expression'), input), out); draw();
}
