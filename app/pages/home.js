// The map: from a single atom at the bottom to AI at the top. The current climbs as far as you have learned.
import { h, s, fill, inline, btn, calm } from '../ui.js';
import { icon } from '../icons.js';
import { state, save, today } from '../store.js';
import { units, lessons, byId, tracks, allCards, cardsOf } from '../content/index.js';
import { STAGES, doneCount, nextStage, strength } from '../core/state.js';
import { dueCards } from '../core/review.js';
import { films } from '../films.js';
import { preview } from '../film.js';
import { pips } from '../lesson.js';
import { rankCard, rated } from '../rank.js';
export const due = () => dueCards(state.cards, today()).filter(id => allCards[id]);
export const nextLesson = () => lessons.find(l => state.lessons[l.id] && !state.lessons[l.id].doneAt && doneCount(state, l.id) > 0) || lessons.find(l => !state.lessons[l.id]?.doneAt);
const ROW = 104, XS = [40, 84, 128, 84];
const xOf = i => XS[i % 4];

function trace(rows, lit) {
  const H = rows.length * ROW, y = i => H - ROW / 2 - i * ROW, seg = (a, b, i) => { const x1 = xOf(a), x2 = xOf(b), y1 = y(i), y2 = y(i + 1), d = Math.abs(x2 - x1), m = (y1 + y2) / 2; return `M${x1} ${y1}V${m + d / 2}L${x2} ${m - d / 2}V${y2}`; };
  const all = rows.slice(0, -1).map((r, i) => [seg(r.n, rows[i + 1].n, i), rows[i].lit && rows[i + 1].lit, rows[i].lit]);
  return s('svg', { class: 'trace', viewBox: `0 0 168 ${H}`, width: 168, height: H, 'aria-hidden': 'true' }, all.map(([d, on, half]) => [s('path', { d, class: 'track' }), on || half ? s('path', { d, class: on ? 'live' : 'live next', pathLength: 100 }) : null, on ? s('path', { d, class: 'spark', pathLength: 100 }) : null]));
}
export function home(onLeave) {
  const next = nextLesson(), n = due().length, fresh = !Object.values(state.lessons).some(r => r.done?.guess), day = state.log[today()] || {}, root = h('div', { class: 'home' });
  let count = 0; const order = Object.fromEntries(lessons.map((l, i) => [l.id, i]));
  const unitView = u => {
    const ls = u.ids.map(id => byId[id]), done = ls.filter(l => state.lessons[l.id]?.doneAt).length, cp = state.units[u.id], all = done === ls.length;
    const rows = ls.map((l, i) => ({ n: count + i, l, lit: !!state.lessons[l.id]?.doneAt })); rows.push({ n: count + ls.length, cp: true, lit: !!cp?.passed }); count += rows.length;
    const nodes = rows.map(r => {
      if (r.cp) return h('a', { class: `row gatekeeper ${cp?.passed ? 'done' : ''}`, href: '#/checkpoint/' + u.id, style: `--x:${xOf(r.n)}px` }, h('span', { class: 'node flag' }, icon('flag')), h('span', { class: 'rowtext' }, h('b', {}, 'Checkpoint'), h('span', {}, cp?.passed ? `Passed with ${cp.best} of 10` : all ? 'Ten mixed questions. You are ready.' : 'Know this already? Try it.')));
      const l = r.l, k = doneCount(state, l.id), st = strength(state, l, cardsOf(l)), here = l === next;
      return h('a', { class: `row ${r.lit ? 'done' : k ? 'begun' : ''} ${here ? 'here' : ''}`, href: r.lit ? '#/notes/' + l.id : `#/lesson/${l.id}/${Math.max(0, nextStage(state, l.id)) + 1}`, style: `--x:${xOf(r.n)}px;--p:${r.lit ? 100 : k / 6 * 100}`, 'aria-current': here ? 'step' : null }, h('span', { class: 'node' }, icon(l.id)), h('span', { class: 'rowtext' }, h('b', {}, l.short), h('span', {}, l.title), here ? h('em', {}, k ? `Continue with ${STAGES[nextStage(state, l.id)]?.name.toLowerCase()}` : fresh ? 'Start here' : 'Up next') : st.learned ? h('span', { class: 'rowstate' }, pips(st), state.rating.topics[l.id] ? h('span', { class: 'rowrate' }, rated(state.rating.topics[l.id])) : null) : null), r.lit ? h('span', { class: 'rowsheet' }, icon('book'), 'Sheet') : null);
    });
    return h('section', { class: `unit ${u.track} u-${u.id}`, 'aria-label': u.name }, h('header', {}, h('h2', {}, u.name), h('p', {}, u.about), h('span', { class: 'count' }, `${done} of ${ls.length}`)), h('div', { class: 'rows' }, trace(rows), h('div', { class: 'nodes' }, [...nodes].reverse())));
  };
  const views = units.map(u => [u, unitView(u)]);
  const map = h('div', { class: 'map' }, [...views].reverse().map(([u, v], i, a) => [i === 0 || a[i - 1][0].track !== u.track ? h('div', { class: 'floor ' + u.track }, h('b', {}, tracks.find(t => t.id === u.track).name), h('span', {}, tracks.find(t => t.id === u.track).about)) : null, v]), h('p', { class: 'ground' }, 'You start here, with one atom'));
  // Today: one clear thing to do, and what comes after it.
  const steps = [];
  if (n || day.recall) steps.push({ done: !n, name: n ? `Recall ${n} ${n === 1 ? 'question' : 'questions'}` : 'Recall', about: n ? 'Do this first, it keeps the old things alive' : 'Done for today', href: '#/practice/go', go: 'Start recall' });
  if (next) { const k = doneCount(state, next.id); steps.push({ done: false, lesson: next, name: next.short, about: k ? `${STAGES[nextStage(state, next.id)].name}, stage ${nextStage(state, next.id) + 1} of 6` : 'New lesson, about 15 minutes', href: `#/lesson/${next.id}/${nextStage(state, next.id) + 1}`, go: k ? 'Continue' : fresh ? 'Start with one atom' : 'Start the lesson' }); }
  if (Object.values(state.lessons).some(r => r.doneAt)) steps.push({ done: !!day.forge, name: 'Forge one idea', about: 'Two minutes, three cards', href: '#/forge', go: 'Open the forge' });
  const lead = steps.find(x => !x.done) || steps[0], side = h('aside', { class: 'today' });
  if (!fresh) side.append(rankCard());
  if (lead) {
    const L = lead.lesson || next, pic = L && preview(films[L.id][lead.lesson ? 0 : 1]); if (pic) onLeave(pic.stop);
    side.append(h('div', { class: `lead ${L?.track || ''}` }, pic ? h('div', { class: 'leadpic' }, pic.el) : null, h('div', { class: 'leadtext' }, h('h2', {}, lead.lesson ? lead.lesson.title : lead.name), h('p', {}, lead.lesson ? inline(fresh ? 'Start at the very bottom. In 28 lessons you climb from one atom to an AI model that runs on your own machine.' : lead.about) : lead.about), h('a', { class: 'btn primary main', href: lead.href }, lead.go))));
    if (steps.length > 1) side.append(h('div', { class: 'plan' }, h('h3', {}, 'Today'), h('ol', {}, steps.map(x => h('li', { class: x.done ? 'done' : x === lead ? 'now' : '' }, h('a', { href: x.href }, h('i', {}, x.done ? icon('check') : null), h('span', {}, h('b', {}, x.name), x.about)))))));
  }
  if (fresh) side.append(h('div', { class: 'plan how' }, h('h3', {}, 'How each lesson works'), h('ol', {}, STAGES.map(x => h('li', {}, h('span', { class: 'howrow' }, icon(x.id), h('span', {}, h('b', {}, x.name), x.about)))))));
  root.append(h('h1', { class: 'sr' }, 'Your map'), map, side);
  requestAnimationFrame(() => { if (!root.isConnected) return; const el = root.querySelector('.row.here') || root.querySelector('.ground'); if (el && innerWidth > 960) { const b = el.getBoundingClientRect(); window.scrollTo({ top: scrollY + b.top - innerHeight * 0.55, behavior: 'instant' }); } });
  return root;
}
