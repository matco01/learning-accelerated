// The rating: how much you will still know and can do in a month, as far as the app can prove it.
// Every topic goes from 0 to 100, and the sum of all topics is put on one scale, see "The scale" below. Everything in this file and in the saved state is such a sum.
// Only what people see is on the scale. 70 of the 100 points of a topic come from questions, 8 from games and workshops,
// and 22 from open challenges: something of your own that keeps all limits. Half of the 78 points for questions and games mean:
// of 100 questions about it, from easy to hard and of all kinds, you would know at least 50 in a month, even without practice.
// Why in a month and not now: right after a lesson everybody knows a lot, and much of it is gone soon. Only what stays can be compared.
//
// Four things are behind that number, for every topic:
// 1. An ability on the scale of the questions, like in chess. A hard question answered right says more than an easy one.
// 2. How sure the app is of it. Only what is proven counts, so a new topic starts at 0 and climbs with every answer.
// 3. Memory. What is not recalled fades along the forgetting curve, and fades more slowly after every recall.
// 4. Where it comes from. What somebody knew before the lesson has lasted for a while already. What was learned today still has to.
const SCALE = 400, Q = Math.LN10 / SCALE, L = x => 1 / (1 + 10 ** (-x / SCALE)), clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// The six kinds of thinking. max: how many of the 100 points of a topic it can bring. ladder: difficulties from easy to hard that it is measured against.
// own: how many of them only an open challenge can bring. Following the steps of a game or a workshop is not the same as designing.
export const SKILLS = {
  facts: { name: 'Know it', short: 'Know', about: 'Terms and facts, right when you need them', weak: 'the words and facts are not solid yet', max: 10, ladder: [760, 820, 900, 1000, 1100] },
  causes: { name: 'Say why', short: 'Why', about: 'What leads to what', weak: 'you know what happens, but not always why', max: 15, ladder: [900, 960, 1030, 1130, 1250] },
  numbers: { name: 'Work it out', short: 'Number', about: 'Calculate and estimate', weak: 'the calculations still go wrong', max: 20, ladder: [950, 1080, 1200, 1350, 1500] },
  apply: { name: 'Use it', short: 'Use', about: 'Recognise the idea in a new situation', weak: 'it gets hard when the situation is new', max: 15, ladder: [980, 1080, 1200, 1280, 1400] },
  errors: { name: 'Spot mistakes', short: 'Error', about: 'Find what is wrong with a claim', weak: 'false claims still sound right to you', max: 10, ladder: [820, 900, 980, 1060, 1180] },
  build: { name: 'Build and design', short: 'Build', about: 'Make it work, and design something of your own', weak: 'you have not built much of it yet', max: 30, own: 22, ladder: [900, 1000, 1100, 1200, 1320] },
};
export const KINDS = Object.keys(SKILLS), FULL = 100;
// Points of a kind that questions, games and workshops can bring.
export const asked = k => SKILLS[k].max - (SKILLS[k].own || 0); const ASKED = KINDS.reduce((a, k) => a + asked(k), 0);
// What each number of points in a topic is called.
export const LEVELS = [[0, 'not started'], [1, 'just begun'], [25, 'getting there'], [50, 'solid'], [70, 'strong'], [85, 'mastered']];
export const levelOf = p => LEVELS.findLast(x => p >= x[0])[1];
// The scale. It starts at 0, and STEP points more mean knowing about twice as much, a little like in chess, where 400 points more mean ten times the chance to win.
// So it does not matter how many topics the app has: the numbers keep their meaning when new ones come. scale: exactly. scaled: as people see it. needed: the sum of topics behind a number.
const STEP = 400, BASE = 100; export const scale = sum => STEP * Math.log2(1 + Math.max(0, sum) / BASE), scaled = sum => Math.round(scale(sum)), needed = r => BASE * (2 ** (r / STEP) - 1);
// What some points in topics are worth on the scale for somebody who has this sum. The same lesson moves a high number less than a low one.
export const brings = (sum, more) => scaled(sum + more) - scaled(sum);
// A day of R.days as people see it: [day, rating in the evening, answers, won, lost]. Both parts together are exactly what changed on that day.
export const seenDay = ([d, v, n, won, lost]) => [d, scaled(v), n, scaled(v - lost) - scaled(v - lost - won), scaled(v) - scaled(v - lost)];
// What a number on the scale means. The user wants 800 to be average and 1200 above average. Nobody has measured that yet: it is an estimate, and "How it works" says so.
export const MEANS = [[0, 'Just started'], [400, 'Beginner'], [800, 'Average'], [1200, 'Above average'], [1600, 'Strong'], [2000, 'Outstanding'], [2400, 'Among the best']];
export const meaningOf = r => MEANS.findLast(x => r >= x[0])[1];
// The titles of the whole rating, as numbers on the scale. A good lesson brings about 33 of 100 on its first day, and recalls on later days bring it to 60 and more.
export const TITLES = [[0, 'Newcomer'], [50, 'Explorer'], [400, 'Apprentice'], [600, 'Tinkerer'], [800, 'Maker'], [1000, 'Builder'], [1200, 'Engineer'], [1600, 'Specialist'], [2000, 'Expert'], [2200, 'Master'], [2400, 'Inventor']];
export function titleOf(r) { let i = 0; while (TITLES[i + 1] && r >= TITLES[i + 1][0]) i++; const next = TITLES[i + 1]; return { name: TITLES[i][1], level: i, r, next: next && { name: next[1], at: next[0] }, part: next ? (r - TITLES[i][0]) / (next[0] - TITLES[i][0]) : 1 }; }

// What is assumed about somebody who never answered a question about a topic: roughly a beginner (m), and very unsure (v: the square of the error).
// Each kind of thinking may differ from the topic as a whole (c). In T.k: [difference, square of its error, answers, how much of it was shown]. LOW is how sure the app can get at most, because people keep changing.
export const NEW = { m: 500, v: 600 ** 2, c: 200 ** 2 }; const LOW = { v: 60 ** 2, c: 80 ** 2 }, SURE = 0.2, USUAL = 850;
// Even who knows an answer taps the wrong one now and then.
export const SLIP = 0.03;
// scale: which scale the learner knows. Older saves have none, so the start page explains it once.
export const blankRating = () => ({ v: 5, scale: 1, n: 0, peak: 0, topics: {}, first: [0, 0], back: [0, 0], line: [], days: [], check: {} });
export const blankTopic = day => ({ m: NEW.m, v: NEW.v, n: 0, day, a: 1, s: 1, k: {} });
// A topic counts as started after the first answer.
export const started = T => !!T && T.n > 0;

// Memory. T.s is the number of days until a tenth of a topic is gone. The curve is the one of FSRS, the scheduler of many flash card programs:
// it falls fast at first and then ever more slowly. A third stays in any case.
const CURVE = 19 / 81, LEAST = 0.33, kept = (days, s) => (1 + CURVE * Math.max(0, days) / s) ** -0.5, left = (T, days) => Math.max(LEAST, T.a * kept(days, T.s));
// How much of a topic is there today, and how much will be there in a month: a share between a third and 1.
export const MONTH = 30, stay = (T, day) => left(T, day - T.day), lasts = (T, day) => left(T, day - T.day + MONTH);
// A recall makes memory last longer, and it does so more the closer it was to being forgotten.
export const longer = (s, left) => 1 + 20 * s ** -0.14 * (Math.exp(1.05 * (1 - left)) - 1);
// New knowledge lasts for one to three and a half days, the better it is, the longer. Knowledge from before the lesson has survived for a while already, so it lasts for weeks.
const FIRST = 1, FRESH = 2.5, OLD = [10, 25], MOST = 365; export const fresh = T => T.cold ? OLD[0] + OLD[1] * solid(T) / FULL : FIRST + FRESH * solid(T) / FULL;

const cell = (T, k) => { const c = T.k[k]; return { m: T.m + (c?.[0] || 0), v: T.v + (c?.[1] ?? NEW.c), n: c?.[2] || 0 }; };
const over = (k, low) => SKILLS[k].ladder.reduce((a, d) => a + L(low - d), 0) / SKILLS[k].ladder.length;
const NONE = Object.fromEntries(KINDS.map(k => [k, over(k, NEW.m - SURE * Math.sqrt(NEW.v + NEW.c))]));
// What counts is not the best guess but a little less, the less the more unsure it is.
const lowOf = (T, k) => { const c = cell(T, k); return c.m - SURE * Math.sqrt(c.v); };
// How much of one kind of thinking is proven in a topic, from 0 to 1, without looking at the calendar.
// Who is good at one kind is probably good at the others too. But until it was shown, with about two right answers, that counts only half.
const UNSEEN = 0.5, shown = c => UNSEEN + (1 - UNSEEN) * (1 - Math.exp(-(c?.[3] || 0) / 1.1)), part = (T, k, x) => clamp((over(k, x) - NONE[k]) / (1 - NONE[k]), 0, 1);
export const tested = (T, k) => part(T, k, lowOf(T, k)) * shown(T.k[k]);
// Open challenges. T.o: { which challenge with which numbers: how good the best design was, from 0.6 to 1 }. The best one counts most,
// and the second and third with other numbers show that it was no accident.
const SHARES = [0.7, 0.2, 0.1]; export const designed = T => Object.values(T.o || {}).sort((a, b) => b - a).slice(0, SHARES.length).reduce((a, x, i) => a + x * SHARES[i], 0);
// The same with what was designed.
export const proven = (T, k) => SKILLS[k].own ? (asked(k) * tested(T, k) + SKILLS[k].own * designed(T)) / SKILLS[k].max : tested(T, k);
export const solid = T => started(T) ? KINDS.reduce((a, k) => a + SKILLS[k].max * proven(T, k), 0) : 0;
// The points of a topic: what will be left in a month. Next to it what is there today, and what it would be if nothing had faded.
export const pointsOf = (T, day) => started(T) ? Math.round(solid(T) * lasts(T, day)) : 0;
export const todayOf = (T, day) => started(T) ? Math.round(solid(T) * stay(T, day)) : 0;
export const fullOf = T => Math.round(solid(T));
// Of 100 questions about it, from easy to hard and of all kinds: how many somebody would know today, or some days later. This is about what can be asked, without the designs.
export const knownOf = (T, day, later = 0) => started(T) ? Math.round(KINDS.reduce((a, k) => a + asked(k) * tested(T, k), 0) / ASKED * 100 * left(T, day - T.day + later)) : 0;
// The same points split into the six kinds of thinking, as whole numbers that add up exactly.
export function partsOf(T, day) {
  const on = started(T), left = on ? lasts(T, day) : 0, all = KINDS.map(k => { const x = on ? SKILLS[k].max * proven(T, k) * left : 0; return { k, p: Math.floor(x), rest: x % 1 }; }); let miss = pointsOf(T, day) - all.reduce((a, x) => a + x.p, 0);
  for (const x of [...all].sort((a, b) => b.rest - a.rest)) if (miss > 0) { x.p++; miss--; } return Object.fromEntries(all.map(x => [x.k, x.p]));
}
export const total = (R, day, ids = Object.keys(R.topics)) => ids.reduce((a, id) => a + pointsOf(R.topics[id], day), 0);
// Points won in one kind of thinking, over several topics: [won, possible]. Only topics that were started count.
export function bySkill(R, k, day, ids = Object.keys(R.topics)) { const on = ids.filter(id => started(R.topics[id])); return [on.reduce((a, id) => a + SKILLS[k].max * proven(R.topics[id], k) * lasts(R.topics[id], day), 0), on.length * SKILLS[k].max]; }

// How far off the points may be, up or down. In two of three cases the true number is within this margin. It comes from what the app does not know yet:
// how good somebody is in the topic as a whole, how much each kind of thinking differs from that, how long the topic will stay (GUESS),
// and that some people forget faster than others (PERSON). The last one is the same for all topics of a person, so it does not average out.
const GUESS = 0.4, PERSON = 0.25, fades = (T, day) => { const x = CURVE * (day - T.day + MONTH) / T.s; return started(T) ? solid(T) * T.a * 0.5 * x * (1 + x) ** -1.5 : 0; };
export function marginOf(T, day) {
  if (!started(T)) return 0; const l = lasts(T, day); let all = 0, own = 0;
  for (const k of KINDS) { const low = lowOf(T, k), slope = (part(T, k, low + 25) - part(T, k, low - 25)) / 50 * shown(T.k[k]) * asked(k) * l; all += slope; own += slope ** 2 * (T.k[k]?.[1] ?? NEW.c); }
  return Math.sqrt(all ** 2 * T.v + own + (fades(T, day) * GUESS) ** 2);
}
export const margin = (R, day, ids = Object.keys(R.topics)) => Math.round(Math.hypot(ids.reduce((a, id) => a + fades(R.topics[id], day), 0) * PERSON, ...ids.map(id => marginOf(R.topics[id], day))));

// How likely the learner knows the answer today, and how likely the answer is right. Kinds of thinking without answers borrow from the other topics.
const habit = (R, k) => { let n = 0, sum = 0; for (const T of Object.values(R.topics)) { const c = T.k[k]; if (c?.[2]) { n += c[2]; sum += c[2] * c[0]; } } return sum / (n + 8); };
const usual = R => { const all = Object.values(R.topics).filter(T => T.n >= 5); return all.length ? (all.reduce((a, T) => a + T.m, 0) + USUAL * 2) / (all.length + 2) : USUAL; };
// After the first few answers in a topic, what somebody can do elsewhere still says more than the start value of a beginner. NEAR: how far topics of one person usually lie apart. This is only for choosing questions and never moves a point.
const NEAR = 250 ** 2, levelIn = (T, R) => (T.m / T.v - NEW.m / NEW.v + usual(R) / NEAR) / (1 / T.v - 1 / NEW.v + 1 / NEAR);
export function ability(R, id, k, day) { const T = R.topics[id], own = T?.k[k]?.[2], on = started(T); return { m: on ? levelIn(T, R) + (own ? T.k[k][0] : habit(R, k)) : usual(R) + habit(R, k), left: on ? stay(T, day) : 1 }; }
export const knows = (R, q, day) => { const x = ability(R, q.lesson, q.skill, day); return x.left * L(x.m - q.d); };
export const expected = (m, d, guess = 0, left = 1) => guess + (1 - guess - SLIP) * left * L(m - d);
// People get better by answering questions that are explained afterwards, most by those they did not know. Studies found more than this, but for single skills and not for whole topics.
const GROWTH = 5;
// What one answer says about an ability m with the error V: how far to move, and how much surer it makes. Large steps while the app is unsure, small ones later.
export function evidence(m, V, q, score, left = 1) {
  const g = q.guess || 0, w = q.w ?? 1, l = L(m - q.d), p = clamp(expected(m, q.d, g, left), 0.01, 0.99), slope = (1 - g - SLIP) * left * l * (1 - l) * Q, info = w * slope ** 2 / (p * (1 - p));
  return { p, info, more: GROWTH * w * (1 - l), step: clamp(V / (1 + V * info) * w * slope * (score - p) / (p * (1 - p)), -220, 220) };
}

// Takes one answer into account. q: { lesson, skill, d: difficulty, guess: chance of being right without knowing, w: how much it says, cold: answered before the lesson }.
// score is 1 for right and 0 for wrong, or something between for a task with several steps.
export function learn(T, q, score, day) {
  const w = q.w ?? 1, cold = !!q.cold; if (T.at === undefined) T.at = day;
  // Every day starts a new account of the memory: [days it lasted, share left, how well it was recalled, points known then, slips]. So does a lesson about something that was partly known before.
  if (!T.open || day > T.day || T.cold && !cold) { const on = solid(T) > 0; T.a = on ? stay(T, day) : 1; T.open = [T.s, T.a, 0, solid(T), 0]; T.cold = cold && (T.cold || !on); if (!T.cold) delete T.cold; if (day > T.day || !T.n) T.day = day; }
  const c = T.k[q.skill] ||= [0, NEW.c, 0, 0], low = KINDS.map(k => lowOf(T, k)), V = T.v + c[1], { p, info, step, more } = evidence(T.m + c[0], V, q, score, T.a), good = score >= p;
  T.m += step * T.v / V + more; c[0] += step * c[1] / V; T.v = Math.max(LOW.v, T.v - T.v ** 2 * info / (1 + V * info)); c[1] = Math.max(LOW.c, c[1] - c[1] ** 2 * info / (1 + V * info)); T.n++; c[2]++; if (good) c[3] += Math.min(1.2, w) * score;
  // Being surer raises what counts as proven. After a wrong answer that must not outweigh the loss, so it is taken back.
  if (!good) { const up = Math.max(...KINDS.map((k, i) => lowOf(T, k) - low[i])); if (up > 0) T.m -= up; }
  // Memory: every right answer brings back half of what had faded, and makes it last longer. A wrong one makes it last less.
  const m = Math.min(1, w), o = T.open; if (score >= 0.5) { T.a += (1 - T.a) * 0.5 * m * score; o[2] = Math.min(1, o[2] + 0.5 * m); } else o[4] += m;
  return settle(T);
}
// What was known before today lasts as long as this recall says. What came on top of it today is new.
function settle(T) { const o = T.open, now = solid(T), old = Math.min(o[3], now), grown = o[0] * longer(o[0], o[1]) ** o[2] * 0.8 ** o[4]; T.s = clamp(now ? (old * grown + (now - old) * fresh(T)) / now : fresh(T), FIRST, MOST); return T; }
// Most of a topic was learned on its last day. Then the first recall should come on the very next one.
export const justLearned = T => !T.cold && (T.open?.[3] ?? 0) < solid(T) / 2;
// Writes down what an answer changed: the number of answers, the line, and the day: [day, points in the evening, answers, won, lost].
function book(R, day, before, good) {
  const after = total(R, day); R.n++; R.run = good ? (R.run || 0) + 1 : 0; R.peak = Math.max(R.peak, after); R.line = [...R.line, after].slice(-150);
  let d = R.days.at(-1); if (d?.[0] !== day) R.days.push(d = [day, after, 0, 0, 0]); d[1] = after; d[2]++; d[after < before ? 4 : 3] += after - before; return after;
}
// An answer changes the rating. Returns what changed, in whole points, and exactly for the topic.
export function rate(s, q, score, day) {
  const R = s.rating, T = R.topics[q.lesson] ||= blankTopic(day), on = started(T), before = total(R, day), was = on ? solid(T) * lasts(T, day) : 0, had = pointsOf(T, day), gap = T.n ? day - T.day : 0, away = gap >= AWAY || T.away === day, good = score >= 0.5;
  if (T.at === undefined || T.at === day && T.n < NEWEST) { R.first[0]++; if (good) R.first[1]++; } if (away) { T.away = day; R.back[0]++; if (good) R.back[1]++; }
  // The number checks itself: what was expected, and what happened. Only questions without help say something about that.
  if (q.check) { const x = ability(R, q.lesson, q.skill, day), p = expected(x.m, q.d, q.check === 'open' ? 0 : q.guess, x.left); for (const k of [p > 0.8 ? 'easy' : p > 0.55 ? 'mid' : 'hard', ...(gap >= AWAY ? ['away'] : [])]) { const c = (R.check ||= {})[k] ||= [0, 0, 0]; c[0]++; c[1] = Number((c[1] + p).toFixed(3)); c[2] += score; } }
  learn(T, q, score, day); const after = book(R, day, before, good);
  return { good, before, after, change: after - before, exact: solid(T) * lasts(T, day) - was, topic: { id: q.lesson, before: had, after: pointsOf(T, day) }, skill: q.skill };
}
// A finished open challenge counts for every topic it needs, and it is a recall of all of them. key: the challenge and its numbers. score: from 0.6, when all limits are kept, to 1.
// The same numbers handed in again count only when the design got better.
const DESIGN = 1350; export function design(s, key, ids, score, day) {
  const R = s.rating, before = total(R, day); let exact = 0;
  const topics = ids.map(id => { const T = R.topics[id] ||= blankTopic(day), had = pointsOf(T, day), was = started(T) ? solid(T) * lasts(T, day) : 0, old = T.o?.[key]; if (old === undefined) learn(T, { lesson: id, skill: 'build', d: DESIGN, guess: 0, w: 1 }, 1, day); if (!(old >= score)) { T.o = { ...T.o, [key]: Number(score.toFixed(2)) }; settle(T); } exact += solid(T) * lasts(T, day) - was; return { id, before: had, after: pointsOf(T, day) }; });
  const after = book(R, day, before, true); return { good: true, before, after, change: after - before, exact, topic: topics[0], topics, skill: 'build' };
}
// The first answers in a new topic say how fast somebody catches on. Answers after some days without the topic say how long it stays.
export const NEWEST = 12, AWAY = 3;

// What the last days brought, on the scale: won by right answers, lost by wrong ones, and faded in between.
export function since(R, day, days = 7) {
  const now = scaled(total(R, day)), from = [...R.days].reverse().find(d => d[0] <= day - days), then = from ? scaled(from[1]) : 0, own = R.days.filter(d => d[0] > day - days).map(seenDay), won = own.reduce((a, d) => a + d[3], 0), lost = own.reduce((a, d) => a + d[4], 0), change = now - then;
  return { change, won, lost, faded: Math.min(0, change - won - lost), answers: own.reduce((a, d) => a + d[2], 0) };
}
