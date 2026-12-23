// The start page: the best thing to do now, where you stand, what comes after it, and all subjects.
import { h, btn, inline } from '../ui.js';
import { icon } from '../icons.js';
import { state, save, today } from '../store.js';
import { tracks, trackById, lessons, lessonsOf, byId } from '../content/index.js';
import { STAGES } from '../core/state.js';
import { toRecall } from '../core/coach.js';
import { since } from '../core/rating.js';
import { films } from '../films.js';
import { preview } from '../film.js';
import { rankStrip, rating, num, signed } from '../rank.js';
import { known, isDone, moves, moveRow, subjectCard } from '../subjects.js';
// The topics that want to be recalled today.
export const due = () => toRecall(state, today(), known().map(l => l.id));

// The best thing to do now, on a dark stage. The picture belongs to it: a scene from the lesson, or from the first topic to recall.
function stage(m, fresh, onLeave) {
  const l = m.lesson, L = l || byId[m.shop?.from || m.design?.from] || byId[m.topic] || byId[due()[0]?.id] || lessons[0], pic = preview(films[L.id][l ? 0 : 1]), own = lessonsOf(L.track), begun = l && state.lessons[l.id]?.done?.guess; onLeave(pic.stop);
  const about = fresh ? `Start at the very bottom. In ${lessons.length} lessons you climb from one atom to an AI model that runs on your own machine.` : l ? (begun ? `${m.about}.` : l.hook) : m.kind === 'shop' && !Object.keys(state.shops[m.shop.id]?.steps || {}).length ? m.shop.about : m.kind === 'design' && !state.designs[m.design.id] ? m.design.about : `${m.about}.`;
  return h('section', { class: `lead dark ${L.track}`, 'aria-label': 'What to do now' }, h('div', { class: 'leadpic' }, pic.el), h('div', { class: 'leadtext' },
    h('p', { class: 'eyebrow' }, l ? `${trackById[l.track].name}, lesson ${own.indexOf(l) + 1} of ${own.length}` : 'Best thing to do now'), h('h2', {}, l ? l.title : m.name), h('p', {}, inline(about)),
    h('div', { class: 'leadacts' }, h('a', { class: 'btn primary main', href: m.href }, fresh ? 'Start with one atom' : m.go), fresh ? null : h('p', { class: 'leadgain' }, m.gain ? h('b', {}, `+${m.gain} points`) : null, h('span', {}, `${m.min} minutes`)))));
}
// Shown once, after the meaning of the number has changed.
const changed = () => { const box = h('div', { class: 'newsbox' }, icon('progress'), h('p', {}, h('b', {}, 'Your number counts differently now. '), `It was ${num(state.rating.was)} and is ${num(rating())}. Nothing you know is lost, but creating counts more: 22 of the 100 points of a topic now come from open challenges, where you design something of your own. Calculating counts more too, and knowing facts less.`), btn('Got it', () => { delete state.rating.was; save(); box.remove(); }, 'small')); return box; };
const steps = () => h('section', { class: 'seven' }, h('h2', {}, 'How each lesson works'), h('ol', {}, STAGES.map(x => h('li', {}, icon(x.id), h('b', {}, x.name), h('span', {}, x.about)))));

export function home(onLeave) {
  const fresh = !state.rating.n && !Object.values(state.lessons).some(r => r.done?.guess) && !Object.keys(state.shops).length, list = moves(), then = fresh ? [] : list.slice(1, 5), day = state.log[today()] || {}, now = since(state.rating, today(), 1);
  if (then.length && then.length < 4 && lessons.some(isDone) && !day.forge) then.push({ kind: 'forge', name: 'Forge one idea', about: 'Three cards, one new combination', href: '#/forge', min: 2 });
  return h('div', { class: 'home' }, h('h1', { class: 'sr' }, 'Learn'), list.length ? stage(list[0], fresh, onLeave) : null, state.rating.was ? changed() : null, fresh ? steps() : rankStrip(),
    h('div', { class: 'homecols' + (then.length ? '' : ' one') }, then.length ? h('section', { class: 'after-that' }, h('div', { class: 'planhead' }, h('h2', {}, 'After that'), now.change ? h('span', { class: 'soft' }, `Today ${signed(now.change)}`) : null), h('ol', { class: 'moves' }, then.map(m => moveRow(m)))) : null,
      h('section', { class: 'subjects', 'aria-label': 'Subjects' }, h('h2', {}, fresh ? 'Or start with the subject you like' : 'Subjects'), h('div', { class: 'subjectlist' }, tracks.map(t => subjectCard(t, !fresh || innerWidth <= 760))))));
}
