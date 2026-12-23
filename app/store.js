// Progress in memory, and saving it.
import { dayNumber } from './core/review.js';
import { blank, upgrade, merge, isState, record, finishStage, key, addLog, addDrill } from './core/state.js';
import { rate } from './core/rating.js';
import { remember } from './core/bank.js';
import { cardsOf, lessons, byId } from './content/index.js';
import { storage, HOSTED } from './storage.js';
export let state = blank();
let rev = 0, timer = null, saving = false, dirty = false, blocked = false;
const listeners = new Set();
export const onStatus = f => listeners.add(f);
const status = (kind, text) => listeners.forEach(f => f(kind, text));
export { isState, key };
export async function load() {
  const d = await storage.read(); rev = d.rev;
  if (d.state) { if (!isState(d.state)) throw new Error('Your saved progress has an unknown format.'); state = upgrade(d.state, lessons); }
}
export function save() { if (blocked) return; dirty = true; clearTimeout(timer); timer = setTimeout(push, 400); }
export async function push() {
  if (saving || !dirty || blocked) return; saving = true; dirty = false;
  try {
    const next = await storage.write(rev, state);
    if (next === null) { blocked = true; dirty = true; status('error', 'The app is open in another window that saved newer progress. Reload this window to continue.'); }
    else { rev = next; status('ok', ''); }
  } catch { dirty = true; status('error', 'Your progress is not being saved. Keep this window open and check that the app is running and the device has free space.'); clearTimeout(timer); timer = setTimeout(push, 4000); }
  finally { saving = false; if (dirty && !blocked) { clearTimeout(timer); timer = setTimeout(push, 400); } }
}
window.addEventListener('beforeunload', e => { if (dirty || saving) { push(); if (!HOSTED) e.preventDefault(); } });
// A phone may close an app in the background without a word, so everything is saved when it goes there.
document.addEventListener('visibilitychange', () => { if (document.hidden) push(); });
export function replaceState(next) { state = upgrade(next, lessons); save(); }
export function mergeState(other) { state = merge(state, upgrade(other, lessons), lessons, cardsOf, today()); save(); }
export const today = () => dayNumber();
export const rec = id => record(state, id);
// Returns true when this was the last missing stage, so the lesson is now learned.
export function complete(l, stage) { if (!rec(l.id).done[stage]) log('stages'); state.settings.at = l.id; const first = finishStage(state, l, stage, today(), cardsOf(l)); save(); return first; }
export const log = (what, n) => { addLog(state, today(), what, n); save(); };
// Every checked answer to a question from the pool goes through here. Returns the change of the rating,
// or null when the same question was already answered today: its answer is still fresh, so it says nothing.
export function answer(t, good, { guess = t.guess, weight = t.weight } = {}) {
  const day = today(), old = state.asked[t.id], again = old?.[2] === day && !/\/(calc|match|sort|only)/.test(t.id);
  const moved = again ? null : rate(state, { ...t, subject: byId[t.lesson].track, guess, weight }, good, day);
  remember(state, t.id, good, day); addDrill(state, t.lesson, good); log('drills'); return moved;
}
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export function addQuestion(text, from) { if (!text.trim()) return false; state.questions.unshift({ id: uid(), text: text.trim(), from, at: new Date().toISOString(), answer: '' }); save(); return true; }
