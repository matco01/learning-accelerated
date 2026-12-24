// Four times the cache halves the misses: a rule of thumb, tested by Hartstein and others in 2006 (Cache miss behavior: is it √2?). Between programs it differs a lot.
// Open challenge of the unit The machine: a whole chip for three programs. Which cores, how much cache, how many ways to the memory, and how fast.
import { pick } from '../../core/drills.js';
import { memo } from './kit.js';
// A program: billions of steps, the share that can be split, and how often it leaves the cache, for 1,000 steps with 8 MB.
const PROG = {
  game: { name: 'A game', N: 12, p: 0.7, miss: 0.8 }, photo: { name: 'Sorting photos', N: 40, p: 0.97, miss: 0.5 }, web: { name: 'A web page', N: 3, p: 0.25, miss: 1.2 }, search: { name: 'Searching a table', N: 6, p: 0.9, miss: 9 },
  pack: { name: 'Packing files', N: 25, p: 0.9, miss: 0.6 }, film: { name: 'Cutting a film', N: 90, p: 0.95, miss: 2 }, visit: { name: '1,000 visitors', N: 60, p: 0.99, miss: 4 }, weather: { name: 'Weather', N: 70, p: 0.98, miss: 7 },
};
// ipc: steps in one tick. area in mm². hide: how much of a wait it cannot fill with other work.
const CORE = { big: { ipc: 4, area: 3, c: 1.1, hide: 0.5 }, small: { ipc: 1.5, area: 0.7, c: 0.22, hide: 1 } }, REST = 11, MB = 0.25, WAY = 2, WAIT = 80, WAFER = 16000;
export const volt = f => 0.45 + 0.13 * f, areaOf = d => REST + d.big * CORE.big.area + d.small * CORE.small.area + d.cache * MB + d.ways * WAY;
export const priceOf = (A, flaws) => { const dies = Math.PI * 150 ** 2 / A - Math.PI * 300 / Math.sqrt(2 * A), good = Math.exp(-A / 100 * flaws); return { dies, good, price: WAFER / (dies * good) }; };
function run(d, progs, flaws) {
  const A = areaOf(d), { dies, good, price } = priceOf(A, flaws), P = (d.big * CORE.big.c + d.small * CORE.small.c) * d.f * volt(d.f) ** 2 + 0.01 * A + d.ways * 0.4;
  const times = progs.map(k => { const g = PROG[k], miss = g.miss / 1000 * Math.sqrt(8 / d.cache), speed = c => d.f / (1 / c.ipc + miss * WAIT * d.f * c.hide), all = d.big * speed(CORE.big) + d.small * speed(CORE.small), one = speed(d.big ? CORE.big : CORE.small); return Math.max(g.N * ((1 - g.p) / one + g.p / all), g.N * miss * 64 / (d.ways * 12)); });
  return { A, dies, good: good * 100, price, P, times };
}
const S = { big: [0, 1, 2, 3, 4, 6, 8, 12], small: [0, 2, 4, 6, 8, 12, 16, 24, 32, 48], cache: [2, 4, 8, 16, 32, 64, 128], ways: [1, 2, 4], f: [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5] };
let designs; const every = () => designs ||= S.big.flatMap(big => S.small.filter(small => big + small).flatMap(small => S.cache.flatMap(cache => S.ways.flatMap(ways => S.f.map(f => ({ big, small, cache, ways, f }))))));
// Limits that surely can be kept, because a design that nobody sees keeps them.
const KIND = {
  phone: ['a phone', 'It has no fan and lives on a small battery, so watts are rare.', ['game', 'photo', 'web'], [[2, 4, 16, 1, 3], [1, 6, 16, 1, 3], [2, 2, 8, 1, 2.5], [1, 4, 32, 1, 3.5]]],
  laptop: ['a laptop', 'A quiet fan can take some heat away, and people change between very different programs.', ['web', 'pack', 'film'], [[4, 8, 32, 2, 3.5], [6, 4, 16, 2, 3], [4, 4, 32, 1, 4], [3, 12, 16, 2, 3]]],
  server: ['a server', 'It answers many people at the same time, all day long.', ['visit', 'search', 'web'], [[2, 32, 64, 4, 2.5], [8, 16, 64, 4, 3], [0, 48, 128, 4, 2.5], [4, 24, 128, 2, 3]]],
  science: ['a weather station', 'One large calculation, day and night. A little time is always lost with parts that cannot be split.', ['weather', 'search', 'pack'], [[4, 32, 128, 4, 3], [8, 24, 64, 4, 3.5], [2, 48, 64, 4, 2.5], [6, 12, 128, 4, 3]]],
};
const fits = (v, m) => m.P <= v.watts + 1e-9 && m.times.every((t, i) => t <= v.times[i] + 1e-9), ceil = x => { const k = x < 1 ? 100 : x < 10 ? 20 : 2; return Math.ceil(x * k) / k; };
const best = memo((progs, flaws, times, watts) => { let top = null, v = { times, watts }; for (const d of every()) { const m = run(d, progs, flaws); if ((!top || m.price < top[1].price) && fits(v, m)) top = [d, m]; } return top; }), bestOf = v => best(v.progs, v.flaws, v.times, v.watts);
const euro = x => `€${x < 10 ? x.toFixed(2) : x.toFixed(1)}`, sec = x => `${x < 1 ? x.toFixed(2) : x < 10 ? x.toFixed(2) : x.toFixed(1)} s`, measure = (v, d) => { if (!d.big && !d.small) return { trouble: 'There is no core yet, so nobody does any work.' }; return run(d, v.progs, v.flaws); };
// The chip from above, in its real proportions.
function plan(g, d, x, y, size, t, hot) {
  const A = areaOf(d), side = size * Math.min(1, 0.34 + 0.66 * Math.sqrt(A / 130)), k = side * side / A, x0 = x + (size - side) / 2, y0 = y + (size - side) / 2; g.box(x0 - 5, y0 - 5, side + 10, side + 10, { fill: 'code', line: 'soft', r: 6 });
  let at = y0; const strip = (area, draw) => { const h = area * k / side; if (area > 0) draw(at, h); at += h; }, cells = (n, col, name) => (yy, h) => { const cols = Math.max(1, Math.round(Math.sqrt(n * side / h))), rows = Math.ceil(n / cols), w = side / cols, hh = h / rows; for (let i = 0; i < n; i++) { const a = hot ? 0.65 + 0.35 * Math.sin(t * (4 + hot) + i * 1.7) : 0.75; g.box(x0 + (i % cols) * w + 1, yy + Math.floor(i / cols) * hh + 1, w - 2, hh - 2, { fill: col, r: 3, a }); } if (h > 20) { g.box(x0 + side / 2 - 34, yy + h / 2 - 10, 68, 20, { fill: 'code', r: 6, a: 0.82 }); g.text(x0 + side / 2, yy + h / 2, name, { size: 15, bold: true }); } };
  strip(d.big * 3, cells(d.big, 'hot', `${d.big} big`)); strip(d.small * 0.7, cells(d.small, 'sig', `${d.small} small`)); strip(d.cache * MB, (yy, h) => { g.box(x0 + 1, yy + 1, side - 2, h - 2, { fill: 'sunk', line: 'soft', r: 3, lw: 1 }); if (h > 18) g.text(x0 + side / 2, yy + h / 2, `${d.cache} MB`, { size: 15 }); }); strip(REST + d.ways * WAY, (yy, h) => { if (h > 18) g.text(x0 + side / 2, yy + h / 2, 'the rest', { size: 15, fill: 'soft' }); });
  for (let i = 0; i < d.ways; i++) { const yy = y + size / 2 + (i - (d.ways - 1) / 2) * 24; g.line(x0 + side + 6, yy, x + size + 22, yy, { line: 'ink', lw: 5 }); if (hot) g.dot(x0 + side + 6 + ((t * 0.9 + i * 0.3) % 1) * (x + size + 16 - x0 - side), yy, 4, 'sig'); }
}

export default {
  id: 'chip', unit: 'machine', bench: 'kit', name: 'A chip of your own', time: '30 to 45 minutes', from: 'cpu', uses: ['cpu', 'memory', 'hierarchy', 'limits'],
  about: 'Big cores, small cores, cache, clock: decide what goes on the silicon. It has to be fast enough, cool enough, and as cheap as you can make it.',
  make: r => { const kind = pick(r, Object.keys(KIND)), [, , progs, bases] = KIND[kind], [big, small, cache, ways, f] = pick(r, bases), flaws = pick(r, [0.1, 0.2, 0.3]), m = run({ big, small, cache, ways, f }, progs, flaws), times = m.times.map(t => ceil(t * 1.04)), watts = ceil(m.P * 1.04), top = best(progs, flaws, times, watts)[1].price; return { kind, progs, flaws, times, watts, budget: Math.ceil(Math.max(top * 1.25, Math.min(m.price * 1.02, top * 1.6)) * 10) / 10 }; },
  goal: v => `Design the chip for ${KIND[v.kind][0]}. It has to run three programs fast enough, and one good chip should cost as little as possible.`,
  story: v => `${KIND[v.kind][1]} The factory makes ${v.flaws} flaws on each square centimetre, and a disc of silicon costs €16,000.`,
  limits: v => [
    ...v.progs.map((k, i) => ({ id: k, name: PROG[k].name, want: `at most ${sec(v.times[i])}. ${PROG[k].N} billion steps, ${Math.round(PROG[k].p * 100)}% can be split`, ok: m => m.times[i] <= v.times[i] + 1e-9, got: m => sec(m.times[i]) })),
    { id: 'watts', name: 'Heat', want: `at most ${v.watts} W`, ok: m => m.P <= v.watts + 1e-9, got: m => `${m.P.toFixed(1)} W` },
    { id: 'price', name: 'Price', want: `at most ${euro(v.budget)} for a good chip`, ok: m => m.price <= v.budget + 1e-9, got: m => `${euro(m.price)}, ${Math.round(m.good)}% of all chips are good` },
  ],
  facts: ['A big core does up to 4 steps in one tick, a small one 1.5. But a big one is more than 4 times as large and needs 5 times the power.', 'Power grows with the clock times the voltage squared, and a faster clock needs more voltage. So a little less speed saves a lot of heat.', 'When something is not in the cache, a core waits 80 billionths of a second for the memory. Four times the cache halves how often that happens.', 'The part of a program that cannot be split runs on one core, the best you have.', 'A single flaw ruins a chip. A larger chip meets one more often, and fewer of them fit on the disc.', 'Sizes and speeds are rounded values of chips from recent years. A real design has thousands of such decisions.'],
  start: () => ({ big: 0, small: 0, cache: 2, ways: 1, f: 1 }),
  controls: () => [
    { name: 'Cores', rows: [{ id: 'big', name: 'Big cores', about: '3 mm² each', values: S.big }, { id: 'small', name: 'Small cores', about: '0.7 mm² each', values: S.small }, { id: 'f', name: 'Clock', about: 'For all cores', values: S.f, say: x => `${x} GHz` }] },
    { name: 'Memory', rows: [{ id: 'cache', name: 'Cache', about: '1 mm² for 4 MB', values: S.cache, say: x => `${x} MB` }, { id: 'ways', name: 'Ways to the memory', about: '2 mm² and 12 GB per second each', values: S.ways }] },
  ],
  scene(g, v, d, m, t) {
    plan(g, d, 14, 14, 172, t, m ? Math.min(8, m.P / 3) : 0); g.text(228, 26, `${Math.round(areaOf(d))} mm²`, { size: 20, bold: true, align: 'left' }); g.text(470, 26, `${d.f} GHz`, { size: 16, align: 'right', fill: 'soft' });
    v.progs.forEach((k, i) => { const y = 58 + i * 46, full = 242, part = m ? Math.min(1, m.times[i] / v.times[i] / 1.6) : 0, ok = m && m.times[i] <= v.times[i] + 1e-9; g.text(228, y, PROG[k].name, { size: 15, align: 'left' }); g.text(470, y, m ? sec(m.times[i]) : '? s', { size: 15, align: 'right', fill: m ? 'ink' : 'soft' }); g.box(228, y + 11, full, 10, { fill: 'sunk', r: 5 }); if (m) g.box(228, y + 11, full * part, 10, { fill: ok ? 'good' : 'bad', r: 5 }); g.line(228 + full / 1.6, y + 8, 228 + full / 1.6, y + 24, { line: 'ink', lw: 2 }); });
  },
  draw(g, t) { g.clear(); plan(g, { big: 4, small: 8, cache: 32, ways: 2 }, 130, 12, 176, t, 3); g.text(338, 100, 'memory', { size: 17, align: 'left', fill: 'soft' }); },
  measure, known: v => ({ ...bestOf(v)[0] }), describe: d => `${d.big} big and ${d.small} small cores at ${d.f} GHz, ${d.cache} MB of cache, ${d.ways} ${d.ways === 1 ? 'way' : 'ways'} to the memory`, doubt: ['Does it also keep up with programs nobody has thought of?', 'Compare it with a chip you can buy: look up its cores, cache and size'],
  best: { key: 'price', low: true, of: m => m.price, from: v => v.budget * 1.02, top: v => bestOf(v)[1].price, say: x => `${euro(x)} for a good chip` },
  predict: { q: 'Before you test it: what will one good chip cost?', unit: '€', of: m => m.price, how: v => `About 70,000 mm² ÷ area is how many fit on a disc, a few less because of the round rim. Of these, about 100 − area × ${v.flaws} percent are good. The disc costs €16,000.` },
  plan: v => { const k = v.progs.map(x => PROG[x]).sort((a, b) => a.p - b.p)[0], A = v.kind === 'phone' ? 30 : v.kind === 'laptop' ? 50 : 80, good = Math.exp(-A / 100 * v.flaws) * 100; return [
    { id: 'matter', name: 'What matters?', q: 'What do you have to know about a program before you can build a chip for it? Choose everything you need.', kind: 'many', items: [['How much of it can be split', 1], ['How often it needs something from the memory', 1], ['How many steps it has', 1], ['In which language it was written', 0], ['How large its window is', 0], ['How many people know it', 0]], why: 'Split work wants many cores. Much reading wants cache and ways to the memory. And everything else wants one fast core.' },
    { id: 'split', name: 'What cannot be split', q: `**${k.name}**: ${k.N} billion steps, and ${Math.round((1 - k.p) * 100)}% of them cannot be split. A big core does 4 steps in a tick, at **3 GHz**. How many seconds does this part take at least?`, kind: 'number', unit: 's', a: k.N * (1 - k.p) / 12, tol: 0.03, nudge: 'Not yet. First the steps that cannot be split, then divide by 4 × 3 billion in a second.', how: `${k.N} × ${Number((1 - k.p).toFixed(2))} ÷ 12`, why: 'No number of further cores makes this part faster. A chip with only small cores needs more than twice as long for it.' },
    { id: 'clock', name: 'Too hot', q: 'All programs are fast enough, but the chip gets too hot. What saves the most heat for the least speed?', kind: 'pick', o: ['A slower clock, with less voltage', 'Fewer ways to the memory', 'A smaller cache, so that it has less to do'], a: 0, why: 'The voltage counts squared, and it falls together with the clock. A third less clock can halve the heat.' },
    { id: 'wait', name: 'Waiting', q: 'A program reads a lot from a large table. You double the clock, and it hardly gets faster. Why?', kind: 'pick', o: ['The cores mostly wait for the memory', 'The program cannot be split any further', 'The voltage is too low for this clock'], a: 0, why: 'The memory needs 80 billionths of a second, however fast the core ticks. More cache helps, because then it waits less often.' },
    { id: 'good', name: 'Flaws', q: `The factory makes **${v.flaws} flaws** on each cm². How many percent of the chips are good if each has **${A} mm²**? Good share = e^(−area in cm² × flaws)`, kind: 'number', unit: '%', a: good, tol: 0.02, nudge: `Not yet. ${A} mm² are ${A / 100} cm². For a small x, e^(−x) is about 1 − x.`, how: `e^(−${A / 100} × ${v.flaws}) × 100`, why: 'You pay for the bad ones too. So everything you leave out makes the chip cheaper twice: more fit on the disc, and more of them work.' },
  ]; },
  hints: v => { const d = bestOf(v)[0]; return ['Find the limit that is hardest to keep and look at what holds it up: a part that cannot be split, waiting for the memory, or heat. Change only that.', 'Area is money. When everything works, take something away and test again: one big core less, half the cache, or a slower clock with two more small cores.', `One that works: ${d.big} big and ${d.small} small cores at ${d.f} GHz, ${d.cache} MB of cache and ${d.ways} ${d.ways === 1 ? 'way' : 'ways'} to the memory.`]; },
  ways: [
    { id: 'big', name: 'Only big cores', is: d => d.big && !d.small, say: 'Easy to program for, because all cores are equal. Chips for desktops were built like this for a long time.' },
    { id: 'small', name: 'Many small cores', is: d => !d.big, say: 'The most work for each watt and each euro, as long as the work can be split. Some servers are built like this.' },
    { id: 'mixed', name: 'Big and small together', is: d => d.big && d.small, say: 'The big ones do what cannot be split, the small ones the rest. Nearly every phone has a chip like this.' },
  ],
  because: v => { const [d, m] = bestOf(v), tight = v.progs.map((k, i) => [PROG[k].name, m.times[i] / v.times[i]]).sort((a, b) => b[1] - a[1])[0]; return `It has ${Math.round(m.A)} mm². What decides here is "${tight[0].toLowerCase()}": it takes ${Math.round(tight[1] * 100)}% of the time you allow. ${d.big ? 'A big core does the part that cannot be split' : 'No big core is needed'}${d.small ? ', and small ones do the rest for little area and heat.' : ', and here no small core pays off.'}`; },
};
