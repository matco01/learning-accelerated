import hardware from './hardware.js';
import software from './software.js';
import ai from './ai.js';
import base from './foundations.js';
import play from './play.js';
export const tracks = [
  { id: 'hardware', name: 'Hardware', about: 'From a single atom to a working processor' },
  { id: 'software', name: 'Software', about: 'From one instruction to systems that never lose data' },
  { id: 'ai', name: 'AI', about: 'From a line through some dots to a model on your own machine' },
];
const all = Object.fromEntries([...Object.values(base), ...hardware, ...software, ...ai].map(l => [l.id, l]));
// The way through the app, from the bottom up. Every unit ends with a checkpoint.
export const units = [
  { id: 'matter', track: 'hardware', name: 'Matter', about: 'What the world is made of, and what makes it move', ids: ['atoms', 'electricity', 'silicon'] },
  { id: 'switches', track: 'hardware', name: 'Switches', about: 'From one switch to a circuit that calculates', ids: ['transistor', 'bits', 'gates', 'adder'] },
  { id: 'machine', track: 'hardware', name: 'The machine', about: 'Memory, processor, and why it cannot simply go faster', ids: ['memory', 'cpu', 'hierarchy', 'limits'] },
  { id: 'programs', track: 'software', name: 'Programs', about: 'Telling the machine what to do, and doing it well', ids: ['program', 'code', 'variables', 'algorithms'] },
  { id: 'systems', track: 'software', name: 'Systems', about: 'Many programs, many machines, and nobody loses data', ids: ['os', 'networks', 'databases', 'security'] },
  { id: 'learning', track: 'ai', name: 'Learning machines', about: 'How numbers find a rule that nobody wrote down', ids: ['patterns', 'model', 'learning', 'networks-deep'] },
  { id: 'language', track: 'ai', name: 'Language', about: 'How meaning becomes numbers, and numbers become text', ids: ['embeddings', 'attention', 'generation'] },
  { id: 'real', track: 'ai', name: 'AI in real life', about: 'From a text predictor to something useful at home', ids: ['assistant', 'running'] },
];
export const lessons = units.flatMap(u => u.ids.map(id => ({ ...all[id], unit: u.id, play: play[id], builds: [...(play[id].games || []), ...all[id].builds] })));
export const byId = Object.fromEntries(lessons.map(l => [l.id, l]));
export const unitById = Object.fromEntries(units.map(u => [u.id, u]));
export const cardsOf = l => l.cards.map((c, i) => ({ ...c, id: `${l.id}:${i}`, lesson: l }));
export const allCards = Object.fromEntries(lessons.flatMap(cardsOf).map(c => [c.id, c]));
export const LABELS = {
  law: { name: 'Law of nature', about: 'Physics, chemistry or maths. You can only work around it.' },
  tradeoff: { name: 'Trade-off', about: 'It beat the alternatives under certain conditions. If they change, it is open again.' },
  convention: { name: 'Habit', about: 'It is done this way mostly because it always was. The best place to look for inventions.' },
  unknown: { name: 'Unknown', about: 'Nobody has a complete answer yet.' },
};
