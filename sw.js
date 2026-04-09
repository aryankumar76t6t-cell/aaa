// Service Worker - WINSPORTS PWA
const CACHE = 'winsports-v5';
const ASSETS = ['/', '/index.html', '/css/main.css', '/js/db.js', '/js/app.js', '/js/admin.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  // Delete ALL old caches
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k))))
    .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  // API calls - network only, no cache
  if(e.request.url.includes('/api/')) return;

  // JS/CSS - network first, fallback to cache
  if(e.request.url.match(/\.(js|css)$/)){
    e.respondWith(
      fetch(e.request)
        .then(res => {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
          return res;
        })
        .catch(() => caches.match(e.request))
    );
    return;
  }

  // HTML - network first always
  if(e.request.mode === 'navigate'){
    e.respondWith(fetch(e.request).catch(() => caches.match('/index.html')));
    return;
  }

  // Others - cache first
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
