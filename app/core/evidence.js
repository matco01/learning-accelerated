// The rules of the five games of "Learning from data" in AI 2: the best line, yes or no, honest tests, learning too much, and many judges.
// Every curve is really fitted and every tree really grown. The drawing is in sims/evidence.js.
import { rng } from './ai.js';
import { forest, wrong, mixed } from './forest.js';
const range = n => Array.from({ length: n }, (_, i) => i), sum = l => l.reduce((a, b) => a + b, 0), mean = l => sum(l) / l.length;
export const normal = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

// ---------- The smallest squares ----------
// The best line through some points: tilt a, and the point in the middle that it always goes through.
export const best = pts => { const mx = mean(pts.map(p => p[0])), my = mean(pts.map(p => p[1])), xx = sum(pts.map(p => (p[0] - mx) ** 2)); return { mx, my, xx, a: sum(pts.map(p => (p[0] - mx) * (p[1] - my))) / xx }; };
export const misses = (pts, a, mx, h) => pts.map(([x, y]) => y - (h + a * (x - mx)));
export const area = l => sum(l.map(m => m * m));
// How much of the differences the line explains, 0 to 1.
export const explained = pts => { const { a, mx, my } = best(pts); return 1 - area(misses(pts, a, mx, my)) / area(pts.map(p => p[1] - my)); };
// How much the tilt changes when one point is left out.
export const pull = pts => pts.map((_, i) => Math.abs(best(pts).a - best(pts.filter((_, j) => j !== i)).a));
export const SQUARE_LEVELS = [
  { name: 'In balance', kind: 'height', goal: 'Five points, and the tilt of the line is already right. Move the line up or down until the misses above and below cancel each other.', pts: [[1, 4], [2, 3], [4, 8], [5, 6], [8, 9]], start: 3.5, win: 'The line now goes through the middle of all points, 4 to the right and 6 up. The best line always does, whatever its tilt.' },
  { name: 'The smallest squares', kind: 'tilt', goal: 'Now the middle is fixed, and you turn the line. Each miss is drawn as a square. Find the tilt with the smallest area in all.', pts: [[1, 4], [2, 3], [4, 8], [5, 6], [8, 9]], start: -0.4, win: 'The area makes a bowl with exactly one lowest point. That is why you can calculate the tilt at one stroke: 24 / 30 = 0.8.' },
  { name: 'Who pulls most?', kind: 'pull', goal: 'You may measure one single point again. Tap the one that would change the tilt of the line most if it were wrong.', rounds: [
    { pts: [[1, 2], [2, 2.6], [3, 3.4], [4, 7.6], [5, 4.6], [6, 5.4], [9, 2.4]], y: 'The point in the middle misses by more, but it only lifts the line a little. The one far to the right has the long lever.' },
    { pts: [[0.6, 7], [4, 3], [4.6, 3.6], [5, 4.2], [5.4, 4], [6, 4.8], [7, 5.2]], y: 'Without the point far to the left, the line rises. A single value has turned the whole answer around.' },
  ], win: 'Pull is lever times miss. So look twice at the points that lie far out.' },
  { name: 'How much does it explain?', kind: 'share', goal: 'Each picture shows another column of the same table. A line explains a part of the differences in the price.', rounds: [
    { q: 'Which column says most about the price?', best: true, plots: [{ name: 'Rooms', a: 0.9, noise: 2.6, seed: 5 }, { name: 'Size', a: 0.62, noise: 0.55, seed: 2 }, { name: 'Year', a: -0.35, noise: 1.8, seed: 9 }, { name: 'Floor', a: 0.05, noise: 1.7, seed: 4 }], y: 'Not the steepest line counts, but how closely the points follow it.' },
    { q: 'Where is there a clear rule that the line does not see at all?', plots: [{ name: 'Distance', a: -0.7, noise: 1.1, seed: 3 }, { name: 'Balcony', a: 0, noise: 2, seed: 8 }, { name: 'Temperature', bow: 0.36, noise: 0.45, seed: 6 }, { name: 'Light', a: 0.5, noise: 1.6, seed: 7 }], y: 'Cold is bad and hot is bad. The best line is flat and explains nearly nothing, and still there is a clear rule. So always look at the points themselves.' },
  ], win: 'One number says how closely the points follow a line. Whether a line is the right idea at all, only a look can tell.' },
];
export const plot = p => { const r = rng(p.seed); return range(14).map(i => { const x = 0.7 + i * 0.66; return [x, 5 + (p.a || 0) * (x - 5) + (p.bow ? p.bow * (x - 5) ** 2 - 2.6 : 0) + (r() * 2 - 1) * p.noise]; }); };
// The right picture of a round: the one with the largest share, or the one that says so.
export const plotOf = R => R.best ? R.plots.map(p => explained(plot(p))).reduce((b, x, i, l) => x > l[b] ? i : b, 0) : R.plots.findIndex(p => p.bow);

// ---------- Yes or no ----------
// Points are doublings: a point more makes the odds twice as good.
export const chance = points => 1 / (1 + 2 ** -points);
export const wall = (alarm, miss) => alarm / (alarm + miss);
// 400 cases: how sure the machine is of each, and what was true. The machine is honest: of those with 30%, three in ten are real.
export const crowd = (rare, spread, seed, n = 400) => { const r = rng(seed); return range(n).map(() => { const p = chance(rare + normal(r) * spread); return { p, t: r() < p }; }); };
export const bill = (list, t, alarm, miss) => { let a = 0, m = 0, hit = 0; for (const c of list) if (c.p >= t) c.t ? hit++ : a++; else if (c.t) m++; return { alarms: a, missed: m, hit, cost: a * alarm + m * miss }; };
export const CUT_AT = [0.01, 0.02, 0.03, 0.05, 0.07, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.85, 0.9, 0.93, 0.95, 0.97, 0.98, 0.99];
// The average cost for each choice of the wall when every chance is honest: this is what decides, and not the luck of these 400 cases.
export const expected = (list, t, alarm, miss) => sum(list.map(c => c.p >= t ? (1 - c.p) * alarm : c.p * miss));
export const YES_LEVELS = [
  { name: 'Points for evidence', kind: 'evidence', goal: 'For each fraud there are 64 honest payments. So every payment starts with −6 points. Each clue gives points, and every point doubles the odds. How likely is fraud?', start: -6, clues: { night: ['In the middle of the night', 1], device: ['From a new phone', 3], abroad: ['From a country where you never were', 2], large: ['Eight times the usual amount', 3], shop: ['In a shop you know well', -2] },
    rounds: [{ on: ['night'], o: ['3%', '33%', '50%'], a: 0 }, { on: ['device', 'abroad', 'night'], o: ['17%', '50%', '89%'], a: 1 }, { on: ['device', 'abroad', 'night', 'large'], o: ['50%', '75%', '89%'], a: 2 }, { on: ['device', 'large', 'shop'], o: ['20%', '50%', '89%'], a: 0 }], win: 'You only add points. The curve turns them into a chance that never goes below 0 or above 100 percent.' },
  { name: 'Not at 50 percent', kind: 'wall', goal: 'The machine gives each of 400 payments a chance of fraud. A call to the customer costs 10 euros, a fraud that slips through costs 190. From which chance on do you call?', rare: -4, spread: 2.2, seed: 10, alarm: 10, miss: 190, words: ['calls for nothing', 'frauds missed', 'Call from', 'euros'], win: 'At 5 percent, 95 calls for nothing cost 950 euros, and five frauds as well. So the wall is where both cost the same: 10 / (10 + 190).' },
  { name: 'Another price', kind: 'wall', goal: 'The same idea for your mail. Throwing away a real letter is worth 95 points of trouble, a piece of spam in the box only 5. From which chance of spam on do you throw it away?', rare: 1, spread: 3.2, seed: 18, alarm: 95, miss: 5, words: ['real letters lost', 'spam in the box', 'Throw away from', 'points of trouble'], win: '95 / (95 + 5) = 95 percent. The machine can be the same, only the prices are others.' },
  { name: 'Two machines', kind: 'curves', goal: 'Two machines look for a disease. Each can be set to be strict or generous: along its curve, it finds more sick people, and also gives more false alarms. Which one do you take?', curves: [{ name: 'A', at: [[0, 0], [0.02, 0.45], [0.05, 0.62], [0.1, 0.7], [0.2, 0.77], [0.4, 0.86], [0.6, 0.92], [0.8, 0.97], [1, 1]] }, { name: 'B', at: [[0, 0], [0.02, 0.2], [0.05, 0.38], [0.1, 0.58], [0.2, 0.8], [0.3, 0.9], [0.4, 0.95], [0.6, 0.98], [1, 1]] }],
    rounds: [{ q: 'A first test for everybody. It has to find 90% of all sick people.', a: 1, y: 'To find 90%, machine A gives a false alarm to more than half of the healthy ones, and B to 30%.' }, { q: 'The last test before a dangerous operation. At most 5% false alarms.', a: 0, y: 'With 5% false alarms, A finds 62% and B only 38%.' }], win: 'Neither machine is better. It depends on where on the curve you have to stand.' },
];

// ---------- Honest tests ----------
const S = Math.sqrt;
export const swing = (p, n) => 2 * S(p * (1 - p) / n);
export const apart = (p, q, n) => Math.abs(p - q) >= swing(p, n) + swing(q, n);
export const LEAK_LEVELS = [
  { name: 'Would you know it then?', kind: 'columns', goal: 'When somebody comes to the hospital, a machine shall say who will stay longer than a week. Three of the eight columns know the answer already. Throw them out.', bad: [2, 4, 7], columns: ['Age', 'Temperature on arrival', 'Medicine given on day 6', 'Came by ambulance', 'Total bill', 'Pulse on arrival', 'Earlier visits', 'Date of leaving'], y: ['known at the door', 'known at the door', 'only somebody who is still there gets it', 'known at the door', 'long stays cost more', 'known at the door', 'known at the door', 'this is the answer itself'], win: 'On old data, the machine would have been nearly perfect. At the door these three boxes are still empty.' },
  { name: 'How do you split?', kind: 'split', goal: 'Part of the data is set aside for the test. The test has to be like the day on which you use the machine. How do you choose what is set aside?', o: [['chance', 'By chance'], ['person', 'By person'], ['place', 'By place'], ['time', 'By time']], rounds: [
    { q: 'Forecast how many ice creams are sold tomorrow, from the last three years.', a: 'time', y: 'You will only know the past. With days drawn by chance, the machine would see yesterday and tomorrow, and only fill the gap.' },
    { q: 'Find skin cancer in pictures. There are ten pictures of each patient.', a: 'person', y: 'Otherwise nine pictures of a patient are in the training, and the machine recognises the arm and not the disease.' },
    { q: 'Read X-rays in hospitals that have never sent a picture.', a: 'place', y: 'Each hospital has its own devices and marks. Only a hospital that is kept out completely shows whether it still works there.' },
    { q: 'Tell coins apart by their weight. Each coin was weighed once, on the same scale that you will use.', a: 'chance', y: 'The coins have nothing to do with each other, and nothing changes. Here chance is right, and the simplest.' }], win: 'Ask what will be new on the day it is used: another day, another person, another place. Exactly that has to be new in the test.' },
  { name: 'One in a hundred', kind: 'rare', goal: '1,000 people, 10 of them are sick. The machine finds 9 of the 10, and gives a false alarm to 9 percent of the healthy ones. It says "sick". How many of 100 such alarms are right?', n: 1000, sick: 10, hit: 9, false: 89, a: 9, tol: 2, win: '9 right alarms and 89 false ones: 9 of 98. What is rare makes even a good machine look bad, and it is no mistake of the machine.' },
  { name: 'Is it really better?', kind: 'size', goal: 'Machine A got 90 percent right, machine B 92. The bars show where the real value probably lies. How many test cases do you need before the bars no longer touch?', p: 0.9, q: 0.92, sizes: [100, 200, 500, 1000, 2000, 3500, 5000, 10000], win: 'With 100 cases, the bars are 6 points long to each side. To make them ten times shorter you need a hundred times as many cases.' },
  { name: 'Twenty that only guess', kind: 'luck', goal: 'Twenty machines, and each of them only tosses a coin. All get the same 100 questions, and you keep the best one. How many of 100 new questions will it get right?', n: 20, q: 100, seed: 46, tol: 4, win: 'It never could do more than guess. Whoever tries many machines on one test always finds one that was lucky. So keep a second test that you only use once.' },
];
export const coins = l => { const r = rng(l.seed); return range(l.n).map(() => range(l.q).filter(() => r() < 0.5).length); };

// ---------- Learning too much ----------
// Curves are sums of waves without corners that do not disturb each other (Legendre), so that even twelve knobs can be fitted exactly. x goes from -1 to 1.
const waves = (x, k) => { const p = [1, x]; for (let n = 1; n + 1 < k; n++) p.push(((2 * n + 1) * x * p[n] - n * p[n - 1]) / (n + 1)); return p.slice(0, k); };
export function solve(A, b) { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; [M[i], M[p]] = [M[p], M[i]]; if (Math.abs(M[i][i]) < 1e-13) M[i][i] = 1e-13; for (let j = i + 1; j < n; j++) { const f = M[j][i] / M[i][i]; if (f) for (let k = i; k <= n; k++) M[j][k] -= f * M[i][k]; } } const x = Array(n); for (let i = n - 1; i >= 0; i--) x[i] = (M[i][n] - sum(range(n - 1 - i).map(k => M[i][i + 1 + k] * x[i + 1 + k]))) / M[i][i]; return x; }
// The curve with k knobs that misses the points least. hold: how hard large knobs are punished, all but the first one.
export function curve(pts, k, hold = 0) { const W = pts.map(p => waves(p[0], k)), A = range(k).map(i => range(k).map(j => sum(W.map(w => w[i] * w[j])) + (i === j && i ? hold * (i * i) : 0) + (i === j ? 1e-9 : 0))), c = solve(A, range(k).map(i => sum(W.map((w, n) => w[i] * pts[n][1])))); return x => { const w = waves(x, k); let s = 0; for (let i = 0; i < k; i++) s += w[i] * c[i]; return s; }; }
// How far a curve is off on average, as the root of the mean square.
export const off = (f, pts) => S(mean(pts.map(([x, y]) => (f(x) - y) ** 2)));
const TRUE = x => 5 + 2.6 * Math.sin(3.4 * x + 0.5) + 0.8 * x;
export const truth = TRUE;
export const points = (n, seed, noise = 0.9) => { const r = rng(seed); return range(n).map(i => { const x = -1 + 2 * (i + 0.15 + r() * 0.7) / n; return [x, TRUE(x) + normal(r) * noise]; }); };
export const HOLDS = [0, 0.0003, 0.003, 0.03, 0.3, 3, 30];
export const WIGGLE_LEVELS = [
  { name: 'How many knobs?', kind: 'knobs', goal: 'A curve with few knobs is stiff, one with many can bend to every point. Choose how many it gets. What counts are the hidden points, and you only see them when you are sure.', n: 14, seed: 6, most: 12, start: 2, win: 'With every knob the curve misses its own points less. The hidden ones only get closer up to a certain number, then it gets worse.' },
  { name: 'More examples', kind: 'more', goal: 'Now the curve has 12 knobs, far too many. Do not take any away. How many examples does it need before it calms down? Take as few as possible.', knobs: 12, seed: 6, sizes: [14, 20, 30, 50, 80, 150, 300], limit: 1.05, win: 'With enough examples there is no room left for nonsense between them. That is why large models need so much data.' },
  { name: 'Hold it back', kind: 'hold', goal: '12 knobs and only 14 examples. This time every large knob costs something. How strongly do you punish? Again the hidden points decide.', n: 14, knobs: 12, seed: 6, win: 'The curve may still bend everywhere, but each bend has to be worth it. Not at all is too wild, far too strong makes it flat.' },
  { name: 'Five times a fifth', kind: 'cross', goal: 'No hidden points this time, you only have 30 examples. So each fifth is the test once, while the other four are for learning. The table shows how far each setting was off. Which one do you take?', rows: [['1 knob', [2.4, 2.1, 2.6, 2.2, 2.5]], ['3 knobs', [1.5, 1.7, 1.4, 1.6, 1.5]], ['5 knobs', [1.1, 1.0, 1.2, 0.9, 1.1]], ['8 knobs', [0.8, 1.6, 1.0, 1.5, 1.3]], ['12 knobs', [0.7, 3.9, 1.1, 2.8, 1.9]]], win: 'On average, 5 knobs are off by 1.06. The one with 12 was best in the first fifth, by luck. That is why you look at all five.' },
  { name: 'What is wrong here?', kind: 'doctor', goal: 'Four machines, each with two numbers: how far it is off on its own examples, and on new ones. Nobody can do better than 0.9 here. What do you advise?', o: ['More knobs', 'More examples, or hold it back', 'Nothing, it is as good as it gets', 'A test that is like real use'], rounds: [
    { own: 2.6, fresh: 2.7, a: 0, y: 'It cannot even follow its own examples. More data would not help it.' }, { own: 0.1, fresh: 3.4, a: 1, y: 'Nearly perfect on its own examples, bad on new ones: it has learned them by heart.' }, { own: 0.9, fresh: 1.0, a: 2, y: 'Both are close to the limit. What is left is chance, and nobody can learn chance.' }, { own: 0.9, fresh: 1.0, use: 3.1, a: 3, y: 'The test was fine, and real use is not. So the test was not like real use.' }], win: 'Two numbers side by side nearly always tell you what to do. That is why both are written down in every training.' },
];
const fresh = () => points(200, 77);
let cache; export const hidden = () => cache ||= fresh();
export const shown = seed => points(40, seed + 900);
export const knobsBest = l => { const P = points(l.n, l.seed); return range(l.most).map(i => off(curve(P, i + 1), hidden())).reduce((b, x, i, all) => x < all[b] ? i : b, 0) + 1; };
export const moreBest = l => l.sizes.findIndex(n => off(curve(points(n, l.seed), l.knobs), hidden()) <= l.limit);
export const holdBest = l => { const P = points(l.n, l.seed); return HOLDS.map(h => off(curve(P, l.knobs, h), hidden())).reduce((b, x, i, all) => x < all[b] ? i : b, 0); };
export const crossBest = l => l.rows.map(r => mean(r[1])).reduce((b, x, i, all) => x < all[b] ? i : b, 0);

// ---------- Many judges ----------
// A field from 0 to 10. A cut is ['x', 4]: is x at most 4?
export const side = (p, [axis, v]) => p[axis === 'x' ? 0 : 1] <= v;
export const purity = (pts, cut) => { const A = pts.filter(p => side(p, cut)), B = pts.filter(p => !side(p, cut)), k = l => l.filter(p => p[2]).length; return (A.length * mixed(A.length, k(A)) + B.length * mixed(B.length, k(B))) / pts.length; };
export const mistakes = pts => { const k = pts.filter(p => p[2]).length; return Math.min(k, pts.length - k); };
// A tree with one cut, and one more on each side. Returns how many dots end up in the wrong group.
export const treeWrong = (pts, [a, b, c]) => { const L = pts.filter(p => side(p, a)), R = pts.filter(p => !side(p, a)), cut = (l, q) => q ? mistakes(l.filter(p => side(p, q))) + mistakes(l.filter(p => !side(p, q))) : mistakes(l); return cut(L, b) + cut(R, c); };
const F = s => s.trim().split('\n').flatMap((row, j) => [...row.trim()].map((c, i) => c === '.' ? null : [i + 0.5, 9.5 - j, c === 'o' ? 1 : 0]).filter(Boolean));
export const CUTS = ['x', 'y'].flatMap(a => [2, 4, 6, 8].map(v => [a, v]));
export const JUDGE_LEVELS = [
  { name: 'The best question', kind: 'cut', goal: 'You may ask one question: is a dot to the left or the right of a line, or above or below it? Choose the line after which both sides are as pure as possible.', field: F(`
    .o.....x.x
    o.o...x...
    ...o....x.
    .o....x..x
    o..o.x..x.
    ..o....x..
    .o.o....xx
    o....ox...
    ..o....x..
    .o..x...x.`), win: 'On each side nearly all dots are of one kind. A machine tries all lines and takes the one with the least mixture. That is how every question of a tree is found.' },
  { name: 'Three questions', kind: 'tree', goal: 'One question is not enough here. Choose a first line, and then one more for each side. In the end, as few dots as possible may be in a wrong group.', field: F(`
    .x.x....oo
    x.x....o.o
    ..x.x...o.
    x..x...o..
    ......o..o
    o.o...x..x
    .o......x.
    o..o..x..x
    ..o....x..
    .o.o....xx`), win: 'Three simple questions, and hardly a dot is wrong. With enough questions, a tree gets every dot right, also those that are only there by accident.' },
  { name: 'Different mistakes', kind: 'vote', goal: 'Seven judges have decided ten old cases. A dot is a mistake. Choose three of them, and the majority decides. They should get all ten cases right.', pick: 3, judges: [['Ada', '1101111111'], ['Ben', '1101111111'], ['Cem', '1101111101'], ['Dana', '0111011011'], ['Eva', '1110110111'], ['Finn', '1011101110'], ['Gina', '1101011101']], win: 'The best three all fail at the third case, so together they fail too. A team needs judges who are wrong at different places, even if each of them is a little worse.' },
  { name: 'A whole forest', kind: 'forest', goal: 'Now real trees grow, on 200 examples with eight columns. Choose how many trees, and how many columns each question may look at. At most 14.5 percent wrong on new cases, with as few trees as you can.', trees: [1, 3, 5, 10, 20, 40, 80], looks: [1, 2, 3, 5, 8], limit: 0.145, win: 'One tree is nervous: a few other examples, and it asks other questions. Many different ones smooth that out. If all may see every column, they all ask the same first question, and voting helps less.' },
];
export const right = (l, picks) => range(l.judges[0][1].length).map(c => picks.filter(j => l.judges[j][1][c] === '1').length * 2 > picks.length);
export const teams = l => { const n = l.judges.length, out = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) if (right(l, [a, b, c]).every(Boolean)) out.push([a, b, c]); return out; };
// 8 columns. Each of them says a little about the answer, and the first one says most. So every tree that may see all of them begins with the first.
export const table = (n, seed) => { const r = rng(seed), X = [], y = []; for (let i = 0; i < n; i++) { const s = normal(r); X.push([2, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8].map(k => s * k + normal(r))); y.push(s + normal(r) * 0.2 > 0 ? 1 : 0); } return { X, y }; };
let field; const learn = () => field ||= { own: table(200, 3), fresh: table(1500, 99) };
const grown = new Map();
export const forestWrong = (trees, look) => { const k = trees + '|' + look; if (!grown.has(k)) { const { own, fresh } = learn(); let s = 0; for (const seed of [1, 2, 3]) s += wrong(forest(own.X, own.y, { trees, look, depth: 12, seed }), fresh.X, fresh.y); grown.set(k, s / 3); } return grown.get(k); };
export const forestBest = l => { for (const t of l.trees) for (const k of l.looks) if (forestWrong(t, k) <= l.limit) return { trees: t, looks: l.looks.filter(x => forestWrong(t, x) <= l.limit) }; return null; };
