// A workshop: one thing is built in several steps, without answers to choose from. The picture and the data sheet grow with every step.
// The steps themselves are in content/workshops/.
import { h, fill, inline, btn, slider } from '../ui.js';
import { icon } from '../icons.js';
import { sfx, sparks } from '../fx.js';
import { state, save, answer, log } from '../store.js';
import { byId, unitById } from '../content/index.js';
import { shopById, graded } from '../content/workshops/index.js';
import { startShop, shopDone, alone } from '../core/shops.js';
import { screen, loop } from '../film.js';
import { keypad, close, say } from '../keypad.js';
import { mountSim } from '../mission.js';
import { ideaFields } from '../ideaform.js';
import { peek } from '../sheet.js';
import { chip, moved, points } from '../rank.js';
const val = (x, d) => typeof x === 'function' ? x(d) : x;

export function workshop(id, onLeave) {
  const w = shopById[id], u = unitById[id], place = h('div', { class: 'scroller' }), count = h('span', { class: 'shopcount' }); let s = startShop(state, id), stops = [], open = null, reached = false;
  const has = k => !!s.steps[k], halt = () => { stops.forEach(f => f()); stops = []; }; onLeave(halt);
  const { cv, g } = screen('Picture of what you are building', 480, 200), stopPicture = loop(t => w.draw(g, s.d, t, has)); onLeave(stopPicture);
  const caption = h('p', { class: 'shopcap', role: 'status' }), rows = h('dl'), data = h('section', { class: 'shopdata' }, h('h2', {}, 'Data sheet'), rows);
  const paper = () => { fill(caption, w.caption(has)); const list = w.steps.filter(x => has(x.id)).map(x => x.row?.(s.d)).filter(Boolean); data.hidden = !list.length; fill(rows, list.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v)))); fill(count, `${w.steps.filter(x => has(x.id)).length} of ${w.steps.length}`); };

  // One step. api: solved(), hints() and the place for the task.
  function body(step) {
    const tries = (s.work[step.id] ||= { tries: 0, hints: 0, shown: false }), box = h('div', { class: 'shoptask' }), help = h('div', { class: 'shophelp' }), after = h('div'); let done = false, show = null;
    const solved = (extra = null) => {
      if (done) return; done = true; s.steps[step.id] = { hints: tries.hints, tries: tries.tries, shown: tries.shown }; delete s.work[step.id]; reached = true; save(); paper(); fill(help); const last = w.steps.every(x => has(x.id)), why = val(step.why, s.d);
      const next = btn(last ? 'Finish' : 'Next step', () => { sfx('tap'); open = null; render(true); }, 'primary main'); if (!why) { next.click(); return; }
      sfx('good'); fill(after, h('div', { class: 'winbox shopwhy' }, icon('check'), h('div', {}, extra, h('p', {}, inline(why)))), h('div', { class: 'endacts' }, next)); after.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    // Three hints, from a nudge to the way itself. After the third one the app can also do it.
    const hints = () => fill(help, h('div', { class: 'shophints' }, step.hints.slice(0, tries.hints).map((x, i) => h('p', {}, h('b', {}, `Hint ${i + 1}`), inline(val(x, s.d))))), h('div', { class: 'surerow' },
      tries.hints < step.hints.length ? btn(tries.hints ? 'Another hint' : 'Give me a hint', () => { tries.hints++; save(); sfx('tap'); hints(); }, 'small quiet') : show ? btn(show[0], () => { tries.shown = true; save(); show[1](); }, 'small quiet') : null,
      (step.look || (step.skillAt ? [step.skillAt] : [])).map(x => h('button', { type: 'button', class: 'btn small quiet', onclick: () => peek(byId[x]) }, icon('book'), `Sheet: ${byId[x].short}`))));

    if (step.kind === 'set') {
      const v = () => s.d[step.key] ?? step.start, word = h('strong', { class: 'shopword' }), draw = () => { fill(word, step.word ? step.word(v()) : null); word.style.setProperty('--tone', step.tone ? step.tone(v()) : ''); }; s.d[step.key] = v(); draw();
      fill(box, step.word ? word : null, slider(step.label, { min: step.min, max: step.max, step: step.step, value: v(), show: step.show, onchange: x => { s.d[step.key] = x; draw(); save(); } }), h('div', { class: 'endacts' }, btn(step.button, e => { e.currentTarget.parentNode.remove(); box.querySelector('input').disabled = true; solved(); }, 'primary main')));
      if (step.tone) { const n = 24; box.querySelector('input').style.setProperty('--scale', `linear-gradient(90deg,${Array.from({ length: n + 1 }, (_, i) => step.tone(step.min + (step.max - step.min) * i / n)).join(',')})`); box.classList.add('tones'); }
    } else if (step.kind === 'number') {
      const a = step.a(s.d), msg = h('p', { class: 'soft clue', role: 'status' }), go = btn('Check', () => check(), 'primary main', { disabled: true }), full = () => `${step.how(s.d)} = ${say(a)} ${step.unit}`, pad = keypad({ unit: step.unit, onchange: t => { go.disabled = !t || t === '−'; } }); pad.el.want = a; stops.push(pad.stop);
      const finish = m => { pad.lock(); go.remove(); solved(h('p', {}, h('b', {}, full()), ' ', points(m))); };
      const check = () => {
        const good = close(pad.value, a, step.tol), first = !tries.tries++ && !tries.shown; let m = null;
        if (first) { m = answer({ id: `${step.skillAt}/shop-${step.id}`, lesson: step.skillAt, skill: 'numbers', d: step.d, guess: 0, w: tries.hints > 1 ? 0.5 : 1 }, good); moved(m); }
        if (good) return finish(m); sfx('bad'); const k = pad.value / a, near = [10, 100, 1000, 1e6].find(q => close(k, q, 0.05) || close(k, 1 / q, 0.05));
        fill(msg, near ? `The digits are right, but you are off by a factor of ${near.toLocaleString('en')}. Look at the units.` : close(pad.value, 1 / a, 0.03) ? 'Upside down: you divided the wrong way round.' : tries.tries > 2 && tries.hints < 3 ? 'Not yet. A hint helps more than another try.' : `Not yet. ${pad.value > a ? 'Too much.' : 'Too little.'}`); pad.clear(); save();
      };
      box.onkeydown = e => { if (e.key === 'Enter' && !go.disabled && go.isConnected && e.target.tagName !== 'BUTTON') check(); }; const enter = e => { if (e.key === 'Enter' && !go.disabled && go.isConnected && (document.activeElement === document.body || document.activeElement?.id === 'main')) { e.preventDefault(); check(); } }; document.addEventListener('keydown', enter); stops.push(() => document.removeEventListener('keydown', enter));
      show = ['Show me the result', () => { pad.set(say(a).replace(/,/g, '')); sfx('step'); finish(null); }]; fill(box, h('p', { class: 'shopq' }, inline(val(step.q, s.d))), pad.el, msg, h('div', { class: 'endacts' }, go)); hints();
    } else if (step.kind === 'sim') {
      const own = (s.sims[step.id] ||= {}), start = () => { box.replaceChildren(); const stop = mountSim(box, step.sim(s.d), own, () => { step.take(s.d, own); const from = step.look?.at(-1) || step.skillAt || w.from, m = tries.shown ? null : answer({ id: `${from}/shop-${step.id}`, lesson: from, skill: 'build', d: 1250, guess: 0, w: tries.hints > 1 ? 0.5 : 1 }, true); moved(m); solved(m ? h('p', {}, h('b', {}, 'Built'), ' ', points(m)) : null); }); stops.push(stop); };
      start(); if (step.sol) show = ['Place the parts for me', () => { const [level, parts] = step.sol(s.d); own.boards = { ...own.boards, [level]: { ...own.boards?.[level], parts: structuredClone(parts), knobs: {} } }; save(); halt(); start(); hints(); sfx('flip'); }]; hints();
    } else {
      const d = (s.d.own ||= {}), form = ideaFields(d, ready => { keep.disabled = !ready; save(); }), keep = btn('Save it in the forge', () => { form.save(w.from, step.breaks(s.d)); s.d.idea = d.idea.trim(); delete s.d.own; sfx('good'); solved(); }, 'primary main', { disabled: !form.ready() });
      fill(box, h('ul', { class: 'shopsparks' }, step.sparks.map(x => h('li', {}, x))), h('h2', { class: 'ask small' }, step.q), form.els, h('div', { class: 'endacts' }, btn('No idea yet', () => { delete s.d.own; solved(); }, 'quiet'), keep));
    }
    return [step.say ? h('p', { class: 'shopsay' }, inline(val(step.say, s.d))) : null, box, help, after];
  }

  function render(scroll = false) {
    halt(); paper(); if (w.steps.every(x => has(x.id))) return ending(); const now = open ||= w.steps.find(x => !has(x.id)).id; let here;
    const list = h('ol', { class: 'shopsteps' }, w.steps.map((x, i) => { const ok = has(x.id), on = x.id === now, r = ok && x.row?.(s.d), li = h('li', { class: ok ? 'done' : on ? 'now' : '', 'data-step': x.id, 'aria-current': on ? 'step' : null }, h('div', { class: 'shophead' }, h('i', {}, ok ? icon('check') : i + 1), h('h2', {}, x.name), r ? h('span', {}, r[1]) : null), on ? body(x) : null); if (on) here = li; return li; }));
    fill(place, h('div', { class: `shop ${u.track}` }, h('div', { class: 'shopside' }, h('div', { class: 'shoppic dark' }, cv), caption, data), h('div', { class: 'shopmain' }, h('div', { class: 'shopintro', hidden: has(w.steps[0].id) }, h('p', { class: 'eyebrow' }, `Workshop, ${w.time.toLowerCase()}`), h('h1', {}, w.name), h('p', {}, w.about), h('p', { class: 'soft' }, 'There is nothing to choose from here. You calculate, build and test, and everything is saved, so you can stop at any point.')), list)));
    if (scroll) requestAnimationFrame(() => { const y = here.getBoundingClientRect().top + scrollY - 76; window.scrollTo({ top: Math.max(0, y), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); });
  }
  function ending() {
    const own = alone(s, w), all = graded(w).length, first = shopDone(state, id, own), badge = h('div', { class: 'shoppic dark' }, cv), c = state.units[id]; if (reached) { reached = false; if (first) log('workshop'); save(); setTimeout(() => { sfx('win'); sparks(badge, 80); }, 250); window.scrollTo(0, 0); }
    fill(place, h('div', { class: `shop end ${u.track}` }, h('div', { class: 'shopside' }, badge, caption), h('div', { class: 'shopmain' }, h('p', { class: 'eyebrow' }, 'Workshop finished'), h('h1', {}, w.end(s.d)), h('p', { class: 'shopown' }, h('b', {}, `${own} of ${all}`), own === all ? ' steps entirely on your own' : ' steps on your own, with no more than one hint'), data,
      h('div', { class: 'endacts' }, c?.passed ? h('a', { class: 'btn primary main', href: '#/map/' + u.track }, 'Back to the map') : h('a', { class: 'btn primary main', href: '#/checkpoint/' + id }, `Checkpoint: ${u.name}`), btn('Build another one', () => { s = startShop(state, id, true); save(); open = null; sfx('flip'); render(); window.scrollTo(0, 0); }), h('a', { class: 'btn quiet', href: '#/forge' }, 'To the forge')), h('h2', { class: 'shopmore' }, 'Read more'), h('ul', { class: 'sources' }, w.more.map(m => h('li', {}, h('a', { href: m.u, target: '_blank', rel: 'noreferrer' }, m.t))))))); place.querySelector('.main')?.focus({ preventScroll: true });
  }
  render(); return h('div', { class: `player ${u.track}` }, h('header', { class: 'playtop' }, h('a', { class: 'iconbtn', href: '#/map/' + u.track, 'aria-label': 'Close the workshop' }, icon('close')), h('span', { class: 'playname wide' }, w.name), count, chip()), place);
}
