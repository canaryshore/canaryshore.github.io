// Red primero; sin conexión, lo último guardado.
const V = 'guagua-v4'
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(['./', './manifest.webmanifest', './icons/icon-192.png']))); self.skipWaiting() })
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('guagua-') && x !== V).map(x => caches.delete(x))))); self.clients.claim() })
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return
  e.respondWith(fetch(e.request).then(r => {
    if (r.status === 200) { const copy = r.clone(); e.waitUntil(caches.open(V).then(c => c.put(e.request, copy))) }
    return r
  }).catch(async () => (await caches.match(e.request)) || (e.request.mode === 'navigate' ? caches.match('./') : Response.error())))
})
