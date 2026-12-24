// Open challenge of the unit Switches: one stroke of a digit in a display, from four bits. 10 to 15 never come, so what the circuit does there is free.
import { pick } from '../../core/drills.js';
import { circuit, words, test, describe, last, uses, FACTS, fourInputs } from './gates.js';
import { memo } from './kit.js';
// For the digits 0 to 9: is the stroke on? Two displays draw 6, 7 and 9 in different ways, so some strokes have two versions.
const SEG = { a: ['the top one', '1011011111', 0], a2: ['the top one', '1011010111', 0, 'This display draws the 6 without it. '], b: ['the upper right one', '1111100111', 1], d: ['the bottom one', '1011011011', 3], d2: ['the bottom one', '1011011010', 3, 'This display draws the 9 without it. '], e: ['the lower left one', '1010001010', 4], f: ['the upper left one', '1000111011', 5], f2: ['the upper left one', '1000111111', 5, 'This display draws the 7 with it. '], g: ['the middle one', '0011111011', 6] };
// Stroke, picoseconds and transistors that are allowed, and the smallest circuit we know. Found by going through all circuits without shared parts, from cheap to expensive.
const ROUNDS = [
['a', 60, 40, 'NOR 0 2,XOR 1 3,NAND 4 5'], ['a', 40, 34, 'NOR 0 2,XOR 1 3,NAND 4 5'],
  ['a2', 60, 40, 'NOR 1 3,NOR 0 4,NOR 1 2,NOT 6,NAND 3 7,NAND 5 8'], ['a2', 48, 38, 'NOR 1 3,NOR 0 4,NOT 1,NOT 2,NAND 6 7,NAND 3 8,NAND 5 9'],
  ['b', 60, 34, 'XOR 2 3,NAND 1 4'], ['b', 40, 28, 'XOR 2 3,NAND 1 4'],
  ['d', 70, 48, 'NOR 1 3,NOR 0 4,NAND 1 3,XOR 2 6,NAND 5 7'], ['d', 50, 40, 'NOR 1 3,NOR 0 4,NAND 1 3,XOR 2 6,NAND 5 7'],
  ['d2', 60, 44, 'NAND 1 3,NOR 1 3,NOR 2 5,XOR 4 6'], ['d2', 50, 40, 'NOR 1 3,NOT 4,NAND 1 3,XOR 2 6,NAND 5 7'],
  ['e', 60, 28, 'NOT 1,NOR 2 4,NOR 3 5'], ['e', 36, 26, 'NOT 3,NAND 2 4,NOT 1,NAND 6 4,NAND 5 7'],
  ['f', 60, 40, 'NAND 2 3,NAND 1 4,NOR 2 3,NOR 0 6,NAND 5 7'], ['f', 46, 32, 'NAND 2 3,NAND 1 4,NOR 2 3,NOR 0 6,NAND 5 7'],
  ['f2', 60, 30, 'NOR 0 1,NOR 2 3,NOT 5,NAND 4 6'], ['f2', 36, 26, 'NOR 0 1,NOT 2,NOT 3,NAND 5 6,NAND 4 7'],
  ['g', 60, 44, 'NAND 2 3,NAND 1 4,NOR 0 2,NOR 1 6,NOT 7,NAND 5 8'], ['g', 48, 38, 'NOT 2,NAND 1 4,NAND 1 3,NOT 0,NAND 7 4,NAND 6 8,NAND 5 9'],
];
const NAMES = ['8', '4', '2', '1'], bitsOf = d => [3, 2, 1, 0].map(k => d >> k & 1), roundOf = v => ROUNDS.find(r => r[0] === v.seg && r[1] === v.ps), rowsOf = v => [...SEG[v.seg][1]].map((x, d) => ({ ins: bitsOf(d), want: +x })), known = v => circuit(roundOf(v)[3]), measure = (v, c) => test(c, rowsOf(v)), top = memo((seg, ps) => measure({ seg, ps }, known({ seg, ps })).t);
const on = v => [...SEG[v.seg][1]].map((x, d) => +x ? d : null).filter(x => x !== null), off = v => [...SEG[v.seg][1]].map((x, d) => +x ? null : d).filter(x => x !== null), list = a => a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : String(a[0]);
const STANDARD = ['1111110', '0110000', '1101101', '1111001', '0110011', '1011011', '1011111', '1110000', '1111111', '1111011'];
// The seven strokes of a digit, 60 wide and 110 high. look(i) says how stroke i looks.
function strokes(g, x, y, look, k = 1) { const w = 60 * k, h = 55 * k, S = [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 1, 2], [0, 2, 1, 2], [0, 1, 0, 2], [0, 0, 0, 1], [0, 1, 1, 1]]; S.forEach(([a, b, c, d], i) => { const q = look(i), v = a === c, p = 7 * k; g.line(x + a * w + (v ? 0 : p), y + b * h + (v ? p : 0), x + c * w - (v ? 0 : p), y + d * h - (v ? p : 0), q); }); }

export default {
  id: 'digit', unit: 'switches', bench: 'gates', name: 'One stroke of a digit', time: '30 to 45 minutes', from: 'gates', uses: ['transistor', 'bits', 'gates'],
  about: 'The digits of a clock are made of seven strokes, and each one needs its own circuit. Design one with as few transistors as you can.',
  make: r => { const [seg, ps, most] = pick(r, ROUNDS); return { seg, ps, most }; },
  goal: v => `A digit arrives as four bits: 8, 4, 2 and 1. Build the circuit that switches one stroke of the display, ${SEG[v.seg][0]}.`,
  story: v => `${SEG[v.seg][3] || ''}It must be on for ${list(on(v))}, and off for ${list(off(v))}. The numbers 10 to 15 never come.`,
  limits: v => [
    { id: 'right', name: 'All ten digits', want: `on for ${on(v).join(', ')}, off for ${off(v).join(', ')}`, ok: m => m.wrong === 0, got: m => m.wrong ? `${m.wrong} ${m.wrong === 1 ? 'digit' : 'digits'} wrong` : 'all right' },
    { id: 'size', name: 'Size', want: `at most ${v.most} transistors`, ok: m => m.t <= v.most, got: m => `${m.t} transistors` },
    { id: 'speed', name: 'Speed', want: `the answer after ${v.ps} ps at the latest`, ok: m => m.ps <= v.ps, got: m => `${m.ps} ps` },
  ],
  facts: FACTS, level: () => fourInputs(NAMES), measure, known, describe, doubt: ['Is there one with fewer transistors?', 'Try it on a breadboard with gate chips and a display'],
  view: { w: 460, h: 150, picks: () => Array.from({ length: 10 }, (_, d) => [String(d), bitsOf(d)]), draw(g, v, ins, out) { const d = ins[0] * 8 + ins[1] * 4 + ins[2] * 2 + ins[3], mine = SEG[v.seg][2], want = d < 10 ? +SEG[v.seg][1][d] : null, lit = !!out[0], ok = want === null || lit === !!want; strokes(g, 60, 20, i => i === mine ? { line: lit ? 'hot' : 'soft', lw: lit ? 11 : 3, dash: lit ? [] : [5, 7] } : { line: d < 10 && +STANDARD[d][i] ? 'ink' : 'sunk', lw: 9 }); g.text(190, 46, d < 10 ? `This is the ${d}` : `${d} never comes`, { size: 22, bold: true, align: 'left' }); g.text(190, 80, `Your stroke is ${lit ? 'on' : 'off'}`, { size: 17, align: 'left', fill: lit ? 'hot' : 'soft' }); g.text(190, 108, want === null ? 'Whatever it does is fine' : ok ? 'That is right' : `It should be ${want ? 'on' : 'off'}`, { size: 17, align: 'left', fill: want === null ? 'soft' : ok ? 'good' : 'bad' }); } },
  draw(g, t) { g.clear(); const d = Math.floor(t / 1.1) % 10; strokes(g, 210, 45, i => i === 6 ? { line: +STANDARD[d][6] ? 'hot' : 'sunk', lw: 13 } : { line: +STANDARD[d][i] ? 'ink' : 'sunk', lw: 11 }); bitsOf(d).forEach((b, i) => { g.text(76, 40 + i * 40, NAMES[i], { size: 17, fill: 'soft' }); g.dot(110, 40 + i * 40, 9, b ? 'sig' : 'code', 1, 'soft'); g.line(124, 40 + i * 40, 180, 40 + i * 40, { line: b ? 'sig' : 'code', lw: 3 }); }); },
  best: { key: 't', low: true, of: m => m.t, from: v => v.most + 2, top: v => top(v.seg, v.ps), say: x => `${x} transistors` },
  predict: { q: 'Before you test it: after how many picoseconds is the answer there?', unit: 'ps', of: m => m.ps, how: () => 'Follow every way from an input to the output and add up the times of its gates. The slowest way counts. The times stand under Good to know.' },
  plan: v => { const n = v.ps % 3 + 2, few = off(v); return [
    { id: 'matter', name: 'What matters?', q: 'What do you have to know before you start? Choose everything you need.', kind: 'many', items: [['For which digits the stroke is on', 1], ['Which inputs never come', 1], ['How many transistors each gate has', 1], ['Which colour the light has', 0], ['In which order the digits come', 0], ['How large the display is', 0]], why: 'Four bits have 16 combinations, but only 10 of them happen. The other 6 are a gift, as you will see.' },
    { id: 'free', name: 'The numbers that never come', q: '**10 to 15** never arrive. What does that mean for your circuit?', kind: 'pick', o: ['It may do there whatever saves gates', 'It has to keep the stroke off there', 'It needs one more input to notice them'], a: 0, why: 'Engineers call this "don\'t care". Example: 8 and 9 are the only digits with the bit 8. So that one bit already says "8 or 9", and you need not check the other three.' },
    { id: 'side', name: 'On or off?', q: `The stroke is on for ${on(v).length} digits and off for ${few.length}. What do you describe with gates?`, kind: 'pick', o: few.length < on(v).length ? ['When it is off, and turn the answer around', 'When it is on, because that is the question', 'Both, so that one checks the other'] : ['When it is on, because that is rarer', 'When it is off, and turn the answer around', 'Both, so that one checks the other'], a: 0, why: 'The rarer side is shorter to describe. Turning around costs nothing if your last gate is a NAND or a NOR, because these already have a NOT inside.' },
    { id: 'cost', name: 'Count', q: `How many transistors have **1 NOT, ${n} NANDs and 1 XOR**? A NOT has 2, a NAND 4 and an XOR 12.`, kind: 'number', unit: 'transistors', a: 14 + n * 4, tol: 0.001, nudge: `Not yet. ${n} NANDs with 4 each, and the other two.`, how: `2 + ${n} × 4 + 12`, why: `You may use ${v.most}. An XOR is as large as three NANDs, so it has to be worth it.` },
    { id: 'and', name: 'Why NAND?', q: 'A NAND has 4 transistors and an AND has 6. Why is the simpler gate the larger one?', kind: 'pick', o: ['In a chip, an AND is a NAND with a NOT behind it', 'An AND needs two more transistors to amplify', 'A NAND shares its transistors with its neighbour'], a: 0, why: 'NMOS and PMOS transistors turn a signal around by nature. So NAND and NOR come for free, and an AND has to turn the signal around once more.' },
    { id: 'late', name: 'The slowest way', q: 'One way to the output goes through a **NOT and two NANDs**, another through an **XOR and one NAND**. After how many ps is the answer there? NOT 10, NAND 12, XOR 24.', kind: 'number', unit: 'ps', a: 36, tol: 0.001, nudge: 'Not yet. Add up each way on its own. The later one counts.', how: '24 + 12', why: `The first way takes 34 ps, the second 36. The output is only right when both have arrived. You have ${v.ps} ps.` },
  ]; },
  hints: v => [`Write the ten digits below each other with their four bits. The stroke is off for ${list(off(v))} only: what do these have in common, that no other digit has?`, 'Give the digits that never come whatever value makes a group larger. Then try a NAND as the last gate: it is 1 as soon as one of its inputs is 0, so each gate in front of it can be one reason.', `One that works: ${words(roundOf(v)[3], NAMES)}.`],
  ways: [
    { id: 'xor', name: 'Comparing bits', is: c => uses(c, 'XOR'), say: 'An XOR asks whether two bits are different. It is large, but here it replaces several others.' },
    { id: 'reasons', name: 'Collecting reasons', is: c => ['NAND', 'OR'].includes(last(c)), say: 'Each gate in front of the last one is a reason to switch the stroke on, and one is enough. Most circuits in a chip are written down like this.' },
    { id: 'rule', name: 'Ruling out', is: c => ['NOR', 'AND'].includes(last(c)), say: 'Your last gate only says yes when nothing speaks against it.' },
  ],
  because: v => `${describe(known(v))}. It uses the numbers that never come, so it can ignore bits that a careful circuit would check.`,
};
