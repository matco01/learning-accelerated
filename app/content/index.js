import hardware from './hardware.js';
import software from './software.js';
import ai from './ai.js';
export const tracks = [
  { id: 'hardware', name: 'Hardware', about: 'From moving electrons to a working processor' },
  { id: 'software', name: 'Software', about: 'From typed text to systems that never lose data' },
  { id: 'ai', name: 'AI', about: 'From one neuron to a model on your own machine' },
];
export const lessons = [...hardware, ...software, ...ai];
export const byId = Object.fromEntries(lessons.map(l => [l.id, l]));
export const cardsOf = l => l.cards.map((c, i) => ({ ...c, id: `${l.id}:${i}`, lesson: l }));
export const allCards = Object.fromEntries(lessons.flatMap(cardsOf).map(c => [c.id, c]));
export const LABELS = {
  law: { name: 'Law of nature', about: 'Physics, chemistry or maths. You can only work around it.' },
  tradeoff: { name: 'Trade-off', about: 'It beat the alternatives under certain conditions.' },
  convention: { name: 'Convention', about: 'It is done this way mostly because it always was.' },
  unknown: { name: 'Unknown', about: 'Nobody has a complete answer yet.' },
};
