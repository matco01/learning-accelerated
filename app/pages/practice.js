// Practice: the round the coach puts together, rounds for one topic or one kind of thinking, open mistakes, the climb, and the checkpoints.
import { h, fill, btn, shuffle } from '../ui.js';
import { icon } from '../icons.js';
import { sfx, sparks } from '../fx.js';
import { state, save, today, log } from '../store.js';
import { units, unitById, trackById, tracks, lessons, byId, needs, cardsOf, mapOf } from '../content/index.js';
import { poolOf } from '../content/bank.js';
import { problems } from '../content/problems/index.js';
import { challengesOf } from '../content/challenges/index.js';
import { choose } from '../core/bank.js';
import { SKILLS, KINDS, bySkill, titleOf } from '../core/rating.js';
import { toRecall, gaps } from '../core/coach.js';
import { deck } from '../deck.js';
import { flipCard, ask } from '../cards.js';
import { peek } from '../sheet.js';
import { setProblem } from '../work.js';
import { chip, rating, gain, signed, nextLine, bar, dial, turn, lights, level, num, count, isFading } from '../rank.js';
import { moves, known, isDone, openMistakes, ROUND, trainBuild } from '../subjects.js';
const LENGTH = 10, FOLLOW = 3;
const again = () => window.dispatchEvent(new HashChangeEvent('hashchange'));

export function session({ title, cards, back, end, track = '', extra = null, topic = null }, onLeave) {
  const place = h('div', { class: 'scroller' }), d = deck({ cards, onfinish: () => { fill(place, end()); place.querySelector('.main')?.focus({ preventScroll: true }); } });
  place.append(d.el); onLeave(d.stop); queueMicrotask(d.begin);
  return h('div', { class: 'player ' + track }, h('header', { class: 'playtop' }, h('a', { class: 'iconbtn', href: back, 'aria-label': 'Close' }, icon('close')), h('span', { class: 'playname wide' }, topic ? dial(topic, { size: 38 }) : null, h('span', {}, title)), extra, chip()), place);
}
// Remembers what happened in one round, for picking the next question and for the summary.
const tally = () => ({ from: rating(), level: titleOf(rating()).level, now: [], last: null, right: 0, n: 0, wrong: {}, skills: {}, topics: {} });
const pick = (T, list, opts = {}) => () => { const t = choose(list, state, today(), { now: T.now, last: T.last, ...opts }); T.now.push(t.id); T.last = t; return t; };
function note(T, good, t, m) { T.n++; const s = T.skills[t.skill] ||= [0, 0]; s[1]++; if (good) { T.right++; s[0]++; } else T.wrong[t.lesson] = (T.wrong[t.lesson] || 0) + 1; if (m) (T.topics[t.lesson] ||= [m.topic.before, 0])[1] = m.topic.after; }

function summary(T, { head, soft, buttons }) {
  const now = rating(), change = now - T.from, t = titleOf(now), up = t.level > T.level, big = h('b', {}, num(T.from)), card = h('div', { class: 'gain dark ' + (change > 0 ? 'up' : change < 0 ? 'down' : '') }, big, h('span', { class: 'points ' + (change > 0 ? 'up' : change < 0 ? 'down' : '') }, signed(change)), h('strong', {}, up ? `New title: ${t.name}` : t.name), bar(t.part), h('span', { class: 'soft' }, nextLine(t)));
  const wrong = Object.keys(T.wrong), topics = Object.entries(T.topics).map(([id, [a, b]]) => ({ id, a, b, el: dial(id, { size: 50, from: a }) }));
  setTimeout(() => { sfx('win'); if (up || change > 0) sparks(card, up ? 90 : 36); count(big, T.from, now, 900); topics.forEach(x => turn(x.el, x.b)); }, 200);
  return h('div', { class: 'endcard' }, h('h1', { class: 'ask' }, head), T.n ? card : null,
    topics.length ? h('ul', { class: 'roundtopics' }, topics.map(x => h('li', { class: byId[x.id].track }, x.el, h('span', {}, h('b', {}, byId[x.id].short), x.b === x.a ? 'no change' : `${signed(x.b - x.a)} of 100`)))) : null,
    T.n ? h('div', { class: 'tally' }, h('p', {}, h('b', {}, `${T.right} of ${T.n}`), ' right'), h('ul', {}, Object.entries(T.skills).map(([id, [a, n]]) => h('li', {}, h('span', {}, SKILLS[id].name), bar(a / n), h('span', {}, `${a} of ${n}`))))) : null,
    wrong.length ? [h('p', { class: 'soft' }, 'Look these up while the question is still in your head:'), h('div', { class: 'surerow' }, wrong.map(x => h('button', { type: 'button', class: 'btn', onclick: () => peek(byId[x]) }, icon('book'), byId[x].short)))] : null, soft ? h('p', { class: 'soft' }, soft) : null, h('div', { class: 'endacts' }, buttons));
}
// to: a unit, which lies on one level of a subject, or only the subject.
const toMap = to => h('a', { class: 'btn quiet', href: !to ? '#/' : to.track ? mapOf(to) : '#/map/' + to }, to ? 'Back to the map' : 'Start page');

// One round. want(T, question) gives the cards. question(list, options) is a question from a list, and after a mistake one more of its kind follows at the end.
function round({ title, want, track = '', topic = null, done = 'Round finished' }, onLeave) {
  const T = tally(); let extra = 0;
  const question = (list, { eyebrow, only } = {}) => ask(only ? () => { T.now.push(only.id); T.last = only; return only; } : pick(T, list), { eyebrow, after: (good, t, m, api) => { note(T, good, t, m); if (!good && extra < FOLLOW) { extra++; const near = poolOf(byId[t.lesson]).filter(x => x.skill === t.skill && x.id !== t.id); api.add(question(near.length > 3 ? near : list)); } } });
  return session({ title, track, topic, cards: want(question, T), back: '#/practice', end: () => { const best = moves().find(m => m.gain && !location.hash.startsWith(m.href)); return summary(T, { head: done, soft: T.n && T.right / T.n < 0.6 ? 'It felt hard, and that is when learning happens. The next questions will be easier.' : null, buttons: [btn('Another round', again, best ? '' : 'primary main'), best ? h('a', { class: 'btn primary main', href: best.href }, `${best.kind === 'lesson' ? 'Lesson: ' : ''}${best.name} (+${best.gain})`) : null, toMap(track)] }); } }, onLeave);
}
const plain = (list, n = LENGTH) => question => Array.from({ length: n }, () => question(list));

// The round of the coach: first what fades, then open mistakes, then what is missing most. Topics take turns, because mixing them teaches to tell them apart.
function smart(question, T) {
  const day = today(), ids = known().map(l => l.id), due = toRecall(state, day, ids).slice(0, ROUND).map(x => x.id), each = due.length > 3 ? 2 : 3, cards = [], all = ids.flatMap(id => poolOf(byId[id])), find = id => all.find(t => t.id === id);
  const flip = id => { const c = cardsOf(byId[id]).sort((a, b) => (state.cards[a.id]?.seen || 0) - (state.cards[b.id]?.seen || 0))[0]; return api => flipCard(c, g => { (state.cards[c.id] ||= { due: day, step: 1, lapses: 0, seen: 0 }).seen++; log('recall'); if (g === 'forgot') { state.cards[c.id].lapses++; api.add(question(poolOf(byId[id]))); } save(); })(api); };
  for (let i = 0; i < each; i++) for (const id of due) cards.push(question(poolOf(byId[id]), { eyebrow: t => `${byId[t.lesson].short}, from memory` }));
  // One thing to say out of your head, for the topics that fade most. It comes after the first question, so that it gives nothing away.
  due.slice(0, 2).forEach((id, i) => cards.splice(due.length + 1 + i * 3, 0, flip(id)));
  const wrong = shuffle(openMistakes(ids).filter(q => state.asked[q][2] < day)).slice(0, 2); for (const q of wrong) cards.push(question(all, { only: find(q), eyebrow: t => `${byId[t.lesson].short}, you missed this one` }));
  // What is missing most, from several topics.
  const weak = gaps(state, day, ids, needs).filter(g => g.skill !== 'build').slice(0, 8), pool = weak.flatMap(g => poolOf(byId[g.id]).filter(t => t.skill === g.skill)); while (cards.length < LENGTH) cards.push(question(cards.length % 3 === 2 || pool.length < 12 ? all : pool));
  return cards;
}
// The same questions that were answered wrongly last time, the oldest first.
function fix(question) {
  const all = Object.fromEntries(lessons.flatMap(poolOf).map(t => [t.id, t])), wrong = openMistakes(lessons.map(l => l.id)).sort((a, b) => state.asked[a][2] - state.asked[b][2]).slice(0, LENGTH);
  return shuffle(wrong).map(q => question(poolOf(byId[all[q].lesson]), { only: all[q] }));
}

// The climb: every right answer makes the next question harder. Three mistakes and it is over.
function climb(onLeave) {
  const T = tally(), list = known().flatMap(poolOf); let lives = 3, floor = 0, aim = 720;
  const hearts = h('span', { class: 'lives', role: 'img' }), draw = () => { hearts.setAttribute('aria-label', `${lives} of 3 lives, floor ${floor}`); fill(hearts, h('b', {}, `Floor ${floor}`), [0, 1, 2].map(i => h('i', { class: i < lives ? 'on' : '' }))); }; draw();
  const step = () => ask(() => pick(T, list, { aim })(), { eyebrow: t => `${byId[t.lesson].short}, level ${t.d}`, after: (good, t, m, api) => { note(T, good, t, m); if (good) { floor++; aim = Math.min(1500, aim + 55); } else { lives--; aim = Math.max(720, aim - 60); } draw(); if (lives) api.add(step()); } });
  return session({ title: 'The climb', cards: [step()], back: '#/practice', extra: hearts, end: () => { const old = state.climb.best, best = floor > old; state.climb = { best: Math.max(old, floor), runs: state.climb.runs + 1 }; save(); return summary(T, { head: best ? `Floor ${floor}: your new record` : `You reached floor ${floor}`, soft: best ? null : `Your record is floor ${state.climb.best}.`, buttons: [btn('Climb again', again, 'primary main'), toMap()] }); } }, onLeave);
}

export function practice(arg, kind, onLeave) {
  const k = known(), all = () => k.flatMap(poolOf), day = today(), wrong = openMistakes(k.map(l => l.id)).length;
  if ((arg === 'go' || arg === 'weak') && k.length) return round({ title: 'Your round', want: smart }, onLeave);
  if (arg === 'mistakes' && wrong) return round({ title: 'Open mistakes', want: fix, done: 'Mistakes worked through' }, onLeave);
  if (arg === 'climb' && k.length) return climb(onLeave);
  if (SKILLS[arg] && arg !== 'build' && k.length) return round({ title: SKILLS[arg].name, want: plain(all().filter(t => t.skill === arg)) }, onLeave);
  if (byId[arg]) { const own = poolOf(byId[arg]), only = SKILLS[kind] ? own.filter(t => t.skill === kind) : []; return round({ title: only.length > 3 ? `${byId[arg].short}: ${SKILLS[kind].name.toLowerCase()}` : byId[arg].short, topic: arg, track: byId[arg].track, want: only.length > 3 ? plain(only, Math.min(LENGTH, only.length)) : plain(own) }, onLeave); }
  if (trackById[arg] && k.some(l => l.track === arg)) return round({ title: trackById[arg].name, track: arg, want: plain(k.filter(l => l.track === arg).flatMap(poolOf)) }, onLeave);
  if (!k.length) return h('div', { class: 'page' }, h('h1', {}, 'Practice'), h('div', { class: 'banner' }, h('div', {}, h('h2', {}, 'Practice opens with your first lesson'), h('p', {}, 'Go through the Discover stage of a lesson and its questions appear here.')), h('a', { class: 'btn primary main', href: '#/learn' }, 'Choose a lesson')));
  const due = toRecall(state, day, k.map(l => l.id)), kinds = k.reduce((s, l) => s + poolOf(l).length, 0), won = gain(due.slice(0, ROUND).reduce((a, x) => a + x.worth, 0));
  const mode = (href, ic, name, about, cls = '') => h('li', {}, h('a', { href, class: cls }, h('span', { class: 'badge' }, icon(ic)), h('span', {}, h('b', {}, name), about)));
  return h('div', { class: 'page' }, h('h1', {}, 'Practice'), h('div', { class: 'banner dark' }, h('div', {}, h('h2', {}, due.length ? `${due.length} ${due.length === 1 ? 'topic wants' : 'topics want'} to be recalled` : 'Your round for today'), h('p', {}, due.length ? [won > 1 ? h('b', { class: 'pt' }, `+${won}`) : null, ' Remembering just before you forget is what makes it last.'] : 'Ten questions, picked for you: what you got wrong, and what is missing most.')), h('a', { class: 'btn primary main', href: '#/practice/go' }, 'Start')),
    h('ul', { class: 'modes' }, mode('#/practice/climb', 'up', 'The climb', state.climb.best ? `Your record is floor ${state.climb.best}. Three mistakes and it is over.` : 'Every right answer makes the next one harder. Three mistakes and it is over.'), wrong ? mode('#/practice/mistakes', 'replay', 'Open mistakes', `${wrong} ${wrong === 1 ? 'question' : 'questions'} you got wrong last time. Get them right and they are gone.`) : h('li', {}, h('div', { class: 'modeoff' }, h('span', { class: 'badge' }, icon('check')), h('span', {}, h('b', {}, 'No open mistakes'), 'What you get wrong is collected here.'))), Object.keys(problems).filter(u => unitById[u].ids.every(x => isDone(byId[x]))).map(u => mode('#/problems/' + u, 'calc', `Problem set: ${unitById[u].name}`, 'Problems that need several ideas at once. Take paper.'))),
    h('section', {}, h('h2', {}, 'By kind of thinking'), h('ul', { class: 'kindgrid' }, KINDS.map(s => { const [a, n] = bySkill(state.rating, s, day), p = n ? Math.round(a / n * 100) : 0; return h('li', {}, h('a', { href: s === 'build' ? trainBuild() : '#/practice/' + s }, h('b', {}, SKILLS[s].name), h('span', {}, SKILLS[s].about), bar(p / 100), h('em', {}, `${p} of 100`))); }))),
    h('section', {}, h('h2', {}, 'By topic'), h('p', { class: 'soft' }, `${kinds.toLocaleString('en')} kinds of questions are open to you, and many of them are made with new numbers each time.`), tracks.filter(t => k.some(l => l.track === t.id)).map(t => { const own = k.filter(l => l.track === t.id); return h('div', { class: 'topicgroup ' + t.id }, h('div', { class: 'grouphead' }, h('h3', {}, t.name), h('span', { class: 'soft' }, `${num(rating(own.map(l => l.id)))} points`), h('a', { class: 'btn small', href: '#/practice/' + t.id }, `Mixed round`)), h('ul', { class: 'topics' }, own.map(l => h('li', {}, h('a', { href: '#/practice/' + l.id, class: l.track }, dial(l.id), h('span', {}, h('b', {}, l.short), isFading(l.id) ? 'recall it now' : isDone(l) ? level(l.id) : 'lesson not finished'), lights(l.id)))))); })));
}
const LEAST = 4, MOST = 7;
// The problem set of a unit: one problem for each lesson, but four at least and seven at most, so a large unit takes turns. Mixed, each with as much help as the learner needs there. A lesson with several takes turns.
export function problemSet(id, onLeave) {
  const u = unitById[id], T = tally(), nr = state.units[id]?.sets || 0, all = u.ids.length, most = Math.max(LEAST, Math.min(MOST, all)), list = shuffle(Array.from({ length: most }, (_, i) => { const k = nr * most + i, own = problems[id].filter(w => w.from === u.ids[k % all]); return own[Math.floor(k / all) % own.length]; })); let n = 0;
  const cards = list.map(w => setProblem(byId[w.from], w, (result, m) => { n++; note(T, result === 'right', { skill: 'numbers', lesson: w.from }, m); if (n === list.length) { state.units[id] = { ...state.units[id], sets: nr + 1, setDay: today() }; log('sets'); save(); } }));
  const intro = api => { api.ok('Start'); return h('div', { class: 'qcard center' }, h('h1', { class: 'ask' }, `Problem set: ${u.name}`), h('p', { class: 'soft' }, `${list.length} problems. Each one needs ideas from several lessons, like the homework of a university course.`), h('p', { class: 'soft' }, 'Take paper and a calculator. The app shows you as much of the way as you need, and less each time.')); };
  return session({ title: `Problem set: ${u.name}`, track: u.track, cards: [intro, ...cards], back: mapOf(u), end: () => { const next = challengesOf(id).find(c => !state.designs[c.id]?.runs.length); return summary(T, { head: 'Problem set finished', soft: 'Next time you get other problems, with less help where it went well.', buttons: [btn('Another set', again), next ? h('a', { class: 'btn primary main', href: '#/challenge/' + next.id }, `Open challenge: ${next.name}`) : null, toMap(u)] }); } }, onLeave);
}
// Ten questions from one unit, spread over its lessons. Eight right and the unit counts as passed.
export function checkpoint(id, onLeave) {
  const u = unitById[id], T = tally(), all = shuffle(u.ids), order = shuffle(Array.from({ length: 10 }, (_, i) => all[i % all.length])), aim = 1050;
  const cards = order.map(x => ask(pick(T, poolOf(byId[x]).filter(t => t.guess < 0.4 && !/\/(term|match)/.test(t.id)), { aim }), { after: (good, t, m) => note(T, good, t, m) }));
  return session({ title: `Checkpoint: ${u.name}`, track: u.track, cards, back: mapOf(u), end: () => {
    const right = T.right, passed = right >= 8, old = state.units[id] || {}; state.units[id] = { ...old, best: Math.max(old.best || 0, right), passed: old.passed || passed, at: old.at || new Date().toISOString() }; log('checkpoint'); save();
    const next = units[units.indexOf(u) + 1], wrong = Object.keys(T.wrong), topics = Object.entries(T.topics).map(([x, [a, b]]) => ({ x, a, b, el: dial(x, { size: 50, from: a }) })), badge = h('div', { class: 'seal ' + (passed ? 'on' : '') }, icon(passed ? 'check' : 'flag'), h('b', {}, `${right} of 10`)); setTimeout(() => { if (passed) { sfx('win'); sparks(badge, 70); } topics.forEach(t => turn(t.el, t.b)); }, 250);
    return h('div', { class: 'endcard' }, badge, h('h1', { class: 'ask' }, passed ? `${u.name}: passed` : 'Not yet. Eight are needed.'), h('p', { class: 'soft' }, `Your rating: ${num(rating())} (${signed(rating() - T.from)})`), h('ul', { class: 'roundtopics' }, topics.map(t => h('li', { class: byId[t.x].track }, t.el, h('span', {}, h('b', {}, byId[t.x].short), t.b === t.a ? 'no change' : `${signed(t.b - t.a)} of 100`)))), wrong.length ? [h('p', { class: 'soft' }, 'This is where you lost points:'), h('div', { class: 'surerow' }, wrong.map(x => h('a', { class: 'btn', href: '#/practice/' + x }, `Practise ${byId[x].short.toLowerCase()}`)))] : null, h('div', { class: 'endacts' }, passed && next ? h('a', { class: 'btn primary main', href: `#/lesson/${next.ids[0]}/1` }, `Next: ${next.name}`) : passed ? h('a', { class: 'btn primary main', href: '#/forge' }, 'Now invent something') : btn('Try again', again, 'primary main'), toMap(u)));
  } }, onLeave);
}
