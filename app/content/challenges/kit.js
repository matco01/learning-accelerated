// What the open challenges about circuits share: rows of values as they are sold, prices, and words for numbers.
const SERIES = [1, 1.5, 2.2, 3.3, 4.7, 6.8];
// Resistors, coils and stores come in these steps, each about half as large again as the one before.
export const series = (low, high) => { const out = []; for (let k = low; k <= high * 1.01; k *= 10) for (const m of SERIES) if (k * m <= high * 1.01) out.push(Number((k * m).toPrecision(2))); return out; };
export const n1 = x => x >= 100 ? Math.round(x) : Number(x.toFixed(1)), euro = x => '€' + x.toFixed(2);
// A price is a number, or a function of the value.
export const costOf = prices => parts => parts.reduce((a, p) => a + (typeof prices[p.t] === 'function' ? prices[p.t](p.v) : prices[p.t] || 0), 0);
export const count = (parts, t) => parts.filter(p => p.t === t).length;
