// The map of a subject as a tree: what builds on what, and where everything goes. No interface here, only numbers.
// needs: { lesson id: [ids of the lessons it builds on] }. Lessons outside the list are other units or subjects.

// Rows from the bottom up. A lesson stands above everything it needs in the same unit.
export function rowsOf(ids, needs) {
  const at = {}, rows = [];
  for (const id of ids) { at[id] = Math.max(-1, ...(needs[id] || []).filter(x => x in at).map(x => at[x])) + 1; (rows[at[id]] ||= []).push(id); }
  return rows;
}
// Everything a lesson builds on, also through other lessons.
export function allNeeds(id, needs, seen = new Set()) { for (const x of needs[id] || []) if (!seen.has(x)) { seen.add(x); allNeeds(x, needs, seen); } return seen; }
// Only the direct wires: no wire from A to C when there is already one from A to B to C.
export const direct = (id, needs) => (needs[id] || []).filter(x => !(needs[id] || []).some(y => y !== x && allNeeds(y, needs).has(x)));

const PLACES = { 1: [0.5], 2: [0.26, 0.74], 3: [0.18, 0.5, 0.82] }, ZIGZAG = [0.5, 0.33, 0.5, 0.67];
// Places for a map of the given width. y counts down from the top, and the first lesson is at the bottom.
// A wire is a root (from the name of the unit), a link (from lesson to lesson), a gate (up to the checkpoint) or a trunk (to the next unit).
// Between the lessons and the checkpoint stand the stations of a unit: its workshop and its open challenges. A bench leads up to the first one, a step from one to the next, and an exit to the checkpoint.
// row, gate and head are the heights of one row of lessons, a checkpoint and the name of a unit.
// stations: { id of a unit: [{ kind, id }] }, from the bottom up.
export function plan(units, needs, { width = 336, row = 164, gate = 84, head = 108, shop = 104, stations = {} } = {}) {
  const parts = [], gates = [], heads = [], wires = [], benches = []; let up = 0, zig = 0, below = null;
  for (const u of units) {
    const rows = rowsOf(u.ids, needs), name = { id: u.id, x: width / 2, up: up + head / 2 }, spot = {}; up += head; heads.push(name);
    if (below) wires.push({ from: below, to: name, kind: 'trunk', a: null, b: null, unit: below.id });
    rows.forEach((ids, r) => {
      const beside = rows[r - 1]?.length > 1 || rows[r + 1]?.length > 1, xs = ids.length > 1 ? PLACES[Math.min(3, ids.length)] : [beside ? 0.5 : ZIGZAG[zig++ % 4]];
      ids.forEach((id, i) => { const p = spot[id] = { id, x: xs[i] * width, up: up + row / 2, unit: u.id, room: width * [1, 0.48, 0.32][Math.min(3, ids.length) - 1] }; parts.push(p); const from = direct(id, needs).filter(x => spot[x]); (from.length ? from.map(x => [spot[x], x]) : [[name, null]]).forEach(([q, a]) => wires.push({ from: q, to: p, kind: a ? 'link' : 'root', a, b: id, unit: u.id })); });
      up += row;
    });
    const own = (stations[u.id] || []).map((x, i) => ({ ...x, unit: u.id, x: width / 2, up: up + shop * (i + 0.5) })), bench = own[0]; benches.push(...own); up += shop * own.length;
    const end = { id: u.id, x: width / 2, up: up + gate / 2 }; gates.push(end); up += gate;
    for (const id of u.ids) if (!u.ids.some(x => direct(x, needs).includes(id))) wires.push({ from: spot[id], to: bench || end, kind: bench ? 'bench' : 'gate', a: id, b: null, unit: u.id });
    own.forEach((x, i) => wires.push({ from: x, to: own[i + 1] || end, kind: own[i + 1] ? 'step' : 'exit', a: null, b: null, unit: u.id }));
    below = end;
  }
  const flip = p => { p.y = up - p.up; return p; }; [...parts, ...gates, ...heads, ...benches].forEach(flip);
  return { width, height: up, parts, gates, heads, wires, benches };
}
// Where a wire goes across: halfway (part), but never further than far below its end. So a wire that passes a whole row crosses above that row, and not through a lesson in it.
export const bend = (y1, y2, { far = Infinity, part = 0.5 } = {}) => y2 + Math.min((y1 - y2) * part, far);
// Below each lesson there is its name, and on a wide map a question too. So the wires cross further down.
export const crossing = roomy => roomy ? { far: 117, part: 0.72 } : { far: 68, part: 0.68 };
// A wire like on a circuit board: straight up, a bevelled corner, across, a bevelled corner, straight up. From (x1, y1) up to (x2, y2).
export function wirePath(x1, y1, x2, y2, c = 12, where) {
  const dx = x2 - x1, s = Math.sign(dx), d = Math.abs(dx); if (d < 1) return `M${x1} ${y1}V${y2}`;
  const m = bend(y1, y2, where), k = Math.min(c, d / 2, Math.abs(m - y2), Math.abs(y1 - m)); return `M${x1} ${y1}V${m + k}L${x1 + s * k} ${m}H${x2 - s * k}L${x2} ${m - k}V${y2}`;
}
