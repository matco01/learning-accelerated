// Open challenge of the unit Learning machines: the smallest network that still tells two kinds of cases apart. The network is in core/tiny.js, and it really learns.
import { pick } from '../../core/drills.js';
import { cases, train, rightShare, weights, sums, inputsOf, NAMES } from '../../core/tiny.js';
import { memo, thousands, pct } from './kit.js';
// Each round: the shape, which examples, how many percent have to be right, euros for examples, and the best network we know as inputs | neurons | steps | rate. All were found by a search over every choice of inputs.
const ROUNDS = [
  ['ring', 1, 95, 40, 'xx yy|0|300|10'], ['ring', 2, 95, 20, 'xx yy|0|300|10'], ['ring', 3, 96, 40, 'xx yy|0|300|1'], ['corners', 1, 95, 40, 'xy|0|300|1'], ['corners', 2, 96, 20, 'xy|0|1000|10'], ['corners', 3, 95, 20, 'xy|0|300|3'],
  ['band', 1, 96, 20, 'xx yy xy|0|1000|10'], ['band', 2, 94, 40, 'xx xy|0|300|3'], ['band', 3, 95, 40, 'xx xy|0|1000|10'], ['bow', 1, 95, 40, 'y xx|0|300|3'], ['bow', 2, 96, 20, 'y xx|0|1000|10'], ['bow', 3, 95, 20, 'y xx|0|300|10'],
  ['egg', 1, 95, 40, 'x xx yy|0|300|10'], ['egg', 2, 94, 40, 'x xx yy|0|300|3'], ['egg', 3, 95, 40, 'x xx yy|0|300|3'], ['wave', 1, 93, 40, 'x y xx|2|1000|3'], ['wave', 2, 92, 40, 'x y xx|2|1000|1'], ['wave', 3, 92, 40, 'x y xx|2|1000|3'], ['wave', 4, 92, 40, 'x y xx|2|1000|3'],
];
const TELL = {
  ring: ['whether the mushrooms in a cellar grow', 'x is the warmth and y the moisture, both with the usual value in the middle. Mushrooms only grow when neither is far off.', 'A circle around the middle: how far something is from the middle depends on x × x and y × y.', ['x × x and y × y', 'x × y alone', 'x and y alone'], 'Far from the middle, x × x + y × y is large in every direction. So one limit for this sum is a circle.'],
  corners: ['whether a robot with two motors drives or turns on the spot', 'x and y say how fast and which way each motor turns. The robot drives when both turn the same way.', 'Two opposite corners belong together. x × y is positive there, and negative in the other two.', ['x × y', 'x × x and y × y', 'x and y alone'], 'Plus times plus and minus times minus are both positive. So the sign of x × y already is the answer.'],
  band: ['whether the paper in a machine stays whole', 'x and y are the speeds of two rollers. The paper only stays whole when they fit together.', 'A strip from corner to corner. Its middle is a straight line through the centre, and what counts is the distance from it, squared: that is made of x × x, y × y and x × y.', ['x × x, y × y and x × y', 'x × x and y × y', 'x and y alone'], 'The distance from a slanted line is x − 0.6 × y or so. Squared, that has x × x, y × y and x × y in it, and no single x or y.'],
  bow: ['whether a drone in a valley is still in the air', 'x says where in the valley it is, and y how high. Below the curve there is ground.', 'The ground is a curve that rises on both sides, like x × x. Above it means that y is larger than that.', ['y and x × x', 'x × y alone', 'x and y alone'], 'The ground rises on both sides, like x × x. So y has to be compared with x × x.'],
  egg: ['whether a coffee tastes good', 'x is how long the water runs, and y how hot it is, both around the usual value. The good ones lie a little to one side.', 'Almost a circle, but its centre is a little to the right. For that the network needs x itself too.', ['x, x × x and y × y', 'x × x and y × y', 'x × y alone'], 'x × x and y × y make a circle around the middle. A single x moves it to one side.'],
  wave: ['whether a diving robot is inside the rock', 'x says where it is, and y how high above the usual depth. The rock has hills and valleys.', 'The border goes up and down. x × x bends it once only, so you need neurons for the second bend.', ['Some neurons, because the border bends twice', 'x × x and y × y, because that bends it', 'x × y, because both values matter'], 'x × x bends the border only one way. Here it bends up and then down, and neurons can add several bends.'],
};
const read = s => { const [ins, H, steps, rate] = s.split('|'); return { x: false, y: false, xx: false, yy: false, xy: false, ...Object.fromEntries(ins.split(' ').map(k => [k, true])), H: +H, steps: +steps, rate: +rate }; };
const known = v => ({ ...read(ROUNDS.find(r => r[0] === v.shape && r[1] === v.set)[4]), n: v.eur * 2 }), all = memo((shape, set) => cases(shape, 160, set)), fresh = memo((shape, set) => cases(shape, 500, set + 50));
const measure = (v, d) => {
  if (!inputsOf(d).length) return { trouble: 'The network sees nothing yet. Choose at least one input.' };
  const points = all(v.shape, v.set).slice(0, d.n), nets = [1, 2, 3].map(k => train(d, points, k, k === 1 ? 26 : 0)), shares = nets.map(n => rightShare(n, fresh(v.shape, v.set)));
  return { right: Math.min(...shares), own: rightShare(nets[0], points), w: weights(d), sums: sums(d, d.n), eur: d.n / 2, net: nets[0] };
};
const SEEN = ['x', 'y', 'xx', 'yy', 'xy'], GRID = 27, yes = 'sig', no = 'hot';
// The square with all examples. net and w: what the network says about every place, as colour behind them.
function map(g, x0, y0, size, points, net, w) {
  const at = q => (q + 1) / 2 * size; g.box(x0, y0, size, size, { fill: 'sunk', r: 6 });
  if (net) { const k = size / GRID; for (let i = 0; i < GRID; i++) for (let j = 0; j < GRID; j++) { g.c.fillStyle = net.yes((i + 0.5) / GRID * 2 - 1, 1 - (j + 0.5) / GRID * 2, w) ? '#1c4a48' : '#4b3324'; g.c.fillRect(x0 + i * k, y0 + j * k, k + 0.5, k + 0.5); } }
  for (const [x, y, t] of points) { g.c.beginPath(); g.c.arc(x0 + at(x), y0 + size - at(y), 2.9, 0, 7); g.c.fillStyle = g.col(t ? yes : no); g.c.fill(); }
}
function wires(g, d, x0, w) {
  const ins = SEEN.filter(k => d[k]), n = ins.length, col = (list, x) => list.map((_, i) => [x, 100 + (i - (list.length - 1) / 2) * Math.min(38, 168 / list.length)]), A = col(ins, x0 + 52), B = d.H ? col(Array(d.H).fill(0), x0 + 140) : [], O = [x0 + 214, 100];
  const line = (a, b, i) => g.line(a[0], a[1], b[0], b[1], { line: w && w[i] < 0 ? no : w ? yes : 'soft', lw: w ? Math.min(6, 0.8 + Math.abs(w[i]) * 0.5) : 1.6, a: w ? 0.75 : 0.5 });
  if (d.H) B.forEach((b, h) => { A.forEach((a, i) => line(a, b, h * (n + 2) + i)); line(b, O, h * (n + 2) + n + 1); }); else A.forEach((a, i) => line(a, O, i));
  ins.forEach((k, i) => { g.text(A[i][0] - 12, A[i][1], NAMES[k], { size: 16, align: 'right' }); g.dot(...A[i], 6, 'ink'); }); B.forEach(b => g.dot(...b, 9, 'code', 1, 'ink')); g.dot(...O, 12, 'code', 1, 'ink'); if (!n) g.text(x0 + 100, 100, 'It sees nothing yet', { size: 16, fill: 'soft' });
}

export default {
  id: 'tiny', unit: 'learning', bench: 'kit', name: 'The smallest network', time: '30 to 45 minutes', from: 'networks-deep', uses: ['patterns', 'model', 'learning', 'networks-deep'],
  about: 'Your own network, with a few weights instead of billions. It learns from examples while you watch. Make it right, and make it tiny.',
  make: r => { const [shape, set, need, eur] = pick(r, ROUNDS); return { shape, set, need, eur, most: shape === 'wave' ? 18 : 16, sums: 5 }; },
  goal: v => `A cheap chip shall say ${TELL[v.shape][0]}. Design the smallest network that can do it, and let it learn.`,
  story: v => `${TELL[v.shape][1]} Both go from −1 to 1. Every dot in the picture is an example somebody has measured.`,
  limits: v => [
    { id: 'right', name: 'New cases', want: `at least ${v.need}% right, in the worst of three tries`, ok: m => m.right >= v.need, got: m => `${pct(m.right)}, and ${pct(m.own)} of the examples it learned from` },
    { id: 'size', name: 'Size', want: `at most ${v.most} weights`, ok: m => m.w <= v.most, got: m => `${m.w} weights` },
    { id: 'time', name: 'Learning', want: `at most ${v.sums} million sums`, ok: m => m.sums <= v.sums * 1e6, got: m => `${thousands(m.sums)} sums` },
    { id: 'examples', name: 'Examples', want: `at most €${v.eur}, at €0.50 each`, ok: m => m.eur <= v.eur, got: m => `€${m.eur}` },
  ],
  facts: ['Without neurons a network adds up its inputs, each times its weight, and asks whether the sum is above 0. With only x and y, the border between yes and no is a straight line.', 'An input can also be something you calculate first, such as x × x. The network then sees the case in another way.', 'Weights: each neuron has one for every input, one to start from, and one towards the output. The output has one to start from.', 'It starts from random weights. So the same design is trained three times, and the worst one counts.'],
  start: () => ({ x: true, y: true, xx: false, yy: false, xy: false, H: 0, steps: 100, rate: 0.1, n: 10 }),
  controls: () => [
    { name: 'What it sees', rows: [{ kind: 'many', name: 'Inputs', values: SEEN.map(k => [k, NAMES[k]]) }] },
    { name: 'What it is made of', rows: [{ id: 'H', name: 'Neurons', about: 'Each bends the border once', values: [0, 1, 2, 3, 4, 5, 6] }] },
    { name: 'How it learns', rows: [{ id: 'n', name: 'Examples', about: '€0.50 each', values: [10, 20, 40, 80, 160] }, { id: 'steps', name: 'Steps', about: 'How often it corrects itself', values: [30, 100, 300, 1000, 3000] }, { id: 'rate', name: 'Size of a step', about: 'Large ones are fast, and can jump too far', values: [0.03, 0.1, 0.3, 1, 3, 10, 30] }] },
  ],
  scene(g, v, d, m, t) {
    let w; if (m?.net) { m.from ??= t; w = m.net.shots[Math.min(m.net.shots.length - 1, Math.floor((t - m.from) * 9))]; }
    map(g, 8, 8, 184, all(v.shape, v.set).slice(0, d.n), m?.net, w); wires(g, d, 200, w); g.text(474, 186, `${weights(d)} weights`, { size: 16, align: 'right', bold: true });
  },
  measure, known, describe: d => `${inputsOf(d).map(k => NAMES[k]).join(', ')}, ${d.H} neurons, ${d.steps} steps of size ${d.rate}, ${d.n} examples`, doubt: ['Does it also work with values from the real world?', 'Measure 20 cases yourself and count its mistakes'],
  draw(g, t) {
    g.clear(); const k = 0.62 * Math.min(1, 0.15 + (t % 7) / 4), pts = all('ring', 1).slice(0, 90); g.box(28, 14, 172, 172, { fill: 'sunk', r: 8 }); g.c.globalAlpha = 0.3; g.c.beginPath(); g.c.arc(114, 100, k * 86, 0, 7); g.c.fillStyle = g.col(yes); g.c.fill(); g.c.globalAlpha = 1;
    for (const [x, y, q] of pts) g.dot(114 + x * 84, 100 - y * 84, 3.4, q ? yes : no); wires(g, { x: 0, y: 0, xx: 1, yy: 1, xy: 0, H: 0 }, 230, [-2 - 2 * Math.min(1, (t % 7) / 4), -2 - 2 * Math.min(1, (t % 7) / 4)]);
  },
  best: { key: 'w', low: true, of: m => m.w, from: v => v.most, top: v => weights(known(v)), say: x => `${x} weights` },
  predict: { q: 'Before you test it: how many thousand sums will the learning take?', unit: 'thousand', of: m => m.sums / 1000, how: () => 'In each step, every example goes through every weight twice: once forward for the answer, and once back for the correction.' },
  plan: v => { const four = v.set % 2, H = four ? 4 : 3, T = TELL[v.shape]; return [
    { id: 'matter', name: 'What matters?', q: 'What do you have to know before you choose a network? Choose everything you need.', kind: 'many', items: [['What shape the border between the two kinds has', 1], ['How many mistakes are allowed', 1], ['How many weights fit on the chip', 1], ['How many weights the largest networks have', 0], ['What the two values are called', 0], ['Which programming language is used', 0]], why: 'The shape says what the network must be able to draw, and the limits say how much it may cost. To the network, x and y are only numbers.' },
    { id: 'line', name: 'A straight border', q: 'The network sees only **x and y** and has **no neurons**. What can it draw between yes and no?', kind: 'pick', o: ['Only a straight line', 'Any curve, if it learns for long enough', 'A circle, but nothing with corners'], a: 0, why: 'It asks whether a × x + b × y + c is above 0, and that is one side of a straight line. More steps only find a better line.' },
    { id: 'count', name: 'What do neurons cost?', q: `Two inputs, x and y, and **${H} neurons**. How many weights does the network have?`, kind: 'number', unit: 'weights', a: H * 4 + 1, tol: 0.001, nudge: 'Not yet. Each neuron needs a weight for x, one for y, one to start from, and one towards the output. The output has one more.', how: `${H} × (2 + 2) + 1`, why: `You may have ${v.most}. So neurons are possible, but each one takes 4 of your weights or more.` },
    { id: 'shape', name: 'Look at the examples', q: `Look at the dots. What would help the network most with **this** shape?`, kind: 'pick', o: T[3], a: 0, why: T[4] },
    { id: 'jump', name: 'When it does not learn', q: 'While it learns, the mistakes jump up and down and never get small. What do you change?', kind: 'pick', o: ['Smaller steps', 'Many more steps of the same size', 'Many more neurons'], a: 0, why: 'It jumps over the best place again and again. Smaller steps land in it. If it creeps instead, take larger steps or more of them.' },
  ]; },
  hints: v => { const d = known(v), e = inputsOf(d).map(k => NAMES[k]).join(', '); return ['Neurons can draw almost any border, but they are expensive. An input that already fits the shape costs a single weight.', TELL[v.shape][2], `One that works: ${e} as ${inputsOf(d).length > 1 ? 'inputs' : 'the only input'}, ${d.H || 'no'} neurons, ${thousands(d.steps)} steps of size ${d.rate}, and ${d.n} examples.`]; },
  ways: [
    { id: 'inputs', name: 'Clever inputs', is: d => !d.H, say: 'You looked at the shape yourself and gave the network the right numbers. That is how people did it for decades, and it needs the fewest weights.' },
    { id: 'neurons', name: 'Neurons do the work', is: d => d.H > 0 && !d.xx && !d.yy && !d.xy, say: 'You gave it only x and y, and it found the shape by itself. That costs more weights, but it also works when nobody knows the shape. Large networks are built this way.' },
    { id: 'both', name: 'A bit of both', is: d => d.H > 0, say: 'One helpful input, and a few neurons for the rest.' },
  ],
  because: v => `${TELL[v.shape][2]} With ${inputsOf(known(v)).length} inputs and ${known(v).H || 'no'} neurons that makes ${weights(known(v))} weights.`,
};
