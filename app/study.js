// The Study step: watch a film, then take the text in small pieces with a task for each.
import { h, fill, rich, inline } from './ui.js';
import { save } from './store.js';
import { film } from './film.js';
import checks from './content/checks.js';
import { photos, videos } from './content/media.js';
import hw from './content/films-hardware.js';
import sw from './content/films-software.js';
import ai from './content/films-ai.js';
export const films = { ...hw, ...sw, ...ai };
const shuffle = a => { const b = a.map((v, i) => [Math.random(), v, i]).sort((x, y) => x[0] - y[0]).map(x => x[1]); return b.length > 1 && b.every((v, i) => v === a[i]) ? [...b.slice(1), b[0]] : b; };
const btn = (t, f, c = '') => h('button', { type: 'button', class: 'btn ' + c, onclick: f }, t);
const verdict = (good, y) => h('p', { class: good ? 'yes' : 'notyet', role: 'status' }, h('strong', {}, good ? 'Right. ' : 'Not quite. '), inline(y));

// Each task calls done(firstTryRight) once it is finished.
const tasks = {
  pick(root, c, done) {
    const box = h('div', { class: 'choices column' }), out = h('div');
    c.o.forEach((o, i) => box.append(h('button', { type: 'button', class: 'choice', onclick: e => { [...box.children].forEach((b, k) => { b.disabled = true; if (k === c.a) b.classList.add('good'); }); if (i !== c.a) e.currentTarget.classList.add('wrong'); fill(out, verdict(i === c.a, c.y)); done(i === c.a); } }, o)));
    root.append(box, out);
  },
  num(root, c, done) {
    const log = c.log, pos = v => log ? Math.log(v / c.min) / Math.log(c.max / c.min) : (v - c.min) / (c.max - c.min), val = p => { const v = log ? c.min * (c.max / c.min) ** p : c.min + p * (c.max - c.min); return log ? Number(v.toPrecision(2)) : Math.round(v); };
    const fmt = v => `${v.toLocaleString('en')} ${c.unit}`.trim(); let p = 0.5; const now = h('output', { class: 'big' }, fmt(val(p))), mark = h('i', { class: 'truth-mark', hidden: true }, h('b', {}, fmt(c.a))), input = h('input', { type: 'range', min: 0, max: 1000, value: 500, 'aria-label': 'Your guess', oninput: e => { p = e.target.value / 1000; now.textContent = fmt(val(p)); } }), out = h('div');
    const go = btn('This is my guess', () => { input.disabled = true; go.remove(); mark.hidden = false; mark.style.left = pos(c.a) * 100 + '%'; const v = val(p), near = log ? Math.max(v / c.a, c.a / v) <= 3 : Math.abs(v - c.a) <= (c.max - c.min) * 0.07; fill(out, h('p', { class: near ? 'yes' : 'notyet', role: 'status' }, h('strong', {}, near ? 'Close. ' : log && Math.max(v / c.a, c.a / v) > 50 ? 'Far off, and that is why you will remember it. ' : 'Not quite. '), inline(c.y))); done(near); }, 'primary');
    root.append(h('div', { class: 'guessnum' }, now, h('div', { class: 'track' }, input, mark)), go, out);
  },
  order(root, c, done) {
    let picked = [], miss = false; const pool = shuffle(c.items), list = h('ol', { class: 'ordered' }), rest = h('div', { class: 'choices' }), out = h('div');
    const draw = () => { fill(list, picked.map(x => h('li', {}, x))); fill(rest, pool.filter(x => !picked.includes(x)).map(x => h('button', { type: 'button', class: 'choice', onclick: e => { if (x === c.items[picked.length]) { picked.push(x); fill(out); draw(); if (picked.length === c.items.length) { fill(out, verdict(true, c.y)); done(!miss); } else rest.querySelector('button').focus({ preventScroll: true }); } else { miss = true; const b = e.currentTarget; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); fill(out, h('p', { class: 'notyet', role: 'status' }, picked.length ? 'Something else comes before that.' : 'That is not the first one.')); } } }, x))); };
    root.append(h('p', { class: 'label' }, 'Click them in the right order.'), list, rest, out); draw();
  },
  match(root, c, done) {
    let from = null, miss = false; const ok = new Set(), right = shuffle(c.pairs.map(p => p[1])), box = h('div', { class: 'match' }), out = h('div');
    const draw = () => fill(box, h('div', {}, c.pairs.map(([l], i) => h('button', { type: 'button', class: 'choice ' + (ok.has(i) ? 'good n' + i : ''), disabled: ok.has(i), 'aria-pressed': String(from === i), onclick: () => { from = i; draw(); } }, l))), h('div', {}, right.map(r => { const i = c.pairs.findIndex(p => p[1] === r); return h('button', { type: 'button', class: 'choice ' + (ok.has(i) ? 'good n' + i : ''), disabled: ok.has(i), onclick: e => { if (from === null) { fill(out, h('p', { class: 'said', role: 'status' }, 'First choose something on the left.')); return; } if (from === i) { ok.add(i); from = null; fill(out); draw(); if (ok.size === c.pairs.length) { fill(out, verdict(true, c.y)); done(!miss); } } else { miss = true; const b = e.currentTarget; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); fill(out, h('p', { class: 'notyet', role: 'status' }, 'Those two do not belong together.')); } } }, r); })));
    root.append(h('p', { class: 'label' }, 'Choose one on the left, then its partner on the right.'), box, out); draw();
  },
  sort(root, c, done) {
    const items = shuffle(c.items); let n = 0, miss = 0; const piles = [[], []], box = h('div'), out = h('div');
    const draw = () => fill(box, n < items.length ? h('p', { class: 'sortcard' }, items[n][0]) : null, h('div', { class: 'bins' }, c.bins.map((b, i) => h('div', {}, h('button', { type: 'button', class: 'btn', disabled: n >= items.length, onclick: () => { const good = items[n][1] === i; if (!good) miss++; piles[items[n][1]].push([items[n][0], good]); fill(out, h('p', { class: good ? 'yes' : 'notyet', role: 'status' }, good ? 'Right.' : `No, "${items[n][0]}" belongs to "${c.bins[items[n][1]]}".`)); n++; draw(); if (n === items.length) { fill(out, h('p', { class: miss ? 'notyet' : 'yes', role: 'status' }, h('strong', {}, `${items.length - miss} of ${items.length} right. `), inline(c.y))); done(!miss); } else box.querySelectorAll('.bins .btn')[i].focus({ preventScroll: true }); } }, b), h('ul', {}, piles[i].map(([t, g]) => h('li', { class: g ? '' : 'moved' }, t)))))));
    root.append(box, out); draw();
  },
};
export function task(c, done) { const root = h('div', { class: 'task' }, h('p', { class: 'taskq' }, inline(c.q))); tasks[c.type](root, c, done); return root; }

const picture = p => h('figure', { class: 'photo' }, h('img', { src: '/media/' + p.file, alt: p.alt, loading: 'lazy' }), h('figcaption', {}, h('p', {}, p.text), h('details', {}, h('summary', {}, p.look[0]), h('p', {}, p.look[1])), h('a', { href: p.page, target: '_blank', rel: 'noopener noreferrer' }, `Photo: ${p.by}, ${p.lic}`)));
function outside(v) {
  const box = h('div', { class: 'outside' }); const b = h('button', { type: 'button', class: 'answer', onclick: () => fill(box, h('iframe', { src: `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1`, title: v.title, allow: 'autoplay; encrypted-media; fullscreen', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin' }), h('p', { class: 'said' }, 'If it does not play here, ', h('a', { href: `https://www.youtube.com/watch?v=${v.id}`, target: '_blank', rel: 'noopener noreferrer' }, 'open it on YouTube'), '.')) }, h('b', {}, 'Play: ' + v.title), h('span', {}, `${v.by}, on YouTube. Needs the internet.`)); box.append(b); return box;
}

export function studyView(l, r, onLeave, onFinish) {
  const st = (r.st ||= { film: false, n: r.studied ? l.study.length : 0, miss: [], again: !!r.studied }), root = h('div', { class: 'study' }), top = h('section'), parts = h('div'), tail = h('div'), list = checks[l.id], place = h('div');
  const see = el => requestAnimationFrame(() => el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }));
  const pics = i => (photos[l.id] || []).filter(p => p.at === i).map(picture);
  const progress = () => { bar.firstChild.style.width = Math.round((st.n + (st.again ? 1 : 0)) / (l.study.length + 1) * 100) + '%'; count.textContent = st.again ? 'All done' : st.n < l.study.length ? `Part ${st.n + 1} of ${l.study.length}` : 'Second round'; };
  const bar = h('div', { class: 'studybar' }, h('i')), count = h('span', { class: 'said' });
  onLeave(film(place, films[l.id], { onend: () => { if (!st.film) { st.film = true; save(); if (!parts.children.length) { step(); see(parts); } } } }));
  top.append(place); if (!st.film && !st.n) tail.append(h('div', { class: 'actions' }, btn('Skip the film', () => { fill(tail); step(); see(parts); }, 'quiet')));
  const finished = x => [h('h3', {}, x.h), rich(x.t)];
  function step() {
    fill(tail); progress(); if (st.n >= l.study.length) return round2();
    const i = st.n, x = l.study[i], c = list[i], first = c.type === 'pick' || c.type === 'num', text = h('div'), after = h('div', { class: 'actions' }), sec = h('section', { class: 'part' }, h('h3', {}, x.h));
    const passed = good => { if (!good && !st.miss.includes(i)) st.miss.push(i); st.n = i + 1; save(); if (first) fill(text, rich(x.t), pics(i)); fill(after, btn(i < l.study.length - 1 ? 'Next part' : st.miss.length ? 'Second round' : 'Finish', () => { after.remove(); step(); see(parts.lastChild); }, 'primary')); progress(); };
    const t = task(c, passed); if (first) sec.append(h('p', { class: 'label' }, 'Guess first'), t, text, after); else { fill(text, rich(x.t), pics(i)); sec.append(text, h('p', { class: 'label' }, 'Your turn'), t, after); } parts.append(sec);
  }
  function round2() {
    if (st.miss.length && !st.again) { const i = st.miss[0], after = h('div', { class: 'actions' }), sec = h('section', { class: 'part' }, h('h3', {}, `Second round: ${st.miss.length} to go`), h('p', {}, 'You missed this one before. Do you remember it now?'), task(list[i], good => { st.miss.shift(); if (!good) st.miss.push(i); save(); fill(after, btn(st.miss.length ? 'Next' : 'Finish', () => { after.remove(); step(); see(parts.lastChild); }, 'primary')); })); sec.append(after); parts.append(sec); return; }
    st.again = true; r.studied = true; save(); progress(); onFinish();
    fill(tail, videos[l.id] ? h('section', { class: 'part' }, h('h3', {}, 'Hear it from someone else'), h('p', {}, 'A second explanation from a different angle helps it to stick.'), outside(videos[l.id])) : null, h('section', { class: 'trap' }, h('h3', {}, 'A common mistake'), h('p', {}, h('s', {}, l.trap.wrong)), h('p', {}, inline(l.trap.right))), l.more?.length ? h('section', {}, h('h3', {}, 'Go deeper'), h('ul', {}, l.more.map(m => h('li', {}, m.u ? h('a', { href: m.u, target: '_blank', rel: 'noopener noreferrer' }, m.t) : m.t)))) : null,
      h('div', { class: 'actions' }, h('a', { class: 'btn primary', href: `#/lesson/${l.id}/4` }, 'Next: build'), btn('Do the tasks again', () => { st.n = 0; st.miss = []; st.again = false; save(); fill(parts); step(); see(parts); }, 'quiet')));
  }
  for (let i = 0; i < st.n; i++) parts.append(h('section', { class: 'part' }, finished(l.study[i]), pics(i)));
  root.append(top, h('div', { class: 'studyhead' }, bar, count), parts, tail); progress(); if (st.film || st.n) step(); return root;
}
