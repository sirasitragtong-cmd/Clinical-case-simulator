import application from './app-worker.js';
import { openDatabase } from './sqlite-adapter.js';

// This worker has no server credentials, no cloud database and no network path
// for visitor data. Only these immutable local program assets are fetched.
const scope = new URL('.', import.meta.url);
const workspaceName = 'mcs-demo-v1:' + scope.pathname;
const ownerPattern = /^pbkdf2\$100000\$[A-Za-z0-9_-]{22}\$[A-Za-z0-9_-]{43}$/;
const cookiePattern = /^__Host-mcs_session=([A-Za-z0-9_-]{43}|)(?:;|$)/;
const schemaPromise = fetch(new URL('./schema.sql', scope), { credentials: 'same-origin' }).then(async r => {
  if (!r.ok) throw Error('missing-schema');
  return r.text();
});
const b64 = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const dummy = 'pbkdf2$100000$' + b64(crypto.getRandomValues(new Uint8Array(16))) + '$' + b64(crypto.getRandomValues(new Uint8Array(32)));

// The app creates its own JSON Responses. Give that local code a place to
// return its virtual Set-Cookie, which browser Response headers may suppress.
// The cookie is never written to document.cookie or sent to GitHub Pages.
const nativeResponse = self.Response;
class AppResponse extends nativeResponse {
  constructor(body, init) {
    super(body, init);
    const headers = super.headers;
    this.localHeaders = {
      get: key => key.toLowerCase()==='set-cookie' ? this.virtualCookie || null : headers.get(key),
      append: (key,value) => {
        if (String(key).toLowerCase()==='set-cookie') this.virtualCookie=String(value);
        else headers.append(key,value);
      }
    };
  }
  get headers() { return this.localHeaders || super.headers; }
}
self.Response = AppResponse;

let connection;
function openStore() {
  if (connection) return connection;
  connection = new Promise((resolve,reject) => {
    const req = indexedDB.open(workspaceName,1);
    req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains('data')) req.result.createObjectStore('data'); };
    req.onsuccess = () => {
      const db=req.result;
      db.onversionchange=()=>{db.close();connection=null;};
      resolve(db);
    };
    req.onerror = () => {connection=null;reject(Error('storage-unavailable'));};
    req.onblocked = () => {connection=null;reject(Error('storage-busy'));};
  });
  return connection;
}
async function snapshot() {
  const db = await openStore();
  return new Promise((resolve,reject) => {
    const tx=db.transaction('data','readonly'),read=tx.objectStore('data').get('workspace');
    read.onsuccess=()=>resolve(read.result || {revision:0,bytes:null,owner:null});
    read.onerror=()=>reject(Error('storage-unavailable'));
    tx.onabort=()=>reject(Error('storage-unavailable'));
  });
}
async function replaceSnapshot(expected,newValue) {
  const db=await openStore();
  return new Promise((resolve,reject) => {
    const tx=db.transaction('data','readwrite'),store=tx.objectStore('data'),read=store.get('workspace');
    let stale=false;
    read.onsuccess=()=>{
      if ((read.result?.revision || 0)!==expected) { stale=true; tx.abort(); return; }
      store.put({...newValue,revision:expected+1},'workspace');
    };
    tx.oncomplete=()=>resolve(true);
    tx.onabort=()=>stale?resolve(false):reject(Error('storage-unavailable'));
    tx.onerror=()=>{if(!stale)reject(Error('storage-unavailable'));};
  });
}
function localRequest(msg) {
  const url=new URL(msg.path,scope.origin);
  if(url.origin!==scope.origin || !url.pathname.startsWith('/api/') || !['GET','POST'].includes(msg.method))throw Error('invalid-request');
  const headerMap=new Map([['origin',scope.origin],['content-type',String(msg.contentType||'')]]);
  if(typeof msg.cookie==='string' && /^[A-Za-z0-9_-]{43}$/.test(msg.cookie))headerMap.set('cookie','__Host-mcs_session='+msg.cookie);
  const bodyBytes=msg.method==='POST'?new TextEncoder().encode(msg.body||''):null;
  if(bodyBytes?.length>160000)throw Error('oversize');
  if(bodyBytes)headerMap.set('content-length',String(bodyBytes.length));
  return {url:url.href,method:msg.method,headers:{get:key=>headerMap.get(key.toLowerCase())??null},
    body:bodyBytes ? new Blob([bodyBytes]).stream() : null};
}
async function handling(msg) {
  const sql=await schemaPromise;
  const run=async()=>{
    // Fresh bytes after acquiring the exclusive lock. The revision comparison
    // also protects older browsers without Web Locks and covers future writers.
    for(let n=0;n<5;n++){
      const state=await snapshot();
      const incoming=msg.type==='initialize' && typeof msg.verifier==='string' && ownerPattern.test(msg.verifier)?msg.verifier:null;
      const conflict=Boolean(state.owner&&incoming&&state.owner!==incoming);
      const owner=state.owner||incoming||null;
      if(msg.type==='initialize'&&state.bytes&&owner===state.owner)return {conflict};
      const runtime=await openDatabase(state.bytes,sql);
      try {
        let reply={conflict},dirty=!state.bytes||owner!==state.owner;
        if(msg.type==='request'){
          const before=(await runtime.db.prepare('SELECT total_changes() AS n').first()).n;
          const response=await application.fetch(localRequest(msg),{DB:runtime.db,ADMIN_LOGIN:'mcs-owner',ADMIN_PASSWORD_HASH:owner||dummy});
          const after=(await runtime.db.prepare('SELECT total_changes() AS n').first()).n;
          dirty=dirty||after!==before;
          reply={status:response.status,text:await response.text(),contentType:response.headers.get('content-type')};
          const match=cookiePattern.exec(response.headers.get('set-cookie')||'');
          if(match)reply.cookie=match[1];
        }
        if(!dirty)return reply;
        const bytes=runtime.exportBytes();
        if(await replaceSnapshot(state.revision,{bytes,owner}))return reply;
      } finally {runtime.close();}
    }
    throw Error('concurrent-update');
  };
  if(self.navigator.locks)return self.navigator.locks.request(workspaceName+':write',run);
  return run();
}
let sequence=Promise.resolve();
self.addEventListener('message',event=>{
  const msg=event.data;
  if(!msg || !Number.isSafeInteger(msg.id) || !['request','initialize'].includes(msg.type))return;
  const job=sequence.then(()=>handling(msg));
  sequence=job.catch(()=>undefined);
  job.then(result=>self.postMessage({id:msg.id,...result}),()=>self.postMessage({id:msg.id,fatal:true}));
});
