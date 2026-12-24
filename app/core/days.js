// What somebody did on each day, for the calendar of green squares. Everything comes from what is saved anyway: the log of each day,
// the day a lesson was finished, and the points won. So the squares of the past are right too.
import { dayNumber } from './review.js';
import { seenDay } from './rating.js';
// One point is about one question. A lesson has some 40 questions and seven stages, so one lesson a day reaches the third shade, and two the fourth.
const WORTH = { drills: 1, stages: 3, recall: 1, sets: 8, checkpoint: 8, workshop: 20, design: 25, forge: 4 }, STEPS = [1, 15, 45, 90];
export const effort = d => Object.entries(d || {}).reduce((a, [k, n]) => a + (WORTH[k] || 1) * n, 0);
export const shadeOf = d => { const e = effort(d); return STEPS.filter(x => e >= x).length; };
export const weekday = day => (day + 3) % 7; // 0 is Monday. Day 0, the 1st of January 1970, was a Thursday.
// The last weeks as columns of seven days, Monday on top. Days that are still to come are null.
export function calendar(s, today, weeks = 53) {
  const first = today - weekday(today) - (weeks - 1) * 7, done = {}, won = Object.fromEntries(s.rating.days.map(seenDay).map(([d, , , up]) => [d, up])); for (const [id, r] of Object.entries(s.lessons)) if (r.doneAt) (done[dayNumber(new Date(r.doneAt))] ||= []).push(id);
  return Array.from({ length: weeks }, (_, w) => Array.from({ length: 7 }, (_, i) => { const day = first + w * 7 + i, log = s.log[day]; return day > today ? null : { day, log: log || {}, shade: shadeOf(log), lessons: done[day] || [], won: won[day] || 0 }; }));
}
// Days with something done, and what was done on them, among the last 365.
export function yearOf(s, today) { const days = Object.entries(s.log).filter(([d, x]) => d > today - 365 && d <= today && effort(x)); return { days: days.length, answers: days.reduce((a, [, x]) => a + (x.drills || 0), 0) }; }
