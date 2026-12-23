// Progress in the workshops, saved in state.shops by the id of the unit:
// d: what the learner decided and built. steps: the finished steps, with the help they took. work: help in the step that is open. sims: what lies on the boards.
// doneAt: when it was finished for the first time. best: the most steps ever done alone. runs: how often it was finished.
const fresh = () => ({ d: {}, steps: {}, work: {}, sims: {} });
// Goes on where the learner was. again starts over, but keeps the best result.
export function startShop(s, id, again = false) { const old = s.shops[id] || { best: 0, runs: 0 }; if (again) { const { best, runs, doneAt } = old; s.shops[id] = { best, runs, ...(doneAt ? { doneAt } : {}), ...fresh() }; } else s.shops[id] = { ...fresh(), ...old }; return s.shops[id]; }
// Steps that were solved with one hint at most, and not by the app.
export const alone = (r, w) => w.steps.filter(x => (x.kind === 'number' || x.kind === 'sim') && r.steps[x.id] && r.steps[x.id].hints < 2 && !r.steps[x.id].shown).length;
// Returns true when this round has not been counted yet.
export function shopDone(s, id, own, now = new Date()) { const r = s.shops[id]; if (r.over) return false; r.over = true; r.runs = (r.runs || 0) + 1; r.best = Math.max(r.best || 0, own); r.doneAt ||= now.toISOString(); return true; }
// Two devices: the round that got further goes on, and the best result of both is kept. a wins when they are equal.
export function mergeShop(a, b) {
  const far = r => Object.keys(r.steps || {}).length, r = { ...(far(b) > far(a) ? b : a) }, at = [a.doneAt, b.doneAt].filter(Boolean).sort()[0];
  r.best = Math.max(a.best || 0, b.best || 0); r.runs = Math.max(a.runs || 0, b.runs || 0); if (at) r.doneAt = at; return r;
}
