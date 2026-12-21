/* FOLD Team service worker: offline shell + notification clicks */
const CACHE = 'fold-team-v43';
const SHELL = ['./', 'index.html', 'app.js?v=43', 'config.js', 'supabase.js', 'logo.png', 'icon-192.png', 'icon-512.png', 'fonts/Lalezar.woff2', 'fonts/Melons.woff2', 'manifest.webmanifest', '../assets/theme.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // never touch Supabase calls
  e.respondWith(fetch(e.request, {cache:'no-cache'}).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request, {ignoreSearch:true}).then(r => r || caches.match('index.html'))));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const taskId = e.notification.data && e.notification.data.taskId;
  const room = e.notification.data && e.notification.data.room;
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(list => {
    for (const c of list) { c.focus(); if (taskId) c.postMessage({openTask: taskId}); if (room) c.postMessage({openRoom: room}); return; }
    return self.clients.openWindow('./' + (taskId ? '?task=' + taskId : room ? '?room=' + encodeURIComponent(room) : ''));
  }));
});
