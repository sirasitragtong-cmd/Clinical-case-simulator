import assert from 'node:assert/strict';
import test from 'node:test';
import {staff} from '../src/staff.js';
import {initializedD1} from './d1-fixture.mjs';

function createFixture(t) {
  const db = initializedD1();
  t.after(()=>db.close());
  const roles = {owner:'super',faculty:'teacher',second:'teacher',reviewer:'academic',learner:'student',peer:'student',operator:'system'};
  for(const [id,role] of Object.entries(roles)) {
    db.prepare('INSERT INTO users(id,name,role,created) VALUES (?,?,?,?)').bind(id,id,role,new Date().toISOString()).run();
  }
  const api = async (id,path,body) => {
    const url = new URL(path,'https://staff-test.invalid');
    const request = new Request(url,{method:body===undefined?'GET':'POST'});
    return staff({user:{id,role:roles[id],name:id},env:{DB:db},request,url,body,json:v=>v,
      fail(status,message){throw Object.assign(Error(message),{status});}});
  };
  return {api,db};
}
test('class invitation rotation, stored hash and membership boundaries',async t=>{
  const {api,db}=createFixture(t);
  const {id,code}=await api('faculty','/api/staff/classes',{name:'QA room'});
  assert.notEqual(db.prepare('SELECT join_code FROM classes WHERE id=?').bind(id).first().join_code,code);
  await api('learner','/api/classes/join',{code});
  await api('learner','/api/classes/join',{code});
  assert.equal(db.prepare('SELECT invite_uses FROM classes WHERE id=?').bind(id).first().invite_uses,1);
  await assert.rejects(api('second','/api/staff/rotate',{id}),{status:409});
  await assert.rejects(api('peer','/api/staff/members?id='+id),{status:403});
  const next=await api('faculty','/api/staff/rotate',{id});
  await assert.rejects(api('peer','/api/classes/join',{code}),{status:422});
  await api('peer','/api/classes/join',{code:next.code});
  await api('faculty','/api/staff/remove-member',{id,userId:'peer',reason:'QA leave'});
  assert.equal((await api('peer','/api/classes')).classes.length,0);
});
test('independent immutable publication, irreversible demo flag and separated report handling',async t=>{
  const {api,db}=createFixture(t);
  const draft={format:'mcq',title:'QA navigation',skill:'navigation',sourceUrl:'https://example.org/qa',section:'section 1',rights:true,content:{prompt:'Choose a button',maxPoints:10,timeSeconds:30,correct:'a',options:[{id:'a',text:'Open',rationale:'Opens the page'},{id:'b',text:'Close',rationale:'Closes the page'}]}};
  const {id}=await api('reviewer','/api/staff/questions',draft);
  await api('reviewer','/api/staff/submit',{id,scope:'central',consent:true});
  const approve={id,decision:'approve',reason:'Checked the referenced material',qualified:true,checked:true};
  await assert.rejects(api('reviewer','/api/staff/review',approve),{status:403});
  await assert.rejects(api('owner','/api/staff/review',approve),{status:403});
  const {id:demo}=await api('faculty','/api/staff/questions',{...draft,synthetic:true});
  await api('faculty','/api/staff/questions',{...draft,id:demo,synthetic:false});
  await assert.rejects(api('faculty','/api/staff/submit',{id:demo,scope:'central',consent:true}),{status:422});
  const {id:q}=await api('faculty','/api/staff/questions',draft);
  await assert.rejects(api('operator','/api/staff/question?id='+q),{status:404});
  await api('faculty','/api/staff/submit',{id:q,scope:'central',consent:true});
  await api('reviewer','/api/staff/review',{...approve,id:q});
  await assert.rejects(api('faculty','/api/staff/questions',{...draft,id:q,title:'Changed'}),{status:409});
  const cloned=await api('faculty','/api/staff/questions',{...draft,parentId:q});
  assert.notEqual(cloned.id,q);
  const {question}=await api('faculty','/api/staff/question?id='+cloned.id);
  assert.equal(question.version,2);assert.equal(question.state,'draft');
  db.prepare("INSERT INTO learn_attempts(id,user_id,display_name,mode,status,created,updated,day,client_key,state_json,snapshot_json) VALUES('test-attempt','learner','learner','training','submitted',1,1,'2026-12-10','qa','{}',?)").bind(JSON.stringify([{id:q,title:'QA navigation'}])).run();
  const input={attempt:'test-attempt',questionId:q,reason:'Please review the wording.'};
  await assert.rejects(api('peer','/api/issues',input),{status:404});
  await api('learner','/api/issues',input);
  const ticket=(await api('learner','/api/issues?attempt=test-attempt')).issues[0];
  assert.equal(ticket.status,'open');
  await assert.rejects(api('operator','/api/staff/resolve',{id:ticket.id,decision:'accepted',reason:'QA resolved'}),{status:403});
  await api('reviewer','/api/staff/resolve',{id:ticket.id,decision:'accepted',reason:'QA resolved'});
  assert.equal((await api('learner','/api/issues?attempt=test-attempt')).issues[0].resolution,'QA resolved');
  const now=Date.now();
  await assert.rejects(api('operator','/api/staff/events',{scope:'official',arena:'skill',title:'QA event',startsAt:now,endsAt:now+100000,questionIds:[q],seconds:30}),{status:409});
});
