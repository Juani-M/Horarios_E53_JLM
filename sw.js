// Horarios E-53 — service worker.
// Estrategia: SIEMPRE se intenta la red primero (así los horarios nuevos se ven en cuanto hay internet);
// la copia guardada se usa solo si no hay conexión.
const CACHE = 'e53-v1';
const BASE = ['/', '/index.html', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/favicon.png', '/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;            // fuentes y demás: que resuelva el navegador
  if (url.pathname.startsWith('/_vercel/')) return;       // estadísticas: sin tocar
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() =>
      caches.match(req, { ignoreSearch: true }).then(m => m || (req.mode === 'navigate' ? caches.match('/index.html') : Response.error()))
    )
  );
});
