// One sentence, the biggest worry about it, and the cheapest test for that worry. Used by the Invent stage and at the end of a workshop.
// d keeps what was typed: idea, risk, test. changed(ready) is called after every change.
import { h, fill } from './ui.js';
import { sfx } from './fx.js';
import { state, uid } from './store.js';
import { RISKS } from './content/forge.js';
export function ideaFields(d, changed) {
  const tests = h('div'), risk = () => RISKS.find(x => x.id === d.risk), ready = () => !!(d.idea || '').trim() && !!risk() && !!d.test, tell = () => changed(ready());
  const text = h('input', { type: 'text', class: 'wide', maxlength: 240, value: d.idea || '', 'aria-label': 'Your idea in one sentence', placeholder: 'What if ...', oninput: e => { d.idea = e.target.value; tell(); } });
  const pick = () => fill(tests, h('div', { class: 'surerow' }, RISKS.map(x => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(x === risk()), onclick: () => { d.risk = x.id; d.test = null; sfx('tap'); pick(); tell(); } }, x.ask))), risk() ? [h('h2', { class: 'ask small' }, 'Then test that first. Which way is the cheapest for you?'), h('div', { class: 'opts' }, risk().tests.map(t => h('button', { type: 'button', class: 'opt', 'aria-pressed': String(t === d.test), onclick: () => { d.test = t; sfx('tap'); pick(); tell(); } }, h('span', {}, t))))] : null); pick();
  return { ready, els: [h('label', { class: 'field' }, h('span', { class: 'label' }, 'One sentence. It may be strange, but not vague.'), text), h('h2', { class: 'ask small' }, 'What worries you most about it?'), tests],
    save(from, breaks) { state.ideas.unshift({ id: uid(), from, at: new Date().toISOString(), breaks, idea: d.idea.trim(), works: '', fails: risk().ask, test: d.test, status: 'new', result: '' }); } };
}
