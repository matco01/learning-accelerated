import hardware from './hardware.js';
import software from './software.js';
import ai from './ai.js';
import base from './foundations.js';
import play from './play.js';
import newer from './lessons/index.js';
// The subjects. Each one has its own map, rating and colour (a class with the id in style.css).
// ground is written below the first lesson of the map. A new subject needs an entry here, units below, and its lessons.
export const tracks = [
  { id: 'hardware', name: 'Hardware', icon: 'cpu', about: 'From a single atom to a working processor', ground: 'You start here, with one atom' },
  { id: 'software', name: 'Software', icon: 'code', about: 'From one instruction to systems that never lose data', ground: 'You start here, with one instruction' },
  { id: 'ai', name: 'AI', icon: 'networks-deep', about: 'From a line through some dots to a model on your own machine', ground: 'You start here, with a line through some dots' },
];
const all = Object.fromEntries([...Object.values(base), ...hardware, ...software, ...ai, ...newer].map(l => [l.id, l]));
// The way through the app, from the bottom up. Every unit ends with a checkpoint.
export const units = [
  { id: 'matter', track: 'hardware', name: 'Matter', about: 'What the world is made of, and what makes it move', ids: ['atoms', 'electricity', 'bands', 'silicon', 'diodes'] },
  { id: 'circuits', track: 'hardware', name: 'Circuits', about: 'What a handful of simple parts can do when you connect them the right way', ids: ['branches', 'capacitor', 'coils', 'filters', 'amplifier', 'supply'] },
  { id: 'switches', track: 'hardware', name: 'Switches', about: 'From one switch to a circuit that calculates', ids: ['transistor', 'bits', 'gates', 'adder'] },
  { id: 'machine', track: 'hardware', name: 'The machine', about: 'Memory, processor, and why it cannot simply go faster', ids: ['memory', 'cpu', 'hierarchy', 'limits'] },
  { id: 'programs', track: 'software', name: 'Programs', about: 'Telling the machine what to do, and doing it well', ids: ['program', 'code', 'variables', 'algorithms'] },
  { id: 'systems', track: 'software', name: 'Systems', about: 'Many programs, many machines, and nobody loses data', ids: ['os', 'networks', 'databases', 'security'] },
  { id: 'learning', track: 'ai', name: 'Learning machines', about: 'How numbers find a rule that nobody wrote down', ids: ['patterns', 'model', 'learning', 'networks-deep'] },
  { id: 'language', track: 'ai', name: 'Language', about: 'How meaning becomes numbers, and numbers become text', ids: ['embeddings', 'attention', 'generation'] },
  { id: 'real', track: 'ai', name: 'AI in real life', about: 'From a text predictor to something useful at home', ids: ['assistant', 'running'] },
];
// What each lesson builds on. This makes the tree of a map, and the hint "builds on" of a lesson. Lessons of other subjects are fine.
// Within a unit a lesson must come after everything it needs. Nothing is locked because of this.
export const needs = {
  atoms: [], electricity: ['atoms'], bands: ['electricity'], silicon: ['bands'], diodes: ['silicon'],
  branches: ['electricity'],
  capacitor: ['branches'],
  coils: ['branches'],
  filters: ['capacitor', 'coils'],
  amplifier: ['branches', 'diodes'],
  supply: ['filters', 'amplifier'],
  transistor: ['silicon'], bits: ['electricity'], gates: ['transistor', 'bits'], adder: ['gates'],
  memory: ['gates'], cpu: ['adder', 'memory'], hierarchy: ['cpu', 'memory'], limits: ['transistor', 'cpu'],
  program: ['cpu'], code: ['program'], variables: ['program', 'memory'], algorithms: ['code', 'variables'],
  os: ['program', 'cpu'], networks: ['bits'], databases: ['os', 'algorithms'], security: ['networks', 'algorithms'],
  patterns: [], model: ['patterns'], learning: ['model'], 'networks-deep': ['learning'],
  embeddings: ['networks-deep'], attention: ['embeddings'], generation: ['attention'],
  assistant: ['generation'], running: ['generation', 'hierarchy'],
};
export const lessons = units.flatMap(u => u.ids.map(id => { const l = all[id], p = play[id] || l.play; return { ...l, unit: u.id, play: p, builds: [...(p.games || []), ...l.builds] }; }));
export const byId = Object.fromEntries(lessons.map(l => [l.id, l]));
export const trackById = Object.fromEntries(tracks.map(t => [t.id, t]));
export const unitsOf = track => units.filter(u => u.track === track);
export const lessonsOf = track => lessons.filter(l => l.track === track);
export const unitById = Object.fromEntries(units.map(u => [u.id, u]));
export const cardsOf = l => l.cards.map((c, i) => ({ ...c, id: `${l.id}:${i}`, lesson: l }));
export const allCards = Object.fromEntries(lessons.flatMap(cardsOf).map(c => [c.id, c]));
export const LABELS = {
  law: { name: 'Law of nature', about: 'Physics, chemistry or maths. You can only work around it.' },
  tradeoff: { name: 'Trade-off', about: 'It beat the alternatives under certain conditions. If they change, it is open again.' },
  convention: { name: 'Habit', about: 'It is done this way mostly because it always was. The best place to look for inventions.' },
  unknown: { name: 'Unknown', about: 'Nobody has a complete answer yet.' },
};
