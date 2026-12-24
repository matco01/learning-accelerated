// Settings: how the app looks and sounds, putting it on the phone, and moving progress between devices.
import { h, fill, btn } from '../ui.js';
import { icon } from '../icons.js';
import { state, replaceState, mergeState, push, isState, today } from '../store.js';
import { lessons } from '../content/index.js';
import { poolOf } from '../content/bank.js';
import { upgrade } from '../core/state.js';
import { total, scaled } from '../core/rating.js';
import { soundsOn, setSounds, canBuzz, buzzOn, setBuzz, sfx } from '../fx.js';
import { voiceOn, setVoice } from '../film.js';
import { themeNow, setTheme } from '../theme.js';
import { HOSTED, VERSION, PHONE_URL, canInstall, install, installed, hasUpdate, update, onChange } from '../install.js';
const again = () => window.dispatchEvent(new HashChangeEvent('hashchange'));
const device = () => HOSTED ? 'device' : 'PC';
function toggle(name, about, on, set) { const b = h('button', { type: 'button', class: 'switch', role: 'switch', 'aria-checked': String(on()), onclick: () => { set(!on()); b.setAttribute('aria-checked', String(on())); } }, h('span', {}, h('b', {}, name), about), h('i', { 'aria-hidden': 'true' })); return b; }

// What a save holds, in a few words, so that nobody picks the wrong one.
const describe = s => { const n = Object.values(s.lessons).filter(r => r.doneAt).length, last = Math.max(0, ...Object.keys(s.log || {}).map(Number)); return `${n} ${n === 1 ? 'lesson' : 'lessons'} learned, ${s.rating.n.toLocaleString('en')} ${s.rating.n === 1 ? 'answer' : 'answers'}, rating ${scaled(total(s.rating, today())).toLocaleString('en')}${last ? `, last used ${new Date(last * 864e5).toLocaleDateString('en', { day: 'numeric', month: 'short', timeZone: 'UTC' })}` : ''}`; };

function transfer() {
  const msg = h('div', { class: 'transfer', role: 'status' }), name = 'learn-accelerated-progress.txt', make = () => new File([JSON.stringify(state)], name, { type: 'text/plain' });
  const finish = async text => { const stored = await push(); again(); if (stored) setTimeout(() => { const box = document.querySelector('.transfer'); if (box) box.textContent = text; }, 60); };
  const open = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return; let x;
    try { x = JSON.parse(await f.text()); if (!isState(x)) throw 0; x = upgrade(x, lessons, poolOf); } catch { msg.textContent = 'That file is not saved progress from this app.'; return; }
    fill(msg, h('dl', {}, h('dt', {}, 'In the file'), h('dd', {}, describe(x)), h('dt', {}, `On this ${device()}`), h('dd', {}, describe(state))), h('div', { class: 'surerow' }, btn('Put both together', () => { mergeState(x); sfx('good'); finish('Done. Both are now together here.'); }, 'primary'), btn('Replace my progress', () => { replaceState(x); finish('Done. You now have the progress from the file.'); }, 'quiet')), h('p', { class: 'soft' }, `Putting both together keeps everything you learned on either of them. Replacing throws away what is on this ${device()}.`));
  };
  const file = h('input', { type: 'file', accept: '.txt,.json,text/plain,application/json', class: 'sr', 'aria-label': 'Progress file', onchange: open });
  const download = () => { const a = h('a', { href: URL.createObjectURL(make()), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  const canShare = matchMedia('(pointer: coarse)').matches && !!navigator.canShare?.({ files: [make()] });
  return h('section', {}, h('h2', {}, 'Your progress on several devices'), h('p', { class: 'soft' }, `Your progress is stored only on this ${device()}, and no account is needed. To bring it to another one: send the file there, for example by mail to yourself, and open it in the app.`),
    h('div', { class: 'surerow' }, canShare ? btn([icon('share'), 'Send my progress'], () => navigator.share({ files: [make()], title: 'My progress in Learn Accelerated' }).catch(() => {}), '') : null, btn('Save progress to a file', download, canShare ? 'quiet' : ''), btn('Open a progress file', () => file.click(), canShare ? 'quiet' : ''), file), msg);
}
function phone() {
  const box = h('section', { class: 'getapp' }), draw = () => {
    if (!HOSTED) return fill(box, h('span', { class: 'badge' }, icon('phone')), h('div', {}, h('h2', {}, 'On your phone'), h('p', {}, 'Open this address in Chrome on your phone and choose "Install app" in its menu. After that it has its own icon and works without internet.'), h('p', {}, h('a', { href: PHONE_URL, target: '_blank', rel: 'noopener noreferrer' }, PHONE_URL.replace(/^https:\/\/|\/$/g, '')))));
    box.hidden = installed() && !hasUpdate();
    return hasUpdate() ? fill(box, h('span', { class: 'badge' }, icon('replay')), h('div', {}, h('h2', {}, 'A new version is ready'), h('p', {}, 'Your progress stays.'), btn('Update now', update, 'primary')))
      : fill(box, h('span', { class: 'badge' }, icon('phone')), h('div', {}, h('h2', {}, 'Install the app'), h('p', {}, 'It gets its own icon, fills the whole screen and works without internet.'), canInstall() ? btn('Install', install, 'primary') : h('p', { class: 'soft' }, 'Open the menu of your browser and choose "Install app" or "Add to home screen".')));
  }; draw(); return [box, onChange(draw)];
}
export function settings(onLeave) {
  const [box, stop] = phone(), looks = h('div', { class: 'choices', role: 'group', 'aria-label': 'Colours' }); onLeave(stop);
  const drawLooks = () => fill(looks, [['', 'Like the device'], ['light', 'Light'], ['dark', 'Dark']].map(([v, t]) => h('button', { type: 'button', class: 'choice', 'aria-pressed': String(themeNow() === v), onclick: () => { setTheme(v); drawLooks(); } }, t))); drawLooks();
  return h('div', { class: 'page settings' }, h('h1', {}, 'Settings'), box,
    h('section', {}, h('h2', {}, 'Colours'), looks),
    h('section', {}, h('h2', {}, 'Sound and touch'), h('div', { class: 'switches' }, toggle('Sound effects', 'Short tones for right and wrong', soundsOn, v => { setSounds(v); sfx('tap'); }), toggle('Narrator', 'A voice reads the films aloud', voiceOn, setVoice), canBuzz() ? toggle('Vibration', 'A short buzz with every answer', buzzOn, setBuzz) : null)),
    transfer(),
    h('p', { class: 'soft version' }, `Learn Accelerated${VERSION ? `, version ${VERSION}` : ''}. Photos are used under free licences and name their authors. The fonts Instrument Sans, Barlow and Kalam are used under the SIL Open Font License.`));
}
