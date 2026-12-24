// Ageing: silicon loses about 0.4% a year (ora.ox.ac.uk/objects/uuid:d1900c08-9833-4e61-ba2d-96b8695791ba). A perovskite tandem in Saudi Arabia kept 80% after one year (spectrum.ieee.org/encapsulated-perovskite-field-trial).
// Open challenge of the unit Matter: a solar cell of one to three layers. The sun is a glowing body of 5778 K with 1000 W for each square metre, and a layer gives about 0.45 V less than its gap.
import { pick } from '../../core/drills.js';
import { memo } from './kit.js';
const kT = 0.4979, ALL = 1000 / (2.7012 * kT), SHADE = 0.03, WIRES = 25, DROP = 0.45;
// How many amperes for each square metre the light above an energy could give, if every particle lifted one electron.
export const above = E => { const x = E / kT; let s = 0; for (let n = 1; n < 12; n++) s += Math.exp(-n * x) * (x * x / n + 2 * x / n / n + 2 / n ** 3); return ALL * s / 2.4041; };
// deep: after how many micrometres most of the light is caught. price in euros and weight in grams for a square metre. old: what it loses in a year.
const MAT = {
  pero: { name: 'Perovskite', gaps: [1.55, 1.6, 1.65, 1.7, 1.75, 1.8], d: [0.2, 0.3, 0.5, 0.8], deep: 0.25, price: d => 12 + 10 * d, g: 4, old: 0.02, col: '#8a5a2b' },
  gaas: { name: 'Gallium arsenide', gaps: [1.42], d: [0.5, 1, 2], deep: 0.6, price: d => 400 + 100 * d, g: 5.3, old: 0.004, col: '#6b5b95' },
  si: { name: 'Silicon', gaps: [1.12], d: [20, 50, 100, 150, 200], deep: 40, price: d => 8 + 0.12 * d, g: 2.33, old: 0.004, col: '#3d6b9e' },
  ge: { name: 'Germanium', gaps: [0.67], d: [2, 5], deep: 1, price: d => 300 + 20 * d, g: 5.3, old: 0.004, col: '#5d6d6a' },
};
const STEP = 0.02, LIGHT = Array.from({ length: 190 }, (_, i) => { const E = 0.5 + i * STEP; return [E + STEP / 2, above(E) - above(E + STEP)]; });
const layersOf = d => [1, 2, 3].filter(i => d['m' + i] !== 'none').map(i => ({ m: d['m' + i], gap: d['m' + i] === 'pero' ? d['g' + i] : MAT[d['m' + i]].gaps[0], t: d['t' + i], i }));
// The light goes through the layers from the top. What one does not catch reaches the next.
function run(layers, row) {
  const left = LIGHT.map(x => x[1]), amps = layers.map(l => { const k = 1 - Math.exp(-l.t / MAT[l.m].deep); let sum = 0; for (let i = 0; i < left.length; i++) if (LIGHT[i][0] > l.gap) { const c = left[i] * k; sum += c; left[i] -= c; } return sum; }), volts = layers.map(l => l.gap - DROP), n = layers.length;
  const watts = a => row ? Math.min(...a) * volts.reduce((x, y) => x + y, 0) : a.reduce((x, y, i) => x + y * volts[i], 0) * (1 - SHADE * (n - 1));
  return { amps, volts, watts: watts(amps), later: watts(amps.map((a, i) => a * (1 - MAT[layers[i].m].old) ** 10)), eur: layers.reduce((a, l) => a + MAT[l.m].price(l.t), 0) + (row ? 0 : WIRES * (n - 1)), grams: layers.reduce((a, l) => a + MAT[l.m].g * l.t, 0) };
}
const CHOICE = Object.entries(MAT).flatMap(([m, x]) => x.gaps.flatMap(gap => x.d.map(t => ({ m, gap, t })))).sort((a, b) => b.gap - a.gap);
// Every cell that makes sense, once: the gaps get smaller from top to bottom.
let designs; const every = () => designs ||= (() => { const out = [], add = l => { out.push([l, true, run(l, true)]); if (l.length > 1) out.push([l, false, run(l, false)]); }; for (const a of CHOICE) { add([a]); for (const b of CHOICE) if (b.gap < a.gap) { add([a, b]); if (b.m !== 'pero' || a.m === 'pero') for (const c of CHOICE) if (c.gap < b.gap && c.m !== 'pero') add([a, b, c]); } } return out; })();
const KIND = {
  roof: ['the roof of a house', 'It stays there for decades, so it has to be cheap and last. The weight hardly matters.', [[28, 600], [36, 600], [45, 600], [60, 450], [80, 600]], 0.92],
  plane: ['a plane that flies on sunlight and never lands', 'Every gram has to be carried through the night. Money matters less.', [[70, 60], [90, 130], [140, 130], [480, 60], [900, 40]], 0.92],
  space: ['a satellite', 'Nobody can repair it up there, and every gram costs a lot to launch. Shade and weather do not exist.', [[450, 60], [520, 250], [900, 30], [850, 140]], 0.94],
  tent: ['a tent that charges a phone', 'It is rolled up and carried, so it has to be thin. It costs little and only has to last a few summers.', [[17, 6], [24, 6], [40, 8], [55, 10]], 0.75],
};
const best = memo((eur, grams, keep) => { let top = null; for (const x of every()) { const m = x[2]; if (m.eur <= eur && m.grams <= grams && m.later >= m.watts * keep && (!top || m.watts > top[2].watts + 1e-9)) top = x; } return top; });
const blank = { m1: 'none', m2: 'none', m3: 'none', g1: 1.65, g2: 1.65, g3: 1.65, t1: 0, t2: 0, t3: 0, row: 'row' };
const known = v => { const [l, row] = best(v.eur, v.grams, v.keep), d = { ...blank, row: row ? 'row' : 'own' }; l.forEach((x, i) => { d['m' + (i + 1)] = x.m; d['g' + (i + 1)] = x.m === 'pero' ? x.gap : 1.65; d['t' + (i + 1)] = x.t; }); return d; };
const measure = (v, d) => { const l = layersOf(d); if (!l.length) return { trouble: 'There is no layer yet, so all light goes to waste.' }; const m = run(l, d.row === 'row' || l.length === 1); return { ...m, w: m.watts, keep: m.later / m.watts, n: l.length }; };
const watts = x => `${Math.round(x)} W`, thick = t => `${t} µm`;
// What eyes would see. Below 1.65 eV nobody sees anything.
const HUES = [[1.65, '#8d99a6'], [2, '#e5484d'], [2.1, '#f08c2e'], [2.2, '#f2d13c'], [2.5, '#4cc38a'], [2.85, '#4c8df0'], [9, '#a06cf0']], hue = E => HUES.find(h => E < h[0])[1];
const RAYS = (() => { const total = above(0.5), at = q => { let a = 0.5, b = 4.2; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (above(m) / total > q) a = m; else b = m; } return a; }; return Array.from({ length: 34 }, (_, i) => ({ E: at((i * 13 % 34 + 0.5) / 34), x: 22 + (i * 21 % 34) / 33 * 226, luck: (i * 0.755) % 1, off: (i * 0.57) % 1 })); })();
function light(g, layers, t, m, right = true) {
  const y0 = 66, hh = layers.length === 3 ? 34 : layers.length === 2 ? 46 : 62, tops = layers.map((_, i) => y0 + i * (hh + 4)); g.text(135, 14, 'sunlight', { size: 15, fill: 'soft' });
  layers.forEach((l, i) => { g.box(14, tops[i], 242, hh, { fill: MAT[l.m].col, r: 5 }); g.text(24, tops[i] + hh / 2, `${MAT[l.m].name}, ${l.gap} eV`, { size: 16, align: 'left', fill: '#ffffff', bold: true }); });
  for (const r of RAYS) { let stop = -1; layers.some((l, i) => { if (r.E > l.gap && (r.luck * 7.3 + i * 0.37) % 1 < 1 - Math.exp(-l.t / MAT[l.m].deep)) { stop = i; return true; } }); const p = (t * 0.45 + r.off) % 1, end = stop < 0 ? 200 : tops[stop] + hh * (0.25 + 0.5 * r.luck), y = 24 + p * 1.25 * (end - 24), done = p > 0.8; if (!done) { g.line(r.x, Math.max(20, y - 13), r.x, y, { line: hue(r.E), lw: 3, a: 0.9 }); } else if (stop >= 0) g.dot(r.x, end - (p - 0.8) * 20, 4.5, 'sig', 1 - (p - 0.8) * 4); }
  if (!layers.length) g.text(280, 110, 'No layer yet', { size: 16, align: 'left', fill: 'soft' }); if (!right) return;
  layers.forEach((l, i) => g.text(268, tops[i] + hh / 2, m ? `${Math.round(m.amps[i])} A at ${m.volts[i].toFixed(2)} V` : '? A', { size: 16, align: 'left', fill: m ? 'ink' : 'soft' })); if (m) g.text(268, 28, `${watts(m.watts)} per m²`, { size: 22, bold: true, align: 'left' });
}

export default {
  id: 'sun', unit: 'matter', bench: 'kit', name: 'More from the sun', time: '30 to 45 minutes', from: 'bands', uses: ['atoms', 'electricity', 'bands', 'silicon', 'diodes'],
  about: 'Ordinary solar cells are close to the best that silicon alone can do. Design one that gets more out of the same light, for a job of your own.',
  make: r => { const kind = pick(r, Object.keys(KIND)), [eur, grams] = pick(r, KIND[kind][2]), keep = KIND[kind][3], top = best(eur, grams, keep)[2].watts, need = Math.floor(top * pick(r, [0.8, 0.86]) / 5) * 5; return { kind, eur, grams, keep, need, amps: pick(r, [360, 370, 380, 390]) }; },
  goal: v => `Design a solar cell for ${KIND[v.kind][0]}. A square metre in full sun should give as many watts as you can get.`,
  story: v => KIND[v.kind][1],
  limits: v => [
    { id: 'watts', name: 'Power', want: `at least ${v.need} W per m²`, ok: m => m.watts >= v.need, got: m => watts(m.watts) },
    { id: 'later', name: 'After ten years', want: `at least ${Math.round(v.keep * 100)}% of the power is left`, ok: m => m.keep >= v.keep - 1e-9, got: m => `${Math.round(m.keep * 100)}%` },
    { id: 'eur', name: 'Price', want: `at most €${v.eur} per m²`, ok: m => m.eur <= v.eur + 1e-9, got: m => `€${m.eur.toFixed(0)}` },
    { id: 'grams', name: 'Weight', want: `at most ${v.grams} g per m²`, ok: m => m.grams <= v.grams + 1e-9, got: m => `${m.grams < 10 ? m.grams.toFixed(1) : Math.round(m.grams)} g` },
  ],
  facts: ['Gaps: germanium 0.67 eV, silicon 1.12, gallium arsenide 1.42. Perovskite can be mixed to any gap from 1.55 to 1.8 eV.', `If every particle of light above the gap gives one electron, a square metre gives ${[0.67, 1.12, 1.42, 1.6, 1.7, 1.8].map(E => `${Math.round(above(E))} A above ${E} eV`).join(', ')}.`, 'A layer gives about 0.45 volts less than its gap. Power is current times voltage.', 'In a row, the voltages add up, but the layer with the smallest current sets the current for all. With wires of its own, every layer gives all it has. Each pair of wires costs €25 and shades 3%.', 'Silicon catches light slowly and needs 100 µm or more. The others need about 1 µm.', 'We assume that perovskite loses 2% a year and the others 0.4%. For perovskite that is a hope: outdoors, some test cells lost 20% in the first year, and research works on that today. Prices are rounded guesses, but in the right order. The sun always brings 1,000 W, also in space, where it would really be 1,360.'],
  start: () => ({ ...blank }),
  tidy: (v, d) => { for (const i of [1, 2, 3]) { const x = MAT[d['m' + i]]; if (!x) d['t' + i] = 0; else if (!x.d.includes(d['t' + i])) d['t' + i] = x.d[Math.floor(x.d.length / 2)]; } },
  controls: (v, d) => [...[1, 2, 3].map(i => ({ name: ['Top layer', 'Second layer', 'Third layer'][i - 1], rows: [{ id: 'm' + i, name: 'Material', kind: 'pick', values: ['none', ...Object.keys(MAT)], say: x => MAT[x]?.name || 'Nothing' }, d['m' + i] === 'pero' ? { id: 'g' + i, name: 'Gap', values: MAT.pero.gaps, say: x => `${x} eV` } : null, d['m' + i] !== 'none' ? { id: 't' + i, name: 'Thickness', values: MAT[d['m' + i]].d, say: thick } : null].filter(Boolean) })), { name: 'Wires', rows: [{ id: 'row', name: 'Connect the layers', kind: 'pick', values: ['row', 'own'], say: x => x === 'row' ? 'In a row' : 'Each with its own wires' }] }],
  scene: (g, v, d, m, t) => light(g, layersOf(d), t, m), draw(g, t) { g.clear(); g.c.save(); g.c.translate(105, 0); light(g, [{ m: 'pero', gap: 1.7, t: 0.5 }, { m: 'si', gap: 1.12, t: 100 }], t, null, false); g.c.restore(); },
  measure, known, costOf: d => measure(null, d).eur || 0, euro: x => '€' + x.toFixed(0), describe: d => layersOf(d).map(l => `${thick(l.t)} of ${MAT[l.m].name.toLowerCase()} with ${l.gap} eV`).join(' on ') + (d.row === 'own' ? ', each with its own wires' : ''), doubt: ['Do the layers stick together, and do they last?', 'Look for a paper that has built these two materials on top of each other'],
  best: { key: 'watts', of: m => m.watts, from: v => v.need * 0.97, top: v => best(v.eur, v.grams, v.keep)[2].watts, say: x => `${watts(x)} per m²` },
  predict: { q: 'Before you test it: how many watts will a square metre give?', unit: 'W', of: m => m.watts, how: () => 'For each layer: the amperes above its gap, minus those that a layer above has already taken. Times gap minus 0.45 volts. In a row the smallest current counts, times all voltages together.' },
  plan: v => [
    { id: 'matter', name: 'What matters?', q: 'What do you have to know about a material before you use it? Choose everything you need.', kind: 'many', items: [['How much energy lifts one of its electrons', 1], ['How thick it must be to catch the light', 1], ['What a square metre of it costs and weighs', 1], ['How fast its electrons circle the nucleus', 0], ['At which temperature it melts', 0], ['Whether it is a magnet', 0]], why: 'The gap decides which light it can use and how many volts it gives. The thickness decides how much of that light it really catches.' },
    { id: 'pass', name: 'Too little energy', q: 'A particle of light has **1.0 eV** and hits silicon with its gap of **1.12 eV**. What happens?', kind: 'pick', o: ['It goes straight through', 'It lifts an electron almost to the top', 'It lifts an electron, with less voltage'], a: 0, why: 'An electron takes the whole step or none. Two weak particles do not add up either. So this light is lost, unless a layer with a smaller gap lies below.' },
    { id: 'power', name: 'Silicon alone', q: `A silicon layer catches enough light for **${v.amps} A**. How many watts does it give at 1.12 − 0.45 volts?`, kind: 'number', unit: 'W', a: v.amps * (1.12 - DROP), tol: 0.02, nudge: 'Not yet. First the voltage, 1.12 − 0.45. Then current times voltage.', how: `${v.amps} × 0.67`, why: `The sun brings 1,000 W. So about ${Math.round(100 - v.amps * 0.067)}% is lost: weak light passes, and strong light has more energy than an electron can keep.` },
    { id: 'atoms', name: 'Below silicon', q: 'Germanium has 4 outer electrons like silicon, but one shell more below them. What follows for its gap?', kind: 'pick', o: ['It is smaller, because these electrons are held less tightly', 'It is larger, because the atom has more electrons to give', 'It is the same, because only the 4 outer electrons count'], a: 0, why: 'Further out, and screened by one more shell, they are easier to free: 0.67 eV instead of 1.12. So germanium uses infrared light that passes silicon, but it gives little voltage.' },
    { id: 'order', name: 'Which one on top?', q: 'You put two materials on top of each other. Which one goes to the **top**, towards the sun?', kind: 'pick', o: ['The one with the larger gap', 'The one with the smaller gap', 'The thicker one of the two'], a: 0, why: 'It takes only the strong light, for a high voltage, and lets the rest through. The other way round, the lower one would get nothing.' },
    { id: 'row', name: 'In a row', q: 'Two layers in a row would give **300 A** and **180 A**. How much flows?', kind: 'pick', o: ['180 A, set by the weaker layer', '480 A, both added up', '240 A, the average of both'], a: 0, why: 'In a row, the same current goes through every part. So both layers should catch about equally much, and you set that with the gap and the thickness of the upper one.' },
  ],
  hints: v => { const l = layersOf(known(v)); return ['Strong light is wasted in silicon: whatever a particle has above 1.12 eV turns into heat. A layer on top with a larger gap makes more volts out of it.', l.length > 1 ? 'In a row, both layers need about the same current. A thinner upper layer lets more light through to the lower one. If they do not match, each can have its own wires.' : 'With these limits a second layer does not fit. Make the best of one: a large gap gives more volts, a small one more amperes.', `One that works: ${l.map(x => `${MAT[x.m].name.toLowerCase()} with ${x.gap} eV and ${thick(x.t)}`).join(', then ')}${known(v).row === 'own' ? ', each with its own wires' : l.length > 1 ? ', in a row' : ''}.`]; },
  ways: [
    { id: 'one', name: 'One good layer', is: d => layersOf(d).length === 1, say: 'Simple, light and cheap. Nearly all cells on roofs today are built like this.' },
    { id: 'own', name: 'Every layer for itself', is: d => d.row === 'own', say: 'The layers do not have to match, because each has its own wires. That costs a little shade and money.' },
    { id: 'two', name: 'Two layers in a row', is: d => layersOf(d).length === 2, say: 'Engineers call this a tandem. The upper layer takes the strong light, the lower one the rest, and both pass on the same current.' },
    { id: 'three', name: 'Three layers in a row', is: d => layersOf(d).length === 3, say: 'Satellites fly with cells like this. Three currents have to match, which is hard work.' },
  ],
  because: v => { const d = known(v), l = layersOf(d), m = measure(v, d); return l.length === 1 ? `A single layer, ${thick(l[0].t)} thick. A second one would break the limit for weight or price.` : `The upper layer turns strong light into ${m.volts[0].toFixed(2)} V, and what it lets through still gives ${Math.round(m.amps[1])} A below. ${d.row === 'own' ? 'The currents do not match, so separate wires are worth their price.' : 'Gap and thickness are chosen so that the currents nearly match.'}`; },
};
