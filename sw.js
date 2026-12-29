/* Saves the app so it opens with no signal. Bump VERSION on every release.
   The prefix must not start with "reset-": the personal app clears caches with that name. */
const VERSION = 'rpublic-6';
const FILES = ['./', 'index.html', 'app.css', 'data.js', 'extra.js', 'logic.js', 'family.js', 'account.js', 'figures.js', 'food.js', 'app.js', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'media/burger.jpg', 'media/eggs.jpg', 'media/fruit.jpg', 'media/grill.jpg', 'media/home.jpg', 'media/pizza.jpg', 'media/salad.jpg', 'media/salmon.jpg', 'media/sandwich.jpg', 'media/smoothie.jpg', 'media/spaghetti.jpg', 'media/steak.jpg', 'media/stirfry.jpg', 'media/stretch.jpg', 'media/yogurtbowl.jpg'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('rpublic-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
