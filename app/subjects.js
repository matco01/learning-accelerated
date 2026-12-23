// What the start page and the maps share: what comes next, the small picture of a map, and everything about one lesson at a glance.
import { h, s } from './ui.js';
import { icon } from './icons.js';
import { state } from './store.js';
import { tracks, trackById, unitsOf, lessonsOf, lessons, byId, needs, cardsOf } from './content/index.js';
import { shops } from './content/workshops/index.js';
import { STAGES, doneCount, nextStage, strength } from './core/state.js';
import { plan, wirePath } from './core/tree.js';
import { pips } from './lesson.js';
import { rated, bar } from './rank.js';

export const isDone = l => !!state.lessons[l.id]?.doneAt;
const begun = l => !isDone(l) && doneCount(state, l.id) > 0;
// Goes on where the learner was last. Only when that subject is finished does another one come up.
export function nextLesson(track) {
  const last = byId[state.settings.at], list = track ? lessonsOf(track) : lessons;
  if (last && (!track || last.track === track)) { const same = lessonsOf(last.track), i = same.indexOf(last), found = begun(last) ? last : [...same.slice(i), ...same.slice(0, i)].find(l => !isDone(l)); if (found) return found; }
  return list.find(begun) || list.find(l => !isDone(l));
}
// The workshop that waits: begun, or all lessons of its unit are learned.
export const nextShop = () => shops.find(w => !state.shops[w.id]?.doneAt && (Object.keys(state.shops[w.id]?.steps || {}).length || w.uses.every(x => isDone(byId[x]))));
export const stageHref = l => `#/lesson/${l.id}/${Math.max(0, nextStage(state, l.id)) + 1}`;

// Links to all subjects, the open one marked. href(id) says where each one leads; all adds a link for everything.
export function subjectTabs(current, href, all = null) {
  const el = h('nav', { class: 'subjecttabs', 'aria-label': 'Subjects' }, [...(all ? [{ id: '', name: all }] : []), ...tracks].map(t => h('a', { href: href(t.id), class: t.id || 'all', 'aria-current': t.id === current ? 'page' : null }, t.icon ? icon(t.icon) : null, t.name)));
  requestAnimationFrame(() => { const on = el.querySelector('[aria-current]'); if (on) el.scrollLeft = on.offsetLeft - el.offsetLeft - (el.clientWidth - on.offsetWidth) / 2; }); return el;
}

// The map of a subject lying on its side, small. It lights up from the left with every lesson.
export function miniMap(track) {
  const p = plan(unitsOf(track), needs, { width: 78, row: 34, gate: 20, head: 12 }), next = nextLesson(track), on = id => isDone(byId[id]), lit = w => w.kind === 'trunk' || w.kind === 'exit' ? !!state.units[w.unit]?.passed : w.kind === 'root' ? on(w.b) : on(w.a) && (!w.b || on(w.b));
  const wires = p.wires.map(w => s('path', { d: wirePath(w.from.x, w.from.y, w.to.x, w.to.y, 5, { far: 17 }), class: lit(w) ? 'live' : '' }));
  const parts = p.parts.map(q => s('rect', { x: q.x - 7, y: q.y - 7, width: 14, height: 14, rx: 4, class: on(q.id) ? 'live' : byId[q.id] === next ? 'next' : '' })), gates = p.gates.map(q => s('circle', { cx: q.x, cy: q.y, r: 4, class: state.units[q.id]?.passed ? 'live' : '' }));
  return s('svg', { class: 'minimap', viewBox: `0 0 ${p.height} ${p.width}`, preserveAspectRatio: 'xMinYMid meet', 'aria-hidden': 'true' }, s('g', { transform: `matrix(0 1 -1 0 ${p.height} 0)` }, wires, gates, parts));
}
export function subjectCard(t) {
  const list = lessonsOf(t.id), n = list.filter(isDone).length, x = state.rating.subjects?.[t.id], next = nextLesson(t.id);
  return h('a', { class: `subject ${t.id}`, href: '#/map/' + t.id }, h('span', { class: 'subjectmap dark' }, miniMap(t.id)), h('span', { class: 'subjecttext' }, h('span', { class: 'subjectname' }, h('b', {}, t.name), x?.n ? h('span', { class: 'subjectrate' }, rated(x)) : null), h('span', { class: 'soft' }, n || !next ? (next ? `Next: ${next.short}` : 'All topics learned') : t.about), h('span', { class: 'subjectbar' }, bar(n / list.length), `${n} of ${list.length} topics`)));
}

// One lesson at a glance: where you are in it, what it builds on, and what to do now.
export function lessonPanel(l) {
  const k = doneCount(state, l.id), done = isDone(l), i = nextStage(state, l.id), x = state.rating.topics[l.id], base = (needs[l.id] || []).map(id => byId[id]), missing = base.filter(b => !isDone(b));
  const link = (text, href, cls = '') => h('a', { class: 'btn ' + cls, href }, text);
  return h('div', { class: `lessonpanel ${l.track}` },
    h('div', { class: 'panelhead' }, h('span', { class: `badge ${done ? 'full' : ''}` }, icon(l.id)), h('div', {}, h('p', { class: 'eyebrow' }, l.short), h('h2', {}, l.title))),
    h('ol', { class: 'stagerow', 'aria-label': 'Stages' }, STAGES.map((g, j) => { const ok = !!state.lessons[l.id]?.done?.[g.id]; return h('li', {}, h('a', { href: `#/lesson/${l.id}/${j + 1}`, class: ok ? 'done' : j === i && !done ? 'now' : '', title: g.about }, h('i', {}, icon(ok ? 'check' : g.id)), g.name)); })),
    done ? h('p', { class: 'panelstate' }, h('span', {}, 'Your grasp of it: ', h('b', {}, rated(x))), pips(strength(state, l, cardsOf(l)))) : null,
    base.length ? h('div', { class: 'buildson' }, h('span', {}, 'Builds on'), base.map(b => h('a', { href: `#/map/${b.track}/${b.id}`, class: `${b.track} ${isDone(b) ? 'known' : ''}` }, icon(isDone(b) ? 'check' : b.id), b.track === l.track ? b.short : `${b.short} (${trackById[b.track].name})`))) : null,
    missing.length && !k ? h('p', { class: 'soft hint' }, `It gets easier when you know ${missing.map(b => b.short).join(' and ')} first, but you can start right away.`) : null,
    h('div', { class: 'panelacts' }, done ? [link('Test yourself', '#/practice/' + l.id, 'primary main'), link('Sheet', '#/notes/' + l.id), link('Lesson again', `#/lesson/${l.id}/2`, 'quiet')] : [link(k ? `Continue with ${STAGES[i]?.name.toLowerCase()}` : 'Start', stageHref(l), 'primary main'), link('Sheet', '#/notes/' + l.id, 'quiet')]));
}
