// Browser-local build QA. Uses only static files at a nested GitHub Pages
// style URL. No /api server, fake SQL engine, or prepopulated owner exists.
import assert from 'node:assert/strict';
import { pbkdf2Sync, randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { basename, extname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { caseDrafts } from '../src/case-drafts.js';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE
  ? pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE)).href : 'playwright-core');
const files = process.env.MCS_WORKSPACE_DIR || fileURLToPath(new URL('../browser-workspace/', import.meta.url));
const shippedWorker = await readFile(resolve(files,'app-worker.js'),'utf8');
const shippedTopics = JSON.parse(await readFile(resolve(files,'case-catalogue.json'),'utf8'));
assert.ok(shippedTopics.topics.length && shippedTopics.topics.every(t=>Object.keys(t).sort().join(',')==='id,title'));
assert.deepEqual(Object.keys(shippedTopics).sort(),['locale','topics','version']);
for(const item of Object.values(caseDrafts)){
  assert.ok(!shippedWorker.includes(JSON.stringify(item.id)) && !shippedWorker.includes(item.prompt), 'The public workspace must omit the instructor seed: '+item.id);
}
const site = 'https://mcs.test/example/mcs/workspace/';
const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.sql':'text/plain' };
const keys = new Set();
const errors = [];
const browser = await chromium.launch({ headless:true, ...(process.env.CHROME_PATH ? { executablePath:process.env.CHROME_PATH } : {}) });
const context = await browser.newContext({ viewport:{width:768,height:900} });
context.on('page', page => page.on('pageerror', e => errors.push(e.message)));
async function staticFile(route) {
  const resource = route.request().url();
  if (!resource.startsWith(site)) { keys.add('unexpected:' + new URL(resource).pathname);return route.fulfill({status:404}); }
  const rel = decodeURIComponent(new URL(resource).pathname.slice(new URL(site).pathname.length)) || 'index.html';
  if (!/^(?:vendor\/)?[\w.-]+$/.test(rel) || basename(rel).startsWith('.')) return route.fulfill({status:404});
  keys.add(rel);
  if (rel === 'adapter-test.html') return route.fulfill({contentType:'text/html',body:'<!doctype html><title>MCS SQL test</title>'});
  try { return route.fulfill({ status:200,contentType:types[extname(rel)]||'application/octet-stream',body:await readFile(resolve(files,rel)) }); }
  catch { return route.fulfill({status:404}); }
}
await context.route('**/*', staticFile);

try {
  const page = await context.newPage();
  await page.goto(site + 'adapter-test.html');
  const adapterCheck = await page.evaluate(async () => {
    const {openDatabase}=await import('./sqlite-adapter.js');
    let instance=await openDatabase(null,'CREATE TABLE p(id INTEGER PRIMARY KEY, name TEXT UNIQUE); CREATE TABLE c(id INTEGER PRIMARY KEY REFERENCES p(id));');
    let db=instance.db;
    const inserted = db.prepare('INSERT INTO p VALUES(?,?)').bind(1,'first').run().meta.changes;
    let rolledBack = false;
    try { db.batch([db.prepare('INSERT INTO p VALUES(2,?)').bind('second'),db.prepare('INSERT INTO p VALUES(3,?)').bind('first')]); }
    catch { rolledBack = db.prepare('SELECT COUNT(*) AS n FROM p').first('n') === 1; }
    const snapshot=instance.exportBytes();instance.close();
    instance=await openDatabase(snapshot,'');db=instance.db;
    const name=db.prepare('SELECT name FROM p WHERE id=?').bind(1).first('name');
    let fk=false;try{db.prepare('INSERT INTO c VALUES(7)').run();}catch{fk=true;}
    instance.close();
    return {inserted,rolledBack,name,fk};
  });
  assert.deepEqual(adapterCheck,{inserted:1,rolledBack:true,name:'first',fk:true});
  console.log('SQLite in Chromium: parameter binding, row counts, atomic rollback, snapshot save/restore, foreign keys passed');
  if (!process.argv.includes('--adapter-only')) {
    const password = randomBytes(24).toString('base64url');
    const salt = randomBytes(16);
    const hash = pbkdf2Sync(password,salt,100000,32,'sha256');
    const verifier = ['pbkdf2',100000,salt.toString('base64url'),hash.toString('base64url')].join('$');
    const ownerRoute = '#owner-setup/' + Buffer.from(verifier).toString('base64url');
    await page.goto(site + '#home');
    await page.locator('[data-act="orientation"]').first().click();
    await page.waitForURL('**/#attempt/**');
    // Same document: owner may use the public link before opening their
    // setup fragment. The existing guest data must survive that transition.
    await page.evaluate(fragment => { location.hash=fragment; }, ownerRoute);
    await page.waitForFunction(() => location.hash==='#admin' && document.querySelector('#auth-form'), null, { timeout:30000 });
    await page.goto(site + '#admin');
    await page.locator('#auth-form input[name=login]').fill('mcs-owner');
    await page.locator('#auth-form input[name=password]').fill(password);
    await page.locator('#auth-form button[type=submit],#auth-form button:not([type])').first().click();
    await page.waitForFunction(() => !document.querySelector('#auth-form') && document.querySelector('#main')?.innerText.trim().length>80);
    const api = async (tab,path,body) => tab.evaluate(async ({path,body})=>{
      const init=body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)};
      const r=await window.MCSOfflineRequest(path,init);
      return {status:r.status,data:await r.json()};
    },{path,body});
    const who=await api(page,'/api/me');
    assert.equal(who.data.user.role,'super');
    await page.reload();
    await page.waitForFunction(()=>typeof window.MCSOfflineRequest==='function');
    assert.equal((await api(page,'/api/me')).data.user.role,'super');
    console.log('Public guest → same-tab owner bootstrap, hash scrub, UI sign-in, staff dashboard, session after reload passed');
    const second = await context.newPage();
    await second.goto(site+'#home');
    await second.waitForFunction(()=>typeof window.MCSOfflineRequest==='function');
    // New tabs may have independent cookie jars in a local workspace.
    const logged=await api(second,'/api/auth/login',{login:'mcs-owner',password});
    assert.equal(logged.data.user.role,'super');
    const studentPassword = randomBytes(24).toString('base64url');
    const registered=await api(page,'/api/auth/register',{name:'Local learner',login:'local-test',password:studentPassword});
    const uid=registered.data.user.id;
    assert.equal(registered.data.user.role,'student');
    const roster=await api(second,'/api/staff');
    assert.equal(roster.status,200);
    assert.ok(roster.data.users.some(u=>u.id===uid));
    assert.equal((await api(page,'/api/staff')).status,403);
    assert.equal((await api(second,'/api/me')).data.user.role,'super');
    const attempt=await api(page,'/api/attempts',{mode:'orientation',format:'mcq',requestId:'browser-workspace-qa'});
    assert.equal(attempt.data.status,'active');
    const path='/api/attempts/'+attempt.data.id;
    const step=await api(page,path+'/answer',{action:'confirm',step:attempt.data.step,optionId:attempt.data.question.options[0].id});
    assert.equal(step.data.readyToSubmit,true);
    assert.equal((await api(page,path+'/submit',{})).data.status,'submitted');
    await page.reload();await page.waitForFunction(()=>typeof window.MCSOfflineRequest==='function');
    assert.equal((await api(page,path)).data.status,'submitted');
    console.log('Independent tab sign-in, persistent learner registration, assessment submission + reload passed');
    async function newRole(role) {
      const tab = await context.newPage();
      await tab.goto(site+'#home');
      await tab.waitForFunction(()=>typeof window.MCSOfflineRequest==='function');
      const account=await api(tab,'/api/auth/register',{name:'QA '+role,login:'qa-'+role,password:randomBytes(24).toString('base64url')});
      assert.equal(account.data.user.role,'student');
      assert.equal((await api(second,'/api/staff/roles',{id:account.data.user.id,role,reason:'Local QA role assignment'})).status,200);
      assert.equal((await api(tab,'/api/me')).data.user.role,role);
      return tab;
    }
    const teacher = await newRole('teacher');
    const reviewer = await newRole('academic');
    const classroom = await api(teacher,'/api/staff/classes',{name:'QA classroom',description:'Local classroom'});
    assert.equal(classroom.status,201);
    assert.equal((await api(page,'/api/classes/join',{code:classroom.data.code})).status,200);
    const content={prompt:'Which section opens the practice list?',correct:'a',options:[
      {id:'a',text:'Training',rationale:'Training opens the practice list.'},
      {id:'b',text:'Profile',rationale:'Profile displays account preferences.'}
    ],timeSeconds:60,maxPoints:10,safetyAssessed:false};
    const draft=await api(teacher,'/api/staff/questions',{title:'Workspace orientation',format:'mcq',skill:'Interface',disease:'',content,
      sourceUrl:'https://example.org/qa',section:'Section 1',rights:true,synthetic:false});
    assert.equal(draft.status,201);
    const [parallelClass,parallelDraft]=await Promise.all([
      api(teacher,'/api/staff/classes',{name:'Concurrent classroom',description:'SQLite serialisation check'}),
      api(reviewer,'/api/staff/questions',{title:'Concurrent draft',format:'mcq',skill:'Interface',content,sourceUrl:'https://example.org/qa',section:'Section 2',rights:true,synthetic:true})
    ]);
    assert.equal(parallelClass.status,201);assert.equal(parallelDraft.status,201);
    assert.ok((await api(teacher,'/api/staff')).data.rooms.some(room=>room.id===parallelClass.data.id));
    assert.ok((await api(reviewer,'/api/staff')).data.mine.some(q=>q.id===parallelDraft.data.id));
    const request={mode:'training',format:'mcq',count:1,requestId:'review-gate-qa'};
    assert.ok((await api(page,'/api/attempts',request)).status>=400);
    assert.equal((await api(teacher,'/api/staff/submit',{id:draft.data.id,scope:'central',consent:true})).status,200);
    const decision={id:draft.data.id,decision:'approve',reason:'Local software test content reviewed.',qualified:true,checked:true};
    assert.equal((await api(teacher,'/api/staff/review',decision)).status,403);
    assert.equal((await api(reviewer,'/api/staff/review',decision)).status,200);
    const scored=await api(page,'/api/attempts',{...request,requestId:'after-review-qa'});
    assert.equal(scored.data.question.prompt,content.prompt);
    assert.equal(scored.data.question.correct,undefined);
    const endpoint='/api/attempts/'+scored.data.id;
    assert.equal((await api(page,endpoint+'/answer',{step:scored.data.step,action:'confirm',optionId:'a'})).status,200);
    const graded=await api(page,endpoint+'/submit',{});
    assert.equal(graded.data.report.scoreBp,10000);
    assert.ok(graded.data.report.xp>0);
    await page.reload();
    await page.waitForFunction(()=>typeof window.MCSOfflineRequest==='function');
    assert.equal((await api(page,endpoint)).data.report.scoreBp,10000);
    const progress=await api(page,'/api/learn');
    assert.ok(progress.data.history.some(h=>h.id===scored.data.id));
    assert.ok(![...keys].some(s=>s.startsWith('unexpected:')), 'Unexpected outbound path(s): '+[...keys].filter(s=>s.startsWith('unexpected:')).join(', '));
    console.log('Real on-device workflow: role grants, classroom join, draft, independent approval, rated student score and persistent progress; all network requests served only the nested static files.');
  }
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
