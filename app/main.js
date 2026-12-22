import { h, fill, rich, inline, area, choices, copy } from './ui.js';
import { state, load, save, push, onStatus, stepsDone, today, replaceState, isState, addQuestion, key } from './store.js';
import { lessons, tracks, byId, allCards, LABELS } from './content/index.js';
import { gradeCard, dueCards } from './core/review.js';
import { lessonPage, mountSim } from './lesson.js';
const main = document.getElementById('main'), nav = document.getElementById('nav'), statusBox = document.getElementById('status');
let cleanups = [];
const btn = (t, f, c = '', x = {}) => h('button', { type: 'button', class: 'btn ' + c, onclick: f, ...x }, t);
const due = () => dueCards(state.cards, today()).filter(id => allCards[id]);
const plural = (n, a, b = a + 's') => `${n} ${n === 1 ? a : b}`;

function drawNav(at) { const n = due().length; fill(nav, [['', 'Learn'], ['review', n ? `Review (${n})` : 'Review'], ['lab', 'Lab'], ['ideas', 'Ideas'], ['progress', 'Progress']].map(([p, t]) => h('a', { href: '#/' + p, 'aria-current': at === p || (p === '' && at === 'lesson') ? 'page' : null }, t))); }

function home() {
  const next = lessons.find(l => !state.lessons[l.id]?.doneAt), n = due().length, started = next && stepsDone(next).some(Boolean), first = !Object.values(state.lessons).some(r => r.doneAt || r.revealed);
  const resume = next ? Math.max(0, stepsDone(next).findIndex(x => !x)) + 1 : 1;
  const side = h('aside', { class: 'next' },
    first ? h('p', {}, 'You start at the bottom with moving electrons and climb to a working AI model. Each layer is built from the one below it.') : null,
    n ? h('div', { class: 'todo' }, h('h2', {}, `${plural(n, 'question')} to recall`), h('p', {}, 'Do these first. Remembering is what makes it stay.'), h('a', { class: 'btn primary', href: '#/review' }, 'Start the review')) : null,
    next ? h('div', { class: 'todo ' + next.track }, h('h2', {}, next.title), h('p', {}, inline(next.hook)), h('a', { class: 'btn ' + (n ? '' : 'primary'), href: `#/lesson/${next.id}/${resume}` }, started ? 'Continue' : first ? 'Start here' : 'Start this lesson')) : h('div', { class: 'todo' }, h('h2', {}, 'You climbed the whole stack'), h('p', {}, 'Keep reviewing, and test one of your ideas for real.'), h('a', { class: 'btn', href: '#/ideas' }, 'Open your ideas')));
  const stack = h('div', { class: 'stack' }, [...tracks].reverse().map(t => { const ls = lessons.filter(l => l.track === t.id); return h('section', { class: t.id, 'aria-label': t.name }, h('header', {}, h('h2', {}, t.name), h('p', {}, t.about), h('span', {}, `${ls.filter(l => state.lessons[l.id]?.doneAt).length} of ${ls.length}`)), h('ol', { reversed: true }, [...ls].reverse().map(l => { const d = stepsDone(l).filter(Boolean).length, fin = state.lessons[l.id]?.doneAt; return h('li', { class: `${l === next ? 'here' : ''} ${fin ? 'fin' : ''}`, style: `--p:${fin ? 100 : d / 6 * 100}%` }, h('a', { href: `#/lesson/${l.id}/1` }, h('b', {}, l.short), h('span', {}, l.title), h('em', {}, fin ? 'finished' : d ? `${d} of 6 steps` : l === next ? 'next' : ''))); }))); }));
  return h('div', { class: 'home' }, h('div', {}, h('h1', { class: 'sr' }, 'The stack'), stack, h('p', { class: 'ground' }, 'electrons')), side);
}

function review() {
  const page = h('div', { class: 'narrow' }); let queue = due().sort(() => Math.random() - 0.5), count = 0, shown = false;
  const draw = () => {
    drawNav('review'); if (!queue.length) { const days = Object.values(state.cards).map(c => c.due - today()).filter(d => d > 0).sort((a, b) => a - b), k = days.length; fill(page, h('h1', {}, count ? 'Done for today' : 'Nothing to recall today'), h('p', {}, k ? `Next: ${plural(days.filter(d => d === days[0]).length, 'question')} ${days[0] === 1 ? 'tomorrow' : `in ${days[0]} days`}.` : 'Finish a lesson and its questions will appear here the next day.'), h('a', { class: 'btn primary', href: '#/' }, 'Back to the stack')); return; }
    const id = queue[0], c = allCards[id]; shown = false; const ans = h('div'), ta = h('textarea', { rows: 4, 'aria-label': 'Your answer', placeholder: 'Answer from memory before you look.' });
    const grade = g => { state.cards[id] = gradeCard(state.cards[id], g, today()); queue.shift(); if (g === 'forgot') queue.push(id); else count++; save(); draw(); page.querySelector('textarea')?.focus(); };
    const show = () => { if (shown) return; shown = true; b.remove(); fill(ans, h('div', { class: 'answerbox' }, rich(c.a)), h('p', { class: 'label' }, 'Compare honestly'), h('div', { class: 'actions' }, btn('Forgot (1)', () => grade('forgot')), btn('Hard (2)', () => grade('hard')), btn('Knew it (3)', () => grade('good'), 'primary')), h('p', {}, h('a', { href: `#/lesson/${c.lesson.id}/3` }, 'Read the lesson again'))); ta.blur(); };
    const b = btn('Show the answer', show, 'primary'); page.onkey = e => { if (!shown && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); show(); } else if (shown && e.target !== ta && '123'.includes(e.key) && e.key) grade(['forgot', 'hard', 'good'][e.key - 1]); };
    fill(page, h('p', { class: 'where' }, `${c.lesson.short}, ${plural(queue.length, 'question')} left`), h('h1', { class: 'question' }, c.q), ta, h('div', { class: 'actions' }, b), ans);
  };
  const k = e => page.onkey?.(e); document.addEventListener('keydown', k); cleanups.push(() => document.removeEventListener('keydown', k)); draw(); return page;
}

function lab(id) {
  const all = lessons.flatMap(l => l.builds.filter(b => b.kind === 'sim' && !(b.id === 'gatelab' && b.levels?.[0] === 'latch')).map(b => ({ ...b, track: l.track, lesson: l })));
  const b = all.find(x => x.id === id);
  if (b) { const page = h('div', { class: `lesson ${b.track}` }, h('p', { class: 'where' }, h('a', { href: '#/lab' }, 'Lab'), ` / ${b.lesson.short}`), h('h1', {}, b.title), h('p', { class: 'goal' }, b.goal)); cleanups.push(mountSim(page, b.id === 'gatelab' ? { ...b, levels: null } : b, (state.lab.sims[id] ||= {}), () => {})); return page; }
  return h('div', {}, h('h1', {}, 'Lab'), h('p', { class: 'lead' }, 'Every simulator, free to play with. Nothing here is graded.'), tracks.map(t => h('section', { class: 'lablist ' + t.id }, h('h2', {}, t.name), h('ul', {}, all.filter(x => x.track === t.id).map(x => h('li', {}, h('a', { href: '#/lab/' + x.id }, h('b', {}, x.title), h('span', {}, x.lesson.short))))))));
}

function ideas() {
  const page = h('div', {}); const S = [['new', 'New'], ['testing', 'Testing'], ['worked', 'Worked'], ['failed', 'Did not work']]; let sure = null, q = '';
  const del = (list, x) => btn(sure === x.id ? 'Really delete?' : 'Delete', () => { if (sure === x.id) { list.splice(list.indexOf(x), 1); sure = null; save(); } else sure = x.id; draw(); }, 'quiet small');
  const draw = () => {
    const f = area('A new why question', q, v => { q = v; }, { rows: 2, placeholder: 'Why is it made like that?' });
    fill(page, h('h1', {}, 'Ideas and questions'), h('section', {}, h('h2', {}, 'Ideas'), state.ideas.length ? h('div', { class: 'ideas' }, state.ideas.map(x => h('article', { class: 'idea ' + (byId[x.from]?.track || '') }, h('p', { class: 'label' }, `Breaks: ${x.breaks}`), h('h3', {}, x.idea), x.works ? h('p', {}, h('b', {}, 'Might work: '), x.works) : null, x.fails ? h('p', {}, h('b', {}, 'Might fail: '), x.fails) : null, h('p', {}, h('b', {}, 'Cheapest test: '), x.test), choices(S, x.status, v => { x.status = v; save(); draw(); }, 'Status'), x.status !== 'new' ? area('What happened in the test?', x.result, v => { x.result = v; save(); }, { rows: 2 }) : null, del(state.ideas, x)))) : h('p', {}, 'Your ideas from the challenge step of each lesson are collected here, each with a cheap test.')),
      h('section', {}, h('h2', {}, 'Open questions'), f, h('div', { class: 'actions' }, btn('Add question', () => { if (addQuestion(q, null)) { q = ''; draw(); } })), h('div', { class: 'ideas' }, state.questions.map(x => { const c = h('button', { type: 'button', class: 'btn small', onclick: () => copy(`Help me find the answer to this question: "${x.text}"\n\nDo not explain it straight away. First ask what I already think. Then lead me with a chain of "why" questions, one at a time, until we reach a law of nature, a trade-off, a convention or something nobody knows. Tell me at the end which one it was.`, c) }, 'Copy it for Claude'); return h('article', { class: 'idea' }, h('h3', {}, x.text), byId[x.from] ? h('p', { class: 'label' }, `From: ${byId[x.from].short}`) : null, area('What I found out', x.answer, v => { x.answer = v; save(); }, { rows: 2 }), h('div', { class: 'actions' }, c, del(state.questions, x))); }))));
  }; draw(); return page;
}

function progress() {
  const done = lessons.filter(l => state.lessons[l.id]?.doneAt), built = lessons.flatMap(l => l.builds.filter(b => state.lessons[l.id]?.builds?.[key(b)]?.done)), g = Object.values(state.lessons).filter(r => r.grade && r.confidence), val = { wrong: 0, partly: 0.5, right: 1 }, msg = h('p', { role: 'status' });
  const cal = [[25, 'Just guessing'], [50, 'Half sure'], [75, 'Fairly sure'], [95, 'Almost certain']].map(([c, t]) => { const x = g.filter(r => r.confidence === c); return { c, t, n: x.length, hit: x.length ? x.reduce((a, r) => a + val[r.grade], 0) / x.length * 100 : null }; });
  const avg = f => g.length ? g.reduce((a, r) => a + f(r), 0) / g.length : 0, gap = avg(r => r.confidence) - avg(r => val[r.grade] * 100);
  const file = h('input', { type: 'file', accept: '.json,application/json', class: 'sr', id: 'file', onchange: async e => { try { const x = JSON.parse(await e.target.files[0].text()); if (!isState(x)) throw 0; msg.replaceChildren('This replaces everything on this PC with the file. ', btn('Replace my progress', async () => { replaceState(x); await push(); route(); }, 'small')); } catch { msg.textContent = 'That file is not saved progress from this app.'; } e.target.value = ''; } });
  return h('div', {}, h('h1', {}, 'Progress'), h('section', {}, h('h2', {}, 'What you can explain'), done.length ? h('ul', { class: 'plain' }, done.map(l => h('li', {}, h('details', {}, h('summary', {}, l.title), h('blockquote', {}, state.lessons[l.id].explain || 'You finished this lesson without writing an explanation.'))))) : h('p', {}, 'Each lesson you finish appears here together with your own explanation.')),
    h('section', {}, h('h2', {}, 'What you have built'), built.length ? h('ul', { class: 'plain' }, built.map(b => h('li', {}, b.title))) : h('p', {}, 'Your completed missions appear here.')),
    h('section', {}, h('h2', {}, 'How well you know what you know'), g.length ? [h('table', { class: 'truth cal' }, h('thead', {}, h('tr', {}, ['You felt', 'Guesses', 'Confidence', 'Actually right'].map(t => h('th', {}, t)))), h('tbody', {}, cal.map(x => h('tr', {}, h('td', {}, x.t), h('td', {}, x.n), h('td', {}, x.c + '%'), h('td', {}, x.hit === null ? '' : Math.round(x.hit) + '%'))))), h('p', {}, g.length < 5 ? 'After five guesses you will see whether you tend to be too sure or not sure enough.' : gap > 12 ? 'You tend to be more certain than you are right. Look for what could prove you wrong.' : gap < -12 ? 'You know more than you think. Trust your guesses a little more.' : 'Your confidence matches your knowledge well. That is rare.')] : h('p', {}, 'Your guesses and how sure you were are compared here.')),
    h('section', {}, h('h2', {}, 'Move to another PC'), h('p', {}, 'Your progress is stored only on this PC. Save it to a file and open that file on the other one.'), h('div', { class: 'actions' }, btn('Save progress to a file', () => { const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(state)], { type: 'application/json' })), download: 'learn-accelerated-progress.json' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }), btn('Open a progress file', () => file.click()), file), msg));
}

function route() {
  cleanups.forEach(f => typeof f === 'function' && f()); cleanups = [];
  const [, page = '', a, b] = location.hash.split('/'); let el;
  if (page === 'lesson' && byId[a]) el = lessonPage(byId[a], Math.min(5, Math.max(0, (+b || 1) - 1)), f => cleanups.push(f));
  else el = ({ review, ideas, progress, lab: () => lab(a) }[page] || home)();
  fill(main, el); drawNav(page); document.title = page === 'lesson' && byId[a] ? `${byId[a].short} | Learn Accelerated` : 'Learn Accelerated'; window.scrollTo(0, 0);
}
onStatus((kind, text) => { statusBox.textContent = text; statusBox.className = kind; });
document.getElementById('theme').addEventListener('click', () => { const dark = getComputedStyle(document.documentElement).colorScheme.includes('dark'), t = dark ? 'light' : 'dark'; document.documentElement.dataset.theme = t; try { localStorage.setItem('theme', t); } catch {} route(); });
window.addEventListener('hashchange', () => { route(); main.focus({ preventScroll: true }); });
try { await load(); route(); } catch (e) { console.error(e); fill(main, h('h1', {}, 'The app could not start'), h('p', {}, e.message), h('p', {}, 'Your progress file is in the data folder. A backup called progress.json.bak is next to it.')); }
