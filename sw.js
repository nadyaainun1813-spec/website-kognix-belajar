/* Service worker Kognix Belajar: hanya untuk menampilkan notifikasi pengingat
   (tidak menyimpan cache, jadi isi website selalu yang terbaru). */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(ws => {
    for (const w of ws) if (w.url.split('#')[0] === url.split('#')[0] && 'focus' in w) { w.postMessage({kognixHash: url.split('#')[1] || ''}); return w.focus(); }
    return self.clients.openWindow(url);
  }));
});
