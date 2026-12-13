import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomBytes,pbkdf2Sync } from 'node:crypto';
import test from 'node:test';
import worker from '../src/worker.js';
import { caseDrafts } from '../src/case-drafts.js';
import { initializedD1,testClient } from './d1-fixture.mjs';

const publicCatalogue=JSON.parse(readFileSync(new URL('../public/case-catalogue.json',import.meta.url),'utf8'));
const protectedFields=new Set(['answer','answers','correct','answerKey','rationale','options','prompt','clinicalNote','owner_id','reviewer_id','content_json']);
function checkPublicFields(object){
  if (!object || typeof object!=='object') return;
  for (const [key,value] of Object.entries(object)){
    assert.ok(!protectedFields.has(key),'public metadata contains '+key);
    checkPublicFields(value);
  }
}
function ok(response){assert.ok(response.status>=200&&response.status<300,JSON.stringify(response.body));return response.body;}
function setup(t) {
  const salt=randomBytes(16), password=randomBytes(24).toString('base64url');
  const digest=pbkdf2Sync(password,salt,100000,32,'sha256').toString('base64url');
  const env={DB:initializedD1(),ADMIN_LOGIN:'qa-case-owner',ADMIN_PASSWORD_HASH:['pbkdf2',100000,salt.toString('base64url'),digest].join('$')};
  t.after(()=>env.DB.close());
  return {env,password,api:()=>testClient(worker,env)};
}

test('public library contains only training topics; complete source inventories and case drafts are instructor-only',async t=>{
  const room=setup(t),owner=room.api();
  ok(await owner('/api/auth/login',{login:room.env.ADMIN_LOGIN,password:room.password}));
  const catalogue=ok(await owner('/api/staff/source-cases'));
  const primary=JSON.parse(readFileSync(new URL('../portable-demo/practice/topics.json',import.meta.url),'utf8'));
  assert.deepEqual(publicCatalogue,{version:1,locale:'th-TH',topics:primary.topics.map(({id,title})=>({id,title}))});
  assert.equal(new Set(publicCatalogue.topics.map(t=>t.id)).size,8);
  const sourceIds=new Set(catalogue.sources.map(source=>source.id));
  assert.equal(sourceIds.size,4);
  assert.equal(catalogue.sources.length,sourceIds.size);
  assert.ok(catalogue.cases.length>0);
  const draftIds=Object.keys(caseDrafts);
  assert.equal(new Set(catalogue.cases.map(x=>x.id)).size,catalogue.cases.length);
  assert.deepEqual([...draftIds].sort(),catalogue.cases.map(x=>x.id).sort());
  for(const source of catalogue.sources)assert.ok(source.title?.trim() && source.coverageNote?.trim());
  // Published practice cases include learner feedback. Curated catalogue
  // listings still omit the answer keys of the private source drafts.
  checkPublicFields(catalogue.sources);
  checkPublicFields(catalogue.cases);
  assert.equal(catalogue.sources.reduce((sum,source)=>sum+source.pages,0),690);
  const ple=catalogue.sources.find(source=>source.id==='ple');
  assert.equal(ple.questionIndex.total,765);
  assert.equal(ple.questionIndex.chapters.reduce((sum,ch)=>sum+ch.count,0),765);
  assert.deepEqual(ple.questionIndex.chapters.map(ch=>ch.number),Array.from({length:20},(_,i)=>i+1));
  for(const chapter of ple.questionIndex.chapters){
    assert.ok(chapter.count>0&&chapter.rows.length>0);
    assert.ok(chapter.rows.every(row=>/\d/.test(row.page)&&row.items?.trim()));
  }
  const demonstrations=JSON.parse(readFileSync(new URL('../src/reading-exercises.json',import.meta.url),'utf8'));
  assert.equal(demonstrations?.length,8);
  assert.equal(new Set(demonstrations.map(d=>d.id)).size,demonstrations.length);
  for(const sourceId of sourceIds)assert.equal(demonstrations.filter(d=>d.sourceId===sourceId).length,2);
  for(const demo of demonstrations){
    assert.ok(demo.id && demo.title && demo.prompt && demo.pages);
    assert.ok(caseDrafts[demo.caseId], 'clinical case is traceable to a specific source exercise');
    assert.equal(caseDrafts[demo.caseId].sourceId,demo.sourceId);
    assert.ok(demo.refs?.some(ref=>ref.url?.startsWith('https://')&&ref.locator?.trim()),'clinical decision has a specific evidence reference');
    assert.ok(Array.isArray(demo.options)&&demo.options.length>=2);
    assert.ok(Number.isInteger(demo.correct)&&demo.correct>=0&&demo.correct<demo.options.length);
    assert.ok(demo.options.every(o=>o.text?.trim()&&o.feedback?.trim()));
  }
  const seenPrompts=new Set();
  for(const row of catalogue.cases){
    const draft=caseDrafts[row.id];
    assert.ok(sourceIds.has(row.sourceId));
    assert.equal(draft.sourceId,row.sourceId);
    assert.ok(row.title?.trim() && row.topic?.trim() && row.skill?.trim() && row.sourceUnit?.trim());
    assert.ok(String(row.pages).match(/\d/),'physical PDF page locator missing on '+row.id);
    assert.ok(typeof draft.prompt==='string' && draft.prompt.trim().length>9,'missing original learning point '+row.id);
    const normalized=draft.prompt.normalize('NFKC').replace(/\s/g,'');
    assert.ok(!seenPrompts.has(normalized),'duplicate prompt '+row.id);seenPrompts.add(normalized);
    assert.ok(['supported','needs-review'].includes(draft.verification));
    assert.ok(Array.isArray(draft.options) && draft.options.length>=2,'missing answer alternatives '+row.id);
    assert.equal(new Set(draft.options.map(o=>o.text.trim())).size,draft.options.length);
    if(draft.verification==='supported'){
      assert.ok(Number.isInteger(draft.correct)&&draft.correct>=0&&draft.correct<draft.options.length,'unsupported answer index '+row.id);
      assert.ok(draft.options.every(o=>o.rationale?.trim()),'missing choice rationale '+row.id);
      assert.ok(draft.refs?.some(r=>r.title?.trim() && r.locator?.trim() && /^https:\/\//.test(r.url)), 'missing traceable support '+row.id);
    }else assert.ok(draft.issues?.length,'review issue must be explicit '+row.id);
    assert.equal(draft.reviewer_id,undefined);
  }
});

test('public inventory visibility, source-detail authorization, idempotent private import and independent publication gate',async t=>{
  const room=setup(t),anonymous=room.api(),owner=room.api(),teacher=room.api(),student=room.api();
  const staffPath='/api/staff/source-cases';
  assert.equal((await anonymous(staffPath)).status,401);
  assert.equal(ok(await owner('/api/auth/login',{login:room.env.ADMIN_LOGIN,password:room.password})).user.role,'super');
  const T=ok(await teacher('/api/auth/register',{name:'QA author',login:'case-qa-author',password:randomBytes(24).toString('base64url')})).user;
  ok(await student('/api/auth/register',{name:'QA learner',login:'case-qa-learner',password:randomBytes(24).toString('base64url')}));
  ok(await owner('/api/staff/roles',{id:T.id,role:'teacher',reason:'QA source library author'}));
  assert.equal((await student(staffPath)).status,403);
  const list=ok(await teacher(staffPath)).cases;
  assert.equal(list.length,Object.keys(caseDrafts).length);checkPublicFields(list);
  const chosen=list.find(x=>x.verification==='supported')||list[0];
  const endpoint=staffPath+'/'+encodeURIComponent(chosen.id);
  const detail=ok(await teacher(endpoint)).case;
  assert.ok(detail.prompt);assert.ok(detail.options?.length);
  assert.equal((await student(endpoint)).status,403);
  assert.equal((await student(endpoint+'/import',{})).status,403);
  const imported=ok(await teacher(endpoint+'/import',{}));
  assert.equal(imported.created,true);
  assert.deepEqual(ok(await teacher(endpoint+'/import',{})),{id:imported.id,created:false});
  const copy=ok(await owner(endpoint+'/import',{}));assert.notEqual(copy.id,imported.id);
  const draft=ok(await teacher('/api/staff/question?id='+imported.id)).question;
  assert.deepEqual([draft.state,draft.scope,draft.rights,draft.reviewer_id],['draft','private',0,null]);
  assert.equal(draft.content.caseSource.id,chosen.id);
  assert.equal(ok(await owner('/api/staff/question?id='+copy.id)).question.owner_id,(await owner('/api/me')).body.user.id);
  assert.ok((await teacher('/api/staff/submit',{id:imported.id,scope:'central',consent:true})).status>=400);
  assert.equal(ok(await student('/api/learn')).catalog.length,0);
  const queue=ok(await owner('/api/staff'));
  assert.ok(queue.logs.some(event=>event.action==='question.import'));
  const flagged=list.find(row=>row.verification==='needs-review');
  if(flagged){
    const issue=ok(await teacher(staffPath+'/'+encodeURIComponent(flagged.id)+'/import',{}));
    const blocked=ok(await teacher('/api/staff/question?id='+issue.id)).question;
    assert.equal(blocked.content.correct,null);
    assert.ok(blocked.content.caseSource.issues.length);
  }
  // Explicit reviewer workflow exercised using only a disposable SQLite DB.
  // No rights, content sign-off or real-user publication is asserted here.
  const reviewer=room.api();
  const R=ok(await reviewer('/api/auth/register',{name:'QA reviewer',login:'case-qa-reviewer',password:randomBytes(24).toString('base64url')})).user;
  ok(await owner('/api/staff/roles',{id:R.id,role:'academic',reason:'Test fixture reviewer'}));
  const {caseSource,...editedContent}=draft.content;
  const editor={id:imported.id,title:draft.title,skill:draft.skill,disease:draft.disease,format:'mcq',content:editedContent,rights:true,synthetic:false,sourceUrl:draft.source_url,section:draft.section};
  ok(await teacher('/api/staff/questions',editor));
  const retained=ok(await teacher('/api/staff/question?id='+imported.id)).question;
  assert.equal(retained.content.caseSource.id,caseSource.id);
  assert.equal(retained.content.caseSource.distribution,'public-practice');
  const {id:originalId,...revision}=editor;
  const child=ok(await teacher('/api/staff/questions',{...revision,parentId:originalId})).id;
  assert.equal(ok(await teacher('/api/staff/question?id='+child)).question.content.caseSource.id,caseSource.id);
  const openClass=ok(await teacher('/api/staff/classes',{name:'Catalog QA classroom'}));
  for(const id of [imported.id,child]){
    ok(await teacher('/api/staff/submit',{id,scope:'central',consent:true}));
    ok(await reviewer('/api/staff/review',{id,decision:'approve',checked:true,qualified:true,reason:'Independent QA workflow in the ephemeral test database'}));
    const start=Date.now()+60000;
    const event={title:'Sealed event eligibility test',arena:'skill',startsAt:start,endsAt:start+600000,questionIds:[id],seconds:60};
    for(const [organizer,scope,extra] of [[owner,'official',{}],[teacher,'classroom',{classId:openClass.id}]]){
      const blocked=await organizer('/api/staff/events',{...event,scope,...extra});
      assert.ok(blocked.status>=400&&blocked.status<500,'published public-practice item cannot be reserved for '+scope);
    }
  }
  assert.ok(ok(await student('/api/learn')).catalog.some(group=>group.skill===draft.skill && group.count===2));
});

test('topic briefs produce fresh private questions with preserved attribution and independent review',async t=>{
  const room=setup(t),owner=room.api(),author=room.api(),peer=room.api(),student=room.api();
  ok(await owner('/api/auth/login',{login:room.env.ADMIN_LOGIN,password:room.password}));
  for(const [client,login] of [[author,'source-design-author'],[peer,'source-design-reviewer']]){
    const user=ok(await client('/api/auth/register',{login,name:login,password:randomBytes(24).toString('base64url')})).user;
    ok(await owner('/api/staff/roles',{id:user.id,role:'academic',reason:'Temporary source-design test role'}));
  }
  ok(await student('/api/auth/register',{login:'source-design-student',name:'QA',password:randomBytes(24).toString('base64url')}));
  const source=Object.values(caseDrafts).find(c=>c.verification==='supported'&&c.refs?.[0]?.url);
  assert.ok(source);
  const origin='/api/staff/source-cases/'+encodeURIComponent(source.id);
  assert.equal((await student(origin+'/brief')).status,403);
  const brief=ok(await author(origin+'/brief')).brief;
  checkPublicFields(brief);
  assert.equal(brief.skill,source.skill);assert.equal(brief.sourceUnit,source.sourceUnit);assert.ok(brief.sourceTitle);
  const draft={title:'ข้อสอบใหม่ในฐานทดสอบ',format:'mcq',disease:brief.topic,skill:brief.skill,
    designCaseId:brief.id,sourceUrl:brief.reference.url,section:brief.reference.locator,rights:true,
    content:{prompt:'ผู้ป่วยสมมตินำยาใหม่มาขอทบทวน ควรเริ่มประเมินอย่างไร',
      options:[{id:'a',text:'ตรวจยาที่ใช้จริงและเวลาที่เริ่มยา',rationale:'ข้อมูลรายการยาช่วยให้ประเมินความเสี่ยงได้'},
        {id:'b',text:'สรุปจากสีเม็ดยา',rationale:'สีเม็ดอย่างเดียวระบุตัวยาไม่ได้'}],correct:'a',maxPoints:10,timeSeconds:90}};
  const first=ok(await author('/api/staff/questions',draft)).id;
  const second=ok(await author('/api/staff/questions',draft)).id;
  assert.notEqual(first,second);
  const fetchQuestion=async()=>ok(await author('/api/staff/question?id='+first)).question;
  const orig=await fetchQuestion();assert.equal(orig.state,'draft');assert.equal(orig.scope,'private');assert.equal(orig.reviewer_id,null);
  assert.deepEqual(orig.content.designSource,brief);assert.equal(orig.content.caseSource,undefined);
  const submit=()=>author('/api/staff/submit',{id:first,scope:'private'});
  ok(await author('/api/staff/questions',{...draft,id:first,content:{...draft.content,prompt:source.prompt}}));
  assert.equal((await submit()).status,422);
  const options=source.options.map((o,i)=>({id:'o'+i,text:o.text,rationale:o.rationale})).reverse();
  ok(await author('/api/staff/questions',{...draft,id:first,content:{...draft.content,options,correct:options[0].id}}));
  assert.equal((await submit()).status,422);
  const edited={...draft.content,prompt:'ผู้ป่วยสมมติจำชื่อยาที่เริ่มใช้ไม่ได้ เภสัชกรควรถามหรือหาข้อมูลอะไรเพิ่มเติม'};
  ok(await author('/api/staff/questions',{...draft,id:first,content:{...edited,designSource:{id:'forged'}}}));
  assert.deepEqual((await fetchQuestion()).content.designSource,brief);
  ok(await submit());assert.equal((await fetchQuestion()).state,'review');
  assert.deepEqual(ok(await student('/api/learn')).catalog,[]);
  const decision={id:first,decision:'approve',reason:'Independent review in an isolated test database',qualified:true,checked:true};
  assert.equal((await author('/api/staff/review',decision)).status,403);
  ok(await peer('/api/staff/review',decision));assert.equal((await fetchQuestion()).state,'published');
});
