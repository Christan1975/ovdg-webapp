'use strict';

const CACHE = 'ovdg-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/dashboard.html',
  '/methane.html',
  '/cscattt.html',
  '/opschaling.html',
  '/mko-copi.html',
  '/acties.html',
  '/igs.html',
  '/telefoonboek.html',
  '/tekenplaat.html',
  '/logboek.html',
  '/overig.html',
  '/rapport.html',
  '/css/style.css',
  '/js/app.js'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  // Only cache same-origin GET requests; pass through external (Leaflet, OSM tiles, Nominatim)
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(res => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return res;
      }).catch(() => caches.match('/index.html'));
    })
  );
});
