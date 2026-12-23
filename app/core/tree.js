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
// row, gate and head are the heights of one row of lessons, a checkpoint and the name of a unit.
export function plan(units, needs, { width = 336, row = 164, gate = 84, head = 108 } = {}) {
  const parts = [], gates = [], heads = [], wires = []; let up = 0, zig = 0, below = null;
  for (const u of units) {
    const rows = rowsOf(u.ids, needs), name = { id: u.id, x: width / 2, up: up + head / 2 }, spot = {}; up += head; heads.push(name);
    if (below) wires.push({ from: below, to: name, kind: 'trunk', a: null, b: null, unit: below.id });
    rows.forEach((ids, r) => {
      const beside = rows[r - 1]?.length > 1 || rows[r + 1]?.length > 1, xs = ids.length > 1 ? PLACES[Math.min(3, ids.length)] : [beside ? 0.5 : ZIGZAG[zig++ % 4]];
      ids.forEach((id, i) => { const p = spot[id] = { id, x: xs[i] * width, up: up + row / 2, unit: u.id }; parts.push(p); const from = direct(id, needs).filter(x => spot[x]); (from.length ? from.map(x => [spot[x], x]) : [[name, null]]).forEach(([q, a]) => wires.push({ from: q, to: p, kind: a ? 'link' : 'root', a, b: id, unit: u.id })); });
      up += row;
    });
    const end = { id: u.id, x: width / 2, up: up + gate / 2 }; gates.push(end); up += gate;
    for (const id of u.ids) if (!u.ids.some(x => direct(x, needs).includes(id))) wires.push({ from: spot[id], to: end, kind: 'gate', a: id, b: null, unit: u.id });
    below = end;
  }
  const flip = p => { p.y = up - p.up; return p; }; [...parts, ...gates, ...heads].forEach(flip);
  return { width, height: up, parts, gates, heads, wires };
}
// A wire like on a circuit board: straight up, a bevelled corner, across, a bevelled corner, straight up. From (x1, y1) up to (x2, y2).
export function wirePath(x1, y1, x2, y2, c = 12) {
  const dx = x2 - x1, s = Math.sign(dx), d = Math.abs(dx); if (d < 1) return `M${x1} ${y1}V${y2}`;
  const k = Math.min(c, d / 2, Math.abs(y1 - y2) / 2), m = (y1 + y2) / 2; return `M${x1} ${y1}V${m + k}L${x1 + s * k} ${m}H${x2 - s * k}L${x2} ${m - k}V${y2}`;
}
