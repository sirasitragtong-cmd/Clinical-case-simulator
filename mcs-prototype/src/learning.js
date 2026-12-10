// The browser gets the current decision only. Frozen author content and answer keys stay here.
const dayMs = 86400000;
const fmtDay = time => new Date(time + 7 * 3600000).toISOString().slice(0, 10);
const dayNum = text => Math.floor(Date.parse(text + 'T00:00:00Z') / dayMs);
const pos = (v, max) => Number.isInteger(v) && v > 0 && v <= max;
const nonempty = v => typeof v === 'string' && v.trim().length > 0;
const obj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const formatOf = s => s === 'branching' ? 'branch' : s;
const list = async (db, sql, ...args) => (await db.prepare(sql).bind(...args).all()).results || [];
const first = (db, sql, ...args) => db.prepare(sql).bind(...args).first();
const option = (id, text, rationale, extra={}) => ({id,text,rationale,...extra});
const demoSrc = 'คู่มือการใช้งาน MCS • บทนำ';
const demoGuide = 'การฝึกเปิดคู่มือได้ระหว่างทำชุด คำอธิบายแบบรายข้อจะเปิดหลังส่งทั้งชุด ส่วนทางเลือกในสถานการณ์หลายขั้นจะล็อกทันทีเมื่อยืนยัน';
const orientationItems = [
  {id:'intro-tools',title:'เลือกเครื่องมือให้ตรงงาน',format:'mcq',skill:'รู้จักเครื่องมือ',disease:'',version:1,source_url:'',
   content:{prompt:'คุณกำลังฝึกและอยากเปิดคู่มือก่อนยืนยันคำตอบ ควรเลือกเครื่องมือใด?',options:[
    option('passport','สมุดความก้าวหน้า','สมุดความก้าวหน้าใช้ดูผลที่บันทึกแล้ว'),
    option('guide','คู่มือระหว่างฝึก','คู่มือเปิดอ่านระหว่างฝึกได้ การเปิดจะถูกบันทึกเป็นการใช้ตัวช่วย'),
    option('ranking','ตารางอันดับ','ตารางอันดับใช้ดูผลการแข่งขันเมื่อผู้จัดประกาศผล')],
    correct:'guide',maxPoints:10,timeSeconds:90,guideline:demoGuide,reference:demoSrc}},
  {id:'intro-path',title:'เดินเส้นทางการฝึก',format:'branch',skill:'ทบทวนผล',disease:'',version:1,source_url:'',
   content:{start:'entry',reference:demoSrc,guideline:demoGuide,nodes:{
    entry:{prompt:'คุณต้องการฝึกตามหัวข้อที่เลือกเอง ควรเริ่มจากที่ใด?',maxPoints:10,timeSeconds:90,timeoutNext:'explore',options:[
     option('custom','Training · เลือกชุดฝึกเอง','ชุดฝึกแบบกำหนดเองใช้เลือกหัวข้อที่ต้องการ',{points:10,next:'finish'}),
     option('events','Competition · เลือกสนาม','สนามแข่งขันเปิดตามช่วงเวลาของอีเวนต์',{points:0,next:'explore'})]},
    finish:{prompt:'ทำชุดฝึกครบแล้ว คุณอยากดูคำอธิบายรายข้อ ขั้นตอนถัดไปคืออะไร?',maxPoints:10,timeSeconds:90,timeoutNext:'end',options:[
      option('submit','ส่งทั้งชุดแล้วเปิดรายงาน','รายงานหลังส่งแสดงคำอธิบายรายข้อ',{points:10,next:'end'}),
      option('close','ปิดหน้าต่าง','การปิดหน้าต่างเก็บสถานะที่ทำไว้ แต่ยังไม่ส่งชุดฝึก',{points:0,next:'end'})]},
    explore:{prompt:'ระบบพาคุณมาที่สนามแข่งขัน หากต้องการฝึกหัวข้อของตนเองจะกลับไปที่ใด?',maxPoints:10,timeSeconds:90,timeoutNext:'end',options:[
      option('train','Training · เลือกชุดฝึกเอง','คุณกลับไปเลือกหัวข้อฝึกที่สนใจได้',{points:10,next:'end'}),
      option('scores','ตารางอันดับทางการ','ตารางอันดับแสดงผลของสนามที่ประกาศแล้ว',{points:0,next:'end'})]},end:{terminal:true}}}}
];

export function validateItem(format, c) {
  if (!obj(c)) return 'ข้อมูลคำถามไม่ครบ';
  const optionsGood = o => Array.isArray(o) && o.length>=2 && o.length<=10 &&
    o.every(x=>obj(x) && nonempty(x.id) && nonempty(x.text) && nonempty(x.rationale) &&
      (!x.critical || (Array.isArray(x.critical) && x.critical.every(nonempty)))) &&
    new Set(o.map(x=>x.id)).size===o.length && new Set(o.map(x=>x.text.trim())).size===o.length;
  const validNode = n => n && nonempty(n.prompt) && optionsGood(n.options) && pos(n.maxPoints,1000) && pos(n.timeSeconds,3600);
  if (formatOf(format)==='mcq') return validNode(c) && c.options.some(o=>o.id===c.correct) ? null : 'ตรวจโจทย์ ตัวเลือก เฉลย เหตุผล คะแนน และเวลาต่อข้อ';
  if (formatOf(format)!=='branch' || !obj(c.nodes) || !Object.hasOwn(c.nodes,c.start) || Object.keys(c.nodes).length>64) return 'กราฟสถานการณ์ไม่ถูกต้อง';
  const active=new Set(), memo=new Map();
  function visit(id) {
    if (!nonempty(id) || !Object.hasOwn(c.nodes,id) || active.has(id)) throw Error();
    if(memo.has(id)) return memo.get(id);
    const n=c.nodes[id];
    if(!obj(n)) throw Error();
    if(n.terminal===true) { memo.set(id,'');return ''; }
    if(!validNode(n) || !n.options.every(o=>Number.isInteger(o.points)&&o.points>=0&&o.points<=n.maxPoints)) throw Error();
    active.add(id);
    const paths=[...n.options.map(o=>o.next),n.timeoutNext].map(visit);
    if(new Set(paths).size!==1) throw Error();
    active.delete(id);
    const key=n.maxPoints+','+paths[0];
    memo.set(id,key);return key;
  }
  try { if(!visit(c.start) || memo.size!==Object.keys(c.nodes).length) throw Error(); }
  catch { return 'กราฟต้องเชื่อมถึงทุกจุด ไม่มีวงวน มีเส้นทางหมดเวลา และทุกเส้นทางมีคะแนนเต็มต่อขั้นเท่ากัน'; }
  return null;
}

export const scoreBp=(earned,possible)=> possible>0?Math.floor((2*earned*10000+possible)/(2*possible)):0;
export function ranking(rows, key='scoreBp') {
  const sorted=[...rows].sort((a,b)=>b[key]-a[key] || String(a.name).localeCompare(String(b.name)));
  let last,rank=0;
  return sorted.map((r,i)=>{if(r[key]!==last){rank=i+1;last=r[key];}return {...r,rank};});
}
export function overall(d,s,i) {
  if(![d,s,i].every(x=>Number.isInteger(x)&&x>=0&&x<=10000))return null;
  const numerator=d+s+2*i;
  return {numerator,scoreBp:Math.floor((numerator+2)/4)};
}
export function levelAt(xp) {
  let level=1, threshold=0, increment=100;
  while (xp>=threshold+increment){threshold+=increment;increment+=50;level++;}
  return {level,nextLevelXp:threshold+increment,startLevelXp:threshold};
}
function nodeAt(items,state) {
  const item=items[state.index];
  if(!item)return null;
  return item.format==='branch'?item.content.nodes[state.node||item.content.start]:item.content;
}
function startStep(attempt,at) {
  const {items,state}=attempt;
  if(state.index>=items.length){state.deadline=null;state.node=null;return;}
  const item=items[state.index];
  if(!state.node && item.format==='branch')state.node=item.content.start;
  state.deadline=state.timed?Math.min(at+1000*(state.eventSeconds||nodeAt(items,state).timeSeconds),state.endsAt||Number.MAX_SAFE_INTEGER):null;
}
function recordStep(attempt,selected,at) {
  const {items,state}=attempt,item=items[state.index],n=nodeAt(items,state);
  const chose=n.options.find(o=>o.id===selected), branch=item.format==='branch';
  const best=branch?[...n.options].sort((a,b)=>b.points-a.points)[0]:n.options.find(o=>o.id===item.content.correct);
  const earned=chose?(branch?chose.points:chose.id===best.id?n.maxPoints:0):0;
  state.answers.push({index:state.index,step:state.step,node:state.node,choiceId:chose?.id||null,
    choice:chose?.text||'ไม่ได้ตอบ',correct:best.text,rationale:chose?.rationale||best.rationale,
    prompt:n.prompt,earned,possible:n.maxPoints,critical:chose?.critical||[],assisted:state.guides.includes(state.index)});
  state.lastSelection=chose?.id||null; state.selected=null;state.step++;
  if(branch){const next=chose?chose.next:n.timeoutNext;state.node=next;if(!item.content.nodes[next].terminal){startStep(attempt,at);return;}}
  state.index++; state.node=null;startStep(attempt,at);
}
function timedOut(attempt,now) {
  const {state,items}=attempt;
  let changes=false;
  while(state.index<items.length && state.deadline!==null && state.deadline<=now) {
    const at=state.deadline;recordStep(attempt,state.selected,at);changes=true;
  }
  return changes;
}
function decode(r){return {row:r,state:JSON.parse(r.state_json),items:JSON.parse(r.snapshot_json)};}
function reportOf(a) {
  const {state,items,row}=a;
  const feedback=state.answers.map(x=>{
    const i=items[x.index],source=i.content.reference||i.source_url||'';
    return {title:i.title,skill:i.skill,format:i.format,index:x.index,prompt:x.prompt,choice:x.choice,
      correct:x.correct,rationale:x.rationale,source,earned:x.earned,possible:x.possible,critical:x.critical,
      assisted:x.assisted,flashcard:{front:x.prompt,back:x.correct,source}};
  });
  const sum=(key)=>feedback.reduce((n,x)=>n+x[key],0),earned=sum('earned'),possible=sum('possible');
  const assessed=state.answers.some(x=>x.choiceId!==null&&items[x.index].content.safetyAssessed===true);
  const safety=feedback.some(x=>x.critical.length)?'FAIL':assessed?'PASS':'NOT_ASSESSED';
  return {earned,possible,scoreBp:scoreBp(earned,possible),safety,feedback,xp:row.xp||0,
    assisted:state.guides.length>0,seconds:Math.max(0,Math.floor(((row.submitted||row.updated)-row.created)/1000))};
}
function isSealed(a,now) {return a.row.mode==='competition' && now<a.state.releaseAt;}
function present(a,now) {
  const {row,items,state}=a, active=row.status==='active',sealed=isSealed(a,now),i=items[state.index],n=active&&i?nodeAt(items,state):null;
  let report=null;
  if(row.status==='submitted'&&!sealed)report=reportOf(a);
  const revisable=active && row.mode!=='competition' && !state.timed
    ?state.answers.filter(x=>items[x.index].format==='mcq').map(x=>({index:x.index,title:items[x.index].title,prompt:x.prompt,
      options:items[x.index].content.options.map(o=>({id:o.id,text:o.text})),selected:x.choiceId})):[];
  return {id:row.id,mode:row.mode,status:row.status,step:state.step,index:state.index,total:items.length,
    question:n?{title:i.title,format:i.format,skill:i.skill,prompt:n.prompt,options:n.options.map(o=>({id:o.id,text:o.text}))}:null,
    selected:state.selected,deadline:active?state.deadline:null,readyToSubmit:active&&!i,revisable,report,sealed,serverTime:now,
    recommendation:state.reason||null};
}

function parseQuestion(row) {
  let content; try{content=JSON.parse(row.content_json);}catch{return null;}
  const format=formatOf(row.format);
  if(validateItem(format,content))return null;
  return {id:row.id,title:row.title,format,skill:row.skill||'ทั่วไป',disease:row.disease||'',difficulty:content.difficulty||1,
    source_url:row.source_url||'',content,version:row.version};
}
const reviewedSQL="q.state='published' AND q.synthetic=0 AND q.reviewer_id IS NOT NULL AND q.reviewer_id<>q.owner_id AND length(q.reviewer_id)>0";
// Standalone browser distributions contain the authored drafts and their proposed keys.
const examOnlySQL="json_type(q.content_json,'$.caseSource') IS NULL";
const reservedSQL="NOT EXISTS (SELECT 1 FROM events e, json_each(e.question_ids) x WHERE e.status='published' AND COALESCE(e.release_at,e.ends_at)>? AND x.value=q.id)";
async function bank(db,now) {
  const rows=await list(db,"SELECT q.* FROM questions q WHERE q.scope='central' AND "+reviewedSQL+" AND "+reservedSQL+" ORDER BY q.created DESC LIMIT 500",now);
  return rows.map(parseQuestion).filter(Boolean);
}
function learningStats(rows,now) {
  const records=rows.filter(r=>r.mode!=='orientation' && r.status==='submitted' &&
    (r.mode!=='competition'||JSON.parse(r.state_json).releaseAt<=now));
  const days=[...new Set(records.map(r=>fmtDay(r.submitted)))].map(dayNum).sort((a,b)=>a-b);
  let bestStreak=0,chain=0,last=-1;
  for(const day of days){chain=day===last+1?chain+1:1;last=day;bestStreak=Math.max(chain,bestStreak);}
  const streak=last>=dayNum(fmtDay(now))-1?chain:0, xp=records.reduce((n,r)=>n+(r.xp||0),0);
  const bySkill=new Map(),reviews=new Map(),seen=new Set();
  let consecutive=0,bestCorrect=0,firstEvent=false;
  for(const row of [...records].sort((a,b)=>a.submitted-b.submitted)){
    const a=decode(row);
    if(isSealed(a,now))continue;
    if(row.mode==='competition'&&row.eligible) firstEvent=true;
    for(const [idx,i] of a.items.entries()){
      const ans=a.state.answers.filter(x=>x.index===idx);
      const earned=ans.reduce((n,x)=>n+x.earned,0),possible=ans.reduce((n,x)=>n+x.possible,0);
      const assisted=ans.some(x=>x.assisted), correct=possible>0&&earned===possible&&!ans.some(x=>x.critical.length);
      if(i.format==='mcq'){consecutive=correct?consecutive+1:0;bestCorrect=Math.max(consecutive,bestCorrect);}
      if(!bySkill.has(i.skill))bySkill.set(i.skill,[]);
      const entries=bySkill.get(i.skill);entries.push({earned,possible,assisted});if(entries.length>30)entries.shift();
      const k=i.id+'@'+i.version;seen.add(k);
      let old=reviews.get(k);
      if(!correct||old){
        const stage=!correct?0:assisted?old.stage:Math.min(3,old.stage+1),interval=[1,3,7,14][stage];
        reviews.set(k,{id:i.id,title:i.title,skill:i.skill,stage,due:new Date((dayNum(fmtDay(row.submitted))+interval)*dayMs).toISOString().slice(0,10)});
      }
    }
  }
  const mistakes=[...reviews.values()].sort((a,b)=>a.due.localeCompare(b.due));
  const mastery=[...bySkill].map(([skill,entries])=>({skill,count:entries.length,assisted:entries.filter(x=>x.assisted).length,
    scoreBp:scoreBp(entries.reduce((n,x)=>n+x.earned,0),entries.reduce((n,x)=>n+x.possible,0)),sufficient:entries.length>=5}));
  const achievements=[];
  if(records.length)achievements.push('จบชุดฝึกแรก');if(bestStreak>=7)achievements.push('ฝึกต่อเนื่อง 7 วัน');
  if(bestCorrect>=10)achievements.push('ตอบถูกติดต่อกัน 10 ข้อ');if(firstEvent)achievements.push('ผ่านการแข่งขันครั้งแรก');
  return {progress:{xp,...levelAt(xp),streak,bestStreak,completed:records.length,achievements,due:mistakes.filter(x=>x.due<=fmtDay(now)).length},mastery,mistakes,seen};
}

function choose(set,data,stats,count,now) {
  let pool=set.filter(i=>(!data.format||data.format==='mixed'||i.format===formatOf(data.format)) &&
    (!data.skill||i.skill===data.skill)&&(!data.disease||i.disease===data.disease)&&(!data.difficulty||i.difficulty===Number(data.difficulty)));
  if(Array.isArray(data.ids)){const ids=[...new Set(data.ids)];return ids.map(id=>pool.find(i=>i.id===id)).filter(Boolean).slice(0,count);}
  const weakness=new Set(stats.mastery.filter(s=>s.sufficient&&s.scoreBp<6000).map(s=>s.skill));
  const due=new Set(stats.mistakes.filter(x=>x.due<=fmtDay(now)).map(x=>x.id));
  let picks=[];
  const take=(available,n)=>{for(const q of available){if(n<=0||picks.length>=count)break;if(!picks.includes(q)){picks.push(q);n--;}}};
  take(pool.filter(i=>due.has(i.id)||weakness.has(i.skill)),Math.ceil(count*.5));
  take(pool.filter(i=>stats.seen.has(i.id+'@'+i.version)),Math.round(count*.3));
  take(pool.filter(i=>!stats.seen.has(i.id+'@'+i.version)).sort((a,b)=>stats.seen.size?b.difficulty-a.difficulty:a.difficulty-b.difficulty),count);
  take(pool,count);return picks;
}

const loadHistory=(db,userId)=>list(db,"SELECT * FROM learn_attempts WHERE user_id=? AND status='submitted' AND mode<>'orientation' ORDER BY submitted DESC",userId);
const loadAttempt=(db,id,userId)=>first(db,'SELECT * FROM learn_attempts WHERE id=? AND user_id=?',id,userId);
const activeCompetition=(db,id,now)=>first(db,"SELECT a.id FROM learn_attempts a JOIN events e ON a.event_id=e.id WHERE a.user_id=? AND a.mode='competition' AND a.status='active' AND e.status='published' AND e.ends_at>? LIMIT 1",id,now);
const eventVisibility="(e.scope='official' OR e.creator_id=? OR EXISTS (SELECT 1 FROM memberships m WHERE m.class_id=e.class_id AND m.user_id=?))";
const visibleEvent=(db,id,userId)=>first(db,'SELECT e.* FROM events e WHERE e.id=? AND '+eventVisibility,id,userId,userId);
const loadEvents=async(db,id)=> (await list(db,"SELECT e.* FROM events e WHERE e.status='published' AND "+eventVisibility+" ORDER BY e.starts_at DESC LIMIT 100",id,id))
  .map(e=>({id:e.id,title:e.title,scope:e.scope,arena:e.arena,startsAt:e.starts_at,endsAt:e.ends_at,releaseAt:e.release_at,classId:e.class_id,season:e.season,seconds:e.seconds}));

async function competitionItems(db,event,id,now,fail) {
  if(!event||event.status!=='published')fail(404,'ไม่พบการแข่งขันที่เข้าร่วมได้');
  if(now<event.starts_at||now>=event.ends_at)fail(409,'สนามยังไม่เปิดหรือสิ้นสุดเวลาการแข่งขันแล้ว');
  if(event.scope==='classroom'&&!await first(db,'SELECT 1 FROM memberships WHERE class_id=? AND user_id=?',event.class_id,id))fail(403,'สนามนี้สำหรับสมาชิกห้องเรียน');
  const ids=JSON.parse(event.question_ids);
  if(!Array.isArray(ids)||ids.length<1||ids.length>50||new Set(ids).size!==ids.length)fail(409,'ชุดการแข่งขันยังไม่พร้อม');
  const rows=await list(db,'SELECT q.* FROM questions q WHERE q.id IN ('+ids.map(()=>'?').join(',')+') AND '+examOnlySQL+' AND '+reviewedSQL+
    " AND (q.scope='central' OR (?='classroom' AND q.owner_id=(SELECT owner_id FROM classes WHERE id=?)))",...ids,event.scope,event.class_id);
  const questions=ids.map(v=>{const row=rows.find(x=>x.id===v);return row?parseQuestion(row):null;});
  if(questions.some(q=>!q))fail(409,'ชุดการแข่งขันมีข้อที่ยังไม่พร้อมให้ใช้');
  const seconds=questions.reduce((total,i)=>{
    if(i.format==='mcq')return total+event.seconds;
    let node=i.content.nodes[i.content.start],stages=0;
    while(!node.terminal){stages++;node=i.content.nodes[node.timeoutNext];}
    return total+stages*event.seconds;
  },0);
  if(now+seconds*1000>event.ends_at)fail(409,'หมดเวลาเริ่มทำชุดนี้แล้ว');
  return questions;
}

async function newAttempt(ctx,b,now) {
  const {env:{DB:db},user,fail}=ctx,mode=b.mode;
  if(!['orientation','training','competition'].includes(mode))fail(422,'เลือกโหมดให้ถูกต้อง');
  if(b.profession&&b.profession!=='pharmacy')fail(403,'วิชาชีพนี้ยังไม่เปิดให้ฝึก');
  if(mode!=='orientation' && (user.role!=='student'||user.profession&&user.profession!=='pharmacy'))fail(403,'การฝึกและการแข่งขันเปิดให้บัญชีนักศึกษาเภสัชศาสตร์');
  const format=formatOf(b.format||'mixed');
  if(!['mixed','mcq','branch','voice'].includes(format))fail(422,'รูปแบบชุดฝึกไม่ถูกต้อง');
  if(format==='voice')fail(409,'เสียงเปิดตัวอย่างสาธิตบนอุปกรณ์เท่านั้น ยังไม่เปิดประเมินหรือให้คะแนนจริง');
  const key=b.requestId??crypto.randomUUID();
  if(!nonempty(key)||key.length>100)fail(422,'รหัสคำขอไม่ถูกต้อง');
  const prior=await first(db,'SELECT * FROM learn_attempts WHERE user_id=? AND client_key=?',user.id,key);
  if(prior)return decode(prior);
  const active=await first(db,"SELECT * FROM learn_attempts WHERE user_id=? AND status='active' AND mode=? ORDER BY created DESC LIMIT 1",user.id,mode);
  if(active&&(mode!=='competition'||active.event_id===b.eventId))return decode(active);
  if(await activeCompetition(db,user.id,now))fail(409,'กรุณาทำสนามแข่งขันที่เปิดอยู่ให้เสร็จก่อน');
  const id=crypto.randomUUID(),today=fmtDay(now), count=b.count??10;
  if(!pos(count,50))fail(422,'จำนวนข้อควรอยู่ระหว่าง 1 ถึง 50');
  if(b.ids!==undefined&&(!Array.isArray(b.ids)||b.ids.length>50||!b.ids.every(nonempty)))fail(422,'ข้อที่เลือกไม่ถูกต้อง');
  let items,event=null,reason=null;
  if(mode==='orientation'){
    items=orientationItems.filter(i=>format==='mixed'||i.format===format).slice(0,count);
  }else if(mode==='training'){
    const catalog=await bank(db,now),history=await loadHistory(db,user.id);
    items=choose(catalog,{...b,format},learningStats(history,now),count,now);
    reason=Array.isArray(b.ids)||b.disease||b.skill?'ชุดที่เลือกเอง':history.some(r=>r.mode!=='orientation')?'คัดจากหัวข้อที่ถึงรอบทบทวน จุดที่พลาด และเนื้อหาใหม่':'ชุดเริ่มต้นสำหรับเรียนรู้ความถนัดของคุณ';
    if(!items.length)fail(409,'ยังไม่มีข้อสอบที่ผ่านการตรวจและตรงกับตัวเลือกนี้ ลองบทแนะนำการใช้ระบบได้');
  }else{
    if(!nonempty(b.eventId))fail(422,'กรุณาเลือกสนามแข่งขัน');
    const existing=await first(db,'SELECT * FROM learn_attempts WHERE user_id=? AND event_id=?',user.id,b.eventId);
    if(existing) return decode(existing);
    event=await visibleEvent(db,b.eventId,user.id);items=await competitionItems(db,event,user.id,now,fail);
  }
  const state={version:1,index:0,step:0,node:null,answers:[],guides:[],selected:null,deadline:null,
    timed:mode==='competition'||b.timed===true,endsAt:event?.ends_at||null,releaseAt:event?.release_at||null,
    eventSeconds:event?.seconds||null,safetyRequired:Boolean(event?.safety_required),reason};
  startStep({items,state},now);
  const display='ผู้เล่น '+user.id.replace(/[^A-Za-z0-9]/g,'').slice(-6).toUpperCase();
  const publishedGuard=" AND (?='orientation' OR (SELECT COUNT(*) FROM questions q WHERE q.id IN (SELECT value FROM json_each(?)) AND "+reviewedSQL+")=?)";
  const reservationGuard=" AND (?<>'training' OR NOT EXISTS(SELECT 1 FROM events e,json_each(e.question_ids) reserved,json_each(?) picked WHERE e.status='published' AND COALESCE(e.release_at,e.ends_at)>? AND reserved.value=picked.value))";
  const examGuard=" AND (?<>'competition' OR NOT EXISTS(SELECT 1 FROM questions q WHERE q.id IN (SELECT value FROM json_each(?)) AND NOT ("+examOnlySQL+")))";
  const selectGuard=" WHERE NOT EXISTS(SELECT 1 FROM learn_attempts a JOIN events e ON e.id=a.event_id WHERE a.user_id=? AND a.mode='competition' AND a.status='active' AND e.ends_at>? AND e.status='published') AND (?<>'training' OR (SELECT COALESCE(SUM(units),0) FROM learn_attempts WHERE user_id=? AND day=? AND mode='training')<5)"+publishedGuard+reservationGuard+examGuard;
  const pickedIds=JSON.stringify(items.map(i=>i.id));
  const result=await db.prepare('INSERT OR IGNORE INTO learn_attempts(id,user_id,display_name,mode,event_id,created,updated,day,units,client_key,state_json,snapshot_json) SELECT ?,?,?,?,?,?,?,?,?,?,?,?'+selectGuard)
    .bind(id,user.id,display,mode,event?.id||null,now,now,today,mode==='training'?1:0,key,JSON.stringify(state),JSON.stringify(items),user.id,now,mode,user.id,today,mode,pickedIds,items.length,mode,pickedIds,now,mode,pickedIds).run();
  if(!result.meta.changes){
    const other=await first(db,"SELECT * FROM learn_attempts WHERE user_id=? AND (client_key=? OR event_id=? OR (status='active' AND mode=?)) ORDER BY created DESC LIMIT 1",user.id,key,event?.id||null,mode);
    if(other&&(mode!=='competition'||other.event_id===event.id))return decode(other);
    fail(409,'ไม่สามารถเริ่มชุดนี้ได้ ตรวจจำนวนชุดฝึกวันนี้และการแข่งขันที่กำลังทำ');
  }
  return decode(await loadAttempt(db,id,user.id));
}

async function writeState(db,a,now) {
  const r=await db.prepare("UPDATE learn_attempts SET state_json=?,updated=?,revision=revision+1 WHERE id=? AND user_id=? AND status='active' AND revision=?")
    .bind(JSON.stringify(a.state),now,a.row.id,a.row.user_id,a.row.revision).run();
  if(r.meta.changes){a.row.revision++;a.row.updated=now;return true;}return false;
}
function finalValues(a,completed=new Set()) {
  const r=reportOf(a),s=a.state,orientation=a.row.mode==='orientation';
  let xp=0;
  if(!orientation){
    for(const [idx,item] of a.items.entries()){
      const answers=s.answers.filter(x=>x.index===idx), earned=answers.reduce((n,x)=>n+x.earned,0),possible=answers.reduce((n,x)=>n+x.possible,0);
      const cap=item.format==='branch'?40:10;
      const awarded=Math.floor(cap*(possible+4*earned)/(5*possible));
      xp+=a.row.mode==='training'&&completed.has(item.id+'@'+item.version)?Math.floor(awarded/4):awarded;
    }
  }
  const eligible=a.row.mode==='competition' && (r.safety==='PASS'||(!s.safetyRequired&&r.safety==='NOT_ASSESSED'))?1:0;
  return {score_bp:r.scoreBp,eligible,safety:r.safety,xp};
}
function finalizeStatement(db,a,now,v) {
  return db.prepare("UPDATE learn_attempts SET status='submitted',updated=?,submitted=?,score_bp=?,eligible=?,safety=?,xp=?,state_json=?,revision=revision+1 WHERE id=? AND user_id=? AND status='active' AND revision=?")
    .bind(now,now,v.score_bp,v.eligible,v.safety,v.xp,JSON.stringify(a.state),a.row.id,a.row.user_id,a.row.revision);
}
async function finish(db,a,now) {
  const prev=a.row.mode==='training'?await loadHistory(db,a.row.user_id):[];
  const values=finalValues(a,learningStats(prev,now).seen);
  const changed=await finalizeStatement(db,a,now,values).run();
  if(changed.meta.changes){a.row={...a.row,status:'submitted',submitted:now,updated:now,...values,revision:a.row.revision+1};return true;}return false;
}
export async function settleEvent(db,eventId,now=Date.now(),limit=12) {
  // A disconnected player gets their saved choice scored on deadline even if they never return.
  // Keep each request bounded. Do not return partial rankings while a batch is outstanding.
  const unfinished=await list(db,"SELECT * FROM learn_attempts WHERE event_id=? AND status='active' AND json_extract(state_json,'$.endsAt')<=? LIMIT ?",eventId,now,limit);
  if(!unfinished.length)return true;
  const updates=unfinished.map(row=>{const a=decode(row);timedOut(a,a.state.endsAt);return finalizeStatement(db,a,a.state.endsAt,finalValues(a));});
  await db.batch(updates);
  return !await first(db,"SELECT 1 FROM learn_attempts WHERE event_id=? AND status='active' AND json_extract(state_json,'$.endsAt')<=? LIMIT 1",eventId,now);
}
async function checkLive(db,a,now,fail) {
  if(a.row.mode==='competition' && a.row.status==='active'){
    const e=await visibleEvent(db,a.row.event_id,a.row.user_id);
    if(!e||e.status!=='published')fail(409,'สนามหยุดให้บริการหรือสิทธิ์เข้าถึงเปลี่ยนแปลง');
  }
  if(a.row.mode!=='orientation' && a.row.status==='active'){
    const ids=a.items.map(i=>i.id);
    const r=await first(db,'SELECT COUNT(*) AS n FROM questions q WHERE q.id IN ('+ids.map(()=>'?').join(',')+') AND '+reviewedSQL+(a.row.mode==='competition'?' AND '+examOnlySQL:''),...ids);
    if(Number(r.n)!==ids.length)fail(409,'มีข้อสอบที่ผู้ตรวจระงับ กรุณาออกจากชุดแล้วเลือกชุดใหม่');
  }
  if(a.row.status!=='active')return a;
  const moved=timedOut(a,now);
  const autoFinish=a.row.mode==='competition'&&a.state.endsAt<=now&&a.state.index>=a.items.length;
  if(autoFinish||moved){
    const ok=autoFinish?await finish(db,a,a.state.endsAt):await writeState(db,a,now);
    if(!ok)return decode(await loadAttempt(db,a.row.id,a.row.user_id));
  }
  return a;
}
async function board(ctx,now) {
  const {env:{DB:db},url,user,fail}=ctx,id=user?.id||'',eid=url.searchParams.get('eventId'),season=url.searchParams.get('season');
  if(eid){
    const e=await visibleEvent(db,eid,id);
    if(!e||e.status!=='published')fail(404,'ไม่พบสนาม');
    if(now<e.release_at)return {rows:[],sealed:true,releaseAt:e.release_at};
    if(!await settleEvent(db,e.id,now))return {rows:[],sealed:true,processing:true,releaseAt:e.release_at};
    const rows=await list(db,"SELECT display_name AS name,score_bp AS scoreBp FROM learn_attempts WHERE event_id=? AND status='submitted' AND eligible=1 ORDER BY score_bp DESC",eid);
    return {rows:ranking(rows),sealed:false,releaseAt:e.release_at};
  }
  if(!season||season.length>120)return {rows:[],sealed:false};
  const designated=await list(db,"SELECT id,arena,release_at FROM events WHERE status='published' AND scope='official' AND season=? AND designated=1",season);
  if(designated.length!==3 || designated.some(e=>e.release_at>now))return {rows:[],sealed:true};
  for(const e of designated)if(!await settleEvent(db,e.id,now,8))return {rows:[],sealed:true,processing:true};
  const results=await list(db,"SELECT a.user_id,a.display_name AS name,a.score_bp,e.arena FROM learn_attempts a JOIN events e ON e.id=a.event_id WHERE e.status='published' AND e.scope='official' AND e.season=? AND e.designated=1 AND a.status='submitted' AND a.eligible=1",season);
  const perUser=new Map();
  for(const r of results){const v=perUser.get(r.user_id)||{name:r.name};v[r.arena]=r.score_bp;perUser.set(r.user_id,v);}
  const scores=[];
  for(const v of perUser.values()){const o=overall(v.disease,v.skill,v.integrated);if(o)scores.push({name:v.name,...o});}
  return {rows:ranking(scores,'numerator'),sealed:false};
}

export async function learning(ctx){
  const {url,request,env:{DB:db},user,json,fail}=ctx,path=url.pathname.replace(/\/$/,'');
  if(path!=='/api/learn'&&path!=='/api/attempts'&&!path.startsWith('/api/attempts/')&&path!=='/api/leaderboard')return null;
  const method=request.method,now=Date.now(),uid=user?.id||'';
  if(path==='/api/leaderboard'&&method==='GET')return json(await board(ctx,now));
  if(path==='/api/learn'&&method==='GET'){
    if(uid){const due=await list(db,"SELECT a.* FROM learn_attempts a JOIN events e ON e.id=a.event_id WHERE a.user_id=? AND a.status='active' AND a.mode='competition' AND e.status='published' AND json_extract(a.state_json,'$.endsAt')<=? LIMIT 5",uid,now);
      const finalize=due.map(row=>{const a=decode(row);timedOut(a,a.state.endsAt);return finalizeStatement(db,a,a.state.endsAt,finalValues(a));});
      if(finalize.length)await db.batch(finalize);
    }
    const rows=uid?await loadHistory(db,uid):[],s=learningStats(rows,now),comp=uid&&await activeCompetition(db,uid,now);
    if(uid){
      const best=await first(db,"SELECT MIN(1+(SELECT COUNT(*) FROM learn_attempts b WHERE b.event_id=a.event_id AND b.eligible=1 AND b.status='submitted' AND b.score_bp>a.score_bp)) AS position FROM learn_attempts a JOIN events e ON e.id=a.event_id WHERE a.user_id=? AND a.eligible=1 AND a.status='submitted' AND e.status='published' AND e.release_at<=? AND NOT EXISTS(SELECT 1 FROM learn_attempts c WHERE c.event_id=e.id AND c.status='active')",uid,now);
      if(best?.position===1)s.progress.achievements.push('อันดับหนึ่งในสนาม');
      if(best?.position>=1&&best.position<=10)s.progress.achievements.push('สิบอันดับแรกของสนาม');
    }
    const topics=new Map();
    for(const {disease,skill} of comp?[]:await bank(db,now)){
      const key=JSON.stringify([disease,skill]);
      if(!topics.has(key))topics.set(key,{disease,skill,count:0});
      topics.get(key).count++;
    }
    const catalog=[...topics.values()];
    const active=uid?await list(db,"SELECT id,mode FROM learn_attempts WHERE user_id=? AND status='active' ORDER BY created DESC LIMIT 20",uid):[];
    return json({catalog,active,events:await loadEvents(db,uid),progress:s.progress,mastery:comp?[]:s.mastery,mistakes:comp?[]:s.mistakes,
      history:(uid?await list(db,"SELECT id,mode,submitted,score_bp,json_extract(state_json,'$.releaseAt') AS releaseAt FROM learn_attempts WHERE user_id=? AND status='submitted' ORDER BY submitted DESC LIMIT 30",uid):[]).map(row=>{const sealed=row.mode==='competition'&&row.releaseAt>now;return {id:row.id,mode:row.mode,date:row.submitted,scoreBp:sealed?null:row.score_bp,sealed};})});
  }
  if(!user)fail(401,'กรุณาเข้าสู่ระบบหรือเริ่มบทแนะนำ');
  const b=method==='POST'?((typeof ctx.body==='function'?await ctx.body():await ctx.body)||{}):{};
  if(path==='/api/attempts'&&method==='POST'){
    const a=await newAttempt(ctx,b,now);return json(present(await checkLive(db,a,now,fail),now));
  }
  const parts=path.split('/'),id=parts[3],action=parts[4]||'';
  if(!id||parts.length>5)fail(404,'ไม่พบเส้นทาง');
  const row=await loadAttempt(db,id,user.id);if(!row)fail(404,'ไม่พบชุดฝึก');
  let a=decode(row);
  if(a.row.mode!=='competition' && await activeCompetition(db,user.id,now))fail(403,'เปิดตัวช่วยและรายงานหลังจบการแข่งขัน');
  if(action==='abandon'&&method==='POST'&&row.mode!=='competition'){
    await db.prepare("UPDATE learn_attempts SET status='abandoned',updated=?,revision=revision+1 WHERE id=? AND user_id=? AND status='active'").bind(now,id,user.id).run();
    return json(present(decode(await loadAttempt(db,id,user.id)),now));
  }
  a=await checkLive(db,a,now,fail);const {state,items}=a;
  if(!action&&method==='GET')return json(present(a,now));
  if(method!=='POST')fail(405,'วิธีเรียกไม่ถูกต้อง');
  if(action==='submit'&&a.row.status==='submitted')return json(present(a,now));
  if(a.row.status!=='active')fail(409,'ชุดนี้ปิดแล้ว');
  if(action==='submit'){
    if(state.index<items.length)fail(409,'กรุณายืนยันแต่ละข้อก่อนส่งทั้งชุด');
    if(!await finish(db,a,now))return json(present(decode(await loadAttempt(db,id,user.id)),now));
    return json(present(a,now));
  }
  const i=items[state.index], n=i?nodeAt(items,state):null;
  if(action==='guideline'){
    if(a.row.mode==='competition')fail(403,'ไม่สามารถเปิดคู่มือระหว่างการแข่งขัน');
    if(!i)fail(409,'ทำครบทั้งชุดแล้ว');
    if(!state.guides.includes(state.index))state.guides.push(state.index);
    if(!await writeState(db,a,now))fail(409,'สถานะเปลี่ยนแล้ว กรุณาเปิดข้อปัจจุบันอีกครั้ง');
    return json({text:i.content.guideline||'เปิดเอกสารอ้างอิงของข้อสอบนี้เพื่ออ่านแนวทาง',source:i.source_url||i.content.reference||''});
  }
  if(action!=='answer')fail(404,'ไม่พบเส้นทาง');
  if(!Number.isSafeInteger(b.step)||!['confirm','save'].includes(b.action||'confirm'))fail(422,'ข้อมูลการตอบไม่ครบ');
  if(b.step!==state.step){
    if(b.step===state.step-1 && b.optionId===state.lastSelection)return json(present(a,now));
    fail(409,'คำตอบนี้ล็อกแล้ว กรุณาเปิดขั้นปัจจุบัน');
  }
  if(b.index!==undefined&&b.index!==state.index){
    if(a.row.mode==='competition'||state.timed||!Number.isInteger(b.index)||b.index<0||b.index>=state.index||items[b.index].format!=='mcq')fail(409,'ย้อนแก้ข้อนี้ไม่ได้');
    const old=state.answers.find(x=>x.index===b.index),target=items[b.index];
    if(!target.content.options.some(o=>o.id===b.optionId))fail(422,'ตัวเลือกไม่ถูกต้อง');
    const temp={items,state:{...state,index:b.index,node:null,answers:[],guides:state.guides}};
    recordStep(temp,b.optionId,now);
    Object.assign(old,{...temp.state.answers[0],step:old.step});
  }else{
    if(!n)fail(409,'ทำครบทั้งชุดแล้ว');
    if(!n.options.some(o=>o.id===b.optionId))fail(422,'ตัวเลือกไม่ถูกต้อง');
    if(b.action==='save')state.selected=b.optionId;
    else recordStep(a,b.optionId,now);
  }
  if(!await writeState(db,a,now))fail(409,'สถานะเปลี่ยนแล้ว กรุณาโหลดชุดปัจจุบัน');
  return json(present(a,now));
}
