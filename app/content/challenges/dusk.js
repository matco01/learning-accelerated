// Open challenge of the unit Circuits: the lamp of the workshop once more, but better. Transistor or comparator, one LED or more, any resistors.
import { Sim } from '../../core/board.js';
import { pick, int } from '../../core/drills.js';
import workshop from '../workshops/circuits.js';
import { series, n1, euro, costOf as sum, count } from './kit.js';
const OHMS = series(100, 1e6);
const CAPACITY = 500, ma = x => `${x < 0.05 ? 'under 0.1' : n1(x)} mA`;
const PRICE = { ldr: 0.6, led: 0.15, resistor: 0.02, nmos: 0.2, comp: 0.4, ref: 0.5, wire: 0 }, costOf = sum(PRICE);
const level = () => ({
  id: 'open-dusk', open: true, cols: 7, rows: 5, own: 10, fixed: [{ t: 'battery', at: '0,2,v', v: k => k.volt, n: 'Battery' }], wires: ['0,2 0,0 6,0', '0,3 0,4 6,4'], colors: { led: 'white' }, values: { resistor: OHMS }, prices: PRICE,
  tools: { ldr: 1, led: 4, resistor: 8, nmos: 2, comp: 1, ref: 1, wire: 60 }, speed: 1, fine: 10,
  knobs: [{ id: 'lux', label: 'Light outside', values: [1, 2, 3, 5, 7, 10, 15, 20, 30, 50, 100, 500], start: 1, unit: 'lux', live: true }, { id: 'volt', label: 'Battery', values: [9, 7], start: 9, say: v => v === 9 ? 'fresh, 9 V' : 'old, 7 V', live: true }],
});
// How much light the LEDs give together. The unit is what one LED gives at 1 mA, so two LEDs in a row at 5 mA give 10.
const light = s => s.light * 1000, sim = (parts, lux, volt = 9) => new Sim(level(), parts, { lux, volt }).settle(), night = (parts, volt) => { const s = sim(parts, 1, volt); let lo = 1e9; s.run(0.3, 0.002); s.run(0.1, 0.002, () => { lo = Math.min(lo, light(s)); }); return [s, lo]; };
// One evening and one morning in fast motion. Counts how often the lamp goes on or off.
function evening(parts) { const s = sim(parts, 200); let on = light(s) > 1, flips = 0; const T = 5, dt = 0.0025; s.run(2 * T, dt, () => { const u = Math.abs(s.t / T - 1); s.k.lux = 200 ** u; const now = light(s), next = on ? now > 0.5 : now > 1; if (next !== on) { on = next; flips++; } }); return flips; }
function measure(v, parts) {
  const has = t => parts.some(p => p.t === t); if (!has('led')) return { trouble: 'There is no LED on the board yet.' };
  const [s, bright] = night(parts), [old, dim] = night(parts, 7), noon = sim(parts, 500), day = sim(parts, 100), trouble = [s, old, noon, day].map(x => x.trouble()).find(Boolean); if (trouble) return { trouble };
  const on = s.drain * 1000, idle = noon.drain * 1000; return { bright, dim, day: Math.max(light(day), light(noon)), flips: evening(parts), on, idle, nights: Math.min(9999, CAPACITY / Math.max(1e-6, v.hours * on + (24 - v.hours) * idle)), cost: costOf(parts) };
}
// The best values we found for each brightness, by trying all of them: the resistor of the sensor, and those of the lamp.
const BEST = { 8: [47000, [680, 100]], 9: [47000, [470, 220]], 10: [47000, [470, 150]], 11: [47000, [330, 220]], 12: [47000, [330, 150]] };
function known(v) {
  // The sensor and its resistor stand on the left. The lamp hangs from plus through two resistors and two LEDs to the transistor.
  const [R, [a, b]] = BEST[v.need]; return [{ t: 'resistor', at: '1,0,v', v: R }, { t: 'wire', at: '1,1,v' }, { t: 'wire', at: '1,2,v' }, { t: 'ldr', at: '1,3,v' }, { t: 'wire', at: '1,3,h' }, { t: 'wire', at: '2,3,h' }, { t: 'resistor', at: '3,0,v', v: a }, { t: 'resistor', at: '3,1,h', v: b }, { t: 'led', at: '4,1,v' }, { t: 'led', at: '4,2,v' }, { t: 'nmos', at: '4,3,v', up: true }];
}
const memo = new Map(), top = v => { const k = `${v.hours}/${v.need}`; if (!memo.has(k)) memo.set(k, measure(v, known(v)).nights); return memo.get(k); };

export default {
  id: 'dusk', unit: 'circuits', name: 'A lamp that lasts', time: '30 to 60 minutes', from: 'amplifier', uses: ['electricity', 'diodes', 'branches', 'amplifier'],
  about: 'Your lamp for dusk worked, but it ate a battery in a few nights. Now you design it again, and nobody tells you how.',
  make: r => { const hours = int(r, 5, 9), need = int(r, 8, 12), v = { hours, need, budget: pick(r, [1.2, 1.5, 2]) }; return { ...v, nights: Math.floor(top(v) * 0.78) }; },
  goal: v => `A garden lamp for ${v.hours} hours each night. It switches itself on in the dark and off by day, and one 9-volt battery lasts at least ${v.nights} nights.`,
  story: v => `The first version of such a lamp has one LED at 20 mA and lasts ${n1(CAPACITY / (20 * v.hours))} nights.`,
  limits: v => [
    { id: 'light', name: 'Light in the dark', want: `at 1 lux as much as one LED at ${v.need} mA`, ok: m => m.bright >= v.need, got: m => n1(m.bright) },
    { id: 'day', name: 'By day', want: 'off from 100 lux, and no flicker at dusk', ok: m => m.day < 0.1 && m.flips <= 2 && m.bright > 1, got: m => m.day >= 0.1 ? `still on: ${n1(m.day)}` : m.flips > 2 ? `it changes ${m.flips} times between evening and morning` : m.bright <= 1 ? 'it never comes on' : 'off, without flicker' },
    { id: 'old', name: 'With an old battery', want: `at 7 V still a third of it: ${n1(v.need / 3)}`, ok: m => m.dim >= v.need / 3, got: m => n1(m.dim) },
    { id: 'cost', name: 'Parts', want: `at most ${euro(v.budget)}`, ok: m => m.cost <= v.budget + 1e-9, got: m => euro(m.cost) },
    { id: 'nights', name: 'One battery', want: `at least ${v.nights} nights`, ok: m => m.nights >= v.nights, got: m => m.nights > 999 ? 'for years, because it is dark' : `${n1(m.nights)} nights: ${ma(m.on)} when it shines, ${ma(m.idle)} by day` },
  ],
  facts: ['The battery holds 500 mAh. One LED takes about 3 V, a little less when little current flows.', 'Light is counted like this: one LED at 1 mA gives 1. So one LED at 10 mA gives 10, and two LEDs at 5 mA each give 10 too.', 'The sensor has about 70 kΩ at 1 lux, 14 kΩ at 10 lux and 1 kΩ by day. The lamp also shines on it a little.', 'The transistor switches on when its gate is about 2 V above its lower end.'],
  level, measure, costOf, euro, known, draw: (g, t) => workshop.draw(g, {}, t, () => true),
  best: { key: 'nights', of: m => m.nights, from: v => v.nights, top, say: x => `${n1(x)} nights` },
  predict: { q: 'Before you test it: how many nights will your battery last?', unit: 'nights', of: m => m.nights, how: v => `Your battery holds 500 mAh. One night takes the milliamps of your lamp × ${v.hours} hours, and a little by day.` },
  plan: v => [
    { id: 'matter', name: 'What matters?', q: 'What do you have to know before you can start? Choose everything you need.', kind: 'many', items: [['How much the battery holds', 1], ['How many volts an LED takes', 1], ['How the sensor changes with light', 1], ['How heavy the battery is', 0], ['Which colour the housing has', 0], ['How fast electrons move', 0]], why: 'Three things decide here: what the battery can give, what the lamp takes, and what the sensor tells you. Everything else can wait.' },
    { id: 'hard', name: 'What is hardest?', q: 'What do you look at first?', kind: 'pick', o: ['Enough light from very little current', 'How the battery is connected', 'Where the sensor sits on the board'], a: 0, why: 'Start with what may fail. If the light needs too much current, everything else is wasted work.' },
    { id: 'budget', name: 'The budget', q: `**500 mAh** have to last **${v.nights} nights** of **${v.hours} hours**. How many milliamps may flow while the lamp shines, if nothing flows by day?`, kind: 'number', unit: 'mA', a: CAPACITY / (v.nights * v.hours), tol: 0.05, nudge: 'Not yet. How many hours does it shine in total?', how: `500 ÷ (${v.nights} × ${v.hours})`, why: `So less than ${n1(CAPACITY / (v.nights * v.hours))} mA. This is your most important number, because the sensor needs a share of it too.` },
    { id: 'gap', name: 'Is that enough?', q: `The lamp has to give **${v.need}**. One LED gives 1 for each milliamp, and you have about **${n1(CAPACITY / (v.nights * v.hours))} mA**. What follows from that?`, kind: 'pick', o: ['Each milliamp has to make more light', 'The lamp has to stay darker than asked', 'It cannot be done with this battery'], a: 0, why: 'With one LED it does not work out. So look at where the energy goes: 9 volts come in, and the LED takes 3 of them. What happens to the other 6?' },
    { id: 'simple', name: 'What can you leave out?', q: 'What may you ignore in your first rough calculation?', kind: 'pick', o: ['What the sensor draws', 'The volts that the LEDs take', 'How many hours it shines'], a: 0, why: 'The sensor takes far less than the lamp, so it comes in at the end. The other two decide everything.' },
  ],
  hints: v => ['Follow the energy. In the first lamp 9 volts came in, the LED took 3 of them, and the resistor turned the other 6 into heat.', `The same milliamps can pass through two LEDs, one after the other, and both shine. Then half of the current is enough. But three of them need almost 9 volts: what happens when the battery is old?`, `One way that works: a resistor from plus to the gate of a transistor, the sensor from the gate to minus. The lamp hangs between plus and the upper end of the transistor: a resistor and two LEDs in a row. Start with 47 kΩ for the sensor. For the lamp: 3 V ÷ ${n1(v.need / 2)} mA.`],
  ways: [
    { id: 'transistor', name: 'Sensor and transistor', is: p => count(p, 'nmos') === 1 && !count(p, 'comp') && count(p, 'resistor') >= 2 && count(p, 'led') <= 3, say: 'Few parts and hardly any current by day. It comes on slowly at dusk instead of switching at once.' },
    { id: 'comparator', name: 'Sensor and comparator', is: p => count(p, 'comp') === 1 && !count(p, 'nmos'), say: 'It switches at once and exactly where you want. It costs more, and it needs a way back to its input so that it does not flicker.' },
  ],
  because: v => `Two LEDs in a row use 6 of the 9 volts for light instead of 3. ${BEST[v.need][1].join(' Ω + ')} Ω in front of them give just enough light and not more, and 47 kΩ above the sensor is as large as it may be: with more, the lamp would switch itself off with its own light.`,
};
