// BRASA — funciona offline: busca a versão nova quando há internet, usa a guardada quando não há.
const CACHE = 'brasa-v1.0.1';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/vendor/supabase.js', 'js/config.js', 'js/core.js', 'js/audio.js', 'js/cloud.js', 'js/gfx.js', 'js/gfx2.js', 'js/gfx3.js', 'js/data.js', 'js/data2.js', 'js/achievements.js', 'js/story.js', 'js/areas.js', 'js/areas2.js', 'js/areas3.js', 'js/battle.js', 'js/battle2.js', 'js/battle3.js', 'js/world.js', 'js/scenes.js', 'js/main.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // nuvem (Supabase) sempre direto
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
