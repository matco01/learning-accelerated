// Open challenge of the unit Language: a machine that invents names, letter by letter. It works like a language model, only with letters and a table instead of a network. The machine is in core/naming.js.
import { pick } from '../../core/drills.js';
import { LISTS, learn, invent, wordsOf } from '../../core/naming.js';
import { memo, thousands } from './kit.js';
// The list, rows of the table and letters for each name that are allowed, how many percent have to sound right and to be new, and the best machine we know: second list, letters it looks back, temperature, letters to choose from, shortest, longest. All found by going through every design.
const ROUNDS = [
  ['rivers', 30, 25, 40, 95, 'minerals|1|0.6|30|5|7'], ['rivers', 260, 10, 75, 90, 'stars|2|0.6|30|3|11'], ['rivers', 260, 16, 80, 90, 'minerals|2|1|30|5|11'], ['rivers', 260, 16, 90, 85, 'none|2|1|30|5|11'], ['rivers', 190, 11, 80, 85, 'none|2|1|30|3|11'], ['rivers', 700, 14, 95, 60, 'none|2|0.3|30|5|11'],
  ['moons', 30, 25, 40, 95, 'minerals|1|0.6|30|5|7'], ['moons', 260, 10, 75, 90, 'rivers|2|1|30|3|11'], ['moons', 260, 16, 80, 90, 'stars|2|0.6|30|5|9'], ['moons', 260, 16, 90, 85, 'minerals|2|0.6|30|5|11'], ['moons', 160, 11, 80, 85, 'none|2|1|30|3|11'], ['moons', 700, 14, 95, 60, 'stars|2|0.3|30|5|11'],
  ['minerals', 30, 25, 40, 95, 'rivers|1|0.6|30|5|7'], ['minerals', 260, 10, 75, 90, 'moons|2|1|30|3|11'], ['minerals', 260, 16, 80, 90, 'rivers|2|1|30|5|11'], ['minerals', 260, 16, 90, 85, 'moons|2|0.6|30|5|11'], ['minerals', 200, 11, 80, 85, 'none|2|0.6|30|4|11'], ['minerals', 700, 14, 95, 60, 'none|2|1|30|3|11'],
  ['stars', 30, 25, 40, 95, 'minerals|1|0.6|30|5|11'], ['stars', 260, 10, 75, 90, 'rivers|2|0.6|30|3|11'], ['stars', 260, 16, 80, 90, 'moons|2|0.6|30|5|9'], ['stars', 260, 16, 90, 85, 'none|2|0.6|30|5|11'], ['stars', 200, 11, 80, 85, 'none|2|0.6|30|3|11'], ['stars', 700, 14, 95, 60, 'moons|2|0.3|30|5|11'],
];
const WHAT = { stars: ['stars', 'A game needs hundreds of stars with names that nobody has used yet.'], rivers: ['rivers', 'Somebody writes a novel and draws the map of a country that does not exist.'], minerals: ['minerals', 'A game about mining needs new stones.'], moons: ['moons', 'A film shows a planet with a hundred moons.'] };
const N = 300, row = v => ROUNDS.find(r => r[0] === v.list && r[1] === v.rows && r[2] === v.letters && r[3] === v.sound), known = v => { const [mix, n, temp, keep, min, max] = row(v)[5].split('|'); return { list: v.list, mix, n: +n, temp: +temp, keep: +keep, min: +min, max: +max }; }, percent = x => `${Math.round(x)}%`;
const measure = memo((v, d) => {
  const x = invent({ ...d, list: v.list }, N); if (x.out.length < N) return { trouble: `Only ${x.out.length} names out of thousands of tries have the right length. Allow more lengths, or let it dare more.` };
  const k = { good: 0, copy: 0, odd: 0, again: 0 }; x.out.forEach(o => k[o[1]]++); const p = n => n / N * 100; return { good: p(k.good), sound: 100 - p(k.odd), fresh: 100 - p(k.copy), again: p(k.again), rows: x.rows, letters: x.letters, out: x.out };
}), top = memo(v => measure(v, known(v)).good);
const tableOf = memo((list, mix, n) => [...learn(wordsOf({ list, mix }), n)]), samples = memo((list, d) => invent({ ...d, list }, 7, 11).out), big = w => w[0].toUpperCase() + w.slice(1);

export default {
  id: 'names', unit: 'language', bench: 'kit', name: 'Names that do not exist', time: '20 to 40 minutes', from: 'generation', uses: ['generation', 'patterns', 'sentences'],
  about: 'Build a machine that has read a list of names and invents new ones. It works like a large language model, only so small that you can watch it think.',
  make: r => { const [list, rows, letters, sound, fresh] = pick(r, ROUNDS), v = { list, rows, letters, sound, fresh }; return { ...v, usable: Math.floor(top(v) * 0.8) }; },
  goal: v => `Build a machine that invents names for ${WHAT[v.list][0]}. As many as possible should be usable: new, easy to say, and no two the same.`,
  story: v => `${WHAT[v.list][1]} Your machine has read ${LISTS[v.list].split(' ').length} real ones. The test lets it invent ${N}.`,
  limits: v => [
    { id: 'usable', name: 'Usable', want: `at least ${v.usable}% of all names`, ok: m => m.good >= v.usable, got: m => `${percent(m.good)}, ${percent(m.again)} came twice` },
    { id: 'sound', name: 'Sounds right', want: `at least ${v.sound}%`, ok: m => m.sound >= v.sound, got: m => percent(m.sound) },
    { id: 'fresh', name: 'New', want: `at least ${v.fresh}% are not in the list`, ok: m => m.fresh >= v.fresh, got: m => percent(m.fresh) },
    { id: 'rows', name: 'Memory', want: `a table with at most ${v.rows} rows`, ok: m => m.rows <= v.rows, got: m => `${thousands(m.rows)} rows` },
    { id: 'letters', name: 'Work', want: `at most ${v.letters} letters for each name, with those thrown away`, ok: m => m.letters <= v.letters, got: m => m.letters.toFixed(1) },
  ],
  facts: ['The machine has a table. For the last few letters it says how often each letter came next in the list. Then it draws one, adds it, and looks again.', 'If it looks back 2 letters, there is a row for every pair of letters in the list. With 3 there are far more rows, and most of them know only one single letter that can follow.', 'Names that are too short or too long are thrown away. But the work for them has been done.', 'A name sounds right when at least half of its groups of four letters also stand in a real name. That is only a rough rule, so read some of them aloud.'],
  start: v => ({ list: v.list, mix: 'none', n: 1, temp: 2.5, keep: 30, min: 3, max: 11 }),
  controls: v => [
    { name: 'What it has read', rows: [{ id: 'mix', name: `The list of ${WHAT[v.list][0]}, and`, kind: 'pick', values: ['none', ...Object.keys(LISTS).filter(x => x !== v.list)], say: x => x === 'none' ? 'Nothing else' : 'Also ' + x }] },
    { name: 'What it looks at', rows: [{ id: 'n', name: 'Looks back', values: [1, 2, 3, 4], say: x => `${x} ${x === 1 ? 'letter' : 'letters'}` }] },
    { name: 'How it draws', rows: [{ id: 'temp', name: 'Temperature', about: 'Low: the favourite wins. High: it dares more', values: [0.3, 0.6, 1, 1.6, 2.5] }, { id: 'keep', name: 'Only the most frequent', values: [1, 2, 4, 30], say: x => x === 30 ? 'all letters' : `${x} ${x === 1 ? 'letter' : 'letters'}` }] },
    { name: 'What is thrown away', rows: [{ id: 'min', name: 'Shorter than', values: [3, 4, 5], say: x => `${x} letters` }, { id: 'max', name: 'Longer than', values: [7, 9, 11], say: x => `${x} letters` }] },
  ],
  scene(g, v, d, m, t) {
    const list = samples(v.list, d), T = 0.42, per = 13, k = Math.floor(t / T / per) % list.length, step = Math.floor(t / T) % per, w = list[k][0], at = Math.min(step, w.length), full = '^'.repeat(d.n) + w + '$', seen = full.slice(at, at + d.n), next = full[at + d.n], table = new Map(tableOf(v.list, d.mix, d.n)), e = (table.get(seen) || []).slice(0, d.keep), p = e.map(x => x[1] ** (1 / d.temp)), all = p.reduce((a, b) => a + b, 0);
    let x = 24; [...w.slice(0, at + 1)].forEach((c, i) => { const mark = i >= at - d.n && i < at, now = i === at; g.box(x, 22, 24, 34, { fill: now ? 'hot' : mark ? 'sig' : 'code', r: 6 }); g.text(x + 12, 40, i ? c : c.toUpperCase(), { size: 20, bold: true, fill: now || mark ? 'panel' : 'ink' }); x += 27; });
    g.text(24, 78, `After "${seen.replace(/\^/g, '') || 'the start'}" comes`, { size: 15, align: 'left', fill: 'soft' }); e.slice(0, 5).forEach((y, i) => { const yy = 98 + i * 20, share = p[i] / all; g.text(40, yy, y[0] === '$' ? 'end' : y[0], { size: 16, bold: true, align: 'center', fill: y[0] === next ? 'hot' : 'ink' }); g.box(66, yy - 6, Math.max(3, 130 * share), 12, { fill: y[0] === next ? 'hot' : 'sig', r: 4 }); g.text(74 + 130 * share, yy, `${Math.round(share * 100)}%`, { size: 14, align: 'left', fill: 'soft' }); });
    const show = (m ? m.out : list).slice(0, m ? 12 : 7); show.forEach(([word, kind], i) => g.text(m ? 300 + (i % 2) * 96 : 340, (m ? 26 : 30) + Math.floor(i / (m ? 2 : 1)) * (m ? 26 : 24), big(word), { size: m ? 15 : 17, align: 'left', fill: m ? kind === 'good' ? 'good' : 'bad' : 'soft' })); if (m) g.text(300, 184, `${percent(m.good)} usable`, { size: 16, bold: true, align: 'left' });
  },
  draw(g, t) { g.clear(); this.scene(g, { list: 'stars' }, { list: 'stars', mix: 'none', n: 2, temp: 1, keep: 30, min: 4, max: 9 }, null, t); },
  measure, known, describe: d => `looks back ${d.n}, temperature ${d.temp}, ${d.keep === 30 ? 'all letters' : `the ${d.keep} most frequent letters`}, ${d.min} to ${d.max} letters${d.mix === 'none' ? '' : `, has also read ${d.mix}`}`, doubt: ['Would people like these names too?', 'Mix ten invented names with ten real ones and let somebody guess'],
  best: { key: 'good', of: m => m.good, from: v => v.usable - 4, top, say: x => `${percent(x)} usable names` },
  predict: { q: 'Before you test it: how many of 100 names will be usable?', unit: 'names', of: m => m.good, how: () => 'Read the names in the picture. Which of them are real ones, which can nobody say, and which would you take?' },
  plan: v => { const c = v.sound % 3 === 0 ? 3 : 2; return [
    { id: 'matter', name: 'What matters?', q: 'What makes the invented names good or bad? Choose everything that does.', kind: 'many', items: [['How many letters it looks back', 1], ['How boldly it draws', 1], ['What it has read', 1], ['How fast the computer is', 0], ['In which order the list is written', 0], ['Whether it knows what a star is', 0]], why: 'It has no idea what the names mean. All it knows is which letters follow each other in what it has read.' },
    { id: 'draw', name: 'Temperature', q: `After "al", the letter **i** came ${c * c} times and **p** once. The machine draws with **temperature 1**. How many percent get the i?`, kind: 'number', unit: '%', a: c * c / (c * c + 1) * 100, tol: 0.02, nudge: `Not yet. ${c * c} of ${c * c + 1} draws.`, how: `${c * c} ÷ ${c * c + 1} × 100`, why: `At temperature 2 the counts are drawn with their root: ${c} against 1, so only ${Math.round(c / (c + 1) * 100)}%. The rare letter gets a real chance.` },
    { id: 'back', name: 'Looking back far', q: 'You let it look back **4 letters**. What will most of the names be?', kind: 'pick', o: ['Real ones from the list', 'Longer and more unusual ones', 'The best ones, because it knows more'], a: 0, why: 'After four letters there is mostly only one name in the list that goes on like this. So it writes that one down. It has learned by heart instead of understanding the pattern.' },
    { id: 'short', name: 'Looking back only one', q: 'And with **1 letter**?', kind: 'pick', o: ['Hard to say, because it forgets what came before', 'Always the same name, because it has less choice', 'Real ones, because every letter is in the list'], a: 0, why: 'It only makes sure that each pair of letters exists. Two pairs that are fine can still make three letters that nobody can say.' },
    { id: 'more', name: 'More to read', q: 'It should copy less, but still sound right. What helps most?', kind: 'pick', o: ['Give it more names to read', 'Let it look back further', 'Lower the temperature'], a: 0, why: 'With more names, more letters are possible after each pair. So it finds new ways without daring more. It is the same with large models: more text helps more than anything else. The price here is a larger table, and a different sound.' },
  ]; },
  hints: v => { const d = known(v); return ['Change only one thing and read the names. Do they stand in the list? Then it looks back too far, or dares too little. Can nobody say them? Then the other way round.', `${d.n === 1 ? 'Your memory only has room for a single letter to look back. So make up for it with a lower temperature.' : 'Looking back 2 letters is the best middle here.'} And very short names are often real or strange: throw them away, if you may spend the work.`, `One that works: ${tell(d)}.`]; },
  ways: [
    { id: 'mix', name: 'Mixed from two worlds', is: d => d.mix !== 'none', say: 'You let it read a second list. That gives new sounds and fewer copies, and it costs a larger table.' },
    { id: 'pure', name: 'One list, well tuned', is: d => d.n <= 2, say: 'It has only read what it should sound like, and you found the right middle between copying and babbling.' },
    { id: 'heart', name: 'Close to the original', is: () => true, say: 'It looks back far, so its names sound very real. Many of them are, too.' },
  ],
  because: v => { const d = known(v), m = measure(v, d); return `${big(tell(d))}. Some it made: ${m.out.filter(x => x[1] === 'good').slice(0, 8).map(x => big(x[0])).join(', ')}.`; },
};
function tell(d) { return `it looks back ${d.n} ${d.n === 1 ? 'letter' : 'letters'}, temperature ${d.temp}, ${d.keep === 30 ? 'all letters allowed' : `only the ${d.keep} most frequent letters`}, ${d.min} to ${d.max} letters long, and it has read ${d.mix === 'none' ? 'nothing else' : `${d.mix} too`}`; }
