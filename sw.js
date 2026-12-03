/* Visita Socchieve: uso offline.
   Pagine e script: prima la rete (sempre aggiornati), la copia salvata solo senza connessione.
   Foto, mappe e PDF: prima la copia salvata, poi la rete (e la si salva). */
const CORE = 'vs-core', RUN = 'vs-runtime';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CORE).then(c => c.addAll(['./', 'manifest.webmanifest'])).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const asset = /\.(jpe?g|png|webp|svg|pdf|gif)$/i.test(u.pathname);
  if (asset) {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
      if (res.ok && !/\.pdf$/i.test(u.pathname)) { const cp = res.clone(); caches.open(RUN).then(c => c.put(r, cp)); }
      return res;
    })));
    return;
  }
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(CORE).then(c => c.put(r, cp)); }
    return res;
  }).catch(() => caches.match(r).then(hit => hit || caches.match(r, { ignoreSearch: true })).then(hit => hit || (r.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
