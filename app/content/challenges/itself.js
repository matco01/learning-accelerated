// Open challenge of the unit Language: a small piece of attention, made by hand. Every thing gets a label, every property a question, both as a few small numbers, and "it" goes where they fit.
import { pick } from '../../core/drills.js';
import { softmax } from '../../core/ai.js';
import { memo } from './kit.js';
// Which thing can be what.
const THINGS = ['cat', 'horse', 'plant', 'soup', 'truck', 'vase', 'robot', 'phone'], FITS = { thirsty: '11100000', asleep: '11000000', broken: '00001111', 'switched off': '00000011', fast: '11001010', salty: '00010000', 'in bloom': '00100000' }, can = (thing, ask) => FITS[ask][THINGS.indexOf(thing)] === '1';
// Things, properties, how many places are needed at least, and the table with the fewest numbers we know: first the things, then the properties. Found by a search that changes one number at a time.
const ROUNDS = [
  ['soup vase robot phone', 'switched off,salty,fast,broken', 3, '2 0 0 0 0 0 0 -2 -2 0 0 -2 0 0 -2 2 0 0 0 -2 0 -2 0 0'], ['horse truck robot phone', 'broken,fast,thirsty,switched off', 3, '-2 2 -2 0 2 -2 0 2 0 0 0 0 2 0 0 0 2 0 -2 0 0 0 0 2'],
  ['horse plant truck robot', 'thirsty,fast,broken,switched off', 3, '0 -1 0 0 -1 2 0 2 0 2 2 0 0 -2 0 0 0 -2 0 1 0 2 0 0'], ['horse truck vase robot', 'fast,asleep,broken,switched off', 3, '0 0 0 0 0 2 2 0 2 0 2 2 -2 0 0 0 0 -2 0 0 2 0 2 0'],
  ['cat vase robot phone', 'switched off,fast,asleep,broken', 3, '2 -2 0 2 2 0 0 0 2 0 0 0 -2 0 0 0 -2 2 0 -2 0 -1 1 0'], ['plant truck robot phone', 'switched off,fast,in bloom,broken', 3, '-2 0 2 0 2 0 0 0 0 -2 0 0 0 -2 -2 2 0 0 0 0 2 0 0 -2'],
  ['horse soup truck robot', 'salty,fast,switched off,broken', 3, '0 0 0 -2 0 0 0 -2 0 0 -2 2 -2 0 0 2 0 0 0 0 2 0 -2 0'], ['horse plant vase phone', 'in bloom,asleep,broken,switched off', 2, '-2 0 -1 2 0 0 0 -2 0 1 -2 0 2 0 0 -2'],
  ['horse soup vase robot', 'fast,thirsty,salty,broken', 2, '-2 1 0 2 2 0 0 0 -1 -2 -2 0 0 2 0 -2'], ['cat plant robot phone', 'in bloom,broken,fast,switched off', 2, '0 0 2 0 0 -2 1 -2 2 0 0 -1 -2 0 0 -2'],
  ['plant soup vase robot', 'in bloom,broken,fast,salty', 2, '1 -2 2 0 0 0 0 2 0 -2 -2 0 0 2 2 0'], ['horse plant truck phone', 'asleep,broken,fast,thirsty', 2, '-2 0 0 0 -2 -2 0 -2 -2 2 0 -2 -1 0 0 1'],
  ['cat plant truck vase', 'thirsty,asleep,broken,fast', 2, '-2 0 0 0 -2 -2 0 -2 0 1 -1 1 0 -1 -1 0'], ['horse plant soup phone', 'switched off,thirsty,salty,in bloom', 2, '0 0 0 -2 2 0 1 2 0 2 -2 0 2 0 0 -1'],
  ['cat plant truck phone', 'switched off,thirsty,fast,in bloom', 2, '0 2 -2 0 0 0 -1 -2 0 -2 -2 2 2 0 -2 0'], ['horse plant soup robot', 'salty,asleep,thirsty,broken', 2, '-1 0 0 0 2 -1 0 -2 2 0 -2 0 0 2 0 -2'],
  ['horse soup robot phone', 'broken,salty,fast,asleep', 2, '-2 0 -1 2 0 0 0 1 2 0 0 2 0 -2 -2 0'], ['horse plant vase robot', 'in bloom,asleep,broken,fast', 2, '2 0 1 2 0 0 0 -2 0 2 2 0 -2 0 2 -2'],
];
const LARGEST = 2, SURE = 0.8, roundOf = v => ROUNDS.find(r => r[0] === v.things && r[1] === v.asks), wordsOf = v => ({ things: v.things.split(' '), asks: v.asks.split(',') });
// Every pair of things with every property that at least one of them can have. want: 1 the first one, -1 the second one, 0 both.
const sentences = memo(v => { const { things, asks } = wordsOf(v), out = []; asks.forEach((q, k) => things.forEach((a, i) => things.forEach((b, j) => { if (j <= i) return; const x = can(a, q), y = can(b, q); if (x || y) out.push({ a: i, b: j, q: k, want: x && y ? 0 : x ? 1 : -1, text: `The ${a} stood next to the ${b}. It was ${q}.` }); }))); const seen = new Set(); out.forEach((s, i) => { const need = !seen.has('q' + s.q) || !seen.has('t' + s.a) || !seen.has('t' + s.b); s.shown = need || (i * 7 + v.seed) % 10 < 3; if (s.shown) { seen.add('q' + s.q); seen.add('t' + s.a); seen.add('t' + s.b); } }); return out; });
const shareOf = (d, s) => { const n = d.asks[0].length, of = i => d.keys[i].reduce((a, x, k) => a + x * d.asks[s.q][k], 0) / Math.sqrt(n); return softmax([of(s.a), of(s.b)])[0]; };
function measure(v, d) {
  const count = [...d.keys, ...d.asks].flat().filter(Boolean).length; if (!count) return { trouble: 'All numbers are 0, so every word looks the same. Give some of them a value.' };
  const all = sentences(v).map(s => { const p = shareOf(d, s); return { ...s, p, ok: s.want === 0 ? p >= 0.4 && p <= 0.6 : s.want > 0 ? p >= SURE : p <= 1 - SURE }; }), one = all.filter(s => s.want), both = all.filter(s => !s.want), first = all.find(s => s.shown && s.want);
  return { rows: all.filter(s => s.shown), clear: one.filter(s => s.ok).length, of: one.length, open: both.filter(s => s.ok).length, ofOpen: both.length, count, places: d.keys[0].length, first: (first.want > 0 ? first.p : 1 - first.p) * 100 };
}
const known = v => { const [, , n, w] = roundOf(v), x = w.split(' ').map(Number), row = i => x.slice(i * n, i * n + n); return { keys: [0, 1, 2, 3].map(row), asks: [4, 5, 6, 7].map(row) }; }, top = v => known(v).keys.concat(known(v).asks).flat().filter(Boolean).length, list = r => `(${r.join(', ').replace(/-/g, '−')})`, firstOf = v => { const s = sentences(v).find(s => s.shown && s.want); return s.text; };
// Words as places on a map: things are dots, properties are arrows that point to what they look for.
function map(g, w, d) {
  const n = d.keys[0].length, ux = 62, uy = 36, at = (r, i) => [240 + r[0] * ux, n > 1 ? 100 - r[1] * uy : 34 + i * 34], more = r => r.slice(2).some(Boolean) ? ` ${r.slice(2).map(x => x > 0 ? '+' + x : String(x).replace('-', '−')).join(' ')}` : '', used = []; for (let i = -2; i <= 2; i++) { g.line(240 + i * ux, 20, 240 + i * ux, 180, { line: 'sunk', lw: i ? 1.5 : 3 }); if (n > 1) g.line(100, 100 + i * uy, 380, 100 + i * uy, { line: 'sunk', lw: i ? 1.5 : 3 }); }
  // Each name takes the first place next to its point where nothing else stands.
  const label = (x, y, s, fill, ways) => { const w = s.length * 7.6 + 4, spots = ways.map(k => ({ right: [x + 12, y - 9], left: [x - 12 - w, y - 9], up: [x - w / 2, y - 27], down: [x - w / 2, y + 10] })[k]), hits = ([a, b]) => used.filter(([p, q, r, h]) => a < p + r && p < a + w && b < q + h && q < b + 18).length + (a < 4 || a + w > 476 || b < 0 || b > 182 ? 2 : 0), [a, b] = spots.reduce((m, o) => hits(o) < hits(m) ? o : m); used.push([a, b, w, 18]); g.text(a + 2, b + 9, s, { size: 15, align: 'left', fill }); };
  const tips = d.asks.map(at), dots = d.keys.map(at); for (const [x, y] of [...tips, ...dots]) used.push([x - 6, y - 6, 12, 12]); for (const [x, y] of tips) for (let k = 1; k < 9; k++) used.push([240 + (x - 240) * k / 9 - 2, 100 + (y - 100) * k / 9 - 2, 4, 4]);
  d.asks.forEach((r, i) => { const [x, y] = tips[i]; if (n > 1 && (r[0] || r[1])) g.arrow(240, 100, x, y, { line: 'hot', lw: 2.5 }); }); dots.forEach(([x, y]) => g.dot(x, y, 6, 'sig'));
  // Words on the same spot share one label.
  const groups = (rows, names) => Object.values(Object.groupBy(rows.map((r, i) => ({ r, name: names[i] + more(r) })), x => x.r.slice(0, 2).join())), say = (list, what) => list.length < 3 ? list.map(x => x.name).join(', ') : `${list.length} ${what}`;
  for (const l of groups(d.keys, w.things)) label(...at(l[0].r, 0), say(l, 'things'), 'ink', ['right', 'up', 'down', 'left']);
  for (const l of groups(d.asks, w.asks)) label(...at(l[0].r, 0), say(l, 'properties'), 'hot', l[0].r[0] > 0 ? ['right', 'down', 'up', 'left'] : ['left', 'down', 'up', 'right']);
}

export default {
  id: 'itself', unit: 'language', bench: 'table', tall: 200, name: 'What does "it" mean?', time: '30 to 45 minutes', from: 'attention', uses: ['embeddings', 'attention'],
  about: '"The cat stood next to the plant. It was asleep." You know at once who slept. Teach that to a machine that only knows numbers.',
  make: r => { const [things, asks, places, w] = pick(r, ROUNDS), n = w.split(' ').filter(x => +x).length; return { things, asks, places, most: n + pick(r, [3, 4, 5]), seed: Math.floor(r() * 10) }; },
  goal: v => { const w = wordsOf(v); return `Give the words ${[...w.things, ...w.asks].join(', ')} a few numbers each, so that "it" finds the right thing in every sentence.`; },
  story: () => 'Each thing has a row of numbers that says what it offers, its key. Each property has a row that says what it looks for, its query. "It" goes to the thing whose key fits the query best. The test uses more sentences with the same words than you see here.',
  limits: v => [
    { id: 'clear', name: 'Sentences with one answer', want: `at least ${SURE * 100}% go to the right thing`, ok: m => m.clear === m.of, got: m => `${m.clear} of ${m.of}` },
    { id: 'open', name: 'Sentences that stay open', want: 'each of the two gets 40% to 60%', ok: m => m.open === m.ofOpen, got: m => `${m.open} of ${m.ofOpen}` },
    { id: 'places', name: 'Places', want: `at most ${v.places} for each word`, ok: m => m.places <= v.places, got: m => String(m.places) },
    { id: 'count', name: 'Numbers', want: `at most ${v.most} that are not 0`, ok: m => m.count <= v.most, got: m => String(m.count) },
  ],
  facts: ['The score of a thing: multiply key and query place by place, add it up, and divide by the root of the number of places (1.41 for two, 1.73 for three).', 'Two scores become shares with e^score. What counts is the difference: 0 gives 50% and 50%, 1 gives 73%, 1.4 gives 80%, 2 gives 88%.', 'With two places, a difference of 2 before dividing is enough. With three places you need 3.', 'In a real model nobody writes these numbers by hand. They are learned from text, there are hundreds of places for each word, and what a place means is often hard to say.'],
  largest: LARGEST, start: () => ({ keys: [0, 1, 2, 3].map(() => [0, 0]), asks: [0, 1, 2, 3].map(() => [0, 0]) }), words: wordsOf, sentences, controls: () => [],
  scene: (g, v, d) => map(g, wordsOf(v), d),
  draw(g, t) { g.clear(); const w = [['The', 58], ['cat', 100], ['stood', 152], ['next', 206], ['to', 244], ['the', 280], ['plant.', 332], ['It', 384], ['slept.', 432]], k = 0.5 + 0.5 * Math.sin(t * 1.3), arc = (a, b, lw, line) => g.path(Array.from({ length: 21 }, (_, i) => { const p = i / 20; return [a + (b - a) * p, 118 - Math.sin(Math.PI * p) * Math.abs(b - a) * 0.3]; }), { line, lw }); arc(384, 332, 1.5, 'soft'); arc(384, 100, 3 + 5 * k, 'hot'); w.forEach(([s, x]) => g.text(x, 140, s, { size: 20, bold: s === 'It' || s === 'cat', fill: s === 'It' ? 'hot' : s === 'cat' ? 'sig' : 'ink' })); },
  measure, known, describe: d => `${d.keys[0].length} places, ${[...d.keys, ...d.asks].flat().filter(Boolean).length} numbers`, doubt: ['Does it also work with a fifth thing?', 'Add a word, and count how many numbers you have to change'],
  best: { key: 'count', low: true, of: m => m.count, from: v => v.most + 1, top, say: x => `${x} numbers` },
  predict: { q: 'Before you test it: how many percent does the right thing get in the first sentence that has one answer?', unit: '%', of: m => m.first, how: v => `That is: "${firstOf(v)}" Calculate both scores, divide them by the root of the number of places, and take the difference.` },
  plan: v => { const b = 1 + v.seed % 2, gap = [1, 1.4, 2][v.seed % 3], open = sentences(v).find(s => !s.want), w = wordsOf(v); return [
    { id: 'matter', name: 'What matters?', q: 'What do you have to know before you choose numbers? Choose everything you need.', kind: 'many', items: [['Which things can have which property', 1], ['Which things behave alike', 1], ['In which sentences both are possible', 1], ['How often each word is used', 0], ['How many letters a word has', 0], ['Which word comes first in the alphabet', 0]], why: 'Things that behave alike may get the same numbers. Numbers are only needed where two things have to come apart.' },
    { id: 'score', name: 'A score', q: `A thing has the key **(2, 1)**, and a property looks for **(${b}, 1)**. How large is the score, before you divide?`, kind: 'number', unit: 'points', a: 2 * b + 1, tol: 0.001, nudge: 'Not yet. First place times first place, second times second, then add both.', how: `2 × ${b} + 1 × 1`, why: 'Where both are large and have the same sign, the score grows. A 0 on either side means: this place does not matter here.' },
    { id: 'share', name: 'From scores to shares', q: `Two things have the scores **${gap}** and **0**. How many percent does the first one get?`, kind: 'number', unit: '%', a: Math.exp(gap) / (Math.exp(gap) + 1) * 100, tol: 0.03, nudge: `Not yet. e^${gap} divided by e^${gap} + e^0. And e^0 is 1.`, how: `e^${gap} ÷ (e^${gap} + 1) × 100`, why: gap >= 1.4 ? 'That is enough. For two places it means a difference of about 2 before dividing.' : 'That is not enough yet. You need a difference of 1.4, which is about 2 before dividing by the root of 2.' },
    { id: 'both', name: 'When both are possible', q: `**${open.text}** Both are possible. What do the two things need?`, kind: 'pick', o: [`The same score for "${w.asks[open.q]}"`, `A score of 0 for "${w.asks[open.q]}"`, 'The same numbers in all places'], a: 0, why: 'Only the difference counts, so two equal scores give 50% each, whether they are high or low. And only the places this property looks at have to be equal.' },
    { id: 'one', name: 'Is one place enough?', q: 'With **one** number for each word, no table works. Why?', kind: 'pick', o: ['Then things can only differ in one way: more or less', 'Then the numbers are not exact enough to tell', 'Then the shares do not add up to 100%'], a: 0, why: 'One place puts all things in one line, and each property can only want one of its two ends. As soon as somebody in the middle is wanted, it fails. Every further place is a new direction.' },
  ]; },
  hints: v => { const w = wordsOf(v), d = known(v); return ['Start with one property. Give it a 2 in one place, and give 1 or 2 there to the things that fit, and something smaller to the others. Test, and only then take the next property.', 'A place can serve two properties: one that looks for large numbers there, and another that looks for negative ones. That saves numbers.', `One that works: ${w.things.map((x, i) => `${x} ${list(d.keys[i])}`).join(', ')}. And ${w.asks.map((x, i) => `${x} ${list(d.asks[i])}`).join(', ')}.`]; },
  ways: [
    { id: 'pure', name: 'One place for each property', is: d => d.asks.every(r => r.filter(Boolean).length <= 1), say: 'Every property looks at a single place. That is easy to read, because each place has a meaning of its own.' },
    { id: 'mixed', name: 'Several meanings in one place', is: () => true, say: 'Some properties look at more than one place at once. Real models do the same: they have far more meanings than places. That is one reason why nobody can simply read them.' },
  ],
  because: v => `${top(v)} numbers that are not 0. Things that behave alike share their numbers, and one place serves two properties, one at each end.`,
};
