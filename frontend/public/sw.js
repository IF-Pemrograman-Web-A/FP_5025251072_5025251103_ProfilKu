// public/sw.js - Service Worker versi React (SPA). Vite menyalin file ini apa adanya ke dist/.
const CACHE = 'profilku-v1';
const SHELL = ['/', '/index.html', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('profilku-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Stale-while-revalidate: jawab dari cache dulu (kalau ada), perbarui cache di belakang
async function staleWhileRevalidate(req) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(req);
  const network = fetch(req).then(res => {
    if (res.ok) cache.put(req, res.clone());
    return res;
  }).catch(() => cached);
  return cached || network;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;

  // 1. Halaman (SPA): semua route React dilayani index.html. Network-first, offline -> cache.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('/index.html')));
    return;
  }
  // 2. Data profil publik & daftar Jelajahi: boleh dari cache supaya bisa dibuka offline
  if (url.pathname.startsWith('/api/profiles')) {
    e.respondWith(staleWhileRevalidate(req));
    return;
  }
  // 3. API lain (/api/me, /api/me/blocks, ...): network-only, data editor harus terbaru
  if (url.pathname.startsWith('/api/')) return;

  // 4. File hasil build (/assets/index-abc123.js) dan foto: stale-while-revalidate
  e.respondWith(staleWhileRevalidate(req));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.openWindow(e.notification.data?.url || '/'));
});
