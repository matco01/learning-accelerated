// The rating: one number, where it comes from, and what brings it up. Four short pages, and comparing as the fifth.
import { h, fill } from '../ui.js';
import { icon } from '../icons.js';
import { state, today } from '../store.js';
import { tracks, unitsOf, levelsOf, levelName, lessons, lessonsOf, byId } from '../content/index.js';
import { poolOf } from '../content/bank.js';
import { research } from '../content/studies.js';
import { SKILLS, KINDS, TITLES, MEANS, meaningOf, titleOf, scaled, brings, needed, seenDay, bySkill, proven, asked, lasts, since, started, todayOf } from '../core/rating.js';
import { dueDay, learning, profile } from '../core/coach.js';
import { lineChart } from '../chart.js';
import { daySquares } from '../calendar.js';
import { rating, sum, num, signed, bar, dial, lights, nextLine, topicOf, off } from '../rank.js';
import { moves, moveRow, isDone, known, pageHead, buildHref, trainBuild } from '../subjects.js';
import { challengesFor } from '../content/challenges/index.js';
const dateOf = d => new Date(d * 864e5).toLocaleDateString('en', { day: 'numeric', month: 'short', timeZone: 'UTC' });

// The number and its history.
function hero() {
  const R = state.rating, day = today(), now = rating(), t = titleOf(now), week = since(R, day), learned = lessons.filter(isDone).length, knows = scaled(Object.values(R.topics).reduce((a, T) => a + todayOf(T, day), 0)), past = R.days.map(seenDay);
  const history = past.slice(-90).map(([d, v]) => d === day ? ['today', now] : [dateOf(d), v]); if (R.days.length && R.days.at(-1)[0] !== day) history.push(['today', now]);
  const byAnswer = () => { const line = R.line.map(scaled), all = R.n > line.length ? line : [0, ...line]; return all.map((v, i) => { const back = all.length - 1 - i; return [back ? `${back} ${back === 1 ? 'answer' : 'answers'} ago` : 'now', v]; }); };
  const place = h('div'), views = { days: () => lineChart(history, { name: 'Rating at the end of each day' }), answers: () => lineChart(byAnswer(), { name: 'Rating after each answer' }) }, many = history.length >= 4;
  const tabs = h('div', { class: 'choices', hidden: !many }, [['days', 'By day'], ['answers', 'By answer']].map(([v, n]) => h('button', { type: 'button', class: 'choice', 'data-v': v, onclick: () => pick(v) }, n))), pick = v => { fill(place, views[v]()); tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v))); }; pick(many ? 'days' : 'answers');
  const fact = (name, v, about, cls = '') => h('div', { class: cls }, h('dt', {}, name), h('dd', {}, h('b', {}, v), h('span', {}, about))), parts = [week.won && `won ${week.won}`, week.lost && `lost ${-week.lost}`, week.faded && `faded ${-week.faded}`].filter(Boolean).join(', ');
  return h('section', { class: 'ratehead dark' },
    h('div', { class: 'ratetop' }, h('p', { class: 'ratebig' }, h('b', { class: 'ranknum' }, num(now))), h('div', { class: 'ratename' }, h('strong', {}, t.name), h('span', {}, `${meaningOf(now)}. ${nextLine(t)}`), bar(t.part))),
    h('dl', { class: 'ratefacts' }, fact('Last 7 days', signed(week.change), parts || 'no answers yet', week.change < 0 ? 'down' : week.change ? 'up' : ''), fact('You know today', num(knows), knows - now > 2 ? `${num(knows - now)} would fade in a month` : 'nearly all of it lasts'),
      fact('Topics learned', num(learned), `of ${lessons.length}`)),
    h('figure', { class: 'ratechart' }, h('div', { class: 'charthead' }, h('figcaption', {}, 'Your rating so far'), tabs), place,
      h('details', {}, h('summary', {}, 'As a table'), h('table', { class: 'truth' }, h('thead', {}, h('tr', {}, ['Day', 'Rating', 'Answers', 'Won', 'Lost'].map(x => h('th', {}, x)))), h('tbody', {}, [...past].reverse().slice(0, 30).map(([d, v, n, won, lost]) => h('tr', {}, h('td', {}, d === day ? 'Today' : dateOf(d)), h('td', {}, num(v)), h('td', {}, n), h('td', {}, won ? signed(won) : 0), h('td', {}, lost ? signed(lost) : 0))))))));
}
// Every topic by every kind of thinking. The darker a cell, the more is proven. A tap trains exactly that. A unit nobody has started yet is one line.
function matrix(track) {
  const day = today(), units = unitsOf(track), on = u => u.ids.some(id => started(topicOf(id))), some = units.some(on);
  const cell = (l, k) => { const T = topicOf(l.id), n = T?.k[k]?.[2] || 0, p = started(T) ? Math.round(proven(T, k) * lasts(T, day) * 100) : 0, href = k === 'build' ? buildHref(l) : T?.n ? `#/practice/${l.id}/${k}` : `#/lesson/${l.id}/1`, say = `${l.short}, ${SKILLS[k].name}: ${n ? `${p} of 100` : 'not shown yet'}`; return h('a', { class: 'cellbox' + (n ? '' : ' none'), href, style: `--v:${p}%`, 'aria-label': say, title: say }, n ? p : ''); };
  return h('div', { class: `matrix ${track}` }, some ? h('div', { class: 'matrow mathead', 'aria-hidden': 'true' }, h('span'), KINDS.map(k => h('span', {}, SKILLS[k].short)), h('span', {}, 'Points')) : null,
    units.map((u, i) => [levelsOf(track).length > 1 && (u.level || 1) !== (units[i - 1]?.level || (i ? 1 : 0)) ? h('h3', { class: 'matlevel' }, levelName(track, u.level)) : null, !on(u) ? h('a', { class: 'matunit off', href: `#/map/${track}/${u.ids[0]}` }, h('b', {}, u.name), h('span', {}, `${u.ids.length} topics, not started`)) : [h('div', { class: 'matunit' }, h('b', {}, u.name), h('span', {}, `${Math.round(sum(u.ids) / u.ids.length)} of 100`)), u.ids.map(id => { const l = byId[id]; return h('div', { class: 'matrow' + (started(topicOf(id)) ? '' : ' untouched') }, h('a', { class: 'matname', href: `#/map/${track}/${id}` }, h('b', {}, l.short), lights(id)), KINDS.map(k => cell(l, k)), dial(id, { size: 40 })); })]]),
    some ? h('p', { class: 'soft matlegend' }, h('i', { 'aria-hidden': 'true' }), 'from 0 to 100. An empty field was not shown yet. The pale part of a circle is known today, but would fade within a month. The three lights say how long a topic stays: days, weeks, months.') : null);
}
function topics() {
  const first = tracks.find(t => t.id === byId[state.settings.at]?.track) || tracks[0], place = h('div');
  const tabs = h('div', { class: 'ratetabs', role: 'group', 'aria-label': 'Subjects' }, tracks.map(t => { const list = lessonsOf(t.id), ids = list.map(l => l.id), x = rating(ids); return h('button', { type: 'button', class: t.id, 'data-t': t.id, onclick: () => pick(t.id) }, h('b', {}, t.name), h('strong', {}, num(x)), bar(sum(ids) / list.length / 100), h('span', {}, `${list.filter(isDone).length} of ${list.length} learned`)); }));
  const pick = id => { tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === id))); fill(place, matrix(id)); }; pick(first.id);
  return h('section', {}, h('h2', {}, 'Where your points come from'), tabs, place);
}
function kinds() {
  // Some points for building need an open challenge, and not every topic has one yet. Only what can be won counts as open.
  const day = today(), seen = lessons.filter(l => topicOf(l.id)?.n), share = seen.filter(l => challengesFor(l.id).length).length / Math.max(1, seen.length);
  const all = KINDS.map(k => { const [a, n] = bySkill(state.rating, k, day), part = n ? a / n : 0, s = SKILLS[k]; return { k, p: Math.round(part * 100), open: asked(k) + (s.own || 0) * share - s.max * part }; }), { low, top } = profile(state), sure = state.rating.n >= 60;
  // There is always one kind to work on: the one that is clearly weak, or else the one with the most points left.
  const aim = low?.k || (sure ? [...all].sort((a, b) => b.open - a.open)[0].k : null), say = [top && `Your strength is "${SKILLS[top.k].name}".`, low ? `What holds you back: ${SKILLS[low.k].weak}.` : sure && `No kind is clearly weak. The most points are waiting in "${SKILLS[aim].name}".`].filter(Boolean).join(' ');
  return h('section', { class: 'skillbox' }, h('h2', {}, 'Six kinds of thinking'), h('p', { class: 'soft' }, say || 'After some more answers you will see here what is strong and what is weak.'),
    h('ul', { class: 'skills' }, all.map(x => h('li', { class: x.k === aim ? 'low' : null }, h('span', { class: 'skillname' }, h('b', {}, SKILLS[x.k].name), SKILLS[x.k].about), h('span', { class: 'skillbar' }, bar(x.p / 100), h('span', {}, x.p)), h('a', { class: 'btn small' + (x.k === aim ? ' primary' : ''), href: x.k === 'build' ? trainBuild() : '#/practice/' + x.k }, 'Train')))));
}
// How somebody learns, apart from what they know. These numbers are shares, not points.
function habits() {
  const hard = lessons.filter(l => topicOf(l.id)?.n).flatMap(l => poolOf(l).filter(t => t.d >= 1150 && state.asked[t.id]).map(t => state.asked[t.id])), list = learning(state, hard);
  if (list.every(x => x.value === null)) return h('section', { class: 'skillbox' }, h('h2', {}, 'How you learn'), h('p', { class: 'soft' }, 'After your first lessons you will see here how fast you catch on, how deep you go, what stays, and whether you know what you know.'));
  return h('section', { class: 'skillbox' }, h('h2', {}, 'How you learn'), h('p', { class: 'soft' }, 'Knowing much and learning well are different things. This is about the second.'),
    h('ul', { class: 'graspgrid' }, list.map(x => h('li', {}, h('b', { class: 'graspnum' }, x.value === null ? '–' : `${x.value}%`), h('strong', {}, x.name), h('span', {}, x.value === null ? `Shows after ${x.wait} more ${x.of}` : x.say), bar((x.value || 0) / 100)))));
}
function due() { // Which topics come back for recall on each of the next 14 days.
  const t = today(), days = Array.from({ length: 14 }, () => []); for (const l of known()) { const d = dueDay(topicOf(l.id)); if (d !== null && d - t < 14) days[Math.max(0, d - t)].push(l.short); }
  const max = Math.max(1, ...days.map(d => d.length)), name = i => i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : new Date(Date.now() + i * 864e5).toLocaleDateString('en', { weekday: 'short', day: 'numeric' }), tip = h('p', { class: 'charttip', 'aria-hidden': 'true' }, 'Point at a day or tap it.'), text = i => `${name(i)}: ${days[i].length ? days[i].join(', ') : 'nothing'}`;
  return h('figure', { class: 'chart' }, h('figcaption', {}, 'Topics that want to be recalled in the next two weeks'), h('div', { class: 'columns' }, days.map((d, i) => h('div', { class: 'slot', tabindex: 0, role: 'img', 'aria-label': text(i), onpointerenter: () => { tip.textContent = text(i); }, onfocus: () => { tip.textContent = text(i); } }, d.length && d.length === max ? h('b', {}, d.length) : null, h('i', { style: `height:${d.length / max * 100}%` }), h('span', {}, i === 0 ? 'Today' : i === 7 ? '1 week' : i === 13 ? '2 weeks' : '')))), tip);
}
function memory() {
  const learned = lessons.filter(isDone);
  return [h('section', {}, h('h2', {}, 'What comes back when'), due()), habits(),
    h('div', {}, daySquares(), h('p', { class: 'soft' }, 'Short and often beats long and rare, because every night in between helps you to remember.')),
    learned.length ? h('section', {}, h('h2', {}, `Principles you collected: ${learned.length}`), h('p', { class: 'soft' }, 'Each of them works in many other places too. That makes them useful for inventing.'), h('ul', { class: 'principlelist' }, learned.map(l => h('li', { class: l.track }, icon(l.id), h('span', {}, h('b', {}, l.play.idea.name), l.play.idea.rule))))) : null];
}
// Before every answer the app says to itself how likely it is right. If the number is true, both sides agree.
const CHECKED = [['easy', 'Easy for you'], ['mid', 'In between'], ['hard', 'Hard for you'], ['away', 'After days away']], ENOUGH = 10;
function truth() {
  const list = CHECKED.map(([k, name]) => [name, ...(state.rating.check?.[k] || [0, 0, 0])]), ready = list.some(x => x[1] >= ENOUGH);
  return h('section', { class: 'skillbox' }, h('h2', {}, 'How true is your number?'), h('p', { class: 'soft' }, 'The app tests itself. Before each answer without help it writes down how likely you are right. When both columns are close, your number is true.'),
    ready ? h('table', { class: 'checked' }, h('thead', {}, h('tr', {}, ['Questions', 'Expected', 'You had right', 'Answers'].map(x => h('th', { scope: 'col' }, x)))), h('tbody', {}, list.map(([name, n, p, right]) => h('tr', {}, h('th', { scope: 'row' }, name), n < ENOUGH ? h('td', { colspan: 2, class: 'soft' }, `shows after ${ENOUGH - n} more`) : [h('td', {}, `${Math.round(p / n * 100)}%`), h('td', {}, h('b', {}, `${Math.round(right / n * 100)}%`))], h('td', {}, n))))) : h('p', {}, `It shows after ${ENOUGH - Math.max(...list.map(x => x[1]))} more answers in "Prove" or in practice.`));
}
// What the numbers mean, and how much one has to know for each. GOOD: what a topic brings that somebody knows well and keeps. FIRST: what a good lesson brings on its first day.
const GOOD = 60, FIRST = 33;
function meanings(at) {
  const takes = p => { const n = Math.round(needed(p) / GOOD); return !p ? 'nothing yet' : n < 1 ? 'a few answers' : `${num(n)} ${n === 1 ? 'topic' : 'topics'}`; };
  return h('section', { class: 'skillbox' }, h('h2', {}, 'What the numbers mean'),
    h('table', { class: 'checked meanings' }, h('thead', {}, h('tr', {}, ['From', 'Title', 'Meaning', 'What it takes'].map(x => h('th', { scope: 'col' }, x)))), h('tbody', {}, TITLES.map(([p, n], i) => h('tr', { class: i === at ? 'on' : null, 'aria-current': i === at ? 'true' : null }, h('td', {}, num(p)), h('th', { scope: 'row' }, n), h('td', {}, MEANS.find(x => x[0] === p)?.[1] || ''), h('td', {}, takes(p)))))),
    h('p', { class: 'soft' }, `"What it takes" counts topics that you know well and keep, at ${GOOD} of 100. A topic right after its lesson counts about half of that. The app has ${lessons.length} topics so far, so the highest titles need new ones.`),
    h('p', { class: 'soft' }, '800 as average is our own estimate. Nobody has measured it yet. When enough people have the app, their numbers will show it. The number says how much you know about these subjects, not how intelligent you are.'));
}
function how() {
  const li = (name, text) => h('li', {}, h('b', {}, name + ' '), text), at = titleOf(rating()).level, m = off(), open = lessons.filter(l => !challengesFor(l.id).length).length;
  return [meanings(at), h('section', { class: 'howrating' }, h('h2', {}, 'How the rating works'), h('ul', {},
    li('One number.', 'Every topic goes from 0 to 100. Your rating puts all of them together on one scale. It starts at 0 and has no end.'),
    li('400 points more mean about twice as much.', `So the first steps are quick, and the higher you are, the more it takes, a little like in chess. A good lesson brings about ${brings(0, FIRST)} points at the start, ${brings(needed(800), FIRST)} at 800 and ${brings(needed(1200), FIRST)} at 1,200.`),
    li('Every subject has its own number', 'on the same scale. They do not add up to your rating, because that looks at everything together.'),
    li('In each topic, 78 of 100 are for what you know and can use.', 'With half of them, 39, you will still get about half of all questions on the topic right in a month, from easy to hard, even if you do not look at it again.'),
    li('The other 22 are for what you create.', `They only come from open challenges: a goal, limits, and your own design. ${open} topics have no challenge yet. There nobody can have more than 78.`),
    li('Why in a month?', 'Right after a lesson everybody knows a lot, and a week later much of it is gone. What stays is what you really have. So a recall brings points too, minute for minute about as many as a new lesson.'),
    li('Learning costs nothing.', 'In a lesson you first see and understand things. The quick checks there never move your number. What counts comes without help: "Prove" at the end of a lesson, practice, problem sets, workshops and designs. A game you win only brings points. A hard question brings more than an easy one.'),
    li('Only what you show.', 'A new topic starts at 0. Six kinds of thinking belong to each one, so ten easy facts do not make a high number.'),
    li('Only you.', 'If you leave the window while a question is open, a right answer no longer counts, and the texts of questions cannot be copied. That stops quick help from an AI. Against a second device no app can do anything. Such points only fool the one who collects them.'),
    li('How exact is it?', m ? `Yours is most likely between ${num(scaled(sum() - m))} and ${num(scaled(sum() + m))}. The more you answer, the closer it gets.` : 'The more you answer, the closer it gets.'),
    li('Where it is rough.', 'We set the difficulty of our own questions by hand when we wrote them. After few answers the number is careful, so it is more often too low than too high.'))),
    truth(),
    h('section', {}, h('h2', {}, 'What research says'), h('p', { class: 'soft' }, 'The app is built on studies about how people learn. These are the most important ones.'), h('ul', { class: 'studylist' }, research.map(x => h('li', {}, h('p', {}, h('b', {}, x.find)), h('p', {}, x.so), h('a', { href: x.url, target: '_blank', rel: 'noopener noreferrer' }, x.by)))))];
}
function overview() {
  const best = moves().filter(m => m.gain).slice(0, 3);
  return [hero(),
    best.length ? h('section', {}, h('h2', {}, 'What brings you forward most'), h('ol', { class: 'moves' }, best.map((m, i) => moveRow(m, i ? '' : 'first')))) : null, kinds()];
}
export function progress(tab) {
  if (!state.rating.n) return h('div', { class: 'page ratepage' }, h('h1', {}, 'Rating'), h('div', { class: 'banner' }, h('div', {}, h('h2', {}, 'Your rating starts at 0'), h('p', {}, 'First you learn, and nothing is at stake. Then you show what you can do without help, and that is what counts. A good first lesson brings about ' + brings(0, FIRST) + ' points.')), h('a', { class: 'btn primary main', href: '#/learn' }, 'Choose a lesson')), how());
  const part = { topics, memory, how }[tab]; return h('div', { class: 'page ratepage' }, pageHead('Rating', part ? '#/progress/' + tab : '#/progress'), (part || overview)());
}
