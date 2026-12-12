// Notifications that arrive when the app is closed.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', ev => ev.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
self.addEventListener('push', ev => {
  const d = ev.data ? ev.data.json() : {};
  ev.waitUntil(self.registration.showNotification(d.title || 'NIBIRU Worldwide', { body: d.body, icon: '/icon-192.png', badge: '/icon-192.png', tag: d.tag, renotify: !!d.tag, vibrate: [80, 40, 120], data: { url: d.url || '/app' } }));
});
self.addEventListener('notificationclick', ev => {
  ev.notification.close(); const url = new URL(ev.notification.data.url, self.location.origin).href;
  ev.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => { for (const c of list) if (c.url.split('?')[0] === url.split('?')[0]) return c.focus(); return self.clients.openWindow(url); }));
});
