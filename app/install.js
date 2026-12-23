// The published app as an app on the phone: installing it, working without internet, and getting new versions.
import { HOSTED, VERSION } from './storage.js';
export const PHONE_URL = 'https://matco01.github.io/learning-accelerated/';
const listeners = new Set(); let offer = null, waiting = null;
export const onChange = f => { listeners.add(f); return () => listeners.delete(f); };
const tell = () => listeners.forEach(f => f());
export const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const canInstall = () => !!offer;
export const hasUpdate = () => !!waiting;
export async function install() { if (!offer) return; offer.prompt(); await offer.userChoice; offer = null; tell(); }
export function update() { if (waiting) waiting.postMessage('now'); else location.reload(); }
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; tell(); });
window.addEventListener('appinstalled', () => { offer = null; tell(); });

export async function start() {
  if (!HOSTED || !('serviceWorker' in navigator)) return;
  const first = !navigator.serviceWorker.controller; let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (first || reloaded) return; reloaded = true; location.reload(); });
  try {
    const reg = await navigator.serviceWorker.register('sw.js'), ready = w => { waiting = w; tell(); };
    if (reg.waiting && navigator.serviceWorker.controller) ready(reg.waiting);
    reg.addEventListener('updatefound', () => { const w = reg.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) ready(w); }); });
    // The app itself is stored at once. The photos follow when it has started, unless the phone is set to save data. Then each one is stored when it is first seen.
    navigator.serviceWorker.ready.then(r => { if (!navigator.connection?.saveData) setTimeout(() => r.active?.postMessage('photos'), 3000); });
    // An app on a phone can stay open for days, so it looks for a new version whenever it comes back to the front.
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  } catch (e) { console.warn('The app will not work without internet:', e.message); }
}
export { HOSTED, VERSION };
