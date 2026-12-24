// Gate Lab engine. A wire maps an input pin ("g1.0" or "out.0") to a source ("in.0" or "g1").
// cost counts NAND gates, for the gate lab. t and ps are the transistors and the delay of a real gate in CMOS, for the open challenges. NOR, AOI and OAI are only used there.
export const PARTS = {
  NAND: { pins: 2, cost: 1, t: 4, ps: 12, f: (a, b) => !(a && b) },
  NOT: { pins: 1, cost: 1, t: 2, ps: 10, f: a => !a },
  AND: { pins: 2, cost: 2, t: 6, ps: 22, f: (a, b) => a && b },
  OR: { pins: 2, cost: 3, t: 6, ps: 26, f: (a, b) => a || b },
  XOR: { pins: 2, cost: 4, t: 12, ps: 24, f: (a, b) => a !== b },
  NOR: { pins: 2, cost: 4, t: 4, ps: 16, f: (a, b) => !(a || b) },
  AOI: { pins: 3, cost: 4, t: 6, ps: 18, f: (a, b, c) => !(a && b || c) },
  OAI: { pins: 3, cost: 4, t: 6, ps: 18, f: (a, b, c) => !((a || b) && c) },
};
export const LEVELS = [
  { id: 'not', name: 'NOT', unlocks: 'NOT', inputs: ['A'], outputs: ['Out'], best: 1, goal: 'Output the opposite of A.', f: a => [!a], hint: 'What does a NAND do when both of its inputs are the same signal?' },
  { id: 'and', name: 'AND', unlocks: 'AND', inputs: ['A', 'B'], outputs: ['Out'], best: 2, goal: 'Output 1 only when A and B are both 1.', f: (a, b) => [a && b], hint: 'NAND means "not AND". How do you undo the "not"?' },
  { id: 'or', name: 'OR', unlocks: 'OR', inputs: ['A', 'B'], outputs: ['Out'], best: 3, goal: 'Output 1 when at least one input is 1.', f: (a, b) => [a || b], hint: '"A or B" is the same as "not (not A and not B)".' },
  { id: 'xor', name: 'XOR', unlocks: 'XOR', inputs: ['A', 'B'], outputs: ['Out'], best: 4, goal: 'Output 1 when the inputs are different.', f: (a, b) => [a !== b], hint: 'XOR is "A or B, but not both". "Not both" is a gate you already have.' },
  { id: 'half', name: 'Half adder', inputs: ['A', 'B'], outputs: ['Sum', 'Carry'], best: 5, goal: 'Add two bits. 1 + 1 gives Sum 0 and Carry 1.', f: (a, b) => [a !== b, a && b], hint: 'Write out all four sums. Sum and Carry each match a gate you have built.' },
  { id: 'full', name: 'Full adder', inputs: ['A', 'B', 'Carry in'], outputs: ['Sum', 'Carry out'], best: 9, goal: 'Add three bits, so that adders can be chained together.', f: (a, b, c) => { const n = a + b + c; return [n % 2 === 1, n > 1]; }, hint: 'Add A and B first, then add the carry to that result. A carry can come from either addition.' },
  { id: 'latch', name: 'Memory latch', inputs: ['Set (0 = set)', 'Reset (0 = reset)'], outputs: ['Q'], best: 2, goal: 'Remember one bit. Set = 0 makes Q 1. Reset = 0 makes Q 0. When both are 1, Q keeps its last value.', sequence: [[[0, 1], [1]], [[1, 1], [1]], [[1, 0], [0]], [[1, 1], [0]], [[0, 1], [1]], [[1, 1], [1]]], hint: 'Feed the output of each of two NANDs back into the other one.' },
];
export function evaluate(circuit, inputs, prev = {}) {
  const v = { ...prev };
  const read = pin => { const s = circuit.wires[pin]; if (!s) return false; return s.startsWith('in.') ? !!inputs[+s.slice(3)] : !!v[s]; };
  let stable = false;
  for (let pass = 0; pass < circuit.gates.length * 2 + 4 && !stable; pass++) {
    stable = true;
    for (const g of circuit.gates) {
      const part = PARTS[g.type];
      const out = part.f(...Array.from({ length: part.pins }, (_, i) => read(`${g.id}.${i}`)));
      if (out !== v[g.id]) { v[g.id] = out; stable = false; }
    }
  }
  return { v, stable, read };
}
// How many transistors a circuit takes, and the delay of its slowest way from an input to an output. A signal that comes back to itself never ends.
export const transistors = circuit => circuit.gates.reduce((n, g) => n + PARTS[g.type].t, 0);
export function slowest(circuit, outputs = 1) {
  const late = new Map(), byId = new Map(circuit.gates.map(g => [g.id, g])), at = src => { if (!src || src.startsWith('in.')) return 0; if (late.has(src)) return late.get(src); late.set(src, Infinity); const g = byId.get(src), t = PARTS[g.type].ps + Math.max(...Array.from({ length: PARTS[g.type].pins }, (_, i) => at(circuit.wires[`${src}.${i}`]))); late.set(src, t); return t; };
  return Math.max(...Array.from({ length: outputs }, (_, i) => at(circuit.wires[`out.${i}`])));
}
// The output while input k has no value yet, because it is just changing: true, false, or null when it depends on it. Whatever the times of the gates are, an output that is null here could flicker.
export function sure(circuit, inputs, k) {
  const seen = new Map(), byId = new Map(circuit.gates.map(g => [g.id, g])), at = src => { if (src.startsWith('in.')) { const i = +src.slice(3); return i === k ? null : !!inputs[i]; } if (seen.has(src)) return seen.get(src); const part = PARTS[byId.get(src).type], ins = Array.from({ length: part.pins }, (_, i) => at(circuit.wires[`${src}.${i}`])), open = ins.map((x, i) => x === null ? i : -1).filter(i => i >= 0), out = new Set(); for (let n = 0; n < 2 ** open.length; n++) out.add(!!part.f(...ins.map((x, i) => x === null ? !!(n >> open.indexOf(i) & 1) : x))); const v = out.size === 1 ? [...out][0] : null; seen.set(src, v); return v; };
  return at(circuit.wires['out.0']);
}
export const cost = circuit => circuit.gates.reduce((n, g) => n + PARTS[g.type].cost, 0);
export function checkLevel(level, circuit) {
  const rows = []; let prev = {};
  const tests = level.sequence || Array.from({ length: 2 ** level.inputs.length }, (_, n) => {
    const ins = level.inputs.map((_, i) => (n >> (level.inputs.length - 1 - i)) & 1);
    return [ins, level.f(...ins.map(Boolean)).map(Number)];
  });
  for (const [ins, want] of tests) {
    const r = evaluate(circuit, ins, level.sequence ? prev : {}); prev = r.v;
    const got = level.outputs.map((_, i) => Number(r.read(`out.${i}`)));
    rows.push({ ins, want, got, ok: r.stable && got.every((g, i) => g === want[i]) });
  }
  return { rows, ok: rows.every(r => r.ok) };
}
