import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE
  ? pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE)) : 'playwright-core');
const base = 'https://mcs.test/medical-case-simulation/';
const root = process.env.MCS_FIREBASE_SITE || fileURLToPath(new URL('../portable-demo/', import.meta.url));
const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css', '.svg':'image/svg+xml', '.json':'application/json' };

// Only this SDK fixture is loaded by the browser. Its authorization model provides
// independently controlled server outcomes; it cannot validate deployed Firestore rules.
function fixtureSdk() {
  const apps = [];
  function createApp(options, name) {
    const key = 'auth-qa-' + name;
    let listeners = [], persistence = 'local';
    const registry = () => persistence === 'local' ? localStorage : persistence === 'session' ? sessionStorage : null;
    const notify = () => { for (const listener of listeners) queueMicrotask(() => listener(current)); };
    const user = (uid, email, provider = 'password', methods = [provider]) => ({
      providerData:methods.map(providerId=>({providerId,email:email || uid+'@example.test'})),
      fixtureProvider:provider,
      uid, email:email || uid+'@example.test', emailVerified:!uid.startsWith('unverified'), isAnonymous:false,
      async reload() {
        const entries=await window.firebaseFixture('providers',{uid});
        this.providerData=entries.map(providerId=>({providerId,email:this.email}));
      },
      async linkWithCredential(credential) {
        const result=await window.firebaseFixture('link', {uid,email:credential.email,password:credential.password,provider:credential.providerId});
        if(result.code)throw Object.assign(Error('Link refused'),{code:result.code});
        if(result.uid!==uid)return {user:user(result.uid)};
        await this.reload();
        // Exercise Firebase returning a fresh password-provider token after
        // linking. MCS must still request an explicit password sign-in.
        update(user(uid,this.email,'password',result.methods));
        return {user:current};
      },
      async reauthenticateWithPopup() {
        const result=await window.firebaseFixture('reauth', {uid});
        if(result.uid!==uid)throw Object.assign(Error('Different account'),{code:'auth/user-mismatch'});
        return {user:this};
      },
      getIdToken:async () => 'synthetic-test-id-token',
      getIdTokenResult:async force => ({claims:await window.firebaseFixture('claims', {uid,force,provider})}),
      sendEmailVerification:async () => window.firebaseFixture('verify', {uid})
    });
    const saved = localStorage.getItem(key);
    let current = saved ? user(...JSON.parse(saved)) : null;
    const update = value => {
      current = value;
      if (value) registry()?.setItem(key, JSON.stringify([value.uid,value.email,value.fixtureProvider,value.providerData.map(p=>p.providerId)]));
      else registry()?.removeItem(key);
      notify();
    };
    const auth = {
      get currentUser() { return current; },
      setPersistence:async mode => { persistence = mode; },
      onAuthStateChanged(listener) {
        listeners.push(listener);
        queueMicrotask(() => listener(current));
        return () => { listeners = listeners.filter(f => f !== listener); };
      },
      async signInWithEmailAndPassword(email, password) {
        const result = await window.firebaseFixture('signin', {email,password});
        if (!result) throw Object.assign(Error('Invalid credentials'), {code:'auth/invalid-credential'});
        update(user(result.uid, email, 'password', result.methods));
        return {user:current};
      },
      async createUserWithEmailAndPassword(email, password) {
        const result = await window.firebaseFixture('register', {email,password});
        update(user(result.uid, email, 'password', result.methods));
        return {user:current};
      },
      async signInWithPopup(provider) {
        if(provider.providerId!=='google.com')throw Error('Unexpected provider');
        const result=await window.firebaseFixture('google', {});
        update(user(result.uid, undefined, provider.providerId, result.methods));
        return {user:current};
      },
      updateCurrentUser:async value => update(user(value.uid, value.email, value.fixtureProvider, value.providerData.map(p=>p.providerId))),
      signOut:async () => update(null),
      sendPasswordResetEmail:async email => window.firebaseFixture('reset', {email})
    };
    function document(path) {
      return {path, collection:id => collection(path+'/'+id),
        async get(options) {
          const result = await window.firebaseFixture('get', {path,uid:current?.uid,source:options?.source});
          if (result.denied) throw Object.assign(Error('Permission denied'), {code:'permission-denied'});
          return {exists:!!result.value,data:() => result.value,metadata:{fromCache:!!result.cached,hasPendingWrites:!!result.pending}};
        },
        async set(data) {
          const result = await window.firebaseFixture('set', {path,uid:current?.uid,provider:current?.fixtureProvider,data});
          if (result.denied) throw Object.assign(Error('Permission denied'), {code:'permission-denied'});
        }
      };
    }
    function collection(path) {
      return {doc:id => document(path+'/'+id),async get(options) {
        const result=await window.firebaseFixture('list',{uid:current?.uid,source:options?.source,path});
        if(result.denied)throw Object.assign(Error('Permission denied'),{code:'permission-denied'});
        return {docs:result.ids.map(id=>({id})),metadata:{fromCache:false}};
      }};
    }
    const firestore = {
      doc:document,collection,
      async runTransaction(callback) {
        const writes=[];
        await callback({get:ref=>ref.get({source:'server'}),set:(ref,data)=>writes.push({ref,data})});
        for(const {ref,data} of writes)await ref.set(data);
      }
    };
    const app = {name,options,auth:() => auth,firestore:() => firestore,delete:async () => apps.splice(apps.indexOf(app),1)};
    apps.push(app);
    return app;
  }
  const firebase = {apps,initializeApp:createApp,auth:() => apps[0].auth(),firestore:() => apps[0].firestore()};
  firebase.auth.GoogleAuthProvider = class { constructor(){this.providerId='google.com';} setCustomParameters(){return this;} };
  firebase.auth.EmailAuthProvider = {credential:(email,password)=>({providerId:'password',email,password})};
  firebase.auth.Auth = { Persistence:{ SESSION:'session', LOCAL:'local', NONE:'none' } };
  firebase.firestore.FieldValue = { serverTimestamp:() => ({serverTimestamp:true}) };
  // The three pinned compat bundles expose APIs in sequence on the real page.
  const authNamespace=firebase.auth, firestoreNamespace=firebase.firestore;
  delete firebase.auth;
  delete firebase.firestore;
  window.fixtureLoadAuth = () => { firebase.auth=authNamespace; };
  window.fixtureLoadFirestore = () => { firebase.firestore=firestoreNamespace; };
  window.firebase = firebase;
}

const account = (uid, claim, role) => ({ uid, claim, role, email:uid+'@example.test', password:randomBytes(20).toString('base64url') });
const accounts = Object.fromEntries([
  account('learner',false), account('unverified-admin',true,'admin'), account('claimed',true),
  account('role-doc',false,'admin'), account('truthy-claim','true'), account('cached-role',false,'admin'), account('pending-role',false,'admin')
].map(item => [item.uid,item]));
const calls = [];
let announcement = null, denyWrite = false, googleUid = 'learner';
const clinicalCompletions = new Map();
const legacyCompletions = new Map([['learner',{completedAt:'previous-reading-bank'}]]);
const readingId = 'lab-conflicting-fields';
let linkMismatch = false;
function accountMethods(person) {
  return person.password ? ['google.com','password'] : ['google.com'];
}
function fakeServer(operation, args) {
  const { uid, path } = args;
  const person = accounts[uid];
  calls.push({ operation, uid, path, source:args.source, force:args.force, provider:args.provider });
  if (operation === 'google') return {uid:googleUid,methods:accountMethods(accounts[googleUid])};
  if (operation === 'providers') return accountMethods(person);
  if (operation === 'reauth') return {uid:googleUid};
  if (operation === 'link') {
    if (!person || args.provider!=='password' || person.email!==args.email) return {code:'auth/user-mismatch'};
    if (person.password) return {code:'auth/provider-already-linked'};
    if (linkMismatch) return {uid:'other-account'}; // simulate an inconsistent SDK callback
    person.password=args.password;
    return {uid:person.uid,methods:accountMethods(person)};
  }
  if (operation === 'signin') {
    const found = Object.values(accounts).find(p => p.email === args.email && p.password === args.password);
    return found ? {uid:found.uid,methods:accountMethods(found)} : null;
  }
  if (operation === 'register') {
    const uid = args.email.split('@')[0];
    accounts[uid] = {...account(uid,false),email:args.email,password:args.password};
    return {uid,methods:accountMethods(accounts[uid])};
  }
  if (operation === 'claims') return person ? {sub:uid,user_id:uid,email:person.email,mcsAdmin:person.claim,email_verified:!uid.startsWith('unverified'),firebase:{sign_in_provider:args.provider}} : {};
  if (operation === 'verify' || operation === 'reset') return {};
  if (!person) return {denied:true};
  const legacyPath='mcs_profiles/'+uid+'/reading';
  if(operation==='list'&&path===legacyPath)return {ids:legacyCompletions.has(uid)?[readingId]:[]};
  if(operation==='get'&&path===legacyPath+'/'+readingId)return {value:legacyCompletions.get(uid)};
  const collection='mcs_profiles/'+uid+'/clinical_v2';
  if(operation==='list'&&path===collection)return {ids:clinicalCompletions.has(uid)?[readingId]:[]};
  if(path===collection+'/'+readingId){
    if(operation==='get')return {value:clinicalCompletions.get(uid)};
    if(operation==='set'&&!clinicalCompletions.has(uid)){
      assert.deepEqual(args.data,{completedAt:{serverTimestamp:true}});
      clinicalCompletions.set(uid,args.data);
      return {};
    }
  }
  if (operation === 'get') {
    if (path === 'mcs_roles/'+uid) return {cached:uid==='cached-role',pending:uid==='pending-role',value:person.role ? {role:person.role} : null};
    if (path === 'mcs_announcements/current') return {value:announcement};
  }
  if (operation === 'set' && path === 'mcs_announcements/current') {
    if (denyWrite || args.provider!=='password' || uid.startsWith('unverified') || (person.claim !== true && person.role !== 'admin')) return {denied:true};
    announcement = {...args.data};
    return {};
  }
  return {denied:true};
}

const unexpected = [];
let simulateOffline = false;
async function staticRoute(route) {
  const url = new URL(route.request().url());
  if (url.origin === 'https://www.gstatic.com' && /^\/firebasejs\/[^/]+\/firebase-(app|auth|firestore)-compat(\.min)?\.js$/.test(url.pathname)) {
    if(simulateOffline)return route.abort();
    const script=url.pathname.includes('firebase-app-')?'('+fixtureSdk.toString()+')();':url.pathname.includes('firebase-auth-')?'window.fixtureLoadAuth();':'window.fixtureLoadFirestore();';
    return route.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:script});
  }
  if (!url.href.startsWith(base)) {
    unexpected.push(url.origin+url.pathname);
    return route.abort();
  }
  const name = url.pathname.slice(new URL(base).pathname.length) || 'index.html';
  // Source checkout keeps shared catalogue assets in public; staged Pages ships them inside workspace/.
  const asset = !process.env.MCS_FIREBASE_SITE && name.startsWith('workspace/')
    ? resolve(root,'../public',name.slice('workspace/'.length)) : resolve(root,name);
  if (name.includes('..')) return route.abort();
  try {
    return await route.fulfill({contentType:types[extname(name)],body:await readFile(asset)});
  } catch {
    return route.fulfill({status:404});
  }
}
async function signIn(page, mode, user, password = user.password) {
  const form = page.locator('[data-mcs-form="'+mode+'"]');
  await form.waitFor();
  await form.locator('[type=email]').fill(user.email);
  await form.locator('[type=password]').fill(password);
  const before = calls.filter(c => c.operation === 'signin').length;
  await form.locator('button[type=submit],button:not([type])').last().click();
  await assertSoon(() => calls.filter(c => c.operation === 'signin').length > before, 'Firebase email/password API called');
}
async function pageRoute(page, hash) {
  await page.goto(base + '#' + hash);
  await page.locator('#mcs-online-account').waitFor();
}
async function assertSoon(test, message) {
  for(let i=0;i<60;i++){
    if(await test())return;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  assert.fail(message);
}

const browser = await chromium.launch({headless:true});
const errors = [];
try {
  for (const width of [320, 1440]) {
    const context = await browser.newContext({viewport:{width,height:900},locale:'th-TH',reducedMotion:'reduce'});
    await context.exposeBinding('firebaseFixture', (_sender, operation, args) => fakeServer(operation, args));
    await context.route('**/*', staticRoute);
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.on('pageerror', err => errors.push(err.message));
    const panel = page.locator('#mcs-online-account');
    const form = mode => panel.locator('[data-mcs-form="'+mode+'"]');
    const logout = () => panel.locator('[data-mcs-action=signout]').click();
    try {
      await page.goto(base);
      const loginLink = page.locator('#central-login');
      await loginLink.waitFor();
      assert.equal(await loginLink.getAttribute('href'),'#online-login');
      await loginLink.focus();
      await page.keyboard.press('Enter');
      await form('login').waitFor();
      assert.equal(await page.locator('html').getAttribute('lang'), 'th-TH');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      const links = panel.locator('nav a[href]');
      await links.filter({hasText:'สร้างบัญชี'}).click();
      await form('register').waitFor();
      assert.equal(await form('register').locator('[type=password]').getAttribute('autocomplete'), 'section-learner new-password');
      const email = 'unverified-new-'+width+'@example.test';
      await form('register').locator('[type=email]').fill(email);
      await form('register').locator('[type=password]').fill(randomBytes(20).toString('base64url'));
      await form('register').locator('[type=submit]').click();
      await panel.locator('[data-mcs-action=verify]').waitFor();
      assert.ok(calls.some(c => c.operation==='verify' && c.uid===email.split('@')[0]));
      await logout();
      await pageRoute(page, 'online-login');
      await links.filter({hasText:'ลืมรหัสผ่าน'}).click();
      await form('reset').locator('[type=email]').fill(email);
      await form('reset').locator('[type=submit]').click();
      await panel.locator('.mcs-fb-status').waitFor();
      assert.ok(calls.some(c => c.operation==='reset'));
      await page.goBack();
      await form('login').waitFor();

      await signIn(page,'login',accounts.learner);
      await panel.locator('.mcs-fb-identity').waitFor();
      assert.match(await panel.innerText(),/learner@example\.test/);
      await page.reload();
      await panel.locator('.mcs-fb-identity').waitFor();
      const google = panel.locator('[data-mcs-action=google]');
      await logout();
      await google.click();
      await panel.locator('.mcs-fb-identity').waitFor();
      assert.equal(await page.evaluate(()=>window.MCSOnlineAccountState.signedIn),true);
      const expectedCount=width===320?'0 / 8':'1 / 8';
      await assertSoon(async()=> (await panel.locator('[data-mcs-reading]').innerText()).includes(expectedCount),
        'older reading history cannot count as a completed clinical case');
      assert.ok((await panel.locator('[data-mcs-reading]').innerText()).includes('เคส'));
      await page.evaluate(id=>window.dispatchEvent(new CustomEvent('mcs:reading-complete',{detail:{exerciseId:id}})),readingId);
      await panel.locator('a[href="#training"]').first().click();
      await page.locator('[data-topic="neonatal-care"]').waitFor();
      assert.equal(await page.locator('#mcs-online-account').isVisible(),false);
      if(width===320)assert.equal(clinicalCompletions.has('learner'),false,'unversioned legacy event cannot complete a clinical case');
      assert.ok(!calls.some(c=>c.operation==='set'&&c.path?.includes('/reading/')));
      await page.goto(base+'#library');
      async function completeNeonatalTopic() {
        await page.locator('[data-topic="neonatal-care"]').click();
        await page.locator('[data-do=start]').click();
        await page.locator('input[name=answer]').nth(1).check();
        await page.locator('[data-do=commit]').click();
        await page.locator('dialog[open] #yes').click();
        await page.locator('[data-round-score]').waitFor();
      }
      await completeNeonatalTopic();
      await assertSoon(() => clinicalCompletions.has('learner'),'learner completion persisted to own UID');
      await page.goto(base+'#progress');
      const completedTopic = page.locator('.topic-progress li').filter({hasText:'การใช้ยาในทารกแรกเกิด'}).locator('small');
      await assertSoon(async()=> (await completedTopic.innerText())==='ฝึกแล้ว','topic dashboard received own saved progress');
      await page.reload();
      await assertSoon(async()=> (await completedTopic.innerText())==='ฝึกแล้ว','account replays saved progress after reload');
      await page.goto(base+'#library');
      await completeNeonatalTopic();
      await pageRoute(page,'online-account');
      await assertSoon(async()=> (await panel.locator('[data-mcs-reading]').innerText()).includes('1 / 8'),'persisted progress reflected after page reload');
      assert.equal(calls.filter(c=>c.operation==='set'&&c.path==='mcs_profiles/learner/clinical_v2/'+readingId).length,1);
      await pageRoute(page,'online-admin');
      const staffForm = form('admin');
      assert.equal(await staffForm.locator('[type=password]').getAttribute('autocomplete'), 'section-staff current-password');
      for (const who of ['learner','unverified-admin','truthy-claim','cached-role','pending-role']) {
        await signIn(page,'admin',accounts[who]);
        await assertSoon(async () => !!await staffForm.locator('[role=alert]').innerText(), 'no privilege granted for '+who);
        assert.equal(await form('announce').count(),0);
        assert.ok((await panel.locator('.mcs-fb-identity').innerText()).includes(accounts.learner.email));
      }
      await signIn(page,'admin',accounts.claimed,'wrong-fixture-password');
      await assertSoon(async () => !!await staffForm.locator('[role=alert]').innerText(), 'invalid password denied');
      assert.ok((await panel.locator('.mcs-fb-identity').innerText()).includes(accounts.learner.email));

      await signIn(page,'admin',accounts['role-doc']);
      await form('announce').waitFor();
      assert.ok(calls.some(c => c.operation==='get'&&c.uid==='role-doc'&&c.path==='mcs_roles/role-doc'&&c.source==='server'));
      assert.ok(calls.some(c => c.operation==='claims'&&c.uid==='role-doc'&&c.force===true));
      assert.ok(calls.some(c => c.operation==='get'&&c.uid==='role-doc'&&c.path==='mcs_announcements/current'&&c.source==='server'));
      await form('announce').locator('[name=title]').fill('QA notice '+width);
      await form('announce').locator('[name=body]').fill('Synthetic announcement');
      denyWrite = true;
      const beforeDenied = announcement;
      await form('announce').locator('[type=submit]').click();
      await assertSoon(async () => !!await form('announce').locator('[role=alert]').innerText(),'Firestore denied the write');
      assert.equal(announcement,beforeDenied);
      denyWrite = false;
      await form('announce').locator('[type=submit]').click();
      await assertSoon(() => announcement?.title==='QA notice '+width,'published only to the fixture');
      assert.deepEqual(Object.keys(announcement).sort(),['authorUid','body','title','updatedAt']);
      assert.equal(announcement.authorUid,'role-doc');
      assert.deepEqual(announcement.updatedAt,{serverTimestamp:true});

      accounts['role-doc'].role = null;
      await panel.locator('[data-mcs-action=refresh]').click();
      await form('admin').waitFor();
      assert.equal(await form('announce').count(),0);
      accounts['role-doc'].role = 'admin';
      await signIn(page,'admin',accounts.claimed);
      await form('announce').waitFor();
      assert.ok(calls.some(c => c.operation==='claims'&&c.uid==='claimed'&&c.force===true));
      await logout();
      await form('admin').waitFor();
      // Even a verified owner with a trusted claim has only learner access
      // in a Google session. The same UID may establish a password session.
      googleUid = 'claimed';
      await pageRoute(page,'online-login');
      await google.click();
      await panel.locator('.mcs-fb-identity').waitFor();
      assert.ok((await panel.locator('.mcs-fb-identity').innerText()).includes(accounts.claimed.email));
      await page.reload();
      await panel.locator('.mcs-fb-identity').waitFor();
      await pageRoute(page,'online-admin');
      await form('admin').waitFor();
      assert.equal(await form('announce').count(),0);
      assert.equal(await page.evaluate(()=>window.MCSOnlineAccountState.isAdmin),false);
      assert.ok(calls.some(c=>c.operation==='claims'&&c.uid==='claimed'&&c.provider==='google.com'&&c.force===true));
      await signIn(page,'admin',accounts.claimed);
      await form('announce').waitFor();
      assert.equal(await page.evaluate(()=>window.MCSOnlineAccountState.isAdmin),true);
      assert.ok(calls.some(c=>c.operation==='claims'&&c.uid==='claimed'&&c.provider==='password'&&c.force===true));
      await logout();
      await form('admin').waitFor();

      // A verified, Google-only owner links a password to the same Firebase
      // account, independently of any role or new-user registration flow.
      const linkOwner=account('google-owner-'+width,true,'admin');
      linkOwner.password=null;
      accounts[linkOwner.uid]=linkOwner;
      const usersBefore=Object.keys(accounts).length;
      const registerBefore=calls.filter(c=>c.operation==='register').length;
      googleUid=linkOwner.uid;
      await pageRoute(page,'online-login');
      await google.click();
      const openLink=panel.locator('[data-mcs-action=open-password-link]');
      await openLink.click();
      const linkForm=form('link-password');
      const nextPassword=randomBytes(24).toString('base64url');
      const submitLink=async (confirm)=>{
        await linkForm.locator('[name=password]').fill(nextPassword);
        await linkForm.locator('[name=confirm]').fill(confirm);
        await linkForm.locator('button[type=submit]').click();
      };
      const beforeLink=calls.filter(c=>c.operation==='link').length;
      await submitLink('Different-fixture-password');
      await assertSoon(async()=>!!await linkForm.locator('[role=alert]').innerText(),'different password confirmations rejected');
      assert.equal(calls.filter(c=>c.operation==='link').length,beforeLink);
      assert.equal(linkOwner.password,null);

      linkMismatch=true;
      await submitLink(nextPassword);
      await assertSoon(async()=>calls.filter(c=>c.operation==='link').length>beforeLink,'link API called on signed-in UID');
      await assertSoon(async()=>!!await linkForm.locator('[role=alert]').innerText(),'mismatched returned UID rejected');
      assert.equal(await form('announce').count(),0);
      assert.equal(linkOwner.password,null);
      linkMismatch=false;
      await submitLink(nextPassword);
      await form('admin').waitFor();
      assert.equal(await form('announce').count(),0);
      assert.equal(linkOwner.password,nextPassword);
      assert.equal(Object.keys(accounts).length,usersBefore);
      assert.equal(calls.filter(c=>c.operation==='register').length,registerBefore);
      await signIn(page,'admin',linkOwner);
      await form('announce').waitFor();
      assert.ok((await panel.locator('.mcs-fb-identity').innerText()).includes(linkOwner.email));
      await logout();
      await pageRoute(page,'online-login');
      await google.click();
      await panel.locator('.mcs-fb-identity').waitFor();
      assert.equal(await openLink.count(),0,'existing password account cannot be overwritten from the link flow');
      assert.equal(linkOwner.password,nextPassword);
      googleUid = 'learner';
      await logout();
      await pageRoute(page,'online-login');
      await signIn(page,'login',accounts.learner);
      await assertSoon(async () => (await panel.innerText()).includes('QA notice '+width),'learner saw central notice');
      await logout();
      await form('login').waitFor();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth<=innerWidth+1));
      simulateOffline = true;
      await page.reload();
      await panel.locator('[data-mcs-action=refresh]').waitFor();
      assert.equal(await form('announce').count(),0);
      simulateOffline = false;
      await panel.locator('[data-mcs-action=refresh]').click();
      await form('login').waitFor();
      console.log(width+'px: register/verify/reset, protected admin, session preservation, server denials, revocation, shared notice passed');
    } finally {
      await context.close();
      denyWrite = false;
      simulateOffline = false;
      accounts['role-doc'].role = 'admin';
    }
  }
  assert.deepEqual(legacyCompletions.get('learner'),{completedAt:'previous-reading-bank'});
  assert.ok(!calls.some(c=>c.path?.includes('/reading')),'the clinical player never reads or writes legacy progress');
  assert.deepEqual(unexpected,[],'no outbound data or unmocked host');
  assert.deepEqual(errors,[],'browser runtime errors');
} finally {
  await browser.close();
}
