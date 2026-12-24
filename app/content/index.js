import hardware from './hardware.js';
import software from './software.js';
import ai from './ai.js';
import base from './foundations.js';
import play from './play.js';
import newer from './lessons/index.js';
import makers from './makers.js';
import workedHardware from './worked/hardware.js';
import workedSoftware from './worked/software.js';
import workedAi from './worked/ai.js';
// The subjects. Each one has its own map, rating and colour (a class with the id in style.css).
// ground is written below the first lesson of the map. A new subject needs an entry here, units below, and its lessons.
// A subject can have several levels, each with a map of its own: units with level: 2 are the second one, a unit without a level belongs to the first. more: about and ground of level 2, 3 and so on.
export const tracks = [
  { id: 'hardware', name: 'Hardware', icon: 'cpu', about: 'From a single atom to a working processor', ground: 'You start here, with one atom', more: [
    { about: 'The same machine once more, but now you calculate it the way the people do who build chips', ground: 'You start here, with everything from Hardware 1' },
  ] },
  { id: 'software', name: 'Software', icon: 'code', about: 'From one instruction to systems that never lose data', ground: 'You start here, with one instruction', more: [
    { about: 'A machine writes the lines now. You say what is wanted, check what you get, find what is wrong, and decide how it is built', ground: 'You start here, with everything from Software 1' },
  ] },
  { id: 'ai', name: 'AI', icon: 'networks-deep', about: 'From a line through some dots to a model on your own machine', ground: 'You start here, with a line through some dots', more: [
    { about: 'Machines that learn from tables of numbers, calculated properly: how good the answer is, how far you can trust it, and when it only looks good', ground: 'You start here, with everything from AI 1' },
  ] },
];
const worked = { ...workedHardware, ...workedSoftware, ...workedAi };
const all = Object.fromEntries([...Object.values(base), ...hardware, ...software, ...ai, ...newer].map(l => [l.id, l]));
// The way through the app, from the bottom up. Every unit ends with a checkpoint.
export const units = [
  { id: 'matter', track: 'hardware', name: 'Matter', about: 'At the end you know why one material conducts and another does not, and you design a solar light that switches itself on', ids: ['atoms', 'electricity', 'bands', 'silicon', 'diodes'] },
  { id: 'circuits', track: 'hardware', name: 'Circuits', about: 'At the end you can take any circuit apart, calculate it before you build it, and design one of your own', ids: ['branches', 'nodes', 'overlay', 'blackbox', 'capacitor', 'coils', 'ringing', 'filters', 'impedance', 'meters', 'amplifier', 'heat', 'supply'] },
  { id: 'switches', track: 'hardware', name: 'Switches', about: 'At the end you can turn any rule into a circuit, and build one that calculates', ids: ['transistor', 'bits', 'gates', 'adder'] },
  { id: 'machine', track: 'hardware', name: 'The machine', about: 'At the end you can follow a program through the chip, and say what holds it back', ids: ['memory', 'cpu', 'hierarchy', 'limits'] },
  { id: 'logic', track: 'hardware', level: 2, name: 'Gates in depth', about: 'At the end you can build any gate from transistors, say how fast it is, make a circuit as small as possible, and let it repair its own mistakes', ids: ['margins', 'pairs', 'delay', 'simplify', 'repair'] },
  { id: 'programs', track: 'software', name: 'Programs', about: 'You start without knowing a single line of code. At the end you can write a program, find its mistakes, and tell whether it will still work with a million entries', ids: ['program', 'lines', 'choices', 'loops', 'functions', 'lists', 'variables', 'algorithms', 'code'] },
  { id: 'systems', track: 'software', name: 'Systems', about: 'At the end you know how many programs and machines share their work, and how nothing gets lost or stolen', ids: ['os', 'networks', 'databases', 'security'] },
  { id: 'steer', track: 'software', level: 2, name: 'Steering code', about: 'At the end you can lead a machine that writes code, and prove that you got what you wanted', ids: ['promise', 'proof', 'inspect', 'hunt', 'parts'] },
  { id: 'learning', track: 'ai', name: 'Learning machines', about: 'At the end you can train a small network, calculate each step yourself, and see when it only learns by heart', ids: ['patterns', 'model', 'learning', 'chances', 'networks-deep', 'blame'] },
  { id: 'language', track: 'ai', name: 'Language', about: 'At the end you can follow a sentence through a language model, number by number', ids: ['embeddings', 'attention', 'places', 'stack', 'sentences', 'generation'] },
  { id: 'real', track: 'ai', name: 'AI in real life', about: 'At the end you know how to make a model useful, and what runs on your own machine', ids: ['assistant', 'running'] },
  { id: 'data', track: 'ai', level: 2, name: 'Learning from data', about: 'At the end you can make a forecast from a table, say how far it can be trusted, and catch a result that is too good to be true', ids: ['bestline', 'yesno', 'fairtest', 'wiggle', 'forest'] },
];
// What each lesson builds on. This makes the tree of a map, and the hint "builds on" of a lesson. Lessons of other subjects are fine.
// Within a unit a lesson must come after everything it needs. Nothing is locked because of this.
export const needs = {
  atoms: [], electricity: ['atoms'], bands: ['electricity'], silicon: ['bands'], diodes: ['silicon'],
  branches: ['electricity'],
  nodes: ['branches'], overlay: ['nodes'], blackbox: ['overlay'],
  capacitor: ['branches'],
  coils: ['branches'],
  ringing: ['capacitor', 'coils'],
  filters: ['capacitor', 'coils'],
  impedance: ['ringing', 'filters'],
  meters: ['blackbox'],
  amplifier: ['blackbox', 'diodes'],
  heat: ['impedance'],
  supply: ['filters', 'amplifier', 'heat'],
  transistor: ['silicon'], bits: ['electricity'], gates: ['transistor', 'bits'], adder: ['gates'],
  memory: ['gates'], cpu: ['adder', 'memory'], hierarchy: ['cpu', 'memory'], limits: ['transistor', 'cpu'],
  margins: ['gates'], pairs: ['gates'], delay: ['pairs', 'capacitor'], simplify: ['pairs'], repair: ['margins'],
  program: [], lines: ['program'], choices: ['lines'], loops: ['choices'], functions: ['loops'], lists: ['loops'],
  variables: ['functions', 'lists', 'memory'], algorithms: ['functions', 'lists'], code: ['functions', 'cpu'],
  os: ['program', 'cpu'], networks: ['bits'], databases: ['os', 'algorithms'], security: ['networks', 'algorithms'],
  promise: ['functions'], proof: ['promise', 'choices'], inspect: ['promise', 'security'], hunt: ['proof', 'algorithms'], parts: ['inspect'],
  patterns: [], model: ['patterns'], learning: ['model'], chances: ['learning'], 'networks-deep': ['learning'], blame: ['networks-deep'],
  embeddings: ['networks-deep'], attention: ['embeddings'], places: ['attention'], stack: ['places', 'blame'], sentences: ['stack', 'chances'], generation: ['sentences'],
  assistant: ['generation'], running: ['generation', 'hierarchy'],
  bestline: ['learning'], yesno: ['bestline', 'chances'], fairtest: ['yesno'], wiggle: ['bestline'], forest: ['wiggle', 'fairtest'],
};
export const lessons = units.flatMap(u => u.ids.map(id => { const l = all[id], p = play[id] || l.play; return { ...l, unit: u.id, level: u.level || 1, play: p, maker: l.maker || makers[id], work: l.work || worked[id], builds: [...(p.games || []), ...l.builds] }; }));
export const byId = Object.fromEntries(lessons.map(l => [l.id, l]));
export const trackById = Object.fromEntries(tracks.map(t => [t.id, t]));
// All units and lessons of a subject, or only those of one level.
export const unitsOf = (track, level) => units.filter(u => u.track === track && (!level || (u.level || 1) === level));
export const lessonsOf = (track, level) => lessons.filter(l => l.track === track && (!level || l.level === level));
export const levelsOf = track => [...new Set(unitsOf(track).map(u => u.level || 1))];
// "Hardware 2". A subject with one level needs no number.
export const levelName = (track, level = 1) => trackById[track].name + (levelsOf(track).length > 1 ? ' ' + level : '');
export const levelText = (track, level = 1) => level > 1 ? trackById[track].more[level - 2] : trackById[track];
// The address of the map that a unit or a lesson lies on.
export const mapOf = x => `#/map/${x.track}` + (levelsOf(x.track).length > 1 ? '/' + (x.level || 1) : '');
export const unitById = Object.fromEntries(units.map(u => [u.id, u]));
export const cardsOf = l => l.cards.map((c, i) => ({ ...c, id: `${l.id}:${i}`, lesson: l }));
export const LABELS = {
  law: { name: 'Law of nature', about: 'Physics, chemistry or maths. You can only work around it.' },
  tradeoff: { name: 'Trade-off', about: 'It beat the alternatives under certain conditions. If they change, it is open again.' },
  convention: { name: 'Habit', about: 'It is done this way mostly because it always was. The best place to look for inventions.' },
  unknown: { name: 'Unknown', about: 'Nobody has a complete answer yet.' },
};
