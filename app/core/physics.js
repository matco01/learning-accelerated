// The rules of the games "The gap", "The motor" and "One volt", without any drawing.
const TAU = Math.PI * 2;

// --- The gap: energies in electron volts, wavelengths in nanometres.
export const photon = nm => 1239.84 / nm, limitOf = gap => 1239.84 / gap;
export const CRYSTALS = [['Germanium', 0.67], ['Silicon', 1.12], ['Gallium arsenide', 1.42], ['Gallium phosphide', 2.26], ['Gallium nitride', 3.4]].map(([name, gap]) => ({ name, gap }));
export const HOT = [['Germanium', 0.67], ['Silicon', 1.12], ['Gallium arsenide', 1.42], ['Silicon carbide', 3.26], ['Glass', 9]].map(([name, gap]) => ({ name, gap }));
// Electrons that heat alone sets free, per cubic centimetre. The same rough constant for all crystals; at 27 °C it gives about 10^10 for silicon.
export const freed = (gap, celsius) => { const T = celsius + 273.15; return 2.5e19 * (T / 300) ** 1.5 * Math.exp(-gap / (2 * 8.617e-5 * T)); };
export const DOPED = 1e16;
// A crystal obeys its doping as long as heat sets free less than a hundredth of what the doping gives. Above a gap of about 5, doping hardly works at all.
export const verdict = (gap, celsius) => gap > 6 ? 'dead' : freed(gap, celsius) > DOPED / 100 ? 'wild' : 'fine';
export const power10 = x => { if (x < 1) return 'none'; if (x < 1000) return String(Math.round(x)); const e = Math.floor(Math.log10(x) + 1e-9), m = x / 10 ** e, up = String(e).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); return Math.round(m) === 1 || Math.round(m) === 10 ? `10${Math.round(m) === 10 ? String(e + 1).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]) : up}` : `${Math.round(m)} × 10${up}`; };
// The colour of a wavelength. Outside of what we can see, a dull tone that stands for "invisible".
export function colorOf(nm) {
  if (nm < 380) return '#8f7fc4'; if (nm > 750) return '#8a5560'; const P = [[380, 130, 60, 200], [440, 60, 70, 255], [490, 0, 215, 255], [510, 0, 230, 90], [580, 250, 240, 0], [610, 255, 150, 0], [645, 255, 40, 20], [750, 170, 10, 10]];
  const i = Math.max(1, P.findIndex(p => p[0] >= nm)), [a, b] = [P[i - 1], P[i]], u = (nm - a[0]) / (b[0] - a[0]); return '#' + [1, 2, 3].map(k => Math.round(a[k] + (b[k] - a[k]) * u).toString(16).padStart(2, '0')).join('');
}
export const kindOf = nm => nm < 380 ? 'ultraviolet, invisible' : nm > 750 ? 'infrared, invisible' : nm < 450 ? 'violet' : nm < 495 ? 'blue' : nm < 570 ? 'green' : nm < 590 ? 'yellow' : nm < 620 ? 'orange' : 'red';

// --- The motor: a bar with a coil turns between two magnets. angle 0 points at the magnet that attracts end A while the current runs forward.
export class Motor {
  constructor(angle = 2.2) { this.angle = this.start = angle; this.speed = 0; this.dir = 1; this.flips = 0; this.t = 0; }
  flip() { this.dir = -this.dir; this.flips++; }
  step(dt) { for (let n = Math.max(1, Math.ceil(dt / 0.004)), d = dt / n, i = 0; i < n; i++) { if (this.contacts !== undefined) this.dir = Math.sin(this.angle - (this.contacts - 90) * Math.PI / 180) > 0 ? -1 : 1; this.speed += (-this.dir * Math.sin(this.angle) * 6 - 1.5 * this.speed) * d; this.angle += this.speed * d; this.t += d; } }
  get turns() { return Math.abs(this.angle - this.start) / TAU; }
  // When a good player presses the button: the bar has just passed the magnet and is being pulled back.
  get late() { return -this.dir * Math.sin(this.angle) * this.speed < -0.05; }
}
// Speed with contacts at this angle, compared with the best one. The best is a quarter turn away from the magnets.
export function motorSpeed(contacts) { const run = c => { const m = new Motor(); m.contacts = c; m.step(4); const a = m.angle; m.step(6); return Math.abs(m.angle - a) / 6 / TAU; }; return run(contacts) / run(90); }
// Backwards as a generator, turned by hand with a crank of 10 cm. The lamp has 6 ohms and wants 6 volts.
export function generator(turns, windings) { const volts = 0.01 * turns * windings, amps = volts / 6, watts = volts * amps; return { volts, amps, watts, force: turns ? watts / (TAU * turns * 0.1) : 0 }; }

// --- One volt: a switch chops the input, coil and capacitor smooth it. 20 amps go out.
export const chopped = (input, duty) => input * duty;
export function buck(uH, kHz) { const L = uH * 1e-6, f = kHz * 1e3, swing = (1 - 1 / 12) / (L * f), ripple = swing * 0.001 + swing / (8 * f * 1e-4), loss = 400 * 0.0025 + f * 12 * 20 * 1e-8; return { swing, ripple, loss, efficiency: 20 / (20 + loss) }; }
export const COILS = [0.1, 0.22, 0.33, 0.47, 0.68, 1, 2.2, 4.7], SPEEDS = [100, 200, 300, 400, 500, 600, 700, 800, 1000, 1500, 2000, 3000], GAINS = [100, 200, 300, 400, 600, 700, 800, 1000, 1500, 2000, 3000, 5000];
// The chip suddenly wants 20 amps instead of 2. The controller sees the error a millionth of a second late and asks the coil for more current, gain amps per volt.
export function respond(gain) {
  const dt = 2e-8, late = Math.round(1e-6 / dt), old = Array(late).fill(1), out = []; let v = 1, i = 2, load = 2;
  for (let n = 0; n * dt < 1e-4; n++) { const t = n * dt; if (t >= 1e-5) load = 20; const e = 1 - old[n % late]; old[n % late] = v; i += (Math.max(-20, Math.min(90, 2 + gain * e)) - i) * dt / 2e-6; v += (i - load) * dt / 1e-3; if (n % 25 === 0) out.push([t, v]); }
  const lo = Math.min(...out.map(p => p[1])), end = out.filter(p => p[0] > 5e-5).map(p => p[1]), wobble = Math.max(...end) - Math.min(...end); return { trace: out, lo, wobble, ok: lo >= 0.94 && wobble <= 0.005 };
}

// --- A light of your own: two crystals whose gap depends on the mixture. share is in percent. Gaps in electron volts at room temperature, from published formulas.
// eff is the part of the electricity that becomes light in good LEDs, read off a chart of the US Department of Energy (2022) and rounded. Both crystals get weak between green and amber: the green gap.
const between = (P, x) => { if (x <= P[0][0]) return P[0][1]; const i = P.findIndex(p => p[0] >= x); if (i < 0) return P.at(-1)[1]; const [a, b] = [P[i - 1], P[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
export const MIXES = {
  nitride: { name: 'Gallium nitride', add: 'indium', max: 45, step: 0.5, volts: 3.2, gap: s => 3.42 - 4.12 * s / 100 + 1.4 * (s / 100) ** 2, eff: [[365, 0.3], [405, 0.5], [450, 0.6], [475, 0.55], [500, 0.35], [530, 0.25], [560, 0.1], [590, 0.04], [650, 0.01]], formula: s => `In${(s / 100).toFixed(3).replace(/0$/, '')}Ga${(1 - s / 100).toFixed(3).replace(/0$/, '')}N` },
  phosphide: { name: 'Gallium indium phosphide', add: 'aluminium', max: 60, step: 1, volts: 2, gap: s => 1.91 + 0.0061 * s, dark: 53, eff: [[555, 0.005], [565, 0.03], [585, 0.09], [600, 0.16], [617, 0.27], [630, 0.32], [650, 0.5]], formula: s => `(Al${(s / 100).toFixed(2)}Ga${(1 - s / 100).toFixed(2)})0.5In0.5P` },
};
export function grown(m, share) { const M = MIXES[m], gap = M.gap(share), nm = limitOf(gap), dark = share > (M.dark ?? 101); return { m, share, gap, nm, dark, eff: dark ? 0 : between(M.eff, nm) }; }
export const yieldAt = (m, nm) => (m === 'nitride' ? nm < 365 : nm > 649.5 || nm < 556) ? 0 : between(MIXES[m].eff, nm);
export const familyFor = nm => yieldAt('nitride', nm) >= yieldAt('phosphide', nm) ? 'nitride' : 'phosphide';
export const NEAR = 4;
// Is this the crystal that was asked for? A crystal of the other kind is fine too if it shines nearly as well.
export function judge(c, target) { if (c.dark) return 'dark'; if (Math.abs(c.nm - target) > NEAR) return c.nm > target ? 'red' : 'blue'; return c.eff >= 0.6 * Math.max(yieldAt('nitride', target), yieldAt('phosphide', target)) ? 'ok' : 'weak'; }
// The two layers around the border. Magnesium has one outer electron less than gallium, silicon one more.
export const DOPANTS = [['none', 'Nothing'], ['mg', 'Magnesium, 2 outer electrons'], ['si', 'Silicon, 4 outer electrons']];
export function shines({ top, low, plus }) { if (top === 'none' && low === 'none') return 'pure'; if (top === 'none' || low === 'none') return 'half'; if (top === low) return 'same'; return (top === 'mg' ? 'top' : 'low') === plus ? 'ok' : 'turned'; }
