// What the start page, the maps and the rating share: what comes next and why, the small picture of a map, and everything about one lesson at a glance.
import { h, s } from './ui.js';
import { icon } from './icons.js';
import { state, today, key } from './store.js';
import { tracks, trackById, units, unitById, unitsOf, lessonsOf, levelsOf, levelName, lessons, byId, needs } from './content/index.js';
import { shops } from './content/workshops/index.js';
import { problems } from './content/problems/index.js';
import { challenges, challengesFor } from './content/challenges/index.js';
import { handed, isBack } from './core/designs.js';
import { STAGES, doneCount, nextStage } from './core/state.js';
import { dayNumber } from './core/review.js';
import { SKILLS, started } from './core/rating.js';
import { toRecall, gaps, mistakes, promise, usual, designWorth, problemWorth } from './core/coach.js';
import { plan, wirePath } from './core/tree.js';
import { poolOf } from './content/bank.js';
import { deeper, courseName, lectureName } from './content/schools.js';
import { bar, dial, lights, kindList, pointsIn, nowIn, knownIn, topicOf, rating, gain, num, level, isFading } from './rank.js';

export const isDone = l => !!state.lessons[l.id]?.doneAt;
const begun = l => !isDone(l) && doneCount(state, l.id) > 0;
// Goes on where the learner was last. Only when that subject is finished, with all its levels, does another one come up.
export function nextLesson(track, level) {
  const last = byId[state.settings.at], list = track ? lessonsOf(track, level) : lessons, open = l => !isDone(l);
  if (last && (!track || last.track === track) && (!level || last.level === level)) { const same = lessonsOf(last.track, level), i = same.indexOf(last), found = begun(last) ? last : [...same.slice(i), ...same.slice(0, i)].find(open); if (found) return found; }
  return list.find(begun) || list.find(open);
}
// The workshop that waits: begun, or all lessons of its unit are learned.
export const nextShop = () => shops.find(w => !state.shops[w.id]?.doneAt && (Object.keys(state.shops[w.id]?.steps || {}).length || w.uses.every(x => isDone(byId[x]))));
// The open challenge that waits: begun, back with new numbers, or the workshop of its unit is finished.
export const nextDesign = () => { const at = c => { const r = state.designs[c.id]; return r && !handed(r) ? 3 : isBack(r, today()) ? 2 : !r && (state.shops[c.unit]?.doneAt || c.uses.every(x => isDone(byId[x]))) ? 1 : 0; }; return challenges.filter(at).sort((a, b) => at(b) - at(a))[0]; };
// Where building is trained: in a game first, then in an open challenge.
export const buildHref = l => { const c = challengesFor(l.id)[0], game = l.builds[0]; return c && (!game || topicOf(l.id)?.k.build?.[2]) ? '#/challenge/' + c.id : game ? '#/arcade/' + key(game) : '#/arcade'; }, trainBuild = () => { const c = nextDesign(); return c ? '#/challenge/' + c.id : '#/arcade'; };
export const known = () => lessons.filter(l => state.lessons[l.id]?.done?.discover || isDone(l) || topicOf(l.id)?.n >= 8);
// Open mistakes that can be asked again.
let all; const again = id => (all ||= new Set(lessons.flatMap(poolOf).map(t => t.id))).has(id);
export const openMistakes = (ids = known().map(l => l.id)) => mistakes(state, ids, again);
// Several topics in one line. Names that hold an "and" themselves would make it hard to read, so then there is only the first.
const names = ids => { const list = ids.map(id => byId[id].short), n = list.length <= 3 ? list.length : 2, some = n > 1 && list.slice(0, n).some(x => /,| and /.test(x)) ? 1 : n, rest = list.length - some; return rest ? `${list.slice(0, some).join(', ')} and ${rest} more` : some < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list.at(-1); };
// How many topics fit into one round of recall.
export const ROUND = 5;
// What is worth doing now, the best first. gain: about how many points it brings, first as points in topics, and at the end on the scale. min: about how many minutes it takes.
// Fading topics come before new ones, because recall keeps more knowledge per minute than anything else. After two new lessons on one day, practice is better than a third.
export function moves() {
  const day = today(), ids = known().map(l => l.id), list = [], due = toRecall(state, day, ids), some = due.slice(0, ROUND), learnedToday = lessons.filter(l => state.lessons[l.id]?.doneAt && dayNumber(new Date(state.lessons[l.id].doneAt)) === day).length, add = x => list.push(x);
  if (due.length) add({ kind: 'recall', name: `Recall ${names(some.map(x => x.id))}`, about: due.length > ROUND ? `${due.length} topics are fading, these first` : some.some(x => x.worth > 1) ? 'Fading. A recall brings the points back, and they stay longer' : 'One night has passed. A recall now makes it last', href: '#/practice/go', go: 'Start recall', gain: Math.max(1, some.reduce((a, x) => a + x.worth, 0)) + some.length, min: Math.max(2, Math.round(some.length * 1.4)), rank: 100 });
  const next = nextLesson(); if (next) { const k = doneCount(state, next.id); add({ kind: 'lesson', lesson: next, name: next.short, about: k ? `${STAGES[nextStage(state, next.id)].name}, stage ${nextStage(state, next.id) + 1} of ${STAGES.length}` : 'New lesson', href: stageHref(next), go: k ? 'Continue' : 'Start the lesson', gain: Math.max(5, usual(state) - pointsIn(next.id)), min: Math.max(3, Math.round(17 * (STAGES.length - k) / STAGES.length)), rank: k ? 90 : learnedToday >= 2 ? 45 : 80 }); }
  const shop = nextShop(); if (shop) { const k = Object.keys(state.shops[shop.id]?.steps || {}).length; add({ kind: 'shop', shop, name: shop.name, about: k ? `Workshop, step ${k + 1} of ${shop.steps.length}` : `Workshop, ${shop.time.toLowerCase()}`, href: '#/workshop/' + shop.id, go: k ? 'Continue' : 'Start the workshop', min: 40, rank: k ? 88 : 85 }); }
  const c = nextDesign(); if (c) { const r = state.designs[c.id], back = isBack(r, day); add({ kind: 'design', design: c, name: c.name, about: back ? 'Open challenge, back with new numbers' : r ? 'Open challenge, begun' : 'Open challenge: design it yourself', href: '#/challenge/' + c.id, go: back ? 'Design it again' : r ? 'Continue' : 'Start the challenge', gain: Math.max(1, Math.round(c.uses.reduce((a, x) => a + designWorth(topicOf(x), day), 0))), min: 40, rank: r && !back ? 87 : back ? 75 : 84 }); }
  // A problem set after the lessons of a unit, and again after a week.
  const set = Object.keys(problems).find(u => { const c = state.units[u]; return unitById[u].ids.every(x => isDone(byId[x])) && (!c?.sets || day - c.setDay >= 7); }); if (set) add({ kind: 'set', topic: unitById[set].ids[0], name: `Problem set: ${unitById[set].name}`, about: state.units[set]?.sets ? 'Other problems, with less help' : 'Problems that need several ideas at once', href: '#/problems/' + set, go: 'Start the set', gain: Math.max(1, Math.round(unitById[set].ids.reduce((a, x) => a + problemWorth(topicOf(x), day), 0))), min: 20, rank: state.units[set]?.sets ? 63 : 86 });
  const gate = units.find(u => !state.units[u.id]?.passed && u.ids.every(x => isDone(byId[x]))); if (gate) add({ kind: 'gate', name: `Checkpoint: ${gate.name}`, about: 'Ten hard questions about everything in this unit', href: '#/checkpoint/' + gate.id, go: 'Take it', min: 5, rank: 60 });
  const wrong = openMistakes(ids); if (wrong.length >= 3) add({ kind: 'mistakes', name: `Fix ${Math.min(10, wrong.length)} mistakes`, about: 'Wrong last time. Now you can get them right', href: '#/practice/mistakes', go: 'Fix them', gain: Math.round(Math.min(10, wrong.length) * 1.3), min: Math.max(2, Math.round(Math.min(10, wrong.length) * 0.4)), rank: 70 });
  const seen = new Set(some.map(x => x.id)), learned = lessons.filter(isDone).map(l => l.id);
  for (const id of learned.filter(id => knownIn(id) < 40 && !seen.has(id)).sort((a, b) => knownIn(a) - knownIn(b)).slice(0, 2)) { seen.add(id); add({ kind: 'weak', topic: id, name: `${byId[id].short} again`, about: `You would know only ${knownIn(id)} of 100 questions today`, href: '#/practice/' + id, go: 'Ten questions', gain: promise(topicOf(id), day), min: 4, rank: 65 }); }
  for (const g of gaps(state, day, learned, needs).filter(g => g.skill !== 'build').slice(0, 12)) { if (seen.has(g.id) || list.filter(x => x.kind === 'gap').length >= 3) continue; seen.add(g.id); add({ kind: 'gap', topic: g.id, skill: g.skill, name: `${SKILLS[g.skill].name}: ${byId[g.id].short}`, about: g.tested ? `${g.has} of 100 so far. ${g.above > 1 ? `${g.above} later topics build on it` : SKILLS[g.skill].about}` : 'Not shown yet', href: `#/practice/${g.id}/${g.skill}`, go: 'Train it', gain: Math.max(2, Math.round(g.miss * 0.35)), min: 4, rank: 50 - list.length }); }
  for (const m of list) if (m.gain) m.gain = Math.max(1, gain(m.gain)); return list.sort((a, b) => b.rank - a.rank);
}
// One line of such a list.
export const moveRow = (m, cls = '') => h('li', { class: cls || null }, h('a', { href: m.href, class: byId[m.topic || m.lesson?.id || m.shop?.from || m.design?.from]?.track }, h('i', {}, icon({ recall: 'leaf', lesson: m.lesson?.id, shop: 'bench', design: 'invent', set: 'calc', gate: 'flag', mistakes: 'replay', weak: 'dig', gap: 'up', forge: 'invent' }[m.kind])), h('span', { class: 'movetext' }, h('b', {}, m.name), h('span', {}, m.about)), h('span', { class: 'movegain' }, m.gain ? h('b', {}, `+${m.gain}`) : null, h('span', {}, `${m.min} min`))));
export const stageHref = l => `#/lesson/${l.id}/${Math.max(0, nextStage(state, l.id)) + 1}`;

// A row of links that can be wider than the screen starts where the open one is.
const centred = el => { requestAnimationFrame(() => { const on = el.querySelector('[aria-current]'); if (on) el.scrollLeft = on.offsetLeft - el.offsetLeft - (el.clientWidth - on.offsetWidth) / 2; }); return el; };
// Links to the parts of a page, the open one marked. list: [[address, name]].
const partTabs = (list, current, label) => centred(h('nav', { class: 'parttabs', 'aria-label': label }, list.map(([href, name]) => h('a', { href, 'aria-current': href === current ? 'page' : null }, name))));
// The head of a page with several parts: its name, and the parts as tabs.
const PARTS = { Build: [['#/build', 'Projects'], ['#/arcade', 'Games'], ['#/forge', 'Ideas']], Rating: [['#/progress', 'Overview'], ['#/progress/topics', 'Topics'], ['#/progress/memory', 'Memory'], ['#/compare', 'Compare'], ['#/progress/how', 'How it works']] };
export const pageHead = (name, current) => h('div', { class: 'pagehead' }, h('h1', {}, name), partTabs(PARTS[name], current, `Parts of ${name}`));
// Links to all subjects, the open one marked. href(id) says where each one leads; all adds a link for everything.
export function subjectTabs(current, href, all = null) {
  return centred(h('nav', { class: 'subjecttabs', 'aria-label': 'Subjects' }, [...(all ? [{ id: '', name: all }] : []), ...tracks].map(t => h('a', { href: href(t.id), class: t.id || 'all', 'aria-current': t.id === current ? 'page' : null }, t.icon ? icon(t.icon) : null, t.name))));
}

// The map of a subject lying on its side, small. It lights up from the left with every lesson. Only the part around the next lesson is shown.
function miniMap(track, level) {
  const p = plan(unitsOf(track, level), needs, { width: 78, row: 34, gate: 20, head: 12 }), next = nextLesson(track, level), on = id => isDone(byId[id]), lit = w => w.kind === 'trunk' || w.kind === 'exit' ? !!state.units[w.unit]?.passed : w.kind === 'root' ? on(w.b) : on(w.a) && (!w.b || on(w.b));
  const wires = p.wires.map(w => s('path', { d: wirePath(w.from.x, w.from.y, w.to.x, w.to.y, 5, { far: 17 }), class: lit(w) ? 'live' : '' }));
  const parts = p.parts.map(q => s('rect', { x: q.x - 7, y: q.y - 7, width: 14, height: 14, rx: 4, class: on(q.id) ? 'live' : byId[q.id] === next ? 'next' : '' })), gates = p.gates.map(q => s('circle', { cx: q.x, cy: q.y, r: 4, class: state.units[q.id]?.passed ? 'live' : '' }));
  const here = p.parts.find(q => q.id === (next || lessonsOf(track, level).at(-1)).id), W = 300, from = Math.max(-6, Math.min(p.height - W + 6, p.height - here.y - W * 0.42));
  return s('svg', { class: 'minimap', viewBox: `${from} 0 ${W} ${p.width}`, preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' }, s('g', { transform: `matrix(0 1 -1 0 ${p.height} 0)` }, wires, gates, parts));
}
// The points are those of the whole subject. The picture and the count belong to the level where the learner is.
export function subjectCard(t) {
  const next = nextLesson(t.id), level = next?.level || levelsOf(t.id).at(-1), list = lessonsOf(t.id, level), n = list.filter(isDone).length, x = rating(lessonsOf(t.id).map(l => l.id));
  return h('a', { class: `subject ${t.id}`, href: '#/map/' + t.id }, h('span', { class: 'subjectname' }, h('b', {}, levelName(t.id, level)), x ? h('span', { class: 'subjectrate' }, num(x)) : null), h('span', { class: 'subjectmap' }, miniMap(t.id, level)), h('span', { class: 'subjecttext' }, h('span', { class: 'subjectnext' }, !next ? 'All topics learned' : n ? `Next: ${next.short}` : t.about), h('span', { class: 'subjectbar' }, bar(n / list.length), `${n} of ${list.length}`)));
}
// The lecture of a university that goes on where a lesson ends.
export const deeperLinks = (l, most = 1) => { const found = deeper(l.id, most); return found.length ? h('p', { class: 'godeeper' }, icon('school'), h('span', {}, 'Go deeper: ', found.map((x, i) => [i ? ' or ' : null, h('a', { href: x.lecture.url, target: '_blank', rel: 'noopener noreferrer' }, `${courseName(x.course)}, ${lectureName(x.course, x.lecture)}`)]))) : null; };

// One lesson at a glance: where you are in it, what it builds on, and what to do now.
export function lessonPanel(l) {
  const k = doneCount(state, l.id), done = isDone(l), i = nextStage(state, l.id), x = topicOf(l.id), base = (needs[l.id] || []).map(id => byId[id]), missing = base.filter(b => !isDone(b));
  const link = (text, href, cls = '') => h('a', { class: 'btn ' + cls, href }, text);
  return h('div', { class: `lessonpanel ${l.track}` },
    h('div', { class: 'panelhead' }, h('span', { class: `badge ${done ? 'full' : ''}` }, icon(l.id)), h('div', {}, h('p', { class: 'eyebrow' }, l.short), h('h2', {}, l.title)), started(x) ? dial(l.id, { size: 58 }) : null),
    h('ol', { class: 'stagerow', 'aria-label': 'Stages' }, STAGES.map((g, j) => { const ok = !!state.lessons[l.id]?.done?.[g.id]; return h('li', {}, h('a', { href: `#/lesson/${l.id}/${j + 1}`, class: ok ? 'done' : j === i && !done ? 'now' : '', title: g.about }, h('i', {}, icon(ok ? 'check' : g.id)), g.name)); })),
    started(x) ? h('p', { class: 'panelstate' }, h('span', {}, h('b', {}, level(l.id)[0].toUpperCase() + level(l.id).slice(1)), isFading(l.id) ? '. A recall now makes it last' : nowIn(l.id) > pointsIn(l.id) + 2 ? `. Today ${nowIn(l.id)}, in a month ${pointsIn(l.id)}` : ''), lights(l.id)) : null, x?.n >= 8 ? kindList(l.id) : null,
    base.length ? h('div', { class: 'buildson' }, h('span', {}, 'Builds on'), base.map(b => h('a', { href: `#/map/${b.track}/${b.id}`, class: `${b.track} ${isDone(b) ? 'known' : ''}` }, icon(isDone(b) ? 'check' : b.id), b.track === l.track ? b.short : `${b.short} (${trackById[b.track].name})`))) : null,
    missing.length && !k ? h('p', { class: 'soft hint' }, `It gets easier when you know ${missing.map(b => b.short).join(' and ')} first, but you can start right away.`) : null,
    h('div', { class: 'panelacts' }, done ? [link(isFading(l.id) ? 'Recall it' : 'Test yourself', '#/practice/' + l.id, 'primary main'), link('Sheet', '#/notes/' + l.id), link('Lesson again', `#/lesson/${l.id}/2`, 'quiet')] : [link(k ? `Continue with ${STAGES[i]?.name.toLowerCase()}` : 'Start', stageHref(l), 'primary main'), link('Sheet', '#/notes/' + l.id, 'quiet'), k ? null : link('I know it', `#/lesson/${l.id}/7`, 'quiet')]),
    deeperLinks(l));
}
