// Lo que no cambia (código con huella, imágenes, iconos) sale del móvil al instante. La página se pide a la red
// y, si tarda, se abre la guardada. Al cambiar una imagen sin cambiarle el nombre hay que subir V aquí y en main.tsx.
const V = 'guagua-v5', FIJO = /\/(assets|mundo|icons)\//
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(['./', './manifest.webmanifest', './icons/icon-192.png', './mundo/pueblo.webp', './mundo/bus.webp', './mundo/rueda.webp'].map(u => new Request(u, { cache: 'reload' }))))); self.skipWaiting() })
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('guagua-') && x !== V).map(x => caches.delete(x))))); self.clients.claim() })
const pide = e => fetch(e.request).then(r => { if (r.status === 200) { const copy = r.clone(); e.waitUntil(caches.open(V).then(c => c.put(e.request, copy))) } return r })
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return
  const nav = e.request.mode === 'navigate', guardado = async () => (await caches.match(e.request)) || (nav && !e.request.url.includes('/parada') ? caches.match('./') : undefined)
  e.respondWith((async () => {
    if (FIJO.test(e.request.url)) return (await caches.match(e.request)) || pide(e)
    const red = pide(e), s = await Promise.race([red.catch(() => 0), new Promise(r => setTimeout(r, nav ? 1800 : 4000))])
    return s || (await guardado()) || red.catch(() => Response.error())
  })())
})
