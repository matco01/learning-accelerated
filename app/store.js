import { dayNumber, newCard } from './core/review.js';
import { cardsOf } from './content/index.js';
const blank = () => ({ version: 1, lessons: {}, cards: {}, ideas: [], questions: [], lab: { solved: {}, circuits: {}, sims: {} } });
export let state = blank();
let rev = 0, timer = null, saving = false, dirty = false, blocked = false;
const listeners = new Set();
export const onStatus = f => listeners.add(f);
const status = (kind, text) => listeners.forEach(f => f(kind, text));
export const isState = x => !!x && typeof x === 'object' && x.version === 1 && x.lessons && typeof x.lessons === 'object' && x.cards && Array.isArray(x.ideas) && Array.isArray(x.questions);

export async function load() {
  const r = await fetch('/api/state'); if (!r.ok) throw new Error('Your saved progress could not be read.');
  const d = await r.json(); rev = d.rev;
  if (d.state) { if (!isState(d.state)) throw new Error('Your saved progress has an unknown format.'); state = { ...blank(), ...d.state, lab: { ...blank().lab, ...d.state.lab } }; }
}
export function save() { if (blocked) return; dirty = true; clearTimeout(timer); timer = setTimeout(push, 400); }
export async function push() {
  if (saving || !dirty || blocked) return; saving = true; dirty = false;
  try {
    const r = await fetch('/api/state', { method: 'PUT', headers: { 'Content-Type': 'application/json', 'X-Learn': '1' }, body: JSON.stringify({ rev, state }) });
    if (r.status === 409) { blocked = true; dirty = true; status('error', 'The app is open in another window that saved newer progress. Reload this window to continue.'); }
    else if (!r.ok) throw new Error('save'); else { rev = (await r.json()).rev; status('ok', ''); }
  } catch { dirty = true; status('error', 'Your progress is not being saved. Start the app again and keep this window open.'); clearTimeout(timer); timer = setTimeout(push, 4000); }
  finally { saving = false; if (dirty && !blocked) { clearTimeout(timer); timer = setTimeout(push, 400); } }
}
window.addEventListener('beforeunload', e => { if (dirty || saving) { push(); e.preventDefault(); } });
export function replaceState(next) { state = { ...blank(), ...next, lab: { ...blank().lab, ...next.lab } }; save(); }

export const rec = id => (state.lessons[id] ||= { whys: [], builds: {}, explain: '', checks: [] });
export const today = () => dayNumber();
export function stepsDone(l) {
  const r = state.lessons[l.id]; if (!r) return Array(6).fill(false);
  return [!!r.grade, l.whys.every((_, i) => r.whys[i]?.seen) && !!r.endGuess, !!r.studied, l.builds.every(b => r.builds[key(b)]?.done), !!r.explainDone, !!r.challenged];
}
export const key = b => `${b.kind}-${b.id}${b.levels ? '-' + b.levels[0] : ''}`;
export function finish(l) {
  const r = rec(l.id); r.doneAt ||= new Date().toISOString();
  for (const c of cardsOf(l)) state.cards[c.id] ||= newCard(today());
  save();
}
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export function addQuestion(text, from) { if (!text.trim()) return false; state.questions.unshift({ id: uid(), text: text.trim(), from, at: new Date().toISOString(), answer: '' }); save(); return true; }
