// Where progress is kept. On the PC the small server writes it to a file. In the published app, on the phone, it stays in the browser's own storage.
// Both work the same way: read() gives { rev, state }, and write(rev, state) gives the new number, or null when somebody else saved newer progress.
export const VERSION = document.querySelector('meta[name=app-version]')?.content || '';
export const HOSTED = !!VERSION;
const KEY = 'learn-accelerated/progress', BACKUP = KEY + '/before';

const pc = {
  async read() { const r = await fetch('/api/state'); if (!r.ok) throw new Error('Your saved progress could not be read.'); return r.json(); },
  async write(rev, state) {
    const r = await fetch('/api/state', { method: 'PUT', headers: { 'Content-Type': 'application/json', 'X-Learn': '1' }, body: JSON.stringify({ rev, state }) });
    if (r.status === 409) return null; if (!r.ok) throw new Error('save'); return (await r.json()).rev;
  },
};
const parse = key => { const t = localStorage.getItem(key); return t ? JSON.parse(t) : null; };
let asked = false;
const phone = {
  async read() {
    try { return parse(KEY) || { rev: 0, state: null }; }
    catch { try { const old = parse(BACKUP); if (old) return old; } catch {} throw new Error('Your saved progress could not be read.'); }
  },
  async write(rev, state) {
    const now = localStorage.getItem(KEY); if (now && JSON.parse(now).rev !== rev) return null;
    const next = JSON.stringify({ rev: rev + 1, state });
    // The save before this one is kept, once a day, in case something goes wrong.
    try { const day = new Date().toDateString(); if (now && localStorage.getItem(KEY + '/day') !== day) { localStorage.setItem(BACKUP, now); localStorage.setItem(KEY + '/day', day); } } catch {}
    localStorage.setItem(KEY, next);
    // Asks the phone not to clear the app's storage when space gets low.
    if (!asked) { asked = true; navigator.storage?.persist?.().catch(() => {}); }
    return rev + 1;
  },
};
export const storage = HOSTED ? phone : pc;
