// The start page: go on where you were, what today still needs, and all subjects.
import { h, inline } from '../ui.js';
import { icon } from '../icons.js';
import { state, today } from '../store.js';
import { allCards, tracks, lessons, byId } from '../content/index.js';
import { STAGES, doneCount, nextStage } from '../core/state.js';
import { dueCards } from '../core/review.js';
import { films } from '../films.js';
import { preview } from '../film.js';
import { rankCard } from '../rank.js';
import { nextLesson, nextShop, stageHref, subjectCard } from '../subjects.js';
export const due = () => dueCards(state.cards, today()).filter(id => allCards[id]);

export function home(onLeave) {
  const next = nextLesson(), n = due().length, fresh = !Object.values(state.lessons).some(r => r.done?.guess), day = state.log[today()] || {};
  // Today: one clear thing to do, and what comes after it.
  const steps = [];
  if (n || day.recall) steps.push({ done: !n, name: n ? `Recall ${n} ${n === 1 ? 'question' : 'questions'}` : 'Recall', about: n ? 'Do this first, it keeps the old things alive' : 'Done for today', href: '#/practice/go', go: 'Start recall' });
  const shop = nextShop(); if (shop) { const k = Object.keys(state.shops[shop.id]?.steps || {}).length; steps.push({ done: false, name: shop.name, about: k ? `Workshop, step ${k + 1} of ${shop.steps.length}` : `Workshop, ${shop.time.toLowerCase()}`, long: k ? null : shop.about, pic: byId[shop.from], href: '#/workshop/' + shop.id, go: k ? 'Continue' : 'Start the workshop' }); }
  if (next) { const k = doneCount(state, next.id); steps.push({ done: false, lesson: next, name: next.short, about: k ? `${STAGES[nextStage(state, next.id)].name}, stage ${nextStage(state, next.id) + 1} of 6` : 'New lesson, about 15 minutes', href: stageHref(next), go: k ? 'Continue' : fresh ? 'Start with one atom' : 'Start the lesson' }); }
  if (Object.values(state.lessons).some(r => r.doneAt)) steps.push({ done: !!day.forge, name: 'Forge one idea', about: 'Two minutes, three cards', href: '#/forge', go: 'Open the forge' });
  const lead = steps.find(x => !x.done) || steps[0], side = h('aside', { class: 'today' });
  if (lead) {
    const L = lead.lesson || lead.pic || next, pic = L && preview(films[L.id][lead.lesson ? 0 : 1]); if (pic) onLeave(pic.stop);
    side.append(h('div', { class: `lead ${L?.track || ''}` }, pic ? h('div', { class: 'leadpic' }, pic.el) : null, h('div', { class: 'leadtext' }, h('h2', {}, lead.lesson ? lead.lesson.title : lead.name), h('p', {}, lead.lesson ? inline(fresh ? `Start at the very bottom. In ${lessons.length} lessons you climb from one atom to an AI model that runs on your own machine.` : lead.about) : lead.long || lead.about), h('a', { class: 'btn primary main', href: lead.href }, lead.go))));
    if (steps.length > 1) side.append(h('div', { class: 'plan' }, h('h3', {}, 'Today'), h('ol', {}, steps.map(x => h('li', { class: x.done ? 'done' : x === lead ? 'now' : '' }, h('a', { href: x.href }, h('i', {}, x.done ? icon('check') : null), h('span', {}, h('b', {}, x.name), x.about)))))));
  }
  if (!fresh) side.append(rankCard());
  if (fresh) side.append(h('div', { class: 'plan how' }, h('h3', {}, 'How each lesson works'), h('ol', {}, STAGES.map(x => h('li', {}, h('span', { class: 'howrow' }, icon(x.id), h('span', {}, h('b', {}, x.name), x.about)))))));
  return h('div', { class: 'home' }, h('h1', { class: 'sr' }, 'Learn'), side, h('section', { class: 'subjects', 'aria-label': 'Subjects' }, h('h2', {}, fresh ? 'Or start with the subject you like' : 'Subjects'), tracks.map(subjectCard)));
}
