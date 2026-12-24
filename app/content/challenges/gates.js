// What the open challenges about gates share: circuits written as a list, how a circuit is measured, and facts about gates.
import { PARTS, evaluate, slowest, transistors } from '../../core/logic.js';
export const GATES = ['NOT', 'NAND', 'NOR', 'AND', 'OR', 'XOR'];
// 'NOR 0 2,XOR 1 3,NAND 4 5': the numbers 0 to 3 are the inputs, 4 is the first gate of the list, 5 the second. The last gate is the output.
const read = text => text.split(',').map(x => { const [type, ...from] = x.split(' '); return { type, from: from.map(Number) }; });
export function circuit(text) {
  const list = read(text), depth = [0, 0, 0, 0], col = {}; list.forEach(g => { const d = 1 + Math.max(...g.from.map(i => depth[i])); depth.push(d); (col[d] ||= []).push(depth.length - 5); }); const most = Math.max(...depth), name = i => i < 4 ? 'in.' + i : 'g' + (i - 3), wires = {};
  const gates = list.map((g, i) => { const d = depth[i + 4], c = col[d]; g.from.forEach((s, k) => { wires[`g${i + 1}.${k}`] = name(s); }); return { id: 'g' + (i + 1), type: g.type, x: Math.round(most > 1 ? 118 + (d - 1) * 440 / (most - 1) : 330), y: Math.round(4 + (c.indexOf(i) + 0.5) / c.length * 342) }; });
  wires['out.0'] = name(list.length + 3); return { gates, wires, n: list.length };
}
// The list in words, for the last hint.
export const words = (text, names) => { const list = read(text), of = i => i < 4 ? names[i] : 'EFGHIJKLMN'[i - 4]; return list.map((g, i) => `${i === list.length - 1 ? 'Output' : of(i + 4)} = ${g.type}(${g.from.map(of).join(', ')})`).join(', '); };
// rows: [{ ins, want }]. Every gate on the board counts, also one that is not used.
export function test(c, rows) {
  if (!c.wires['out.0']) return { trouble: 'Nothing goes to the output yet. The last gate has to be connected to it.' }; const open = c.gates.find(g => Array.from({ length: PARTS[g.type].pins }, (_, i) => c.wires[`${g.id}.${i}`]).some(x => !x)); if (open) return { trouble: `An input of a gate (${open.type}) is not connected. In a real chip it could be anything. Connect it, or delete the gate.` };
  const out = rows.map(({ ins, want }) => { const e = evaluate(c, ins); return { ins, got: [e.read('out.0') ? 1 : 0], want: [want], stable: e.stable, ok: e.stable && (e.read('out.0') ? 1 : 0) === want }; }), ps = slowest(c); if (!isFinite(ps) || out.some(r => !r.stable)) return { trouble: 'A signal runs in a circle, so the circuit never settles.' };
  return { rows: out, wrong: out.filter(r => !r.ok).length, t: transistors(c), ps };
}
export const describe = c => { const n = {}; c.gates.forEach(g => { n[g.type] = (n[g.type] || 0) + 1; }); return Object.entries(n).map(([t, k]) => `${k} ${t}`).join(', '); };
export const last = c => c.gates.find(g => g.id === c.wires['out.0'])?.type, uses = (c, t) => c.gates.some(g => g.type === t);
export const FACTS = [`Transistors in each gate: ${GATES.map(t => `${t} ${PARTS[t].t}`).join(', ')}.`, `Time each gate needs, in picoseconds: ${GATES.map(t => `${t} ${PARTS[t].ps}`).join(', ')}. These are rounded values for a chip of today, and they depend on what hangs behind a gate.`, 'The slowest way from an input to the output decides how late the answer comes. Ways next to each other do not add up.', 'Three NANDs, two in front and one behind, do the same as (A AND B) OR (C AND D). The two NOTs in the middle cancel out.'];
export const fourInputs = names => ({ name: 'Your circuit', inputs: names, outputs: ['Out'], parts: GATES, goal: '' });
