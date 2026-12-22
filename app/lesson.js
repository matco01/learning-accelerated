import { h, fill, rich, inline, area, choices, copy } from './ui.js';
import { state, rec, save, stepsDone, key, finish, addQuestion, uid } from './store.js';
import { LABELS, lessons, tracks } from './content/index.js';
import { missions } from './core/missions.js';
import { sims } from './sims/index.js';
import { studyView } from './study.js';
export const STEPS = ['Guess', 'Ask why', 'Study', 'Build', 'Explain', 'Challenge'];
const btn = (t, f, c = '', extra = {}) => h('button', { type: 'button', class: 'btn ' + c, onclick: f, ...extra }, t);

export function mountSim(root, build, data, done) {
  const box = h('div', { class: 'sim' }); root.append(box);
  try { return sims[build.id](box, { build, data, lab: state.lab, save, done }); }
  catch (e) { console.error(e); fill(box, h('p', { class: 'simnote' }, 'This simulator stopped working: ' + e.message)); }
}
export function lessonPage(l, stepNo, onLeave) {
  const r = rec(l.id), page = h('article', { class: `lesson ${l.track}` }), bar = h('ol', { class: 'steps' }), body = h('div', { class: 'stepbody' }), end = h('div');
  const go = n => { location.hash = `#/lesson/${l.id}/${n + 1}`; };
  const refresh = () => { const d = stepsDone(l); fill(bar, STEPS.map((t, i) => h('li', {}, h('a', { href: `#/lesson/${l.id}/${i + 1}`, class: d[i] ? 'done' : '', 'aria-current': i === stepNo ? 'step' : null }, t, d[i] ? h('span', { class: 'sr' }, ' (done)') : null)))); };
  const next = (enabled = true) => stepNo < 5 ? btn(`Next: ${STEPS[stepNo + 1].toLowerCase()}`, () => go(stepNo + 1), 'primary', { disabled: !enabled }) : null;
  const redraw = () => { save(); refresh(); fill(body, views[stepNo]()); };

  const guess = () => {
    if (!r.revealed) {
      const b = btn('Lock in my guess', () => { r.revealed = true; redraw(); }, 'primary', { disabled: !(r.guess || '').trim() || !r.confidence }), upd = () => { b.disabled = !(r.guess || '').trim() || !r.confidence; };
      const conf = h('div'), pick = () => fill(conf, choices([[25, 'Just guessing'], [50, 'Half sure'], [75, 'Fairly sure'], [95, 'Almost certain']], r.confidence, v => { r.confidence = v; save(); pick(); upd(); }, 'How sure are you?')); pick();
      return [h('p', { class: 'lead' }, inline(l.hook)), area('Your guess, before you see anything', r.guess, v => { r.guess = v; save(); upd(); }, { rows: 4, placeholder: 'A wrong guess is useful. It shows what to look for.' }), h('p', { class: 'label' }, 'How sure are you?'), conf, h('div', { class: 'actions' }, b)];
    }
    return [h('p', { class: 'lead' }, inline(l.hook)), h('h3', {}, 'You said'), h('blockquote', {}, r.guess), h('h3', {}, 'The short answer'), h('div', { class: 'answerbox' }, rich(l.answer)), h('p', { class: 'label' }, 'How close were you?'), choices([['wrong', 'Off'], ['partly', 'Partly right'], ['right', 'Right']], r.grade, v => { r.grade = v; redraw(); }, 'How close were you?'), h('div', { class: 'actions' }, next(!!r.grade))];
  };
  const why = () => {
    const out = []; let open = true;
    l.whys.forEach((w, i) => {
      if (!open) return; const a = (r.whys[i] ||= { text: '', seen: false });
      if (a.seen) out.push(h('li', {}, h('h3', {}, inline(w.q)), a.text.trim() ? h('p', { class: 'mine' }, 'You: ' + a.text) : null, h('div', {}, rich(w.a))));
      else { open = false; const b = btn('Compare', () => { a.seen = true; redraw(); }, 'primary', { disabled: !a.text.trim() }); out.push(h('li', { class: 'open' }, h('h3', {}, inline(w.q)), area('Your answer', a.text, v => { a.text = v; save(); b.disabled = !v.trim(); }, { rows: 3, hidden: true, placeholder: 'What do you think?' }), h('div', { class: 'actions' }, b, btn('I do not know yet', () => { a.seen = true; redraw(); }, 'quiet')))); }
    });
    const parts = [h('p', { class: 'lead' }, 'Keep asking why until you hit the bottom. Answer each one yourself first.'), h('ol', { class: 'whys' }, out)];
    if (open) {
      parts.push(h('h3', {}, 'What kind of bottom is this?'), h('p', {}, 'Is the last answer something nobody can change, or a decision somebody made?'), choices(Object.entries(LABELS).map(([k, v]) => [k, v.name]), r.endGuess, v => { r.endGuess = v; redraw(); }, 'Kind of bottom'));
      if (r.endGuess) parts.push(h('div', { class: 'answerbox' }, h('p', {}, h('strong', {}, `This lesson says: ${LABELS[l.end].name.toLowerCase()}. `), r.endGuess === l.end ? 'You saw it the same way. ' : `You chose "${LABELS[r.endGuess].name}". If you have good reasons, keep them. `, LABELS[l.end].about), rich(l.endNote)));
      let q = ''; const said = h('span', { role: 'status', class: 'said' }); const f = area('Your own next why', '', v => { q = v; }, { rows: 2, placeholder: 'What still bothers you about this?' });
      parts.push(f, h('div', { class: 'actions' }, btn('Save my question', () => { if (addQuestion(q, l.id)) { q = ''; f.querySelector('textarea').value = ''; said.textContent = 'Saved under Ideas.'; } else said.textContent = 'Write a question first.'; }), next(!!r.endGuess), said));
    }
    return parts;
  };
  const study = () => studyView(l, r, onLeave, () => refresh());
  const builds = () => [l.builds.map((b, i) => {
    const d = (r.builds[key(b)] ||= { data: {} }), sec = h('section', { class: 'build' }), after = h('div');
    const showAfter = () => { if (!d.done) return fill(after); let said; fill(after, h('div', { class: 'donebox' }, h('p', {}, h('strong', {}, 'Mission complete.'), d.predict ? ` You predicted: "${d.predict}"` : ''), area('What surprised you?', d.surprise, v => { d.surprise = v; save(); }, { rows: 2, placeholder: 'Compare what happened with your prediction.' }), h('div', { class: 'actions' }, btn('Save it as a question', () => { said.textContent = addQuestion(d.surprise || '', l.id) ? 'Saved under Ideas.' : 'Write something first.'; }), said = h('span', { role: 'status', class: 'said' })))); };
    const done = () => { if (!d.done) { d.done = true; save(); refresh(); nav?.replaceChildren(next()); showAfter(); } };
    const start = () => { const place = h('div'); fill(sec, h('h3', {}, b.title), h("p", { class: "goal" }, inline(b.goal)), place, after); showAfter(); if (b.kind === 'code') codeMission(place, b, d, done); else onLeave(mountSim(place, b, d.data, done)); };
    if (d.started) start(); else { const s = btn('Lock it in and start', () => { d.started = true; save(); start(); }, 'primary', { disabled: !(d.predict || '').trim() }); fill(sec, h('h3', {}, l.builds.length > 1 ? `${i + 1}. ${b.title}` : b.title), h("p", { class: "goal" }, inline(b.goal)), h('p', {}, h("strong", {}, "Predict first. "), inline(b.predict)), area('Your prediction', d.predict, v => { d.predict = v; save(); s.disabled = !v.trim(); }, { rows: 2 }), h('div', { class: 'actions' }, s)); }
    return sec;
  }), nav = h('div', { class: 'actions' }, next())];
  let nav;
  const explain = () => {
    const found = h('p', { class: 'jargon', role: 'status' }), list = () => { const t = (r.explain || '').toLowerCase(), w = l.explain.jargon.filter(j => t.includes(j)); found.textContent = w.length ? `Expert words you used: ${w.join(', ')}. Did you explain each one?` : ''; };
    const b = btn('Check my explanation', () => { r.explainShown = true; redraw(); }, 'primary', { disabled: (r.explain || '').trim().length < 80 }), count = h('span', { class: 'said' });
    const upd = () => { const n = (r.explain || '').trim().length; b.disabled = n < 80; count.textContent = n < 80 ? 'Write at least two or three sentences.' : ''; list(); }; upd();
    const cb = h('button', { type: 'button', class: 'btn', onclick: () => copy(tutorPrompt(l, r.explain), cb) }, 'Copy it for Claude to question');
    return [h('p', { class: 'lead' }, l.explain.prompt), h('p', {}, 'Write it from memory. Where you get stuck is exactly what you have not understood yet.'), area('Your explanation', r.explain, v => { r.explain = v; save(); upd(); }, { rows: 9, hidden: true }), found,
      r.explainShown ? [h('h3', {}, 'Which of these did you cover?'), h('div', { class: 'checks' }, l.explain.points.map((p, i) => h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: r.checks.includes(i), onchange: e => { r.checks = e.target.checked ? [...r.checks, i] : r.checks.filter(x => x !== i); save(); } }), p))), h('p', {}, 'Add what is missing, in your own words. For a harder test, copy it into Claude: the prompt tells it to look for gaps without giving away the answer.'),
        h('div', { class: 'actions' }, cb, r.explainDone ? next() : btn('My explanation is good now', () => { r.explainDone = true; redraw(); }, 'primary'))] : h('div', { class: 'actions' }, b, count)];
  };
  const challenge = () => {
    const d = (r.idea ||= {}), said = h('span', { role: 'status', class: 'said' }); const pick = i => { d.pick = i; redraw(); };
    const f = [h('p', { class: 'lead' }, 'Now break something. Choose an assumption and ask what would follow if it were wrong.'), h('div', { class: 'duel' }, l.challenges.map((c, i) => h('button', { type: 'button', class: 'answer', 'aria-pressed': String(d.pick === i), onclick: () => pick(i) }, h('b', {}, c.assume), h('span', {}, c.ask))))];
    if (d.pick !== undefined) {
      const b = btn('Save the idea', () => { state.ideas.unshift({ id: uid(), from: l.id, at: new Date().toISOString(), breaks: l.challenges[d.pick].assume, idea: d.idea.trim(), works: d.works || '', fails: d.fails || '', test: d.test.trim(), status: 'new', result: '' }); r.challenged = true; r.idea = {}; redraw(); }, 'primary'), upd = () => { b.disabled = !(d.idea || '').trim() || !(d.test || '').trim(); }; const F = (k, t, p, rows = 2) => area(t, d[k], v => { d[k] = v; save(); upd(); }, { rows, placeholder: p }); upd();
      f.push(F('idea', 'Your idea', 'It can be strange. It must not be vague.', 3), F('works', 'Why it might work', ''), F('fails', 'Why it might fail', 'Look for the strongest reason, not the easiest.'), F('test', 'The cheapest test', 'What could you do this week, for almost no money, that would tell you more?'), h('div', { class: 'actions' }, b));
    }
    if (r.challenged) f.push(h('div', { class: 'donebox' }, h('p', {}, 'Your idea is saved under ', h('a', { href: '#/ideas' }, 'Ideas'), '.')));
    return [...f, said];
  };
  const views = [guess, why, study, builds, explain, challenge], i = lessons.indexOf(l);
  const ending = () => { const d = stepsDone(l), left = STEPS.filter((_, k) => !d[k]); fill(end, stepNo !== 5 ? null : h('section', { class: 'finish' }, r.doneAt ? [h('h3', {}, 'Lesson finished'), h('p', {}, 'Its questions come back tomorrow, then after 3, 7 and 16 days, for as long as you remember them.'), lessons[i + 1] ? h('a', { class: 'btn primary', href: `#/lesson/${lessons[i + 1].id}/1` }, `Next: ${lessons[i + 1].title}`) : h('a', { class: 'btn primary', href: '#/' }, 'Back to the stack')] : [h('h3', {}, 'Finish the lesson'), h('p', {}, left.length ? `Still open: ${left.join(', ').toLowerCase()}. You can finish now and come back to them.` : 'You did every step.'), btn('Finish and plan reviews', () => { finish(l); ending(); }, 'primary')])); };
  const base = refresh; const refreshAll = () => { base(); ending(); };
  page.append(h('p', { class: 'where' }, h('a', { href: '#/' }, 'The stack'), ` / ${tracks.find(t => t.id === l.track).name} / ${l.short}`), h('h1', {}, l.title), bar, body, end);
  refreshAll(); fill(body, views[stepNo]()); save();
  const mo = new MutationObserver(ending); mo.observe(body, { childList: true }); onLeave(() => mo.disconnect());
  return page;
}
export const tutorPrompt = (l, text) => `I am learning by explaining things in my own words. Topic: "${l.title}"\n\nMy explanation:\n${text}\n\nBe a strict but friendly tutor:\n1. Say in one sentence what I got right.\n2. Find my most important mistake or gap. Do not tell me the answer. Ask me one question that lets me find it myself.\n3. Name any word I used without explaining it.\nWait for my answer before you continue.`;

export function codeMission(root, b, d, done) {
  const m = missions[b.id]; d.hints ||= 0; const out = h('div', { class: 'results', role: 'status' }), hints = h('div'); let armed = true, worker, timer;
  const ed = h('textarea', { class: 'code', rows: Math.max(16, m.starter.split('\n').length + 3), spellcheck: 'false', autocapitalize: 'off', 'aria-label': 'Your code', value: d.code ?? m.starter, oninput: e => { d.code = e.target.value; save(); } });
  const put = t => { ed.setRangeText(t, ed.selectionStart, ed.selectionEnd, 'end'); d.code = ed.value; save(); };
  ed.addEventListener('keydown', e => { if (e.key === 'Escape') { armed = false; return; } if (e.key === 'Tab' && armed && !e.shiftKey) { e.preventDefault(); put('  '); } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); go(); } else if (e.key === 'Enter') { const line = ed.value.slice(0, ed.selectionStart).split('\n').at(-1); e.preventDefault(); put('\n' + line.match(/^\s*/)[0] + (/\{\s*$/.test(line) ? '  ' : '')); } if (e.key !== 'Tab') armed = true; });
  const show = r => { run.disabled = false; fill(out, r.error ? h('p', { class: 'bad' }, r.error) : h('ul', { class: 'tests' }, r.results.map(t => h('li', { class: t.ok ? 'ok' : 'no' }, h('b', {}, t.ok ? 'Passed: ' : 'Not yet: '), t.name, t.ok ? null : h('span', {}, 'Expected ', h('code', {}, t.want), ' but got ', h('code', {}, t.got))))), r.logs?.length ? [h('p', { class: 'label' }, 'Printed with console.log'), h('pre', {}, r.logs.join('\n'))] : null, r.ok ? h('p', {}, h('strong', {}, 'All tests pass.')) : null); if (r.ok) done(); };
  const go = () => { if (run.disabled) return; run.disabled = true; fill(out, h('p', {}, 'Running.')); const stop = () => { clearTimeout(timer); worker.terminate(); }; worker = new Worker('/core/worker.js', { type: 'module' });
    worker.onerror = () => { stop(); show({ error: 'The code could not be run.' }); };
    worker.onmessage = e => { if (e.data.ready) { timer = setTimeout(() => { stop(); show({ error: 'Stopped after 3 seconds. A loop probably never ends: check what makes its condition false.' }); }, 3000); worker.postMessage({ id: b.id, code: ed.value }); } else { stop(); show(e.data); } }; };
  const run = btn('Run the tests', go, 'primary');
  const drawHints = () => fill(hints, d.hints ? h('ol', { class: 'hints' }, m.hints.slice(0, d.hints).map(t => h('li', {}, t))) : null, d.hints < m.hints.length ? h('button', { type: 'button', class: 'link', onclick: () => { d.hints++; save(); drawHints(); } }, d.hints ? 'Show another hint' : 'Show a hint') : null); drawHints();
  let sure = false; const reset = btn('Start over', () => { if (!sure) { sure = true; reset.textContent = 'Really delete my code?'; setTimeout(() => { sure = false; reset.textContent = 'Start over'; }, 3000); return; } ed.value = m.starter; d.code = m.starter; sure = false; reset.textContent = 'Start over'; save(); }, 'quiet');
  root.append(ed, h('div', { class: 'actions' }, run, reset, h('span', { class: 'said' }, 'Ctrl + Enter runs the tests')), out, hints, h('details', {}, h('summary', {}, 'The JavaScript you need here'), h('pre', { class: 'crib' }, CRIB)));
}
const CRIB = `let total = 0;              // a value that can change
const list = [4, 8, 15];    // a list; positions start at 0
list[0]                     // 4
list.length                 // 3
list.push(16);              // add at the end

for (let i = 0; i < list.length; i++) {
  total = total + list[i];  // runs once for each position
}
for (const item of list) { }  // runs once for each item

if (total === 43) { } else { }  // === asks "is it equal?"

const person = { name: 'Eva', age: 20 };
person.name                 // 'Eva'

function double(x) { return x * 2; }
console.log(double(4));     // print something to check it`;
