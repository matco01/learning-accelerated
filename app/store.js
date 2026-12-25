// Progress in memory, and saving it.
import { dayNumber } from './core/review.js';
import { wasAway } from './focus.js';
import { blank, upgrade, merge, isState, record, finishStage, key, addLog, addDrill } from './core/state.js';
import { rate } from './core/rating.js';
import { remember } from './core/bank.js';
import { lessons } from './content/index.js';
import { poolOf } from './content/bank.js';
import { storage, HOSTED } from './storage.js';
export let state = blank();
let rev = 0, timer = null, saving = null, dirty = false, blocked = false;
const listeners = new Set();
export const onStatus = f => listeners.add(f);
const status = (kind, text) => listeners.forEach(f => f(kind, text));
export { isState, key };
export async function load() {
  const d = await storage.read(); rev = d.rev;
  if (d.state) { if (!isState(d.state)) throw new Error('Your saved progress has an unknown format.'); state = upgrade(d.state, lessons, poolOf); if (d.state.version !== state.version) save(); }
}
export function save() { if (blocked) return; dirty = true; clearTimeout(timer); timer = setTimeout(push, 400); }
// Saves now, one save after the other. The one that is on its way may still hold older progress, so whoever waits here waits for both. Says whether everything is stored.
export async function push() {
  while (saving) await saving;
  if (dirty && !blocked) await (saving = write());
  return !dirty;
}
async function write() {
  dirty = false;
  try {
    const next = await storage.write(rev, state);
    if (next === null) { blocked = true; dirty = true; status('error', 'The app is open in another window that saved newer progress. Reload this window to continue.'); }
    else { rev = next; status('ok', ''); }
  } catch { dirty = true; status('error', 'Your progress is not being saved. Keep this window open and check that the app is running and the device has free space.'); clearTimeout(timer); timer = setTimeout(push, 4000); }
  finally { saving = null; if (dirty && !blocked) { clearTimeout(timer); timer = setTimeout(push, 400); } }
}
window.addEventListener('beforeunload', e => { if (dirty || saving) { push(); if (!HOSTED) e.preventDefault(); } });
// A phone may close an app in the background without a word, so everything is saved when it goes there.
document.addEventListener('visibilitychange', () => { if (document.hidden) push(); });
export function replaceState(next) { state = upgrade(next, lessons, poolOf); save(); }
export function mergeState(other) { state = merge(state, upgrade(other, lessons, poolOf), lessons, today()); save(); }
export const today = () => dayNumber();
export const rec = id => record(state, id);
// Returns true when this was the last missing stage, so the lesson is now learned.
export function complete(l, stage) { if (!rec(l.id).done[stage]) log('stages'); state.settings.at = l.id; const first = finishStage(state, l, stage, today()); save(); return first; }
export const log = (what, n) => { addLog(state, today(), what, n); save(); };
// Somebody has begun to learn a topic here. What is answered before that was known already.
export const studied = id => { const r = state.lessons[id]; return !!r?.done?.discover || r?.pos?.discover !== undefined; };
// The answer to a question that was asked before may be remembered, instead of the topic. So it says less, and only after two months about as much as a new one. FRESH questions have other numbers each time.
const FRESH = /\/(calc|match|sort|only|work|help)/, REMEMBERED = 0.5, FORGET = 21;
export const worth = (id, day = today()) => { const old = state.asked[id]; return old && !FRESH.test(id) ? 1 - REMEMBERED * 0.5 ** ((day - old[2]) / FORGET) : 1; };
// Whether a question was already answered today. Its answer is still fresh then, so it would not count.
export const seenToday = id => state.asked[id]?.[2] === today() && !FRESH.test(id);
// Everything the app can check goes through here: questions, predictions, games, calculations. good: true, false or a share between 0 and 1.
// w: how much it says about the learner. Returns the change of the rating, or null when the same thing was already answered today:
// its answer is still fresh, so it says nothing. free: it does not matter whether somebody left the window in between, as for games. again: it is a second try, which counts a little. check: a question without any help, so the rating checks itself with it.
let skipped = false; export const notCounted = () => { const was = skipped; skipped = false; return was; };
export function answer(t, good, { guess = t.guess, w = t.w ?? 1, again = false, check = false, free = false } = {}) {
  const day = today(), score = Number(good), known = !again && seenToday(t.id);
  // Whoever looked something up can still answer, but a right answer then counts nothing. A wrong one counts as always, or leaving would be a way out.
  skipped = !free && !known && score >= 0.5 && wasAway(); if (skipped) { addDrill(state, t.lesson, true); log('drills'); return null; }
  const moved = known ? null : rate(state, { lesson: t.lesson, skill: t.skill, d: t.d, guess, w: again ? w : w * worth(t.id, day), cold: !studied(t.lesson), check }, score, day);
  remember(state, t.id, score >= 0.5, day); addDrill(state, t.lesson, score >= 0.5); log('drills'); return moved;
}
// An answer while somebody is still learning. Nothing is at stake, so the rating stays as it is. It only goes into the calendar, and a question from the pool is marked as seen: a few minutes later it is not a new one any more.
export function tried(t, good) { if (t.make) remember(state, t.id, !!good, today()); addDrill(state, t.lesson, !!good); log('drills'); }
// Who the learner is for others: a name of their choice, and a random number that says which cards belong to the same person.
export function me() { if (!state.me.id) { state.me.id = Array.from(crypto.getRandomValues(new Uint8Array(8)), b => (b % 36).toString(36)).join(''); save(); } return state.me; }
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export function addQuestion(text, from) { if (!text.trim()) return false; state.questions.unshift({ id: uid(), text: text.trim(), from, at: new Date().toISOString(), answer: '' }); save(); return true; }
