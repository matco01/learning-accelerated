// Was somebody in another window while a question was open? Then a right answer says little about what they know, so store.js does not count it.
// A short glance elsewhere is fine. Nobody is blamed for anything: it may have been the doorbell.
const LONG = 4000; let gone = null, away = false;
const leave = () => { gone ??= performance.now(); }, back = () => { if (gone !== null && performance.now() - gone >= LONG) away = true; gone = null; };
document.addEventListener('visibilitychange', () => document.hidden ? leave() : back()); window.addEventListener('blur', () => { if (!document.activeElement || document.activeElement.tagName !== 'IFRAME') leave(); }); window.addEventListener('focus', back);
export const newQuestion = () => { away = false; if (gone !== null) gone = performance.now(); };
export const wasAway = () => away || (gone !== null && performance.now() - gone >= LONG);
