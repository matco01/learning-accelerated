// Spaced repetition: each successful recall pushes the next one further away.
export const INTERVALS = [1, 3, 7, 16, 35, 90, 180];

export function dayNumber(date = new Date()) {
  return Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000);
}
export const newCard = today => ({ due: today + 1, step: 1, lapses: 0, seen: 0 });

export function gradeCard(card, grade, today) {
  const seen = card.seen + 1;
  if (grade === 'forgot') return { due: today, step: 0, lapses: card.lapses + 1, seen };
  if (grade === 'hard') return { ...card, due: today + INTERVALS[Math.max(0, Math.min(card.step, INTERVALS.length) - 1)], seen };
  return { ...card, due: today + INTERVALS[Math.min(card.step, INTERVALS.length - 1)], step: card.step + 1, seen };
}
export const dueCards = (cards, today) => Object.keys(cards).filter(id => cards[id].due <= today);
