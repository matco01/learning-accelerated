// The map of one subject: a tree like a circuit board. The first lesson is at the bottom, and every wire says "builds on".
import { h, s, fill, calm } from '../ui.js';
import { icon } from '../icons.js';
import { state } from '../store.js';
import { trackById, unitsOf, unitById, lessonsOf, byId, needs, cardsOf } from '../content/index.js';
import { shopById } from '../content/workshops/index.js';
import { STAGES, doneCount, nextStage, strength } from '../core/state.js';
import { plan, wirePath, crossing } from '../core/tree.js';
import { pips } from '../lesson.js';
import { rated } from '../rank.js';
import { dialog } from '../sheet.js';
import { isDone, nextLesson, subjectTabs, lessonPanel } from '../subjects.js';

export function map(id, open, onLeave) {
  const t = trackById[id], units = unitsOf(id), list = lessonsOf(id), next = nextLesson(id), learned = list.filter(isDone).length, mine = state.rating.subjects?.[id], wide = matchMedia('(min-width:1061px)');
  let chosen = byId[open]?.track === id ? byId[open] : next || list[list.length - 1], width = 0, first = true;
  const tree = h('div', { class: 'skilltree', role: 'group', 'aria-label': `Map of ${t.name}` }), side = h('aside', { class: 'mapside' });
  const show = l => { chosen = l; tree.querySelectorAll('.mappart').forEach(e => e.classList.toggle('chosen', e.dataset.id === l.id)); if (wide.matches) fill(side, lessonPanel(l)); else { const panel = lessonPanel(l); panel.tabIndex = -1; dialog('bottomsheet', l.short, null, panel); panel.focus({ preventScroll: true }); } };

  const lessonPart = (p, roomy) => {
    const l = byId[p.id], k = doneCount(state, l.id), done = isDone(l), here = l === next, st = strength(state, l, cardsOf(l)), fresh = !learned && !k;
    return h('button', { type: 'button', class: `mappart ${done ? 'done' : k ? 'begun' : ''} ${here ? 'here' : ''}`, 'data-id': l.id, style: `left:${p.x}px;top:${p.y}px;max-width:${Math.round(Math.min(p.room, roomy ? 250 : 158))}px;--p:${done ? 100 : k / 6 * 100}`, 'aria-current': here ? 'step' : null, onclick: () => show(l) },
      h('span', { class: 'knob' }, icon(l.id)), h('span', { class: 'plate' }, h('b', {}, l.short), roomy ? h('span', { class: 'question' }, l.title) : null,
        here ? h('em', {}, k ? `Continue: ${STAGES[nextStage(state, l.id)]?.name.toLowerCase()}` : fresh ? 'Start here' : 'Up next') : done ? h('span', { class: 'partstate' }, pips(st), state.rating.topics[l.id] ? h('span', {}, rated(state.rating.topics[l.id])) : null) : null));
  };
  const gatePart = p => { const c = state.units[p.id], ready = unitById[p.id].ids.every(x => isDone(byId[x])); return h('a', { class: `gatepill ${c?.passed ? 'done' : ready ? 'ready' : ''}`, href: '#/checkpoint/' + p.id, style: `left:${p.x}px;top:${p.y}px` }, icon(c?.passed ? 'check' : 'flag'), h('span', {}, h('b', {}, 'Checkpoint'), c?.passed ? `passed, ${c.best} of 10` : ready ? 'you are ready' : 'know it already? try it')); };
  const benchPart = p => { const w = shopById[p.id], r = state.shops[p.id], n = Object.keys(r?.steps || {}).length, ready = unitById[p.id].ids.every(x => isDone(byId[x])); return h('a', { class: `benchpill ${r?.doneAt ? 'done' : ready || n ? 'ready' : ''}`, href: '#/workshop/' + p.id, style: `left:${p.x}px;top:${p.y}px` }, icon('bench'), h('span', {}, h('span', {}, 'Workshop'), h('b', {}, w.name), h('span', {}, r?.doneAt ? 'finished' : n ? `step ${n + 1} of ${w.steps.length}` : ready ? 'you are ready' : 'after these lessons'))); };
  const headPart = p => { const u = unitById[p.id], n = u.ids.filter(x => isDone(byId[x])).length; return h('div', { class: 'unithead', style: `top:${p.y}px` }, h('h2', {}, u.name, h('span', {}, `${n} of ${u.ids.length}`)), h('p', {}, u.about)); };

  function draw(w) {
    const roomy = w > 520, p = plan(units, needs, { width: w, row: roomy ? 226 : 164, shops: Object.keys(shopById) }), on = x => isDone(byId[x]), passed = u => !!state.units[u]?.passed, built = u => !!state.shops[u]?.doneAt;
    const wires = p.wires.map(q => {
      // Current flows where both ends are learned, and towards the lesson that comes next.
      const lit = { trunk: () => passed(q.unit), root: () => on(q.b), link: () => on(q.a) && on(q.b), gate: () => on(q.a) && passed(q.unit), bench: () => on(q.a) && built(q.unit), exit: () => built(q.unit) && passed(q.unit) }[q.kind](), flows = !lit && (q.kind === 'gate' || q.kind === 'bench' ? on(q.a) : q.kind === 'exit' ? built(q.unit) : q.b === next?.id && q.kind !== 'trunk' && (!q.a || on(q.a)));
      const d = wirePath(q.from.x, q.from.y - (q.a ? 40 : 0), q.to.x, q.to.y + (q.b ? 24 : 0), 12, crossing(roomy)); return [s('path', { d, class: 'track' }), lit || flows ? s('path', { d, class: lit ? 'live' : 'live next', pathLength: 100 }) : null, flows && !calm() ? s('path', { d, class: 'spark', pathLength: 100 }) : null];
    });
    tree.style.height = p.height + 'px'; tree.classList.toggle('roomy', roomy); fill(tree, s('svg', { class: 'trace', width: w, height: p.height, 'aria-hidden': 'true' }, wires), h('div', { class: 'treewrap', style: `width:${w}px` }, [...p.heads.map(headPart), ...p.parts.map(q => lessonPart(q, roomy)), ...p.gates.map(gatePart), ...p.benches.map(benchPart)].sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top))));
    if (wide.matches && !side.childElementCount) show(chosen); else tree.querySelector(`[data-id="${chosen?.id}"]`)?.classList.toggle('chosen', wide.matches);
  }
  const see = new ResizeObserver(() => {
    const w = Math.round(Math.min(640, tree.clientWidth)); if (!w || w === width) return; width = w; draw(w);
    if (first) { first = false; const el = tree.querySelector(open ? `[data-id="${open}"]` : '.here') || (learned ? tree.firstElementChild : null); if (el) { const b = el.getBoundingClientRect(); window.scrollTo({ top: scrollY + b.top - innerHeight * 0.5, behavior: 'instant' }); } if (open && byId[open] && !wide.matches) show(byId[open]); }
  }); see.observe(tree); onLeave(() => see.disconnect());

  return h('div', { class: `mappage ${id}` }, h('div', { class: 'maphead' }, h('div', { class: 'maptitle' }, h('a', { class: 'iconbtn', href: '#/', 'aria-label': 'All subjects' }, icon('left')), h('h1', {}, t.name), h('span', { class: 'mapcount' }, `${learned} of ${list.length}`), mine?.n ? h('a', { class: 'maprate', href: '#/progress', 'aria-label': `Your rating in ${t.name}` }, rated(mine)) : null), subjectTabs(id, x => '#/map/' + x)),
    h('div', { class: 'mapmain' }, tree, h('p', { class: 'ground' }, t.ground)), side);
}
