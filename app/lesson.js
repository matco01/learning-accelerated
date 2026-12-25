// A lesson: seven short stages, one card at a time. Nothing has to be typed.
// First somebody learns: something is shown and explained, and only then asked. Nothing is at stake there, and a mistake brings the explanation back. In the last stage the answers count.
import { h, fill, inline, rich, btn, shuffle } from './ui.js';
import { ideaFields } from './ideaform.js';
import { shopById } from './content/workshops/index.js';
import { icon } from './icons.js';
import { sfx, sparks, soundsOn, setSounds } from './fx.js';
import { state, rec, save, complete, addQuestion, key, today, answer, tried, seenToday } from './store.js';
import { SKILLS, KINDS, tested, asked, knownOf, MONTH, titleOf, scaled } from './core/rating.js';
import { recallWorth, usual } from './core/coach.js';
import { deeper, courseName, lectureName } from './content/schools.js';
import { choose } from './core/bank.js';
import { STAGES, PROVEN } from './core/state.js';
import * as M from './core/moments.js';
import { LABELS, lessons, unitById, mapOf } from './content/index.js';
import { deck, brief } from './deck.js';
import { taskCard, sceneCard, photoCard, options, explainCard, ask, honest, basicCard, learnCard, checkCard } from './cards.js';
import { withWords } from './words.js';
import { basicsOf } from './content/basics.js';
import { missionCard } from './mission.js';
import { workRun } from './work.js';
import { preview } from './film.js';
import { films } from './films.js';
import checks from './content/checks.js';
import { bank, poolOf } from './content/bank.js';
import { sheet, coverButton, peek } from './sheet.js';
import { chip, moved, points, bar, dial, turn, topicOf, pointsIn, knownIn, rating, sum, gain, nextLine, count, num, kindList } from './rank.js';
import { photos } from './content/media.js';

// Counts something for the rating and gives back what the footer shows: the points.
const worth = (item, good, opts) => { const m = answer(item, good, opts); moved(m); return { points: points(m) }; };
// While somebody is learning: nothing is counted, and a mistake is not shown in red at the bottom.
const safe = (item, good) => { tried(item, good); return { open: !good }; };
const inPool = (l, id) => poolOf(l).find(t => t.id === `${l.id}/${id}`);

const canLine = (l, start) => h('p', { class: 'canline' }, icon('target'), h('span', {}, start, h('b', {}, l.maker.can), '.'));
// How many questions the last stage has.
const PROVE = 10, MORE = 3;
// What will happen: first learning, then the part that counts, with about the points it brings.
const plan = (l, r) => h('ol', { class: 'plan' },
  h('li', {}, icon('discover'), h('div', {}, h('b', {}, 'First you learn'), h('span', {}, 'Mistakes cost nothing.'))),
  h('li', { class: 'counts' }, icon('star'), h('div', {}, h('b', {}, 'Then it counts'), h('span', {}, `${PROVE} questions`, r.doneAt ? '' : ', about ', r.doneAt ? null : h('em', { class: 'points up' }, `+${gain(usual(state))}`)))));
// The first card says what the lesson is about, what it is good for and how it goes. Nobody is asked anything. Whoever likes to guess first can do it.
const startCard = (l, r) => api => {
  const g = l.play.guess, pic = preview(films[l.id][0]), place = h('div'), sure = h('div', { class: 'sure', hidden: true }); api.onleave(pic.stop);
  const guess = () => {
    const box = options(g.o, null, i => { r.guess = g.o[i]; r.pick = i; r.grade = i === g.a ? 'right' : i === g.near ? 'partly' : 'wrong'; r.revealed = true; save(); sfx('tap'); sure.hidden = false; sure.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); sure.querySelector('button').focus({ preventScroll: true }); }, { mix: true });
    fill(sure, h('h2', { class: 'ask small' }, 'How sure are you?'), h('div', { class: 'surerow' }, [[25, 'Just guessing'], [50, 'Half sure'], [75, 'Fairly sure'], [95, 'Certain']].map(([v, t]) => h('button', { type: 'button', class: 'chip', onclick: () => { r.confidence = v; save(); api.next(); } }, t))));
    fill(place, h('p', { class: 'soft' }, 'What do you think? A wrong guess costs nothing.'), box, sure); api.cta('Start learning', api.next, true, null, 'quiet'); place.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  const skip = Object.values(r.done).some(Boolean) ? null : h('a', { class: 'link skiplink', href: `#/lesson/${l.id}/7` }, 'I know this topic already');
  fill(place, plan(l, r), skip); api.cta('Start learning', api.next, true, btn('Guess first', () => { sfx('tap'); guess(); }, 'quiet'));
  return h('div', { class: 'guesscard' }, h('div', { class: 'heroscreen' }, pic.el), h('h1', { class: 'ask' }, l.title), withWords(h('p', { class: 'hook' }, inline(l.hook)), l, 0), canLine(l, 'After this you can '), place);
};
// A right guess was knowledge from before the lesson. It counts by how sure it was. A wrong one costs nothing: nobody can know what comes next.
const revealCard = (l, r) => api => { const g = l.play.guess, good = r.grade === 'right', item = M.guessed(l, r.confidence), won = good && !state.asked[item.id] ? worth(item, true) : null; if (won) api.result(true, 'You had it from the start', null, null, undefined, won); else api.ok(); return h('div', { class: 'qcard reveal' }, h('p', { class: 'eyebrow' }, r.guess ? 'Back to your guess' : 'The question from the beginning'), h('h1', { class: 'ask' }, l.title), r.guess ? h('div', { class: 'verdict ' + (good ? 'right' : r.grade === 'partly' ? 'half' : 'wrong') }, icon(good ? 'check' : r.grade === 'partly' ? 'discover' : 'close'), h('div', {}, h('span', { class: 'soft' }, `You said, ${({ 25: 'just guessing', 50: 'half sure', 75: 'fairly sure', 95: 'certain' })[r.confidence] || 'unsure'}`), h('b', {}, r.guess))) : null, good ? null : h('div', { class: 'verdict right' }, icon('check'), h('div', {}, h('span', { class: 'soft' }, !r.guess ? 'Now you know the answer' : r.grade === 'partly' ? 'Partly right. Better:' : 'Now you know better'), h('b', {}, g.o[g.a]))), h('p', { class: 'full' }, inline(l.answer))); };

// Questions picked from the pool of one lesson, one after the other, never the same twice.
const picker = (l, only = () => true) => { const now = [], list = poolOf(l).filter(only); let last = null; return () => { const t = choose(list, state, today(), { now, last }); now.push(t.id); last = t; return t; }; };
// First some cards that show and explain: small steps, scenes, short explanations. Then a quick check of exactly these, and on it goes. Whoever comes back to a finished stage gets other questions.
function discover(l, r) {
  const scenes = films[l.id], at = l.play.at, tasks = checks[l.id], miss = (r.miss ||= []), back = !!r.done.discover, other = picker(l), lost = [], small = basicsOf(l), item = { lesson: l.id };
  // A mistake in a check brings the explanation back at once, and the question once more at the end.
  const task = (j, label) => ask(back ? other : () => inPool(l, 'task' + j), { safe: true, eyebrow: () => label, after: (good, t, m, api) => { if (good || back) return; if (!miss.includes(j)) miss.push(j); api.then(explainCard(l, j, true)); save(); } });
  const step = (c, label) => checkCard(c, label, good => { if (!good) lost.push(c); return safe(item, good); });
  const second = j => taskCard(tasks[j], { eyebrow: 'Second try', more: () => [h('h3', {}, l.study[j].h), rich(l.study[j].t)] }, good => { const k = miss.indexOf(j); if (good && k >= 0) miss.splice(k, 1); save(); return safe(inPool(l, 'task' + j), good); });
  // Every card with its question for the next check, if it has one, and whether a section ends with it. Small steps come before the scene that needs them (at), right after it (after), or before the explanation of a section (sec).
  const flow = [], put = (card, q = null, end = false) => flow.push({ card, q, end }), steps = f => small.filter(f).forEach(c => c.guess ? put(basicCard(l, c, good => { if (!good) lost.push(c); return safe(item, good); })) : put(learnCard(l, c), label => step(c, label)));
  scenes.forEach((s, i) => { steps(c => c.at === i); put(sceneCard(s, `${l.short}: scene ${i + 1}`, good => safe(item, good))); steps(c => c.after === i); at.forEach((x, j) => { if (Math.min(x, scenes.length - 1) !== i) return; steps(c => c.sec === j); const own = (photos[l.id] || []).filter(p => p.at === j); put(explainCard(l, j), label => task(j, label), !own.length); own.forEach((p, k) => put(photoCard(p), null, k === own.length - 1)); }); });
  // blocks: where the cards of each block begin, and where its check does.
  const list = [], blocks = []; let from = 0; for (const to of M.stops(flow.map(x => x.end))) { const part = flow.slice(from, to), asks = part.map(x => x.q).filter(Boolean); blocks.push([list.length, list.length + part.length]); list.push(...part.map(x => x.card), ...asks.map((q, i) => q(asks.length > 1 ? `Quick check, ${i + 1} of ${asks.length}` : 'Quick check'))); from = to; }
  // What was missed comes back before the lesson moves on.
  list.push(api => { const again = [...lost, ...miss]; api.add(...lost.map(c => basicCard(l, c, good => safe(item, good), true)), ...miss.map(second), revealCard(l, r)); if (!again.length) { queueMicrotask(api.next); return h('div'); } api.ok('Try again'); return h('div', { class: 'qcard center' }, h('span', { class: 'badge' }, icon('replay')), h('h1', { class: 'ask' }, again.length === 1 ? 'One more look at the one you missed' : `One more look at the ${again.length} you missed`), h('p', { class: 'soft' }, 'Getting it right the second time is what makes it stick.')); });
  // Whoever left in the middle of a check comes back to the explanations it is about, and not straight into a question.
  list.resume = i => { const b = blocks.findLast(b => b[0] <= i); return b && i >= b[1] && i < list.length - 1 ? b[0] : i; };
  return list;
}
// First the numbers by hand, then the games. Whoever comes back gets one problem instead of the whole way there.
const play = (l, r) => [...workRun(l, r.done.play ? { most: 1, first: Math.floor(Math.random() * 9) } : {}), ...l.builds.map(b => missionCard(l, b))];
const depth = (n, all) => h('div', { class: 'depth', 'aria-label': `Level ${n + 1} of ${all}` }, Array.from({ length: all }, (_, i) => h('i', { class: i < n ? 'past' : i === n ? 'now' : '' })));
function dig(l, r) {
  const n = l.whys.length;
  return [...l.whys.map((w, i) => api => {
    const [text, more] = brief(w.a), o = l.play.whys[i], seen = k => { (r.whys[i] ||= {}).seen = true; if (k !== null) r.whys[i].text ||= o[k]; save(); }, item = inPool(l, 'why' + i);
    const box = options(o, 0, k => { seen(k); api.result(k === 0, k === 0 ? 'Right' : 'Not quite', text, more, 'Dig deeper', safe(item, k === 0)); }, { mix: true });
    honest(api, box, () => { seen(null); api.result(false, 'Now you know', text, more, 'Dig deeper', safe(item, false)); });
    return h('div', { class: 'digcard' }, depth(i, n + 1), h('div', { class: 'qcard' }, h('p', { class: 'eyebrow' }, i ? 'And why is that?' : 'Dig down'), h('h1', { class: 'ask' }, inline(w.q)), box));
  }),
    api => h('div', { class: 'digcard' }, depth(n, n + 1), h('div', { class: 'qcard' }, h('p', { class: 'eyebrow' }, 'You hit the bottom'), h('h1', { class: 'ask' }, 'What kind of ground is this?'), h('p', { class: 'soft' }, 'Only some kinds of ground can be moved. This is where inventors look.'), h('div', { class: 'opts two' }, Object.entries(LABELS).map(([k, v], i) => h('button', { type: 'button', class: 'opt tall', 'data-key': String(i + 1), 'data-label': k, onclick: e => { const box = e.currentTarget.parentNode; [...box.children].forEach(b => { b.disabled = true; if (b.dataset.label === l.end) b.classList.add('right'); }); if (k !== l.end) e.currentTarget.classList.add('wrong'); r.endGuess = k; save(); api.result(k === l.end, `${LABELS[l.end].name}`, l.endNote, null, undefined, safe({ lesson: l.id }, k === l.end)); } }, h('b', {}, v.name), h('span', {}, v.about))))))];
}
const lieCard = (l, back) => api => {
  const [wrong, right] = back ? shuffle(bank[l.id].lies)[0] : [l.trap.wrong, l.trap.right], truths = back ? shuffle(bank[l.id].facts).slice(0, 3) : l.explain.points;
  const lines = shuffle([...truths.map(t => [t, true]), [wrong, false]]), box = h('div', { class: 'opts' });
  lines.forEach(([t, ok], k) => box.append(h('button', { type: 'button', class: 'opt', 'data-key': String(k + 1), 'data-lie': ok ? null : '1', onclick: e => { [...box.children].forEach(b => { b.disabled = true; if (b.dataset.lie) b.classList.add('lie'); }); if (ok) e.currentTarget.classList.add('wrong'); api.result(!ok, ok ? 'That one is true' : 'You caught it', right, null, undefined, safe({ lesson: l.id }, !ok)); } }, h('kbd', { 'aria-hidden': 'true' }, String(k + 1)), h('span', {}, t.replace(/\.$/, '')))));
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
const teach = (l, r) => [r.done.teach ? ask(picker(l, t => t.skill === 'causes'), { safe: true, eyebrow: () => 'What leads to what?' }) : taskCard({ type: 'order', q: 'Tell the story from cause to effect.', items: l.play.chain, y: 'If you can tell it as a chain, you understand it. If you only know the words, you do not.' }, {}, good => safe(inPool(l, 'chain'), good)), lieCard(l, r.done.teach), sayCard(l, r)];

// Standing where an inventor stood, before anybody knew the answer. Then what came of it, and what is still open today.
const makerCard = l => api => {
  const m = l.maker, root = h('div', { class: 'qcard makercard' }), tell = (good, title) => { root.append(h('div', { class: 'stillopen' }, h('b', {}, 'Still open today'), h('p', {}, m.open), h('a', { class: 'link', href: m.src[1], target: '_blank', rel: 'noopener noreferrer' }, m.src[0]))); api.result(good, title, m.y, null, undefined, safe({ lesson: l.id }, good)); };
  const box = options(m.o, 0, i => tell(i === 0, i === 0 ? 'That is what happened' : 'It went another way'), { mix: true }); honest(api, box, () => tell(false, 'This is what happened'));
  fill(root, h('p', { class: 'eyebrow' }, `In their place: ${m.who}`), h('p', { class: 'hook' }, m.was), h('h1', { class: 'ask' }, m.q), box); return root;
};
function invent(l, r) {
  const d = (r.idea ||= {}), root = h('div', { class: 'qcard' });
  return [makerCard(l), api => { api.actions(btn('Skip for now', api.next, 'quiet'));
    const choose = () => { fill(root, h('p', { class: 'eyebrow' }, 'Break something'), h('h1', { class: 'ask' }, 'Everybody assumes one of these. Pick one and imagine it is wrong.'), h('div', { class: 'opts two' }, l.challenges.map((c, i) => h('button', { type: 'button', class: 'opt tall', 'data-key': String(i + 1), onclick: () => { d.pick = i; save(); sfx('flip'); think(); } }, h('s', {}, c.assume), h('span', {}, c.ask))))); };
    const think = () => {
      const c = l.challenges[d.pick], end = () => { r.challenged = true; r.idea = {}; save(); api.next(); };
      const upd = ready => { save(); api.cta('Save the idea', () => { form.save(l.id, c.assume); sfx('good'); end(); }, ready, btn('Keep the question', () => { addQuestion(c.ask, l.id); end(); }, 'quiet')); }, form = ideaFields(d, upd);
      fill(root, h('p', { class: 'eyebrow' }, 'What if this is wrong?'), h('h1', { class: 'ask struck' }, h('s', {}, c.assume)), h('p', { class: 'hook' }, c.ask), form.els); upd(form.ready());
    };
    d.pick === undefined ? choose() : think(); return root; }];
}
// The last stage, and the only one where something can be lost: questions that fit the learner, without help. First every kind of thinking once, the least proven one first, then whatever is still unclear.
// Whoever knows the topic already can start here. With enough points the lesson counts as learned.
const skipping = r => !r.doneAt && !['discover', 'play', 'dig', 'teach'].some(x => r.done[x]);
function prove(l, r) {
  const quick = skipping(r), n = PROVE, w = quick ? 1 : M.PROVE, pool = poolOf(l), T = topicOf(l.id), now = []; let last = null, extra = 0;
  const kinds = shuffle(KINDS.filter(k => k !== 'build')).sort((a, b) => T ? tested(T, a) - tested(T, b) : 0);
  // Nothing that was already asked while learning, as long as there is enough else.
  const from = skill => { const all = skill ? pool.filter(t => t.skill === skill) : pool, open = all.filter(t => !seenToday(t.id)); return open.length > 1 ? open : all; };
  const card = (skill, again) => ask(() => { const t = choose(from(skill), state, today(), { now, last }); now.push(t.id); last = t; return t; }, { w, eyebrow: t => SKILLS[t.skill].name + (again ? ', once more' : ''), after: (good, t, m, api) => { if (!good && extra < MORE) { extra++; api.add(card(t.skill, true)); } } });
  const intro = api => { api.ok('Start'); return h('div', { class: 'qcard center proveintro' }, dial(l.id, { size: 108 }), h('h1', { class: 'ask' }, quick ? 'You know this already? Prove it.' : 'Now it counts'), h('p', { class: 'soft' }, quick ? `${n} questions. If you know ${PROVEN} of 100 questions about it, the lesson counts as learned and you save the rest.` : `${n} questions without help. A right answer brings points and makes the next question harder.`), h('p', { class: 'soft' }, 'Not sure at all? "I don\'t know" costs less than a wrong answer.')); };
  return [intro, ...Array.from({ length: n }, (_, i) => card(kinds[i]))];
}
export const ideaCard = l => h('div', { class: `principle ${l.track}` }, h('span', { class: 'corner' }, icon(l.id)), h('h2', {}, l.play.idea.name), h('p', {}, l.play.idea.rule), h('p', { class: 'seen' }, l.play.idea.seen));

// How the lesson felt, one tap each. This is an opinion and not knowledge, so it never moves the rating. What feels hard is often what teaches most.
const FELT = [['level', 'How was this lesson?', [['easy', 'Too easy'], ['right', 'Just right'], ['hard', 'Too hard']]], ['fun', 'Was it fun?', [['yes', 'Yes'], ['some', 'A little'], ['no', 'No']]]];
const feltBox = r => h('section', { class: 'felt', 'aria-label': 'How it felt' }, FELT.map(([k, q, o]) => {
  const all = o.map(([v, text]) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(r.felt?.[k]?.[0] === v), onclick: e => { (r.felt ||= {})[k] = [v, today()]; save(); sfx('tap'); all.forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); } }, text));
  return h('div', { role: 'group', 'aria-label': q }, h('b', {}, q), h('div', { class: 'feltrow' }, all));
}), h('p', { class: 'soft' }, 'Be honest: this never changes your points.'));

// The end: what you can show now, what is still missing, the principle you take with you, and the whole lesson on one sheet.
function ending(l, r) {
  const i = lessons.indexOf(l), next = lessons[i + 1], open = STAGES.filter(s => !r.done[s.id] && s.id !== 'invent'), last = !next || next.unit !== l.unit, T = topicOf(l.id), now = pointsIn(l.id), know = knownIn(l.id), was = Math.min(100, r.was ?? 0), all = rating(), change = all - scaled(sum() - (now - was)), t = titleOf(all), learned = !!r.doneAt, quick = learned && open.length > 1;
  r.was = now; save();
  const link = (text, href, cls = '') => h('a', { class: 'btn ' + cls, href }, text), card = ideaCard(l), page = sheet(l), knob = dial(l.id, { size: 132, from: was }), big = h('b', {}, num(all - change)); setTimeout(() => { sfx('win'); sparks(knob, 60); turn(knob, now); count(big, all - change, all, 900); }, 350);
  const gap = KINDS.filter(k => k !== 'build').map(k => ({ k, miss: asked(k) * (1 - (T ? tested(T, k) : 0)) })).sort((a, b) => b.miss - a.miss)[0], back = T ? gain(recallWorth(T, today() + 1)) : 0, far = learned ? deeper(l.id, 2) : [];
  const shop = last && !state.shops[l.unit]?.doneAt && shopById[l.unit], on = main => shop ? link(`Workshop: ${shop.name}`, '#/workshop/' + l.unit, main ? 'primary main' : '') : last ? link(`Checkpoint: ${unitById[l.unit].name}`, '#/checkpoint/' + l.unit, main ? 'primary main' : '') : link(`Next: ${next.short}`, `#/lesson/${next.id}/1`, main ? 'primary main' : '');
  const say = !learned && !open.some(s => s.id === 'prove') && open.length > 1 ? 'Not proven yet. The lesson fills the gaps.' : !learned ? 'Good work. Some parts are still open.' : quick ? 'Proven. This lesson counts as learned.' : know >= 70 ? 'You really know this' : know >= 40 ? 'You can explain this now' : 'A first step. This topic needs another round.';
  return h('div', { class: 'ending' }, h('div', { class: 'endcard' },
    h('div', { class: 'outcome' }, h('div', { class: 'outtop' }, knob, h('div', {}, h('p', { class: 'eyebrow' }, l.short), h('h1', { class: 'ask' }, say), h('p', { class: 'soft' }, know ? `Of 100 questions about it, from easy to hard, you would know about ${know} today, and ${knownOf(T, today(), MONTH)} in a month if you never came back.` : 'Nothing is proven yet. Look at the sheet below and try again.'))),
      r.done.discover ? feltBox(r) : null,
      kindList(l.id, learned ? gap.k : null),
      h('div', { class: 'outrate' }, h('span', {}, 'Your rating'), big, change ? h('span', { class: 'points ' + (change > 0 ? 'up' : 'down') }, (change > 0 ? '+' : '−') + Math.abs(change)) : null, h('span', { class: 'soft' }, t.name), bar(t.part), h('span', { class: 'soft' }, nextLine(t)))),
    learned ? canLine(l, 'You can now ') : null,
    learned ? h('div', { class: 'after' }, h('div', {}, h('b', {}, `Most is missing at "${SKILLS[gap.k].name}"`), h('p', { class: 'soft' }, SKILLS[gap.k].about), link('Ten questions on that', `#/practice/${l.id}/${gap.k}`, 'small')), back > 1 ? h('div', {}, h('b', {}, `Tomorrow it brings +${back} more`), h('p', { class: 'soft' }, 'Two minutes of recall after one night, and it lasts much longer. The app reminds you.')) : null,
      far.length ? h('div', {}, h('b', {}, 'Go deeper at a university'), h('p', { class: 'soft' }, 'These lectures start from the idea you have now, and add the mathematics. They are free.'), h('ul', { class: 'farlist' }, far.map(x => h('li', {}, h('a', { href: x.lecture.url, target: '_blank', rel: 'noopener noreferrer' }, `${courseName(x.course)}, ${lectureName(x.course, x.lecture)}`))))) : null) : null,
    h('p', { class: 'eyebrow' }, 'A principle you can take anywhere'), card),
    h('div', { class: 'endsheet' }, h('div', { class: 'sheettools' }, h('p', {}, h('b', {}, 'Your sheet.'), ' Everything from this lesson on one page. You find it again on the map and in the Library.'), coverButton(page)), page),
    h('footer', { class: 'deckfoot' }, h('div', { class: 'footin' }, h('div', { class: 'note' }, h('p', {}, !learned && open.length ? 'These stages are still open:' : know < 40 ? 'Ten questions can change a lot here.' : 'What comes next:')),
      h('div', { class: 'acts' }, link('Map', mapOf(l), 'quiet' + (know < 40 ? ' spare' : '')), !learned && open.length ? open.slice(0, 4).map((s, k) => link(s.name, `#/lesson/${l.id}/${STAGES.indexOf(s) + 1}`, k ? '' : 'primary main')) : know < 40 ? [on(false), link('Ten more questions', '#/practice/' + l.id, 'primary main')] : [link('Ten more questions', '#/practice/' + l.id, 'spare'), on(true)]))));
}

export function lessonPage(l, n, onLeave) {
  const r = rec(l.id), stage = STAGES[n], root = h('div', { class: `player ${l.track}` }), place = h('div', { class: 'scroller' }); r.was ??= pointsIn(l.id);
  const tabs = h('nav', { class: 'stages', 'aria-label': 'Stages of this lesson' }, STAGES.map((s, i) => h('a', { href: `#/lesson/${l.id}/${i + 1}`, class: [r.done[s.id] && 'done', s.id === 'prove' && 'counts'].filter(Boolean).join(' '), 'aria-current': i === n ? 'step' : null, 'aria-label': s.name, title: s.about }, icon(r.done[s.id] && i !== n ? 'check' : s.id), h('span', {}, s.name))));
  const snd = h('button', { type: 'button', class: 'iconbtn', 'aria-label': 'Sound effects', 'aria-pressed': String(soundsOn()), onclick: () => { setSounds(!soundsOn()); snd.setAttribute('aria-pressed', String(soundsOn())); fill(snd, icon(soundsOn() ? 'sound' : 'mute')); sfx('tap'); } }, icon(soundsOn() ? 'sound' : 'mute'));
  root.append(h('header', { class: 'playtop staged' }, h('a', { class: 'iconbtn', href: mapOf(l), 'aria-label': 'Close the lesson' }, icon('close')), h('span', { class: 'playname' }, dial(l.id, { size: 38 }), h('span', {}, l.short)), tabs, chip(), h('button', { type: 'button', class: 'iconbtn tonotes', 'aria-label': 'Sheet for this lesson', title: 'The whole lesson on one page', onclick: () => peek(l) }, icon('book')), snd), place);
  const cards = { guess: () => [startCard(l, r)], discover: () => discover(l, r), play: () => play(l, r), dig: () => dig(l, r), teach: () => teach(l, r), invent: () => invent(l, r), prove: () => prove(l, r) }[stage.id]();
  // What counts as done: every card seen, and for games every one that is not an expert mission.
  const passed = () => stage.id === 'play' ? l.builds.filter(b => b.kind === 'sim').every(b => r.builds[key(b)]?.done) : stage.id === 'invent' ? !!r.challenged : true;
  const pos = (r.pos ||= {}), start = r.done[stage.id] || stage.id === 'prove' ? 0 : (cards.resume || (i => i))(Math.min(pos[stage.id] || 0, cards.length - 1));
  const d = deck({ cards, start, onmove: i => { if (i < cards.length) { pos[stage.id] = i; save(); } }, onfinish: () => { delete pos[stage.id]; if (passed()) complete(l, stage.id); save(); if (n < STAGES.length - 1) location.hash = `#/lesson/${l.id}/${n + 2}`; else { tabs.querySelectorAll('a').forEach((a, i) => { if (r.done[STAGES[i].id]) a.classList.add('done'); }); fill(place, ending(l, r)); } } });
  onLeave(() => d.stop()); place.append(d.el); queueMicrotask(d.begin); return root;
}
