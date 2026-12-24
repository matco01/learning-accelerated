// An open challenge: a goal and limits, no steps. The first one goes through the decisions of an engineer one after the other. Then the learner designs,
// says what will come out, tests, improves, and hands the design in. The rules are in core/designs.js, the challenges in content/challenges/.
import { h, fill, inline, btn, shuffle } from '../ui.js';
import { icon } from '../icons.js';
import { sfx, sparks } from '../fx.js';
import { state, save, today, me, uid, log, answer } from '../store.js';
import { byId, unitById } from '../content/index.js';
import { challengeById, challenges } from '../content/challenges/index.js';
import { judge, numbers, designOf, handed, handIn, again, isBack, backOn, guidance, SHARE, HINT } from '../core/designs.js';
import { design } from '../core/rating.js';
import { designWorth } from '../core/coach.js';
import { bench } from '../sims/board.js';
import { benches } from '../sims/open.js';
import { PARTS } from '../core/board.js';
import { screen, loop } from '../film.js';
import { keypad, close, say } from '../keypad.js';
import { peek } from '../sheet.js';
import { chip, moved, points, dial, turn, signed, bar, pointsIn, topicOf } from '../rank.js';

const dateOf = d => new Date(d * 864e5).toLocaleDateString('en', { day: 'numeric', month: 'long', timeZone: 'UTC' });
export function challenge(id, onLeave) {
  const c = challengeById[id], u = unitById[c.unit], place = h('div', { class: 'scroller' }), info = h('span', { class: 'shopcount' }); let r = state.designs[id], stops = [], known = null;
  const halt = () => { stops.forEach(f => f()); stops = []; }; onLeave(halt);
  const { cv, g } = screen('Picture of what you are designing', 480, 200), picture = loop(t => c.draw(g, t)); onLeave(picture);
  // The numbers of a round are kept, so that they stay the same whatever happens later.
  const start = () => { r = designOf(state, id); r.v ||= numbers(c, me().id, r.nr); r.way ||= guidance(state, id, challenges.filter(x => x.unit === c.unit).map(x => x.id)); save(); };
  const level = () => ({ ...c.level(r.v), id: `${id}-${r.nr}` });
  // What the learner designs with: the circuit board, or the workbench that the challenge names. seen(m) hands it what a test has measured.
  const table = (root, { judge = () => {}, onchange = () => {}, look }) => { const stop = c.bench ? benches[c.bench](root, { c, v: r.v, judge, onchange, look: look && c.known(r.v) }, look ? {} : r.box, look ? () => {} : save) : look ? bench(root, { ...c.level(r.v), id: 'known', tools: {}, look: true }, { boards: { known: { parts: c.known(r.v), knobs: {} } } }, () => {}) : bench(root, { ...level(), judge, onchange }, r.box, save); stops.push(stop); return stop; };
  if (r && !r.v) start();

  // What is asked for. After a test every line says what was measured.
  const limits = h('ul', { class: 'limits' }), drawLimits = (lines = c.limits(r.v)) => fill(limits, lines.map(l => h('li', { class: l.ok === true ? 'yes' : l.ok === false ? 'no' : null }, icon(l.ok === true ? 'check' : l.ok === false ? 'close' : 'flag'), h('span', {}, h('b', {}, l.name), h('span', {}, l.want), l.got !== undefined && typeof l.got !== 'function' ? h('em', {}, `You: ${l.got}`) : null))));
  // On a phone the limits stand above the steps, folded up while the decisions are made.
  const small = innerWidth <= 900, brief = (open = true) => h(small ? 'details' : 'section', { class: 'shopdata brief', open: small && open }, small ? h('summary', {}, h('h2', {}, 'The limits')) : h('h2', {}, 'The limits'), limits, h('details', { open: !small }, h('summary', {}, 'Good to know'), h('ul', { class: 'goodtoknow' }, c.facts.map(f => h('li', {}, f))), h('div', { class: 'surerow' }, c.uses.map(x => h('button', { type: 'button', class: 'btn small quiet', onclick: () => peek(byId[x]) }, icon('book'), byId[x].short)))));

  const intro = () => { fill(info); fill(place, h('div', { class: `shop end ${u.track}` }, h('div', { class: 'shopside' }, h('div', { class: 'shoppic dark' }, cv)), h('div', { class: 'shopmain' }, h('p', { class: 'eyebrow' }, `Open challenge, ${c.time}`), h('h1', {}, c.name), h('p', {}, c.about),
    h('ul', { class: 'rules' }, [['flag', 'A goal and limits.', 'No steps, and more than one right way.'], ['gear', 'Your own numbers.', 'Somebody else gets other ones, so a copied design does not fit.'], ['progress', `About ${Math.max(1, Math.round(c.uses.reduce((a, x) => a + designWorth(topicOf(x), today()), 0) / c.uses.length))} of 100 in each of ${c.uses.length} topics.`, 'Nothing else brings these points. The better you know a topic, the longer they stay.']].map(([i, a, b]) => h('li', {}, icon(i), h('span', {}, h('b', {}, a + ' '), b)))),
    h('p', { class: 'soft' }, `It needs ${c.uses.map(x => byId[x].short).join(', ')}. Everything is saved, so you can stop at any point.`), h('div', { class: 'endacts' }, btn('Show me the task', () => { start(); sfx('tap'); render(true); }, 'primary main'))))); };

  // One decision. It counts for the rating of the topic it belongs to, because it needs the same knowledge as a question.
  function decision(p, next) {
    const box = h('div', { class: 'shoptask' }), after = h('div'), done = (good, first = good) => {
      r.plan[p.id] = good ? 1 : 0; const m = answer({ id: `${c.from}/plan-${c.id}-${p.id}`, lesson: c.from, skill: p.kind === 'number' ? 'numbers' : 'apply', d: 1150, guess: p.kind === 'number' ? 0 : p.kind === 'pick' ? 1 / 3 : 0.05, w: 0.7 }, first, { free: true }); moved(m); save(); sfx(good ? 'good' : 'bad');
      fill(after, h('div', { class: 'winbox shopwhy' + (good ? '' : ' off') }, icon(good ? 'check' : 'close'), h('div', {}, h('p', {}, points(m), ' ', inline(p.why)))), h('div', { class: 'endacts' }, btn(next ? 'Next decision' : 'Now design it', () => { sfx('tap'); render(true); }, 'primary main'))); after.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    if (p.kind === 'pick') { const list = h('div', { class: 'opts' }, shuffle(p.o.map((o, i) => [o, i])).map(([o, i]) => h('button', { type: 'button', class: 'opt', 'data-i': i, onclick: e => { [...list.children].forEach(b => { b.disabled = true; if (+b.dataset.i === p.a) b.classList.add('right'); }); if (i !== p.a) e.currentTarget.classList.add('wrong'); done(i === p.a); } }, h('span', {}, o)))); fill(box, list); }
    else if (p.kind === 'many') {
      const on = new Set(), go = btn('Check', () => { go.remove(); let wrong = 0; [...list.children].forEach(b => { const i = +b.dataset.i, need = !!p.items[i][1]; b.disabled = true; if (need) b.classList.add('right'); else if (on.has(i)) b.classList.add('wrong'); if (need !== on.has(i)) wrong++; }); done(!wrong); }, 'primary main', { disabled: true });
      const list = h('div', { class: 'ticks' }, shuffle(p.items.map((x, i) => [x[0], i])).map(([t, i]) => h('button', { type: 'button', class: 'tick', 'aria-pressed': 'false', 'data-i': i, onclick: e => { on.has(i) ? on.delete(i) : on.add(i); e.currentTarget.setAttribute('aria-pressed', String(on.has(i))); go.disabled = !on.size; sfx('tap'); } }, icon('check'), t))); fill(box, list, h('div', { class: 'endacts' }, go));
    } else {
      let tries = 0; const msg = h('p', { class: 'soft clue', role: 'status' }), go = btn('Check', () => check(), 'primary main', { disabled: true }), pad = keypad({ unit: p.unit, onchange: t => { go.disabled = !t || t === '−'; } }); pad.el.want = p.a; stops.push(pad.stop);
      const check = () => { const good = close(pad.value, p.a, p.tol); if (!good && !tries++) { sfx('bad'); fill(msg, p.nudge); pad.clear(); return; } pad.lock(); go.remove(); fill(msg, h('b', {}, `${p.how} = ${say(p.a)} ${p.unit}`)); done(good, good && tries === 0); };
      fill(box, pad.el, msg, h('div', { class: 'endacts' }, go));
    }
    return [h('p', { class: 'shopq' }, inline(p.q)), box, after];
  }

  // The design itself: the board, what it costs, the test, and hints that take points away.
  function studio() {
    const root = h('div', { class: 'shoptask studio' }), cost = h('p', { class: 'costline', role: 'status' }), out = h('div', { class: 'verdictbox' }), help = h('div', { class: 'shophelp' }), old = handed(r); let desk = null;
    const test = parts => {
      const m = c.measure(r.v, parts); if (m.trouble) { sfx('bad'); fill(out, h('div', { class: 'winbox off' }, icon('close'), h('p', {}, m.trouble))); return; }
      if (r.said === undefined) return ask(parts); r.tests++; const j = judge(c, r.v, m, r); drawLimits(j.lines); save(); desk.result?.(m); const miss = j.lines.filter(l => !l.ok);
      if (!j.ok) { sfx('bad'); fill(out, h('div', { class: 'winbox off' }, icon('close'), h('div', {}, h('p', {}, h('b', {}, `${j.lines.length - miss.length} of ${j.lines.length} limits kept`)), h('ul', { class: 'misses' }, miss.map(l => h('li', {}, h('b', {}, l.name + ': '), `${l.got}. Asked for: ${l.want}.`)))))); }
      else { sfx('good'); const got = c.best.of(m), best = c.best.top(r.v), better = !old || j.score > old.score; fill(out, h('div', { class: 'winbox' }, icon('check'), h('div', {}, h('p', {}, h('b', {}, 'All limits kept. '), `${c.best.say(got)}. ${j.beaten ? 'That beats the best design we know.' : `The best design we know: ${c.best.say(best)}.`}`), h('p', { class: 'soft' }, `Worth ${Math.round(j.score * 100)} of 100 now.${old && !better ? ` You already handed in one for ${Math.round(old.score * 100)}.` : ' You can hand it in, or make it better first.'}`))), h('div', { class: 'endacts' }, btn('Hand it in', () => deliver(parts, m, j), 'primary main'))); sparks(limits, 26); }
      out.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    // Whoever says first what will come out learns more from what does come out.
    const ask = parts => { const go = btn('Now test it', () => { r.said = pad.value; pad.stop(); save(); test(parts); }, 'primary main', { disabled: true }), pad = keypad({ unit: c.predict.unit, onchange: t => { go.disabled = !t; } }); stops.push(pad.stop); fill(out, h('div', { class: 'saidbox' }, h('h2', { class: 'ask small' }, c.predict.q), h('p', { class: 'soft' }, c.predict.how(r.v)), pad.el, h('div', { class: 'endacts' }, go))); out.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    const hints = () => { const list = c.hints(r.v); fill(help, h('div', { class: 'shophints' }, list.slice(0, r.hints).map((x, i) => h('p', {}, h('b', {}, `Hint ${i + 1}`), x))), r.hints < list.length ? h('div', { class: 'surerow' }, btn(`${r.hints ? 'Another hint' : 'Give me a hint'} (−${Math.round(HINT * 100)} of 100)`, () => { r.hints++; save(); sfx('tap'); hints(); }, 'small quiet')) : null); };
    const changed = parts => { fill(out); if (!c.costOf) return; const x = c.costOf(parts, r.v), most = r.v.budget ?? r.v.eur, over = x > most + 1e-9; cost.className = 'costline' + (over ? ' over' : ''); fill(cost, h('b', {}, c.euro(x)), ` of ${c.euro(most)}`); };
    desk = table(root, { judge: test, onchange: changed }); if (c.costOf) root.querySelector('.boardacts').before(cost); hints(); return [root, out, help];
  }
  // Handing in: the points go to every topic the challenge needs.
  function deliver(parts, m, j) {
    const way = c.ways.find(w => w.is(parts, r.v)), first = !handed(r), run = handIn(state, id, { score: j.score, how: j.how, way: way?.id || 'own' }, today()); Object.assign(run, { m: Object.fromEntries(Object.entries(m).filter(x => typeof x[1] === 'number').map(([k, x]) => [k, Number(x.toPrecision(4))])), near: j.near, hints: r.hints, parts: structuredClone(parts) });
    const from = c.uses.map(x => [x, pointsIn(x)]), won = design(state, id + r.nr, c.uses, j.score, today()); moved(won); if (first) log('design');
    // A way that none of the known ones describes is worth keeping, whoever had it first.
    if (first && !way) state.ideas.unshift({ id: uid(), from: c.from, at: new Date().toISOString(), breaks: c.name, idea: `My own way: ${c.describe ? c.describe(parts, r.v) : partList(parts)}. ${c.best.say(c.best.of(m))}.`, works: '', fails: c.doubt?.[0] || 'Does it also work with real parts?', test: c.doubt?.[1] || 'Build it on a breadboard and measure', status: 'new', result: '' });
    save(); render(true, { from, won });
  }
  const partList = parts => { const n = {}; for (const p of parts) if (p.t !== 'wire') n[p.t] = (n[p.t] || 0) + 1; return Object.entries(n).map(([t, k]) => `${k} ${t === 'led' ? 'LED' : PARTS[t].name.toLowerCase()}${k > 1 ? 's' : ''}`).join(', '); };

  function ending(news) {
    const run = handed(r), way = c.ways.find(w => w.id === run.way), back = backOn(r), ready = isBack(r, today()), row = (name, got, of, about) => h('li', {}, h('span', {}, h('b', {}, name), about), of ? bar(got / of) : h('span'), h('strong', {}, of ? `${Math.round(got * 100)} of ${Math.round(of * 100)}` : signed(Math.round(got * 100)))), badge = h('div', { class: 'seal on' }, icon('check'), h('b', {}, `${Math.round(run.score * 100)} of 100`));
    const best = c.best.top(r.v), mine = run.m[c.best.key], board = h('div'), show = btn('See the best design we know', () => { show.remove(); fill(board, h('p', {}, c.because(r.v))); table(board, { look: true }); });
    const topics = (news?.from || c.uses.map(x => [x, null])).map(([x, was]) => ({ x, was, el: dial(x, { size: 50, from: was }) })); if (news) { setTimeout(() => { sfx('win'); sparks(badge, 90); topics.forEach(t => turn(t.el, news.won.topics.find(q => q.id === t.x).after)); }, 250); }
    const look = r.way === 'look back' && !run.look ? h('div', { class: 'lookback' }, h('h2', { class: 'ask small' }, 'Look back: which decision would you make differently now?'), h('div', { class: 'surerow' }, [...c.plan(r.v).map(p => p.name), 'None'].map(t => h('button', { type: 'button', class: 'chip', onclick: e => { run.look = t; save(); sfx('good'); e.currentTarget.closest('.lookback').remove(); } }, t)))) : null;
    fill(info); fill(place, h('div', { class: `shop end ${u.track}` }, h('div', { class: 'shopside' }, h('div', { class: 'shoppic dark' }, cv), h('p', { class: 'shopcap' }, c.goal(r.v))), h('div', { class: 'shopmain' }, h('p', { class: 'eyebrow' }, 'Your design'), badge, h('h1', {}, `${c.best.say(mine)}${(c.best.low ? mine < best * 0.995 : mine > best * 1.005) ? ', better than the best design we know' : ''}`),
      h('p', {}, way ? [h('b', {}, way.name + '. '), way.say] : [h('b', {}, 'We have not seen this way before. '), 'It is among your ideas now, under Build.']),
      h('ul', { class: 'scores' }, row('All limits kept', SHARE.limits, SHARE.limits, 'The design works.'), row('How good it is', SHARE.how * run.how, SHARE.how, `You: ${c.best.say(mine)}. The best we know: ${c.best.say(best)}.`), row('Your prediction', SHARE.said * run.near, SHARE.said, run.near === 1 ? 'You knew what would come out.' : `You said ${say(r.said)}.`), run.hints ? row('Hints', -HINT * run.hints, 0, `${run.hints} of ${c.hints(r.v).length}`) : null),
      h('ul', { class: 'roundtopics' }, topics.map(t => { const q = news?.won.topics.find(y => y.id === t.x); return h('li', {}, t.el, h('span', {}, h('b', {}, byId[t.x].short), q ? (q.after === q.before ? 'no change' : `${signed(q.after - q.before)} of 100`) : null)); })), look,
      h('div', { class: 'compareit' }, show, board),
      h('p', { class: 'soft' }, ready ? 'Some time has passed. Now you get other numbers.' : `On ${dateOf(back)} it comes back with other numbers. Then you can win back what has faded, and more.`),
      h('div', { class: 'endacts' }, ready ? btn('Design it with new numbers', () => { r = again(state, id); start(); sfx('flip'); render(true); }, 'primary main') : h('a', { class: 'btn primary main', href: '#/map/' + u.track }, 'Back to the map'), btn('Improve this design', () => { editing = true; sfx('tap'); render(true); }), h('a', { class: 'btn quiet', href: '#/forge' }, 'Your ideas')))));
  }
  let editing = false;
  function render(scroll = false, news = null) {
    halt(); if (scroll) window.scrollTo(0, 0); if (!r) return intro(); if (handed(r) && (!editing || news)) { editing = false; return ending(news); }
    const plan = r.way === 'ask' ? c.plan(r.v) : [], open = plan.find(p => r.plan[p.id] === undefined), steps = [...plan, { id: 'design', name: 'Design it' }], now = open || steps.at(-1), i = steps.indexOf(now); drawLimits(); fill(info, plan.length ? `${i + 1} of ${steps.length}` : null); let here;
    const list = h('ol', { class: 'shopsteps' }, steps.map((p, k) => { const li = h('li', { class: k < i ? 'done' : p === now ? 'now' : '', 'data-step': p.id, 'aria-current': p === now ? 'step' : null }, h('div', { class: 'shophead' }, h('i', {}, k < i ? icon('check') : k + 1), h('h2', {}, p.name)), p !== now ? null : p.id === 'design' ? studio() : decision(p, plan[i + 1])); if (p === now) here = li; return li; }));
    fill(place, h('div', { class: `shop ${u.track}` }, h('div', { class: 'shopside' }, h('div', { class: 'shoppic dark' }, cv), small ? null : brief()), h('div', { class: 'shopmain' }, h('div', { class: 'shopintro' }, h('p', { class: 'eyebrow' }, 'Open challenge' + (r.nr > 1 ? `, round ${r.nr}` : '')), h('h1', {}, c.name), h('p', {}, h('b', {}, c.goal(r.v))), h('p', { class: 'soft' }, c.story(r.v))), small ? brief(!open) : null, list)));
    if (scroll && i) requestAnimationFrame(() => { const y = here.getBoundingClientRect().top + scrollY - 76; window.scrollTo({ top: Math.max(0, y), behavior: 'instant' }); });
  }
  render(); return h('div', { class: `player ${u.track}` }, h('header', { class: 'playtop' }, h('a', { class: 'iconbtn', href: '#/map/' + u.track, 'aria-label': 'Close the challenge' }, icon('close')), h('span', { class: 'playname wide' }, c.name), info, chip()), place);
}
