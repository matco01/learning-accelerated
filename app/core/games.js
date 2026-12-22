// Rules of the games, without any interface, so that tests can prove every level can be won.
import { rng } from './ai.js';

// --- Atoms: name, symbol, and the neutron counts that exist in nature as stable atoms.
export const ELEMENTS = [null, ['Hydrogen', 'H', [0, 1]], ['Helium', 'He', [1, 2]], ['Lithium', 'Li', [3, 4]], ['Beryllium', 'Be', [5]], ['Boron', 'B', [5, 6]], ['Carbon', 'C', [6, 7]], ['Nitrogen', 'N', [7, 8]], ['Oxygen', 'O', [8, 9, 10]], ['Fluorine', 'F', [10]], ['Neon', 'Ne', [10, 11, 12]], ['Sodium', 'Na', [12]], ['Magnesium', 'Mg', [12, 13, 14]], ['Aluminium', 'Al', [14]], ['Silicon', 'Si', [14, 15, 16]], ['Phosphorus', 'P', [16]], ['Sulfur', 'S', [16, 17, 18, 20]], ['Chlorine', 'Cl', [18, 20]], ['Argon', 'Ar', [18, 20, 22]]];
export const isStable = (p, n) => !!ELEMENTS[p]?.[2].includes(n);
export const ATOM_LEVELS = [
  { name: 'Hydrogen', goal: 'Build hydrogen, the simplest atom: one proton and one electron.', start: [0, 0, 0], ok: a => a.p === 1 && a.e === 1 && isStable(a.p, a.n), win: 'Three quarters of all normal matter in the universe is this.', fix: a => a.p !== 1 ? 'Hydrogen has exactly one proton.' : a.e !== 1 ? 'It is neutral when plus and minus are equal.' : 'Hydrogen needs no neutron, or one at most.', sol: [1, 0, 1] },
  { name: 'Carbon', goal: 'Build a neutral, stable carbon atom. Carbon has 6 protons.', start: [1, 0, 1], ok: a => a.p === 6 && a.e === 6 && isStable(6, a.n), win: 'The atom that life is built on. With four outer electrons it can hold on to four others.', fix: a => a.p !== 6 ? 'The number of protons makes it carbon. You need 6.' : a.e !== 6 ? 'Neutral means as many electrons as protons.' : 'The nucleus is unstable. Try about as many neutrons as protons.', sol: [6, 6, 6] },
  { name: 'Sodium ion', goal: 'Build a sodium ion with a charge of +1. Sodium has 11 protons and 12 neutrons.', start: [6, 6, 6], ok: a => a.p === 11 && a.n === 12 && a.e === 10, win: 'Half of table salt. Your nerves send every signal with exactly these.', fix: a => a.p !== 11 ? 'Sodium has 11 protons.' : a.n !== 12 ? 'Its only stable form has 12 neutrons.' : a.e === 11 ? 'This one is neutral. Which electron is the easiest to take away?' : 'A charge of +1 means one electron fewer than protons.', sol: [11, 12, 10] },
  { name: 'Silicon', goal: 'Build neutral, stable silicon: 14 protons. Look at its outer shell when you are done.', start: [11, 12, 10], ok: a => a.p === 14 && a.e === 14 && isStable(14, a.n), win: 'Four electrons in the outer shell, each ready to bond with a neighbour. That gives a perfect crystal.', fix: a => a.p !== 14 ? 'Silicon has 14 protons.' : a.e !== 14 ? 'It should be neutral.' : 'Unstable. Try as many neutrons as protons.', sol: [14, 14, 14] },
  { name: 'Phosphorus', goal: 'Now the trick behind every chip: build phosphorus, the neighbour with one more proton. Neutral and stable.', start: [14, 14, 14], ok: a => a.p === 15 && a.e === 15 && isStable(15, a.n), win: 'Five outer electrons. Put it into a silicon crystal and one is left over, free to move. You will use this soon.', fix: a => a.p !== 15 ? 'One more proton than silicon: 15.' : a.e !== 15 ? 'It should be neutral.' : 'It has a single stable form, with one neutron more than protons.', sol: [15, 16, 15] },
];

// --- Robot: f = step, l and r = turn, rep = repeat until the light, if = when there is a wall ahead.
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
export const readMap = text => { const rows = text.trim().split('\n').map(r => r.trim()), m = { w: rows[0].length, h: rows.length, wall: (x, y) => x < 0 || y < 0 || y >= rows.length || x >= rows[0].length || rows[y][x] === '#' }; rows.forEach((r, y) => [...r].forEach((c, x) => { if ('ENWS'.includes(c)) { m.x = x; m.y = y; m.d = { E: 0, S: 1, W: 2, N: 3 }[c]; } if (c === 'G') m.goal = [x, y]; })); return m; };
export const blocks = list => list.reduce((n, b) => n + 1 + (b.b ? blocks(b.b) : 0), 0);
export function runRobot(map, program, limit = 300) {
  const s = { x: map.x, y: map.y, d: map.d }, steps = [{ ...s }]; let left = limit, end = null;
  const home = () => s.x === map.goal[0] && s.y === map.goal[1];
  const exec = (list, path) => { for (let i = 0; i < list.length && !end; i++) {
    const b = list[i], at = [...path, i]; if (--left <= 0) { end = 'loop'; return; }
    if (b.t === 'f') { const [dx, dy] = DIRS[s.d]; if (map.wall(s.x + dx, s.y + dy)) { end = 'crash'; steps.push({ ...s, at, crash: true }); return; } s.x += dx; s.y += dy; steps.push({ ...s, at }); if (home()) { end = 'won'; return; } }
    else if (b.t === 'l' || b.t === 'r') { s.d = (s.d + (b.t === 'r' ? 1 : 3)) % 4; steps.push({ ...s, at }); }
    else if (b.t === 'if') { const [dx, dy] = DIRS[s.d]; if (map.wall(s.x + dx, s.y + dy)) exec(b.b, at); }
    else if (b.t === 'rep') { if (!b.b.length) { end = 'loop'; return; } while (!end) { exec(b.b, at); if (--left <= 0 && !end) end = 'loop'; } }
  } };
  exec(program, []); return { steps, end: end || 'short', won: end === 'won' };
}
const F = { t: 'f' }, L = { t: 'l' }, R = { t: 'r' }, rep = (...b) => ({ t: 'rep', b }), iff = (...b) => ({ t: 'if', b });
export const ROBOT_LEVELS = [
  { name: 'In order', goal: 'Bring the robot to the light. Add blocks, then press Run.', tools: ['f', 'l', 'r'], max: 6, best: 3, maps: ['#####\nE..G#\n#####'], sol: [F, F, F], win: 'A list of steps, done one after the other. That is already a program.' },
  { name: 'Turn', goal: 'Around the corner. The robot turns on the spot, so a turn is a step of its own.', tools: ['f', 'l', 'r'], max: 7, best: 5, maps: ['##G##\n##.##\nE..##'], sol: [F, F, L, F, F], win: 'Left and right are seen from the robot, not from you. Many bugs come from mixing up whose view it is.' },
  { name: 'Repeat', goal: 'A long corridor, but there is room for only 2 blocks.', tools: ['f', 'l', 'r', 'rep'], max: 2, best: 2, maps: ['#########\nE......G#\n#########'], sol: [rep(F)], win: 'The program did not get longer, only the work did. This is where the power of computers begins.' },
  { name: 'Staircase', goal: 'Find the pattern that repeats. At most 6 blocks.', tools: ['f', 'l', 'r', 'rep'], max: 6, best: 5, maps: ['###.G\n##..#\n#..##\nE.###'].map(m => m), sol: [rep(F, L, F, R)], win: 'You found what stays the same in something that seems to change all the time. That is most of programming.' },
  { name: 'Decide', goal: 'One program for two different mazes. It has to look before it steps. At most 5 blocks.', tools: ['f', 'l', 'r', 'rep', 'if'], max: 5, best: 4, maps: ['E...#\n###.#\n###.#\n###G#', 'E....\n####.\nG###.\n.###.\n.....'], sol: [rep(iff(R), F)], win: 'Four blocks, and it finds its way through mazes you did not know when you wrote it. In order, repeat, decide: that is enough for every program there is.' },
];

// --- Fitting a curve through points: least squares for a polynomial, solved by elimination.
export function fitPoly(points, degree) {
  const n = degree + 1, A = Array.from({ length: n }, (_, i) => Array.from({ length: n + 1 }, (_, j) => points.reduce((s, [x, y]) => s + (j < n ? x ** (i + j) : y * x ** i), 0)));
  for (let i = 0; i < n; i++) { let m = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[m][i])) m = k; [A[i], A[m]] = [A[m], A[i]]; for (let k = 0; k < n; k++) if (k !== i && A[i][i]) { const f = A[k][i] / A[i][i]; for (let j = i; j <= n; j++) A[k][j] -= f * A[i][j]; } }
  const c = A.map((r, i) => r[i] ? r[n] / r[i] : 0); return x => c.reduceRight((s, a) => s * x + a, 0);
}
export const missOf = (points, f) => points.reduce((s, [x, y]) => s + (f(x) - y) ** 2, 0) / points.length * 1000;
export function fitData(level) {
  const r = rng([4, 11, 2][level]), noise = s => (r() + r() + r() - 1.5) * s;
  if (level === 2) { const real = x => 0.55 + 0.35 * x - 0.55 * x * x, at = i => -0.95 + i * 1.9 / 9; return { train: Array.from({ length: 10 }, (_, i) => [at(i), real(at(i)) + noise(0.13)]), test: Array.from({ length: 9 }, (_, i) => [at(i + 0.5), real(at(i + 0.5)) + noise(0.13)]) }; }
  const pts = Array.from({ length: 12 }, (_, i) => { const x = -0.9 + i * 0.163; return [x, 0.5 + (level ? -0.3 : 0.36) * x + noise(0.12)]; }); if (level === 1) pts[10][1] = 0.98; return { train: pts, test: [] };
}

// --- Number hunt: the number hides in the larger part, so luck does not help.
export const huntStart = n => ({ lo: 1, hi: n, looks: 0, found: false });
export function huntLook(s, i) {
  if (i < s.lo || i > s.hi) return { ...s, said: 'out' }; const looks = s.looks + 1;
  if (s.lo === s.hi) return { ...s, looks, found: true, said: 'found' };
  return i - s.lo > s.hi - i ? { ...s, looks, hi: i - 1, said: 'smaller' } : { ...s, looks, lo: i + 1, said: 'larger' };
}

// --- One core, four programs.
export const SWITCH = 0.25;
export class Juggler {
  constructor(seed = 5) { const r = rng(seed); this.left = 20; this.run = null; this.wait = 0; this.music = 0.8; this.net = 0.8; this.video = 0; this.events = []; let t = 1.5; while (t < 17.5) { this.events.push(t); t += 2.6 + r() * 1.6; } this.click = null; this.lost = null; this.switches = 0; this.t = 0; }
  choose(p) { if (this.run === p) return; this.run = p; this.wait = SWITCH; this.switches++; }
  step(dt) {
    if (this.lost || this.left <= 0) return; this.t += dt; this.left = Math.max(0, this.left - dt); this.music -= 0.11 * dt; this.net -= 0.075 * dt;
    if (this.events.length && this.t >= this.events[0]) { this.events.shift(); this.click ? this.click.need += 0.3 : this.click = { age: 0, need: 0.3 }; }
    if (this.click) this.click.age += dt;
    let go = dt; if (this.wait > 0) { const w = Math.min(this.wait, go); this.wait -= w; go -= w; }
    if (go > 0) { if (this.run === 'music') this.music = Math.min(1, this.music + 0.95 * go); if (this.run === 'net') this.net = Math.min(1, this.net + 0.8 * go); if (this.run === 'video') this.video = Math.min(1, this.video + go / 6); if (this.run === 'mouse' && this.click) { this.click.need -= go; if (this.click.need <= 0) this.click = null; } }
    if (this.music <= 0) this.lost = 'The music stuttered. Its buffer ran empty.'; else if (this.net <= 0) this.lost = 'The download broke off. Nobody answered the server in time.'; else if (this.click && this.click.age > 2.6) this.lost = 'You clicked, and nothing happened for more than two seconds. That feels broken.'; else if (this.left <= 0 && this.video < 1) this.lost = `The video is only ${Math.floor(this.video * 100)}% finished. It never got enough time.`;
  }
  get won() { return this.left <= 0 && !this.lost; }
  // A good player: answer clicks first, then whoever is nearly empty, and otherwise work on the video.
  static policy(g) { if (g.click) return 'mouse'; if (g.run === 'music' && g.music < 0.9) return 'music'; if (g.run === 'net' && g.net < 0.9) return 'net'; if (g.music < 0.35) return 'music'; if (g.net < 0.3) return 'net'; return g.video < 1 ? 'video' : g.music < g.net ? 'music' : 'net'; }
}
export const sliceModel = (slice, n = 10, cost = 0.5) => ({ lag: (n - 1) * (slice + cost), waste: cost / (slice + cost) * 100 });

// --- Network: links with travel times in milliseconds.
export const NET = {
  nodes: { you: [60, 200, 'You'], a: [195, 85, 'A'], b: [205, 305, 'B'], c: [355, 190, 'C'], d: [385, 335, 'D'], e: [535, 80, 'E'], f: [555, 285, 'F'], srv: [735, 190, 'Server'] },
  links: [['you', 'a', 12], ['you', 'b', 9], ['a', 'c', 14], ['b', 'c', 11], ['b', 'd', 16], ['a', 'e', 30], ['c', 'e', 13], ['c', 'f', 18], ['d', 'f', 10], ['e', 'srv', 20], ['f', 'srv', 12]],
};
export const linkId = (a, b) => [a, b].sort().join('-');
export const linkTime = (l, load = {}, extra = 0) => l[2] + (load[linkId(l[0], l[1])] || 0) * extra;
export function shortest(from, to, down = [], load = {}, extra = 0) {
  const dist = { [from]: 0 }, prev = {}, open = new Set(Object.keys(NET.nodes));
  while (open.size) { let u = null; for (const k of open) if (dist[k] !== undefined && (u === null || dist[k] < dist[u])) u = k; if (u === null || u === to) break; open.delete(u); for (const l of NET.links) { if (!l.includes(u) || down.includes(linkId(l[0], l[1]))) continue; const v = l[0] === u ? l[1] : l[0], d = dist[u] + linkTime(l, load, extra); if (dist[v] === undefined || d < dist[v]) { dist[v] = d; prev[v] = u; } } }
  const path = [to]; while (path[0] !== from) { const p = prev[path[0]]; if (!p) return null; path.unshift(p); } return { time: dist[to], path };
}
export const ROUTER_LEVELS = [
  { name: 'Find the way', packets: 1, extra: 0, limit: 50, best: 47, goal: 'Send the packet to the server in 50 milliseconds or less. The numbers are the travel times.', win: 'The way with the fewest stops takes 62 milliseconds. More stops were faster.' },
  { name: 'A broken link', packets: 1, extra: 0, limit: 52, best: 50, breaks: true, goal: 'Same trip, but links can break while you are on the way. Arrive within 52 milliseconds.', win: 'Nobody told the sender. The router on the way simply took the next best link. That is how the internet survives cut cables.' },
  { name: 'Rush hour', packets: 4, extra: 12, limit: 280, best: 266, goal: 'Four packets. Every packet makes a link 12 ms slower for the next one. All four trips together: 280 ms or less.', win: 'If everybody takes the best road, it is no longer the best road. Good networks spread the load.' },
];

// --- Which indexes does a shop need? Times in milliseconds, for one minute of work.
export const QUERIES = [{ id: 'email', name: 'Find a customer by email', n: 400 }, { id: 'date', name: 'List the orders of a day', n: 60 }, { id: 'city', name: 'List the customers of a city', n: 2 }, { id: 'note', name: 'Search in the notes', n: 1 }];
export const WRITES = 600;
export function dbLoad(on) { const reads = QUERIES.reduce((s, q) => s + q.n * (on.includes(q.id) ? 1 : 200), 0), writes = WRITES * (2 + 3 * on.length); return { reads, writes, total: reads + writes }; }
export const bestIndexes = () => { let best = null; for (let m = 0; m < 16; m++) { const on = QUERIES.filter((_, i) => m >> i & 1).map(q => q.id), t = dbLoad(on).total; if (!best || t < best.total) best = { on, total: t }; } return best; };
// The pages on the way to one row: each page has 200 signs, the last has 125 rows.
export const PAGES = [5_000_000, 25_000, 125, 1];
export const pagePath = key => { let base = 0; return PAGES.map(size => { const i = Math.floor((key - base) / size), at = { base, size, right: i }; base += i * size; return at; }); };

// --- What do the names hold? boxes = lists in memory, names = which box or value each name has after the line.
export const REFS = [
  { code: ['let a = 5;', 'let b = a;', 'b = b + 1;'], after: [{ n: { a: 5 } }, { n: { a: 5, b: 5 } }, { n: { a: 5, b: 6 } }], ask: 'What is a now?', o: ['5', '6', '11'], a: 0, y: 'A number sits right in the name. b got its own copy.' },
  { code: ['let a = [1, 2];', 'let b = a;', 'b.push(3);'], after: [{ n: { a: '#1' }, x: { '#1': [1, 2] } }, { n: { a: '#1', b: '#1' }, x: { '#1': [1, 2] } }, { n: { a: '#1', b: '#1' }, x: { '#1': [1, 2, 3] } }], ask: 'What is in a now?', o: ['[1, 2]', '[1, 2, 3]', '[3]'], a: 1, y: 'Two arrows, one list. It does not matter which arrow you use.' },
  { code: ['let a = [1, 2];', 'let b = [...a];', 'b.push(3);'], after: [{ n: { a: '#1' }, x: { '#1': [1, 2] } }, { n: { a: '#1', b: '#2' }, x: { '#1': [1, 2], '#2': [1, 2] } }, { n: { a: '#1', b: '#2' }, x: { '#1': [1, 2], '#2': [1, 2, 3] } }], ask: 'What is in a now?', o: ['[1, 2]', '[1, 2, 3]', '[1, 2, [3]]'], a: 0, y: 'The three dots built a second list. Now each name has its own.' },
  { code: ['let a = [1, 2];', 'let b = a;', 'b = [9];'], after: [{ n: { a: '#1' }, x: { '#1': [1, 2] } }, { n: { a: '#1', b: '#1' }, x: { '#1': [1, 2] } }, { n: { a: '#1', b: '#2' }, x: { '#1': [1, 2], '#2': [9] } }], ask: 'What is in a now?', o: ['[9]', '[1, 2]', '[1, 2, 9]'], a: 1, y: 'Watch the difference: = moves the arrow of b to a new list. push changes the list itself.' },
  { code: ['let team = [["Eva"], ["Jan"]];', 'let copy = [...team];', 'copy[0].push("Mia");'], after: [{ n: { team: '#1' }, x: { '#1': ['#2', '#3'], '#2': ['Eva'], '#3': ['Jan'] } }, { n: { team: '#1', copy: '#4' }, x: { '#1': ['#2', '#3'], '#4': ['#2', '#3'], '#2': ['Eva'], '#3': ['Jan'] } }, { n: { team: '#1', copy: '#4' }, x: { '#1': ['#2', '#3'], '#4': ['#2', '#3'], '#2': ['Eva', 'Mia'], '#3': ['Jan'] } }], ask: 'What is in team[0] now?', o: ['["Eva"]', '["Eva", "Mia"]', '["Mia"]'], a: 1, y: 'The outer list was copied, but its arrows lead to the same inner lists. This trap catches professionals too.' },
];

// --- Secret colours: a mixture is the average of its parts, so the order of mixing does not matter.
export const PAINTS = { red: [226, 68, 56], blue: [48, 98, 214], green: [44, 160, 92], purple: [132, 66, 190], pink: [236, 118, 170], brown: [122, 78, 46] };
export const PUBLIC = [250, 206, 70];
export const mixPaint = parts => { const v = [0, 1, 2].map(i => Math.round(parts.reduce((s, p) => s + p[i], 0) / parts.length)); return `rgb(${v.join(', ')})`; };
export const powMod = (g, e, p) => { let r = 1; for (let i = 0; i < e; i++) r = r * g % p; return r; };
