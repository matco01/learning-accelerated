// The map of one subject, or of one of its levels: a tree like a circuit board. The first lesson is at the bottom, and every wire says "builds on".
import { h, s, fill, calm } from '../ui.js';
import { icon } from '../icons.js';
import { state, today } from '../store.js';
import { trackById, unitsOf, unitById, lessonsOf, levelsOf, levelName, levelText, byId, needs } from '../content/index.js';
import { shopById } from '../content/workshops/index.js';
import { challengeById, challengesOf } from '../content/challenges/index.js';
import { problems } from '../content/problems/index.js';
import { bestRun, handed, isBack } from '../core/designs.js';
import { STAGES, doneCount, nextStage } from '../core/state.js';
import { plan, wirePath, crossing } from '../core/tree.js';
import { rating, num, lights, pointsIn, isFading } from '../rank.js';
import { dialog } from '../sheet.js';
import { isDone, nextLesson, subjectTabs, lessonPanel } from '../subjects.js';

// What stands between the lessons of a unit and its checkpoint: the problem set, the workshop, then the open challenges.
const stations = Object.fromEntries(Object.keys(shopById).concat(Object.keys(problems), Object.values(challengeById).map(c => c.unit)).map(u => [u, [...(problems[u] ? [{ kind: 'set', id: u }] : []), ...(shopById[u] ? [{ kind: 'shop', id: u }] : []), ...challengesOf(u).map(c => ({ kind: 'design', id: c.id }))]]));
// open: the lesson that is shown, or the number of a level. Without it, the level where the learner is.
export function map(id, open, onLeave) {
  const t = trackById[id], levels = levelsOf(id), level = levels.includes(+open) ? +open : byId[open]?.track === id ? byId[open].level : nextLesson(id)?.level || levels.at(-1), name = levelName(id, level), up = levels.find(n => n > level); if (!byId[open]) open = null;
  const units = unitsOf(id, level), list = lessonsOf(id, level), next = nextLesson(id, level), learned = list.filter(isDone).length, mine = rating(list.map(l => l.id)), wide = matchMedia('(min-width:1061px)');
  let chosen = byId[open]?.track === id ? byId[open] : next || list[list.length - 1], width = 0, first = true;
  const tree = h('div', { class: 'skilltree', role: 'group', 'aria-label': `Map of ${name}` }), side = h('aside', { class: 'mapside' });
  const show = l => { chosen = l; tree.querySelectorAll('.mappart').forEach(e => e.classList.toggle('chosen', e.dataset.id === l.id)); if (wide.matches) fill(side, lessonPanel(l)); else { const panel = lessonPanel(l); panel.tabIndex = -1; dialog('bottomsheet', l.short, null, panel); panel.focus({ preventScroll: true }); } };

  const lessonPart = (p, roomy) => {
    const l = byId[p.id], k = doneCount(state, l.id), done = isDone(l), here = l === next, fading = isFading(l.id), fresh = !learned && !k;
    return h('button', { type: 'button', class: `mappart ${done ? 'done' : k ? 'begun' : ''} ${here ? 'here' : ''} ${fading ? 'fading' : ''}`, 'data-id': l.id, style: `left:${p.x}px;top:${p.y}px;max-width:${Math.round(Math.min(p.room, roomy ? 250 : 158))}px;--p:${done ? 100 : k / STAGES.length * 100}`, 'aria-current': here ? 'step' : null, onclick: () => show(l) },
      h('span', { class: 'knob' }, icon(l.id)), h('span', { class: 'plate' }, h('b', {}, l.short), roomy && (here || !learned && !k && list.indexOf(l) < 1) ? h('span', { class: 'question' }, l.title) : null,
        here ? h('em', {}, k ? `Continue: ${STAGES[nextStage(state, l.id)]?.name.toLowerCase()}` : fresh ? 'Start here' : 'Up next') : done ? h('span', { class: 'partstate' }, lights(l.id), h('span', {}, pointsIn(l.id)), fading ? icon('leaf') : null) : null));
  };
  const gatePart = p => { const c = state.units[p.id], ready = unitById[p.id].ids.every(x => isDone(byId[x])); return h('a', { class: `gatepill ${c?.passed ? 'done' : ready ? 'ready' : ''}`, href: '#/checkpoint/' + p.id, style: `left:${p.x}px;top:${p.y}px` }, icon(c?.passed ? 'check' : 'flag'), h('span', {}, h('b', {}, 'Checkpoint'), c?.passed ? `passed, ${c.best} of 10` : ready ? 'you are ready' : 'know it already? try it')); };
  const finished = p => p.kind === 'set' ? !!state.units[p.id]?.sets : p.kind === 'shop' ? !!state.shops[p.id]?.doneAt : !!state.designs[p.id]?.runs.length;
  const benchPart = p => p.kind === 'design' ? designPart(p) : p.kind === 'set' ? setPart(p) : shopPart(p);
  const setPart = p => { const c = state.units[p.id], ready = unitById[p.id].ids.every(x => isDone(byId[x])); return h('a', { class: `benchpill ${c?.sets ? 'done' : ready ? 'ready' : ''}`, href: '#/problems/' + p.id, style: `left:${p.x}px;top:${p.y}px` }, icon('calc'), h('span', {}, h('span', {}, 'Problem set'), h('b', {}, 'Several ideas at once'), h('span', {}, c?.sets ? `${c.sets} solved` : ready ? 'you are ready' : 'after these lessons'))); };
  const designPart = p => { const c = challengeById[p.id], r = state.designs[p.id], best = bestRun(r), missing = c.uses.filter(x => !isDone(byId[x])), ready = best || state.shops[p.unit]?.doneAt || !missing.length; return h('a', { class: `benchpill ${best ? 'done' : ready || r ? 'ready' : ''}`, href: '#/challenge/' + p.id, style: `left:${p.x}px;top:${p.y}px` }, icon('invent'), h('span', {}, h('span', {}, 'Open challenge'), h('b', {}, c.name), h('span', {}, best ? (isBack(r, today()) ? 'back with new numbers' : !handed(r) ? `round ${r.nr} begun` : `${Math.round(best * 100)} of 100`) : r ? 'begun' : ready ? 'you are ready' : missing.length > 1 ? `after ${missing.length} lessons` : `after ${byId[missing[0]].short}`))); };
  const shopPart = p => { const w = shopById[p.id], r = state.shops[p.id], n = Object.keys(r?.steps || {}).length, ready = unitById[p.id].ids.every(x => isDone(byId[x])); return h('a', { class: `benchpill ${r?.doneAt ? 'done' : ready || n ? 'ready' : ''}`, href: '#/workshop/' + p.id, style: `left:${p.x}px;top:${p.y}px` }, icon('bench'), h('span', {}, h('span', {}, 'Workshop'), h('b', {}, w.name), h('span', {}, r?.doneAt ? 'finished' : n ? `step ${n + 1} of ${w.steps.length}` : ready ? 'you are ready' : 'after these lessons'))); };
  const headPart = p => { const u = unitById[p.id], n = u.ids.filter(x => isDone(byId[x])).length; return h('div', { class: 'unithead', style: `top:${p.y}px` }, h('h2', {}, u.name, h('span', {}, `${n} of ${u.ids.length}`)), h('p', {}, u.about)); };

  function draw(w) {
    const roomy = w > 520, p = plan(units, needs, { width: w, row: roomy ? 226 : 164, head: roomy ? 108 : 136, stations }), on = x => isDone(byId[x]), passed = u => !!state.units[u]?.passed;
    const wires = p.wires.map(q => {
      // Current flows where both ends are learned, and towards the lesson that comes next.
      const lit = { trunk: () => passed(q.unit), root: () => on(q.b), link: () => on(q.a) && on(q.b), gate: () => on(q.a) && passed(q.unit), bench: () => on(q.a) && finished(q.to), step: () => finished(q.from) && finished(q.to), exit: () => finished(q.from) && passed(q.unit) }[q.kind](), flows = !lit && (q.kind === 'gate' || q.kind === 'bench' ? on(q.a) : q.kind === 'exit' || q.kind === 'step' ? finished(q.from) : q.b === next?.id && q.kind !== 'trunk' && (!q.a || on(q.a)));
      const d = wirePath(q.from.x, q.from.y - (q.a ? 40 : 0), q.to.x, q.to.y + (q.b ? 24 : 0), 12, crossing(roomy)); return [s('path', { d, class: 'track' }), lit || flows ? s('path', { d, class: lit ? 'live' : 'live next', pathLength: 100 }) : null, flows && !calm() ? s('path', { d, class: 'spark', pathLength: 100 }) : null];
    });
    tree.style.height = p.height + 'px'; tree.classList.toggle('roomy', roomy); fill(tree, s('svg', { class: 'trace', width: w, height: p.height, 'aria-hidden': 'true' }, wires), h('div', { class: 'treewrap', style: `width:${w}px` }, [...p.heads.map(headPart), ...p.parts.map(q => lessonPart(q, roomy)), ...p.gates.map(gatePart), ...p.benches.map(benchPart)].sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top))));
    if (wide.matches && !side.childElementCount) show(chosen); else tree.querySelector(`[data-id="${chosen?.id}"]`)?.classList.toggle('chosen', wide.matches);
  }
  const see = new ResizeObserver(() => {
    const w = Math.round(Math.min(640, tree.clientWidth)); if (!w || w === width) return; width = w; draw(w);
    if (first) { first = false; const el = tree.querySelector(open ? `[data-id="${open}"]` : '.here') || (learned ? tree.firstElementChild : null); if (el) { const b = el.getBoundingClientRect(); window.scrollTo({ top: scrollY + b.top - innerHeight * 0.5, behavior: 'instant' }); } if (open && byId[open] && !wide.matches) show(byId[open]); }
  }); see.observe(tree); onLeave(() => see.disconnect());

  return h('div', { class: `mappage ${id}` }, h('div', { class: 'maphead' }, h('div', { class: 'maptitle' }, h('h1', {}, name), h('span', { class: 'mapcount' }, `${learned} of ${list.length}`), mine ? h('a', { class: 'maprate pt', href: '#/progress/topics', 'aria-label': `Your points in ${name}` }, num(mine)) : null), subjectTabs(id, x => '#/map/' + x),
      levels.length > 1 ? h('nav', { class: 'leveltabs', 'aria-label': `Levels of ${t.name}` }, levels.map(n => { const all = lessonsOf(id, n); return h('a', { href: `#/map/${id}/${n}`, 'aria-current': n === level ? 'page' : null }, h('b', {}, levelName(id, n)), h('span', {}, `${all.filter(isDone).length} of ${all.length}`)); })) : null),
    h('div', { class: 'mapmain' }, up ? h('a', { class: 'levelup', href: `#/map/${id}/${up}` }, icon('up'), h('span', {}, h('b', {}, levelName(id, up)), levelText(id, up).about)) : null, tree, h('p', { class: 'ground' }, levelText(id, level).ground)), side);
}
