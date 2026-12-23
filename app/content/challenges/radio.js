// Open challenge of the unit Circuits: from a wave to a steady voltage. One diode or four, capacitors, a resistor in between. Which one is cheapest depends on the numbers.
import { Sim, show } from '../../core/board.js';
import { pick } from '../../core/drills.js';
import { series, n1, euro, costOf as sum, count } from './kit.js';
const CAPS = { 1e-4: 0.08, 2.2e-4: 0.1, 4.7e-4: 0.15, 1e-3: 0.25, 2.2e-3: 0.45, 4.7e-3: 0.8 }, PRICE = { diode: 0.08, capacitor: v => CAPS[v], resistor: 0.02, coil: 1.2, wire: 0 }, costOf = sum(PRICE);
// Each round: the top of the wave in volts, the radio in ohms, the lowest voltage it can take, how much it may swing, the most the transformer can give, the budget, and the cheapest design we know:
// one diode or four, the first capacitor, and behind it a resistor and a second one. All were found by trying them one after the other, from cheap to expensive.
const ROUNDS = [
  [10, 47, 6.7, 0.5, 0.9, 1.1, 4, 1e-3, 2.2, 1e-3], [12, 47, 8.7, 0.8, 1.1, 1.05, 4, 2.2e-3], [12, 68, 8.7, 0.5, 0.8, 1, 4, 1e-3, 3.3, 4.7e-4], [12, 150, 8.7, 0.6, 0.4, 0.8, 4, 2.2e-4, 4.7, 4.7e-4],
  [10, 68, 7, 0.7, 1.6, 0.85, 1, 2.2e-3, 3.3, 2.2e-4], [14, 68, 11, 1.2, 2.4, 1.05, 4, 2.2e-3], [10, 100, 7, 0.6, 1.1, 0.65, 1, 1e-3, 10, 4.7e-4], [12, 100, 9, 0.3, 1.4, 1.05, 1, 1e-3, 4.7, 2.2e-3], [12, 150, 9, 0.6, 1, 0.65, 1, 4.7e-4, 4.7, 1e-3], [14, 150, 11, 0.3, 1.1, 0.8, 1, 1e-3, 10, 1e-3],
  [12, 47, 7.4, 0.6, 1.1, 1, 4, 4.7e-4, 4.7, 1e-3], [10, 68, 5.4, 0.5, 0.6, 0.8, 4, 4.7e-4, 15, 2.2e-4], [14, 68, 9.4, 0.6, 0.9, 0.9, 4, 1e-3, 10, 2.2e-4], [12, 100, 7.4, 0.5, 0.6, 0.8, 4, 4.7e-4, 22, 2.2e-4],
  [10, 47, 5.4, 0.6, 2.3, 0.8, 1, 1e-3, 10, 1e-3], [14, 68, 9.4, 0.3, 2.4, 1, 4, 4.7e-4, 10, 1e-3], [12, 68, 7.4, 0.6, 2, 0.65, 1, 1e-3, 15, 4.7e-4], [14, 100, 9.4, 0.6, 1.7, 0.65, 1, 1e-3, 15, 4.7e-4], [10, 150, 5.4, 0.3, 0.8, 0.6, 1, 4.7e-4, 33, 4.7e-4], [12, 150, 7.4, 0.5, 1, 0.55, 1, 4.7e-4, 22, 4.7e-4],
];
const roundOf = v => ROUNDS.find(r => ['peak', 'load', 'low', 'swing', 'amps'].every((k, i) => r[i] === v[k]));
const level = v => ({
  id: 'open-radio', open: true, cols: 7, rows: 4, ground: [6, 3], prices: PRICE, fixed: [{ t: 'source', at: '1,1,h', v: (k, t) => v.peak * Math.sin(2 * Math.PI * 50 * t), ohm: 1, n: 'Wave' }, { t: 'device', at: '6,1,v', v: v.load, n: 'Radio' }], wires: ['2,1 3,1', '6,1 6,0', '6,2 6,3', '1,3 6,3'],
  tools: { diode: 6, capacitor: 4, resistor: 3, coil: 1, wire: 60 }, values: { capacitor: Object.keys(CAPS).map(Number).sort((a, b) => a - b), resistor: series(1, 680) }, speed: 0.02, scope: { span: 0.06, max: 15, unit: 'V', marks: [[v.low, 'lowest']], traces: [['Radio', 'sig', s => s.V('Radio')]] },
});
// Half a second to fill up, then one whole wave is measured.
function measure(v, parts) {
  const s = new Sim(level(v), parts); s.run(0.6, 5e-4); s.run(0.04, 2e-4); let low = 1e9, high = -1e9, amps = 0; s.run(0.02, 1e-4, () => { const u = s.V('Radio'); low = Math.min(low, u); high = Math.max(high, u); amps = Math.max(amps, Math.abs(s.I('Wave'))); });
  if (high < 0.3 && low > -0.3 && amps < 1) return { trouble: 'No voltage reaches the radio. Is there a way from the transformer to its upper end, and one from its lower end back?' }; return { low, high, swing: high - low, amps, cost: costOf(parts) };
}
const W = at => ({ t: 'wire', at }), D = at => ({ t: 'diode', at, flip: true }), one = [D('1,0,v'), W('3,1,v'), W('3,2,v')], four = [D('1,0,v'), D('3,0,v'), W('1,1,v'), W('3,1,v'), D('1,2,v'), D('3,2,v')];
function known(v) { const [, , , , , , n, a, r, b] = roundOf(v), out = [...(n === 1 ? one : four), W('1,0,h'), W('2,0,h'), W('3,0,h'), { t: 'capacitor', at: '4,0,v', v: a }, W('4,1,v'), W('4,2,v'), r ? { t: 'resistor', at: '4,0,h', v: r } : W('4,0,h'), W('5,0,h')]; if (b) out.push({ t: 'capacitor', at: '5,0,v', v: b }, W('5,1,v'), W('5,2,v')); return out; }
const F = c => show(c, 'F'), V = x => `${Number(x.toFixed(x < 1 ? 2 : 1))} V`, amps = v => (v.peak - 2) / v.load, need = v => amps(v) * 0.008 / v.swing * 1e6;

export default {
  id: 'radio', unit: 'circuits', name: 'Power for an old radio', time: '30 to 60 minutes', from: 'supply', uses: ['supply', 'capacitor', 'diodes'],
  about: 'A radio from the flea market only hums, because its power supply is broken. The transformer still works. Design the rest, as cheap as you can.',
  make: r => { const [peak, load, low, swing, most, budget] = pick(r, ROUNDS); return { peak, load, low, swing, amps: most, budget }; },
  goal: v => `The transformer gives a wave of 50 Hz that goes up to ${v.peak} volts and down to −${v.peak}. The radio needs a steady voltage of at least ${v.low} volts, for as little money as possible.`,
  story: v => `The radio counts as a resistor of ${v.load} Ω. When its voltage swings too much, you hear a hum.`,
  limits: v => [
    { id: 'low', name: 'Enough voltage', want: `never below ${v.low} V`, ok: m => m.low >= v.low, got: m => m.high < 1 && m.low < -1 ? 'plus and minus are swapped' : `down to ${V(m.low).replace('-', '−')}` },
    { id: 'swing', name: 'No hum', want: `the voltage swings by at most ${v.swing} V`, ok: m => m.swing <= v.swing, got: m => V(m.swing) },
    { id: 'amps', name: 'The transformer', want: `gives at most ${v.amps} A at any moment`, ok: m => m.amps <= v.amps, got: m => `${Number(m.amps.toFixed(2))} A` },
    { id: 'cost', name: 'Parts', want: `at most ${euro(v.budget)}, and the cheaper the better`, ok: m => m.cost <= v.budget + 1e-9, got: m => euro(m.cost) },
  ],
  facts: ['A diode takes about 0.7 V from whatever passes it.', 'Between two hills the capacitor feeds the radio alone. It loses current × time ÷ capacitance.', 'A capacitor is only filled near the top of a hill, in a short strong gulp. The transformer has to give all of it in that moment.', 'A small resistor between two capacitors smooths the rest, but it also takes some volts.'],
  level, measure, costOf, euro, known,
  draw(g, t) {
    g.clear(); const y = 104; g.path(Array.from({ length: 76 }, (_, i) => [26 + i * 2, y + 34 * Math.sin(i / 6 - t * 4)]), { line: 'hot', lw: 3 }); g.box(180, 66, 68, 76, { fill: 'code', line: 'ink', r: 10 }); g.text(214, y + 1, '?', { size: 34, bold: true }); g.line(249, y, 300, y, { line: 'sig', lw: 3 });
    g.box(300, 58, 150, 92, { fill: 'sunk', line: 'ink', r: 12 }); g.line(420, 58, 440, 24, { line: 'soft', lw: 3 }); g.dot(344, 104, 30, 'code', 1, 'soft'); for (const r of [9, 17, 24]) g.path(Array.from({ length: 33 }, (_, i) => { const a = i / 16 * Math.PI, q = r + 1.3 * Math.sin(t * 14); return [344 + q * Math.cos(a), 104 + q * Math.sin(a)]; }), { line: 'soft', lw: 1.5 });
    g.box(388, 76, 48, 16, { fill: 'code', line: 'soft', r: 4 }); const k = 392 + 40 * (0.5 + 0.4 * Math.sin(t * 0.5)); g.line(k, 78, k, 90, { line: 'hot', lw: 2.5 }); for (const x of [400, 424]) g.dot(x, 122, 9, 'panel', 1, 'ink');
  },
  best: { key: 'cost', low: true, of: m => m.cost, from: v => v.budget, top: v => costOf(known(v)), say: x => `${euro(x)} for all parts` },
  predict: { q: 'Before you test it: by how many volts will the voltage of the radio still swing?', unit: 'V', of: m => m.swing, how: v => `The capacitor feeds the radio alone between two hills: about 17 ms with one diode, 8 ms with four. It loses current × time ÷ capacitance, and the radio takes about ${Math.round(amps(v) * 1000)} mA. A resistor and a second capacitor make it smaller.` },
  plan: v => [
    { id: 'matter', name: 'What matters?', q: 'What do you have to know before you can start? Choose everything you need.', kind: 'many', items: [['How much current the radio takes', 1], ['How high the wave goes', 1], ['How many waves come each second', 1], ['How old the radio is', 0], ['How heavy the transformer is', 0], ['Which station is playing', 0]], why: 'The current says how fast a capacitor runs empty, the number of waves how long it has to last, and the height how many volts you can lose on the way.' },
    { id: 'current', name: 'The radio', q: `The radio counts as **${v.load} Ω** and will get about **${v.peak - 2} V**. How many milliamps does it take?`, kind: 'number', unit: 'mA', a: amps(v) * 1000, tol: 0.05, nudge: 'Not yet. Voltage ÷ resistance gives amps, and one amp is 1,000 mA.', how: `${v.peak - 2} V ÷ ${v.load} Ω × 1,000`, why: 'Your capacitor has to deliver this current alone whenever the wave is too low.' },
    { id: 'store', name: 'The capacitor', q: `With four diodes the capacitor has to last about **8 ms**. How many microfarads does it take, so that the voltage only falls by **${v.swing} V** at **${Math.round(amps(v) * 1000)} mA**?`, kind: 'number', unit: 'µF', a: need(v), tol: 0.08, nudge: 'Not yet. Current × time ÷ voltage gives farads. A microfarad (µF) is a millionth of one, and 1,000 µF are 1 mF.', how: `${Math.round(amps(v) * 1000)} mA × 8 ms ÷ ${v.swing} V`, why: 'With one diode the gap is twice as long, so it would have to be twice as large. That is the first choice you have.' },
    { id: 'hard', name: 'Why not the largest?', q: 'What speaks against simply taking the largest capacitor there is?', kind: 'pick', o: ['It is expensive and drinks in stronger gulps', 'It lets the voltage rise higher than the wave', 'It makes the radio take more and more current'], a: 0, why: 'The less its voltage falls, the shorter the moment in which it is filled again. So the same charge has to flow in less time. And it costs more than all the diodes together.' },
    { id: 'simple', name: 'What can you leave out?', q: 'What may you ignore in your first rough calculation?', kind: 'pick', o: ['What the wires take away', 'What the diodes take away', 'How long a gap lasts'], a: 0, why: 'The wires take thousandths of a volt. A diode takes 0.7 V, and with four of them the current always passes two, one after the other.' },
  ],
  hints: v => { const [, , , , , , n, a, r, b] = roundOf(v); return ['Follow one wave: up, down, below zero, and up again. With one diode the half below zero is lost. With four diodes it becomes a second hill, but the current passes two of them each time.', `A resistor of a few ohms and a second capacitor behind the first one take out most of the hum, for a few cents. But the resistor also takes volts: at ${Math.round(amps(v) * 1000)} mA, 10 Ω take ${n1(amps(v) * 10)} V.`, `One way that works: ${n === 1 ? 'one diode up to the upper line, and the other end of the transformer to the lower line' : 'four diodes, so that both ends of the transformer reach the upper line and both can be reached from the lower one'}. Then a capacitor of ${F(a)} between the lines${r ? `, ${r} Ω in the upper line and a second capacitor of ${F(b)}` : ''}.`]; },
  ways: [
    { id: 'four', name: 'Four diodes and a capacitor', is: p => count(p, 'diode') === 4 && count(p, 'capacitor') >= 1 && !count(p, 'resistor') && !count(p, 'coil'), say: 'Both halves of the wave count, so the capacitor only has to last half as long, and each gulp is smaller. It costs two diode drops.' },
    { id: 'four-stage', name: 'Four diodes and a second stage', is: p => count(p, 'diode') === 4 && count(p, 'capacitor') >= 2 && count(p, 'resistor') >= 1, say: 'The resistor between the capacitors takes out most of the hum for two cents. You pay with some volts.' },
    { id: 'one', name: 'One diode and a capacitor', is: p => count(p, 'diode') === 1 && count(p, 'capacitor') >= 1 && !count(p, 'resistor') && !count(p, 'coil'), say: 'Only one diode drop, but half of the wave is lost. So the capacitor has to last twice as long, and every gulp is twice as large.' },
    { id: 'one-stage', name: 'One diode and a second stage', is: p => count(p, 'diode') === 1 && count(p, 'capacitor') >= 2 && count(p, 'resistor') >= 1, say: 'The fewest diodes, and a cheap resistor instead of one huge capacitor. It works as long as the transformer can give strong gulps.' },
    { id: 'coil', name: 'With a coil', is: p => count(p, 'coil') === 1 && count(p, 'capacitor') >= 1, say: 'A coil smooths the current without taking many volts. For 50 Hz it has to be large, and that makes it expensive.' },
  ],
  because: v => { const [, , , , , , n, , r] = roundOf(v); return `${n === 1 ? `The transformer can give ${v.amps} A at once, so one diode is enough and saves three.` : `One diode would make the transformer give all the charge in half as many gulps, each twice as large, or need a far larger capacitor. So here four diodes are worth their price.`} ${r ? `The radio can live with ${v.low} V. So there are volts left for a resistor, and with it two small capacitors smooth better than one large.` : 'The radio needs almost all the volts there are. So nothing is left for a resistor, and one large capacitor has to do the work.'}`; },
};
