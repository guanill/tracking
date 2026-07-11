// GymTracker Service Worker — network-first with offline fallback
const CACHE = 'gymtracker-v7';
const ASSETS = [
    '/',
    '/index.html',
    '/css/styles.css',
    '/js/app.js',
    '/manifest.json',
    '/icons/icon-192.png',
    '/icons/icon-512.png'
];

// Install: pre-cache app shell so the app works offline
self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE).then(cache => cache.addAll(ASSETS))
    );
    self.skipWaiting();
});

// Activate: drop any old caches
self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then(keys =>
            Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
        ).then(() => self.clients.claim())
    );
});

// Fetch: network-first. Always try network first so updates ship immediately.
// Fall back to cache only when offline.
self.addEventListener('fetch', (e) => {
    if (e.request.method !== 'GET' || e.request.url.includes('/heartbeat')) return;

    e.respondWith(
        fetch(e.request).then(response => {
            if (response.ok) {
                const clone = response.clone();
                caches.open(CACHE).then(cache => cache.put(e.request, clone));
            }
            return response;
        }).catch(() =>
            caches.match(e.request).then(cached => {
                if (cached) return cached;
                if (e.request.mode === 'navigate') return caches.match('/index.html');
            })
        )
    );
});
