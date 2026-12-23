// How much help a problem comes with. Solved examples help beginners, and slow down people who know more. So the help fades while somebody gets better, and comes back when it was too little.
// s.help[id] = { l: level, up: right at the first try in a row, down: not solved in a row, day }.
export const HELP = [
  { name: 'Watch', say: 'Watch how it is solved' },
  { name: 'Last step', say: 'Only the last step is missing' },
  { name: 'First step', say: 'The first step is done, the rest is yours' },
  { name: 'Hints', say: 'The whole problem is yours, with hints if you need them' },
  { name: 'Alone', say: 'A new situation, without hints' },
];
// From how many of 100 questions somebody knows about a topic each level starts. These limits are our own setting, not from a study.
const FROM = [0, 15, 30, 50, 70], AWAY = 14; export const ALONE = 3;
export const startAt = known => FROM.findLastIndex(x => known >= x);
// known: how many of 100 questions about the topic somebody knows today. After two weeks without a problem it starts one level lower.
export function helpOf(s, id, known, day) { const r = s.help[id]; return !r ? startAt(known) : day - r.day > AWAY ? Math.max(0, r.l - 1) : r.l; }
// Takes the result of one problem into account: 'watched', 'right' at the first try, or 'wrong', which also means that the last hint was needed. Returns the next level.
// Two in a row and the help changes. Watching is no proof of anything, so after that comes a problem with only the last step missing.
export function solvedOne(s, id, known, day, result) {
  const r = { l: helpOf(s, id, known, day), up: s.help[id]?.up || 0, down: s.help[id]?.down || 0, day }, move = by => { r.l = Math.max(0, Math.min(HELP.length - 1, r.l + by)); r.up = r.down = 0; };
  if (result === 'watched') { if (r.l === 0) move(1); } else if (result === 'right') { r.down = 0; if (++r.up >= 2) move(1); } else { r.up = 0; if (++r.down >= 2) move(-1); }
  s.help[id] = r; return r.l;
}
// Two devices: the one where the last problem was solved knows better.
export const mergeHelp = (a, b) => b.day > a.day || b.day === a.day && b.l > a.l ? b : a;
