// Comparing with other people who have the app. A card is one short text: who somebody is, what they know, and how fast it fades.
// Nothing is sent by itself. The learner copies the text, and whoever gets it pastes it into the app.
// A card holds the plain points of every topic and their sums. What people see of them is on the scale of the rating: n in the list.
import { pointsOf, total, scaled } from './rating.js';

const hash = (t, size) => { let x = 7; for (const c of t) x = (Math.imul(x, 31) + c.codePointAt(0)) >>> 0; return (x % 36 ** size).toString(36).padStart(size, '0'); };
// Three letters for a topic or a subject. Cards stay short that way, and still work when new lessons appear.
export const tag = id => hash(id, 3);
export const cleanName = t => String(t || '').replace(/[\p{C}\p{Z}\s]+/gu, ' ').trim().slice(0, 20).trim();
// Chat programs turn some signs into bold text, smileys or links. So a code uses only letters, digits, dots, minus and percent signs.
const say = t => encodeURIComponent(cleanName(t)).replace(/[!'()*._~-]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase()), hear = t => { try { return cleanName(decodeURIComponent(t)); } catch { return ''; } };
const num = (n, size = 1) => Math.max(0, Math.round(n)).toString(36).padStart(size, '0'), back = t => parseInt(t, 36) || 0;
const seal = parts => { const t = parts.join('.'); return `${t}.${hash(t, 4)}`; };
// Finds such a code anywhere in a text. Returns its parts, 'broken' when a piece is missing, or null when there is none.
function unseal(text, mark, n) { const m = String(text).match(new RegExp(`${mark}\\.[A-Za-z0-9.%-]*`)); if (!m) return null; const p = m[0].replace(/\.+$/, '').split('.'); return p.length === n + 2 && hash(p.slice(0, -1).join('.'), 4) === p.at(-1) ? p.slice(1, -1) : 'broken'; }
const pack = (list, size) => Object.entries(list).map(([id, p]) => tag(id) + num(p, size)).join('') || '0', unpack = (t, size) => (t.match(new RegExp(`.{${3 + size}}`, 'g')) || []).map(x => [x.slice(0, 3), back(x.slice(3))]);

// After how many days without practice a card says how much of the number is left, in percent.
const LATER = [3, 10, 30, 60, 120, 365];
// who: { id, name }. lessons: all of them, with their subject in track.
export function cardOf(s, day, who, lessons) {
  const topics = {}, subjects = {}; for (const l of lessons) { const p = pointsOf(s.rating.topics[l.id], day); if (p) { topics[l.id] = p; subjects[l.track] = (subjects[l.track] || 0) + p; } }
  const r = Object.values(subjects).reduce((a, x) => a + x, 0), ids = Object.keys(topics); return { id: who.id, name: cleanName(who.name), day, r, later: LATER.map(d => r ? Math.round(total(s.rating, day + d, ids) / r * 100) : 100), subjects, topics };
}
export const writeCard = c => seal(['LA5', say(c.name), c.id, num(c.day), c.later.map(p => num(p, 2)).join(''), pack(c.subjects, 3), pack(c.topics, 2)]);
// ids and tracks: the lessons and subjects of this version of the app. What it does not know still counts for the sum.
export function readCard(text, ids, tracks) {
  const p = unseal(text, 'LA5', 6); if (!p) return /\bLA\d+\.[^\s.]+\.[^\s.]+\./.test(text) ? 'version' : null; if (p === 'broken') return p;
  const [name, id, day, later, subjects, topics] = p, sums = unpack(subjects, 3), known = (list, all, most = Infinity) => { const names = Object.fromEntries(all.map(x => [tag(x), x])); return Object.fromEntries(list.filter(x => names[x[0]]).map(([t, n]) => [names[t], Math.min(most, n)])); };
  return { id, name: hear(name) || 'Somebody', day: back(day), r: sums.reduce((a, x) => a + x[1], 0), later: (later.match(/../g) || []).map(back), subjects: known(sums, tracks), topics: known(unpack(topics, 2), ids, 100) };
}
// Everybody's number fades without practice. So a card that is some days old shows what is left of it by now.
export function aged(c, day) {
  const d = Math.max(0, day - c.day), at = [[0, 100], ...LATER.map((x, i) => [x, c.later[i] ?? 100])], i = at.findIndex(x => x[0] >= d), [b, q] = at.at(i), [a, p] = i > 0 ? at[i - 1] : [b, q], part = (b > a ? p + (q - p) * (d - a) / (b - a) : q) / 100, less = list => Object.fromEntries(Object.entries(list).map(([k, n]) => [k, Math.round(n * part)]));
  return { ...c, r: Math.round(c.r * part), subjects: less(c.subjects), topics: less(c.topics) };
}
// Everybody in one list, the most points first. by: only the points of one subject. Whoever has the same number shares a place.
export function ranked(cards, day, by = '') {
  const all = cards.map(c => aged(c, day)).map(c => ({ ...c, n: scaled(by ? c.subjects[by] || 0 : c.r) })).sort((a, b) => b.n - a.n || (a.id < b.id ? -1 : 1)); let place = 1;
  return all.map((c, i) => { if (i && c.n < all[i - 1].n) place = i + 1; return { ...c, place }; });
}
// A new card of the same person replaces the old one.
export const addFriend = (list, card) => { const old = list.find(f => f.id === card.id); return old && old.day > card.day ? list : [...list.filter(f => f !== old), card]; };
// Where two people differ most: first where b is ahead, at the end where a is.
export const apart = (a, b, ids) => ids.map(id => ({ id, a: a.topics[id] || 0, b: b.topics[id] || 0 })).filter(x => x.a !== x.b).sort((x, y) => (y.b - y.a) - (x.b - x.a));
