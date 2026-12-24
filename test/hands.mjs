// How the browser test lays out a design in an open challenge, only with things a finger can do. This function runs inside the page.
// c: the challenge, r: its saved round, id: its id, C: core/board.js. click, B and R are the short forms from browser.mjs.
function hands({ c, r, id, C, click, B, R, $, $$ }) {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), board = () => r.box.boards?.[`${id}-${r.nr}`]?.parts || [], short = p => p.map(x => [x.t, x.at, x.v]);
  const circuit = {
    laid: board, same: d => same(short(board()), short(d)),
    put(parts) {
      const v = r.v; for (const p of parts) {
        click(`[data-tool="${p.t}"]`); click(`[data-edge="${p.at}"]`); const l = c.level(v).values?.[p.t] || C.PARTS[p.t].values; if (l && p.v) R('Value of the ' + C.PARTS[p.t].name.toLowerCase(), l.indexOf(p.v));
        const mine = () => board().find(q => q.at === p.at); for (let k = 0; k < 4 && ['up', 'flip', 'turned'].some(x => !!mine()[x] !== !!p[x]); k++) B('Turn around');
      }
    },
    // Another value after the test: the old result must be gone.
    spoil(all) { const p = all.find(p => p.t === 'coil') || all.find(p => p.v), l = c.level(r.v).values?.[p.t] || C.PARTS[p.t].values, name = 'Value of the ' + C.PARTS[p.t].name.toLowerCase(); click(`[data-edge="${p.at}"]`); R(name, 0); return () => R(name, l.indexOf(p.v)); },
  };
  const plain = { laid: () => r.box.d };
  const kit = {
    ...plain, same: d => Object.keys(d).every(k => d[k] === r.box.d[k]),
    put(d) {
      for (let turn = 0; turn < 4 && !kit.same(d); turn++) for (const g of c.controls(r.v, r.box.d)) for (const w of g.rows) {
        if (w.kind === 'many') { for (const [k] of w.values) if (!!r.box.d[k] !== !!d[k]) click(`.studio [data-set="${k}"]`); }
        else if (w.kind === 'pick') { if (r.box.d[w.id] !== d[w.id]) click(`.studio [data-set="${w.id}"][data-v="${d[w.id]}"]`); }
        else for (let k = 0; k < 12 && $(`.studio [data-now="${w.id}"]`) && r.box.d[w.id] !== d[w.id]; k++) click(`.studio [data-set="${w.id}"][data-step="${w.values.indexOf(r.box.d[w.id]) < w.values.indexOf(d[w.id]) ? 1 : -1}"]`);
      }
      if (!kit.same(d)) throw new Error('not every part can be chosen: ' + JSON.stringify([d, r.box.d]));
    },
    spoil(d) { B('Start again'); return () => kit.put(d); },
  };
  const gates = {
    ...plain, same: d => same(r.box.d.gates.map(g => g.type), d.gates.map(g => g.type)) && Object.keys(d.wires).every(k => d.wires[k] === r.box.d.wires[k]),
    put(d) { const key = q => $(q).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); if (r.box.d.gates.length) B('Clear the board'); for (const g of d.gates) click(`.studio [data-add="${g.type}"]`); for (const [pin, from] of Object.entries(d.wires)) { key(`.studio circle[data-src="${from}"]`); key(`.studio circle[data-pin="${pin}"]`); } },
    spoil(d) { B('Clear the board'); return () => gates.put(d); },
  };
  const blocks = {
    ...plain, same: d => same(r.box.d, d),
    put(d) {
      if (r.box.d.length) B('Clear'); const slot = path => path.length ? `.studio .block[data-at="${path.join('.')}"]>.slot>.addhere` : '.studio .program>.slot>.addhere';
      const add = (list, path) => list.forEach((b, i) => { click(slot(path)); click(`.studio [data-add="${b.t}"]`); if (b.b) add(b.b, [...path, i]); }); add(d, []);
    },
    spoil(d) { B('Clear'); return () => blocks.put(d); },
  };
  const table = {
    ...plain, same: d => same(r.box.d, d),
    put(d) {
      const w = c.words(r.v), n = d.keys[0].length; for (let k = 0; k < 4 && r.box.d.keys[0].length !== n; k++) B(r.box.d.keys[0].length < n ? 'One place more' : 'One place less');
      for (const [rows, names] of [['keys', w.things], ['asks', w.asks]]) d[rows].forEach((row, i) => row.forEach((x, k) => { for (let t = 0; t < 6 && r.box.d[rows][i][k] !== x; t++) click(`.studio [data-cell="${names[i]}.${k}"]`); }));
    },
    spoil(d) { B('All to 0'); return () => table.put(d); },
  };
  return c.bench ? { kit, gates, blocks, table }[c.bench] : circuit;
}
export const HANDS = hands.toString();
