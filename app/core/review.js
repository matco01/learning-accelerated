// The number of a day, by the clock of the device. Days are counted since 1970.
export function dayNumber(date = new Date()) {
  return Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000);
}
// The pauses between two recalls until version 0.5, in days. Only old saves still need them: they say how long something was remembered.
// Today the memory of a topic is part of the rating, see stay() in rating.js, and coach.js says when to recall it.
export const INTERVALS = [1, 3, 7, 16, 35, 90, 180];
