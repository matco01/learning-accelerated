// A rating like in chess. Every question has a difficulty on the same scale as the learner.
// A right answer to a hard question gives a lot, a right answer to an easy one almost nothing, and wrong answers cost.
export const START = 800, SKILLS = {
  facts: { name: 'Know it', about: 'Terms and facts, right when you need them', weak: 'the words and facts are not solid yet' },
  causes: { name: 'Say why', about: 'What leads to what', weak: 'you know what happens, but not always why' },
  numbers: { name: 'Work it out', about: 'Calculate and estimate', weak: 'the calculations still go wrong' },
  apply: { name: 'Use it', about: 'Recognise the idea in a new situation', weak: 'it gets hard when the situation is new' },
  errors: { name: 'Spot mistakes', about: 'Find what is wrong with a claim', weak: 'false claims still sound right to you' },
};
// A title needs points and breadth: from, name, and how many topics have to be rated. Knowing one topic well is not enough.
export const TITLES = [[0, 'Newcomer', 0], [900, 'Explorer', 1], [1050, 'Tinkerer', 3], [1200, 'Builder', 6], [1350, 'Engineer', 11], [1500, 'Specialist', 15], [1600, 'Expert', 19], [1700, 'Master', 24], [1800, 'Inventor', 28]];
// How well new things are grasped, seen from three sides. Each is a rating on the same scale, made only from the answers that say something about it.
export const GRASP = {
  quick: { name: 'How fast you catch on', about: 'Your first ten answers in every new topic', weak: 'new topics need a second pass before they click' },
  deep: { name: 'How deep it goes', about: 'Saying why, using it somewhere new, spotting mistakes', weak: 'you know the facts better than the reasons behind them' },
  lasting: { name: 'How long it stays', about: 'Answers after three days or more without the topic', weak: 'things fade after a few days, so recall a little every day' },
};
export const DEEP = ['causes', 'apply', 'errors'], NEW = 10, AWAY = 3;
export const TOPIC_NEEDS = 5;
export const breadth = R => Object.values(R?.topics || {}).filter(x => x.n >= TOPIC_NEEDS).length;
export function titleOf(R) {
  const r = Math.round(R?.r ?? START), topics = breadth(R); let i = 0; while (TITLES[i + 1] && r >= TITLES[i + 1][0] && topics >= TITLES[i + 1][2]) i++;
  const next = TITLES[i + 1]; return { name: TITLES[i][1], level: i, r, topics, next: next && { name: next[1], at: next[0], topics: next[2] }, part: next ? Math.max(0, Math.min(1, (r - (TITLES[i][0] || 500)) / (next[0] - (TITLES[i][0] || 500)))) : 1 };
}
export const blankRating = () => ({ r: START, n: 0, peak: START, topics: {}, skills: {}, subjects: {}, grasp: {}, line: [], days: [] });

// How likely a right answer is. guess is the chance of being right without knowing anything.
export const expected = (r, d, guess = 0) => guess + (1 - guess) / (1 + 10 ** ((d - r) / 400));
// New or rusty ratings move in large steps, settled ones in small steps.
export const SETTLED = 10, RUSTY = 30;
export const rusty = (x, day) => !!x && x.n > 0 && day - x.day > RUSTY;
export const settled = (x, day) => !!x && x.n >= SETTLED && !rusty(x, day);
const step = (x, day) => x.n < SETTLED ? 56 : rusty(x, day) ? 48 : x.n < 40 ? 32 : 20;
// off remembers whether results keep being better or worse than expected. Then the rating is wrong and has to move faster.
const move = (x, d, guess, score, weight, day) => {
  const miss = score - expected(x.r, d, guess); x.off = (x.off || 0) * 0.85 + miss * 0.15;
  x.r = Math.max(100, Math.min(3000, x.r + step(x, day) * (x.n < 4 ? 1 : 1 + Math.min(1.5, Math.max(0, Math.abs(x.off) - 0.08) * 12)) * weight * miss)); x.n++; x.day = day;
};

// q: { lesson, subject, skill, d, guess, weight }. Returns what changed, in whole points.
export function rate(s, q, good, day) {
  const R = s.rating ||= blankRating(), score = good ? 1 : 0, w = q.weight ?? 1, before = Math.round(R.r);
  const topic = R.topics[q.lesson] ||= { r: Math.max(START, R.r - 80), n: 0 }, skill = R.skills[q.skill] ||= { r: R.r, n: 0 };
  // Coming back after some days shows what stayed. That counts for the whole day.
  if (topic.n && day - topic.day >= AWAY) topic.back = day;
  const also = []; if (q.subject) also.push((R.subjects ||= {})[q.subject] ||= { r: Math.max(START, R.r - 80), n: 0 });
  const side = k => also.push((R.grasp ||= {})[k] ||= { r: R.r, n: 0 }); if (topic.n < NEW) side('quick'); if (DEEP.includes(q.skill)) side('deep'); if (topic.back === day) side('lasting');
  also.forEach(x => move(x, q.d, q.guess, score, w, day));
  move(topic, q.d, q.guess, score, w, day); move(skill, q.d, q.guess, score, w, day); move(R, q.d, q.guess, score, w, day);
  R.run = good ? (R.run || 0) + 1 : 0; const after = Math.round(R.r); R.peak = Math.max(R.peak, after); R.line = [...R.line, after].slice(-150);
  const last = R.days[R.days.length - 1]; if (last?.[0] === day) { last[1] = after; last[2]++; } else R.days.push([day, after, 1]);
  return { before, after, change: after - before, topic: Math.round(topic.r) };
}
export const topicRating = (s, id) => { const t = s.rating?.topics[id]; return t ? Math.round(t.r) : null; };
// The average of several ratings, by how many answers are behind each. For saves from before subjects and grasp were rated.
export function blend(list) { const all = list.filter(x => x?.n), n = all.reduce((a, x) => a + x.n, 0); return n ? { r: all.reduce((a, x) => a + x.r * x.n, 0) / n, n, day: Math.max(...all.map(x => x.day || 0)) } : null; }
// Points won or lost since a day.
export function since(R, day) { const old = [...R.days].reverse().find(d => d[0] < day); return Math.round(R.r) - (old ? old[1] : START); }

// One honest sentence of advice: the weakest kind of thinking and the weakest topic, once there is enough to go by.
export function weakSpots(s, day) {
  const R = s.rating || blankRating(), list = (o, min) => Object.entries(o).filter(([, x]) => x.n >= min).map(([id, x]) => ({ id, r: Math.round(x.r), n: x.n })).sort((a, b) => a.r - b.r);
  const skills = list(R.skills, 5), topics = list(R.topics, 4), rust = Object.entries(R.topics).filter(([, x]) => rusty(x, day)).map(([id]) => id);
  return { skill: skills.length > 1 && skills[0].r < skills[skills.length - 1].r - 25 ? skills[0] : null, best: skills.length > 1 ? skills[skills.length - 1] : null, grasp: graspOf(R), topic: topics.length > 1 ? topics[0] : null, rusty: rust };
}
// The three sides of grasping, the weakest one marked, once two of them have enough answers.
export function graspOf(R) { const list = Object.keys(GRASP).map(id => ({ id, x: R.grasp?.[id] })).filter(g => g.x?.n >= 5).sort((a, b) => a.x.r - b.x.r); return list.length > 1 && list[0].x.r < list[list.length - 1].x.r - 25 ? { id: list[0].id, best: list[list.length - 1].id } : null; }
