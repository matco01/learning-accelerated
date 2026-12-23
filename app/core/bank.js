// The question maker. From the facts in app/content/bank-*.js it builds many kinds of questions for a lesson,
// and picks the one that fits the learner best right now: not too easy, not asked lately, and mistakes come back.
import { ability, proven, stay, SKILLS } from './rating.js';
import { drills, LEVEL } from './drills.js';
import { hard } from './hard.js';
// Problems of a lesson: from the two files here, or from the file of the lesson itself.
export const drillsOf = l => drills[l.id] || l.drills || [], hardOf = l => hard[l.id] || l.hard || [];
const mixed = (r, list) => list.map(v => [r(), v]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const some = (r, list, n) => mixed(r, list).slice(0, n);
const cap = t => t[0].toUpperCase() + t.slice(1), dot = t => /[.!?]$/.test(t) ? t : t + '.';

// The line of the explanation that says most about a fact, so that true claims are explained too.
const stems = t => new Set((t.toLowerCase().match(/[a-z]{4,}/g) || []).filter(w => !/^(that|this|with|from|than|they|each|only|more|have|into|when|what|does|every|most)$/.test(w)).map(w => w.slice(0, 5)));
export function near(fact, steps) { const f = stems(fact); let best = null, top = 1; for (const s of steps) for (const line of s.l) { const n = [...stems(line)].filter(w => f.has(w)).length; if (n > top) { top = n; best = line; } } return best; }

// Every template: { id, lesson, skill, d, guess, w, make(r) }. make returns a card: options, order, match, sort or a slider.
const option = (q, right, wrong, y, extra = {}) => ({ type: 'option', q, o: [right, ...wrong], a: 0, y, ...extra });
export function templates(l, B, checks = [], names = {}, because = {}) {
  const b = B[l.id], out = [], add = (id, skill, d, guess, make, w = 1) => out.push({ id: `${l.id}/${id}`, lesson: l.id, skill, d, guess, w, make });
  if (b) {
    b.terms.forEach(([t, def], i) => {
      const others = b.terms.filter((_, k) => k !== i);
      add('term' + i, 'facts', 760, 0.25, r => option(`What is meant by **${t}**?`, cap(def), some(r, others, 3).map(x => cap(x[1])), `**${cap(t)}**: ${dot(def)}`));
      add('word' + i, 'facts', 820, 0.25, r => option(`Which word is this? ${cap(dot(def))}`, cap(t), some(r, others, 3).map(x => cap(x[0])), `**${cap(t)}**: ${dot(def)}`));
    });
    add('match', 'facts', 860, 0.05, r => ({ type: 'match', q: 'What belongs together?', pairs: some(r, b.terms, 3).map(([t, d]) => [cap(t), cap(d)]), y: 'All of them are on the sheet of this lesson.' }));
    b.facts.forEach((f, i) => {
      add('true' + i, 'errors', 820, 0.5, () => ({ type: 'truth', q: dot(f), a: 0, y: because[f] || near(f, b.steps) }), 0.7);
      add('only' + i, 'errors', 1000, 0.25, r => { const w = some(r, b.lies, 3); return option('Only one of these is true. Which one?', f, w.map(x => x[0]), w.map(x => dot(x[1])).join(' ')); });
    });
    b.lies.forEach(([f, right], i) => {
      add('false' + i, 'errors', 900, 0.5, () => ({ type: 'truth', q: dot(f), a: 1, y: dot(right) }), 0.7);
      add('lie' + i, 'errors', 1060, 0.25, r => option('One of these is wrong. Which one?', f, some(r, b.facts, 3), dot(right)));
    });
    b.cases.forEach(([q, right, wrong, y, d], i) => add('case' + i, 'apply', d || 1200, 0.25, () => option(q, right, wrong, y)));
    (b.uses || []).forEach(([q, ids], i) => add('use' + i, 'apply', 1240, 0.25, () => option(`${dot(q)} Which principle is at work?`, l.play.idea.name, ids.map(x => names[x]), `**${l.play.idea.name}**: ${dot(l.play.idea.rule)}`)));
    const [q, bins, items, y] = b.sort;
    add('sort', 'facts', 1040, 0.04, r => { const a = some(r, items.filter(x => !x[1]), 3), c = some(r, items.filter(x => x[1]), 3); return { type: 'sort', q, bins, items: some(r, [...a, ...c], 5), y }; });
  }
  const chain = l.play.chain;
  add('chain', 'causes', 980, 0.02, () => ({ type: 'order', q: 'Tell it from cause to effect.', items: chain, y: 'Each step makes the next one happen.' }));
  chain.slice(0, -1).forEach((c, i) => add('next' + i, 'causes', 940, 0.25, r => option(`**${c}.** What happens right after that?`, chain[i + 1], some(r, chain.filter((_, k) => k !== i && k !== i + 1), 3), `${chain[i]}, then: ${chain[i + 1].toLowerCase()}.`)));
  chain.slice(1).forEach((c, i) => add('before' + i, 'causes', 1000, 0.25, r => option(`**${c}.** What has to happen right before that?`, chain[i], some(r, chain.filter((_, k) => k !== i && k !== i + 1), 3), `First: ${chain[i].toLowerCase()}. Then: ${c.toLowerCase()}.`)));
  l.whys.forEach((w, i) => add('why' + i, 'causes', 940 + i * 90, 1 / 3, () => option(w.q, l.play.whys[i][0], l.play.whys[i].slice(1), null, { why: w.a })));
  checks.forEach((c, i) => add('task' + i, c.type === 'num' ? 'numbers' : c.type === 'pick' ? 'apply' : 'facts', c.type === 'pick' ? 980 : 1040, c.type === 'pick' ? 1 / c.o.length : 0.1, () => c));
  [...drillsOf(l), ...hardOf(l)].forEach((f, i) => {
    if (f.list) f.list.forEach(([q, right, wrong, y], k) => add(`pick${i}.${k}`, 'apply', f.d || LEVEL[l.id]?.[i] || 1080, 1 / (wrong.length + 1), () => option(q, right, wrong.slice(0, 3), y)));
    else add('calc' + i, 'numbers', f.d || LEVEL[l.id]?.[i] || 1120, 0.25, r => { const p = f(r); return { type: 'option', ...p, fixed: true }; });
  });
  return out;
}

// What to ask next. asked[id] = [times, right, day of the last time, last answer right?].
// Best is a question that the learner knows with a chance of about two in three: hard enough to teach something, easy enough to go on.
// Among those come first the ones where most can be won: what fades, and the kind of thinking that is still missing in a topic.
export const TARGET = 90;
export function choose(list, s, day, { now = [], last = null, r = Math.random, aim = null } = {}) {
  const asked = s.asked || {}, R = s.rating, seen = {}, streak = Math.min(8, Math.max(0, (R.run || 0) - 2)) * 25;
  const look = t => seen[t.lesson + t.skill] ||= (() => { const T = R.topics[t.lesson], x = ability(R, t.lesson, t.skill, day), left = T?.n ? stay(T, day) : 1; return { me: x.m - TARGET - (1 - left) * 200 + streak, need: 1.6 * (SKILLS[t.skill].max / 20) * (1 - (T?.n ? proven(T, t.skill) : 0)) + 4 * (1 - left) }; })();
  const cost = t => {
    const { me, need } = look(t), a = asked[t.id], calc = /\/(calc|match|sort)/.test(t.id), gap = a ? day - a[2] : null;
    // What was wrong on an earlier day comes back, also when it is easier or harder than what would fit now. But right after a mistake comes something that fits.
    const missed = a && !a[3] && gap >= 1 && aim === null && (!last || asked[last.id]?.[3] !== 0); let c = Math.abs(t.d - (aim ?? me)) / (missed ? 250 : 100) + r() * 1.8 - need;
    if (now.includes(t.id)) c += calc ? 5 : 60;
    if (a) c += (a[3] ? (gap < 1 ? 7 : gap < 4 ? 3.5 : gap < 14 ? 1.5 : 0) : gap < 1 ? 2.5 : missed ? -3 : -2) * (calc && !missed ? 0.4 : 1); else c -= 0.8;
    if (last && t.skill === last.skill) c += 1.1; if (last && t.lesson === last.lesson) c += 0.4;
    return c;
  };
  let best = null, low = Infinity; for (const t of list) { const c = cost(t); if (c < low) { low = c; best = t; } } return best;
}
export function remember(s, id, good, day) { const a = (s.asked ||= {})[id] ||= [0, 0, day, 0]; a[0]++; if (good) a[1]++; a[2] = day; a[3] = good ? 1 : 0; }
