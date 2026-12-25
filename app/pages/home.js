// The start page: the best thing to do now on a dark stage, what comes after it, how others do, and all subjects.
import { h, btn, inline } from '../ui.js';
import { icon } from '../icons.js';
import { state, save, today, me } from '../store.js';
import { levelName, lessons, lessonsOf, byId, tracks } from '../content/index.js';
import { STAGES } from '../core/state.js';
import { toRecall } from '../core/coach.js';
import { since, titleOf } from '../core/rating.js';
import { films } from '../films.js';
import { preview, screen, loop } from '../film.js';
import { rating, gain, num, signed, nowIn, pointsIn } from '../rank.js';
import { known, isDone, moves, moveRow, subjectCard, ROUND } from '../subjects.js';
import { everyone } from './compare.js';
import { daySquares } from '../calendar.js';
import { hasUpdate, update, onChange } from '../install.js';
// The topics that want to be recalled today.
export const due = () => toRecall(state, today(), known().map(l => l.id));

// The topics of the next recall. The full part of a bar would still be there in a month, the pale part is what a recall saves.
const fading = () => h('ul', { class: 'fadelist' }, due().slice(0, ROUND).map(({ id, worth }) => { const now = Math.max(nowIn(id), pointsIn(id), 1); return h('li', { class: byId[id].track }, icon(id), h('b', {}, byId[id].short), h('span', {}, gain(worth) ? `+${gain(worth)}` : 'keeps it'), h('span', { class: 'rbar', 'aria-hidden': 'true' }, h('i', { style: `width:${now}%;--left:${Math.round(pointsIn(id) / now * 100)}%` }))); }));
// The best thing to do now. The picture belongs to it: the topics that fade, what is built, or a scene from the lesson.
const KIND = { recall: 'Keep what you know', shop: 'Workshop', design: 'Open challenge', set: 'Problem set', gate: 'Checkpoint', mistakes: 'Your mistakes', weak: 'Practice', gap: 'Practice' };
function stage(m, fresh, onLeave) {
  const l = m.lesson, L = l || byId[m.shop?.from || m.design?.from] || byId[m.topic] || byId[due()[0]?.id] || lessons[0], own = lessonsOf(L.track, L.level), begun = l && state.lessons[l.id]?.done?.guess; let pic;
  if (m.kind === 'recall' && due().length >= 3) pic = fading();
  else if (m.shop || m.design) { const { cv, g } = screen('Picture of what you will build', 480, 200); onLeave(loop(m.shop ? t => m.shop.draw(g, state.shops[m.shop.id]?.d || {}, t, () => true) : t => m.design.draw(g, t))); pic = cv; }
  else { const p = preview(films[L.id][l ? 0 : 1]); onLeave(p.stop); pic = p.el; }
  const about = fresh ? `Start at the very bottom. In ${lessons.length} lessons you climb from one atom to an AI model that runs on your own machine.` : l ? (begun ? `${m.about}.` : l.hook) : m.kind === 'shop' && !Object.keys(state.shops[m.shop.id]?.steps || {}).length ? m.shop.about : m.kind === 'design' && !state.designs[m.design.id] ? m.design.about : `${m.about}.`;
  return h('section', { class: `lead dark ${L.track}`, 'aria-label': 'What to do now' }, h('div', { class: 'leadpic' }, pic), h('div', { class: 'leadtext' },
    h('p', { class: 'eyebrow' }, l ? `${levelName(l.track, l.level)}, lesson ${own.indexOf(l) + 1} of ${own.length}` : KIND[m.kind]), h('h2', {}, l ? l.title : m.name.replace(/^(Problem set|Checkpoint): /, '')), h('p', {}, inline(about)),
    h('div', { class: 'leadacts' }, h('a', { class: 'btn primary main', href: m.href }, fresh ? 'Start with one atom' : m.go), fresh ? null : h('p', { class: 'leadgain' }, m.gain ? h('b', { class: 'pt' }, `+${m.gain}`) : null, h('span', {}, `${m.min} minutes`)))));
}
// Shown once, after the scale of the number has changed.
const changed = () => { const box = h('div', { class: 'newsbox' }, icon('progress'), h('p', {}, h('b', {}, 'Your number has a new scale. '), `It was ${num(state.rating.was)} and is ${num(rating())} now. What you know has not changed. The number starts at 0 and works a little like in chess: 800 is meant as average, 1,200 as above average, and 400 points more mean knowing about twice as much. `, h('a', { href: '#/progress/how' }, 'What the numbers mean')), btn('Got it', () => { delete state.rating.was; save(); box.remove(); }, 'small')); return box; };
// A new version that arrived while the app was open. Without the button it is used the next time the app starts.
function newer(onLeave) {
  const box = h('div', { class: 'newsbox' }), draw = () => { box.hidden = !hasUpdate(); if (hasUpdate()) box.replaceChildren(icon('replay'), h('p', {}, h('b', {}, 'A new version is ready. '), 'Your progress stays.'), btn('Update now', update)); };
  draw(); onLeave(onChange(draw)); return box;
}
const steps = () => h('section', { class: 'seven' }, h('h2', {}, 'How each lesson works'), h('ol', {}, STAGES.map(x => h('li', {}, icon(x.id), h('b', {}, x.name), h('span', {}, x.about)))));
// The people around the learner in the ranking, at most four of them.
function people() {
  if (!state.friends.length) return h('div', { class: 'invite' }, h('p', {}, h('b', {}, 'How much do others know?'), 'Send your card to somebody who has the app. Then you see each other here.'), h('a', { class: 'btn small', href: '#/compare' }, 'Compare'));
  const all = everyone(), at = all.findIndex(x => x.id === me().id), from = Math.max(0, Math.min(at - 1, all.length - 4));
  return h('ol', { class: 'people' }, all.slice(from, from + 4).map(x => { const own = x.id === me().id; return h('li', { class: own ? 'me' : null }, h('i', {}, x.place), h('b', {}, own ? 'You' : x.name, h('span', {}, titleOf(x.n).name)), h('strong', {}, num(x.n))); }));
}

export function home(onLeave) {
  const fresh = !state.rating.n && !Object.values(state.lessons).some(r => r.done?.guess) && !Object.keys(state.shops).length, list = moves(), then = fresh ? [] : list.slice(1, 5), day = state.log[today()] || {}, now = since(state.rating, today(), 1);
  if (then.length && then.length < 4 && lessons.some(isDone) && !day.forge) then.push({ kind: 'forge', name: 'Invent something', about: 'Three cards, one new combination', href: '#/forge', min: 2 });
  const head = (name, link) => h('div', { class: 'planhead' }, h('h2', {}, name), link);
  return h('div', { class: 'home' }, h('div', { class: 'todayhead' }, h('h1', {}, fresh ? 'Welcome' : 'Today'), h('span', {}, new Date().toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })), now.change ? h('b', { class: 'pt', 'aria-label': `Today ${signed(now.change)} points` }, `${signed(now.change)} today`) : null),
    newer(onLeave), list.length ? stage(list[0], fresh, onLeave) : null, state.rating.was ? changed() : null, fresh ? steps() : null,
    fresh ? null : h('div', { class: 'homecols' + (then.length ? '' : ' one') }, then.length ? h('section', { class: 'after-that' }, head('Up next'), h('ol', { class: 'moves' }, then.map(m => moveRow(m)))) : null,
      h('section', {}, head('People', state.friends.length ? h('a', { href: '#/compare' }, 'Compare') : null), people())),
    fresh ? null : daySquares(),
    h('section', { class: 'subjects', 'aria-label': 'Subjects' }, h('h2', {}, fresh ? 'Or start with the subject you like' : 'Subjects'), h('div', { class: 'subjectlist' }, tracks.map(t => subjectCard(t)))));
}
