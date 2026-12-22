// A tiny 8-bit computer, a small expression compiler, and cache and power models.
export const OPS = {
  LDI: 'put this number in A', LDA: 'copy a memory cell into A', STA: 'copy A into a memory cell',
  ADD: 'add a memory cell to A', SUB: 'subtract a memory cell from A',
  JMP: 'jump to a label', JZ: 'jump to a label if A is 0', OUT: 'send A to the output', HLT: 'stop',
};
const NO_ARG = ['OUT', 'HLT'];
export function assemble(src) {
  const program = [], labels = {}, errors = [];
  src.split('\n').forEach((raw, line) => {
    let t = raw.split(';')[0].trim(); if (!t) return;
    const m = t.match(/^([A-Za-z_]\w*):\s*(.*)$/);
    if (m) { labels[m[1].toLowerCase()] = program.length; t = m[2]; if (!t) return; }
    const [op0, arg, extra] = t.split(/\s+/), op = op0.toUpperCase();
    const bad = msg => errors.push(`Line ${line + 1}: ${msg}`);
    if (!OPS[op]) return bad(`"${op0}" is not an instruction.`);
    if (NO_ARG.includes(op) ? arg !== undefined : arg === undefined || extra) return bad(NO_ARG.includes(op) ? `${op} takes nothing after it.` : `${op} needs exactly one value.`);
    program.push({ op, arg, line });
  });
  for (const i of program) {
    if (NO_ARG.includes(i.op)) continue;
    const bad = msg => errors.push(`Line ${i.line + 1}: ${msg}`);
    if (i.op === 'JMP' || i.op === 'JZ') { const to = labels[i.arg.toLowerCase()]; if (to === undefined) bad(`there is no label "${i.arg}".`); i.value = to; continue; }
    i.value = Number(i.arg); const max = i.op === 'LDI' ? 255 : 15;
    if (!Number.isInteger(i.value) || i.value < 0 || i.value > max) bad(`${i.op} needs a whole number from 0 to ${max}.`);
  }
  return { program, errors };
}
export const boot = (mem = []) => ({ a: 0, pc: 0, mem: Array.from({ length: 16 }, (_, i) => mem[i] || 0), out: [], halted: false, steps: 0 });
export function step(s, program) {
  if (s.halted) return s;
  const i = program[s.pc]; if (!i) { s.halted = true; return s; }
  s.pc++; s.steps++;
  if (i.op === 'LDI') s.a = i.value;
  else if (i.op === 'LDA') s.a = s.mem[i.value];
  else if (i.op === 'STA') s.mem[i.value] = s.a;
  else if (i.op === 'ADD') s.a = (s.a + s.mem[i.value]) & 255;
  else if (i.op === 'SUB') s.a = (s.a - s.mem[i.value]) & 255;
  else if (i.op === 'JMP') s.pc = i.value;
  else if (i.op === 'JZ') { if (s.a === 0) s.pc = i.value; }
  else if (i.op === 'OUT') s.out.push(s.a);
  else if (i.op === 'HLT') s.halted = true;
  return s;
}
export function run(program, mem, limit = 20000) { const s = boot(mem); while (!s.halted && s.steps < limit) step(s, program); return s; }
export const CPU_MISSIONS = [
  { id: 'add', name: 'Add', goal: 'Cells 0 and 1 hold two numbers. Output their sum.', tests: [[7, 5], [20, 22], [0, 9]], f: (a, b) => a + b, start: '; Cells 0 and 1 already hold the inputs.\nLDA 0      ; copy cell 0 into A\nOUT        ; this outputs cell 0 only. Fix it.\nHLT\n' },
  { id: 'multiply', name: 'Multiply', goal: 'Output cell 0 times cell 1. There is no multiply instruction.', tests: [[6, 7], [3, 5], [0, 9], [9, 0], [1, 1]], f: (a, b) => a * b, start: '; Multiplying is adding again and again.\n; Idea: keep a total in cell 2 and count cell 0 down to 0.\nLDI 1\nSTA 15     ; keep the number 1 here, for counting down\n\nloop:\nLDA 0\nJZ done\n; your code here\n\ndone:\nLDA 2\nOUT\nHLT\n' },
];
export function checkCpu(mission, src) {
  const { program, errors } = assemble(src);
  if (errors.length) return { ok: false, msg: errors.join(' ') };
  for (const [a, b] of mission.tests) {
    const s = run(program, [a, b]), want = mission.f(a, b);
    if (!s.halted) return { ok: false, msg: `With ${a} and ${b}, the program never stops. Check that your loop can reach its end.` };
    if (s.out.length !== 1 || s.out[0] !== want) return { ok: false, msg: `With ${a} and ${b}, the output should be ${want}, but it was ${s.out.length ? s.out.join(', ') : 'nothing'}.` };
  }
  return { ok: true, msg: `Correct for all ${mission.tests.length} tests.` };
}
export function compile(text) {
  const tokens = text.match(/\d+|[+\-*/()]|\S/g) || []; let i = 0;
  const bad = tokens.find(t => !/^(\d+|[+\-*/()])$/.test(t)); if (bad) throw new Error(`I do not know the symbol "${bad}".`);
  const chain = (next, ops) => { let l = next(); while (ops.includes(tokens[i])) { const op = tokens[i++]; l = { op, l, r: next() }; } return l; };
  const atom = () => {
    const t = tokens[i++]; if (t === undefined) throw new Error('The expression ends too early.');
    if (t === '(') { const e = sum(); if (tokens[i++] !== ')') throw new Error('A closing bracket is missing.'); return e; }
    if (!/^\d+$/.test(t)) throw new Error(`I expected a number but found "${t}".`);
    return { n: Number(t) };
  };
  const product = () => chain(atom, ['*', '/']), sum = () => chain(product, ['+', '-']);
  const tree = sum(); if (i < tokens.length) throw new Error(`I did not expect "${tokens[i]}" there.`);
  const code = [], names = { '+': 'ADD', '-': 'SUB', '*': 'MUL', '/': 'DIV' };
  const emit = n => { if ('n' in n) code.push(`PUSH ${n.n}`); else { emit(n.l); emit(n.r); code.push(names[n.op]); } }; emit(tree);
  const value = n => { if ('n' in n) return n.n; const a = value(n.l), b = value(n.r); return n.op === '+' ? a + b : n.op === '-' ? a - b : n.op === '*' ? a * b : a / b; };
  return { tokens, tree, code, value: value(tree) };
}
export function cacheRun(order, size = 16, lineSize = 8, lines = 8) {
  const cache = [], steps = []; let misses = 0;
  for (let i = 0; i < size * size; i++) {
    const a = Math.floor(i / size), b = i % size, cell = order === 'rows' ? a * size + b : b * size + a, line = Math.floor(cell / lineSize), at = cache.indexOf(line), hit = at >= 0;
    if (hit) cache.splice(at, 1); else { misses++; if (cache.length === lines) cache.shift(); }
    cache.push(line); steps.push({ cell, line, hit });
  }
  return { steps, misses, time: (steps.length - misses) + misses * 100 };
}
export function chipPower(volts, cores, parallel = 0.9) {
  const ghz = 6 * (volts - 0.4), watts = cores * (2.2 * volts * volts * ghz + 0.3 * volts);
  return { ghz, watts, speed: ghz / ((1 - parallel) + parallel / cores) };
}
