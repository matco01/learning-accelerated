// Words with a dotted line: tap one, and its meaning appears below. So nobody has to know a word already, and nobody who knows it has to read about it.
// Which words: those of the lessons this one builds on, those this lesson has explained before, and the general ones in content/words.js.
import { h, inline } from './ui.js';
import { sfx } from './fx.js';
import { byId, needs } from './content/index.js';
import { bank } from './content/bank.js';
import { WORDS, PLAIN } from './content/words.js';
const below = id => { const seen = new Set(), go = x => { for (const n of needs[x] || []) if (!seen.has(n)) { seen.add(n); go(n); } }; go(id); return [...seen]; };
const made = {};
// [word, meaning, lesson], the closest lesson first. From other subjects only the lessons directly below.
export function wordsOf(l) {
  if (made[l.id]) return made[l.id]; const out = new Map(), add = (w, m, from) => { const k = w.toLowerCase(); if (!out.has(k) && !PLAIN.has(k)) out.set(k, [w, m, from]); };
  for (const id of [...(needs[l.id] || []), ...below(l.id).filter(id => byId[id].track === l.track)]) for (const [w, m] of bank[id].terms) add(w, m, id); for (const [w, m] of WORDS) add(w, m, null); return made[l.id] = out;
}
const safe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// upto: the number of the section that is being explained. Words this lesson has explained in earlier sections count too, the new ones do not: their explanation is right there.
export function withWords(el, l, upto = null) {
  const dict = new Map(wordsOf(l)), b = bank[l.id], told = upto === null ? '' : b.steps.slice(0, upto).flatMap(s => s.l).join(' ').toLowerCase(), own = new Set(b.terms.map(t => t[0].toLowerCase()));
  for (const w of own) dict.delete(w); for (const [w, m] of b.terms) if (told.includes(w.toLowerCase()) && !PLAIN.has(w.toLowerCase())) dict.set(w.toLowerCase(), [w, m, l.id]);
  const keys = [...dict.keys()].sort((a, b) => b.length - a.length); if (!keys.length) return el; const re = new RegExp(`(?<![\\w-])(${keys.map(safe).join('|')})(s?)(?![\\w-])`, 'i'), used = new Set();
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = []; while (walker.nextNode()) if (!walker.currentNode.parentElement.closest('code,button,a,b')) nodes.push(walker.currentNode);
  for (let node of nodes) for (let from = 0, m; (m = re.exec(node.data.slice(from)));) {
    const k = m[1].toLowerCase(), i = from + m.index; if (used.has(k)) { from = i + m[0].length; continue; } used.add(k); const rest = node.splitText(i); node = rest.splitText(m[0].length); from = 0; rest.replaceWith(word(m[0], dict.get(k), el));
  }
  return el;
}
const word = (text, [name, meaning, from], el) => h('button', { type: 'button', class: 'word', 'aria-expanded': 'false', onclick: e => {
  const b = e.currentTarget, open = b.getAttribute('aria-expanded') === 'true'; el.querySelectorAll('.wordnote').forEach(n => n.remove()); el.querySelectorAll('.word').forEach(x => x.setAttribute('aria-expanded', 'false')); if (open) return;
  b.setAttribute('aria-expanded', 'true'); sfx('tap'); el.append(h('span', { class: 'wordnote', role: 'status' }, h('strong', {}, name), ': ', inline(meaning), from ? h('span', { class: 'soft' }, ` (${byId[from].short})`) : null));
} }, text);
