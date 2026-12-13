import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { learning,validateItem,scoreBp,overall,ranking,levelAt } from '../src/learning.js';
import { memoryD1 } from './d1-fixture.mjs';

const c={prompt:'Choose the blue button',maxPoints:10,timeSeconds:5,correct:'a',safetyAssessed:true,guideline:'Read the button label.',
  options:[{id:'a',text:'Blue',rationale:'Blue was requested.'},{id:'b',text:'Red',rationale:'Red does not match.',critical:['workflow-guard']}]};
const branch={start:'first',safetyAssessed:false,nodes:{first:{prompt:'Choose a path',maxPoints:10,timeSeconds:5,timeoutNext:'end',
 options:[{id:'a',text:'Continue',points:10,next:'end',rationale:'Path completed'},{id:'b',text:'Wait',points:0,next:'end',rationale:'Path paused'}]},
 end:{terminal:true}}};
const clock=Date.UTC(2026,0,1,8,0);
function setup(t) {
  const db=memoryD1();t.after(()=>db.close());t.mock.timers.enable({apis:['Date'],now:clock});
  db.exec(readFileSync(new URL('../src/learning.sql',import.meta.url),'utf8'));
  db.exec("CREATE TABLE questions(id TEXT PRIMARY KEY,owner_id,scope,state,format,title,disease,skill,content_json,synthetic,version,reviewer_id,source_url,created); CREATE TABLE classes(id,owner_id); CREATE TABLE memberships(user_id,class_id); CREATE TABLE events(id PRIMARY KEY,title,scope,class_id,arena,starts_at,ends_at,release_at,seconds,question_ids,creator_id,created,safety_required,season,designated,status);");
  function seed(id,format='mcq',content=c,settings={}) {
    db.prepare('INSERT INTO questions VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,'teacher',settings.scope||'central',settings.state||'published',
      format,'Button sequence','orientation','ui',JSON.stringify(content),settings.synthetic||0,1,settings.reviewer||'reviewer','https://example.org/guide',clock).run();
  }
  function event(id,ids,settings={}){
    db.prepare('INSERT INTO events VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,'Button event',settings.scope||'official',settings.classId||null,
      'skill',clock-1000,clock+120000,clock+121000,5,JSON.stringify(ids),'organizer',clock,1,'s1',1,'published').run();
  }
  async function api(path,body,user={id:'qa-user',role:'student'}) {
    const url=new URL(path,'https://example.com');
    return learning({url,request:{method:body===undefined?'GET':'POST'},env:{DB:db},body,user,json:x=>x,
      fail:(status,m)=>{throw Object.assign(new Error(m),{status});}});
  }
  return {db,api,seed,event};
}
const status=n=>error=>error.status===n;

test('integer scoring, shared ranks, complete overall and level thresholds',()=>{
  assert.equal(scoreBp(2,3),6667);assert.equal(scoreBp(0,0),0);
  assert.equal(overall(8000,7000,9000).scoreBp,8250);assert.equal(overall(null,9000,10000),null);
  assert.deepEqual(ranking([{scoreBp:90,name:'a'},{scoreBp:85,name:'x'},{scoreBp:90,name:'b'}]).map(x=>x.rank),[1,1,3]);
  assert.deepEqual([0,100,250,450,700,1000].map(x=>levelAt(x).level),[1,2,3,4,5,6]);
});
test('branch validator checks all paths, including timeouts, budgets and orphan nodes',()=>{
  assert.equal(validateItem('mcq',c),null);assert.equal(validateItem('branch',branch),null);
  for(const mutate of [x=>x.nodes.first.options[0].next='first',x=>x.nodes.first.timeoutNext='no',
    x=>x.nodes.extra={terminal:true},x=>x.nodes.first.options[1].points=99,
    x=>{x.nodes.second={...structuredClone(x.nodes.first)};x.nodes.first.timeoutNext='second';}]){
    const b=structuredClone(branch);mutate(b);assert.ok(validateItem('branch',b));}
});
test('orientation saves independently, locks branches, redacts answers and does not advance the passport',async t=>{
  const {db,api}=setup(t);const user={id:'visitor',role:'guest'};
  const call=(p,b)=>api(p,b,user);
  const q=await call('/api/attempts',{mode:'orientation',format:'mixed',requestId:'welcome'});
  assert.equal((await call('/api/attempts',{mode:'orientation',requestId:'welcome'})).id,q.id);
  const path='/api/attempts/'+q.id;
  assert.deepEqual(Object.keys(q.question.options[0]).sort(),['id','text']);
  const g=await call(path+'/guideline',{});assert.ok(g.text);
  const s1=await call(path+'/answer',{step:0,optionId:'guide'});assert.equal(s1.question.format,'branch');
  const s2=await call(path+'/answer',{step:1,optionId:'events'});
  assert.ok(s2.question.options.some(x=>x.id==='train'));
  await assert.rejects(call(path+'/answer',{step:1,optionId:'custom'}),status(409));
  const s3=await call(path+'/answer',{step:2,optionId:'train'});assert.equal(s3.readyToSubmit,true);
  const report=(await call(path+'/submit',{})).report;assert.equal(report.scoreBp,6667);assert.equal(report.feedback.length,3);assert.equal(report.assisted,true);
  assert.equal((await call('/api/learn')).progress.completed,0);
  assert.equal(db.prepare('select xp from learn_attempts').first().xp,0);
});
test('review-gated training, editable MCQ, once-only XP and sealed competition with a saved timeout',async t=>{
  const {seed,event,api}=setup(t);
  seed('draft','mcq',c,{state:'draft'});seed('fixture','mcq',c,{synthetic:1});seed('own','mcq',c,{reviewer:'teacher'});
  seed('normal');seed('reserved');event('event1',['reserved']);
  assert.deepEqual((await api('/api/learn')).catalog,[{disease:'orientation',skill:'ui',count:1}]);
  const a=await api('/api/attempts',{mode:'training',ids:['normal']});
  const p='/api/attempts/'+a.id;
  await api(p+'/answer',{step:0,optionId:'b'});
  await api(p+'/answer',{step:1,index:0,optionId:'a'});
  const report=(await api(p+'/submit',{})).report;assert.equal(report.xp,10);assert.equal(report.safety,'PASS');
  await api(p+'/submit',{});assert.equal((await api('/api/learn')).progress.xp,10);
  const battle=await api('/api/attempts',{mode:'competition',eventId:'event1'}),ep='/api/attempts/'+battle.id;
  await assert.rejects(api(ep+'/guideline',{}),status(403));
  await assert.rejects(api(p),status(403));
  await api(ep+'/answer',{step:0,optionId:'b',action:'save'});
  t.mock.timers.setTime(clock+6000);
  const timed=await api(ep);assert.equal(timed.readyToSubmit,true);
  const sealed=await api(ep+'/submit',{});assert.equal(sealed.report,null);
  assert.equal((await api('/api/learn')).progress.xp,10);
  assert.equal((await api('/api/leaderboard?eventId=event1')).sealed,true);
  t.mock.timers.setTime(clock+130000);
  const final=await api(ep);assert.equal(final.report.safety,'FAIL');assert.equal(final.report.scoreBp,0);
  assert.deepEqual((await api('/api/leaderboard?eventId=event1')).rows,[]);
});
test('daily quota consumes started activity; guest and non-pharmacy cannot start scored work',async t=>{
  const {seed,api}=setup(t);seed('q1');
  await assert.rejects(api('/api/attempts',{mode:'training'},{id:'other',role:'guest'}),status(403));
  await assert.rejects(api('/api/attempts',{mode:'training',profession:'medicine'}),status(403));
  for(let j=0;j<5;j++){
    const a=await api('/api/attempts',{mode:'training',requestId:'start-'+j});
    await api('/api/attempts/'+a.id+'/abandon',{});
  }
  await assert.rejects(api('/api/attempts',{mode:'training',requestId:'limit'}),status(409));
  t.mock.timers.setTime(clock+86400000);
  assert.ok((await api('/api/attempts',{mode:'training'})).id);
});
test('released results include disconnected participants with an on-time saved choice; tied ranks unlock together',async t=>{
  const {seed,api,event}=setup(t);seed('q1');event('timed',['q1']);
  const people=[{id:'participant-1',role:'student'},{id:'participant-2',role:'student'}];
  for(const u of people){
    const run=await api('/api/attempts',{mode:'competition',eventId:'timed'},u);
    await api('/api/attempts/'+run.id+'/answer',{step:0,optionId:'a',action:'save'},u);
  }
  t.mock.timers.setTime(clock+130000);
  const scores=await api('/api/leaderboard?eventId=timed');
  assert.deepEqual(scores.rows.map(x=>[x.rank,x.scoreBp]),[[1,10000],[1,10000]]);
  for(const u of people){
    const p=(await api('/api/learn',undefined,u)).progress;
    assert.equal(p.xp,10);assert.ok(p.achievements.includes('อันดับหนึ่งในสนาม'));
  }
});
