// Primero la red; si no hay, la última copia guardada (sirve para jugar los dos en un mismo teléfono).
const C = 'luzdelrey-28', F = ['/', '/js/sprites.js', '/js/mundos.js', '/js/sonido.js', '/js/efectos.js', '/js/voz.js', '/js/red.js', '/js/companero.js', '/js/partida.js', '/js/avance.js', '/js/aura.js', '/js/viajes-arte.js', '/js/adornos.js', '/js/casa.js', '/js/fichas.js', '/js/viajes.js', '/js/viajes-dibujo.js', '/js/cuenta.js', '/js/juego.js', '/fuentes/pixel.woff2', '/voz/inicio.mp3', '/voz/escena1.mp3', '/voz/escena2.mp3', '/voz/escena3.mp3', '/voz/escena4.mp3', '/voz/escena5.mp3'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/ws/') || u.pathname.startsWith('/api/') || /^\/(auth|admin|privacidad|salud)/.test(u.pathname)) return;
  // música y voz: si ya están guardadas, no se vuelven a bajar
  if (/^\/(musica|voz)\//.test(u.pathname)) return e.respondWith(caches.match(e.request).then(k => k || fetch(e.request).then(r => { if (r.status === 200) { const q = r.clone(); caches.open(C).then(c => c.put(e.request, q)); } return r; })));
  const nav = e.request.mode === 'navigate';
  e.respondWith(fetch(e.request).then(r => { if (r.ok && !u.pathname.startsWith('/s/')) { const k = r.clone(); caches.open(C).then(c => c.put(nav ? '/' : e.request, k)); } return r; }).catch(() => caches.match(nav ? '/' : e.request)));
});
