'use strict';
// Previously installed copies must never fall back to the old PharmVille app.
const CACHE_NAME = 'pharmsim-closed-v1';
const SHELL = ['./', './index.html'];
const RETIRED = /\/(?:tools\/build-case-001\.js|js\/(?:game-engine|ui-controller|i18n|pharmville-shell)\.js|hospital(?:-scene)?\.js)/;
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE_NAME);
  await Promise.all(SHELL.map(url => cache.add(new Request(url, {cache:'reload'})).catch(() => {})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  await Promise.all((await caches.keys()).filter(name => /^pharmsim-\d{12,14}$/.test(name) && name !== CACHE_NAME).map(name => caches.delete(name)));
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  // Never store practice routes, their parameters or no-store responses in the legacy shell.
  if (request.cache === 'no-store' || /\/clinical-practice(?:\/|$)/.test(url.pathname)) return;
  if (RETIRED.test(url.pathname)) {
    event.respondWith(Promise.resolve(new Response('This content has been retired.', {status:410})));
    return;
  }
  event.respondWith((async () => {
    let cache;
    try { cache = await caches.open(CACHE_NAME); } catch (_) {}
    try {
      const entry = request.mode === 'navigate' && SHELL.some(path => new URL(path, self.location.href).pathname === url.pathname);
      const response = entry ? await fetch(request, {cache:'reload'}) : await fetch(request);
      if (response.ok && cache && !/no-store/i.test(response.headers?.get?.('cache-control') || '')) { try { await cache.put(request, response.clone()); } catch (_) {} }
      return response;
    } catch (error) {
      try {
        if (cache) { const saved = await cache.match(request) || (request.mode === 'navigate' ? await cache.match('./index.html') : null); if (saved) return saved; }
      } catch (_) {}
      return new Response('Offline', {status:503});
    }
  })());
});
