/* Saves the app so it opens with no signal. Bump VERSION on every release.
   The prefix must not start with "reset-": the personal app clears caches with that name. */
const VERSION = 'rpublic-20';
const FILES = ['./', 'index.html', 'app.css', 'data.js', 'extra.js', 'splits.js', 'food.js', 'logic.js', 'routine.js', 'family.js', 'account.js', 'icons.js', 'motion.js', 'remind.js', 'fonts/national-park.woff2', 'fonts/national-park-ext.woff2', 'app.js', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'media/bowl.jpg', 'media/burger.jpg', 'media/chicken.jpg', 'media/curry.jpg', 'media/edamame.jpg', 'media/ex-chair-squat.jpg', 'media/ex-plank.jpg', 'media/ex-goblet.jpg', 'media/ex-db-bench.jpg', 'media/ex-leg-press.jpg', 'media/ex-pulldown.jpg', 'media/ex-db-press.jpg', 'media/ex-chest-press.jpg', 'media/ex-back-ext.jpg', 'media/ex-carry.jpg', 'media/ex-step-up.jpg', 'media/ex-bridge.jpg', 'media/ex-incline-push.jpg', 'media/ex-cable-row.jpg', 'media/ex-db-rdl.jpg', 'media/ex-push-up.jpg', 'media/ex-close-push.jpg', 'media/ex-pike-push.jpg', 'media/ex-bag-curl.jpg', 'media/ex-calf-raise.jpg', 'media/ex-squat.jpg', 'media/ex-climber.jpg', 'media/ex-bird-dog.jpg', 'media/ex-incline-db.jpg', 'media/ex-side-raise.jpg', 'media/ex-pushdown.jpg', 'media/ex-db-curl.jpg', 'media/ex-face-pull.jpg', 'media/eggs.jpg', 'media/fruit.jpg', 'media/jerky.jpg', 'media/lunge.jpg', 'media/milk.jpg', 'media/oats.jpg', 'media/omelette.jpg', 'media/pancakes.jpg', 'media/pasta.jpg', 'media/pbtoast.jpg', 'media/peppers.jpg', 'media/pizza.jpg', 'media/potato.jpg', 'media/quesadilla.jpg', 'media/salad.jpg', 'media/salmon.jpg', 'media/sandwich.jpg', 'media/smoothie.jpg', 'media/snack.jpg', 'media/soup.jpg', 'media/spaghetti.jpg', 'media/steak.jpg', 'media/stirfry.jpg', 'media/stretch.jpg', 'media/sunrise.jpg', 'media/tacos.jpg', 'media/toast.jpg', 'media/veg.jpg', 'media/wrap.jpg', 'media/yogurt.jpg'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('rpublic-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
/* A reminder. The server's nudge is empty: what is due is looked up here, on the phone. */
self.addEventListener('push', e => e.waitUntil((async () => {
  const c = await caches.open('reminders-v1'), r = await c.match('reminders.json'), all = r ? await r.json() : [], now = Date.now();
  const due = all.filter(x => x.at <= now + 60000 && x.at > now - 16 * 60000);
  if (due.length) await c.put('reminders.json', new Response(JSON.stringify(all.filter(x => !due.includes(x)))));
  const show = (title, body, tag) => self.registration.showNotification(title, { body, tag, icon: 'icons/icon-192.png', data: 1 });
  /* Phones require something to be shown for every nudge. */
  if (!due.length) return show('Reset', 'Have a look at what\u2019s next today.', 'next');
  if (due.length > 3) return show(`${due.length} things to do now`, due.map(x => x.title).join(', '), 'many');
  for (const x of due) await show(x.title, 'It\u2019s time. Tap to check it off.', x.id);
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus() : clients.openWindow('./'))); });
