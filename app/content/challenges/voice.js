// Open challenge of the unit Circuits: a filter that keeps the voice, stops a whistle and a steady voltage. Coil and capacitors in any order.
import { Sim, show } from '../../core/board.js';
import { response } from '../../core/circuit.js';
import { pick } from '../../core/drills.js';
import { series, n1, euro, costOf as sum, count } from './kit.js';
const PRICE = { coil: 0.6, capacitor: v => v < 0.95e-6 ? 0.05 : v < 0.95e-5 ? 0.1 : 0.25, resistor: 0.02, wire: 0 }, costOf = sum(PRICE);
const VOICE = [300, 500, 800, 1200, 1600, 2000], INSIDE = 50, OHMS = series(10, 6800), FARADS = series(1e-8, 4.7e-5), HENRYS = series(1e-3, 0.1);
// Each round: what hangs behind the filter in ohms, the whistle in kHz, how many percent of it may be left, the budget, the best design we know, and a simple one that also works.
// A design is a row of parts from the source to the headphones: s in the line, p from the line to minus, then the kind and the value. All were found by a search and checked with the simulator.
const ROUNDS = [
  [470, 9, 6, 0.85, 'pC2.2e-6 sL0.022 pC3.3e-7 sC2.2e-6', 'sL0.033 pC2.2e-7 sC1.5e-6'], [470, 10, 4.5, 0.95, 'pC2.2e-6 sL0.0068 pC1.5e-6 sC3.3e-6', 'sL0.033 pC2.2e-7 sC1.5e-6'], [470, 11, 4, 1.1, 'pC2.2e-6 sL0.01 pC4.7e-7 sR33 pC4.7e-7 sC3.3e-6', 'sL0.033 pC2.2e-7 sC1.5e-6'],
  [470, 12, 3.5, 0.85, 'pC2.2e-6 sL0.022 pC3.3e-7 sC2.2e-6', 'sL0.033 pC2.2e-7 sC1.5e-6'], [470, 13, 3, 0.95, 'pC2.2e-6 sL0.01 pC4.7e-7 sR33 pC4.7e-7 sC3.3e-6', 'sL0.033 pC2.2e-7 sC1.5e-6'], [470, 14, 2.5, 1.1, 'pC2.2e-6 sL0.01 pC4.7e-7 sR33 pC4.7e-7 sC3.3e-6', 'sL0.033 pC2.2e-7 sC1.5e-6'], [470, 15, 2, 0.85, 'pC2.2e-6 sL0.022 pC3.3e-7 sC2.2e-6', 'sL0.033 pC2.2e-7 sC1.5e-6'],
  [1000, 9, 6, 1.1, 'pC2.2e-6 sL0.0068 pC1e-6 sR68 pC4.7e-7 sC2.2e-6', 'sL0.0047 pC1.5e-6 sC1e-6'], [1000, 10, 5, 0.85, 'pC3.3e-6 sL0.033 pC2.2e-7 sC6.8e-6', 'sL0.0047 pC1.5e-6 sC1e-6'], [1000, 11, 4, 0.95, 'pC1.5e-6 sL0.01 pC6.8e-7 sR150 pC3.3e-7 sC2.2e-6', 'sL0.0047 pC1.5e-6 sC1e-6'],
  [1000, 12, 3.5, 1.1, 'pC2.2e-6 sL0.0068 pC1e-6 sR68 pC4.7e-7 sC2.2e-6', 'sL0.0047 pC1.5e-6 sC1e-6'], [1000, 13, 3, 0.85, 'pC3.3e-6 sL0.033 pC2.2e-7 sC6.8e-6', 'sL0.0047 pC1.5e-6 sC1e-6'], [1000, 14, 2.5, 0.95, 'pC1.5e-6 sL0.01 pC6.8e-7 sR150 pC3.3e-7 sC2.2e-6', 'sL0.0047 pC1.5e-6 sC1e-6'], [1000, 15, 2.5, 1.1, 'pC1.5e-6 sL0.01 pC6.8e-7 sR150 pC3.3e-7 sC2.2e-6', 'sL0.0047 pC1.5e-6 sC1e-6'],
  [2200, 9, 6, 0.95, 'pC1.5e-6 sL0.01 pC6.8e-7 sR220 pC3.3e-7 sC6.8e-7', 'sL0.0047 pC1.5e-6 sC3.3e-7'], [2200, 10, 5, 1.1, 'pC1.5e-6 sL0.01 pC6.8e-7 sR220 pC3.3e-7 sC6.8e-7', 'sL0.0047 pC1.5e-6 sC3.3e-7'], [2200, 11, 4, 0.85, 'sR47 pC6.8e-7 sL0.015 pC4.7e-7 sR220 pC2.2e-7 sC6.8e-7', 'sL0.0047 pC1.5e-6 sC3.3e-7'],
  [2200, 12, 3.5, 0.95, 'pC1.5e-6 sL0.01 pC6.8e-7 sR220 pC3.3e-7 sC6.8e-7', 'sL0.0047 pC1.5e-6 sC3.3e-7'], [2200, 13, 3, 1.1, 'pC1e-6 sL0.015 pC4.7e-7 sR470 pC2.2e-7 sC2.2e-6', 'sL0.0047 pC1.5e-6 sC3.3e-7'], [2200, 14, 2.5, 0.85, 'sR47 pC6.8e-7 sL0.015 pC4.7e-7 sR220 pC2.2e-7 sC6.8e-7', 'sL0.0047 pC1.5e-6 sC3.3e-7'], [2200, 15, 2.5, 0.95, 'pC2.2e-6 sL0.01 pC4.7e-7 sR150 pC4.7e-7 sC4.7e-7', 'sL0.0047 pC1.5e-6 sC3.3e-7'],
];
const roundOf = v => ROUNDS.find(r => r[0] === v.load && r[1] === v.khz), KIND = { R: 'resistor', C: 'capacitor', L: 'coil' }, read = s => s.split(' ').map(x => ({ line: x[0] === 's', t: KIND[x[1]], v: Number(x.slice(2)) }));
// Puts a row of parts on the board, from left to right along the upper line. Free places go behind the capacitors, so that their values can be read.
function place(row) { const out = []; let x = 0, spare = 6 - row.filter(p => p.line).length - (row[0].line ? 0 : 1); for (const p of row) if (p.line) out.push({ t: p.t, at: `${x++},0,h`, v: p.v }); else { if (!x) out.push({ t: 'wire', at: `${x++},0,h` }); out.push({ t: p.t, at: `${x},0,v`, v: p.v }, { t: 'wire', at: `${x},1,v` }); if (spare-- > 0) out.push({ t: 'wire', at: `${x++},0,h` }); } while (x < 6) out.push({ t: 'wire', at: `${x++},0,h` }); return out; }
const level = v => ({
  id: 'open-voice', open: true, cols: 7, rows: 3, smooth: true, prices: PRICE, fixed: [{ t: 'source', at: '0,0,v', v: (k, t) => 2 + 0.6 * Math.sin(2 * Math.PI * 300 * t) + 0.5 * Math.sin(2 * Math.PI * 2000 * t) + 0.5 * Math.sin(2 * Math.PI * v.khz * 1000 * t), ohm: INSIDE, n: 'in' }, { t: 'device', at: '6,0,v', v: v.load, n: 'out', quiet: true }], wires: ['0,1 0,2 6,2 6,1'],
  tools: { coil: 1, capacitor: 6, resistor: 4, wire: 60 }, values: { coil: HENRYS, capacitor: FARADS, resistor: OHMS }, speed: 0.0015, fine: 12, scope: { span: 0.005, min: -2, max: 4, unit: 'V', traces: [['In', 'soft', s => s.V('in')], ['Headphones', 'sig', s => s.V('out')]] }, listen: [[300, 2000, v.khz * 1000], { before: 0.01, over: 0.01, dt: 5e-6 }],
});
const FAIL = 'Nothing arrives. There is no way from the source to the headphones yet.';
function measure(v, parts) {
  const L = level(v), sim = k => new Sim(L, k === 1 ? parts : parts.map(p => ['coil', 'capacitor'].includes(p.t) ? { ...p, v: p.v * k } : p)).settle(), of = s => { const o = s.rec('out'), i = s.rec('in').el; return f => response(s.c, i, f, o.a, o.b) * 100; };
  const s = sim(1), arrives = of(s), voice = VOICE.map(arrives); if (Math.max(...voice) < 0.1) return { trouble: FAIL }; const off = [0.9, 1.1].flatMap(k => VOICE.map(of(sim(k))));
  return { low: Math.min(...voice), high: Math.max(...voice), left: arrives(v.khz * 1000), steady: Math.abs(s.V('out')), offLow: Math.min(...off), offHigh: Math.max(...off), cost: costOf(parts) };
}
const known = v => place(read(roundOf(v)[4])), memo = new Map(), top = v => { const k = v.load + '/' + v.khz; if (!memo.has(k)) memo.set(k, measure(v, known(v)).left); return memo.get(k); };
const percent = x => `${x < 0.995 ? Number(x.toFixed(2)) : x < 9.95 ? Number(x.toFixed(1)) : Math.round(x)}%`, span = (a, b) => `${Math.round(a)}% to ${Math.round(b)}%`, one = v => 2700 / (v.khz * 1000) * 100, simple = v => read(roundOf(v)[5]);

export default {
  id: 'voice', unit: 'circuits', name: 'A voice without the whistle', time: '30 to 60 minutes', from: 'filters', uses: ['filters', 'capacitor', 'coils'],
  about: 'A cheap charger whistles into your headphones while somebody talks. Design a filter that keeps the voice and takes the whistle out.',
  make: r => { const [load, khz, most, budget] = pick(r, ROUNDS); return { load, khz, most, budget }; },
  goal: v => `Headphones play a voice, a whistle at ${v.khz},000 Hz and a steady 2 volts. Put a filter in between that lets only the voice through.`,
  story: v => `The voice lies between 300 and 2,000 Hz. The headphones and their amplifier count as ${show(v.load, 'Ω')}.`,
  limits: v => [
    { id: 'voice', name: 'The voice', want: 'from 300 to 2,000 Hz, 80% to 120% arrive', ok: m => m.low >= 80 && m.high <= 120, got: m => span(m.low, m.high) },
    { id: 'whistle', name: 'The whistle', want: `at most ${v.most}% of ${v.khz},000 Hz is left`, ok: m => m.left <= v.most, got: m => percent(m.left) },
    { id: 'steady', name: 'The steady 2 volts', want: 'at most 0.05 V arrive', ok: m => m.steady <= 0.05, got: m => `${Number(m.steady.toFixed(2))} V` },
    { id: 'real', name: 'With real parts', want: 'coil and capacitors 10% off: still 70% to 130% of the voice', ok: m => m.offLow >= 70 && m.offHigh <= 130, got: m => span(m.offLow, m.offHigh) },
    { id: 'cost', name: 'Parts', want: `at most ${euro(v.budget)}`, ok: m => m.cost <= v.budget + 1e-9, got: m => euro(m.cost) },
  ],
  facts: ['The faster a wave, the easier it passes a capacitor: 1 µF is like 80 Ω at 2,000 Hz, and like 13 Ω at 12,000 Hz.', 'With a coil it is the other way round: 10 mH is like 126 Ω at 2,000 Hz, and like 754 Ω at 12,000 Hz.', 'Coil and capacitor swing together at 1 ÷ (2π√(L × C)). Near that frequency a wave can even grow. Far above it, twice the frequency leaves a quarter.', 'The source has 50 Ω inside. They are part of your filter, whether you want it or not.'],
  level, measure, costOf, euro, known,
  draw(g, t) {
    g.clear(); const y = 100, wave = (x, dirty) => 26 * Math.sin(x / 26 - t * 3) + (dirty ? 9 * Math.sin(x / 3.4 - t * 17) : 0), line = (a, b, dirty, o) => g.path(Array.from({ length: Math.round((b - a) / 1.5) }, (_, i) => [a + i * 1.5, y + wave(a + i * 1.5, dirty)]), o);
    line(70, 206, true, { line: 'hot', lw: 3 }); g.box(206, 62, 68, 76, { fill: 'code', line: 'ink', r: 10 }); g.text(240, y + 1, '?', { size: 34, bold: true }); line(275, 372, false, { line: 'sig', lw: 3 });
    g.box(22, 72, 40, 56, { fill: 'sunk', line: 'soft', r: 8 }); for (const k of [-8, 8]) g.line(42 + k, 72, 42 + k, 58, { line: 'soft', lw: 4 }); g.path([[45, 84], [36, 101], [46, 101], [38, 117]], { line: 'hot', lw: 3 });
    const arc = Array.from({ length: 25 }, (_, i) => { const a = Math.PI * (1 + i / 24); return [420 + 34 * Math.cos(a), 100 + 44 * Math.sin(a)]; }); g.path(arc, { line: 'ink', lw: 6 }); for (const x of [386, 454]) g.box(x - 9, 92, 18, 40, { fill: 'sig', line: 'ink', r: 8 });
  },
  best: { key: 'left', low: true, of: m => m.left, from: v => v.most, top, say: x => `${percent(x)} of the whistle is left` },
  predict: { q: 'Before you test it: how many percent of the whistle will be left?', unit: '%', of: m => m.left, how: () => 'A coil and a capacitor that swing together at the frequency f₀ leave about (f₀ ÷ frequency of the whistle)² of it. More stages leave less.' },
  plan: v => [
    { id: 'matter', name: 'What matters?', q: 'What do you have to know before you can start? Choose everything you need.', kind: 'many', items: [['Which tones have to stay', 1], ['How fast the whistle swings', 1], ['What is connected behind the filter', 1], ['How loud the voice is', 0], ['How long the call lasts', 0], ['Which colour the cable has', 0]], why: 'A filter only sees how fast something swings, and what hangs behind it changes how it works. With loud and quiet it does the same.' },
    { id: 'hard', name: 'What is hardest?', q: 'Which limit will give you the most trouble?', kind: 'pick', o: ['Voice and whistle lie close together', 'The steady voltage is far too strong', 'The voice has too many different tones'], a: 0, why: `From 2,000 to ${v.khz},000 Hz the frequency only grows ${n1(v.khz / 2)} times. In that short gap your filter has to fall from 80% to ${v.most}%.` },
    { id: 'one', name: 'One capacitor', q: `A resistor and a capacitor with their border at **2,700 Hz** just keep 80% of 2,000 Hz. Far above the border, about border ÷ frequency is left. How many percent of the whistle at **${v.khz},000 Hz**?`, kind: 'number', unit: '%', a: one(v), tol: 0.06, nudge: 'Not yet. Border ÷ frequency, and then times 100.', how: `2,700 ÷ ${v.khz},000 × 100`, why: `You may keep ${v.most}%. So a single capacitor is not enough, whatever its size.` },
    { id: 'gap', name: 'What now?', q: `One capacitor leaves about **${Math.round(one(v))}%**, and you may keep **${v.most}%**. What do you need?`, kind: 'pick', o: ['A filter that falls more steeply', 'A much larger capacitor in the same place', 'A much smaller resistor in the same place'], a: 0, why: 'A larger capacitor moves the border down, and the voice suffers too. A coil in the line and a capacitor behind it work together: twice the frequency leaves a quarter instead of a half.' },
    { id: 'steady', name: 'The steady 2 volts', q: 'What keeps them away from the headphones?', kind: 'pick', o: ['A capacitor in the line', 'A coil in the line', 'A resistor from the line to minus'], a: 0, why: 'A capacitor only lets changes through, and a steady voltage does not change. But it has to be large enough for the slowest tone, 300 Hz.' },
  ],
  hints: v => { const [L, C, S] = simple(v); return ['A coil in the line stops fast waves, and a capacitor from the line to minus lets them run away. Together they fall twice as steeply as one capacitor alone.', 'Let coil and capacitor swing together near 2,000 Hz. A capacitor in the line, right before the headphones, stops the steady voltage. If you have parts left: another capacitor at the very beginning works together with the 50 Ω in the source.', `One way that works: a coil of ${show(L.v, 'H')} in the line, then a capacitor of ${show(C.v, 'F')} from the line to minus, then a capacitor of ${show(S.v, 'F')} in the line. A better one needs more parts.`]; },
  ways: [
    { id: 'simple', name: 'A coil and a capacitor', is: p => count(p, 'coil') === 1 && count(p, 'capacitor') === 2 && !count(p, 'resistor'), say: 'Two parts that fall twice as steeply as one, and a second capacitor against the steady voltage. Hard to do with less.' },
    { id: 'both', name: 'A capacitor on both sides of the coil', is: p => count(p, 'coil') === 1 && count(p, 'capacitor') >= 3 && !count(p, 'resistor'), say: 'The first capacitor already takes a part of the whistle, together with the 50 Ω inside the source. Engineers call this shape a pi filter.' },
    { id: 'stages', name: 'Several stages', is: p => count(p, 'coil') === 1 && count(p, 'capacitor') >= 3 && count(p, 'resistor') >= 1, say: 'The coil does the rough work, and a resistor with one more capacitor cleans up what is left. Each stage makes the fall steeper.' },
  ],
  because: v => { const row = read(roundOf(v)[4]), r = row.some(p => p.t === 'resistor'); return `The first capacitor works with the ${row[0].t === 'resistor' ? 'resistor in front of it' : '50 Ω inside the source'}, the coil with the second capacitor${r ? ', and a resistor with one more' : ''}. So the whistle is made smaller ${r ? 'three times' : 'twice'}, one after the other. The last capacitor, in the line, holds back the steady 2 volts.`; },
};
