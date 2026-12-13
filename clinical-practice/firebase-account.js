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
  const views=new Set(['login','admin','register','reset']);
  let primary,auth,loading,busy=false,epoch=0,notice='';
  let identityRevision=0,progressRevision=0;
  const exercises=new Set(['lab-conflicting-fields','ple-identify-evidence','chart-deidentify','skills-search','skills-rash-sequence','ple-clinic-bp-follow-up','cases-alcohol-clock','lab-two-prescribers']);
  let nextGuard=0;
  let linkedRouteNotice='',requirePasswordFor='';
  const linkSubjects=new WeakMap();
  const server={source:'server'};
  const current=()=>{if(location.hash==='#online-account')return 'login';const view=location.hash.replace(/^#online-/,'');return location.hash.startsWith('#online-')&&views.has(view)?view:null};
  const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const button=(id,label,subtle=false)=>`<button type="button" class="mcs-fb-btn${subtle?' secondary':''}" data-mcs-action="${id}">${label}</button>`;
  const link=(view,label)=>`<a href="#online-${view}">${label}</a>`;
  const announcementRef=app=>app.firestore().collection('mcs_announcements').doc('current');
  const signed=user=>Boolean(user?.uid&&user.email&&!user.isAnonymous);
  const readingRef=user=>primary.firestore().collection('mcs_profiles').doc(user.uid).collection('clinical_v2');
  let readingState={completedIds:[],available:false},readingOwner=null;
  function publishIdentity(available,user=null,isAdmin=false){
    const account={subject:signed(user)?user.uid:null,ready:available,signedIn:signed(user),verified:Boolean(signed(user)&&user.emailVerified),isAdmin:isAdmin===true};
    window.MCSOnlineAccountState=Object.freeze(account);
    window.dispatchEvent(new CustomEvent('mcs-online-state',{detail:account}));
  }
  function publishReading(completedIds,available,reset=false){
    readingState={completedIds:[...completedIds],available};
    window.dispatchEvent(new CustomEvent('mcs:reading-progress',{detail:{completedIds:[...completedIds],signedIn:signed(auth?.currentUser),available,reset}}));
    const slot=mount.querySelector('[data-mcs-reading]');
    if(slot)slot.textContent=available?'เคสฝึกที่บันทึกแล้ว '+completedIds.length+' / '+exercises.size+' เคส':'ยังตรวจสอบประวัติเคสฝึกจากบัญชีไม่ได้';
  }
  async function fetchReading(user){
    const version=++progressRevision;
    try{
      await database();
      const snap=await readingRef(user).get(server);
      if(snap.metadata?.fromCache||snap.metadata?.hasPendingWrites)throw Error();
      const ids=snap.docs.filter(doc=>exercises.has(doc.id)).map(doc=>doc.id);
      if(version===progressRevision&&auth?.currentUser?.uid===user.uid)publishReading(ids,true);
    }catch{if(version===progressRevision&&auth?.currentUser?.uid===user.uid)publishReading(readingState.completedIds,false)}
  }
  function signalIdentity(user){
    const version=++identityRevision;
    ++progressRevision;
    publishIdentity(true,user);
    const owner=signed(user)?user.uid:null;
    if(owner!==readingOwner||!owner){readingOwner=owner;publishReading([],false,true)}
    if(!signed(user))return;
    fetchReading(user);
    if(user.emailVerified&&current()!=='admin'){
      serverRole(primary,user).then(admin=>{
        if(version===identityRevision&&auth?.currentUser?.uid===user.uid)publishIdentity(true,user,admin);
      }).catch(()=>{});
    }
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
    if(code==='auth/operation-not-allowed'||code==='auth/unauthorized-domain'||code==='auth/invalid-api-key'||code==='auth/app-not-authorized')return 'ทางเข้าอีเมลของโครงการยังไม่พร้อม กรุณาติดต่อผู้ดูแลระบบ';
    if(code==='auth/network-request-failed'||code==='unavailable'||code==='mcs/offline')return 'ติดต่อ Firebase ไม่ได้ กรุณาตรวจการเชื่อมต่อแล้วลองอีกครั้ง';
    if(code==='auth/popup-blocked')return 'เบราว์เซอร์ปิดกั้นหน้าต่าง Google กรุณาอนุญาตหน้าต่างป๊อปอัปของเว็บไซต์นี้แล้วลองอีกครั้ง';
    if(code==='auth/popup-closed-by-user'||code==='auth/cancelled-popup-request')return 'ยังไม่ได้เข้าสู่ระบบด้วย Google คุณสามารถลองอีกครั้งหรือใช้อีเมลและรหัสผ่าน';
    if(code==='permission-denied'||code==='mcs/denied')return 'ยืนยันสิทธิ์ผู้ดูแลสำหรับบัญชีนี้ไม่ได้ คุณยังใช้ทางเข้าผู้เรียนได้';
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
  async function serverRole(app,user){
    if(!signed(user))return false;
    await user.reload();
    const token=await user.getIdTokenResult(true);
    if(!user.emailVerified||token.claims.email_verified!==true||token.claims.firebase?.sign_in_provider!=='password')return false;
    if(token.claims.mcsAdmin===true)return true;
    await database();
    try{
      const grant=await app.firestore().collection('mcs_roles').doc(user.uid).get(server);
      return !grant.metadata?.fromCache&&!grant.metadata?.hasPendingWrites&&grant.exists&&grant.data()?.role==='admin';
    }catch(error){
      if(error?.code==='permission-denied')return false;
      throw error;
    }
  }
  async function currentNotice(){
    await database();
    const doc=await announcementRef(primary).get(server);
    if(doc.metadata?.fromCache||doc.metadata?.hasPendingWrites)throw Object.assign(Error(),{code:'mcs/offline'});
    if(!doc.exists)return null;
    const data=doc.data();
    return {title:String(data.title||''),body:String(data.body||'')};
  }

  function loginForm(view){
    const admin=view==='admin',reg=view==='register',reset=view==='reset';
    const title=admin?'เข้าสู่ระบบผู้ดูแล':reg?'สร้างบัญชีผู้เรียน':reset?'ขออีเมลตั้งรหัสผ่านใหม่':'เข้าสู่ระบบผู้เรียน';
    const desc=admin?'ใช้อีเมลที่ยืนยันแล้วและได้รับสิทธิ์ผู้ดูแลจากโครงการ':reg?'ใช้อีเมลที่เปิดอ่านได้ เพื่อรับลิงก์ยืนยันบัญชี':reset?'กรอกอีเมลที่ใช้สมัคร ระบบจะส่งวิธีตั้งรหัสผ่านใหม่ให้หากบัญชีรองรับ':'ใช้บัญชีเดียวกันเข้าสู่ MCS ได้จากอุปกรณ์ของคุณ';
    return `<h1>${title}</h1><p class="mcs-fb-muted">${desc}</p>
      <form method="post" data-mcs-form="${view}">
      <label>อีเมล<input type="email" name="email" maxlength="254" required autocomplete="section-${admin?'staff':'learner'} username" autocapitalize="none" spellcheck="false"></label>
      ${reset?'':`<label>${reg?'ตั้งรหัสผ่าน':'รหัสผ่าน'}<input type="password" name="password" ${reg?'minlength="10" aria-describedby="mcs-fb-passhint"':''} required maxlength="128" autocomplete="section-${admin?'staff':'learner'} ${reg?'new-password':'current-password'}"></label>`}
      ${reg?'<small id="mcs-fb-passhint">ใช้รหัสผ่านอย่างน้อย 10 ตัวอักษร</small>':''}
      <p class="mcs-fb-error" role="alert"></p>
      <button type="submit" class="mcs-fb-btn">${reset?'ส่งลิงก์ตั้งรหัสผ่าน':title}</button>
      </form>${view==='login'?button('google','เข้าสู่ระบบด้วย Google',true):''}<nav class="mcs-fb-links" aria-label="ตัวเลือกบัญชี">
      ${view==='login'?link('register','สร้างบัญชีผู้เรียน')+link('reset','ลืมรหัสผ่าน')+link('admin','ทางเข้าผู้ดูแล'):link('login',admin?'ใช้บัญชี Google เดิมเพื่อตั้งรหัสผ่าน MCS':'ทางเข้าผู้เรียน')+(admin?link('reset','ลืมรหัสผ่าน'):'')}</nav>`;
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
      <p class="mcs-fb-muted">บันทึกรหัสในที่ปลอดภัย เมื่อตั้งสำเร็จ ระบบจะออกจากบัญชีเพื่อให้คุณเข้าทางผู้ดูแลด้วยรหัสที่ตั้งเอง</p>
      <p class="mcs-fb-error" role="alert"></p><button type="button" class="mcs-fb-btn secondary" data-mcs-action="reauth-google" hidden>ยืนยันบัญชี Google เดิมอีกครั้ง</button>
      <button type="submit" class="mcs-fb-btn">บันทึกรหัสผ่าน MCS</button></form></section>`;
  }
  function verification(user){
    return `<div class="mcs-fb-identity"><b>${escape(user.email)}</b><span class="mcs-fb-badge ${user.emailVerified?'verified':''}">${user.emailVerified?'ยืนยันอีเมลแล้ว':'รอยืนยันอีเมล'}</span></div>`;
  }
  function announcement(text){
    return `<section class="mcs-fb-notice"><h2>ประกาศจากโครงการ</h2>${text?`<h3>${escape(text.title)}</h3><p>${escape(text.body)}</p>`:'<p>ยังไม่มีประกาศ</p>'}</section>`;
  }
  function editor(text){
    return `<section class="mcs-fb-notice"><h2>ประกาศถึงผู้เรียน</h2><p>ประกาศที่เผยแพร่จะแสดงแก่ผู้เรียนที่เข้าสู่ระบบ</p>
      <form method="post" data-mcs-form="announce"><label>หัวข้อประกาศ<input name="title" maxlength="120" required value="${escape(text?.title)}"></label>
      <label>ข้อความประกาศ<textarea name="body" maxlength="2000" required rows="4">${escape(text?.body)}</textarea></label><p class="mcs-fb-error" role="alert"></p>
      <button type="submit" class="mcs-fb-btn">เผยแพร่ประกาศ</button></form></section>`;
  }
  function card(markup){
    mount.innerHTML=`<div class="mcs-fb-card"><p class="mcs-fb-eyebrow" lang="en-US">MCS · ONLINE ACCOUNT</p>
      ${notice?`<p class="mcs-fb-status" role="status">${escape(notice)}</p>`:''}${markup}
      <p class="mcs-fb-foot">บัญชีนี้เชื่อมกับ Firebase ของโครงการ ประวัติการฝึกในพื้นที่ทดลองบนอุปกรณ์นี้เก็บแยกต่างหาก</p></div>`;
  }
  async function refresh(){
    const version=++epoch,view=current();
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
      if(view==='admin'){
        let allowed;
        try{allowed=requirePasswordFor!==user.uid&&await serverRole(primary,user)}catch(error){paint(`<h1>พื้นที่ผู้ดูแล</h1>${verification(user)}<p role="alert">${escape(safeError(error))}</p>${button('refresh','ลองอีกครั้ง')}${link('login','กลับบัญชีผู้เรียน')}`);return}
        if(!valid()||auth.currentUser?.uid!==user.uid)return;
        publishIdentity(true,user,allowed);
        if(!allowed){
          paint(`${verification(user)}<p class="mcs-fb-status">กรุณายืนยันด้วยอีเมลและรหัสผ่าน Firebase ของบัญชีที่โครงการให้สิทธิ์ผู้ดูแล</p>${loginForm(view)}`);
          return;
        }
        let tools;
        try{tools=editor(await currentNotice())}catch{tools='<p class="mcs-fb-status">พื้นที่ประกาศยังไม่พร้อม กรุณาให้เจ้าของโครงการตรวจการเชื่อมต่อและสิทธิ์ของ Firestore</p>'}
        paint(`<h1>พื้นที่ผู้ดูแล MCS</h1>${verification(user)}<p class="mcs-fb-muted">ตรวจสอบสิทธิ์ผู้ดูแลกับโครงการแล้ว</p>${tools}<div class="mcs-fb-actions">${button('refresh','ตรวจสิทธิ์อีกครั้ง',true)}${button('signout','ออกจากระบบ',true)}</div>`);
        return;
      }
      // Render Auth independently from Firestore availability.
      const uid=user.uid;
      paint(`<h1>บัญชีผู้เรียน MCS</h1>${verification(user)}${!user.emailVerified?'<p>กดลิงก์ในอีเมลยืนยัน แล้วกลับมาตรวจสถานะบัญชี</p>':''}
        <section class="mcs-fb-notice"><h2>เคสผู้ป่วยที่เคยฝึก</h2><p data-mcs-reading aria-live="polite">${readingState.available?'เคสฝึกที่บันทึกแล้ว '+readingState.completedIds.length+' / '+exercises.size+' เคส':'กำลังตรวจสอบประวัติเคสฝึก…'}</p><a href="#training">เริ่มชุดฝึกเคสผู้ป่วย</a> · <a href="#library">เลือกฝึกทีละเคส</a></section>
        <div class="mcs-fb-actions">${!user.emailVerified?button('verify','ส่งอีเมลยืนยัน'):''}${button('refresh','ตรวจสถานะบัญชี',true)}${button('signout','ออกจากระบบ',true)}</div>
        ${passwordLinkSection(user)}
        <div data-mcs-announcement aria-live="polite">กำลังโหลดประกาศ…</div><nav class="mcs-fb-links">${link('admin','ทางเข้าผู้ดูแล')}${link('reset','ตั้งรหัสผ่านใหม่')}</nav>`);
      const slot=mount.querySelector('[data-mcs-announcement]');
      const linkForm=mount.querySelector('[data-mcs-form="link-password"]');
      if(linkForm)linkSubjects.set(linkForm,{uid:user.uid,email:user.email});
      fetchReading(user);
      if(slot){
        try{const item=await currentNotice();if(valid()&&auth.currentUser?.uid===uid)slot.innerHTML=announcement(item)}
        catch{if(valid())slot.textContent='ประกาศจากโครงการยังไม่พร้อมใช้งาน'}
      }
    }catch(error){paint(`<h1>บัญชีออนไลน์ MCS</h1><p role="alert">${escape(safeError(error))}</p>${button('refresh','ลองเชื่อมต่อใหม่')}`)}
  }

  async function adminSignIn(email,password){
    // A failed privileged sign-in must not replace an existing learner session.
    const probe=window.firebase.initializeApp(config,'mcs-access-check-'+(++nextGuard));
    const probeAuth=probe.auth();
    try{
      await probeAuth.setPersistence(window.firebase.auth.Auth.Persistence.NONE);
      const {user}=await probeAuth.signInWithEmailAndPassword(email,password);
      if(!await serverRole(probe,user))throw Object.assign(Error(),{code:'mcs/denied'});
      await auth.updateCurrentUser(user);
      requirePasswordFor='';
    }finally{
      await probeAuth.signOut().catch(()=>{});
      await probe.delete().catch(()=>{});
    }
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
    requirePasswordFor=subject.uid;
    await auth.signOut();
    linkedRouteNotice='ตั้งรหัสผ่าน MCS แล้ว กรุณาเข้าสู่ระบบผู้ดูแลด้วยอีเมลเดิมและรหัสผ่านที่เพิ่งตั้ง';
    location.hash='online-admin';
  }
  async function submit(form){
    const operation=form.dataset.mcsForm;
    const data=new FormData(form);
    if(operation==='link-password')return addPassword(form,data);
    if(operation==='announce'){
      const user=auth.currentUser;
      if(!signed(user)||!await serverRole(primary,user))throw Object.assign(Error(),{code:'mcs/denied'});
      const title=String(data.get('title')||'').trim(),body=String(data.get('body')||'').trim();
      if(!title||!body){form.querySelector('.mcs-fb-error').textContent='กรุณากรอกหัวข้อและข้อความประกาศ';return false}
      await database();
      await announcementRef(primary).set({title,body,authorUid:user.uid,updatedAt:window.firebase.firestore.FieldValue.serverTimestamp()});
      notice='เผยแพร่ประกาศแล้ว';
      return;
    }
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
    if(operation==='admin')await adminSignIn(email,password);
    else await auth.signInWithEmailAndPassword(email,password);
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
        const adminUrl=new URL(location.href);
        adminUrl.search='';
        adminUrl.hash='online-admin';
        const content=['MCS — ข้อมูลเข้าสู่ระบบส่วนตัว','อีเมล: '+subject.email,'รหัสผ่าน MCS ที่สุ่มไว้: '+candidate,'หน้าผู้ดูแล: '+adminUrl.href,'',
          'รหัสนี้จะใช้ได้เมื่อคุณกรอกยืนยัน แล้วกด “บันทึกรหัสผ่าน MCS” บนหน้าบัญชีสำเร็จ',
          'เก็บไฟล์นี้ไว้ในที่ส่วนตัว สิทธิ์ผู้ดูแลเป็นไปตามบัญชีที่โครงการกำหนด'].join('\r\n');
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
  window.addEventListener('hashchange',()=>{notice=current()==='admin'?linkedRouteNotice:'';linkedRouteNotice='';refresh()});
  window.addEventListener('mcs:reading-ready',()=>{
    publishReading(readingState.completedIds,readingState.available);
  });
  window.addEventListener('mcs:reading-complete',async event=>{
    const id=event.detail?.exerciseId;
    if(event.detail?.clinicalBankVersion!==2||!exercises.has(id))return;
    if(!window.MCSOnlineAccountState?.ready){try{await ready()}catch{return}}
    const user=auth?.currentUser;
    if(!signed(user))return;
    try{
      await database();
      if(auth.currentUser?.uid!==user.uid)return;
      const ref=readingRef(user).doc(id);
      await primary.firestore().runTransaction(async tx=>{
        const snapshot=await tx.get(ref);
        if(!snapshot.exists)tx.set(ref,{completedAt:window.firebase.firestore.FieldValue.serverTimestamp()});
      });
      if(auth.currentUser?.uid===user.uid)await fetchReading(user);
    }catch{
      if(auth.currentUser?.uid===user.uid){
        window.dispatchEvent(new CustomEvent('mcs:reading-sync-error',{detail:{exerciseId:id}}));
      }
    }
  });
  window.addEventListener('pageshow',e=>{if(e.persisted&&current())refresh()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&current()==='admin'&&!busy)refresh()});
  publishIdentity(false);
  if(current())refresh();
  else ready().catch(()=>publishIdentity(false));
})();

