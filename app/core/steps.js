// Runs a small part of JavaScript line by line and says in plain words what each line does. For everybody who sees code for the first time.
// walk(code) gives { steps, out, lights, error }. A step is { line, note, out: how many lines are printed by now, lights: how many lights are on, frames: [{ name, vars: [[name, value]] }] }.
// light(column, row) switches on a lamp of a board, for the games. size: [columns, rows] of that board.
// Known: let, const, = += -= ++ --, if and else, while, for, for of, break, function, return, lists, things with properties, print and light.
// test/steps.test.js runs the same programs in real JavaScript and compares what is printed.
const WORDS = new Set(['let', 'const', 'if', 'else', 'while', 'for', 'of', 'function', 'return', 'break', 'true', 'false', 'null']), OPS = ['===', '!==', '&&', '||', '>=', '<=', '==', '!=', '+=', '-=', '*=', '++', '--', '+', '-', '*', '/', '%', '<', '>', '=', '!', '(', ')', '[', ']', '{', '}', ',', ';', '.', ':'];
class Stop extends Error { constructor(text, line) { super(text); this.line = line; } }
function cut(src) {
  const out = []; let i = 0, line = 1;
  while (i < src.length) {
    const c = src[i]; if (c === '\n') { line++; i++; continue; } if (/\s/.test(c)) { i++; continue; } if (src.startsWith('//', i)) { while (i < src.length && src[i] !== '\n') i++; continue; }
    const from = i; if (/\d/.test(c)) { while (/[\d.]/.test(src[i] || '')) i++; out.push({ t: 'num', v: Number(src.slice(from, i)), line }); continue; }
    if (c === "'" || c === '"') { i++; while (i < src.length && src[i] !== c && src[i] !== '\n') i++; if (src[i] !== c) throw new Stop(`This text has no closing ${c}`, line); i++; out.push({ t: 'str', v: src.slice(from + 1, i - 1), line }); continue; }
    if (/[A-Za-z_]/.test(c)) { while (/\w/.test(src[i] || '')) i++; const v = src.slice(from, i); out.push({ t: WORDS.has(v) ? 'word' : 'id', v, line }); continue; }
    const op = OPS.find(o => src.startsWith(o, i)); if (!op) throw new Stop(`The machine does not know the sign ${c}`, line); i += op.length; out.push({ t: 'op', v: op, line });
  }
  out.push({ t: 'end', v: 'the end', line }); return out;
}
const RANK = { '||': 1, '&&': 2, '===': 3, '!==': 3, '==': 3, '!=': 3, '<': 4, '>': 4, '<=': 4, '>=': 4, '+': 5, '-': 5, '*': 6, '/': 6, '%': 6 };
export function parse(src) {
  const T = cut(src); let k = 0; const now = () => T[k], is = v => now().v === v && now().t !== 'str', take = v => { if (is(v)) { k++; return true; } return false; }, need = v => { if (!take(v)) throw new Stop(`Here a ${v} is missing`, T[Math.max(0, k - 1)].line); }, name = () => { if (now().t !== 'id') throw new Stop('Here a name is missing', now().line); return T[k++].v; };
  const list = end => { const a = []; while (!is(end)) { a.push(expr()); if (!take(',')) break; } need(end); return a; };
  function atom() {
    const x = now(), line = x.line; k++; let n;
    if (x.t === 'num' || x.t === 'str') n = { k: 'lit', v: x.v, line };
    else if (x.t === 'word' && ['true', 'false', 'null'].includes(x.v)) n = { k: 'lit', v: x.v === 'null' ? null : x.v === 'true', line };
    else if (x.t === 'id') n = { k: 'id', v: x.v, line };
    else if (x.t === 'op' && x.v === '(') { n = expr(); need(')'); n = { ...n, par: true }; }
    else if (x.t === 'op' && x.v === '[') n = { k: 'list', items: list(']'), line };
    else if (x.t === 'op' && x.v === '{') { const p = []; while (!is('}')) { const key = name(); need(':'); p.push([key, expr()]); if (!take(',')) break; } need('}'); n = { k: 'obj', p, line }; }
    else if (x.t === 'op' && (x.v === '-' || x.v === '!')) return { k: 'un', op: x.v, a: atom(), line };
    else throw new Stop(x.t === 'end' ? 'The program stops in the middle' : `${x.v} does not make sense here`, line);
    for (;;) if (take('.')) n = { k: 'dot', a: n, v: name(), line }; else if (take('[')) { n = { k: 'at', a: n, i: expr(), line }; need(']'); } else if (is('(')) { k++; n = { k: 'call', f: n, args: list(')'), line }; } else return n;
  }
  function expr(low = 0) { let a = atom(); for (;;) { const op = now().t === 'op' && now().v, r = RANK[op]; if (!r || r <= low) return a; k++; a = { k: 'bin', op, a, b: expr(r), line: a.line }; } }
  const block = () => { if (take('{')) { const a = []; while (!is('}')) { if (now().t === 'end') throw new Stop('A { is never closed with a }', now().line); a.push(stmt()); } k++; return a; } return [stmt()]; };
  const simple = () => { const line = now().line, a = expr(); for (const op of ['=', '+=', '-=', '*=']) if (take(op)) return { k: 'set', to: a, op, e: expr(), line }; if (take('++')) return { k: 'set', to: a, op: '+=', e: { k: 'lit', v: 1, line }, line, one: true }; if (take('--')) return { k: 'set', to: a, op: '-=', e: { k: 'lit', v: 1, line }, line, one: true }; return { k: 'do', e: a, line }; };
  function stmt() {
    const line = now().line; let s;
    if (is('let') || is('const')) { const fix = T[k++].v === 'const', v = name(); s = { k: 'new', v, fix, line }; if (take('=')) s.e = expr(); }
    else if (take('if')) { need('('); const e = expr(); need(')'); s = { k: 'if', e, yes: block(), line }; if (take('else')) { s.elseLine = T[k - 1].line; s.no = is('if') ? [stmt()] : block(); } return s; }
    else if (take('while')) { need('('); const e = expr(); need(')'); return { k: 'while', e, body: block(), line }; }
    else if (take('for')) { need('('); if ((is('let') || is('const')) && T[k + 2]?.v === 'of') { k++; const v = name(); k++; const e = expr(); need(')'); return { k: 'of', v, e, body: block(), line }; } const a = stmt(), e = expr(); need(';'); const b = simple(); need(')'); return { k: 'for', a, e, b, body: block(), line }; }
    else if (take('function')) { const v = name(); need('('); const args = []; while (!is(')')) { args.push(name()); if (!take(',')) break; } need(')'); return { k: 'fn', v, args, body: block(), line }; }
    else if (take('return')) { s = { k: 'return', line }; if (now().line === line && !is('}') && !is(';')) s.e = expr(); }
    else if (take('break')) s = { k: 'break', line };
    else s = simple();
    take(';'); return s;
  }
  const all = []; while (now().t !== 'end') all.push(stmt()); return all;
}
// How a value looks in the program (with quotes) and on the screen (without).
export const show = v => typeof v === 'string' ? `'${v}'` : Array.isArray(v) ? `[${v.map(show).join(', ')}]` : v && typeof v === 'object' ? v.fn ? v.fn.v : `{ ${Object.entries(v).map(([k, x]) => `${k}: ${show(x)}`).join(', ')} }` : String(v);
const seen = v => typeof v === 'string' ? v : show(v), plain = v => v === null || typeof v !== 'object';
const PLACE = ['first', 'second', 'third', 'fourth', 'fifth'];
export function walk(src, { most = 400, size = null } = {}) {
  const steps = [], out = [], lights = [], ids = new Map(), LIB = { floor: Math.floor, round: Math.round, max: Math.max, min: Math.min };
  const main = { name: null, env: { vars: new Map(), up: null } }, stack = [main]; let tree;
  const look = v => plain(v) ? v : Array.isArray(v) ? { list: v.map(look), id: idOf(v) } : { obj: Object.entries(v).map(([k, x]) => [k, look(x)]), id: idOf(v) }, idOf = v => { if (!ids.has(v)) ids.set(v, ids.size + 1); return ids.get(v); };
  const step = (line, note) => { steps.push({ line, note, out: out.length, lights: lights.length, frames: stack.map(f => { const vars = []; for (let e = f.env; e && !e.stop; e = e.up) for (const [n, x] of [...e.vars].reverse()) if (!x.v?.fn && !vars.some(y => y[0] === n)) vars.unshift([n, look(x.v)]); return { name: f.name, vars }; }) }); if (steps.length > most) throw new Stop('This never ends. The condition of the loop stays true for ever.', line); };
  const find = (env, v, line) => { for (let e = env; e; e = e.up) if (e.vars.has(v)) return e.vars.get(v); throw new Stop(`Nobody has made a box called ${v} yet. The machine stops here.`, line); };
  // The same text again, but with the values in place of the names: that is what the machine sees.
  const say = (n, m) => { const v = m.get(n), s = () => { switch (n.k) { case 'lit': return show(n.v); case 'id': return m.has(n) && plain(v) ? show(v) : n.v; case 'bin': return `${say(n.a, m)} ${n.op} ${m.has(n.b) ? say(n.b, m) : raw(n.b)}`; case 'un': return n.op + say(n.a, m); case 'dot': case 'at': case 'call': return m.has(n) && plain(v) ? show(v) : raw(n); default: return m.has(n) ? show(v) : raw(n); } }; const t = s(); return n.par && n.k === 'bin' ? `(${t})` : t; };
  const raw = n => { const s = (() => { switch (n.k) { case 'lit': return show(n.v); case 'id': return n.v; case 'bin': return `${raw(n.a)} ${n.op} ${raw(n.b)}`; case 'un': return n.op + raw(n.a); case 'dot': return `${raw(n.a)}.${n.v}`; case 'at': return `${raw(n.a)}[${raw(n.i)}]`; case 'call': return `${raw(n.f)}(${n.args.map(raw).join(', ')})`; case 'list': return `[${n.items.map(raw).join(', ')}]`; default: return `{ ${n.p.map(([k, x]) => `${k}: ${raw(x)}`).join(', ')} }`; } })(); return n.par ? `(${s})` : s; };
  // "price * 2 is 3 * 2 = 6. " Nothing for a value that already stands there.
  const why = (n, v, m) => { if (n.k === 'lit' || n.k === 'list' || n.k === 'obj' || n.k === 'un' && n.a.k === 'lit') return ''; const a = raw(n).replace(/^\((.*)\)$/, '$1'), b = say(n, m).replace(/^\((.*)\)$/, '$1'), r = show(v); return a === b || b === r ? `[[${a}]] is ${r}. ` : typeof v === 'boolean' ? `[[${a}]] means ${b}. That is ${r}. ` : `[[${a}]] is ${b} = ${r}. `; };
  function ev(n, env, m) { const v = ev0(n, env, m); m.set(n, v); return v; }
  function ev0(n, env, m) {
    switch (n.k) {
      case 'lit': return n.v; case 'id': return n.v in LIB ? LIB[n.v] : find(env, n.v, n.line).v;
      case 'list': return n.items.map(x => ev(x, env, m)); case 'obj': return Object.fromEntries(n.p.map(([k, x]) => [k, ev(x, env, m)]));
      case 'un': { const v = ev(n.a, env, m); return n.op === '!' ? !v : -v; }
      case 'bin': { const a = ev(n.a, env, m); if (n.op === '&&') return a && ev(n.b, env, m); if (n.op === '||') return a || ev(n.b, env, m); return calc(n.op, a, ev(n.b, env, m)); }
      case 'dot': { const a = ev(n.a, env, m); if (a === undefined || a === null) throw new Stop(`${raw(n.a)} is empty, so it has no ${n.v}`, n.line); return a[n.v]; }
      case 'at': { const a = ev(n.a, env, m); return a[ev(n.i, env, m)]; }
      case 'call': return call(n, env, m);
    }
  }
  const calc = (op, a, b) => { switch (op) { case '+': return a + b; case '-': return a - b; case '*': return a * b; case '/': return a / b; case '%': return a % b; case '<': return a < b; case '>': return a > b; case '<=': return a <= b; case '>=': return a >= b; case '===': case '==': return a === b; default: return a !== b; } };
  function call(n, env, m) {
    if (n.f.k === 'dot') { const a = ev(n.f.a, env, m), args = n.args.map(x => ev(x, env, m)), f = { push: () => a.push(...args), pop: () => a.pop(), includes: () => a.includes(args[0]), toUpperCase: () => a.toUpperCase(), slice: () => a.slice(...args) }[n.f.v]; if (!f) throw new Stop(`The machine does not know .${n.f.v}`, n.line); return f(); }
    const args = n.args.map(x => ev(x, env, m)); if (n.f.v === 'print') { out.push(args.map(seen).join(' ')); return undefined; } if (n.f.v === 'light') { lights.push(args); return undefined; } if (LIB[n.f.v]) return LIB[n.f.v](...args);
    const f = find(env, n.f.v, n.line).v; if (!f?.fn) throw new Stop(`${n.f.v} is not a function`, n.line);
    const wall = { vars: new Map(), up: main.env, stop: true }, inside = { vars: new Map(f.fn.args.map((a, i) => [a, { v: args[i] }])), up: wall }; stack.push({ name: f.fn.v, env: inside });
    step(f.fn.line, `[[${f.fn.v}]] is called${args.length ? `. Inside, ${f.fn.args.map((a, i) => `[[${a}]] is ${show(args[i])}`).join(' and ')}` : ''}.`);
    const r = body(f.fn.body, inside); if (!r) step(f.fn.line, `[[${f.fn.v}]] is finished. It gives nothing back.`); stack.pop(); return r?.value;
  }
  const enter = (env, f) => { const top = stack.at(-1), old = top.env; top.env = env; const r = f(); top.env = old; return r; }, body = (list, env) => { for (const s of list) { const r = run(s, env); if (r) return r; } }, inner = (list, up) => { const env = { vars: new Map(), up }; return enter(env, () => body(list, env)); };
  function run(s, env) {
    const m = new Map();
    switch (s.k) {
      case 'fn': env.vars.set(s.v, { v: { fn: s } }); step(s.line, `The machine learns a new word: [[${s.v}]]. Nothing inside runs yet.`); return;
      case 'new': { const v = s.e ? ev(s.e, env, m) : undefined; env.vars.set(s.v, { v, fix: s.fix }); step(s.line, s.e ? `${why(s.e, v, m)}A new box called [[${s.v}]] now holds ${show(v)}.` : `A new, empty box called [[${s.v}]].`); return; }
      case 'set': {
        const e = ev(s.e, env, m), t = s.to; let old, put, name; if (t.k === 'id') { const x = find(env, t.v, s.line); if (x.fix) throw new Stop(`${t.v} was made with const, so it cannot change`, s.line); old = x.v; put = v => { x.v = v; }; name = `[[${t.v}]]`; } else { const a = ev(t.a, env, m), i = t.k === 'dot' ? t.v : ev(t.i, env, m); old = a[i]; put = v => { a[i] = v; }; name = t.k === 'dot' ? `[[${raw(t)}]]` : `Place ${i} of [[${raw(t.a)}]]`; }
        const v = s.op === '=' ? e : calc(s.op[0], old, e); put(v); step(s.line, s.one ? `${name} goes ${s.op === '+=' ? 'up' : 'down'} by one, from ${show(old)} to ${show(v)}.` : `${s.op === '=' ? why(s.e, v, m) : `${show(old)} ${s.op[0]} ${say(s.e, m)} is ${show(v)}. `}${name} now holds ${show(v)}.`); return;
      }
      case 'do': { const n = s.e, before = out.length, v = ev(n, env, m); if (out.length > before && n.k === 'call' && n.f.v === 'print') step(s.line, `${n.args.length === 1 && n.args[0].k !== 'lit' ? why(n.args[0], m.get(n.args[0]), m) : ''}The screen shows ${out.at(-1) === '' ? 'an empty line' : `"${out.at(-1)}"`}.`); else if (n.k === 'call' && n.f.v === 'light') { const [x, y] = lights.at(-1), off = size && !(Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < size[0] && y < size[1]); step(s.line, `${n.args.map(a => why(a, m.get(a), m)).join('')}${off ? `There is no lamp in column ${show(x)}, row ${show(y)}. Nothing lights up.` : `The lamp in column ${x}, row ${y} goes on.`}`); } else if (n.k === 'call' && n.f.k === 'dot' && n.f.v === 'push') step(s.line, `${show(m.get(n.args[0]))} goes to the end of [[${raw(n.f.a)}]].`); else if (n.k === 'call' && n.f.k === 'dot' && n.f.v === 'pop') step(s.line, `The last item, ${show(v)}, leaves [[${raw(n.f.a)}]].`); return; }
      case 'if': { const v = ev(s.e, env, m); step(s.line, `${why(s.e, v, m)}${v ? 'So the block runs.' : s.no ? 'So it goes on at else.' : 'So the block is skipped.'}`); return v ? inner(s.yes, env) : s.no ? inner(s.no, env) : undefined; }
      case 'while': for (let n = 0; ; n++) { const w = new Map(), v = ev(s.e, env, w); step(s.line, `${why(s.e, v, w)}${v ? n ? 'So it goes round again.' : 'So the loop starts.' : n ? 'So the loop ends.' : 'So the loop never even starts.'}`); if (!v) return; const r = inner(s.body, env); if (r) { if (r.stop) return; return r; } }
      case 'for': { const own = { vars: new Map(), up: env }; return enter(own, () => { own.vars.set(s.a.v, { v: ev(s.a.e, env, m) }); for (let n = 0; ; n++) { const w = new Map(); if (n) { const x = own.vars.get(s.a.v), e = s.b.e ? ev(s.b.e, own, w) : 0; x.v = s.b.op === '=' ? e : calc(s.b.op[0], x.v, e); } const i = own.vars.get(s.a.v).v, v = ev(s.e, own, w); step(s.line, `[[${s.a.v}]] ${n ? 'is now' : 'starts at'} ${show(i)}. ${why(s.e, v, w)}${v ? n ? 'So it goes round again.' : 'So the loop starts.' : 'So the loop ends.'}`); if (!v) return; const r = inner(s.body, own); if (r) { if (r.stop) return; return r; } } }); }
      case 'of': { const a = ev(s.e, env, m); for (let i = 0; i < a.length; i++) { const own = { vars: new Map([[s.v, { v: a[i] }]]), up: env }, r = enter(own, () => { step(s.line, `[[${s.v}]] is ${show(a[i])}, the ${PLACE[i] || `item with number ${i}`}${PLACE[i] ? ' item' : ''} of [[${raw(s.e)}]].`); return inner(s.body, own); }); if (r) { if (r.stop) return; return r; } } step(s.line, a.length ? 'No items are left. The loop ends.' : `[[${raw(s.e)}]] is empty, so the loop never starts.`); return; }
      case 'return': { const v = s.e ? ev(s.e, env, m) : undefined; step(s.line, `${s.e ? why(s.e, v, m) : ''}${s.e ? `${show(v)} goes back to where the call was.` : 'Back to where the call was.'}`); return { value: v }; }
      case 'break': step(s.line, 'Out of the loop at once.'); return { stop: true };
    }
  }
  let error = null; try { tree = parse(src); body(tree, main.env); } catch (e) { if (!(e instanceof Stop)) throw e; error = { text: e.message, line: e.line }; }
  return { steps, out, lights, error };
}
