import { validateItem, settleEvent } from './learning.js';
import { designBrief, repeatsDesignExample } from './case-source-api.js';

const permitted = {
  author: ['teacher','academic','super'], review: ['academic'], classroom: ['teacher'],
  events: ['teacher','system','super'], people: ['system','super'], any: ['teacher','academic','system','super']
};
const day = 86400000;
const fields = 'id,title,scope,class_id,arena,starts_at,ends_at,release_at,seconds,safety_required,season,designated,status';
const meta = 'id,family,owner_id,title,format,disease,skill,state,scope,version,reviewer_id,source_url,section,synthetic,rights,consent,review_note,updated';
const uuid = () => crypto.randomUUID();
const placeholders = arr => arr.map(()=>'?').join(',');
const digest = async value => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),v=>v.toString(16).padStart(2,'0')).join('');
function inviteCode() {
  const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from(crypto.getRandomValues(new Uint8Array(10)), x=>alphabet[x%32]).join('');
}
function checkVoice(c) {
  if (!c || typeof c.prompt!=='string' || !c.prompt.trim() || !Number.isInteger(c.timeSeconds) || c.timeSeconds<10 || c.timeSeconds>90 || !Array.isArray(c.rubric) || c.rubric.length<1 || c.rubric.length>12) return 'กรอกคำถาม เวลา 10–90 วินาที และเกณฑ์อย่างน้อยหนึ่งข้อ';
  if (c.rubric.some(row=>!row || !String(row.concept||'').trim() || !Number.isInteger(row.points) || row.points<1) || c.rubric.reduce((n,r)=>n+r.points,0)!==c.maxPoints) return 'คะแนนรวมของเกณฑ์ต้องเท่ากับคะแนนเต็ม';
  return null;
}
export async function staff(ctx) {
  const {request,url,env,user,json,fail}=ctx;
  const path=url.pathname.replace(/\/$/,''); const method=request.method;
  if (!['/api/classes','/api/classes/join','/api/events','/api/guidelines','/api/issues','/api/staff'].includes(path) && !path.startsWith('/api/staff/')) return null;
  const now=Date.now(), db=env.DB;
  const stmt=(sql,...args)=>db.prepare(sql).bind(...args);
  const all=async(sql,...args)=>(await stmt(sql,...args).all()).results||[];
  const one=(sql,...args)=>stmt(sql,...args).first();
  const requireLogin=()=>{if(!user) fail(401,'กรุณาเข้าสู่ระบบก่อน');};
  const role=(allowed)=>{requireLogin();if(!allowed.includes(user.role))fail(403,'บัญชีนี้ไม่มีสิทธิ์ดำเนินการ');};
  const str=(v,limit=200,min=1)=>{if(typeof v!=='string'||v.trim().length<min||v.trim().length>limit)fail(422,'ตรวจสอบความยาวและความครบถ้วนของข้อมูล');return v.trim();};
  const opt=(v,max)=>v===undefined||v===null?'':str(v,max,0);
  const id=v=>str(v,100);
  const num=(v,l,h)=>{if(!Number.isSafeInteger(v)||v<l||v>h)fail(422,'จำนวนหรือวันที่อยู่นอกช่วงที่กำหนด');return v;};
  const source=v=>{if(!v)return '';let u;try{u=new URL(str(v,1500));}catch{fail(422,'ลิงก์แหล่งอ้างอิงไม่ถูกต้อง');}if(u.protocol!=='https:'||u.username||u.password)fail(422,'ใช้ลิงก์ HTTPS ของแหล่งอ้างอิง');return u.href;};
  const audit=(action,target,reason='')=>stmt('INSERT INTO staff_events_audit(id,actor_id,action,target_id,reason,created) SELECT ?,?,?,?,?,? WHERE changes()>0',uuid(),user.id,action,target,reason,now);
  const change=async(statement,action,target,reason='')=>{const [r]=await db.batch([statement,audit(action,target,reason)]);if(!r.meta.changes)fail(409,'ข้อมูลเปลี่ยนแปลงแล้วหรือไม่ได้รับสิทธิ์ กรุณาโหลดใหม่');};
  const validate=(format,c)=>format==='voice'?checkVoice(c):validateItem(format,c);
  const classes=()=>all('SELECT c.id,c.name,c.description,c.owner_id,c.created,(SELECT count(*) FROM memberships m WHERE m.class_id=c.id) AS member_count FROM classes c WHERE c.owner_id=? OR EXISTS(SELECT 1 FROM memberships m WHERE m.user_id=? AND m.class_id=c.id) ORDER BY c.created DESC LIMIT 100',user.id,user.id);
  const visibleEvents=()=>all("SELECT "+fields+" FROM events e WHERE status<>'cancelled' AND (e.scope='official' OR e.creator_id=? OR EXISTS(SELECT 1 FROM memberships m WHERE m.user_id=? AND m.class_id=e.class_id)) ORDER BY e.starts_at DESC LIMIT 120",user?.id??'',user?.id??'');
  if(path==='/api/events' && method==='GET')return json({events:await visibleEvents()});
  requireLogin();
  if(path==='/api/classes' && method==='GET')return json({classes:await classes()});
  if(path==='/api/guidelines' && method==='GET'){
    if(await one("SELECT 1 FROM learn_attempts a JOIN events e ON e.id=a.event_id WHERE a.user_id=? AND a.mode='competition' AND a.status='active' AND e.ends_at>? AND e.status='published' LIMIT 1",user.id,now))fail(403,'คลังแนวทางปิดระหว่างการแข่งขัน');
    return json({guidelines:await all("SELECT id,title,organization,version,source_url,section,summary,updated,next_review,CASE WHEN next_review<? THEN 'needs_review' ELSE status END AS status FROM guidelines WHERE status='current' ORDER BY updated DESC LIMIT 150",now)});
  }
  const b=method==='POST'?((typeof ctx.body==='function'?await ctx.body():await ctx.body)||{}):{};
  if(path==='/api/issues'){
    role(['student']);
    const attempt=id(method==='GET'?url.searchParams.get('attempt'):b.attempt);
    const a=await one("SELECT a.snapshot_json FROM learn_attempts a LEFT JOIN events e ON e.id=a.event_id WHERE a.id=? AND a.user_id=? AND a.status='submitted' AND (a.mode='training' OR (a.mode='competition' AND e.release_at<=?))",attempt,user.id,now);
    if(!a)fail(404,'ยังไม่มีผลสอบที่เปิดให้รายงาน');
    const items=JSON.parse(a.snapshot_json).map(q=>({id:q.id,title:q.title}));
    if(method==='GET')return json({items,issues:await all('SELECT id,question_id,status,resolution,updated FROM academic_issues WHERE reporter_id=? AND attempt_id=? ORDER BY created DESC',user.id,attempt)});
    if(method!=='POST')fail(405,'คำขอนี้ไม่รองรับ');
    const q=id(b.questionId),reason=str(b.reason,900,5),u=source(b.sourceUrl);if(!items.some(x=>x.id===q))fail(422,'ข้อสอบไม่อยู่ในชุดนี้');
    await change(stmt('INSERT OR IGNORE INTO academic_issues(id,reporter_id,attempt_id,question_id,reason,source_url,created,updated) VALUES(?,?,?,?,?,?,?,?)',uuid(),user.id,attempt,q,reason,u,now,now),'issue.open',q);return json({ok:true},201);
  }
  if(path==='/api/classes/join' && method==='POST'){
    role(['student']);const code=str(b.code,32).replace(/[-\s]/g,'').toUpperCase();
    const lim=await stmt('INSERT INTO join_limits(user_id,window,tries) VALUES (?,?,1) ON CONFLICT(user_id) DO UPDATE SET tries=CASE WHEN window<>excluded.window THEN 1 ELSE tries+1 END,window=excluded.window RETURNING tries',user.id,Math.floor(now/600000)).first();
    if(lim.tries>15)fail(429,'ลองรหัสหลายครั้ง กรุณารอ 10 นาที');
    const row=await one('SELECT id,invite_expiry,invite_uses FROM classes WHERE join_code=?',await digest(code));
    if(!row)fail(422,'รหัสเชิญไม่ถูกต้องหรือหมดอายุ');
    if(await one('SELECT 1 FROM memberships WHERE class_id=? AND user_id=?',row.id,user.id))return json({ok:true,classId:row.id});
    const [add]=await db.batch([stmt('INSERT OR IGNORE INTO memberships(class_id,user_id,created) SELECT id,?,? FROM classes WHERE id=? AND join_code=? AND invite_expiry>? AND invite_uses<200',user.id,now,row.id,await digest(code),now),stmt('UPDATE classes SET invite_uses=invite_uses+1 WHERE id=? AND changes()>0',row.id)]);
    if(!add.meta.changes && !await one('SELECT 1 FROM memberships WHERE class_id=? AND user_id=?',row.id,user.id))fail(422,'รหัสเชิญหมดอายุหรือถูกใช้ครบแล้ว');
    return json({ok:true,classId:row.id});
  }
  role(permitted.any);
  if(method==='GET' && path==='/api/staff'){
    const author=permitted.author.includes(user.role), reviewer=user.role==='academic',people=permitted.people.includes(user.role);
    const [rooms,mine,queue,bank,events,users,logs,guidelines,issues]=await Promise.all([
      user.role==='teacher'?classes():[],author?all('SELECT '+meta+' FROM questions WHERE owner_id=? ORDER BY updated DESC LIMIT 120',user.id):[],
      reviewer?all("SELECT "+meta+" FROM questions WHERE state='review' AND owner_id<>? ORDER BY updated LIMIT 100",user.id):[],
      all("SELECT q.id,q.title,q.format,q.scope,q.state,q.owner_id,q.disease,q.skill,q.version,q.synthetic,(json_type(q.content_json,'$.caseSource') IS NOT NULL) AS public_practice,coalesce(json_extract(q.content_json,'$.difficulty'),1) AS difficulty FROM questions q WHERE q.state='published' AND q.synthetic=0 AND (q.scope='central' OR q.owner_id=?) ORDER BY q.updated DESC LIMIT 200",user.id),
      user.role==='teacher'?all('SELECT '+fields+' FROM events WHERE creator_id=? ORDER BY created DESC LIMIT 100',user.id):people?all("SELECT "+fields+" FROM events WHERE scope='official' ORDER BY created DESC LIMIT 100"):[],
      people?all('SELECT id,name,role,created FROM users ORDER BY created DESC LIMIT 150'):[],
      user.role==='super'?all('SELECT a.action,a.target_id,a.reason,a.created,u.name AS actor FROM staff_events_audit a LEFT JOIN users u ON a.actor_id=u.id ORDER BY a.created DESC LIMIT 80'):[],
      reviewer?all('SELECT * FROM guidelines ORDER BY updated DESC LIMIT 120'):[],
      reviewer?all("SELECT a.id,a.question_id,q.title,a.reason,a.source_url,a.status,a.resolution,a.updated FROM academic_issues a JOIN questions q ON q.id=a.question_id ORDER BY (a.status='open') DESC,a.updated DESC LIMIT 100"):[]
    ]);return json({rooms,mine,queue,bank,events,users,logs,guidelines,issues});
  }
  if(method==='GET' && path==='/api/staff/question'){
    const row=await one('SELECT * FROM questions WHERE id=?',id(url.searchParams.get('id')));
    if(!row || (user.id!==row.owner_id && !(user.role==='academic' && ['review','published'].includes(row.state))))fail(404,'ไม่พบข้อสอบที่คุณมีสิทธิ์ดู');
    return json({question:{...row,content:JSON.parse(row.content_json),content_json:undefined}});
  }
  if(method==='GET' && path==='/api/staff/members'){
    role(permitted.classroom);const room=await one('SELECT id FROM classes WHERE id=? AND owner_id=?',id(url.searchParams.get('id')),user.id);if(!room)fail(404,'ไม่พบห้องเรียน');
    return json({members:await all('SELECT u.id,u.name,m.created FROM memberships m JOIN users u ON u.id=m.user_id WHERE m.class_id=? ORDER BY u.name LIMIT 250',room.id)});
  }
  if(method==='GET' && path==='/api/staff/results'){
    role(permitted.events);const event=await one('SELECT * FROM events WHERE id=?',id(url.searchParams.get('id')));
    if(!event||(user.role==='teacher'?event.scope!=='classroom'||event.creator_id!==user.id:event.scope!=='official'))fail(404,'ไม่พบการแข่งขัน');
    if(event.release_at>now)fail(409,'เปิดดูผลได้เมื่อถึงเวลาประกาศ');
    if(!await settleEvent(db,event.id,now))fail(409,'กำลังสรุปผลจากการตอบครั้งสุดท้าย กรุณาโหลดอีกครั้ง');
    const results=await all("SELECT display_name,score_bp,eligible,safety,submitted FROM learn_attempts WHERE event_id=? AND mode='competition' AND status='submitted' ORDER BY eligible DESC,score_bp DESC LIMIT 200",event.id);
    const quality=await all("WITH points AS (SELECT a.id AS attempt,i.key AS idx,json_extract(i.value,'$.id') AS qid,json_extract(i.value,'$.title') AS title,SUM(json_extract(d.value,'$.earned')) AS earned,SUM(json_extract(d.value,'$.possible')) AS possible,MAX(json_extract(d.value,'$.choiceId') IS NOT NULL) AS answered FROM learn_attempts a,json_each(a.snapshot_json) i,json_each(a.state_json,'$.answers') d WHERE a.event_id=? AND a.status='submitted' AND a.mode='competition' AND i.key=json_extract(d.value,'$.index') GROUP BY a.id,i.key) SELECT qid,title,COUNT(*) AS n,CASE WHEN COUNT(*)>=30 THEN SUM(earned=possible) END AS correct,CASE WHEN COUNT(*)>=30 THEN SUM(answered=0) END AS unanswered FROM points GROUP BY qid,title ORDER BY title LIMIT 50",event.id);
    return json({results,quality});
  }
  if(method!=='POST')fail(405,'คำขอนี้ไม่รองรับ');
  if(path==='/api/staff/classes' || path==='/api/staff/rotate'){
    role(permitted.classroom);const code=inviteCode(), hash=await digest(code);
    if(path.endsWith('/rotate')){
      const room=id(b.id);await change(stmt('UPDATE classes SET join_code=?,invite_expiry=?,invite_uses=0 WHERE id=? AND owner_id=?',hash,now+day*7,room,user.id),'invite.rotate',room);
      return json({id:room,code,expiresAt:now+day*7});
    }
    const room=uuid();await change(stmt('INSERT INTO classes(id,owner_id,name,description,join_code,invite_expiry,created) VALUES (?,?,?,?,?,?,?)',room,user.id,str(b.name,150),opt(b.description,700),hash,now+day*7,now),'class.create',room);
    return json({id:room,code,expiresAt:now+day*7},201);
  }
  if(path==='/api/staff/remove-member'){
    role(permitted.classroom);const room=id(b.id);const target=id(b.userId);
    await change(stmt('DELETE FROM memberships WHERE class_id=? AND user_id=? AND EXISTS(SELECT 1 FROM classes WHERE id=? AND owner_id=?)',room,target,room,user.id),'member.remove',room,str(b.reason,500));return json({ok:true});
  }
  if(path==='/api/staff/questions'){
    role(permitted.author);const {format,content}=b;
    if(!['mcq','branch','voice'].includes(format)||!content||typeof content!=='object'||JSON.stringify(content).length>50000)fail(422,'ตรวจสอบรูปแบบและขนาดข้อสอบ');
    const title=str(b.title,200),skill=str(b.skill,100),disease=opt(b.disease,100),url=source(b.sourceUrl),section=opt(b.section,300);
    if(content.difficulty!==undefined)num(content.difficulty,1,3);
    delete content.caseSource;
    delete content.designSource;
    if(b.id||b.parentId){
      const prior=await one("SELECT json_extract(content_json,'$.caseSource') AS provenance,json_extract(content_json,'$.designSource') AS design FROM questions WHERE id=? AND owner_id=?",id(b.id||b.parentId),user.id);
      if(prior?.provenance)content.caseSource=JSON.parse(prior.provenance);
      if(prior?.design)content.designSource=JSON.parse(prior.design);
    }else if(b.designCaseId){
      const brief=designBrief(id(b.designCaseId));
      if(!brief)fail(422,'ไม่พบหัวข้อต้นแบบที่เลือกสำหรับข้อสอบใหม่');
      content.designSource=brief;
    }
    const state=JSON.stringify(content); const synthetic=b.synthetic===true||content.synthetic===true?1:0,rights=b.rights===true?1:0;
    if(b.id){
      const q=id(b.id);await change(stmt("UPDATE questions SET format=?,title=?,disease=?,skill=?,content_json=?,synthetic=max(synthetic,?),rights=?,source_url=?,section=?,state='draft',scope='private',consent=0,updated=? WHERE id=? AND owner_id=? AND state IN ('draft','returned')",format,title,disease,skill,state,synthetic,rights,url,section,now,q,user.id),'question.edit',q);return json({id:q});
    }
    const q=uuid();let family=q, version=1,parentSynthetic=0;
    if(b.parentId){const base=await one('SELECT family,synthetic FROM questions WHERE id=? AND owner_id=?',id(b.parentId),user.id);if(!base)fail(404,'ไม่พบฉบับต้นทาง');family=base.family;parentSynthetic=base.synthetic;version=(await one('SELECT MAX(version) AS v FROM questions WHERE family=?',family)).v+1;}
    await change(stmt("INSERT INTO questions(id,family,owner_id,state,format,title,disease,skill,content_json,synthetic,rights,version,source_url,section,created,updated) VALUES(?,?,?,'draft',?,?,?,?,?,?,?,?,?,?,?,?)",q,family,user.id,format,title,disease,skill,state,Math.max(parentSynthetic,synthetic),rights,version,url,section,now,now),'question.create',q);
    return json({id:q},201);
  }
  if(path==='/api/staff/submit' || path==='/api/staff/review'){
    const submitting=path.endsWith('/submit');role(submitting?permitted.author:permitted.review);
    const q=await one('SELECT * FROM questions WHERE id=?',id(b.id));if(!q)fail(404,'ไม่พบข้อสอบ');
    if(submitting && q.owner_id!==user.id)fail(403,'เฉพาะเจ้าของข้อสอบเท่านั้น');
    if(!submitting && q.owner_id===user.id)fail(403,'ผู้ตรวจต้องเป็นคนละบัญชีกับผู้สร้าง');
    const reason=submitting?'':str(b.reason,1200,3);
    if(!submitting && b.decision==='return'){
      await change(stmt("UPDATE questions SET state='returned',review_note=?,updated=? WHERE id=? AND state='review' AND owner_id<>?",reason,now,q.id,user.id),'question.return',q.id,reason);return json({ok:true});
    }
    if(q.synthetic||!q.rights||!q.source_url||!q.section)fail(422,'ต้องใช้ข้อสอบที่มีสิทธิ์เผยแพร่ มีแหล่งอ้างอิงพร้อมหน้าหรือหัวข้อ และผ่านการคัดแยกข้อมูลสาธิต');
    const content=JSON.parse(q.content_json);
    const error=validate(q.format,content);if(error)fail(422,error);
    if(content.designSource && repeatsDesignExample(content.designSource.id,q.format,content))
      fail(422,'ข้อสอบใหม่ต้องเขียนสถานการณ์และชุดตัวเลือกขึ้นเอง กรุณาแก้ส่วนที่เหมือนตัวอย่างก่อนส่งตรวจ');
    if(submitting){
      if(!['private','central'].includes(b.scope)||(b.scope==='central'&&b.consent!==true))fail(422,'กรุณาระบุขอบเขตการใช้และยืนยันการส่งเข้าคลังกลาง');
      await change(stmt("UPDATE questions SET scope=?,consent=?,state='review',updated=? WHERE id=? AND owner_id=? AND state IN ('draft','returned') AND updated=?",b.scope,b.consent===true?1:0,now,q.id,user.id,q.updated),'question.submit',q.id);return json({ok:true});
    }
    if(b.decision!=='approve'||b.qualified!==true||b.checked!==true)fail(422,'ต้องยืนยันคุณสมบัติผู้ตรวจ รวมถึงตรวจแหล่งอ้างอิง ความปลอดภัย สิทธิ์ และการให้คะแนน');
    await change(stmt("UPDATE questions SET state='published',reviewer_id=?,review_note=?,updated=? WHERE id=? AND state='review' AND owner_id<>? AND updated=?",user.id,reason,now,q.id,user.id,q.updated),'question.publish',q.id,reason);
    return json({ok:true});
  }
  if(path==='/api/staff/retire'){
    role(permitted.review);const q=id(b.id),reason=str(b.reason,1200,3);
    await change(stmt("UPDATE questions SET state='retired',review_note=?,updated=? WHERE id=? AND state='published'",reason,now,q),'question.retire',q,reason);return json({ok:true});
  }
  if(path==='/api/staff/resolve'){
    role(permitted.review);const key=id(b.id),resolution=str(b.reason,900,4);
    if(!['accepted','declined'].includes(b.decision))fail(422,'เลือกผลการพิจารณา');
    await change(stmt("UPDATE academic_issues SET status=?,resolution=?,reviewer_id=?,updated=? WHERE id=? AND status='open'",b.decision,resolution,user.id,now,key),'issue.'+b.decision,key,resolution);return json({ok:true});
  }
  if(path==='/api/staff/roles'){
    role(permitted.people);const target=id(b.id),newRole=b.role,reason=str(b.reason,500,3);
    if(target===user.id)fail(403,'เปลี่ยนบทบาทบัญชีของตนเองไม่ได้');
    const roles=user.role==='system'?['student','teacher']:['student','teacher','system','academic'];
    if(!roles.includes(newRole))fail(403,'ไม่มีสิทธิ์แต่งตั้งบทบาทนี้');
    await change(stmt('UPDATE users SET role=? WHERE id=? AND role IN ('+placeholders(roles)+') AND role<>?',newRole,target,...roles,newRole),'role.'+newRole,target,reason);return json({ok:true});
  }
  if(path==='/api/staff/events'){
    role(permitted.events);const official=b.scope==='official';if(b.scope!=='classroom'&&!official)fail(422,'ระบุขอบเขตสนามแข่งขัน');
    if(official && user.role==='teacher'||!official&&user.role!=='teacher')fail(403,'ไม่มีสิทธิ์จัดสนามนี้');
    const room=official?null:id(b.classId);if(room && !await one('SELECT 1 FROM classes WHERE owner_id=? AND id=?',user.id,room))fail(403,'คุณไม่ได้ดูแลห้องเรียนนี้');
    const title=str(b.title,160), starts=num(b.startsAt,1,now+day*731),ends=num(b.endsAt,Math.max(now,starts)+1,starts+day*90),release=num(b.releaseAt??ends,ends,ends+day*30);
    if(!['disease','skill','integrated'].includes(b.arena))fail(422,'ประเภทสนามไม่ถูกต้อง');
    const ids=b.questionIds;if(!Array.isArray(ids)||!ids.length||ids.length>50||new Set(ids).size!==ids.length)fail(422,'เลือกข้อสอบที่ผ่านการรับรอง 1–50 ข้อโดยไม่ซ้ำ');
    ids.forEach(x=>id(x));const seconds=num(b.seconds,5,3600),safety=b.safetyRequired===true, season=opt(b.season,100)||null,designation=official&&b.designated===true;
    if(designation&&!season)fail(422,'กรุณาระบุฤดูกาล');
    const perm="state='published' AND reviewer_id<>owner_id AND synthetic=0 AND format IN ('mcq','branch') AND json_type(content_json,'$.caseSource') IS NULL AND (scope='central' OR (?=0 AND scope='private' AND owner_id=?))";
    const set=await all('SELECT id,content_json FROM questions WHERE id IN ('+placeholders(ids)+') AND '+perm,...ids,official?1:0,user.id);
    if(set.length!==ids.length || safety && !set.some(q=>JSON.parse(q.content_json).safetyAssessed===true))fail(422,'ต้องใช้ข้อสอบใหม่ที่ยังไม่เปิดเฉลยและผ่านเกณฑ์ของสนาม ข้อที่นำเข้าจากคลังร่างสาธารณะใช้ฝึกได้เท่านั้น');
    const event=uuid();
    const keys=JSON.stringify(ids),selected="(SELECT value FROM json_each(?))";
    const eligible="(SELECT COUNT(*) FROM questions WHERE id IN "+selected+" AND "+perm+")=?";
    const free="NOT EXISTS(SELECT 1 FROM events e,json_each(e.question_ids) j WHERE e.status='published' AND e.release_at>? AND j.value IN "+selected+")";
    const unseen="NOT EXISTS(SELECT 1 FROM learn_attempts a,json_each(a.snapshot_json) i WHERE a.mode IN ('training','competition') AND json_extract(i.value,'$.id') IN "+selected+")";
    await change(stmt('INSERT INTO events(id,title,scope,class_id,arena,starts_at,ends_at,release_at,seconds,question_ids,creator_id,safety_required,season,designated,created) SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,?,? WHERE '+eligible+' AND '+free+' AND '+unseen,event,title,b.scope,room,b.arena,starts,ends,release,seconds,keys,user.id,safety?1:0,season,designation?1:0,now,keys,official?1:0,user.id,ids.length,now,keys,keys),'event.publish',event);return json({id:event},201);
  }
  if(path==='/api/staff/cancel-event'){
    role(permitted.events);const event=id(b.id),reason=str(b.reason,600,3);
    await change(stmt("UPDATE events SET status='cancelled' WHERE id=? AND status='published' AND starts_at>? AND (scope='official' AND ? IN ('super','system') OR scope='classroom' AND creator_id=?)",event,now,user.role,user.id),'event.cancel',event,reason);return json({ok:true});
  }
  if(path==='/api/staff/guidelines'){
    role(permitted.review);const key=uuid(),u=source(b.sourceUrl);if(!u||b.checked!==true)fail(422,'กรุณาตรวจแหล่งทางการและยืนยันสิทธิ์ของสรุป');
    await change(stmt('INSERT INTO guidelines(id,title,organization,version,source_url,section,summary,updated,next_review,reviewer_id) VALUES (?,?,?,?,?,?,?,?,?,?)',key,str(b.title,190),str(b.organization,180),str(b.version,80),u,str(b.section,180),str(b.summary,2000),now,num(b.nextReview??now+day*30,now,now+day*1095),user.id),'guideline.publish',key);
    return json({id:key},201);
  }
  if(path==='/api/staff/withdraw-guideline'){
    role(permitted.review);const key=id(b.id),reason=str(b.reason,600,3);
    await change(stmt("UPDATE guidelines SET status='withdrawn',updated=? WHERE id=? AND status='current'",now,key),'guideline.withdraw',key,reason);return json({ok:true});
  }
  fail(404,'ไม่พบการทำงานนี้');
}
