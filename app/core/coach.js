// The coach: what to do next, and why. It looks at what fades, what is weak and what comes next, and says how many points each of them can bring.
import { KINDS, SKILLS, FULL, asked, tested, designed, solid, stay, lasts, longer, started, justLearned } from './rating.js';
// A topic wants to be recalled when 7 of 100 points have faded, and for the first time on the very next day, because a night in between helps most.
const KEEP = 0.93, CURVE = 19 / 81, SOME = 8;
export function dueDay(T) { if (!started(T) || solid(T) < SOME) return null; return T.day + (justLearned(T) ? 1 : Math.max(1, Math.round(((T.a / KEEP) ** 2 - 1) / CURVE * T.s))); }
export const isDue = (T, day) => { const d = dueDay(T); return d !== null && d <= day; };
// What a recall brings: it fetches back what has faded, and above all the topic lasts longer afterwards. RIGHT: not every answer will be right.
const RIGHT = 0.7;
export const recallWorth = (T, day) => { const left = stay(T, day), after = { ...T, day, a: 1 - (1 - left) * 0.3, s: Math.min(365, T.s * longer(T.s, left)) }; return Math.max(0, solid(T) * (lasts(after, day) - lasts(T, day)) * RIGHT); };
// The topics to recall today, the ones that win most by it first. worth: about how many points that is.
export const toRecall = (s, day, ids = Object.keys(s.rating.topics)) => ids.filter(id => isDue(s.rating.topics[id], day)).map(id => ({ id, worth: recallWorth(s.rating.topics[id], day) })).sort((a, b) => b.worth - a.worth).map(x => ({ ...x, worth: Math.round(x.worth) }));

// How long a topic stays by now, as steps: days, weeks, months.
export const ROOTS = [[4, 'days'], [14, 'weeks'], [60, 'months']];
export const roots = T => T?.n ? ROOTS.filter(([d]) => T.s >= d).length : 0;

// Which kinds of thinking are weak and strong for this learner. CLEAR: how far a kind has to be from the others before it is named. They are compared with the learner's own level and not by points,
// because calculations are harder than facts for everybody, and a lower share there is no weakness yet.
const CLEAR = 50;
export function profile(s, ids = Object.keys(s.rating.topics)) {
  const on = KINDS.map(k => { let n = 0, sum = 0; for (const id of ids) { const c = s.rating.topics[id]?.k[k]; if (c?.[2]) { n += c[2]; sum += c[2] * c[0]; } } return { k, n, off: n ? sum / n : 0 }; }).filter(x => x.n >= SOME); if (on.length < 4) return { low: null, top: null };
  const mid = on.reduce((a, x) => a + x.off, 0) / on.length, list = on.map(x => ({ k: x.k, off: Math.round(x.off - mid) })).sort((a, b) => a.off - b.off);
  return { low: list[0].off <= -CLEAR ? list[0] : null, top: list.at(-1).off >= CLEAR ? list.at(-1) : null };
}
// Everything that is missing in the topics somebody has started, the most useful first. Only what questions, games and workshops can bring: open challenges are offered by themselves.
// What later lessons build on counts more: a gap at the bottom makes everything above it harder. So does the weakest kind of thinking.
export function gaps(s, day, ids, needs = {}) {
  const above = {}, { low } = profile(s, ids), extra = k => low?.k === k ? 1 + Math.min(0.6, -low.off / 250) : 1; for (const list of Object.values(needs)) for (const x of list) above[x] = (above[x] || 0) + 1;
  return ids.flatMap(id => { const T = s.rating.topics[id]; if (!T?.n) return []; return KINDS.map(skill => { const has = tested(T, skill), miss = asked(skill) * (1 - has); return { id, skill, has: Math.round(has * 100), miss, tested: T.k[skill]?.[2] || 0, above: above[id] || 0, use: miss * (1 + 0.15 * Math.min(4, above[id] || 0)) * (T.k[skill]?.[2] ? 1 : 0.75) * extra(skill) }; }); }).sort((a, b) => b.use - a.use);
}
// Questions that were answered wrongly the last time they came up. ask: whether a question can be asked again. Scenes, games and guesses are written down too, but they belong to their lesson.
export const mistakes = (s, ids, ask = () => true) => { const on = new Set(ids); return Object.keys(s.asked).filter(q => !s.asked[q][3] && on.has(q.split('/')[0]) && ask(q)); };

// How somebody learns, apart from what they know. value: a share of 100, or null while there are too few answers. hard: the answers to hard questions, as [n, right, ...].
const VALUE = { wrong: 0, partly: 0.5, right: 1 };
export function learning(s, hard = []) {
  const R = s.rating, g = Object.values(s.lessons).filter(r => r.grade && r.confidence), share = ([n, right], least) => n >= least ? Math.round(right / n * 100) : null, deep = hard.reduce((a, q) => [a[0] + q[0], a[1] + q[1]], [0, 0]);
  const sure = g.reduce((a, r) => a + r.confidence, 0) / g.length, was = g.reduce((a, r) => a + VALUE[r.grade] * 100, 0) / g.length, off = Math.round(sure - was), fit = g.length >= 5 ? Math.max(0, 100 - Math.abs(off)) : null;
  const row = (id, name, value, n, least, of, say) => ({ id, name, value, wait: Math.max(0, least - n), of, say: value === null ? '' : say(value) });
  return [
    row('first', 'You catch on', share(R.first, 24), R.first[0], 24, 'answers in new topics', v => v >= 75 ? 'Right at the first try in new topics. Take harder questions' : v >= 55 ? 'Right at the first try in new topics. A good pace' : 'Right at the first try in new topics. Slow down in "Discover"'),
    row('deep', 'You go deep', share(deep, 12), deep[0], 12, 'hard questions', v => v >= 65 ? 'Of the hard questions are right. The climb is for you' : v >= 40 ? 'Of the hard questions are right. They bring the most points' : 'Of the hard questions are right. Dig into the whys first'),
    row('stay', 'It stays', share(R.back, 12), R.back[0], 12, 'answers after some days away', v => v >= 75 ? 'Still right after days away. Your recall works' : v >= 55 ? 'Still right after days away. Recall a little more often' : 'Still right after days away. Recall first, new lessons second'),
    row('sure', 'You know what you know', fit, g.length, 5, 'opening guesses', () => off > 12 ? 'Certainty that fits your guesses. You tend to be too sure' : off < -12 ? 'Certainty that fits your guesses. You know more than you think' : 'Certainty that fits your guesses. That is rare'),
  ];
}
// What a round of ten questions about one topic is likely to bring: a recall, and about a tenth of what is missing. Measured with simulated learners.
export const promise = (T, day) => started(T) ? Math.max(1, Math.round((FULL - solid(T)) * 0.1 * lasts(T, day) + recallWorth(T, day))) : 10;
// What an open challenge is likely to bring in one topic, with a good design and a few hints.
const GOOD = 0.8; export const designWorth = (T, day) => (designed({ o: { ...T?.o, next: GOOD } }) - designed(T || {})) * SKILLS.build.own * (started(T) ? lasts(T, day) : 0.45);
// What one problem of a set is likely to bring: about a fifth of what is missing in calculating.
export const problemWorth = (T, day) => !started(T) ? 1 : SKILLS.numbers.max * (1 - tested(T, 'numbers')) * 0.2 * lasts(T, day);
// What a new lesson usually brings this learner on its first day. Until some are done: what it brings a good simulated learner.
const LESSON = 24, first = T => solid(T) * lasts({ day: 0, a: 1, s: 1 + solid(T) / 40 }, 0);
export const usual = s => { const all = Object.values(s.rating.topics).filter(T => T.n >= 15 && !T.cold).map(first); return Math.round((all.reduce((a, x) => a + x, 0) + LESSON * 2) / (all.length + 2)); };
