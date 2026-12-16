/* MCS online account, served on the public clinical practice site. */
(function firebaseAccount(){
  'use strict';
  const mount=document.getElementById('mcs-online-account');
  if(!mount)return;
  // Firebase browser identifiers from the existing project's js/firebase-service.js.
  const config={
    "apiKey": "AIzaSyDKCpsjuRfGnrSCbVbLipXZIzmdpoNBDXw",
    "appId": "1:68987375223:web:7defe1fabc83fcdfb9c072",
    "projectId": "web-soap-a7b43",
    "authDomain": "web-soap-a7b43.firebaseapp.com"
};
  const sdkBase='https://www.gstatic.com/firebasejs/10.12.0/';
  const views=new Set(['login','register','reset']);
  let primary,auth,loading,busy=false,epoch=0,notice='';
  let linkedRouteNotice='';
  const linkSubjects=new WeakMap();
  const server={source:'server'};
  const current=()=>{if(location.hash==='#online-account')return 'login';const view=location.hash.replace(/^#online-/,'');return location.hash.startsWith('#online-')&&views.has(view)?view:null};
  const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const button=(id,label,subtle=false)=>`<button type="button" class="mcs-fb-btn${subtle?' secondary':''}" data-mcs-action="${id}">${label}</button>`;
  const link=(view,label)=>`<a href="#online-${view}">${label}</a>`;
  const announcementRef=app=>app.firestore().collection('mcs_announcements').doc('current');
  const signed=user=>Boolean(user?.uid&&user.email&&!user.isAnonymous);


  function publishIdentity(available,user=null){
    const account={subject:signed(user)?user.uid:null,ready:available,signedIn:signed(user),verified:Boolean(signed(user)&&user.emailVerified)};
    window.MCSOnlineAccountState=Object.freeze(account);
    window.dispatchEvent(new CustomEvent('mcs-online-state',{detail:account}));
  }
  function signalIdentity(user){
    publishIdentity(true,user);
  }

  function safeError(error){
    const code=String(error?.code||'');
    if(code==='auth/requires-recent-login')return 'กรุณายืนยันบัญชี Google เดิมอีกครั้ง แล้วกรอกรหัสผ่าน MCS ที่ต้องการตั้ง';
    if(code==='auth/user-mismatch'||code==='mcs/account-changed')return 'บัญชีที่ยืนยันไม่ตรงกับบัญชีที่เปิดแบบฟอร์ม กรุณาเปิดหน้าบัญชีใหม่';
    if(code==='auth/provider-already-linked')return 'บัญชีนี้มีรหัสผ่าน MCS แล้ว หากลืมรหัสผ่าน ให้เลือกตั้งรหัสผ่านใหม่ผ่านอีเมล';
    if(['auth/credential-already-in-use','auth/email-already-in-use','auth/account-exists-with-different-credential'].includes(code))return 'เพิ่มวิธีเข้าสู่ระบบนี้ไม่ได้ กรุณาใช้บัญชีเดิม หรือติดต่อเจ้าของโครงการ';
    if(code==='auth/too-many-requests')return 'มีการลองหลายครั้ง กรุณารอสักครู่แล้วลองใหม่';
    if(code==='auth/weak-password'||code==='auth/password-does-not-meet-requirements')return 'รหัสผ่านยังไม่ตรงตามข้อกำหนดของโครงการ ลองเพิ่มความยาวและใช้ตัวอักษรหลายรูปแบบ';
    if(code==='auth/invalid-email')return 'กรุณาตรวจรูปแบบอีเมลอีกครั้ง';
    if(['auth/invalid-credential','auth/invalid-login-credentials','auth/wrong-password','auth/user-not-found','auth/user-disabled'].includes(code))return 'เข้าสู่ระบบไม่ได้ กรุณาตรวจอีเมลและรหัสผ่านอีกครั้ง';
    if(code==='auth/operation-not-allowed'||code==='auth/unauthorized-domain'||code==='auth/invalid-api-key'||code==='auth/app-not-authorized')return 'ทางเข้าอีเมลของโครงการยังไม่พร้อม กรุณาลองอีกครั้งภายหลัง';
    if(code==='auth/network-request-failed'||code==='unavailable'||code==='mcs/offline')return 'ติดต่อ Firebase ไม่ได้ กรุณาตรวจการเชื่อมต่อแล้วลองอีกครั้ง';
    if(code==='auth/popup-blocked')return 'เบราว์เซอร์ปิดกั้นหน้าต่าง Google กรุณาอนุญาตหน้าต่างป๊อปอัปของเว็บไซต์นี้แล้วลองอีกครั้ง';
    if(code==='auth/popup-closed-by-user'||code==='auth/cancelled-popup-request')return 'ยังไม่ได้เข้าสู่ระบบด้วย Google คุณสามารถลองอีกครั้งหรือใช้อีเมลและรหัสผ่าน';
    if(code==='auth/web-storage-unsupported')return 'เบราว์เซอร์ไม่อนุญาตให้จดจำการเข้าสู่ระบบ กรุณาเปิดพื้นที่จัดเก็บสำหรับเว็บไซต์นี้';
    return 'ทำรายการไม่สำเร็จ กรุณาตรวจข้อมูลแล้วลองอีกครั้ง';
  }

  function loadScript(filename){
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=sdkBase+filename;
      script.crossOrigin='anonymous';
      const fail=()=>{clearTimeout(timer);script.remove();reject(Object.assign(Error(),{code:'mcs/offline'}))};
      const timer=setTimeout(fail,15000);
      script.onload=()=>{clearTimeout(timer);resolve()};
      script.onerror=fail;
      document.head.append(script);
    });
  }
  async function initialize(){
    if(!window.firebase?.initializeApp)await loadScript('firebase-app-compat.js');
    const sdk=window.firebase;
    if(!sdk.auth)await loadScript('firebase-auth-compat.js');
    primary=sdk.apps.find(a=>a.name==='mcs-online')||sdk.initializeApp(config,'mcs-online');
    auth=primary.auth();
    auth.languageCode='th';
    await auth.setPersistence(sdk.auth.Auth.Persistence.LOCAL);
    await new Promise((resolve,reject)=>{
      let first=true;
      auth.onAuthStateChanged(user=>{
        signalIdentity(user);
        hideAdmin();
        if(first){first=false;resolve();return}
        if(!busy&&current())refresh();
      },reject);
    });
  }
  function ready(){
    if(!loading)loading=initialize().catch(error=>{loading=null;throw error});
    return loading;
  }
  let firestoreLoading;
  async function database(){
    if(!window.firebase.firestore){
      if(!firestoreLoading)firestoreLoading=loadScript('firebase-firestore-compat.js').catch(error=>{firestoreLoading=null;throw error});
      await firestoreLoading;
    }
  }
  window.mcsDatabaseReady = async function () {
    await ready();
    await database();
    return primary;
  };
  async function currentNotice(){
    await database();
    const doc=await announcementRef(primary).get(server);
    if(doc.metadata?.fromCache||doc.metadata?.hasPendingWrites)throw Object.assign(Error(),{code:'mcs/offline'});
    if(!doc.exists)return null;
    const data=doc.data();
    return {title:String(data.title||''),body:String(data.body||'')};
  }

  function loginForm(view){
    const reg=view==='register',reset=view==='reset';
    const title=reg?'สร้างบัญชีผู้เรียน':reset?'ขออีเมลตั้งรหัสผ่านใหม่':'เข้าสู่ระบบผู้เรียน';
    const desc=reg?'ใช้อีเมลที่เปิดอ่านได้ เพื่อรับลิงก์ยืนยันบัญชี':reset?'กรอกอีเมลที่ใช้สมัคร ระบบจะส่งวิธีตั้งรหัสผ่านใหม่ให้หากบัญชีรองรับ':'ใช้บัญชีเดียวกันเข้าสู่ MCS ได้จากอุปกรณ์ของคุณ';
    return `<h1>${title}</h1><p class="mcs-fb-muted">${desc}</p>
      <form method="post" data-mcs-form="${view}">
      <label>อีเมล<input type="email" name="email" maxlength="254" required autocomplete="section-learner username" autocapitalize="none" spellcheck="false"></label>
      ${reset?'':`<label>${reg?'ตั้งรหัสผ่าน':'รหัสผ่าน'}<input type="password" name="password" ${reg?'minlength="10" aria-describedby="mcs-fb-passhint"':''} required maxlength="128" autocomplete="section-learner ${reg?'new-password':'current-password'}"></label>`}
      ${reg?'<small id="mcs-fb-passhint">ใช้รหัสผ่านอย่างน้อย 10 ตัวอักษร</small>':''}
      <p class="mcs-fb-error" role="alert"></p>
      <button type="submit" class="mcs-fb-btn">${reset?'ส่งลิงก์ตั้งรหัสผ่าน':title}</button>
      </form>${view==='login'?button('google','เข้าสู่ระบบด้วย Google',true):''}<nav class="mcs-fb-links" aria-label="ตัวเลือกบัญชี">
      ${view==='login'?link('register','สร้างบัญชีผู้เรียน')+link('reset','ลืมรหัสผ่าน'):link('login','ทางเข้าผู้เรียน')}</nav>`;
  }
  function googleWithoutPassword(user){
    const providers=user?.providerData;
    return signed(user)&&user.emailVerified&&Array.isArray(providers)&&providers.some(p=>p.providerId==='google.com')&&!providers.some(p=>p.providerId==='password');
  }
  function passwordLinkSection(user){
    if(!googleWithoutPassword(user))return '';
    return `<section class="mcs-fb-notice"><h2>การเข้าสู่ระบบด้วยรหัสผ่าน MCS</h2>
      <p>เพิ่มรหัสผ่านเฉพาะ MCS ให้บัญชี Google ที่คุณใช้ ประวัติการเรียนจะอยู่กับบัญชีเดิม</p>
      <button class="mcs-fb-btn secondary" type="button" data-mcs-action="open-password-link" aria-expanded="false" aria-controls="mcs-link-pass">ตั้งรหัสผ่าน MCS</button>
      <form id="mcs-link-pass" method="post" data-mcs-form="link-password" hidden>
      <label>อีเมลบัญชีที่ยืนยันแล้ว<input type="email" readonly autocomplete="section-link username" value="${escape(user.email)}"></label>
      <label>รหัสผ่าน MCS ใหม่ (อย่างน้อย 10 ตัวอักษร)<input name="password" type="password" required minlength="10" maxlength="128" autocomplete="section-link new-password"></label>
      ${button('suggest-password','สุ่มรหัสผ่านให้ฉัน',true)}
      <div data-mcs-suggested hidden><label>รหัสที่สุ่มไว้ในหน้านี้<input type="text" readonly dir="ltr" autocomplete="off" spellcheck="false" data-mcs-suggestion></label>
      <div class="mcs-fb-actions">${button('copy-password','คัดลอกรหัส',true)}${button('download-password','บันทึกรหัสลงเครื่อง',true)}</div>
      <small>ไฟล์มีรหัสผ่าน เก็บไว้ในเครื่องที่คุณควบคุม จากนั้นกรอกรหัสยืนยันและกด “บันทึกรหัสผ่าน MCS” เพื่อเปิดใช้งาน</small><p data-mcs-copy-status role="status"></p></div>
      <label>ยืนยันรหัสผ่าน MCS อีกครั้ง<input type="password" name="confirm" minlength="10" maxlength="128" autocomplete="section-link new-password" required></label>
      <p class="mcs-fb-muted">บันทึกรหัสในที่ปลอดภัย เมื่อตั้งสำเร็จ ระบบจะออกจากบัญชีเพื่อให้คุณเข้าสู่ระบบด้วยรหัสที่ตั้งเอง</p>
      <p class="mcs-fb-error" role="alert"></p><button type="button" class="mcs-fb-btn secondary" data-mcs-action="reauth-google" hidden>ยืนยันบัญชี Google เดิมอีกครั้ง</button>
      <button type="submit" class="mcs-fb-btn">บันทึกรหัสผ่าน MCS</button></form></section>`;
  }
  function verification(user){
    return `<div class="mcs-fb-identity"><b translate="no" lang="en-US">${escape(user.email)}</b><span class="mcs-fb-badge ${user.emailVerified?'verified':''}">${user.emailVerified?'ยืนยันอีเมลแล้ว':'รอยืนยันอีเมล'}</span></div>`;
  }
  const lang=value=>/[ก-๛]/.test(value)?'th-TH':'en-US';
  function announcement(text){
    return `<section class="mcs-fb-notice"><h2>ประกาศจากโครงการ</h2>${text?`<h3 translate="no" lang="${lang(text.title)}">${escape(text.title)}</h3><p translate="no" lang="${lang(text.body)}">${escape(text.body)}</p>`:'<p>ยังไม่มีประกาศ</p>'}</section>`;
  }
  function card(markup){
    mount.innerHTML=`<div class="mcs-fb-card"><p class="mcs-fb-eyebrow">MCS · บัญชีออนไลน์</p>
      ${notice?`<p class="mcs-fb-status" role="status">${escape(notice)}</p>`:''}${markup}
      <p class="mcs-fb-foot">บัญชีนี้เชื่อมกับ Firebase ของโครงการ ประวัติที่ฝึกก่อนเข้าสู่ระบบบนอุปกรณ์นี้เก็บแยกต่างหาก</p></div>`;
  }
  // The link is a convenience only (the admin page checks the role itself). Each check asks the server again;
  // a newer check, an account change or any doubt leaves it hidden.
  let adminRun=0,recheckAdmin=null;
  function hideAdmin(){adminRun++;recheckAdmin=null;const entry=mount.querySelector('[data-mcs-admin]');if(entry)entry.hidden=true}
  async function adminLink(uid,valid){
    const run=++adminRun;let ok=false;
    // Hidden while the server is asked again; only a fresh confirmation for the same signed-in account shows it.
    const shown=mount.querySelector('[data-mcs-admin]');if(shown)shown.hidden=true;
    try{
      const same=()=>{const now=auth.currentUser;return run===adminRun&&valid()&&now?.uid===uid&&now.emailVerified===true};
      if(!same())return;
      await database();
      // The account or the request may have changed while the database script loaded: do not ask for the old account.
      if(!same())return;
      const doc=await primary.firestore().collection('admins').doc(uid).get(server);
      ok=!doc.metadata?.fromCache&&!doc.metadata?.hasPendingWrites&&doc.exists&&doc.data()?.active===true;
    }finally{
      const user=auth.currentUser,entry=mount.querySelector('[data-mcs-admin]');
      if(run===adminRun&&entry&&valid())entry.hidden=!(ok&&user?.uid===uid&&user.emailVerified===true);
    }
  }
  async function refresh(){
    const version=++epoch,view=current();
    recheckAdmin=null;
    mount.hidden=!view;
    if(!view){mount.replaceChildren();return}
    const valid=()=>version===epoch&&view===current();
    const paint=markup=>{if(valid())card(markup)};
    paint('<p role="status">กำลังตรวจสอบบัญชีกับ Firebase…</p>');
    try{
      await ready();
      if(!valid())return;
      const user=auth.currentUser;
      if(view==='reset'||!signed(user)){paint(loginForm(view));return}
      // Render Auth independently from Firestore availability.
      const uid=user.uid;
      paint(`<h1>บัญชีผู้เรียน MCS</h1>${verification(user)}${!user.emailVerified?'<p>กดลิงก์ในอีเมลยืนยัน แล้วกลับมาตรวจสถานะบัญชี</p>':''}
        <section class="mcs-fb-notice"><h2>เคสผู้ป่วยที่เคยฝึก</h2><a href="#progress">ความก้าวหน้าและบัตรทบทวน</a> · <a href="#training">เลือกเคส</a></section>
        <div class="mcs-fb-actions">${!user.emailVerified?button('verify','ส่งอีเมลยืนยัน'):''}${button('refresh','ตรวจสถานะบัญชี',true)}${button('signout','ออกจากระบบ',true)}</div>
        ${passwordLinkSection(user)}
        <div data-mcs-announcement aria-live="polite">กำลังโหลดประกาศ…</div><nav class="mcs-fb-links">${link('reset','ตั้งรหัสผ่านใหม่')}<a href="./admin/" data-mcs-admin hidden>เปิดหน้าผู้ดูแลระบบ</a></nav>`);
      const slot=mount.querySelector('[data-mcs-announcement]');
      const linkForm=mount.querySelector('[data-mcs-form="link-password"]');
      if(linkForm)linkSubjects.set(linkForm,{uid:user.uid,email:user.email});
      // The admin console link is shown only after the server confirms this account is an active admin.
      if(user.emailVerified){recheckAdmin=()=>adminLink(uid,valid);recheckAdmin().catch(()=>{})}

      if(slot){
        try{const item=await currentNotice();if(valid()&&auth.currentUser?.uid===uid)slot.innerHTML=announcement(item)}
        catch{if(valid())slot.textContent='ประกาศจากโครงการยังไม่พร้อมใช้งาน'}
      }
    }catch(error){paint(`<h1>บัญชีออนไลน์ MCS</h1><p role="alert">${escape(safeError(error))}</p>${button('refresh','ลองเชื่อมต่อใหม่')}`)}
  }

  async function addPassword(form,data){
    const password=String(data.get('password')||'');
    if(password.length<10||password.length>128||password!==data.get('confirm')){
      form.querySelector('.mcs-fb-error').textContent='กรุณาใส่รหัสผ่าน 10–128 ตัวอักษรให้ตรงกันทั้งสองช่อง';
      form.elements.confirm.focus();
      return false;
    }
    const subject=linkSubjects.get(form),user=auth.currentUser;
    const same=()=>subject&&user?.uid===subject.uid&&auth.currentUser?.uid===subject.uid&&user.email===subject.email;
    const changed=()=>Object.assign(Error(),{code:'mcs/account-changed'});
    if(!same())throw changed();
    await user.reload();
    const token=await user.getIdTokenResult(true);
    if(!same())throw changed();
    if(user.providerData?.some(p=>p.providerId==='password'))throw Object.assign(Error(),{code:'auth/provider-already-linked'});
    if(!googleWithoutPassword(user)||token.claims.email_verified!==true||token.claims.firebase?.sign_in_provider!=='google.com')throw changed();
    const credential=window.firebase.auth.EmailAuthProvider.credential(user.email,password);
    const result=await user.linkWithCredential(credential);
    if(!same()||result.user?.uid!==subject.uid)throw changed();
    form.reset();
    await auth.signOut();
    linkedRouteNotice='ตั้งรหัสผ่าน MCS แล้ว กรุณาเข้าสู่ระบบด้วยอีเมลเดิมและรหัสผ่านที่เพิ่งตั้ง';
    location.hash='online-login';
  }
  async function submit(form){
    const operation=form.dataset.mcsForm;
    const data=new FormData(form);
    if(operation==='link-password')return addPassword(form,data);
    const email=String(data.get('email')||'').trim();
    if(operation==='reset'){
      try{await auth.sendPasswordResetEmail(email)}
      catch(error){if(!['auth/user-not-found','auth/invalid-credential'].includes(error?.code))throw error}
      notice='หากมีบัญชีที่รองรับอีเมลนี้ คุณจะได้รับลิงก์ตั้งรหัสผ่านใหม่';
      return;
    }
    const password=String(data.get('password')||'');
    if(operation==='register'){
      const {user}=await auth.createUserWithEmailAndPassword(email,password);
      try{await user.sendEmailVerification();notice='สร้างบัญชีแล้ว กรุณาเปิดอีเมลเพื่อยืนยันบัญชี'}
      catch{notice='สร้างบัญชีแล้ว คุณกดส่งอีเมลยืนยันอีกครั้งด้านล่างได้'}
      return;
    }
    await auth.signInWithEmailAndPassword(email,password);
    notice='';
  }
  async function operate(element,task){
    if(busy)return;
    busy=true;
    notice='';
    const view=current(),form=element.closest('form');
    const controls=[...mount.querySelectorAll('button')];
    controls.forEach(b=>b.disabled=true);
    if(form)form.querySelector('.mcs-fb-error').textContent='';
    try{await ready();const result=await task();if(result!==false&&view===current())await refresh()}
    catch(error){
      if(view!==current())return;
      if(form&&form.isConnected){
        form.querySelector('.mcs-fb-error').textContent=safeError(error);
        if(form.dataset.mcsForm==='link-password'){
          form.reset();form.querySelector('[data-mcs-suggested]').hidden=true;
          form.querySelector('[data-mcs-action="reauth-google"]').hidden=error?.code!=='auth/requires-recent-login';
        }
        const password=form.elements.password;if(password){password.value='';password.focus()}
      }
      else{notice=safeError(error);await refresh()}
    }finally{busy=false;controls.forEach(b=>b.disabled=false)}
  }
  // The browser still checks all native constraints. Report only the first invalid
  // field in the form's existing alert so its message follows the selected language.
  let reporting=false;
  mount.addEventListener('invalid',e=>{
    const field=e.target, form=field.closest('[data-mcs-form]');
    if(!form)return;
    const alert=form.querySelector('.mcs-fb-error'), state=field.validity;
    if(!alert||!state)return;
    e.preventDefault();
    if(reporting)return;
    reporting=true;
    queueMicrotask(()=>{reporting=false});
    alert.textContent=state.tooLong?'ข้อความยาวเกินจำนวนอักขระที่กำหนด':
      state.typeMismatch?'กรุณาตรวจรูปแบบอีเมลอีกครั้ง':
      state.tooShort?'ใช้รหัสผ่านอย่างน้อย 10 ตัวอักษร':
      field.name==='email'?'กรุณากรอกอีเมล':field.name==='confirm'?'กรุณายืนยันรหัสผ่าน':'กรุณากรอกรหัสผ่าน';
    field.focus();
  },true);
  mount.addEventListener('submit',e=>{
    const form=e.target.closest('[data-mcs-form]');
    if(!form)return;
    e.preventDefault();
    operate(form,()=>submit(form));
  });
  mount.addEventListener('input',e=>{
    if(!e.target.matches('[data-mcs-form="link-password"] [name="password"]'))return;
    const form=e.target.form,suggestion=form.querySelector('[data-mcs-suggestion]');
    if(e.target.value!==suggestion.value){
      suggestion.value='';form.querySelector('[data-mcs-suggested]').hidden=true;
    }
  });
  mount.addEventListener('click',e=>{
    const target=e.target.closest('[data-mcs-action]');
    if(!target)return;
    const localAction=target.dataset.mcsAction;
    if(localAction==='open-password-link'){
      const form=mount.querySelector('#mcs-link-pass');
      if(form){form.hidden=false;target.setAttribute('aria-expanded','true');form.elements.password.focus()}
      return;
    }
    if(['suggest-password','copy-password','download-password'].includes(localAction)){
      const form=target.closest('form'),suggestion=form.querySelector('[data-mcs-suggestion]');
      if(localAction==='suggest-password'){
        const bytes=crypto.getRandomValues(new Uint8Array(24));
        suggestion.value='Aa7!'+btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_');
        form.elements.password.value=suggestion.value;form.elements.confirm.value='';
        form.querySelector('[data-mcs-suggested]').hidden=false;
        form.querySelector('[data-mcs-copy-status]').textContent='บันทึกรหัสนี้แล้วกรอกซ้ำในช่องยืนยัน';
      }else if(localAction==='download-password'){
        const account=auth?.currentUser,subject=linkSubjects.get(form),candidate=suggestion.value;
        const status=form.querySelector('[data-mcs-copy-status]');
        if(!subject||!account?.emailVerified||account.uid!==subject.uid||account.email!==subject.email||!candidate||candidate!==form.elements.password.value){
          suggestion.value='';form.querySelector('[data-mcs-suggested]').hidden=true;return;
        }
        if(form.elements.confirm.value&&form.elements.confirm.value!==candidate){
          status.textContent='กรุณาตรวจรหัสในช่องยืนยันให้ตรงกับรหัสที่สุ่มไว้';form.elements.confirm.focus();return;
        }
        const accountUrl=new URL(location.href);
        accountUrl.search='';
        accountUrl.hash='online-login';
        const text=(key,th)=>window.McsLocale?.t('account.'+key)||th;
        const content=[text('fileTitle','MCS — ข้อมูลเข้าสู่ระบบส่วนตัว'),text('fileEmail','อีเมล:')+' '+subject.email,text('filePassword','รหัสผ่าน MCS ที่สุ่มไว้:')+' '+candidate,text('fileLogin','หน้าเข้าสู่ระบบ:')+' '+accountUrl.href,'',
          text('fileHint','รหัสนี้จะใช้ได้เมื่อคุณกรอกยืนยัน แล้วกด “บันทึกรหัสผ่าน MCS” บนหน้าบัญชีสำเร็จ'),
          text('filePrivacy','เก็บไฟล์นี้ไว้ในที่ส่วนตัว')].join('\r\n');
        const url=URL.createObjectURL(new Blob(['\uFEFF',content],{type:'text/plain;charset=utf-8'}));
        const download=document.createElement('a');download.href=url;download.download='MCS-account.txt';
        document.body.append(download);download.click();download.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
        status.textContent='เริ่มดาวน์โหลดไฟล์แล้ว กด “บันทึกรหัสผ่าน MCS” เมื่อยืนยันรหัสเรียบร้อย';
      }else{
        const status=form.querySelector('[data-mcs-copy-status]');
        if(navigator.clipboard?.writeText)navigator.clipboard.writeText(suggestion.value).then(()=>{status.textContent='คัดลอกรหัสแล้ว'}).catch(()=>{suggestion.select();status.textContent='เลือกรหัสแล้ว กรุณาคัดลอกด้วยตนเอง'});
        else{suggestion.select();status.textContent='เลือกรหัสแล้ว กรุณาคัดลอกด้วยตนเอง'}
      }
      return;
    }
    operate(target,async()=>{
      const action=target.dataset.mcsAction;
      if(action==='signout'){await auth.signOut();notice='ออกจากระบบแล้ว'}
      else if(action==='google'){await auth.signInWithPopup(new window.firebase.auth.GoogleAuthProvider())}
      else if(action==='reauth-google'){
        const form=target.closest('form'),subject=linkSubjects.get(form),user=auth.currentUser;
        if(!subject||user?.uid!==subject.uid)throw Object.assign(Error(),{code:'mcs/account-changed'});
        const result=await user.reauthenticateWithPopup(new window.firebase.auth.GoogleAuthProvider());
        if(result.user?.uid!==subject.uid||auth.currentUser?.uid!==subject.uid)throw Object.assign(Error(),{code:'mcs/account-changed'});
        target.hidden=true;
        form.querySelector('.mcs-fb-error').textContent='ยืนยันบัญชีแล้ว กรุณากรอกรหัสผ่าน MCS ที่ต้องการตั้งอีกครั้ง';
        form.elements.password.focus();return false;
      }
      else if(action==='verify'){if(!signed(auth.currentUser))return;await auth.currentUser.sendEmailVerification();notice='ส่งอีเมลยืนยันแล้ว กรุณาตรวจกล่องจดหมายและจดหมายขยะ'}
      else if(action==='refresh'&&signed(auth.currentUser)){await auth.currentUser.reload();await auth.currentUser.getIdToken(true);signalIdentity(auth.currentUser)}
    });
  });
  window.addEventListener('hashchange',()=>{notice=current()==='login'?linkedRouteNotice:'';linkedRouteNotice='';refresh()});
  window.addEventListener('pageshow',e=>{if(e.persisted&&current())refresh()});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&recheckAdmin)recheckAdmin().catch(()=>{})});
  publishIdentity(false);
  if(current())refresh();
  else ready().catch(()=>publishIdentity(false));
})();

