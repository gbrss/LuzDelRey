// Primero la red; si no hay, la última copia guardada (sirve para jugar los dos en un mismo teléfono).
const C = 'luzdelrey-11', F = ['/', '/js/sprites.js', '/js/mundos.js', '/js/sonido.js', '/js/efectos.js', '/js/voz.js', '/js/red.js', '/js/companero.js', '/js/partida.js', '/js/avance.js', '/js/juego.js', '/fuentes/pixel.woff2', '/voz/inicio.mp3'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/ws/') || u.pathname.startsWith('/api/') || u.pathname === '/salud') return;
  const nav = e.request.mode === 'navigate';
  e.respondWith(fetch(e.request).then(r => { if (r.ok && !u.pathname.startsWith('/s/')) { const k = r.clone(); caches.open(C).then(c => c.put(nav ? '/' : e.request, k)); } return r; }).catch(() => caches.match(nav ? '/' : e.request)));
});
