// Runs in the background of the published app and answers for the internet, so that the app starts at once and works offline.
// build.mjs fills in the version and the fingerprint of every file. This file is not used on the PC.
const version = 'VERSION', core = 'CORE', photos = 'PHOTOS';
const mine = 'learn-accelerated/', coreName = `${mine}core/${version}`, photoName = `${mine}photos`, base = new URL('./', self.location).href;
const hex = data => [...new Uint8Array(data)].map(b => b.toString(16).padStart(2, '0')).join('');

// Right after a new version is published, the host may still send some old files. The fingerprint finds that. Then this version is not used, and the phone tries again later.
async function load(file, sum) {
  const r = await fetch(`${base}${file}?v=${sum.slice(0, 12)}`, { cache: 'no-cache' }); if (!r.ok) throw new Error(`${file}: ${r.status}`);
  const data = await r.arrayBuffer(); if (hex(await crypto.subtle.digest('SHA-256', data)) !== sum) throw new Error(`${file} is not the version that belongs here`);
  return new Response(data, { headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream' } });
}
const photoKey = file => `${base}${file}?v=${photos[file].slice(0, 12)}`;

self.addEventListener('install', e => e.waitUntil((async () => {
  // A file that did not change since the last version is taken from there, so an update is small.
  const cache = await caches.open(coreName), before = (await caches.keys()).filter(k => k.startsWith(`${mine}core/`) && k !== coreName);
  const same = async (file, sum) => { for (const k of before) { const r = await (await caches.open(k)).match(base + file); if (r && hex(await crypto.subtle.digest('SHA-256', await r.clone().arrayBuffer())) === sum) return r; } };
  const all = Object.entries(core); await Promise.all(Array.from({ length: 6 }, async () => { for (let x; x = all.pop();) await cache.put(base + x[0], await same(...x) || await load(...x)); }));
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(`${mine}core/`) && k !== coreName) await caches.delete(k);
  const cache = await caches.open(photoName), wanted = new Set(Object.keys(photos).map(photoKey)); for (const r of await cache.keys()) if (!wanted.has(r.url)) await cache.delete(r);
  await self.clients.claim();
})()));

async function photo(file) {
  const cache = await caches.open(photoName), key = photoKey(file), had = await cache.match(key); if (had) return had;
  const r = await load(file, photos[file]); await cache.put(key, r.clone()); return r;
}
// The page says when: "now" to change to this version, "photos" to fetch all photos while nothing else is going on.
self.addEventListener('message', e => {
  if (e.data === 'now') self.skipWaiting();
  if (e.data === 'photos') e.waitUntil((async () => { for (const f of Object.keys(photos)) await photo(f); })().catch(() => {}));
});

self.addEventListener('fetch', e => {
  const url = e.request.url.split(/[?#]/)[0]; if (e.request.method !== 'GET' || !url.startsWith(base)) return;
  const file = decodeURIComponent(url.slice(base.length)) || 'index.html';
  if (file in photos) e.respondWith(photo(file).catch(() => fetch(e.request)));
  else if (file in core) e.respondWith(caches.open(coreName).then(c => c.match(base + file)).then(r => r || fetch(e.request)));
});
