/* GitHub Pages device-local demonstration. The deployed version with a shared
   server uses the genuine network API and does not include this entry point. */
(() => {
  'use strict';
  const script = document.currentScript;
  const base = new URL('.', script ? script.src : location.href);
  const prefix = 'mcs-demo-v1:' + base.pathname;
  const ownerPrefix = '#owner-setup/';
  const verifier = /^pbkdf2\$100000\$[A-Za-z0-9_-]{22}\$[A-Za-z0-9_-]{43}$/;
  function consumeOwnerLink() {
    if (!location.hash.startsWith(ownerPrefix)) return null;
    const encoded = location.hash.slice(ownerPrefix.length);
    history.replaceState(null, '', location.pathname + location.search + '#admin');
    try {
      if (!/^[A-Za-z0-9_-]{90,180}$/.test(encoded)) throw new Error();
      const bytes = Uint8Array.from(atob(encoded.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
      const value = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      if (!verifier.test(value)) throw new Error();
      return { value };
    } catch {
      return { invalid: true };
    }
  }
  let initialSetup = consumeOwnerLink();

  const localResponse = (status, message) => new Response(JSON.stringify({ error: message, message, storage: 'device-only' }), {
    status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-MCS-Storage': 'device-only' }
  });
  function warn(message) {
    window.MCSOfflineNotice = message;
    const notice=document.getElementById('device-warning');
    if(notice){notice.textContent=message;notice.hidden=false;}
    window.dispatchEvent(new CustomEvent('mcs-offline-notice', { detail: { message } }));
  }
  function readSession(key) { try { return sessionStorage.getItem(prefix + ':' + key); } catch { return null; } }
  function saveSession(key, value) {
    try { if (value) sessionStorage.setItem(prefix + ':' + key, value); else sessionStorage.removeItem(prefix + ':' + key); } catch { /* Session still works in memory. */ }
  }
  const randomId = () => Array.from(crypto.getRandomValues(new Uint8Array(18)), v => v.toString(16).padStart(2, '0')).join('');
  let token = '';
  let persistToken = false;
  let releaseLease;
  // Duplicating a tab may copy its sessionStorage. A per-tab lock distinguishes
  // an ordinary reload from a second tab before restoring a session cookie.
  async function claimTab() {
    if (!navigator.locks) return;
    let id = readSession('tab') || randomId();
    for (let n = 0; n < 2; n++) {
      let resolveClaim;
      const claim = new Promise(resolve => { resolveClaim = resolve; });
      navigator.locks.request(prefix + ':tab:' + id, { ifAvailable: true }, async lock => {
        if (!lock) { resolveClaim(false); return; }
        resolveClaim(true);
        await new Promise(resolve => { releaseLease = resolve; });
      }).catch(() => resolveClaim(false));
      if (await claim) {
        saveSession('tab', id);
        const saved = readSession('cookie') || '';
        token = /^[A-Za-z0-9_-]{43}$/.test(saved) ? saved : '';
        persistToken = true;
        return;
      }
      id = randomId();
      saveSession('cookie','');
    }
  }
  let worker;
  let nextId = 0;
  let failed = false;
  const pending = new Map();
  function workerFailure() {
    failed = true;
    for (const p of pending.values()) p.reject(new Error('runtime-unavailable'));
    pending.clear();
  }
  function dispatch(message) {
    return new Promise((resolve, reject) => {
      const id = ++nextId;
      pending.set(id, { resolve, reject });
      try { worker.postMessage({ ...message, id }); }
      catch { pending.delete(id); reject(new Error('runtime-unavailable')); }
    });
  }
  async function initialize() {
    if (initialSetup?.invalid) warn('ลิงก์ตั้งค่าแอดมินไม่สมบูรณ์ กรุณาเปิดลิงก์ส่วนตัวอีกครั้ง');
    await claimTab();
    worker = new Worker(new URL('runtime-worker.js', base), { type: 'module', name: 'MCS device-local demonstration' });
    worker.addEventListener('error', workerFailure);
    worker.addEventListener('messageerror', workerFailure);
    worker.addEventListener('message', event => {
      const data = event.data, waiter = pending.get(data?.id);
      if (!waiter) return;
      pending.delete(data.id);
      if (data.fatal) waiter.reject(new Error('runtime-unavailable'));
      else waiter.resolve(data);
    });
    const first = await dispatch({ type: 'initialize', verifier: initialSetup?.value || null });
    if (initialSetup?.value && !first.conflict) {
      token=''; saveSession('cookie','');
    }
    initialSetup = null;
    if (first.conflict) warn('เบราว์เซอร์นี้ตั้งค่าเจ้าของไว้แล้ว ลิงก์นี้ไม่ตรงกับเจ้าของเดิม');
  }
  const ready = initialize().catch(() => { initialSetup = null; workerFailure(); });
  // Pasting the private link into an existing tab may be only a fragment
  // navigation. Scrub it immediately, then finish setup before the admin form.
  window.addEventListener('hashchange',async event=>{
    const setup=consumeOwnerLink();
    if (!setup) return;
    event.stopImmediatePropagation();
    if(setup.invalid){warn('ลิงก์ตั้งค่าแอดมินไม่สมบูรณ์ กรุณาเปิดลิงก์ส่วนตัวอีกครั้ง');return;}
    try{
      await ready;
      if(failed)throw Error();
      const result=await dispatch({type:'initialize',verifier:setup.value});
      if(result.conflict){warn('เบราว์เซอร์นี้ตั้งค่าเจ้าของไว้แล้ว ลิงก์นี้ไม่ตรงกับเจ้าของเดิม');return;}
      token='';saveSession('cookie','');location.reload();
    }catch{warn('บันทึกการตั้งค่าแอดมินบนอุปกรณ์นี้ไม่สำเร็จ');}
  },true);
  window.addEventListener('pagehide', e => {
    if (!e.persisted && releaseLease) releaseLease();
  });
  let queue = Promise.resolve();
  async function localRequest(path, init = {}) {
    await ready;
    if (failed) return localResponse(503, 'เปิดฐานข้อมูลบนอุปกรณ์นี้ไม่ได้ กรุณาตรวจว่าเบราว์เซอร์อนุญาตให้เว็บไซต์เก็บข้อมูลแล้วโหลดหน้าใหม่');
    let url;
    try { url = new URL(typeof path === 'string' ? path : path.url || String(path), location.origin); }
    catch { return localResponse(400, 'ที่อยู่คำขอไม่ถูกต้อง'); }
    if (url.origin !== location.origin || !url.pathname.startsWith('/api/')) return localResponse(404, 'ไม่พบรายการ');
    const method = String(init.method || 'GET').toUpperCase();
    if (!['GET','POST'].includes(method)) return localResponse(405, 'วิธีเรียกไม่ถูกต้อง');
    if (init.body !== undefined && typeof init.body !== 'string') return localResponse(415, 'รูปแบบข้อมูลไม่รองรับ');
    if (init.body && new TextEncoder().encode(init.body).byteLength > 160000) return localResponse(413, 'คำขอมีขนาดใหญ่เกินไป');
    try {
      const response = await dispatch({ type: 'request', path: url.pathname + url.search, method,
        contentType: new Headers(init.headers || {}).get('content-type') || '', body: init.body || '', cookie: token });
      if (response.cookie !== undefined && (response.cookie === '' || /^[A-Za-z0-9_-]{43}$/.test(response.cookie))) {
        token = response.cookie; if (persistToken) saveSession('cookie',token);
      }
      return new Response(response.text, { status: response.status, headers: {
        'Content-Type': response.contentType || 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-MCS-Storage': 'device-only'
      } });
    } catch {
      return localResponse(503, 'บันทึกข้อมูลบนอุปกรณ์นี้ไม่สำเร็จ กรุณาลองอีกครั้ง');
    }
  }
  window.MCSOfflineRequest = (path,init) => {
    const result = queue.then(() => localRequest(path,init));
    queue = result.catch(() => undefined);
    return result;
  };
})();
