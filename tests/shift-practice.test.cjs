'use strict';
// Real practice modules and bundled case packs. Memory-only storage, no HTTP or credentials.
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const base=path.resolve(__dirname,'../clinical-practice');
const file=name=>fs.readFileSync(path.join(base,name),'utf8');
const pack=id=>JSON.parse(file('content/sets/'+id+'.json'));
const asAnswers=(id,n)=>pack(id).questions.map((q,i)=>q.options.find(o=>Boolean(o.correct)===(i<n)).key);
const ids=JSON.parse(file('content/index.json')).sets.map(x=>x.id);
function lab({denied=false,remote=false}={}){
  const make=()=>{
    const m=new Map();
    return {getItem:k=>m.get(k)??null,removeItem:k=>m.delete(k),setItem(k,v){if(denied)throw Error('quota');m.set(k,v);}};
  };
  const w={localStorage:make(),sessionStorage:make(),CustomEvent:class{},setTimeout,clearTimeout,dispatchEvent(){},listeners:{},addEventListener(name,fn){this.listeners[name]=fn;},
    MCSOnlineAccountState:{subject:null}, MCSSpark:{catalog:async()=>remote?[{id:'lab',order:42,questionCount:2}]:[],
      history:async()=>{throw Error('offline');},openCase:async()=>({data:{},finish:async()=>({key:{questions:[]}})})},
    fetch:async raw=>{
      const key=raw.split('?')[0];assert.match(key,/^\.\/content\/(?:sets\/)?[\w-]+\.json$/);
      return {ok:true,json:()=>JSON.parse(file(key))};
    }};
  w.window=w;
  vm.createContext(w);
  for(const name of ['levels','store','coach','casemap','copy','tutorial-script'])vm.runInContext(file(name+'.js'),w);
  return w;
}
async function solve(w,id,n){
  const session=await w.MCSSpark.openCase(id);
  const answers=asAnswers(id,n);
  const out=await session.finish(answers);
  const earned=out.key.questions.map((q,i)=>q.options.some(o=>o.correct&&o.key===answers[i]));
  w.MCSStore.results.add({id,picks:answers,earned,at:Date.now(),first:out.first});
  return out;
}
test('all local sets hide answer keys until the learner commits a choice',async()=>{
  const w=lab();const list=await w.MCSSpark.catalog();
  assert.equal(list.length,12);let n=0;
  for(const {id} of list){
    const {data,reveal}=await w.MCSSpark.openCase(id);
    assert.ok(!data.flashcards&&!data.learningObjectives);
    assert.ok(w.MCSCaseMap.cases[id].opening.every(s=>s.length));
    for(const [i,q] of data.questions.entries()){
      assert.ok(!q.explanation&&q.options.every(o=>!('correct'in o)&&!o.rationale));
      assert.equal(reveal(i,asAnswers(id,5)[i]).correct,true);
      assert.throws(()=>reveal(i,'invalid'));n++;
    }
  }assert.equal(n,60);
});
test('two 80% first attempts raise the level, two below 50% lower it, replay cannot alter it',async()=>{
  const w=lab(),S=w.MCSStore, L=w.MCSLevels, list=await w.MCSSpark.catalog();
  L.set(1); const basic=list.filter(x=>x.tier===1);
  await solve(w,basic[0].id,4);
  assert.equal(L.get().level,1);
  assert.equal((await solve(w,basic[0].id,5)).first,false);
  assert.equal(L.get().recent.length,1);
  assert.equal((await solve(w,basic[1].id,4)).levelChange.to,2);
  const {items}=await w.MCSSpark.history(list);
  const next=w.MCSCoach.next({catalog:list,items,level:L.get().level});
  assert.equal(list.find(x=>x.id===next.id).tier,2);assert.ok(next.reason.code);
  assert.equal(items.find(i=>i.topic.id===basic[0].id).earned.filter(Boolean).length,4);
  assert.equal(S.results.latest()[basic[0].id].earned.filter(Boolean).length,5);
  await solve(w,basic[2].id,2);
  assert.equal(L.get().level,2);assert.equal((await solve(w,basic[3].id,2)).levelChange.to,1);
});
test('placement uses 12 items across three tiers and respects uncertainty',async()=>{
  const {MCSLevels:l}=lab();const {questions:q}=await l.placement();
  assert.equal(q.length,12);
  const answer=(threshold)=>q.map(item=>item.tier<=threshold?item.options.find(o=>o.correct).key:'?');
  assert.equal(l.score(q,answer(0)).level,1);
  assert.equal(l.score(q,answer(2)).level,2);
  assert.equal(l.score(q,answer(3)).level,3);
});
test('skill reports need four attempts and the next recommendation can target the weakest skill',async()=>{
  const {MCSCoach:c,MCSSpark:s}=lab(), list=await s.catalog();
  const sample=n=>[{topic:{id:'test'},earned:Array(n).fill(false),clinical:{questions:Array.from({length:n},()=>({domain:'Monitoring'}))}}];
  assert.equal(c.profile(sample(3)).weakest,null);
  assert.equal(c.profile(sample(4)).weakest,'monitor');
  const next=c.next({catalog:list,items:sample(4),level:1});
  assert.equal(next.reason.code,'weak-skill');assert.equal(next.reason.skill,'monitor');
  assert.ok(c.mix(next.id).monitor>0);
});
test('missed answers return on Bangkok days 1, 3 and 7 and never overwrite a first attempt',async()=>{
  const w=lab(),s=w.MCSStore, baseTime=Date.UTC(2026,0,1,16,59,59),list=await w.MCSSpark.catalog();
  await solve(w,ids[0],4);
  const {items}=await w.MCSSpark.history(list);
  const missed=now=>w.MCSCoach.missed(items,{review:s.review.all(),now});
  assert.equal(missed(baseTime).length,1);
  const key=missed(baseTime)[0].key;let cursor=baseTime;
  for(const days of [1,3,7]){
    s.review.mark(key,true,cursor);
    const due=missed(cursor)[0].due;
    assert.equal(due,Math.floor((cursor+25200000)/86400000)*86400000-25200000+days*86400000);
    assert.equal(missed(due-1)[0].dueNow,false);assert.equal(missed(due)[0].dueNow,true);cursor=due;
  }
  s.review.mark(key,true,cursor);
  assert.equal(missed(cursor).length,0);
  assert.equal((await w.MCSSpark.history(list)).items[0].earned.filter(Boolean).length,4);
});
test('review mistakes reset the interval, daily activity deduplicates and rolls over at Thai midnight',()=>{
  const s=lab().MCSStore,t=Date.UTC(2026,0,2,16,59,59);
  s.review.mark('sample',true,t);s.review.mark('sample',false,t);assert.equal(s.review.all().sample.stage,0);
  s.day.addSet('first',t);s.day.addSet('first',t);s.day.addCard('test',t);
  assert.equal(s.day.get(t).sets.length,1);assert.equal(s.day.get(t+1000).cards.length,0);
});
test('locally completed shifts remain available during a remote outage',async()=>{
  const w=lab({remote:true}),list=await w.MCSSpark.catalog();await solve(w,ids[0],4);
  const h=await w.MCSSpark.history(list);
  assert.equal(h.remoteFailed,true);assert.equal(h.items.length,1);assert.equal(h.xp,42);
});
test('sign-in changes isolate conversation drafts, first attempts and review state',async()=>{
  const w=lab({remote:true}),s=w.MCSStore;await w.MCSSpark.catalog();
  const d={id:'case',picks:['A'],asked:[2],locked:[true],order:[['A','C','B','D']]};
  s.draft.set(d);s.review.mark('item',true);await solve(w,ids[0],4);
  const remote=await w.MCSSpark.openCase('lab');
  w.MCSOnlineAccountState.subject='test2';
  await assert.rejects(remote.finish([]),/changed/);
  assert.equal(s.draft.get(),null);assert.equal(s.results.get(ids[0]),null);assert.equal(s.review.all().item,undefined);
  s.clearDevice();w.MCSOnlineAccountState.subject=null;
  assert.equal(s.draft.get().order[0].join(''),'ACBD');assert.equal(s.review.all().item.stage,1);
  assert.equal(s.results.get(ids[0]).answers.length,5);
});
test('a full browser store exposes a failed save but still allows practice in memory',async()=>{
  const w=lab({denied:true}),list=await w.MCSSpark.catalog();
  assert.equal((await solve(w,ids[0],1)).persisted,false);
  assert.equal((await w.MCSSpark.history(list)).items.length,1);
  assert.equal(w.MCSStore.draft.set({id:'test',picks:[],asked:[],locked:[]}),false);
  assert.equal(w.MCSStore.draft.get().id,'test');
});
test('tutorial has seven actions in both languages, all copy variables match',()=>{
  const w=lab();assert.equal(w.MCSTutorial.steps.length,7);
  const vars=s=>[...s.matchAll(/\{\w+\}/g)].map(m=>m[0]).sort().join(',');
  for(const [id,pair] of Object.entries(w.MCSCopy)){
    assert.equal(vars(pair[0]),vars(pair[1]),id);assert.doesNotMatch(pair[1],/[ก-๙]/,id);
  }
  for(const step of w.MCSTutorial.steps)assert.ok(step.text.every(s=>s.length));
});
test('local question packs remain playable after network loss during a shift',async()=>{
  const w=lab();
  const catalog=await w.MCSSpark.catalog();
  const ready=await w.MCSLevels.localReady();
  assert.equal(ready.filter(x=>x.status==='fulfilled').length,12);
  let calls=0;w.fetch=async()=>{calls++;throw Error('offline');};
  for(const {id} of catalog)await solve(w,id,3);
  assert.equal((await w.MCSSpark.history(catalog)).items.length,12);
  assert.equal(calls,0);
});
test('rapid repeat taps cannot skip a day of spaced review',()=>{
  const w=lab(), r=w.MCSStore.review, now=Date.UTC(2026,11,1,12);
  r.mark('AR-001#1',true,now);r.mark('AR-001#1',true,now+5);
  assert.equal(r.all()['AR-001#1'].stage,1);
  r.mark('AR-001#1',true,now+86400000);assert.equal(r.all()['AR-001#1'].stage,2);
  r.mark('AR-001#1',true,now+2*86400000);assert.equal(r.all()['AR-001#1'].stage,2);
});
test('a returning account keeps its saved level when a guest used this device first',async()=>{
  const w=lab();w.MCSLevels.set(1);w.MCSOnlineAccountState.subject='learner';
  let read;
  w.mcsDatabaseReady=async()=>({firestore:()=>({doc:()=>({get:async()=>new Promise(resolve=>read=resolve)})})});
  w.listeners['mcs-online-state']();
  assert.equal(w.MCSLevels.get(),null);
  await new Promise(resolve=>setImmediate(resolve));read({exists:true,data:()=>({level:3})});
  await new Promise(resolve=>setImmediate(resolve));assert.equal(w.MCSLevels.get().level,3);
  w.MCSStore.clearDevice();assert.equal(w.MCSLevels.get().level,3);
  w.MCSOnlineAccountState.subject=null;assert.equal(w.MCSLevels.get().level,1);
});
test('recommended skill distributions agree with every built-in question',()=>{
  const c=lab().MCSCoach;
  for(const id of ids){
    const mix={};for(const q of pack(id).questions){const skill=c.skillOf(q.domain);mix[skill]=(mix[skill]||0)+1;}
    assert.deepEqual({...c.mix(id)},mix,id);
  }
});
test('the skill link picks an unplayed case near the selected tier and reports the real count',async()=>{
  const {MCSCoach:c,MCSSpark:s}=lab(),catalog=await s.catalog();
  for(const level of [1,2,3]){
    const focus=c.forSkill({skill:'decide',catalog,level});
    assert.equal(catalog.find(x=>x.id===focus.id).tier,level);
    assert.equal(focus.count,pack(focus.id).questions.filter(q=>c.skillOf(q.domain)==='decide').length);
    assert.equal(focus.replay,false);
    const items=[{topic:catalog.find(x=>x.id===focus.id),at:1,earned:Array(5).fill(false)}];
    assert.notEqual(c.forSkill({skill:'decide',catalog,level,items}).id,focus.id);
    assert.equal(c.forSkill({skill:'decide',catalog:[items[0].topic],level,items}).replay,true);
  }
});
test('first score survives merging the guest record of an older tab with a newer device record',async()=>{
  const w=lab(),list=await w.MCSSpark.catalog(),id=ids[0],key='mcs-local-results:guest';
  w.sessionStorage.setItem(key,JSON.stringify({[id]:{answers:asAnswers(id,2),at:1400}}));
  w.localStorage.setItem(key,JSON.stringify({[id]:{answers:asAnswers(id,5),at:4000}}));
  const result=await w.MCSSpark.history(list);
  assert.equal(result.items[0].earned.filter(Boolean).length,2);
  assert.equal((await solve(w,id,5)).first,false);
  assert.equal(JSON.parse(w.localStorage.getItem(key))[id].at,1400);
  assert.equal(w.sessionStorage.getItem(key),null);
});
test('skill shortcuts respect the draft, the chosen skill and offline availability',async()=>{
  const {MCSCoach:c,MCSSpark:s}=lab(),catalog=await s.catalog(),draftId='GOUT-001';
  const draft=c.forSkill({skill:'monitor',catalog,level:1,draftId});
  assert.equal(draft.resume,true);assert.equal(draft.id,draftId);
  assert.notEqual(c.forSkill({skill:'counsel',catalog,level:1,draftId}).id,draftId);
  const remote={id:'CD-001',tier:1,source:'remote'};
  assert.equal(c.forSkill({skill:'calc',catalog:[remote],online:false}),null);
  assert.equal(c.forSkill({skill:'calc',catalog:[remote],online:true}).count,3);
  assert.equal(c.forSkill({skill:'calc',catalog:[remote,...catalog],online:false}).id,'PAIN-001');
  assert.equal(c.forSkill({skill:'bogus',catalog}),null);
});
test('typed prompts match each original patient field in both interface languages',()=>{
  const find=require('../clinical-practice/case-match.js'), {labels}=require('../clinical-practice/casemap.js');
  for(const id of ids){
    const p=pack(id).patientProfile;
    for(const [i,row] of (p?.table||[]).entries()){
      for(const q of labels[row.label].ask){
        assert.ok(find(id,p,q).rows.includes(i),id+' '+row.label+' / '+q);
      }
    }
  }
});
test('compound questions use distinct chart rows and cannot mistake an allergy for medication use',()=>{
  const find=require('../clinical-practice/case-match.js');
  const label=(q,id='AR-001')=>{const p=pack(id).patientProfile;return find(id,p,q).rows.map(i=>p.table[i].label);};
  for(const q of ['อายุเท่าไหร่ แล้วแพ้ยาอะไรบ้าง','age and drug allergies','อายุและประวัติแพ้ยา'])
    assert.deepEqual(label(q),['Age','Drug Allergy']);
  assert.deepEqual(label('แพ้ยาอะไรบ้าง'),['Drug Allergy']);
  assert.deepEqual(label('แพ้ยาอะไรบ้างและกินยาอะไรบ้าง'),['Drug Allergy','Current Medication']);
  assert.deepEqual(label('are you allergic to penicillin'),['Drug Allergy']);
  assert.deepEqual(label('แพ้ยาอะไรบ้าง','SMK-001'),[]);
  assert.deepEqual(label('age and age'),['Age']);
  assert.deepEqual(label('ฟังเพลงอะไร'),[]);
  assert.equal(find('AR-001',pack('AR-001').patientProfile,'อายุและฟังเพลงอะไร').partial,true);
});
test('typed symptom and medication questions only disclose matching details',()=>{
  const find=require('../clinical-practice/case-match.js');
  const table=['Current Medication','Chief Complaint','Affected Area','Known Drug Allergy'].map(label=>({label,value:'sample'}));
  assert.deepEqual(find('CELL-001',{table},'ปวดตรงไหน').rows,[2]);
  for(const q of ['แพ้ยาอะไรบ้าง','แพ้ไอบูโพรเฟนไหม','แพ้ Paracetamol ไหม','allergic to penicillin?']){
    assert.deepEqual(find('CELL-001',{table},q).rows,[3]);
    assert.deepEqual(find('SMK-001',pack('SMK-001').patientProfile,q),{rows:[],opening:false,chart:false});
  }
  assert.deepEqual(find('TB-001',pack('TB-001').patientProfile,'ไอเป็นเลือดไหม'),{rows:[],opening:false,chart:false});
  assert.deepEqual(find('CALC-001',{table,text:'กินอาหารและยาได้'},'กินยาได้ไหม'),{rows:[],opening:false,chart:true});
  const profile=pack('AR-001').patientProfile;
  const many=find('AR-001',profile,'อายุ น้ำหนัก ส่วนสูง ประวัติแพ้ยา ยาที่กิน');
  assert.ok(new Set(many.rows).size>3);
});
test('every case has a Thai preview title and only selected local cases use early feedback',()=>{
  const {cases}=require('../clinical-practice/casemap.js');
  const heading=vm.runInNewContext(file('headings.js')+'\npracticeThaiHeading',{});
  const early=new Set(['DENG-001','PREG-001','TB-001','AF-001','HF-001']);
  for(const [id,entry] of Object.entries(cases)){
    assert.match(heading(id),/[ก-๛]/,id);
    assert.equal(entry.feedback,early.has(id)?'each':'end',id);
  }
  assert.equal(heading('unknown'),null);
});
test('a confirmed choice and a detached question cannot mutate the submitted answers',()=>{
  const field={disabled:false,isConnected:true},submit={disabled:true},received=[];
  const app={screens:{},$:selector=>({'.options':field,'[data-submit]':submit}[selector])};
  vm.runInNewContext(file('play.js'),{window:{MCSApp:app}});
  app.onChoice({},v=>received.push(v));
  const choose=value=>field.onchange({target:{name:'choice',value}});
  choose('A');
  assert.equal(submit.disabled,false);
  field.disabled=true;
  submit.disabled=true;
  choose('B');
  field.disabled=false;
  field.isConnected=false;
  choose('C');
  assert.deepEqual(received,['A']);
  assert.equal(submit.disabled,true);
});

test('A locked draft can recover its own completed case without sending the answers or adjusting the level twice',async()=>{
  const w=lab(), id='CELL-001', key=pack(ids[0]), answers=asAnswers(ids[0],100), now=Date.now();
  w.MCSSpark={openCase:async()=>({data:key,finish(){assert.fail('recovery must not submit');}})};
  vm.runInContext(file('levels.js'),w);
  w.MCSLevels.set(1);
  const session=await w.MCSSpark.openCase(id);
  const row={topic:{id},at:{toMillis:()=>now},clinical:key,matches:p=>String(p)===String(answers)};
  assert.equal(session.recover({...row,topic:{id:'other'}},answers,now),null);
  assert.equal(session.recover({...row,clinical:null},answers,now),null);
  assert.equal(session.recover(row,answers,now+20000).first,false);
  assert.equal(session.recover({...row,matches:()=>false},answers,now).first,false);
  assert.equal(w.MCSLevels.get().recent.length,0);
  assert.equal(session.recover(row,answers,now).first,true);
  assert.equal(session.recover(row,answers,now).levelChange,null);
  assert.equal(w.MCSLevels.get().recent.length,1);
  w.MCSOnlineAccountState.subject='different';
  assert.throws(()=>session.recover(row,answers,now),/changed/);
});

test('Recommendations can use saved results without offering an unavailable case or adding an incomplete chart to review',()=>{
  const w=lab(), app={screens:{},main:{addEventListener(){}},store:w.MCSStore};
  w.navigator={onLine:true};
  w.MCSApp=app;
  vm.runInContext(file('home.js'),w);
  const id=ids[0], history={items:[],remoteFailed:true};
  w.MCSStore.results.add({id,earned:[true],picks:['a'],at:Date.now(),first:true});
  const plan=app.planning(history);
  assert.equal(plan.online,false);
  assert.equal(plan.items[0].topic.id,id);
  assert.equal(history.items.length,0);
  assert.equal(app.chosen([{id:'CELL-001',source:'remote'},{id:ids[1],source:'local'}],plan,1).id,ids[1]);
});
