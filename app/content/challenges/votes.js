// Open challenge of the unit Switches: four sensors vote, and some votes count more. Adding them up is one way, listing the groups that are enough is another.
import { pick } from '../../core/drills.js';
import { circuit, words, test, describe, uses, FACTS, fourInputs } from './gates.js';
import { memo } from './kit.js';
// The votes of A, B, C and D and how many are needed, then picoseconds and transistors that are allowed, and the smallest circuit we know. Found by going through all circuits without shared parts, from cheap to expensive.
// With gates of two inputs, none of these can be faster than 46 ps.
const ROUNDS = [
  ['22113', 64, 44, 'NAND 0 1,NOR 0 1,NOR 2 3,NOR 5 6,NOT 7,NAND 4 8'], ['22113', 50, 40, 'NOR 0 1,NOT 4,NAND 0 1,NOR 2 3,NAND 6 7,NAND 5 8,NOT 9'],
  ['22113', 46, 40, 'NAND 0 1,NOT 0,NOT 1,NAND 5 6,NOT 2,NOT 3,NAND 8 9,NAND 7 10,NAND 4 11'], ['31113', 60, 34, 'NOT 0,NAND 2 3,NOT 5,NAND 1 6,NAND 4 7'],
  ['31113', 48, 28, 'NOT 0,NAND 2 3,NOT 5,NAND 1 6,NAND 4 7'], ['32215', 60, 44, 'NAND 0 1,NOT 0,NAND 1 3,NAND 5 6,NAND 2 7,NAND 4 8'],
  ['32215', 46, 40, 'NOT 0,NAND 1 3,NAND 4 5,NOT 2,NAND 0 1,NAND 7 8,NAND 6 9,NOT 10'], ['21112', 64, 44, 'NAND 1 2,NOT 3,NOR 1 2,NOR 5 6,NOR 0 7,NAND 4 8'],
  ['21112', 50, 40, 'NOR 2 3,NOT 4,NAND 1 5,NAND 2 3,NOT 7,NOR 0 8,NAND 6 9'], ['21112', 46, 42, 'NOT 0,NAND 1 2,NAND 4 5,NOT 6,NOT 1,NOT 2,NAND 8 9,NAND 3 10,NAND 7 11'],
  ['22114', 60, 44, 'NOR 0 1,NAND 0 1,NAND 2 3,NAND 5 6,NOT 7,NOR 4 8'], ['22114', 48, 38, 'NOR 0 1,NOT 4,NAND 0 1,NAND 2 3,NAND 6 7,NAND 5 8,NOT 9'],
  ['32214', 60, 44, 'NAND 1 2,NOT 1,NOR 2 3,NAND 5 6,NAND 0 7,NAND 4 8'], ['32214', 50, 40, 'NOR 1 3,NOT 4,NAND 0 5,NOR 0 1,NOT 7,NAND 2 8,NAND 6 9'],
  ['32214', 46, 40, 'NOT 1,NOT 3,NAND 4 5,NAND 0 6,NOT 0,NAND 8 4,NAND 2 9,NAND 7 10'], ['21113', 50, 44, 'NOR 1 2,NOT 4,NAND 0 5,NOT 0,NAND 1 2,NAND 7 8,NAND 3 9,NAND 6 10'],
  ['21114', 60, 44, 'NOR 1 2,NOT 3,NAND 1 2,NAND 5 6,NAND 0 7,NOR 4 8'], ['21114', 46, 42, 'NOT 1,NAND 2 3,NAND 4 5,NAND 0 2,NAND 0 3,NAND 7 8,NAND 6 9,NOT 10'],
  ['11113', 46, 46, 'NAND 0 1,NAND 2 3,NAND 4 5,NAND 0 2,NAND 1 3,NAND 7 8,NAND 6 9,NOT 10'], ['11112', 50, 46, 'NAND 0 1,NOR 2 3,NAND 4 5,NAND 2 3,NOR 0 1,NAND 7 8,NAND 6 9,NOT 10'],
  ['32114', 50, 44, 'NOR 1 2,NOT 4,NAND 0 5,NOT 0,NAND 1 2,NAND 7 8,NAND 3 9,NAND 6 10'],
];
const NAMES = ['A', 'B', 'C', 'D'], roundOf = v => ROUNDS.find(r => r[0] === v.votes.join('') + v.need && r[1] === v.ps), sum = (v, ins) => ins.reduce((a, x, i) => a + x * v.votes[i], 0), rowsOf = v => Array.from({ length: 16 }, (_, d) => { const ins = [3, 2, 1, 0].map(k => d >> k & 1); return { ins, want: sum(v, ins) >= v.need ? 1 : 0 }; }), known = v => circuit(roundOf(v)[3]), measure = (v, c) => test(c, rowsOf(v)), top = memo((votes, need, ps) => measure({ votes, need, ps }, known({ votes, need, ps })).t);
// Groups that are enough, and that need every one of their members.
const groups = v => rowsOf(v).filter(r => r.want && r.ins.every((x, i) => !x || sum(v, r.ins) - v.votes[i] < v.need)).map(r => NAMES.filter((_, i) => r.ins[i]).join(''));
const STORY = ['Four smoke sensors in a hall. One alone can be wrong, so the alarm only starts when enough votes come together.', 'Four sensors watch the pressure in a tank. When enough votes come together, a valve has to open at once.', 'Four computers in a plane each say whether the wing has to move. The better ones count more.'];

export default {
  id: 'votes', unit: 'switches', bench: 'gates', name: 'Four sensors vote', time: '30 to 45 minutes', from: 'adder', uses: ['adder', 'gates', 'bits', 'transistor'],
  about: 'Four sensors vote, and some votes count more than others. Build the circuit that decides, small and very fast.',
  make: r => { const [w, ps, most] = pick(r, ROUNDS); return { votes: [...w.slice(0, 4)].map(Number), need: +w[4], ps, most, story: Math.floor(r() * 3) }; },
  goal: v => `Sensor A has ${v.votes[0]} ${v.votes[0] === 1 ? 'vote' : 'votes'}, B has ${v.votes[1]}, C has ${v.votes[2]} and D has ${v.votes[3]}. The output has to be 1 when ${v.need} votes or more come together.`,
  story: v => STORY[v.story],
  limits: v => [
    { id: 'right', name: 'All 16 cases', want: `1 from ${v.need} votes on, otherwise 0`, ok: m => m.wrong === 0, got: m => m.wrong ? `${m.wrong} of 16 wrong` : 'all right' },
    { id: 'size', name: 'Size', want: `at most ${v.most} transistors`, ok: m => m.t <= v.most, got: m => `${m.t} transistors` },
    { id: 'speed', name: 'Speed', want: `the answer after ${v.ps} ps at the latest`, ok: m => m.ps <= v.ps, got: m => `${m.ps} ps` },
  ],
  facts: FACTS, level: () => fourInputs(NAMES), measure, known, describe, doubt: ['Is there one with fewer transistors?', 'Try it on a breadboard with gate chips and four switches'],
  view: { w: 460, h: 130, picks: () => [['None', [0, 0, 0, 0]], ['All', [1, 1, 1, 1]]], draw(g, v, ins, out) { const s = sum(v, ins), want = s >= v.need, lit = !!out[0], W = v.votes.reduce((a, b) => a + b, 0), u = Math.min(44, 270 / W); let x = 20; v.votes.forEach((n, i) => { g.box(x, 28, n * u - 6, 36, { fill: ins[i] ? 'sig' : 'code', line: 'soft', r: 8 }); g.text(x + (n * u - 6) / 2, 47, NAMES[i], { size: 17, bold: true, fill: ins[i] ? 'panel' : 'soft' }); x += n * u; }); g.text(20, 92, `${s} of ${W} votes, ${v.need} needed`, { size: 17, align: 'left' }); g.dot(380, 44, 20, lit ? 'hot' : 'code', 1, 'soft'); g.text(380, 82, `Output ${lit ? 1 : 0}`, { size: 17 }); g.text(380, 106, lit === want ? 'right' : `should be ${want ? 1 : 0}`, { size: 16, fill: lit === want ? 'good' : 'bad' }); } },
  draw(g, t) { g.clear(); const k = Math.floor(t / 1.4) % 16, on = [3, 2, 1, 0].map(i => k >> i & 1), w = [2, 1, 1, 1]; w.forEach((n, i) => { const y = 34 + i * 44; g.box(90, y - 16, 34 * n, 32, { fill: on[i] ? 'sig' : 'code', line: 'soft', r: 8 }); g.text(70, y + 1, NAMES[i], { size: 18, bold: true }); g.line(100 + 34 * n, y, 290, 100, { line: on[i] ? 'sig' : 'code', lw: 3 }); }); const s = on.reduce((a, x, i) => a + x * w[i], 0); g.box(286, 70, 60, 60, { fill: 'code', line: 'ink', r: 10 }); g.text(316, 101, '≥ 3', { size: 22, bold: true }); g.line(348, 100, 384, 100, { line: s > 2 ? 'hot' : 'code', lw: 4 }); g.dot(404, 100, 16, s > 2 ? 'hot' : 'code', 1, 'soft'); },
  best: { key: 't', low: true, of: m => m.t, from: v => v.most + 2, top: v => top(v.votes, v.need, v.ps), say: x => `${x} transistors` },
  predict: { q: 'Before you test it: after how many picoseconds is the answer there?', unit: 'ps', of: m => m.ps, how: () => 'Follow every way from an input to the output and add up the times of its gates. The slowest way counts. The times stand under Good to know.' },
  plan: v => { const yes = rowsOf(v).filter(r => r.want).length, big = groups(v)[0]; return [
    { id: 'matter', name: 'What matters?', q: 'What do you have to know before you start? Choose everything you need.', kind: 'many', items: [['How many votes each sensor has', 1], ['How many votes are needed', 1], ['How late the answer may come', 1], ['What the sensors measure', 0], ['How far apart they stand', 0], ['How often there is an alarm', 0]], why: 'For the circuit, a sensor is only a 0 or a 1 with a weight. Everything else is somebody else\'s problem.' },
    { id: 'rows', name: 'Go through the cases', q: `A ${v.votes[0]}, B ${v.votes[1]}, C ${v.votes[2]}, D ${v.votes[3]}, and **${v.need}** votes are needed. In how many of the 16 cases is the output 1?`, kind: 'number', unit: 'cases', a: yes, tol: 0.001, nudge: 'Not yet. Write down all 16 combinations of A, B, C and D, and the sum of the votes next to each.', how: 'All cases with enough votes', why: `This table is your real task. Whatever circuit gives these 16 answers is right.` },
    { id: 'adder', name: 'Just add them up?', q: 'A full adder adds three bits. It has **2 XORs with 12** transistors each and **3 NANDs with 4** each. How many transistors is that?', kind: 'number', unit: 'transistors', a: 36, tol: 0.001, nudge: 'Not yet. 2 times 12, and 3 times 4.', how: '2 × 12 + 3 × 4', why: `You may use ${v.most} in all. After one full adder you would still have to add the fourth vote and compare. So adding is easy to understand, but here it is too large and too slow.` },
    { id: 'join', name: 'Without adding', q: `Instead of adding, you can list the groups that are enough: ${big.split('').join(' and ')}${groups(v).length > 1 ? `, or ${groups(v)[1].split('').join(' and ')}` : ''}, and so on. Which gate joins the groups?`, kind: 'pick', o: ['An OR, because one group is enough', 'An AND, because all sensors have to agree', 'An XOR, because only one group may say yes'], a: 0, why: 'Inside a group you need AND, between the groups OR. That works for every table there is.' },
    { id: 'nand', name: 'Cheaper', q: '**(A AND B) OR (C AND D)** has 18 transistors. With three NANDs it has 12. Why is the answer the same?', kind: 'pick', o: ['Two NOTs behind each other cancel out', 'A NAND is an AND with fewer inputs', 'The OR was not needed here at all'], a: 0, why: 'The front NANDs say "not both". The last NAND says "not (not this and not that)", which is "this or that". It is faster too: 24 ps instead of 48.' },
  ]; },
  hints: v => [`These groups are enough, and nobody in them can be left out: ${groups(v).join(', ')}. Look for a sensor that is in many of them, and use it only once.`, 'Example: AB or AC or AD is the same as A and (B or C or D). That needs A only once. Then replace AND and OR with NAND and NOR wherever two NOTs cancel out.', `One that works: ${words(roundOf(v)[3], NAMES)}.`],
  ways: [
    { id: 'add', name: 'Counting the votes', is: c => uses(c, 'XOR'), say: 'You really add. With four sensors that is large, but with a hundred there would be no other way.' },
    { id: 'nand', name: 'Groups, only with NAND, NOR and NOT', is: c => !uses(c, 'AND') && !uses(c, 'OR'), say: 'You listed the groups and used the gates that a chip makes most easily. This is what programs do that design chips.' },
    { id: 'plain', name: 'Groups with AND and OR', is: () => true, say: 'You listed the groups that are enough. That is easy to read and to check. With NAND and NOR it gets smaller still.' },
  ],
  because: v => `${describe(known(v))}. Instead of adding, it asks for the groups that are enough: ${groups(v).join(', ')}. A sensor that is in several groups is used only once wherever possible.`,
};
