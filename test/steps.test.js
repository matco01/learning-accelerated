// The machine that runs code line by line: does it do the same as real JavaScript, and does it say what happens?
import test from 'node:test';
import assert from 'node:assert/strict';
import { walk, show } from '../app/core/steps.js';
// The same program in real JavaScript.
const real = src => { const out = []; new Function('print', 'light', 'floor', 'round', 'max', 'min', src)((...a) => { out.push(a.map(v => typeof v === 'string' ? v : show(v)).join(' ')); }, () => {}, Math.floor, Math.round, Math.max, Math.min); return out; };
const same = src => { const w = walk(src); assert.equal(w.error, null, `${src}\n${w.error?.text}`); assert.deepEqual(w.out, real(src), src); for (const s of w.steps) { assert.ok(s.note.length > 8 && !/undefined|NaN|\[object/.test(s.note), `${s.line}: ${s.note}`); assert.ok(s.line >= 1 && s.line <= src.split('\n').length); } return w; };
test('programs print the same as in real JavaScript', () => {
  same(`let price = 3\nlet total = price * 4 + 2\nprint(total)\ntotal = total + 5\nprint('Total: ' + total)`);
  same(`let a = 2 + 3 * 4\nlet b = (2 + 3) * 4\nprint(a, b, 17 % 5, 10 - 2 - 3, 12 / 4 / 3, -a + 1)`);
  same(`let age = 16\nif (age >= 18) {\n  print('in')\n} else if (age > 12) {\n  print('with an adult')\n} else {\n  print('no')\n}\nif (age === 16 && !(age < 10) || false) print('yes')`);
  same(`let n = 3\nwhile (n > 0) {\n  print(n)\n  n = n - 1\n}\nprint('go')`);
  same(`for (let i = 0; i < 3; i++) {\n  for (let j = i; j < 3; j += 1) {\n    print(i, j)\n  }\n}`);
  same(`function area(w, h) {\n  return w * h\n}\nfunction hello(name) {\n  print('Hello ' + name)\n}\nhello('Eva')\nlet a = area(2, 3) + area(4, 5)\nprint(a)\nprint(max(a, area(9, 9)))`);
  same(`function f(n) {\n  if (n === 0) {\n    return 1\n  }\n  return n * f(n - 1)\n}\nprint(f(5))`);
  same(`const list = [4, 8, 15]\nlist.push(16)\nlist[0] = 5\nlet sum = 0\nfor (const x of list) {\n  if (x === 8) {\n    print('eight')\n  }\n  sum += x\n}\nprint(sum, list.length, list[list.length - 1], list)`);
  same(`let a = [1, 2]\nlet b = a\nb.push(3)\nprint(a)\nlet p = { name: 'Eva', age: 20 }\np.age = p.age + 1\nprint(p.name, p.age)\nprint(p)\nlet all = [p, { name: 'Jan', age: 3 }]\nfor (const x of all) print(x.name)`);
  same(`let best = 0\nfor (const x of [3, 9, 2]) {\n  if (x > best) best = x\n  if (x === 9) break\n}\nprint(best)`);
  same(`let x = 1\nfunction change(x) {\n  x = 5\n  return x\n}\nprint(change(3), x)`);
});
test('every step says what happened, with the values in place of the names', () => {
  const notes = src => walk(src).steps.map(s => s.note);
  assert.deepEqual(notes(`let price = 3\nlet total = price * 4\nprint(total)`), ['A new box called [[price]] now holds 3.', '[[price * 4]] is 3 * 4 = 12. A new box called [[total]] now holds 12.', '[[total]] is 12. The screen shows "12".']);
  assert.deepEqual(notes(`let age = 16\nif (age >= 18) {\n  print('in')\n}`)[1], '[[age >= 18]] means 16 >= 18. That is false. So the block is skipped.');
  assert.deepEqual(notes(`let x = 2\nlight(x + 1, 5)`).at(-1), '[[x + 1]] is 2 + 1 = 3. The lamp in column 3, row 5 goes on.'); assert.match(walk('light(9, 0)', { size: [7, 6] }).steps[0].note, /There is no lamp/);
  assert.match(notes(`function d(x) {\n  return x * 2\n}\nlet y = d(4)`).join('|'), /learns a new word: \[\[d\]\].*\[\[x\]\] is 4.*4 \* 2 = 8.*8 goes back.*\[\[d\(4\)\]\] is 8\. A new box called \[\[y\]\] now holds 8/);
  const s = walk(`let a = [1]\nlet b = a\nfunction f(n) {\n  return n\n}\nf(7)`).steps; assert.deepEqual(s[1].frames[0].vars.map(v => v[1].id), [1, 1], 'two names for one list'); assert.deepEqual(s[3].frames.map(f => f.name), [null, 'f']);
});
test('mistakes stop the machine, with a reason that a beginner understands', () => {
  const err = src => walk(src).error; assert.match(err('print(total)').text, /Nobody has made a box called total/); assert.match(err("let a = 'hi\nprint(a)").text, /no closing/); assert.match(err('let a = 1\nwhile (a > 0) {\n  a = a + 1\n}').text, /never ends/); assert.match(err('const a = 1\na = 2').text, /const/); assert.equal(err('let a = 1\nif (a > 0) {\n  print(a)').text, 'A { is never closed with a }'); assert.equal(err('let a = 1\nprint(b)').line, 2);
});
