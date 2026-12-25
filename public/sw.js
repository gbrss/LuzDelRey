// Primero lo guardado en el teléfono, así abre al instante; la versión nueva se baja aparte y entra completa.
// Al publicar cambios hay que subir el número de C. El audio vive en otra caché: no se vuelve a bajar con cada versión.
const C = 'luzdelrey-32', A = 'ldr-audio', F = ['/', '/js/sprites.js', '/js/mundos.js', '/js/sonido.js', '/js/efectos.js', '/js/voz.js', '/js/red.js', '/js/companero.js', '/js/partida.js', '/js/avance.js', '/js/aura.js', '/js/viajes-arte.js', '/js/adornos.js', '/js/casa.js', '/js/fichas.js', '/js/viajes.js', '/js/viajes-dibujo.js', '/js/cuenta.js', '/js/juego.js', '/js/controles.js', '/fuentes/pixel.woff2'], VOZ = ['/voz/inicio.mp3', '/voz/escena1.mp3', '/voz/escena2.mp3', '/voz/escena3.mp3', '/voz/escena4.mp3', '/voz/escena5.mp3'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== C && n !== A).map(n => caches.delete(n)))).then(() => self.clients.claim()));
  caches.open(A).then(async c => { for (const u of VOZ) if (!await c.match(u)) await c.add(u).catch(() => {}); });
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || /^\/(ws|api|auth|admin|privacidad|salud)(\/|$)/.test(u.pathname)) return;
  const audio = /^\/(musica|voz)\//.test(u.pathname), nav = e.request.mode === 'navigate', llave = nav ? '/' : e.request, donde = audio ? A : C;
  e.respondWith(caches.open(donde).then(c => c.match(llave)).then(k => k || fetch(e.request).then(r => { if (r.status === 200 && !(nav && u.pathname !== '/')) { const q = r.clone(); e.waitUntil(caches.open(donde).then(c => c.put(llave, q))); } return r; })));
});
