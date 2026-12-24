// Open challenges: a goal and a few limits, but no steps and no right answer. The learner designs something, the app runs it and judges the result.
// s.designs[id] = { nr: which round, plan: answers to the decisions, said: the prediction, hints, tests: how often it was tested, box: what lies on the board, runs: [{ nr, score, day, how, way }] }.
// Every round has other numbers, and they are different for everybody, so a design from a friend does not fit.
import { rng } from './ai.js';
// How a design is judged. All limits kept is most of it. how: how good it is, compared with the best design we know. said: whether the prediction was close. Every hint takes a little away.
export const SHARE = { limits: 0.6, how: 0.3, said: 0.1 }, HINT = 0.08, LEAST = 0.4;
// A prediction within 10 percent is as good as it gets. Off by half still says that the way of thinking was right.
export const closeness = (said, got) => { if (!(said > 0 && got > 0)) return 0; const r = Math.max(said, got) / Math.min(said, got); return r <= 1.1 ? 1 : r <= 1.25 ? 0.7 : r <= 1.6 ? 0.3 : 0; };
const share = x => Math.max(0, Math.min(1, x));
// c: the challenge, v: its numbers for this round, m: what the test measured. Returns every limit with what was missing, and the points once all are kept.
export function judge(c, v, m, { said, hints = 0 } = {}) {
  const lines = c.limits(v).map(l => ({ id: l.id, name: l.name, want: l.want, ok: !m.trouble && !!l.ok(m), got: m.trouble || l.got(m) })), ok = lines.every(l => l.ok), from = c.best.from(v), top = c.best.top(v), how = ok ? share((c.best.of(m) - from) / (top - from)) : 0, near = closeness(said, c.predict.of(m));
  const score = ok ? Math.max(LEAST, SHARE.limits + SHARE.how * how + SHARE.said * near - HINT * hints) : 0; return { ok, lines, how, near, beaten: ok && (c.best.low ? c.best.of(m) < top * 0.995 : c.best.of(m) > top * 1.005), score: Number(score.toFixed(3)) };
}
const seed = t => { let x = 7; for (const c of t) x = (Math.imul(x, 31) + c.codePointAt(0)) >>> 0; return x; };
// The numbers of one round for one person.
export const numbers = (c, who, nr) => { const r = rng(seed(`${who}/${c.id}/${nr}`)); r(); r(); return c.make(r); };
const fresh = nr => ({ nr, plan: {}, hints: 0, tests: 0, box: {} });
export const designOf = (s, id) => s.designs[id] ||= { ...fresh(1), runs: [] };
// After a finished round the same challenge comes back with new numbers: after three weeks, then after two months, then after four.
const PAUSE = [21, 60, 120]; export const backOn = r => r?.runs?.length ? r.runs.at(-1).day + PAUSE[Math.min(r.runs.length, PAUSE.length) - 1] : null;
export const isBack = (r, day) => { const d = backOn(r); return d !== null && d <= day && r.nr === r.runs.at(-1).nr; };
export const handed = r => r?.runs?.find(x => x.nr === r.nr);
export function again(s, id) { const r = s.designs[id]; return s.designs[id] = { ...fresh(r.nr + 1), runs: r.runs }; }
// Handing in. The same round can be handed in again with a better design. Returns the best result of this round.
export function handIn(s, id, { score, how, way }, day) { const r = designOf(s, id), old = handed(r); if (!old) r.runs.push({ nr: r.nr, score, day, how, way }); else if (score > old.score) Object.assign(old, { score, how, way }); return handed(r); }
export const bestRun = r => r?.runs?.length ? Math.max(...r.runs.map(x => x.score)) : 0;
// How many challenges of a unit somebody has finished says how much the app asks on the way: the first one goes through every decision, the next ones only look back at them, and later ones ask nothing. unit: the ids of all challenges in the unit, because who can design a filter does not know yet what matters in a chip.
export const guidance = (s, id, unit = [id]) => { const n = Object.entries(s.designs).filter(([x]) => unit.includes(x)).reduce((a, [x, r]) => a + (r.runs?.filter(q => !(x === id && q.nr === r.nr)).length || 0), 0); return n === 0 ? 'ask' : n < 3 ? 'look back' : 'none'; };
// Two devices: every finished round of both stays, and the one that got further goes on. a wins when they are equal.
export function mergeDesign(a, b) {
  const far = r => r.nr * 1000 + Math.min(999, (r.tests || 0) + Object.keys(r.plan || {}).length), runs = []; for (const x of [...(a.runs || []), ...(b.runs || [])]) { const old = runs.findIndex(y => y.nr === x.nr); if (old < 0) runs.push(x); else if (x.score > runs[old].score) runs[old] = { ...x, day: Math.min(x.day, runs[old].day) }; else runs[old] = { ...runs[old], day: Math.min(x.day, runs[old].day) }; }
  return { ...(far(b) > far(a) ? b : a), runs: runs.sort((x, y) => x.nr - y.nr) };
}
