import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../app/core/rating.js';
import * as C from '../app/core/coach.js';
import * as M from '../app/core/moments.js';
import { rng } from '../app/core/drills.js';
import { lessons, needs } from '../app/content/index.js';
import { poolOf } from '../app/content/bank.js';
import { key } from '../app/core/state.js';
import { learner, LESSON } from '../tools/learners.mjs';
const day = 20000, blank = () => ({ rating: R.blankRating(), asked: {} }), mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const q = (skill, d = 1000, extra = {}) => ({ lesson: 'atoms', skill, d, guess: 0.25, w: 1, ...extra }), points = (s, d = day, id = 'atoms') => R.pointsOf(s.rating.topics[id], d), today = (s, d = day, id = 'atoms') => R.todayOf(s.rating.topics[id], d);
const fit = pairs => { const [a, b] = [mean(pairs.map(p => p[0])), mean(pairs.map(p => p[1]))], sum = f => pairs.reduce((x, p) => x + f(p), 0); return sum(p => (p[0] - a) * (p[1] - b)) / Math.sqrt(sum(p => (p[0] - a) ** 2) * sum(p => (p[1] - b) ** 2)); };
// Answers n questions of every kind, all of them right.
const master = (s, n = 4, d = day, lesson = 'atoms') => { for (let i = 0; i < n; i++) for (const k of R.KINDS) R.rate(s, q(k, R.SKILLS[k].ladder[Math.min(4, i)], { lesson }), 1, d); return s; };

test('the rating finds out what somebody will really know in a month, and rarely claims too much', () => {
  const off = [], high = [], pairs = [], now = [];
  for (const talent of [800, 950, 1100, 1250, 1400]) for (let seed = 1; seed <= 8; seed++) { const w = learner(talent, seed * 31), id = lessons[seed].id; w.lesson(id, day); w.round([id], 10, day); const real = w.real(id, day), shown = points(w.s, day, id); off.push(shown - real); high.push(shown > real + 5 ? 1 : 0); pairs.push([real, shown]); now.push([w.now(id, day), today(w.s, day, id)]); }
  assert.ok(mean(off) < 0 && mean(off) > -18, `on average ${mean(off).toFixed(1)} points away`); assert.ok(mean(high) <= 0.15, `claims too much in ${Math.round(mean(high) * 100)}% of the cases`);
  // How long something stays differs from person to person and cannot be seen on the first day, so the month is harder to tell than today.
  assert.ok(fit(now) > 0.8, `whoever knows more is not rated higher: ${fit(now).toFixed(2)}`); assert.ok(fit(pairs) > 0.75, `whoever will know more in a month is not rated higher: ${fit(pairs).toFixed(2)}`);
});
test('a right answer never costs points, and a wrong one never brings any, whatever happened before', () => {
  const r = rng(5), s = blank(), pool = lessons.slice(0, 4).flatMap(poolOf); let d = day;
  for (let i = 0; i < 3000; i++) { if (r() < 0.08) d += Math.floor(r() * 30); const t = pool[Math.floor(r() * pool.length)], score = [0, 1, r() < 0.5 ? 0.3 : 0.8][Math.floor(r() * 3)], before = R.total(s.rating, d), m = R.rate(s, { ...t, w: 0.3 + r() }, score, d); assert.equal(m.before, before); assert.equal(m.after, R.total(s.rating, d)); if (score === 1) assert.ok(m.change >= 0 && m.exact > -1e-9, `right: ${m.exact}`); if (score === 0) assert.ok(m.change <= 0 && m.exact < 1e-9, `wrong: ${m.exact}`); }
  const now = R.total(s.rating, d); assert.ok(now >= 0 && now <= 400 && s.rating.n === 3000 && s.rating.line.length === 150 && s.rating.peak >= now);
});
test('hard questions bring more than easy ones, and what can be guessed brings less', () => {
  const won = (d, extra, before = 3) => { const s = blank(); for (let i = 0; i < before; i++) R.rate(s, q('facts', 900), 1, day); return R.rate(s, q('facts', d, extra), 1, day).exact; }, lost = d => { const s = blank(); for (let i = 0; i < 6; i++) R.rate(s, q('facts', 900), 1, day); return R.rate(s, q('facts', d), 0, day).exact; };
  assert.ok(won(1300) > won(1000) && won(1000) > won(750)); assert.ok(won(1100, { guess: 0 }) > won(1100, { guess: 0.5 })); assert.ok(won(1100, { w: 1 }) > won(1100, { w: 0.35 })); assert.ok(lost(800) < lost(1300), 'missing something easy must cost more than missing something hard');
});
test('easy facts alone lead nowhere: all kinds of thinking are needed', () => {
  const s = blank(); for (let i = 0; i < 60; i++) R.rate(s, q('facts', 820), 1, day); const easy = today(s); assert.ok(easy < 50, `60 easy facts bring ${easy} points`); assert.ok(R.proven(s.rating.topics.atoms, 'facts') > 1.5 * R.proven(s.rating.topics.atoms, 'apply'));
  const all = master(blank(), 5); assert.ok(today(all) > 68 && today(all) <= 78, `everything right brings ${today(all)}`); assert.ok(today(all) > easy + 25); assert.ok(R.knownOf(all.rating.topics.atoms, day) > 85);
  for (const x of [s, all]) for (const d of [day, day + 9]) { const p = R.partsOf(x.rating.topics.atoms, d); assert.equal(Object.values(p).reduce((a, b) => a + b), points(x, d)); for (const k of R.KINDS) assert.ok(p[k] >= 0 && p[k] <= R.SKILLS[k].max); }
});
test('the points say what is left in a month: they fade without recall, more slowly after every recall, and never quite to nothing', () => {
  const s = master(blank(), 5), T = s.rating.topics.atoms, full = R.fullOf(T); assert.equal(today(s), full); assert.equal(points(s), today(s, day + R.MONTH)); assert.ok(points(s) > full * 0.45 && points(s) < full * 0.75, `${points(s)} of ${full}`); assert.ok(points(s, day + 7) < points(s) && points(s, day + 60) < points(s, day + 7)); assert.ok(points(s, day + 5000) >= Math.floor(full * 0.3) && points(s, day + 5000) <= Math.ceil(full * 0.4));
  const stays = [T.s]; let d = day, gaps = [];
  for (let i = 0; i < 6; i++) { const next = C.dueDay(T); assert.ok(next > d, 'due again on the same day'); assert.ok(C.isDue(T, next) && !C.isDue(T, next - 1)); gaps.push(next - d); d = next; const faded = points(s, d); for (const k of ['causes', 'apply', 'facts']) R.rate(s, q(k, 1000), 1, d); assert.ok(points(s, d) >= faded); stays.push(T.s); }
  assert.equal(gaps[0], 1); for (let i = 1; i < gaps.length; i++) assert.ok(gaps[i] > gaps[i - 1], 'the pauses do not grow: ' + gaps.join()); assert.ok(gaps[5] > 25 && gaps[5] < 200, gaps.join()); assert.ok(stays.every((x, i) => !i || x >= stays[i - 1])); assert.equal(C.roots(T), 3);
  assert.ok(points(s, d) > 0.9 * R.fullOf(T), `after six recalls only ${points(s, d)} of ${R.fullOf(T)} would last`);
  assert.equal(C.dueDay(undefined), null); assert.equal(C.dueDay(R.blankTopic(day)), null);
});
test('what was known before a lesson has lasted for a while already, what was learned today has not', () => {
  const s = blank(), t = blank(); for (const k of R.KINDS) for (let i = 0; i < 2; i++) { R.rate(s, q(k, 1100, { cold: true }), 1, day); R.rate(t, q(k, 1100), 1, day); } const A = s.rating.topics.atoms, B = t.rating.topics.atoms; assert.equal(R.fullOf(A), R.fullOf(B)); assert.ok(A.s > 4 * B.s && points(s) > points(t) + 10, `${points(s)} against ${points(t)}`); assert.equal(C.dueDay(B), day + 1); assert.ok(C.dueDay(A) > day + 7);
  // Somebody knew a little before. After the lesson most of it is new, so it has to be recalled the next day, and no right answer costs anything on the way.
  const u = blank(); for (const k of ['facts', 'apply']) R.rate(u, q(k, 900, { cold: true }), 1, day); let before = points(u); for (const [k, d, guess, w] of [...LESSON, ...['facts', 'causes', 'numbers', 'apply', 'errors'].flatMap(k => [[k, 1000, 0.25, M.PROVE], [k, 1100, 0.25, M.PROVE]])]) { R.rate(u, q(k, d, { guess, w }), 1, day + 5); assert.ok(points(u, day + 5) >= before - 1); before = points(u, day + 5); } const U = u.rating.topics.atoms; assert.ok(!U.cold && U.s < 6, `it would last ${U.s} days`); assert.equal(C.dueDay(U), day + 6);
});
test('the margin: large at first, smaller with every answer, and honest', () => {
  const s = blank(), at = []; for (let i = 0; i < 8; i++) { for (const k of R.KINDS) R.rate(s, q(k, 1000 + i * 30), (i + k.length) % 3 ? 1 : 0, day); at.push(R.marginOf(s.rating.topics.atoms, day) / Math.max(1, points(s))); } assert.ok(at.at(-1) < at[0], at.map(x => x.toFixed(2)).join());
  assert.equal(R.margin(R.blankRating(), day), 0);
});
test('two people compare their numbers: whoever has the higher number really knows more', () => {
  const r = rng(77), people = Array.from({ length: 40 }, (_, i) => { const w = learner(850 + r() * 500, 1000 + i * 17), n = 5 + Math.floor(r() * 7), often = r(); for (let d = 0; d < 14; d++) { if (r() < 0.3 + often * 0.7) w.recall(day + d); if (d < n) w.lesson(lessons[d].id, day + d); } return { real: w.all(day + 14), shown: R.total(w.s.rating, day + 14) }; }), pairs = [];
  people.forEach((x, i) => people.slice(i + 1).forEach(y => { const [a, b] = x.shown >= y.shown ? [x, y] : [y, x]; pairs.push([a.shown / Math.max(1, b.shown), a.real > b.real ? 1 : 0]); })); const right = list => mean(list.map(p => p[1])), clear = pairs.filter(p => p[0] >= 1.25);
  assert.ok(clear.length > 300 && right(clear) > 0.95, `a clear lead is right in ${(right(clear) * 100).toFixed(1)}% of ${clear.length} pairs`); assert.ok(right(pairs) > 0.88, `any lead is right in ${(right(pairs) * 100).toFixed(1)}% of ${pairs.length} pairs`);
});
test('the number checks itself: what it expects is what happens', () => {
  const sum = {}; for (const talent of [950, 1100, 1250]) for (let seed = 1; seed <= 4; seed++) { const w = learner(talent, seed * 23); for (let d = 0; d < 30; d++) { w.recall(day + d); if (d < 10) w.lesson(lessons[d].id, day + d); else if (d % 4 === 0) w.round(Object.keys(w.mind), 10, day + d); } for (const [k, [n, p, right]] of Object.entries(w.s.rating.check)) { const c = sum[k] ||= [0, 0, 0]; c[0] += n; c[1] += p; c[2] += right; } }
  for (const k of ['easy', 'mid', 'hard', 'away']) { const [n, p, right] = sum[k]; assert.ok(n > 30, `${k}: only ${n} answers`); assert.ok(Math.abs(p - right) / n < 0.14, `${k}: expected ${(p / n * 100).toFixed(0)} of 100, right were ${(right / n * 100).toFixed(0)}`); }
});
test('after months without the app the rating does not pretend that everything is still there', () => {
  const high = []; for (const talent of [900, 1100, 1300]) for (let seed = 1; seed <= 2; seed++) { const w = learner(talent, seed * 101); for (let d = 0; d < 20; d++) w.lesson(lessons[d].id, day + d); for (const id of Object.keys(w.mind)) high.push(points(w.s, day + 80, id) > w.real(id, day + 80) + 3 ? 1 : 0); } assert.ok(mean(high) <= 0.12, `too high in ${Math.round(mean(high) * 100)}% of the topics`);
});
test('recall is worth its time: after two months much more is left than with lessons alone', () => {
  const left = way => mean([1, 2].map(seed => { const w = learner(1100, seed * 101); for (let d = 0; d <= 60; d++) { if (way) w.recall(day + d); if (d < 14) w.lesson(lessons[d].id, day + d); } return [w.all(day + 60), R.total(w.s.rating, day + 60)]; }).flat()); assert.ok(left(true) > 1.6 * left(false), `${Math.round(left(true))} against ${Math.round(left(false))}`);
});
test('the coach names the weak kind of thinking and the weak topic', () => {
  let kind = 0, topic = 0, first = 0; const ids = lessons.slice(0, 5).map(l => l.id), runs = 12;
  for (let seed = 1; seed <= runs; seed++) {
    const w = learner(1200, seed * 13, { [seed % 2 ? 'causes' : 'numbers']: 380, silicon: 300 }); ids.forEach((id, i) => { w.lesson(id, day + i); }); for (let i = 0; i < 5; i++) w.round(ids, 10, day + 5);
    const weak = seed % 2 ? 'causes' : 'numbers', low = [...ids].sort((a, b) => points(w.s, day + 5, a) - points(w.s, day + 5, b)).slice(0, 2), really = [...ids].sort((a, b) => w.real(a, day + 5) - w.real(b, day + 5))[0]; if (C.profile(w.s).low?.k === weak) kind++; if (low.includes(really)) topic++; if (C.gaps(w.s, day + 5, ids, needs).slice(0, 6).some(g => g.skill === weak)) first++;
  }
  assert.ok(kind >= 9, `found the weak kind of thinking in ${kind} of ${runs} runs`); assert.ok(topic >= 9, `the weakest topic is among the two lowest in ${topic} of ${runs} runs`); assert.ok(first >= 9, `suggests training the weak kind in ${first} of ${runs} runs`);
  // Somebody without a weakness is rarely told that there is one.
  let wrong = 0; for (let seed = 1; seed <= runs; seed++) { const w = learner(1200, seed * 19); ids.forEach((id, i) => { w.lesson(id, day + i); w.mind[id].off = Object.fromEntries(R.KINDS.map(k => [k, 0])); }); for (let i = 0; i < 8; i++) w.round(ids, 10, day + 5); const p = C.profile(w.s); if (p.low && p.low.off < -90) wrong++; } assert.ok(wrong <= 2, `claims a clear weakness that is none in ${wrong} of ${runs} runs`);
  assert.deepEqual(C.profile(blank()), { low: null, top: null });
  assert.deepEqual(C.gaps(blank(), day, ids, needs), []); assert.deepEqual(C.toRecall(blank(), day), []); assert.equal(C.usual(blank()), 24);
});
test('what the coach promises for a round is about what it brings', () => {
  const said = [], got = []; for (const talent of [950, 1150, 1300]) for (let seed = 1; seed <= 8; seed++) for (const wait of [1, 6]) { const w = learner(talent, seed * 77 + wait), id = lessons[seed].id; w.lesson(id, day); said.push(C.promise(w.s.rating.topics[id], day + wait)); got.push(w.round([id], 10, day + wait)); }
  assert.ok(Math.abs(mean(said) - mean(got)) < 5, `promised ${mean(said).toFixed(1)}, brought ${mean(got).toFixed(1)}`);
});
test('the rating is the sum of all topics, and a week adds up', () => {
  const s = blank(); master(s, 3, day - 10); master(s, 3, day - 3, 'bits'); R.rate(s, q('facts'), 0, day); const ids = Object.keys(s.rating.topics); assert.equal(R.total(s.rating, day), ids.reduce((a, id) => a + points(s, day, id), 0)); assert.equal(R.total(s.rating, day, ['bits']), points(s, day, 'bits'));
  const w = R.since(s.rating, day, 7); assert.equal(w.won + w.lost + w.faded, w.change); assert.ok(w.won > 0 && w.lost <= 0 && w.faded <= 0); assert.equal(w.answers, 19); assert.deepEqual(R.since(R.blankRating(), day), { change: 0, won: 0, lost: 0, faded: 0, answers: 0 });
  for (const k of R.KINDS) { const [a, n] = R.bySkill(s.rating, k, day); assert.ok(a > 0 && a <= n && n === 2 * R.SKILLS[k].max); } assert.equal(R.KINDS.reduce((a, k) => a + R.SKILLS[k].max, 0), R.FULL);
});
test('the scale: from 0, 400 points more are twice as much, and everything people see fits together', () => {
  assert.equal(R.scaled(0), 0); assert.equal(R.scaled(-5), 0); for (const [sum, r] of [[100, 400], [300, 800], [700, 1200], [1500, 1600], [3100, 2000], [6300, 2400]]) { assert.equal(R.scaled(sum), r); assert.ok(Math.abs(R.needed(r) - sum) < 1e-6); assert.equal(R.scaled(2 * (sum + 100) - 100), r + 400); }
  for (let i = 1; i <= 6000; i++) { assert.ok(R.scaled(i) >= R.scaled(i - 1)); assert.ok(R.brings(i, 33) <= R.brings(i - 1, 33) + 1); }
  // Both parts of a day are exactly its change, right answers never cost anything, and wrong ones never bring anything.
  const r = rng(5); for (let i = 0; i < 2000; i++) { const start = Math.floor(r() * 3000), won = Math.floor(r() * 60), lost = -Math.floor(r() * Math.min(20, start + won)), [, v, n, w, l] = R.seenDay([day, start + won + lost, 7, won, lost]); assert.ok(w >= 0 && l <= 0 && n === 7); assert.equal(v - w - l, R.scaled(start)); }
  for (let i = 1; i < R.MEANS.length; i++) assert.ok(R.MEANS[i][0] > R.MEANS[i - 1][0] && R.TITLES.some(t => t[0] === R.MEANS[i][0]), 'every meaning stands next to a title'); assert.deepEqual([0, 399, 400, 800, 1199, 1200, 9999].map(R.meaningOf), ['Just started', 'Just started', 'Beginner', 'Average', 'Average', 'Above average', 'Among the best']);
});
test('titles start with the first lesson and leave room for the whole curriculum', () => {
  for (let i = 1; i < R.TITLES.length; i++) assert.ok(R.TITLES[i][0] > R.TITLES[i - 1][0]); assert.ok(R.needed(R.TITLES.at(-2)[0]) > lessons.length * 60 && R.needed(R.TITLES.at(-1)[0]) <= 16400 * 0.6);
  assert.equal(R.titleOf(0).name, 'Newcomer'); assert.equal(R.titleOf(R.scaled(33)).name, 'Explorer'); assert.equal(R.titleOf(1e5).next, undefined); for (const r of [0, 29, 30, 777, 1e5]) { const t = R.titleOf(r); assert.ok(t.part >= 0 && t.part <= 1); if (t.next) assert.ok(t.next.at > r); }
  assert.deepEqual([0, 1, 30, 50, 84, 100].map(R.levelOf), ['not started', 'just begun', 'getting there', 'solid', 'strong', 'mastered']);
});
test('how somebody learns: first tries, hard questions, what stays, and knowing what you know', () => {
  const s = { ...blank(), lessons: {} }; for (let i = 0; i < 30; i++) R.rate(s, q('facts', 900, { lesson: lessons[i % 3].id }), i % 5 ? 1 : 0, day); for (let i = 0; i < 12; i++) R.rate(s, q('facts', 900, { lesson: lessons[i % 3].id }), i % 2, day + 9);
  const [first, deep, stays, sure] = C.learning(s, [[2, 1], [3, 1]]); assert.equal(first.value, 80); assert.deepEqual([deep.value, deep.wait], [null, 7]); assert.equal(stays.value, 50); assert.equal(sure.value, null);
  ['right', 'wrong', 'wrong', 'partly', 'wrong'].forEach((grade, i) => { s.lessons['x' + i] = { grade, confidence: 95 }; }); const x = C.learning(s)[3]; assert.equal(x.value, 35); assert.match(x.say, /too sure/);
});
test('an open challenge counts for every topic it needs: points that nothing else brings, once for each set of numbers', () => {
  const s = master(blank(), 5), ids = ['atoms', 'bits'], T = () => s.rating.topics.atoms, full = R.fullOf(T()); assert.ok(full <= 78); const m = R.design(s, 'dusk1', ids, 0.9, day); assert.ok(m.good && m.change > 10 && m.exact > 10); assert.deepEqual(m.topics.map(t => t.id), ids); for (const t of m.topics) assert.ok(t.after > t.before);
  assert.ok(Math.abs(R.fullOf(T()) - full - 22 * 0.7 * 0.9) < 3, `${R.fullOf(T()) - full} points for a good design`); const n = T().n, before = points(s); assert.equal(R.design(s, 'dusk1', ids, 0.7, day).change, 0, 'a worse design with the same numbers must not change anything'); assert.equal(points(s), before); R.design(s, 'dusk1', ids, 1, day); assert.ok(points(s) >= before); assert.equal(T().n, n, 'the same numbers prove nothing twice');
  // Other numbers later: it is a recall, and brings a little more. Together never more than 22, and it all fades like the rest.
  const faded = points(s, day + 40); R.design(s, 'dusk2', ids, 1, day + 40); R.design(s, 'dusk3', ids, 1, day + 40); assert.ok(points(s, day + 40) > faded + 5); assert.ok(Math.abs(R.designed(T()) - 1) < 1e-9 && R.fullOf(T()) <= 100); assert.ok(points(s, day + 100) < points(s, day + 40)); const p = R.partsOf(T(), day + 40); assert.ok(p.build > 8 && p.build <= 30 && Object.values(p).reduce((a, b) => a + b) === points(s, day + 40));
  // A right answer right after it costs nothing.
  const now = points(s, day + 40); R.rate(s, q('facts', 900), 1, day + 40); assert.ok(points(s, day + 40) >= now); const w = C.designWorth(undefined, day), again = C.designWorth(T(), day + 40); assert.ok(w > 4 && w < 9 && again < 0.01, `${w} for a new topic, ${again} when nothing is left to win`);
});
test('every moment of every lesson can be rated', () => {
  const seen = new Set(), good = m => { assert.ok(!seen.has(m.id), 'twice: ' + m.id); seen.add(m.id); assert.ok(R.SKILLS[m.skill] && m.d >= 700 && m.d <= 1800 && m.guess >= 0 && m.guess <= 0.5 && m.w > 0 && m.w <= 1.5 && m.id.startsWith(m.lesson + '/'), JSON.stringify(m)); };
  for (const l of lessons) { good(M.guessed(l, 75)); good(M.ground(l)); (l.work || []).forEach((w, k) => { good(M.helped(l, k, w.d)); assert.ok(M.helped(l, k, w.d, 1).d < M.helped(l, k, w.d, 2).d); }); for (const b of l.builds) { const k = key(b), p = l.play.predict[k]; good(M.solved(l, k, b.kind === 'code')); good(M.best(l, k)); if (p?.o) good(M.predicted(l, k, p.o.length)); } const pool = poolOf(l); l.whys.forEach((_, i) => assert.ok(pool.some(t => t.id === `${l.id}/why${i}`), `${l.id}: no question for why ${i}`)); l.study.forEach((_, i) => assert.ok(pool.some(t => t.id === `${l.id}/task${i}`), `${l.id}: no question for task ${i}`)); assert.ok(pool.some(t => t.id === l.id + '/chain'), l.id + ' has no chain'); for (const k of R.KINDS) if (k !== 'build') assert.ok(pool.filter(t => t.skill === k).length >= 3, `${l.id}: hardly anything for "${k}"`); }
});
test('a lesson explains first and asks afterwards', () => {
  assert.deepEqual(M.stops([false, false, true, false, false, true, false, false, true]), [9]); assert.deepEqual(M.stops([false, false, true, false, true, false, false, false, true]), [5, 9]); assert.deepEqual(M.stops([true, true]), [2]); assert.deepEqual(M.stops([false, true, false, true, false, true, false, true]), [4, 8]);
  // Never fewer than four cards before a check, unless the whole lesson is that short. A check only comes where a section ends, or at the very end.
  const r = rng(3); for (let i = 0; i < 500; i++) { const flow = Array.from({ length: 1 + Math.floor(r() * 24) }, () => r() < 0.4), s = M.stops(flow); let from = 0; for (const to of s) { assert.ok(to - from >= Math.min(4, flow.length)); assert.ok(to === flow.length || flow[to - 1]); from = to; } assert.equal(from, flow.length); }
});
