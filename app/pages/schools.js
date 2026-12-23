// How far you would get in courses of well-known universities, lecture by lecture.
import { h } from '../ui.js';
import { icon } from '../icons.js';
import { tracks, byId } from '../content/index.js';
import { schools, courseName, READ_AT } from '../content/schools.js';
import { PROVEN } from '../core/state.js';
import { knownIn } from '../rank.js';
import { isDone } from '../subjects.js';
// Somebody is ready for a lecture when they know the ideas it starts from: learned here, or proven in another way.
const has = id => isDone(byId[id]) || knownIn(id) >= PROVEN, ready = x => x.ids.length > 0 && x.ids.every(has);
const lecture = (c, x) => h('li', { class: ready(x) ? 'ready' : x.ids.length ? null : 'absent' }, h('i', { role: 'img', 'aria-label': ready(x) ? 'You are ready' : x.ids.length ? 'Lessons are waiting' : 'Not in the app yet' }, ready(x) ? icon('check') : x.nr ?? ''),
  h('span', {}, c.direct ? h('a', { href: x.url, target: '_blank', rel: 'noopener noreferrer' }, x.name) : h('b', {}, x.name), x.ids.length ? h('span', { class: 'needslist' }, x.ids.map(id => h('a', { class: has(id) ? 'known' : null, href: `#/map/${byId[id].track}/${id}` }, byId[id].short))) : h('span', {}, 'Not in the app yet')));
function course(c) {
  const n = c.list.length, here = c.list.filter(x => x.ids.length).length, mine = c.list.filter(ready).length;
  return h('details', { class: 'course ' + c.track }, h('summary', {}, h('span', { class: 'coursename' }, h('b', {}, courseName(c)), h('span', {}, `${c.name}, ${c.who}`)), h('span', { class: 'coursecount' }, h('b', {}, mine), ` of ${n}`), h('span', { class: 'coursebar', role: 'img', 'aria-label': `You are ready for ${mine} of ${n}. ${here} start from a lesson of this app.` }, h('i', { class: 'mine', style: `width:${mine / n * 100}%` }), h('i', { class: 'here', style: `width:${(here - mine) / n * 100}%` }))),
    h('p', { class: 'soft' }, `${here} of ${n} ${c.each}s start from a lesson of this app. `, h('a', { href: c.url, target: '_blank', rel: 'noopener noreferrer' }, 'Open the course'), `, free of charge. Version of ${c.year}.`), h('ol', { class: 'lectures' }, c.list.map(x => lecture(c, x))));
}
export function courses() {
  const all = schools.flatMap(c => c.list), mine = all.filter(ready).length, here = all.filter(x => x.ids.length).length;
  return [h('section', { class: 'standbox' }, h('h2', { class: 'standbig' }, h('b', {}, mine), h('span', {}, `of ${all.length} lectures: you would be ready for them`)), h('p', { class: 'soft' }, `These are ${schools.length} courses of MIT, Stanford, Berkeley, Harvard and others. Ready means that you know the idea a lecture starts from. The lecture itself adds mathematics and exercises, and no app replaces that.`),
      h('p', { class: 'pairkey' }, h('span', {}, h('i', { class: 'mine' }), 'you are ready'), h('span', {}, h('i', { class: 'here' }), `a lesson is waiting (${here - mine})`), h('span', {}, h('i', { class: 'absent' }), 'not in the app yet'))),
    tracks.map(t => { const own = schools.filter(c => c.track === t.id); return own.length ? h('section', { class: t.id }, h('h2', {}, t.name), own.map(course)) : null; }), h('p', { class: 'soft' }, `The lists were read in ${READ_AT}.`)];
}
