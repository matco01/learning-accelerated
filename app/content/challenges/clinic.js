// Open challenge of the unit Learning from data: a machine that says at the door of a hospital who needs a second look. It really learns, from invented patients. The rules are in core/clinic.js.
import { pick } from '../../core/drills.js';
import { memo, thousands } from './kit.js';
import { COLUMNS, VISITS, real, own, rates } from '../../core/clinic.js';
const N = 500, PAY = 5, WALLS = [1, 2, 3, 5, 7, 10, 15, 20, 30, 40, 50, 60, 70], CHECK = { pulse: 1, temp: 1 };
export const TITLE = { age: 'Age', pulse: 'Pulse', temp: 'Temperature', blood: 'Blood value', rolling: 'X-ray with the rolling device', drip: 'Got a drip on day 2' };
// Each round: sick of 100, euros for a second look, euros for a missed patient, euros for the blood value, the most rows, which patients, the least that is caught, the most a week may cost, and the best design we know as columns | trees and questions | rows | wall | own test. Found by trying every honest design.
const ROUNDS = [
  [15, 100, 1500, 8, 1200, 1, 90, 23000, 'age pulse temp blood|30 8|600|7|clinic'],
  [15, 100, 1500, 20, 1200, 2, 90, 25500, 'age temp|30 3|1200|5|clinic'],
  [10, 60, 2000, 4, 600, 3, 90, 17000, 'pulse temp blood|30 5|600|1|clinic'],
  [20, 150, 1000, 12, 600, 4, 90, 28000, 'pulse temp blood|10 3|300|20|clinic'],
  [15, 50, 2000, 15, 1200, 5, 90, 17500, 'age pulse temp|30 5|1200|3|clinic'],
  [20, 80, 800, 3, 600, 6, 90, 14000, 'pulse temp blood|30 5|600|5|clinic'],
  [10, 100, 3000, 10, 1200, 7, 90, 25500, 'age pulse temp blood|10 5|600|2|clinic'],
  [20, 100, 1500, 25, 600, 8, 90, 24000, 'age pulse temp|10 5|600|7|clinic'],
  [15, 150, 3000, 6, 600, 9, 90, 33000, 'pulse temp blood|30 8|600|2|clinic'],
  [10, 50, 1000, 5, 1200, 10, 85, 12500, 'pulse temp|30 5|1200|3|clinic'],
  [20, 60, 2500, 18, 1200, 11, 90, 22500, 'age pulse temp|30 5|1200|3|clinic'],
  [15, 80, 1200, 10, 600, 12, 90, 17500, 'age pulse temp|10 5|600|7|clinic'],
  [20, 120, 2000, 5, 1200, 13, 90, 25500, 'pulse temp blood|30 8|1200|7|clinic'],
  [10, 80, 2500, 20, 600, 14, 90, 27000, 'temp|3 3|300|3|clinic'],
  [15, 100, 2000, 3, 600, 15, 90, 21000, 'age temp blood|30 5|300|5|clinic'],
  [20, 50, 1500, 12, 1200, 16, 90, 17000, 'pulse temp|30 5|1200|3|clinic'],
  [10, 150, 3000, 8, 1200, 17, 90, 31000, 'age pulse temp blood|30 8|1200|2|clinic'],
  [15, 120, 1000, 6, 600, 18, 85, 19000, 'pulse temp blood|30 5|600|10|clinic'],
];
const known = v => { const [cols, forest, n, wall, split] = ROUNDS.find(r => r[5] === v.seed)[8].split('|'), [trees, depth] = forest.split(' ').map(Number); return { ...Object.fromEntries(COLUMNS.map(k => [k, cols.split(' ').includes(k)])), kind: 'trees', trees, depth, n: +n, wall: +wall, split }; };
const pay = (v, d) => (d.pulse ? CHECK.pulse : 0) + (d.temp ? CHECK.temp : 0) + (d.blood ? v.blood : 0), week = (v, d, r) => { const sick = N * v.share / 100, parts = { measured: N * pay(v, d), alarms: (N - sick) * r.alarms * v.F, missed: sick * (1 - r.caught) * v.M }; return { parts, cost: parts.measured + parts.alarms + parts.missed }; };
const measure = memo((v, d) => {
  if (!COLUMNS.some(k => d[k])) return { trouble: 'The machine sees nothing yet. Choose at least one column.' };
  const list = real(v.share / 100, v.seed, d), r = rates(list, d.wall / 100), w = week(v, d, r), o = rates(own(v.share / 100, v.seed, d), d.wall / 100), said = week(v, d, o).cost, bars = Array.from({ length: 20 }, () => [0, 0]); for (const [p, t] of list) bars[Math.min(19, Math.floor(Math.sqrt(p) * 20))][t]++;
  return { ...r, ...w, said, ownCaught: o.caught, over: w.cost / said - 1, honest: d.split !== 'chance' && w.cost <= said * 1.15 + 1e-9, split: d.split, eur: d.n * PAY, bars };
});
const top = memo(seed => { const v = numbers(ROUNDS.find(r => r[5] === seed)); return measure(v, known(v)); });
const numbers = r => ({ share: r[0], F: r[1], M: r[2], blood: r[3], most: r[4], seed: r[5], need: r[6], budget: r[7] });
const euros = x => `€${thousands(x)}`, share = x => `${Math.round(x * 100)}%`, SPLIT = { chance: 'By chance', person: 'By patient', clinic: 'By clinic' };
const STORY = ['A dangerous infection of the blood starts harmlessly. Whoever is found on the first day nearly always gets well.', 'Some people come with a stomach ache, and it is their heart. Whoever is found at once can be helped.', 'After an operation, some wounds go bad inside. From the outside you hardly see anything.'];
const list = v => COLUMNS.map(k => [k, TITLE[k] + (k === 'blood' ? `, €${v.blood}` : CHECK[k] ? `, €${CHECK[k]}` : '')]);
// Patients in the new clinic, from "surely healthy" on the left to "surely sick" on the right, and the wall between them.
function scene(g, v, d, m, t) {
  const X = p => 24 + Math.sqrt(p) * 432, wall = X(d.wall / 100), Y = 122; g.line(24, Y, 456, Y, { line: 'soft', lw: 2 });
  if (m?.bars) { const most = Math.max(...m.bars.map(b => Math.max(b[0], b[1]))), H = x => Math.sqrt(x / most) * 84; m.bars.forEach(([h, s], i) => { const x = 24 + i * 21.6; g.box(x + 2, Y - H(h), 9, H(h), { fill: 'sig', r: 2 }); g.box(x + 11, Y - H(s), 9, H(s), { fill: 'hot', r: 2 }); }); }
  else for (let i = 0; i < 22; i++) { const q = (t * 0.12 + i / 22) % 1, sick = i % 6 === 0; g.dot(24 + q * 432, Y - 24 - (i * 37) % 60, 6, sick ? 'hot' : 'sig', 0.85); }
  g.line(wall, 22, wall, Y + 6, { line: 'ink', lw: 4 }); g.text(wall < 330 ? wall + 8 : wall - 8, 18, 'second look', { size: 14, align: wall < 330 ? 'left' : 'right', bold: true }); g.dot(34, 146, 6, 'sig'); g.text(46, 147, 'healthy', { size: 14, align: 'left' }); g.dot(118, 146, 6, 'hot'); g.text(130, 147, 'sick', { size: 14, align: 'left' }); g.text(456, 147, 'surer that somebody is sick', { size: 14, fill: 'soft', align: 'right' });
  if (!m?.parts) return; const P = [['measured', 'measuring', 'soft'], ['alarms', 'looks for nothing', 'sig'], ['missed', 'missed', 'hot']]; let x = 24; for (const [k, name, c] of P) { const w = m.parts[k] / m.cost * 432; if (w > 1) g.box(x, 170, w - 2, 20, { fill: c, r: 4 }); if (w > 74) g.text(x + w / 2, 205, name, { size: 14, fill: 'soft' }); x += w; }
}
export default {
  id: 'clinic', unit: 'data', bench: 'kit', tall: 216, name: 'A second look', time: '30 to 45 minutes', from: 'fairtest', uses: ['bestline', 'yesno', 'fairtest', 'wiggle', 'forest'],
  about: 'Your own machine learns from patients and says at the door who needs a second look. In your test it looks wonderful. Will it still be good in a clinic it has never seen?',
  make: r => ({ ...numbers(pick(r, ROUNDS)), story: Math.floor(r() * 3) }),
  goal: v => `Design a machine that says at the door of a new clinic which of ${N} patients a week a doctor should look at a second time. Keep the costs of a week as low as you can.`,
  story: v => `${STORY[v.story]} About ${v.share} of 100 patients are really sick. A second look for nothing costs €${v.F}, a missed patient ${euros(v.M)}.`,
  limits: v => [
    { id: 'caught', name: 'Found', want: `at least ${v.need}% of the sick in the new clinic`, ok: m => m.caught >= v.need / 100, got: m => `${share(m.caught)}, and ${share(m.alarms)} of the healthy are looked at for nothing` },
    { id: 'honest', name: 'Honest', want: 'your own test uses patients the machine has never seen, and the new clinic costs at most 15% more than it said', ok: m => m.honest, got: m => m.split === 'chance' ? `the same patients on both sides, and it said ${euros(m.said)}` : `your test said ${euros(m.said)}, it was ${euros(m.cost)}` },
    { id: 'cost', name: 'Cost', want: `at most ${euros(v.budget)} a week in the new clinic`, ok: m => m.cost <= v.budget + 1e-9, got: m => euros(m.cost) },
    { id: 'rows', name: 'Rows', want: `at most ${euros(v.most * PAY)} once, at €${PAY} for each row`, ok: m => m.eur <= v.most * PAY, got: m => euros(m.eur) },
  ],
  facts: ['All patients are invented, and so are the prices. This is no medicine. But every trap in here has really happened somewhere.', `The table comes from three old clinics. Each patient is in it with ${VISITS} rows, one for each visit, and the rows of one patient are similar.`, 'The sick have a higher pulse and a higher blood value on average, and are a little older. Most of them are too hot, some are too cold.', 'In the old clinics, the rolling X-ray device is used for people who cannot stand. The new clinic does not have one.', 'The drip is given on day 2, when a doctor has found the illness.', 'A line adds up points for each column. A tree asks questions one after the other, and a forest lets many trees vote. Each question of a forest sees about half of the columns.', 'A row costs €5, because a doctor has to check it. Pulse and temperature cost €1 for each patient at the door.', 'The own test: by chance, the test has other visits of the same patients. By patient, it has new patients of the same clinics. By clinic, each clinic is left out once, and the machine learns from the other two.'],
  start: () => ({ age: true, pulse: true, temp: false, blood: false, rolling: true, drip: true, kind: 'line', trees: 1, depth: 2, n: 300, wall: 50, split: 'chance' }), tidy: (v, d) => { if (d.kind === 'line') { d.trees = 1; d.depth = 2; } },
  controls: (v, d) => [
    { name: 'What it sees', rows: [{ kind: 'many', name: 'Columns', values: list(v) }, { id: 'n', name: 'Rows to learn from', about: `${Math.round(d.n / VISITS)} patients`, values: [300, 600, 1200], say: x => thousands(x) }] },
    { name: 'How it judges', rows: [{ id: 'kind', name: 'Kind of machine', kind: 'pick', values: ['line', 'trees'], say: x => x === 'line' ? 'Points on a line' : 'Trees that ask' }, ...(d.kind === 'line' ? [] : [{ id: 'trees', name: 'Trees', values: [1, 3, 10, 30] }, { id: 'depth', name: 'Questions one after the other', values: [2, 3, 5, 8] }])] },
    { name: 'How it is used', rows: [{ id: 'wall', name: 'Second look from', about: 'How sure the machine has to be', values: WALLS, say: x => `${x}%` }, { id: 'split', name: 'Your own test', kind: 'pick', values: ['chance', 'person', 'clinic'], say: x => SPLIT[x] }] },
  ],
  scene, draw(g, t) { g.clear(); g.c.save(); g.c.scale(0.96, 0.96); g.c.translate(10, 34); scene(g, null, { wall: [5, 10, 20][Math.floor(t / 3) % 3] }, null, t); g.c.restore(); },
  measure, known, describe: d => `${COLUMNS.filter(k => d[k]).map(k => TITLE[k].toLowerCase()).join(', ')}; ${d.kind === 'line' ? 'a line with points' : `${d.trees} ${d.trees === 1 ? 'tree' : 'trees'} with ${d.depth} questions`}; ${thousands(d.n)} rows; second look from ${d.wall}%; own test ${SPLIT[d.split].toLowerCase()}`, doubt: ['We found the best design by trying thousands of them on the new clinic. Why will it be a little worse in the week after that?', 'The machine finds nearly all of the sick, but some of them it does not. Who should tell these patients, and what do you have to explain to them before?'],
  best: { key: 'cost', low: true, of: m => m.cost, from: v => v.budget * 1.02, top: v => top(v.seed).cost, say: x => `${euros(x)} a week` },
  predict: { q: 'Before you test it: how much will a week in the new clinic cost?', unit: 'euros', of: m => m.cost, how: v => `${N} patients × the price of the columns, plus €${v.F} for each healthy one who is looked at, plus ${euros(v.M)} for each of the about ${N * v.share / 100} sick ones who is missed.` },
  plan: v => [
    { id: 'columns', name: 'What may it see?', q: 'The machine works at the door, in a clinic that is not in your table. Which columns can really help it there? Choose all of them.', kind: 'many', items: COLUMNS.map(k => [TITLE[k], k === 'rolling' || k === 'drip' ? 0 : 1]), why: 'On the first day, nobody has had a drip yet. And there is no rolling device in the new clinic, so the machine would think that everybody can stand.' },
    { id: 'nothing', name: 'Without a machine', q: `If nobody gets a second look, all sick people are missed. **${v.share}** of 100 patients are sick, and each one who is missed costs **${euros(v.M)}**. What does a week with ${N} patients cost?`, kind: 'number', unit: 'euros', a: N * v.share / 100 * v.M, tol: 0.01, nudge: `Not yet. How many of the ${N} are sick?`, how: `${N} × ${v.share} / 100 × ${v.M}`, why: `Looking at everybody twice costs ${euros(N * (1 - v.share / 100) * v.F)} for the healthy ones. Your machine has to beat both.` },
    { id: 'wall', name: 'Where is the wall?', q: `A second look for nothing costs **€${v.F}**, a missed patient **${euros(v.M)}**. From which chance on is a second look worth it? In percent.`, kind: 'number', unit: '%', a: v.F / (v.F + v.M) * 100, tol: 0.03, nudge: 'Not yet. Divide the cost of a false alarm by the cost of both mistakes together.', how: `${v.F} / (${v.F} + ${v.M}) × 100`, why: 'That is where an honest machine belongs. A machine that has learned from few patients is often too sure of itself, so try the values next to it as well.' },
    { id: 'shape', name: 'Too hot and too cold', q: 'Most of the sick are too hot, but some are too cold. What does a line that adds up points make of the temperature?', kind: 'pick', o: ['Hardly anything: hot and cold cancel', 'It gives points to the hot and to the cold', 'It only sees those who are too cold'], a: 0, why: 'A line can only say: the hotter, the worse. A tree asks twice: hotter than this? Colder than that? So for a tree, the thermometer is worth much more.' },
    { id: 'blood', name: 'Is the blood value worth it?', q: `The blood value costs **€${v.blood}** for each of ${N} patients. How many missed patients at ${euros(v.M)} would it have to save in a week, so that it pays for itself?`, kind: 'number', unit: 'patients', a: N * v.blood / v.M, tol: 0.03, nudge: 'Not yet. First: what do all the measurements of a week cost?', how: `${N} × ${v.blood} / ${v.M}`, why: 'It also saves second looks for nothing. Whether it is worth it in the end, only a test can tell.' },
    { id: 'test', name: 'Your own test', q: `Each patient is in the table with ${VISITS} rows, and the machine will work in a new clinic. How do you set rows aside for your own test?`, kind: 'pick', o: ['Leave out a whole clinic', 'Draw rows by chance', 'Take the last rows of each patient'], a: 0, why: 'What is new later is the clinic and all its patients. So exactly that has to be new in the test.' },
  ],
  hints: v => { const d = known(v), m = top(v.seed); return ['Test your first design and compare two numbers: what your own test said, and what the new clinic really cost. If they are far apart, the machine sees something that is missing at the door.', `Take the columns out that nobody knows at the door or that only exist in the old clinics. Then set the wall close to ${Math.round(v.F / (v.F + v.M) * 100)}%, and try trees instead of a line.`, `One that works, with ${euros(m.cost)}: ${COLUMNS.filter(k => d[k]).map(k => TITLE[k].toLowerCase()).join(', ')}, ${d.trees} trees with ${d.depth} questions, ${thousands(d.n)} rows, a second look from ${d.wall}%, and an own test by clinic.`]; },
  ways: [
    { id: 'line', name: 'Points on a line', is: d => d.kind === 'line', say: 'You can write the points on a card and add them up by hand. Many hospitals really work like this. It cannot use the temperature, so it needs a good blood value.' },
    { id: 'tree', name: 'One single tree', is: d => d.trees === 1, say: 'Everybody can read it and see why. The price is that it is nervous and a little more expensive.' },
    { id: 'cheap', name: 'A forest without blood', is: d => !d.blood, say: 'Many trees get a lot out of cheap measurements. That is right when the blood value is expensive.' },
    { id: 'blood', name: 'A forest with everything', is: () => true, say: 'All honest clues and many trees. That is the best forecast, and nobody can read it any more.' },
  ],
  because: v => { const d = known(v), m = top(v.seed); return `It finds ${share(m.caught)} of the sick and looks at ${share(m.alarms)} of the healthy for nothing. ${d.blood ? `The blood value costs ${euros(N * v.blood)} a week and saves more than that in mistakes.` : `The blood value would cost ${euros(N * v.blood)} a week, and the forest gets by without it.`} ${d.trees > 3 ? `${d.trees} trees that see different patients and columns` : `${d.trees} small trees`} are calm enough for ${thousands(d.n)} rows. The wall lies at ${d.wall}%, because a missed patient costs ${Math.round(v.M / v.F)} times as much as a look for nothing. And neither the drip nor the rolling device is in it: with them, your own test would look far better, and the new clinic far worse.`; },
};
