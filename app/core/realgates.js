// What the five games of the unit "Gates in depth" calculate: signals through many stations, gates from transistors, delay, small circuits, and bits that repair themselves. No interface here.
// The drawings are in sims/realgates.js. test/realgates.test.js calculates everything in a second way.

// ---------- Clean signals ----------
// The voltage curve of a gate that turns the signal around. V: supply, g: how steep it is in the middle, mid: where the middle lies, as a part of the supply.
export const curve = (v, V = 1, g = 4, mid = 0.5) => V / (1 + Math.exp(4 * g * (v / V - mid)));
// A station that sends on what it gets. Steepness 1 only makes the signal as loud as before.
export const station = (v, g) => g <= 1 ? 0.5 + (v - 0.5) * g : 1 - curve(v, 1, g);
// Noise that looks random and is the same every time.
export const shake = (i, k) => { const x = Math.sin(i * 91.7 + k * 37.3 + 5.1) * 9631.17; return (x - Math.floor(x)) * 2 - 1; };
// Sends bits through n stations. Every wire in between adds noise. Returns the voltage after each station, for each bit.
export const relay = (bits, n, g, noise) => bits.map((b, i) => { let v = b; const way = [v]; for (let k = 0; k < n; k++) { v = station(v + shake(i, k) * noise, g); way.push(v); } return way; });
export const arrived = (bits, ways) => ways.filter((w, i) => Math.abs(w.at(-1) - bits[i]) < 0.3).length;
// The four limits of a gate. low and high are the limits of the input, the output follows from the curve. Noise may be as large as the smaller of the two margins.
export function margins(low, high, V = 1, g = 4, mid = 0.5) { const top = curve(low, V, g, mid), bottom = curve(high, V, g, mid); return { low, high, top, bottom, L: low - bottom, H: top - high, all: Math.min(low - bottom, top - high) }; }
// The best limits for a curve, found by trying them all in steps of a hundredth of the supply.
export function bestMargins(V = 1, g = 4, mid = 0.5) { let best = null; for (let a = 1; a < 99; a++) for (let b = a + 1; b < 100; b++) { const m = margins(a / 100 * V, b / 100 * V, V, g, mid); if (!best || m.all > best.all + 1e-12) best = m; } return best; }
// What disturbs a wire: a part that is always there, and a part that grows with the supply, because it comes from the neighbours.
export const noiseAt = V => 0.1 + 0.1 * V;
export const COPY_LEVELS = [
  { name: 'Thirty stations', kind: 'chain', goal: 'A message goes through 30 stations, and every wire adds noise. How steep does the curve of a station have to be, so that all 8 bits arrive?', bits: [1, 0, 1, 1, 0, 0, 1, 0], n: 30, noise: 0.22, start: 1, win: 'A steep middle pushes every value back to its end, at every station. So 30 stations are no worse than one.' },
  { name: 'Set the limits', kind: 'limits', goal: 'This is the curve of a gate that turns 0 into 1. Choose up to where an input counts as 0, and from where as 1. Both margins have to be 0.25 volts or more.', g: 4, mid: 0.42, need: 0.25, start: [0.1, 0.9], win: 'The best limits lie where the curve bends: just before it gets steep, and just after.' },
  { name: 'Less voltage', kind: 'volts', goal: 'Every switch costs energy, and half the voltage costs only a quarter. How low can you go before noise breaks a bit?', g: 4, start: 1, win: '0.6 volts: only 36% of the energy, and the margin is still just as large as the noise. Chips of today work close to this limit.' },
];
// The lowest supply that still works, in steps of 0.05 volts.
export const lowest = g => { for (let k = 4; k <= 20; k++) { const V = k / 20; if (bestMargins(V, g).all >= noiseAt(V)) return V; } return null; };

// ---------- Two nets ----------
// One net has four places in two columns, and a bridge between the columns at half height: s = [upper left, upper right, lower left, lower right].
// A place is empty (null), a piece of wire ('wire') or a transistor with a letter.
export const conducts = (net, on) => { const e = net.s.map(x => x === 'wire' || !!x && on(x)); return e[0] && e[2] || e[1] && e[3] || !!net.bridge && (e[0] && e[3] || e[1] && e[2]); };
// The upper net leads to the supply and has transistors that conduct at 0. The lower one leads to minus, and conducts at 1.
export function output(lab, ins) { const up = !!conducts(lab.up, x => !ins[x]), down = !!conducts(lab.down, x => !!ins[x]); return { up, down, out: up && down ? 'short' : up ? 1 : down ? 0 : 'open' }; }
export const rowsOf = letters => Array.from({ length: 2 ** letters.length }, (_, n) => Object.fromEntries(letters.map((x, i) => [x, n >> (letters.length - 1 - i) & 1])));
export const checkNets = (l, lab) => rowsOf(l.ins).map(ins => { const o = output(lab, ins), want = l.f(ins) ? 1 : 0; return { ins, want, ...o, ok: o.out === want }; });
export const parts = lab => [...lab.up.s, ...lab.down.s].filter(x => x && x !== 'wire').length;
const net = (a, b, c, d, bridge = false) => ({ s: [a, b, c, d], bridge });
export const emptyNet = () => net(null, null, null, null);
export const NET_LEVELS = [
  { name: 'The missing half', goal: 'The lower net of a NAND is finished: two in a row. Build the upper one, so that the output is 1 whenever the lower net does not conduct.', ins: ['A', 'B'], f: x => !(x.A && x.B), given: net('A', null, 'B', null), best: 4, sol: { up: net('A', 'B', 'wire', 'wire'), down: net('A', null, 'B', null) }, win: 'In a row below, side by side above. So exactly one of the two nets conducts, whatever comes in.' },
  { name: 'NOR', goal: 'The output has to be 1 only when A and B are both 0. Now you build both nets.', ins: ['A', 'B'], f: x => !(x.A || x.B), best: 4, sol: { up: net('A', null, 'B', null), down: net('A', 'B', 'wire', 'wire') }, win: 'The same as NAND, turned upside down.' },
  { name: 'A rule in one gate', goal: 'A door stays locked (1), unless there is a key and a code, or the fire alarm goes off. So the output is 0 when A and B are 1, or when C is 1. Six transistors are enough.', ins: ['A', 'B', 'C'], f: x => !(x.A && x.B || x.C), best: 6, sol: { up: net('A', 'B', 'C', null, true), down: net('A', 'C', 'B', 'wire') }, win: 'The whole rule in a single gate with 6 transistors. From finished gates it would be 10.' },
  { name: 'Turned inside out', goal: 'A pump runs (1), unless the tank is full (C) and at least one of the two taps A and B is closed. So the output is 0 when C is 1 and A or B is 1.', ins: ['A', 'B', 'C'], f: x => !((x.A || x.B) && x.C), best: 6, sol: { up: net('A', 'C', 'B', 'wire'), down: net('A', 'B', 'C', null, true) }, win: 'Whatever is in a row in one net is side by side in the other. This works for every rule, however long it is.' },
];

// ---------- The big load ----------
// Time is counted in steps of 5 picoseconds, about what an inverter needs for a load of its own size in a chip with 45 nanometres.
export const STEP = 5;
// An inverter with the input size a drives a load of size b: its own delay, and one step more for each time that the load is larger than itself.
export const stageTime = (a, b) => (1 + b / a) * STEP;
export const chainTime = (sizes, load) => sizes.reduce((t, a, i) => t + stageTime(a, sizes[i + 1] ?? load), 0);
// n inverters, each one larger than the one before by the same factor.
export const evenChain = (n, load) => Array.from({ length: n }, (_, i) => load ** (i / n));
// The moment when each gate is ready. list: { id, of: [gates before it, none means the input], t }. fast: gates that were replaced by a larger one.
export const FASTER = 0.6;
export function arrival(list, fast = []) { const at = {}; for (const g of list) at[g.id] = Math.max(0, ...g.of.map(x => at[x])) + g.t * (fast.includes(g.id) ? FASTER : 1); return at; }
// The gates on the slowest way, from the end to the start.
export function slowWay(list, fast = []) { const at = arrival(list, fast), way = []; let id = Object.keys(at).sort((a, b) => at[b] - at[a])[0]; while (id) { way.push(id); const g = list.find(x => x.id === id); id = [...g.of].sort((a, b) => at[b] - at[a])[0]; } return way; }
// A wire: its delay grows with the square of its length. n repeaters cut it into n + 1 pieces.
export const wireTime = (mm, n, per = 20, own = 20) => (n + 1) * per * (mm / (n + 1)) ** 2 + n * own;
export const LOAD_LEVELS = [
  { name: 'One in between', kind: 'size', goal: 'A tiny inverter has to drive a load 64 times as large as itself. Alone it takes 325 ps. Put a second one in between. How large should it be?', load: 64, sizes: [2, 4, 8, 16, 32], best: 8, win: 'Both now see a load 8 times as large as themselves: 90 ps instead of 325. The time is shortest when every stage has the same work.' },
  { name: 'How many?', kind: 'count', goal: 'This load is 256 times as large. Every inverter is larger than the one before by the same factor. How many are the fastest?', load: 256, most: 7, best: 4, win: 'Four, each 4 times as large as the last. Engineers know this rule by heart: about 4 per stage.' },
  { name: 'The slowest way', kind: 'path', goal: 'The answer has to be there after 80 ps. You may replace two gates by larger ones that need only 60% of the time. Which two?', limit: 80, may: 2, best: ['C', 'D'], list: [{ id: 'A', of: [], t: 30, x: 0, y: 0 }, { id: 'B', of: [], t: 30, x: 0, y: 1 }, { id: 'C', of: [], t: 60, x: 0, y: 2 }, { id: 'D', of: ['A', 'B'], t: 50, x: 1, y: 0.5 }, { id: 'E', of: ['B', 'C'], t: 30, x: 1, y: 1.5 }, { id: 'F', of: ['D', 'E'], t: 10, x: 2, y: 1 }], win: 'Only gates on the slowest way help. And after every change you have to look again, because another way can be the slowest now.' },
  { name: 'A long wire', kind: 'wire', goal: 'A wire of 8 mm takes 1,280 ps, because its delay grows with the square of the length. Repeaters cut it into pieces, but each needs 20 ps itself. How many are best?', mm: 8, most: 14, best: 7, win: '8 pieces of 1 mm take 20 ps each, and 7 repeaters 20 ps each: 300 ps. The best place is where wires and repeaters cost about the same.' },
];

// ---------- The smallest circuit ----------
// The cells of a map with 3 or 4 inputs. Rows and columns count 00, 01, 11, 10, so that neighbours differ in one input only.
export const GRAY = [0, 1, 3, 2], LETTERS = ['A', 'B', 'C', 'D'];
export const cellsOf = n => (n === 3 ? [0, 1] : GRAY).map(r => GRAY.map(c => r * 4 + c));
// The smallest group that holds all these cells: inputs that are the same in all of them stay, the others drop out.
export function group(cells, n) { const all = 2 ** n - 1; let keep = all; for (const c of cells) keep &= ~(c ^ cells[0]) & all; const value = cells[0] & keep; return { keep, value, cells: Array.from({ length: 2 ** n }, (_, i) => i).filter(i => (i & keep) === value) }; }
export const lettersOf = (g, n) => LETTERS.slice(0, n).filter((_, i) => g.keep >> (n - 1 - i) & 1).length;
// A group in letters. A dash behind a letter means "not".
export const term = (g, n) => LETTERS.slice(0, n).map((x, i) => g.keep >> (n - 1 - i) & 1 ? x + (g.value >> (n - 1 - i) & 1 ? '' : '′') : '').join('') || '1';
export const formula = (list, n) => list.map(g => term(g, n)).join(' + ') || '0';
// The groups with the fewest letters that hold all ones and no zero. free: cells that may be either.
export function smallest(ones, free, n) {
  const all = []; for (let keep = 0; keep < 2 ** n; keep++) for (let v = 0; v < 2 ** n; v++) if ((v & keep) === v) { const cells = Array.from({ length: 2 ** n }, (_, i) => i).filter(i => (i & keep) === v); if (cells.every(c => ones.includes(c) || free.includes(c)) && cells.some(c => ones.includes(c))) all.push({ keep, value: v, cells }); }
  all.sort((a, b) => b.cells.length - a.cells.length); let best = null, cost = Infinity; const go = (left, list, sum) => { if (sum >= cost) return; if (!left.length) { best = list; cost = sum; return; } for (const g of all) if (g.cells.includes(left[0])) go(left.filter(c => !g.cells.includes(c)), [...list, g], sum + lettersOf(g, n)); }; go(ones, [], 0); return best || [];
}
export const covered = (list, ones) => ones.filter(c => list.some(g => g.cells.includes(c)));
// Neighbouring ones that no group holds together. There the output can flicker for a moment.
export const gaps = (list, ones, n) => ones.flatMap(a => Array.from({ length: n }, (_, i) => a ^ 1 << i).filter(b => b > a && ones.includes(b) && !list.some(g => g.cells.includes(a) && g.cells.includes(b))).map(b => [a, b]));
export const MAP_LEVELS = [
  { name: 'Two of three', n: 3, goal: 'The output is 1 when at least two of A, B and C are 1. Cover all ones with groups, as large as possible.', ones: [3, 5, 6, 7], free: [], best: 6, sol: [[3, 7], [5, 7], [6, 7]], win: 'Three pairs that share one cell. Six letters instead of twelve.' },
  { name: 'Corners', n: 4, goal: 'Eight ones, with two groups. The map has no edges: what leaves it on the right comes back on the left, and the same at the top.', ones: [0, 2, 5, 7, 8, 10, 13, 15], free: [], best: 4, sol: [[0, 10], [5, 15]], win: 'The four corners are neighbours. The result says: B and D are the same.' },
  { name: 'Months with 31 days', n: 4, goal: 'The number of a month comes in as four bits. The output is 1 when it has 31 days. The numbers 0, 13, 14 and 15 never come, so a group may use them.', ones: [1, 3, 5, 7, 8, 10, 12], free: [0, 13, 14, 15], best: 4, sol: [[1, 7], [8, 14]], win: 'Whether a month has 31 days depends on its first and its last bit alone: they have to be different.' },
  { name: 'No flicker', n: 3, goal: 'These two groups cover every one. But when A and B are 1 and C changes, both groups are off for a moment, and the output flickers. Add the group that prevents it.', ones: [2, 5, 6, 7], free: [], start: [[5, 7], [2, 6]], gap: true, best: 6, sol: [[6, 7]], win: 'The third group is not needed for the table. It holds the output while the other two change over.' },
];

// ---------- Flipped bits ----------
export const odd = list => list.reduce((a, b) => a ^ b, 0);
// Bits 1 to 15. Every bit whose number is a power of two is a check: 1, 2, 4 and 8. The check k looks at all places whose number contains k.
export const CHECKS = [1, 2, 4, 8];
export const failing = bits => CHECKS.filter(k => k <= bits.length).filter(k => odd(bits.filter((_, i) => (i + 1) & k)));
// Fills the checks of a message, so that every group has an even number of ones. places: 7 or 15.
export function pack(data, places = 7) { const out = Array(places).fill(0); let j = 0; for (let p = 1; p <= places; p++) if (!CHECKS.includes(p)) out[p - 1] = data[j++]; for (const k of CHECKS) if (k <= places) out[k - 1] = odd(out.filter((_, i) => (i + 1) & k && i + 1 !== k)); return out; }
export const unpack = bits => bits.filter((_, i) => !CHECKS.includes(i + 1));
export const flip = (bits, ...at) => bits.map((b, i) => at.includes(i + 1) ? 1 - b : b);
// With one more bit over everything, a receiver can tell one mistake from two. all: is the number of ones over the whole message odd?
export function verdict(bits, extra) { const at = failing(bits).reduce((a, b) => a + b, 0), all = odd([...bits, extra]); return all ? 'repair' : at ? 'again' : 'fine'; }
// The three circles: each holds four of the seven places.
export const CIRCLES = [1, 2, 4].map(k => ({ k, of: [1, 2, 3, 4, 5, 6, 7].filter(p => p & k) }));
// A table of data with one check bit for each row and each column.
export const table = data => { const rows = data.map(r => [...r, odd(r)]); return [...rows, rows[0].map((_, c) => odd(rows.map(r => r[c])))]; };
const word = text => [...text].map(Number);
export const FLIP_LEVELS = [
  { name: 'Rows and columns', kind: 'table', goal: 'Every row and every column was sent with an even number of ones. On the way one bit flipped. Which one? Tap it.', rounds: [{ data: ['1011', '0110', '1100', '0001'], at: [1, 2] }, { data: ['0101', '1110', '0010', '1001'], at: [3, 0] }, { data: ['1111', '0100', '1010', '0110'], at: [2, 4] }], win: 'One odd row and one odd column cross in exactly one place. It can also be a check bit itself.' },
  { name: 'Three circles', kind: 'send', goal: 'Now you are the sender. The four inner bits are your message. Set the three outer ones so that every circle holds an even number of ones.', data: ['1011', '0110'], win: 'Three extra bits, and each looks at another part of the message.' },
  { name: 'Find it', kind: 'find', goal: 'You are the receiver. In every circle there should be an even number of ones. Which bit has flipped? Tap it.', rounds: [{ data: '1101', at: 7 }, { data: '0011', at: 6 }, { data: '1000', at: 2 }], win: 'Every bit lies in a different mix of circles. So the odd circles point at exactly one.' },
  { name: 'It gives you the number', kind: 'number', goal: '15 places, and 4 of them are checks: 1, 2, 4 and 8. Each check looks at the places whose number contains it. Add up the checks that fail, and tap this place.', rounds: [{ data: '10110010110', at: 11 }, { data: '01101100011', at: 6 }, { data: '11100101010', at: 13 }], win: 'The checks spell out the number of the broken place, in binary. That is the idea of Richard Hamming.' },
  { name: 'Two at once', kind: 'two', goal: 'Two bits can flip as well, and then the repair would break a third. One more bit counts all ones together. What do you do with each message?', rounds: [{ data: '1010', at: [5] }, { data: '0111', at: [3, 6] }, { data: '1100', at: [] }, { data: '0001', at: [1, 2] }], win: 'Repair one, notice two. The memory in servers works like this, with 8 extra bits for every 64.' },
];
for (const l of FLIP_LEVELS) { if (l.kind === 'table') for (const r of l.rounds) r.sent = table(r.data.map(word)); if (l.kind === 'find') for (const r of l.rounds) r.sent = pack(word(r.data)); if (l.kind === 'number') for (const r of l.rounds) r.sent = pack(word(r.data), 15); if (l.kind === 'two') for (const r of l.rounds) { r.sent = pack(word(r.data)); r.extra = odd(r.sent); } if (l.kind === 'send') l.sent = l.data.map(d => pack(word(d))); }
