// Games on Fire: as páginas vêm da rede e guardam-se; sem rede, abre a cópia guardada.
// Só o próprio site: anúncios e jogos (outros endereços) passam ao lado.
const C = 'gof-2026-12-16';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['/', '/img/app-192.png']))) });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)) } return r })
    .catch(() => caches.match(e.request).then(r => r || caches.match('/'))));
});
