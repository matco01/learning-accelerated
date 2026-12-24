// The coloured rings on a resistor: first digits, then how many zeros. 4.7 kΩ is yellow, violet, red: 4 7 and two zeros. Values with three digits get a fourth ring.
export const RINGS = [['black', '#17191b'], ['brown', '#8b4a22'], ['red', '#d93a2f'], ['orange', '#f28a2e'], ['yellow', '#f3d13a'], ['green', '#2fa35c'], ['blue', '#3c72e0'], ['violet', '#8d5ac9'], ['grey', '#8f989f'], ['white', '#f4f4f2']], TENTH = [['silver', '#c3c9ce'], ['gold', '#c99f45']];
export function rings(ohm) {
  if (!(ohm > 0)) return []; const e = Math.floor(Math.log10(ohm * 1.0000001)), two = ohm / 10 ** (e - 1), n = Math.abs(two - Math.round(two)) < 0.02 ? 2 : 3, zeros = e - n + 1;
  return [...String(Math.round(ohm / 10 ** zeros))].map(x => RINGS[+x]).concat([zeros < 0 ? TENTH[Math.max(0, zeros + 2)] : RINGS[Math.min(9, zeros)]]);
}
export const ringNames = ohm => rings(ohm).map(r => r[0]).join(', ');
