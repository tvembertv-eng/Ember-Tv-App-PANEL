/* Ember TV panel: phone alerts. Shows the alert the server sends, and opens the right page when it is tapped.
   Nothing is cached here: the panel always loads fresh from the internet. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'Ember TV', body: e.data ? e.data.text() : '' }; }
  const url = typeof d.url === 'string' && /^#[a-z]{1,20}$/.test(d.url) ? d.url : '#overview';
  e.waitUntil(self.registration.showNotification(String(d.title || 'Ember TV').slice(0, 100), {
    body: String(d.body || '').slice(0, 180),
    tag: String(d.tag || 'ember'),
    renotify: true,
    icon: 'icon-192.png',
    badge: 'badge-96.png',
    data: { url }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '#overview';
  const target = new URL('./' + url, self.registration.scope).href;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) {
      if (c.url.startsWith(self.registration.scope)) { await c.focus(); try { await c.navigate(target); } catch (x) { c.postMessage({ go: url }); } return; }
    }
    await self.clients.openWindow(target);
  })());
});
