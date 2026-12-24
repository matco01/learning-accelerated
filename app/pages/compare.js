// Comparing with other people who have the app: everybody in one list by the one number, and two people side by side.
// They send each other a card, a short text. This page writes it and reads it.
import { h, fill, btn, choices } from '../ui.js';
import { icon } from '../icons.js';
import { sfx } from '../fx.js';
import { state, save, today, me } from '../store.js';
import { tracks, lessons, lessonsOf, byId } from '../content/index.js';
import { titleOf, scaled } from '../core/rating.js';
import { cardOf, writeCard, readCard, addFriend, aged, ranked, apart, cleanName } from '../core/compare.js';
import { num, signed, bar } from '../rank.js';
import { isDone, stageHref, pageHead } from '../subjects.js';
const ids = lessons.map(l => l.id), subjects = tracks.map(t => t.id), myName = () => cleanName(state.me.name), mine = () => cardOf(state, today(), { id: me().id, name: myName() || 'You' }, lessons);
const age = c => { const n = today() - c.day; return n <= 0 ? 'card from today' : n === 1 ? 'card from yesterday' : `card from ${n} days ago`; };

// Gives a text to somebody: with the share menu of a phone, or as a copy to paste.
async function hand(text, b) {
  if (matchMedia('(pointer: coarse)').matches && navigator.share) { try { await navigator.share({ text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const old = [...b.childNodes], box = b.closest('.mycard'); box.querySelector('.copybox')?.remove();
  try { await navigator.clipboard.writeText(text); sfx('good'); fill(b, icon('check'), 'Copied. Paste it into a chat'); } catch { box.append(h('textarea', { class: 'copybox', rows: 5, readonly: true, 'aria-label': 'Text to copy', value: text, onfocus: e => e.target.select() })); fill(b, 'Copy the text below'); }
  setTimeout(() => fill(b, old), 3500);
}
const needName = () => { const f = document.querySelector('.cardname'); f.focus(); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); };
const cardText = () => { const c = mine(); return `${c.name} in Learn Accelerated: ${num(scaled(c.r))} points, ${titleOf(scaled(c.r)).name}. To compare, paste this whole text into the app, under Rating, Compare.\n${writeCard(c)}`; };

function myCard() {
  const c = mine(), name = h('input', { type: 'text', class: 'cardname', maxlength: 20, value: state.me.name || '', placeholder: 'Your name', 'aria-label': 'Your name for others', oninput: e => { state.me.name = e.target.value; save(); } });
  return h('section', { class: 'mycard dark' }, h('div', { class: 'cardtop' }, name, h('span', {}, titleOf(scaled(c.r)).name)), h('p', { class: 'ratebig' }, h('b', { class: 'cardnum' }, num(scaled(c.r)))),
    h('ul', {}, tracks.map(t => { const x = c.subjects[t.id] || 0; return h('li', { class: t.id }, h('span', {}, t.name), bar(x / lessonsOf(t.id).length / 100), h('b', {}, num(scaled(x)))); })),
    btn([icon('share'), 'Send my card'], e => { if (!myName()) return needName(); hand(cardText(), e.currentTarget); }, 'primary main'), h('p', { class: 'soft' }, 'A short text with these numbers. Whoever has the app pastes it in and sees you in their list. Nobody gets it unless you send it.'));
}
// Reads a card as soon as it is pasted.
function add() {
  const msg = h('p', { class: 'soft', role: 'status' }, 'You find the text under Rating, Compare, "Send my card" in their app.'), box = h('textarea', { rows: 3, class: 'codefield', placeholder: 'Paste the text they sent you', 'aria-label': 'Card of somebody else', oninput: () => take(box.value) });
  const take = text => {
    if (!text.trim()) return; const c = readCard(text, ids, subjects), bad = { broken: 'A piece of the text is missing. Copy the whole text again.', version: 'This card was made with another version of the app. Update both, then send a new one.' }[c] || (!c ? 'There is no card in this text.' : c.id === me().id ? 'This is your own card. Send it to somebody else.' : ''); if (bad) { msg.textContent = bad; return; }
    sfx('good'); state.friends = addFriend(state.friends, c); save(); const to = '#/compare/' + c.id; if (location.hash === to) window.dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = to;
  };
  return h('section', { class: 'inbox' }, h('h2', {}, 'Add somebody'), box, msg);
}
// Two people side by side: by subject, and the topics where they differ most.
function versus(other) {
  const a = mine(), b = aged(other, today()), name = b.name, gap = scaled(a.r) - scaled(b.r), list = tracks.map(t => [t, a.subjects[t.id] || 0, b.subjects[t.id] || 0]).filter(x => x[1] || x[2]), top = Math.max(1, ...list.flatMap(x => [x[1], x[2]])), diff = apart(a, b, ids), theirs = diff.filter(x => x.b > x.a).slice(0, 4), own = diff.filter(x => x.a > x.b).slice(-4).reverse();
  const pair = ([t, x, y]) => h('li', {}, h('span', {}, t.name), h('span', { class: 'pairbars', role: 'img', 'aria-label': `${t.name}: you ${num(scaled(x))}, ${name} ${num(scaled(y))}` }, h('span', {}, bar(x / top, 'mine'), h('b', {}, num(scaled(x)))), h('span', {}, bar(y / top, 'other'), h('b', {}, num(scaled(y))))));
  const topic = x => { const l = byId[x.id]; return h('li', {}, h('a', { class: l.track, href: isDone(l) ? '#/practice/' + l.id : stageHref(l) }, icon(l.id), h('span', {}, h('b', {}, l.short), `you ${x.a}, ${name} ${x.b}`), h('strong', {}, signed(x.a - x.b)))); };
  return h('section', { class: 'versus' }, h('h2', {}, gap > 0 ? `You are ${num(gap)} ${gap === 1 ? 'point' : 'points'} ahead of ${name}` : gap ? `${name} is ${num(-gap)} ${gap === -1 ? 'point' : 'points'} ahead of you` : `You and ${name} have the same number`),
    list.length ? [h('p', { class: 'pairkey' }, h('span', {}, h('i', { class: 'mine' }), 'You'), h('span', {}, h('i', { class: 'other' }), name)), h('ul', { class: 'pairlist' }, list.map(pair))] : null,
    h('div', { class: 'pairs' }, theirs.length ? h('div', {}, h('h3', {}, `${name} knows more about`), h('ul', { class: 'gaplist' }, theirs.map(topic))) : null, own.length ? h('div', {}, h('h3', {}, 'You know more about'), h('ul', { class: 'gaplist' }, own.map(topic))) : null),
    btn(`Remove ${name}`, () => { state.friends = state.friends.filter(f => f !== other); save(); location.hash = '#/compare'; }, 'quiet small'));
}
// Everybody by one number, the learner included.
export const everyone = (by = '') => ranked([mine(), ...state.friends], today(), by);
// The list, for everything or for one subject.
function everybody(chosen) {
  const box = h('div'), several = state.friends.length > 0, row = x => { const own = x.id === me().id, body = [h('i', {}, x.place), h('span', {}, h('b', {}, own ? 'You' : x.name), `${titleOf(scaled(x.r)).name}${own ? '' : x.old ? ', from an older version: ask for a new card' : `, ${age(x)}`}`), h('strong', {}, num(x.n))]; return h('li', { class: own ? 'me' : x === chosen || x.id === chosen?.id ? 'chosen' : null }, own ? h('div', {}, body) : h('a', { href: '#/compare/' + x.id }, body)); };
  const draw = by => fill(box, several ? choices([['', 'All'], ...tracks.map(t => [t.id, t.name])], by, draw, 'Subject') : null, h('ol', { class: 'ranking' }, everyone(by).map(row))); draw('');
  return h('section', {}, h('h2', {}, 'Who knows how much'), box, h('p', { class: 'soft' }, several ? 'Everybody\'s number fades without practice. A new card shows what they learned since the last one.' : 'Only you so far. Send your card to somebody who has the app, and add theirs below.'));
}
export function compare(id) {
  const chosen = state.friends.find(f => f.id === id); if (chosen) setTimeout(() => document.querySelector('.versus')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 60);
  return h('div', { class: 'page comparepage' }, pageHead('Rating', '#/compare'), h('div', { class: 'cardrow' }, myCard(), h('div', {}, everybody(chosen), add())), chosen ? versus(chosen) : null);
}
