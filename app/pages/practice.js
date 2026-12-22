// Practice: recall that comes back at growing intervals, mixed with fresh problems, and the checkpoints.
import { h, fill, btn, shuffle } from '../ui.js';
import { icon } from '../icons.js';
import { sfx, sparks } from '../fx.js';
import { state, save, today, log } from '../store.js';
import { units, unitById, lessons, byId, allCards, cardsOf } from '../content/index.js';
import checks from '../content/checks.js';
import { gradeCard } from '../core/review.js';
import { addDrill, strength } from '../core/state.js';
import { drillFor } from '../core/drills.js';
import { deck, brief } from '../deck.js';
import { flipCard, optionCard, taskCard } from '../cards.js';
import { pips } from '../lesson.js';
import { due } from './home.js';
const known = () => lessons.filter(l => state.lessons[l.id]?.done?.discover);
const frame = (track, title, d, back) => h('div', { class: 'player ' + track }, h('header', { class: 'playtop' }, h('a', { class: 'iconbtn', href: back, 'aria-label': 'Close' }, icon('close')), h('span', { class: 'playname wide' }, title)), h('div', { class: 'scroller' }, d.el));
const drillCard = (id, seen) => { const l = byId[id]; let p; for (let i = 0; i < 12; i++) { p = drillFor(id); if (!seen.has(p.q + (p.pre || ''))) break; } seen.add(p.q + (p.pre || '')); return p && { l, p }; };

function session({ title, cards, back, end, track = '' }, onLeave) {
  const d = deck({ cards, onfinish: () => { fill(page.querySelector('.scroller'), end()); page.querySelector('.scroller .main')?.focus({ preventScroll: true }); } }), page = frame(track, title, d, back);
  onLeave(d.stop); queueMicrotask(d.begin); return page;
}
// Recall first, fresh problems in between, so that no two of a kind follow each other for long.
function round(only, onLeave) {
  const seen = new Set(), score = { right: 0, n: 0, recall: 0 }, list = only ? [] : shuffle(due()).slice(0, 15), pool = only ? [byId[only]] : known(), cards = [];
  const drill = l => { const x = drillCard(l.id, seen); return api => optionCard({ eyebrow: l.short, ...x.p }, good => { addDrill(state, l.id, good); score.n++; if (good) score.right++; log('drills'); if (!good) api.add(drill(l)); })(api); };
  const flip = id => flipCard(allCards[id], g => { state.cards[id] = gradeCard(state.cards[id], g, today()); score.recall++; log('recall'); if (g === 'forgot') cards_.add(flip(id)); });
  let cards_ = { add() {} }; const track1 = c => api => { cards_ = api; return c(api); };
  list.forEach((id, i) => { cards.push(track1(flip(id))); if (pool.length && i % 3 === 2) cards.push(track1(drill(pool[Math.floor(Math.random() * pool.length)]))); });
  const want = only ? 8 : list.length ? 2 : 10; if (pool.length) { const mix = shuffle(pool); for (let i = 0; i < want; i++) cards.push(track1(drill(mix[i % mix.length]))); }
  return session({ title: only ? `Practice: ${byId[only].short}` : 'Practice', track: only ? byId[only].track : '', cards, back: '#/practice', end: () => { setTimeout(() => sfx('win'), 100); return h('div', { class: 'endcard' }, h('h1', { class: 'ask' }, 'Round finished'), h('div', { class: 'tiles' }, score.recall ? h('div', { class: 'tile' }, h('b', {}, score.recall), h('span', {}, 'recalled')) : null, score.n ? h('div', { class: 'tile' }, h('b', {}, `${score.right} of ${score.n}`), h('span', {}, 'problems right')) : null), h('p', { class: 'soft' }, score.n && score.right / score.n < 0.7 ? 'It felt hard, and that is when learning happens. Take a break, then try again.' : 'Questions you knew will wait longer before they return.'), h('div', { class: 'endacts' }, h('a', { class: 'btn primary main', href: '#/' }, 'Back to the map'), btn('Another round', () => { location.hash = '#/practice'; }, 'quiet'))); } }, onLeave);
}
export function practice(arg, onLeave) {
  if (arg === 'go' && (due().length || known().length)) return round(null, onLeave);
  if (byId[arg]) return round(arg, onLeave);
  const n = due().length, k = known(), days = Object.values(state.cards).map(c => c.due - today()).filter(d => d > 0).sort((a, b) => a - b);
  return h('div', { class: 'page' }, h('h1', {}, 'Practice'), h('div', { class: 'banner' }, h('div', {}, h('h2', {}, n ? `${n} ${n === 1 ? 'question is' : 'questions are'} ready to be recalled` : k.length ? 'Nothing to recall right now' : 'Practice opens with your first lesson'), h('p', {}, n ? 'Remembering just before you forget is what makes it last. New problems are mixed in.' : k.length ? `${days.length ? `The next one comes ${days[0] === 1 ? 'tomorrow' : `in ${days[0]} days`}. ` : ''}You can always solve fresh problems.` : 'Go through the Discover stage of a lesson and its problems appear here.')), n || k.length ? h('a', { class: 'btn primary main', href: '#/practice/go' }, n ? 'Start' : 'Mixed problems') : h('a', { class: 'btn primary main', href: '#/' }, 'To the map')),
    k.length ? h('section', {}, h('h2', {}, 'By topic'), h('p', { class: 'soft' }, 'Every problem is made new, so you cannot learn the answers by heart. The three lights mean learned, practised and lasting.'), h('ul', { class: 'topics' }, k.map(l => { const d = state.drills[l.id]; return h('li', {}, h('a', { href: '#/practice/' + l.id, class: l.track }, icon(l.id), h('span', {}, h('b', {}, l.short), d ? `${d.right} of ${d.n} right` : 'not practised yet'), pips(strength(state, l, cardsOf(l))))); }))) : null);
}
// Ten mixed questions from one unit. Eight right and the unit counts as passed.
export function checkpoint(id, onLeave) {
  const u = unitById[id], ls = u.ids.map(x => byId[x]), seen = new Set(), wrong = {}; let right = 0;
  const mark = l => good => { if (good) right++; else wrong[l.id] = (wrong[l.id] || 0) + 1; }, bag = [];
  ls.forEach(l => { const w = shuffle(l.whys.map((x, i) => i)).slice(0, 2).map(i => { const [y, more] = brief(l.whys[i].a); return optionCard({ eyebrow: l.short, q: l.whys[i].q, o: l.play.whys[i], a: 0, y, more, mix: true }, mark(l)); }), t = shuffle(checks[l.id].filter(c => c.type !== 'num')).slice(0, 2).map(c => taskCard(c, { eyebrow: l.short }, mark(l))), dr = [0, 1].map(() => optionCard({ eyebrow: l.short, ...drillCard(l.id, seen).p }, mark(l))); bag.push([...w.slice(0, 1), ...dr.slice(0, 1), ...t.slice(0, 1), ...dr.slice(1), ...w.slice(1), ...t.slice(1)]); });
  const cards = []; for (let i = 0; cards.length < 10; i++) for (const b of bag) if (b[i] && cards.length < 10) cards.push(b[i]);
  return session({ title: `Checkpoint: ${u.name}`, track: u.track, cards: shuffle(cards), back: '#/', end: () => {
    const passed = right >= 8, old = state.units[id] || {}; state.units[id] = { best: Math.max(old.best || 0, right), passed: old.passed || passed, at: old.at || new Date().toISOString() }; log('checkpoint'); save();
    const i = units.indexOf(u), next = units[i + 1], badge = h('div', { class: 'seal ' + (passed ? 'on' : '') }, icon(passed ? 'check' : 'flag'), h('b', {}, `${right} of 10`)); if (passed) setTimeout(() => { sfx('win'); sparks(badge, 70); }, 250);
    return h('div', { class: 'endcard' }, badge, h('h1', { class: 'ask' }, passed ? `${u.name}: passed` : 'Not yet. Eight are needed.'), Object.keys(wrong).length ? [h('p', { class: 'soft' }, 'This is where you lost points:'), h('div', { class: 'surerow' }, Object.keys(wrong).map(x => h('a', { class: 'btn', href: '#/practice/' + x }, `Practise ${byId[x].short.toLowerCase()}`)))] : null, h('div', { class: 'endacts' }, passed && next ? h('a', { class: 'btn primary main', href: `#/lesson/${next.ids[0]}/1` }, `Next: ${next.name}`) : passed ? h('a', { class: 'btn primary main', href: '#/forge' }, 'Now invent something') : btn('Try again', () => { window.dispatchEvent(new HashChangeEvent('hashchange')); }, 'primary main'), h('a', { class: 'btn quiet', href: '#/' }, 'Back to the map')));
  } }, onLeave);
}
