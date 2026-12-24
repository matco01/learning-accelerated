// Open challenge of the unit Gates in depth: a rule with free cases, whose circuit must not flicker while one input changes. The smallest circuit is not enough.
import { pick } from '../../core/drills.js';
import { PARTS, sure } from '../../core/logic.js';
import { GRAY, group, term, formula, smallest, gaps } from '../../core/realgates.js';
import { GATES, circuit, words, test, describe, uses, fourInputs } from './gates.js';
import { memo } from './kit.js';
// What the output has to be for 0000 to 1111, x for a case that never comes. Then the transistors of the smallest circuit that may flicker, and twice: picoseconds and transistors that are allowed, and the smallest quiet circuit we know.
// Found by going through all circuits up to a certain size, from cheap to expensive. Equal parts are used once.
const ROUNDS = [
  ['110xx1111x011000', 16, [60, 30, 'NOT 1,AOI 0 3 2,AOI 3 4 5,OAI 0 4 6'], [48, 32, 'NOT 0,NAND 1 4,NOT 1,AOI 0 3 2,AOI 3 6 7,NAND 5 8']],
  ['1110x00001x0x100', 16, [60, 30, 'NOT 0,OAI 1 3 2,OAI 3 4 5,AOI 1 4 6'], [48, 32, 'NOT 2,NAND 0 4,NOT 0,NAND 2 3,OAI 3 6 7,AOI 1 5 8']],
  ['101xx0x0110x0100', 16, [60, 32, 'NOT 3,NOT 2,AOI 0 2 3,AOI 0 5 6,AOI 1 4 7'], [48, 32, 'NOT 1,OAI 3 4 0,AOI 0 2 3,NAND 4 6,OAI 2 5 7']],
  ['x1111000x01x1011', 16, [60, 34, 'OAI 2 3 1,NOR 0 4,OAI 0 1 3,NOR 2 6,NOR 5 7'], [42, 34, 'NOT 3,OAI 2 4 0,NAND 0 3,OAI 2 3 1,NAND 6 7,NAND 5 8']],
  ['1x1x1110011x0100', 16, [60, 32, 'NOT 3,NOT 1,AOI 2 3 0,AOI 2 5 6,OAI 2 4 7'], [48, 32, 'NOT 1,NAND 2 4,NOT 0,OAI 0 3 2,OAI 3 6 7,NAND 5 8']],
  ['11100x1x0100x0x0', 18, [60, 34, 'NOT 1,NAND 3 4,OAI 0 3 2,OAI 2 4 6,AOI 0 5 7'], [48, 34, 'NOR 1 2,NAND 3 4,NOT 1,AOI 2 3 0,OAI 2 6 7,NAND 5 8']],
  ['1x0x101000x00011', 18, [70, 34, 'NAND 1 2,NOT 1,AOI 2 5 3,AOI 0 2 6,AOI 0 4 7'], [52, 34, 'NOT 2,NOT 3,OAI 0 5 1,NOR 0 3,OAI 1 4 7,OAI 4 6 8']],
  ['11x1x1001010x110', 18, [60, 34, 'NOT 3,NOR 1 4,OAI 0 1 2,AOI 0 4 6,AOI 0 5 7'], [48, 34, 'NOT 3,NOT 2,OAI 1 4 5,AOI 1 2 0,AOI 0 4 7,NAND 6 8']],
  ['1x100010x100xx10', 18, [60, 34, 'NOT 3,NAND 2 4,OAI 0 3 2,AOI 1 4 6,AOI 1 5 7'], [48, 34, 'NOT 0,OAI 1 4 2,NOT 1,OAI 0 3 2,NAND 6 7,OAI 3 5 8']],
  ['10111x00x010x100', 18, [60, 34, 'NOT 3,NOR 1 4,AOI 0 3 1,OAI 2 4 6,OAI 2 5 7'], [48, 34, 'NOT 3,NOT 2,OAI 1 4 5,AOI 0 3 1,OAI 2 4 7,NAND 6 8']],
  ['10001011x1x1x011', 18, [60, 34, 'NOT 1,OAI 2 4 0,AOI 2 4 3,AOI 1 2 6,NAND 5 7'], [56, 34, 'NOR 0 1,NOT 1,AOI 0 5 2,AOI 2 5 3,NOT 7,OAI 4 6 8']],
  ['111x0x1100x00111', 12, [60, 28, 'NOT 1,NOR 2 4,OAI 2 3 1,OAI 0 5 6'], [40, 28, 'OAI 2 3 1,NOT 1,NOT 0,OAI 2 5 6,NAND 4 7']],
  ['111x0x01001x0011', 12, [60, 28, 'AOI 0 2 3,NOT 0,NOR 2 5,AOI 1 4 6'], [40, 28, 'OAI 0 3 2,NOT 0,NOT 1,OAI 2 5 6,NAND 4 7']],
  ['11110xx00111011x', 12, [60, 28, 'NOT 0,NAND 1 4,OAI 2 3 5,OAI 0 1 6'], [44, 30, 'NOR 2 3,NOR 0 1,NOT 5,NOT 1,NOR 0 7,AOI 4 6 8']],
  ['1x1x0001001x001x', 12, [60, 28, 'OAI 0 3 2,NOT 0,NOR 2 5,AOI 1 4 6'], [40, 28, 'OAI 0 3 2,NOT 0,NOT 1,OAI 2 5 6,NAND 4 7']],
  ['111x1000x1xx1101', 14, [60, 28, 'NOT 0,AOI 3 4 2,AOI 0 3 5,NAND 1 6'], [40, 28, 'OAI 2 3 1,NOT 4,NOT 2,OAI 3 6 0,NAND 5 7']],
];
const NAMES = ['A', 'B', 'C', 'D'], ALL = [...GATES, 'AOI', 'OAI'], bits = d => [3, 2, 1, 0].map(k => d >> k & 1), roundOf = v => ROUNDS.find(r => r[0] === v.want), row = v => roundOf(v)[2 + v.nr], of = (v, x) => [...v.want].map((c, i) => c === x ? i : -1).filter(i => i >= 0), known = v => circuit(row(v)[2]);
// All changes of one input between two cases that happen and that have the same output: during these the output has to stand still.
const calmAt = v => Array.from({ length: 16 }, (_, a) => [0, 1, 2, 3].map(k => [a, a | 8 >> k, k]).filter(([, b]) => b > a && v.want[a] !== 'x' && v.want[a] === v.want[b])).flat();
function measure(v, c) { const m = test(c, [...of(v, '0'), ...of(v, '1')].sort((a, b) => a - b).map(d => ({ ins: bits(d), want: +v.want[d] }))); return m.trouble ? m : { ...m, flicker: calmAt(v).filter(([a, , k]) => sure(c, bits(a), k) === null) }; }
const top = memo((want, nr) => measure({ want, nr }, known({ want, nr })).t), show = d => bits(d).join('');
// The groups that hold all ones, and the ones that are still missing so that every two neighbours share a group.
const cover = memo(want => { const v = { want }, ones = of(v, '1'), ok = [...ones, ...of(v, 'x')], list = smallest(ones, of(v, 'x'), 4), more = []; for (;;) { const [gap] = gaps([...list, ...more], ones, 4); if (!gap) return { list, more }; const all = []; for (let i = 0; i < 16; i++) for (let j = i; j < 16; j++) { const g = group([...gap, i, j], 4); if (g.cells.every(c => ok.includes(c))) all.push(g); } more.push(all.sort((a, b) => b.cells.length - a.cells.length)[0]); } });
const STORY = ['The output holds a valve. If it lets go for even a moment, the valve jumps, and the whole pipe shakes.', 'The output is the clock of a memory. Every short flicker looks like a tick, and then the wrong thing is stored.', 'The output fires a laser. Even a flicker of a billionth of a second burns a dot where none should be.'];
// The map of the rule. now: the case that is set at the moment, lit: what the circuit says there.
function map(g, x, y, u, want, now, lit) { GRAY.forEach((c, i) => { g.text(x + i * u + u / 2, y - 11, c.toString(2).padStart(2, '0'), { size: 15, fill: 'soft' }); g.text(x - 16, y + i * u + u / 2, c.toString(2).padStart(2, '0'), { size: 15, fill: 'soft' }); }); GRAY.forEach((r, j) => GRAY.forEach((c, i) => { const d = r * 4 + c, w = want[d]; g.box(x + i * u + 2, y + j * u + 2, u - 4, u - 4, { fill: w === '1' ? 'sig' : 'code', r: 6, line: d === now ? 'hot' : undefined, lw: 4 }); g.text(x + i * u + u / 2, y + j * u + u / 2 + 1, w, { size: 17, bold: w === '1', fill: w === '1' ? 'panel' : 'soft' }); })); }

export default {
  id: 'calm', unit: 'logic', bench: 'gates', name: 'Not even a flicker', time: '30 to 60 minutes', from: 'simplify', uses: ['simplify', 'pairs'],
  about: 'Your circuit has to be right, small and fast. And while an input changes, its output must not twitch, not even for a billionth of a second.',
  make: r => { const [want] = pick(r, ROUNDS), nr = r() < 0.5 ? 0 : 1, [ps, most] = ROUNDS.find(x => x[0] === want)[2 + nr]; return { want, nr, ps, most, story: Math.floor(r() * 3) }; },
  goal: () => 'Build the circuit of this map: 1 where a 1 stands, 0 where a 0 stands, and whatever you like where an x stands, because that never comes. The output must not flicker when one input changes.',
  story: v => `${STORY[v.story]} It has to be 1 for ${of(v, '1').map(show).join(', ')}, and 0 for ${of(v, '0').map(show).join(', ')}.`,
  limits: v => [
    { id: 'right', name: `All ${of(v, '0').length + of(v, '1').length} cases`, want: 'as the map says', ok: m => m.wrong === 0, got: m => m.wrong ? `${m.wrong} wrong` : 'all right' },
    { id: 'quiet', name: 'Quiet', want: 'the output stands still where it stays the same, while any one input changes', ok: m => !m.flicker.length, got: m => m.flicker.length ? `can flicker in ${m.flicker.length} ${m.flicker.length === 1 ? 'place' : 'places'}, such as ${show(m.flicker[0][0])} when ${NAMES[m.flicker[0][2]]} changes` : 'never flickers' },
    { id: 'size', name: 'Size', want: `at most ${v.most} transistors`, ok: m => m.t <= v.most, got: m => `${m.t} transistors` },
    { id: 'speed', name: 'Speed', want: `the answer after ${v.ps} ps at the latest`, ok: m => m.ps <= v.ps, got: m => `${m.ps} ps` },
  ],
  facts: ['AOI is a complex gate with three inputs: NOT(first · second + third). OAI is NOT((first + second) · third). Each takes 6 transistors, two for each letter.', `Transistors in each gate: ${ALL.map(t => `${t} ${PARTS[t].t}`).join(', ')}.`, `Time each gate needs, in picoseconds: ${ALL.map(t => `${t} ${PARTS[t].ps}`).join(', ')}. These are rounded values for a chip of today.`, 'The test does not trust the times when it looks for flicker, because no two chips are equal. It asks: would the output be sure if the changing input had no value at all?', 'Only one input changes at a time, and only between cases that happen.'],
  level: () => ({ ...fourInputs(NAMES), parts: ALL }), measure, known, describe, doubt: ['Is there one with fewer transistors?', 'What happens if two inputs change at the same moment?'],
  view: { w: 460, h: 186, picks: () => [['All 0', [0, 0, 0, 0]], ['All 1', [1, 1, 1, 1]]], draw(g, v, ins, out) { const d = ins[0] * 8 + ins[1] * 4 + ins[2] * 2 + ins[3], w = v.want[d], lit = !!out[0]; map(g, 60, 28, 38, v.want, d, lit); g.text(34, 14, 'AB \\ CD', { size: 14, fill: 'soft' }); g.text(250, 58, `A B C D = ${bits(d).join(' ')}`, { size: 18, bold: true, align: 'left' }); g.dot(262, 98, 11, lit ? 'hot' : 'code', 1, 'soft'); g.text(284, 99, `Your output is ${lit ? 1 : 0}`, { size: 17, align: 'left' }); g.text(250, 136, w === 'x' ? 'This never comes' : lit === (w === '1') ? 'That is right' : `It should be ${w}`, { size: 17, align: 'left', fill: w === 'x' ? 'soft' : lit === (w === '1') ? 'good' : 'bad' }); } },
  draw(g, t) { g.clear(); map(g, 70, 30, 38, ROUNDS[0][0], [5, 7, 6, 7][Math.floor(t / 0.9) % 4]); const x = t % 2.4, on = !(x > 1.2 && x < 1.32); g.line(250, 106, 330, 106, { line: on ? 'hot' : 'code', lw: 4 }); g.dot(362, 106, 26, on ? 'hot' : 'code', 1, 'soft'); g.text(362, 160, x > 1.2 && x < 1.9 ? 'a flicker!' : '', { size: 17, fill: 'bad' }); },
  best: { key: 't', low: true, of: m => m.t, from: v => v.most + 2, top: v => top(v.want, v.nr), say: x => `${x} transistors` },
  predict: { q: 'Before you test it: after how many picoseconds is the answer there?', unit: 'ps', of: m => m.ps, how: () => 'Follow every way from an input to the output and add up the times of its gates. The slowest way counts. The times stand under Good to know.' },
  plan: v => { const { list, more } = cover(v.want), large = [...list].sort((a, b) => b.cells.length - a.cells.length)[0], left = 4 - Math.log2(large.cells.length); return [
    { id: 'matter', name: 'What matters?', q: 'What do you have to know before you start? Choose everything you need.', kind: 'many', items: [['For which cases the output is 1', 1], ['Which cases never come', 1], ['Between which cases the output has to stand still', 1], ['How often each case comes', 0], ['In which country the chip is made', 0], ['What the inputs are called', 0]], why: 'The first two are the map. The third one is new: a table says nothing about what happens on the way from one line to the next.' },
    { id: 'group', name: 'The largest group', q: `Draw the map. The largest group that you need has **${large.cells.length} cells**. How many letters are left of A, B, C and D?`, kind: 'number', unit: left === 1 ? 'letter' : 'letters', a: left, tol: 0.001, nudge: 'Not yet. Every doubling drops one letter: 2 cells one, 4 cells two, 8 cells three.', how: `4 − ${Math.log2(large.cells.length)}`, why: `It is ${term(large, 4)}. The x in the map helped to make it this large.` },
    { id: 'gap', name: 'Between two groups', q: 'Two ones lie side by side, but in different groups. The input in which they differ changes. What can the output do?', kind: 'pick', o: ['Drop to 0 for a moment', 'Stay 1, as the table says', 'Stay 0 until the next change'], a: 0, why: `One group lets go before the other one holds. ${more.length ? `One more group across the gap helps, here for example ${term(more[0], 4)}.` : 'One more group across the gap would help.'}` },
    { id: 'zeros', name: 'Ones or zeros?', q: 'You can also put the zeros into groups instead of the ones. What do you get then?', kind: 'pick', o: ['The same rule turned around, so end with a NOT inside', 'Another rule that is only right for some of the cases', 'A circuit that is always twice as large as the first'], a: 0, why: 'NAND, NOR, AOI and OAI have their NOT for free. So try both sides, and take the smaller one.' },
    { id: 'complex', name: 'One complex gate', q: 'You need **NOT(A · B + C)**. With an AND and a NOR that is 6 + 4 transistors. How many do you save with a single complex gate?', kind: 'number', unit: 'transistors', a: 4, tol: 0.001, nudge: 'Not yet. Two transistors for each of the three letters.', how: '6 + 4 − 2 × 3', why: 'And it needs 18 ps instead of 22 + 16. In this lab the gate is called AOI: AND, OR, invert.' },
    { id: 'late', name: 'The slowest way', q: `One way to the output goes through **a NOT, an AOI and an OAI**. After how many ps is the answer there? NOT 10, AOI 18, OAI 18.`, kind: 'number', unit: 'ps', a: 46, tol: 0.001, nudge: 'Not yet. Add up all three.', how: '10 + 18 + 18', why: `You have ${v.ps} ps, so this way ${v.ps < 46 ? 'would be too slow' : 'just fits'}. Only two or three gates may stand one behind the other.` },
  ]; },
  hints: v => { const { list, more } = cover(v.want); return [`With the free cases, these groups hold all ones: ${formula(list, 4)}. Now look for two ones side by side that lie in no common group.`, `${more.length ? `So that nothing flickers, ${more.length === 1 ? 'one more group is' : 'more groups are'} needed: ${formula(more, 4)}. ` : 'Every two neighbours already share a group. '}Then take out what several groups have in common, as in AB + AC = A(B + C), and look where an AOI or OAI fits.`, `One that works: ${words(row(v)[2], NAMES)}.`]; },
  ways: [
    { id: 'complex', name: 'With complex gates', is: c => uses(c, 'AOI') || uses(c, 'OAI'), say: 'You put two steps into one gate wherever possible. Programs that design chips do the same.' },
    { id: 'nand', name: 'Only NAND, NOR and NOT', is: c => !['AND', 'OR', 'XOR'].some(t => uses(c, t)), say: 'One gate for each group, and one that joins them. Easy to check, and every factory can make it.' },
    { id: 'plain', name: 'Groups with AND and OR', is: () => true, say: 'You built the groups just as they stand on the map. With gates that turn the signal around it gets smaller.' },
  ],
  because: v => { const { list, more } = cover(v.want), any = roundOf(v)[1]; return `${describe(known(v))}. If it were allowed to flicker, ${any} transistors would be enough. ${more.length ? `Besides ${formula(list, 4)} it has to hold ${formula(more, 4)}, which the table alone would not need.` : 'The table alone would not need the rest.'}`; },
};
