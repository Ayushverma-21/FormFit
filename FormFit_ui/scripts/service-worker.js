self.addEventListener('install', (e) => e.waitUntil(caches.open(version).then((c) => c.addAll(shell))));
self.addEventListener('message', (e) => {
  if (e.data === 'apply') e.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith('formfit-') && key !== version) await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('fetch', (e) => {
  const r = e.request,
    u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || /^\/api(?:\/|$)/i.test(u.pathname)) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).catch(async () => (await caches.open(version)).match('/')));
    return;
  }
  if (u.search || !/^\/assets\/[\w.-]+\.(js|css|woff2|webp)$/.test(u.pathname)) return;
  e.respondWith(
    (async () => {
      const cache = await caches.open(version);
      const hit = await cache.match(r);
      if (hit) return hit;
      const response = await fetch(r);
      if (
        response.status === 200 &&
        !response.redirected &&
        !/html|json/i.test(response.headers.get('content-type'))
      )
        await cache.put(r, response.clone()).catch(() => {});
      return response;
    })(),
  );
});
