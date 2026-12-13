// Public Firebase Web config. Authority is checked again by Rules on every protected read.
(() => {
  'use strict';
  const config={
    "apiKey": "AIzaSyDKCpsjuRfGnrSCbVbLipXZIzmdpoNBDXw",
    "appId": "1:68987375223:web:7defe1fabc83fcdfb9c072",
    "projectId": "web-soap-a7b43",
    "authDomain": "web-soap-a7b43.firebaseapp.com"
};
  const get = id => document.getElementById(id);
  const gate = get('gate'), heading = gate.querySelector('h1'), panel = get('panel');
  const form = gate.querySelector('form'), error = form.querySelector('p');
  let auth, db, revision = 0, off, dispose, timer, open = false, stopped = false;
  const checking = 'กำลังตรวจสอบสิทธิ์…', denied = 'ไม่มีสิทธิ์เข้าถึง', failed = 'ตรวจสอบสิทธิ์ไม่สำเร็จ';
  function issue(error){
    const code = error?.code;
    if(code === 'permission-denied') return denied;
    if(code === 'resource-exhausted' || code === 'auth/too-many-requests') return 'เกินขีดจำกัดการใช้งาน กรุณาลองใหม่ภายหลัง';
    if(code === 'unavailable' || code === 'deadline-exceeded' || code === 'auth/network-request-failed') return 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาตรวจสอบเครือข่าย';
    if(code === 'unauthenticated' || code?.startsWith('auth/')) return 'ยืนยันบัญชีไม่สำเร็จ กรุณาเข้าสู่ระบบอีกครั้ง';
    return failed;
  }
  function clear(){
    ++revision;
    clearTimeout(timer);
    off?.(); off = null;
    dispose?.(); dispose = null;
    panel.replaceChildren();
    form.reset(); error.textContent = '';
    form.hidden = true;
    if (open) {
      // Drop the SDK memory cache as well as all references held by the view.
      open = false; stopped = true;
      db.terminate().catch(()=>{});
    }
  }
  function message(text, user){
    gate.hidden = false;
    heading.textContent = text;
    get('out').hidden = !user || user.isAnonymous;
    get('login').hidden = text !== denied || !get('out').hidden;
    get('retry').hidden = text === checking || text === denied;
  }
  function lock(text){
    clear();
    message(text, auth?.currentUser);
  }
  function verify(user){
    clear();
    if(stopped && user && !user.isAnonymous){ location.reload(); return }
    const token = revision;
    const valid = () => token === revision && auth.currentUser?.uid === user.uid;
    if(!user || user.isAnonymous || !user.emailVerified){ message(denied,user); return }
    message(checking,user);
    const fail = e => { if(valid()) lock(issue(e)) };
    timer = setTimeout(()=>fail({code:'deadline-exceeded'}),15000);
    try{
      db = auth.app.firestore();
      // Never unlock on a cache hit or an optimistic local mutation.
      off = db.collection('admins').doc(user.uid).onSnapshot({includeMetadataChanges:true}, async snap => {
        if(!valid())return;
        if(snap.metadata.hasPendingWrites || snap.metadata.fromCache){
          if(open || snap.metadata.hasPendingWrites)fail({code:'unavailable'});
          return;
        }
        if(!snap.exists || snap.data().active !== true){ lock(denied); return }
        if(open)return;
        open = true;
        try{
          const {mount} = await import('./app.js');
          if(!valid())return;
          clearTimeout(timer);
          gate.hidden = true;
          dispose = mount(panel, db, valid, fail);
        }catch(e){fail(e)}
      },fail);
    } catch(e){fail(e)}
  }
  get('retry').onclick = () => location.reload();
  get('login').onclick = () => {
    form.hidden = false; get('login').hidden = true; form.querySelector('input').focus();
  };
  async function login(google){
    const token = revision;
    error.textContent = '';
    const buttons = form.querySelectorAll('button');
    buttons.forEach(b => b.disabled = true);
    const [email, password] = form.querySelectorAll('input');
    try{
      if(google) await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
      else await auth.signInWithEmailAndPassword(email.value.trim(),password.value);
    }catch(e){
      if(token === revision) error.textContent = issue(e);
    }finally{password.value = ''; buttons.forEach(b => b.disabled = false)}
  }
  form.onsubmit = e => {e.preventDefault();login(false)};
  get('google').onclick = () => login(true);
  get('out').onclick = async () => {
    clear();message(checking);
    try{await auth.signOut()}catch{lock(failed)}
  };
  window.addEventListener('offline',()=>lock(issue({code:'unavailable'})));
  window.addEventListener('pagehide',()=>{clear();message(checking)});
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
  try{
    auth = firebase.initializeApp(config,'mcs-online').auth();
    auth.languageCode = 'th';
    timer = setTimeout(()=>lock(failed),15000);
    auth.onAuthStateChanged(verify,e=>lock(issue(e)));
  }catch{lock(failed)}
})();
