// Practice: rated rounds that fit your level, old questions that come back, weak spots, the climb, and the checkpoints.
import { h, fill, btn, shuffle } from '../ui.js';
import { icon } from '../icons.js';
import { sfx, sparks } from '../fx.js';
import { state, save, today, log } from '../store.js';
import { units, unitById, trackById, tracks, lessons, lessonsOf, byId, allCards, cardsOf } from '../content/index.js';
import { poolOf } from '../content/bank.js';
import { gradeCard } from '../core/review.js';
import { strength } from '../core/state.js';
import { choose } from '../core/bank.js';
import { SKILLS, weakSpots, titleOf } from '../core/rating.js';
import { deck } from '../deck.js';
import { flipCard, ask } from '../cards.js';
import { peek } from '../sheet.js';
import { chip, rated, rankCard, signed, nextLine, bar } from '../rank.js';
import { pips } from '../lesson.js';
import { due } from './home.js';
const LENGTH = 10, FOLLOW = 3;
export const known = () => lessons.filter(l => state.lessons[l.id]?.done?.discover);
const again = () => window.dispatchEvent(new HashChangeEvent('hashchange'));

function session({ title, cards, back, end, track = '', extra = null }, onLeave) {
  const place = h('div', { class: 'scroller' }), d = deck({ cards, onfinish: () => { fill(place, end()); place.querySelector('.main')?.focus({ preventScroll: true }); } });
  place.append(d.el); onLeave(d.stop); queueMicrotask(d.begin);
  return h('div', { class: 'player ' + track }, h('header', { class: 'playtop' }, h('a', { class: 'iconbtn', href: back, 'aria-label': 'Close' }, icon('close')), h('span', { class: 'playname wide' }, title), extra, chip()), place);
}
// Remembers what happened in one round, for picking the next question and for the summary.
const tally = () => ({ from: Math.round(state.rating.r), level: titleOf(state.rating).level, now: [], last: null, right: 0, n: 0, recall: 0, wrong: {}, skills: {} });
const pick = (T, list, opts = {}) => () => { const t = choose(list, state, today(), { now: T.now, last: T.last, ...opts }); T.now.push(t.id); T.last = t; return t; };
function count(T, good, t) { T.n++; const s = T.skills[t.skill] ||= [0, 0]; s[1]++; if (good) { T.right++; s[0]++; } else T.wrong[t.lesson] = (T.wrong[t.lesson] || 0) + 1; }

function summary(T, { head, soft, buttons }) {
  const now = Math.round(state.rating.r), change = now - T.from, t = titleOf(state.rating), up = t.level > T.level, card = h('div', { class: 'gain ' + (change > 0 ? 'up' : change < 0 ? 'down' : '') }, h('b', {}, now), h('span', { class: 'points ' + (change > 0 ? 'up' : change < 0 ? 'down' : '') }, signed(change)), h('strong', {}, up ? `New title: ${t.name}` : t.name), bar(t.part), h('span', { class: 'soft' }, nextLine(t)));
  setTimeout(() => { sfx('win'); if (up || change > 0) sparks(card, up ? 90 : 36); }, 200);
  const wrong = Object.keys(T.wrong), skills = Object.entries(T.skills);
  return h('div', { class: 'endcard' }, h('h1', { class: 'ask' }, head), T.n ? card : null,
    T.n ? h('div', { class: 'tally' }, h('p', {}, h('b', {}, `${T.right} of ${T.n}`), ' right', T.recall ? `, ${T.recall} recalled` : ''), h('ul', {}, skills.map(([id, [a, n]]) => h('li', {}, h('span', {}, SKILLS[id].name), bar(a / n), h('span', {}, `${a} of ${n}`))))) : null,
    wrong.length ? [h('p', { class: 'soft' }, 'Look these up while the question is still in your head:'), h('div', { class: 'surerow' }, wrong.map(x => h('button', { type: 'button', class: 'btn', onclick: () => peek(byId[x]) }, icon('book'), byId[x].short)))] : null, soft ? h('p', { class: 'soft' }, soft) : null, h('div', { class: 'endacts' }, buttons));
}
const toMap = track => h('a', { class: 'btn quiet', href: track ? '#/map/' + track : '#/' }, track ? 'Back to the map' : 'Start page');

// One round. list: the questions it may use. recall: cards that are due, which get a rated question every second time.
function round({ title, list, track = '', recall = [], length = LENGTH, opts }, onLeave) {
  const T = tally(), cards = []; let extra = 0;
  const flip = id => { const c = flipCard(allCards[id], g => { state.cards[id] = gradeCard(state.cards[id], g, today()); T.recall++; log('recall'); if (g === 'forgot') here.add(flip(id)); }); let here; return api => { here = api; return c(api); }; };
  // After a mistake another question of the same kind comes at the end of the round.
  const question = (from = list) => ask(pick(T, from, opts), { after: (good, t, m, api) => { count(T, good, t); if (!good && extra < FOLLOW) { extra++; const near = list.filter(x => x.lesson === t.lesson && x.skill === t.skill && x.id !== t.id); api.add(question(near.length > 3 ? near : list)); } } });
  // The same card twice would only train its wording. So half of them ask about the lesson in another way.
  const other = id => ask(pick(T, poolOf(allCards[id].lesson)), { eyebrow: t => `${byId[t.lesson].short}, from memory`, after: (good, t, m, api) => { count(T, good, t); if (good) { state.cards[id] = gradeCard(state.cards[id], 'good', today()); T.recall++; log('recall'); save(); } else api.add(flip(id)); } });
  recall.forEach((id, i) => cards.push(i % 2 && state.cards[id].step ? other(id) : flip(id)));
  const want = Math.max(recall.length ? 4 : 0, length - recall.length), all = []; for (let i = 0; i < want; i++) all.push(question());
  const gap = Math.max(1, Math.floor(cards.length / (all.length + 1))); all.forEach((q, i) => cards.splice(Math.min(cards.length, (i + 1) * (gap + 1) - 1), 0, q));
  return session({ title, track, cards, back: '#/practice', end: () => summary(T, { head: 'Round finished', soft: T.n && T.right / T.n < 0.6 ? 'It felt hard, and that is when learning happens. The next questions will be easier.' : null, buttons: [btn('Another round', again, 'primary main'), toMap(track)] }) }, onLeave);
}

// The climb: every right answer makes the next question harder. Three mistakes and it is over.
function climb(onLeave) {
  const T = tally(), list = known().flatMap(poolOf); let lives = 3, floor = 0, aim = 720;
  const hearts = h('span', { class: 'lives', role: 'img' }), draw = () => { hearts.setAttribute('aria-label', `${lives} of 3 lives, floor ${floor}`); fill(hearts, h('b', {}, `Floor ${floor}`), [0, 1, 2].map(i => h('i', { class: i < lives ? 'on' : '' }))); }; draw();
  const step = () => ask(() => pick(T, list, { aim: aim + 40 })(), { eyebrow: t => `${byId[t.lesson].short}, level ${t.d}`, after: (good, t, m, api) => { count(T, good, t); if (good) { floor++; aim = Math.min(1500, aim + 55); } else { lives--; aim = Math.max(720, aim - 60); } draw(); if (lives) api.add(step()); } });
  return session({ title: 'The climb', cards: [step()], back: '#/practice', extra: hearts, end: () => { const old = state.climb.best, best = floor > old; state.climb = { best: Math.max(old, floor), runs: state.climb.runs + 1 }; save(); return summary(T, { head: best ? `Floor ${floor}: your new record` : `You reached floor ${floor}`, soft: best ? null : `Your record is floor ${state.climb.best}.`, buttons: [btn('Climb again', again, 'primary main'), toMap()] }); } }, onLeave);
}

// Where the learner is weakest: the weakest skill, the weakest topic, what got rusty, and questions answered wrongly last time.
function weakList() {
  const w = weakSpots(state, today()), ids = new Set(known().map(l => l.id)), all = [...ids].flatMap(id => poolOf(byId[id])), missed = all.filter(t => state.asked[t.id] && !state.asked[t.id][3]);
  const near = all.filter(t => t.skill === w.skill?.id || t.lesson === w.topic?.id || w.rusty.includes(t.lesson)); return { w, list: [...new Set([...missed, ...near])], missed: missed.length };
}
export function practice(arg, onLeave) {
  const k = known(), n = due().length, all = () => k.flatMap(poolOf);
  if (arg === 'go' && (n || k.length)) return round({ title: 'Practice', list: k.length ? all() : [...new Set(due().map(id => allCards[id].lesson))].flatMap(poolOf), recall: shuffle(due()).slice(0, 12) }, onLeave);
  if (arg === 'climb' && k.length) return climb(onLeave);
  if (arg === 'weak' && k.length) { const { list } = weakList(); return round({ title: 'Weak spots', list: list.length > 20 ? list : all() }, onLeave); }
  if (SKILLS[arg] && k.length) return round({ title: SKILLS[arg].name, list: all().filter(t => t.skill === arg) }, onLeave);
  if (byId[arg]) return round({ title: `Practice: ${byId[arg].short}`, list: poolOf(byId[arg]), track: byId[arg].track }, onLeave);
  if (trackById[arg] && k.some(l => l.track === arg)) return round({ title: trackById[arg].name, track: arg, list: k.filter(l => l.track === arg).flatMap(poolOf) }, onLeave);
  if (!k.length) return h('div', { class: 'page' }, h('h1', {}, 'Practice'), h('div', { class: 'banner' }, h('div', {}, h('h2', {}, 'Practice opens with your first lesson'), h('p', {}, 'Go through the Discover stage of a lesson and its questions appear here.')), h('a', { class: 'btn primary main', href: '#/' }, 'Choose a lesson')));
  const { w, missed } = weakList(), kinds = k.reduce((s, l) => s + poolOf(l).length, 0), weak = [w.skill && SKILLS[w.skill.id].name.toLowerCase(), w.topic && byId[w.topic.id].short].filter(Boolean).join(' and ');
  const mode = (href, ic, name, about, cls = '') => h('li', {}, h('a', { href, class: cls }, h('span', { class: 'badge' }, icon(ic)), h('span', {}, h('b', {}, name), about)));
  return h('div', { class: 'page' }, h('h1', {}, 'Practice'), h('div', { class: 'practop' }, h('div', { class: 'banner' }, h('div', {}, h('h2', {}, n ? `${n} ${n === 1 ? 'question is' : 'questions are'} ready to be recalled` : 'A rated round'), h('p', {}, n ? 'Remembering just before you forget is what makes it last. Rated questions are mixed in.' : 'Ten questions that fit your level. Right answers raise your rating, wrong ones lower it.')), h('a', { class: 'btn primary main', href: '#/practice/go' }, 'Start')), rankCard()),
    h('ul', { class: 'modes' }, mode('#/practice/climb', 'up', 'The climb', state.climb.best ? `Your record is floor ${state.climb.best}. Three mistakes and it is over.` : 'Every right answer makes the next one harder. Three mistakes and it is over.'), mode('#/practice/weak', 'dig', 'Weak spots', weak ? `Right now: ${weak}${missed ? `, and ${missed} you got wrong` : ''}.` : missed ? `${missed} ${missed === 1 ? 'question' : 'questions'} you got wrong last time.` : 'After a few rounds this trains what you find hardest.')),
    h('section', {}, h('h2', {}, 'By topic'), h('p', { class: 'soft' }, `${kinds.toLocaleString('en')} kinds of questions are open to you, and many of them are made with new numbers each time.`), tracks.filter(t => k.some(l => l.track === t.id)).map(t => { const own = k.filter(l => l.track === t.id), all = state.rating.subjects?.[t.id]; return h('div', { class: 'topicgroup ' + t.id }, h('div', { class: 'grouphead' }, h('h3', {}, t.name), all?.n ? h('span', { class: 'soft' }, rated(all)) : null, h('a', { class: 'btn small', href: '#/practice/' + t.id }, `Mixed round`)), h('ul', { class: 'topics' }, own.map(l => { const x = state.rating.topics[l.id], a = state.drills[l.id]; return h('li', {}, h('a', { href: '#/practice/' + l.id, class: l.track }, icon(l.id), h('span', {}, h('b', {}, l.short), a ? `${a.right} of ${a.n} right` : 'not practised yet'), h('span', { class: 'topicrate' }, x ? rated(x) : '', pips(strength(state, l, cardsOf(l)))))); }))); })));
}
// Ten questions from one unit, spread over its lessons. Eight right and the unit counts as passed.
export function checkpoint(id, onLeave) {
  const u = unitById[id], T = tally(), order = shuffle(Array.from({ length: 10 }, (_, i) => u.ids[i % u.ids.length])), aim = 1080;
  const cards = order.map(x => ask(pick(T, poolOf(byId[x]).filter(t => t.guess < 0.4 && !/\/(term|match)/.test(t.id)), { aim }), { after: (good, t) => count(T, good, t) }));
  return session({ title: `Checkpoint: ${u.name}`, track: u.track, cards, back: '#/map/' + u.track, end: () => {
    const right = T.right, passed = right >= 8, old = state.units[id] || {}; state.units[id] = { best: Math.max(old.best || 0, right), passed: old.passed || passed, at: old.at || new Date().toISOString() }; log('checkpoint'); save();
    const next = units[units.indexOf(u) + 1], wrong = Object.keys(T.wrong), badge = h('div', { class: 'seal ' + (passed ? 'on' : '') }, icon(passed ? 'check' : 'flag'), h('b', {}, `${right} of 10`)); if (passed) setTimeout(() => { sfx('win'); sparks(badge, 70); }, 250);
    return h('div', { class: 'endcard' }, badge, h('h1', { class: 'ask' }, passed ? `${u.name}: passed` : 'Not yet. Eight are needed.'), h('p', { class: 'soft' }, `Your rating: ${Math.round(state.rating.r)} (${signed(Math.round(state.rating.r) - T.from)})`), wrong.length ? [h('p', { class: 'soft' }, 'This is where you lost points:'), h('div', { class: 'surerow' }, wrong.map(x => h('a', { class: 'btn', href: '#/practice/' + x }, `Practise ${byId[x].short.toLowerCase()}`)))] : null, h('div', { class: 'endacts' }, passed && next ? h('a', { class: 'btn primary main', href: `#/lesson/${next.ids[0]}/1` }, `Next: ${next.name}`) : passed ? h('a', { class: 'btn primary main', href: '#/forge' }, 'Now invent something') : btn('Try again', again, 'primary main'), toMap(u.track)));
  } }, onLeave);
}
