// Code missions. check() receives the learner's function and returns a list of results.
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const near = (a, b) => typeof a === 'number' && Math.abs(a - b) < 1e-6;
const t = (name, ok, got, want) => ({ name, ok, got: got === undefined ? 'undefined' : JSON.stringify(got), want: want === undefined ? '' : JSON.stringify(want) });

export const missions = {
  // The first ones: a line or two, for somebody who has just learned what it means.
  total: {
    fn: 'total',
    starter: `// The app puts values into price, amount and delivery.
// The lines with "function" and "return" are only the wrapping.
function total(price, amount, delivery) {
  let sum = 0;

  // your line here: put the cost of the whole purchase into sum

  return sum;
}`,
    hints: ['The line begins with sum = and the calculation stands on the right.', 'price times amount is written price * amount. The delivery is added once.', 'sum = price * amount + delivery;'],
    solution: 'function total(price,amount,delivery){let sum=0;sum=price*amount+delivery;return sum;}',
    check(f) { return [['3 shirts at 20, delivery 5', [20, 3, 5], 65], ['1 book at 12, no delivery', [12, 1, 0], 12], ['10 pens at 2, delivery 4', [2, 10, 4], 24]].map(([n, a, w]) => { const g = f(...a); return t(n, near(g, w), g, w); }); },
  },
  ticket: {
    fn: 'ticket',
    starter: `// The app puts values into age and price.
// Under 6 years: free (0).
// Under 18 years: half the price.
// Everybody else: the full price.
function ticket(age, price) {
  let cost = price;

  // your lines here

  return cost;
}`,
    hints: ['You need two questions: if (...) { } else if (...) { }. The full price already lies in cost.', 'The first question is age < 6. In its block, put 0 into cost.', 'if (age < 6) { cost = 0; } else if (age < 18) { cost = price / 2; }'],
    solution: 'function ticket(age,price){let cost=price;if(age<6){cost=0;}else if(age<18){cost=price/2;}return cost;}',
    check(f) { return [['a child of 3', [3, 10], 0], ['exactly 6 years: half', [6, 10], 5], ['17 years: half', [17, 10], 5], ['exactly 18 years: full', [18, 10], 10], ['40 years, another price', [40, 24], 24]].map(([n, a, w]) => { const g = f(...a); return t(n, near(g, w), g, w); }); },
  },
  weeks: {
    fn: 'weeks',
    starter: `// How many weeks until there is enough money for the goal?
// Every week, perWeek is saved.
// Every fourth week, a bonus comes on top.
function weeks(goal, perWeek, bonus) {
  let money = 0;
  let week = 0;

  while (money < goal && week < 10000) {
    week = week + 1;

    // your lines here: what happens to money in this week?

  }
  return week;
}`,
    hints: ['First the part of every week: put money + perWeek back into money.', 'The fourth, eighth and twelfth week can be divided by 4 with nothing left over: week % 4 === 0. The sign % gives what is left over.', 'money = money + perWeek; and then if (week % 4 === 0) { money = money + bonus; }'],
    solution: 'function weeks(goal,perWeek,bonus){let money=0;let week=0;while(money<goal&&week<10000){week=week+1;money=money+perWeek;if(week%4===0){money=money+bonus;}}return week;}',
    check(f) { return [['60 with 20 a week', [60, 20, 0], 3], ['90 with 20 a week: no half weeks', [90, 20, 0], 5], ['100 with 20 a week and a bonus of 20', [100, 20, 20], 4], ['300 with 25 a week and a bonus of 50', [300, 25, 50], 8], ['nothing to save for', [0, 20, 5], 0]].map(([n, a, w]) => { const g = f(...a); return t(n, g === w, g, w); }); },
  },
  shipping: {
    fn: 'shipping',
    starter: `// Write a whole function called shipping.
// It gets two values: weight (in kilograms) and express (true or false).
// A parcel costs 4, plus 2 for each kilogram.
// With express, it costs twice as much in all.
// Give the cost back with return.

`,
    hints: ['The first line is function shipping(weight, express) { and the last one is }', 'Inside, first calculate: let cost = 4 + 2 * weight;', 'if (express) { cost = cost * 2; } and then return cost;'],
    solution: 'function shipping(weight,express){let cost=4+2*weight;if(express){cost=cost*2;}return cost;}',
    check(f) { return [['3 kilograms', [3, false], 10], ['3 kilograms, express', [3, true], 20], ['a letter that weighs nothing', [0, false], 4], ['half a kilogram, express', [0.5, true], 10]].map(([n, a, w]) => { const g = f(...a); return t(n, near(g, w), g, w); }); },
  },
  longest: {
    fn: 'longest',
    starter: `// words is a list of words, such as ['tree', 'elephant', 'sun'].
// Give back the longest word. Every word has a length too: word.length
// If two are equally long, the first one counts.
function longest(words) {
  let best = words[0];

  // your loop here

  return best;
}`,
    hints: ['Go through the list: for (const word of words) { }', 'Inside, ask whether this word is longer than the best so far: word.length > best.length', 'for (const word of words) { if (word.length > best.length) { best = word; } }'],
    solution: 'function longest(words){let best=words[0];for(const word of words){if(word.length>best.length){best=word;}}return best;}',
    check(f) { return [['tree, elephant, sun', ['tree', 'elephant', 'sun'], 'elephant'], ['the longest at the end', ['a', 'bb', 'ccc'], 'ccc'], ['two of the same length: the first', ['red', 'dog', 'at'], 'red'], ['a single word', ['alone'], 'alone']].map(([n, a, w]) => { const g = f(a); return t(n, g === w, g, w); }); },
  },
  reverse: {
    fn: 'reversed',
    starter: `// Return a new list with the items in reverse order.
// The original list must stay exactly as it was.
function reversed(list) {
  const result = [];

  // your code here

  return result;
}`,
    hints: ['You need to visit every item, starting from the last one. The last item is at position list.length - 1.', 'A loop that counts down looks like this: for (let i = list.length - 1; i >= 0; i--) { ... }', 'Inside the loop, add the current item to the new list: result.push(list[i]);'],
    solution: 'function reversed(list){const result=[];for(let i=list.length-1;i>=0;i--){result.push(list[i]);}return result;}',
    check(f) {
      const list = [1, 2, 3], r = f(list), one = ['a'];
      return [t('reverses [1, 2, 3]', same(r, [3, 2, 1]), r, [3, 2, 1]), t('the original list is unchanged', same(list, [1, 2, 3]), list, [1, 2, 3]), t('returns a new list, not the same one', f(one) !== one, f(one) !== one, true), t('works on an empty list', same(f([]), []), f([]), [])];
    },
  },
  search: {
    fn: 'findPosition',
    starter: `// The numbers are sorted from small to large.
// read(i) returns the number at position i. Each read costs time.
// Return the position of target, or -1 if it is not there.
function findPosition(read, length, target) {
  let low = 0;
  let high = length - 1;

  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    const value = read(middle);

    // your code here: found it? too small? too big?

    return -1; // remove this line when your code is ready
  }
  return -1;
}`,
    hints: ['There are three cases: value === target, value < target and value > target.', 'If value is too small, the target must be to the right, so everything up to middle can be ignored: low = middle + 1;', 'If value is too big, move the other end: high = middle - 1; If it matches, return middle;'],
    solution: 'function findPosition(read,length,target){let low=0,high=length-1;while(low<=high){const m=Math.floor((low+high)/2);const v=read(m);if(v===target)return m;if(v<target)low=m+1;else high=m-1;}return -1;}',
    check(f) {
      const go = (n, target) => { let reads = 0; const pos = f(i => { if (++reads > 5000) throw new Error('More than 5,000 reads. The search is not halving, or the loop never ends.'); return i * 3; }, n, target); return { pos, reads }; };
      const a = go(10, 12), b = go(1000000, 2222220), c = go(1000000, 5), d = go(1000000, 0), e = go(0, 3), z = go(1000000, 2999997);
      return [t('finds 12 in a short list', a.pos === 4, a.pos, 4), t('finds a number among 1,000,000', b.pos === 740740, b.pos, 740740), t('finds the first and last numbers', d.pos === 0 && z.pos === 999999, [d.pos, z.pos], [0, 999999]), t('returns -1 when it is missing', c.pos === -1, c.pos, -1), t('works on an empty list', e.pos === -1, e.pos, -1), t('needs at most 20 reads for 1,000,000 numbers', b.pos === 740740 && Math.max(b.reads, c.reads, z.reads) <= 20, Math.max(b.reads, c.reads, z.reads), 20)];
    },
  },
  scheduler: {
    fn: 'schedule',
    starter: `// jobs looks like [{ name: 'music', time: 3 }, { name: 'game', time: 5 }]
// Each turn, the first job in the queue runs for at most "slice" units.
// If it still has work left, it goes to the back of the queue.
// Return the names in the order they ran, one name per turn.
function schedule(jobs, slice) {
  const queue = jobs.map(job => ({ name: job.name, left: job.time }));
  const ran = [];

  while (queue.length > 0) {
    const job = queue.shift(); // take the first job out of the queue

    // your code here
  }
  return ran;
}`,
    hints: ['Every turn does three things: write down who ran, use up some time, and decide whether the job goes back.', 'Write it down with ran.push(job.name); and use up time with job.left = job.left - slice;', 'If job.left is still more than 0, put it at the back: queue.push(job);'],
    solution: 'function schedule(jobs,slice){const q=jobs.map(j=>({name:j.name,left:j.time}));const ran=[];while(q.length>0){const j=q.shift();ran.push(j.name);j.left-=slice;if(j.left>0)q.push(j);}return ran;}',
    check(f) {
      const j = [{ name: 'A', time: 3 }, { name: 'B', time: 5 }, { name: 'C', time: 1 }], copy = structuredClone(j);
      const r = f(j, 2), one = f([{ name: 'X', time: 4 }], 2), big = f(j, 100);
      return [t('three jobs with a slice of 2', same(r, ['A', 'B', 'C', 'A', 'B', 'B']), r, ['A', 'B', 'C', 'A', 'B', 'B']), t('a job that ends exactly on time does not run again', same(one, ['X', 'X']), one, ['X', 'X']), t('a huge slice runs each job once', same(big, ['A', 'B', 'C']), big, ['A', 'B', 'C']), t('the jobs list is unchanged', same(j, copy), same(j, copy), true)];
    },
  },
  packets: {
    fn: 'reassemble',
    starter: `// Packets arrive out of order, and some arrive twice.
// Each one looks like { seq: 0, total: 3, data: 'Hel' }
// Return { message, missing }.
//   All there:   { message: 'Hello', missing: [] }
//   Some lost:   { message: null, missing: [1] }
function reassemble(packets) {
  const total = packets[0].total;
  const parts = []; // parts[seq] will hold the data

  // 1. put every packet's data in its place

  const missing = [];
  // 2. check each number from 0 to total - 1

  // 3. return the right answer
}`,
    hints: ['Put each packet in place with a loop: for (const p of packets) { parts[p.seq] = p.data; } Duplicates simply overwrite the same place.', 'Find the gaps: for (let i = 0; i < total; i++) { if (parts[i] === undefined) missing.push(i); }', 'If missing.length > 0, return { message: null, missing }. Otherwise join the parts: parts.join(\'\')'],
    solution: "function reassemble(packets){const total=packets[0].total;const parts=[];for(const p of packets)parts[p.seq]=p.data;const missing=[];for(let i=0;i<total;i++)if(parts[i]===undefined)missing.push(i);if(missing.length>0)return{message:null,missing};return{message:parts.join(''),missing};}",
    check(f) {
      const p = (seq, data, total = 3) => ({ seq, total, data });
      const cases = [['out of order', [p(2, 'o'), p(0, 'He'), p(1, 'll')], { message: 'Hello', missing: [] }], ['a duplicate', [p(0, 'a'), p(1, 'b'), p(1, 'b'), p(2, 'c')], { message: 'abc', missing: [] }], ['a lost packet in the middle', [p(0, 'a'), p(2, 'c')], { message: null, missing: [1] }], ['a lost packet at the end', [p(1, 'b'), p(0, 'a')], { message: null, missing: [2] }]];
      return cases.map(([n, i, w]) => { const g = f(i); return t(n, !!g && g.message === w.message && same(g.missing, w.missing), g, w); });
    },
  },
  index: {
    fn: 'buildIndex',
    starter: `// rows looks like [{ id: 1, city: 'Brno' }, { id: 2, city: 'Praha' }]
// Build a Map from each value of "column" to the list of matching rows.
// Example: buildIndex(rows, 'city').get('Brno') gives [{ id: 1, city: 'Brno' }]
function buildIndex(rows, column) {
  const index = new Map();

  for (const row of rows) {
    const value = row[column];

    // your code here
  }
  return index;
}`,
    hints: ['The first time you see a value, the Map has no list for it yet. Check with index.has(value).', 'If it is missing, create an empty list: index.set(value, []);', 'Then add the row to that list: index.get(value).push(row);'],
    solution: 'function buildIndex(rows,column){const index=new Map();for(const row of rows){const v=row[column];if(!index.has(v))index.set(v,[]);index.get(v).push(row);}return index;}',
    check(f) {
      const rows = [{ id: 1, city: 'Brno' }, { id: 2, city: 'Praha' }, { id: 3, city: 'Brno' }], ix = f(rows, 'city'), get = (m, k) => m && m.get ? m.get(k) : undefined;
      const big = f(Array.from({ length: 50000 }, (_, i) => ({ id: i, group: i % 1000 })), 'group'), g = get(big, 7);
      return [t('finds both rows for Brno', same(get(ix, 'Brno'), [rows[0], rows[2]]), get(ix, 'Brno'), [rows[0], rows[2]]), t('finds the row for Praha', same(get(ix, 'Praha'), [rows[1]]), get(ix, 'Praha'), [rows[1]]), t('works for another column', same(get(f(rows, 'id'), 3), [rows[2]]), get(f(rows, 'id'), 3), [rows[2]]), t('handles 50,000 rows', !!g && g.length === 50, g && g.length, 50)];
    },
  },
  modpow: {
    fn: 'powerMod',
    starter: `// Return the remainder of (base to the power of exp) divided by mod.
// Example: 3 to the power 4 is 81, and 81 divided by 7 leaves 4.
// exp can be a billion, so multiplying one step at a time is too slow.
function powerMod(base, exp, mod) {
  let result = 1;
  base = base % mod;

  while (exp > 0) {
    // If exp is odd, use one copy of base now.

    // Square the base and halve exp (round down).
    exp = 0; // replace this line
  }
  return result;
}`,
    hints: ['3 to the power 8 needs only three squarings: 3², then that squared, then that squared.', 'If exp % 2 === 1, do: result = (result * base) % mod;', 'Then every time: base = (base * base) % mod; and exp = Math.floor(exp / 2);'],
    solution: 'function powerMod(base,exp,mod){let r=1;base%=mod;while(exp>0){if(exp%2===1)r=(r*base)%mod;base=(base*base)%mod;exp=Math.floor(exp/2);}return r;}',
    check(f) {
      const slow = (b, e, m) => { let r = 1n; b = BigInt(b) % BigInt(m); while (e > 0) { if (e % 2) r = r * b % BigInt(m); b = b * b % BigInt(m); e = Math.floor(e / 2); } return Number(r); };
      const A = f(5, 123457, 1000003), B = f(5, 765432, 1000003), s1 = f(B, 123457, 1000003), s2 = f(A, 765432, 1000003);
      return [t('3 to the power 4, mod 7', f(3, 4, 7) === 4, f(3, 4, 7), 4), t('2 to the power 10, mod 1000', f(2, 10, 1000) === 24, f(2, 10, 1000), 24), t('an exponent of a billion', f(7, 1000000000, 1000003) === slow(7, 1000000000, 1000003), f(7, 1000000000, 1000003), slow(7, 1000000000, 1000003)), t('two strangers get the same secret', s1 === s2 && s1 === slow(5, 123457 * 765432, 1000003), [s1, s2], [slow(5, 123457 * 765432, 1000003), slow(5, 123457 * 765432, 1000003)])];
    },
  },
  trainstep: {
    fn: 'trainStep',
    starter: `// The model is: guess = w * x + b
// data looks like [[x, target], [x, target], ...]
// Do ONE step of gradient descent and return the improved { w, b }.
function trainStep(w, b, data, rate) {
  let slopeW = 0;
  let slopeB = 0;

  for (const [x, target] of data) {
    const error = (w * x + b) - target;
    // The loss is error * error, averaged over the data.
    // Its slope for w is 2 * error * x, and for b it is 2 * error.
    // your code here: add both to the totals

  }
  slopeW = slopeW / data.length;
  slopeB = slopeB / data.length;

  // your code here: move w and b AGAINST the slope

  return { w, b };
}`,
    hints: ['Inside the loop: slopeW = slopeW + 2 * error * x; and the same idea for slopeB, without x.', 'The slope points uphill, towards more error. You want to go downhill, so subtract.', 'w = w - rate * slopeW; and b = b - rate * slopeB;'],
    solution: 'function trainStep(w,b,data,rate){let sw=0,sb=0;for(const [x,target] of data){const error=(w*x+b)-target;sw+=2*error*x;sb+=2*error;}sw/=data.length;sb/=data.length;return{w:w-rate*sw,b:b-rate*sb};}',
    check(f) {
      const one = f(0, 0, [[1, 2]], 0.1) || {}, data = [[0, 1], [1, 3], [2, 5], [3, 7]]; let m = { w: 0, b: 0 };
      for (let i = 0; i < 2000; i++) m = f(m.w, m.b, data, 0.05) || {};
      const show = { w: +(+m.w).toFixed(3), b: +(+m.b).toFixed(3) };
      return [t('one step from zero', near(one.w, 0.4) && near(one.b, 0.4), one, { w: 0.4, b: 0.4 }), t('2,000 steps discover the rule y = 2x + 1', Math.abs(m.w - 2) < 0.01 && Math.abs(m.b - 1) < 0.01, show, { w: 2, b: 1 })];
    },
  },
  similarity: {
    fn: 'similarity',
    starter: `// a and b are lists of numbers with the same length (word vectors).
// Return how closely they point in the same direction:
//   1 = same direction, 0 = unrelated, -1 = opposite
// Formula: (a · b) / (length of a * length of b)
function similarity(a, b) {
  let dot = 0;
  let sumA = 0; // will hold the sum of a[i] * a[i]
  let sumB = 0;

  for (let i = 0; i < a.length; i++) {
    // your code here
  }

  // the length of a is Math.sqrt(sumA)
  return 0; // replace this
}`,
    hints: ['The dot product multiplies matching positions and adds them up: dot = dot + a[i] * b[i];', 'Collect the squares the same way: sumA = sumA + a[i] * a[i]; and again for b.', 'return dot / (Math.sqrt(sumA) * Math.sqrt(sumB));'],
    solution: 'function similarity(a,b){let d=0,x=0,y=0;for(let i=0;i<a.length;i++){d+=a[i]*b[i];x+=a[i]*a[i];y+=b[i]*b[i];}return d/(Math.sqrt(x)*Math.sqrt(y));}',
    check(f) {
      const c = [['same direction, different length', [1, 2], [2, 4], 1], ['unrelated', [1, 0], [0, 5], 0], ['opposite', [1, 1], [-1, -1], -1], ['three numbers', [1, 2, 3], [3, 2, 1], 10 / 14]];
      return c.map(([n, a, b, w]) => { const g = f(a, b); return t(n, near(g, w), g, w); });
    },
  },
  attention: {
    fn: 'attention',
    starter: `// query: a list of numbers, what this word is looking for
// keys: one list per word, what each word offers
// values: one list per word, the information each word passes on
// Return { weights, output }.
function attention(query, keys, values) {
  // 1. score each word: dot product of query and key,
  //    divided by Math.sqrt(query.length)
  const scores = [];

  // 2. softmax: Math.exp of each score, divided by the sum of them all
  const weights = [];

  // 3. blend: add up weights[w] * values[w][i] for every position i
  const output = [];

  return { weights, output };
}`,
    hints: ['For step 1, use a loop inside a loop: for each key, start with sum = 0, add query[i] * key[i], then scores.push(sum / Math.sqrt(query.length));', 'For step 2, first compute total by adding Math.exp(s) for every score. Then weights.push(Math.exp(s) / total) for each score.', 'For step 3: for each position i in values[0], start at 0 and add weights[w] * values[w][i] for every word w. Push the result to output.'],
    solution: 'function attention(query,keys,values){const scores=keys.map(k=>{let s=0;for(let i=0;i<k.length;i++)s+=query[i]*k[i];return s/Math.sqrt(query.length);});let total=0;for(const s of scores)total+=Math.exp(s);const weights=scores.map(s=>Math.exp(s)/total);const output=values[0].map((_,i)=>{let s=0;for(let w=0;w<values.length;w++)s+=weights[w]*values[w][i];return s;});return{weights,output};}',
    check(f) {
      const close = (a, b) => Array.isArray(a) && a.length === b.length && a.every((x, i) => near(x, b[i]));
      const e = f([1, 1], [[2, 0], [0, 2]], [[10, 0], [0, 20]]) || {}, k = f([1, 0], [[Math.log(3) * Math.SQRT2, 0], [0, 0]], [[4], [8]]) || {}, s = f([10, 0, 0, 0], [[10, 0, 0, 0], [0, 0, 0, 0]], [[1], [0]]) || {};
      return [t('two equal matches share the attention', close(e.weights, [0.5, 0.5]), e.weights, [0.5, 0.5]), t('the output blends the values', close(e.output, [5, 10]), e.output, [5, 10]), t('a better match gets more weight', close(k.weights, [0.75, 0.25]) && close(k.output, [5]), k, { weights: [0.75, 0.25], output: [5] }), t('a perfect match takes nearly everything', !!s.weights && s.weights[0] > 0.999, s.weights, [1, 0])];
    },
  },
};
export function runMission(id, code) {
  const m = missions[id]; let f;
  try { f = new Function(`"use strict";${code}\n;return typeof ${m.fn} === 'function' ? ${m.fn} : null;`)(); }
  catch (e) { return { ok: false, error: `The code could not start: ${e.message}` }; }
  if (!f) return { ok: false, error: `I could not find a function called ${m.fn}.` };
  try { const results = m.check(f); return { ok: results.every(r => r.ok), results }; }
  catch (e) { return { ok: false, error: `The code stopped with an error: ${e.message}` }; }
}
