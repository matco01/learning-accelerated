// A lesson: six short stages, one card at a time. Nothing has to be typed.
import { h, fill, inline, rich, btn, shuffle } from './ui.js';
import { icon } from './icons.js';
import { sfx, sparks, soundsOn, setSounds } from './fx.js';
import { state, rec, save, complete, addQuestion, uid, key, today } from './store.js';
import { SETTLED } from './core/rating.js';
import { choose } from './core/bank.js';
import { STAGES, strength } from './core/state.js';
import { LABELS, lessons, cardsOf, unitById } from './content/index.js';
import { deck, brief } from './deck.js';
import { taskCard, sceneCard, photoCard, options, explainCard, ask } from './cards.js';
import { missionCard } from './mission.js';
import { preview } from './film.js';
import { films } from './films.js';
import checks from './content/checks.js';
import { bank, poolOf } from './content/bank.js';
import { sheet, coverButton, peek } from './sheet.js';
import { chip, rated } from './rank.js';
import { photos } from './content/media.js';
import { RISKS } from './content/forge.js';

const guessCard = (l, r) => api => {
  const g = l.play.guess, pic = preview(films[l.id][0]), sure = h('div', { class: 'sure', hidden: true }); api.onleave(pic.stop); api.actions();
  const box = options(g.o, null, i => { r.guess = g.o[i]; r.pick = i; r.grade = i === g.a ? 'right' : i === g.near ? 'partly' : 'wrong'; r.revealed = true; save(); sfx('tap'); sure.hidden = false; sure.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); sure.querySelector('button').focus({ preventScroll: true }); }, { mix: true });
  fill(sure, h('h2', { class: 'ask small' }, 'How sure are you?'), h('div', { class: 'surerow' }, [[25, 'Just guessing'], [50, 'Half sure'], [75, 'Fairly sure'], [95, 'Certain']].map(([v, t]) => h('button', { type: 'button', class: 'chip', onclick: () => { r.confidence = v; save(); api.next(); } }, t))));
  return h('div', { class: 'guesscard' }, h('div', { class: 'heroscreen' }, pic.el), h('h1', { class: 'ask' }, l.title), h('p', { class: 'hook' }, inline(l.hook)), box, sure);
};
const revealCard = (l, r) => api => { const g = l.play.guess, good = r.grade === 'right'; api.ok(); return h('div', { class: 'qcard reveal' }, h('p', { class: 'eyebrow' }, 'Back to your guess'), h('h1', { class: 'ask' }, l.title), r.guess ? h('div', { class: 'verdict ' + (good ? 'right' : r.grade === 'partly' ? 'half' : 'wrong') }, icon(good ? 'check' : r.grade === 'partly' ? 'discover' : 'close'), h('div', {}, h('span', { class: 'soft' }, `You said, ${({ 25: 'just guessing', 50: 'half sure', 75: 'fairly sure', 95: 'certain' })[r.confidence] || 'unsure'}`), h('b', {}, r.guess))) : null, good ? null : h('div', { class: 'verdict right' }, icon('check'), h('div', {}, h('span', { class: 'soft' }, r.grade === 'partly' ? 'Partly right. Better:' : 'Now you know better'), h('b', {}, g.o[g.a]))), h('p', { class: 'full' }, inline(l.answer))); };

// Questions picked from the pool of one lesson, one after the other, never the same twice.
const picker = (l, only = () => true) => { const now = [], list = poolOf(l).filter(only); let last = null; return () => { const t = choose(list, state, today(), { now, last }); now.push(t.id); last = t; return t; }; };
// Scene, short explanation, question. Whoever comes back to a finished stage gets other questions.
function discover(l, r) {
  const scenes = films[l.id], tasks = checks[l.id], at = l.play.at, list = [], miss = (r.miss ||= []), back = !!r.done.discover, other = picker(l);
  const first = j => ask(back ? other : () => poolOf(l).find(t => t.id === `${l.id}/task${j}`), { weight: 0.5, eyebrow: () => back ? 'A new question' : null, after: good => { if (!good && !back && !miss.includes(j)) miss.push(j); save(); } });
  const second = j => taskCard(tasks[j], { eyebrow: 'Second try', more: () => [h('h3', {}, l.study[j].h), rich(l.study[j].t)] }, good => { const k = miss.indexOf(j); if (good && k >= 0) miss.splice(k, 1); save(); });
  scenes.forEach((s, i) => { list.push(sceneCard(s, `${l.short}: scene ${i + 1}`)); at.forEach((x, j) => { if (Math.min(x, scenes.length - 1) === i) { list.push(explainCard(l, j), first(j)); (photos[l.id] || []).filter(p => p.at === j).forEach(p => list.push(photoCard(p))); } }); });
  // Missed tasks come back before the lesson moves on.
  list.push(api => { const again = [...miss]; api.add(...again.map(second), revealCard(l, r)); if (!again.length) { queueMicrotask(api.next); return h('div'); } api.ok('Try again'); return h('div', { class: 'qcard center' }, h('span', { class: 'badge' }, icon('replay')), h('h1', { class: 'ask' }, again.length === 1 ? 'One more look at the one you missed' : `One more look at the ${again.length} you missed`), h('p', { class: 'soft' }, 'Getting it right the second time is what makes it stick.')); });
  return list;
}
function play(l) {
  const list = l.builds.map(b => missionCard(l, b)); return list;
}
const depth = (n, all) => h('div', { class: 'depth', 'aria-label': `Level ${n + 1} of ${all}` }, Array.from({ length: all }, (_, i) => h('i', { class: i < n ? 'past' : i === n ? 'now' : '' })));
function dig(l, r) {
  const n = l.whys.length;
  return [...l.whys.map((w, i) => api => { const [text, more] = brief(w.a), o = l.play.whys[i]; return h('div', { class: 'digcard' }, depth(i, n + 1), h('div', { class: 'qcard' }, h('p', { class: 'eyebrow' }, i ? 'And why is that?' : 'Dig down'), h('h1', { class: 'ask' }, inline(w.q)), options(o, 0, k => { (r.whys[i] ||= {}).seen = true; r.whys[i].text ||= o[k]; save(); api.result(k === 0, k === 0 ? 'Right' : 'Not quite', text, more, 'Dig deeper'); }, { mix: true }))); }),
    api => h('div', { class: 'digcard' }, depth(n, n + 1), h('div', { class: 'qcard' }, h('p', { class: 'eyebrow' }, 'You hit the bottom'), h('h1', { class: 'ask' }, 'What kind of ground is this?'), h('p', { class: 'soft' }, 'Only some kinds of ground can be moved. This is where inventors look.'), h('div', { class: 'opts two' }, Object.entries(LABELS).map(([k, v], i) => h('button', { type: 'button', class: 'opt tall', 'data-key': String(i + 1), 'data-label': k, onclick: e => { const box = e.currentTarget.parentNode; [...box.children].forEach(b => { b.disabled = true; if (b.dataset.label === l.end) b.classList.add('right'); }); if (k !== l.end) e.currentTarget.classList.add('wrong'); r.endGuess = k; save(); api.result(k === l.end, `${LABELS[l.end].name}`, l.endNote); } }, h('b', {}, v.name), h('span', {}, v.about))))))];
}
const lieCard = (l, back) => api => {
  const [wrong, right] = back ? shuffle(bank[l.id].lies)[0] : [l.trap.wrong, l.trap.right], truths = back ? shuffle(bank[l.id].facts).slice(0, 3) : l.explain.points;
  const lines = shuffle([...truths.map(t => [t, true]), [wrong, false]]), box = h('div', { class: 'opts' });
  lines.forEach(([t, ok], k) => box.append(h('button', { type: 'button', class: 'opt', 'data-key': String(k + 1), 'data-lie': ok ? null : '1', onclick: e => { [...box.children].forEach(b => { b.disabled = true; if (b.dataset.lie) b.classList.add('lie'); }); if (ok) e.currentTarget.classList.add('wrong'); api.result(!ok, ok ? 'That one is true' : 'You caught it', right); } }, h('kbd', { 'aria-hidden': 'true' }, String(k + 1)), h('span', {}, t.replace(/\.$/, '')))));
  return h('div', { class: 'qcard' }, h('div', { class: 'student' }, h('span', { class: 'botface', 'aria-hidden': 'true' }, h('i'), h('i')), h('p', {}, 'I learned this from you. Did I get it all right?')), h('h1', { class: 'ask' }, 'One of these is wrong. Which one?'), box);
};
// Explaining out loud without the expert words. The hardest test there is, and it needs no keyboard.
const sayCard = (l, r) => api => {
  const root = h('div', { class: 'qcard center say' }); let timer; api.onleave(() => clearInterval(timer));
  const banned = h('div', { class: 'banned' }, l.explain.jargon.slice(0, 6).map(j => h('span', {}, j)));
  const intro = () => { fill(root, h('p', { class: 'eyebrow' }, 'Say it out loud'), h('h1', { class: 'ask' }, l.explain.prompt), h('p', { class: 'soft' }, 'You have one minute. These words are forbidden:'), banned, h('p', { class: 'soft' }, 'Where you get stuck is exactly what you have not understood yet.')); api.cta('Start talking', talk, true, btn('I cannot talk right now', check, 'quiet')); };
  const talk = () => { let left = 60; const num = h('b', {}, '60'), ring = h('div', { class: 'ring', style: '--p:100' }, num); fill(root, h('h1', { class: 'ask' }, l.explain.prompt), ring, banned); timer = setInterval(() => { left--; num.textContent = left; ring.style.setProperty('--p', left / 60 * 100); if (left <= 0) check(); }, 1000); api.cta('I am done', check); };
  const check = () => {
    clearInterval(timer); const got = new Set(), text = h('textarea', { rows: 5, 'aria-label': 'Your explanation in writing', placeholder: 'Only if you like writing.', value: r.explain || '', oninput: e => { r.explain = e.target.value; save(); } });
    const upd = () => { const left = l.explain.points.length - got.size; api.cta(left === 0 ? 'Done' : left === l.explain.points.length ? 'I covered none of them' : `Done, ${left} missing`, () => { r.explainDone = true; save(); left ? again() : api.next(); }); };
    const again = () => { const miss = l.explain.points.filter((_, i) => !got.has(i)); fill(root, h('p', { class: 'eyebrow' }, 'Say only these, once more'), h('ul', { class: 'missing' }, miss.map(m => h('li', {}, m)))); api.ok('Said it'); };
    fill(root, h('h1', { class: 'ask' }, 'Which of these did you explain?'), h('p', { class: 'soft' }, 'Be honest, nobody is watching.'), h('div', { class: 'ticks' }, l.explain.points.map((p, i) => h('button', { type: 'button', class: 'tick', 'aria-pressed': 'false', 'data-key': String(i + 1), onclick: e => { got.has(i) ? got.delete(i) : got.add(i); e.currentTarget.setAttribute('aria-pressed', String(got.has(i))); sfx('tap'); upd(); } }, icon('check'), p))), h('details', {}, h('summary', {}, 'Write it down instead'), text)); upd();
  };
  intro(); return root;
};
const teach = (l, r) => [r.done.teach ? ask(picker(l, t => t.skill === 'causes'), { weight: 0.5, eyebrow: () => 'What leads to what?' }) : taskCard({ type: 'order', q: 'Tell the story from cause to effect.', items: l.play.chain, y: 'If you can tell it as a chain, you understand it. If you only know the words, you do not.' }), lieCard(l, r.done.teach), sayCard(l, r)];

function invent(l, r) {
  const d = (r.idea ||= {}), root = h('div', { class: 'qcard' });
  return [api => { api.actions(btn('Skip for now', api.next, 'quiet'));
    const choose = () => { fill(root, h('p', { class: 'eyebrow' }, 'Break something'), h('h1', { class: 'ask' }, 'Everybody assumes one of these. Pick one and imagine it is wrong.'), h('div', { class: 'opts two' }, l.challenges.map((c, i) => h('button', { type: 'button', class: 'opt tall', 'data-key': String(i + 1), onclick: () => { d.pick = i; save(); sfx('flip'); think(); } }, h('s', {}, c.assume), h('span', {}, c.ask))))); };
    const think = () => {
      const c = l.challenges[d.pick]; let risk = RISKS.find(x => x.id === d.risk), test = d.test; const tests = h('div'), text = h('input', { type: 'text', class: 'wide', maxlength: 240, value: d.idea || '', 'aria-label': 'Your idea in one sentence', placeholder: 'What if ...', oninput: e => { d.idea = e.target.value; save(); upd(); } });
      const upd = () => api.cta('Save the idea', () => { state.ideas.unshift({ id: uid(), from: l.id, at: new Date().toISOString(), breaks: c.assume, idea: d.idea.trim(), works: '', fails: risk.ask, test, status: 'new', result: '' }); r.challenged = true; r.idea = {}; save(); sfx('good'); api.next(); }, !!(d.idea || '').trim() && !!test, btn('No idea yet, keep the question', () => { addQuestion(c.ask, l.id); r.challenged = true; r.idea = {}; save(); api.next(); }, 'quiet'));
      const pick = () => fill(tests, h('div', { class: 'surerow' }, RISKS.map(x => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(x === risk), onclick: () => { risk = x; d.risk = x.id; test = null; pick(); upd(); } }, x.ask))), risk ? [h('h2', { class: 'ask small' }, 'Then test that first. Which way is the cheapest for you?'), h('div', { class: 'opts' }, risk.tests.map(t => h('button', { type: 'button', class: 'opt', 'aria-pressed': String(t === test), onclick: () => { test = d.test = t; save(); pick(); upd(); } }, h('span', {}, t))))] : null);
      fill(root, h('p', { class: 'eyebrow' }, 'What if this is wrong?'), h('h1', { class: 'ask struck' }, h('s', {}, c.assume)), h('p', { class: 'hook' }, c.ask), h('label', { class: 'field' }, h('span', { class: 'label' }, 'One sentence. It may be strange, but not vague.'), text), h('h2', { class: 'ask small' }, 'What worries you most about it?'), tests); pick(); upd();
    };
    d.pick === undefined ? choose() : think(); return root; }];
}
export const pips = st => h('span', { class: 'pips', role: 'img', 'aria-label': `${st.learned ? 'learned' : 'not learned yet'}, ${st.practised ? 'practised' : 'not practised yet'}, ${st.lasting ? 'lasting' : 'not lasting yet'}` }, ['learned', 'practised', 'lasting'].map(k => h('i', { class: st[k] ? 'on' : '' })));
export const ideaCard = l => h('div', { class: `principle ${l.track}` }, h('span', { class: 'corner' }, icon(l.id)), h('h2', {}, l.play.idea.name), h('p', {}, l.play.idea.rule), h('p', { class: 'seen' }, l.play.idea.seen));

// The end: what you take with you, and the whole lesson on one sheet.
function ending(l, r) {
  const i = lessons.indexOf(l), next = lessons[i + 1], open = STAGES.filter(s => !r.done[s.id] && s.id !== 'invent'), last = !next || next.unit !== l.unit, topic = state.rating.topics[l.id], tested = topic?.n >= SETTLED;
  const card = ideaCard(l), page = sheet(l), link = (text, href, cls = '') => h('a', { class: 'btn ' + cls, href }, text); setTimeout(() => { sfx('win'); sparks(card, 60); }, 350);
  const test = main => link('Test yourself', '#/practice/' + l.id, main ? 'primary main' : ''), on = main => last ? link(`Checkpoint: ${unitById[l.unit].name}`, '#/checkpoint/' + l.unit, main ? 'primary main' : '') : link(`Next: ${next.short}`, `#/lesson/${next.id}/1`, main ? 'primary main' : '');
  return h('div', { class: 'ending' }, h('div', { class: 'endcard' }, h('h1', { class: 'ask' }, open.length ? 'Good work. Some parts are still open.' : `You can explain ${l.short.toLowerCase() === 'code' ? 'code' : 'this'} now`), h('p', { class: 'eyebrow' }, 'A principle you can take anywhere'), card),
    h('div', { class: 'endsheet' }, h('div', { class: 'sheettools' }, h('p', {}, h('b', {}, 'Your sheet.'), ' Everything from this lesson on one page. You find it again on the map and in the Library.'), coverButton(page)), page),
    h('footer', { class: 'deckfoot' }, h('div', { class: 'footin' }, h('div', { class: 'note' }, h('p', {}, open.length ? 'These stages are still open:' : tested ? `Your rating in this topic: ${rated(topic)}` : 'Ten questions, and you have a rating in this topic.')),
      h('div', { class: 'acts' }, link('Map', '#/map/' + l.track, 'quiet'), open.length ? open.map((s, k) => link(s.name, `#/lesson/${l.id}/${STAGES.indexOf(s) + 1}`, k ? '' : 'primary main')) : tested ? [test(false), on(true)] : [on(false), test(true)]))));
}

export function lessonPage(l, n, onLeave) {
  const r = rec(l.id), stage = STAGES[n], root = h('div', { class: `player ${l.track}` }), place = h('div', { class: 'scroller' });
  const tabs = h('nav', { class: 'stages', 'aria-label': 'Stages of this lesson' }, STAGES.map((s, i) => h('a', { href: `#/lesson/${l.id}/${i + 1}`, class: r.done[s.id] ? 'done' : '', 'aria-current': i === n ? 'step' : null, 'aria-label': s.name, title: s.about }, icon(r.done[s.id] && i !== n ? 'check' : s.id), h('span', {}, s.name))));
  const snd = h('button', { type: 'button', class: 'iconbtn', 'aria-label': 'Sound effects', 'aria-pressed': String(soundsOn()), onclick: () => { setSounds(!soundsOn()); snd.setAttribute('aria-pressed', String(soundsOn())); fill(snd, icon(soundsOn() ? 'sound' : 'mute')); sfx('tap'); } }, icon(soundsOn() ? 'sound' : 'mute'));
  root.append(h('header', { class: 'playtop' }, h('a', { class: 'iconbtn', href: '#/map/' + l.track, 'aria-label': 'Close the lesson' }, icon('close')), h('span', { class: 'playname' }, l.short), tabs, chip(), h('button', { type: 'button', class: 'iconbtn tonotes', 'aria-label': 'Sheet for this lesson', title: 'The whole lesson on one page', onclick: () => peek(l) }, icon('book')), snd), place);
  const cards = { guess: () => [guessCard(l, r)], discover: () => discover(l, r), play: () => play(l), dig: () => dig(l, r), teach: () => teach(l, r), invent: () => invent(l, r) }[stage.id]();
  // What counts as done: every card seen, and for games every one that is not an expert mission.
  const passed = () => stage.id === 'play' ? l.builds.filter(b => b.kind === 'sim').every(b => r.builds[key(b)]?.done) : stage.id === 'invent' ? !!r.challenged : true;
  const pos = (r.pos ||= {}), start = r.done[stage.id] ? 0 : Math.min(pos[stage.id] || 0, cards.length - 1);
  const d = deck({ cards, start, onmove: i => { if (i < cards.length) { pos[stage.id] = i; save(); } }, onfinish: () => { delete pos[stage.id]; if (passed()) complete(l, stage.id); save(); if (n < 5) location.hash = `#/lesson/${l.id}/${n + 2}`; else { tabs.querySelectorAll('a').forEach((a, i) => { if (r.done[STAGES[i].id]) a.className = 'done'; }); fill(place, ending(l, r)); } } });
  onLeave(() => d.stop()); place.append(d.el); queueMicrotask(d.begin); return root;
}
