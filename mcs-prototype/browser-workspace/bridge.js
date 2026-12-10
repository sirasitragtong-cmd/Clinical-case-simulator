/* The hosted API stays untouched. This copy routes only this page's API to its device-local worker. */
(() => {
  'use strict';

  const originalFetch = window.fetch.bind(window);
  const unavailable = 'เปิดฐานข้อมูลทดลองบนอุปกรณ์ไม่ได้ กรุณาอนุญาตพื้นที่จัดเก็บของเว็บไซต์ แล้วโหลดหน้าใหม่';

  function notify(text) {
    const message = document.getElementById('device-warning');
    if (!message) return;
    message.textContent = text;
    message.hidden = false;
  }

  function unavailableResponse() {
    notify(unavailable);
    return new Response(JSON.stringify({error: unavailable}), {
      status: 503,
      headers: {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'}
    });
  }

  window.addEventListener('mcs-offline-notice', event => {
    if (typeof event.detail?.message === 'string') notify(event.detail.message);
  });
  if (typeof window.MCSOfflineNotice === 'string' && window.MCSOfflineNotice) {
    notify(window.MCSOfflineNotice);
  }

  window.fetch = async (input, init) => {
    const isRequest = input instanceof Request;
    const url = new URL(isRequest ? input.url : input, document.baseURI);
    if (url.origin !== location.origin || !url.pathname.startsWith('/api/')) {
      return originalFetch(input, init);
    }

    // Never fall through to the network with a local user's form, session or assessment.
    if (typeof window.MCSOfflineRequest !== 'function') return unavailableResponse();
    try {
      let options = init || {};
      if (isRequest) {
        const request = new Request(input, init);
        options = {method: request.method, headers: Object.fromEntries(request.headers)};
        if (request.method !== 'GET' && request.method !== 'HEAD') {
          options.body = await request.text();
        }
      }
      const response = await window.MCSOfflineRequest(url.pathname + url.search, options);
      if (!(response instanceof Response)) return unavailableResponse();
      if (response.status === 503) notify(unavailable);
      return response;
    } catch {
      return unavailableResponse();
    }
  };

  const banner = document.getElementById('device-banner');
  if (banner) {
    const resize = () => document.documentElement.style.setProperty(
      '--device-notice-height', banner.getBoundingClientRect().height + 'px'
    );
    resize();
    if (typeof ResizeObserver === 'function') new ResizeObserver(resize).observe(banner);
    else window.addEventListener('resize', resize);
  }

  // The packaged app uses relative assets. Recover from absolute references in older cached copies.
  const knownAssets = new Set(['/clinical-art.svg', '/mcs-mark.svg']);
  document.addEventListener('error', event => {
    const target = event.target;
    if (!(target instanceof HTMLImageElement)) return;
    const path = target.getAttribute('src');
    if (knownAssets.has(path)) target.src = new URL('.' + path, document.baseURI).href;
  }, true);
})();
