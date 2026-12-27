/* Clinical Quest • text-only bilingual UI. No route or gameplay controller owns the preference. */
(() => {
  'use strict';
  const th='th-TH', en='en-US', pref='mcs.uiLocale.v1', doc=document;
  const supported=v=>typeof v==='string' && /^th(?:-[a-z0-9]+)*$/i.test(v)?th:
    typeof v==='string' && /^en(?:-[a-z0-9]+)*$/i.test(v)?en:null;
  let saved;
  try {saved=localStorage.getItem(pref)} catch {}
  let locale=([th,en,'th','en'].includes(saved) && supported(saved)) ||
    (window.MCSPreview ? th : Array.from(navigator.languages||[],supported).find(Boolean) || supported(navigator.language) || th);
  doc.documentElement.lang=locale;
  const names=['player','account','competition','progress','training','guidelines','status'];
  const paths=new Map(names.map(n=>[n,'./locale-'+n+'.js?v=i1']));
  paths.set('player','./locale-player.js?v=g4');
  paths.set('guidelines','./locale-guidelines.js?v=g3');
  paths.set('account','./locale-account.js?v=j2');
  paths.set('competition','./locale-competition.js?v=k4');
  paths.set('training','./locale-training.js?v=i2');
  const site=new URL(doc.currentScript.src,doc.baseURI).pathname.replace(/[^/]*$/,'');
  const isMain=new URL('.',doc.baseURI).pathname===site;
  const words=new Map(), direct=new Map(), templates=[], loaded=new Set(), pending=new Map(), failed=new Set(), held=new Map(), tries=new Map();
  // Boot copy must work before the stylesheet and even without the player pack.
  if(isMain){
    direct.set('กำลังโหลด','Loading');
    direct.set('โหลดหน้าใหม่','Reload page');
    direct.set('ข้ามไปยังเนื้อหา','Skip to content');
  }
  const messages=new WeakMap();
  const source=new WeakMap(), attrs=['title','aria-label','aria-description','placeholder','alt','content','aria-valuetext'];
  const slot=/\{([A-Za-z_][A-Za-z_0-9]*)\}/g;
  const vars=s=>Array.from(s.matchAll(slot),m=>m[1]).sort().join('/');
  let sequence=0, active='', wanted=locale;
  const escapeRE=s=>s.replace(/[.*+?^$()|[\]\\]/g,'\\$&');
  const labels={
    th:['เลือกภาษา','ภาษาไทย','English','โหลดภาษาไม่สำเร็จ','ลองอีกครั้ง','เปลี่ยนภาษาได้เมื่อออกจากหน้าฝึก'],
    en:['Language','Switch to Thai','English','Language unavailable','Retry','Change language outside Training']
  };
  function add(ns,pack) {
    if(loaded.has(ns)||held.has(ns))return;
    const entries=Object.entries(pack);
    for(const [k,pair] of entries) {
      if(!k || !Array.isArray(pair) || pair.length!==2 || !pair.every(s=>typeof s==='string' && s.trim()) ||
         vars(pair[0])!==vars(pair[1]) || words.has(ns+'.'+k)) throw new Error('UI_DICTIONARY_INVALID');
    }
    // Training text stays as drawn: a pack for another page that arrives there waits until Training is left.
    if(locked() && ns!=='player' && ns!=='training'){held.set(ns,entries);return}
    merge(ns,entries);
  }
  function merge(ns,entries) {
    for(const [k,[a,b]] of entries) {
      words.set(ns+'.'+k,[a,b]);
      if(!vars(a)){direct.set(a,b);continue}
      const parts=a.split(slot), keys=parts.filter((_,i)=>i%2);
      const re=parts.map((v,i)=>i%2?'([\\s\\S]{1,512}?)':escapeRE(v)).join('');
      templates.push({rx:new RegExp('^'+re+'$'), keys, b, weight:a.replace(slot,'').length,
        prefix:parts[0],suffix:parts.at(-1)});
    }
    templates.sort((a,b)=>b.weight-a.weight);
    loaded.add(ns);failed.delete(ns);
    if(doc.body) repaint();
  }
  function format(pattern,values){return pattern.replace(slot,(_,key)=>String(values?.[key]??''))}
  function t(key,data) {
    const pair=words.get(key);
    return pair?format(pair[locale===en?1:0],data):'';
  }
  function lookup(s) {
    if(locale===th || !s.trim())return s;
    const plain=s.trim();let msg=direct.get(plain);
    if(msg==null && plain.length<1500)for(const {rx,keys,b,prefix,suffix} of templates) {
      if(!plain.startsWith(prefix)||!plain.endsWith(suffix))continue;
      const match=rx.exec(plain);
      if(match) {msg=format(b,Object.fromEntries(keys.map((k,i)=>[k,match[i+1]])));break}
    }
    return msg==null?s:s.replace(plain,()=>msg);
  }
  function binding(node,key) {
    if(key==='content' && !node.matches('meta[name="description"]'))return;
    const str=key?node.getAttribute(key):node.data;
    if(str==null)return;
    let record=source.get(node);
    const prev=record?.get(key);
    const original=prev?.last===str?prev.original:str;
    // Format only the fixed interface labels, keeping the source for language switches.
    // Leave all clinical text, document titles and publisher names intact.
    let next=lookup(original);
    if(!key && next.includes('·')){
      const owner=node.parentElement;
      if(owner?.matches?.('.mcs-fb-eyebrow'))next=locale===en?'MCS account':'บัญชี MCS';
      else if(owner?.matches?.('.guide-intro > p,.guide-review-status'))next=next.replaceAll(' · ', ' / ');
    }
    if(!prev && next===str)return;
    if(!record)source.set(node,record=new Map());
    record.set(key,{original,last:next});
    if(str!==next) {
      if(key) node.setAttribute(key,next);
      else node.data=next;
    }
  }
  const skip='script,style,template,noscript,textarea,[translate="no"],[data-locale-switch]';
  function paint(node) {
    if(!node.isConnected)return;
    if(node.nodeType===3) {
      if(!node.parentElement?.closest(skip))binding(node,'');
    } else if(node.nodeType===1 && !node.closest(skip)) {
      for(const a of attrs)if(node.hasAttribute(a))binding(node,a);
      for(const c of node.childNodes)paint(c);
    }
  }
  function repaint(){paint(doc.documentElement);controls()}
  const viewer=new MutationObserver(records=>{
    const roots=new Set();
    for(const e of records){
      if(e.type==='childList')for(const child of e.addedNodes)roots.add(child);
      else roots.add(e.target);
    }
    for(const n of roots)if(!roots.has(n.parentNode))paint(n);
  });
  viewer.observe(doc.documentElement,{childList:true,characterData:true,attributes:true,attributeFilter:attrs,subtree:true});
  function routes(custom) {
    for(const [key,url] of Object.entries(custom)){
      if(paths.has(key)||!/^\.\/[a-z0-9-]+\.js\?v=[a-z0-9]+$/i.test(url))throw Error('UI_PACK_PATH');
      paths.set(key,url);
    }
  }
  function load(name) {
    if(loaded.has(name)||held.has(name))return Promise.resolve(true);
    if(pending.has(name))return pending.get(name);
    if(!paths.has(name))return Promise.resolve(false);
    const job=new Promise(resolve=>{
      const tag=doc.createElement('script');
      // A pack that never reports load or error counts as failed after 15 s, so Retry appears instead of waiting forever.
      const guard=setTimeout(()=>finish(),15000);
      const finish=()=>{
        clearTimeout(guard);
        tag.onload=tag.onerror=null;tag.remove();pending.delete(name);
        const ok=loaded.has(name)||held.has(name);
        if(!ok)failed.add(name);
        controls();resolve(ok);
      };
      // A retry asks with a new address: the browser would otherwise wait on the earlier, still-stuck request.
      const n=tries.get(name)||0;tries.set(name,n+1);
      tag.src=paths.get(name)+(n?'&retry='+n:'');tag.onload=tag.onerror=finish;doc.head.appendChild(tag);
    });
    pending.set(name,job);return job;
  }
  function packForRoute() {
    const part=location.hash.slice(1).split(/[/?]/)[0];
    if(part.startsWith('online-'))return 'account';
    if(['competition','guidelines','progress'].includes(part))return part;
    if(['training','library','voice','topics','case-library','mcs-catalog-entry'].includes(part))return 'training';
    return '';
  }
  const relevant=()=>[...failed].filter(n=>!isMain || n==='player'||n===active||n==='status');
  // Training keeps the language chosen before entry; switching there is paused.
  const locked=()=>isMain && /^#training\/(?!flashcards)/.test(location.hash);
  function route(){
    if(!isMain)return;
    active=packForRoute();
    if(!locked())for(const [ns,entries] of held){held.delete(ns);merge(ns,entries)}
    if(active && !failed.has(active))load(active);
    controls();
  }
  // Training's interface text must be complete in the chosen language before a view starts there.
  // Returns true when ready now, otherwise a promise of the outcome. Thai is the source text.
  function ready() {
    if(!locked() || locale===th)return true;
    const need=['player','training'].filter(n=>!loaded.has(n));
    if(!need.length)return true;
    return Promise.all(need.map(n=>{failed.delete(n);return load(n)})).then(r=>{controls();return r.every(Boolean)});
  }
  function change(next) {
    if(next!==th && next!==en)return;
    if(locked()){controls();return}
    const run=++sequence;wanted=next;
    // Thai is embedded. It must work even when an English request fails or stalls.
    const pathsToLoad=next===th?[]:[...new Set([...relevant(),...(active?[active]:[]),...pending.keys()])];
    const finish=()=>{
      if(run!==sequence || (next!==th && relevant().length))return;
      if(locked()){wanted=locale;controls();return}
      if(next!==th && active && !loaded.has(active)){if(pending.has(active))pending.get(active).then(finish);return}
      locale=next;
      doc.documentElement.lang=next;
      repaint();
      window.dispatchEvent(new CustomEvent('mcs:locale',{detail:{locale}}));
      try {localStorage.setItem(pref,next)} catch {}
    };
    if(pathsToLoad.every(n=>loaded.has(n)))finish();
    else Promise.all(pathsToLoad.map(load)).then(finish);
  }
  function controls() {
    for(const host of doc.querySelectorAll('[data-locale-switch]')) {
      const text=locale===th?labels.th:labels.en;
      if(!messages.has(host)){
        host.classList.add('mcs-languages');host.setAttribute('role','group');host.removeAttribute('title');
        host.replaceChildren();
        for(const tag of [th,en]){
          const b=doc.createElement('button'); b.type='button';b.dataset.locale=tag;b.lang=tag;
          b.textContent=tag.slice(0,2).toUpperCase();b.onclick=()=>change(tag);host.append(b);
        }
        const note=doc.createElement('span');note.setAttribute('role','status');note.className='mcs-lang-error';
        const retry=doc.createElement('button');retry.type='button';retry.onclick=()=>change(wanted);
        note.setAttribute('translate','no');
        note.append(doc.createTextNode(''),retry);
        // Give the learner notice its own row. Other pages retain their original control.
        const bar=isMain && host.closest('header.top');
        if(bar)bar.after(note);else host.append(note);
        messages.set(host,note);
      }
      host.setAttribute('aria-label',text[0]);
      const lock=locked();
      host.toggleAttribute('data-locked',lock);
      if(lock)host.setAttribute('aria-description',text[5]);else host.removeAttribute('aria-description');
      host.querySelectorAll('button[data-locale]').forEach((b,i)=>{
        b.lang=i?en:locale;b.setAttribute('aria-label',text[i+1]);b.setAttribute('aria-pressed',String(b.dataset.locale===locale));
        b.disabled=lock;if(lock)b.title=text[5];else b.removeAttribute('title');
      });
      const note=messages.get(host);
      note.hidden=wanted===th||!relevant().length;
      note.firstChild.data=text[3];note.lastChild.textContent=text[4];note.lastChild.hidden=lock
    }
  }
  window.McsLocale=Object.freeze({add,routes,t,load,ready,get locale(){return locale},get packs(){return Array.from(loaded)}});
  window.addEventListener('hashchange',route);
  doc.addEventListener('DOMContentLoaded',()=>{
    if(isMain && !loaded.has('player'))failed.add('player');
    route();repaint();
  },{once:true});
  route();
})();
