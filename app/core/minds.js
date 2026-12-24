// The rules of five games about how language models work: a forecast, blame that flows back, clock hands, a small transformer, and a model that learns letters.
// Everything is really calculated. test/minds.test.js checks each part in a second way.
import { rng, softmax } from './ai.js';

// ---------- How wrong was a chance? ----------
// Surprise in bits: how often a chance has to be halved, starting at 100%. 50% is 1 bit, 25% is 2 bits.
export const surprise = p => p <= 0 ? Infinity : p >= 1 ? 0 : -Math.log2(p);
// The average surprise when something happened yes times and did not happen no times, and p was said every time.
export const average = (yes, no, p) => ((yes ? yes * surprise(p) : 0) + (no ? no * surprise(1 - p) : 0)) / (yes + no);
export const CHANCE_LEVELS = [
  { kind: 'days', name: 'A fair forecast', yes: 7, no: 3, start: 100, goal: 'Ten days with the same sky: on seven of them it rained. Say one chance of rain for all ten, so that the average surprise is as small as possible.', win: 'Exactly 70%. This is why a machine that is punished by surprise learns to say honest chances: every other number costs more.' },
  { kind: 'days', name: 'Never say never', yes: 1, no: 19, start: 50, goal: 'Now twenty days, and it rained only once. Which chance is best? Try 0% as well.', win: '5%, not 0%. Whoever says "never" and is wrong once pays without limit.' },
  { kind: 'scores', name: 'Push the scores', of: ['cat', 'dog', 'fox'], scores: [2, 1, 0], right: 2, below: 1, clicks: 3, goal: 'The model sees a picture and gives points. It is a fox. Change the points until the surprise is below 1 bit. Three clicks are enough.', win: 'More than half for the fox. Points become shares, and shares become a surprise.' },
  { kind: 'scores', name: 'Follow the push', of: ['cat', 'dog', 'fox'], scores: [4, 1, 0], right: 1, below: 0.5, clicks: 4, goal: 'This time it was very sure of the cat, but it is a dog. Bring the surprise below 0.5 bits with four clicks. The arrows say how strongly each score wants to move.', win: 'The arrow is nothing but share minus truth. All large language models learn from exactly this number.' },
];
// How strongly learning pushes each score: what it should have been (1 or 0) minus its share.
export const pushes = (scores, right) => softmax(scores).map((p, i) => (i === right ? 1 : 0) - p);

// ---------- Blame that flows back ----------
// A net is a list of parts in the order of calculating. in and w (a weight) have a value v. mul, add and bend take the results of others (of).
export const forward = net => { const val = {}; for (const n of net) val[n.id] = n.op === 'mul' ? n.of.reduce((a, k) => a * val[k], 1) : n.op === 'add' ? n.of.reduce((a, k) => a + val[k], 0) : n.op === 'bend' ? Math.max(0, val[n.of[0]]) : n.v; return val; };
// The slope of the loss for each part, from back to front. The loss is the squared miss of the last part.
export function backward(net, want) {
  const val = forward(net), g = Object.fromEntries(net.map(n => [n.id, 0])), last = net.at(-1).id; g[last] = 2 * (val[last] - want);
  for (const n of [...net].reverse()) for (const k of n.of || []) g[k] += g[n.id] * (n.op === 'mul' ? n.of.filter(x => x !== k).reduce((a, x) => a * val[x], 1) : n.op === 'bend' ? (val[k] > 0 ? 1 : 0) : 1);
  return { val, g, loss: (val[last] - want) ** 2 };
}
export const step = (net, want, rate) => { const { g } = backward(net, want); return net.map(n => n.op === 'w' ? { ...n, v: n.v - rate * g[n.id] } : n); };
// x and y: where it is drawn. ask: the parts in the order in which they are asked, with three typical mistakes.
export const BLAME_LEVELS = [
  { name: 'One after the other', want: 10, rate: 0.002, goal: 'Two weights in a row. The result is 12, and 10 would be right. Follow the blame back, from right to left.', win: 'At each multiplication, the blame is multiplied by the other number. Large inputs carry large blame.',
    net: [{ id: 'x', op: 'in', v: 2, x: 0, y: 0 }, { id: 'a', op: 'w', v: 3, x: 0, y: 1 }, { id: 'u', op: 'mul', of: ['x', 'a'], x: 1, y: 0 }, { id: 'b', op: 'w', v: 2, x: 1, y: 1 }, { id: 'out', op: 'mul', of: ['u', 'b'], x: 2, y: 0 }],
    ask: [['out', [2, 12, 24]], ['b', [8, 10, 4]], ['u', [24, 6, 4]], ['a', [24, 10, 8]]] },
  { name: 'Plus passes it on', want: 4, rate: 0.05, goal: 'Now something is added. What does a plus do with the blame?', win: 'A plus passes the same blame on to everybody. That is why a bias is so easy to correct.',
    net: [{ id: 'x', op: 'in', v: 3, x: 0, y: 0 }, { id: 'w', op: 'w', v: 2, x: 0, y: 1 }, { id: 'u', op: 'mul', of: ['x', 'w'], x: 1, y: 0 }, { id: 'c', op: 'w', v: 1, x: 1, y: 1 }, { id: 'out', op: 'add', of: ['u', 'c'], x: 2, y: 0 }],
    ask: [['out', [3, 7, 9]], ['c', [1, 36, 7]], ['u', [1, 12, 7]], ['w', [12, 6, 36]]] },
  { name: 'The silent neuron', want: 3, rate: 0.02, goal: 'Two neurons with a bend: below zero they stay silent. Whom can the blame reach?', win: 'Nothing flows back through a silent neuron. It learns nothing from this example, and if it is silent for all of them, it is dead.',
    net: [{ id: 'x', op: 'in', v: 2, x: 0, y: 1 }, { id: 'a', op: 'w', v: 3, x: 0, y: 0 }, { id: 'b', op: 'w', v: -1, x: 0, y: 2 }, { id: 'p', op: 'mul', of: ['x', 'a'], x: 1, y: 0 }, { id: 'q', op: 'mul', of: ['x', 'b'], x: 1, y: 2 }, { id: 'P', op: 'bend', of: ['p'], x: 2, y: 0 }, { id: 'Q', op: 'bend', of: ['q'], x: 2, y: 2 }, { id: 'out', op: 'add', of: ['P', 'Q'], x: 3, y: 1 }],
    ask: [['out', [3, 9, 1]], ['p', [36, 0, 3]], ['a', [18, 6, 0]], ['b', [12, -12, 6]]] },
  { name: 'Two ways back', want: 5, rate: 0.005, goal: 'The weight w is used twice. So blame reaches it on two ways.', win: 'Blame from two ways is added. In a language model, one weight is used by every word of the text, so its blame is a sum over all of them.',
    net: [{ id: 'x', op: 'in', v: 1, x: 0, y: 0 }, { id: 'w', op: 'w', v: 2, x: 0, y: 1 }, { id: 'z', op: 'in', v: 3, x: 0, y: 2 }, { id: 'p', op: 'mul', of: ['x', 'w'], x: 1, y: 0 }, { id: 'q', op: 'mul', of: ['w', 'z'], x: 1, y: 2 }, { id: 'out', op: 'add', of: ['p', 'q'], x: 2, y: 1 }],
    ask: [['out', [3, 9, 8]], ['q', [36, 18, 3]], ['p', [12, 2, 3]], ['w', [18, 6, 4]]] },
];

// ---------- Hands that say where a word stands ----------
// A hand turns once in `turn` places. The model reads only four directions, because it cannot tell very small differences apart.
export const direction = (place, turn) => Math.floor(4 * place / turn + 1e-9) % 4;
export const reading = (place, turns) => turns.map(t => direction(place, t)).join('');
// Pairs of places that look the same.
export function twins(places, turns) { const seen = new Map(), out = []; for (let i = 0; i < places; i++) { const k = reading(i, turns); if (seen.has(k)) out.push([seen.get(k), i]); else seen.set(k, i); } return out; }
export const TURNS = [4, 8, 16, 32, 64];
// How well two words fit when their arrows are turned by their places: only the distance counts.
export const fits = (a, b, turn = 12) => Math.cos(2 * Math.PI * (a - b) / turn);
// What "bites" takes in from the other two words. Without places it is only a mix. With them, each word carries the mark of where it stood.
export const taken = (words, places) => words.map((w, i) => places ? `${w} at ${i + 1}` : w).filter(w => !w.startsWith('bites')).sort();
export const PLACE_LEVELS = [
  { kind: 'order', name: 'Who bites whom?', goal: 'The model looks at "bites" and takes in the other words. Swap dog and man, once without places and once with them. When does it notice?', win: 'Without places, a sentence is only a bag of words. The place has to be written into the numbers.' },
  { kind: 'hands', name: 'Clock hands', places: 16, most: 3, best: 2, goal: 'Every place gets a pattern of hands. Choose how fast they turn, so that all 16 places look different. Two hands are enough.', win: 'A quick hand for the neighbours, a slow one for the region. Like the minutes and hours of a clock.' },
  { kind: 'hands', name: 'A longer text', places: 64, most: 4, best: 3, goal: 'Now 64 places. How many hands do you need at least?', win: 'Four times as many places need only one hand more. So a few dozen hands are enough for very long texts.' },
  { kind: 'apart', name: 'Only the distance', a: 3, b: 5, from: 20, goal: 'Two words stand at the places 3 and 5. Now find two places behind 20 that fit each other exactly as well.', win: 'If both arrows are turned, only the distance between them counts. So what the model learns about neighbours holds everywhere in the text.' },
];

// ---------- A small transformer, wired by hand ----------
// Each word carries four notes: which word it is, where it stands, which word stood before it, and its guess for the next one.
const NOTES = ['word', 'place', 'before', 'guess'];
// The last entry says what it is about: a question about places never fits a label with a word.
export const ASKS = { back: ['the place before mine', x => shift(x.place), 'place'], word: ['my own word', x => x.word, 'word'], before: ['the word that stood before me', x => x.before, 'word'] };
export const SHOWS = { place: ['its place', x => x.place, 'place'], word: ['its word', x => x.word, 'word'], before: ['the word that stood before it', x => x.before, 'word'] };
const shift = v => v.map((_, i) => v[i + 1] ?? 0), zero = n => Array(n).fill(0);
// Every text begins with a start mark that offers nothing. A question that fits nowhere goes there, as in real models. So the shares of the words can add up to less than 1.
// d: { layers: [{ ask, show, write }], places, keep: is the old kept, cover: are later words covered }. Returns the notes, the shares of each layer, and the guess at every place.
export function transformer(text, d) {
  const vocab = [...new Set(text)].sort(), n = text.length, hot = (i, m) => zero(m).map((_, k) => k === i ? 1 : 0);
  let xs = text.map((w, i) => ({ word: hot(vocab.indexOf(w), vocab.length), place: d.places === false ? zero(n) : hot(i, n), before: zero(vocab.length), guess: zero(vocab.length) })); const shares = [];
  for (const L of d.layers) {
    const table = xs.map((x, i) => { const q = ASKS[L.ask][1](x), s = xs.map((y, j) => { const k = SHOWS[L.show][1](y); return d.cover !== false && j > i ? -Infinity : ASKS[L.ask][2] === SHOWS[L.show][2] ? 12 * q.reduce((a, v, m) => a + v * k[m], 0) : 0; }); return softmax([...s, 6]).slice(0, -1); }); shares.push(table);
    const got = table.map(p => zero(vocab.length).map((_, m) => p.reduce((a, s, j) => a + s * xs[j].word[m], 0)));
    xs = xs.map((x, i) => ({ ...Object.fromEntries(NOTES.map(k => [k, d.keep === false ? x[k].map(() => 0) : x[k]])), [L.write]: got[i].map((v, m) => v + (d.keep === false ? 0 : x[L.write][m])) }));
  }
  return { vocab, xs, shares, next: xs.map(x => { const p = softmax(x.guess.map(v => 8 * v)), i = p.indexOf(Math.max(...p)); return { word: vocab[i], share: p[i], sure: p[i] > 0.5, all: p }; }) };
}
// The share of places at which it guesses the word that really comes next.
export const hits = (text, d) => { const { next } = transformer(text, d); return text.slice(1).filter((w, i) => next[i].sure && next[i].word === w).length / (text.length - 1); };
export const PATTERNS = [['red', '7', 'blue', '4', 'red'], ['Eva', 'tea', 'Jan', 'milk', 'Ida', 'soup', 'Jan'], ['A', 'B', 'C', 'A', 'B'], ['sun', 'hot', 'ice', 'cold', 'sun']], ANSWERS = ['7', 'milk', 'C', 'hot'];
export const NOISE = ['k', '3', 'm', '9', 'p', '6', 'r'];
export const solved = d => PATTERNS.map((t, i) => { const g = transformer(t, d).next.at(-1); return g.sure && g.word === ANSWERS[i]; });
export const knowsBefore = (text, d) => { const { vocab, xs } = transformer(text, d); return xs.map((x, i) => i === 0 || x.before.every((v, m) => (v > 0.6) === (vocab[m] === text[i - 1]))); };
const WIRED = [{ ask: 'back', show: 'place', write: 'before' }, { ask: 'word', show: 'before', write: 'guess' }];
export const STACK_LEVELS = [
  { kind: 'one', name: 'Who stood before me?', text: ['Eva', 'drinks', 'hot', 'tea'], goal: 'Every word should find out which word stood before it. What does it have to ask for, and what do the others have to show?', win: 'Question and label fit when they speak about the same thing: here about places. Real models really have such parts.' },
  { kind: 'two', name: 'Go on with the pattern', goal: 'red 7, blue 4, red ... A human says 7. The first layer already knows what stood before each word. Wire the second layer so that the machine can do it.', win: 'Neither layer can do it alone. The second one uses what the first one wrote down. This is what depth is good for.' },
  { kind: 'fault', name: 'It forgets itself', start: { layers: WIRED, keep: false, cover: true, places: true }, fix: 'keep', goal: 'Both layers are wired correctly, and still nothing works. One part is missing. Look at what each word still knows after layer 1.', win: 'Each layer only adds to what is there. Without this shortcut, the word forgets what it was, and the next layer has nothing to ask with.' },
  { kind: 'fault', name: 'Too good to be true', start: { layers: WIRED, keep: true, cover: false, places: true }, fix: 'cover', noise: true, goal: 'In training, this machine is right every time, even with pure noise that nobody can predict. Something is wrong. Repair it.', win: 'It had simply looked at the next word. With the later words covered, the score is honest: noise cannot be predicted, patterns still can.' },
];
export { WIRED };

// ---------- A model that learns to write, letter by letter ----------
// It looks at the last n letters. Each letter has a place on a map (e numbers), one hidden layer, then a share for each possible next letter.
export const ALPHABET = ' abcdefghijklmnopqrstuvwxyz.';
export const clean = s => s.toLowerCase().replace(/[^a-z. ]+/g, ' ').replace(/ +/g, ' ').trim();
export const toIds = s => Uint8Array.from(s, c => ALPHABET.indexOf(c));
const normal = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
export class Letters {
  constructor({ n = 4, e = 8, hidden = 40, seed = 1 } = {}) {
    const V = ALPHABET.length, r = rng(seed); this.n = n; this.e = e; this.H = hidden; this.V = V; this.r = r; this.t = 0;
    this.at = { map: 0, a: V * e, b: V * e + n * e * hidden, c: V * e + n * e * hidden + hidden, d: V * e + n * e * hidden + hidden + hidden * V }; this.size = this.at.d + V;
    this.p = Float64Array.from({ length: this.size }, (_, i) => i < this.at.a ? normal(r) * 0.3 : i < this.at.b ? normal(r) / Math.sqrt(n * e) : i >= this.at.c && i < this.at.d ? normal(r) * 0.1 / Math.sqrt(hidden) : 0);
    this.g = new Float64Array(this.size); this.m = new Float64Array(this.size); this.v = new Float64Array(this.size); this.h = new Float64Array(hidden); this.o = new Float64Array(V); this.back = new Float64Array(hidden);
  }
  // Shares for the letter that comes after ids[i - 1].
  forward(ids, i) {
    const { n, e, H, V, p, at, h, o } = this;
    for (let j = 0; j < H; j++) { let z = p[at.b + j]; for (let k = 0; k < n; k++) { const c = ids[i - n + k] * e, w = at.a + (j * n + k) * e; for (let q = 0; q < e; q++) z += p[w + q] * p[c + q]; } h[j] = Math.tanh(z); }
    let top = -Infinity; for (let y = 0; y < V; y++) { let z = p[at.d + y]; const w = at.c + y * H; for (let j = 0; j < H; j++) z += p[w + j] * h[j]; o[y] = z; if (z > top) top = z; }
    let sum = 0; for (let y = 0; y < V; y++) sum += o[y] = Math.exp(o[y] - top); for (let y = 0; y < V; y++) o[y] /= sum; return o;
  }
  // One step with a random handful of places in the text. Returns the average surprise in bits.
  train(ids, rate, batch = 24) {
    const { n, e, H, V, p, g, m, v, at, h, o, back } = this; g.fill(0); let loss = 0;
    for (let b = 0; b < batch; b++) {
      const i = n + Math.floor(this.r() * (ids.length - n)), y0 = ids[i]; this.forward(ids, i); loss -= Math.log2(Math.max(1e-12, o[y0])); back.fill(0);
      for (let y = 0; y < V; y++) { const d = o[y] - (y === y0 ? 1 : 0), w = at.c + y * H; g[at.d + y] += d; for (let j = 0; j < H; j++) { g[w + j] += d * h[j]; back[j] += d * p[w + j]; } }
      for (let j = 0; j < H; j++) { const d = back[j] * (1 - h[j] * h[j]); g[at.b + j] += d; for (let k = 0; k < n; k++) { const c = ids[i - n + k] * e, w = at.a + (j * n + k) * e; for (let q = 0; q < e; q++) { g[w + q] += d * p[c + q]; g[c + q] += d * p[w + q]; } } }
    }
    this.t++; const f = Math.sqrt(1 - 0.999 ** this.t) / (1 - 0.9 ** this.t);
    for (let i = 0; i < this.size; i++) { const d = g[i] / batch; m[i] = 0.9 * m[i] + 0.1 * d; v[i] = 0.999 * v[i] + 0.001 * d * d; p[i] -= rate * f * m[i] / (Math.sqrt(v[i]) + 1e-8); }
    return loss / batch;
  }
  // The average surprise on a text, measured at up to `most` places that are spread evenly.
  test(ids, most = 400) { const c = Math.min(most, ids.length - this.n), gap = (ids.length - this.n) / c; let s = 0; for (let k = 0; k < c; k++) { const i = this.n + Math.floor(k * gap); s -= Math.log2(Math.max(1e-12, this.forward(ids, i)[ids[i]])); } return s / c; }
  write(count = 70, seed = 4) { const r = rng(seed), ids = Array(this.n).fill(0); for (let i = 0; i < count; i++) { const o = this.forward(ids, ids.length); let z = r(), y = 0; while (y < this.V - 1 && (z -= o[y]) > 0) y++; ids.push(y); } return ids.slice(this.n).map(i => ALPHABET[i]).join(''); }
}
// What the model reads: the explanations of this app.
export const textsOf = (lessons, bank) => lessons.flatMap(l => { const b = bank[l.id]; return [l.hook, l.answer, l.endNote, ...l.whys.flatMap(w => [w.q, w.a]), ...b.steps.flatMap(x => [...x.l, x.k]), ...b.facts, ...b.lies.flat(), ...b.cases.map(c => c[3]), ...l.study.map(x => x.t)]; });
// The texts are divided into sentences for learning and hidden ones for the test.
export const sentences = texts => [...new Set(texts.flatMap(t => t.replace(/\[\[.*?\]\]|\*\*/g, '').split(/[.?!:\n]+/)).map(s => s.trim()).filter(s => /^[A-Za-z][A-Za-z ,'-]+$/.test(s) && s.split(' ').length >= 4).map(clean))];
export function split(sentences, letters = Infinity) { const all = [...new Set(sentences.map(clean))], hidden = all.filter((_, i) => i % 6 === 2), seen = all.filter((_, i) => i % 6 !== 2), take = seen.join('. ').slice(0, letters) + '. '; return { train: toIds(take), test: toIds(hidden.join('. ') + '. '), letters: take.length }; }
export const LETTER_LEVELS = [
  { kind: 'rate', name: 'The first words', steps: 600, batch: 24, hidden: 40, e: 8, n: 3, rates: [0.0001, 0.01, 1], best: 0.01, below: 3.4, goal: 'The model has only random numbers. Choose the size of its steps, and train it until its surprise at hidden sentences is below 3.4 bits for each letter.', win: 'From nearly 5 bits down to about 3. It knows no rule and no word. It only turned its numbers so that the next letter surprises it less.' },
  { kind: 'look', name: 'Look further back', steps: 2000, batch: 32, hidden: 80, e: 10, rate: 0.006, looks: [1, 2, 4], best: 4, below: 2.97, goal: 'With the same number of steps: how many letters does it have to see to get below 2.97 bits?', win: 'The more it sees, the better it can guess. A transformer can look back at thousands of words, and chooses which of them matter.' },
  { kind: 'stop', name: 'By heart', steps: 2400, batch: 24, hidden: 100, e: 8, n: 4, rate: 0.003, letters: 2500, within: 0.1, goal: 'This time it has very little to read. Watch both curves and press Stop when the model is at its best. Which curve do you have to trust?', win: 'After that, it only got better at the sentences it had already seen. The hidden ones tell you when to stop.' },
];
