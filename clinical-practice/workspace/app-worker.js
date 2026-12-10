const module1 = (()=>{
const enc = new TextEncoder();
const cookieName = "__Host-mcs_session";
const userColumns = "id, name, role, profession, year";
const defaultVerifier = "pbkdf2$100000$xnCoZEKYDu12V1GL5k3rHg$2UoAwnDxBtR2C9XH4rbB0YBpoLtbVXqlvVD5cqnGQMA";

function base64(bytes) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function bytes64(x) {
  return Uint8Array.from(atob(x.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
}
function random(size = 32) { return base64(crypto.getRandomValues(new Uint8Array(size))); }
async function digest(x) { return base64(new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(x)))); }
async function derive(password, salt) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  return base64(new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt,iterations:100000},key,256)));
}
async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return ["pbkdf2",100000,base64(salt),await derive(password,salt)].join("$");
}
async function matches(password, verifier) {
  const [kind, rounds, salt, expected] = String(verifier || "").split("$");
  if (kind !== "pbkdf2" || rounds !== "100000" || !salt || !expected) return false;
  const actual = await derive(password, bytes64(salt));
  if (actual.length !== expected.length) return false;
  let diff = 0;
  for (let i=0;i<actual.length;i++) diff |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}
function cookieValue(request) {
  return (request.headers.get("cookie")||"").split(/;\s*/).find(s=>s.startsWith(cookieName+"="))?.slice(cookieName.length+1) || "";
}
function cookie(value, maxAge) { return cookieName+"="+value+"; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age="+maxAge; }
function withCookie(resp,value) { resp.headers.append("Set-Cookie",value); return resp; }
async function identify(request, env) {
  const token = cookieValue(request);
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
  return env.DB.prepare("SELECT u.id,u.name,u.role,u.profession,u.year FROM users u JOIN sessions s ON s.user_id=u.id WHERE s.token_hash=? AND s.expires>?").bind(await digest(token),Date.now()).first();
}
async function session(ctx,id,extra = {},adminLogin = false) {
  const user = await ctx.env.DB.prepare("SELECT "+userColumns+" FROM users WHERE id=?").bind(id).first();
  if(!user || (adminLogin && !["super","system","academic"].includes(user.role)))ctx.fail(401,"ชื่อบัญชีหรือรหัสผ่านไม่ถูกต้อง");
  const seconds = user.role==="guest" ? 7200 : 604800;
  const token = random();
  const db=ctx.env.DB, old=cookieValue(ctx.request);
  await db.batch([
    db.prepare("DELETE FROM sessions WHERE token_hash=? OR expires<=?").bind(await digest(old),Date.now()),
    db.prepare("INSERT INTO sessions(token_hash,user_id,expires) VALUES(?,?,?)").bind(await digest(token),id,Date.now()+seconds*1000)
  ]);
  return withCookie(ctx.json({user,...extra}),cookie(token,seconds));
}
async function limit(ctx,category,identifier,max) {
  const window=600000, bucket=await digest(category+":"+identifier+":"+Math.floor(Date.now()/window));
  const db=ctx.env.DB;
  const result=await db.prepare("INSERT INTO auth_limits(bucket,count,expires) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=count+1 RETURNING count").bind(bucket,Date.now()+window).first();
  if (result.count>max) ctx.fail(429,"ลองหลายครั้งแล้ว กรุณารอ 10 นาทีแล้วลองอีกครั้ง");
}
function loginName(value) { return typeof value === "string" ? value.trim().toLowerCase() : ""; }
function validatePassword(ctx,value) {
  if (typeof value!=="string" || value.length<10 || value.length>128) ctx.fail(400,"ใช้รหัสผ่าน 10–128 ตัวอักษร");
}
const iso=()=>new Date().toISOString();
async function auth(ctx) {
  const {request, env, url, user, body, json, fail}=ctx, db=env.DB, path=url.pathname;
  if(request.method==="GET" && path==="/api/me") return json({user,aiMode:"mock",voiceMode:"device-only",pilot:"demonstration",professions:["pharmacy"]});
  if(path==="/api/profile" && request.method==="POST"){
    if(!user || user.role==="guest")fail(401,"กรุณาเข้าสู่ระบบ");
    if(body.profession!==undefined&&body.profession!=="pharmacy")fail(403,"ขณะนี้เปิดเฉพาะเภสัชศาสตร์");
    const year=body.year ?? user.year;
    if(year!==null && (!Number.isInteger(year)||year<1||year>6))fail(400,"ชั้นปีต้องอยู่ระหว่าง 1–6");
    const name=String(body.name??user.name).trim(); if(name.length<1||name.length>48)fail(400,"กรุณาระบุนามแฝง 1–48 ตัวอักษร");
    await db.prepare("UPDATE users SET name=?,year=? WHERE id=?").bind(name,year,user.id).run();
    return json({user:{...user,name,year}});
  }
  if(path==="/api/privacy/requests" && request.method==="POST"){
    if(!user||user.role==="guest")fail(401,"กรุณาเข้าสู่ระบบ");
    if(!["access","delete"].includes(body.kind))fail(400,"เลือกประเภทคำขอ");
    const id=crypto.randomUUID();
    await db.prepare("INSERT INTO privacy_requests(id,user_id,kind,created) VALUES(?,?,?,?)").bind(id,user.id,body.kind,iso()).run();
    return json({id,status:"open"},201);
  }
  if(path==="/api/admin/activate" && request.method==="POST") fail(403,"บัญชีผู้ดูแลใช้ชื่อผู้ใช้และรหัสผ่านเฉพาะ กรุณาเข้าสู่ระบบ");
  if(!path.startsWith("/api/auth/") || request.method!=="POST")return null;
  const action=path.slice("/api/auth/".length);
  if(action==="logout"){
    const token=cookieValue(request);
    if(token) await db.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await digest(token)).run();
    return withCookie(json({user:null}),cookie("",0));
  }
  const ip=request.headers.get("CF-Connecting-IP")||"local";
  if(action==="guest"){
    if(user)return json({user});
    await limit(ctx,"guest",ip,120);
    const id=crypto.randomUUID();
    await db.prepare("INSERT INTO users(id,name,role,created) VALUES(?,?,'guest',?)").bind(id,"ผู้ทดลอง",iso()).run();
    return session(ctx,id);
  }
  const login=loginName(body.login);
  const adminLogin=action==="admin-login";
  const loginAction=action==="login" || adminLogin;
  if(loginAction || action==="register" || action==="recover"){
    if(!/^[a-z0-9][a-z0-9._-]{2,47}$/.test(login))fail(400,"ใช้ชื่อบัญชีสมมติเป็น a–z ตัวเลข จุด ขีดกลาง หรือขีดล่าง 3–48 ตัวอักษร");
    const category=loginAction?"login":action;
    await limit(ctx,category,ip,action==="register"?40:140);
    await limit(ctx,category+"-account",login,action==="register"?5:20);
  }
  if(action==="register"){
    validatePassword(ctx,body.password);
    const name=String(body.name??"").trim(); if(!name||name.length>48)fail(400,"กรุณาระบุนามแฝง 1–48 ตัวอักษร");
    if(body.profession!==undefined && body.profession!=="pharmacy")fail(403,"ขณะนี้เปิดเฉพาะเภสัชศาสตร์");
    if(login===loginName(env.ADMIN_LOGIN)||await db.prepare("SELECT id FROM users WHERE login=?").bind(login).first())fail(409,"ชื่อบัญชีนี้มีผู้ใช้แล้ว");
    const id=crypto.randomUUID(), recoveryCode=random(18);
    const saved=await db.prepare("INSERT INTO users(id,name,role,created,login,password_hash,recovery_hash) VALUES(?,?,'student',?,?,?,?) ON CONFLICT(login) DO NOTHING").bind(id,name,iso(),login,await hashPassword(body.password),await digest(recoveryCode)).run();
    if(!saved.meta.changes)fail(409,"ชื่อบัญชีนี้มีผู้ใช้แล้ว");
    return session(ctx,id,{recoveryCode});
  }
  if(loginAction){
    const password=body.password;
    if(typeof password!=="string" || !password.length || password.length>128)fail(400,"กรุณาใส่รหัสผ่าน");
    const findAccount=()=>db.prepare("SELECT id,password_hash FROM users WHERE login=?").bind(login).first();
    let row=await findAccount();
    if(!row && login===loginName(env.ADMIN_LOGIN) && env.ADMIN_PASSWORD_HASH){
      if(!await matches(password,env.ADMIN_PASSWORD_HASH))fail(401,"ชื่อบัญชีหรือรหัสผ่านไม่ถูกต้อง");
      const id="mcs-owner";
      await db.prepare("INSERT INTO users(id,name,role,created,login,password_hash) VALUES(?,?,'super',?,?,?) ON CONFLICT(id) DO NOTHING").bind(id,"เจ้าของโครงการ",iso(),login,env.ADMIN_PASSWORD_HASH).run();
      row=await findAccount();
    }
    const ok=await matches(password,row?.password_hash||defaultVerifier);
    if(!row || !ok)fail(401,"ชื่อบัญชีหรือรหัสผ่านไม่ถูกต้อง");
    return session(ctx,row.id,{},adminLogin);
  }
  if(action==="recover"){
    validatePassword(ctx,body.password);
    if(typeof body.code!=="string" || body.code.length>100)fail(400,"กรุณาใส่รหัสกู้คืน");
    const hash=await digest(body.code),row=await db.prepare("SELECT id FROM users WHERE login=? AND recovery_hash=? AND role='student'").bind(login,hash).first();
    if(!row)fail(403,"ชื่อบัญชีหรือรหัสกู้คืนไม่ถูกต้อง");
    const next=random(18),updated=await db.prepare("UPDATE users SET password_hash=?,recovery_hash=? WHERE id=? AND recovery_hash=?").bind(await hashPassword(body.password),await digest(next),row.id,hash).run();
    if(!updated.meta.changes)fail(409,"ใช้รหัสกู้คืนนี้ไปแล้ว");
    await db.prepare("DELETE FROM sessions WHERE user_id=?").bind(row.id).run();
    return session(ctx,row.id,{recoveryCode:next});
  }
  if(action==="password"){
    if(!user||user.role==="guest")fail(401,"กรุณาเข้าสู่ระบบ");
    await limit(ctx,"password",user.id,12);validatePassword(ctx,body.password);
    if(typeof body.currentPassword!=="string"||body.currentPassword.length>128)fail(400,"กรุณาใส่รหัสผ่านปัจจุบัน");
    const row=await db.prepare("SELECT password_hash FROM users WHERE id=?").bind(user.id).first();
    if(!await matches(body.currentPassword,row?.password_hash))fail(403,"รหัสผ่านปัจจุบันไม่ถูกต้อง");
    await db.batch([db.prepare("UPDATE users SET password_hash=? WHERE id=?").bind(await hashPassword(body.password),user.id),db.prepare("DELETE FROM sessions WHERE user_id=?").bind(user.id)]);
    return session(ctx,user.id);
  }
  return null;
}

return {identify,auth};
})();
const module2 = (()=>{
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

function validateItem(format, c) {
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

const scoreBp=(earned,possible)=> possible>0?Math.floor((2*earned*10000+possible)/(2*possible)):0;
function ranking(rows, key='scoreBp') {
  const sorted=[...rows].sort((a,b)=>b[key]-a[key] || String(a.name).localeCompare(String(b.name)));
  let last,rank=0;
  return sorted.map((r,i)=>{if(r[key]!==last){rank=i+1;last=r[key];}return {...r,rank};});
}
function overall(d,s,i) {
  if(![d,s,i].every(x=>Number.isInteger(x)&&x>=0&&x<=10000))return null;
  const numerator=d+s+2*i;
  return {numerator,scoreBp:Math.floor((numerator+2)/4)};
}
function levelAt(xp) {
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
async function settleEvent(db,eventId,now=Date.now(),limit=12) {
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

async function learning(ctx){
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
    const catalog=comp?[]:(await bank(db,now)).map(({content,source_url,...i})=>i);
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

return {validateItem,ranking,overall,levelAt,settleEvent,learning,scoreBp};
})();
const module5 = (()=>{
// Independently authored educational working drafts; review before use.
const caseDrafts = {
 "lab-01": {
  "id": "lab-01",
  "sourceId": "lab",
  "title": "ยากันชักกับยารักษาเชื้อรา",
  "pages": "3–4",
  "topic": "Epilepsy",
  "skill": "drug_interaction",
  "sourceUnit": "Epilepsy 1",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "DailyMed · Itraconazole",
    "url": "https://dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=6242b7ad-eaa0-a524-b6e0-ec33e63407db",
    "locator": "Drug Interactions, Table 2: drugs that decrease itraconazole concentrations, Anticonvulsants — Phenytoin"
   }
  ],
  "key": "lab-01",
  "prompt": "หลังหยุดชัก ทีมรักษาพิจารณาใช้ phenytoin ต่อในผู้ที่กำลังรับ itraconazole ข้อใดควรนำเข้าหารือก่อนวางแผนระยะยาว?",
  "options": [
   {
    "text": "การควบคุมชักที่ดีจะยืนยันผลของยาต้านเชื้อราด้วย",
    "rationale": "ผลต่อโรคชักและการตอบสนองของเชื้อราต้องประเมินแยกกัน"
   },
   {
    "text": "การเหนี่ยวนำเอนไซม์อาจลดการได้รับ itraconazole จนรักษาเชื้อราไม่ได้ผล",
    "rationale": "phenytoin เหนี่ยวนำเอนไซม์ ทำให้ผู้ป่วยได้รับ itraconazole ลดลง ฉลากชนิดแคปซูลจัดยาคู่นี้เป็นกลุ่มที่ไม่แนะนำให้ใช้ จึงต้องหารือผู้สั่งเรื่องทางเลือก"
   },
   {
    "text": "การแยกเวลากินคนละมื้อจะแก้ปฏิกิริยานี้ได้ทั้งหมด",
    "rationale": "การแยกมื้อไม่แก้ผลจากการเหนี่ยวนำเอนไซม์"
   }
  ],
  "correct": 1,
  "clinicalNote": "คำถามประเมินแผนระยะยาวหลังหยุดชัก ฉลาก itraconazole ชนิดแคปซูลระบุว่าไม่แนะนำ phenytoin ในช่วง 2 สัปดาห์ก่อนและระหว่างการใช้ itraconazole เภสัชกรควรประสานผู้รักษาเพื่อวางแผนโดยไม่ให้ผู้ป่วยหยุดยากันชักเอง",
  "issues": [],
  "independentApproval": false
 },
 "lab-02": {
  "id": "lab-02",
  "sourceId": "lab",
  "title": "ชักต่อเนื่องและคำสั่งยาฉีด",
  "pages": "5–6",
  "topic": "Status epilepticus",
  "skill": "medication_safety",
  "sourceUnit": "Status epilepticus 2",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "DailyMed · Phenytoin Sodium Injection",
    "url": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=a52cf1bd-dc1f-47be-aba8-29066d9a50fb",
    "locator": "Dosage and Administration: adult dosage, intravenous administration / infusion, dextrose incompatibility and normal saline"
   },
   {
    "title": "NICE NG217 · Status epilepticus",
    "url": "https://www.nice.org.uk/guidance/ng217/chapter/treating-status-epilepticus-repeated-or-cluster-seizures-and-prolonged-seizures",
    "locator": "7.1 · Convulsive status epilepticus"
   }
  ],
  "key": "lab-02",
  "prompt": "ผู้ป่วยชักต่อเนื่องโดยพบความผิดปกติของน้ำตาลและโซเดียม เภสัชกรเห็นคำสั่งผสม phenytoin sodium injection ใน dextrose ข้อใดเหมาะที่สุด?",
  "options": [
   {
    "text": "รอผลสแกนสมองก่อนแจ้งปัญหาความเข้ากันได้",
    "rationale": "ความเข้ากันได้ของคำสั่งยาเป็นประเด็นที่แจ้งได้ทันที"
   },
   {
    "text": "ให้ทีมฉุกเฉินหยุดใช้คำสั่งผสมดังกล่าว ทวนสารละลายที่เข้ากันได้และอัตราการให้ พร้อมแก้ปัจจัยเมแทบอลิกที่กระตุ้นชัก",
    "rationale": "phenytoin sodium injection เสี่ยงตกตะกอนใน dextrose ฉลากระบุ normal saline สำหรับการเจือจางเมื่อให้แบบ infusion การแก้ภาวะน้ำตาลต่ำต้องทำควบคู่โดยวิธีที่เหมาะสม"
   },
   {
    "text": "ยอมรับสารละลายเดิมเพราะผลน้ำตาลต่ำ",
    "rationale": "การแก้น้ำตาลต่ำไม่ทำให้สารละลายนี้เข้ากันได้กับ phenytoin sodium"
   }
  ],
  "correct": 1,
  "clinicalNote": "คำตอบอ้างถึง phenytoin sodium โดยเฉพาะ ต้องแยกจาก fosphenytoin",
  "issues": [
   "ต้นฉบับระบุชื่อและขนาด sulfonylurea ที่ควรตรวจชื่อผลิตภัณฑ์และขนาดอีกครั้งก่อนใช้สอนเชิงตัวเลข"
  ],
  "independentApproval": false
 },
 "lab-03": {
  "id": "lab-03",
  "sourceId": "lab",
  "title": "ชักซ้ำขณะให้อาหารทางสาย",
  "pages": "7",
  "topic": "Post-stroke epilepsy",
  "skill": "medication_safety",
  "sourceUnit": "Epilepsy 3 · ทบทวนใบสั่งยา",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS SPS · Enteral feed interactions",
    "url": "https://sps.nhs.uk/articles/managing-interactions-between-medicines-and-enteral-feeds/",
    "locator": "Phenytoin"
   }
  ],
  "key": "lab-03",
  "prompt": "ผู้ใช้ phenytoin ทางสายให้อาหารมีอาการชักซ้ำ ผู้ดูแลผสมยาพร้อมอาหารทุกครั้ง ประเด็นใดควรตรวจเป็นอันดับต้น?",
  "options": [
   {
    "text": "เพิ่มขนาดยาโดยไม่ตรวจวิธีให้",
    "rationale": "เมื่อแก้ปัญหาวิธีให้ภายหลัง ระดับยาอาจสูงเกินเป้าหมาย"
   },
   {
    "text": "สรุปว่าผู้ดูแลลืมให้ยาแน่นอน",
    "rationale": "การให้ยาสม่ำเสมอและการได้รับยาเพียงพอเป็นคนละประเด็น"
   },
   {
    "text": "ทบทวนเวลายาและอาหาร วิธีให้ทางสาย และระดับยาเมื่อมีข้อบ่งชี้",
    "rationale": "อาหารทางสายสัมพันธ์กับการดูดซึม phenytoin ที่ลดลง แนวทางแนะนำแยกการให้และติดตามผล"
   }
  ],
  "correct": 2,
  "clinicalNote": "ร่วมประเมินสาเหตุชักอื่นและเลือกช่วงติดตามให้เหมาะกับผู้ป่วย",
  "issues": [
   "ลำดับสัปดาห์และเดือนในประวัติไม่สอดคล้องกัน จึงไม่ใช้ตัดสินวันเริ่มชัก"
  ],
  "independentApproval": false
 },
 "lab-04": {
  "id": "lab-04",
  "sourceId": "lab",
  "title": "โปรแลกตินสูงระหว่างรักษาจิตเภท",
  "pages": "8–13",
  "topic": "Schizophrenia",
  "skill": "monitoring",
  "sourceUnit": "Schizophrenia 1",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "DailyMed · RISPERDAL",
    "url": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=01859e07-1262-4cc6-b7ed-5a273cbf0c36",
    "locator": "Warnings: hyperprolactinemia; drug interactions: fluoxetine"
   }
  ],
  "key": "lab-04",
  "prompt": "ผู้ใช้ risperidone มีประจำเดือนขาด โปรแลกตินสูง และกังวลเรื่องกระดูก ข้อใดสอดคล้องกับความปลอดภัยของยามากที่สุด?",
  "options": [
   {
    "text": "ประเมินความสัมพันธ์กับยาและสาเหตุอื่น พร้อมหารือผู้รักษาเรื่องปรับแผน",
    "rationale": "risperidone เพิ่มโปรแลกตินได้ และควรคำนึงถึงปฏิกิริยาร่วมกับ fluoxetine"
   },
   {
    "text": "หยุดยาทุกชนิดทันทีโดยผู้ป่วยปรับเอง",
    "rationale": "อาจทำให้อาการทางจิตกลับกำเริบ ควรวางแผนร่วมกับทีมรักษา"
   },
   {
    "text": "ใช้การควบคุมอาการทางจิตแทนการติดตามอาการทางกาย",
    "rationale": "การควบคุมอาการกับการเฝ้าระวังผลไม่พึงประสงค์ต้องทำคู่กัน"
   }
  ],
  "correct": 0,
  "clinicalNote": "เมื่อประเมินโปรแลกตินสูง ควรทบทวนยาทั้งหมดและประเมินสาเหตุอื่นตามบริบท",
  "issues": [],
  "independentApproval": false
 },
 "lab-05": {
  "id": "lab-05",
  "sourceId": "lab",
  "title": "ปฏิกิริยาระหว่างยากันชักกับยาจิตเวช",
  "pages": "14–21",
  "topic": "Schizophrenia",
  "skill": "drug_interaction",
  "sourceUnit": "Schizophrenia · ใบสั่งยา quetiapine/phenytoin",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "DailyMed · SEROQUEL",
    "url": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=8ae62aaf-f8c5-417f-baac-0098369ca322",
    "locator": "Drug interactions · CYP3A4 inducers, phenytoin"
   }
  ],
  "key": "lab-05",
  "prompt": "ใบสั่งยาระบุ quetiapine ร่วมกับ phenytoin แต่ไม่มีข้อมูลอาการทางจิตล่าสุด ข้อใดเป็นปัญหาที่ควรประเมิน?",
  "options": [
   {
    "text": "phenytoin ทำให้ quetiapine สะสมจากการยับยั้ง CYP3A4 เป็นหลัก",
    "rationale": "ทิศทางปฏิกิริยากับ phenytoin เป็นการเหนี่ยวนำ ไม่ใช่การยับยั้ง"
   },
   {
    "text": "ผลตรวจไตปกติจะตัดปฏิกิริยาระหว่างยานี้ได้",
    "rationale": "กลไกสำคัญเกี่ยวข้องกับการเปลี่ยนแปลงยาผ่านเอนไซม์"
   },
   {
    "text": "phenytoin อาจเพิ่มการกำจัด quetiapine และลดผลของยา",
    "rationale": "การเหนี่ยวนำ CYP3A4 ทำให้การได้รับ quetiapine ลดลง การเปลี่ยนแผนต้องติดตามใกล้ชิด"
   }
  ],
  "correct": 2,
  "clinicalNote": "พิจารณาความร่วมมือในการใช้ยา อาการ และการเปลี่ยนยาร่วมก่อนปรับขนาด ใบสั่งยาเพียงอย่างเดียวไม่ยืนยันว่าเคยควบคุมอาการล้มเหลว",
  "issues": [],
  "independentApproval": false
 },
 "lab-06": {
  "id": "lab-06",
  "sourceId": "lab",
  "title": "อาการทางเพศหลังเริ่มยาต้านเศร้า",
  "pages": "22–25",
  "topic": "Major depressive disorder",
  "skill": "adverse_effect",
  "sourceUnit": "Major depressive disorders 1",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "DailyMed · Sertraline",
    "url": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=957ba196-0b9b-4cda-bd15-28357ced8d2f",
    "locator": "Warnings · sexual dysfunction"
   },
   {
    "title": "NICE NG222 · Depression in adults",
    "url": "https://www.nice.org.uk/guidance/ng222/chapter/recommendations",
    "locator": "Starting antidepressant medication; reviewing response and side effects"
   }
  ],
  "key": "lab-06",
  "prompt": "ผู้รับ sertraline รายงานสมรรถภาพทางเพศเปลี่ยนไป ข้อใดเป็นการประเมินที่เหมาะสม?",
  "options": [
   {
    "text": "ถามอาการก่อนเริ่มยา ลำดับเวลา อาการซึมเศร้า และผลต่อการใช้ยา",
    "rationale": "ภาวะซึมเศร้าและ SSRI ต่างส่งผลต่อการทำงานทางเพศ การซักประวัติช่วยวางแผนร่วมกัน"
   },
   {
    "text": "รอให้ผู้ป่วยหยุดยาก่อนจึงสอบถาม",
    "rationale": "ควรหารือผลที่รบกวนคุณภาพชีวิตตั้งแต่เริ่มพบปัญหา"
   },
   {
    "text": "ยืนยันสาเหตุจากยาเพียงเพราะเกิดขณะใช้ยา",
    "rationale": "ความสัมพันธ์ตามเวลาอย่างเดียวไม่ตัดสาเหตุอื่น"
   }
  ],
  "correct": 0,
  "clinicalNote": "ทบทวนความปลอดภัยด้านอารมณ์และความคิดทำร้ายตนเองระหว่างติดตามด้วย",
  "issues": [],
  "independentApproval": false
 },
 "lab-07": {
  "id": "lab-07",
  "sourceId": "lab",
  "title": "ลิเทียมเมื่อมีการเพิ่มยาลดความดัน",
  "pages": "26–28",
  "topic": "Bipolar disorder",
  "skill": "drug_interaction",
  "sourceUnit": "Mood disorders 2 · ใบสั่งยา",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "DailyMed · Lithium Carbonate",
    "url": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=a8f37c66-0b88-4f7c-e053-2995a90a4dea",
    "locator": "Drug interactions · renin–angiotensin system antagonists and serum lithium monitoring"
   }
  ],
  "key": "lab-07",
  "prompt": "ผู้รับ lithium เดิมได้รับ enalapril เพิ่ม ข้อมูลใดสำคัญที่สุดในการติดตามหลังเปลี่ยนยา?",
  "options": [
   {
    "text": "บันทึกความดันอย่างเดียว",
    "rationale": "ความดันไม่สามารถใช้ประมาณระดับ lithium ในเลือดได้"
   },
   {
    "text": "ระดับ lithium การทำงานของไต และอาการที่สอดคล้องกับพิษจากยา",
    "rationale": "ยาที่มีผลต่อระบบ renin–angiotensin อาจทำให้ระดับ lithium สูงขึ้น"
   },
   {
    "text": "ระดับ lithium ครั้งก่อนเพียงค่าเดียว",
    "rationale": "ผลเดิมไม่สะท้อนสภาวะหลังเพิ่มยาที่มีปฏิกิริยา"
   }
  ],
  "correct": 1,
  "clinicalNote": "ตรวจสภาวะขาดน้ำและระยะเวลาหลังให้ยาก่อนตีความผลเลือด",
  "issues": [
   "จำนวนเม็ดยาที่ระบุในใบสั่งกับความถี่และวันนัดไม่ลงตัว ควรทวนจำนวนจริง"
  ],
  "independentApproval": false
 },
 "lab-08": {
  "id": "lab-08",
  "sourceId": "lab",
  "title": "ทบทวนความปลอดภัยในไบโพลาร์ระยะซึมเศร้า",
  "pages": "29–30",
  "topic": "Bipolar I depression",
  "skill": "patient_assessment",
  "sourceUnit": "Mood disorders 3",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG185 · Bipolar disorder",
    "url": "https://www.nice.org.uk/guidance/cg185/chapter/recommendations",
    "locator": "Assessing and managing risk; managing bipolar depression in adults"
   },
   {
    "title": "CANMAT/ISBD — Recommendations for bipolar disorder and 2023 update",
    "url": "https://pubmed.ncbi.nlm.nih.gov/38695002/",
    "locator": "2023 update: acute bipolar depression, safety and treatment selection; PubMed links full text"
   }
  ],
  "key": "lab-08",
  "prompt": "ผู้เคยมี manic episode มีภาวะซึมเศร้าร่วมกับความเสี่ยงทำร้ายตนเอง และประวัติยาหลายรายการ สิ่งใดสำคัญที่สุด?",
  "options": [
   {
    "text": "ใช้คะแนนซึมเศร้าเพียงอย่างเดียวตัดสินว่าเป็น unipolar depression",
    "rationale": "ประวัติ mania เปลี่ยนการวินิจฉัยและแนวทางรักษา"
   },
   {
    "text": "รอดูผลยาต้านเศร้าตามนัดปกติโดยไม่ประเมินความปลอดภัย",
    "rationale": "ไม่เหมาะเมื่อมีความเสี่ยงทำร้ายตนเอง"
   },
   {
    "text": "ประเมินความปลอดภัยเร่งด่วนและให้ทีมจิตเวชทวนแผนรักษาระยะซึมเศร้าของ bipolar I",
    "rationale": "ความเสี่ยงเฉียบพลันต้องได้รับการดูแลทันที และ antidepressant เดี่ยวไม่ใช่แผนมาตรฐานสำหรับ bipolar I depression"
   }
  ],
  "correct": 2,
  "clinicalNote": "รายการยาเดิมและใบสั่งระหว่างนอนโรงพยาบาลควรทำ medication reconciliation ก่อนประเมินสูตรยา",
  "issues": [],
  "independentApproval": false
 },
 "lab-09": {
  "id": "lab-09",
  "sourceId": "lab",
  "title": "เลือกแนวทางรักษาความวิตกกังวลที่กระทบชีวิต",
  "pages": "31–32",
  "topic": "Generalised anxiety disorder",
  "skill": "treatment_selection",
  "sourceUnit": "Anxiety and sleep 1",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG113 · Generalised anxiety and panic disorders",
    "url": "https://www.nice.org.uk/guidance/cg113/chapter/recommendations",
    "locator": "GAD step 3 and panic disorder: psychological interventions, antidepressants and benzodiazepines"
   }
  ],
  "key": "lab-09",
  "prompt": "เมื่อความกังวลหลายเรื่องต่อเนื่องจนรบกวนงาน ควรใช้ข้อมูลใดวางแผนร่วมกับผู้ป่วย?",
  "options": [
   {
    "text": "ระดับผลกระทบ โรคร่วม และความต้องการต่อ CBT หรือยาที่มีหลักฐาน",
    "rationale": "การเลือกการรักษาขั้นเข้มข้นพิจารณาทั้งจิตบำบัดหรือยาและความต้องการของผู้ป่วย"
   },
   {
    "text": "เลือก benzodiazepine ระยะยาวเป็นลำดับแรกทุกราย",
    "rationale": "แนวทางจำกัดการใช้ใน GAD ไว้เฉพาะสถานการณ์วิกฤตระยะสั้น"
   },
   {
    "text": "คะแนนคัดกรองเพียงอย่างเดียวเพื่อเลือกยาอัตโนมัติ",
    "rationale": "คะแนนเป็นส่วนหนึ่งของการประเมินแต่ไม่บอกข้อห้าม โรคร่วม หรือความต้องการ"
   }
  ],
  "correct": 0,
  "clinicalNote": "คะแนนคัดกรองสูงควรนำไปสู่การประเมินเชิงคลินิกและการติดตามการทำงานประจำวัน",
  "issues": [],
  "independentApproval": false
 },
 "lab-10": {
  "id": "lab-10",
  "sourceId": "lab",
  "title": "ตรวจแผนเปลี่ยนยา serotonergic",
  "pages": "33",
  "topic": "Generalised anxiety disorder",
  "skill": "medication_reconciliation",
  "sourceUnit": "Anxiety and sleep 2 · ใบสั่งที่หนึ่ง",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS SPS · SSRIs to other antidepressants",
    "url": "https://sps.nhs.uk/articles/ssris-to-other-antidepressants-switching-in-adults/",
    "locator": "SNRIs · switching from fluoxetine"
   },
   {
    "title": "NICE CG113 · Generalised anxiety and panic disorders",
    "url": "https://www.nice.org.uk/guidance/cg113/chapter/recommendations",
    "locator": "GAD step 3 and panic disorder: psychological interventions, antidepressants and benzodiazepines"
   }
  ],
  "key": "lab-10",
  "prompt": "ใบสั่งยาสำหรับผู้มีอาการกังวลระบุ fluoxetine และ venlafaxine พร้อมกัน แต่ไม่ระบุแผนเปลี่ยนยา เภสัชกรควรทำอย่างไร?",
  "options": [
   {
    "text": "เพิ่มยานอนหลับเพื่อป้องกันปฏิกิริยา",
    "rationale": "ยากล่อมประสาทไม่ได้แก้ปฏิกิริยาทางเภสัชวิทยาระหว่างยาต้านเศร้า"
   },
   {
    "text": "ทวนกับผู้สั่งยาว่าต้องการเปลี่ยนหรือใช้ร่วม และตรวจลำดับเวลาที่เหมาะสม",
    "rationale": "fluoxetine และ metabolite อยู่ในร่างกายนาน จึงต้องคำนึงถึงปฏิกิริยาและความเสี่ยง serotonergic ระหว่างเปลี่ยนยา"
   },
   {
    "text": "แยกเช้า–เย็นแล้วถือว่าไม่มีปฏิกิริยาระหว่างยา",
    "rationale": "ครึ่งชีวิตยานานกว่าช่วงเวลาที่แยกกินมาก"
   }
  ],
  "correct": 1,
  "clinicalNote": "ควรทวนขนาด lorazepam ทั้งแบบประจำและตามจำเป็นในใบเดียวกันด้วย",
  "issues": [],
  "independentApproval": false
 },
 "lab-11": {
  "id": "lab-11",
  "sourceId": "lab",
  "title": "เริ่มยาสำหรับ panic disorder",
  "pages": "34",
  "topic": "Panic disorder",
  "skill": "counseling",
  "sourceUnit": "Anxiety and sleep 2 · ใบสั่งที่สอง",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG113 · Generalised anxiety and panic disorders",
    "url": "https://www.nice.org.uk/guidance/cg113/chapter/recommendations",
    "locator": "GAD step 3 and panic disorder: psychological interventions, antidepressants and benzodiazepines"
   }
  ],
  "key": "lab-11",
  "prompt": "เมื่อเริ่มยาต้านเศร้าเพื่อป้องกัน panic attack ข้อความใดควรใช้แนะนำผู้ป่วย?",
  "options": [
   {
    "text": "ผลรักษาต้องใช้เวลาและระยะแรกความวิตกอาจเพิ่มชั่วคราว จึงควรนัดติดตาม",
    "rationale": "การอธิบายผลช่วงต้นช่วยให้ผู้ป่วยเข้าใจอาการและติดต่อทีมได้หากทนยาไม่ได้"
   },
   {
    "text": "กินเฉพาะตอนใจสั่นเพื่อหยุดอาการทันที",
    "rationale": "การใช้ยาต้านเศร้าป้องกัน panic ต้องอาศัยการใช้สม่ำเสมอ"
   },
   {
    "text": "หากสัปดาห์แรกยังมีอาการ แสดงว่าการวินิจฉัยผิด",
    "rationale": "หนึ่งสัปดาห์ไม่พอประเมินประสิทธิผลเต็มที่"
   }
  ],
  "correct": 0,
  "clinicalNote": "ตรวจความเหมาะสมของขนาดเริ่มต้น การติดตาม และเหตุผล/ช่วงเวลาของยากดประสาทร่วม",
  "issues": [],
  "independentApproval": false
 },
 "lab-12": {
  "id": "lab-12",
  "sourceId": "lab",
  "title": "ง่วงกลางวันในผู้สูงอายุที่รักษานอนไม่หลับ",
  "pages": "35",
  "topic": "Insomnia",
  "skill": "monitoring",
  "sourceUnit": "Anxiety and sleep 3",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "American College of Physicians · Chronic Insomnia",
    "url": "https://doi.org/10.7326/M15-2175",
    "locator": "Recommendation 1 · CBT-I as initial therapy"
   },
   {
    "title": "NICE NG215 · Medicines associated with dependence",
    "url": "https://www.nice.org.uk/guidance/ng215/chapter/recommendations",
    "locator": "Dose reduction when withdrawing benzodiazepines"
   },
   {
    "title": "American Academy of Sleep Medicine — behavioral treatments for chronic insomnia",
    "url": "https://pubmed.ncbi.nlm.nih.gov/33164742/",
    "locator": "Recommendations: multicomponent cognitive behavioral therapy for chronic insomnia in adults"
   }
  ],
  "key": "lab-12",
  "prompt": "ผู้สูงอายุรู้สึกมึนตอนกลางวันหลังเริ่มยาช่วยนอนและยังหลับยาก แผนใดเหมาะกับการทบทวน?",
  "options": [
   {
    "text": "ดูระยะเวลาหลับเพิ่มขึ้นเพียงอย่างเดียว",
    "rationale": "การทำงานและความปลอดภัยขณะตื่นเป็นเป้าหมายสำคัญ"
   },
   {
    "text": "เพิ่มยากดประสาทตามอาการทุกคืนโดยยังไม่ทบทวนสาเหตุ",
    "rationale": "อาจเพิ่มภาระง่วงซึมและผลเสียต่อการทำกิจวัตร"
   },
   {
    "text": "ทบทวนยาที่ทำให้ง่วง ปัจจัยรบกวนการนอน และพิจารณา CBT-I สำหรับอาการเรื้อรัง",
    "rationale": "CBT-I เป็นแนวทางเริ่มต้นที่มีหลักฐานและควรประเมินผลกระทบจากยาร่วมกัน"
   }
  ],
  "correct": 2,
  "clinicalNote": "ประเมินโรคร่วม สารกระตุ้น และความเสี่ยงล้มก่อนตัดสินใจปรับยารายบุคคล",
  "issues": [],
  "independentApproval": false
 },
 "lab-13": {
  "id": "lab-13",
  "sourceId": "lab",
  "title": "ข้อมูลเคสการใช้สารที่ต้องขอเพิ่ม",
  "pages": "36",
  "topic": "Substance use assessment",
  "skill": "history_taking",
  "sourceUnit": "Substance use 1 · เวชระเบียนให้ในห้องเรียน",
  "status": "needs-review",
  "verification": "needs-review",
  "refs": [
   {
    "title": "WHO · ASSIST",
    "url": "https://www.who.int/teams/mental-health-and-substance-use/alcohol-drugs-and-addictive-behaviours/assist",
    "locator": "การคัดกรองการใช้สารแต่ละประเภทและผลกระทบ"
   }
  ],
  "key": "lab-13",
  "prompt": "จากหน้าปฏิบัติการส่วนนี้เพียงหน้าเดียว สามารถสรุปได้หรือไม่ว่าสารชนิดใดเป็นต้นเหตุและต้องให้ยาใด?",
  "options": [
   {
    "text": "แอลกอฮอล์",
    "rationale": "ไม่มีประวัติการใช้ เวลาล่าสุด อาการ หรือการตรวจที่ยืนยัน"
   },
   {
    "text": "สารกลุ่มโอปิออยด์",
    "rationale": "ไม่มีข้อมูลผู้ป่วยให้ประเมินข้อวินิจฉัยนี้"
   },
   {
    "text": "สารกระตุ้น",
    "rationale": "หัวข้อกว้างไม่ได้ยืนยันชนิดสารของผู้ป่วย กรณีที่สองไม่ใช่เวชระเบียนของกรณีแรก"
   }
  ],
  "correct": null,
  "clinicalNote": "ต้องขอเวชระเบียนที่อาจารย์แจกในคาบก่อนกำหนดเฉลย การประเมินต้องระบุชนิดสาร ประวัติการใช้ อาการ และความปลอดภัย",
  "issues": [
   "หน้า 36 ระบุว่าจะแจกประวัติผู้ป่วยเพิ่มเติมในการปฏิบัติการ จึงไม่กำหนดสารหรือสูตรยา"
  ],
  "independentApproval": false
 },
 "lab-14": {
  "id": "lab-14",
  "sourceId": "lab",
  "title": "ทบทวนยาหลังอาการโรคจิตจากสารกระตุ้นสงบ",
  "pages": "37",
  "topic": "Stimulant-induced psychosis",
  "skill": "medication_reconciliation",
  "sourceUnit": "Substance use 2 · ใบสั่งจำหน่าย",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "ASAM/AAAP · Stimulant Use Disorder",
    "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11105801/",
    "locator": "Management of stimulant-induced psychosis and taper following remission"
   },
   {
    "title": "NICE NG215 · Medicines associated with dependence",
    "url": "https://www.nice.org.uk/guidance/ng215/chapter/recommendations",
    "locator": "Dose reduction when withdrawing benzodiazepines"
   }
  ],
  "key": "lab-14",
  "prompt": "เมื่ออาการสงบลง ใบสั่งกลับบ้านยังมี antipsychotic และ benzodiazepine หลายรายการ ข้อใดเหมาะที่สุด?",
  "options": [
   {
    "text": "ทวนเป้าหมาย ระยะเวลา และความซ้ำซ้อนของยาแต่ละรายการ พร้อมติดตามอาการกลับเป็นซ้ำ",
    "rationale": "ควรแยกการรักษาอาการเฉียบพลันจากแผนหลังอาการสงบ และประเมินความจำเป็นต่อเนื่องเป็นรายบุคคล"
   },
   {
    "text": "ยกเลิกการติดตามการใช้สารหลังอาการทางจิตดีขึ้น",
    "rationale": "การดูแลการใช้สารและป้องกันการกลับเป็นซ้ำยังจำเป็น"
   },
   {
    "text": "ใช้ยาทั้งหมดต่อไปไม่มีกำหนดหากจำหน่ายจากโรงพยาบาลได้",
    "rationale": "สถานะจำหน่ายไม่ได้ยืนยันความจำเป็นของยาทุกตัวระยะยาว"
   }
  ],
  "correct": 0,
  "clinicalNote": "เมื่อสงสัยโรคจิตที่สัมพันธ์กับสาร แนวทางเสนอพิจารณาค่อยลด antipsychotic หลังอาการทุเลา ภายใต้ผู้รักษา",
  "issues": [],
  "independentApproval": false
 },
 "lab-15": {
  "id": "lab-15",
  "sourceId": "lab",
  "title": "ประวัติลมชักกับทางเลือกช่วยเลิกบุหรี่",
  "pages": "38–39",
  "topic": "Tobacco dependence",
  "skill": "contraindication",
  "sourceUnit": "Substance use 3",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Zyban (bupropion) — Summary of Product Characteristics",
    "url": "https://www.medicines.org.uk/emc/product/3827/smpc",
    "locator": "4.1 smoking cessation and 4.3 contraindications: current seizure disorder or any history of seizures"
   },
   {
    "title": "WHO · Clinical treatment guideline for tobacco cessation in adults",
    "url": "https://www.who.int/publications/i/item/9789240096431",
    "locator": "Behavioural support and pharmacological interventions"
   }
  ],
  "key": "lab-15",
  "prompt": "ผู้ต้องการเลิกบุหรี่มีโรคลมชักที่ได้รับยาควบคุมอยู่ ควรคัดกรองข้อห้ามสำคัญของยาใด?",
  "options": [
   {
    "text": "นิโคตินทดแทนทุกชนิดเพราะมีข้อห้ามเดียวกันเสมอ",
    "rationale": "ข้อห้ามเฉพาะที่ถามเป็นของ bupropion การพิจารณานิโคตินทดแทนต้องประเมินปัจจัยของผลิตภัณฑ์นั้น"
   },
   {
    "text": "การให้คำปรึกษาพฤติกรรม",
    "rationale": "โรคลมชักไม่ได้จำกัดการช่วยวางแผนรับมือความอยากบุหรี่ด้วยวิธีพฤติกรรม"
   },
   {
    "text": "Bupropion",
    "rationale": "โรคลมชักเป็นข้อห้าม แม้ว่ารับประทานยาควบคุมอาการอยู่"
   }
  ],
  "correct": 2,
  "clinicalNote": "ทวนความพร้อมเลิก ระดับการพึ่งพานิโคติน โรคร่วม และความพึงพอใจก่อนเลือกวิธีช่วย",
  "issues": [
   "มีเพียงช่วงจำนวนมวนต่อวันและไม่ได้ตอบแบบประเมินครบทีละข้อ จึงไม่ใส่คะแนน Fagerström ที่แน่นอน"
  ],
  "independentApproval": false
 },
 "lab-16": {
  "id": "lab-16",
  "sourceId": "lab",
  "title": "ค้นหาสาเหตุที่แก้ไขได้ในภาวะสมองเสื่อม",
  "pages": "40–42",
  "topic": "Alzheimer disease",
  "skill": "patient_assessment",
  "sourceUnit": "Dementia and Parkinson 1",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG97 · Dementia",
    "url": "https://www.nice.org.uk/guidance/ng97/chapter/recommendations",
    "locator": "1.7 Managing non-cognitive symptoms; structured assessment of distress"
   }
  ],
  "key": "lab-16",
  "prompt": "ผู้ดูแลรายงานว่าผู้มีโรคอัลไซเมอร์เริ่มเฉยเมยและนอนไม่หลับ การประเมินลำดับต้นคือข้อใด?",
  "options": [
   {
    "text": "เริ่มยาต้านโรคจิตทุกรายที่ไม่นอน",
    "rationale": "ยากลุ่มนี้ต้องพิจารณาตามอาการและประโยชน์เทียบความเสี่ยง"
   },
   {
    "text": "ประเมินความเจ็บป่วย ปวด ยา สิ่งแวดล้อม และผลต่อผู้ดูแล",
    "rationale": "การประเมินอย่างมีโครงสร้างช่วยค้นหาสาเหตุของพฤติกรรมก่อนให้การรักษา"
   },
   {
    "text": "ใช้คะแนนความจำเพียงอย่างเดียวเพื่อระบุสาเหตุการนอนไม่หลับ",
    "rationale": "คะแนนความจำไม่สามารถบอกปัจจัยทางกายหรือสิ่งแวดล้อมได้"
   }
  ],
  "correct": 1,
  "clinicalNote": "พิจารณาโรคร่วมและความสามารถทำกิจวัตรร่วมกับคะแนนทดสอบความจำ",
  "issues": [],
  "independentApproval": false
 },
 "lab-17": {
  "id": "lab-17",
  "sourceId": "lab",
  "title": "อาการเกือบเป็นลมระหว่างใช้ donepezil",
  "pages": "42",
  "topic": "Alzheimer disease",
  "skill": "medication_safety",
  "sourceUnit": "Dementia and Parkinson 2 · ใบสั่งยา",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Medsafe · Donepezil, syncope and beta blockade",
    "url": "https://medsafe.govt.nz/profs/PUArticles/Sept2013Donepezil.htm",
    "locator": "Syncope, heart block and beta-adrenergic blockade"
   },
   {
    "title": "American Heart Association — Adult Bradycardia With a Pulse Algorithm (2025)",
    "url": "https://professional.heart.org/en/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-ACLS-Bradycardia-250514.pdf",
    "locator": "Cardiopulmonary compromise; hypotension, acutely altered mental status, and ECG"
   }
  ],
  "key": "lab-17",
  "prompt": "ผู้ป่วยเริ่มเกือบเป็นลมและชีพจรช้าลงขณะใช้ donepezil ร่วมกับ beta-blocker ควรพิจารณาอะไร?",
  "options": [
   {
    "text": "ประเมินชีพจร การนำไฟฟ้าหัวใจ และผลร่วมของยาก่อนปรับยา",
    "rationale": "donepezil อาจชะลอการนำไฟฟ้า ผลต่อชีพจรอาจสำคัญเมื่อมี beta-blocker ร่วม"
   },
   {
    "text": "เพิ่ม donepezil ทันทีหากยังมีอาการลืม",
    "rationale": "ควรประเมินอาการหน้ามืดและชีพจรช้าก่อน"
   },
   {
    "text": "สรุปว่าอาการเกิดจากสมองเสื่อมโดยไม่ตรวจชีพจร",
    "rationale": "อาการเกือบหมดสติอาจสัมพันธ์กับหัวใจและยา"
   }
  ],
  "correct": 0,
  "clinicalNote": "เมื่อเกือบเป็นลมร่วมกับชีพจรช้า ให้ประเมินโดยแพทย์อย่างเร่งด่วน หากยังมีอาการ ไหลเวียนไม่คงที่ หรือระดับความรู้สึกตัวเปลี่ยน ให้เข้าระบบฉุกเฉิน การประเมินยาร่วมไม่ควรชะลอการดูแล",
  "issues": [],
  "independentApproval": false
 },
 "lab-18": {
  "id": "lab-18",
  "sourceId": "lab",
  "title": "อาการกลับมาก่อนถึงยา levodopa มื้อถัดไป",
  "pages": "43–44",
  "topic": "Parkinson disease",
  "skill": "monitoring",
  "sourceUnit": "Dementia and Parkinson 3",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG71 · Parkinson’s disease",
    "url": "https://www.nice.org.uk/guidance/ng71/chapter/recommendations",
    "locator": "Adjunct treatment for motor fluctuations; non-motor symptoms"
   }
  ],
  "key": "lab-18",
  "prompt": "อาการแข็งเกร็งและเคลื่อนไหวช้ากลับมาเป็นประจำก่อนถึงมื้อ levodopa วิธีประเมินใดเหมาะที่สุด?",
  "options": [
   {
    "text": "ตีความว่าเป็นผลข้างเคียงช่วงระดับยาสูงสุดโดยไม่ดูเวลา",
    "rationale": "อาการก่อนมื้อถัดไปแตกต่างจากรูปแบบช่วงระดับยาสูง"
   },
   {
    "text": "เทียบเวลารับยากับอาการในบันทึก ตรวจการใช้ยา และหารือผู้เชี่ยวชาญเรื่อง motor fluctuation",
    "rationale": "รูปแบบตามมื้อยาช่วยประเมิน wearing-off และใช้เลือกการปรับแผนภายใต้ผู้เชี่ยวชาญ"
   },
   {
    "text": "รวมยาทั้งวันรับครั้งเดียวเพื่อให้จำง่าย",
    "rationale": "อาจทำให้อาการระหว่างวันแปรปรวนมากขึ้น"
   }
  ],
  "correct": 1,
  "clinicalNote": "ต้นฉบับยังมีอาการด้านอารมณ์และพฤติกรรมขณะหลับ ควรซักแยกและประเมินความปลอดภัย",
  "issues": [],
  "independentApproval": false
 },
 "lab-19": {
  "id": "lab-19",
  "sourceId": "lab",
  "title": "ปวดแสบหลังงูสวัดในผู้มีประวัติชัก",
  "pages": "45–47",
  "topic": "Neuropathic pain",
  "skill": "medication_safety",
  "sourceUnit": "Pain and migraine 1",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG173 · Neuropathic pain",
    "url": "https://www.nice.org.uk/guidance/cg173/chapter/recommendations",
    "locator": "Initial treatment; tramadol for acute rescue only"
   },
   {
    "title": "DailyMed · Tramadol",
    "url": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=007bf37f-0e46-426a-ac8c-be63d4b7414c",
    "locator": "Warnings · increased risk of seizures"
   }
  ],
  "key": "lab-19",
  "prompt": "ผู้มีประวัติลมชักมีอาการปวดแสบและไวต่อการสัมผัสหลังงูสวัด เหตุใดจึงควรทวนคำสั่ง tramadol?",
  "options": [
   {
    "text": "อาการปวดลักษณะไฟช็อตบ่งชี้ว่าต้องเพิ่ม NSAID เสมอ",
    "rationale": "ลักษณะปวดเส้นประสาทมีทางเลือกต่างจากการปวดอักเสบทั่วไป"
   },
   {
    "text": "ยากันชักเดิมทำให้ tramadol ไม่มีความเสี่ยงชัก",
    "rationale": "การควบคุมชักด้วยยาประจำไม่ได้ลบความเสี่ยงจาก tramadol"
   },
   {
    "text": "tramadol เพิ่มความเสี่ยงชัก และควรพิจารณาทางเลือกสำหรับ neuropathic pain ตามข้อจำกัดรายบุคคล",
    "rationale": "ฉลากเตือนโอกาสชักสูงขึ้นในผู้มีโรคลมชัก และแนวทางจำกัดบทบาทของ tramadol"
   }
  ],
  "correct": 2,
  "clinicalNote": "ประเมินการทำงานไต ยาร่วม และความเสี่ยงง่วงก่อนเลือกยาทางเลือก",
  "issues": [],
  "independentApproval": false
 },
 "lab-20": {
  "id": "lab-20",
  "sourceId": "lab",
  "title": "NSAIDs ซ้ำซ้อนกับประวัติผื่นแพ้ยา",
  "pages": "47",
  "topic": "Acute musculoskeletal pain",
  "skill": "medication_safety",
  "sourceUnit": "Pain and migraine 2 · ใบสั่งยา",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Etoricoxib SmPC",
    "url": "https://www.medicines.org.uk/emc/product/9963/smpc",
    "locator": "4.2 Posology: once daily and indication-specific limits; 4.3 Hypersensitivity to NSAIDs; 4.5 concomitant nonsteroidal anti-inflammatory drugs"
   }
  ],
  "key": "lab-20",
  "prompt": "ใบสั่งสำหรับปวดกล้ามเนื้อระบุ etoricoxib วันละสองครั้งในขนาดรวมต่อวันที่สูงกว่าขนาดในฉลาก และสั่ง naproxen พร้อมกัน ผู้รับยามีประวัติผื่นจาก ibuprofen เภสัชกรควรทำอย่างไรก่อนจ่าย?",
  "options": [
   {
    "text": "สรุปว่าใช้ยาทุกตัวในกลุ่มได้เพราะเคยมีเพียงผื่น",
    "rationale": "ต้องประเมินช่วงเวลา ชนิด ความรุนแรง และประวัติยาที่เคยทนได้"
   },
   {
    "text": "พักการจ่าย ติดต่อผู้สั่งให้ทวนขนาดและยาที่ซ้ำกัน พร้อมซักลักษณะการแพ้ก่อนเลือกแผนระงับปวดที่เหมาะสม",
    "rationale": "ขนาดรวมต่อวันในใบสั่งเกินช่วงที่ฉลากระบุ และการใช้ etoricoxib ร่วมกับ NSAID อีกตัวเพิ่มความเสี่ยง ต้องทวนคำสั่งและความปลอดภัยก่อนจ่าย"
   },
   {
    "text": "ให้สองตัวพร้อมกันเพราะออกฤทธิ์เลือก COX ต่างกัน",
    "rationale": "ทั้งคู่เป็น NSAIDs และไม่แนะนำให้ใช้ร่วมแบบนี้"
   }
  ],
  "correct": 1,
  "clinicalNote": "ประวัติผื่นต้องซักลักษณะ เวลา ความรุนแรง และ NSAID ที่เคยทนได้ หากเข้าได้กับปฏิกิริยาที่ฉลากระบุเป็นข้อห้าม ต้องเลือกแผนอื่น ไม่สรุปความปลอดภัยจากการเลือกออกฤทธิ์ต่อ COX เพียงอย่างเดียว",
  "issues": [
   "คำสั่ง etoricoxib ในต้นฉบับระบุ 90 มก. วันละสองครั้ง (รวม 180 มก./วัน) และซ้อนกับ naproxen ไม่ใช้ตัวเลขนั้นเป็นขนาดแนะนำ"
  ],
  "independentApproval": false
 },
 "lab-21": {
  "id": "lab-21",
  "sourceId": "lab",
  "title": "การซักประวัติก่อนจ่ายยาปวดศีรษะ",
  "pages": "47",
  "topic": "Headache",
  "skill": "triage",
  "sourceUnit": "Pain and migraine 3 · ร้านยา",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG150 · Headaches",
    "url": "https://www.nice.org.uk/guidance/cg150/chapter/recommendations",
    "locator": "Assessment · symptoms or signs warranting further investigation or referral"
   }
  ],
  "key": "lab-21",
  "prompt": "มีเพียงข้อมูลว่าผู้ใหญ่ขอยาแก้ปวดศีรษะ ควรถามข้อมูลใดเพื่อพิจารณาส่งต่อก่อนเลือกยา?",
  "options": [
   {
    "text": "อาการเกิดฉับพลันถึงจุดรุนแรงที่สุดหรือมีความผิดปกติทางระบบประสาทใหม่หรือไม่",
    "rationale": "เป็นตัวอย่างสัญญาณอันตรายที่ต้องประเมินเพิ่มเติมเร่งด่วน"
   },
   {
    "text": "มีประวัติปวดข้างเดียวร่วมกับคลื่นไส้ในครั้งก่อนหรือไม่",
    "rationale": "ช่วยประเมินลักษณะไมเกรน แต่การเกิดอาการฉับพลันหรืออาการทางประสาทใหม่มีความสำคัญกว่าต่อการส่งต่อเร่งด่วน"
   },
   {
    "text": "คนในครอบครัวเคยเป็นไมเกรนหรือไม่",
    "rationale": "ประวัติครอบครัวช่วยประกอบการวินิจฉัย แต่ไม่เพียงพอต่อการคัดแยกเหตุฉุกเฉิน"
   }
  ],
  "correct": 0,
  "clinicalNote": "ยังไม่มีประวัติเพียงพอสำหรับวินิจฉัยไมเกรนหรือระบุยาจ่ายจริง",
  "issues": [
   "ต้นฉบับเป็นสถานีซักประวัติ ไม่มีคำตอบผู้ป่วยจำลองครบถ้วน"
  ],
  "independentApproval": false
 },
 "lab-22": {
  "id": "lab-22",
  "sourceId": "lab",
  "title": "คัดจมูกจากภูมิแพ้แม้รับประทานยาแก้แพ้",
  "pages": "48–50",
  "topic": "Allergic rhinitis",
  "skill": "treatment_selection",
  "sourceUnit": "Allergy/pregnancy/paediatrics 1",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "AAAAI/ACAAI · Rhinitis 2020",
    "url": "https://www.aaaai.org/Aaaai/media/MediaLibrary/PDF%20Documents/Practice%20and%20Parameters/Rhinitis-2020-A-practice-parameter-update.pdf",
    "locator": "Intranasal corticosteroids for persistent allergic rhinitis"
   }
  ],
  "key": "lab-22",
  "prompt": "อาการน้ำมูกดีขึ้นเมื่อรับ loratadine แต่ยังคัดจมูกทุกวันจนกระทบการเรียน หลักการใดเหมาะสม?",
  "options": [
   {
    "text": "ประเมินสิ่งกระตุ้นและพิจารณา corticosteroid พ่นจมูก พร้อมสาธิตวิธีใช้",
    "rationale": "ยาพ่นกลุ่มนี้เป็นทางเลือกหลักสำหรับอาการภูมิแพ้จมูกแบบต่อเนื่อง การใช้ถูกวิธีและสม่ำเสมอมีผลต่อประสิทธิภาพ"
   },
   {
    "text": "ใช้ยาหดหลอดเลือดพ่นจมูกต่อเนื่องทุกวันโดยไม่จำกัดเวลา",
    "rationale": "การใช้ยากลุ่มนี้นานเสี่ยงต่ออาการคัดจมูกสะท้อนกลับ"
   },
   {
    "text": "เพิ่มยาต้านจุลชีพเพราะมีอาการคัดจมูกนาน",
    "rationale": "อาการคัดจมูกต่อเนื่องลำพังไม่ได้ยืนยันการติดเชื้อแบคทีเรีย"
   }
  ],
  "correct": 0,
  "clinicalNote": "ให้ผู้เรียนสาธิตการเตรียมอุปกรณ์และทิศทางหัวพ่นตามผลิตภัณฑ์",
  "issues": [],
  "independentApproval": false
 },
 "lab-23": {
  "id": "lab-23",
  "sourceId": "lab",
  "title": "ความดันสูงหลังครึ่งแรกของการตั้งครรภ์",
  "pages": "50–51",
  "topic": "Hypertension in pregnancy",
  "skill": "risk_assessment",
  "sourceUnit": "Allergy/pregnancy/paediatrics 2",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG133 · Hypertension in pregnancy",
    "url": "https://www.nice.org.uk/guidance/ng133/chapter/recommendations",
    "locator": "Assessment of gestational hypertension; pre-eclampsia definition and risk factors"
   }
  ],
  "key": "lab-23",
  "prompt": "หญิงตั้งครรภ์เกิน 20 สัปดาห์มีความดันสูงขึ้นและเคยมีครรภ์เป็นพิษ ผล dipstick วันนี้ไม่พบโปรตีน แนวทางประเมินใดเหมาะสม?",
  "options": [
   {
    "text": "ยืนยันความดัน ทวนความดันเดิม และประเมินอาการ/อวัยวะและสุขภาพทารกร่วมกับทีมสูติกรรม",
    "rationale": "ต้องแยกความดันสูงเดิม ภาวะความดันสูงขณะตั้งครรภ์ และครรภ์เป็นพิษ ซึ่งอาจเกิดได้แม้ไม่พบ proteinuria เมื่อมีหลักฐานอวัยวะผิดปกติ"
   },
   {
    "text": "วินิจฉัยความดันสูงเรื้อรังทันทีจากการวัดหลัง 20 สัปดาห์",
    "rationale": "ต้องอาศัยข้อมูลก่อนตั้งครรภ์หรือระยะแรกประกอบ"
   },
   {
    "text": "ตัดครรภ์เป็นพิษได้ตลอดการตั้งครรภ์จาก dipstick ลบครั้งเดียว",
    "rationale": "การดำเนินโรคอาจเปลี่ยน และ proteinuria ไม่ใช่เกณฑ์เดียว"
   }
  ],
  "correct": 0,
  "clinicalNote": "ประวัติครรภ์เป็นพิษเพิ่มความเสี่ยง การพิจารณาป้องกันและติดตามยึดแนวทางสูติกรรมในพื้นที่",
  "issues": [],
  "independentApproval": false
 },
 "lab-24": {
  "id": "lab-24",
  "sourceId": "lab",
  "title": "คำนวณอายุหลังประจำเดือนในทารกเกิดก่อนกำหนด",
  "pages": "52",
  "topic": "Neonatal pharmacotherapy",
  "skill": "calculation",
  "sourceUnit": "Allergy/pregnancy/paediatrics 3.1",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "AAP · Age terminology during the perinatal period",
    "url": "https://publications.aap.org/pediatrics/article/114/5/1362/67715/Age-Terminology-During-the-Perinatal-Period",
    "locator": "Age Terminology During the Perinatal Period: postmenstrual age = gestational age at birth + chronological age"
   },
   {
    "title": "NICE NG195 · Neonatal infection",
    "url": "https://www.nice.org.uk/guidance/ng195/chapter/Antibiotics-for-early-onset-neonatal-infection",
    "locator": "Gentamicin dosing and links to therapeutic drug monitoring"
   }
  ],
  "key": "lab-24",
  "prompt": "ทารกเกิดเมื่ออายุครรภ์ 28 สัปดาห์ 5 วัน วันนี้อายุหลังคลอด 2 วัน อายุหลังประจำเดือน (postmenstrual age) เท่ากับเท่าใด?",
  "options": [
   {
    "text": "30 สัปดาห์ 5 วัน",
    "rationale": "อายุหลังคลอดในโจทย์เป็นวัน ไม่ใช่สัปดาห์"
   },
   {
    "text": "29 สัปดาห์ 0 วัน",
    "rationale": "รวมอายุครรภ์ ณ วันเกิดกับอายุหลังคลอด 28 สัปดาห์ 5 วัน + 2 วัน เท่ากับ 29 สัปดาห์พอดี"
   },
   {
    "text": "28 สัปดาห์ 5 วัน",
    "rationale": "เป็นอายุครรภ์ ณ วันเกิด ยังไม่ได้บวกเวลาหลังคลอด"
   }
  ],
  "correct": 1,
  "clinicalNote": "PMA เป็นข้อมูลหนึ่งในการพิจารณาขนาดและช่วงให้ยาใน NICU ยังต้องตรวจน้ำหนัก การทำงานไต ระดับยาและ protocol ที่หน่วยงานใช้อยู่",
  "issues": [
   "ไม่สร้างคำสั่ง gentamicin ฉีดจากคำตอบคำนวณอายุเพียงอย่างเดียว"
  ],
  "independentApproval": false
 },
 "lab-25": {
  "id": "lab-25",
  "sourceId": "lab",
  "title": "น้ำหนักและโรคในเรื่องเล่าขัดแย้งกับใบสั่งยา",
  "pages": "52",
  "topic": "Paediatric prescription verification",
  "skill": "medication_safety",
  "sourceUnit": "Allergy/pregnancy/paediatrics 3.2",
  "status": "needs-review",
  "verification": "needs-review",
  "refs": [
   {
    "title": "CDC · Outpatient pediatric antibiotic prescribing",
    "url": "https://www.cdc.gov/antibiotic-use/hcp/clinical-care/pediatric-outpatient.html",
    "locator": "Acute otitis media and pharyngitis"
   }
  ],
  "key": "lab-25",
  "prompt": "ข้อมูลก่อนใบสั่งระบุเด็กวัยก่อนเรียนมีอาการเจ็บคอ แต่ในใบสั่งเป็นเด็กเล็กที่น้ำหนักและข้อบ่งใช้ต่างกัน จากเอกสารนี้ควรเลือกน้ำหนักใดเพื่อสรุปขนาดยาหรือจำนวนขวด?",
  "options": [
   {
    "text": "น้ำหนักในใบสั่ง",
    "rationale": "ต้องยืนยันผู้ป่วยและการวินิจฉัยจากผู้สั่งก่อนถือว่าเป็นข้อมูลจริง"
   },
   {
    "text": "น้ำหนักในเรื่องเล่า",
    "rationale": "เป็นข้อมูลกรณีหนึ่ง แต่อายุและข้อบ่งใช้ไม่ตรงกับใบสั่ง จึงยืนยันผู้รับยาไม่ได้"
   },
   {
    "text": "ค่าเฉลี่ยของสองน้ำหนัก",
    "rationale": "การเฉลี่ยไม่สามารถระบุตัวผู้รับยาหรือขนาดที่เหมาะกับการวินิจฉัยได้"
   }
  ],
  "correct": null,
  "clinicalNote": "ระงับการคำนวณ ติดต่อผู้สั่งเพื่อยืนยันผู้ป่วย น้ำหนัก การวินิจฉัย ผลตรวจที่เกี่ยวข้อง ผลิตภัณฑ์ และความแรง แล้วจึงตรวจขนาดยา",
  "issues": [
   "เรื่องเล่า 4 ปี/16 กก. สงสัย GAS pharyngotonsillitis แต่ใบสั่ง 1 ปี/10 กก. ระบุ acute otitis media ต้องแยกชุดข้อมูลก่อนตั้งเฉลย"
  ],
  "independentApproval": false
 },
 "lab-26": {
  "id": "lab-26",
  "sourceId": "lab",
  "title": "สับสนเฉียบพลันซ้อนภาวะสมองเสื่อม",
  "pages": "54–55",
  "topic": "Delirium",
  "skill": "patient_assessment",
  "sourceUnit": "Formal case 1",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG103 · Delirium",
    "url": "https://www.nice.org.uk/guidance/cg103/chapter/recommendations",
    "locator": "Assessment, diagnosis and treatment of underlying causes; medicines review"
   }
  ],
  "key": "lab-26",
  "prompt": "ผู้สูงอายุที่เคยมีปัญหาความจำเริ่มสับสนมากขึ้นชัดเจนภายในไม่กี่วัน ควรประเมินอย่างไร?",
  "options": [
   {
    "text": "ประเมิน delirium และค้นหาสาเหตุแก้ไขได้ รวมถึงทบทวนยาที่มีฤทธิ์ anticholinergic",
    "rationale": "การเปลี่ยนแปลงเฉียบพลันจากสมรรถนะเดิมสนับสนุนการประเมิน delirium และค้นหาปัจจัยหลายด้าน"
   },
   {
    "text": "สรุปว่าเป็นการเสื่อมตามวัยโดยไม่ตรวจหาสาเหตุ",
    "rationale": "อาการเปลี่ยนอย่างรวดเร็วต่างจากการเสื่อมแบบค่อยเป็นค่อยไป"
   },
   {
    "text": "เลือกยากดประสาทเป็นลำดับแรกโดยไม่ประเมินสิ่งกระตุ้น",
    "rationale": "แนวทางเริ่มจากการประเมินและแก้ปัจจัยกระตุ้น/ดูแลสิ่งแวดล้อม"
   }
  ],
  "correct": 0,
  "clinicalNote": "ทบทวน trihexyphenidyl ตามข้อบ่งใช้และภาระยา โดยไม่สรุปว่าเป็นสาเหตุเพียงตัวเดียว",
  "issues": [],
  "independentApproval": false
 },
 "lab-27": {
  "id": "lab-27",
  "sourceId": "lab",
  "title": "ประเมินโรคร่วมในผู้ขอลดน้ำหนัก",
  "pages": "55–56",
  "topic": "Obesity",
  "skill": "risk_assessment",
  "sourceUnit": "Formal case 2",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG246 · Overweight and obesity management",
    "url": "https://www.nice.org.uk/guidance/ng246/chapter/Identifying-and-assessing-overweight-obesity-and-central-adiposity",
    "locator": "Adult BMI and waist-to-height ratio; assessment of comorbidities"
   }
  ],
  "key": "lab-27",
  "prompt": "ผู้ใหญ่ที่มีไขมันสะสมบริเวณเอว เบาหวาน และความดันสูงต้องการลดน้ำหนัก การประเมินเบื้องต้นควรเน้นอะไร?",
  "options": [
   {
    "text": "เลื่อนการดูแลเบาหวานจนกว่าน้ำหนักจะถึงเป้า",
    "rationale": "ควรประเมินและจัดการโรคร่วมไปพร้อมกัน"
   },
   {
    "text": "ใช้ตัวเลขน้ำหนักเพียงค่าเดียวตัดสินยาลดน้ำหนัก",
    "rationale": "ต้องใช้ส่วนสูง การกระจายไขมัน โรคร่วม และบริบทประกอบ"
   },
   {
    "text": "ประเมิน BMI และไขมันส่วนกลางพร้อมโรคร่วม พฤติกรรม และเป้าหมายที่เจ้าตัวให้ความสำคัญ",
    "rationale": "ความเสี่ยงและแผนดูแลขึ้นกับทั้งสัดส่วนร่างกายและภาวะสุขภาพ"
   }
  ],
  "correct": 2,
  "clinicalNote": "เลือกเกณฑ์คัดกรองที่เหมาะกับประชากรและหลีกเลี่ยงการตีตรา",
  "issues": [],
  "independentApproval": false
 },
 "lab-28": {
  "id": "lab-28",
  "sourceId": "lab",
  "title": "ชีพจรช้าร่วมกับไตทำงานลดลงในผู้รับ digoxin",
  "pages": "56–57",
  "topic": "Geriatric pharmacotherapy",
  "skill": "medication_safety",
  "sourceUnit": "Formal case 3",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "DailyMed · Digoxin",
    "url": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=dba3b3f7-3ff2-4996-8653-b0e54a398bf9",
    "locator": "5 · toxicity and bradycardia; monitoring; renal impairment"
   },
   {
    "title": "American Heart Association — Adult Bradycardia With a Pulse Algorithm (2025)",
    "url": "https://professional.heart.org/en/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-ACLS-Bradycardia-250514.pdf",
    "locator": "Cardiopulmonary compromise; hypotension, acutely altered mental status, and ECG"
   }
  ],
  "key": "lab-28",
  "prompt": "ผู้สูงอายุมีชีพจรช้า สับสน และไตทำงานแย่ลงขณะรับ digoxin ร่วมกับยาที่มีผลต่อชีพจร การประเมินใดสำคัญที่สุด?",
  "options": [
   {
    "text": "สรุปว่าไม่มีพิษจากค่า digoxin ค่าเดียว",
    "rationale": "อาการและภาวะไตหรือเกลือแร่เปลี่ยนความเสี่ยงได้"
   },
   {
    "text": "ประเมินความเร่งด่วน ECG เกลือแร่ ยาร่วม และเวลาที่เจาะระดับ digoxin",
    "rationale": "การทำงานไตลดลงเพิ่มความเสี่ยงสะสม ต้องตีความความเข้มข้นร่วมกับผู้ป่วยและช่วงเวลาเจาะ"
   },
   {
    "text": "สรุปว่าอาการมาจากโรคพื้นเดิมโดยไม่ทวนยาที่เพิ่งเพิ่ม",
    "rationale": "การทวนยาทั้งหมดช่วยค้นหาปัจจัยที่เปลี่ยนการทำงานไตและชีพจร"
   }
  ],
  "correct": 1,
  "clinicalNote": "ชีพจรช้าร่วมกับความสับสนที่เกิดใหม่อาจบ่งถึงการไหลเวียนไม่พอ ต้องประเมินฉุกเฉินทันทีหากมีอาการขณะพบ ไม่รอระดับยาเพื่อเริ่มดูแล ตรวจ ECG เกลือแร่ การทำงานไต เวลารับยา และยาร่วม",
  "issues": [],
  "independentApproval": false
 },
 "lab-29": {
  "id": "lab-29",
  "sourceId": "lab",
  "title": "คัดกรองก่อนเริ่มยาคุมชนิดฮอร์โมนรวม",
  "pages": "59",
  "topic": "Combined hormonal contraception",
  "skill": "risk_assessment",
  "sourceUnit": "OC/HRT/Eye 1",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "CDC U.S. SPR · Combined hormonal contraceptives",
    "url": "https://www.cdc.gov/contraception/hcp/usspr/combined-hormonal-contraceptives.html",
    "locator": "Blood pressure; late or missed active pills and emergency contraception"
   }
  ],
  "key": "lab-29",
  "prompt": "ผู้ขอยาเม็ดคุมกำเนิดและหวังผลต่อสิว การประเมินใดควรทำก่อนเปรียบเทียบยี่ห้อ?",
  "options": [
   {
    "text": "ตรวจภายในเป็นข้อบังคับในผู้ใช้ทุกราย",
    "rationale": "โดยทั่วไปไม่ต้องตรวจภายในก่อนเริ่ม CHC จากข้อบ่งใช้คุมกำเนิดเพียงอย่างเดียว"
   },
   {
    "text": "เลือกจากฤทธิ์ต้านฮอร์โมนเพศชายอย่างเดียว",
    "rationale": "การคาดหวังผลต่อสิวไม่ทดแทนการคัดกรองข้อห้าม"
   },
   {
    "text": "ตรวจความดัน ประเมินโอกาสตั้งครรภ์ ประวัติลิ่มเลือดและปัจจัยเสี่ยงของฮอร์โมนรวม",
    "rationale": "ความดันและเกณฑ์ความเหมาะสมมีผลต่อความปลอดภัยและการเริ่มใช้"
   }
  ],
  "correct": 2,
  "clinicalNote": "ซักประวัติผลข้างเคียงที่กังวลและแนะนำเรื่องการป้องกันโรคติดต่อทางเพศสัมพันธ์",
  "issues": [],
  "independentApproval": false
 },
 "lab-30": {
  "id": "lab-30",
  "sourceId": "lab",
  "title": "ประวัติ DVT กับการขอฮอร์โมนวัยหมดประจำเดือน",
  "pages": "59–60",
  "topic": "Menopausal symptoms",
  "skill": "risk_assessment",
  "sourceUnit": "OC/HRT/Eye 2",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG23 · Menopause",
    "url": "https://www.nice.org.uk/guidance/ng23/chapter/recommendations",
    "locator": "Venous thromboembolism; referral to menopause specialist if contraindications or uncertainty"
   }
  ],
  "key": "lab-30",
  "prompt": "หญิงวัยหมดประจำเดือนมีอาการร้อนวูบวาบ เคยเกิด DVT และยังมีมดลูก ขั้นตอนใดเหมาะก่อนเริ่ม systemic hormone therapy?",
  "options": [
   {
    "text": "สรุปว่าฮอร์โมนทุกทางให้ความเสี่ยงเท่ากันแน่นอน",
    "rationale": "วิธีให้และปัจจัยผู้ป่วยส่งผลต่อการประเมินความเสี่ยง"
   },
   {
    "text": "เริ่ม estrogen ทางปากทันทีเพราะ DVT เป็นมานาน",
    "rationale": "ระยะเวลาที่ผ่านไปไม่ได้ลบความเสี่ยงจากประวัติ VTE"
   },
   {
    "text": "ประเมินประวัติลิ่มเลือดและทางเลือกที่ไม่ใช้ฮอร์โมน ร่วมวางแผนกับผู้เชี่ยวชาญ",
    "rationale": "ประวัติ DVT เปลี่ยนการประเมินความเสี่ยงและทางเลือก การมีมดลูกมีผลต่อแผนปกป้องเยื่อบุหากผู้เชี่ยวชาญพิจารณาฮอร์โมน"
   }
  ],
  "correct": 2,
  "clinicalNote": "ประวัติ VTE ต้องแยกข้อห้ามตามฉลากและแนวทางที่ใช้งาน ไม่ถือว่าเปลี่ยนเป็นยาผ่านผิวหนังแล้วปลอดภัยอัตโนมัติ",
  "issues": [],
  "independentApproval": false
 },
 "lab-31": {
  "id": "lab-31",
  "sourceId": "lab",
  "title": "ข้อมูลจำเป็นก่อนตัดสินคุมกำเนิดฉุกเฉิน",
  "pages": "60",
  "topic": "Missed combined pills",
  "skill": "history_taking",
  "sourceUnit": "OC/HRT/Eye 3",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "CDC U.S. SPR · Combined hormonal contraceptives",
    "url": "https://www.cdc.gov/contraception/hcp/usspr/combined-hormonal-contraceptives.html",
    "locator": "Blood pressure; late or missed active pills and emergency contraception"
   }
  ],
  "key": "lab-31",
  "prompt": "ผู้ใช้ยาคุมแบบแผงกังวลว่ากินผิดและอยากทราบว่าจำเป็นต้องใช้ยาคุมฉุกเฉินหรือไม่ ข้อมูลใดช่วยตัดสินมากที่สุด?",
  "options": [
   {
    "text": "สีและราคาของแผงปัจจุบันอย่างเดียว",
    "rationale": "ต้องทราบว่าเป็นเม็ดฮอร์โมนหรือเม็ดหลอกและรูปแบบการใช้จริง"
   },
   {
    "text": "จำนวนเม็ดทั้งหมดในกล่องฉุกเฉินเพียงอย่างเดียว",
    "rationale": "รูปแบบผลิตภัณฑ์ไม่บอกว่าการคุมกำเนิดเดิมขาดช่วงเพียงใด"
   },
   {
    "text": "ชนิดเม็ดที่พลาด จำนวนเม็ดฮอร์โมนที่พลาด ตำแหน่งในแผง และเวลาเพศสัมพันธ์ที่ไม่ได้ป้องกัน",
    "rationale": "ความเสี่ยงต่างกันตามระยะปลอดฮอร์โมนและเวลาที่อสุจิอาจยังมีชีวิตอยู่"
   }
  ],
  "correct": 2,
  "clinicalNote": "แผนสำหรับยาคุมฮอร์โมนรวมต่างจากยาเม็ดโปรเจสตินล้วน ต้องยืนยันชนิดก่อน",
  "issues": [
   "ต้นฉบับเป็นสถานีซักประวัติ ไม่มีจำนวนและตำแหน่งเม็ดที่ลืมหรือเวลาร่วมเพศ จึงไม่สรุปว่าต้องใช้ยาฉุกเฉินจริง"
  ],
  "independentApproval": false
 },
 "lab-32": {
  "id": "lab-32",
  "sourceId": "lab",
  "title": "คัดกรองตาแดงที่ควรส่งต่อ",
  "pages": "60",
  "topic": "Red eye",
  "skill": "triage",
  "sourceUnit": "OC/HRT/Eye 4",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Red eye",
    "url": "https://www.nhs.uk/symptoms/red-eye/",
    "locator": "Urgent advice and immediate assessment for red flags"
   }
  ],
  "key": "lab-32",
  "prompt": "ผู้ใหญ่ขอซื้อยาหยอดตาแก้ตาแดง โดยยังไม่มีข้อมูลอื่น อาการใดที่ควรถามเพราะบ่งชี้ความจำเป็นเร่งด่วน?",
  "options": [
   {
    "text": "มีอาการคันเด่นและน้ำตาไหลทั้งสองข้างเมื่อสัมผัสฝุ่นหรือไม่",
    "rationale": "ช่วยชี้ไปทางภูมิแพ้ แต่ประเด็นสำคัญต่อการส่งต่อเร่งด่วนคือปวดตามาก แพ้แสง หรือการมองเห็นเปลี่ยน"
   },
   {
    "text": "มีขี้ตาตอนตื่นเพียงเล็กน้อยโดยการมองเห็นยังปกติหรือไม่",
    "rationale": "ลักษณะขี้ตาช่วยประเมินสาเหตุ แต่ข้อมูลนี้ลำพังไม่บ่งชี้ภาวะฉุกเฉินเท่ากลุ่มอาการเตือน"
   },
   {
    "text": "ปวดตามาก แพ้แสงผิดปกติ หรือมองเห็นเปลี่ยนไป",
    "rationale": "ลักษณะเหล่านี้สัมพันธ์กับภาวะตาที่ต้องประเมินโดยผู้เชี่ยวชาญอย่างเร่งด่วน"
   }
  ],
  "correct": 2,
  "clinicalNote": "ต้นฉบับเป็นคำขอซื้อยา ไม่ควรอนุมานว่าเป็นเยื่อบุตาอักเสบติดเชื้อหรือจ่าย steroid เอง",
  "issues": [],
  "independentApproval": false
 },
 "lab-33": {
  "id": "lab-33",
  "sourceId": "lab",
  "title": "วางแผนประเมินอวัยวะใน SLE ที่เพิ่งวินิจฉัย",
  "pages": "62–63",
  "topic": "Systemic lupus erythematosus",
  "skill": "disease_assessment",
  "sourceUnit": "SLE/urology 1",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "EULAR recommendations for management of SLE",
    "url": "https://pubmed.ncbi.nlm.nih.gov/37827694/",
    "locator": "2023 update · hydroxychloroquine subject to contraindications and risk"
   }
  ],
  "key": "lab-33",
  "prompt": "ผู้ได้รับการวินิจฉัย SLE ใหม่จากอาการ ข้ออักเสบ และภูมิคุ้มกันวิทยา ควรใช้แนวคิดใดกำหนดแผนรักษา?",
  "options": [
   {
    "text": "ตัดความจำเป็นในการติดตามไตเพราะผลปัสสาวะแรกปกติ",
    "rationale": "การประเมินอวัยวะต้องติดตามต่อเนื่องตามการดำเนินโรค"
   },
   {
    "text": "ประเมินอวัยวะที่เกี่ยวข้องและความรุนแรง พิจารณา hydroxychloroquine หากไม่มีข้อห้าม และติดตามความปลอดภัย",
    "rationale": "แนวทาง EULAR แนะนำ hydroxychloroquine เป็นยาพื้นฐานในผู้เหมาะสมและเลือกยาร่วมตามอวัยวะและโรคกำเริบ"
   },
   {
    "text": "กำหนดการรักษาจากค่า ANA เพียงอย่างเดียว",
    "rationale": "ต้องประเมินอาการและอวัยวะ ไม่ใช้ค่า ANA แทนความรุนแรง"
   }
  ],
  "correct": 1,
  "clinicalNote": "ตรวจข้อห้ามและความเสี่ยงของจอตาก่อนวางแผนยาและนัดติดตามตามมาตรฐาน",
  "issues": [],
  "independentApproval": false
 },
 "lab-34": {
  "id": "lab-34",
  "sourceId": "lab",
  "title": "หน้ามืดหลังปรับยารักษา BPH",
  "pages": "64–65",
  "topic": "Benign prostatic hyperplasia / ED",
  "skill": "drug_interaction",
  "sourceUnit": "SLE/urology 2",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "DailyMed · Doxazosin",
    "url": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=30a6bb83-f91b-4c4f-a849-4f2be3735a0e",
    "locator": "Postural hypotension; interactions with PDE-5 inhibitors"
   }
  ],
  "key": "lab-34",
  "prompt": "ผู้รับ doxazosin มีอาการเวียนศีรษะเมื่อลุกหลังปรับขนาดยา และรายงานใช้ sildenafil เป็นครั้งคราว ควรประเมินอะไร?",
  "options": [
   {
    "text": "วัดความดันท่านอนหรือท่านั่งเทียบยืน ตรวจเวลารับยาและยาลดความดันอื่น",
    "rationale": "doxazosin อาจทำให้ความดันตกเมื่อเปลี่ยนท่า และ PDE-5 inhibitor อาจเสริมฤทธิ์ลดความดันเมื่อช่วงเวลาใช้สัมพันธ์กัน"
   },
   {
    "text": "วัดความดันขณะนั่งครั้งเดียวเพื่อยืนยันว่าไม่มีปัญหา",
    "rationale": "การวัดนั่งปกติไม่ตัดความดันตกเมื่อยืน"
   },
   {
    "text": "สรุปว่า sildenafil เป็นสาเหตุแน่นอนเพียงเพราะอยู่ในรายการยา",
    "rationale": "ต้องดูเวลารับยาจริงสัมพันธ์กับอาการและพิจารณาปัจจัยอื่น"
   }
  ],
  "correct": 0,
  "clinicalNote": "ทวนยาแก้หวัดที่ซื้อเองและอาการทางปัสสาวะโดยตรวจส่วนประกอบจริงของผลิตภัณฑ์",
  "issues": [
   "ต้นฉบับรายงาน sildenafil ครั้งหลังสุดห่างอาการหลายวัน จึงไม่สรุปว่าการใช้ร่วมเป็นสาเหตุเฉียบพลันแน่นอน"
  ],
  "independentApproval": false
 },
 "cases-case-aws-01": {
  "id": "cases-case-aws-01",
  "sourceId": "cases",
  "title": "คัดกรองความเสี่ยงก่อนเลือกระดับการดูแล",
  "pages": "2, 5–8, 14–16",
  "topic": "ภาวะถอนสุราและความปลอดภัยในการใช้ยา",
  "skill": "patient_assessment",
  "sourceUnit": "เคสต้นฉบับ 1 · เวชระเบียนชุดเดียว",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "กรมสุขภาพจิต · แนวทางการดูแลผู้ป่วยจิตเวชและสารเสพติดฉุกเฉิน (Acute Care) ฉบับปรับปรุง 2568",
    "url": "https://mhso.dmh.go.th/assets/pdf/guidebook/general/52.pdf",
    "locator": "บทการประเมินอาการถอนสุรา หน้าเนื้อหา 30 และหน้าต่อเนื่อง"
   },
   {
    "title": "The ASAM Clinical Practice Guideline on Alcohol Withdrawal Management",
    "url": "https://www.asam.org/quality-care/clinical-guidelines/alcohol-withdrawal-management-guideline",
    "locator": "Recommendations I.9, II.4–II.7"
   },
   {
    "title": "UK Department of Health and Social Care · Clinical guidelines for alcohol treatment, chapter 16",
    "url": "https://www.gov.uk/guidance/clinical-guidelines-for-alcohol-treatment/16-alcohol-care-in-acute-hospitals",
    "locator": "16.9.1 Risk of complicated withdrawal"
   }
  ],
  "key": "cases-case-aws-01",
  "prompt": "ผู้ใหญ่ที่ดื่มสุราเป็นประจำหยุดดื่มแล้วมือสั่น เหงื่อออกมาก และสับสน ญาติเล่าว่าเคยชักระหว่างถอนสุราครั้งก่อน ข้อเสนอใดเหมาะที่สุดในการส่งต่อข้อมูลให้ทีมรักษา?",
  "options": [
   {
    "text": "เฝ้าระวังจนเกิดประสาทหลอนจึงขอประเมินในโรงพยาบาล",
    "rationale": "ประสาทหลอนไม่ใช่เงื่อนไขบังคับสำหรับการส่งประเมินอาการถอนที่เสี่ยงสูง"
   },
   {
    "text": "ใช้ผลตรวจเลือดปกติเพียงรายการเดียวเป็นเกณฑ์กลับบ้าน",
    "rationale": "ผลตรวจรายการเดียวบอกความเสี่ยงถอนรุนแรงหรือชักไม่ได้"
   },
   {
    "text": "ส่งประเมินเร่งด่วนในสถานพยาบาลที่ติดตามอาการและดูแลภาวะแทรกซ้อนได้ พร้อมหาสาเหตุร่วมของความสับสน",
    "rationale": "ประวัติชักจากการถอนและอาการปัจจุบันสนับสนุนการเฝ้าระวังใกล้ชิด ความสับสนยังต้องประเมินสาเหตุอื่นร่วมด้วย"
   },
   {
    "text": "ให้เฝ้าดูที่บ้านเพราะยังไม่มีอาการชักในครั้งนี้",
    "rationale": "การไม่มีอาการชักในขณะตรวจไม่ได้ลบความเสี่ยงจากประวัติและอาการปัจจุบัน"
   }
  ],
  "correct": 2,
  "clinicalNote": "ต้นฉบับบันทึกภาวะถอนสุรา ประวัติชักครั้งก่อนช่วยประเมินความเสี่ยง แต่ไม่มีหลักฐานว่าครั้งนี้ชักด้วย",
  "issues": [
   "อย่ากำหนดว่าเป็น delirium tremens จากคำว่าสับสนหรือจากเลขคะแนนเพียงค่าเดียว"
  ],
  "independentApproval": false
 },
 "cases-case-aws-02": {
  "id": "cases-case-aws-02",
  "sourceId": "cases",
  "title": "แยกสัญญาณทางระบบประสาทออกจากอาการถอน",
  "pages": "6–8, 10, 13–16",
  "topic": "ภาวะถอนสุราและความปลอดภัยในการใช้ยา",
  "skill": "clinical_reasoning",
  "sourceUnit": "เคสต้นฉบับ 1 · เวชระเบียนชุดเดียว",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "โรงพยาบาลสวนปรุง กรมสุขภาพจิต · แนวทางการบำบัดรักษาผู้มีปัญหาสุขภาพจิตจากแอลกอฮอล์ในสถานการณ์การระบาดของโรคติดเชื้อไวรัสโคโรนา 2019",
    "url": "https://www.suanprung.go.th/suanprung2021/pdf/al31032565.pdf",
    "locator": "ข้อ 5.2.5 เฝ้าระวังภาวะ Wernicke-Korsakoff หน้าเนื้อหา 39"
   },
   {
    "title": "UK Department of Health and Social Care · Clinical guidelines for alcohol treatment, chapter 16",
    "url": "https://www.gov.uk/guidance/clinical-guidelines-for-alcohol-treatment/16-alcohol-care-in-acute-hospitals",
    "locator": "16.9.4 Wernicke’s encephalopathy"
   }
  ],
  "key": "cases-case-aws-02",
  "prompt": "ระหว่างประเมินผู้ใหญ่ที่ดื่มสุราเป็นประจำและกินอาหารได้น้อย ทีมพบว่าสับสน เดินเซ และตากระตุก ควรเสนอให้ทีมประเมินภาวะใดควบคู่กับการดูแลอาการถอน?",
  "options": [
   {
    "text": "โรควิตกกังวลเป็นสาเหตุเดียว",
    "rationale": "ความวิตกกังวลอธิบายอาการทางระบบประสาทหลายระบบได้ไม่เพียงพอ"
   },
   {
    "text": "Wernicke encephalopathy จากการขาดไทอะมีน",
    "rationale": "ความผิดปกติของการรู้ตัว การทรงตัว และการเคลื่อนไหวของตาร่วมกับความเสี่ยงทางโภชนาการเป็นสัญญาณเตือนสำคัญ"
   },
   {
    "text": "สรุปว่าเกิดจากยาโดยไม่ทบทวนว่าอาการเริ่มก่อนหรือหลังใช้ยา",
    "rationale": "การเปรียบเทียบลำดับอาการกับการใช้ยาช่วยแยกสาเหตุและลดการมองข้ามโรคร่วม"
   },
   {
    "text": "ภาวะนอนไม่หลับตามลำพัง",
    "rationale": "การอดนอนไม่ควรใช้ยุติการค้นหาสาเหตุที่รักษาได้อย่างเร่งด่วน"
   }
  ],
  "correct": 1,
  "clinicalNote": "คำตอบนี้เป็นภาวะที่ควรสงสัยและประเมินเร่งด่วน ตามกรอบการสอนที่แต่งใหม่ ต้นฉบับระบุ impression เป็นภาวะถอนสุรา",
  "issues": [
   "ไม่มีผลสรุปยืนยัน Wernicke encephalopathy จึงไม่ลงรหัสเป็นการวินิจฉัยยืนยันของต้นฉบับ",
   "ข้อมูลการกินและความผิดปกติทางระบบประสาทต้องพิจารณาร่วมกัน ไม่จำเป็นต้องรอให้พบอาการคลาสสิกครบทุกข้อ"
  ],
  "independentApproval": false
 },
 "cases-case-aws-03": {
  "id": "cases-case-aws-03",
  "sourceId": "cases",
  "title": "ทบทวนข้อบ่งใช้ของไทอะมีน",
  "pages": "3–4, 6, 8, 10",
  "topic": "ภาวะถอนสุราและความปลอดภัยในการใช้ยา",
  "skill": "drug_selection",
  "sourceUnit": "เคสต้นฉบับ 1 · เวชระเบียนชุดเดียว",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "โรงพยาบาลสวนปรุง กรมสุขภาพจิต · แนวทางการบำบัดรักษาผู้มีปัญหาสุขภาพจิตจากแอลกอฮอล์ในสถานการณ์การระบาดของโรคติดเชื้อไวรัสโคโรนา 2019",
    "url": "https://www.suanprung.go.th/suanprung2021/pdf/al31032565.pdf",
    "locator": "ข้อ 5.2.5 เฝ้าระวังภาวะ Wernicke-Korsakoff หน้าเนื้อหา 39"
   },
   {
    "title": "UK Department of Health and Social Care · Clinical guidelines for alcohol treatment, chapter 16",
    "url": "https://www.gov.uk/guidance/clinical-guidelines-for-alcohol-treatment/16-alcohol-care-in-acute-hospitals",
    "locator": "16.9.4 · Preventing and treating Wernicke’s encephalopathy; treatment for suspected or established disease"
   }
  ],
  "key": "cases-case-aws-03",
  "prompt": "ทีมกำลังทบทวนแผนให้ไทอะมีนสำหรับผู้ป่วยที่เข้าโรงพยาบาลและสงสัย Wernicke encephalopathy เภสัชกรควรถามเรื่องใดก่อนประเมินความเหมาะสมของแผน?",
  "options": [
   {
    "text": "สามารถใช้ชุดคำสั่งป้องกันเดิมโดยไม่ประเมินอาการทางระบบประสาทได้หรือไม่",
    "rationale": "ความเสี่ยงต่อการขาดวิตามินและภาวะที่มีอาการเข้าได้กับโรคเป็นคนละสถานการณ์"
   },
   {
    "text": "ควรรอผลตรวจระดับวิตามินก่อนเสมอหรือไม่",
    "rationale": "เมื่อสงสัยภาวะนี้ควรรีบประเมินและจัดการ การรอผลตรวจเพื่อเริ่มทุกกรณีอาจทำให้ล่าช้า"
   },
   {
    "text": "แผนนี้มุ่งป้องกันหรือรักษาภาวะที่สงสัย และวิถีให้ยา ขนาด ระยะเวลาและการติดตามตรงกับแนวทางของหน่วยงานหรือไม่",
    "rationale": "แนวทางแยกการป้องกันออกจากการรักษาภาวะสงสัย การรักษาที่แนะนำในโรงพยาบาลใช้ไทอะมีนทางฉีดพร้อมติดตามการตอบสนอง"
   },
   {
    "text": "มีวิตามินบีรวมชนิดรับประทานที่ราคาต่ำกว่าหรือไม่",
    "rationale": "ประเด็นเร่งด่วนคือความเหมาะสมของการรักษาภาวะต้องสงสัยและวิถีให้ยา"
   }
  ],
  "correct": 2,
  "clinicalNote": "ใช้ฝึกการทวนข้อบ่งใช้และการสื่อสารกับทีมผู้สั่งยา การเลือกสูตรต้องอาศัยแนวทางที่หน่วยงานรับรองและการประเมินผู้ป่วย",
  "issues": [
   "ต้นฉบับมีคำสั่งไทอะมีน แต่หลักฐานไม่พอให้ตัดสินเจตนาของผู้สั่งหรือระบุสูตรเดียวสำหรับผู้ป่วยจริง",
   "แนวทางสหราชอาณาจักรใช้ประกอบการตรวจแนวคิด ไม่ถือเป็นคำสั่งใช้ยาในประเทศไทย"
  ],
  "independentApproval": false
 },
 "cases-case-aws-04": {
  "id": "cases-case-aws-04",
  "sourceId": "cases",
  "title": "ประเมินอาการที่กลับมากำเริบและความเสี่ยงจากยากดประสาท",
  "pages": "2–5, 10, 13–14",
  "topic": "ภาวะถอนสุราและความปลอดภัยในการใช้ยา",
  "skill": "monitoring",
  "sourceUnit": "เคสต้นฉบับ 1 · เวชระเบียนชุดเดียว",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "MHRA · Benzodiazepines for the management of alcohol withdrawal",
    "url": "https://cpd.mhra.gov.uk/benzodiazepines/CON234573_17/",
    "locator": "Module 4.3 · assessment, dose titration and vital-sign monitoring"
   },
   {
    "title": "The ASAM Clinical Practice Guideline on Alcohol Withdrawal Management",
    "url": "https://www.asam.org/quality-care/clinical-guidelines/alcohol-withdrawal-management-guideline",
    "locator": "Recommendations V.21–V.25; VI.9 · monitoring and withdrawal delirium"
   }
  ],
  "key": "cases-case-aws-04",
  "prompt": "ระหว่างการดูแลภาวะถอนสุรา ผู้ป่วยกระสับกระส่ายมากขึ้นหลังอาการดีขึ้นชั่วคราว มีทั้งยาประจำและยาตามอาการ ข้อมูลชุดใดช่วยทีมตัดสินใจได้ดีที่สุด?",
  "options": [
   {
    "text": "เฉพาะความแรงที่พิมพ์บนฉลากยา",
    "rationale": "ความแรงต่อเม็ดไม่ได้บอกจำนวนที่ได้รับจริง เวลาให้ยา หรือการตอบสนอง"
   },
   {
    "text": "แนวโน้มอาการ การรู้สึกตัว ชีพจร การหายใจ ยาที่ได้รับจริงรวมยาตามอาการ และสาเหตุร่วม",
    "rationale": "ช่วยแยกอาการถอนที่ยังควบคุมไม่ได้จากความง่วงหรืออาการจากสาเหตุอื่น พร้อมทวนประโยชน์และความเสี่ยงก่อนปรับแผน"
   },
   {
    "text": "จำนวนชั่วโมงที่หลับอย่างเดียว",
    "rationale": "การหลับดีขึ้นไม่ได้ยืนยันความปลอดภัยด้านการหายใจหรือการควบคุมอาการถอน"
   },
   {
    "text": "คะแนนความรุนแรงครั้งล่าสุดเพียงค่าเดียว",
    "rationale": "ควรดูแนวโน้ม พิจารณาชนิดเครื่องมือ และประเมินสภาพผู้ป่วยร่วมด้วย"
   }
  ],
  "correct": 1,
  "clinicalNote": "แบบประเมินต้องใช้ร่วมกับอาการและการตรวจ เมื่อสื่อสารกับผู้ป่วยได้จำกัด ทีมต้องเลือกเครื่องมือและระดับการติดตามที่เหมาะสม",
  "issues": [
   "ต้นฉบับใช้ Alcohol Withdrawal Scale (AWS) ห้ามนำตัวเลขไปเทียบค่าตัดของ CIWA-Ar โดยตรง",
   "คำสั่งยาตามอาการและรายการในบันทึกการให้ยามีความหมายต่างกัน"
  ],
  "independentApproval": false
 },
 "cases-case-aws-05": {
  "id": "cases-case-aws-05",
  "sourceId": "cases",
  "title": "ทบทวนประวัติชักและแผนเฝ้าระวัง",
  "pages": "4, 6, 10, 13–14",
  "topic": "ภาวะถอนสุราและความปลอดภัยในการใช้ยา",
  "skill": "medication_safety",
  "sourceUnit": "เคสต้นฉบับ 1 · เวชระเบียนชุดเดียว",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "The ASAM Clinical Practice Guideline on Alcohol Withdrawal Management",
    "url": "https://www.asam.org/quality-care/clinical-guidelines/alcohol-withdrawal-management-guideline",
    "locator": "Recommendations VI.1–VI.6 · alcohol withdrawal seizure"
   },
   {
    "title": "UK Department of Health and Social Care · Clinical guidelines for alcohol treatment, chapter 16",
    "url": "https://www.gov.uk/guidance/clinical-guidelines-for-alcohol-treatment/16-alcohol-care-in-acute-hospitals",
    "locator": "16.9.2 Managing seizures"
   }
  ],
  "key": "cases-case-aws-05",
  "prompt": "ในกรณีฝึกนี้ผู้ป่วยเคยชักจากการถอนสุรา แต่ยังไม่พบการชักครั้งใหม่ ข้อใดสื่อสารเรื่องการใช้ยาและการเตรียมรับเหตุได้ถูกต้องที่สุด?",
  "options": [
   {
    "text": "งดเฝ้าระวังเมื่อไม่มีชักในช่วงประเมินครั้งแรก",
    "rationale": "อาการและความเสี่ยงเปลี่ยนได้ระหว่างระยะถอน จึงต้องติดตามอย่างต่อเนื่อง"
   },
   {
    "text": "ขอเริ่ม phenytoin ระยะยาวในผู้ถอนสุราทุกราย",
    "rationale": "ยานี้ไม่ได้ใช้เป็นมาตรฐานสำหรับอาการชักที่เกิดจากการถอนสุราโดยลำพัง ต้องแยกโรคลมชักหรือสาเหตุร่วม"
   },
   {
    "text": "สื่อสารประวัติชัก เฝ้าระวัง และทวนแผนรับมือชักร่วมกับทีม หากเกิดชักจริงให้ประเมินและรักษาเร่งด่วนตามแนวทาง",
    "rationale": "ประวัติเดิมเพิ่มความเสี่ยง การชักครั้งใหม่ต้องได้รับการดูแลเฉียบพลัน ประเมินสาเหตุ และติดตามการเกิดซ้ำ"
   },
   {
    "text": "บันทึกว่าชักแล้วเมื่อพบคำสั่งยาฉุกเฉิน",
    "rationale": "คำสั่งให้ยาเมื่อมีเหตุแสดงการเตรียมพร้อม ต้องตรวจบันทึกอาการและการให้ยาจริง"
   }
  ],
  "correct": 2,
  "clinicalNote": "เหตุการณ์ชักครั้งใหม่ใช้เป็นคำถามสมมติแบบมีเงื่อนไข ต้นฉบับมีเพียงประวัติชักครั้งก่อนและมีการเฝ้าระวังในครั้งปัจจุบัน",
  "issues": [
   "ห้ามอนุมานจากคำสั่งยาเมื่อจำเป็นว่าเกิดชักหรือมีการให้ยาแล้ว"
  ],
  "independentApproval": false
 },
 "cases-case-aws-06": {
  "id": "cases-case-aws-06",
  "sourceId": "cases",
  "title": "วางแผนส่งต่อเมื่ออาการเฉียบพลันคงที่",
  "pages": "6, 10, 13–16",
  "topic": "ภาวะถอนสุราและความปลอดภัยในการใช้ยา",
  "skill": "counseling",
  "sourceUnit": "เคสต้นฉบับ 1 · เวชระเบียนชุดเดียว",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "The ASAM Clinical Practice Guideline on Alcohol Withdrawal Management",
    "url": "https://www.asam.org/quality-care/clinical-guidelines/alcohol-withdrawal-management-guideline",
    "locator": "About the Guideline · engagement in long-term treatment for alcohol use disorder"
   },
   {
    "title": "UK Department of Health and Social Care · Clinical guidelines for alcohol treatment, chapter 16",
    "url": "https://www.gov.uk/guidance/clinical-guidelines-for-alcohol-treatment/16-alcohol-care-in-acute-hospitals",
    "locator": "16.18.1 and 16.18.3 · discharge planning and referral"
   }
  ],
  "key": "cases-case-aws-06",
  "prompt": "สมมติว่าอาการถอนของผู้ป่วยดีขึ้นและทีมเห็นว่าปลอดภัยที่จะวางแผนจำหน่าย วิธีใดช่วยให้การดูแลปัญหาการดื่มดำเนินต่อหลังออกจากโรงพยาบาล?",
  "options": [
   {
    "text": "ปิดแผนดูแลทันทีเมื่อคะแนนถอนลดลง",
    "rationale": "คะแนนเฉียบพลันที่ดีขึ้นไม่ได้แก้ปัญหาการดื่มระยะยาว"
   },
   {
    "text": "แนะนำให้ซื้อยากดประสาทเก็บไว้ปรับเองเมื่อมีอาการ",
    "rationale": "การปรับยากดประสาทเองเสี่ยงอันตราย และไม่สร้างแผนดูแลปัญหาการดื่มอย่างต่อเนื่อง"
   },
   {
    "text": "กำหนดเป้าหมายให้ผู้ป่วยโดยไม่ถามความต้องการ",
    "rationale": "การวางแผนร่วมกับผู้ป่วยและการตัดสินใจโดยมีข้อมูลช่วยให้ส่งต่อได้เหมาะกับบริบทจริง"
   },
   {
    "text": "ร่วมกำหนดเป้าหมายกับผู้ป่วย ประสานบริการติดตามที่ผู้ป่วยยินยอม และสื่อสารแผนยา อาการเตือน และผู้รับช่วงดูแล",
    "rationale": "การจัดการอาการถอนเป็นส่วนหนึ่งของการดูแลระยะยาว การเชื่อมต่อบริการทำให้ผู้ป่วยทราบว่าจะติดต่อใครและทำอะไรต่อ"
   }
  ],
  "correct": 3,
  "clinicalNote": "เป็นสถานการณ์ต่อยอดสมมติสำหรับฝึกวางแผน ต้นฉบับไม่ได้รายงานว่าจำหน่ายจริงหรือบันทึกผลระยะยาว",
  "issues": [
   "การเห็นช่องวางแผนจำหน่ายในแบบฟอร์มไม่ใช่หลักฐานว่าดำเนินการแล้ว"
  ],
  "independentApproval": false
 },
 "ple-01-01": {
  "id": "ple-01-01",
  "sourceId": "ple",
  "title": "ทวนความดันที่เพิ่งพบสูง",
  "pages": "6–8",
  "topic": "หัวใจและหลอดเลือด",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 1 หัวใจและหลอดเลือด · ข้อ HT 1–10",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Hypertension in adults: diagnosis and management",
    "url": "https://www.nice.org.uk/guidance/ng136/resources/hypertension-in-adults-diagnosis-and-managementpdf-66141722710213#page=7",
    "locator": "NG136 ข้อ 1.2.2–1.2.4 การวัดซ้ำในการตรวจครั้งเดียว การยืนยันด้วย ABPM หรือ HBPM"
   }
  ],
  "key": "ple-01-01",
  "prompt": "ผู้ใหญ่ที่ยังไม่เคยวินิจฉัยความดันโลหิตสูงวัดได้ 152/94 มม.ปรอทครั้งแรกในคลินิก รู้สึกสบาย ไม่มีอาการเฉียบพลัน ควรดำเนินการอย่างไร",
  "options": [
   {
    "text": "ลงวินิจฉัยความดันโลหิตสูงจากตัวเลขครั้งแรก",
    "rationale": "ผู้ไม่มีอาการในช่วงความดันนี้ควรมีค่าที่ยืนยันได้ก่อนวินิจฉัย"
   },
   {
    "text": "ตรวจวิธีวัดและยืนยันค่าจากการวัดซ้ำหรือการวัดนอกคลินิกตามเกณฑ์",
    "rationale": "ค่าครั้งเดียวอาจได้รับผลจากสภาพแวดล้อมหรือเทคนิคการวัด เมื่อวัดซ้ำแล้วยังสูงในช่วงนี้ การวัดนอกคลินิกช่วยยืนยันการวินิจฉัย"
   },
   {
    "text": "ให้ยาลดความดันออกฤทธิ์เร็วเพื่อทำให้ค่าครั้งนี้ปกติ",
    "rationale": "ตัวเลขในสถานการณ์นี้ไม่ใช่ข้อบ่งชี้ให้รีบลดความดันเฉียบพลัน"
   },
   {
    "text": "เลือกค่าต่ำที่สุดที่เคยวัดเองแม้ใช้ผ้าพันแขนผิดขนาด",
    "rationale": "ค่าจากเครื่องหรือผ้าพันแขนที่ไม่เหมาะสมใช้ยืนยันไม่ได้"
   }
  ],
  "correct": 1,
  "clinicalNote": "ค่าครั้งเดียวอาจได้รับผลจากสภาพแวดล้อมหรือเทคนิคการวัด เมื่อวัดซ้ำแล้วยังสูงในช่วงนี้ การวัดนอกคลินิกช่วยยืนยันการวินิจฉัย",
  "issues": [],
  "independentApproval": false
 },
 "ple-01-02": {
  "id": "ple-01-02",
  "sourceId": "ple",
  "title": "ทบทวนยาก่อนเริ่มสแตติน",
  "pages": "8–10",
  "topic": "หัวใจและหลอดเลือด",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 1 หัวใจและหลอดเลือด · ข้อ ไขมัน 1–10",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Recommendations | Cardiovascular disease: risk assessment and reduction, including lipid modification | Guidance | NICE",
    "url": "https://www.nice.org.uk/guidance/ng238/chapter/recommendations",
    "locator": "NG238 หัวข้อ Before starting statins และ Interactions with statins ยาร่วมและอาการกล้ามเนื้อก่อนเริ่มยา"
   }
  ],
  "key": "ple-01-02",
  "prompt": "ผู้มีไขมันสูงนำรายการยาจากสองคลินิกมาให้ก่อนเริ่มสแตติน เภสัชกรควรทำอะไร",
  "options": [
   {
    "text": "ตรวจ CK เพื่อคัดกรองผู้เริ่มยาทุกคนก่อนดูรายการยา",
    "rationale": "แนวทางใช้ลักษณะอาการและประวัติประกอบการตรวจ CK การตรวจครั้งเดียวไม่ช่วยค้นหาปฏิกิริยาระหว่างยา"
   },
   {
    "text": "ใช้เพียงใบยาจากคลินิกที่ตรวจไขมัน",
    "rationale": "ใบยาจากคลินิกเดียวอาจตกหล่นยาที่เพิ่มระดับสแตติน"
   },
   {
    "text": "ตรวจรายการยาทั้งหมดและปัจจัยเสี่ยงต่ออาการไม่พึงประสงค์ก่อนเสนอชนิดหรือขนาดยา",
    "rationale": "การทราบชื่อยาทุกแหล่งและประวัติอาการกล้ามเนื้อช่วยเลือกสแตตินและตรวจหาปัจจัยเสี่ยงที่แก้ไขได้"
   },
   {
    "text": "เลือกสแตตินตามความสะดวกแล้วทวนยาร่วมในการนัดถัดไป",
    "rationale": "ปฏิกิริยาระหว่างยาบางคู่เปลี่ยนตัวเลือกหรือขนาดยาตั้งแต่ก่อนเริ่ม"
   }
  ],
  "correct": 2,
  "clinicalNote": "การทราบชื่อยาทุกแหล่งและประวัติอาการกล้ามเนื้อช่วยเลือกสแตตินและตรวจหาปัจจัยเสี่ยงที่แก้ไขได้",
  "issues": [],
  "independentApproval": false
 },
 "ple-01-03": {
  "id": "ple-01-03",
  "sourceId": "ple",
  "title": "หอบนอนราบไม่ได้",
  "pages": "11–13",
  "topic": "หัวใจและหลอดเลือด",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 1 หัวใจและหลอดเลือด · ข้อ HF 1–10",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Heart failure - NHS",
    "url": "https://www.nhs.uk/conditions/heart-failure/",
    "locator": "NHS Heart failure หัวข้อ Symptoms of heart failure และ When to get medical advice เมื่ออาการเกิดกะทันหันหรือรุนแรง"
   }
  ],
  "key": "ple-01-03",
  "prompt": "ผู้มีประวัติหัวใจล้มเหลวหอบรุนแรงขึ้นกะทันหันขณะพัก นอนราบไม่ได้ ควรจัดลำดับการดูแลอย่างไร",
  "options": [
   {
    "text": "ให้ลองเดินเพื่อทดสอบว่าเหนื่อยไกลแค่ไหน",
    "rationale": "การออกแรงขณะหอบรุนแรงเสี่ยงให้อาการทรุดและไม่เปลี่ยนความเร่งด่วน"
   },
   {
    "text": "นัดปรับขนาดยาขับปัสสาวะในสัปดาห์หน้า",
    "rationale": "อาการขณะพักเกิดอย่างเฉียบพลัน รอนัดตามปกติไม่ได้"
   },
   {
    "text": "ประสานประเมินฉุกเฉินและแจ้งอาการเปลี่ยนแปลงกับทีมรักษา",
    "rationale": "หอบกะทันหันขณะพักและนอนราบไม่ได้อาจเกิดจากหัวใจล้มเหลวกำเริบหรือภาวะอันตรายอื่น ต้องให้ทีมฉุกเฉินประเมิน"
   },
   {
    "text": "รอดูน้ำหนักตอนเช้าก่อนตัดสินใจ",
    "rationale": "การติดตามน้ำหนักช่วยระยะยาวแต่ไม่ควรชะลอการประเมินหอบรุนแรง"
   }
  ],
  "correct": 2,
  "clinicalNote": "หอบกะทันหันขณะพักและนอนราบไม่ได้อาจเกิดจากหัวใจล้มเหลวกำเริบหรือภาวะอันตรายอื่น ต้องให้ทีมฉุกเฉินประเมิน",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-01-04": {
  "id": "ple-01-04",
  "sourceId": "ple",
  "title": "เจ็บแน่นอกที่ร้านยา",
  "pages": "13–15",
  "topic": "หัวใจและหลอดเลือด",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 1 หัวใจและหลอดเลือด · ข้อ CAD 1–10",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Heart attack - NHS",
    "url": "https://www.nhs.uk/conditions/heart-attack/",
    "locator": "NHS Heart attack หัวข้อ Immediate action required และอาการเจ็บแน่นที่ร้าวไปแขน"
   }
  ],
  "key": "ple-01-04",
  "prompt": "ผู้มารับยามีอาการแน่นกลางอก เหงื่อออก และปวดร้าวไปแขน ควรทำอะไรทันที",
  "options": [
   {
    "text": "ทดลองยาลดกรดแล้วสังเกตอาการก่อนติดต่อทีมฉุกเฉิน",
    "rationale": "การตอบสนองต่อยาลดกรดไม่ช่วยตัดภาวะกล้ามเนื้อหัวใจขาดเลือด"
   },
   {
    "text": "ให้ผู้ป่วยขับรถไปตรวจตามลำพัง",
    "rationale": "ระหว่างเดินทางอาการอาจทรุด การใช้ระบบฉุกเฉินช่วยให้เริ่มประเมินและช่วยเหลือได้"
   },
   {
    "text": "รอให้ปวดต่อเนื่องครบหนึ่งชั่วโมงก่อนส่งตัว",
    "rationale": "อาการที่ชวนสงสัยไม่ควรตั้งเวลารอโดยพลการ"
   },
   {
    "text": "เรียกระบบการแพทย์ฉุกเฉินและแจ้งเวลาที่เริ่มมีอาการ",
    "rationale": "อาการเข้าได้กับกลุ่มอาการหลอดเลือดหัวใจเฉียบพลัน การส่งประเมินทันทีทำให้เข้าถึงคลื่นไฟฟ้าหัวใจและการรักษาที่จำเป็นเร็วขึ้น"
   }
  ],
  "correct": 3,
  "clinicalNote": "อาการเข้าได้กับกลุ่มอาการหลอดเลือดหัวใจเฉียบพลัน การส่งประเมินทันทีทำให้เข้าถึงคลื่นไฟฟ้าหัวใจและการรักษาที่จำเป็นเร็วขึ้น",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-01-05": {
  "id": "ple-01-05",
  "sourceId": "ple",
  "title": "ปวดกล้ามเนื้อหลังเริ่มสแตติน",
  "pages": "8–10",
  "topic": "หัวใจและหลอดเลือด",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 1 หัวใจและหลอดเลือด · ข้อ ไขมัน 6–9",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Recommendations | Cardiovascular disease: risk assessment and reduction, including lipid modification | Guidance | NICE",
    "url": "https://www.nice.org.uk/guidance/ng238/chapter/recommendations",
    "locator": "NG238 ข้อ 1.11.3–1.11.6 อาการปวด กดเจ็บ หรือกล้ามเนื้ออ่อนแรงระหว่างใช้สแตตินและการตรวจ CK"
   }
  ],
  "key": "ple-01-05",
  "prompt": "ผู้เพิ่งเริ่มสแตตินพบอาการปวดกล้ามเนื้อที่อธิบายไม่ได้ ไม่ทราบว่าเกี่ยวกับยาหรือไม่ ควรแจ้งข้อมูลใด",
  "options": [
   {
    "text": "ถือว่าเป็นการแพ้สแตตินทุกชนิดตลอดชีวิต",
    "rationale": "อาการปวดกล้ามเนื้อมีหลายสาเหตุ ยังสรุปการแพ้ยาทั้งกลุ่มไม่ได้"
   },
   {
    "text": "ประเมินจากจำนวนเม็ดที่ลืมกินโดยไม่ถามตำแหน่งหรือความรุนแรง",
    "rationale": "อาการอ่อนแรงหรือรุนแรงมีผลต่อความเร่งด่วนและการตรวจเพิ่มเติม"
   },
   {
    "text": "ดูเฉพาะผล LDL ล่าสุดเพื่อหาสาเหตุปวด",
    "rationale": "LDL บอกผลด้านการลดไขมัน แต่ไม่ชี้สาเหตุของอาการกล้ามเนื้อ"
   },
   {
    "text": "ระบุระยะเวลาตั้งแต่เริ่มหรือเพิ่มยา อาการกล้ามเนื้อ และยาร่วมเพื่อให้ทีมประเมิน",
    "rationale": "ความสัมพันธ์กับการเปลี่ยนยาและยาร่วมช่วยประเมินสาเหตุ ผู้มีอาการกล้ามเนื้อที่อธิบายไม่ได้ควรได้รับการประเมินและพิจารณา CK ตามแนวทาง"
   }
  ],
  "correct": 3,
  "clinicalNote": "ความสัมพันธ์กับการเปลี่ยนยาและยาร่วมช่วยประเมินสาเหตุ ผู้มีอาการกล้ามเนื้อที่อธิบายไม่ได้ควรได้รับการประเมินและพิจารณา CK ตามแนวทาง",
  "issues": [],
  "independentApproval": false
 },
 "ple-01-06": {
  "id": "ple-01-06",
  "sourceId": "ple",
  "title": "ทวนยาหลังหัตถการหลอดเลือดหัวใจ",
  "pages": "13–15",
  "topic": "หัวใจและหลอดเลือด",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 1 หัวใจและหลอดเลือด · ข้อ CAD 3–7",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG5 · Medicines optimisation",
    "url": "https://www.nice.org.uk/guidance/ng5/chapter/recommendations",
    "locator": "NG5 ข้อ 1.2 การสื่อสารเมื่อเปลี่ยนสถานพยาบาล และ 1.3 การตรวจสอบความสอดคล้องของรายการยา"
   }
  ],
  "key": "ple-01-06",
  "prompt": "หลังใส่ขดลวดหลอดเลือดหัวใจ ผู้ป่วยมาตามนัดโดยไม่มีอาการเฉียบพลัน ฉลากยาต้านเกล็ดเลือดกับใบสรุปจำหน่ายระบุรายการไม่ตรงกัน เภสัชกรควรทำอะไรก่อน",
  "options": [
   {
    "text": "ประสานตรวจรายการและระยะเวลาที่ทีมโรคหัวใจตั้งใจให้ ก่อนเปลี่ยนหรือหยุดยา",
    "rationale": "ยาต้านเกล็ดเลือดหลังใส่ขดลวดมีทั้งประโยชน์ต่อการป้องกันลิ่มเลือดและความเสี่ยงเลือดออก ต้องตรวจคำสั่งล่าสุดและระยะเวลาของผู้ป่วยรายนั้น"
   },
   {
    "text": "ให้กินทุกรายการจากเอกสารทั้งสองใบรวมกัน",
    "rationale": "การรวมรายการโดยไม่ตรวจอาจทำให้ยาซ้ำหรือเพิ่มความเสี่ยงเลือดออก"
   },
   {
    "text": "เลือกยาตามจำนวนเม็ดที่เหลือในซอง",
    "rationale": "จำนวนยาคงเหลือไม่ใช่หลักฐานยืนยันแผนต้านเกล็ดเลือดปัจจุบัน"
   },
   {
    "text": "หยุดยาที่ปรากฏเพียงในใบกลับบ้านทันที",
    "rationale": "รายการที่ต่างกันอาจสะท้อนการเริ่มยาใหม่ การหยุดเองอาจเพิ่มความเสี่ยงลิ่มเลือด"
   }
  ],
  "correct": 0,
  "clinicalNote": "ยาต้านเกล็ดเลือดหลังใส่ขดลวดมีทั้งประโยชน์ต่อการป้องกันลิ่มเลือดและความเสี่ยงเลือดออก ต้องตรวจคำสั่งล่าสุดและระยะเวลาของผู้ป่วยรายนั้น",
  "issues": [],
  "independentApproval": false
 },
 "ple-02-01": {
  "id": "ple-02-01",
  "sourceId": "ple",
  "title": "จามหลังสัมผัสเกสร",
  "pages": "24–27",
  "topic": "ระบบทางเดินหายใจ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 2 ระบบทางเดินหายใจ · ข้อ 1–12",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Allergic rhinitis - NHS",
    "url": "https://www.nhs.uk/conditions/allergic-rhinitis/",
    "locator": "NHS Allergic rhinitis หัวข้อ Symptoms, Causes และ How to avoid allergens โดยเฉพาะการสัมผัสเกสร"
   }
  ],
  "key": "ple-02-01",
  "prompt": "ผู้เรียนพบผู้มีน้ำมูกใสและคันจมูกซ้ำเมื่ออยู่ในสวน ควรเก็บข้อมูลอะไรเพื่อวางแผนป้องกัน",
  "options": [
   {
    "text": "ใช้สีของน้ำมูกครั้งเดียวเป็นหลักในการตัดสินสาเหตุ",
    "rationale": "สีของน้ำมูกอย่างเดียวไม่ยืนยันตัวกระตุ้นของอาการเป็นซ้ำ"
   },
   {
    "text": "ขอให้ซื้อยาปฏิชีวนะไว้ใช้ทุกครั้งที่จาม",
    "rationale": "จามและคันจมูกหลังสัมผัสเกสรไม่ใช่ข้อบ่งใช้ยาปฏิชีวนะ"
   },
   {
    "text": "แนะนำหลีกเลี่ยงอาหารหลายกลุ่มก่อนหาประวัติสัมผัส",
    "rationale": "อาการเกิดสัมพันธ์กับการอยู่ในสวน ประวัติสัมผัสทางอากาศจึงตรงประเด็นกว่า"
   },
   {
    "text": "บันทึกช่วงเวลาสัมผัสสิ่งกระตุ้นและผลกระทบต่อกิจวัตรแล้วหารือวิธีลดการสัมผัส",
    "rationale": "ความสัมพันธ์ระหว่างการสัมผัสกับช่วงที่มีอาการช่วยวางแผนหลีกเลี่ยงและประเมินว่ารบกวนการนอนหรือการทำงานเพียงใด"
   }
  ],
  "correct": 3,
  "clinicalNote": "ความสัมพันธ์ระหว่างการสัมผัสกับช่วงที่มีอาการช่วยวางแผนหลีกเลี่ยงและประเมินว่ารบกวนการนอนหรือการทำงานเพียงใด",
  "issues": [],
  "independentApproval": false
 },
 "ple-02-02": {
  "id": "ple-02-02",
  "sourceId": "ple",
  "title": "ทบทวนผลกระทบของ COPD",
  "pages": "27–31",
  "topic": "ระบบทางเดินหายใจ",
  "skill": "สอนใช้ยาและอุปกรณ์",
  "sourceUnit": "บท 2 ระบบทางเดินหายใจ · ข้อ 13–23",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Chronic obstructive pulmonary disease in over 16s: diagnosis and management",
    "url": "https://www.nice.org.uk/guidance/ng115/resources/chronic-obstructive-pulmonary-disease-in-over-16s-diagnosis-and-management-pdf-66141600098245#page=28",
    "locator": "NG115 หมวด 1.2 Smoking cessation และ Delivering inhaled therapy ข้อ 1.2.20 เป็นต้นไป"
   }
  ],
  "key": "ple-02-02",
  "prompt": "ผู้มี COPD มาติดตามตามนัด มีอาการเหนื่อยเวลาออกแรงเพิ่มขึ้นทีละน้อย ใช้เครื่องสูดหลายชนิดและยังสูบบุหรี่ ขณะนี้ไม่หอบขณะพัก เภสัชกรควรเริ่มทบทวนอย่างไร",
  "options": [
   {
    "text": "เปลี่ยนยาทุกเครื่องตามจำนวนครั้งที่เหนื่อยเพียงอย่างเดียว",
    "rationale": "อาการอาจสัมพันธ์กับเทคนิค การสูบบุหรี่ หรือโรคร่วม จึงยังเลือกเปลี่ยนยาไม่ได้"
   },
   {
    "text": "สอบถามว่าจำสีเครื่องได้หรือไม่แทนการดูการสูด",
    "rationale": "สีเครื่องไม่แสดงความสามารถในการเตรียมยาและสูดอย่างถูกวิธี"
   },
   {
    "text": "ขอให้สาธิตการใช้เครื่องสูดแต่ละชนิด พร้อมประเมินอาการและการสูบบุหรี่",
    "rationale": "การสาธิตจริงช่วยค้นหาเทคนิคที่ทำให้ยาเข้าสู่ปอดไม่เพียงพอ ควรประเมินอาการและการสัมผัสควันร่วมเพื่อวางแผนติดตาม"
   },
   {
    "text": "ตรวจเพียงจำนวนยาที่รับครั้งล่าสุด",
    "rationale": "การรับยาสม่ำเสมอไม่ยืนยันว่าผู้ป่วยใช้เครื่องสูดได้ถูกต้อง"
   }
  ],
  "correct": 2,
  "clinicalNote": "การสาธิตจริงช่วยค้นหาเทคนิคที่ทำให้ยาเข้าสู่ปอดไม่เพียงพอ ควรประเมินอาการและการสัมผัสควันร่วมเพื่อวางแผนติดตาม",
  "issues": [],
  "independentApproval": false
 },
 "ple-02-03": {
  "id": "ple-02-03",
  "sourceId": "ple",
  "title": "เครื่องสูดใหม่ใน COPD",
  "pages": "31–32",
  "topic": "ระบบทางเดินหายใจ",
  "skill": "สอนใช้ยาและอุปกรณ์",
  "sourceUnit": "บท 2 ระบบทางเดินหายใจ · ข้อ 24–28",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Chronic obstructive pulmonary disease in over 16s: diagnosis and management",
    "url": "https://www.nice.org.uk/guidance/ng115/resources/chronic-obstructive-pulmonary-disease-in-over-16s-diagnosis-and-management-pdf-66141600098245#page=28",
    "locator": "NG115 หมวด Delivering inhaled therapy ข้อแนะนำให้สอนและให้ผู้ป่วยแสดงวิธีใช้ได้ก่อนสั่งเครื่องสูด"
   }
  ],
  "key": "ple-02-03",
  "prompt": "ผู้ที่เลิกบุหรี่แล้วเพิ่งได้รับเครื่องสูดคนละแบบกับเครื่องเดิม ควรตรวจความเข้าใจอย่างไร",
  "options": [
   {
    "text": "ให้สาธิตกับอุปกรณ์ชนิดใหม่และแก้ไขขั้นตอนที่ยังใช้ผิด",
    "rationale": "อุปกรณ์ต่างชนิดอาจใช้แรงสูดและวิธีเตรียมต่างกัน การดูผู้ป่วยสาธิตช่วยระบุจุดที่ต้องสอนซ้ำ"
   },
   {
    "text": "สาธิตให้ดูโดยไม่ให้ผู้ใช้ลองเอง",
    "rationale": "ผู้สอนไม่ทราบว่าผู้ใช้ทำขั้นตอนสำคัญได้จริงหรือไม่"
   },
   {
    "text": "แนะนำให้ใช้ขั้นตอนเดียวกับเครื่องเดิมทุกประการ",
    "rationale": "วิธีเตรียมและการสูดยาอาจเปลี่ยนไปตามอุปกรณ์"
   },
   {
    "text": "ถามว่าเข้าใจหรือไม่แล้วถือว่าใช้เครื่องได้",
    "rationale": "การตอบว่าเข้าใจไม่แสดงว่าทำตามขั้นตอนของเครื่องใหม่ได้"
   }
  ],
  "correct": 0,
  "clinicalNote": "อุปกรณ์ต่างชนิดอาจใช้แรงสูดและวิธีเตรียมต่างกัน การดูผู้ป่วยสาธิตช่วยระบุจุดที่ต้องสอนซ้ำ",
  "issues": [],
  "independentApproval": false
 },
 "ple-02-04": {
  "id": "ple-02-04",
  "sourceId": "ple",
  "title": "หืดมีอาการกลางคืน",
  "pages": "33–36",
  "topic": "ระบบทางเดินหายใจ",
  "skill": "สอนใช้ยาและอุปกรณ์",
  "sourceUnit": "บท 2 ระบบทางเดินหายใจ · ข้อ 29–42",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Recommendations | Asthma: diagnosis, monitoring and chronic asthma management (BTS, NICE, SIGN) | Guidance | NICE",
    "url": "https://www.nice.org.uk/guidance/ng245/chapter/Recommendations",
    "locator": "NG245 ข้อ 1.6.1 ปัจจัยที่ต้องประเมินก่อนปรับยาหืด และหมวด Self-management รวมแผนเมื่อกำเริบ"
   }
  ],
  "key": "ple-02-04",
  "prompt": "ผู้ใช้ยาควบคุมหืดยังตื่นเพราะไอและต้องใช้ยาบรรเทาบ่อยขึ้น ขณะประเมินพูดได้และหายใจปกติ ควรทวนอะไร",
  "options": [
   {
    "text": "ประเมินการควบคุม ความสม่ำเสมอ เทคนิคสูด และแผนรับมือเมื่ออาการกำเริบ",
    "rationale": "การตื่นกลางคืนและใช้ยาบรรเทาถี่ขึ้นบ่งว่าควบคุมหืดไม่ดี แม้ขณะตรวจไม่มีอาการ ต้องทบทวนการใช้ยาและแผนรับมือพร้อมจัดการติดตาม"
   },
   {
    "text": "สรุปว่าควบคุมโรคได้เพราะขณะตรวจพูดได้เต็มประโยค",
    "rationale": "การประเมินการควบคุมต้องรวมอาการนอกเวลาตรวจและการตื่นกลางคืน"
   },
   {
    "text": "ให้ใช้ยาบรรเทาแทนยาควบคุมทั้งหมดจนถึงนัด",
    "rationale": "การเปลี่ยนบทบาทของยาเองอาจทำให้ขาดการรักษาที่มี corticosteroid ชนิดสูด"
   },
   {
    "text": "เพิ่มยาควบคุมทันทีโดยไม่ทบทวนเทคนิค",
    "rationale": "เทคนิคหรือการใช้ยาไม่สม่ำเสมออาจเป็นสาเหตุที่แก้ได้"
   }
  ],
  "correct": 0,
  "clinicalNote": "การตื่นกลางคืนและใช้ยาบรรเทาถี่ขึ้นบ่งว่าควบคุมหืดไม่ดี แม้ขณะตรวจไม่มีอาการ ต้องทบทวนการใช้ยาและแผนรับมือพร้อมจัดการติดตาม",
  "issues": [],
  "independentApproval": false
 },
 "ple-02-05": {
  "id": "ple-02-05",
  "sourceId": "ple",
  "title": "ยาภูมิแพ้หลายผลิตภัณฑ์",
  "pages": "24–27",
  "topic": "ระบบทางเดินหายใจ",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 2 ระบบทางเดินหายใจ · ข้อ 7–16",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Decongestants",
    "url": "https://www.nhs.uk/medicines/decongestants/",
    "locator": "NHS Decongestants หัวข้อ All-in-one remedies และ Who can take decongestants"
   }
  ],
  "key": "ple-02-05",
  "prompt": "ผู้เรียนพบว่ากล่องยาบรรเทาคัดจมูกสองยี่ห้อมีชื่อการค้าต่างกัน ก่อนให้ใช้คู่กันควรตรวจอะไร",
  "options": [
   {
    "text": "เทียบเฉพาะยี่ห้อ ถ้าคนละชื่อใช้คู่กันได้",
    "rationale": "ต่างยี่ห้ออาจมีตัวยาเดียวกันและทำให้ได้รับยาเกิน"
   },
   {
    "text": "ดูเฉพาะข้อความว่าไม่ทำให้ง่วง",
    "rationale": "ข้อความนี้ไม่ระบุตัวยาทั้งหมดหรือความเสี่ยงจากยาบรรเทาคัดจมูก"
   },
   {
    "text": "ตรวจชื่อสามัญ ความแรงและข้อควรระวังของส่วนประกอบทุกตัว",
    "rationale": "ยาสูตรผสมอาจมีตัวยาบรรเทาคัดจมูก ยาแก้แพ้ หรือยาแก้ปวดซ้ำกัน ชื่อการค้าอย่างเดียวจึงไม่พอสำหรับการรวมขนาดยา"
   },
   {
    "text": "เลือกใช้ทั้งคู่แต่เว้นกันหนึ่งชั่วโมง",
    "rationale": "การเว้นช่วงสั้นไม่ได้แก้ปัญหาขนาดรวมต่อวันหรือข้อห้ามใช้"
   }
  ],
  "correct": 2,
  "clinicalNote": "ยาสูตรผสมอาจมีตัวยาบรรเทาคัดจมูก ยาแก้แพ้ หรือยาแก้ปวดซ้ำกัน ชื่อการค้าอย่างเดียวจึงไม่พอสำหรับการรวมขนาดยา",
  "issues": [],
  "independentApproval": false
 },
 "ple-02-06": {
  "id": "ple-02-06",
  "sourceId": "ple",
  "title": "ความแตกต่างของยาควบคุมและยาบรรเทา",
  "pages": "31–36",
  "topic": "ระบบทางเดินหายใจ",
  "skill": "สอนใช้ยาและอุปกรณ์",
  "sourceUnit": "บท 2 ระบบทางเดินหายใจ · ข้อ 32–42",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Recommendations | Asthma: diagnosis, monitoring and chronic asthma management (BTS, NICE, SIGN) | Guidance | NICE",
    "url": "https://www.nice.org.uk/guidance/ng245/chapter/Recommendations",
    "locator": "NG245 หมวด Inhalers และ Pharmacological management in people aged 12 and over รวมคำอธิบายการใช้ยาแบบ MART"
   }
  ],
  "key": "ple-02-06",
  "prompt": "ผู้เรียนมีเครื่องสูดสองชนิดแต่กำหนดหน้าที่ตามสีตัวเครื่องเพียงอย่างเดียว ควรระบุจากอะไร",
  "options": [
   {
    "text": "ถือว่าเครื่องสีเดียวกันเป็นยาชนิดเดียวกันเสมอ",
    "rationale": "สีไม่ใช่มาตรฐานยืนยันตัวยาหรือหน้าที่ของเครื่องทุกยี่ห้อ"
   },
   {
    "text": "ใช้ยาสูดที่มีสเตียรอยด์ผสมยาขยายหลอดลมทุกสูตรเป็นยาบรรเทา",
    "rationale": "ยาผสมทุกชนิดไม่ได้มีข้อบ่งใช้หรือหลักฐานให้บรรเทาอาการทันที"
   },
   {
    "text": "ตรวจชื่อยา อุปกรณ์ และแผนใช้เฉพาะบุคคลแล้วให้ผู้ใช้สาธิต",
    "rationale": "แผน MART บางแผนใช้เครื่องที่มียาสูตรเหมาะสมทั้งประจำและเมื่อมีอาการ ต้องตรวจตัวยา คำสั่ง และขนาดสูงสุดตามแผนของคนไข้"
   },
   {
    "text": "แยกเครื่องใช้ประจำกับเครื่องเมื่อมีอาการจากขนาดกล่อง",
    "rationale": "ขนาดบรรจุไม่บอกบทบาทที่กำหนดไว้ในแผนรักษา"
   }
  ],
  "correct": 2,
  "clinicalNote": "แผน MART บางแผนใช้เครื่องที่มียาสูตรเหมาะสมทั้งประจำและเมื่อมีอาการ ต้องตรวจตัวยา คำสั่ง และขนาดสูงสุดตามแผนของคนไข้",
  "issues": [],
  "independentApproval": false
 },
 "ple-03-01": {
  "id": "ple-03-01",
  "sourceId": "ple",
  "title": "เลือดติดกระดาษชำระ",
  "pages": "47–48",
  "topic": "ระบบทางเดินอาหาร",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 3 ระบบทางเดินอาหาร · ข้อ 1–4",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Bleeding from the bottom (rectal bleeding) - NHS",
    "url": "https://www.nhs.uk/symptoms/bleeding-from-the-bottom-rectal-bleeding/",
    "locator": "NHS Rectal bleeding หัวข้อ When to seek help กรณีมีเลือดออกและน้ำหนักลดโดยไม่ตั้งใจ"
   }
  ],
  "key": "ple-03-01",
  "prompt": "ผู้ใหญ่คิดว่ามีริดสีดวง แต่ถ่ายมีเลือดเป็นซ้ำและน้ำหนักลด ควรทำอย่างไร",
  "options": [
   {
    "text": "ใช้สีแดงสดของเลือดยืนยันริดสีดวง",
    "rationale": "สีช่วยบรรยายอาการแต่ไม่ยืนยันตำแหน่งหรือสาเหตุแน่นอน"
   },
   {
    "text": "ส่งประเมินสาเหตุเลือดออกและอาการร่วมโดยไม่สรุปเองว่าเกิดจากริดสีดวง",
    "rationale": "เลือดออกซ้ำร่วมกับน้ำหนักลดเป็นเหตุให้เร่งประเมินโรคลำไส้รวมถึงมะเร็ง แพทย์เลือกการตรวจตามอายุ อาการ และเส้นทางส่งต่อ"
   },
   {
    "text": "แนะนำยาทาริดสีดวงอย่างเดียวแล้วรอจนเลือดออกมากขึ้น",
    "rationale": "เลือดเพียงเล็กน้อยอาจพบในโรคลำไส้สำคัญ น้ำหนักลดทำให้ควรตรวจหาสาเหตุ"
   },
   {
    "text": "งดยาที่ผู้ป่วยใช้ประจำทั้งหมดก่อนส่งตรวจ",
    "rationale": "รายการยาช่วยประเมินความเสี่ยงเลือดออก การงดยาทั้งหมดเองอาจเกิดอันตราย"
   }
  ],
  "correct": 1,
  "clinicalNote": "เลือดออกซ้ำร่วมกับน้ำหนักลดเป็นเหตุให้เร่งประเมินโรคลำไส้รวมถึงมะเร็ง แพทย์เลือกการตรวจตามอายุ อาการ และเส้นทางส่งต่อ",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-03-02": {
  "id": "ple-03-02",
  "sourceId": "ple",
  "title": "ท้องเสียขณะตั้งครรภ์",
  "pages": "48–49",
  "topic": "ระบบทางเดินอาหาร",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 3 ระบบทางเดินอาหาร · ข้อ 5–8",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS Healthier Together · Diarrhoea and vomiting in pregnancy",
    "url": "https://www.hwehealthiertogether.nhs.uk/pregnant-women/worried-you-are-unwell-during-pregnancy/diarrhoea-and-vomiting",
    "locator": "Healthier Together NHS หัวข้อ Diarrhoea and vomiting in pregnancy เกณฑ์ดื่มน้ำไม่ได้และปัสสาวะลดลง"
   }
  ],
  "key": "ple-03-02",
  "prompt": "ผู้ตั้งครรภ์อาเจียนจนเก็บน้ำไม่ได้และถ่ายเหลวหลายครั้ง ควรให้ความสำคัญกับสิ่งใด",
  "options": [
   {
    "text": "งดน้ำทุกชนิดจนกว่าอาเจียนจะหยุด",
    "rationale": "การงดน้ำเพิ่มความเสี่ยงขาดน้ำ"
   },
   {
    "text": "สรุปว่าเป็นแพ้ท้องปกติเพราะกำลังตั้งครรภ์",
    "rationale": "อาการถ่ายเหลวและดื่มไม่ได้ต้องประเมินสาเหตุและความรุนแรง"
   },
   {
    "text": "ส่งประเมินภาวะขาดน้ำอย่างเร่งด่วนและแจ้งการตั้งครรภ์",
    "rationale": "อาเจียนจนเก็บของเหลวไม่ได้ร่วมกับสูญเสียน้ำทางอุจจาระเสี่ยงขาดน้ำ ต้องประเมินอาการของผู้ตั้งครรภ์และเลือกการดูแลที่เหมาะสม"
   },
   {
    "text": "ซื้อยาแก้ท้องเสียก่อนแล้วรอดูหลายวัน",
    "rationale": "ยาบรรเทาอาการไม่แก้การสูญเสียน้ำเมื่อรับประทานทดแทนไม่ได้"
   }
  ],
  "correct": 2,
  "clinicalNote": "อาเจียนจนเก็บของเหลวไม่ได้ร่วมกับสูญเสียน้ำทางอุจจาระเสี่ยงขาดน้ำ ต้องประเมินอาการของผู้ตั้งครรภ์และเลือกการดูแลที่เหมาะสม",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-03-03": {
  "id": "ple-03-03",
  "sourceId": "ple",
  "title": "อาการลิ้นปี่ระหว่างใช้ยาแก้ปวด",
  "pages": "49–51",
  "topic": "ระบบทางเดินอาหาร",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 3 ระบบทางเดินอาหาร · ข้อ 9–14",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Vomiting blood - NHS",
    "url": "https://www.nhs.uk/symptoms/vomiting-blood/",
    "locator": "NHS Vomiting blood หัวข้อ Immediate action required เมื่ออาเจียนเป็นเลือดร่วมกับหน้ามืด และสาเหตุจากยาที่เกี่ยวข้อง"
   }
  ],
  "key": "ple-03-03",
  "prompt": "ผู้ที่กิน NSAID ทุกวันมีอาเจียนเป็นเลือดสดและรู้สึกหน้ามืดในร้านยา ควรทำอะไรเป็นอันดับแรก",
  "options": [
   {
    "text": "กินยาลดกรดแล้วลองรับประทานอาหาร",
    "rationale": "การบรรเทาแสบร้อนไม่ได้หยุดเลือดออกหรือบอกความรุนแรง"
   },
   {
    "text": "นัดตรวจหาเชื้อในกระเพาะสัปดาห์หน้า",
    "rationale": "การตรวจเชื้ออาจมีบทบาทภายหลังแต่ไม่ทดแทนการประเมินฉุกเฉิน"
   },
   {
    "text": "เรียกทีมแพทย์ฉุกเฉินเพื่อประเมินเลือดออก และแจ้งชื่อยาที่ผู้ป่วยใช้",
    "rationale": "อาเจียนเป็นเลือดร่วมกับหน้ามืดอาจหมายถึงเลือดออกทางเดินอาหารและระบบไหลเวียนเริ่มไม่คงที่ ต้องเรียกทีมฉุกเฉิน แจ้ง NSAID และยาที่เพิ่มความเสี่ยงเลือดออก"
   },
   {
    "text": "เปลี่ยนยาต้านอักเสบเป็นอีกชนิดทันที",
    "rationale": "ต้องประเมินเลือดออกเร่งด่วนก่อนตัดสินใจเรื่องยาแก้ปวด"
   }
  ],
  "correct": 2,
  "clinicalNote": "อาเจียนเป็นเลือดร่วมกับหน้ามืดอาจหมายถึงเลือดออกทางเดินอาหารและระบบไหลเวียนเริ่มไม่คงที่ ต้องเรียกทีมฉุกเฉิน แจ้ง NSAID และยาที่เพิ่มความเสี่ยงเลือดออก",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-03-04": {
  "id": "ple-03-04",
  "sourceId": "ple",
  "title": "ประเมินการขาดน้ำในเด็ก",
  "pages": "51–52",
  "topic": "ระบบทางเดินอาหาร",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 3 ระบบทางเดินอาหาร · ข้อ 15–18",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG84 · Diarrhoea and vomiting caused by gastroenteritis in under 5s",
    "url": "https://www.nice.org.uk/guidance/cg84/chapter/Recommendations",
    "locator": "NICE CG84 หมวด 1.2 Assessing dehydration and shock ตาราง 1 ความรู้สึกตัวและปริมาณปัสสาวะ"
   }
  ],
  "key": "ple-03-04",
  "prompt": "เด็กเล็กถ่ายเป็นน้ำและอาเจียน ผู้ดูแลแจ้งว่าปัสสาวะน้อยลง คำถามใดมีประโยชน์",
  "options": [
   {
    "text": "ถามยี่ห้อผ้าอ้อมเป็นข้อมูลหลัก",
    "rationale": "จำนวนผ้าอ้อมเปียกที่ลดลงมีความหมายมากกว่ายี่ห้อ"
   },
   {
    "text": "ถามเฉพาะกลิ่นของอุจจาระ",
    "rationale": "กลิ่นไม่บอกสถานะการไหลเวียนหรือระดับการขาดน้ำ"
   },
   {
    "text": "ถามปริมาณน้ำที่ดื่มได้ ความรู้สึกตัว และปัสสาวะครั้งสุดท้ายเพื่อประเมินความเร่งด่วน",
    "rationale": "ปัสสาวะน้อยลงเป็นเบาะแสของการขาดน้ำในเด็กเล็ก ต้องประเมินโดยเร็วว่าดื่มได้หรือไม่ มีซึม หายใจผิดปกติ หรือการไหลเวียนไม่ดีร่วมด้วยหรือไม่"
   },
   {
    "text": "ให้ผู้ดูแลนับมื้ออาหารแข็งย้อนหลังอย่างเดียว",
    "rationale": "เด็กอาจกินอาหารลดลงแต่ข้อมูลการรับของเหลวและน้ำที่เสียมีผลต่อความเร่งด่วนมากกว่า"
   }
  ],
  "correct": 2,
  "clinicalNote": "ปัสสาวะน้อยลงเป็นเบาะแสของการขาดน้ำในเด็กเล็ก ต้องประเมินโดยเร็วว่าดื่มได้หรือไม่ มีซึม หายใจผิดปกติ หรือการไหลเวียนไม่ดีร่วมด้วยหรือไม่",
  "issues": [],
  "independentApproval": false
 },
 "ple-03-05": {
  "id": "ple-03-05",
  "sourceId": "ple",
  "title": "ประวัติแพ้ยากับการรักษาแผล",
  "pages": "52–54",
  "topic": "ระบบทางเดินอาหาร",
  "skill": "ประเมินและบันทึกประวัติแพ้ยา",
  "sourceUnit": "บท 3 ระบบทางเดินอาหาร · ข้อ 19–22",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Recommendations | Drug allergy: diagnosis and management | Guidance | NICE",
    "url": "https://www.nice.org.uk/guidance/cg183/chapter/Recommendations",
    "locator": "NICE CG183 ข้อ 1.2.3 Documenting new suspected drug allergic reactions รวมชื่อยา ระยะเวลา จำนวนครั้งที่รับยา และลักษณะอาการ"
   }
  ],
  "key": "ple-03-05",
  "prompt": "ผู้มีแผลกระเพาะได้รับแผนรักษาเชื้อ แต่ระบบแจ้งแพ้ยากลุ่มเพนิซิลลินโดยไม่มีรายละเอียด ควรทวนอะไร",
  "options": [
   {
    "text": "บันทึกว่าแพ้ยาปฏิชีวนะทุกกลุ่ม",
    "rationale": "คำระบุที่กว้างเกินไปอาจทำให้เลี่ยงยาที่เหมาะสมโดยไม่จำเป็น"
   },
   {
    "text": "ลบประวัติแพ้เพราะผู้ป่วยจำชื่อยาไม่ได้",
    "rationale": "การไม่มีรายละเอียดไม่ยืนยันว่าปลอดภัย ต้องตามหลักฐานเดิมและบันทึกสิ่งที่ยังไม่ทราบ"
   },
   {
    "text": "เลือกยา penicillin แล้วให้ลองกินเองที่บ้านเพื่อยืนยัน",
    "rationale": "การทดสอบด้วยยาต้องพิจารณาความเสี่ยงและสถานที่ที่เหมาะสมโดยผู้เชี่ยวชาญ"
   },
   {
    "text": "สอบถามชื่อยา เวลาจนเกิดอาการ ลักษณะอาการและความรุนแรง แล้วแจ้งผู้วางแผนรักษา",
    "rationale": "รายละเอียดที่บันทึกได้ช่วยแยกอาการไม่พึงประสงค์ทั่วไปจากการแพ้ที่เป็นอันตราย และทำให้ทีมเลือกสูตรกำจัด H. pylori ได้อย่างเหมาะสม"
   }
  ],
  "correct": 3,
  "clinicalNote": "รายละเอียดที่บันทึกได้ช่วยแยกอาการไม่พึงประสงค์ทั่วไปจากการแพ้ที่เป็นอันตราย และทำให้ทีมเลือกสูตรกำจัด H. pylori ได้อย่างเหมาะสม",
  "issues": [],
  "independentApproval": false
 },
 "ple-03-06": {
  "id": "ple-03-06",
  "sourceId": "ple",
  "title": "ถ่ายเป็นน้ำหลังรับประทานอาหาร",
  "pages": "54",
  "topic": "ระบบทางเดินอาหาร",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 3 ระบบทางเดินอาหาร · ข้อ 23",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Diarrhoea and vomiting - NHS",
    "url": "https://www.nhs.uk/symptoms/diarrhoea-and-vomiting/",
    "locator": "NHS Diarrhoea and vomiting หัวข้อ How to treat diarrhoea and vomiting yourself และ A pharmacist can help รวม oral rehydration sachets"
   }
  ],
  "key": "ple-03-06",
  "prompt": "ผู้ใหญ่ถ่ายเป็นน้ำมาไม่นาน ไม่มีไข้ ไม่มีเลือดปน รู้สึกตัวดีและจิบน้ำได้ ควรประเมินและดูแลเบื้องต้นอย่างไร",
  "options": [
   {
    "text": "เริ่มยาปฏิชีวนะทันทีจากการกินอาหารนอกบ้าน",
    "rationale": "อาการถ่ายเหลวเฉียบพลันจำนวนมากหายเอง ประวัติอาหารอย่างเดียวไม่ชี้ข้อบ่งใช้ยาปฏิชีวนะ"
   },
   {
    "text": "ใช้เฉพาะจำนวนครั้งที่ถ่ายตัดสินว่ารักษาที่บ้านได้",
    "rationale": "ต้องดูการดื่ม ปัสสาวะ อาการร่วมและปัจจัยเสี่ยงด้วย"
   },
   {
    "text": "ให้จำกัดน้ำเพื่อให้อุจจาระเป็นก้อนเร็วขึ้น",
    "rationale": "การจำกัดน้ำเพิ่มความเสี่ยงต่อภาวะขาดน้ำ"
   },
   {
    "text": "ประเมินการขาดน้ำ แนะนำดื่มทดแทนหรือใช้สารละลายเกลือแร่ และบอกอาการที่ต้องมารับการตรวจ",
    "rationale": "ผู้ที่ยังจิบได้ควรทดแทนของเหลวและใช้สารละลายเกลือแร่ชนิดรับประทานตามความเหมาะสม หากดื่มไม่ได้ ปัสสาวะน้อย หรือถ่ายเป็นเลือดต้องประเมินเพิ่มเติม"
   }
  ],
  "correct": 3,
  "clinicalNote": "ผู้ที่ยังจิบได้ควรทดแทนของเหลวและใช้สารละลายเกลือแร่ชนิดรับประทานตามความเหมาะสม หากดื่มไม่ได้ ปัสสาวะน้อย หรือถ่ายเป็นเลือดต้องประเมินเพิ่มเติม",
  "issues": [],
  "independentApproval": false
 },
 "ple-03-07": {
  "id": "ple-03-07",
  "sourceId": "ple",
  "title": "ประเมินอาการกรดไหลย้อน",
  "pages": "54–56",
  "topic": "ระบบทางเดินอาหาร",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 3 ระบบทางเดินอาหาร · ข้อ 24–27",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Gastro-oesophageal reflux disease and dyspepsia in adults: investigation and management",
    "url": "https://www.nice.org.uk/guidance/cg184/resources/gastrooesophageal-reflux-disease-and-dyspepsia-in-adults-investigation-and-management-pdf-35109812699845#page=17",
    "locator": "NICE CG184 หมวด 1.3 Referral guidance และ 1.4 Interventions for uninvestigated dyspepsia การทบทวนยาร่วมและสาเหตุอื่น"
   }
  ],
  "key": "ple-03-07",
  "prompt": "ผู้มีอาการแสบร้อนกลางอกหลังอาหารต่อเนื่อง แม้รับยาลดกรดจากหลายร้าน ควรทบทวนอย่างไร",
  "options": [
   {
    "text": "เพิ่มยาลดกรดทุกตัวพร้อมกันเมื่อมีอาการ",
    "rationale": "การใช้ซ้ำไม่แก้สาเหตุและทำให้ประเมินผลรายตัวได้ยาก"
   },
   {
    "text": "ยืนยันกรดไหลย้อนจากอาการเพียงข้อเดียว",
    "rationale": "อาการคล้ายกันอาจมีสาเหตุจากยา โรคทางเดินอาหาร หรือโรคอื่น"
   },
   {
    "text": "ให้ซื้อยาเดิมต่อไปโดยไม่ถามการกลืนและน้ำหนัก",
    "rationale": "อาการเตือนมีผลต่อการส่งต่อและไม่ควรถูกกลบด้วยยาบรรเทาอาการ"
   },
   {
    "text": "ตรวจรายการยาที่ใช้จริง ความถี่อาการ และสัญญาณอันตรายก่อนเสนอแผนต่อ",
    "rationale": "อาการซ้ำแม้ใช้ยาจากหลายแหล่งควรทบทวนการใช้ยาจริงและถามอาการเตือน เช่น กลืนลำบาก น้ำหนักลด หรือเลือดออก เพื่อเลือกการตรวจต่อ"
   }
  ],
  "correct": 3,
  "clinicalNote": "อาการซ้ำแม้ใช้ยาจากหลายแหล่งควรทบทวนการใช้ยาจริงและถามอาการเตือน เช่น กลืนลำบาก น้ำหนักลด หรือเลือดออก เพื่อเลือกการตรวจต่อ",
  "issues": [],
  "independentApproval": false
 },
 "ple-03-08": {
  "id": "ple-03-08",
  "sourceId": "ple",
  "title": "แน่นท้องกับยาหลายชนิด",
  "pages": "54–56",
  "topic": "ระบบทางเดินอาหาร",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 3 ระบบทางเดินอาหาร · ข้อ 28–29",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Antacids",
    "url": "https://www.nhs.uk/medicines/antacids/",
    "locator": "NHS Antacids หัวข้อ Common types และ Taking antacids with other medicines ความเสี่ยงรบกวนการดูดซึม"
   }
  ],
  "key": "ple-03-08",
  "prompt": "ผู้มีอาการอาหารไม่ย่อยซื้อยาลดกรดหลายยี่ห้อและสนใจเพิ่มยาอีกตัว ควรทำอะไร",
  "options": [
   {
    "text": "ใช้ทุกยี่ห้อพร้อมยาประจำเพื่อให้จำง่าย",
    "rationale": "ยาลดกรดรบกวนการดูดซึมยาบางชนิด"
   },
   {
    "text": "เลือกตามรสชาติ ถ้ารสต่างกันตัวยาต้องต่างกัน",
    "rationale": "รสชาติไม่ใช่ตัวระบุส่วนประกอบหรือปริมาณ"
   },
   {
    "text": "ตรวจส่วนประกอบและยาที่ใช้อยู่ พร้อมประเมินอาการก่อนเพิ่มยา",
    "rationale": "ส่วนประกอบของยาลดกรดอาจซ้ำหรือกระทบการดูดซึมยาประจำ ต้องทวนชื่อและกำหนดระยะห่างตามยาจริง"
   },
   {
    "text": "เพิ่มขนาดทุกตัวเมื่ออิ่มแน่นมากขึ้น",
    "rationale": "อาการที่เป็นซ้ำต้องประเมินสาเหตุก่อนเพิ่มยาหลายชนิด"
   }
  ],
  "correct": 2,
  "clinicalNote": "ส่วนประกอบของยาลดกรดอาจซ้ำหรือกระทบการดูดซึมยาประจำ ต้องทวนชื่อและกำหนดระยะห่างตามยาจริง",
  "issues": [],
  "independentApproval": false
 },
 "ple-03-09": {
  "id": "ple-03-09",
  "sourceId": "ple",
  "title": "ท้องผูกระหว่างตั้งครรภ์",
  "pages": "56–57",
  "topic": "ระบบทางเดินอาหาร",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 3 ระบบทางเดินอาหาร · ข้อ 30–32",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Common health problems in pregnancy",
    "url": "https://www.nhs.uk/pregnancy/common-symptoms/common-health-problems/",
    "locator": "NHS Common health problems in pregnancy หัวข้อ Constipation in pregnancy ใยอาหาร น้ำ กิจกรรม และธาตุเหล็ก"
   }
  ],
  "key": "ple-03-09",
  "prompt": "ผู้ตั้งครรภ์เริ่มถ่ายยากหลังได้ยาเสริม ขอคำแนะนำก่อนซื้อยาระบาย ควรเก็บข้อมูลอะไร",
  "options": [
   {
    "text": "ถามชนิดยาเสริม การดื่มน้ำ ใยอาหาร และอาการร่วมเพื่อเลือกแนวทางที่เหมาะกับครรภ์",
    "rationale": "ธาตุเหล็กอาจทำให้ท้องผูก ควรถามสัญญาณเตือนและหารือปรับวิธีดูแลหรือรูปแบบยาเสริมกับทีมฝากครรภ์"
   },
   {
    "text": "เลือกยาระบายออกฤทธิ์แรงที่สุดตั้งแต่เริ่ม",
    "rationale": "การประเมินสาเหตุ อาหาร น้ำ และความปลอดภัยในครรภ์ช่วยเลือกแนวทางที่เหมาะกว่า"
   },
   {
    "text": "ลดการดื่มน้ำเพื่อให้อาการแน่นท้องลดลง",
    "rationale": "การดื่มไม่พออาจทำให้อุจจาระแข็งขึ้น"
   },
   {
    "text": "หยุดธาตุเหล็กที่สั่งไว้ตลอดครรภ์ทันที",
    "rationale": "ต้องดูข้อบ่งใช้และหารือทีมรักษาก่อนเปลี่ยนยาเสริม"
   }
  ],
  "correct": 0,
  "clinicalNote": "ธาตุเหล็กอาจทำให้ท้องผูก ควรถามสัญญาณเตือนและหารือปรับวิธีดูแลหรือรูปแบบยาเสริมกับทีมฝากครรภ์",
  "issues": [],
  "independentApproval": false
 },
 "ple-03-10": {
  "id": "ple-03-10",
  "sourceId": "ple",
  "title": "ถ่ายมีเลือดและไข้",
  "pages": "57–58",
  "topic": "ระบบทางเดินอาหาร",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 3 ระบบทางเดินอาหาร · ข้อ 33–40",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Diarrhoea and vomiting - NHS",
    "url": "https://www.nhs.uk/symptoms/diarrhoea-and-vomiting/",
    "locator": "NHS Diarrhoea and vomiting หัวข้อ Urgent advice เมื่อถ่ายเป็นเลือด และอาการขาดน้ำรุนแรง"
   }
  ],
  "key": "ple-03-10",
  "prompt": "ผู้มาร้านยามีไข้และถ่ายเหลวเปลี่ยนเป็นถ่ายมีเลือด ควรจัดการอย่างไร",
  "options": [
   {
    "text": "เริ่มยาหยุดถ่ายเองแล้วเฝ้าดูที่บ้านหลายวัน",
    "rationale": "การถ่ายเป็นเลือดร่วมกับไข้ต้องตรวจหาสาเหตุก่อนเลือกยาที่ลดการเคลื่อนไหวลำไส้"
   },
   {
    "text": "ส่งประเมินเร่งด่วนและสื่อสารประวัติไข้ เลือดในอุจจาระ และการดื่มน้ำ",
    "rationale": "ไข้ร่วมกับถ่ายเป็นเลือดต้องได้รับการประเมินในวันนั้น ประวัติการดื่มได้หรือไม่ ระดับรู้สึกตัวและปัสสาวะช่วยจัดความเร่งด่วน"
   },
   {
    "text": "เลือกยาปฏิชีวนะตามสีอุจจาระ",
    "rationale": "สีไม่สามารถระบุเชื้อและความจำเป็นของยาปฏิชีวนะได้"
   },
   {
    "text": "รอให้น้ำหนักลดก่อนพบแพทย์",
    "rationale": "ภาวะติดเชื้อหรือขาดน้ำอาจรุนแรงขึ้นได้ก่อนน้ำหนักเปลี่ยนชัดเจน"
   }
  ],
  "correct": 1,
  "clinicalNote": "ไข้ร่วมกับถ่ายเป็นเลือดต้องได้รับการประเมินในวันนั้น ประวัติการดื่มได้หรือไม่ ระดับรู้สึกตัวและปัสสาวะช่วยจัดความเร่งด่วน",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-03-11": {
  "id": "ple-03-11",
  "sourceId": "ple",
  "title": "ภาพเปรียบเทียบโครงสร้างยาในระบบทางเดินอาหาร",
  "pages": "58–61",
  "topic": "ระบบทางเดินอาหาร",
  "skill": "ตรวจสอบภาพและหลักฐาน",
  "sourceUnit": "บท 3 ระบบทางเดินอาหาร · ข้อ 35–40 · PDF หน้า 58–61",
  "status": "needs-review",
  "verification": "needs-review",
  "refs": [
   {
    "title": "NIH PubChem · Search by Chemical Structure or Formula",
    "url": "https://pubchem.ncbi.nlm.nih.gov/docs/structure-search",
    "locator": "Starting Points · Identity search using a chemical structure; ใช้เทียบเอกลักษณ์โครงสร้างภายหลังจัดทำภาพใหม่"
   }
  ],
  "key": "ple-03-11",
  "prompt": "ผู้ตรวจจะใช้แกนกลางและตำแหน่งหมู่แทนที่ใดเป็นหลักจำแนก เมื่อออกแบบโจทย์โครงสร้างยาในระบบทางเดินอาหารขึ้นใหม่?",
  "options": [
   {
    "text": "การเทียบหมู่ที่มีเหมือนกัน",
    "rationale": "จุดทวนสอบสำหรับผู้ตรวจอิสระ เพื่อตรวจว่าข้อมูลของข้อหนึ่งไม่ถูกนำมาโยงกับอีกข้อ"
   },
   {
    "text": "การระบุตำแหน่งหมู่แทนที่",
    "rationale": "จุดทวนสอบสำหรับอาจารย์ผู้ออกข้อใหม่ เพื่อลดความคลาดเคลื่อนเมื่อวางคำถามเทียบกับภาพ"
   },
   {
    "text": "การทวนว่าตัวเลือกใหม่ให้คำตอบเดียว",
    "rationale": "จุดทวนสอบก่อนใช้จริง เพื่อยืนยันความชัดเจนของสื่อและความเป็นคำตอบเดียวในโจทย์ใหม่"
   },
   {
    "text": "การแยกแกนกลางของโมเลกุล",
    "rationale": "จุดทวนสอบสำหรับอาจารย์ผู้ออกข้อใหม่ เพื่อระบุว่าผู้เรียนต้องสังเกตลักษณะใด"
   }
  ],
  "correct": null,
  "clinicalNote": "ภาพต้นฉบับแสดงแกนกลางคล้ายกันหลายข้อและมีการเปรียบเทียบภาพข้ามรูป ต้องระบุคุณสมบัติที่แยกตัวเลือกแต่ละตัวได้ในภาพสำหรับแบบฝึกใหม่",
  "issues": [
   "ตรวจเอกสารต้นฉบับจากภาพจริงแล้ว ภาพอ่านได้",
   "รอภาพใหม่ที่มีสิทธิ์ใช้และการตรวจจับคู่โจทย์กับตัวเลือกโดยอาจารย์อิสระก่อนกำหนดเฉลย",
   "ไม่คัดลอกภาพ ตัวอักษรเฉลย หรือหมายเหตุเขียนมือจากต้นฉบับ"
  ],
  "independentApproval": false
 },
 "ple-04-01": {
  "id": "ple-04-01",
  "sourceId": "ple",
  "title": "ติดตามอาการระหว่างรักษาวัณโรค",
  "pages": "70–71",
  "topic": "โรคติดเชื้อ",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 4 โรคติดเชื้อ · ข้อ 1–5",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "CDC · Adverse Events During TB Treatment",
    "url": "https://www.cdc.gov/tb/hcp/treatment/adverse-events.html",
    "locator": "CDC Adverse Events During TB Treatment หัวข้อ Patient education และตาราง Hepatic toxicity เทียบกับ Discoloration of body fluids"
   }
  ],
  "key": "ple-04-01",
  "prompt": "ผู้ได้รับยาหลายรายการสำหรับวัณโรคมีตัวเหลืองและปัสสาวะเข้ม ควรทำอะไร",
  "options": [
   {
    "text": "ลองปรับเวลากินเป็นหลังอาหารและรอหนึ่งสัปดาห์",
    "rationale": "การเปลี่ยนเวลากินอาจช่วยอาการทางท้องเล็กน้อยแต่ไม่ตอบโจทย์ภาวะสงสัยตับอักเสบ"
   },
   {
    "text": "ให้พักยาวัณโรคมื้อถัดไปตามคำแนะนำกรณีสงสัยพิษต่อตับ ติดต่อทีมวัณโรคทันทีและส่งประเมินเร่งด่วน",
    "rationale": "ตัวเหลืองร่วมปัสสาวะสีน้ำตาลอาจเป็นพิษต่อตับ ต่างจากสีส้มของสารคัดหลั่งที่พบจาก rifampin ต้องประเมินอาการและผลตับก่อนตัดสินใจว่าจะกลับมาใช้ยาใด"
   },
   {
    "text": "อธิบายว่าตัวเหลืองเป็นผลปกติจาก rifampin และใช้ต่อจนถึงนัด",
    "rationale": "rifampin ทำให้สารคัดหลั่งเป็นสีส้มได้ แต่ตัวหรือตาเหลืองเป็นสัญญาณอันตราย"
   },
   {
    "text": "เลือกหยุดยาหนึ่งเม็ดจากสีของเม็ดแล้วเริ่มตัวอื่นต่อเอง",
    "rationale": "สีของยาไม่บอกสาเหตุ ทีมวัณโรคต้องทบทวนทั้งสูตรและวางแผนการเริ่มยาใหม่"
   }
  ],
  "correct": 1,
  "clinicalNote": "ตัวเหลืองร่วมปัสสาวะสีน้ำตาลอาจเป็นพิษต่อตับ ต่างจากสีส้มของสารคัดหลั่งที่พบจาก rifampin ต้องประเมินอาการและผลตับก่อนตัดสินใจว่าจะกลับมาใช้ยาใด",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-04-02": {
  "id": "ple-04-02",
  "sourceId": "ple",
  "title": "วัณโรคร่วมกับการรักษาเอชไอวี",
  "pages": "70–73",
  "topic": "โรคติดเชื้อ",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 4 โรคติดเชื้อ · ข้อ 6–16",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Tuberculosis/HIV Coinfection | NIH",
    "url": "https://clinicalinfo.hiv.gov/en/guidelines/hiv-clinical-guidelines-adult-and-adolescent-arv/coinfections-tuberculosis-hiv?view=full",
    "locator": "NIH Adult and Adolescent ARV Guidelines หัวข้อ Drug Interaction Considerations ระหว่าง rifampin, rifabutin, rifapentine กับ ARV"
   }
  ],
  "key": "ple-04-02",
  "prompt": "ทีมจะเริ่มยาที่มี rifamycin ให้ผู้ใช้ยาต้านไวรัสอยู่ ควรทำอะไรก่อนอนุมัติแผน",
  "options": [
   {
    "text": "เลื่อนยาแต่ละกลุ่มให้ห่างกันสองชั่วโมงเพียงอย่างเดียว",
    "rationale": "การกระตุ้นเอนไซม์คงอยู่ข้ามมื้อ การแยกเวลาจึงไม่เพียงพอ"
   },
   {
    "text": "ตรวจอันตรกิริยาระหว่างสูตรจริงทั้งสองชุดและหารือผู้ดูแลร่วมกัน",
    "rationale": "ยาในกลุ่ม rifamycin กระตุ้นเอนไซม์หรือตัวขนส่งได้ต่างกัน ผลต่อระดับยาต้านไวรัสจึงขึ้นกับคู่ยา บางคู่ต้องเปลี่ยนสูตรหรือห้ามใช้ร่วม"
   },
   {
    "text": "กำหนดว่าทุกยาในกลุ่ม rifamycin ใช้แทนกันได้โดยไม่เปลี่ยนแผน",
    "rationale": "แต่ละตัวมีศักยภาพเกิดอันตรกิริยาและการปรับยาที่ต่างกัน"
   },
   {
    "text": "หยุดยาต้านไวรัสเองตลอดการรักษาวัณโรค",
    "rationale": "การหยุด ART มีผลต่อการควบคุมไวรัส การจัดการควรใช้แผนร่วมจากทีมผู้รักษา"
   }
  ],
  "correct": 1,
  "clinicalNote": "ยาในกลุ่ม rifamycin กระตุ้นเอนไซม์หรือตัวขนส่งได้ต่างกัน ผลต่อระดับยาต้านไวรัสจึงขึ้นกับคู่ยา บางคู่ต้องเปลี่ยนสูตรหรือห้ามใช้ร่วม",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-04-03": {
  "id": "ple-04-03",
  "sourceId": "ple",
  "title": "ปัสสาวะแสบขัดกับอาการใหม่",
  "pages": "75–77",
  "topic": "โรคติดเชื้อ",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 4 โรคติดเชื้อ · ข้อ 17–23",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Recommendations | Pyelonephritis (acute): antimicrobial prescribing | Guidance | NICE",
    "url": "https://www.nice.org.uk/guidance/ng111/chapter/recommendations",
    "locator": "NICE NG111 หมวด 1.1 การประเมิน pyelonephritis และ Referral and seeking specialist advice โดยเฉพาะ systemic illness หรือ sepsis"
   }
  ],
  "key": "ple-04-03",
  "prompt": "ผู้ใหญ่ที่เริ่มมีปัสสาวะแสบขัด ต่อมามีไข้และปวดสีข้าง ควรประเมินอะไร",
  "options": [
   {
    "text": "รอให้มีปัสสาวะเป็นเลือดก่อนส่งประเมิน",
    "rationale": "กรวยไตอักเสบอาจไม่มีเลือดที่เห็นได้ด้วยตา"
   },
   {
    "text": "ใช้สีหรือกลิ่นปัสสาวะเลือกชนิดยาปฏิชีวนะ",
    "rationale": "ต้องประเมินการติดเชื้อ ความรุนแรง การเพาะเชื้อและบริบทของผู้ป่วย"
   },
   {
    "text": "ดูแลเป็นกระเพาะปัสสาวะอักเสบธรรมดาเพราะเริ่มจากปัสสาวะแสบ",
    "rationale": "การเกิดไข้และปวดสีข้างเปลี่ยนระดับความกังวลและตัวเลือกการรักษา"
   },
   {
    "text": "ส่งประเมินการติดเชื้อทางเดินปัสสาวะส่วนบนและความรุนแรง",
    "rationale": "ไข้กับปวดสีข้างร่วมอาการทางปัสสาวะเพิ่มความเป็นไปได้ของกรวยไตอักเสบ ต้องประเมินเร็วและหาสัญญาณเจ็บป่วยรุนแรงที่ต้องส่งโรงพยาบาล"
   }
  ],
  "correct": 3,
  "clinicalNote": "ไข้กับปวดสีข้างร่วมอาการทางปัสสาวะเพิ่มความเป็นไปได้ของกรวยไตอักเสบ ต้องประเมินเร็วและหาสัญญาณเจ็บป่วยรุนแรงที่ต้องส่งโรงพยาบาล",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-04-04": {
  "id": "ple-04-04",
  "sourceId": "ple",
  "title": "ตาแดงมีขี้ตา",
  "pages": "77–79",
  "topic": "โรคติดเชื้อ",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 4 โรคติดเชื้อ · ข้อ 24–29",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Red eye - NHS",
    "url": "https://www.nhs.uk/symptoms/red-eye/",
    "locator": "NHS Red eye หัวข้อ Urgent advice เมื่อใส่คอนแทคเลนส์และตาแดง และ Immediate action required เมื่อปวดแพ้แสงหรือสายตาเปลี่ยน"
   }
  ],
  "key": "ple-04-04",
  "prompt": "ผู้ใช้คอนแทคเลนส์มาตรวจตาแดงและปวดตา ควรดำเนินการอย่างไร",
  "options": [
   {
    "text": "ให้หยุดใช้คอนแทคเลนส์และส่งตรวจตาเร่งด่วน",
    "rationale": "ผู้ใช้คอนแทคเลนส์ที่ตาแดงและปวดเสี่ยงกระจกตาอักเสบ ต้องถอดเลนส์และรับการตรวจตาในวันนั้น หากแพ้แสงหรือการมองเห็นลดลงให้ส่งฉุกเฉิน"
   },
   {
    "text": "เปลี่ยนเป็นคอนแทคเลนส์คู่ใหม่แล้วใส่ต่อ",
    "rationale": "การใส่เลนส์ต่อขณะปวดตาอาจทำให้กระจกตาที่อักเสบแย่ลง"
   },
   {
    "text": "ให้ยาหยอดสเตียรอยด์ที่เหลือจากครั้งก่อน",
    "rationale": "ต้องตรวจแยกสาเหตุที่กระจกตาก่อน การใช้สเตียรอยด์เองอาจทำให้การติดเชื้อรุนแรงขึ้น"
   },
   {
    "text": "สรุปว่าเป็นเยื่อบุตาอักเสบไม่รุนแรงจากขี้ตาเพียงอย่างเดียว",
    "rationale": "ขี้ตาไม่ได้ตัดโรคกระจกตา โดยเฉพาะเมื่อมีอาการปวด"
   }
  ],
  "correct": 0,
  "clinicalNote": "ผู้ใช้คอนแทคเลนส์ที่ตาแดงและปวดเสี่ยงกระจกตาอักเสบ ต้องถอดเลนส์และรับการตรวจตาในวันนั้น หากแพ้แสงหรือการมองเห็นลดลงให้ส่งฉุกเฉิน",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-04-05": {
  "id": "ple-04-05",
  "sourceId": "ple",
  "title": "ป้องกันเม็ดเลือดแดงแตกจากยามาลาเรีย",
  "pages": "79–80",
  "topic": "โรคติดเชื้อ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 4 โรคติดเชื้อ · ข้อ 30–36",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "CDC · Malaria Treatment Tables, June 2026",
    "url": "https://www.cdc.gov/malaria/media/pdfs/2026/06/Malaria-Treatment-Tables_20260624.pdf#page=3",
    "locator": "CDC Malaria Treatment Tables ตาราง Uncomplicated P. vivax or P. ovale ส่วน Anti-relapse treatment และเชิงอรรถเรื่อง quantitative G6PD testing"
   }
  ],
  "key": "ple-04-05",
  "prompt": "ผู้ใหญ่ที่ไม่ตั้งครรภ์รักษามาลาเรีย P. vivax ระยะในเลือดแล้ว ทีมกำลังพิจารณา primaquine แบบรายวันเพื่อป้องกันการกลับเป็นซ้ำจากระยะในตับ แต่ไม่พบข้อมูล G6PD ตามตาราง CDC ควรตรวจสอบอะไรก่อนเริ่ม",
  "options": [
   {
    "text": "ใช้ระดับฮีโมโกลบินปกติแทนผลเอนไซม์",
    "rationale": "ผู้พร่อง G6PD อาจมีฮีโมโกลบินปกติก่อนรับยา"
   },
   {
    "text": "พิจารณาเพียงว่าไม่เคยซีดจากยาแล้วเริ่มได้เลย",
    "rationale": "การไม่มีประวัติอาการไม่ยืนยันว่ากิจกรรมเอนไซม์อยู่ในเกณฑ์ที่ปลอดภัย"
   },
   {
    "text": "ยืนยันผลกิจกรรมเอนไซม์ G6PD เชิงปริมาณและให้ทีมใช้ผลเลือกแผนป้องกันการกลับเป็นซ้ำ",
    "rationale": "ในบริบทการให้ primaquine รายวันเพื่อกำจัดระยะหลบในตับ ต้องทราบการทำงานของ G6PD เชิงปริมาณเพื่อประเมินความเสี่ยงเม็ดเลือดแดงแตก การใช้ยาลดการแพร่เชื้อแบบขนาดต่ำครั้งเดียวมีวัตถุประสงค์ต่างออกไป"
   },
   {
    "text": "ใช้อาการไข้ลดลงหลังรักษาระยะในเม็ดเลือดแทนการตรวจ",
    "rationale": "การตอบสนองต่อการรักษาระยะในเลือดไม่บอกความเสี่ยงเม็ดเลือดแดงแตกจาก primaquine"
   }
  ],
  "correct": 2,
  "clinicalNote": "ในบริบทการให้ primaquine รายวันเพื่อกำจัดระยะหลบในตับ ต้องทราบการทำงานของ G6PD เชิงปริมาณเพื่อประเมินความเสี่ยงเม็ดเลือดแดงแตก การใช้ยาลดการแพร่เชื้อแบบขนาดต่ำครั้งเดียวมีวัตถุประสงค์ต่างออกไป",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-04-06": {
  "id": "ple-04-06",
  "sourceId": "ple",
  "title": "อาการคันรอบทวารเวลากลางคืน",
  "pages": "80–81",
  "topic": "โรคติดเชื้อ",
  "skill": "ให้คำแนะนำและลดการเกิดซ้ำ",
  "sourceUnit": "บท 4 โรคติดเชื้อ · ข้อ 37–40",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Preventing Pinworm Infection | Pinworm Infection | CDC",
    "url": "https://www.cdc.gov/pinworm/prevention/index.html",
    "locator": "CDC Preventing Pinworm Infection หัวข้อ How to prevent infection รวมล้างมือ ทำความสะอาดเล็บ และข้อแนะนำเพื่อป้องกันการติดซ้ำในครัวเรือน"
   }
  ],
  "key": "ple-04-06",
  "prompt": "ครอบครัวกำลังดูแลเด็กที่ได้รับการวินิจฉัยว่ามีพยาธิเข็มหมุด คำแนะนำเพื่อป้องกันการกลับเป็นซ้ำคืออะไร",
  "options": [
   {
    "text": "รักษาเฉพาะเมื่อกลับมาคัน โดยไม่ทบทวนการสัมผัสในบ้าน",
    "rationale": "ผู้สัมผัสอาจไม่มีอาการและเป็นแหล่งติดซ้ำ"
   },
   {
    "text": "เขย่าผ้าปูที่นอนแรง ๆ ทุกเช้าในห้อง",
    "rationale": "การเขย่าผ้าอาจทำให้ไข่กระจาย ควรจัดการผ้าที่ใช้แล้วอย่างระมัดระวัง"
   },
   {
    "text": "ใช้ผ้าเช็ดตัวร่วมกันเมื่อซักทุกสัปดาห์",
    "rationale": "ของใช้ร่วมกันอาจพาไข่พยาธิกลับสู่มือ"
   },
   {
    "text": "ส่งเสริมการล้างมือ ตัดเล็บ และดูแลคนในบ้านตามแผนการรักษา",
    "rationale": "ไข่พยาธิอาจติดมือ เล็บ และของใช้ การรักษาผู้ติดเชื้อและผู้สัมผัสในบ้านพร้อมกันตามความเหมาะสมร่วมกับสุขอนามัยช่วยลดการติดซ้ำ"
   }
  ],
  "correct": 3,
  "clinicalNote": "ไข่พยาธิอาจติดมือ เล็บ และของใช้ การรักษาผู้ติดเชื้อและผู้สัมผัสในบ้านพร้อมกันตามความเหมาะสมร่วมกับสุขอนามัยช่วยลดการติดซ้ำ",
  "issues": [],
  "independentApproval": false
 },
 "ple-04-07": {
  "id": "ple-04-07",
  "sourceId": "ple",
  "title": "โรคติดเชื้อที่ส่งต่อระหว่างคู่เพศสัมพันธ์",
  "pages": "81–83",
  "topic": "โรคติดเชื้อ",
  "skill": "ให้คำแนะนำและลดการเกิดซ้ำ",
  "sourceUnit": "บท 4 โรคติดเชื้อ · ข้อ 41–50",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "CDC · Trichomoniasis, STI Treatment Guidelines",
    "url": "https://www.cdc.gov/std/treatment-guidelines/trichomoniasis.htm",
    "locator": "CDC STI Treatment Guidelines หัวข้อ Other management considerations และ Management of sex partners ของ Trichomoniasis"
   }
  ],
  "key": "ple-04-07",
  "prompt": "หลังรักษา trichomoniasis ผู้รับบริการถามว่าจะป้องกันการติดซ้ำอย่างไร",
  "options": [
   {
    "text": "อธิบายการประเมินและรักษาคู่ พร้อมหลีกเลี่ยงเพศสัมพันธ์จนทั้งคู่รักษาครบและอาการหาย",
    "rationale": "คู่เพศสัมพันธ์อาจมีเชื้อโดยไม่มีอาการ การรักษาคู่พร้อมกันและงดเพศสัมพันธ์จนรักษาครบและอาการหายช่วยลดการติดกลับไปมา"
   },
   {
    "text": "เริ่มมีเพศสัมพันธ์ได้ทันทีที่ผู้รับบริการรู้สึกดีขึ้น",
    "rationale": "อาการดีขึ้นเพียงฝ่ายเดียวไม่ยืนยันว่าทั้งสองฝ่ายรักษาครบ"
   },
   {
    "text": "ให้เฉพาะคู่ที่มีตกขาวหรือปัสสาวะแสบมารักษา",
    "rationale": "ผู้ติดเชื้ออาจไม่มีอาการและยังทำให้เกิดการติดซ้ำ"
   },
   {
    "text": "ใช้การสวนล้างหลังเพศสัมพันธ์แทนการแจ้งคู่",
    "rationale": "การสวนล้างไม่กำจัดเชื้อในคู่และอาจรบกวนสุขภาพช่องคลอด"
   }
  ],
  "correct": 0,
  "clinicalNote": "คู่เพศสัมพันธ์อาจมีเชื้อโดยไม่มีอาการ การรักษาคู่พร้อมกันและงดเพศสัมพันธ์จนรักษาครบและอาการหายช่วยลดการติดกลับไปมา",
  "issues": [],
  "independentApproval": false
 },
 "ple-04-08": {
  "id": "ple-04-08",
  "sourceId": "ple",
  "title": "ประเมินประวัติวัคซีนก่อนให้บริการ",
  "pages": "73, 79",
  "topic": "โรคติดเชื้อ",
  "skill": "คัดกรองประวัติและความพร้อมรับวัคซีน",
  "sourceUnit": "บท 4 โรคติดเชื้อ · ข้อ 12–16 และ 29–32",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "กรมควบคุมโรค · กำหนดการให้วัคซีนตามแผนงานสร้างเสริมภูมิคุ้มกันโรค พ.ศ. 2569",
    "url": "https://ddc.moph.go.th/iag/publishinfodetail.php?publish=17937",
    "locator": "กรมควบคุมโรค กำหนดการให้วัคซีนตามแผนงานสร้างเสริมภูมิคุ้มกันโรค พ.ศ. 2569 ตารางรายอายุ"
   },
   {
    "title": "CDC · Vaccine Administration Before Giving Vaccine",
    "url": "https://www.cdc.gov/vaccines/hcp/administration/before.html",
    "locator": "Assess needed vaccines และ Screen for contraindications and precautions การตรวจประวัติจากสมุดและหน่วยบริการ"
   }
  ],
  "key": "ple-04-08",
  "prompt": "ผู้รับบริการจำวัคซีนที่ฉีดครั้งก่อนไม่ได้ มีข้อมูลในสมุดเพียงบางหน้า ต้องยืนยันอะไร",
  "options": [
   {
    "text": "เริ่มฉีดทุกชนิดใหม่ทั้งหมดโดยไม่ค้นประวัติ",
    "rationale": "เข็มที่มีหลักฐานอาจนับต่อในแผนเก็บตก ลดการให้ซ้ำโดยไม่จำเป็น"
   },
   {
    "text": "ขอหลักฐานชื่อและวันที่ฉีด เทียบข้อควรระวัง และตรวจตารางไทยฉบับปัจจุบัน",
    "rationale": "ค้นสมุดวัคซีนและข้อมูลจากหน่วยบริการ ประเมินข้อห้ามและข้อควรระวัง แล้วทำแผนเก็บตกของไทยเมื่อยังยืนยันบางเข็มไม่ได้"
   },
   {
    "text": "ถือว่าผู้รับบริการได้รับครบเพราะจำได้ว่าไปฉีดหลายครั้ง",
    "rationale": "ไม่ทราบชนิดและช่วงห่าง จึงยังประเมินความครบถ้วนรายวัคซีนไม่ได้"
   },
   {
    "text": "งดวัคซีนทั้งหมดถาวรเมื่อหาเอกสารไม่ครบ",
    "rationale": "ผู้รับบริการยังควรได้รับการประเมินวัคซีนที่จำเป็นและแผนเก็บตก"
   }
  ],
  "correct": 1,
  "clinicalNote": "ค้นสมุดวัคซีนและข้อมูลจากหน่วยบริการ ประเมินข้อห้ามและข้อควรระวัง แล้วทำแผนเก็บตกของไทยเมื่อยังยืนยันบางเข็มไม่ได้",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-04-09": {
  "id": "ple-04-09",
  "sourceId": "ple",
  "title": "ภาพตำแหน่งบนโครงสร้างยาต้านจุลชีพ",
  "pages": "82–85",
  "topic": "โรคติดเชื้อ",
  "skill": "ตรวจสอบภาพและหลักฐาน",
  "sourceUnit": "บท 4 โรคติดเชื้อ · ข้อ 42–50 · PDF หน้า 82–85",
  "status": "needs-review",
  "verification": "needs-review",
  "refs": [
   {
    "title": "NIH PubChem · Search by Chemical Structure or Formula",
    "url": "https://pubchem.ncbi.nlm.nih.gov/docs/structure-search",
    "locator": "Starting Points · Identity search using a chemical structure; ใช้เทียบเอกลักษณ์โครงสร้างภายหลังจัดทำภาพใหม่"
   }
  ],
  "key": "ple-04-09",
  "prompt": "ในการออกแบบข้อทบทวนยาต้านจุลชีพใหม่ ผู้ตรวจต้องจับคู่ตำแหน่งใดกับคุณสมบัติที่โจทย์ใหม่ต้องการวัด?",
  "options": [
   {
    "text": "ตรวจสัญลักษณ์ของแต่ละตำแหน่ง",
    "rationale": "จุดทวนสอบสำหรับอาจารย์ผู้ออกข้อใหม่ เพื่อลดความคลาดเคลื่อนเมื่อวางคำถามเทียบกับภาพ"
   },
   {
    "text": "ยืนยันว่าเคสใหม่ใช้ข้อมูลตำแหน่งชุดเดียวกัน",
    "rationale": "จุดทวนสอบก่อนใช้จริง เพื่อยืนยันความชัดเจนของสื่อและความเป็นคำตอบเดียวในโจทย์ใหม่"
   },
   {
    "text": "ทวนตำแหน่งที่ลูกศรชี้",
    "rationale": "จุดทวนสอบสำหรับอาจารย์ผู้ออกข้อใหม่ เพื่อระบุว่าผู้เรียนต้องสังเกตลักษณะใด"
   },
   {
    "text": "ติดตามตัวเลือกที่ต่อหน้าถัดไป",
    "rationale": "จุดทวนสอบสำหรับผู้ตรวจอิสระ เพื่อตรวจว่าข้อมูลของข้อหนึ่งไม่ถูกนำมาโยงกับอีกข้อ"
   }
  ],
  "correct": null,
  "clinicalNote": "ต้นฉบับมีลูกศรชี้ตำแหน่ง และตัวเลือกท้ายชุดต่อข้ามหน้า 84–85 ต้องยืนยันตำแหน่งอ้างอิงแยกจากการตั้งตัวเลือกของกรณีใหม่",
  "issues": [
   "ตรวจเอกสารต้นฉบับจากภาพจริงแล้ว ภาพอ่านได้",
   "รอภาพใหม่ที่มีสิทธิ์ใช้และการตรวจจับคู่โจทย์กับตัวเลือกโดยอาจารย์อิสระก่อนกำหนดเฉลย",
   "ไม่คัดลอกภาพ ตัวอักษรเฉลย หรือหมายเหตุเขียนมือจากต้นฉบับ"
  ],
  "independentApproval": false
 },
 "ple-05-01": {
  "id": "ple-05-01",
  "sourceId": "ple",
  "title": "เริ่มยาเมตฟอร์มิน",
  "pages": "92",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 2",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG5 · Medicines optimisation",
    "url": "https://www.nice.org.uk/guidance/ng5/chapter/recommendations",
    "locator": "NG5 หมวด 1.3 Medicines reconciliation การทำรายการยาที่ถูกต้องและตรวจเทียบข้อมูลหลายแหล่ง"
   }
  ],
  "key": "ple-05-01",
  "prompt": "ทีมกำลังจะเริ่ม metformin แต่ผู้ป่วยมียาเบาหวานทั้งยาเดี่ยวและยาผสมจากคลินิกเดิม ขั้นตอนใดช่วยป้องกันการได้รับ metformin ซ้ำ",
  "options": [
   {
    "text": "ทิ้งกล่องยาผสมไว้แล้วทวนเฉพาะยาเดี่ยว",
    "rationale": "ยาเม็ดผสมอาจมี metformin ทำให้คำนวณขนาดรวมต่ำกว่าจริง"
   },
   {
    "text": "ใช้เลขจำนวนเม็ดในแผงเป็นตัวบอกขนาด",
    "rationale": "จำนวนเม็ดที่บรรจุไม่บอกตัวยา ความแรง หรือรูปแบบการปลดปล่อยยา"
   },
   {
    "text": "เปรียบเทียบชื่อสามัญ ขนาด และฉลากของแต่ละรายการกับประวัติการรับยา",
    "rationale": "metformin อาจอยู่ทั้งในยาเดี่ยวและยาเม็ดผสม การเทียบชื่อสามัญ ความแรง รูปแบบออกฤทธิ์ และวิธีใช้ทีละผลิตภัณฑ์ช่วยพบยาเดียวกันที่ซ้ำซ้อน"
   },
   {
    "text": "นับว่ามีกี่ยี่ห้อแล้วให้กินยี่ห้อละหนึ่งเม็ด",
    "rationale": "คนละยี่ห้ออาจมี metformin หรือความแรงเดียวกัน"
   }
  ],
  "correct": 2,
  "clinicalNote": "metformin อาจอยู่ทั้งในยาเดี่ยวและยาเม็ดผสม การเทียบชื่อสามัญ ความแรง รูปแบบออกฤทธิ์ และวิธีใช้ทีละผลิตภัณฑ์ช่วยพบยาเดียวกันที่ซ้ำซ้อน",
  "issues": [],
  "independentApproval": false
 },
 "ple-05-02": {
  "id": "ple-05-02",
  "sourceId": "ple",
  "title": "ยารักษาเบาหวานกับยาใหม่",
  "pages": "92–93",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 3",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Low Blood Glucose (Hypoglycemia) - NIDDK",
    "url": "https://www.niddk.nih.gov/health-information/diabetes/overview/preventing-problems/low-blood-glucose-hypoglycemia?dkrd=www2.niddk.nih.gov",
    "locator": "NIDDK Low Blood Glucose หัวข้อ How do I treat low blood glucose และ How should other people treat me if I have severe hypoglycemia"
   }
  ],
  "key": "ple-05-02",
  "prompt": "ผู้ใช้ยาลดน้ำตาลเพิ่งเริ่มยาอีกชนิดและมีอาการเหงื่อออกมือสั่น ควรทำอย่างไร",
  "options": [
   {
    "text": "ประเมินความรู้สึกตัว การกลืน และน้ำตาลปลายนิ้วทันที พร้อมแก้ภาวะน้ำตาลต่ำตามความรุนแรง",
    "rationale": "ต้องประเมินการกลืนและการรู้สึกตัวทันที ถ้ากลืนได้และน้ำตาลต่ำให้คาร์โบไฮเดรตออกฤทธิ์เร็วและตรวจซ้ำ ถ้ากลืนไม่ได้หรือซึมห้ามป้อนอาหารทางปากและต้องช่วยฉุกเฉิน"
   },
   {
    "text": "ให้ดื่มน้ำหวานทันทีแม้ซึมและกลืนไม่ได้",
    "rationale": "การป้อนทางปากเมื่อกลืนไม่ปลอดภัยเสี่ยงสำลัก"
   },
   {
    "text": "รอตรวจ HbA1c ก่อนช่วยเหลือ",
    "rationale": "HbA1c สะท้อนระดับเฉลี่ยย้อนหลัง ไม่บอกระดับน้ำตาลขณะเกิดอาการ"
   },
   {
    "text": "ซักรายชื่อยาจนครบทุกตัวก่อนประเมินผู้ป่วย",
    "rationale": "การหาสาเหตุจากยามีความสำคัญหลังเริ่มประเมินและแก้ภาวะเฉียบพลัน"
   }
  ],
  "correct": 0,
  "clinicalNote": "ต้องประเมินการกลืนและการรู้สึกตัวทันที ถ้ากลืนได้และน้ำตาลต่ำให้คาร์โบไฮเดรตออกฤทธิ์เร็วและตรวจซ้ำ ถ้ากลืนไม่ได้หรือซึมห้ามป้อนอาหารทางปากและต้องช่วยฉุกเฉิน",
  "issues": [],
  "independentApproval": false
 },
 "ple-05-03": {
  "id": "ple-05-03",
  "sourceId": "ple",
  "title": "เป้าหมายเบาหวานเฉพาะบุคคล",
  "pages": "93",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 4–5",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Blood glucose management | Type 2 diabetes in adults: management  | Guidance | NICE",
    "url": "https://www.nice.org.uk/guidance/ng28/chapter/Blood-glucose-management",
    "locator": "NG28 Blood glucose management หัวข้อ HbA1c targets การตกลงเป้าหมายและการผ่อนเป้าหมายในผู้ที่เสี่ยงภาวะน้ำตาลต่ำ"
   }
  ],
  "key": "ple-05-03",
  "prompt": "ผู้สูงวัยมีน้ำตาลต่ำซ้ำระหว่างรักษาเบาหวาน เป้าหมายที่เคยบันทึกไว้ควรใช้ต่ออย่างไร",
  "options": [
   {
    "text": "ใช้เป้าหมายเดียวกับผู้ใหญ่วัยหนุ่มสาวทุกราย",
    "rationale": "อายุ ภาวะเปราะบาง โรคร่วมและความเสี่ยงจากการรักษาแตกต่างกัน"
   },
   {
    "text": "เพิ่มยาจน HbA1c ต่ำที่สุดเท่าที่ทำได้",
    "rationale": "เป้าหมายเข้มเกินไปอาจทำให้ภาวะน้ำตาลต่ำเกิดซ้ำ"
   },
   {
    "text": "หยุดยาเบาหวานทุกตัวถาวรทันที",
    "rationale": "ต้องทบทวนว่ายาใดเพิ่มความเสี่ยงและกำหนดแผนร่วมกับผู้ป่วย"
   },
   {
    "text": "ให้ทีมทบทวนเป้าหมายร่วมกับผู้ป่วยโดยคำนึงถึงภาวะน้ำตาลต่ำและภาระการรักษา",
    "rationale": "การเกิดน้ำตาลต่ำซ้ำเพิ่มความเสี่ยงบาดเจ็บและหกล้ม ควรทบทวนประโยชน์ระยะยาวเทียบกับอันตรายในชีวิตประจำวัน รวมถึงชนิดยา ภาวะร่วมและความต้องการของผู้ป่วย"
   }
  ],
  "correct": 3,
  "clinicalNote": "การเกิดน้ำตาลต่ำซ้ำเพิ่มความเสี่ยงบาดเจ็บและหกล้ม ควรทบทวนประโยชน์ระยะยาวเทียบกับอันตรายในชีวิตประจำวัน รวมถึงชนิดยา ภาวะร่วมและความต้องการของผู้ป่วย",
  "issues": [],
  "independentApproval": false
 },
 "ple-05-04": {
  "id": "ple-05-04",
  "sourceId": "ple",
  "title": "ระบุยาจากข้อมูลไม่ครบ",
  "pages": "93–94",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 6–7",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG5 · Medicines optimisation",
    "url": "https://www.nice.org.uk/guidance/ng5/chapter/recommendations",
    "locator": "NG5 หมวด 1.2 Communication systems และ 1.3 Medicines reconciliation การระบุชื่อ ขนาด รูปแบบ ความถี่จากแหล่งยืนยัน"
   }
  ],
  "key": "ple-05-04",
  "prompt": "ผู้มารับยาเบาหวานครั้งแรกจำได้เพียงสีของเม็ดยา ควรตรวจสอบจากอะไร",
  "options": [
   {
    "text": "ขอฉลากหรือรายการยาที่ตรวจสอบได้ก่อนอธิบายขนาดและกลไก",
    "rationale": "สีและรูปร่างซ้ำกันได้หลายยา ต้องตรวจฉลากต้นฉบับ แผงที่ระบุชื่อ หรือข้อมูลการจ่ายยาก่อนให้คำแนะนำเฉพาะตัวยา"
   },
   {
    "text": "เทียบกับรูปเม็ดจากอินเทอร์เน็ตแล้วระบุชื่อแน่นอน",
    "rationale": "ภาพที่สีคล้ายกันไม่ยืนยันชื่อสามัญและความแรง"
   },
   {
    "text": "ให้ใช้ขนาดเดียวกับคนรู้จักที่มียาสีคล้ายกัน",
    "rationale": "การเดาตัวยาและขนาดเสี่ยงทั้งได้รับยาเกินหรือรักษาไม่พอ"
   },
   {
    "text": "ถือว่ายาเบาหวานเม็ดแรกต้องเป็น metformin",
    "rationale": "ลำดับการรักษาขึ้นกับผู้ป่วย รูปร่างเม็ดยาไม่ยืนยันว่าตรงตามสมมติฐาน"
   }
  ],
  "correct": 0,
  "clinicalNote": "สีและรูปร่างซ้ำกันได้หลายยา ต้องตรวจฉลากต้นฉบับ แผงที่ระบุชื่อ หรือข้อมูลการจ่ายยาก่อนให้คำแนะนำเฉพาะตัวยา",
  "issues": [],
  "independentApproval": false
 },
 "ple-05-05": {
  "id": "ple-05-05",
  "sourceId": "ple",
  "title": "ภาวะไตกับการปรับยาเบาหวาน",
  "pages": "94–95",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 8–10",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "DailyMed · Metformin hydrochloride extended-release tablets",
    "url": "https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?audience=professional&setid=9eebed09-2562-4d21-b3b3-c06562fe3f99",
    "locator": "Metformin hydrochloride extended-release tablets ฉลากยา หัวข้อ 2.3 Recommendations for Use in Renal Impairment"
   }
  ],
  "key": "ple-05-05",
  "prompt": "ก่อนเริ่ม metformin ชนิดออกฤทธิ์นานในผู้ใหญ่ที่มีประวัติไตทำงานลดลง แต่ไม่มีผลไตที่ใช้ประเมินปัจจุบัน ควรขอข้อมูลใดก่อน",
  "options": [
   {
    "text": "ใช้ผลน้ำตาลหลังอาหารแทน eGFR",
    "rationale": "ผลน้ำตาลใช้ประเมินการควบคุมโรคแต่ไม่บอกความเหมาะสมด้านการขับยา"
   },
   {
    "text": "ตรวจค่า eGFR ที่เป็นปัจจุบันร่วมกับแนวโน้มและภาวะเจ็บป่วยก่อนพิจารณาว่าเริ่มยาได้หรือไม่",
    "rationale": "ฉลากกำหนดให้ประเมิน eGFR ก่อนเริ่มและติดตามระหว่างใช้ metformin การตัดสินใจเริ่มหรือใช้ต่อขึ้นกับ eGFR และสถานการณ์ทางคลินิก"
   },
   {
    "text": "ใช้อายุเพียงอย่างเดียวแทนการประเมินการทำงานของไต",
    "rationale": "ผู้มีอายุใกล้กันอาจมี eGFR ต่างกันมาก"
   },
   {
    "text": "เพิ่มขนาดทันทีถ้าไม่มีอาการบวม",
    "rationale": "การทำงานของไตอาจลดลงได้แม้ไม่บวม"
   }
  ],
  "correct": 1,
  "clinicalNote": "ฉลากกำหนดให้ประเมิน eGFR ก่อนเริ่มและติดตามระหว่างใช้ metformin การตัดสินใจเริ่มหรือใช้ต่อขึ้นกับ eGFR และสถานการณ์ทางคลินิก",
  "issues": [],
  "independentApproval": false
 },
 "ple-05-06": {
  "id": "ple-05-06",
  "sourceId": "ple",
  "title": "ยาหัวใจและยาเบาหวานหลังจำหน่าย",
  "pages": "96",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 11–12",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG5 · Medicines optimisation",
    "url": "https://www.nice.org.uk/guidance/ng5/chapter/recommendations",
    "locator": "NG5 หมวด 1.2 Communication systems for when patients move between care settings และ 1.3 ตรวจสอบรายการยาหลังเปลี่ยนสถานพยาบาล"
   }
  ],
  "key": "ple-05-06",
  "prompt": "ผู้ป่วยมาทบทวนยาหลังจำหน่ายโดยไม่มีอาการเฉียบพลัน ฉลากยาเบาหวานและยาหัวใจระบุเวลาใช้ต่างจากใบสรุป ควรทำอย่างไรก่อนจัดตารางยา",
  "options": [
   {
    "text": "ให้ผู้ป่วยเลือกเวลาที่สะดวกเองสำหรับยาทุกชนิด",
    "rationale": "เวลาที่กำหนดบางรายการสัมพันธ์กับมื้ออาหาร ความเสี่ยงน้ำตาลต่ำ หรือข้อบ่งใช้อื่น"
   },
   {
    "text": "เทียบคำสั่งล่าสุดกับการใช้จริงและประสานแก้ข้อขัดแย้งก่อนทำตารางยา",
    "rationale": "ตรวจเอกสารวันที่ล่าสุด ซักวิธีที่ใช้จริง แล้วประสานผู้สั่งแก้ข้อขัดแย้ง จึงจัดทำรายการเดียวที่ผู้ป่วยเข้าใจได้"
   },
   {
    "text": "รวมยาทุกเวลาจากฉลากและใบสรุปเข้าด้วยกัน",
    "rationale": "อาจเกิดการรับประทานซ้ำก่อนทราบว่ายามีการเปลี่ยนเวลา"
   },
   {
    "text": "เลือกฉลากที่มีจำนวนเม็ดยาเหลือมากที่สุด",
    "rationale": "ปริมาณยาคงเหลือไม่บอกว่าคำสั่งใดเป็นปัจจุบัน"
   }
  ],
  "correct": 1,
  "clinicalNote": "ตรวจเอกสารวันที่ล่าสุด ซักวิธีที่ใช้จริง แล้วประสานผู้สั่งแก้ข้อขัดแย้ง จึงจัดทำรายการเดียวที่ผู้ป่วยเข้าใจได้",
  "issues": [],
  "independentApproval": false
 },
 "ple-05-07": {
  "id": "ple-05-07",
  "sourceId": "ple",
  "title": "ทบทวนก่อนเพิ่มยาลดน้ำตาล",
  "pages": "96–97",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 13–14",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG28 · Reviewing medicines",
    "url": "https://www.nice.org.uk/guidance/NG28/chapter/reviewing-medicines",
    "locator": "NG28 Reviewing medicines หัวข้อ At each medication review การทบทวนความสม่ำเสมอ ผลข้างเคียง และปัญหาในการใช้ยา"
   }
  ],
  "key": "ple-05-07",
  "prompt": "ผู้ใช้ยาหลายชนิดยังมี HbA1c สูง แต่รับประทานยาบางเวลาไม่ได้เพราะทำงานเป็นกะ ควรทำอะไร",
  "options": [
   {
    "text": "ให้กินสองเท่าในวันหยุดเพื่อชดเชยทุกมื้อที่พลาด",
    "rationale": "การชดเชยรวมกันอาจทำให้เกิดอาการไม่พึงประสงค์หรือน้ำตาลต่ำ"
   },
   {
    "text": "ทบทวนอุปสรรคการใช้ยาและเป้าหมายเฉพาะบุคคลก่อนเปลี่ยนแผน",
    "rationale": "การทำงานกะเปลี่ยนเวลารับประทานอาหารและยาจริง การออกแบบแผนที่ทำได้กับผู้ป่วยช่วยแยกปัญหาการใช้ยาจากการที่ยาเดิมให้ผลไม่พอ"
   },
   {
    "text": "เพิ่มขนาดยาทันทีโดยใช้ HbA1c เพียงค่าเดียว",
    "rationale": "หากสาเหตุเป็นเวลาที่ใช้ยาไม่ได้ การเพิ่มขนาดอาจเพิ่มความเสี่ยงเมื่อกลับมาใช้สม่ำเสมอ"
   },
   {
    "text": "ตัดสินว่าไม่ร่วมมือและจ่ายยาเดิมโดยไม่พูดคุยเรื่องกะ",
    "rationale": "อุปสรรคด้านเวลาอาจแก้ด้วยการปรับแผนร่วมกัน"
   }
  ],
  "correct": 1,
  "clinicalNote": "การทำงานกะเปลี่ยนเวลารับประทานอาหารและยาจริง การออกแบบแผนที่ทำได้กับผู้ป่วยช่วยแยกปัญหาการใช้ยาจากการที่ยาเดิมให้ผลไม่พอ",
  "issues": [],
  "independentApproval": false
 },
 "ple-05-08": {
  "id": "ple-05-08",
  "sourceId": "ple",
  "title": "เบาหวานกับโรคร่วม",
  "pages": "96–97",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 15–16",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG28 · Reviewing medicines",
    "url": "https://www.nice.org.uk/guidance/NG28/chapter/reviewing-medicines",
    "locator": "NG28 Reviewing medicines หัวข้อ Medication review การเลือกแผนตามความต้องการ ประวัติการรักษา และโรคร่วม"
   }
  ],
  "key": "ple-05-08",
  "prompt": "ผู้ป่วยเบาหวานต้องการเลือกยาด้วยตัวเองจากผลตรวจครั้งเดียว ควรใช้ข้อมูลใดประกอบ",
  "options": [
   {
    "text": "เลือกยาที่ลด HbA1c ได้มากที่สุดโดยไม่ถามโรคไต",
    "rationale": "การทำงานของไตมีผลต่อความปลอดภัยและประโยชน์ของยาบางกลุ่ม"
   },
   {
    "text": "ใช้ค่าน้ำตาลหลังอาหารเพียงครั้งเดียวเลือกยาตลอดชีวิต",
    "rationale": "อาหารและเหตุการณ์เฉพาะวันมีผลต่อค่าน้ำตาล และโรคร่วมมีผลต่อการเลือกยา"
   },
   {
    "text": "ทบทวนผลตรวจต่อเนื่อง ภาวะร่วม ยาที่ใช้ และความเสี่ยงน้ำตาลต่ำ",
    "rationale": "การเลือกยาเบาหวานขึ้นกับทั้งผลติดตาม โรคไตหรือโรคหัวใจ ความเสี่ยงน้ำตาลต่ำ และสิ่งที่ผู้ป่วยให้ความสำคัญ ต้องตรวจบริบทก่อนเปรียบเทียบทางเลือก"
   },
   {
    "text": "เลือกตามยาของบุคคลในครอบครัวที่ผลตรวจคล้ายกัน",
    "rationale": "ผลตรวจคล้ายกันไม่ได้แปลว่ามีโรคร่วม ความเสี่ยง และเป้าหมายตรงกัน"
   }
  ],
  "correct": 2,
  "clinicalNote": "การเลือกยาเบาหวานขึ้นกับทั้งผลติดตาม โรคไตหรือโรคหัวใจ ความเสี่ยงน้ำตาลต่ำ และสิ่งที่ผู้ป่วยให้ความสำคัญ ต้องตรวจบริบทก่อนเปรียบเทียบทางเลือก",
  "issues": [],
  "independentApproval": false
 },
 "ple-05-09": {
  "id": "ple-05-09",
  "sourceId": "ple",
  "title": "ไทรอยด์เป็นพิษในครรภ์",
  "pages": "97–99",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 17–24",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Hyperthyroidism in Pregnancy  | American Thyroid Association",
    "url": "https://www.thyroid.org/hyperthyroidism-in-pregnancy/",
    "locator": "American Thyroid Association, Hyperthyroidism in Pregnancy หัวข้อ How should hyperthyroidism be treated during pregnancy?"
   }
  ],
  "key": "ple-05-09",
  "prompt": "ผู้รับการรักษาไทรอยด์เป็นพิษพบว่าตั้งครรภ์และคิดจะหยุดยาเอง ควรทำอย่างไร",
  "options": [
   {
    "text": "หยุดยาเองทันทีตลอดครรภ์เพื่อหลีกเลี่ยงผลต่อทารก",
    "rationale": "โรคที่ควบคุมไม่ได้มีความเสี่ยงต่อมารดาและทารกเช่นกัน"
   },
   {
    "text": "ให้ติดต่อทีมรักษาทันทีเพื่อทบทวนระยะครรภ์ ชนิดยา และแผนติดตาม",
    "rationale": "ทั้งภาวะไทรอยด์เป็นพิษที่ควบคุมไม่ได้และยาต้านไทรอยด์อาจมีผลต่อครรภ์ ต้องให้ทีมทบทวนชนิดยา ระยะครรภ์ และผลตรวจโดยเร็ว"
   },
   {
    "text": "เปลี่ยนเป็นไอโอดีนกัมมันตรังสีเพราะรับเพียงครั้งเดียว",
    "rationale": "ไอโอดีนกัมมันตรังสีมีข้อห้ามใช้ระหว่างตั้งครรภ์"
   },
   {
    "text": "ใช้ขนาดยาเดิมต่อไปโดยไม่แจ้งการตั้งครรภ์จนใกล้คลอด",
    "rationale": "การเลือกยาและติดตามฮอร์โมนต้องปรับให้เหมาะกับระยะครรภ์"
   }
  ],
  "correct": 1,
  "clinicalNote": "ทั้งภาวะไทรอยด์เป็นพิษที่ควบคุมไม่ได้และยาต้านไทรอยด์อาจมีผลต่อครรภ์ ต้องให้ทีมทบทวนชนิดยา ระยะครรภ์ และผลตรวจโดยเร็ว",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-05-10": {
  "id": "ple-05-10",
  "sourceId": "ple",
  "title": "ทบทวนยาทดแทนไทรอยด์",
  "pages": "100–101",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 25–32",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "DailyMed · SYNTHROID (levothyroxine sodium), prescribing information",
    "url": "https://www.dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=b9aea421-ae9b-439a-90a3-07a0a50e835d&type=display",
    "locator": "SYNTHROID prescribing information หัวข้อ 2.1 General Administration Information และ 7.1 Drugs Known to Affect Thyroid Hormone Pharmacokinetics ตาราง calcium carbonate และ ferrous sulfate"
   }
  ],
  "key": "ple-05-10",
  "prompt": "ผู้ใช้ levothyroxine มีค่า TSH แปรปรวนหลังเริ่มวิตามินรวมและผลิตภัณฑ์แคลเซียม ควรซักข้อมูลใดก่อนหารือการปรับขนาดยา",
  "options": [
   {
    "text": "เพิ่มขนาด levothyroxine ทุกครั้งที่ TSH แปรปรวนทันที",
    "rationale": "การดูดซึมอาจเปลี่ยนจากการใช้ผลิตภัณฑ์เสริม การแก้ปฏิกิริยาอาจเปลี่ยนความต้องการยา"
   },
   {
    "text": "ตรวจเฉพาะยี่ห้อเครื่องดื่มและไม่ดูฉลากผลิตภัณฑ์เสริม",
    "rationale": "ชื่อสารและเวลาที่ใช้ โดยเฉพาะเหล็กและแคลเซียม เป็นข้อมูลสำคัญ"
   },
   {
    "text": "ให้กิน levothyroxine พร้อมแคลเซียมเพื่อช่วยดูดซึม",
    "rationale": "แคลเซียมอาจลดการดูดซึม levothyroxine"
   },
   {
    "text": "ขอรายชื่อผลิตภัณฑ์ ขนาด และเวลาที่ใช้จริงก่อนหารือการปรับยา",
    "rationale": "เหล็กและแคลเซียมอาจลดการดูดซึม levothyroxine เมื่อกินใกล้กัน ฉลาก SYNTHROID ให้แยกอย่างน้อย 4 ชั่วโมง การถามเวลาที่ใช้จริงช่วยหลีกเลี่ยงการเพิ่มขนาดโดยไม่จำเป็น"
   }
  ],
  "correct": 3,
  "clinicalNote": "เหล็กและแคลเซียมอาจลดการดูดซึม levothyroxine เมื่อกินใกล้กัน ฉลาก SYNTHROID ให้แยกอย่างน้อย 4 ชั่วโมง การถามเวลาที่ใช้จริงช่วยหลีกเลี่ยงการเพิ่มขนาดโดยไม่จำเป็น",
  "issues": [],
  "independentApproval": false
 },
 "ple-05-11": {
  "id": "ple-05-11",
  "sourceId": "ple",
  "title": "ประเมินผลิตภัณฑ์ควบคุมน้ำหนัก",
  "pages": "102–104",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 33–40",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "US FDA · Weight Loss Product Notifications",
    "url": "https://www.fda.gov/drugs/medication-health-fraud-notifications/weight-loss-product-notifications",
    "locator": "FDA Weight Loss Product Notifications บทนำและรายชื่อผลิตภัณฑ์ที่ตรวจพบส่วนประกอบยาแอบแฝง"
   }
  ],
  "key": "ple-05-11",
  "prompt": "ผู้มีโรคร่วมขอนำยาควบคุมน้ำหนักที่ซื้อออนไลน์มาใช้ร่วมกับยาประจำ แต่ฉลากอ่านไม่ชัด ควรทำอย่างไร",
  "options": [
   {
    "text": "แนะนำให้งดเริ่มผลิตภัณฑ์ที่ระบุไม่ได้ ตรวจฉลากและข้อมูลเตือนภัย และทบทวนยาประจำก่อนพิจารณาทางเลือก",
    "rationale": "ผลิตภัณฑ์ที่ระบุส่วนประกอบไม่ได้ไม่ควรเริ่มใช้ ผลิตภัณฑ์ลดน้ำหนักบางชนิดมีสารยาแอบแฝงและการไม่อยู่ในรายชื่อเตือนไม่ยืนยันความปลอดภัย"
   },
   {
    "text": "เริ่มจากครึ่งเม็ดเพื่อทดสอบความปลอดภัย",
    "rationale": "ลดปริมาณโดยเดาไม่ได้ระบุว่าสารใดอยู่ในผลิตภัณฑ์หรือมีข้อห้ามใด"
   },
   {
    "text": "ค้นไม่พบชื่อในหน้าเตือนภัยแล้วอนุญาตให้ใช้ทันที",
    "rationale": "รายชื่อแจ้งเตือนไม่ครอบคลุมผลิตภัณฑ์ทุกชนิดในท้องตลาด"
   },
   {
    "text": "ถือว่าปลอดภัยถ้าผู้ขายระบุว่าเป็นธรรมชาติ",
    "rationale": "คำโฆษณาไม่ยืนยันความบริสุทธิ์หรือการไม่มีสารยาแอบแฝง"
   }
  ],
  "correct": 0,
  "clinicalNote": "ผลิตภัณฑ์ที่ระบุส่วนประกอบไม่ได้ไม่ควรเริ่มใช้ ผลิตภัณฑ์ลดน้ำหนักบางชนิดมีสารยาแอบแฝงและการไม่อยู่ในรายชื่อเตือนไม่ยืนยันความปลอดภัย",
  "issues": [],
  "independentApproval": false
 },
 "ple-05-12": {
  "id": "ple-05-12",
  "sourceId": "ple",
  "title": "ภาพโครงสร้างยาเบาหวานคนละชุด",
  "pages": "92–95",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ตรวจสอบภาพและหลักฐาน",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 1, 6–10 · PDF หน้า 92–95",
  "status": "needs-review",
  "verification": "needs-review",
  "refs": [
   {
    "title": "NIH PubChem · Search by Chemical Structure or Formula",
    "url": "https://pubchem.ncbi.nlm.nih.gov/docs/structure-search",
    "locator": "Starting Points · Identity search using a chemical structure; ใช้เทียบเอกลักษณ์โครงสร้างภายหลังจัดทำภาพใหม่"
   }
  ],
  "key": "ple-05-12",
  "prompt": "ก่อนสร้างโจทย์จำแนกยาลดน้ำตาลใหม่ ผู้ตรวจจะจัดชุดภาพอย่างไรเพื่อหลีกเลี่ยงการนำตัวเลือกจากคนละข้อมาใช้ร่วมกัน?",
  "options": [
   {
    "text": "แยกชุดภาพหน้า 95",
    "rationale": "จุดทวนสอบสำหรับผู้ตรวจอิสระ เพื่อตรวจว่าข้อมูลของข้อหนึ่งไม่ถูกนำมาโยงกับอีกข้อ"
   },
   {
    "text": "จับคู่สถานการณ์หน้า 93 กับภาพหน้า 94",
    "rationale": "จุดทวนสอบสำหรับอาจารย์ผู้ออกข้อใหม่ เพื่อลดความคลาดเคลื่อนเมื่อวางคำถามเทียบกับภาพ"
   },
   {
    "text": "จำแนกภาพหน้า 92",
    "rationale": "จุดทวนสอบสำหรับอาจารย์ผู้ออกข้อใหม่ เพื่อระบุว่าผู้เรียนต้องสังเกตลักษณะใด"
   },
   {
    "text": "ทวนชื่อสามัญกับภาพที่จะใช้จริง",
    "rationale": "จุดทวนสอบก่อนใช้จริง เพื่อยืนยันความชัดเจนของสื่อและความเป็นคำตอบเดียวในโจทย์ใหม่"
   }
  ],
  "correct": null,
  "clinicalNote": "หน้า 92 มีภาพพร้อมรอยวง หน้า 94 เป็นตัวเลือกที่ต่อจากหน้า 93 และหน้า 95 เป็นอีกข้อ รอยเขียนมือไม่ยืนยันการจำแนกยาหรือกุญแจคำตอบของแบบฝึกใหม่",
  "issues": [
   "ตรวจเอกสารต้นฉบับจากภาพจริงแล้ว ภาพอ่านได้",
   "รอภาพใหม่ที่มีสิทธิ์ใช้และการตรวจจับคู่โจทย์กับตัวเลือกโดยอาจารย์อิสระก่อนกำหนดเฉลย",
   "ไม่คัดลอกภาพ ตัวอักษรเฉลย หรือหมายเหตุเขียนมือจากต้นฉบับ"
  ],
  "independentApproval": false
 },
 "ple-05-13": {
  "id": "ple-05-13",
  "sourceId": "ple",
  "title": "แปลผลต่อมไทรอยด์จากข้อมูลไม่ครบ",
  "pages": "101",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 29–32",
  "status": "needs-review",
  "verification": "needs-review",
  "refs": [],
  "key": "ple-05-13",
  "prompt": "ร่างหัวข้อนี้ยังขาดข้อมูลที่ใช้แปลผลค่าไทรอยด์ในบริบทของผู้ป่วย จึงรอการกำหนดสถานการณ์และตรวจเกณฑ์การแปลผล",
  "options": [
   {
    "text": "ขอข้อมูลแล็บ หน่วย ค่าอ้างอิง และอาการก่อนสรุปภาพรวมของไทรอยด์",
    "rationale": "การเว้นกุญแจคำตอบไว้ทำให้ผู้ตรวจสอบสามารถทวนข้อมูลตั้งต้นและเอกสารเฉพาะได้ก่อนนำชุดนี้ไปใช้ให้คะแนน"
   },
   {
    "text": "เดาตามลำดับตัวเลือกในหน้าถัดไป",
    "rationale": "ตำแหน่งตัวเลือกไม่ยืนยันข้อเท็จจริงของภาพหรือข้อมูลที่หาย"
   },
   {
    "text": "ยึดรอยขีดเขียนของผู้อ่านเป็นมติวิชาการ",
    "rationale": "เครื่องหมายส่วนบุคคลไม่มีหลักฐานว่าผ่านการตรวจสอบหรือมาจากเฉลยที่ถูกต้อง"
   },
   {
    "text": "ใช้ตัวหนังสือที่ยังอ่านได้สรุปข้อมูลที่หายไป",
    "rationale": "การถอดคำไม่สมบูรณ์อาจเปลี่ยนสารหรือเงื่อนไขโจทย์"
   }
  ],
  "correct": null,
  "clinicalNote": "รอข้อมูลบริบทที่ทำให้แปลผลได้ ได้แก่ ค่าที่วัดได้ หน่วย ช่วงอ้างอิง สถานะการตั้งครรภ์หรือการรักษา และ free T4 เมื่อจำเป็น จึงยังไม่กำหนดคำตอบวินิจฉัย",
  "issues": [
   "ระงับการให้คะแนน ต้องทวนภาพ ข้อมูลตั้งต้น หรือหลักฐานเฉพาะก่อนกำหนดกุญแจคำตอบ",
   "รอข้อมูลบริบทที่ทำให้แปลผลได้ ได้แก่ ค่าที่วัดได้ หน่วย ช่วงอ้างอิง สถานะการตั้งครรภ์หรือการรักษา และ free T4 เมื่อจำเป็น จึงยังไม่กำหนดคำตอบวินิจฉัย"
  ],
  "independentApproval": false
 },
 "ple-06-01": {
  "id": "ple-06-01",
  "sourceId": "ple",
  "title": "ปวดข้อระหว่างใช้ยาหัวใจ",
  "pages": "114–115",
  "topic": "กระดูกและข้อ",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 6 กระดูกและข้อ · ข้อ 1–3",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG226 · Osteoarthritis in over 16s",
    "url": "https://www.nice.org.uk/guidance/ng226/chapter/Recommendations",
    "locator": "NICE NG226 ข้อ 1.4.4 Oral NSAIDs ปัจจัยเสี่ยงของทางเดินอาหาร ไต ตับ หัวใจ ยาที่ใช้ และโรคร่วม"
   }
  ],
  "key": "ple-06-01",
  "prompt": "ผู้มีข้อเข่าเสื่อมใช้ยารักษาโรคหัวใจหลายรายการ ต้องการซื้อ NSAID ชนิดกินเพิ่ม ทางเลือกใดช่วยประเมินความปลอดภัยก่อนใช้",
  "options": [
   {
    "text": "ดูเพียงว่าเคยใช้แล้วไม่แสบท้อง",
    "rationale": "การไม่แสบท้องไม่ได้ยืนยันว่าไม่มีความเสี่ยงเลือดออกหรือไตเสื่อม"
   },
   {
    "text": "ให้ยาป้องกันกระเพาะแล้วถือว่าปลอดภัยกับไตและหัวใจด้วย",
    "rationale": "การป้องกันทางเดินอาหารไม่ได้แก้พิษต่อไตหรือภาวะคั่งน้ำ"
   },
   {
    "text": "ตรวจรายชื่อยา โรคร่วม และความเสี่ยงที่เปลี่ยนไปก่อนเสนอทางเลือกลดปวด",
    "rationale": "ยาต้านเกล็ดเลือดหรือยาต้านการแข็งตัวเพิ่มความกังวลเรื่องเลือดออก ส่วนโรคไตหรือหัวใจล้มเหลวเปลี่ยนความเหมาะสมของ NSAID จึงต้องตรวจยาจริงก่อนแนะนำชนิดรับประทาน"
   },
   {
    "text": "เลือกยาต้านอักเสบชนิดกินสองตัวขนาดต่ำพร้อมกัน",
    "rationale": "การใช้ NSAID ซ้ำเพิ่มความเสี่ยงโดยทั่วไปไม่เพิ่มประโยชน์เท่าที่ควร"
   }
  ],
  "correct": 2,
  "clinicalNote": "ยาต้านเกล็ดเลือดหรือยาต้านการแข็งตัวเพิ่มความกังวลเรื่องเลือดออก ส่วนโรคไตหรือหัวใจล้มเหลวเปลี่ยนความเหมาะสมของ NSAID จึงต้องตรวจยาจริงก่อนแนะนำชนิดรับประทาน",
  "issues": [],
  "independentApproval": false
 },
 "ple-06-02": {
  "id": "ple-06-02",
  "sourceId": "ple",
  "title": "กระดูกหักจากการล้มในบ้าน",
  "pages": "114–116",
  "topic": "กระดูกและข้อ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 6 กระดูกและข้อ · ข้อ 4–10",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NOGG · Clinical guideline for the prevention and treatment of osteoporosis (2024)",
    "url": "https://www.nogg.org.uk/sites/nogg/download/NOGG-Guideline-2024.pdf?v5=#page=46",
    "locator": "NOGG 2024 หมวด 9 Models of care for fracture prevention และหัวข้อ Fracture liaison services ประเมินความเสี่ยงหักซ้ำและการล้มหลัง fragility fracture"
   }
  ],
  "key": "ple-06-02",
  "prompt": "ผู้สูงวัยสะโพกหักเมื่อหกล้มระดับพื้นและรักษากระดูกหักแล้ว ประเด็นใดควรส่งต่อเพื่อติดตาม",
  "options": [
   {
    "text": "แนะนำให้อยู่นิ่งบนเตียงระยะยาวเพื่อลดโอกาสล้ม",
    "rationale": "การไม่เคลื่อนไหวทำให้กำลังกล้ามเนื้อลดลง การฟื้นฟูควรออกแบบตามสมรรถภาพ"
   },
   {
    "text": "ติดตามเฉพาะแผลผ่าตัดเพราะกระดูกถูกยึดแล้ว",
    "rationale": "การซ่อมกระดูกตำแหน่งเดิมไม่ได้แก้ความเสี่ยงกระดูกหักตำแหน่งใหม่"
   },
   {
    "text": "ประเมินความเสี่ยงกระดูกหักซ้ำ ประวัติการล้ม และยาที่อาจเพิ่มความเสี่ยง",
    "rationale": "สะโพกหักจากการล้มระดับพื้นเป็นสัญญาณความเปราะบางของกระดูก ความเสี่ยงหักซ้ำสูงในช่วงแรกหลังเหตุการณ์ ควรประสานประเมินกระดูกและป้องกันการล้มต่อเนื่อง"
   },
   {
    "text": "รอจนหักอีกครั้งจึงประเมินมวลกระดูกและความเสี่ยงล้ม",
    "rationale": "กระดูกสะโพกหักจากแรงต่ำครั้งนี้เพียงพอให้เริ่มกระบวนการป้องกันหักซ้ำ"
   }
  ],
  "correct": 2,
  "clinicalNote": "สะโพกหักจากการล้มระดับพื้นเป็นสัญญาณความเปราะบางของกระดูก ความเสี่ยงหักซ้ำสูงในช่วงแรกหลังเหตุการณ์ ควรประสานประเมินกระดูกและป้องกันการล้มต่อเนื่อง",
  "issues": [],
  "independentApproval": false
 },
 "ple-06-03": {
  "id": "ple-06-03",
  "sourceId": "ple",
  "title": "เกาต์กำเริบซ้ำ",
  "pages": "116–118",
  "topic": "กระดูกและข้อ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 6 กระดูกและข้อ · ข้อ 11–15",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Gout: diagnosis and management",
    "url": "https://www.nice.org.uk/guidance/ng219/resources/gout-diagnosis-and-management-pdf-66143783599045#page=11",
    "locator": "NICE NG219 หมวด 1.3 Follow-up after a gout flare และ 1.5 Long-term management of gout ข้อ 1.5.1 กรณีกำเริบหลายครั้ง"
   }
  ],
  "key": "ple-06-03",
  "prompt": "ผู้มีประวัติเกาต์ซ้ำกลับมาติดตามหลังข้อหายบวม ควรนำข้อมูลใดไปหารือเรื่องการรักษาระยะยาว",
  "options": [
   {
    "text": "ใช้ระดับความปวดวันนี้เป็นเป้าหมายเดียวของการลดยูเรต",
    "rationale": "การป้องกันระยะยาวต้องติดตามยูเรตและผลทางคลินิกร่วมกัน"
   },
   {
    "text": "ทบทวนเฉพาะอาหารโดยไม่ถามโรคไตหรือยาประจำ",
    "rationale": "โรคไต ยาที่ใช้อยู่ และความถี่กำเริบมีผลต่อข้อบ่งชี้และทางเลือกรักษา"
   },
   {
    "text": "ตัดสินว่าโรคหายขาดเพราะวันนี้ข้อไม่ปวด",
    "rationale": "ช่วงระหว่างการกำเริบอาจไม่มีอาการแม้ยังเสี่ยงกำเริบซ้ำ"
   },
   {
    "text": "ประเมินความถี่การกำเริบ โรคร่วม และระดับยูเรตในการติดตาม",
    "rationale": "หลังอาการสงบเป็นจังหวะทบทวนจำนวนครั้งที่กำเริบ ค่ายูเรต ไต โรคร่วมและยาเดิม เพื่อหารือการรักษาลดยูเรตและการติดตามตามเป้าหมาย"
   }
  ],
  "correct": 3,
  "clinicalNote": "หลังอาการสงบเป็นจังหวะทบทวนจำนวนครั้งที่กำเริบ ค่ายูเรต ไต โรคร่วมและยาเดิม เพื่อหารือการรักษาลดยูเรตและการติดตามตามเป้าหมาย",
  "issues": [],
  "independentApproval": false
 },
 "ple-06-04": {
  "id": "ple-06-04",
  "sourceId": "ple",
  "title": "ข้ออักเสบและการติดตามยา",
  "pages": "122–123",
  "topic": "กระดูกและข้อ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 6 กระดูกและข้อ · ข้อ 16–34",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Methotrexate monitoring – NHS SPS - Specialist Pharmacy Service – The first stop for professional medicines advice",
    "url": "https://sps.nhs.uk/monitorings/methotrexate-monitoring/",
    "locator": "NHS SPS Methotrexate monitoring หัวข้อ After started or dose changed — Rheumatology patients และ Ongoing once stable — Rheumatology patients"
   }
  ],
  "key": "ple-06-04",
  "prompt": "ผู้รับ methotrexate สำหรับข้ออักเสบมารับยาต่อเนื่องแต่ไม่มีผลตรวจติดตาม ควรตรวจอะไร",
  "options": [
   {
    "text": "ตรวจวันและผลเม็ดเลือด การทำงานของตับและไตตามแผนติดตาม",
    "rationale": "methotrexate อาจกระทบเม็ดเลือดและตับ การทำงานของไตมีผลต่อการกำจัดยา ต้องทวนเวลาของผลตรวจ แนวโน้มและแผนตามระยะของการรักษา"
   },
   {
    "text": "อาศัยว่าไม่มีคลื่นไส้จึงไม่ต้องตรวจเลือด",
    "rationale": "ความผิดปกติทางห้องปฏิบัติการอาจเกิดโดยไม่มีอาการเตือน"
   },
   {
    "text": "รอตรวจเม็ดเลือดเมื่อมีจ้ำเลือดแล้วเท่านั้น",
    "rationale": "การตรวจตามกำหนดช่วยพบความผิดปกติก่อนเกิดภาวะแทรกซ้อน"
   },
   {
    "text": "ดูผลยูเรตเพียงค่าเดียวแล้วจ่ายต่อ",
    "rationale": "ยูเรตไม่ใช่การติดตามพิษต่อไขกระดูก ตับ หรือการขับ methotrexate"
   }
  ],
  "correct": 0,
  "clinicalNote": "methotrexate อาจกระทบเม็ดเลือดและตับ การทำงานของไตมีผลต่อการกำจัดยา ต้องทวนเวลาของผลตรวจ แนวโน้มและแผนตามระยะของการรักษา",
  "issues": [],
  "independentApproval": false
 },
 "ple-06-05": {
  "id": "ple-06-05",
  "sourceId": "ple",
  "title": "เลือกยาบรรเทาปวดในวัยสูงอายุ",
  "pages": "123–125",
  "topic": "กระดูกและข้อ",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 6 กระดูกและข้อ · ข้อ 35–40",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG226 · Osteoarthritis in over 16s",
    "url": "https://www.nice.org.uk/guidance/ng226/chapter/Recommendations",
    "locator": "NICE NG226 ข้อ 1.4.2–1.4.4 ยาทา NSAID ในข้อเข่าเสื่อม และการพิจารณายากินเมื่อยาทาไม่เหมาะหรือไม่ได้ผล"
   }
  ],
  "key": "ple-06-05",
  "prompt": "ผู้สูงวัยเป็นข้อเข่าเสื่อม ใช้ยาหัวใจหลายชนิด และขอยาแก้ปวดชนิดกินเดียวกับเพื่อน ระหว่างทบทวนการรักษาควรให้ความสำคัญกับข้อใด",
  "options": [
   {
    "text": "ให้ซื้อยารูปแบบเดิมทุกเดือนโดยไม่ทบทวนผล",
    "rationale": "ต้องประเมินว่าลดปวดและช่วยทำกิจกรรมได้หรือไม่ รวมถึงผลไม่พึงประสงค์"
   },
   {
    "text": "เริ่มยากินของคนรู้จักเพราะเป็นข้อเข่าเสื่อมเหมือนกัน",
    "rationale": "ชื่อยา ขนาด โรคประจำตัวและยาร่วมของแต่ละคนอาจต่างกัน"
   },
   {
    "text": "ใช้ยากินทันทีโดยไม่ทบทวนวิธีเฉพาะที่หรือประวัติเลือดออก",
    "rationale": "ทางเลือกเฉพาะที่และความเสี่ยงจากยากินควรได้รับการพิจารณาก่อน"
   },
   {
    "text": "ตรวจยาเดิมและความเสี่ยงจากยากิน แล้วพิจารณาวิธีเฉพาะที่ เช่น NSAID ชนิดทาตามความเหมาะสม",
    "rationale": "ในข้อเข่าเสื่อม NICE เสนอ NSAID ชนิดทาเป็นทางเลือกก่อนยากินที่เหมาะสมกับรายนั้น การเลือกรูปแบบยาและระยะใช้ต้องทวนยาเดิม โรคร่วมและเป้าหมายการทำกิจกรรม"
   }
  ],
  "correct": 3,
  "clinicalNote": "ในข้อเข่าเสื่อม NICE เสนอ NSAID ชนิดทาเป็นทางเลือกก่อนยากินที่เหมาะสมกับรายนั้น การเลือกรูปแบบยาและระยะใช้ต้องทวนยาเดิม โรคร่วมและเป้าหมายการทำกิจกรรม",
  "issues": [],
  "independentApproval": false
 },
 "ple-06-06": {
  "id": "ple-06-06",
  "sourceId": "ple",
  "title": "ข้ออักเสบหลายข้อที่นิ้วมือ",
  "pages": "118, 122–123",
  "topic": "กระดูกและข้อ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 6 กระดูกและข้อ · ข้อ 17",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Recommendations | Rheumatoid arthritis in adults: management | Guidance | NICE",
    "url": "https://www.nice.org.uk/guidance/ng100/chapter/Recommendations",
    "locator": "NICE NG100 ข้อ 1.1.1 Referral from primary care ผู้มี persistent synovitis โดยเฉพาะข้อเล็กหรือหลายข้อ แม้ผลเลือดปกติ"
   }
  ],
  "key": "ple-06-06",
  "prompt": "ผู้ใหญ่มีข้อนิ้วมือหลายข้อบวมแบบเยื่อบุข้ออักเสบต่อเนื่องและฝืดตอนเช้ามาหลายสัปดาห์ ผลตรวจเบื้องต้นไม่พบการอักเสบสูง ควรทำอย่างไร",
  "options": [
   {
    "text": "บันทึกลักษณะข้อและส่งประเมินโดยอายุรแพทย์โรคข้ออย่างเร่งด่วน แม้ผลตรวจเบื้องต้นไม่สูง",
    "rationale": "ข้อนิ้วบวมต่อเนื่องและข้อฝืดตอนเช้าอาจเป็นข้ออักเสบเรื้อรัง การส่งอายุรแพทย์โรคข้อโดยเร็วมีความสำคัญ แม้ ESR/CRP ปกติหรือ rheumatoid factor เป็นลบ"
   },
   {
    "text": "ถือว่าเป็นข้อเสื่อมเสมอเพราะเป็นมานาน",
    "rationale": "การอักเสบที่ข้อเล็กหลายข้อและฝืดตอนเช้าต้องประเมินสาเหตุอื่น"
   },
   {
    "text": "รอ rheumatoid factor เป็นบวกก่อนจึงส่งต่อ",
    "rationale": "ผลลบไม่ตัดข้ออักเสบรูมาตอยด์ และการรออาจชะลอการรักษา"
   },
   {
    "text": "จ่ายยาแก้ปวดต่อทุกเดือนจนมีข้อผิดรูปก่อนส่งต่อ",
    "rationale": "ข้อผิดรูปอาจเกิดหลังความเสียหายที่ป้องกันได้ การประเมินไม่ควรรอถึงระยะนั้น"
   }
  ],
  "correct": 0,
  "clinicalNote": "ข้อนิ้วบวมต่อเนื่องและข้อฝืดตอนเช้าอาจเป็นข้ออักเสบเรื้อรัง การส่งอายุรแพทย์โรคข้อโดยเร็วมีความสำคัญ แม้ ESR/CRP ปกติหรือ rheumatoid factor เป็นลบ",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-01": {
  "id": "ple-07-01",
  "sourceId": "ple",
  "title": "ผื่นเรื้อรังที่ไรผม",
  "pages": "133",
  "topic": "ผิวหนัง",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 1–3",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "MHRA · Topical corticosteroids and withdrawal reactions",
    "locator": "About topical steroids — potency, face and eyelids",
    "url": "https://www.gov.uk/guidance/topical-corticosteroids-and-withdrawal-reactions"
   }
  ],
  "key": "ple-07-01",
  "prompt": "ผู้มีผื่นซ้ำที่คิ้วนำครีมหลายกระปุกมาโดยฉลากไม่ชัด ควรทวนอะไร",
  "options": [
   {
    "text": "ใช้ครีมที่ไม่ทราบความแรงบริเวณคิ้วต่อเพราะเคยหายคัน",
    "rationale": "ผิวหน้ามีความไวต่อผลข้างเคียงของยาทาบางชนิด การหายคันชั่วคราวไม่ยืนยันว่าควรใช้ต่อ"
   },
   {
    "text": "เก็บประวัติตำแหน่ง ระยะเวลา และตรวจชื่อกับความแรงของยาที่ใช้บริเวณใบหน้า",
    "rationale": "บริเวณคิ้วอยู่ใกล้เปลือกตา ผิวบริเวณนี้ไวต่อผลข้างเคียงของสเตียรอยด์ ควรนำบรรจุภัณฑ์หรือฉลากมาระบุตัวตนยาก่อนแนะนำให้ใช้ต่อ"
   },
   {
    "text": "ระบุชนิดผื่นจากคำว่า “คัน” เท่านั้น",
    "rationale": "อาการคันพบได้ทั้งจากการระคาย การแพ้ และโรคผิวหนังอื่น"
   },
   {
    "text": "เปลี่ยนครีมหลายอย่างพร้อมกัน",
    "rationale": "ยากต่อการแยกว่าอะไรทำให้ดีขึ้นหรือระคายมากขึ้น"
   }
  ],
  "correct": 1,
  "clinicalNote": "บริเวณคิ้วอยู่ใกล้เปลือกตา ผิวบริเวณนี้ไวต่อผลข้างเคียงของสเตียรอยด์ ควรนำบรรจุภัณฑ์หรือฉลากมาระบุตัวตนยาก่อนแนะนำให้ใช้ต่อ",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-02": {
  "id": "ple-07-02",
  "sourceId": "ple",
  "title": "ตุ่มรอบปากกับอาการทางตา",
  "pages": "134",
  "topic": "ผิวหนัง",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 4",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Herpes simplex eye infections",
    "locator": "Urgent advice; Treatment for herpes simplex eye infections — same-day eye specialist assessment",
    "url": "https://www.nhs.uk/conditions/herpes-simplex-eye-infections/"
   },
   {
    "title": "NHS · Red eye",
    "locator": "Urgent advice and Immediate action required — pain, light sensitivity and change in sight",
    "url": "https://www.nhs.uk/symptoms/red-eye/"
   }
  ],
  "key": "ple-07-02",
  "prompt": "ผู้มีตุ่มที่ริมฝีปากเริ่มปวดตาและแพ้แสง ควรทำอย่างไร",
  "options": [
   {
    "text": "ให้ใช้ขวดยาหยอดที่เหลือจากครั้งก่อนทันที",
    "rationale": "ยาที่เหลืออาจไม่เหมาะกับสาเหตุปัจจุบันและอาจปนเปื้อน"
   },
   {
    "text": "แนะนำรอดูจนครบหนึ่งสัปดาห์เสมอ",
    "rationale": "ตาแดงที่ปวดหรือการมองเห็นเปลี่ยนต้องประเมินก่อนถึงวันนัด"
   },
   {
    "text": "จัดให้ได้รับการตรวจโดยจักษุแพทย์ภายในวันเดียวกัน หากการมองเห็นเปลี่ยนไปหรืออาการรุนแรงให้ไปฉุกเฉินทันที",
    "rationale": "แผลริมฝีปากอย่างเดียวระบุสาเหตุของอาการตาไม่ได้ อาการปวดตาร่วมกับแพ้แสงต้องประเมินกระจกตาอย่างเร่งด่วน"
   },
   {
    "text": "ทายาสำหรับริมฝีปากบริเวณตาด้วย",
    "rationale": "ยาทาผิวหรือริมฝีปากไม่ใช่ยาสำหรับใช้ในตา และไม่ควรทำให้การตรวจตาล่าช้า"
   }
  ],
  "correct": 2,
  "clinicalNote": "แผลริมฝีปากอย่างเดียวระบุสาเหตุของอาการตาไม่ได้ อาการปวดตาร่วมกับแพ้แสงต้องประเมินกระจกตาอย่างเร่งด่วน",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-07-03": {
  "id": "ple-07-03",
  "sourceId": "ple",
  "title": "สิวอักเสบที่รักษาต่อเนื่อง",
  "pages": "134–135",
  "topic": "ผิวหนัง",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 5–6",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG198 · Acne vulgaris",
    "locator": "Recommendations 1.5.11–1.5.12 — antibiotic monotherapy and review at 12 weeks",
    "url": "https://www.nice.org.uk/guidance/ng198/resources/acnevulgaris-management-pdf-66142088866501#page=16"
   }
  ],
  "key": "ple-07-03",
  "prompt": "ผู้ใช้ยาปฏิชีวนะทาสิวเดี่ยว ๆ ต่อเนื่องขอกลับมาใช้หลายเดือนโดยยังไม่ได้ประเมิน ควรทำอย่างไร",
  "options": [
   {
    "text": "ติดตามเฉพาะผิวลอกโดยไม่นับรอยโรคหรือแผลเป็น",
    "rationale": "พลาดข้อมูลความรุนแรงและผลของการรักษาซึ่งใช้กำหนดแผนต่อ"
   },
   {
    "text": "ต่อ clindamycin ทาเดี่ยวโดยดูเฉพาะว่ามีหลอดเดิมมาต่อ",
    "rationale": "การมีหลอดเดิมไม่ได้บอกว่าการใช้ยาปฏิชีวนะเดี่ยวเหมาะหรือโรคตอบสนองดี"
   },
   {
    "text": "ต่อยาปฏิชีวนะชนิดเดิมไม่จำกัดเพราะเคยทนได้",
    "rationale": "ทนยาได้ไม่ยืนยันว่าการใช้เดี่ยวต่อไปเหมาะสม"
   },
   {
    "text": "ทบทวนประสิทธิผลและแผนร่วมที่เหมาะสมกับผู้รักษาเพื่อหลีกเลี่ยงการใช้ยาปฏิชีวนะเดี่ยวต่อเนื่อง",
    "rationale": "แนวทางให้ประเมินผลเมื่อจบการรักษาช่วงแรกประมาณ 12 สัปดาห์ การทบทวนครั้งนี้ครอบคลุมทั้งผล การระคายเคือง และการลดความเสี่ยงเชื้อดื้อยา"
   }
  ],
  "correct": 3,
  "clinicalNote": "แนวทางให้ประเมินผลเมื่อจบการรักษาช่วงแรกประมาณ 12 สัปดาห์ การทบทวนครั้งนี้ครอบคลุมทั้งผล การระคายเคือง และการลดความเสี่ยงเชื้อดื้อยา",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-04": {
  "id": "ple-07-04",
  "sourceId": "ple",
  "title": "สะเก็ดเงินกับแผนยาที่ออกฤทธิ์ทั่วร่างกาย",
  "pages": "135",
  "topic": "ผิวหนัง",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 7–9",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG153 · Psoriasis: assessment and management",
    "locator": "1.5.2.12–1.5.2.16 Methotrexate and risk of hepatotoxicity",
    "url": "https://www.nice.org.uk/guidance/cg153/chapter/Recommendations"
   }
  ],
  "key": "ple-07-04",
  "prompt": "ผู้เป็นสะเก็ดเงินกำลังหารือกับแพทย์เรื่องเริ่ม methotrexate และมีประวัติดื่มแอลกอฮอล์เป็นประจำ ควรรวบรวมข้อมูลใดให้ทีมรักษา",
  "options": [
   {
    "text": "ตรวจเฉพาะว่ามีสะเก็ดที่ศอกครบสองข้างหรือไม่",
    "rationale": "ตำแหน่งผื่นไม่ตอบคำถามเรื่องความปลอดภัยต่อตับของผู้ที่จะใช้ยาระบบ"
   },
   {
    "text": "ดูเฉพาะว่ารับประทานยาได้สะดวกหรือไม่",
    "rationale": "ความสะดวกไม่ครอบคลุมพิษของยาและความจำเป็นในการติดตาม"
   },
   {
    "text": "ประเมินเพียงสัดส่วนผิวที่มีผื่น",
    "rationale": "ความกว้างของผื่นไม่บอกโรคตับและอันตรกิริยาระหว่างยา"
   },
   {
    "text": "ทวนโรคตับ การดื่ม ยาที่ใช้ และแผนติดตามความปลอดภัยก่อนเลือกรักษา",
    "rationale": "แอลกอฮอล์และโรคตับมีผลต่อการประเมินความเสี่ยงต่อตับของ methotrexate ควรรวบรวมประวัติและค่าการทำงานตับก่อนเริ่มและติดตามระหว่างใช้"
   }
  ],
  "correct": 3,
  "clinicalNote": "แอลกอฮอล์และโรคตับมีผลต่อการประเมินความเสี่ยงต่อตับของ methotrexate ควรรวบรวมประวัติและค่าการทำงานตับก่อนเริ่มและติดตามระหว่างใช้",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-05": {
  "id": "ple-07-05",
  "sourceId": "ple",
  "title": "ผื่นที่เท้าในคนใส่รองเท้าปิด",
  "pages": "135–136",
  "topic": "ผิวหนัง",
  "skill": "ให้คำแนะนำและลดการเกิดซ้ำ",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 10–11",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Athlete’s foot",
    "locator": "How you can treat athlete’s foot yourself; How to prevent athlete’s foot",
    "url": "https://www.nhs.uk/conditions/Athletes-foot/"
   }
  ],
  "key": "ple-07-05",
  "prompt": "ผู้เล่นกีฬามีผื่นคันซอกเท้าขณะใส่รองเท้าอับชื้น คำแนะนำใดช่วยลดการเกิดซ้ำระหว่างประเมินรักษา",
  "options": [
   {
    "text": "เช็ดซอกเท้าให้แห้ง เปลี่ยนถุงเท้าสะอาด และหลีกเลี่ยงการใช้ผ้าเช็ดเท้าร่วมกัน",
    "rationale": "ความอับชื้นเอื้อต่อเชื้อราที่เท้า การดูแลซอกเท้าและหลีกเลี่ยงใช้ผ้าร่วมกับผู้อื่นช่วยลดทั้งการกลับเป็นซ้ำและการแพร่เชื้อ"
   },
   {
    "text": "ให้ดูแลเฉพาะเวลาคันมาก",
    "rationale": "ความชื้นและแรงเสียดสีคงอยู่แม้คันลดลง"
   },
   {
    "text": "ใช้ผ้าเช็ดเท้าร่วมกันหลังซ้อม",
    "rationale": "อุปกรณ์ที่สัมผัสผิวอาจส่งต่อปัญหาในคนอื่น"
   },
   {
    "text": "เปลี่ยนยาทาแต่ยังใช้ถุงเท้าชื้นคู่เดิมต่อ",
    "rationale": "ความชื้นและการใช้ของร่วมกันเป็นปัจจัยที่ยังแก้ได้แม้รับการรักษาด้วยยา"
   }
  ],
  "correct": 0,
  "clinicalNote": "ความอับชื้นเอื้อต่อเชื้อราที่เท้า การดูแลซอกเท้าและหลีกเลี่ยงใช้ผ้าร่วมกับผู้อื่นช่วยลดทั้งการกลับเป็นซ้ำและการแพร่เชื้อ",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-06": {
  "id": "ple-07-06",
  "sourceId": "ple",
  "title": "บวมและหายใจลำบากหลังใช้ยา",
  "pages": "136",
  "topic": "ผิวหนัง",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 12–14",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Resuscitation Council UK · First Aid Guidelines 2025",
    "locator": "Anaphylaxis — recognition, summoning emergency services and intramuscular adrenaline",
    "url": "https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/first-aid-guidelines"
   }
  ],
  "key": "ple-07-06",
  "prompt": "ผู้รับยามีริมฝีปากบวม หายใจเสียงดัง และรู้สึกจะเป็นลม ควรทำอย่างไร",
  "options": [
   {
    "text": "ให้ยาบรรเทาคันเป็นมาตรการเดียว",
    "rationale": "ยาบรรเทาคันไม่แก้การอุดกั้นทางเดินหายใจหรือภาวะไหลเวียนล้มเหลว"
   },
   {
    "text": "ถามเฉพาะว่ามีผื่นบนใบหน้าหรือไม่แล้วรอดู",
    "rationale": "การบวมและหายใจเสียงดังสำคัญกว่าตำแหน่งของผื่นในการคัดกรองทางเดินหายใจ"
   },
   {
    "text": "รอผลตรวจภูมิแพ้ก่อนเรียกทีมฉุกเฉิน",
    "rationale": "ผลทดสอบไม่จำเป็นสำหรับการรับรู้ภาวะคุกคามชีวิต ณ จุดเกิดเหตุ"
   },
   {
    "text": "เรียกทีมฉุกเฉินทันทีและให้ adrenaline เข้ากล้ามต้นขาด้านนอกโดยผู้มีหน้าที่หรือใช้อุปกรณ์ฉีดอัตโนมัติตามแนวทาง",
    "rationale": "เมื่อบวมร่วมกับหายใจผิดปกติและหน้ามืด ให้ช่วยชีวิตทันที การซักหาสาเหตุหรือให้ยาแก้แพ้ต้องไม่ทำให้ adrenaline ล่าช้า"
   }
  ],
  "correct": 3,
  "clinicalNote": "เมื่อบวมร่วมกับหายใจผิดปกติและหน้ามืด ให้ช่วยชีวิตทันที การซักหาสาเหตุหรือให้ยาแก้แพ้ต้องไม่ทำให้ adrenaline ล่าช้า",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-07-07": {
  "id": "ple-07-07",
  "sourceId": "ple",
  "title": "ผื่นสัมผัสรองเท้าหรือสารใหม่",
  "pages": "137",
  "topic": "ผิวหนัง",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 15–17",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Contact dermatitis: Diagnosis",
    "locator": "Identifying the cause — products, work, hobbies and symptom pattern",
    "url": "https://www.nhs.uk/conditions/contact-dermatitis/diagnosis/"
   }
  ],
  "key": "ple-07-07",
  "prompt": "ผู้มีผื่นคันหลังเปลี่ยนผลิตภัณฑ์ที่สัมผัสผิว ควรเก็บข้อมูลใด",
  "options": [
   {
    "text": "ระบุผลิตภัณฑ์และเวลาสัมผัส เทียบตำแหน่งผื่น และแนะนำหลีกเลี่ยงตัวกระตุ้นที่สงสัย",
    "rationale": "ตำแหน่งที่ผื่นเกิดและเวลาหลังสัมผัสช่วยชี้สิ่งกระตุ้น การหลีกเลี่ยงสิ่งที่สงสัยและติดตามอาการช่วยให้ประเมินเหตุได้แม่นขึ้น"
   },
   {
    "text": "ระบุชนิดผื่นจากคำว่า “คัน” เท่านั้น",
    "rationale": "อาการคันพบได้ทั้งจากการระคาย การแพ้ และโรคผิวหนังอื่น"
   },
   {
    "text": "ทดสอบผลิตภัณฑ์ใหม่ซ้ำที่ผื่นทันที",
    "rationale": "การสัมผัสซ้ำอาจทำให้ระคายหรือแพ้มากขึ้น ควรประเมินตัวกระตุ้นอย่างเป็นระบบ"
   },
   {
    "text": "เปลี่ยนครีมหลายอย่างพร้อมกัน",
    "rationale": "ยากต่อการแยกว่าอะไรทำให้ดีขึ้นหรือระคายมากขึ้น"
   }
  ],
  "correct": 0,
  "clinicalNote": "ตำแหน่งที่ผื่นเกิดและเวลาหลังสัมผัสช่วยชี้สิ่งกระตุ้น การหลีกเลี่ยงสิ่งที่สงสัยและติดตามอาการช่วยให้ประเมินเหตุได้แม่นขึ้น",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-08": {
  "id": "ple-07-08",
  "sourceId": "ple",
  "title": "บาดแผลกับประวัติแพ้เพนิซิลลิน",
  "pages": "138",
  "topic": "ผิวหนัง",
  "skill": "ประเมินและบันทึกประวัติแพ้ยา",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 18–19",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG183 · Drug allergy: diagnosis and management",
    "locator": "1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity",
    "url": "https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16"
   }
  ],
  "key": "ple-07-08",
  "prompt": "ผู้บาดเจ็บมีบัตรแพ้ยาแต่จำไม่ได้ว่าเกิดอาการอะไร ขณะทีมกำลังประเมินแผลควรบันทึกอะไร",
  "options": [
   {
    "text": "ชื่อยาที่สงสัย อาการ เวลาที่เกิดและระดับความรุนแรง พร้อมแจ้งว่าข้อมูลใดยังไม่ทราบ",
    "rationale": "แยกข้อมูลที่ผู้ป่วยจำได้จากข้อมูลที่ต้องตามยืนยัน หากยังบอกสาเหตุของปฏิกิริยาไม่ได้ ให้บันทึกความไม่แน่นอนนั้นไว้ด้วย"
   },
   {
    "text": "ลบการแจ้งแพ้เพราะไม่พบบัตรกระดาษ",
    "rationale": "ควรบันทึกความไม่แน่นอนและสืบประวัติเพิ่มโดยรักษาข้อมูลความปลอดภัยไว้"
   },
   {
    "text": "ใช้สีหรือรูปทรงเม็ดยาแทนชื่อสาร",
    "rationale": "รูปร่างเปลี่ยนตามผู้ผลิตและระบุยาต้องสงสัยไม่ได้แน่นอน"
   },
   {
    "text": "เปลี่ยนสถานะเป็นแพ้ยาปฏิชีวนะทุกตัวเลย",
    "rationale": "ประวัติในบัตรไม่ได้ยืนยันการแพ้ข้ามทุกกลุ่ม ควรระบุเหตุการณ์และตัวยาที่เป็นไปได้"
   }
  ],
  "correct": 0,
  "clinicalNote": "แยกข้อมูลที่ผู้ป่วยจำได้จากข้อมูลที่ต้องตามยืนยัน หากยังบอกสาเหตุของปฏิกิริยาไม่ได้ ให้บันทึกความไม่แน่นอนนั้นไว้ด้วย",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-09": {
  "id": "ple-07-09",
  "sourceId": "ple",
  "title": "ตาปลากับแรงกดที่เท้า",
  "pages": "138–139",
  "topic": "ผิวหนัง",
  "skill": "ให้คำแนะนำและลดการเกิดซ้ำ",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 20–21",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Corns and calluses",
    "locator": "How you can treat corns and calluses yourself — wide shoes, cushions and footwear",
    "url": "https://www.nhs.uk/conditions/corns-and-calluses/"
   }
  ],
  "key": "ple-07-09",
  "prompt": "ผู้ตั้งครรภ์เจ็บจุดเดิมที่เท้าเมื่อสวมรองเท้าหน้าแคบ ต้องการวิธีลดแรงกด ควรแนะนำอะไร",
  "options": [
   {
    "text": "เลือกรักษาจากสีของรอยโรคเพียงอย่างเดียว",
    "rationale": "สีไม่ได้บอกสาเหตุหรือยืนยันว่าปลอดภัยต่อการใช้ผลิตภัณฑ์"
   },
   {
    "text": "ใช้รองเท้าคู่ที่กดจุดเดิมต่อ",
    "rationale": "สาเหตุทางกลยังคงอยู่"
   },
   {
    "text": "ทาสารลอกผิวทันทีตามคำแนะนำของคนรู้จักโดยไม่ถามเรื่องครรภ์",
    "rationale": "การระบุว่าตั้งครรภ์และตรวจรอยโรคมีผลต่อการเลือกวิธีดูแลที่ปลอดภัย"
   },
   {
    "text": "เลือกรองเท้าหน้ากว้างพอดีเท้า ใช้แผ่นรองนุ่มลดแรงกด และขอให้ตรวจหากเจ็บต่อเนื่อง",
    "rationale": "การลดแรงกดและเสียดสีด้วยรองเท้าที่มีพื้นที่ปลายนิ้วเหมาะสมตรงกับปัญหาที่เล่า หากปวดมากหรือรอยโรคไม่ดีขึ้นควรให้ผู้เชี่ยวชาญตรวจ"
   }
  ],
  "correct": 3,
  "clinicalNote": "การลดแรงกดและเสียดสีด้วยรองเท้าที่มีพื้นที่ปลายนิ้วเหมาะสมตรงกับปัญหาที่เล่า หากปวดมากหรือรอยโรคไม่ดีขึ้นควรให้ผู้เชี่ยวชาญตรวจ",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-10": {
  "id": "ple-07-10",
  "sourceId": "ple",
  "title": "เล็บเปลี่ยนสีก่อนใช้ยารับประทาน",
  "pages": "139–140",
  "topic": "ผิวหนัง",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 25–26",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "American Academy of Dermatology · Choosing Wisely",
    "locator": "Oral antifungal therapy for suspected nail fungus — confirm fungal infection first",
    "url": "https://www.aad.org/member/clinical-quality/clinical-care/wisely"
   }
  ],
  "key": "ple-07-10",
  "prompt": "ผู้ใหญ่ขอรับยารับประทานรักษาเชื้อราจากสีเล็บเพียงอย่างเดียว ควรทำอย่างไร",
  "options": [
   {
    "text": "เลือกผลิตภัณฑ์ที่รับประทานนานที่สุด",
    "rationale": "ระยะยาวไม่ยืนยันว่าเลือกข้อบ่งใช้ถูก"
   },
   {
    "text": "ประเมินสาเหตุและตรวจยืนยันการติดเชื้อตามแนวทางก่อนพิจารณายารับประทาน",
    "rationale": "เล็บเปลี่ยนสีมีสาเหตุอื่นได้ การตรวจตัวอย่างเล็บก่อนให้ยาต้านเชื้อราชนิดรับประทานช่วยหลีกเลี่ยงการสัมผัสยาโดยไม่มีข้อบ่งใช้"
   },
   {
    "text": "เริ่มยารับประทานจากสีเล็บเพียงอย่างเดียว",
    "rationale": "การบาดเจ็บและโรคเล็บอื่นอาจมีรูปลักษณ์คล้ายกัน"
   },
   {
    "text": "ยืนยันว่าเล็บสีเหลืองทุกกรณีเป็นเชื้อรา",
    "rationale": "โรคเล็บอื่นหรือการกระแทกอาจทำให้สีและความหนาเปลี่ยนได้เหมือนกัน"
   }
  ],
  "correct": 1,
  "clinicalNote": "เล็บเปลี่ยนสีมีสาเหตุอื่นได้ การตรวจตัวอย่างเล็บก่อนให้ยาต้านเชื้อราชนิดรับประทานช่วยหลีกเลี่ยงการสัมผัสยาโดยไม่มีข้อบ่งใช้",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-11": {
  "id": "ple-07-11",
  "sourceId": "ple",
  "title": "ผื่นคันในคนร่วมบ้าน",
  "pages": "140–141",
  "topic": "ผิวหนัง",
  "skill": "ให้คำแนะนำและลดการเกิดซ้ำ",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 28–30",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "CDC · Preventing Scabies",
    "locator": "Preventing scabies — simultaneous treatment of household members and close contacts; bedding and clothing",
    "url": "https://www.cdc.gov/scabies/prevention/"
   }
  ],
  "key": "ple-07-11",
  "prompt": "หลายคนในบ้านคันกลางคืนและได้รับการวินิจฉัยเป็นหิด การป้องกันกลับเป็นซ้ำเน้นอะไร",
  "options": [
   {
    "text": "ใช้น้ำหอมดับกลิ่นแทนการจัดการเครื่องนอน",
    "rationale": "ไม่จัดการความเสี่ยงการส่งต่อจากสิ่งของ"
   },
   {
    "text": "ประสานการรักษาผู้สัมผัสใกล้ชิดพร้อมกันและดูแลเสื้อผ้าเครื่องนอนตามคำแนะนำ",
    "rationale": "ผู้สัมผัสอาจมีตัวไรแม้ยังไม่คัน หากรักษาคนในบ้านคนละช่วงเวลาอาจติดกลับไปมา ควรประสานรักษาในช่วงเดียวกันและจัดการเสื้อผ้าเครื่องนอนที่เพิ่งใช้"
   },
   {
    "text": "รักษาทีละคนโดยรอให้แต่ละคนมีผื่นชัดก่อน",
    "rationale": "ผู้สัมผัสใกล้ชิดที่ไม่มีอาการในตอนแรกอาจยังเกี่ยวข้องกับการติดซ้ำ"
   },
   {
    "text": "ใช้ยาที่เหลือจากเด็กโตกับทุกคนรวมผู้ตั้งครรภ์ทันที",
    "rationale": "การเลือกยาและวิธีใช้ต้องคำนึงถึงอายุและปัจจัยเฉพาะราย"
   }
  ],
  "correct": 1,
  "clinicalNote": "ผู้สัมผัสอาจมีตัวไรแม้ยังไม่คัน หากรักษาคนในบ้านคนละช่วงเวลาอาจติดกลับไปมา ควรประสานรักษาในช่วงเดียวกันและจัดการเสื้อผ้าเครื่องนอนที่เพิ่งใช้",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-12": {
  "id": "ple-07-12",
  "sourceId": "ple",
  "title": "ผื่นหลายตำแหน่งกับการเลือกยาทา",
  "pages": "141",
  "topic": "ผิวหนัง",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 31–32",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "MHRA · Topical corticosteroids and withdrawal reactions",
    "locator": "About topical steroids — potency, face and eyelids",
    "url": "https://www.gov.uk/guidance/topical-corticosteroids-and-withdrawal-reactions"
   }
  ],
  "key": "ple-07-12",
  "prompt": "ผู้เรียนพบใบสั่งยาทาหลายชนิดแต่ผู้รับยาสลับว่าจะทาบริเวณใด ควรแก้ไขอย่างไร",
  "options": [
   {
    "text": "ให้ผู้รับบริการเลือกใบที่คุ้นเคยเอง",
    "rationale": "ความคุ้นเคยไม่ยืนยันเจตนาผู้สั่งหรือว่ายาที่ขัดกันปลอดภัย"
   },
   {
    "text": "จัดรายการจากชื่อการค้าที่จำได้เท่านั้น",
    "rationale": "ชื่อคล้ายกันอาจเป็นคนละตัวยาหรือความแรงและชื่อเดียวกันอาจมีหลายรูปแบบ"
   },
   {
    "text": "ทำแผนระบุตำแหน่งทา ชื่อยา ความแรง และระยะเวลาตามคำสั่งที่ตรวจสอบแล้ว",
    "rationale": "ผู้รับยาอาจใช้ยาที่แรงเกินไปบนผิวบางหรือใช้ผิดระยะเวลาได้ ควรให้ชี้ตำแหน่งและทวนวิธีใช้แต่ละหลอดตามแผนที่ตรวจสอบแล้ว"
   },
   {
    "text": "บอกให้เลือกครีมตามจำนวนครีมที่เหลือในหลอด",
    "rationale": "ปริมาณครีมที่เหลือไม่ระบุความแรง ตำแหน่ง หรือความถี่ของการทาตามคำสั่ง"
   }
  ],
  "correct": 2,
  "clinicalNote": "ผู้รับยาอาจใช้ยาที่แรงเกินไปบนผิวบางหรือใช้ผิดระยะเวลาได้ ควรให้ชี้ตำแหน่งและทวนวิธีใช้แต่ละหลอดตามแผนที่ตรวจสอบแล้ว",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-13": {
  "id": "ple-07-13",
  "sourceId": "ple",
  "title": "ตุ่มน้ำบริเวณอวัยวะเพศ",
  "pages": "142",
  "topic": "ผิวหนัง",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 33",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "CDC · Diseases characterized by genital, anal, or perianal ulcers",
    "locator": "Diagnostic evaluation of genital ulcers — syphilis tests and HSV NAAT or culture",
    "url": "https://www.cdc.gov/std/treatment-guidelines/genital-ulcers.htm"
   }
  ],
  "key": "ple-07-13",
  "prompt": "ผู้มีแผลตุ่มน้ำบริเวณอวัยวะเพศครั้งแรกต้องการยาตามรูปที่เห็นในอินเทอร์เน็ต ควรทำอะไร",
  "options": [
   {
    "text": "วินิจฉัยจากตำแหน่งตุ่มโดยไม่พิจารณาการตรวจยืนยัน",
    "rationale": "แผลอวัยวะเพศมีหลายสาเหตุ ผลตรวจจากรอยโรคช่วยให้คำแนะนำเฉพาะโรคได้เหมาะกว่า"
   },
   {
    "text": "ส่งประเมินที่คลินิกและพิจารณาการตรวจยืนยันจากรอยโรคตามแนวทาง",
    "rationale": "แผลอวัยวะเพศเกิดจากหลายสาเหตุ การตรวจจากรอยโรคที่ยังมีอยู่ช่วยประเมินเริม และทีมยังต้องพิจารณาการตรวจซิฟิลิสตามบริบท"
   },
   {
    "text": "ใช้ยาทาของคนใกล้ชิดแทนการตรวจ",
    "rationale": "ไม่รู้ชนิดโรคหรือความเหมาะของผลิตภัณฑ์"
   },
   {
    "text": "วินิจฉัยจากภาพอินเทอร์เน็ตที่ดูคล้ายที่สุด",
    "rationale": "ภาพภายนอกไม่ยืนยันเชื้อหรือสาเหตุ"
   }
  ],
  "correct": 1,
  "clinicalNote": "แผลอวัยวะเพศเกิดจากหลายสาเหตุ การตรวจจากรอยโรคที่ยังมีอยู่ช่วยประเมินเริม และทีมยังต้องพิจารณาการตรวจซิฟิลิสตามบริบท",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-14": {
  "id": "ple-07-14",
  "sourceId": "ple",
  "title": "ผื่นพุพองในผู้ใช้ยากันชัก",
  "pages": "142–143",
  "topic": "ผิวหนัง",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 34–36",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Stevens-Johnson syndrome",
    "locator": "Immediate action required — rash, blistering, peeling skin and mouth or eye involvement",
    "url": "https://www.nhs.uk/conditions/stevens-johnson-syndrome/"
   },
   {
    "title": "NICE CG183 · Drug allergy: diagnosis and management",
    "locator": "1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity",
    "url": "https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16"
   }
  ],
  "key": "ple-07-14",
  "prompt": "ผู้ใช้ยากันชักใหม่มีผื่นเจ็บทั่วตัวและแผลในปาก ควรจัดการอย่างไร",
  "options": [
   {
    "text": "ส่งประเมินภาวะแพ้ยาทางผิวหนังรุนแรงฉุกเฉิน พร้อมรายชื่อและวันเริ่มยา",
    "rationale": "ผื่นเจ็บร่วมกับรอยโรคเยื่อบุหลังเริ่มยาอาจเป็นปฏิกิริยารุนแรง ควรส่งฉุกเฉินทันทีและนำรายการยามาช่วยประเมินโดยไม่รอให้ระบุยาต้นเหตุได้ก่อน"
   },
   {
    "text": "นัดทดสอบใช้ยาตัวเดิมด้วยตนเองเพื่อพิสูจน์",
    "rationale": "การสัมผัสซ้ำอาจเป็นอันตราย โดยเฉพาะเมื่อมีสัญญาณรุนแรง"
   },
   {
    "text": "จัดเป็นผื่นแพ้ชนิดไม่รุนแรงจากสีผื่น",
    "rationale": "ระดับความรุนแรงขึ้นกับระบบอวัยวะ อาการทั่วไป และเยื่อบุด้วย"
   },
   {
    "text": "สรุปว่าผื่นจากยาเป็นผลข้างเคียงปกติที่ทนต่อได้",
    "rationale": "การมีไข้และเยื่อบุอักเสบเป็นสัญญาณที่ต้องพิจารณาปฏิกิริยารุนแรง"
   }
  ],
  "correct": 0,
  "clinicalNote": "ผื่นเจ็บร่วมกับรอยโรคเยื่อบุหลังเริ่มยาอาจเป็นปฏิกิริยารุนแรง ควรส่งฉุกเฉินทันทีและนำรายการยามาช่วยประเมินโดยไม่รอให้ระบุยาต้นเหตุได้ก่อน",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-07-15": {
  "id": "ple-07-15",
  "sourceId": "ple",
  "title": "คันหนังศีรษะในเด็กนักเรียน",
  "pages": "143",
  "topic": "ผิวหนัง",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 37",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Head lice and nits",
    "locator": "How to check if someone has head lice; Wet combing",
    "url": "https://www.nhs.uk/conditions/head-lice-and-nits/"
   }
  ],
  "key": "ple-07-15",
  "prompt": "ผู้ปกครองสงสัยเหาเพราะพบจุดขาวบนเส้นผม วิธีช่วยยืนยันคืออะไร",
  "options": [
   {
    "text": "นับจุดสีขาวบนเส้นผมแล้วเริ่มยาทุกคนโดยไม่ตรวจ",
    "rationale": "จุดที่เห็นอาจเป็นไข่เก่าหรือสิ่งตกค้าง ต้องยืนยันว่าเหายังมีชีวิต"
   },
   {
    "text": "ตรวจหาเหาตัวเป็นด้วยหวีซี่ถี่และประเมินคนใกล้ชิด",
    "rationale": "ไข่เก่าหรือรังแคอาจคล้ายสิ่งที่เห็นบนเส้นผม การพบเหาที่มีชีวิตยืนยันว่ามีการติดในปัจจุบัน"
   },
   {
    "text": "ใช้การมีเพื่อนร่วมชั้นเป็นเหาแทนการตรวจเด็ก",
    "rationale": "การสัมผัสเพิ่มโอกาส แต่ยังไม่ยืนยันว่ามีเหาในเด็กคนนี้"
   },
   {
    "text": "สรุปจากสะเก็ดสีขาวทุกชนิด",
    "rationale": "สะเก็ดอาจเป็นรังแคหรือสิ่งตกค้าง"
   }
  ],
  "correct": 1,
  "clinicalNote": "ไข่เก่าหรือรังแคอาจคล้ายสิ่งที่เห็นบนเส้นผม การพบเหาที่มีชีวิตยืนยันว่ามีการติดในปัจจุบัน",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-16": {
  "id": "ple-07-16",
  "sourceId": "ple",
  "title": "ตุ่มผิวขรุขระที่มือ",
  "pages": "143–144",
  "topic": "ผิวหนัง",
  "skill": "ให้คำแนะนำและลดการเกิดซ้ำ",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 38–39",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Warts and verrucas",
    "locator": "How to stop warts and verrucas spreading — avoid picking and sharing personal items",
    "url": "https://www.nhs.uk/conditions/warts-and-verrucas/"
   }
  ],
  "key": "ple-07-16",
  "prompt": "ผู้มีหูดที่มือแกะจนเลือดออกบ่อย คำแนะนำเพื่อลดการแพร่ที่เหมาะคืออะไร",
  "options": [
   {
    "text": "ใช้กรรไกรตัดหูดที่บ้านแล้วนำกรรไกรไปใช้ร่วมกัน",
    "rationale": "ทำให้เกิดเลือดออกหรือแผล และทำให้อุปกรณ์สัมผัสรอยโรค"
   },
   {
    "text": "หลีกเลี่ยงการแกะเกาและแยกอุปกรณ์ที่สัมผัสรอยโรค",
    "rationale": "การแกะหูดทำให้ผิวบาดเจ็บและอาจพาไวรัสไปยังผิวบริเวณอื่นได้ ควรหลีกเลี่ยงใช้ผ้าเช็ดตัวหรือของที่สัมผัสรอยโรคร่วมกัน"
   },
   {
    "text": "ใช้ตะไบเดียวกันกับผิวปกติและรอยโรค",
    "rationale": "เพิ่มโอกาสกระจายไปยังผิวอื่น"
   },
   {
    "text": "แกะจนแบนแล้วข้ามการดูแลแผล",
    "rationale": "การแกะทำให้เลือดออกและเพิ่มโอกาสกระจาย"
   }
  ],
  "correct": 1,
  "clinicalNote": "การแกะหูดทำให้ผิวบาดเจ็บและอาจพาไวรัสไปยังผิวบริเวณอื่นได้ ควรหลีกเลี่ยงใช้ผ้าเช็ดตัวหรือของที่สัมผัสรอยโรคร่วมกัน",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-17": {
  "id": "ple-07-17",
  "sourceId": "ple",
  "title": "ผลิตภัณฑ์ทาผิวซ้ำและไวต่อแสง",
  "pages": "139–140",
  "topic": "ผิวหนัง",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 22–24, 27",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Contact dermatitis: Diagnosis",
    "locator": "Identifying the cause — products, work, hobbies and symptom pattern",
    "url": "https://www.nhs.uk/conditions/contact-dermatitis/diagnosis/"
   },
   {
    "title": "DermNet · Photocontact dermatitis",
    "locator": "How is photocontact dermatitis diagnosed? — temporal association of skin contact and sun exposure",
    "url": "https://dermnetnz.org/topics/photocontact-dermatitis"
   }
  ],
  "key": "ple-07-17",
  "prompt": "ผู้มีฝ้าใช้เครื่องสำอางและยาทาหลายชนิดโดยไม่ทราบส่วนประกอบ และเกิดระคายผิวหลังเริ่มผลิตภัณฑ์ใหม่ ควรเก็บอะไร",
  "options": [
   {
    "text": "ติดตามเฉพาะสีผื่นโดยไม่ถามตำแหน่งสัมผัส",
    "rationale": "สีเพียงอย่างเดียวไม่เชื่อมโยงกับการสัมผัสหรือยา"
   },
   {
    "text": "สันนิษฐานว่าฝ้ากำเริบจึงเพิ่มผลิตภัณฑ์ใหม่อีกชนิดทันที",
    "rationale": "ต้องแยกผื่นระคายกับภาวะเดิมก่อน มิฉะนั้นจะยิ่งยากต่อการระบุต้นเหตุ"
   },
   {
    "text": "เปลี่ยนครีมหลายอย่างพร้อมกัน",
    "rationale": "ยากต่อการแยกว่าอะไรทำให้ดีขึ้นหรือระคายมากขึ้น"
   },
   {
    "text": "บันทึกชื่อผลิตภัณฑ์ วิธีใช้ เวลาเริ่มและอาการที่สัมพันธ์กับการสัมผัส",
    "rationale": "ให้สอบถามด้วยว่าบริเวณที่ผื่นขึ้นสัมผัสแสงแดดหรือไม่ ความสัมพันธ์กับผลิตภัณฑ์ใหม่เป็นเบาะแสและยังไม่พอระบุสารต้นเหตุ"
   }
  ],
  "correct": 3,
  "clinicalNote": "ให้สอบถามด้วยว่าบริเวณที่ผื่นขึ้นสัมผัสแสงแดดหรือไม่ ความสัมพันธ์กับผลิตภัณฑ์ใหม่เป็นเบาะแสและยังไม่พอระบุสารต้นเหตุ",
  "issues": [],
  "independentApproval": false
 },
 "ple-08-01": {
  "id": "ple-08-01",
  "sourceId": "ple",
  "title": "ตาแดงตามัวและโรคต้อหินที่ติดตามภายหลัง",
  "pages": "155",
  "topic": "ตา หู จมูก และคอ",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 1–3",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Red eye",
    "locator": "Urgent advice and Immediate action required — pain, light sensitivity and change in sight",
    "url": "https://www.nhs.uk/symptoms/red-eye/"
   }
  ],
  "key": "ple-08-01",
  "prompt": "ผู้รับยาหยอดตากลับมาด้วยตามัวกว่าเดิมพร้อมตาแดง ควรทำอย่างไร",
  "options": [
   {
    "text": "แนะนำยาหยอดจากโรคต้อหินที่เคยได้โดยไม่ประเมินตามัววันนี้",
    "rationale": "ประวัติต้อหินไม่ได้อธิบายทุกสาเหตุของตาแดงพร้อมการมองเห็นที่เปลี่ยน"
   },
   {
    "text": "ให้ใช้ขวดยาหยอดที่เหลือจากครั้งก่อนทันที",
    "rationale": "ยาที่เหลืออาจไม่เหมาะกับสาเหตุปัจจุบันและอาจปนเปื้อน"
   },
   {
    "text": "แนะนำรอดูจนครบหนึ่งสัปดาห์เสมอ",
    "rationale": "ตาแดงที่ปวดหรือการมองเห็นเปลี่ยนต้องประเมินก่อนถึงวันนัด"
   },
   {
    "text": "ส่งตรวจตาฉุกเฉินทันทีและให้นำยาหยอดที่ใช้ไปด้วย",
    "rationale": "ตาแดงที่การมองเห็นแย่ลงต้องประเมินฉุกเฉิน ยาหยอดที่นำมาช่วยให้ทีมทราบว่ามีการใช้ยาอะไรไปแล้ว"
   }
  ],
  "correct": 3,
  "clinicalNote": "ตาแดงที่การมองเห็นแย่ลงต้องประเมินฉุกเฉิน ยาหยอดที่นำมาช่วยให้ทีมทราบว่ามีการใช้ยาอะไรไปแล้ว",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-08-02": {
  "id": "ple-08-02",
  "sourceId": "ple",
  "title": "ตาแดงข้างเดียวร่วมกับปวดตา",
  "pages": "156–157",
  "topic": "ตา หู จมูก และคอ",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 4–7",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Red eye",
    "locator": "Urgent advice and Immediate action required — pain, light sensitivity and change in sight",
    "url": "https://www.nhs.uk/symptoms/red-eye/"
   }
  ],
  "key": "ple-08-02",
  "prompt": "ผู้มีตาแดงข้างเดียวและขี้ตามาก ขณะนี้เริ่มปวดตาและมองภาพไม่ชัด ควรทำอย่างไร",
  "options": [
   {
    "text": "ส่งตรวจตาฉุกเฉินทันทีเนื่องจากปวดตาและสายตาแย่ลง",
    "rationale": "ขี้ตาไม่ช่วยตัดภาวะรุนแรงเมื่อมีปวดตาและการมองเห็นเปลี่ยน การจ่ายยาเดิมซ้ำอาจทำให้ประเมินช้า"
   },
   {
    "text": "เลือกยาตามสีขี้ตาอย่างเดียว",
    "rationale": "สีของสิ่งคัดหลั่งไม่ตัดกระจกตาบาดเจ็บหรือภาวะคุกคามสายตา"
   },
   {
    "text": "ให้ใช้ขวดยาหยอดที่เหลือจากครั้งก่อนทันที",
    "rationale": "ยาที่เหลืออาจไม่เหมาะกับสาเหตุปัจจุบันและอาจปนเปื้อน"
   },
   {
    "text": "เลือกยาหยอดตามปริมาณขี้ตาโดยไม่ถามการมองเห็น",
    "rationale": "ขี้ตามากไม่ตัดภาวะคุกคามสายตาเมื่อมีปวดตาและตามัว"
   }
  ],
  "correct": 0,
  "clinicalNote": "ขี้ตาไม่ช่วยตัดภาวะรุนแรงเมื่อมีปวดตาและการมองเห็นเปลี่ยน การจ่ายยาเดิมซ้ำอาจทำให้ประเมินช้า",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-08-03": {
  "id": "ple-08-03",
  "sourceId": "ple",
  "title": "อาการทางตาที่เปลี่ยนระหว่างใช้ยา",
  "pages": "157–158",
  "topic": "ตา หู จมูก และคอ",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 8–9",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Red eye",
    "locator": "Urgent advice and Immediate action required — pain, light sensitivity and change in sight",
    "url": "https://www.nhs.uk/symptoms/red-eye/"
   }
  ],
  "key": "ple-08-03",
  "prompt": "ผู้เคยมีตาแดงเล็กน้อยกลับมาด้วยแพ้แสงและตามัว ข้อมูลใดเปลี่ยนระดับความเร่งด่วน",
  "options": [
   {
    "text": "อาการแพ้แสงและการมองเห็นที่เปลี่ยนเป็นเหตุให้ส่งต่อฉุกเฉิน",
    "rationale": "แพ้แสงและการมองเห็นลดลงเป็นสัญญาณอันตรายแม้อาการตาแดงครั้งก่อนจะเล็กน้อย"
   },
   {
    "text": "แนะนำรอดูจนครบหนึ่งสัปดาห์เสมอ",
    "rationale": "ตาแดงที่ปวดหรือการมองเห็นเปลี่ยนต้องประเมินก่อนถึงวันนัด"
   },
   {
    "text": "เลือกยาตามสีขี้ตาอย่างเดียว",
    "rationale": "สีของสิ่งคัดหลั่งไม่ตัดกระจกตาบาดเจ็บหรือภาวะคุกคามสายตา"
   },
   {
    "text": "ให้ใช้คำแนะนำเดิมครั้งที่มีเพียงอาการคันตา",
    "rationale": "อาการเปลี่ยนเป็นแพ้แสงร่วมกับตามัวทำให้การติดตามแบบเดิมไม่เหมาะ"
   }
  ],
  "correct": 0,
  "clinicalNote": "แพ้แสงและการมองเห็นลดลงเป็นสัญญาณอันตรายแม้อาการตาแดงครั้งก่อนจะเล็กน้อย",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-08-04": {
  "id": "ple-08-04",
  "sourceId": "ple",
  "title": "ปวดตารุนแรง เห็นวงรอบไฟ",
  "pages": "159",
  "topic": "ตา หู จมูก และคอ",
  "skill": "คัดกรองต้อหินมุมปิดเฉียบพลัน",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 14–16",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Glaucoma Research Foundation · Allergy and decongestant medications",
    "locator": "Angle-closure and open-angle glaucoma; checking OTC combination products with the eye specialist",
    "url": "https://glaucoma.org/articles/when-people-with-glaucoma-should-avoid-allergy-and-decongestant-medications"
   }
  ],
  "key": "ple-08-04",
  "prompt": "ผู้ใหญ่ที่ไม่เคยมีอาการต้อมาก่อนปวดตารุนแรง เห็นวงรอบดวงไฟและคลื่นไส้ ข้อใดเป็นขั้นตอนถัดไป?",
  "options": [
   {
    "text": "ใช้ผลตรวจตาปีที่แล้วตัดภาวะฉุกเฉิน",
    "rationale": "ผลเดิมไม่สะท้อนความดันตาและการมองเห็นในขณะนี้"
   },
   {
    "text": "เช็ดตาและนัดเมื่อครบสัปดาห์",
    "rationale": "อาการปวดตาร่วมกับเห็นแสงเป็นวงและคลื่นไส้ไม่ควรรอติดตามตามปกติ"
   },
   {
    "text": "ให้ทดลองยาหยอดลดคันแล้วประเมินอีกวัน",
    "rationale": "การตอบสนองต่อยาลดคันไม่ช่วยแยกภาวะเร่งด่วน"
   },
   {
    "text": "ส่งห้องฉุกเฉินหรือจักษุฉุกเฉินทันที พร้อมแจ้งการมองเห็นที่เปลี่ยน",
    "rationale": "ยาลดคัดจมูกหรือยาแก้แพ้บางชนิดอาจกระตุ้นมุมตาปิดเฉียบพลันในผู้ที่มุมตาแคบ จึงต้องทราบชนิดต้อหินและส่วนประกอบจริงก่อนให้คำแนะนำ"
   }
  ],
  "correct": 3,
  "clinicalNote": "ยาลดคัดจมูกหรือยาแก้แพ้บางชนิดอาจกระตุ้นมุมตาปิดเฉียบพลันในผู้ที่มุมตาแคบ จึงต้องทราบชนิดต้อหินและส่วนประกอบจริงก่อนให้คำแนะนำ",
  "issues": [],
  "independentApproval": false
 },
 "ple-08-05": {
  "id": "ple-08-05",
  "sourceId": "ple",
  "title": "ปวดหูและการได้ยินเปลี่ยน",
  "pages": "160",
  "topic": "ตา หู จมูก และคอ",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 17–18",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Ear infections",
    "locator": "Urgent advice — new hearing loss or change in hearing; clinical examination of the ear",
    "url": "https://www.nhs.uk/conditions/ear-infections/"
   }
  ],
  "key": "ple-08-05",
  "prompt": "ผู้มีไข้และปวดหูเริ่มฟังเสียงข้างนั้นไม่ชัด ควรทำอย่างไร",
  "options": [
   {
    "text": "ให้จดเพียงความดังของเสียงที่ไม่ได้ยินแล้วรอนัดเดิม",
    "rationale": "การได้ยินที่เปลี่ยนร่วมกับปวดหูหรือไข้ควรได้รับการประเมินเร่งด่วน"
   },
   {
    "text": "ส่งประเมินหูอย่างเร่งด่วน พร้อมบอกลำดับอาการและการได้ยินที่เปลี่ยน",
    "rationale": "ได้ยินลดลงใหม่ในผู้ที่มีไข้และปวดหูเป็นเหตุให้ตรวจอย่างเร่งด่วน การส่องตรวจช่วยแยกโรคหูชั้นนอกและชั้นกลาง"
   },
   {
    "text": "เลือกขวดยาที่เคยใช้ครั้งก่อนโดยไม่ตรวจหู",
    "rationale": "สาเหตุและสภาพแก้วหูครั้งนี้อาจต่างจากเดิม"
   },
   {
    "text": "ถามเฉพาะว่าลงสระน้ำหรือไม่",
    "rationale": "ประวัติน้ำเข้าหูไม่เพียงพอต่อการแยกสาเหตุและภาวะแทรกซ้อน"
   }
  ],
  "correct": 1,
  "clinicalNote": "ได้ยินลดลงใหม่ในผู้ที่มีไข้และปวดหูเป็นเหตุให้ตรวจอย่างเร่งด่วน การส่องตรวจช่วยแยกโรคหูชั้นนอกและชั้นกลาง",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-08-06": {
  "id": "ple-08-06",
  "sourceId": "ple",
  "title": "ปวดหูหลังสัมผัสน้ำ",
  "pages": "160–161",
  "topic": "ตา หู จมูก และคอ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 19–22",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "AAO-HNSF · Acute Otitis Externa clinical practice guideline",
    "locator": "Key action statements 2 and 7 — tympanic membrane status and non-ototoxic topical preparations",
    "url": "https://www.entnet.org/resource/aao-hnsf-updated-cpg-acute-otitis-externa-press-release-fact-sheet/"
   },
   {
    "title": "NHS · Ear infections",
    "locator": "Urgent advice — new hearing loss or change in hearing; clinical examination of the ear",
    "url": "https://www.nhs.uk/conditions/ear-infections/"
   }
  ],
  "key": "ple-08-06",
  "prompt": "ผู้ว่ายน้ำมีปวดหูและของเหลวไหลออกมา ต้องการใช้ยาหยอดของผู้อื่น ควรทำอย่างไร",
  "options": [
   {
    "text": "ยืมยาหยอดหูจากเพื่อนในสระที่เคยมีอาการคล้ายกัน",
    "rationale": "สภาพแก้วหูและสาเหตุปวดหูอาจต่างกัน ความเหมาะสมของยาจึงเทียบจากอาการอย่างเดียวไม่ได้"
   },
   {
    "text": "ใช้สำลีหรืออุปกรณ์แหย่ลึกเพื่อดูสีสิ่งคัดหลั่ง",
    "rationale": "เสี่ยงบาดเจ็บและไม่สามารถตรวจแก้วหูได้อย่างปลอดภัย"
   },
   {
    "text": "เลือกขวดยาที่เคยใช้ครั้งก่อนโดยไม่ตรวจหู",
    "rationale": "สาเหตุและสภาพแก้วหูครั้งนี้อาจต่างจากเดิม"
   },
   {
    "text": "ให้ตรวจช่องหูและแก้วหูก่อนเลือกยา พร้อมหลีกเลี่ยงการสอดของเข้าไป",
    "rationale": "ถ้าแก้วหูทะลุหรือยังสงสัยว่าทะลุ การเลือกยาหยอดต้องคำนึงถึงพิษต่อหู การตรวจหูก่อนช่วยให้เลือกชนิดยาได้ปลอดภัย"
   }
  ],
  "correct": 3,
  "clinicalNote": "ถ้าแก้วหูทะลุหรือยังสงสัยว่าทะลุ การเลือกยาหยอดต้องคำนึงถึงพิษต่อหู การตรวจหูก่อนช่วยให้เลือกชนิดยาได้ปลอดภัย",
  "issues": [],
  "independentApproval": false
 },
 "ple-08-07": {
  "id": "ple-08-07",
  "sourceId": "ple",
  "title": "ภูมิแพ้กับยาพ่นจมูก",
  "pages": "162–163",
  "topic": "ตา หู จมูก และคอ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 23–28",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Allergic rhinitis",
    "locator": "Causes of allergic rhinitis; How to prevent allergic rhinitis",
    "url": "https://www.nhs.uk/conditions/allergic-rhinitis/"
   },
   {
    "title": "King’s College Hospital NHS Foundation Trust · How to use your nasal spray",
    "locator": "Patient information leaflet, p. 1 — preparation, positioning and spray technique",
    "url": "https://www.kch.nhs.uk/wp-content/uploads/2023/01/pl-058.3-nasal-spray.pdf#page=1"
   }
  ],
  "key": "ple-08-07",
  "prompt": "ผู้เข้ารับการติดตามอาการจามคัดจมูกคุมไม่ได้และหยุดยาพ่นเมื่อดีขึ้น ควรทวนอะไร",
  "options": [
   {
    "text": "พ่นเฉพาะเมื่อคัดมากโดยไม่ตรวจชนิดยาที่พ่น",
    "rationale": "ยาพ่นจมูกมีบทบาทและวิธีใช้ต่างกัน ต้องตรวจชื่อยาและการใช้จริง"
   },
   {
    "text": "ถามการสัมผัสสิ่งกระตุ้นและวิธีใช้ยาจริงก่อนปรับแผน",
    "rationale": "สิ่งกระตุ้นที่ยังสัมผัสและเทคนิคพ่นที่คลาดเคลื่อนอาจอธิบายอาการที่ยังคุมไม่ได้ ให้ผู้รับยาแสดงวิธีพ่นและบอกความถี่ที่ใช้จริง"
   },
   {
    "text": "เปลี่ยนยาแก้แพ้ทุกครั้งโดยไม่เก็บประวัติ",
    "rationale": "อาจพลาดสิ่งกระตุ้นที่ลดได้หรือการใช้ยาที่คลาดเคลื่อน"
   },
   {
    "text": "สรุปว่าติดเชื้อแบคทีเรียเมื่อมีน้ำมูก",
    "rationale": "น้ำมูกและจามเพียงอย่างเดียวไม่ยืนยันการติดเชื้อที่ต้องใช้ยาปฏิชีวนะ"
   }
  ],
  "correct": 1,
  "clinicalNote": "สิ่งกระตุ้นที่ยังสัมผัสและเทคนิคพ่นที่คลาดเคลื่อนอาจอธิบายอาการที่ยังคุมไม่ได้ ให้ผู้รับยาแสดงวิธีพ่นและบอกความถี่ที่ใช้จริง",
  "issues": [],
  "independentApproval": false
 },
 "ple-08-08": {
  "id": "ple-08-08",
  "sourceId": "ple",
  "title": "ไซนัสอักเสบกับประวัติแพ้ยา",
  "pages": "164",
  "topic": "ตา หู จมูก และคอ",
  "skill": "ประเมินและบันทึกประวัติแพ้ยา",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 29–30",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG183 · Drug allergy: diagnosis and management",
    "locator": "1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity",
    "url": "https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16"
   }
  ],
  "key": "ple-08-08",
  "prompt": "ทีมกำลังเลือกยาสำหรับผู้มีอาการไซนัสที่มีคำว่าแพ้ยาบนใบส่งตัว ควรตรวจสอบอะไร",
  "options": [
   {
    "text": "ลงบันทึกว่าแพ้ยาทุกชนิดในกลุ่มทันที",
    "rationale": "การห้ามทั้งกลุ่มโดยไม่ทราบปฏิกิริยาอาจตัดทางเลือกโดยไม่มีเหตุผล"
   },
   {
    "text": "ตีความคำว่าแพ้ Penicillin ว่าเป็น anaphylaxis ทุกราย",
    "rationale": "ประวัติผื่นช้า อาการข้างเคียง และปฏิกิริยาทันทีมีนัยต่อการเลือกยาต่างกัน"
   },
   {
    "text": "ใช้สีหรือรูปทรงเม็ดยาแทนชื่อสาร",
    "rationale": "รูปร่างเปลี่ยนตามผู้ผลิตและระบุยาต้องสงสัยไม่ได้แน่นอน"
   },
   {
    "text": "ซักชื่อยา ลักษณะอาการและเวลาที่เกิดก่อนส่งข้อมูลในการเลือกยา",
    "rationale": "ชื่อยาที่เคยได้รับ ลักษณะปฏิกิริยาและเวลาหลังใช้ช่วยทีมแยกอาการไม่พึงประสงค์จากการแพ้ การมีข้อความว่าแพ้ยาบนใบส่งตัวเพียงอย่างเดียวยังเลือกยาทดแทนไม่ได้"
   }
  ],
  "correct": 3,
  "clinicalNote": "ชื่อยาที่เคยได้รับ ลักษณะปฏิกิริยาและเวลาหลังใช้ช่วยทีมแยกอาการไม่พึงประสงค์จากการแพ้ การมีข้อความว่าแพ้ยาบนใบส่งตัวเพียงอย่างเดียวยังเลือกยาทดแทนไม่ได้",
  "issues": [],
  "independentApproval": false
 },
 "ple-08-09": {
  "id": "ple-08-09",
  "sourceId": "ple",
  "title": "คัดจมูกมากขึ้นหลังพ่นยาบ่อย",
  "pages": "165",
  "topic": "ตา หู จมูก และคอ",
  "skill": "แยกภาวะคัดจมูกจากยา",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 31",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG5 · Medicines optimisation",
    "locator": "1.2 Medicines-related communication systems and 1.3 Medicines reconciliation — current medicine name, strength, form, dose, timing and frequency",
    "url": "https://www.nice.org.uk/guidance/ng5/chapter/recommendations"
   }
  ],
  "key": "ple-08-09",
  "prompt": "ผู้รับบริการใช้ยาพ่น oxymetazoline นานกว่าที่ฉลากแนะนำแล้วพ่นถี่ขึ้น เพราะรู้สึกคัดจมูกมากกว่าเดิม ควรทบทวนอย่างไร?",
  "options": [
   {
    "text": "เพิ่มความถี่จนโล่งตลอดวัน",
    "rationale": "การขยายการสัมผัสยาอาจยิ่งคงปัญหาไว้"
   },
   {
    "text": "ทวนระยะเวลาและจำนวนครั้งที่พ่น ประเมิน rebound congestion และวางแผนหยุดการใช้ที่เกินคำแนะนำ",
    "rationale": "เมื่อบันทึกสองแหล่งไม่ตรงกัน ให้ตรวจฉลากหรือสอบทานกับผู้สั่งเดิมให้ครบก่อนส่งมอบ รูปลักษณ์ภายนอกอาจเหมือนกันระหว่างยาและความแรงต่างกัน"
   },
   {
    "text": "ถือว่ามีการติดเชื้อแบคทีเรียจากอาการคัดจมูกเพียงอย่างเดียว",
    "rationale": "อาการเดี่ยวไม่ยืนยันสาเหตุดังกล่าว"
   },
   {
    "text": "สลับยี่ห้อที่มีตัวยาเดิมแล้วใช้ต่อ",
    "rationale": "การเปลี่ยนชื่อการค้าไม่ได้ลดการได้รับยาลดคัดจมูกกลุ่มเดิม"
   }
  ],
  "correct": 1,
  "clinicalNote": "เมื่อบันทึกสองแหล่งไม่ตรงกัน ให้ตรวจฉลากหรือสอบทานกับผู้สั่งเดิมให้ครบก่อนส่งมอบ รูปลักษณ์ภายนอกอาจเหมือนกันระหว่างยาและความแรงต่างกัน",
  "issues": [],
  "independentApproval": false
 },
 "ple-08-10": {
  "id": "ple-08-10",
  "sourceId": "ple",
  "title": "ยาหวัดในเด็กเล็ก",
  "pages": "165–166",
  "topic": "ตา หู จมูก และคอ",
  "skill": "ความปลอดภัยของยาที่ผู้ดูแลให้เด็ก",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 32",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "US FDA · Giving children the right medicine and dose",
    "locator": "Read the Drug Facts label — active ingredients, age or weight directions and measuring devices",
    "url": "https://www.fda.gov/drugs/safe-use-over-counter-otc-medicines-children/got-sick-kid-dont-guess-read-label-make-sure-youre-giving-your-children-right-medicine-and-right"
   }
  ],
  "key": "ple-08-10",
  "prompt": "ผู้ดูแลเด็กวัยก่อนเรียนที่ไอและมีน้ำมูก จะนำยาแก้หวัดสูตรผู้ใหญ่กับยาน้ำอีกขวดให้พร้อมกัน เภสัชกรควรประเมินอะไร?",
  "options": [
   {
    "text": "ตรวจชื่อยา ความเข้มข้น เกณฑ์อายุหรือน้ำหนักที่ใช้กำหนดขนาด และหน่วยบนอุปกรณ์ตวง",
    "rationale": "ปริมาตรเดิมอาจให้ปริมาณตัวยาต่างไปเมื่อความเข้มข้นเปลี่ยน ต้องอิงน้ำหนักหรืออายุตามฉลากและใช้อุปกรณ์ที่อ่านหน่วยตรงกัน"
   },
   {
    "text": "เลือกเฉพาะขวดที่มีคำว่าเด็กโดยไม่อ่านส่วนประกอบ",
    "rationale": "คำบนฉลากด้านหน้าไม่พอสำหรับยืนยันความเหมาะสมรายบุคคล"
   },
   {
    "text": "แบ่งครึ่งปริมาตรจากฉลากผู้ใหญ่เสมอ",
    "rationale": "การใช้ยาในเด็กขึ้นกับอายุ น้ำหนัก ตัวยา และผลิตภัณฑ์ ไม่ใช้สัดส่วนของผู้ใหญ่อัตโนมัติ"
   },
   {
    "text": "แยกใช้ตามสีของน้ำเชื่อม",
    "rationale": "สีไม่ยืนยันตัวยาหรือความเข้มข้น"
   }
  ],
  "correct": 0,
  "clinicalNote": "ปริมาตรเดิมอาจให้ปริมาณตัวยาต่างไปเมื่อความเข้มข้นเปลี่ยน ต้องอิงน้ำหนักหรืออายุตามฉลากและใช้อุปกรณ์ที่อ่านหน่วยตรงกัน",
  "issues": [],
  "independentApproval": false
 },
 "ple-08-11": {
  "id": "ple-08-11",
  "sourceId": "ple",
  "title": "เจ็บคอร่วมกับประวัติแพ้ยาและยาประจำ",
  "pages": "166–167",
  "topic": "ตา หู จมูก และคอ",
  "skill": "ใช้ยาปฏิชีวนะอย่างสมเหตุผล",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 33–35",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "AHRQ · Use the Teach-Back Method: Tool 5",
    "locator": "Health Literacy Universal Precautions Toolkit, 3rd ed., Tool 5: ask patients to explain instructions in their own words",
    "url": "https://www.ahrq.gov/health-literacy/improve/precautions/tool5.html"
   },
   {
    "title": "NICE NG5 · Medicines optimisation",
    "locator": "1.2 Medicines-related communication systems and 1.3 Medicines reconciliation — current medicine name, strength, form, dose, timing and frequency",
    "url": "https://www.nice.org.uk/guidance/ng5/chapter/recommendations"
   }
  ],
  "key": "ple-08-11",
  "prompt": "ผู้ใหญ่ที่มีไข้และเจ็บคอบอกว่าเคยแพ้อะม็อกซีซิลลิน และใช้ยาลดไขมันประจำ ก่อนเลือกยาปฏิชีวนะควรทบทวนอะไร?",
  "options": [
   {
    "text": "ยืนยันข้อบ่งชี้ ลักษณะอาการแพ้ และรายการยาร่วมก่อนพิจารณาทางเลือก",
    "rationale": "การให้ผู้รับยาอธิบายวิธีใช้ด้วยถ้อยคำของตนช่วยให้ผู้สอนพบจุดที่อธิบายไม่ชัด แล้วสอนและตรวจความเข้าใจอีกครั้งได้"
   },
   {
    "text": "เปลี่ยนเป็นยากลุ่มอื่นโดยไม่ตรวจยาร่วม",
    "rationale": "ยาทดแทนอาจมีปฏิกิริยากับยาที่ใช้อยู่ได้"
   },
   {
    "text": "ลบการแพ้ยาเพราะยังไม่มีบัตรแพ้ยา",
    "rationale": "ควรซักบันทึกและส่งข้อมูล ไม่ใช่ลบเหตุการณ์ที่รายงาน"
   },
   {
    "text": "เลือกยาจากคราบที่คอเพียงอย่างเดียว",
    "rationale": "อาการและรอยโรคอย่างเดียวไม่เพียงพอสำหรับทุกคน"
   }
  ],
  "correct": 0,
  "clinicalNote": "การให้ผู้รับยาอธิบายวิธีใช้ด้วยถ้อยคำของตนช่วยให้ผู้สอนพบจุดที่อธิบายไม่ชัด แล้วสอนและตรวจความเข้าใจอีกครั้งได้",
  "issues": [],
  "independentApproval": false
 },
 "ple-08-12": {
  "id": "ple-08-12",
  "sourceId": "ple",
  "title": "เจ็บคอและความน่าจะเป็นของเชื้อ",
  "pages": "167–168",
  "topic": "ตา หู จมูก และคอ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 36–38",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "CDC · Clinical Guidance for Group A Streptococcal Pharyngitis",
    "locator": "Testing and diagnosis — viral features, RADT or throat culture and negative test in children",
    "url": "https://www.cdc.gov/group-a-strep/hcp/clinical-guidance/strep-throat.html"
   }
  ],
  "key": "ple-08-12",
  "prompt": "ตามแนวทาง CDC เด็กวัยเรียนมีไข้และเจ็บคอ โดยไม่มีลักษณะชี้ไวรัสชัดเจนและไม่มีสัญญาณอันตราย ขั้นตอนใดเหมาะก่อนให้ยาปฏิชีวนะรักษาคออักเสบจากเชื้อสเตรป",
  "options": [
   {
    "text": "ใช้ยาที่เหลือของเพื่อนซึ่งเคยเจ็บคอเหมือนกัน",
    "rationale": "คนละเหตุการณ์อาจมีสาเหตุ การแพ้ยา และแผนรักษาต่างกัน"
   },
   {
    "text": "เลือกยาปฏิชีวนะทุกคนที่ไม่มีน้ำมูก",
    "rationale": "ไม่มีน้ำมูกเป็นเพียงองค์ประกอบหนึ่ง ไม่ยืนยัน group A streptococcus"
   },
   {
    "text": "ส่งประเมินความเหมาะสมและตรวจยืนยันการติดเชื้อสเตรปตามแนวทางก่อนรักษา",
    "rationale": "ตามแนวทาง CDC หากไม่มีอาการชี้ไวรัสชัด การตรวจร่างกายอย่างเดียวแยกเชื้อสเตรปไม่ได้ ให้ทีมพิจารณา RADT หรือเพาะเชื้อก่อนให้ยาสำหรับเชื้อที่ยืนยันแล้ว"
   },
   {
    "text": "ใช้จำนวนวันที่มีไข้แทนการประเมินอาการหรือทดสอบ",
    "rationale": "ระยะเวลามีไข้ไม่มีความจำเพาะพอแยกเชื้อไวรัสและแบคทีเรีย"
   }
  ],
  "correct": 2,
  "clinicalNote": "ตามแนวทาง CDC หากไม่มีอาการชี้ไวรัสชัด การตรวจร่างกายอย่างเดียวแยกเชื้อสเตรปไม่ได้ ให้ทีมพิจารณา RADT หรือเพาะเชื้อก่อนให้ยาสำหรับเชื้อที่ยืนยันแล้ว",
  "issues": [],
  "independentApproval": false
 },
 "ple-08-13": {
  "id": "ple-08-13",
  "sourceId": "ple",
  "title": "เจ็บคอในเด็กกับปัญหารายการยา",
  "pages": "168–169",
  "topic": "ตา หู จมูก และคอ",
  "skill": "ประเมินและบันทึกประวัติแพ้ยา",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 38–40",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "US FDA · Giving children the right medicine and dose",
    "locator": "Read the Drug Facts label — active ingredients, age or weight directions and measuring devices",
    "url": "https://www.fda.gov/drugs/safe-use-over-counter-otc-medicines-children/got-sick-kid-dont-guess-read-label-make-sure-youre-giving-your-children-right-medicine-and-right"
   },
   {
    "title": "NICE CG183 · Drug allergy: diagnosis and management",
    "locator": "1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity",
    "url": "https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16"
   }
  ],
  "key": "ple-08-13",
  "prompt": "เด็กกลับมาหลังรักษาเจ็บคอพร้อมยาหลายแหล่งและมีประวัติแพ้ยาแก้ไข้ ควรทำอะไร",
  "options": [
   {
    "text": "ลบการแจ้งแพ้เพราะไม่พบบัตรกระดาษ",
    "rationale": "ควรบันทึกความไม่แน่นอนและสืบประวัติเพิ่มโดยรักษาข้อมูลความปลอดภัยไว้"
   },
   {
    "text": "ใช้สีหรือรูปทรงเม็ดยาแทนชื่อสาร",
    "rationale": "รูปร่างเปลี่ยนตามผู้ผลิตและระบุยาต้องสงสัยไม่ได้แน่นอน"
   },
   {
    "text": "วัดยาน้ำของเด็กจากจำนวนช้อนที่ระบุบนขวดเดิม",
    "rationale": "ความแรงอาจต่างกัน และต้องทราบว่าตัวยานั้นเป็นรายการที่เคยแพ้หรือไม่"
   },
   {
    "text": "ตรวจยาทุกขวด ความแรง น้ำหนัก และบันทึกลักษณะแพ้ยาก่อนเสนอขนาดหรือยาทดแทน",
    "rationale": "การตรวจแต่ละขวดช่วยพบทั้งยาซ้ำและความแรงที่ต่างกัน การบันทึกชื่อยาและอาการที่สงสัยว่าแพ้แยกจากขนาดยาช่วยให้ผู้ดูแลวางแผนได้ถูกต้อง"
   }
  ],
  "correct": 3,
  "clinicalNote": "การตรวจแต่ละขวดช่วยพบทั้งยาซ้ำและความแรงที่ต่างกัน การบันทึกชื่อยาและอาการที่สงสัยว่าแพ้แยกจากขนาดยาช่วยให้ผู้ดูแลวางแผนได้ถูกต้อง",
  "issues": [],
  "independentApproval": false
 },
 "ple-08-14": {
  "id": "ple-08-14",
  "sourceId": "ple",
  "title": "จ่ายยาหยอดตาคนละรูปแบบ",
  "pages": "158–159",
  "topic": "ตา หู จมูก และคอ",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 10–13",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG5 · Medicines optimisation",
    "locator": "1.2 Medicines-related communication systems and 1.3 Medicines reconciliation — current medicine name, strength, form, dose, timing and frequency",
    "url": "https://www.nice.org.uk/guidance/ng5/chapter/recommendations"
   }
  ],
  "key": "ple-08-14",
  "prompt": "ผู้ป่วยขอเติมยาเดิมตามสีกล่อง แต่รายการที่นำมามีชื่อสามัญต่างกัน ควรทวนอะไร",
  "options": [
   {
    "text": "ให้ผู้รับบริการเลือกใบที่คุ้นเคยเอง",
    "rationale": "ความคุ้นเคยไม่ยืนยันเจตนาผู้สั่งหรือว่ายาที่ขัดกันปลอดภัย"
   },
   {
    "text": "ใช้สีฝาขวดเพียงอย่างเดียวระบุชื่อยาหยอด",
    "rationale": "การระบุผลิตภัณฑ์ต้องตรวจชื่อ ความแรง รูปแบบ และวิธีใช้ตามฉลาก"
   },
   {
    "text": "จัดรายการจากชื่อการค้าที่จำได้เท่านั้น",
    "rationale": "ชื่อคล้ายกันอาจเป็นคนละตัวยาหรือความแรงและชื่อเดียวกันอาจมีหลายรูปแบบ"
   },
   {
    "text": "ตรวจชื่อสามัญ ความแรง รูปแบบและข้อบ่งใช้ก่อนเลือกรายการจ่าย",
    "rationale": "แม้แพ็กเกจคล้ายกัน ผลิตภัณฑ์อาจมีตัวยา ความแรง หรือทางให้ยาต่างกัน ให้ยืนยันคำสั่งจริงกับฉลากก่อนจ่ายซ้ำ"
   }
  ],
  "correct": 3,
  "clinicalNote": "แม้แพ็กเกจคล้ายกัน ผลิตภัณฑ์อาจมีตัวยา ความแรง หรือทางให้ยาต่างกัน ให้ยืนยันคำสั่งจริงกับฉลากก่อนจ่ายซ้ำ",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-01": {
  "id": "ple-09-01",
  "sourceId": "ple",
  "title": "ประเมินรูปแบบปวดศีรษะ",
  "pages": "182–183",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 1–4",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG150 · Headaches in over 12s",
    "locator": "1.1 Assessment and 1.2 Diagnosis — headache features, diary and medication use",
    "url": "https://www.nice.org.uk/guidance/cg150/chapter/Recommendations"
   }
  ],
  "key": "ple-09-01",
  "prompt": "ผู้ปวดศีรษะเป็น ๆ หาย ๆ จำความถี่ไม่ได้ ข้อมูลใดช่วยติดตามที่สุด",
  "options": [
   {
    "text": "วินิจฉัยจากการปวดข้างเดียวหรือสองข้างเพียงข้อเดียว",
    "rationale": "แต่ละโรคมีอาการทับซ้อนและต้องคัดสัญญาณอันตราย"
   },
   {
    "text": "บันทึกวัน เวลา ระยะเวลา ความรุนแรง อาการร่วม และยาแก้ปวดที่ใช้",
    "rationale": "บันทึกลักษณะอาการและยาที่ใช้ในวันเดียวกัน ช่วยให้เทียบความถี่ ตัวกระตุ้น การตอบสนอง และจำนวนวันที่ต้องใช้ยาแก้ปวดได้"
   },
   {
    "text": "ใช้คำแนะนำจากครั้งก่อนแม้ลักษณะอาการเปลี่ยนไป",
    "rationale": "การเปลี่ยนแปลงรูปแบบปวดอาจเป็นเหตุให้ประเมินใหม่"
   },
   {
    "text": "บันทึกเฉพาะจำนวนวันลาป่วยแล้วคำนวณความถี่ปวด",
    "rationale": "ผู้ป่วยอาจปวดในวันที่ทำงานได้ด้วย จึงไม่แทนจำนวนวันปวดจริง"
   }
  ],
  "correct": 1,
  "clinicalNote": "บันทึกลักษณะอาการและยาที่ใช้ในวันเดียวกัน ช่วยให้เทียบความถี่ ตัวกระตุ้น การตอบสนอง และจำนวนวันที่ต้องใช้ยาแก้ปวดได้",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-02": {
  "id": "ple-09-02",
  "sourceId": "ple",
  "title": "ไมเกรนกับโรคร่วม",
  "pages": "183",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 5",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG150 · Headaches in over 12s",
    "locator": "1.1 Assessment and 1.2 Diagnosis — headache features, diary and medication use",
    "url": "https://www.nice.org.uk/guidance/cg150/chapter/Recommendations"
   },
   {
    "title": "DailyMed · Sumatriptan tablets, prescribing information",
    "locator": "4 Contraindications and 5.1 Myocardial ischemia — ischemic coronary disease and coronary vasospasm",
    "url": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=2efd4269-5657-9669-e063-6394a90a583a"
   }
  ],
  "key": "ple-09-02",
  "prompt": "ผู้ป่วยมีโรคหลอดเลือดและต้องการยาแก้ไมเกรนที่เคยใช้เมื่อหลายปีก่อน ควรทำอะไร",
  "options": [
   {
    "text": "ต่อยารักษาไมเกรนยี่ห้อเดิมทันทีเพราะเคยใช้ได้สมัยก่อน",
    "rationale": "ข้อห้ามของยาบางชนิดเปลี่ยนไปเมื่อมีโรคหัวใจหรือหลอดเลือดเพิ่มขึ้น"
   },
   {
    "text": "วินิจฉัยจากการปวดข้างเดียวหรือสองข้างเพียงข้อเดียว",
    "rationale": "แต่ละโรคมีอาการทับซ้อนและต้องคัดสัญญาณอันตราย"
   },
   {
    "text": "ทวนโรคร่วมและข้อห้ามของผลิตภัณฑ์ปัจจุบันก่อนเลือกยารักษา",
    "rationale": "ตัวอย่างเช่น sumatriptan มีข้อห้ามในโรคหลอดเลือดหัวใจขาดเลือด จึงต้องตรวจชื่อยาและชนิดโรคหลอดเลือดให้ชัดก่อนพิจารณายาเดิม"
   },
   {
    "text": "นับเฉพาะจำนวนเม็ดยาที่เหลือในกล่อง",
    "rationale": "ไม่บอกจำนวนวันที่ปวด ชนิดยา หรืออาการร่วมที่เกิดจริง"
   }
  ],
  "correct": 2,
  "clinicalNote": "ตัวอย่างเช่น sumatriptan มีข้อห้ามในโรคหลอดเลือดหัวใจขาดเลือด จึงต้องตรวจชื่อยาและชนิดโรคหลอดเลือดให้ชัดก่อนพิจารณายาเดิม",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-03": {
  "id": "ple-09-03",
  "sourceId": "ple",
  "title": "ปวดศีรษะและแพ้ยาแก้ปวด",
  "pages": "184",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ประเมินและบันทึกประวัติแพ้ยา",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 6",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG183 · Drug allergy: diagnosis and management",
    "locator": "1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity",
    "url": "https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16"
   }
  ],
  "key": "ple-09-03",
  "prompt": "ผู้มารับบริการขอยารักษาอาการปวดแต่เล่าว่าเคยแพ้ยาแก้อักเสบ ควรถามอะไร",
  "options": [
   {
    "text": "สรุปว่าผู้ที่แพ้ยาแก้ปวดหนึ่งชนิดต้องหลีกเลี่ยงยาแก้ปวดทุกกลุ่ม",
    "rationale": "การแพ้ต้องจำแนกตามตัวยาและอาการ ไม่ควรขยายการห้ามอย่างไม่มีหลักฐาน"
   },
   {
    "text": "ชื่อยาที่สงสัย ลักษณะอาการและเวลาที่เกิด รวมทั้งยาที่เคยทนได้",
    "rationale": "คำว่าแพ้ยาแก้อักเสบกว้างเกินจะระบุความเสี่ยงได้ ระบุชื่อยา อาการ เวลาที่เริ่ม และประวัติใช้ยาบรรเทาปวดชนิดอื่นเพื่อประกอบการประเมิน"
   },
   {
    "text": "ลบการแจ้งแพ้เพราะไม่พบบัตรกระดาษ",
    "rationale": "ควรบันทึกความไม่แน่นอนและสืบประวัติเพิ่มโดยรักษาข้อมูลความปลอดภัยไว้"
   },
   {
    "text": "ใช้สีหรือรูปทรงเม็ดยาแทนชื่อสาร",
    "rationale": "รูปร่างเปลี่ยนตามผู้ผลิตและระบุยาต้องสงสัยไม่ได้แน่นอน"
   }
  ],
  "correct": 1,
  "clinicalNote": "คำว่าแพ้ยาแก้อักเสบกว้างเกินจะระบุความเสี่ยงได้ ระบุชื่อยา อาการ เวลาที่เริ่ม และประวัติใช้ยาบรรเทาปวดชนิดอื่นเพื่อประกอบการประเมิน",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-04": {
  "id": "ple-09-04",
  "sourceId": "ple",
  "title": "ปวดศีรษะทุกวันช่วงงานหนัก",
  "pages": "184",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 7",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG150 · Headaches in over 12s",
    "locator": "1.1 Assessment and 1.2 Diagnosis — headache features, diary and medication use",
    "url": "https://www.nice.org.uk/guidance/cg150/chapter/Recommendations"
   }
  ],
  "key": "ple-09-04",
  "prompt": "ผู้ใช้ยาแก้ปวดด้วยตนเองหลายวันต่อสัปดาห์และเริ่มปวดทุกวัน ควรทวนอะไร",
  "options": [
   {
    "text": "ใช้ปริมาณยาที่รับประทานต่อครั้งแทนจำนวนวันที่ใช้ยา",
    "rationale": "การประเมินปวดศีรษะจากใช้ยาเกินต้องสนใจความถี่เป็นจำนวนวันด้วย"
   },
   {
    "text": "ใช้คำแนะนำจากครั้งก่อนแม้ลักษณะอาการเปลี่ยนไป",
    "rationale": "การเปลี่ยนแปลงรูปแบบปวดอาจเป็นเหตุให้ประเมินใหม่"
   },
   {
    "text": "วินิจฉัยจากการปวดข้างเดียวหรือสองข้างเพียงข้อเดียว",
    "rationale": "แต่ละโรคมีอาการทับซ้อนและต้องคัดสัญญาณอันตราย"
   },
   {
    "text": "บันทึกความถี่การใช้ยาและประเมินสัญญาณอันตรายกับปัจจัยกระตุ้น",
    "rationale": "ความเสี่ยงปวดศีรษะจากการใช้ยาเกินขึ้นกับชนิดยาและจำนวนวันที่ใช้ในแต่ละเดือน พร้อมกันนั้นต้องประเมินอาการเตือนของโรคอื่นเมื่อรูปแบบปวดเปลี่ยน"
   }
  ],
  "correct": 3,
  "clinicalNote": "ความเสี่ยงปวดศีรษะจากการใช้ยาเกินขึ้นกับชนิดยาและจำนวนวันที่ใช้ในแต่ละเดือน พร้อมกันนั้นต้องประเมินอาการเตือนของโรคอื่นเมื่อรูปแบบปวดเปลี่ยน",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-05": {
  "id": "ple-09-05",
  "sourceId": "ple",
  "title": "ปวดศีรษะในครรภ์",
  "pages": "185",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 8",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "AAFP · Headache During Pregnancy and Breastfeeding: ACOG Recommendations",
    "locator": "Secondary headaches in pregnancy, Table 1 — change from baseline, high blood pressure and other red flags",
    "url": "https://www.aafp.org/afp/2023/0700/practice-guidelines-headache-pregnancy-breastfeeding.pdf#page=2"
   },
   {
    "title": "NICE CG150 · Headaches in over 12s",
    "locator": "1.1 Assessment and 1.2 Diagnosis — headache features, diary and medication use",
    "url": "https://www.nice.org.uk/guidance/cg150/chapter/Recommendations"
   }
  ],
  "key": "ple-09-05",
  "prompt": "ผู้ตั้งครรภ์มีอาการปวดศีรษะแตกต่างจากเดิม ต้องการซื้อยาเดิมที่เคยใช้ ควรทำอะไร",
  "options": [
   {
    "text": "ส่งประเมินโดยเร็วในวันเดียวกันเพื่อคัดภาวะรุนแรง วัดความดันและทบทวนอายุครรภ์ก่อนเลือกยาเดิม",
    "rationale": "การปวดที่เปลี่ยนจากเดิมระหว่างตั้งครรภ์เป็นสัญญาณให้ประเมินสาเหตุทุติยภูมิโดยเร็ว ควรวัดความดันและถามอาการร่วม โดยเฉพาะเมื่ออายุครรภ์ตั้งแต่ 20 สัปดาห์"
   },
   {
    "text": "สั่งยาที่เคยช่วยไมเกรนก่อนตั้งครรภ์ตามขนาดเดิม",
    "rationale": "การตั้งครรภ์และการปวดที่เปลี่ยนไปทำให้ต้องประเมินสาเหตุและความปลอดภัยใหม่"
   },
   {
    "text": "วินิจฉัยจากการปวดข้างเดียวหรือสองข้างเพียงข้อเดียว",
    "rationale": "แต่ละโรคมีอาการทับซ้อนและต้องคัดสัญญาณอันตราย"
   },
   {
    "text": "นับเฉพาะจำนวนเม็ดยาที่เหลือในกล่อง",
    "rationale": "ไม่บอกจำนวนวันที่ปวด ชนิดยา หรืออาการร่วมที่เกิดจริง"
   }
  ],
  "correct": 0,
  "clinicalNote": "การปวดที่เปลี่ยนจากเดิมระหว่างตั้งครรภ์เป็นสัญญาณให้ประเมินสาเหตุทุติยภูมิโดยเร็ว ควรวัดความดันและถามอาการร่วม โดยเฉพาะเมื่ออายุครรภ์ตั้งแต่ 20 สัปดาห์",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-06": {
  "id": "ple-09-06",
  "sourceId": "ple",
  "title": "สับสนหลังหยุดดื่มแอลกอฮอล์",
  "pages": "185–186",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 9–13",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG100 · Alcohol-use disorders: physical complications",
    "locator": "1.1.1 Admission to hospital and 1.1.2 Assessment and monitoring of acute alcohol withdrawal",
    "url": "https://www.nice.org.uk/guidance/cg100/chapter/Recommendations"
   }
  ],
  "key": "ple-09-06",
  "prompt": "ผู้ดื่มเป็นประจำหยุดดื่มแล้วเกิดสับสนและเห็นภาพหลอน ควรจัดการอย่างไร",
  "options": [
   {
    "text": "นัดให้คะแนนความอยากดื่มในคลินิกเดือนหน้า",
    "rationale": "อาการสับสนและเห็นภาพหลอนหลังหยุดดื่มเป็นปัญหาปัจจุบันที่ต้องประเมินทันที"
   },
   {
    "text": "จ่ายยากล่อมประสาทกลับบ้านตามคำขอโดยไม่ประเมิน",
    "rationale": "เสี่ยงกดประสาทและพลาดภาวะถอนที่ต้องติดตามใกล้ชิด"
   },
   {
    "text": "รอให้มีชักก่อนขอการประเมิน",
    "rationale": "การรออาจพลาดโอกาสดูแลภาวะถอนที่กำลังรุนแรงขึ้น"
   },
   {
    "text": "ส่งโรงพยาบาลทันทีเพื่อประเมินและดูแลภาวะถอนแอลกอฮอล์รุนแรง",
    "rationale": "สับสนและประสาทหลอนหลังหยุดดื่มทำให้ต้องกังวลภาวะถอนรุนแรง ผู้ที่มีหรือเสี่ยง delirium tremens หรือชักต้องดูแลในโรงพยาบาล"
   }
  ],
  "correct": 3,
  "clinicalNote": "สับสนและประสาทหลอนหลังหยุดดื่มทำให้ต้องกังวลภาวะถอนรุนแรง ผู้ที่มีหรือเสี่ยง delirium tremens หรือชักต้องดูแลในโรงพยาบาล",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-09-07": {
  "id": "ple-09-07",
  "sourceId": "ple",
  "title": "มือสั่นภายหลังลดการดื่ม",
  "pages": "186",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 14",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG100 · Alcohol-use disorders: physical complications",
    "locator": "1.1.1 Admission to hospital and 1.1.2 Assessment and monitoring of acute alcohol withdrawal",
    "url": "https://www.nice.org.uk/guidance/cg100/chapter/Recommendations"
   }
  ],
  "key": "ple-09-07",
  "prompt": "ผู้มีอาการสั่นและนอนไม่หลับหลังลดการดื่ม ขอซื้อยากล่อมประสาทมารับประทานเอง ควรทำอย่างไร",
  "options": [
   {
    "text": "ให้ประเมินความรุนแรง ประวัติชัก และความเสี่ยงการถอนรุนแรงโดยทีมรักษา",
    "rationale": "ประวัติชักหรือเพ้อจากการถอนครั้งก่อนและอาการปัจจุบันช่วยกำหนดระดับการดูแล การเริ่มยากล่อมประสาทเองอาจบดบังอาการและทำให้รักษาช้า"
   },
   {
    "text": "กำหนดระดับถอนแอลกอฮอล์จากจำนวนกระป๋องที่ดื่มเพียงอย่างเดียว",
    "rationale": "อาการจริง ประวัติเคยชัก และโรคร่วมเปลี่ยนความเสี่ยงแม้ปริมาณดื่มใกล้เคียงกัน"
   },
   {
    "text": "จ่ายยากล่อมประสาทกลับบ้านตามคำขอโดยไม่ประเมิน",
    "rationale": "เสี่ยงกดประสาทและพลาดภาวะถอนที่ต้องติดตามใกล้ชิด"
   },
   {
    "text": "เลือกแผนจากจำนวนปีที่ดื่มเพียงอย่างเดียว",
    "rationale": "ยังต้องพิจารณาอาการปัจจุบัน โรคร่วม และประวัติเคยถอนรุนแรง"
   }
  ],
  "correct": 0,
  "clinicalNote": "ประวัติชักหรือเพ้อจากการถอนครั้งก่อนและอาการปัจจุบันช่วยกำหนดระดับการดูแล การเริ่มยากล่อมประสาทเองอาจบดบังอาการและทำให้รักษาช้า",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-08": {
  "id": "ple-09-08",
  "sourceId": "ple",
  "title": "ไม่รู้สึกตัวและหายใจช้าหลังได้รับยา",
  "pages": "186–187",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 15–16",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "CDC · What to Do If You Think Someone Is Overdosing",
    "locator": "Steps to respond to suspected opioid overdose — emergency services, naloxone and breathing support",
    "url": "https://www.cdc.gov/stop-overdose/response/index.html"
   }
  ],
  "key": "ple-09-08",
  "prompt": "ผู้พบเห็นรายงานว่าผู้ใช้โอปิออยด์ไม่ตอบสนองและหายใจช้าผิดปกติ สิ่งใดสำคัญที่สุด",
  "options": [
   {
    "text": "เปิดระบบฉุกเฉิน ให้ naloxone หากมีตามแนวทาง และช่วยการหายใจตามการฝึก",
    "rationale": "ผู้ไม่ตอบสนองและหายใจช้าผิดปกติต้องได้รับการช่วยหายใจตามการฝึกและเรียกระบบฉุกเฉิน ให้ naloxone เมื่อสงสัยโอปิออยด์และมียาอยู่ แม้ตอบสนองแล้วยังต้องติดตาม"
   },
   {
    "text": "รอผลตรวจปัสสาวะก่อนใช้มาตรการช่วยหายใจ",
    "rationale": "การขาดออกซิเจนอาจเกิดขึ้นระหว่างรอผล การกู้ชีพทำได้ตามสภาพผู้ป่วยและบทบาทผู้ช่วยเหลือ"
   },
   {
    "text": "ติดตามเฉพาะขนาดรูม่านตาไม่ต้องประเมินการหายใจ",
    "rationale": "การหายใจและความรู้สึกตัวเป็นข้อมูลสำคัญต่อการช่วยชีวิต"
   },
   {
    "text": "รอให้ตื่นแล้วถามปริมาณยาก่อนโทรขอความช่วยเหลือ",
    "rationale": "เมื่อหายใจไม่พอ การรออาจเกิดอันตรายรุนแรง"
   }
  ],
  "correct": 0,
  "clinicalNote": "ผู้ไม่ตอบสนองและหายใจช้าผิดปกติต้องได้รับการช่วยหายใจตามการฝึกและเรียกระบบฉุกเฉิน ให้ naloxone เมื่อสงสัยโอปิออยด์และมียาอยู่ แม้ตอบสนองแล้วยังต้องติดตาม",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-09-09": {
  "id": "ple-09-09",
  "sourceId": "ple",
  "title": "เลือกวิธีใช้นิโคตินทดแทน",
  "pages": "187–188",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "สอนใช้ยาและอุปกรณ์",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 17–20",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "CDC · How to Use Quit Smoking Medicines",
    "locator": "Nicotine patch and nicotine gum — product-specific instructions for use",
    "url": "https://www.cdc.gov/tobacco/campaign/tips/quit-smoking/quit-smoking-medications/how-to-use-quit-smoking-medicines/"
   }
  ],
  "key": "ple-09-09",
  "prompt": "ผู้เริ่มแผ่นแปะและหมากฝรั่งนิโคตินสับสนวิธีใช้ทั้งสองแบบ ควรทำอย่างไร",
  "options": [
   {
    "text": "ทวนข้อบ่งใช้และสาธิตวิธีใช้แต่ละรูปแบบตามฉลากที่ได้รับ",
    "rationale": "แผ่นแปะออกฤทธิ์ต่อเนื่อง ส่วนหมากฝรั่งใช้บรรเทาความอยากตามคำแนะนำของผลิตภัณฑ์ การสาธิตวิธีเคี้ยวแล้วพักช่วยให้ใช้รูปแบบหลังได้ถูกต้อง"
   },
   {
    "text": "สรุปว่าเลิกไม่ได้เพราะเคยสูบซ้ำ",
    "rationale": "ข้อมูลการกลับไปสูบช่วยปรับแผนครั้งใหม่ได้"
   },
   {
    "text": "สอนแผ่นแปะและหมากฝรั่งด้วยวิธีเดียวกัน",
    "rationale": "วิธีใช้ ระยะเวลาออกฤทธิ์ และการจัดการอาการอยากสูบของแต่ละรูปแบบต่างกัน"
   },
   {
    "text": "เลือกผลิตภัณฑ์โดยไม่ทวนวิธีใช้",
    "rationale": "นิโคตินรูปแบบต่างกันออกฤทธิ์และมีวิธีใช้ต่างกัน"
   }
  ],
  "correct": 0,
  "clinicalNote": "แผ่นแปะออกฤทธิ์ต่อเนื่อง ส่วนหมากฝรั่งใช้บรรเทาความอยากตามคำแนะนำของผลิตภัณฑ์ การสาธิตวิธีเคี้ยวแล้วพักช่วยให้ใช้รูปแบบหลังได้ถูกต้อง",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-10": {
  "id": "ple-09-10",
  "sourceId": "ple",
  "title": "กลับมาวางแผนเลิกบุหรี่หลังเคยไม่สำเร็จ",
  "pages": "188",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 21",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "WHO · Clinical treatment guideline for tobacco cessation in adults",
    "locator": "Recommendations for behavioural support and pharmacotherapy; combining behavioural and pharmacological treatments",
    "url": "https://www.who.int/publications/i/item/9789240096431"
   },
   {
    "title": "CDC · How to Use Quit Smoking Medicines",
    "locator": "Nicotine patch and nicotine gum — product-specific instructions for use",
    "url": "https://www.cdc.gov/tobacco/campaign/tips/quit-smoking/quit-smoking-medications/how-to-use-quit-smoking-medicines/"
   }
  ],
  "key": "ple-09-10",
  "prompt": "ผู้เคยเลิกได้ชั่วคราวต้องการลองอีกครั้ง ควรถามอะไรเพื่อปรับแผน",
  "options": [
   {
    "text": "เริ่มแผนเดิมทั้งหมดโดยไม่ถามว่าอะไรนำไปสู่การสูบซ้ำ",
    "rationale": "การรู้ช่วงเวลา สิ่งกระตุ้น และอุปสรรคช่วยเลือกการสนับสนุนเฉพาะราย"
   },
   {
    "text": "ถามวิธีที่เคยใช้ เหตุที่สูบซ้ำ และร่วมวางแผนการสนับสนุนกับยาเมื่อเหมาะสม",
    "rationale": "การทบทวนสถานการณ์ที่ทำให้กลับไปสูบช่วยเลือกการสนับสนุนที่ทำได้จริง และหารือว่าแผนครั้งใหม่จะใช้การปรึกษาร่วมกับยาหรือไม่"
   },
   {
    "text": "เลือกผลิตภัณฑ์โดยไม่ทวนวิธีใช้",
    "rationale": "นิโคตินรูปแบบต่างกันออกฤทธิ์และมีวิธีใช้ต่างกัน"
   },
   {
    "text": "กำหนดแผนจากอายุบุหรี่มวนแรกอย่างเดียว",
    "rationale": "ไม่บอกการสูบในปัจจุบันและอุปสรรคของผู้รับบริการ"
   }
  ],
  "correct": 1,
  "clinicalNote": "การทบทวนสถานการณ์ที่ทำให้กลับไปสูบช่วยเลือกการสนับสนุนที่ทำได้จริง และหารือว่าแผนครั้งใหม่จะใช้การปรึกษาร่วมกับยาหรือไม่",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-11": {
  "id": "ple-09-11",
  "sourceId": "ple",
  "title": "เลิกบุหรี่ในผู้มีโรคร่วม",
  "pages": "188",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 22–23",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "WHO · Clinical treatment guideline for tobacco cessation in adults",
    "locator": "Recommendations for behavioural support and pharmacotherapy; combining behavioural and pharmacological treatments",
    "url": "https://www.who.int/publications/i/item/9789240096431"
   },
   {
    "title": "CDC · How to Use Quit Smoking Medicines",
    "locator": "Nicotine patch and nicotine gum — product-specific instructions for use",
    "url": "https://www.cdc.gov/tobacco/campaign/tips/quit-smoking/quit-smoking-medications/how-to-use-quit-smoking-medicines/"
   }
  ],
  "key": "ple-09-11",
  "prompt": "ผู้ตั้งใจเลิกสูบมียาประจำและกังวลเรื่องผลข้างเคียง ควรนำข้อมูลใดมาใช้",
  "options": [
   {
    "text": "ทบทวนโรคร่วมและยาเดิมก่อนเปรียบเทียบทางเลือกด้วยกัน",
    "rationale": "การช่วยเลิกสูบเลือกได้หลายวิธี ประวัติยาเดิม โรคร่วม ผลไม่พึงประสงค์ที่กังวล และความต้องการเป็นข้อมูลประกอบการเลือกวิธีให้เหมาะกับแต่ละคน"
   },
   {
    "text": "กำหนดแผนจากอายุบุหรี่มวนแรกอย่างเดียว",
    "rationale": "ไม่บอกการสูบในปัจจุบันและอุปสรรคของผู้รับบริการ"
   },
   {
    "text": "พิจารณาเพียงจำนวนมวนแล้วเลือกยาช่วยเลิกทันที",
    "rationale": "โรคร่วม ยาเดิม ความชอบและสิ่งที่เคยลองอาจทำให้ทางเลือกต่างกัน"
   },
   {
    "text": "สรุปว่าเลิกไม่ได้เพราะเคยสูบซ้ำ",
    "rationale": "ข้อมูลการกลับไปสูบช่วยปรับแผนครั้งใหม่ได้"
   }
  ],
  "correct": 0,
  "clinicalNote": "การช่วยเลิกสูบเลือกได้หลายวิธี ประวัติยาเดิม โรคร่วม ผลไม่พึงประสงค์ที่กังวล และความต้องการเป็นข้อมูลประกอบการเลือกวิธีให้เหมาะกับแต่ละคน",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-12": {
  "id": "ple-09-12",
  "sourceId": "ple",
  "title": "ความวิตกกังวลที่ส่งผลต่อชีวิต",
  "pages": "189",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 24",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG113 · Generalised anxiety disorder and panic disorder in adults",
    "locator": "1.2 Stepped care for people with GAD — Step 1 identification and comprehensive assessment of distress, function and comorbidities",
    "url": "https://www.nice.org.uk/guidance/cg113/chapter/Recommendations"
   }
  ],
  "key": "ple-09-12",
  "prompt": "ผู้รับบริการเล่าว่ากังวลต่อเนื่องและนอนแย่ลงจนทำงานไม่ได้ ควรประเมินอะไร",
  "options": [
   {
    "text": "ประเมินผลกระทบต่อชีวิต อารมณ์และความปลอดภัย แล้วหารือการส่งต่อ",
    "rationale": "ผลกระทบต่องานและการนอนเป็นส่วนหนึ่งของการประเมินความรุนแรง ควรถามปัญหาร่วมและความปลอดภัยเพื่อกำหนดความเร่งด่วนในการดูแล"
   },
   {
    "text": "สรุปจากความกังวลเพียงครั้งเดียวว่าเป็นโรคเฉพาะและจ่ายยาทันที",
    "rationale": "ต้องประเมินความต่อเนื่อง ความทุกข์ การทำหน้าที่ ภาวะร่วม และความปลอดภัยก่อน"
   },
   {
    "text": "รอคะแนนแบบประเมินสูงก่อนถามความปลอดภัย",
    "rationale": "ข้อกังวลหรืออาการเปลี่ยนแปลงอาจต้องประเมินแม้ยังไม่มีแบบประเมินครบ"
   },
   {
    "text": "เทียบกับประสบการณ์คนอื่นเพื่อเลือกยาด้วยตนเอง",
    "rationale": "แผนรักษาขึ้นกับสาเหตุ โรคร่วม ความต้องการและการตอบสนองรายบุคคล"
   }
  ],
  "correct": 0,
  "clinicalNote": "ผลกระทบต่องานและการนอนเป็นส่วนหนึ่งของการประเมินความรุนแรง ควรถามปัญหาร่วมและความปลอดภัยเพื่อกำหนดความเร่งด่วนในการดูแล",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-13": {
  "id": "ple-09-13",
  "sourceId": "ple",
  "title": "นอนไม่หลับช่วงมีความเครียด",
  "pages": "189",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 25–26",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Insomnia",
    "locator": "Symptoms of insomnia; What causes insomnia? — daytime effects, caffeine, alcohol, medicines and other conditions",
    "url": "https://www.nhs.uk/conditions/insomnia/"
   }
  ],
  "key": "ple-09-13",
  "prompt": "ผู้หลับยากขอรับยานอนหลับเดิมต่อเนื่อง ควรเก็บข้อมูลใดก่อน",
  "options": [
   {
    "text": "ถามรูปแบบการนอน สิ่งกระตุ้น ผลกระทบกลางวัน และยาที่ใช้",
    "rationale": "เวลาเข้านอนและตื่น การงีบ คาเฟอีน แอลกอฮอล์ และยาบางชนิดมีผลต่อการนอน การถามความง่วงหรือสมาธิในเวลากลางวันช่วยเห็นผลกระทบจริง"
   },
   {
    "text": "ตัดสินจากคืนที่นอนแย่ที่สุดคืนเดียว",
    "rationale": "ไม่สะท้อนรูปแบบต่อเนื่องหรือปัจจัยแวดล้อม"
   },
   {
    "text": "ใช้เวลาที่เข้านอนเพียงค่าเดียววินิจฉัยปัญหาการนอน",
    "rationale": "เวลาหลับจริง การตื่นกลางคืน พฤติกรรมและผลกระทบกลางวันเป็นข้อมูลคนละส่วน"
   },
   {
    "text": "ต่อยานอนหลับทุกครั้งที่รายงานว่านอนน้อย",
    "rationale": "การต่อยาโดยไม่ประเมินอาจพลาดสาเหตุและผลไม่พึงประสงค์"
   }
  ],
  "correct": 0,
  "clinicalNote": "เวลาเข้านอนและตื่น การงีบ คาเฟอีน แอลกอฮอล์ และยาบางชนิดมีผลต่อการนอน การถามความง่วงหรือสมาธิในเวลากลางวันช่วยเห็นผลกระทบจริง",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-14": {
  "id": "ple-09-14",
  "sourceId": "ple",
  "title": "ทุกข์หลังผ่านเหตุการณ์สะเทือนใจ",
  "pages": "190",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 27",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG116 · Post-traumatic stress disorder",
    "locator": "1.1.3 Recognition of PTSD; Assessment and coordination of care — risk and functional impairment",
    "url": "https://www.nice.org.uk/guidance/ng116/chapter/recommendations"
   }
  ],
  "key": "ple-09-14",
  "prompt": "ผู้ประสบเหตุมีฝันร้าย หลีกเลี่ยงกิจกรรมและอารมณ์แย่ต่อเนื่อง ควรดำเนินการอย่างไร",
  "options": [
   {
    "text": "ใช้จำนวนชั่วโมงนอนเพียงตัวเดียวตัดสินความรุนแรง",
    "rationale": "ผลกระทบด้านอารมณ์ การทำงาน และความเสี่ยงต่อความปลอดภัยสำคัญด้วย"
   },
   {
    "text": "ประเมินความปลอดภัยและผลกระทบ แล้วประสานการประเมินสุขภาพจิตอย่างเหมาะสม",
    "rationale": "ถามการระลึกเหตุซ้ำ การหลีกเลี่ยงและผลกระทบต่อการใช้ชีวิตอย่างเคารพความพร้อมของผู้รับบริการ ตรวจความปลอดภัยและจัดให้ประเมินต่อโดยไม่สรุปวินิจฉัยจากอาการเดียว"
   },
   {
    "text": "รอคะแนนแบบประเมินสูงก่อนถามความปลอดภัย",
    "rationale": "ข้อกังวลหรืออาการเปลี่ยนแปลงอาจต้องประเมินแม้ยังไม่มีแบบประเมินครบ"
   },
   {
    "text": "ให้เล่ารายละเอียดเหตุการณ์ทั้งหมดทันทีโดยไม่ประเมินความพร้อม",
    "rationale": "การดูแลที่คำนึงถึงความบอบช้ำต้องเคารพความพร้อมและประเมินความปลอดภัยก่อนส่งต่อ"
   }
  ],
  "correct": 1,
  "clinicalNote": "ถามการระลึกเหตุซ้ำ การหลีกเลี่ยงและผลกระทบต่อการใช้ชีวิตอย่างเคารพความพร้อมของผู้รับบริการ ตรวจความปลอดภัยและจัดให้ประเมินต่อโดยไม่สรุปวินิจฉัยจากอาการเดียว",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-15": {
  "id": "ple-09-15",
  "sourceId": "ple",
  "title": "ความกังวลกับยาที่ทำให้ง่วง",
  "pages": "191",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 31–32",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "US FDA · Some Medicines and Driving Don’t Mix",
    "locator": "Which medicines can affect driving? — sedatives and antihistamines",
    "url": "https://www.fda.gov/consumers/consumer-updates/some-medicines-and-driving-dont-mix"
   },
   {
    "title": "NICE NG5 · Medicines optimisation",
    "locator": "1.2 Medicines-related communication systems and 1.3 Medicines reconciliation — current medicine name, strength, form, dose, timing and frequency",
    "url": "https://www.nice.org.uk/guidance/ng5/chapter/recommendations"
   }
  ],
  "key": "ple-09-15",
  "prompt": "ผู้กังวลก่อนงานสำคัญจะหยิบยากล่อมประสาทของเพื่อนมาใช้ ข้อมูลใดควรทวน",
  "options": [
   {
    "text": "ให้ผู้รับบริการเลือกใบที่คุ้นเคยเอง",
    "rationale": "ความคุ้นเคยไม่ยืนยันเจตนาผู้สั่งหรือว่ายาที่ขัดกันปลอดภัย"
   },
   {
    "text": "ยืมยากล่อมประสาทชนิดเดิมของเพื่อนแล้วขับรถได้ทันที",
    "rationale": "การง่วงและความบกพร่องทางการขับขี่แตกต่างตามตัวยา ส่วนยาที่ไม่ได้สั่งให้บุคคลนี้ไม่มีข้อมูลความเหมาะสม"
   },
   {
    "text": "ใช้ใบยาที่มีจำนวนรายการมากกว่าเป็นหลัก",
    "rationale": "จำนวนรายการไม่แสดงว่าคำสั่งนั้นเป็นเวอร์ชันล่าสุดหรือเป็นยาที่ใช้จริง"
   },
   {
    "text": "หลีกเลี่ยงใช้ยาของผู้อื่น ทบทวนยาร่วมและความเสี่ยงต่อการขับรถ แล้วหารือทางเลือกกับผู้รักษา",
    "rationale": "ยากล่อมประสาทอาจทำให้ง่วงและตอบสนองช้าลง การใช้ร่วมกับแอลกอฮอล์หรือยาอื่นอาจเพิ่มความเสี่ยง ควรหารือปัญหากับผู้รักษา"
   }
  ],
  "correct": 3,
  "clinicalNote": "ยากล่อมประสาทอาจทำให้ง่วงและตอบสนองช้าลง การใช้ร่วมกับแอลกอฮอล์หรือยาอื่นอาจเพิ่มความเสี่ยง ควรหารือปัญหากับผู้รักษา",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-16": {
  "id": "ple-09-16",
  "sourceId": "ple",
  "title": "ติดตามความปลอดภัยหลังเริ่มยาต้านซึมเศร้า",
  "pages": "191–192",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 33–38",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG222 · Depression in adults: treatment and management",
    "locator": "1.2 Recognition and assessment — functional impairment, course, risk assessment and suicide risk",
    "url": "https://www.nice.org.uk/guidance/ng222/resources/depression-in-adults-treatment-and-management-pdf-66143832307909#page=10"
   }
  ],
  "key": "ple-09-16",
  "prompt": "ผู้เริ่มยาต้านซึมเศร้าไม่นานนอนแย่ลงและรู้สึกว่าอารมณ์เปลี่ยน ควรประเมินเรื่องใด",
  "options": [
   {
    "text": "รอจนครบระยะรักษาก่อนถามความคิดทำร้ายตนเอง",
    "rationale": "อารมณ์หรือการนอนที่เปลี่ยนหลังเริ่มยาอาจต้องประเมินความปลอดภัยและจัดติดตามเร็วกว่านัดเดิม"
   },
   {
    "text": "เทียบกับประสบการณ์คนอื่นเพื่อเลือกยาด้วยตนเอง",
    "rationale": "แผนรักษาขึ้นกับสาเหตุ โรคร่วม ความต้องการและการตอบสนองรายบุคคล"
   },
   {
    "text": "ถามอาการตั้งแต่เริ่มยา ความปลอดภัย ความคิดทำร้ายตนเอง และจัดติดตามตามความเสี่ยง",
    "rationale": "ช่วงเริ่มหรือเปลี่ยนยาต้านซึมเศร้าควรถามความกระสับกระส่าย อารมณ์ที่แย่ลงและความคิดทำร้ายตนเองโดยตรง หากมีความเสี่ยงทันทีให้ประสานความช่วยเหลือฉุกเฉิน"
   },
   {
    "text": "ใช้จำนวนชั่วโมงนอนเพียงตัวเดียวตัดสินความรุนแรง",
    "rationale": "ผลกระทบด้านอารมณ์ การทำงาน และความเสี่ยงต่อความปลอดภัยสำคัญด้วย"
   }
  ],
  "correct": 2,
  "clinicalNote": "ช่วงเริ่มหรือเปลี่ยนยาต้านซึมเศร้าควรถามความกระสับกระส่าย อารมณ์ที่แย่ลงและความคิดทำร้ายตนเองโดยตรง หากมีความเสี่ยงทันทีให้ประสานความช่วยเหลือฉุกเฉิน",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-17": {
  "id": "ple-09-17",
  "sourceId": "ple",
  "title": "ภาวะซึมเศร้าที่กินได้น้อยลง",
  "pages": "192–193",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 39",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG222 · Depression in adults: treatment and management",
    "locator": "1.2 Recognition and assessment — functional impairment, course, risk assessment and suicide risk",
    "url": "https://www.nice.org.uk/guidance/ng222/resources/depression-in-adults-treatment-and-management-pdf-66143832307909#page=10"
   },
   {
    "title": "NHLBI · Anemia: Diagnosis",
    "locator": "Medical history, complete blood count and additional tests to establish cause",
    "url": "https://www.nhlbi.nih.gov/health/anemia/diagnosis"
   }
  ],
  "key": "ple-09-17",
  "prompt": "ผู้รับบริการไม่มีแรงทำกิจวัตรและรับประทานอาหารได้น้อยลงต่อเนื่อง ควรเก็บอะไร",
  "options": [
   {
    "text": "บันทึกน้ำหนักเพียงค่าเดียวแล้วสรุปภาวะซึมเศร้า",
    "rationale": "น้ำหนักเป็นเพียงส่วนหนึ่ง ต้องประเมินอารมณ์ การทำกิจวัตร และความปลอดภัยประกอบ"
   },
   {
    "text": "รอคะแนนแบบประเมินสูงก่อนถามความปลอดภัย",
    "rationale": "ข้อกังวลหรืออาการเปลี่ยนแปลงอาจต้องประเมินแม้ยังไม่มีแบบประเมินครบ"
   },
   {
    "text": "ประเมินการทำหน้าที่ น้ำหนัก อารมณ์ และความปลอดภัยก่อนเสนอแผนร่วมกัน",
    "rationale": "การทำหน้าที่และการกินที่แย่ลงอาจเกิดได้จากปัญหาอารมณ์หรือโรคทางกาย ควรสอบถามน้ำหนัก อาการอื่นและความปลอดภัยก่อนวางแผนประเมินร่วมกัน"
   },
   {
    "text": "ใช้จำนวนชั่วโมงนอนเพียงตัวเดียวตัดสินความรุนแรง",
    "rationale": "ผลกระทบด้านอารมณ์ การทำงาน และความเสี่ยงต่อความปลอดภัยสำคัญด้วย"
   }
  ],
  "correct": 2,
  "clinicalNote": "การทำหน้าที่และการกินที่แย่ลงอาจเกิดได้จากปัญหาอารมณ์หรือโรคทางกาย ควรสอบถามน้ำหนัก อาการอื่นและความปลอดภัยก่อนวางแผนประเมินร่วมกัน",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-18": {
  "id": "ple-09-18",
  "sourceId": "ple",
  "title": "ภาวะซึมเศร้าหลังเหตุการณ์หัวใจ",
  "pages": "193",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 40",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS Specialist Pharmacy Service · Choosing an antidepressant for people with coronary heart disease",
    "locator": "General considerations; preferred antidepressants — cardiovascular effects and medicines-related risks",
    "url": "https://sps.nhs.uk/articles/choosing-an-antidepressant-for-people-with-coronary-heart-disease/"
   }
  ],
  "key": "ple-09-18",
  "prompt": "ทีมจะเลือกยาต้านซึมเศร้าให้ผู้มีประวัติโรคหลอดเลือดหัวใจและใช้ยาหลายรายการ ควรทบทวนข้อมูลใด",
  "options": [
   {
    "text": "รอคะแนนแบบประเมินสูงก่อนถามความปลอดภัย",
    "rationale": "ข้อกังวลหรืออาการเปลี่ยนแปลงอาจต้องประเมินแม้ยังไม่มีแบบประเมินครบ"
   },
   {
    "text": "ทบทวนภาวะหัวใจ อันตรกิริยา ยาเดิม และความต้องการของผู้รับบริการ",
    "rationale": "ในโรคหลอดเลือดหัวใจ ยาต้านซึมเศร้าบางชนิดมีผลต่อจังหวะหรือการนำไฟฟ้าหัวใจ และบางชนิดเพิ่มความเสี่ยงเลือดออกเมื่อใช้ร่วมกับยาต้านเกล็ดเลือด"
   },
   {
    "text": "เทียบกับประสบการณ์คนอื่นเพื่อเลือกยาด้วยตนเอง",
    "rationale": "แผนรักษาขึ้นกับสาเหตุ โรคร่วม ความต้องการและการตอบสนองรายบุคคล"
   },
   {
    "text": "เลือกยาต้านซึมเศร้าจากความชอบของผู้สั่งเพียงอย่างเดียว",
    "rationale": "ภาวะหัวใจ ยาร่วมและความต้องการของผู้รับบริการมีผลต่อความเหมาะสม"
   }
  ],
  "correct": 1,
  "clinicalNote": "ในโรคหลอดเลือดหัวใจ ยาต้านซึมเศร้าบางชนิดมีผลต่อจังหวะหรือการนำไฟฟ้าหัวใจ และบางชนิดเพิ่มความเสี่ยงเลือดออกเมื่อใช้ร่วมกับยาต้านเกล็ดเลือด",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-19": {
  "id": "ple-09-19",
  "sourceId": "ple",
  "title": "ยากดประสาทหลายชนิด",
  "pages": "187",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 16",
  "status": "needs-review",
  "verification": "needs-review",
  "refs": [
   {
    "title": "NHS · Poisoning",
    "locator": "Immediate action required — loss of consciousness or breathing difficulty after possible exposure",
    "url": "https://www.nhs.uk/conditions/Poisoning/"
   },
   {
    "title": "CDC · What to Do If You Think Someone Is Overdosing",
    "locator": "Steps to respond to suspected opioid overdose — emergency services, naloxone and breathing support",
    "url": "https://www.cdc.gov/stop-overdose/response/index.html"
   }
  ],
  "key": "ple-09-19",
  "prompt": "ผู้ใช้ยานอนหลับถูกพบว่าไม่รู้สึกตัวและหายใจช้า ไม่ทราบชนิดยาที่ได้รับทั้งหมด ควรทำอันดับแรก",
  "options": [
   {
    "text": "รอให้ผู้ได้รับยาสามารถตอบชื่อยาได้เองก่อนขอความช่วยเหลือ",
    "rationale": "อาการไม่รู้สึกตัวร่วมกับหายใจช้าเป็นอันตรายก่อนจะทราบชนิดยา"
   },
   {
    "text": "รอให้ตื่นแล้วถามปริมาณยาก่อนโทรขอความช่วยเหลือ",
    "rationale": "เมื่อหายใจไม่พอ การรออาจเกิดอันตรายรุนแรง"
   },
   {
    "text": "เปิดระบบฉุกเฉินและแจ้งสิ่งที่ทราบกับทีมโดยไม่ชะลอเพื่อระบุชื่อยาทุกตัว",
    "rationale": "การเว้นกุญแจคำตอบไว้ทำให้ผู้ตรวจสอบสามารถทวนข้อมูลตั้งต้นและเอกสารเฉพาะได้ก่อนนำชุดนี้ไปใช้ให้คะแนน"
   },
   {
    "text": "ให้ดื่มน้ำเพื่อให้ร่างกายขับยา",
    "rationale": "ผู้ไม่รู้สึกตัวเสี่ยงสำลักและการดื่มน้ำไม่กลับภาวะกดหายใจ"
   }
  ],
  "correct": null,
  "clinicalNote": "เมื่อไม่ตอบสนองหรือหายใจผิดปกติ ให้เรียกทีมฉุกเฉินและช่วยหายใจตามการฝึกทันที แนวทาง naloxone ใช้เมื่อสงสัยโอปิออยด์ การระบุสารจากข้อมูลเท่านี้ยังทำไม่ได้",
  "issues": [
   "ระงับการให้คะแนน ต้องทวนภาพ ข้อมูลตั้งต้น หรือหลักฐานเฉพาะก่อนกำหนดกุญแจคำตอบ",
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-10-01": {
  "id": "ple-10-01",
  "sourceId": "ple",
  "title": "รับแจ้งอาการไม่พึงประสงค์จากยาคุม",
  "pages": "208",
  "topic": "นรีเวช",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 10 นรีเวช · ข้อ 1–4",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Mayo Clinic · Combination birth control pills",
    "locator": "When to call your health care provider — clot or vascular warning signs, including new chest pain or shortness of breath",
    "url": "https://www.mayoclinic.org/tests-procedures/combination-birth-control-pills/about/pac-20385282"
   },
   {
    "title": "NICE NG5 · Medicines optimisation",
    "locator": "1.2 Medicines-related communication systems and 1.3 Medicines reconciliation — current medicine name, strength, form, dose, timing and frequency",
    "url": "https://www.nice.org.uk/guidance/ng5/chapter/recommendations"
   }
  ],
  "key": "ple-10-01",
  "prompt": "ผู้ใช้ยาเม็ดคุมกำเนิดชนิดฮอร์โมนรวมซื้อเองโทรมารายงานว่าเกิดอาการผิดปกติ เภสัชกรควรเริ่มประเมินอย่างไร",
  "options": [
   {
    "text": "กรอกว่าแพ้ฮอร์โมนทั้งหมดโดยไม่ระบุชื่อผลิตภัณฑ์",
    "rationale": "คำกว้าง ๆ ไม่พอสำหรับประเมินความสัมพันธ์และอาจทำให้ห้ามยาที่ใช้ได้"
   },
   {
    "text": "ใช้ใบยาที่มีจำนวนรายการมากกว่าเป็นหลัก",
    "rationale": "จำนวนรายการไม่แสดงว่าคำสั่งนั้นเป็นเวอร์ชันล่าสุดหรือเป็นยาที่ใช้จริง"
   },
   {
    "text": "คัดกรองอาการเตือนทันที หากพบให้ส่งฉุกเฉิน พร้อมบันทึกชื่อผลิตภัณฑ์ วันเริ่ม อาการ และยาร่วม",
    "rationale": "ต้องถามอาการเตือนก่อนซักรายละเอียดผลิตภัณฑ์ ผู้ที่เจ็บหน้าอก หอบเฉียบพลันหรือมีอาการทางระบบประสาทใหม่ต้องประเมินฉุกเฉิน"
   },
   {
    "text": "จัดรายการจากชื่อการค้าที่จำได้เท่านั้น",
    "rationale": "ชื่อคล้ายกันอาจเป็นคนละตัวยาหรือความแรงและชื่อเดียวกันอาจมีหลายรูปแบบ"
   }
  ],
  "correct": 2,
  "clinicalNote": "ต้องถามอาการเตือนก่อนซักรายละเอียดผลิตภัณฑ์ ผู้ที่เจ็บหน้าอก หอบเฉียบพลันหรือมีอาการทางระบบประสาทใหม่ต้องประเมินฉุกเฉิน",
  "issues": [],
  "independentApproval": false
 },
 "ple-10-02": {
  "id": "ple-10-02",
  "sourceId": "ple",
  "title": "อาการช่วงเปลี่ยนผ่านสู่หมดประจำเดือน",
  "pages": "209–211",
  "topic": "นรีเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 10 นรีเวช · ข้อ 5–15",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG23 · Menopause: identification and management",
    "locator": "Individualised care; benefits and risks of HRT; Starting and stopping HRT; Reviewing treatment",
    "url": "https://www.nice.org.uk/guidance/ng23/chapter/recommendations"
   }
  ],
  "key": "ple-10-02",
  "prompt": "ผู้หญิงมีอาการรบกวนชีวิตและถามถึงฮอร์โมนทดแทน ควรคุยเรื่องอะไร",
  "options": [
   {
    "text": "เปลี่ยนขนาดตามอาการวันเดียวโดยไม่ทวนยาร่วม",
    "rationale": "อาการใหม่อาจมีสาเหตุอื่นและต้องประเมินความปลอดภัย"
   },
   {
    "text": "เริ่มฮอร์โมนจากอายุเพียงอย่างเดียวโดยไม่ถามเป้าหมายการรักษา",
    "rationale": "ความรุนแรงของอาการ ประวัติสุขภาพและความต้องการกำหนดว่าสมดุลประโยชน์ความเสี่ยงเหมาะหรือไม่"
   },
   {
    "text": "ทบทวนอาการ เป้าหมาย ประวัติสุขภาพ และประโยชน์กับความเสี่ยงเฉพาะราย",
    "rationale": "ประโยชน์และความเสี่ยงของฮอร์โมนขึ้นกับอาการ ภาวะสุขภาพ และรูปแบบการให้ยา ประวัติการมีมดลูกและความเสี่ยงลิ่มเลือดมีผลต่อการหารือทางเลือก"
   },
   {
    "text": "เลือกฮอร์โมนจากขนาดที่เพื่อนใช้ได้ผล",
    "rationale": "ไม่ยืนยันความเหมาะสมกับประวัติสุขภาพหรือสูตรเดิมของบุคคลนี้"
   }
  ],
  "correct": 2,
  "clinicalNote": "ประโยชน์และความเสี่ยงของฮอร์โมนขึ้นกับอาการ ภาวะสุขภาพ และรูปแบบการให้ยา ประวัติการมีมดลูกและความเสี่ยงลิ่มเลือดมีผลต่อการหารือทางเลือก",
  "issues": [],
  "independentApproval": false
 },
 "ple-10-03": {
  "id": "ple-10-03",
  "sourceId": "ple",
  "title": "ปวดประจำเดือนกระทบกิจวัตร",
  "pages": "211–212",
  "topic": "นรีเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 10 นรีเวช · ข้อ 16–20",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Period pain",
    "locator": "Urgent advice — severe or worse-than-usual pain; when to see a GP for heavier or more painful periods",
    "url": "https://www.nhs.uk/symptoms/period-pain/"
   }
  ],
  "key": "ple-10-03",
  "prompt": "ผู้มีอาการปวดประจำเดือนมากขึ้นจนหยุดงานบ่อย ควรทบทวนเมื่อใดควรส่งต่ออย่างไร",
  "options": [
   {
    "text": "ถามความรุนแรง การเปลี่ยนแปลงจากเดิม และการตอบสนองต่อการบรรเทาเพื่อส่งประเมิน",
    "rationale": "อาการปวดแย่ลงหรือทำกิจวัตรไม่ได้สมควรได้รับการประเมิน หากปวดรุนแรงกว่าปกติและการบรรเทาที่ใช้ไม่ได้ผล ควรขอรับการประเมินเร่งด่วน"
   },
   {
    "text": "ใช้วันที่เริ่มมีประจำเดือนครั้งแรกเท่านั้นเป็นเกณฑ์ส่งต่อ",
    "rationale": "การเปลี่ยนแปลงจากเดิมและผลต่อกิจวัตรมีความสำคัญต่อการหาสาเหตุรอง"
   },
   {
    "text": "ยืนยันว่าเป็นอาการปกติจากอายุเท่านั้น",
    "rationale": "อายุไม่ตัดภาวะที่ทำให้ปวดประจำเดือนมากขึ้น"
   },
   {
    "text": "ถามเฉพาะว่าประจำเดือนมาตรงวันหรือไม่",
    "rationale": "ยังพลาดลักษณะความปวด ปริมาณเลือดและอาการร่วม"
   }
  ],
  "correct": 0,
  "clinicalNote": "อาการปวดแย่ลงหรือทำกิจวัตรไม่ได้สมควรได้รับการประเมิน หากปวดรุนแรงกว่าปกติและการบรรเทาที่ใช้ไม่ได้ผล ควรขอรับการประเมินเร่งด่วน",
  "issues": [],
  "independentApproval": false
 },
 "ple-10-04": {
  "id": "ple-10-04",
  "sourceId": "ple",
  "title": "ขอใช้ยาแก้ปวดหลายตัวในรอบเดือน",
  "pages": "213–214",
  "topic": "นรีเวช",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 10 นรีเวช · ข้อ 21–26",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG5 · Medicines optimisation",
    "locator": "1.2 Medicines-related communication systems and 1.3 Medicines reconciliation — current medicine name, strength, form, dose, timing and frequency",
    "url": "https://www.nice.org.uk/guidance/ng5/chapter/recommendations"
   },
   {
    "title": "NHS · Ibuprofen for adults",
    "locator": "Taking ibuprofen with other medicines — other NSAIDs and increased ulcer risk",
    "url": "https://www.nhs.uk/medicines/ibuprofen-for-adults/"
   }
  ],
  "key": "ple-10-04",
  "prompt": "ผู้มีอาการปวดประจำเดือนกำลังจะซื้อยาเพิ่มแต่จำชื่อยาที่รับประทานไปไม่ได้ ควรทำอะไร",
  "options": [
   {
    "text": "เลือกยาคนละยี่ห้อแล้วสรุปว่าตัวยาไม่ซ้ำ",
    "rationale": "ชื่อการค้าต่างกันยังอาจมีตัวยาเดียวกันหรือยากลุ่มเดียวกัน"
   },
   {
    "text": "ตรวจชื่อสามัญ ขนาด และเวลาที่รับประทานล่าสุดก่อนแนะนำยาต่อ",
    "rationale": "ตรวจว่าตัวยาที่รับไปแล้วเป็น NSAID หรือส่วนผสมในยาสูตรผสมหรือไม่ การใช้ NSAID สองชนิดพร้อมกันเพิ่มโอกาสเกิดผลเสีย เช่น แผลในทางเดินอาหาร"
   },
   {
    "text": "ใช้ใบยาที่มีจำนวนรายการมากกว่าเป็นหลัก",
    "rationale": "จำนวนรายการไม่แสดงว่าคำสั่งนั้นเป็นเวอร์ชันล่าสุดหรือเป็นยาที่ใช้จริง"
   },
   {
    "text": "จัดรายการจากชื่อการค้าที่จำได้เท่านั้น",
    "rationale": "ชื่อคล้ายกันอาจเป็นคนละตัวยาหรือความแรงและชื่อเดียวกันอาจมีหลายรูปแบบ"
   }
  ],
  "correct": 1,
  "clinicalNote": "ตรวจว่าตัวยาที่รับไปแล้วเป็น NSAID หรือส่วนผสมในยาสูตรผสมหรือไม่ การใช้ NSAID สองชนิดพร้อมกันเพิ่มโอกาสเกิดผลเสีย เช่น แผลในทางเดินอาหาร",
  "issues": [],
  "independentApproval": false
 },
 "ple-10-05": {
  "id": "ple-10-05",
  "sourceId": "ple",
  "title": "คุมกำเนิดฉุกเฉินและแผนระยะยาว",
  "pages": "214–216",
  "topic": "นรีเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 10 นรีเวช · ข้อ 27–30",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "CDC · US Selected Practice Recommendations: Emergency contraception",
    "locator": "Timing; use of regular contraception after emergency contraceptive pills",
    "url": "https://www.cdc.gov/contraception/hcp/usspr/emergency-contraception.html"
   }
  ],
  "key": "ple-10-05",
  "prompt": "ผู้รับบริการมาปรึกษาหลังมีเพศสัมพันธ์โดยไม่ได้ป้องกันและต้องการวิธีคุมต่อเนื่อง ควรเก็บอะไร",
  "options": [
   {
    "text": "นับวันจากวันที่ควรมีประจำเดือนรอบหน้าแทนเวลาที่เกิดเหตุ",
    "rationale": "การเลือกรูปแบบคุมฉุกเฉินอาศัยเวลาหลังสัมผัสจริงและเงื่อนไขเฉพาะราย"
   },
   {
    "text": "ถามเวลาที่เกิดเหตุ วิธีคุมที่ใช้ ยาร่วม และประสานทางเลือกที่เหมาะกับเวลาอย่างรวดเร็ว",
    "rationale": "เวลาหลังมีเพศสัมพันธ์มีผลต่อทางเลือกคุมกำเนิดฉุกเฉิน การเริ่มวิธีคุมกำเนิดต่อเนื่องต้องสัมพันธ์กับชนิดของวิธีฉุกเฉินที่เลือก"
   },
   {
    "text": "กำหนดทางเลือกจากวันรอบเดือนโดยไม่ถามเวลาสัมผัส",
    "rationale": "วันของรอบเดือนไม่ยืนยันช่วงเวลาหลังเหตุที่เกิดจริง"
   },
   {
    "text": "ถือว่าการใช้ครั้งนี้คุมได้ตลอดเดือน",
    "rationale": "วิธีฉุกเฉินไม่ทดแทนการวางแผนคุมต่อเนื่อง"
   }
  ],
  "correct": 1,
  "clinicalNote": "เวลาหลังมีเพศสัมพันธ์มีผลต่อทางเลือกคุมกำเนิดฉุกเฉิน การเริ่มวิธีคุมกำเนิดต่อเนื่องต้องสัมพันธ์กับชนิดของวิธีฉุกเฉินที่เลือก",
  "issues": [],
  "independentApproval": false
 },
 "ple-10-06": {
  "id": "ple-10-06",
  "sourceId": "ple",
  "title": "ประเมินซ้ำเมื่อใช้ฮอร์โมนทดแทน",
  "pages": "216–218",
  "topic": "นรีเวช",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 10 นรีเวช · ข้อ 31–35",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG23 · Menopause: identification and management",
    "locator": "Individualised care; benefits and risks of HRT; Starting and stopping HRT; Reviewing treatment",
    "url": "https://www.nice.org.uk/guidance/ng23/chapter/recommendations"
   }
  ],
  "key": "ple-10-06",
  "prompt": "ผู้ใช้ฮอร์โมนทดแทนแจ้งอาการใหม่ที่รบกวนชีวิตและอยากปรับเอง ควรทำอย่างไร",
  "options": [
   {
    "text": "เลียนแบบการปรับฮอร์โมนของผู้ใช้รายอื่นที่อายุเท่ากัน",
    "rationale": "สูตรยา ภาวะสุขภาพ รูปแบบอาการ และความเสี่ยงอาจต่างกันแม้อายุเท่ากัน"
   },
   {
    "text": "ทบทวนชนิดยา อาการ และความเสี่ยงร่วมกับผู้รักษาก่อนปรับสูตร",
    "rationale": "ควรทบทวนประสิทธิผล ผลไม่พึงประสงค์ และรูปแบบยาเมื่ออาการเปลี่ยน การมีเลือดออกผิดกำหนดต้องประเมินตามเวลาที่สัมพันธ์กับการเริ่มหรือปรับ HRT และความรุนแรง"
   },
   {
    "text": "ใช้ระดับอายุเป็นเกณฑ์เดียวให้ทุกคนได้สูตรเดียวกัน",
    "rationale": "ผู้มีอายุเท่ากันอาจมีอาการและความเสี่ยงต่างกัน"
   },
   {
    "text": "เปลี่ยนขนาดตามอาการวันเดียวโดยไม่ทวนยาร่วม",
    "rationale": "อาการใหม่อาจมีสาเหตุอื่นและต้องประเมินความปลอดภัย"
   }
  ],
  "correct": 1,
  "clinicalNote": "ควรทบทวนประสิทธิผล ผลไม่พึงประสงค์ และรูปแบบยาเมื่ออาการเปลี่ยน การมีเลือดออกผิดกำหนดต้องประเมินตามเวลาที่สัมพันธ์กับการเริ่มหรือปรับ HRT และความรุนแรง",
  "issues": [],
  "independentApproval": false
 },
 "ple-11-01": {
  "id": "ple-11-01",
  "sourceId": "ple",
  "title": "ยากดภูมิกับยารักษาเกาต์",
  "pages": "226–228",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 1–11 โดยเฉพาะ 3–4",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "DailyMed · IMURAN (azathioprine) label",
    "locator": "Drug Interactions — Use with xanthine oxidase inhibitors; Laboratory Tests — complete blood counts",
    "url": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=4d62b6e4-a9d4-4818-e063-6394a90aa208"
   }
  ],
  "key": "ple-11-01",
  "prompt": "ผู้ใช้ azathioprine ได้รับใบยาใหม่ที่มี allopurinol ซึ่งยังไม่มีแผนปรับยา ควรทำอะไร",
  "options": [
   {
    "text": "ทวนเฉพาะระดับกรดยูริก",
    "rationale": "การติดตามยาเกาต์อย่างเดียวไม่ประเมินพิษของ thiopurine"
   },
   {
    "text": "ทวนอันตรกิริยาและประสานแพทย์ผู้ดูแลก่อนจ่ายร่วมกัน",
    "rationale": "allopurinol ยับยั้งการกำจัดเมแทบอไลต์ของ azathioprine ผ่าน xanthine oxidase ทำให้เสี่ยงกดไขกระดูก ต้องให้ผู้สั่งยากำหนดแผนปรับยาและติดตามเม็ดเลือดก่อนใช้คู่กัน"
   },
   {
    "text": "เลือกเม็ดคนละสีเพื่อป้องกันปัญหา",
    "rationale": "การจำแนกเม็ดช่วยกันหยิบผิด แต่ไม่ลดอันตรกิริยา"
   },
   {
    "text": "ตรวจเพียงว่าปริมาณ allopurinol อยู่ในกรอบปกติแล้วจ่ายได้",
    "rationale": "ความเสี่ยงกับ azathioprine เกี่ยวกับอันตรกิริยาระหว่างยา ไม่ได้ตัดออกด้วยขนาดปรกติของยาแต่ละรายการ"
   }
  ],
  "correct": 1,
  "clinicalNote": "allopurinol ยับยั้งการกำจัดเมแทบอไลต์ของ azathioprine ผ่าน xanthine oxidase ทำให้เสี่ยงกดไขกระดูก ต้องให้ผู้สั่งยากำหนดแผนปรับยาและติดตามเม็ดเลือดก่อนใช้คู่กัน",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-11-02": {
  "id": "ple-11-02",
  "sourceId": "ple",
  "title": "แพ้ยาต้านการอักเสบ",
  "pages": "228",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ประเมินและบันทึกประวัติแพ้ยา",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 8",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG183 · Drug allergy: diagnosis and management",
    "locator": "1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity",
    "url": "https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16"
   }
  ],
  "key": "ple-11-02",
  "prompt": "ผู้รับบริการเล่าว่าเคยมีผื่นจากยาแก้ปวดกลุ่ม NSAIDs และอยากซื้อยาคล้ายกัน ควรขยายประวัติอย่างไร",
  "options": [
   {
    "text": "บันทึกชนิดยาต้นเหตุ เวลา ลักษณะอาการ และยากลุ่มเดียวกันที่เคยรับได้",
    "rationale": "ข้อมูลชื่อยา ระยะห่างจากมื้อยา อาการ และการทนต่อ NSAID ตัวอื่นช่วยประเมินรูปแบบปฏิกิริยา หลีกเลี่ยงให้ทดลองยากลุ่มเดียวกันเอง"
   },
   {
    "text": "ใช้สีหรือรูปทรงเม็ดยาแทนชื่อสาร",
    "rationale": "รูปร่างเปลี่ยนตามผู้ผลิตและระบุยาต้องสงสัยไม่ได้แน่นอน"
   },
   {
    "text": "เลือก NSAID ตัวอื่นจากชื่อกลุ่มโดยไม่ซักประวัติอาการเดิม",
    "rationale": "ต้องแยกผลข้างเคียงและรูปแบบแพ้ยา จึงจะประเมินทางเลือกได้"
   },
   {
    "text": "ลงบันทึกว่าแพ้ยาทุกชนิดในกลุ่มทันที",
    "rationale": "การห้ามทั้งกลุ่มโดยไม่ทราบปฏิกิริยาอาจตัดทางเลือกโดยไม่มีเหตุผล"
   }
  ],
  "correct": 0,
  "clinicalNote": "ข้อมูลชื่อยา ระยะห่างจากมื้อยา อาการ และการทนต่อ NSAID ตัวอื่นช่วยประเมินรูปแบบปฏิกิริยา หลีกเลี่ยงให้ทดลองยากลุ่มเดียวกันเอง",
  "issues": [],
  "independentApproval": false
 },
 "ple-11-03": {
  "id": "ple-11-03",
  "sourceId": "ple",
  "title": "ข้อมูลแพ้ข้ามจากรูปสาร",
  "pages": "234–235",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ประเมินและบันทึกประวัติแพ้ยา",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 21",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG183 · Drug allergy: diagnosis and management",
    "locator": "1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity",
    "url": "https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16"
   },
   {
    "title": "CDC · Penicillin Allergy",
    "locator": "Validating penicillin or another β-lactam antibiotic allergy — detailed history, specialist evaluation when appropriate",
    "url": "https://www.cdc.gov/std/treatment-guidelines/penicillin-allergy.htm"
   }
  ],
  "key": "ple-11-03",
  "prompt": "ผู้ให้คำปรึกษาได้รับเพียงรูปโครงสร้างยาและข้อความว่าเคยแพ้ แต่ไม่ทราบอาการ ควรขออะไร",
  "options": [
   {
    "text": "ลงบันทึกว่าแพ้ยาทุกชนิดในกลุ่มทันที",
    "rationale": "การห้ามทั้งกลุ่มโดยไม่ทราบปฏิกิริยาอาจตัดทางเลือกโดยไม่มีเหตุผล"
   },
   {
    "text": "ยืนยันตัวยาและชนิดปฏิกิริยาจากประวัติก่อนประเมินการแพ้ข้าม",
    "rationale": "การคาดการแพ้ข้ามขึ้นกับทั้งยาที่ระบุได้จริงและลักษณะของปฏิกิริยา การเห็นโครงสร้างอย่างเดียวไม่ยืนยันว่าเคยแพ้สารนั้น"
   },
   {
    "text": "ลบการแจ้งแพ้เพราะไม่พบบัตรกระดาษ",
    "rationale": "ควรบันทึกความไม่แน่นอนและสืบประวัติเพิ่มโดยรักษาข้อมูลความปลอดภัยไว้"
   },
   {
    "text": "จับคู่การแพ้ข้ามจากลักษณะภาพโครงสร้างเพียงอย่างเดียว",
    "rationale": "ประวัติอาการและชนิดปฏิกิริยาจำเป็นต่อการประเมินความเสี่ยงรายบุคคล"
   }
  ],
  "correct": 1,
  "clinicalNote": "การคาดการแพ้ข้ามขึ้นกับทั้งยาที่ระบุได้จริงและลักษณะของปฏิกิริยา การเห็นโครงสร้างอย่างเดียวไม่ยืนยันว่าเคยแพ้สารนั้น",
  "issues": [],
  "independentApproval": false
 },
 "ple-11-04": {
  "id": "ple-11-04",
  "sourceId": "ple",
  "title": "สงสัยพาราเซตามอลเกินขนาด",
  "pages": "235",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 22",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "US FDA · Acetaminophen",
    "locator": "Acetaminophen overdose — get medical help or contact Poison Control immediately",
    "url": "https://www.fda.gov/drugs/safe-use-over-counter-pain-relievers-and-fever-reducers/acetaminophen"
   }
  ],
  "key": "ple-11-04",
  "prompt": "ผู้รับบริการพบว่าใช้ผลิตภัณฑ์แก้หวัดกับยาแก้ปวดที่มีพาราเซตามอลซ้ำเกินที่แนะนำ แม้ยังไม่มีอาการ ควรทำอย่างไร",
  "options": [
   {
    "text": "ติดต่อบริการพิษวิทยาหรือบริการฉุกเฉินทันที พร้อมแจ้งชื่อผลิตภัณฑ์ ปริมาณ และเวลา",
    "rationale": "พาราเซตามอลเกินขนาดอาจทำลายตับแม้ช่วงแรกยังรู้สึกปกติ ให้นำฉลากทุกผลิตภัณฑ์และเวลาที่รับยามาช่วยทีมประเมินทันที"
   },
   {
    "text": "บอกว่าพาราเซตามอลไม่น่าเกินเพราะผลิตภัณฑ์หนึ่งเป็นยาหวัด",
    "rationale": "ยาหวัดสูตรผสมอาจมีพาราเซตามอล จึงต้องรวมปริมาณจากทุกผลิตภัณฑ์"
   },
   {
    "text": "นับจำนวนยี่ห้อแทนปริมาณตัวยารวม",
    "rationale": "แต่ละผลิตภัณฑ์มีความแรงและปริมาณพาราเซตามอลต่างกัน"
   },
   {
    "text": "หยุดเฉพาะยาที่ระบุคำว่าแก้ปวดแล้วใช้ยาหวัดต่อ",
    "rationale": "ยาหวัดหลายสูตรยังมีพาราเซตามอลซ้ำ"
   }
  ],
  "correct": 0,
  "clinicalNote": "พาราเซตามอลเกินขนาดอาจทำลายตับแม้ช่วงแรกยังรู้สึกปกติ ให้นำฉลากทุกผลิตภัณฑ์และเวลาที่รับยามาช่วยทีมประเมินทันที",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-11-05": {
  "id": "ple-11-05",
  "sourceId": "ple",
  "title": "ประวัติแพ้เพนิซิลลินก่อนรับยาปฏิชีวนะ",
  "pages": "236",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ประเมินและบันทึกประวัติแพ้ยา",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 23",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG183 · Drug allergy: diagnosis and management",
    "locator": "1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity",
    "url": "https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16"
   }
  ],
  "key": "ple-11-05",
  "prompt": "ผู้ป่วยมีบัตรแพ้ยาแต่ไม่ได้ระบุอาการ ข้อมูลใดทำให้การส่งต่อใช้ได้จริง",
  "options": [
   {
    "text": "ใช้สีหรือรูปทรงเม็ดยาแทนชื่อสาร",
    "rationale": "รูปร่างเปลี่ยนตามผู้ผลิตและระบุยาต้องสงสัยไม่ได้แน่นอน"
   },
   {
    "text": "ระบุว่าเคยแพ้ยาอินทรีย์โดยไม่ลงชื่อสามัญหรืออาการ",
    "rationale": "ทีมผู้จ่ายไม่สามารถระบุสารต้องสงสัยและระดับความเสี่ยงจากข้อมูลเช่นนั้น"
   },
   {
    "text": "ลงบันทึกว่าแพ้ยาทุกชนิดในกลุ่มทันที",
    "rationale": "การห้ามทั้งกลุ่มโดยไม่ทราบปฏิกิริยาอาจตัดทางเลือกโดยไม่มีเหตุผล"
   },
   {
    "text": "แนบชื่อสามัญและบันทึกลักษณะ เวลา ความรุนแรง รวมถึงการรักษาที่ได้รับ",
    "rationale": "บันทึกด้วยถ้อยคำที่แยกว่าเกิดอาการใดและเมื่อใด รวมทั้งข้อมูลที่ยังยืนยันไม่ได้ เพื่อให้การส่งต่อใช้ประเมินความเสี่ยงได้จริง"
   }
  ],
  "correct": 3,
  "clinicalNote": "บันทึกด้วยถ้อยคำที่แยกว่าเกิดอาการใดและเมื่อใด รวมทั้งข้อมูลที่ยังยืนยันไม่ได้ เพื่อให้การส่งต่อใช้ประเมินความเสี่ยงได้จริง",
  "issues": [],
  "independentApproval": false
 },
 "ple-11-06": {
  "id": "ple-11-06",
  "sourceId": "ple",
  "title": "ภูมิแพ้หลังกวาดฝุ่น",
  "pages": "237",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ให้คำแนะนำและลดการเกิดซ้ำ",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 24",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Allergic rhinitis",
    "locator": "Causes of allergic rhinitis; How to prevent allergic rhinitis",
    "url": "https://www.nhs.uk/conditions/allergic-rhinitis/"
   }
  ],
  "key": "ple-11-06",
  "prompt": "ผู้มีอาการจามและคันจมูกเฉพาะเวลาปัดฝุ่นในบ้าน ควรนำข้อมูลใดมาใช้",
  "options": [
   {
    "text": "นับเฉพาะจำนวนครั้งที่สั่งน้ำมูกในร้าน",
    "rationale": "ตัวเลขครั้งเดียวไม่บอกสิ่งกระตุ้นหรือผลกระทบต่อกิจวัตร"
   },
   {
    "text": "สรุปว่าติดเชื้อแบคทีเรียเมื่อมีน้ำมูก",
    "rationale": "น้ำมูกและจามเพียงอย่างเดียวไม่ยืนยันการติดเชื้อที่ต้องใช้ยาปฏิชีวนะ"
   },
   {
    "text": "เพิ่มยาแก้แพ้เป็นสิ่งแรกโดยไม่ถามว่าปัดฝุ่นเวลาใด",
    "rationale": "รูปแบบอาการที่สัมพันธ์กับฝุ่นอาจนำไปสู่การลดสิ่งกระตุ้นและติดตามผลได้"
   },
   {
    "text": "ระบุสิ่งกระตุ้นที่สัมพันธ์กับอาการและหาวิธีลดการสัมผัส",
    "rationale": "รูปแบบอาการที่สัมพันธ์กับการทำความสะอาดช่วยชี้สิ่งกระตุ้น ควรหารือวิธีลดการสัมผัสที่ทำได้และติดตามผลต่ออาการ"
   }
  ],
  "correct": 3,
  "clinicalNote": "รูปแบบอาการที่สัมพันธ์กับการทำความสะอาดช่วยชี้สิ่งกระตุ้น ควรหารือวิธีลดการสัมผัสที่ทำได้และติดตามผลต่ออาการ",
  "issues": [],
  "independentApproval": false
 },
 "ple-11-07": {
  "id": "ple-11-07",
  "sourceId": "ple",
  "title": "ภูมิแพ้ในผู้ต้องขับรถ",
  "pages": "238",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 25–26",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "US FDA · Some Medicines and Driving Don’t Mix",
    "locator": "Which medicines can affect driving? — sedatives and antihistamines",
    "url": "https://www.fda.gov/consumers/consumer-updates/some-medicines-and-driving-dont-mix"
   },
   {
    "title": "NHS · About chlorphenamine",
    "locator": "Key facts — sedating antihistamine and combination products",
    "url": "https://www.nhs.uk/medicines/chlorphenamine-including-piriton/about-chlorphenamine/"
   }
  ],
  "key": "ple-11-07",
  "prompt": "ผู้มีน้ำมูกและจามหลายวันต่อสัปดาห์แจ้งว่าต้องขับรถทุกเช้า ควรพิจารณาอะไร",
  "options": [
   {
    "text": "เปลี่ยนยาแก้แพ้ทุกครั้งโดยไม่เก็บประวัติ",
    "rationale": "อาจพลาดสิ่งกระตุ้นที่ลดได้หรือการใช้ยาที่คลาดเคลื่อน"
   },
   {
    "text": "ทวนผลกระทบต่อการทำงานและฤทธิ์ทำให้ง่วงของผลิตภัณฑ์ก่อนเสนอทางเลือก",
    "rationale": "ยาแก้แพ้บางชนิดทำให้ง่วงและตอบสนองช้าลง ควรตรวจตัวยาในผลิตภัณฑ์ทุกตัวและคุยถึงเวลาที่ต้องใช้สมาธิหรือขับรถ"
   },
   {
    "text": "สรุปว่าติดเชื้อแบคทีเรียเมื่อมีน้ำมูก",
    "rationale": "น้ำมูกและจามเพียงอย่างเดียวไม่ยืนยันการติดเชื้อที่ต้องใช้ยาปฏิชีวนะ"
   },
   {
    "text": "เลือกยาที่ทำให้ง่วงมากที่สุดเพราะคาดว่าออกฤทธิ์แรงกว่า",
    "rationale": "ความง่วงเพิ่มความเสี่ยงขณะขับรถและไม่ใช่ตัวแทนประสิทธิผลที่ต้องการ"
   }
  ],
  "correct": 1,
  "clinicalNote": "ยาแก้แพ้บางชนิดทำให้ง่วงและตอบสนองช้าลง ควรตรวจตัวยาในผลิตภัณฑ์ทุกตัวและคุยถึงเวลาที่ต้องใช้สมาธิหรือขับรถ",
  "issues": [],
  "independentApproval": false
 },
 "ple-11-08": {
  "id": "ple-11-08",
  "sourceId": "ple",
  "title": "ภูมิแพ้จมูกร่วมกับโรคตา",
  "pages": "239",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 27",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Glaucoma Research Foundation · Allergy and decongestant medications",
    "locator": "Angle-closure and open-angle glaucoma; checking OTC combination products with the eye specialist",
    "url": "https://glaucoma.org/articles/when-people-with-glaucoma-should-avoid-allergy-and-decongestant-medications"
   }
  ],
  "key": "ple-11-08",
  "prompt": "ผู้มีต้อหินหาซื้อยารวมแก้คัดจมูกโดยไม่ทราบส่วนประกอบ ควรทำอะไร",
  "options": [
   {
    "text": "จัดรายการจากชื่อการค้าที่จำได้เท่านั้น",
    "rationale": "ชื่อคล้ายกันอาจเป็นคนละตัวยาหรือความแรงและชื่อเดียวกันอาจมีหลายรูปแบบ"
   },
   {
    "text": "ตรวจชนิดยา โรคตาที่เป็น และคำเตือนเฉพาะรายก่อนจ่าย",
    "rationale": "ส่วนประกอบในยาแก้หวัดชนิดรวมบางตัวอาจเพิ่มความเสี่ยงมุมตาปิดในผู้ที่มุมตาแคบ ควรยืนยันชนิดต้อหินและปรึกษาทีมจักษุก่อนใช้เมื่อไม่แน่ใจ"
   },
   {
    "text": "เลือกยาแก้คัดจมูกโดยไม่ทราบชนิดต้อหิน",
    "rationale": "ข้อควรระวังขึ้นกับต้อหินและสารออกฤทธิ์ ต้องตรวจทั้งสองส่วนร่วมกัน"
   },
   {
    "text": "ให้ผู้รับบริการเลือกใบที่คุ้นเคยเอง",
    "rationale": "ความคุ้นเคยไม่ยืนยันเจตนาผู้สั่งหรือว่ายาที่ขัดกันปลอดภัย"
   }
  ],
  "correct": 1,
  "clinicalNote": "ส่วนประกอบในยาแก้หวัดชนิดรวมบางตัวอาจเพิ่มความเสี่ยงมุมตาปิดในผู้ที่มุมตาแคบ ควรยืนยันชนิดต้อหินและปรึกษาทีมจักษุก่อนใช้เมื่อไม่แน่ใจ",
  "issues": [],
  "independentApproval": false
 },
 "ple-11-09": {
  "id": "ple-11-09",
  "sourceId": "ple",
  "title": "ภูมิแพ้รบกวนการนอนของเด็กเล็ก",
  "pages": "239",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 28",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "US FDA · Giving children the right medicine and dose",
    "locator": "Read the Drug Facts label — active ingredients, age or weight directions and measuring devices",
    "url": "https://www.fda.gov/drugs/safe-use-over-counter-otc-medicines-children/got-sick-kid-dont-guess-read-label-make-sure-youre-giving-your-children-right-medicine-and-right"
   },
   {
    "title": "NHS · Allergic rhinitis",
    "locator": "Causes of allergic rhinitis; How to prevent allergic rhinitis",
    "url": "https://www.nhs.uk/conditions/allergic-rhinitis/"
   }
  ],
  "key": "ple-11-09",
  "prompt": "ผู้ดูแลต้องการนำยาแก้แพ้ของตนมาใช้กับเด็กวัยก่อนเรียนที่นอนลำบากเพราะคัดจมูก ควรทำอะไร",
  "options": [
   {
    "text": "ประเมินความรุนแรงและตรวจช่วงอายุ รูปแบบและความแรงของผลิตภัณฑ์สำหรับเด็ก",
    "rationale": "ยาและความแรงสำหรับผู้ใหญ่อาจไม่เหมาะกับเด็กวัยก่อนเรียน ต้องตรวจเกณฑ์อายุและคำแนะนำเฉพาะผลิตภัณฑ์ พร้อมประเมินอาการที่รบกวนการนอน"
   },
   {
    "text": "สรุปว่าติดเชื้อแบคทีเรียเมื่อมีน้ำมูก",
    "rationale": "น้ำมูกและจามเพียงอย่างเดียวไม่ยืนยันการติดเชื้อที่ต้องใช้ยาปฏิชีวนะ"
   },
   {
    "text": "นับเฉพาะจำนวนครั้งที่สั่งน้ำมูกในร้าน",
    "rationale": "ตัวเลขครั้งเดียวไม่บอกสิ่งกระตุ้นหรือผลกระทบต่อกิจวัตร"
   },
   {
    "text": "แบ่งยาเม็ดผู้ใหญ่ตามสัดส่วนความสูงของเด็ก",
    "rationale": "ความสูงไม่ใช่หลักทั่วไปในการกำหนดขนาด และผลิตภัณฑ์อาจมีข้อจำกัดอายุ"
   }
  ],
  "correct": 0,
  "clinicalNote": "ยาและความแรงสำหรับผู้ใหญ่อาจไม่เหมาะกับเด็กวัยก่อนเรียน ต้องตรวจเกณฑ์อายุและคำแนะนำเฉพาะผลิตภัณฑ์ พร้อมประเมินอาการที่รบกวนการนอน",
  "issues": [],
  "independentApproval": false
 },
 "ple-11-10": {
  "id": "ple-11-10",
  "sourceId": "ple",
  "title": "เด็กวัยเรียนจามซ้ำ",
  "pages": "239",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 29",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "BSACI · Guideline for diagnosis and management of allergic and non-allergic rhinitis",
    "locator": "Paediatric rhinitis, PDF p. 21 — sleep problems and effects on school performance",
    "url": "https://www.bsaci.org/wp-content/uploads/2020/01/Scadding_et_al-2017-Clinical_amp_Experimental_Allergy.pdf#page=21"
   },
   {
    "title": "NHS · Allergic rhinitis",
    "locator": "Causes of allergic rhinitis; How to prevent allergic rhinitis",
    "url": "https://www.nhs.uk/conditions/allergic-rhinitis/"
   }
  ],
  "key": "ple-11-10",
  "prompt": "ผู้ปกครองถามว่าจะติดตามผลการดูแลอาการจมูกอักเสบจากภูมิแพ้ในเด็กอย่างไร",
  "options": [
   {
    "text": "สรุปว่าติดเชื้อแบคทีเรียเมื่อมีน้ำมูก",
    "rationale": "น้ำมูกและจามเพียงอย่างเดียวไม่ยืนยันการติดเชื้อที่ต้องใช้ยาปฏิชีวนะ"
   },
   {
    "text": "ติดตามเฉพาะการมียาเหลือในแผงตอนปิดเทอม",
    "rationale": "ไม่สะท้อนผลต่อการนอน สมาธิ การเรียน หรือความสัมพันธ์กับการสัมผัสสิ่งกระตุ้น"
   },
   {
    "text": "จดสิ่งกระตุ้น ความถี่ การนอน และผลต่อกิจกรรมในโรงเรียน",
    "rationale": "การติดตามการนอน ความง่วงระหว่างเรียน และกิจกรรมที่ได้รับผลกระทบช่วยเห็นความรุนแรงของโรคในเด็กได้ดีกว่าการนับครั้งที่จามเพียงอย่างเดียว"
   },
   {
    "text": "เปลี่ยนยาแก้แพ้ทุกครั้งโดยไม่เก็บประวัติ",
    "rationale": "อาจพลาดสิ่งกระตุ้นที่ลดได้หรือการใช้ยาที่คลาดเคลื่อน"
   }
  ],
  "correct": 2,
  "clinicalNote": "การติดตามการนอน ความง่วงระหว่างเรียน และกิจกรรมที่ได้รับผลกระทบช่วยเห็นความรุนแรงของโรคในเด็กได้ดีกว่าการนับครั้งที่จามเพียงอย่างเดียว",
  "issues": [],
  "independentApproval": false
 },
 "ple-11-11": {
  "id": "ple-11-11",
  "sourceId": "ple",
  "title": "น้ำมูกใสหลังใกล้ชิดสัตว์เลี้ยง",
  "pages": "240",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ให้คำแนะนำและลดการเกิดซ้ำ",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 30",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Allergic rhinitis",
    "locator": "Causes of allergic rhinitis; How to prevent allergic rhinitis",
    "url": "https://www.nhs.uk/conditions/allergic-rhinitis/"
   }
  ],
  "key": "ple-11-11",
  "prompt": "ผู้สูงวัยจามคันจมูกหลังสัตว์เลี้ยงเข้าถึงห้องนอน อยากลดอาการโดยไม่เพิ่มยา ควรแนะนำอะไร",
  "options": [
   {
    "text": "นับเฉพาะจำนวนครั้งที่สั่งน้ำมูกในร้าน",
    "rationale": "ตัวเลขครั้งเดียวไม่บอกสิ่งกระตุ้นหรือผลกระทบต่อกิจวัตร"
   },
   {
    "text": "เพิ่มยาทุกครั้งที่สัตว์เลี้ยงอยู่ในบ้านโดยไม่ติดตามสภาพแวดล้อม",
    "rationale": "ควรประเมินว่าการลดการสัมผัสในห้องนอนช่วยลดอาการหรือไม่"
   },
   {
    "text": "เปลี่ยนยาแก้แพ้ทุกครั้งโดยไม่เก็บประวัติ",
    "rationale": "อาจพลาดสิ่งกระตุ้นที่ลดได้หรือการใช้ยาที่คลาดเคลื่อน"
   },
   {
    "text": "หารือการลดการสัมผัสสิ่งกระตุ้นในห้องนอนและติดตามว่าอาการเปลี่ยนหรือไม่",
    "rationale": "การกันสัตว์เลี้ยงจากห้องนอนช่วยลดการสัมผัสที่สัมพันธ์กับอาการ ควรตกลงวิธีที่ทำได้จริงและติดตามว่าดีขึ้นเพียงใด"
   }
  ],
  "correct": 3,
  "clinicalNote": "การกันสัตว์เลี้ยงจากห้องนอนช่วยลดการสัมผัสที่สัมพันธ์กับอาการ ควรตกลงวิธีที่ทำได้จริงและติดตามว่าดีขึ้นเพียงใด",
  "issues": [],
  "independentApproval": false
 },
 "ple-11-12": {
  "id": "ple-11-12",
  "sourceId": "ple",
  "title": "ปากบวมและหายใจลำบาก",
  "pages": "240",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 31",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Resuscitation Council UK · First Aid Guidelines 2025",
    "locator": "Anaphylaxis — recognition, summoning emergency services and intramuscular adrenaline",
    "url": "https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/first-aid-guidelines"
   }
  ],
  "key": "ple-11-12",
  "prompt": "ผู้รับไอบูโพรเฟนมีลมพิษและหายใจลำบากกะทันหัน ควรจัดลำดับงานใดก่อน",
  "options": [
   {
    "text": "วัดขนาดผื่นและรอให้ผื่นลามจึงส่งต่อ",
    "rationale": "ขนาดผื่นไม่ใช่ตัววัดความรุนแรงของการหายใจหรือระบบไหลเวียน"
   },
   {
    "text": "รอผลตรวจภูมิแพ้ก่อนเรียกทีมฉุกเฉิน",
    "rationale": "ผลทดสอบไม่จำเป็นสำหรับการรับรู้ภาวะคุกคามชีวิต ณ จุดเกิดเหตุ"
   },
   {
    "text": "เรียกทีมฉุกเฉินทันทีและให้ adrenaline เข้ากล้ามต้นขาด้านนอกโดยผู้มีหน้าที่หรือใช้อุปกรณ์ฉีดอัตโนมัติตามแนวทาง",
    "rationale": "ลมพิษร่วมกับหายใจลำบากอย่างฉับพลันเข้าได้กับ anaphylaxis ต้องเร่งช่วยชีวิต การบันทึกยาต้นเหตุทำหลังหรือพร้อมการช่วยเหลือโดยไม่ทำให้ช้า"
   },
   {
    "text": "รอว่าลมพิษจะเพิ่มจำนวนก่อนแจ้งทีมฉุกเฉิน",
    "rationale": "การหายใจลำบากหลังรับยาเป็นสัญญาณอันตรายอยู่แล้ว ไม่ต้องรอผื่นเพิ่ม"
   }
  ],
  "correct": 2,
  "clinicalNote": "ลมพิษร่วมกับหายใจลำบากอย่างฉับพลันเข้าได้กับ anaphylaxis ต้องเร่งช่วยชีวิต การบันทึกยาต้นเหตุทำหลังหรือพร้อมการช่วยเหลือโดยไม่ทำให้ช้า",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-11-13": {
  "id": "ple-11-13",
  "sourceId": "ple",
  "title": "บวมหลังมีการเปลี่ยนรายการยา",
  "pages": "240–241",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 32",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Oedema",
    "locator": "Urgent advice and Immediate action required — unexplained swelling in one leg, chest pain or breathlessness",
    "url": "https://www.nhs.uk/conditions/oedema/"
   },
   {
    "title": "NICE NG5 · Medicines optimisation",
    "locator": "1.2 Medicines-related communication systems and 1.3 Medicines reconciliation — current medicine name, strength, form, dose, timing and frequency",
    "url": "https://www.nice.org.uk/guidance/ng5/chapter/recommendations"
   }
  ],
  "key": "ple-11-13",
  "prompt": "ผู้ที่รักษาเบาหวานและความดันมีขาบวมหลังปรับยา อยากเพิ่มยาขับปัสสาวะเอง ควรตรวจอะไร",
  "options": [
   {
    "text": "สรุปว่าบวมเท่ากับต้องเพิ่มยาขับปัสสาวะเสมอ",
    "rationale": "ยาบางชนิด สภาพหลอดเลือดและโรคระบบทำให้บวมได้ต่างกลไก ต้องประเมินก่อน"
   },
   {
    "text": "ใช้ใบยาที่มีจำนวนรายการมากกว่าเป็นหลัก",
    "rationale": "จำนวนรายการไม่แสดงว่าคำสั่งนั้นเป็นเวอร์ชันล่าสุดหรือเป็นยาที่ใช้จริง"
   },
   {
    "text": "คัดกรองหอบ เจ็บหน้าอก และขาบวมข้างเดียวก่อน แล้วตรวจยาและลำดับเวลาเพื่อส่งต่อในระดับที่เหมาะสม",
    "rationale": "ขาบวมอาจสัมพันธ์กับยา ลิ่มเลือด หรือโรคหัวใจ หากหอบหรือเจ็บหน้าอกให้ส่งฉุกเฉินทันที ส่วนขาบวมข้างเดียวโดยไม่ทราบสาเหตุต้องตรวจเร่งด่วน"
   },
   {
    "text": "ให้ผู้รับบริการเลือกใบที่คุ้นเคยเอง",
    "rationale": "ความคุ้นเคยไม่ยืนยันเจตนาผู้สั่งหรือว่ายาที่ขัดกันปลอดภัย"
   }
  ],
  "correct": 2,
  "clinicalNote": "ขาบวมอาจสัมพันธ์กับยา ลิ่มเลือด หรือโรคหัวใจ หากหอบหรือเจ็บหน้าอกให้ส่งฉุกเฉินทันที ส่วนขาบวมข้างเดียวโดยไม่ทราบสาเหตุต้องตรวจเร่งด่วน",
  "issues": [],
  "independentApproval": false
 },
 "ple-11-14": {
  "id": "ple-11-14",
  "sourceId": "ple",
  "title": "ผิวลอกหลังได้รับยาต้านเชื้อ",
  "pages": "241",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 33",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Stevens-Johnson syndrome",
    "locator": "Immediate action required — rash, blistering, peeling skin and mouth or eye involvement",
    "url": "https://www.nhs.uk/conditions/stevens-johnson-syndrome/"
   },
   {
    "title": "NICE CG183 · Drug allergy: diagnosis and management",
    "locator": "1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity",
    "url": "https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16"
   }
  ],
  "key": "ple-11-14",
  "prompt": "ผู้ป่วยมีไข้ ผื่นเจ็บ และแผลที่เยื่อบุไม่นานหลังเริ่มยาชนิดใหม่ ควรทำอะไร",
  "options": [
   {
    "text": "นัดทดสอบใช้ยาตัวเดิมด้วยตนเองเพื่อพิสูจน์",
    "rationale": "การสัมผัสซ้ำอาจเป็นอันตราย โดยเฉพาะเมื่อมีสัญญาณรุนแรง"
   },
   {
    "text": "รอดูผิวลอกก่อนจึงจะถือว่าน่ากังวล",
    "rationale": "แผลเยื่อบุร่วมกับผื่นเจ็บอาจเกิดก่อนผิวลอกกว้าง"
   },
   {
    "text": "ส่งฉุกเฉินเพื่อประเมินผื่นแพ้ยารุนแรง พร้อมส่งรายชื่อยาและวันเริ่ม",
    "rationale": "ไข้ ผื่นเจ็บ และแผลเยื่อบุหลังเริ่มยาเป็นสัญญาณอันตราย ระหว่างส่งโรงพยาบาลให้รวบรวมยาที่เพิ่งเริ่มพร้อมวันเริ่มโดยไม่ทำให้การดูแลล่าช้า"
   },
   {
    "text": "รักษาเป็นลมพิษทั่วไปโดยไม่ตรวจปากและตา",
    "rationale": "เยื่อบุและอาการทั่วร่างกายมีความสำคัญต่อการระบุผื่นแพ้ยารุนแรง"
   }
  ],
  "correct": 2,
  "clinicalNote": "ไข้ ผื่นเจ็บ และแผลเยื่อบุหลังเริ่มยาเป็นสัญญาณอันตราย ระหว่างส่งโรงพยาบาลให้รวบรวมยาที่เพิ่งเริ่มพร้อมวันเริ่มโดยไม่ทำให้การดูแลล่าช้า",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-11-15": {
  "id": "ple-11-15",
  "sourceId": "ple",
  "title": "ผื่นที่ปลายมือและริมฝีปาก",
  "pages": "241–242",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 34",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Stevens-Johnson syndrome",
    "locator": "Immediate action required — rash, blistering, peeling skin and mouth or eye involvement",
    "url": "https://www.nhs.uk/conditions/stevens-johnson-syndrome/"
   },
   {
    "title": "NICE CG183 · Drug allergy: diagnosis and management",
    "locator": "1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity",
    "url": "https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16"
   }
  ],
  "key": "ple-11-15",
  "prompt": "ผู้มารับยาซ้ำเล่าว่ามีผื่นที่มือและแผลในปากหลังเริ่มยาเดิม ควรทำอย่างไร",
  "options": [
   {
    "text": "รอดูผิวลอกก่อนจึงจะถือว่าน่ากังวล",
    "rationale": "แผลเยื่อบุร่วมกับผื่นเจ็บอาจเกิดก่อนผิวลอกกว้าง"
   },
   {
    "text": "จัดเป็นผื่นแพ้ชนิดไม่รุนแรงจากสีผื่น",
    "rationale": "ระดับความรุนแรงขึ้นกับระบบอวัยวะ อาการทั่วไป และเยื่อบุด้วย"
   },
   {
    "text": "งดจ่ายยาที่สงสัยซ้ำ ส่งประเมินฉุกเฉิน และนำข้อมูลยาพร้อมเวลาที่เริ่มอาการไปด้วย",
    "rationale": "ผื่นร่วมกับแผลในปากหลังใช้ยาอาจเป็นปฏิกิริยารุนแรง ให้ส่งตรวจทันทีและงดให้ยาที่สงสัยซ้ำระหว่างรอการประเมิน ลักษณะเท่านี้ยังระบุชนิดผื่นไม่ได้"
   },
   {
    "text": "ใช้ยาเดิมซ้ำอีกครั้งเพื่อสังเกตว่าผื่นขึ้นที่มือหรือไม่",
    "rationale": "แผลเยื่อบุร่วมกับผื่นหลังใช้ยาต้องประเมินเร่งด่วน การทดลองซ้ำอาจเสี่ยงรุนแรง"
   }
  ],
  "correct": 2,
  "clinicalNote": "ผื่นร่วมกับแผลในปากหลังใช้ยาอาจเป็นปฏิกิริยารุนแรง ให้ส่งตรวจทันทีและงดให้ยาที่สงสัยซ้ำระหว่างรอการประเมิน ลักษณะเท่านี้ยังระบุชนิดผื่นไม่ได้",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-11-16": {
  "id": "ple-11-16",
  "sourceId": "ple",
  "title": "หนังตาบวมหลังใช้ยา",
  "pages": "242",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ประเมินและบันทึกประวัติแพ้ยา",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 35",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Resuscitation Council UK · First Aid Guidelines 2025",
    "locator": "Anaphylaxis — recognition, summoning emergency services and intramuscular adrenaline",
    "url": "https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/first-aid-guidelines"
   },
   {
    "title": "NICE CG183 · Drug allergy: diagnosis and management",
    "locator": "1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity",
    "url": "https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16"
   }
  ],
  "key": "ple-11-16",
  "prompt": "ผู้รับบริการมีหนังตาบวมหลังรับยาแก้ปวดและรับประทานอาหารที่ไม่คุ้นเคย ควรเก็บข้อมูลอะไร",
  "options": [
   {
    "text": "ใช้สีหรือรูปทรงเม็ดยาแทนชื่อสาร",
    "rationale": "รูปร่างเปลี่ยนตามผู้ผลิตและระบุยาต้องสงสัยไม่ได้แน่นอน"
   },
   {
    "text": "ลบการแจ้งแพ้เพราะไม่พบบัตรกระดาษ",
    "rationale": "ควรบันทึกความไม่แน่นอนและสืบประวัติเพิ่มโดยรักษาข้อมูลความปลอดภัยไว้"
   },
   {
    "text": "ระบุว่าอาหารเป็นสาเหตุแน่นอนโดยไม่ถามเวลายาแก้ปวด",
    "rationale": "การมีทั้งยาและอาหารเป็นปัจจัยใหม่ต้องสร้างลำดับเหตุการณ์และคัดกรองอันตรายก่อน"
   },
   {
    "text": "คัดกรองอาการทางเดินหายใจและบันทึกลำดับเวลาของยา อาหาร และอาการ",
    "rationale": "ประเมินหายใจลำบาก เสียงเปลี่ยน บวมในปากหรือคอ และหน้ามืดก่อน หากพบให้ดำเนินการฉุกเฉิน การบวมเฉพาะหนังตายังบอกไม่ได้ว่าเกิดจากยาหรืออาหาร"
   }
  ],
  "correct": 3,
  "clinicalNote": "ประเมินหายใจลำบาก เสียงเปลี่ยน บวมในปากหรือคอ และหน้ามืดก่อน หากพบให้ดำเนินการฉุกเฉิน การบวมเฉพาะหนังตายังบอกไม่ได้ว่าเกิดจากยาหรืออาหาร",
  "issues": [],
  "independentApproval": false
 },
 "ple-11-17": {
  "id": "ple-11-17",
  "sourceId": "ple",
  "title": "บาดทะยักในครรภ์",
  "pages": "242–243",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "คัดกรองประวัติและความพร้อมรับวัคซีน",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 36–38",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "กรมควบคุมโรค · โปสเตอร์กำหนดการให้วัคซีน ปี 2569",
    "locator": "หน้า 1 ตารางหญิงตั้งครรภ์ และตารางเด็กที่มารับวัคซีนไม่ครบถ้วนหรือล่าช้า",
    "url": "https://ddc.moph.go.th/uploads/publish/1763420260107121721.pdf#page=1"
   },
   {
    "title": "กรมควบคุมโรค · กำหนดการให้วัคซีนตามแผนงานสร้างเสริมภูมิคุ้มกันโรค ปี 2569",
    "locator": "เอกสารแนบกำหนดการให้วัคซีนตามแผนงานฯ เผยแพร่ 14 กรกฎาคม 2569",
    "url": "https://ddc.moph.go.th/dncd/publishinfodetail.php?publish=17937"
   }
  ],
  "key": "ple-11-17",
  "prompt": "ผู้ตั้งครรภ์จำประวัติการฉีดวัคซีนไม่ได้และถามว่าต้องฉีดเข็มใด ควรทำอะไร",
  "options": [
   {
    "text": "คัดวันรับวัคซีนจากสมุดของคนวัยใกล้กัน",
    "rationale": "อายุเท่ากันไม่ได้ยืนยันว่าเคยได้เข็มเดียวกัน"
   },
   {
    "text": "ใช้จำนวนเข็มตามอายุครรภ์เพียงอย่างเดียว",
    "rationale": "ต้องพิจารณาประวัติเดิมและกำหนดการไทยในปีที่ให้บริการควบคู่กัน"
   },
   {
    "text": "ลงวันที่ประมาณเป็นหลักฐานการรับจริง",
    "rationale": "ทำให้การประเมินจำนวนเข็มและช่วงห่างคลาดเคลื่อน"
   },
   {
    "text": "ทวนหลักฐานการได้รับวัคซีน อายุครรภ์ และแนวทางประเทศไทยฉบับที่ใช้ในคลินิก",
    "rationale": "ตารางสำหรับหญิงตั้งครรภ์แยกแนวทางตามประวัติเข็มเดิม ให้ทวนสมุดหรือฐานข้อมูลและอายุครรภ์ก่อนนัดวัคซีนตามแนวทางไทยของปีนั้น"
   }
  ],
  "correct": 3,
  "clinicalNote": "ตารางสำหรับหญิงตั้งครรภ์แยกแนวทางตามประวัติเข็มเดิม ให้ทวนสมุดหรือฐานข้อมูลและอายุครรภ์ก่อนนัดวัคซีนตามแนวทางไทยของปีนั้น",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-11-18": {
  "id": "ple-11-18",
  "sourceId": "ple",
  "title": "วัคซีนหลังคลอดในทารกเสี่ยง",
  "pages": "243",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "คัดกรองประวัติและความพร้อมรับวัคซีน",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 39 สถานการณ์ 1–2",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "CDC · Management of Infants Born to Women with HBV Infection",
    "locator": "Page 1 — birth prophylaxis within 12 hours, vaccine and HBIG at separate sites; birth weight-specific schedules",
    "url": "https://www.cdc.gov/vaccines/programs/perinatal-hepb/downloads/HepB-Provider-tipsheet-508.pdf#page=1"
   }
  ],
  "key": "ple-11-18",
  "prompt": "มารดามีหลักฐานว่า HBsAg เป็นบวก สิ่งใดจำเป็นในการส่งต่อข้อมูลเข้าห้องคลอด",
  "options": [
   {
    "text": "ใช้ผลวัคซีนของทารกคนก่อนไว้แทนประวัติรายนี้",
    "rationale": "ข้อมูลของพี่น้องไม่ยืนยันการได้รับวัคซีนหรือความเสี่ยงของทารกคนปัจจุบัน"
   },
   {
    "text": "นัดทารกมาวัคซีนรอบแรกตามอายุโดยไม่แจ้งผลของมารดา",
    "rationale": "การป้องกันหลังสัมผัสสำหรับทารกกลุ่มนี้ต้องเริ่มตั้งแต่หลังคลอดตามกรอบเวลา"
   },
   {
    "text": "รอให้ทารกมีอาการก่อนนัดรับวัคซีน",
    "rationale": "จะพลาดช่วงที่ต้องป้องกันหลังสัมผัส"
   },
   {
    "text": "แจ้งผล HBsAg และประสานวัคซีนตับอักเสบบีร่วมกับ HBIG ภายใน 12 ชั่วโมงหลังคลอดตามแนวทาง",
    "rationale": "ส่งผลตรวจมารดาให้ทีมทำคลอดทันเวลา เพื่อให้วัคซีนตับอักเสบบีและภูมิคุ้มกันสำเร็จรูป HBIG คนละตำแหน่งภายใน 12 ชั่วโมงหลังเกิด พร้อมจัดแผนเข็มถัดไปตามน้ำหนักแรกเกิด"
   }
  ],
  "correct": 3,
  "clinicalNote": "ส่งผลตรวจมารดาให้ทีมทำคลอดทันเวลา เพื่อให้วัคซีนตับอักเสบบีและภูมิคุ้มกันสำเร็จรูป HBIG คนละตำแหน่งภายใน 12 ชั่วโมงหลังเกิด พร้อมจัดแผนเข็มถัดไปตามน้ำหนักแรกเกิด",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-11-19": {
  "id": "ple-11-19",
  "sourceId": "ple",
  "title": "เด็กขาดนัดวัคซีน",
  "pages": "244",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "คัดกรองประวัติและความพร้อมรับวัคซีน",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 40",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "กรมควบคุมโรค · โปสเตอร์กำหนดการให้วัคซีน ปี 2569",
    "locator": "หน้า 1 ตารางหญิงตั้งครรภ์ และตารางเด็กที่มารับวัคซีนไม่ครบถ้วนหรือล่าช้า",
    "url": "https://ddc.moph.go.th/uploads/publish/1763420260107121721.pdf#page=1"
   },
   {
    "title": "กรมควบคุมโรค · กำหนดการให้วัคซีนตามแผนงานสร้างเสริมภูมิคุ้มกันโรค ปี 2569",
    "locator": "เอกสารแนบกำหนดการให้วัคซีนตามแผนงานฯ เผยแพร่ 14 กรกฎาคม 2569",
    "url": "https://ddc.moph.go.th/dncd/publishinfodetail.php?publish=17937"
   }
  ],
  "key": "ple-11-19",
  "prompt": "เด็กวัยเรียนมีสมุดวัคซีนบันทึกถึงช่วงวัยเล็ก ก่อนจัดนัดใหม่ต้องตรวจอะไร",
  "options": [
   {
    "text": "นับทุกเข็มที่มีในสมุดรวมกันโดยไม่แยกชนิดวัคซีน",
    "rationale": "ความครบของอนุกรมและระยะห่างต้องตรวจแยกตามวัคซีน"
   },
   {
    "text": "ใช้กำหนดการในเฉลยเก่าโดยไม่ตรวจปี",
    "rationale": "ชนิดวัคซีนและกำหนดการของไทยอาจเปลี่ยนได้"
   },
   {
    "text": "เทียบชื่อวัคซีน วันที่รับ และเข็มที่ได้รับกับตารางเก็บตกของไทยปัจจุบัน",
    "rationale": "ตารางไทยแยกการให้วัคซีนตามวัยจากการให้เก็บตก ชนิดวัคซีน วันที่ และจำนวนเข็มที่ตรวจสอบได้ช่วยหลีกเลี่ยงการตกหล่นหรือให้ซ้ำโดยไม่จำเป็น"
   },
   {
    "text": "ลงวันที่ประมาณเป็นหลักฐานการรับจริง",
    "rationale": "ทำให้การประเมินจำนวนเข็มและช่วงห่างคลาดเคลื่อน"
   }
  ],
  "correct": 2,
  "clinicalNote": "ตารางไทยแยกการให้วัคซีนตามวัยจากการให้เก็บตก ชนิดวัคซีน วันที่ และจำนวนเข็มที่ตรวจสอบได้ช่วยหลีกเลี่ยงการตกหล่นหรือให้ซ้ำโดยไม่จำเป็น",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-11-20": {
  "id": "ple-11-20",
  "sourceId": "ple",
  "title": "ภาพหลายชุดของยาแก้แพ้และยาที่เกี่ยวกับภูมิคุ้มกัน",
  "pages": "228–234",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ตรวจสอบภาพและหลักฐาน",
  "sourceUnit": "บท 11 ภูมิคุ้มกัน · ข้อ 9–20 · PDF หน้า 228–234",
  "status": "needs-review",
  "verification": "needs-review",
  "refs": [
   {
    "title": "NIH PubChem · Search by Chemical Structure or Formula",
    "url": "https://pubchem.ncbi.nlm.nih.gov/docs/structure-search",
    "locator": "Starting Points · Identity search using a chemical structure; ใช้เทียบเอกลักษณ์โครงสร้างภายหลังจัดทำภาพใหม่"
   }
  ],
  "key": "ple-11-20",
  "prompt": "หากร่างข้อเปรียบเทียบยาขึ้นใหม่ จะกำหนดรหัสภาพและลักษณะเชิงโครงสร้างอย่างไรให้โยงข้อกับตัวเลือกได้ถูกชุด?",
  "options": [
   {
    "text": "ทวนจุดต่อระหว่างหน้า",
    "rationale": "จุดทวนสอบสำหรับผู้ตรวจอิสระ เพื่อตรวจว่าข้อมูลของข้อหนึ่งไม่ถูกนำมาโยงกับอีกข้อ"
   },
   {
    "text": "ตรวจหัวข้อของแต่ละชุดภาพ",
    "rationale": "จุดทวนสอบสำหรับอาจารย์ผู้ออกข้อใหม่ เพื่อระบุว่าผู้เรียนต้องสังเกตลักษณะใด"
   },
   {
    "text": "แยกตัวอักษรที่ซ้ำในคนละข้อ",
    "rationale": "จุดทวนสอบสำหรับอาจารย์ผู้ออกข้อใหม่ เพื่อลดความคลาดเคลื่อนเมื่อวางคำถามเทียบกับภาพ"
   },
   {
    "text": "ผูกตัวเลือกใหม่กับภาพที่ตรวจแล้ว",
    "rationale": "จุดทวนสอบก่อนใช้จริง เพื่อยืนยันความชัดเจนของสื่อและความเป็นคำตอบเดียวในโจทย์ใหม่"
   }
  ],
  "correct": null,
  "clinicalNote": "หน้า 228 เป็นข้อความ และหลายชุดภาพในหน้าถัดมาใช้อักษร A–D ซ้ำ มีภาพที่ต่อข้ามหน้า ผู้ตรวจต้องทวนรหัสภายในแต่ละชุดก่อนจับคู่กับสื่อใหม่",
  "issues": [
   "ตรวจเอกสารต้นฉบับจากภาพจริงแล้ว ภาพอ่านได้",
   "รอภาพใหม่ที่มีสิทธิ์ใช้และการตรวจจับคู่โจทย์กับตัวเลือกโดยอาจารย์อิสระก่อนกำหนดเฉลย",
   "ไม่คัดลอกภาพ ตัวอักษรเฉลย หรือหมายเหตุเขียนมือจากต้นฉบับ"
  ],
  "independentApproval": false
 },
 "ple-12-01": {
  "id": "ple-12-01",
  "sourceId": "ple",
  "title": "ประเมินภาวะซีด",
  "pages": "262–264",
  "topic": "ระบบเลือด",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 12 ระบบเลือด · ข้อ 1–9",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHLBI · Anemia: Diagnosis",
    "locator": "Medical history, complete blood count and additional tests to establish cause",
    "url": "https://www.nhlbi.nih.gov/health/anemia/diagnosis"
   },
   {
    "title": "NHLBI · Iron-deficiency anemia",
    "locator": "How is iron-deficiency anemia diagnosed? — CBC, iron studies and looking for blood loss",
    "url": "https://www.nhlbi.nih.gov/health/anemia/iron-deficiency-anemia"
   }
  ],
  "key": "ple-12-01",
  "prompt": "ผู้เข้ารับบริการอ่อนเพลียและคิดจะเริ่มธาตุเหล็กเอง ทีมควรยืนยันข้อมูลใด",
  "options": [
   {
    "text": "เริ่มธาตุเหล็กก่อนแล้วใช้การตอบสนองแทนการประเมินทั้งหมด",
    "rationale": "การปรับยาโดยไม่หาสาเหตุอาจพลาดการเสียเลือดหรือภาวะซีดชนิดอื่น"
   },
   {
    "text": "ตัดสินจากสีเปลือกตาอย่างเดียว",
    "rationale": "อาการซีดจากการมองไม่ระบุชนิดและสาเหตุภาวะโลหิตจาง"
   },
   {
    "text": "ประเมินผลเม็ดเลือด สถานะธาตุเหล็ก และสาเหตุที่ทำให้เสียเลือดหรือได้รับธาตุเหล็กน้อย",
    "rationale": "ค่าเม็ดเลือดบอกว่ามีโลหิตจางหรือไม่ การตรวจธาตุเหล็กและซักเรื่องเลือดออกหรืออาหารจำเป็นต่อการหาสาเหตุก่อนเริ่มเสริมธาตุเหล็ก"
   },
   {
    "text": "เลือกเหล็กเสริมจากความเข้มของสีผิวทันที",
    "rationale": "ลักษณะผิวไม่แยกธาตุเหล็กต่ำจากภาวะซีดอื่นหรือปัญหาที่ไม่ใช่โลหิตจาง"
   }
  ],
  "correct": 2,
  "clinicalNote": "ค่าเม็ดเลือดบอกว่ามีโลหิตจางหรือไม่ การตรวจธาตุเหล็กและซักเรื่องเลือดออกหรืออาหารจำเป็นต่อการหาสาเหตุก่อนเริ่มเสริมธาตุเหล็ก",
  "issues": [],
  "independentApproval": false
 },
 "ple-12-02": {
  "id": "ple-12-02",
  "sourceId": "ple",
  "title": "ภาวะเม็ดเลือดแดงแตกในเด็ก",
  "pages": "264–266",
  "topic": "ระบบเลือด",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 12 ระบบเลือด · ข้อ 10–16",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Royal Children’s Hospital Melbourne · G6PD deficiency",
    "locator": "Signs and symptoms; when to see a doctor — jaundice, dark urine and triggers including infection and some medicines",
    "url": "https://www.rch.org.au/kidsinfo/fact_sheets/G6PD_deficiency/"
   }
  ],
  "key": "ple-12-02",
  "prompt": "เด็กมีไข้ เหลือง และปัสสาวะเข้มหลังการเจ็บป่วย ผู้ปกครองนำยาที่หามาเองมาด้วย ควรทำอย่างไร",
  "options": [
   {
    "text": "คัดทิ้งโรคเพราะไม่มีใครในครอบครัวเคยเล่า",
    "rationale": "การไม่มีประวัติที่ทราบไม่ตัดภาวะขาดเอนไซม์"
   },
   {
    "text": "เฉลี่ยปริมาณที่ดื่มวันก่อนแล้วสรุปว่าปัสสาวะเข้มเกิดจากดื่มน้ำน้อย",
    "rationale": "ภาวะเหลืองและซีดร่วมด้วยเป็นเหตุให้ต้องประเมินเม็ดเลือดแดงแตกอย่างเร่งด่วน"
   },
   {
    "text": "สรุปว่าปัสสาวะเข้มเกิดจากขาดน้ำเสมอ",
    "rationale": "อาการซีดและเหลืองร่วมกันทำให้ต้องนึกถึงเม็ดเลือดแดงแตกด้วย"
   },
   {
    "text": "ส่งประเมินอย่างเร่งด่วนและแจ้งยาหรือสิ่งสัมผัสทั้งหมด รวมถึงประวัติ G6PD",
    "rationale": "ภาวะเม็ดเลือดแดงแตกอาจทำให้ตัวเหลืองและปัสสาวะสีเข้ม การติดเชื้อและยาบางชนิดเป็นตัวกระตุ้นในผู้ที่พร่อง G6PD อาการนี้ต้องตรวจหาสาเหตุเร่งด่วน"
   }
  ],
  "correct": 3,
  "clinicalNote": "ภาวะเม็ดเลือดแดงแตกอาจทำให้ตัวเหลืองและปัสสาวะสีเข้ม การติดเชื้อและยาบางชนิดเป็นตัวกระตุ้นในผู้ที่พร่อง G6PD อาการนี้ต้องตรวจหาสาเหตุเร่งด่วน",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-12-03": {
  "id": "ple-12-03",
  "sourceId": "ple",
  "title": "ธาลัสซีเมียกับการซื้อธาตุเหล็ก",
  "pages": "266–271",
  "topic": "ระบบเลือด",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 12 ระบบเลือด · ข้อ 17–33",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Thalassaemia carriers",
    "locator": "Anaemia in thalassaemia carriers — iron supplements only if iron deficiency is diagnosed",
    "url": "https://www.nhs.uk/conditions/thalassaemia/carriers/"
   },
   {
    "title": "NHLBI · Iron-deficiency anemia",
    "locator": "How is iron-deficiency anemia diagnosed? — CBC, iron studies and looking for blood loss",
    "url": "https://www.nhlbi.nih.gov/health/anemia/iron-deficiency-anemia"
   }
  ],
  "key": "ple-12-03",
  "prompt": "ผู้ที่ทราบว่าตนเป็นพาหะธาลัสซีเมียมีเม็ดเลือดแดงขนาดเล็กและต้องการซื้อธาตุเหล็ก ควรตรวจอะไรเพิ่มเติม",
  "options": [
   {
    "text": "เริ่มธาตุเหล็กก่อนแล้วใช้การตอบสนองแทนการประเมินทั้งหมด",
    "rationale": "การปรับยาโดยไม่หาสาเหตุอาจพลาดการเสียเลือดหรือภาวะซีดชนิดอื่น"
   },
   {
    "text": "ยืนยันสาเหตุซีดและว่าขาดธาตุเหล็กจริงก่อนพิจารณาเสริม",
    "rationale": "พาหะธาลัสซีเมียอาจมีเม็ดเลือดแดงขนาดเล็กแม้ธาตุเหล็กเพียงพอ จึงต้องตรวจยืนยันการขาดธาตุเหล็กก่อนให้ยาเสริม"
   },
   {
    "text": "ถือว่าเหนื่อยทุกชนิดเกิดจากขาดเหล็ก",
    "rationale": "ความเหนื่อยเกิดได้จากหลายระบบและภาวะซีดก็มีหลายสาเหตุ"
   },
   {
    "text": "ถือว่าเม็ดเลือดแดงขนาดเล็กทุกรายจำเป็นต้องใช้ธาตุเหล็ก",
    "rationale": "ธาลัสซีเมียทำให้เม็ดเลือดเล็กได้โดยไม่ได้ขาดเหล็ก ต้องมีหลักฐานก่อนเสริม"
   }
  ],
  "correct": 1,
  "clinicalNote": "พาหะธาลัสซีเมียอาจมีเม็ดเลือดแดงขนาดเล็กแม้ธาตุเหล็กเพียงพอ จึงต้องตรวจยืนยันการขาดธาตุเหล็กก่อนให้ยาเสริม",
  "issues": [],
  "independentApproval": false
 },
 "ple-12-04": {
  "id": "ple-12-04",
  "sourceId": "ple",
  "title": "ซีดในโรคไตเรื้อรัง",
  "pages": "271–272",
  "topic": "ระบบเลือด",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 12 ระบบเลือด · ข้อ 34–37",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "KDIGO · 2026 Clinical Practice Guideline for the Management of Anemia in CKD",
    "locator": "Screening and evaluation algorithm for adults with CKD, PDF p. 19 — CBC, reticulocytes, ferritin and TSAT",
    "url": "https://kdigo.org/wp-content/uploads/2026/01/KDIGO-2026-Anemia-in-CKD-Guideline.pdf#page=19"
   }
  ],
  "key": "ple-12-04",
  "prompt": "ผู้ป่วยคลินิกไตอยากปรับยารักษาซีดตามความเหนื่อยเพียงอย่างเดียว ควรขอข้อมูลใด",
  "options": [
   {
    "text": "ตัดสินจากสีเปลือกตาอย่างเดียว",
    "rationale": "อาการซีดจากการมองไม่ระบุชนิดและสาเหตุภาวะโลหิตจาง"
   },
   {
    "text": "ตรวจผลเลือดที่เกี่ยวข้องและสถานะธาตุเหล็ก พร้อมทบทวนแผนแพทย์ก่อนปรับยา",
    "rationale": "ในโรคไตเรื้อรัง การประเมินโลหิตจางต้องดู CBC, reticulocyte count, ferritin และ transferrin saturation ร่วมกัน ไม่ปรับแผนจากอาการเหนื่อยเพียงอย่างเดียว"
   },
   {
    "text": "เพิ่มยารักษาซีดทุกครั้งที่รายงานว่าเหนื่อยมากขึ้น",
    "rationale": "อาการเหนื่อยไม่ระบุ Hb สถานะเหล็ก หรือสาเหตุอื่นในผู้ป่วยไต"
   },
   {
    "text": "เริ่มธาตุเหล็กก่อนแล้วใช้การตอบสนองแทนการประเมินทั้งหมด",
    "rationale": "การปรับยาโดยไม่หาสาเหตุอาจพลาดการเสียเลือดหรือภาวะซีดชนิดอื่น"
   }
  ],
  "correct": 1,
  "clinicalNote": "ในโรคไตเรื้อรัง การประเมินโลหิตจางต้องดู CBC, reticulocyte count, ferritin และ transferrin saturation ร่วมกัน ไม่ปรับแผนจากอาการเหนื่อยเพียงอย่างเดียว",
  "issues": [],
  "independentApproval": false
 },
 "ple-12-05": {
  "id": "ple-12-05",
  "sourceId": "ple",
  "title": "ซีดร่วมกับถ่ายดำหลังใช้ NSAID",
  "pages": "272",
  "topic": "ระบบเลือด",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 12 ระบบเลือด · ข้อ 38",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NIDDK · Symptoms and causes of gastrointestinal bleeding",
    "locator": "Symptoms of acute GI bleeding and symptoms of shock — black or tarry stool, fatigue and light-headedness",
    "url": "https://www.niddk.nih.gov/health-information/digestive-diseases/gastrointestinal-bleeding/symptoms-causes/"
   },
   {
    "title": "NHS · Ibuprofen for adults",
    "locator": "Taking ibuprofen with other medicines — other NSAIDs and increased ulcer risk",
    "url": "https://www.nhs.uk/medicines/ibuprofen-for-adults/"
   }
  ],
  "key": "ple-12-05",
  "prompt": "ผู้ที่ใช้ NSAID ต่อเนื่องมีอุจจาระดำ เหนื่อย และหน้ามืด ควรทำอย่างไร",
  "options": [
   {
    "text": "ส่งประเมินฉุกเฉินโดยแจ้งประวัติยาและลักษณะอุจจาระให้ทีมรักษา",
    "rationale": "อุจจาระดำคล้ายยางมะตอยร่วมกับหน้ามืดอาจบ่งเลือดออกทางเดินอาหาร การใช้ NSAID เพิ่มความเสี่ยง ต้องส่งฉุกเฉินโดยไม่รอผลเลือด"
   },
   {
    "text": "เลือกยาบรรเทาจากตำแหน่งอาการโดยไม่ถามอาการร่วม",
    "rationale": "ตำแหน่งไม่ช่วยตัดภาวะเลือดออกหรือสาเหตุรุนแรง"
   },
   {
    "text": "บันทึกเพียงว่าปวดท้องแล้วนัดตามรอบ",
    "rationale": "การบันทึกเช่นนี้ตัดข้อมูลสำคัญอย่างลักษณะเลือดออกไป"
   },
   {
    "text": "คิดว่าอุจจาระดำเกิดจากธาตุเหล็กเสมอโดยไม่ถามประวัติยา",
    "rationale": "หน้ามืดร่วมกับถ่ายดำหลังใช้ NSAID ต้องประเมินเลือดออก โดยเฉพาะเมื่อไม่มีข้อมูลยืนยันว่าใช้เหล็ก"
   }
  ],
  "correct": 0,
  "clinicalNote": "อุจจาระดำคล้ายยางมะตอยร่วมกับหน้ามืดอาจบ่งเลือดออกทางเดินอาหาร การใช้ NSAID เพิ่มความเสี่ยง ต้องส่งฉุกเฉินโดยไม่รอผลเลือด",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-12-06": {
  "id": "ple-12-06",
  "sourceId": "ple",
  "title": "ซีดในผู้รับประทานอาหารจากพืช",
  "pages": "272–273",
  "topic": "ระบบเลือด",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 12 ระบบเลือด · ข้อ 39–40",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG239 · Vitamin B12 deficiency in over 16s",
    "locator": "1.2 Recognising vitamin B12 deficiency — Box 1 symptoms, Box 2 risk factors; 1.3 Diagnosing vitamin B12 deficiency",
    "url": "https://www.nice.org.uk/guidance/ng239/chapter/Recommendations"
   },
   {
    "title": "NHLBI · Iron-deficiency anemia",
    "locator": "How is iron-deficiency anemia diagnosed? — CBC, iron studies and looking for blood loss",
    "url": "https://www.nhlbi.nih.gov/health/anemia/iron-deficiency-anemia"
   }
  ],
  "key": "ple-12-06",
  "prompt": "ผู้รับประทานอาหารจากพืชระยะยาวมีอ่อนเพลีย ควรประเมินอะไรเพิ่มเติมก่อนสรุปสาเหตุ",
  "options": [
   {
    "text": "เริ่มธาตุเหล็กก่อนแล้วใช้การตอบสนองแทนการประเมินทั้งหมด",
    "rationale": "การปรับยาโดยไม่หาสาเหตุอาจพลาดการเสียเลือดหรือภาวะซีดชนิดอื่น"
   },
   {
    "text": "ประเมินโภชนาการและผลตรวจที่แยกภาวะขาดวิตามินบี 12 ธาตุเหล็ก และสาเหตุอื่น",
    "rationale": "อาหารที่มีแหล่งวิตามินบี 12 น้อยเป็นปัจจัยเสี่ยง แต่ความอ่อนเพลียอย่างเดียวระบุสาเหตุไม่ได้ ควรถามเรื่องอาหารเสริมหรืออาหารเติมวิตามินและพิจารณาตรวจตามอาการและปัจจัยเสี่ยง"
   },
   {
    "text": "ระบุว่าขาดวิตามินบีสิบสองแน่จากรูปแบบอาหารเพียงอย่างเดียว",
    "rationale": "อาหารจากพืชเป็นปัจจัยเสี่ยงหนึ่ง ต้องตรวจยืนยันและแยกภาวะขาดสารอาหารอื่น"
   },
   {
    "text": "ถือว่าเหนื่อยทุกชนิดเกิดจากขาดเหล็ก",
    "rationale": "ความเหนื่อยเกิดได้จากหลายระบบและภาวะซีดก็มีหลายสาเหตุ"
   }
  ],
  "correct": 1,
  "clinicalNote": "อาหารที่มีแหล่งวิตามินบี 12 น้อยเป็นปัจจัยเสี่ยง แต่ความอ่อนเพลียอย่างเดียวระบุสาเหตุไม่ได้ ควรถามเรื่องอาหารเสริมหรืออาหารเติมวิตามินและพิจารณาตรวจตามอาการและปัจจัยเสี่ยง",
  "issues": [],
  "independentApproval": false
 },
 "ple-12-07": {
  "id": "ple-12-07",
  "sourceId": "ple",
  "title": "โครงสร้างวิตามินบี 12 ในภาพห้าตัวเลือก",
  "pages": "269",
  "topic": "ระบบเลือด",
  "skill": "ตรวจสอบภาพและหลักฐาน",
  "sourceUnit": "บท 12 ระบบเลือด · ข้อ 25 · PDF หน้า 269 (เลขพิมพ์ 264)",
  "status": "needs-review",
  "verification": "needs-review",
  "refs": [
   {
    "title": "NIH PubChem · Search by Chemical Structure or Formula",
    "url": "https://pubchem.ncbi.nlm.nih.gov/docs/structure-search",
    "locator": "Starting Points · Identity search using a chemical structure; ใช้เทียบเอกลักษณ์โครงสร้างภายหลังจัดทำภาพใหม่"
   }
  ],
  "key": "ple-12-07",
  "prompt": "เมื่อร่างข้อระบุโครงสร้างวิตามินบี 12 ผู้ตรวจจะยืนยันโครงสร้างแต่ละตัวเลือกและความคมชัดของภาพที่มีสิทธิ์ใช้ด้วยวิธีใด?",
  "options": [
   {
    "text": "ขยายภาพเพื่อทวนรายละเอียดของพันธะ",
    "rationale": "จุดทวนสอบสำหรับอาจารย์ผู้ออกข้อใหม่ เพื่อลดความคลาดเคลื่อนเมื่อวางคำถามเทียบกับภาพ"
   },
   {
    "text": "ตรวจภาพชุดใหม่ในขนาดที่ผู้เรียนจะเห็น",
    "rationale": "จุดทวนสอบก่อนใช้จริง เพื่อยืนยันความชัดเจนของสื่อและความเป็นคำตอบเดียวในโจทย์ใหม่"
   },
   {
    "text": "ตรวจโครงสร้างอ้างอิงของวิตามิน",
    "rationale": "จุดทวนสอบสำหรับอาจารย์ผู้ออกข้อใหม่ เพื่อระบุว่าผู้เรียนต้องสังเกตลักษณะใด"
   },
   {
    "text": "เทียบภาพทั้งห้าแยกรายตัวเลือก",
    "rationale": "จุดทวนสอบสำหรับผู้ตรวจอิสระ เพื่อตรวจว่าข้อมูลของข้อหนึ่งไม่ถูกนำมาโยงกับอีกข้อ"
   }
  ],
  "correct": null,
  "clinicalNote": "หน้า 268 เป็นข้อความ ส่วนข้อ 25 หน้า 269 แสดงภาพห้าตัวเลือก ภาพหนึ่งซับซ้อนและมีรายละเอียดพิมพ์เล็ก ผู้เชี่ยวชาญต้องทวนพันธะและการจับคู่แต่ละตัวเลือกหลังจัดทำภาพใหม่",
  "issues": [
   "ตรวจเอกสารต้นฉบับจากภาพจริงแล้ว ภาพอ่านได้",
   "รอภาพใหม่ที่มีสิทธิ์ใช้และการตรวจจับคู่โจทย์กับตัวเลือกโดยอาจารย์อิสระก่อนกำหนดเฉลย",
   "ไม่คัดลอกภาพ ตัวอักษรเฉลย หรือหมายเหตุเขียนมือจากต้นฉบับ"
  ],
  "independentApproval": false
 },
 "ple-13-01": {
  "id": "ple-13-01",
  "sourceId": "ple",
  "title": "เลือกหลักฐานสำหรับยาที่ไวต่อแสง",
  "pages": "284",
  "topic": "ความคงตัวและบรรจุภัณฑ์",
  "skill": "ความคงตัวและบรรจุภัณฑ์",
  "sourceUnit": "บท 13 ข้อ 1, 3 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "ICH Q1 — Stability Testing of Drug Substances and Drug Products",
    "url": "https://ich.org/guidelines/q1-stability-testing-of-drug-substances-and-drug-products/",
    "locator": "Stability data, storage conditions and photostability of drug products"
   },
   {
    "title": "Q1B Photostability Testing of New Active Substances and Medicinal Products",
    "url": "https://www.ema.europa.eu/en/documents/scientific-guideline/ich-q-1-b-photostability-testing-new-active-substances-and-medicinal-products-step-5_en.pdf#page=7",
    "locator": "Q1B, testing immediate pack / marketing pack"
   }
  ],
  "key": "ple-13-01",
  "prompt": "ทีมพัฒนายาพบว่าแสงทำให้ตัวยาเสื่อม ก่อนยืนยันบรรจุภัณฑ์สำหรับจำหน่าย หลักฐานใดตอบปัญหาได้ตรงที่สุด",
  "options": [
   {
    "text": "ใช้ผลทดสอบน้ำหนักเม็ดยาเพียงอย่างเดียว",
    "rationale": "น้ำหนักคงเดิมได้แม้สารสำคัญสลาย"
   },
   {
    "text": "ยืนยันจากสีเข้มของกล่องโดยไม่ทดสอบ",
    "rationale": "สีที่เห็นไม่ได้บอกผลต่อคุณภาพของผลิตภัณฑ์ทั้งหมด"
   },
   {
    "text": "ทดสอบผลิตภัณฑ์ภายใต้แสงตามแนวทาง แล้วประเมินการป้องกันของบรรจุภัณฑ์ที่จะใช้จริง",
    "rationale": "ผลทดสอบเชื่อมคุณสมบัติของทั้งยาและบรรจุภัณฑ์เข้ากับการป้องกันแสง"
   },
   {
    "text": "วัดความแข็งของฝาปิดเท่านั้น",
    "rationale": "ข้อมูลนี้บอกความทนทางกล ไม่วัดผลจากแสง"
   }
  ],
  "correct": 2,
  "clinicalNote": "ควรตรวจข้อกำหนดของตำรับและภาชนะจริงก่อนนำข้อสรุปไปใช้กับผู้ป่วย",
  "issues": [],
  "independentApproval": false
 },
 "ple-13-02": {
  "id": "ple-13-02",
  "sourceId": "ple",
  "title": "แบ่งยาเม็ดออกฤทธิ์นานได้หรือไม่",
  "pages": "285–287",
  "topic": "ความปลอดภัยในการปรับรูปแบบยา",
  "skill": "ความปลอดภัยในการปรับรูปแบบยา",
  "sourceUnit": "บท 13 ข้อ 7, 15 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Tablet Splitting | FDA",
    "url": "https://www.fda.gov/drugs/buying-using-medicine-safely/tablet-splitting",
    "locator": "How to know if a tablet can be split"
   }
  ],
  "key": "ple-13-02",
  "prompt": "ผู้ป่วยคิดว่าจะหักยาเม็ดออกฤทธิ์นานเพื่อกลืนง่ายขึ้น เภสัชกรควรตรวจสิ่งใดก่อนให้คำแนะนำ",
  "options": [
   {
    "text": "ลักษณะที่เม็ดยาแตกได้ด้วยมือ",
    "rationale": "ความสามารถในการหักไม่ยืนยันปริมาณหรือการปลดปล่อยที่เหมาะสม"
   },
   {
    "text": "เอกสารกำกับยาของผลิตภัณฑ์ตรงรุ่นว่ารองรับการแบ่งและคงการปลดปล่อยหรือไม่",
    "rationale": "ยาแต่ละรูปแบบอาจมีข้อกำหนดต่างกัน แม้ชื่อสารสำคัญเหมือนกัน"
   },
   {
    "text": "จำนวนเม็ดในแผง",
    "rationale": "จำนวนเม็ดไม่บ่งบอกการควบคุมการปลดปล่อย"
   },
   {
    "text": "สีของเม็ดยากับเม็ดรุ่นก่อน",
    "rationale": "สีไม่ได้ยืนยันสมรรถนะหลังแบ่ง"
   }
  ],
  "correct": 1,
  "clinicalNote": "หากข้อมูลไม่รองรับการแบ่ง ให้ประสานผู้สั่งเพื่อหารูปแบบหรือความแรงอื่น",
  "issues": [],
  "independentApproval": false
 },
 "ple-14-01": {
  "id": "ple-14-01",
  "sourceId": "ple",
  "title": "ตะกอนแน่นที่ก้นขวด",
  "pages": "306–308",
  "topic": "ความสม่ำเสมอของยาน้ำแขวนตะกอน",
  "skill": "ความสม่ำเสมอของยาน้ำแขวนตะกอน",
  "sourceUnit": "บท 14 ข้อ 21–27 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Oral Solutions and Suspensions (8/94) | FDA",
    "url": "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/inspection-guides/oral-solutions-and-suspensions-894",
    "locator": "sections V–VIII, uniformity and sampling"
   }
  ],
  "key": "ple-14-01",
  "prompt": "เมื่อเขย่ายาแขวนตะกอนตามฉลากแล้ว ยังมีก้อนแน่นติดก้นขวดและของเหลวด้านบนใส จะทำอย่างไรกับขวดนี้ก่อนจ่าย",
  "options": [
   {
    "text": "เขียนฉลากให้ผู้ป่วยเพิ่มปริมาตรต่อครั้ง",
    "rationale": "ไม่ทราบการกระจายของสาร จึงแก้ด้วยการเพิ่มปริมาตรไม่ได้"
   },
   {
    "text": "ตวงเฉพาะส่วนใสเพราะไม่มีสิ่งปนเปื้อน",
    "rationale": "ส่วนใสอาจมีตัวยาต่างจากความแรงที่ระบุ"
   },
   {
    "text": "แยกขวดนี้เพื่อตรวจสอบความสามารถในการกระจายตัวและความสม่ำเสมอของขนาดยา",
    "rationale": "ตะกอนที่ไม่กระจายคืนอาจทำให้แต่ละปริมาตรมีปริมาณยาไม่แน่นอน"
   },
   {
    "text": "เพิ่มน้ำร้อนให้ก้อนแตก",
    "rationale": "การเปลี่ยนสูตรและอุณหภูมิไม่มีข้อมูลรองรับ"
   }
  ],
  "correct": 2,
  "clinicalNote": "การเกิดตะกอนที่เขย่าแล้วกระจายกลับได้ต่างจากการจับก้อนถาวร",
  "issues": [],
  "independentApproval": false
 },
 "ple-14-02": {
  "id": "ple-14-02",
  "sourceId": "ple",
  "title": "คำนวณ HLB ของส่วนผสมจากสัดส่วนโดยน้ำหนัก",
  "pages": "310–327",
  "topic": "การคำนวณค่า HLB",
  "skill": "การคำนวณค่า HLB",
  "sourceUnit": "บท 14 ข้อ 33–34; บท 15 ข้อ 32 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Emulsions and creams — Chapter 27",
    "url": "https://library.uniq.edu.iq/storage/books/file/Pharmaceutics/1668413210Aulton2022.pdf#page=490",
    "locator": "Aulton's Pharmaceutics, chapter 27 — Calculation of ratio of emulsifier to produce a particular required HLB value"
   }
  ],
  "key": "ple-14-02",
  "prompt": "โจทย์กำหนดสารก่ออิมัลชัน A มี HLB = 6 และ B มี HLB = 14 ผสม A:B ในอัตรา 1:3 โดยน้ำหนัก ค่าประมาณ HLB ของส่วนผสมเป็นเท่าใด",
  "options": [
   {
    "text": "12",
    "rationale": "สัดส่วนเป็น ¼ กับ ¾ คำนวณ 6×0.25+14×0.75 = 12"
   },
   {
    "text": "8",
    "rationale": "ใช้สัดส่วนของ A กับ B กลับกัน"
   },
   {
    "text": "10",
    "rationale": "เป็นค่าเฉลี่ยเมื่อทั้งสองมีน้ำหนักเท่ากัน"
   },
   {
    "text": "20",
    "rationale": "เป็นผลบวกของสองค่าโดยไม่ได้ถ่วงน้ำหนัก"
   }
  ],
  "correct": 0,
  "clinicalNote": "ค่าประมาณ HLB ช่วยเลือกสูตรเพื่อทดลอง ไม่ได้ยืนยันว่าอิมัลชันคงตัว ตำราใช้ประกอบสมการเฉพาะทาง",
  "issues": [],
  "independentApproval": false
 },
 "ple-15-01": {
  "id": "ple-15-01",
  "sourceId": "ple",
  "title": "ครีมสองรุ่นให้ลักษณะไม่เหมือนกัน",
  "pages": "321–331",
  "topic": "ความคงตัวของยากึ่งแข็ง",
  "skill": "ความคงตัวของยากึ่งแข็ง",
  "sourceUnit": "บท 15 ข้อ 12, 39 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Physicochemical and Structural (Q3) Characterization of Topical Drug Products Submitted in ANDAs | FDA",
    "url": "https://www.fda.gov/regulatory-information/search-fda-guidance-documents/physicochemical-and-structural-q3-characterization-topical-drug-products-submitted-andas",
    "locator": "Physicochemical and structural characterization; microstructure"
   }
  ],
  "key": "ple-15-01",
  "prompt": "ระหว่างการติดตามคุณภาพ ครีมหนึ่งรุ่นแยกเป็นชั้นและกระจายกลับไม่ได้ ข้อสรุปใดเหมาะสมก่อนดำเนินการต่อ",
  "options": [
   {
    "text": "บันทึกเป็นความผิดปกติทางกายภาพและประเมินคุณภาพตามเกณฑ์ของผลิตภัณฑ์",
    "rationale": "การแยกชั้นบอกปัญหาทางโครงสร้าง แต่ไม่ให้ข้อมูลสารสำคัญครบทุกมิติ"
   },
   {
    "text": "ลักษณะภายนอกเพียงอย่างเดียวพิสูจน์ว่าตัวยาสลายทางเคมี",
    "rationale": "ต้องอาศัยการทดสอบทางเคมีจึงจะได้ข้อสรุปนั้น"
   },
   {
    "text": "ปล่อยผ่านถ้าฉลากยังอ่านได้",
    "rationale": "ฉลากไม่ได้ทดแทนข้อกำหนดด้านเนื้อครีม"
   },
   {
    "text": "ยืนยันว่าปลอดเชื้อจากการไม่เห็นจุดดำ",
    "rationale": "การดูด้วยตาเปล่าไม่ใช่การตรวจจุลชีววิทยา"
   }
  ],
  "correct": 0,
  "clinicalNote": "แยกการประเมินโครงสร้างผลิตภัณฑ์ออกจากการประเมินความแรงและการปนเปื้อน",
  "issues": [],
  "independentApproval": false
 },
 "ple-15-02": {
  "id": "ple-15-02",
  "sourceId": "ple",
  "title": "อธิบายวิธีใช้ยาหยอดตาขวดหลายครั้ง",
  "pages": "323",
  "topic": "การป้องกันการปนเปื้อน",
  "skill": "การป้องกันการปนเปื้อน",
  "sourceUnit": "บท 15 ข้อ 18 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "US FDA — VEVYE prescribing information",
    "url": "https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/217469s007lbl.pdf#page=6",
    "locator": "Patient information: Risk of Contamination"
   }
  ],
  "key": "ple-15-02",
  "prompt": "ระหว่างสาธิตใช้ยาหยอดตาขวดหลายครั้ง ผู้ใช้จะวางปลายขวดชิดขนตาเพื่อเล็งให้ตรง ควรแนะนำอย่างไร",
  "options": [
   {
    "text": "ถือปลายขวดให้ห่างจากดวงตา เปลือกตา และพื้นผิวอื่นขณะหยอด",
    "rationale": "ช่วยลดโอกาสนำสิ่งปนเปื้อนกลับเข้าไปในขวด"
   },
   {
    "text": "ใช้ขวดร่วมกันได้ถ้าเป็นตัวยาเดียวกัน",
    "rationale": "เพิ่มความเสี่ยงต่อการปนเปื้อนข้ามคน"
   },
   {
    "text": "ปล่อยให้สัมผัสได้ถ้ามีสารกันเสีย",
    "rationale": "สารกันเสียไม่ทำให้การสัมผัสปลายขวดปลอดความเสี่ยง"
   },
   {
    "text": "ล้างปลายขวดด้วยน้ำประปาก่อนใช้",
    "rationale": "น้ำประปาไม่ได้ผ่านการควบคุมความปราศจากเชื้อของยาตา"
   }
  ],
  "correct": 0,
  "clinicalNote": "วันทิ้งหลังเปิดขึ้นกับฉลากของผลิตภัณฑ์นั้น ไม่กำหนดเป็นจำนวนวันสากล",
  "issues": [],
  "independentApproval": false
 },
 "ple-15-03": {
  "id": "ple-15-03",
  "sourceId": "ple",
  "title": "เลือกเนื้อผลิตภัณฑ์สำหรับทากลางวัน",
  "pages": "328",
  "topic": "เลือกพาหะตามความต้องการผู้ใช้",
  "skill": "เลือกพาหะตามความต้องการผู้ใช้",
  "sourceUnit": "บท 15 ข้อ 35 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Emollients — NHS",
    "url": "https://www.nhs.uk/tests-and-treatments/emollients/",
    "locator": "Types of emollients; creams and ointments"
   }
  ],
  "key": "ple-15-03",
  "prompt": "ผู้มีผิวแห้งต้องทำงานเอกสารระหว่างวัน ต้องการผลิตภัณฑ์เพิ่มความชุ่มชื้นที่เกลี่ยง่ายและไม่มันมาก เมื่อเทียบผลิตภัณฑ์ที่เหมาะกับผิวและไม่มีส่วนประกอบที่เคยแพ้ ควรเริ่มพูดถึงแบบใด",
  "options": [
   {
    "text": "ยาฆ่าเชื้อราทุกชนิด",
    "rationale": "ยังไม่มีข้อมูลบ่งชี้การติดเชื้อรา"
   },
   {
    "text": "ผลิตภัณฑ์ฆ่าเชื้อสำหรับทำความสะอาดพื้นผิว",
    "rationale": "ไม่ได้ระบุใช้เป็น emollient บนผิวแห้ง"
   },
   {
    "text": "ขี้ผึ้งมันมากเท่านั้นเพราะผลิตภัณฑ์อื่นไม่มีผล",
    "rationale": "ขี้ผึ้งช่วยลดการสูญเสียน้ำได้ดีแต่ไม่จำเป็นต้องเหมาะที่สุดในบริบทนี้"
   },
   {
    "text": "ครีมให้ความชุ่มชื้นซึ่งโดยทั่วไปมันน้อยกว่ายาขี้ผึ้ง",
    "rationale": "ลักษณะเนื้อและความสะดวกในการใช้ตรงกับความต้องการกลางวัน"
   }
  ],
  "correct": 3,
  "clinicalNote": "หากผิวแห้งมากหรือมีการอักเสบต้องประเมินสภาพผิวเพิ่มเติม ร่างไม่อ้างว่ารูปแบบครีมทุกชนิดมีความชุ่มชื้นเท่ากัน",
  "issues": [],
  "independentApproval": false
 },
 "ple-15-04": {
  "id": "ple-15-04",
  "sourceId": "ple",
  "title": "สงสัยแก้วหูทะลุขณะถามหายาละลายขี้หู",
  "pages": "328–329",
  "topic": "คัดกรองก่อนจ่ายยาหยอดหู",
  "skill": "คัดกรองก่อนจ่ายยาหยอดหู",
  "sourceUnit": "บท 15 ข้อ 36 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Perforated eardrum - NHS",
    "url": "https://www.nhs.uk/conditions/perforated-eardrum/",
    "locator": "Things you can do if you have a perforated eardrum"
   }
  ],
  "key": "ple-15-04",
  "prompt": "ผู้รับบริการมีปวดหู การได้ยินลดลง และมีน้ำไหลจากหูหลังบาดเจ็บ ต้องการซื้อยาหยอดละลายขี้หูมาใช้เอง ก่อนจัดยาเภสัชกรควรทำอย่างไร",
  "options": [
   {
    "text": "แนะนำให้ประเมินการบาดเจ็บของแก้วหูโดยบุคลากรทางการแพทย์และงดหยอดยาเอง",
    "rationale": "อาการหลังบาดเจ็บชวนสงสัยแก้วหูทะลุ ต้องประเมินก่อนใช้ผลิตภัณฑ์ทางหู"
   },
   {
    "text": "ให้หยอดทันทีเพื่อทำให้ขี้หูนิ่ม",
    "rationale": "ยังไม่ยืนยันว่าอาการเกิดจากขี้หูอุดตัน"
   },
   {
    "text": "ให้เริ่มใช้แล้วล้างหูแรง ๆ",
    "rationale": "การหยอดหรือล้างโดยไม่ประเมินอาจเพิ่มความเสี่ยง"
   },
   {
    "text": "แนะนำแหย่สำลีลึกจนถึงแก้วหู",
    "rationale": "เพิ่มความเสี่ยงบาดเจ็บในช่องหู"
   }
  ],
  "correct": 0,
  "clinicalNote": "ร่างต่อยอดคำถามยาหยอดหูในเล่มโดยเพิ่มสัญญาณที่ต้องส่งต่อ ไม่เสนอวิธีปรุงยาหยอดใช้เอง",
  "issues": [],
  "independentApproval": false
 },
 "ple-16-01": {
  "id": "ple-16-01",
  "sourceId": "ple",
  "title": "ตรวจสมการสอบเทียบก่อนรายงานผล",
  "pages": "346–354",
  "topic": "การคำนวณความเข้มข้นจากการดูดกลืนแสง",
  "skill": "การคำนวณความเข้มข้นจากการดูดกลืนแสง",
  "sourceUnit": "บท 16 ข้อ 1, 27–28 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "IUPAC - Beer–Lambert law (B00626)",
    "url": "https://goldbook.iupac.org/terms/view/B00626",
    "locator": "Beer–Lambert law A = εcl"
   }
  ],
  "key": "ple-16-01",
  "prompt": "สารมาตรฐานให้สมการ A = 0.020 × C โดย C มีหน่วย mg/L และค่าตัดแกนเป็นศูนย์ ตัวอย่างที่เจือจาง 5 เท่าให้ A = 0.40 ภายในช่วงสอบเทียบ ความเข้มข้นในตัวอย่างก่อนเจือจางเป็นเท่าใด",
  "options": [
   {
    "text": "500 mg/L",
    "rationale": "คูณค่าการเจือจางซ้ำหลังจากย้อนกลับเป็นตัวอย่างเดิมแล้ว"
   },
   {
    "text": "100 mg/L",
    "rationale": "0.40 ÷ 0.020 = 20 mg/L ในหลอดที่วัด แล้วคูณ 5 ได้ 100 mg/L"
   },
   {
    "text": "20 mg/L",
    "rationale": "เป็นความเข้มข้นของสารละลายที่นำไปวัดเท่านั้น"
   },
   {
    "text": "4 mg/L",
    "rationale": "นี่ไม่ใช่ผลจากการหาร A ด้วยความชันแล้วคูณ dilution factor"
   }
  ],
  "correct": 1,
  "clinicalNote": "ตัวเลขในร่างเป็นตัวอย่างใหม่ที่กำหนดช่วงเชิงเส้นหน่วยชัดเจน ไม่ใช้ค่าตัวเลขจากรูปเก่าที่ยืนยันแกนไม่ได้",
  "issues": [],
  "independentApproval": false
 },
 "ple-16-02": {
  "id": "ple-16-02",
  "sourceId": "ple",
  "title": "ตรวจเลขชี้กำลังของ pH",
  "pages": "354",
  "topic": "พีเอชและแอ็กทิวิตี",
  "skill": "พีเอชและแอ็กทิวิตี",
  "sourceUnit": "บท 16 ข้อ 26 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "IUPAC - pH (P04524)",
    "url": "https://goldbook.iupac.org/terms/view/P04524",
    "locator": "Definition of pH in terms of activity"
   }
  ],
  "key": "ple-16-02",
  "prompt": "หาก pH ของตัวอย่างเท่ากับ 4.00 ค่าแอ็กทิวิตีสัมพัทธ์ของ H⁺ ตามนิยาม pH เท่ากับเท่าใด",
  "options": [
   {
    "text": "4×10⁻¹⁴",
    "rationale": "ค่าคงตัวของน้ำไม่ใช่วิธีหาค่านี้จาก pH"
   },
   {
    "text": "0.4",
    "rationale": "pH ใช้มาตราส่วนลอการิทึม จึงไม่ใช่การเลื่อนจุดทศนิยม"
   },
   {
    "text": "10⁻⁴",
    "rationale": "จาก pH = −log₁₀ a(H⁺) จึงได้ a(H⁺) = 10⁻⁴"
   },
   {
    "text": "10⁴",
    "rationale": "สลับเครื่องหมายของเลขชี้กำลัง"
   }
  ],
  "correct": 2,
  "clinicalNote": "ใช้คำว่าแอ็กทิวิตีสัมพัทธ์เพื่อไม่เท่ากับความเข้มข้นโดยไม่มีสมมติฐาน",
  "issues": [],
  "independentApproval": false
 },
 "ple-16-03": {
  "id": "ple-16-03",
  "sourceId": "ple",
  "title": "ความแปรปรวนต่ำบอกอะไร",
  "pages": "356–357",
  "topic": "การทวนสอบวิธีวิเคราะห์",
  "skill": "การทวนสอบวิธีวิเคราะห์",
  "sourceUnit": "บท 16 ข้อ 36–39 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "ICH Q2(R2) Guideline",
    "url": "https://database.ich.org/sites/default/files/ICH_Q2%28R2%29_Guideline_2023_1130.pdf",
    "locator": "ICH Q2(R2), precision and repeatability"
   }
  ],
  "key": "ple-16-03",
  "prompt": "วิเคราะห์ตัวอย่างเดียวซ้ำภายใต้เงื่อนไขเดียวกัน พบว่าผลใกล้กันมาก แต่ทุกค่าต่ำกว่าค่าอ้างอิงที่เชื่อถือได้ ข้อใดอธิบายได้ดีที่สุด",
  "options": [
   {
    "text": "พิสูจน์ช่วงเชิงเส้นแล้ว",
    "rationale": "วัดเพียงระดับเดียวไม่เพียงพอต่อการประเมินช่วง"
   },
   {
    "text": "มีความจำเพาะแล้ว",
    "rationale": "ต้องพิจารณาการรบกวนขององค์ประกอบอื่นแยกต่างหาก"
   },
   {
    "text": "ความเที่ยงภายใต้เงื่อนไขทำซ้ำดี แต่อาจมีความเอนเอียง",
    "rationale": "การกระจายแคบและความต่างจากค่าอ้างอิงวัดคนละคุณสมบัติ"
   },
   {
    "text": "ความถูกต้องสูงเพราะค่าใกล้กัน",
    "rationale": "การใกล้กันเป็นการเปรียบเทียบระหว่างผลซ้ำ ไม่ใช่การเทียบค่าอ้างอิง"
   }
  ],
  "correct": 2,
  "clinicalNote": "ร่างไม่ใช้เกณฑ์ S/N หรือจำนวนจุดสอบเทียบสากลกับทุกวิธี",
  "issues": [],
  "independentApproval": false
 },
 "ple-17-01": {
  "id": "ple-17-01",
  "sourceId": "ple",
  "title": "เด็กมีน้ำร้อนลวกที่แขน",
  "pages": "360",
  "topic": "ปฐมพยาบาลแผลลวก",
  "skill": "ปฐมพยาบาลแผลลวก",
  "sourceUnit": "บท 17 ข้อ 2 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Burns and scalds - NHS",
    "url": "https://www.nhs.uk/conditions/Burns-and-scalds/",
    "locator": "First aid — cooling the injury"
   }
  ],
  "key": "ple-17-01",
  "prompt": "ผู้ดูแลพาเด็กมาที่ร้านยาทันทีหลังน้ำร้อนลวกแขนเล็กน้อยและถามหาสมุนไพร สิ่งที่ควรทำก่อนพิจารณาผลิตภัณฑ์คือข้อใด",
  "options": [
   {
    "text": "ประคบน้ำแข็งลงบนผิวโดยตรง",
    "rationale": "ความเย็นจัดอาจทำให้เนื้อเยื่อเสียหายเพิ่ม"
   },
   {
    "text": "เจาะตุ่มพอง",
    "rationale": "เพิ่มความเสี่ยงบาดเจ็บและติดเชื้อ"
   },
   {
    "text": "ลดความร้อนด้วยน้ำไหลเย็นพอเหมาะประมาณ 20 นาที แล้วประเมินขนาด ตำแหน่ง ความลึกและเหตุส่งต่อ",
    "rationale": "ควรเริ่มการปฐมพยาบาลทันที และระวังการเสียความร้อนของเด็ก"
   },
   {
    "text": "ทาน้ำมันหนา ๆ ให้เร็ว",
    "rationale": "ชั้นไขมันอาจเก็บความร้อน"
   }
  ],
  "correct": 2,
  "clinicalNote": "ร่างเปลี่ยนจากการจับคู่ชื่อสมุนไพรเป็นการเลือกการดูแลเบื้องต้นที่มีหลักฐาน",
  "issues": [],
  "independentApproval": false
 },
 "ple-17-02": {
  "id": "ple-17-02",
  "sourceId": "ple",
  "title": "ผื่นเป็นตุ่มน้ำรอบดวงตา",
  "pages": "360",
  "topic": "คัดกรองก่อนแนะนำสมุนไพร",
  "skill": "คัดกรองก่อนแนะนำสมุนไพร",
  "sourceUnit": "บท 17 ข้อ 3 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Shingles - NHS",
    "url": "https://www.nhs.uk/conditions/shingles/?src=conditionswidget",
    "locator": "When to get help and antiviral treatment"
   }
  ],
  "key": "ple-17-02",
  "prompt": "ผู้มารับบริการมีผื่นตุ่มน้ำเป็นแนวข้างเดียวที่หน้าผากใกล้ตาและปวด อยากใช้ยาสมุนไพรเอง สิ่งที่ควรจัดการก่อนคืออะไร",
  "options": [
   {
    "text": "จัดให้ได้รับการประเมินทางการแพทย์เร่งด่วนในวันนั้น",
    "rationale": "งูสวัดบริเวณดวงตาอาจกระทบการมองเห็นและมีการรักษาที่ต้องพิจารณาเร็ว"
   },
   {
    "text": "แนะนำใช้ครีมชนิดเดียวกันกับทุกบริเวณรวมถึงในตา",
    "rationale": "ผลิตภัณฑ์ทาผิวไม่ได้ออกแบบสำหรับใช้ในตา"
   },
   {
    "text": "แนะนำรอให้ผื่นตกสะเก็ดแล้วจึงตรวจ",
    "rationale": "เสี่ยงชะลอการประเมินการเกี่ยวข้องของดวงตา"
   },
   {
    "text": "ยืนยันชนิดโรคจากสีผื่นอย่างเดียว",
    "rationale": "ตำแหน่ง อาการ และการตรวจตามีความสำคัญ"
   }
  ],
  "correct": 0,
  "clinicalNote": "โจทย์ให้ประเมินความเร่งด่วนของผื่นใกล้ตา ไม่ครอบคลุมการสั่งยา",
  "issues": [],
  "independentApproval": false
 },
 "ple-17-03": {
  "id": "ple-17-03",
  "sourceId": "ple",
  "title": "นอนไม่หลับต่อเนื่องและอยากลองผลิตภัณฑ์ธรรมชาติ",
  "pages": "360",
  "topic": "ทบทวนหลักฐานสมุนไพรและการนอน",
  "skill": "ทบทวนหลักฐานสมุนไพรและการนอน",
  "sourceUnit": "บท 17 ข้อ 4 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Sleep Disorders and Complementary Health Approaches: Usefulness and Safety | NCCIH",
    "url": "https://www.nccih.nih.gov/health/sleep-disorders-and-complementary-health-approaches",
    "locator": "What do we know about complementary approaches for sleep disorders?"
   }
  ],
  "key": "ple-17-03",
  "prompt": "ผู้ใหญ่มีปัญหานอนหลับมาหลายสัปดาห์และต้องการกินสมุนไพรทุกคืน คำถามใดช่วยตัดสินใจได้ปลอดภัยที่สุด",
  "options": [
   {
    "text": "สีของบรรจุภัณฑ์ตรงกับภาพโฆษณาหรือไม่",
    "rationale": "ไม่ตอบสาเหตุหรือผลกระทบของการนอนไม่หลับ"
   },
   {
    "text": "สมุนไพรราคาแพงที่สุดคืออะไร",
    "rationale": "ราคาไม่บอกประสิทธิผลหรือความเสี่ยง"
   },
   {
    "text": "อยากใช้กี่แคปซูลโดยไม่ต้องตรวจส่วนประกอบ",
    "rationale": "ต้องทราบส่วนประกอบและบริบทก่อนพิจารณา"
   },
   {
    "text": "อาการเป็นมานานเท่าใด กระทบชีวิตอย่างไร ใช้ยา สารกระตุ้นหรืออาหารเสริมอะไร และมีอาการอื่นใด",
    "rationale": "ช่วยหาปัจจัยที่เกี่ยวข้อง ประเมินอันตรกิริยาและความจำเป็นต้องส่งต่อ"
   }
  ],
  "correct": 3,
  "clinicalNote": "ไม่ได้อนุมานว่ายาพืชใดใช้รักษา insomnia ได้ดีเพียงเพราะปรากฏในเฉลยเดิม",
  "issues": [],
  "independentApproval": false
 },
 "ple-17-04": {
  "id": "ple-17-04",
  "sourceId": "ple",
  "title": "ผู้ดูแลต้องการถ่ายพยาธิให้เด็ก",
  "pages": "360",
  "topic": "ความปลอดภัยของสมุนไพรในเด็ก",
  "skill": "ความปลอดภัยของสมุนไพรในเด็ก",
  "sourceUnit": "บท 17 ข้อ 5 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "The selection and use of essential medicines2023We",
    "url": "https://iris.who.int/bitstream/handle/10665/371091/WHO-MHP-HPS-EML-2023.03-eng.pdf?sequence=1#page=9",
    "locator": "Anthelmintics §6.1.1"
   },
   {
    "title": "กองผลิตภัณฑ์สมุนไพร",
    "url": "https://herbal.fda.moph.go.th/drug-list/drug-list02",
    "locator": "ทะเบียนประกาศบัญชียาหลักแห่งชาติด้านสมุนไพรและฉบับแก้ไข"
   }
  ],
  "key": "ple-17-04",
  "prompt": "ผู้ดูแลต้องการให้เด็กกินผลิตภัณฑ์พืชพื้นบ้านเพื่อกำจัดพยาธิ โดยยังไม่ทราบชนิดของพยาธิหรือส่วนประกอบที่แน่นอน เภสัชกรควรเริ่มอย่างไร",
  "options": [
   {
    "text": "ให้ผู้ดูแลผสมผลิตภัณฑ์หลายชนิดเพื่อครอบคลุมพยาธิ",
    "rationale": "เพิ่มความเสี่ยงและไม่ระบุเป้าหมาย"
   },
   {
    "text": "ให้ปริมาณเท่าผู้ใหญ่เพราะเป็นพืช",
    "rationale": "ความเป็นธรรมชาติไม่ยืนยันความปลอดภัยในเด็ก"
   },
   {
    "text": "ประเมินอายุ อาการ ความเสี่ยง และประวัติก่อนเลือกแนวทางที่มีหลักฐานหรือส่งตรวจ",
    "rationale": "การเลือกวิธีรักษาขึ้นกับชนิดพยาธิ ความเหมาะสมในเด็ก และบริบท"
   },
   {
    "text": "ยืนยันว่าพยาธิทุกชนิดใช้ยาชนิดเดียวกัน",
    "rationale": "วิธีรักษาขึ้นกับชนิดและสถานการณ์"
   }
  ],
  "correct": 2,
  "clinicalNote": "ร่างไม่ชี้นำให้ใช้พืชที่มีความเสี่ยงสูงและไม่มีระบบขนาดยาที่ตรวจสอบได้ในเด็ก",
  "issues": [],
  "independentApproval": false
 },
 "ple-17-05": {
  "id": "ple-17-05",
  "sourceId": "ple",
  "title": "คลื่นไส้ตลอดวันและถามหาขิง",
  "pages": "363",
  "topic": "การประเมินอาการก่อนเลือกสมุนไพร",
  "skill": "การประเมินอาการก่อนเลือกสมุนไพร",
  "sourceUnit": "บท 17 ข้อ 16 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Ginger: Usefulness and Safety | NCCIH",
    "url": "https://www.nccih.nih.gov/health/ginger",
    "locator": "What Do We Know About Effectiveness? Safety"
   }
  ],
  "key": "ple-17-05",
  "prompt": "ผู้รับบริการคลื่นไส้ตลอดวัน ถามว่าขิงจะช่วยได้แน่หรือไม่ คำตอบใดเหมาะสม",
  "options": [
   {
    "text": "รับรองว่าขิงได้ผลเท่ากันกับทุกสาเหตุ",
    "rationale": "หลักฐานแตกต่างตามชนิดและสาเหตุของอาการคลื่นไส้"
   },
   {
    "text": "รับรองว่าปลอดภัยแม้ใช้ร่วมยาทุกชนิด",
    "rationale": "ควรสอบถามยาร่วมและผลิตภัณฑ์ที่ใช้"
   },
   {
    "text": "เลือกความเข้มข้นสูงที่สุดเสมอ",
    "rationale": "ขนาดสูงไม่ได้รับประกันประสิทธิผลหรือความปลอดภัย"
   },
   {
    "text": "ถามหาสาเหตุ อาการอันตราย ความเป็นไปได้ของการตั้งครรภ์และยาที่ใช้ แล้วประเมินว่าจำเป็นต้องพบแพทย์หรือไม่",
    "rationale": "ช่วยเลือกข้อมูลที่ตรงกับผู้รับบริการก่อนพิจารณาขิง"
   }
  ],
  "correct": 3,
  "clinicalNote": "หลักฐานของขิงกับอาการคลื่นไส้บางภาวะไม่รองรับการเหมารวมทุกสาเหตุ",
  "issues": [],
  "independentApproval": false
 },
 "ple-17-06": {
  "id": "ple-17-06",
  "sourceId": "ple",
  "title": "ผื่นลมพิษและเสียงเปลี่ยนระหว่างเข้าค่าย",
  "pages": "363",
  "topic": "แยกลมพิษจากภาวะแพ้รุนแรง",
  "skill": "แยกลมพิษจากภาวะแพ้รุนแรง",
  "sourceUnit": "บท 17 ข้อ 18 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Anaphylaxis - NHS",
    "url": "https://www.nhs.uk/conditions/anaphylaxis/",
    "locator": "Symptoms and emergency treatment"
   }
  ],
  "key": "ple-17-06",
  "prompt": "หลังรับประทานอาหารที่ค่าย นักเรียนมีผื่นนูนคันทั่วตัว ตามด้วยเสียงแหบและหายใจติดขัด เจ้าหน้าที่ควรทำสิ่งใดก่อน",
  "options": [
   {
    "text": "ทาสมุนไพรเฉพาะผื่นแล้วรอดู",
    "rationale": "ไม่จัดการการคุกคามทางเดินหายใจ"
   },
   {
    "text": "ให้เดินกลับห้องพักเอง",
    "rationale": "ผู้ป่วยอาจทรุดอย่างรวดเร็ว"
   },
   {
    "text": "ป้อนน้ำจำนวนมาก",
    "rationale": "การกลืนอาจไม่ปลอดภัย"
   },
   {
    "text": "เรียกบริการแพทย์ฉุกเฉินทันทีและใช้ปากกาอะดรีนาลีนที่ผู้ป่วยได้รับตามแผนฉุกเฉินถ้ามี",
    "rationale": "ผื่นร่วมกับอาการทางเดินหายใจเข้าได้กับภาวะแพ้รุนแรง"
   }
  ],
  "correct": 3,
  "clinicalNote": "เป็นสถานการณ์สมมติที่เพิ่มสัญญาณอันตรายเพื่อแยกจากลมพิษเฉพาะผิวหนังในคำถามเก่า",
  "issues": [],
  "independentApproval": false
 },
 "ple-17-07": {
  "id": "ple-17-07",
  "sourceId": "ple",
  "title": "ผู้ป่วยขอครีมผสมเพื่อรักษากลาก",
  "pages": "365",
  "topic": "ให้คำปรึกษาเรื่องผื่นสงสัยเชื้อรา",
  "skill": "ให้คำปรึกษาเรื่องผื่นสงสัยเชื้อรา",
  "sourceUnit": "บท 17 ข้อ 25 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Treatment of Ringworm | Ringworm | CDC",
    "url": "https://www.cdc.gov/ringworm/treatment/index.html",
    "locator": "Treatment by location; avoiding corticosteroids"
   }
  ],
  "key": "ple-17-07",
  "prompt": "ผู้ใหญ่มีผื่นวงขอบลอกและต้องการซื้อครีมสเตียรอยด์ทาเองเพราะเชื่อว่าจะรักษากลากได้ คำแนะนำใดเหมาะสม",
  "options": [
   {
    "text": "ทาผลิตภัณฑ์ระคายผิวเพื่อทดสอบชนิดเชื้อ",
    "rationale": "ไม่ใช่การวินิจฉัยที่เหมาะสม"
   },
   {
    "text": "ทาสเตียรอยด์เดี่ยวจนผื่นหายโดยไม่ต้องประเมิน",
    "rationale": "อาจทำให้การติดเชื้อรารุนแรงหรือดูผิดแบบ"
   },
   {
    "text": "ใช้ครีมเดียวกันสำหรับเล็บ หนังศีรษะ และผิวหนังทุกกรณี",
    "rationale": "ตำแหน่งที่ต่างกันอาจต้องรักษาต่างกัน"
   },
   {
    "text": "ประเมินตำแหน่ง ความกว้างและลักษณะผื่น เลี่ยงสเตียรอยด์สำหรับผื่นที่สงสัยกลาก และพิจารณายาต้านเชื้อราหรือส่งตรวจ",
    "rationale": "ตำแหน่งและความรุนแรงมีผลต่อการเลือกวิธีรักษา"
   }
  ],
  "correct": 3,
  "clinicalNote": "ไม่รับรองการใช้ผลิตภัณฑ์สมุนไพรจากชื่อพืชเพียงอย่างเดียว",
  "issues": [],
  "independentApproval": false
 },
 "ple-17-08": {
  "id": "ple-17-08",
  "sourceId": "ple",
  "title": "เลือกหลักฐานก่อนพัฒนาผลิตภัณฑ์บรรเทาปวดจากสมุนไพร",
  "pages": "367",
  "topic": "ประเมินหลักฐานของผลิตภัณฑ์สมุนไพร",
  "skill": "ประเมินหลักฐานของผลิตภัณฑ์สมุนไพร",
  "sourceUnit": "บท 17 ข้อ 38–39 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Safe Use of Complementary Health Products and Practices | NCCIH",
    "url": "https://www.nccih.nih.gov/health/safety",
    "locator": "Safe use of nutritional approaches and discussions with healthcare providers"
   },
   {
    "title": "กองผลิตภัณฑ์สมุนไพร",
    "url": "https://herbal.fda.moph.go.th/drug-list/drug-list02",
    "locator": "ทะเบียนประกาศบัญชียาหลักแห่งชาติด้านสมุนไพรและฉบับแก้ไข"
   }
  ],
  "key": "ple-17-08",
  "prompt": "ทีมพัฒนาต้องการใช้ผลวิจัยของผลิตภัณฑ์สมุนไพรชนิดหนึ่งมาอ้างประโยชน์ของยาทาตัวใหม่ ข้อมูลใดควรตรวจให้ตรงกันก่อน",
  "options": [
   {
    "text": "เฉพาะข้อความที่ใช้ในสื่อโฆษณา",
    "rationale": "ข้อความการตลาดไม่ได้ยืนยันวิธีวิจัยหรือความปลอดภัย"
   },
   {
    "text": "ชนิดพืช ส่วนที่ใช้ ลักษณะสารสกัด สูตร รูปแบบใช้ ประชากรและผลลัพธ์จากหลักฐาน",
    "rationale": "ความต่างของผลิตภัณฑ์หรือวิธีใช้ทำให้เทียบประสิทธิผลและความปลอดภัยไม่ได้โดยตรง"
   },
   {
    "text": "เฉพาะชื่อไทยของพืช",
    "rationale": "ชื่อสามัญเดียวอาจมีความแตกต่างทั้งชนิดพืชและสารเตรียม"
   },
   {
    "text": "เฉพาะสีและกลิ่นของผลิตภัณฑ์",
    "rationale": "ไม่ได้ยืนยันองค์ประกอบหรือขนาดที่ศึกษา"
   }
  ],
  "correct": 1,
  "clinicalNote": "การออกข้อสอบไม่รับรองการใช้สูตรหรือขนาดใดในผู้ป่วยจริง",
  "issues": [],
  "independentApproval": false
 },
 "ple-18-01": {
  "id": "ple-18-01",
  "sourceId": "ple",
  "title": "ค้นหน้าที่ของผู้รับอนุญาตเมื่อเปลี่ยนการดำเนินกิจการ",
  "pages": "374–377",
  "topic": "สืบค้นกฎหมายยาไทย",
  "skill": "สืบค้นกฎหมายยาไทย",
  "sourceUnit": "บท 18 ข้อ 1, 11, 15–16 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "สำนักงานคณะกรรมการอาหารและยา กองยา",
    "url": "https://drug.fda.moph.go.th/drug-act/drug-act-2510/",
    "locator": "ดาวน์โหลดฉบับประมวลจากสำนักงานคณะกรรมการกฤษฎีกา"
   }
  ],
  "key": "ple-18-01",
  "prompt": "ผู้ประกอบการกำลังเลิกกิจการร้านยาและต้องการยืนยันหน้าที่ตามกฎหมาย แหล่งใดควรใช้ประกอบคำตอบก่อนกำหนดเส้นตายเฉพาะกรณี",
  "options": [
   {
    "text": "วันที่ร้านข้างเคียงเคยแจ้งเลิก",
    "rationale": "เป็นประสบการณ์เฉพาะราย"
   },
   {
    "text": "เฉลยนักศึกษาฉบับเก่าเพียงแหล่งเดียว",
    "rationale": "อาจไม่รวมข้อแก้ไขหรือวิธีดำเนินการของหน่วยงาน"
   },
   {
    "text": "ข้อความประชาสัมพันธ์สินค้าจากผู้ผลิต",
    "rationale": "ไม่ใช่แหล่งกฎหมายการอนุญาต"
   },
   {
    "text": "พระราชบัญญัติยาฉบับที่มีผลใช้บังคับ กฎหมายลำดับรอง และแนวทางของหน่วยอนุญาตที่รับผิดชอบพื้นที่",
    "rationale": "ต้องตรวจสถานะการใช้บังคับและหน่วยที่มีอำนาจกับกรณีจริง"
   }
  ],
  "correct": 3,
  "clinicalNote": "จงตรวจมาตราและวันที่ใช้บังคับ ณ วันเกิดเหตุ ร่างนี้ไม่กำหนดเส้นตายตัวเลขจากข้อสอบเก่า",
  "issues": [],
  "independentApproval": false
 },
 "ple-18-02": {
  "id": "ple-18-02",
  "sourceId": "ple",
  "title": "ผู้แสดงตนเป็นเภสัชกรยังสอบขึ้นทะเบียนไม่ผ่าน",
  "pages": "376–378",
  "topic": "ตรวจสิทธิการปฏิบัติวิชาชีพ",
  "skill": "ตรวจสิทธิการปฏิบัติวิชาชีพ",
  "sourceUnit": "บท 18 ข้อ 13, 17–18 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "พระราชบัญญัติ",
    "url": "https://www.pharmacycouncil.org/download_file.php?file=3E9F7C16BD1CDEA78F8E2EEA72DFDFBE&h=7361&itemid=2520#page=8",
    "locator": "มาตรา 28 และข้อยกเว้นในมาตราเดียวกัน"
   },
   {
    "title": "สำนักงานคณะกรรมการอาหารและยา กองยา",
    "url": "https://drug.fda.moph.go.th/manual-establishment-lic/gpp-1",
    "locator": "คู่มือการตรวจประเมิน GPP สำหรับร้านขายยาแผนปัจจุบัน (ข.ย.1) · หน้าเผยแพร่คู่มือ GPP Guideline และ Manual; ใช้ประกอบการอ่าน พ.ร.บ.วิชาชีพเภสัชกรรม มาตรา 28"
   }
  ],
  "key": "ple-18-02",
  "prompt": "ร้านยาพบว่าบุคคลซึ่งยังไม่ได้รับใบอนุญาตแสดงตนเป็นเภสัชกรและจ่ายยาโดยลำพัง ร้านควรตรวจและดำเนินการอย่างไร",
  "options": [
   {
    "text": "ยอมรับคำยืนยันของผู้ขายยาโดยไม่ตรวจรายชื่อ",
    "rationale": "คำบอกไม่ยืนยันสถานะใบอนุญาต"
   },
   {
    "text": "ดูเพียงว่าบุคคลนั้นเคยเรียนเภสัชศาสตร์หรือไม่",
    "rationale": "การศึกษากับการมีสิทธิประกอบวิชาชีพเป็นคนละเงื่อนไข"
   },
   {
    "text": "หยุดการจ่ายยาโดยลำพัง ตรวจสถานะผู้ประกอบวิชาชีพและจัดผู้มีสิทธิดูแลก่อนดำเนินต่อ",
    "rationale": "มาตรา 28 ห้ามผู้ไม่มีสิทธิประกอบวิชาชีพหรือแสดงว่ามีสิทธิ กรณีเป็นการปฏิบัติโดยลำพัง"
   },
   {
    "text": "ให้ลงชื่อเภสัชกรคนก่อนแทน",
    "rationale": "เอกสารจะระบุผู้ปฏิบัติไม่ตรงกับผู้ดำเนินการจริง"
   }
  ],
  "correct": 2,
  "clinicalNote": "ไม่เหมารวมกิจกรรมที่กฎหมายยกเว้น เช่น การศึกษาภายใต้การควบคุมตามเงื่อนไข",
  "issues": [],
  "independentApproval": false
 },
 "ple-18-03": {
  "id": "ple-18-03",
  "sourceId": "ple",
  "title": "ตรวจสถานะทรามาดอลเมื่อพบเฉลยเก่า",
  "pages": "378–379",
  "topic": "การจัดประเภทตามกฎหมายปัจจุบัน",
  "skill": "การจัดประเภทตามกฎหมายปัจจุบัน",
  "sourceUnit": "บท 18 ข้อ 20–21 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "ราชกิจจานุเบกษา ประกาศกระทรวงสาธารณสุข เรื่อง ยาควบคุมพิเศษ ฉบับที่ 57",
    "url": "https://ratchakitcha.soc.go.th/documents/77153.pdf",
    "locator": "ข้อ 1 กำหนดวันใช้บังคับ และข้อ 2 เพิ่มลำดับ (99) เฉพาะยาเดี่ยวชนิดรับประทาน"
   },
   {
    "title": "สำนักงานคณะกรรมการอาหารและยา กองยา",
    "url": "https://drug.fda.moph.go.th/announcement-ministry/category/specially-controlled-drug/",
    "locator": "บัญชีรายชื่อยาควบคุมพิเศษ รายการ (99) ฉบับที่ 57 ยาเดี่ยวชนิดรับประทาน"
   },
   {
    "title": "ราชกิจจานุเบกษา – ช่องทางการจำหน่ายยาทรามาดอลตำรับยาเดี่ยวชนิดรับประทาน",
    "url": "https://ratchakitcha.soc.go.th/documents/87137.pdf",
    "locator": "ข้อ 2 (1)–(3) เงื่อนไขช่องทางสำหรับผู้รับใบสำคัญการขึ้นทะเบียนตำรับ"
   }
  ],
  "key": "ple-18-03",
  "prompt": "นักศึกษาต้องทำบันทึกประเภทของ tramadol ตำรับยาเดี่ยวชนิดรับประทานในไทย ณ 10 ธันวาคม 2569 ควรบันทึกว่าอะไร",
  "options": [
   {
    "text": "ยาควบคุมพิเศษ ตามประกาศกระทรวงสาธารณสุข ฉบับที่ 57 ลำดับ (99)",
    "rationale": "ประกาศระบุเฉพาะตำรับยาเดี่ยวชนิดรับประทาน และพ้นระยะรอใช้บังคับแล้ว"
   },
   {
    "text": "ยาตามคำตอบในข้อสอบเก่าที่อิงเพียงข้อจำกัดอายุและจำนวน",
    "rationale": "ละเลยประกาศใหม่ที่เปลี่ยนประเภทของตำรับนี้"
   },
   {
    "text": "ยาสามัญประจำบ้านสำหรับทุกความแรง",
    "rationale": "ไม่ตรงกับประกาศจำแนกยา"
   },
   {
    "text": "ยาไม่มีการจัดประเภทหากเป็นยาสามัญชื่อทางเคมี",
    "rationale": "ชื่อสามัญไม่ยกเว้นกฎหมาย"
   }
  ],
  "correct": 0,
  "clinicalNote": "ข้อสรุปจำกัดเฉพาะชนิดตำรับที่ระบุ ต้องตรวจข้อกำหนดช่องทางและการบันทึกเพิ่มเติมตามประกาศของ อย. ไม่ขยายสถานะนี้ไปยังสูตรผสมโดยอัตโนมัติ",
  "issues": [
   "เฉลยเก่าระบุประเภทและข้อจำกัดตามกฎในอดีต การใช้ตอบแทนประกาศปัจจุบันทำให้เกิดความคลาดเคลื่อน"
  ],
  "independentApproval": false
 },
 "ple-18-04": {
  "id": "ple-18-04",
  "sourceId": "ple",
  "title": "มีเลขทะเบียนยาแล้วใช้ข้อความโฆษณาใดก็ได้หรือไม่",
  "pages": "375–383",
  "topic": "การโฆษณาขายยาและการตรวจข้อความ",
  "skill": "การโฆษณาขายยาและการตรวจข้อความ",
  "sourceUnit": "บท 18 ข้อ 7, 23, 25, 37 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "สำนักงานคณะกรรมการอาหารและยา กองยา",
    "url": "https://drug.fda.moph.go.th/sale-faq/qa-04/",
    "locator": "ขั้นตอนขออนุญาตโฆษณาขายยา"
   },
   {
    "title": "สำนักงานคณะกรรมการอาหารและยา กองยา",
    "url": "https://drug.fda.moph.go.th/drug-act/drug-act-2510/",
    "locator": "ดาวน์โหลดฉบับประมวลจากสำนักงานคณะกรรมการกฤษฎีกา"
   }
  ],
  "key": "ple-18-04",
  "prompt": "ผู้จัดทำสื่ออ้างว่ามีเลขทะเบียนตำรับยาแล้ว จึงใช้ข้อความโฆษณาขายยาต่อประชาชนได้ทันที เภสัชกรควรตอบอย่างไร",
  "options": [
   {
    "text": "ตรวจข้อจำกัดการโฆษณาของผลิตภัณฑ์ สื่อและกลุ่มผู้รับ รวมถึงการขออนุญาตข้อความเมื่อเข้าเกณฑ์",
    "rationale": "การขึ้นทะเบียนตำรับกับการอนุญาตโฆษณาเป็นคนละการพิจารณา"
   },
   {
    "text": "ใช้ได้เสมอถ้าไม่ระบุราคา",
    "rationale": "การไม่พิมพ์ราคาไม่ได้ยกเว้นการกำกับโฆษณา"
   },
   {
    "text": "เปลี่ยนเป็นรูปภาพทั้งหมดเพื่อหลีกการตรวจ",
    "rationale": "รูปแบบสื่อไม่ทำให้ข้อความอ้างสรรพคุณถูกต้อง"
   },
   {
    "text": "อ้างประสบการณ์ใช้ยาแทนหลักฐานและการอนุญาต",
    "rationale": "ประสบการณ์ส่วนบุคคลไม่ทดแทนการพิจารณาของผู้อนุญาต"
   }
  ],
  "correct": 0,
  "clinicalNote": "ก่อนเผยแพร่ต้องตรวจข้อห้ามและสิทธิในการโฆษณาของตำรับและสื่อจริง",
  "issues": [],
  "independentApproval": false
 },
 "ple-18-05": {
  "id": "ple-18-05",
  "sourceId": "ple",
  "title": "ผู้มารับบริการถามหา isotretinoin ชนิดรับประทาน",
  "pages": "382",
  "topic": "ความปลอดภัยของยาในผู้ที่อาจตั้งครรภ์",
  "skill": "ความปลอดภัยของยาในผู้ที่อาจตั้งครรภ์",
  "sourceUnit": "บท 18 ข้อ 35 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Updated measures for pregnancy prevention during retinoid use",
    "url": "https://www.ema.europa.eu/en/documents/press-release/updated-measures-pregnancy-prevention-during-retinoid-use_en.pdf#page=2",
    "locator": "Oral retinoids — pregnancy and pregnancy prevention"
   }
  ],
  "key": "ple-18-05",
  "prompt": "ผู้มารับบริการอาจกำลังตั้งครรภ์และต้องการเริ่ม isotretinoin ชนิดรับประทานจากยาที่เหลือของคนรู้จัก สิ่งใดเหมาะสมที่สุด",
  "options": [
   {
    "text": "แนะนำครึ่งขนาดแทน",
    "rationale": "ขนาดที่ต่ำลงไม่ได้ยกเลิกความเสี่ยงต่อทารก"
   },
   {
    "text": "ให้เริ่มยาแล้วจึงตรวจครรภ์ภายหลัง",
    "rationale": "อาจเกิดความเสี่ยงต่อทารกก่อนทราบผล"
   },
   {
    "text": "แนะนำไม่ให้เริ่มยาเองและส่งประเมินกับผู้สั่งยาเรื่องการตั้งครรภ์และแผนรักษาที่ปลอดภัย",
    "rationale": "oral isotretinoin มีอันตรายต่อทารกและห้ามใช้ขณะตั้งครรภ์"
   },
   {
    "text": "ให้รับยาโดยดูความรุนแรงของสิวเพียงอย่างเดียว",
    "rationale": "ไม่ประเมินข้อห้ามหรือโอกาสตั้งครรภ์"
   }
  ],
  "correct": 2,
  "clinicalNote": "ประเมินหน้าที่ตามกฎหมายไทยแยกจากหลักความปลอดภัยทางคลินิก ร่างนี้ไม่กล่าวโทษหรือจัดประเภทกำกับของผลิตภัณฑ์ไทยจากฉลากต่างประเทศ",
  "issues": [],
  "independentApproval": false
 },
 "ple-18-06": {
  "id": "ple-18-06",
  "sourceId": "ple",
  "title": "พบผลิตภัณฑ์ที่ข้อมูลบนฉลากไม่ตรงกับระบบ อย.",
  "pages": "380–381",
  "topic": "ตรวจสอบแหล่งและสถานะทะเบียนยา",
  "skill": "ตรวจสอบแหล่งและสถานะทะเบียนยา",
  "sourceUnit": "บท 18 ข้อ 26, 30, 32 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "สำนักงานคณะกรรมการอาหารและยา",
    "url": "https://www.fda.moph.go.th/e-serivice/products-verify/",
    "locator": "ตรวจสอบการอนุญาต สถานที่/ผลิตภัณฑ์สุขภาพ"
   },
   {
    "title": "สำนักงานคณะกรรมการอาหารและยา กองยา",
    "url": "https://drug.fda.moph.go.th/drug-act/drug-act-2510/",
    "locator": "ดาวน์โหลดฉบับประมวลจากสำนักงานคณะกรรมการกฤษฎีกา"
   }
  ],
  "key": "ple-18-06",
  "prompt": "ระหว่างตรวจรับยา พบว่าเลขทะเบียนที่พิมพ์บนฉลากค้นได้แต่ชื่อยาหรือผู้รับอนุญาตไม่ตรงกับสินค้าจริง ข้อใดเป็นการจัดการที่ตรวจสอบย้อนกลับได้",
  "options": [
   {
    "text": "ถือว่าถูกต้องเพราะมีตัวเลขตรงรูปแบบ",
    "rationale": "รูปแบบตัวเลขไม่ยืนยันตัวผลิตภัณฑ์"
   },
   {
    "text": "พักการรับหรือจ่าย แยกล็อต เก็บข้อมูลฉลาก และทวนสอบกับ อย. หรือหน่วยงานที่เกี่ยวข้อง",
    "rationale": "ทวนได้ทั้งข้อมูลผู้อนุญาต ผลิตภัณฑ์และหลักฐานของล็อตที่พบ"
   },
   {
    "text": "ออกใบยืนยันเองจากชื่อการค้าบนกล่อง",
    "rationale": "ข้อมูลจากตัวสินค้าไม่ใช่การตรวจจากแหล่งอิสระ"
   },
   {
    "text": "เปลี่ยนฉลากให้ตรงกับฐานข้อมูลก่อนขาย",
    "rationale": "การแก้ฉลากเองไม่ได้แก้แหล่งที่มาหรือข้อสงสัยด้านกฎหมาย"
   }
  ],
  "correct": 1,
  "clinicalNote": "สถานะผลิตภัณฑ์ต้องอ้างรายการจริง ณ วันที่ค้น การตรวจพบความไม่ตรงกันยังไม่พอที่จะฟันธงโทษของบุคคลใด",
  "issues": [],
  "independentApproval": false
 },
 "ple-19-01": {
  "id": "ple-19-01",
  "sourceId": "ple",
  "title": "วิธีคัดผู้เข้าร่วมสำคัญกว่าเวลาตรวจเลือด",
  "pages": "389",
  "topic": "จำแนกรูปแบบการศึกษา",
  "skill": "จำแนกรูปแบบการศึกษา",
  "sourceUnit": "บท 19 ข้อ 1–3 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Designing and Conducting Analytic Studies in the Field | Field Epi Manual | CDC",
    "url": "https://www.cdc.gov/field-epi-manual/php/chapters/design-conduct-analyze-field-studies.html",
    "locator": "Study designs for testing hypotheses; case-control vs cohort"
   }
  ],
  "key": "ple-19-01",
  "prompt": "ผู้วิจัยตั้งต้นจากทะเบียน เลือกกลุ่มที่แพทย์วินิจฉัยโรคผิวหนังแล้วและกลุ่มเปรียบเทียบที่ไม่มีโรค ก่อนย้อนทบทวนการได้รับสารก่อนวันที่วินิจฉัย รูปแบบการศึกษาคือข้อใด",
  "options": [
   {
    "text": "การศึกษาแบบ case-control",
    "rationale": "ผู้เข้าร่วมถูกเลือกตามสถานะโรค แล้วจึงเปรียบเทียบประวัติสัมผัส"
   },
   {
    "text": "การทดลองสุ่ม",
    "rationale": "ไม่มีผู้วิจัยจัดสรรการได้รับสาร"
   },
   {
    "text": "การติดตามไปข้างหน้าแบบ cohort",
    "rationale": "ไม่ได้เริ่มจากกลุ่มที่จำแนกตามการได้รับสาร"
   },
   {
    "text": "การศึกษาเชิงนิเวศ",
    "rationale": "หน่วยข้อมูลเป็นบุคคล ไม่ใช่ข้อมูลรวมรายพื้นที่"
   }
  ],
  "correct": 0,
  "clinicalNote": "การวัดข้อมูลในวันเดียวไม่ได้ตัดสินรูปแบบวิจัยโดยลำพัง ต้องพิจารณาหลักการสุ่มตัวอย่างและจุดเริ่มต้นของการศึกษา",
  "issues": [
   "ต้นฉบับข้อ 1 ผสมการคัดตามโรคกับการวัดวิตามินในวันวินิจฉัยจึงกำกวม ร่างระบุลำดับการคัดเลือกและช่วงสัมผัสชัดเจน"
  ],
  "independentApproval": false
 },
 "ple-19-02": {
  "id": "ple-19-02",
  "sourceId": "ple",
  "title": "ตัดสินผลการทดลองจากขอบเขตความไม่ด้อยกว่า",
  "pages": "390",
  "topic": "แปลผลการทดลองแบบไม่ด้อยกว่า",
  "skill": "แปลผลการทดลองแบบไม่ด้อยกว่า",
  "sourceUnit": "บท 19 ข้อ 4–5 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Non-Inferiority Clinical Trials | FDA",
    "url": "https://www.fda.gov/regulatory-information/search-fda-guidance-documents/non-inferiority-clinical-trials",
    "locator": "Choosing and interpreting a non-inferiority margin"
   }
  ],
  "key": "ple-19-02",
  "prompt": "กำหนดขอบเขตไม่ด้อยกว่าล่วงหน้าไว้ที่ −5 จุดร้อยละ สำหรับผลต่างอัตราหาย ยาใหม่ลบยามาตรฐาน เมื่อค่ามากกว่าดีกว่า ผลต่างประมาณ −1 จุดร้อยละ และช่วงเชื่อมั่น 95% เท่ากับ −3 ถึง +2 ข้อสรุปใดสอดคล้องที่สุดเมื่อเงื่อนไขการทดลองถูกต้อง",
  "options": [
   {
    "text": "สรุปอะไรไม่ได้เพราะช่วงคร่อมศูนย์",
    "rationale": "เกณฑ์ความไม่ด้อยกว่าอยู่ที่ −5 ไม่ใช่ศูนย์"
   },
   {
    "text": "ยาใหม่เหนือกว่าแน่นอน",
    "rationale": "ขอบล่างยังต่ำกว่าศูนย์"
   },
   {
    "text": "ให้ผลเท่ากันทุกคน",
    "rationale": "ช่วงเชื่อมั่นของผลเฉลี่ยไม่ได้พิสูจน์ผลรายบุคคล"
   },
   {
    "text": "สนับสนุนความไม่ด้อยกว่าตามขอบเขตนี้ แต่ยังไม่แสดงว่าเหนือกว่า",
    "rationale": "ขอบล่างสูงกว่า −5 ส่วนช่วงยังคร่อมศูนย์"
   }
  ],
  "correct": 3,
  "clinicalNote": "ต้องกำหนดขอบเขตที่มีความหมายทางคลินิกและแผนวิเคราะห์ก่อนเห็นผล",
  "issues": [],
  "independentApproval": false
 },
 "ple-19-03": {
  "id": "ple-19-03",
  "sourceId": "ple",
  "title": "วัดความสัมพันธ์ในงานวิจัยไมเกรน",
  "pages": "391",
  "topic": "แปล odds ratio",
  "skill": "แปล odds ratio",
  "sourceUnit": "บท 19 ข้อ 8–10 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Designing and Conducting Analytic Studies in the Field | Field Epi Manual | CDC",
    "url": "https://www.cdc.gov/field-epi-manual/php/chapters/design-conduct-analyze-field-studies.html",
    "locator": "Study designs for testing hypotheses; case-control vs cohort"
   }
  ],
  "key": "ple-19-03",
  "prompt": "ทีมวิจัยเลือกวัยรุ่นที่เป็นไมเกรนและกลุ่มเปรียบเทียบที่ไม่เป็นไมเกรน แล้วทบทวนประวัติความเครียด พบ odds ratio 2.25 การอธิบายใดตรงที่สุด",
  "options": [
   {
    "text": "odds ของประวัติความเครียดในกลุ่มไมเกรนเป็น 2.25 เท่าของกลุ่มเปรียบเทียบ",
    "rationale": "เป็นการเปรียบเทียบ odds ของการสัมผัสตามการออกแบบ case-control"
   },
   {
    "text": "ผู้มีความเครียดเกิดไมเกรนเพิ่มขึ้นแน่นอน 125 รายต่อร้อยคน",
    "rationale": "ไม่ได้ประมาณความเสี่ยงสัมบูรณ์จากการเลือกคนตามสถานะโรค"
   },
   {
    "text": "ความเครียดทำให้เกิดไมเกรนแน่นอน",
    "rationale": "ความสัมพันธ์ไม่พิสูจน์เหตุผลโดยตัวเอง"
   },
   {
    "text": "ความชุกในประชากรเพิ่มเป็น 2.25 เท่า",
    "rationale": "สัดส่วนกรณีโรคกำหนดจากการคัดเลือก จึงไม่ใช่ความชุกประชากร"
   }
  ],
  "correct": 0,
  "clinicalNote": "การทดสอบและช่วงเชื่อมั่นต้องพิจารณาว่าข้อมูลจับคู่หรือไม่และปรับปัจจัยกวนตามแบบวิจัย",
  "issues": [],
  "independentApproval": false
 },
 "ple-19-04": {
  "id": "ple-19-04",
  "sourceId": "ple",
  "title": "เปรียบเทียบผลเมื่อผู้เข้าร่วมคนเดียวได้รับสองวิธี",
  "pages": "392",
  "topic": "เลือกการทดสอบสำหรับข้อมูลจับคู่",
  "skill": "เลือกการทดสอบสำหรับข้อมูลจับคู่",
  "sourceUnit": "บท 19 ข้อ 12–14 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "1. Exploratory Data Analysis",
    "url": "https://www.itl.nist.gov/div898/handbook/toolaids/pff/E-Handbook.pdf#page=2056",
    "locator": "Paired observations and paired-sample t test"
   }
  ],
  "key": "ple-19-04",
  "prompt": "ผู้วิจัยสุ่มใช้ครีม A และ B คนละแขนในอาสาสมัครแต่ละคน วัดพื้นที่รอยแดงเป็นตัวเลขต่อเนื่อง สมมติความแตกต่างภายในคนมีการกระจายใกล้ปกติ สถิติใดเหมาะกับการเปรียบเทียบค่าเฉลี่ย",
  "options": [
   {
    "text": "Paired t-test",
    "rationale": "ทดสอบค่าเฉลี่ยผลต่างภายในบุคคลโดยให้แต่ละคนเป็นหนึ่งคู่"
   },
   {
    "text": "Pearson correlation เพียงอย่างเดียว",
    "rationale": "ความสัมพันธ์ระหว่างสองค่าต่างจากการทดสอบผลต่างเฉลี่ย"
   },
   {
    "text": "Chi-square test",
    "rationale": "พื้นที่เป็นตัวเลขต่อเนื่อง ไม่ใช่ความถี่จำแนกกลุ่ม"
   },
   {
    "text": "Unpaired t-test",
    "rationale": "ละเลยการจับคู่ที่เกิดจากแขนทั้งสองของคนเดียวกัน"
   }
  ],
  "correct": 0,
  "clinicalNote": "เงื่อนไขของการแจกแจงใช้กับผลต่างของคู่ และแต่ละคู่ควรเป็นอิสระต่อกัน",
  "issues": [],
  "independentApproval": false
 },
 "ple-20-01": {
  "id": "ple-20-01",
  "sourceId": "ple",
  "title": "พบใบสั่ง gemfibrozil ในผู้ใช้ simvastatin",
  "pages": "400",
  "topic": "ป้องกันอันตรกิริยาระหว่างยา",
  "skill": "ป้องกันอันตรกิริยาระหว่างยา",
  "sourceUnit": "บท 20 ข้อ 1 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "SIMVASTATIN- simvastatin tablet, film coated",
    "url": "https://dailymed.nlm.nih.gov/dailymed/getFile.cfm?setid=462cc021-2c48-4665-b9a9-f293d153fb03&type=pdf#page=10",
    "locator": "Contraindications section 4; drug interactions section 7"
   }
  ],
  "key": "ple-20-01",
  "prompt": "ผู้ป่วยใช้ simvastatin อยู่ประจำและนำใบสั่ง gemfibrozil ใหม่มารับยา เภสัชกรควรทำอย่างไร",
  "options": [
   {
    "text": "จ่ายทั้งสองเมื่อผู้ป่วยไม่เคยปวดกล้ามเนื้อ",
    "rationale": "การไม่มีอาการในอดีตไม่ลบความเสี่ยงใหม่"
   },
   {
    "text": "ให้แยกเวลาสองชั่วโมงแล้วจ่ายตามเดิม",
    "rationale": "การแยกเวลาอย่างเดียวไม่ทำให้ข้อห้ามใช้ร่วมหมดไป"
   },
   {
    "text": "พักการจ่ายยาคู่ดังกล่าวและติดต่อผู้สั่งเพื่อพิจารณาแผนที่เหมาะสม",
    "rationale": "ฉลาก simvastatin ระบุการใช้กับ gemfibrozil เป็นข้อห้าม เนื่องจากเพิ่มความเสี่ยงกล้ามเนื้อผิดปกติและ rhabdomyolysis"
   },
   {
    "text": "แนะนำเพิ่มขนาด simvastatin เพื่อชดเชย",
    "rationale": "ไม่แก้อันตรกิริยาและเพิ่มความเสี่ยง"
   }
  ],
  "correct": 2,
  "clinicalNote": "ตรวจชื่อและขนาดยา โรคร่วม ยาร่วม และความจำเป็นของแต่ละรายการกับผู้สั่งก่อนเสนอทางเลือก",
  "issues": [],
  "independentApproval": false
 },
 "ple-20-02": {
  "id": "ple-20-02",
  "sourceId": "ple",
  "title": "คำนวณค่า CrCl เมื่อโจทย์กำหนดน้ำหนักที่ใช้แล้ว",
  "pages": "401",
  "topic": "คำนวณ creatinine clearance",
  "skill": "คำนวณ creatinine clearance",
  "sourceUnit": "บท 20 ข้อ 7 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Prescribing medicines in renal impairment: using the appropriate estimate of renal function to avoid the risk of adverse drug reactions - GOV.UK",
    "url": "https://www.gov.uk/drug-safety-update/prescribing-medicines-in-renal-impairment-using-the-appropriate-estimate-of-renal-function-to-avoid-the-risk-of-adverse-drug-reactions",
    "locator": "When to use Cockcroft–Gault; extremes of muscle mass and body size"
   }
  ],
  "key": "ple-20-02",
  "prompt": "แบบฝึกคำนวณกำหนดให้ใช้สูตร Cockcroft–Gault ในผู้หญิงอายุ 52 ปี น้ำหนักที่เลือกใช้ในสมการ 60 kg, SCr คงที่ 1.0 mg/dL ใช้ตัวคูณ 0.85 ผลลัพธ์ใกล้เคียงเท่าใด",
  "options": [
   {
    "text": "73.3 mL/min",
    "rationale": "ค่านี้ยังไม่ได้คูณ 0.85"
   },
   {
    "text": "62.3 mL/min/1.73 m²",
    "rationale": "หน่วยที่ปรับตามพื้นที่ผิวกายไม่ใช่ผลลัพธ์ของสมการนี้"
   },
   {
    "text": "62.3 mL/min",
    "rationale": "(140−52)×60÷(72×1.0)×0.85 = 62.33"
   },
   {
    "text": "44.0 mL/min",
    "rationale": "ไม่เป็นผลของสมการตามข้อมูลที่กำหนด"
   }
  ],
  "correct": 2,
  "clinicalNote": "นี่คือแบบฝึกเลข มิใช่ขนาดยาสำหรับผู้ป่วยจริง การเลือกน้ำหนักและวิธีประเมินไตต้องดูรูปร่าง ความคงที่ของไต และฉลากยาที่จะใช้",
  "issues": [
   "ข้อเดิมใช้ผู้ป่วยตัวเตี้ยน้ำหนักสูงและน้ำหนักจริงโดยไม่ตั้งข้อสมมติ ร่างระบุน้ำหนักที่จะใช้แล้ว"
  ],
  "independentApproval": false
 },
 "ple-20-03": {
  "id": "ple-20-03",
  "sourceId": "ple",
  "title": "คำนวณปริมาณยาที่เข้าสู่ระบบจากค่าชีวปริมาณออกฤทธิ์",
  "pages": "401",
  "topic": "ตีความชีวปริมาณออกฤทธิ์",
  "skill": "ตีความชีวปริมาณออกฤทธิ์",
  "sourceUnit": "บท 20 ข้อ 8 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Table: Formulas Defining Basic Pharmacokinetic Parameters-MSD Manual Professional Edition",
    "url": "https://www.msdmanuals.com/professional/multimedia/table/formulas-defining-basic-pharmacokinetic-parameters",
    "locator": "Bioavailability and elimination half-life"
   },
   {
    "title": "US FDA — Bioavailability Studies Submitted in NDAs or INDs",
    "url": "https://www.fda.gov/media/157685/download",
    "locator": "Assessing Bioavailability: rate and extent of absorption"
   }
  ],
  "key": "ple-20-03",
  "prompt": "ในการจำลองสมมติ ยาน้ำมีความแรง 20 mg/mL รับประทาน 8 mL และมี absolute bioavailability 0.75 ปริมาณตัวยาที่เข้าสู่ระบบโดยรวมภายใต้สมมตินี้คือเท่าใด",
  "options": [
   {
    "text": "160 mg",
    "rationale": "เป็นขนาดยาที่รับประทานก่อนคูณ F"
   },
   {
    "text": "120 mg",
    "rationale": "8 mL × 20 mg/mL × 0.75 = 120 mg"
   },
   {
    "text": "120 mg/L",
    "rationale": "โจทย์ถามปริมาณ ไม่ได้กำหนดความเข้มข้น ณ เวลาใด"
   },
   {
    "text": "20 mg",
    "rationale": "ค่านี้เป็นความแรงต่อหนึ่งมิลลิลิตร"
   }
  ],
  "correct": 1,
  "clinicalNote": "การทำนายความเข้มข้นในเลือด ณ เวลาหลังรับประทานต้องมีแบบจำลองและข้อมูลการดูดซึม/กำจัดเพิ่ม",
  "issues": [
   "เฉลยเก่าใช้ F × dose ÷ Vd เพื่อเรียกว่าระดับในเลือดโดยไม่ระบุเวลาและสมมติฐาน ร่างแยกปริมาณที่เข้าสู่ระบบออกจากความเข้มข้น"
  ],
  "independentApproval": false
 },
 "ple-20-04": {
  "id": "ple-20-04",
  "sourceId": "ple",
  "title": "ใช้ครึ่งชีวิตกับแบบจำลองการกำจัดอันดับหนึ่ง",
  "pages": "402",
  "topic": "คำนวณครึ่งชีวิต",
  "skill": "คำนวณครึ่งชีวิต",
  "sourceUnit": "บท 20 ข้อ 10 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Table: Formulas Defining Basic Pharmacokinetic Parameters-MSD Manual Professional Edition",
    "url": "https://www.msdmanuals.com/professional/multimedia/table/formulas-defining-basic-pharmacokinetic-parameters",
    "locator": "Bioavailability and elimination half-life"
   }
  ],
  "key": "ple-20-04",
  "prompt": "แบบจำลองเริ่มที่ 80 mg/L และมีครึ่งชีวิตคงที่ 4 ชั่วโมง หลังหยุดการให้ยาโดยไม่มีการให้ยาเพิ่ม 8 ชั่วโมง ระดับที่คาดหมายคือเท่าใด",
  "options": [
   {
    "text": "60 mg/L",
    "rationale": "ตัวเลขนี้เป็นปริมาณที่ลดลงจาก 80 mg/L หลังสองครึ่งชีวิต"
   },
   {
    "text": "10 mg/L",
    "rationale": "เป็นสามครึ่งชีวิต"
   },
   {
    "text": "20 mg/L",
    "rationale": "ผ่านสองครึ่งชีวิต จึงเหลือ 80 × (½)² = 20 mg/L"
   },
   {
    "text": "40 mg/L",
    "rationale": "ผ่านไปหนึ่งครึ่งชีวิตเท่านั้นจึงให้ค่านี้"
   }
  ],
  "correct": 2,
  "clinicalNote": "ขึ้นกับสมมติฐานการกำจัดอันดับหนึ่งและไม่มี input เพิ่ม",
  "issues": [],
  "independentApproval": false
 },
 "ple-20-05": {
  "id": "ple-20-05",
  "sourceId": "ple",
  "title": "ระดับ phenytoin สูงเกินคาดหลังปรับยา",
  "pages": "402–403",
  "topic": "ประเมินจลนศาสตร์ไม่เป็นเส้นตรง",
  "skill": "ประเมินจลนศาสตร์ไม่เป็นเส้นตรง",
  "sourceUnit": "บท 20 ข้อ 12, 17 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "US DailyMed — DILANTIN prescribing information",
    "url": "https://www.dailymed.nlm.nih.gov/dailymed/getFile.cfm?setid=ca119a89-2394-4d34-8078-cd1fa4e8e2f1&type=pdf#page=18",
    "locator": "Clinical Pharmacology — saturable hepatic metabolism"
   }
  ],
  "key": "ple-20-05",
  "prompt": "ผู้ป่วยได้รับ phenytoin และมีระดับยาเพิ่มมากกว่าสัดส่วนที่เพิ่มขนาดยา ข้อใดอธิบายเหตุผลที่ไม่ควรคาดการณ์ด้วยการคูณสัดส่วนตรงทุกครั้ง",
  "options": [
   {
    "text": "ระดับยาที่เพิ่มมากยืนยันว่าผู้ป่วยกินยาเพิ่มเอง",
    "rationale": "ต้องพิจารณาเภสัชจลนศาสตร์ ยาร่วม และเวลาตรวจด้วย"
   },
   {
    "text": "ยามีการดูดซึมเป็นศูนย์",
    "rationale": "ไม่สอดคล้องกับการตรวจพบระดับยาเพิ่มขึ้น"
   },
   {
    "text": "ความสามารถของเอนไซม์เมแทบอลิซึมอาจเข้าใกล้จุดอิ่มตัว",
    "rationale": "การเพิ่มขนาดเล็กน้อยจึงอาจทำให้ระดับยาเพิ่มขึ้นมากกว่าที่คาด"
   },
   {
    "text": "ทุกคนมีครึ่งชีวิตเท่ากันเสมอ",
    "rationale": "การอิ่มตัวของการเมแทบอลิซึมทำให้การคาดการณ์แบบเส้นตรงคลาดเคลื่อนได้"
   }
  ],
  "correct": 2,
  "clinicalNote": "ให้ประเมินอาการ ระยะที่เก็บระดับยา โปรตีนในเลือด และยาร่วมก่อนตัดสินการรักษา",
  "issues": [],
  "independentApproval": false
 },
 "ple-20-06": {
  "id": "ple-20-06",
  "sourceId": "ple",
  "title": "ติดตามผลทางคลินิกของยาต้านการแข็งตัว",
  "pages": "401",
  "topic": "เลือกตัวชี้วัดติดตาม warfarin",
  "skill": "เลือกตัวชี้วัดติดตาม warfarin",
  "sourceUnit": "บท 20 ข้อ 5 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Warfarin: medicine used to prevent and treat blood clots - NHS",
    "url": "https://www.nhs.uk/medicines/warfarin/",
    "locator": "Blood tests while taking warfarin"
   }
  ],
  "key": "ple-20-06",
  "prompt": "คลินิกติดตามผู้ที่ใช้ warfarin อย่างต่อเนื่อง การตรวจใดใช้ติดตามผลต้านการแข็งตัวเพื่อประกอบการปรับยา",
  "options": [
   {
    "text": "INR",
    "rationale": "สะท้อนผลต่อกระบวนการแข็งตัวและใช้ร่วมกับข้อบ่งใช้และสภาพผู้ป่วย"
   },
   {
    "text": "ความเข้มข้น warfarin ในพลาสมาเป็นวิธีมาตรฐานทุกราย",
    "rationale": "ไม่ใช่ตัวชี้วัดปกติของการปรับ warfarin"
   },
   {
    "text": "จำนวนเม็ดเลือดแดงอย่างเดียว",
    "rationale": "ไม่ใช่ดัชนีการต้านการแข็งตัวของ warfarin"
   },
   {
    "text": "HbA1c",
    "rationale": "ใช้ประเมินระดับน้ำตาลระยะยาว"
   }
  ],
  "correct": 0,
  "clinicalNote": "ช่วงเป้าหมาย INR และจังหวะติดตามขึ้นกับข้อบ่งใช้ ผู้ป่วย และแนวทางของคลินิก",
  "issues": [],
  "independentApproval": false
 },
 "skills-skill-di-01": {
  "id": "skills-skill-di-01",
  "sourceId": "skills",
  "title": "ออกแบบคำค้นเรื่องยาแก้แพ้ในเด็กที่เป็นหวัด",
  "pages": "24–25",
  "topic": "สารสนเทศทางยา",
  "skill": "สร้างคำค้นจากประชากร ภาวะ และชื่อยา",
  "sourceUnit": "ตัวอย่างการสืบค้นข้อมูลหมวด 1.3 หน้าเล่ม 12–13",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "สภาเภสัชกรรม คู่มือทักษะสมรรถนะร่วม พ.ศ. 2562",
    "url": "https://www.pharmacycouncil.org/download_file.php?file=F0B1D5879866F2C2EBA77F39993D1184&h=3051&itemid=1433",
    "locator": "PDF 24–25"
   },
   {
    "title": "US National Library of Medicine — PubMed User Guide",
    "url": "https://pubmed.ncbi.nlm.nih.gov/help/",
    "locator": "Combining search terms with Boolean operators (AND, OR, NOT)"
   }
  ],
  "key": "skills-skill-di-01",
  "prompt": "ห้องยาต้องการค้นงานวิจัยเรื่อง chlorpheniramine สำหรับอาการหวัดในเด็ก คำค้น PubMed ข้อใดรวมสามแนวคิดได้ตรงประเด็นที่สุดในขั้นแรก",
  "options": [
   {
    "text": "chlorpheniramine AND influenza AND adult",
    "rationale": "เปลี่ยนทั้งโรคและกลุ่มประชากรจากคำถามเดิม"
   },
   {
    "text": "chlorpheniramine AND \"common cold\" NOT child",
    "rationale": "คำตัดออกอาจตัดงานเกี่ยวกับเด็กซึ่งเป็นประชากรเป้าหมาย"
   },
   {
    "text": "chlorpheniramine OR \"common cold\" OR child",
    "rationale": "ผลอาจตรงเพียงแนวคิดเดียว เช่น บทความเกี่ยวกับเด็กที่ไม่ได้กล่าวถึงหวัดหรือยา"
   },
   {
    "text": "chlorpheniramine AND allergic rhinitis AND child",
    "rationale": "ภาวะจมูกอักเสบจากภูมิแพ้เป็นคนละข้อบ่งใช้กับอาการหวัด"
   },
   {
    "text": "chlorpheniramine AND (\"common cold\" OR \"common colds\") AND (child OR children)",
    "rationale": "กำหนดให้ผลมีทั้งยา โรค และประชากร ขณะที่ OR รองรับคำเรียกทางเลือกภายในแต่ละกลุ่ม"
   }
  ],
  "correct": 4,
  "clinicalNote": "นี่เป็นการฝึกสืบค้น ตัวผู้เรียนยังต้องอ่านอายุผู้เข้าร่วม วิธีวัดผล และความปลอดภัยของงานวิจัยก่อนนำมาใช้ ไม่ใช้ผลการค้นเป็นคำแนะนำให้เด็กกินยา",
  "issues": [
   "เป็นตัวอย่างตั้งคำถามสารสนเทศในคู่มือ ไม่มีข้อมูลผู้ป่วยรายบุคคล"
  ],
  "independentApproval": false
 },
 "skills-skill-disp-01": {
  "id": "skills-skill-disp-01",
  "sourceId": "skills",
  "title": "ให้ผู้รับยาอธิบายเวลากิน cloxacillin",
  "pages": "98–99",
  "topic": "การจ่ายยาต้านแบคทีเรีย",
  "skill": "ให้คำปรึกษาขณะส่งมอบยา",
  "sourceUnit": "ตัวอย่างการให้คำแนะนำเมื่อจ่าย cloxacillin หมวด 5.1.2 หน้าเล่ม 86–87",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "สภาเภสัชกรรม คู่มือทักษะสมรรถนะร่วม พ.ศ. 2562",
    "url": "https://www.pharmacycouncil.org/download_file.php?file=F0B1D5879866F2C2EBA77F39993D1184&h=3051&itemid=1433",
    "locator": "PDF 98–99"
   },
   {
    "title": "สำนักงานคณะกรรมการอาหารและยา — เอกสารกำกับยาสำหรับประชาชน คลอกซาซิลลิน",
    "url": "https://ndi.fda.moph.go.th/uploads/drug_doc/f1f833884e6f9a76eb91c0365062f342.pdf",
    "locator": "ข้อ 3.1 และ 3.2 ขนาดและวิธีใช้ / หากลืมกินยา"
   },
   {
    "title": "กรมวิทยาศาสตร์การแพทย์ — Thai Pharmacopoeia: Cloxacillin Sodium Capsules",
    "url": "https://bdn-tp.dmsc.moph.go.th/ebook/qQIcBUtlpR9gC3q0GT5gMJq0qT5co3uw",
    "locator": "Cloxacillin Sodium Capsules, Dose: taken on an empty stomach"
   }
  ],
  "key": "skills-skill-disp-01",
  "prompt": "ผู้ใหญ่ได้รับ cloxacillin ชนิดแคปซูลจากคลินิก เภสัชกรตรวจใบสั่งและจัดตารางยาร่วมกับผู้รับยาแล้ว เมื่อให้ผู้รับยาเล่าว่าจะกินยาอย่างไร ข้อใดแสดงว่าเข้าใจเรื่องอาหารและการลืมยา",
  "options": [
   {
    "text": "ถ้าพลาดมื้อยาให้เลิกใช้ตลอดการรักษาโดยไม่ต้องติดต่อคลินิก",
    "rationale": "การพลาดหนึ่งมื้อมีวิธีจัดการเฉพาะและไม่ใช่เหตุให้ยุติการรักษาเอง"
   },
   {
    "text": "กินทุกครั้งพร้อมมื้อหนัก หากลืมให้เพิ่มจำนวนของมื้อถัดไป",
    "rationale": "อาหารไม่ตรงกับคำแนะนำให้ใช้ขณะท้องว่าง การเพิ่มเป็นสองเท่าเพื่อชดเชยไม่ถูกต้อง"
   },
   {
    "text": "เก็บทุกเม็ดของวันมากินพร้อมกันก่อนนอนเพื่อให้ท้องว่าง",
    "rationale": "การกินพร้อมกันทำให้ช่วงห่างและปริมาณต่อครั้งต่างจากตารางที่สั่ง"
   },
   {
    "text": "กินเวลาที่กำหนดตอนท้องว่าง ก่อนอาหารหนึ่งชั่วโมงหรือหลังอาหารสองชั่วโมง หากใกล้มื้อยาถัดไปให้ข้ามมื้อที่ลืม",
    "rationale": "ตรงกับวิธีใช้และการจัดการเมื่อลืมยาตามเอกสารสำหรับประชาชนของ อย. และให้รักษาตารางตามใบสั่ง"
   },
   {
    "text": "กินตอนท้องว่างเฉพาะวันที่มีอาการ หลังแผลดีขึ้นให้เก็บยาไว้ใช้ครั้งหน้า",
    "rationale": "เปลี่ยนการใช้ยาตามใบสั่งเป็นการใช้ตามอาการโดยไม่ทวนสอบกับผู้สั่ง"
   }
  ],
  "correct": 3,
  "clinicalNote": "ทวนเวลาใช้ยาตามใบสั่งของรายนั้น หากลืมและยังไม่ใกล้มื้อถัดไป เอกสาร อย. แนะนำให้ใช้เมื่อนึกได้ ไม่กินสองเท่า คำถามนี้วัดการใช้ยาที่ผู้สั่งประเมินแล้ว ไม่ใช้ตัดสินข้อบ่งใช้หรือระยะรักษาของแผลทุกชนิด",
  "issues": [
   "เป็นตัวอย่างการจ่ายยาที่มีใบสั่งและข้อบ่งใช้ในตำรา ไม่ใช่รายงานผู้ป่วยจริง",
   "ต้นฉบับยกช่วงก่อนอาหารครึ่งถึงหนึ่งชั่วโมง ร่างยึดข้อความในเอกสารสำหรับประชาชนของ อย. ที่ระบุหนึ่งชั่วโมง"
  ],
  "independentApproval": false
 },
 "skills-skill-adr-01": {
  "id": "skills-skill-adr-01",
  "sourceId": "skills",
  "title": "บันทึกผื่นหลังเริ่ม amoxicillin โดยแยกข้อสงสัยจากผลยืนยัน",
  "pages": "126–127",
  "topic": "อาการไม่พึงประสงค์จากยา",
  "skill": "เก็บประวัติและสื่อสารเรื่องสงสัยแพ้ยา",
  "sourceUnit": "กรณีศึกษาอาการไม่พึงประสงค์จาก amoxicillin หน้าเล่ม 114–115",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "สภาเภสัชกรรม คู่มือทักษะสมรรถนะร่วม พ.ศ. 2562",
    "url": "https://www.pharmacycouncil.org/download_file.php?file=F0B1D5879866F2C2EBA77F39993D1184&h=3051&itemid=1433",
    "locator": "PDF 126–127"
   },
   {
    "title": "NICE CG183 — Drug allergy: diagnosis and management",
    "url": "https://www.nice.org.uk/guidance/cg183/chapter/recommendations",
    "locator": "1.1.1–1.1.3, 1.2.2–1.2.3, 1.3.1 และ 1.4.1"
   },
   {
    "title": "US Centers for Disease Control and Prevention — Clinical Features of Penicillin Allergy",
    "url": "https://www.cdc.gov/antibiotic-use/hcp/clinical-signs/",
    "locator": "Clinical assessment, risk stratification and direct oral challenge"
   }
  ],
  "key": "skills-skill-adr-01",
  "prompt": "ผู้ใหญ่มีผื่นแดงนูนกระจายหลังเริ่ม amoxicillin และ paracetamol เพื่อรักษาอาการเจ็บคอ ทีมรักษาประเมินผู้ป่วยแล้วและหยุดยาที่สงสัย ขณะจัดทำบันทึกยังไม่มีผลทดสอบยืนยัน รายการใดส่งต่อข้อมูลให้ทีมดูแลครั้งถัดไปได้เหมาะสมที่สุด",
  "options": [
   {
    "text": "ให้ผู้ป่วยลองกินยาที่เหลือเองที่บ้านแล้วจึงค่อยบันทึกผล",
    "rationale": "การพิจารณาทดสอบยาต้องอาศัยการคัดกรองความเสี่ยงและการกำกับโดยบุคลากรที่เหมาะสม"
   },
   {
    "text": "บันทึกชื่อยาที่สงสัย ยาที่ใช้ร่วม ลักษณะและความรุนแรงของผื่น ลำดับเวลาและผลหลังหยุดยา พร้อมระบุว่ายังสงสัยและแจ้งสิ่งที่ควรหลีกเลี่ยงระหว่างรอประเมิน",
    "rationale": "บันทึกแบบมีโครงสร้างช่วยประเมินสาเหตุ เลือกยาอย่างปลอดภัย และป้องกันการติดป้ายว่าแพ้ที่ยังไม่มีหลักฐานยืนยัน"
   },
   {
    "text": "ระบุว่าแพ้ยาปฏิชีวนะทุกชนิดถาวร โดยไม่ต้องบอกลักษณะผื่น",
    "rationale": "ให้ข้อสรุปกว้างกว่าประวัติและทำให้ขาดข้อมูลจำเป็นในการประเมินความเสี่ยง"
   },
   {
    "text": "เก็บเพียงคำว่าแพ้ยาในสมุดส่วนตัวของผู้ป่วย",
    "rationale": "ขาดชื่อยา ลักษณะอาการ เวลา และการเข้าถึงข้อมูลของทีมรักษา"
   },
   {
    "text": "ลบประวัติทันทีเพราะผู้ป่วยไม่มีอาการในวันที่บันทึก",
    "rationale": "อาการที่หายไม่ได้ลบความสำคัญของเหตุการณ์ที่เคยเกิดขึ้น"
   }
  ],
  "correct": 1,
  "clinicalNote": "ร่างนี้วัดการบันทึกประวัติหลังผู้ป่วยได้รับการประเมินแล้ว ผื่นและการดีขึ้นหลังหยุดยาเป็นข้อมูลประกอบ ต้องพิจารณายาที่ใช้ร่วมและตัวโรค การประเมินความสัมพันธ์กับยาไม่เท่ากับการยืนยันการแพ้ทางภูมิคุ้มกัน",
  "issues": [
   "ต้นฉบับระบุผล WHO ว่า probable และยกการเปลี่ยนยาของผู้ป่วยรายนั้น ร่างนี้ไม่ใช้ผลดังกล่าวเป็นการยืนยันภูมิแพ้หรือใช้กำหนดยาปฏิชีวนะทดแทน"
  ],
  "independentApproval": false
 }
};

return {caseDrafts};
})();
const module4 = (()=>{
const { caseDrafts } = module5;
const authorRoles = new Set(['teacher','academic','super']);
const clip = (v,n) => typeof v === 'string' ? v.trim().slice(0,n) : '';
const safeLink = (v) => {
  try {
    const u = new URL(v);
    return u.protocol==='https:' && !u.username && !u.password ? u.href : '';
  } catch {return '';}
};
function metadata(row, key) {
  return {
    id:key, title:clip(row.title,200), sourceId:clip(row.sourceId,120),
    sourceUnit:clip(row.sourceUnit,300), pages:row.pages??'',
    topic:clip(row.topic,160), skill:clip(row.skill,100),
    verification:row.verification==='supported'?'supported':'needs-review',
    status:'draft'
  };
}
function detail(row,key) {
  const meta=metadata(row,key);
  const options=(Array.isArray(row.options)?row.options:[]).slice(0,10).map(o=>({
    text:clip(o?.text,1200),rationale:clip(o?.rationale,2200)
  }));
  const correct=Number.isInteger(row.correct)&&row.correct>=0&&row.correct<options.length?row.correct:null;
  const refs=(Array.isArray(row.refs)?row.refs:[]).slice(0,14).map(r=>({
    title:clip(r?.title,220),url:safeLink(r?.url),locator:clip(r?.locator,380)
  }));
  return {...meta,prompt:clip(row.prompt,4000),options,correct,
    clinicalNote:clip(row.clinicalNote,4000),
    issues:(Array.isArray(row.issues)?row.issues:[]).map(i=>clip(i,1100)).filter(Boolean).slice(0,15),refs};
}
const sourceLabels = {
  lab:'กรณีศึกษาปฏิบัติการโอสถกรรมศาสตร์ 2', cases:'เอกสารเคสฉบับสแกน',
  ple:'แบบทดสอบความรู้วิชาชีพ PLE-CC1', skills:'คู่มือทักษะสมรรถนะร่วม พ.ศ. 2562'
};
function designBrief(key) {
  if(!Object.hasOwn(caseDrafts,key))return null;
  const row=caseDrafts[key],m=metadata(row,key);
  const link=(row.refs||[]).find(r=>safeLink(r?.url));
  return {id:key,title:m.title,topic:m.topic,skill:m.skill,sourceId:m.sourceId,
    sourceTitle:sourceLabels[m.sourceId]||m.sourceId,sourceUnit:m.sourceUnit,pages:m.pages,
    reference:link?{title:clip(link.title,220),url:safeLink(link.url),locator:clip(link.locator,300)}:null};
}
function repeatsDesignExample(key,format,content) {
  const example=caseDrafts[key];
  if(!example)return false;
  const normalized=v=>typeof v==='string'?v.normalize('NFKC').toLocaleLowerCase('th-TH').replace(/\s+/g,''):'';
  const nodes=format==='branch'?Object.values(content.nodes||{}):[content];
  const original=normalized(example.prompt);
  const options=list=>(list||[]).map(o=>normalized(o?.text)).filter(Boolean).sort().join('\n');
  const originals=options(example.options);
  return nodes.some(node=>(original&&normalized(node.prompt)===original)||
    (originals&&Array.isArray(node.options)&&options(node.options)===originals));
}
async function importedId(ownerId,key) {
  const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('mcs-case-import-v1\0'+ownerId+'\0'+key)));
  bytes[6]=(bytes[6]&15)|80;bytes[8]=(bytes[8]&63)|128;
  const hex=Array.from(bytes.slice(0,16),n=>n.toString(16).padStart(2,'0')).join('');
  return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
}
function previewPayload(caseRow) {
  const options=caseRow.options.map((o,i)=>({id:'o'+(i+1),text:o.text,rationale:o.rationale,critical:[]}));
  const validKey=caseRow.verification==='supported' && Number.isInteger(caseRow.correct);
  const approvedSource=caseRow.refs.find(r=>r.url);
  const section=(approvedSource?.locator||'').slice(0,300);
  return {format:'mcq',title:caseRow.title||'ร่างหัวข้อฝึก',disease:caseRow.topic.slice(0,100),
    skill:caseRow.skill||'การตัดสินใจทางคลินิก',sourceUrl:approvedSource?.url||'',section,
    content:{prompt:caseRow.prompt,options,correct:validKey?options[caseRow.correct].id:null,
      maxPoints:10,timeSeconds:90,difficulty:2,safetyAssessed:false,
      reference:approvedSource?[approvedSource.title,approvedSource.url,section].filter(Boolean).join(' · '):'',
      caseSource:{id:caseRow.id,distribution:'public-practice',sourceId:caseRow.sourceId,pages:caseRow.pages,sourceUnit:caseRow.sourceUnit,
        verification:caseRow.verification,clinicalNote:caseRow.clinicalNote,issues:caseRow.issues,refs:caseRow.refs}
    }};
}
async function caseSourceApi(ctx) {
  const {request,url,user,env,json,fail}=ctx;
  const prefix='/api/staff/source-cases';
  if(url.pathname!==prefix && !url.pathname.startsWith(prefix+'/'))return null;
  if(!user)fail(401,'กรุณาเข้าสู่ระบบ');
  if(!authorRoles.has(user.role))fail(403,'ส่วนนี้สำหรับอาจารย์และผู้ดูแลวิชาการที่มีสิทธิ์เขียนข้อสอบ');
  const bits=url.pathname.slice(prefix.length).split('/').filter(Boolean);
  if(!bits.length && request.method==='GET'){
    return json({cases:Object.entries(caseDrafts).map(([key,row])=>metadata(row,key))});
  }
  if(!bits.length||bits.length>2)fail(404,'ไม่พบหัวข้อนี้');
  let key;
  try {key=decodeURIComponent(bits[0]);}catch{fail(404,'ไม่พบหัวข้อนี้');}
  if(!Object.hasOwn(caseDrafts,key))fail(404,'ไม่พบหัวข้อนี้');
  if(bits.length===2 && bits[1]==='brief' && request.method==='GET')return json({brief:designBrief(key)});
  const value=detail(caseDrafts[key],key);
  if(bits.length===1 && request.method==='GET')return json({case:value});
  if(bits.length!==2 || bits[1]!=='import')fail(404,'ไม่พบรายการ');
  if(request.method!=='POST')fail(405,'ใช้การนำเข้าผ่านหน้าตรวจทานเท่านั้น');
  const q=previewPayload(value),id=await importedId(user.id,key),now=Date.now();
  const st=env.DB.prepare(
    "INSERT INTO questions(id,family,owner_id,state,format,title,disease,skill,content_json,synthetic,rights,version,source_url,section,created,updated) " +
    "VALUES(?,?,?,'draft','mcq',?,?,?,?,0,0,1,?,?,?,?) ON CONFLICT(id) DO NOTHING"
  ).bind(id,id,user.id,q.title,q.disease,q.skill,JSON.stringify(q.content),q.sourceUrl,q.section,now,now);
  const audit=env.DB.prepare(
    "INSERT INTO staff_events_audit(id,actor_id,action,target_id,reason,created) SELECT ?,?,'question.import',?,?,? WHERE changes()=1"
  ).bind(crypto.randomUUID(),user.id,id,key,now);
  const [saved]=await env.DB.batch([st,audit]);
  return json({id,created:saved.meta.changes===1},saved.meta.changes===1?201:200);
}

return {designBrief,repeatsDesignExample,caseSourceApi};
})();
const module3 = (()=>{
const { validateItem, settleEvent } = module2;
const { designBrief, repeatsDesignExample } = module4;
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
async function staff(ctx) {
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

return {staff};
})();
const module0 = (()=>{
const { auth, identify } = module1;
const { learning } = module2;
const { staff } = module3;
const { caseSourceApi } = module4;
function json(value,status=200) {
  return new Response(JSON.stringify(value),{status,headers:{
    "Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",
    "X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"
  }});
}
function fail(status,message) { const err=new Error(message); err.status=status; throw err; }
async function parse(request) {
  if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type")||""))fail(415,"กรุณาส่งข้อมูลแบบ JSON");
  const limit=160000;
  if(Number(request.headers.get("content-length"))>limit)fail(413,"ข้อมูลมีขนาดใหญ่เกินกำหนด");
  const reader=request.body?.getReader(), chunks=[]; let n=0;
  if(!reader) return {};
  while(true){
    const {done,value}=await reader.read();if(done)break;
    n+=value.length;if(n>limit){await reader.cancel();fail(413,"ข้อมูลมีขนาดใหญ่เกินกำหนด");}chunks.push(value);
  }
  const bytes=new Uint8Array(n);let offset=0;
  for(const c of chunks){bytes.set(c,offset);offset+=c.length;}
  let body;try{body=JSON.parse(new TextDecoder().decode(bytes)||"{}");}catch{fail(400,"อ่านข้อมูลที่ส่งมาไม่ได้");}
  if(body===null || typeof body!=="object" || Array.isArray(body))fail(400,"รูปแบบข้อมูลไม่ถูกต้อง");
  return body;
}
const primary = {
  async fetch(request,env) {
    const url=new URL(request.url),method=request.method;
    try{
      if(!url.pathname.startsWith("/api/"))return json({error:"ไม่พบหน้า"},404);
      if(!["GET","POST"].includes(method))return json({error:"วิธีการเรียกไม่ถูกต้อง"},405);
      if(url.pathname==="/api/health" && method==="GET"){
        await env.DB.prepare("SELECT id FROM users LIMIT 1").first();
        return json({status:"ok",mode:"demonstration"});
      }
      if(method==="POST"){
        const origin=request.headers.get("Origin");
        if(origin && origin!==url.origin)fail(403,"คำขอมาจากเว็บไซต์อื่น");
        if(request.headers.get("Sec-Fetch-Site")==="cross-site")fail(403,"คำขอมาจากเว็บไซต์อื่น");
      }
      const ctx={request,url,env,body:method==="POST"?await parse(request):{},user:await identify(request,env),json,fail};
      return await auth(ctx) || await caseSourceApi(ctx) || await staff(ctx) || await learning(ctx) || json({error:"ไม่พบรายการ",message:"ไม่พบรายการ"},404);
    }catch(error){
      const status=Number.isInteger(error.status)&&error.status>=400&&error.status<=599?error.status:500;
      const message=status>=500 ? "ระบบยังไม่พร้อม กรุณาลองอีกครั้ง" : error.message;
      return json({error:message,message},status);
    }
  }
};

return {default:primary};
})();
const api=module0.default;
const assets={"/app.js":["text/javascript; charset=utf-8","'use strict';\r\nconst root=document.querySelector('#shell');\r\nconst state={user:null,data:null,meReady:false,renderId:0,arena:'all',scope:'official',session:null};\r\nconst titles={home:'หน้าหลัก',training:'ห้องฝึกทักษะ',competition:'สนามแข่งขัน',progress:'ความก้าวหน้า',guidelines:'คลังแนวทาง',classes:'ห้องเรียน',review:'คลังทบทวน',profile:'บัญชีของฉัน',login:'เข้าสู่ระบบ',register:'สร้างบัญชีผู้เรียน',admin:'ผู้ดูแลระบบ',teacher:'พื้นที่อาจารย์',staff:'พื้นที่จัดการ',attempt:'ทำแบบฝึก',event:'รายละเอียดการแข่งขัน',ranking:'ตารางอันดับ',voice:'ทดลองตอบด้วยเสียง',onboarding:'เลือกวิชาชีพ',more:'เมนูเพิ่มเติม','case-library':'คลังหัวข้อกรณีศึกษา',privacy:'ความเป็นส่วนตัว',recover:'กู้บัญชี',security:'บันทึกรหัสกู้บัญชี',settings:'ตั้งค่าบัญชี'};\r\nconst paths={home:'<path d=\"m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z\"/>',grid:'<rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1.5\"/>',book:'<path d=\"M3 4c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2zM12 6v14\"/>',trophy:'<path d=\"M7 3h10v5c0 4-2 7-5 7s-5-3-5-7zM7 5H3v2a5 5 0 0 0 5 5M17 5h4v2a5 5 0 0 1-5 5M12 15v5m-4 1h8\"/>',chart:'<path d=\"M4 3v17h17M8 15v-4m5 4V7m5 8v-6\"/>',stack:'<path d=\"m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5\"/>',class:'<path d=\"m2 8 10-5 10 5-10 5zM6 10v6c3 3 9 3 12 0v-6m3-1v7\"/>',bookmark:'<path d=\"M6 3h12v18l-6-4-6 4z\"/>',user:'<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21v-2c0-3 3-5 8-5s8 2 8 5v2\"/>',shield:'<path d=\"m12 3 8 3v5c0 5-4 8-8 10-4-2-8-5-8-10V6z\"/><path d=\"m8.5 11.5 2.5 2.5 4.5-5\"/>',steth:'<path d=\"M5 3v3m8-3v3M3 5h2m8 0h2v3a6 6 0 0 1-12 0V5m6 9v2a5 5 0 0 0 10 0v-2\"/><circle cx=\"19\" cy=\"11\" r=\"3\"/>',calendar:'<rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"3\"/><path d=\"M7 3v5m10-5v5M3 11h18\"/>',flame:'<path d=\"M12 2c2 5 1 7-1 9 3-1 4-3 5-5 2 3 4 6 4 9a8 8 0 0 1-16 0c0-4 3-7 5-9 0 2 0 4 1 5 2-3 2-6 2-9z\"/>',bolt:'<path d=\"m14 2-10 12h7l-1 8 10-12h-7z\"/>',award:'<circle cx=\"12\" cy=\"8\" r=\"5\"/><path d=\"m8.5 12-2 9L12 18l5.5 3-2-9\"/>',check:'<path d=\"m4 12 5 5L20 6\"/>',clip:'<rect x=\"5\" y=\"5\" width=\"14\" height=\"16\" rx=\"2\"/><rect x=\"9\" y=\"3\" width=\"6\" height=\"4\" rx=\"1\"/><path d=\"m8 14 3 3 5-6\"/>',chev:'<path d=\"m9 5 7 7-7 7\"/>',go:'<path d=\"M6 18 18 6M7 6h11v11\"/>',play:'<path d=\"m8 4 12 8-12 8z\"/>',clock:'<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>',info:'<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v6m0-10v.1\"/>',filter:'<path d=\"M3 6h9m4 0h5M3 12h3m4 0h11M3 18h10m4 0h4\"/><circle cx=\"14\" cy=\"6\" r=\"2\"/><circle cx=\"8\" cy=\"12\" r=\"2\"/><circle cx=\"15\" cy=\"18\" r=\"2\"/>',mic:'<rect x=\"9\" y=\"2\" width=\"6\" height=\"12\" rx=\"3\"/><path d=\"M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-3 0h6\"/>',more:'<circle cx=\"5\" cy=\"12\" r=\"1.4\"/><circle cx=\"12\" cy=\"12\" r=\"1.4\"/><circle cx=\"19\" cy=\"12\" r=\"1.4\"/>',search:'<circle cx=\"10\" cy=\"10\" r=\"6\"/><path d=\"m15 15 6 6\"/>',lock:'<rect x=\"4\" y=\"10\" width=\"16\" height=\"11\" rx=\"2\"/><path d=\"M7 10V7a5 5 0 0 1 10 0v3m-5 4v3\"/>',exit:'<path d=\"M10 3H4v18h6m3-5 4-4-4-4m-5 4h12\"/>',bell:'<path d=\"M18 8a6 6 0 0 0-12 0c0 7-3 8-3 9h18c0-1-3-2-3-9m-12 9h12m-8 3a2 2 0 0 0 4 0\"/>',heart:'<path d=\"M3 12h4l2-5 4 10 2-5h6\"/>'};\r\nfunction icon(k){return `<svg class=\"ico\" aria-hidden=\"true\" viewBox=\"0 0 24 24\">${paths[k]||paths.grid}</svg>`}\r\nconst esc=(v)=>String(v??'').replace(/[&<>\"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[x]));\r\nconst date=(n,time=false)=>{if(!n)return '—';let d=new Date(n);return isNaN(d.getTime())?'—':new Intl.DateTimeFormat('th-TH',{day:'numeric',month:'short',...(time?{hour:'2-digit',minute:'2-digit'}:{}),timeZone:'Asia/Bangkok'}).format(d)};\r\nconst num=(n)=>Number(n||0).toLocaleString('th-TH');\r\nconst score=(b)=>b==null?'—':`${(Number(b)/100).toLocaleString('th-TH',{maximumFractionDigits:2})}%`;\r\nconst dataBlank=()=>({catalog:[],events:[],active:[],progress:{xp:0,level:1,streak:0,completed:0,due:0,achievements:[]},history:[],mastery:[],mistakes:[]});\r\nconst logged=()=>!!state.user&&state.user.role!=='guest';\r\nfunction routeNow(){try{return decodeURIComponent(location.hash.slice(1))||'home'}catch{return 'home'}}\r\nfunction navigate(to){if(routeNow()===to)render();else location.hash=to}\r\nfunction toast(msg){const n=document.createElement('div');n.className='toast';n.role='status';n.textContent=msg;document.querySelector('#notices').append(n);setTimeout(()=>n.remove(),4100)}\r\nfunction confirmAction(title,copy,action='ยืนยัน'){return new Promise(resolve=>{const d=document.querySelector('#confirm-dialog');d.querySelector('#dialog-icon').innerHTML=icon('info');d.querySelector('#dialog-title').textContent=title;d.querySelector('#dialog-copy').textContent=copy;d.querySelector('#dialog-yes').textContent=action;d.returnValue='cancel';d.addEventListener('close',()=>resolve(d.returnValue==='confirm'),{once:true});d.showModal()})}\r\nasync function api(path,body){const opts={method:body===undefined?'GET':'POST',credentials:'same-origin',headers:{Accept:'application/json'}};if(body!==undefined){opts.headers['Content-Type']='application/json';opts.body=JSON.stringify(body)}let r;try{r=await fetch(path,opts)}catch{throw Error('เชื่อมต่อไม่ได้ กรุณาตรวจอินเทอร์เน็ตแล้วลองอีกครั้ง')}const d=await r.json().catch(()=>({}));if(!r.ok){let msg=d.error?.message||d.error||d.message;throw Object.assign(Error(typeof msg==='string'?msg:'ทำรายการไม่สำเร็จ กรุณาลองอีกครั้ง'),{status:r.status})}return d}\r\nfunction navItem(route,k,label,current){return `<a class=\"nav-link ${current===route?'current':''}\" href=\"#${route}\" ${current===route?'aria-current=\"page\"':''} aria-label=\"${esc(label)}\" title=\"${esc(label)}\">${icon(k)}<span class=\"nav-label\">${esc(label)}</span></a>`}\r\nfunction brand(mobile=false){return `<a class=\"brand ${mobile?'mobile-brand':''}\" href=\"#home\" aria-label=\"MCS หน้าหลัก\"><img src=\"/mcs-mark.svg\" alt=\"\"><span><b>MCS</b><small>CLINICAL PRACTICE</small></span></a>`}\r\nfunction shell(route){const group=route.split('/')[0];const first=[['home','grid','หน้าหลัก'],['training','steth','ฝึกทักษะ'],['competition','trophy','แข่งขัน'],['progress','chart','ความก้าวหน้า']];const second=[['review','bookmark','คลังทบทวน'],['guidelines','book','คลังแนวทาง'],['classes','class','ห้องเรียน']];const portal=roleHome(state.user);const staff=portal!=='home';root.innerHTML=`<div class=\"frame\"><aside class=\"rail\">${brand()}<nav aria-label=\"เมนูหลัก\"><p class=\"nav-group\">พื้นที่ฝึกของฉัน</p>${first.map(x=>navItem(...x,group)).join('')}<p class=\"nav-group\">แหล่งเรียนรู้</p>${second.map(x=>navItem(...x,group)).join('')}${staff?`<p class=\"nav-group\">จัดการ</p>${navItem(portal,'shield',titles[portal],group)}`:''}</nav><div class=\"rail-foot\">${!logged()?navItem('admin','shield','เข้าระบบผู้ดูแล',group):''}${navItem('profile','user','บัญชีของฉัน',group)}</div></aside><div class=\"desk\"><header class=\"topbar\">${brand(true)}<div class=\"crumb\">${icon('grid')}<span>MCS</span>${icon('chev')}<b>${esc(titles[group]||'พื้นที่เรียนรู้')}</b></div><div class=\"top-actions\"><span class=\"top-date\">${icon('calendar')}${esc(date(Date.now()))}</span>${logged()?`<a class=\"user-link\" href=\"#profile\"><span class=\"avatar\">${esc((state.user.name||'M').slice(0,1))}</span>${esc(state.user.name||'บัญชีของฉัน')}</a>${['admin','teacher','staff'].includes(group)?'<button class=\"btn light session-exit\" type=\"button\" data-act=\"logout\" data-destination=\"'+(group==='teacher'?'teacher':'admin')+'\" aria-label=\"ออกจากระบบ\">'+icon('exit')+'<span>ออกจากระบบ</span></button>':''}`:(['admin','staff','teacher','login','register'].includes(group)?'':`<a class=\"btn light\" href=\"#login\">${icon('user')} เข้าสู่ระบบ</a>`)}</div></header><div id=\"network\" aria-live=\"polite\"></div><main id=\"main\" tabindex=\"-1\" class=\"workspace\"></main></div></div><nav class=\"bottom-nav\" aria-label=\"เมนูโทรศัพท์\">${[...first,['more','more','เพิ่มเติม']].map(x=>navItem(...x,first.some(y=>y[0]===group)?group:'more')).join('')}</nav>`;network()}\r\nfunction network(){const n=document.querySelector('#network');if(n)n.innerHTML=navigator.onLine?'':'<div class=\"offline\">คุณกำลังออฟไลน์ การบันทึกคำตอบต้องเชื่อมต่ออินเทอร์เน็ต</div>'}\r\nfunction heading(en,th,sub='',tag=''){return `<header class=\"page-head\"><div><span class=\"eyebrow\" lang=\"en-US\">${esc(en)}</span><h1>${esc(th)}</h1>${sub?`<p>${esc(sub)}</p>`:''}</div>${tag}</header>`}\r\nfunction pill(s,k='',tone=''){return `<span class=\"pill ${tone}\">${k?icon(k):''}${esc(s)}</span>`}\r\nfunction notice(msg,t=''){return `<div class=\"notice ${t}\" role=\"status\">${icon('info')}<span>${esc(msg)}</span></div>`}\r\nfunction empty(k,title,copy){return `<div class=\"empty\"><span class=\"empty-ico\">${icon(k)}</span><div><h3>${esc(title)}</h3><p>${esc(copy)}</p></div></div>`}\r\nfunction btn(to,label,k='',style='primary'){return `<a class=\"btn ${style}\" href=\"#${esc(to)}\">${k?icon(k):''}${esc(label)}</a>`}\r\nfunction pharmacyPracticeLink(style='primary') {\n  const target=document.getElementById('device-banner')?'../#training':'#case-library';\n  return `<a class=\"btn ${style}\" href=\"${target}\" data-pharmacy-practice>${icon('steth')} ฝึกกับเคสผู้ป่วย</a>`;\n}\nfunction metrics(p){return `<section class=\"metric-row\" aria-label=\"สรุปความก้าวหน้า\">${[['flame','tone-orange',p.streak,'วันต่อเนื่อง'],['bolt','tone-green',p.xp,'EXP สะสม'],['award','tone-purple',p.level??1,'เลเวลปัจจุบัน'],['clip','tone-blue',p.completed,'ชุดฝึกที่จบ']].map(([i,c,n,t])=>`<div class=\"metric\"><span class=\"metric-icon ${c}\">${icon(i)}</span><div><b>${num(n)}</b><small>${t}</small></div></div>`).join('')}</section>`}\r\nfunction modeCard(to,k,tone,en,title,desc){return `<a class=\"mode-card\" href=\"#${to}\"><div class=\"mode-top\"><span class=\"tile-icon ${tone}\">${icon(k)}</span><span class=\"circle-go\">${icon('go')}</span></div><span class=\"small-label\" lang=\"en-US\">${en}</span><h3>${title}</h3><p>${desc}</p></a>`}\r\nfunction actionsForm(label,attrs='',tone='primary'){return `<button class=\"btn ${tone}\" ${attrs}>${label}</button>`}\r\nconst modes={orientation:'ทดลองใช้ระบบ',training:'ฝึกทักษะ',competition:'แข่งขัน'};\r\nconst arenas={disease:'Disease · กลุ่มโรค',skill:'Skill · ทักษะ',integrated:'Integrated · บูรณาการ'};\r\nconst formats={mcq:'คำถามปรนัย',branch:'เคสแตกแขนง',branching:'เคสแตกแขนง',mixed:'คละรูปแบบ',voice:'ตอบด้วยเสียง'};\r\nfunction eventsList(items=[],limit=100){return items.length?`<div class=\"tile-list\">${items.slice(0,limit).map(e=>`<div class=\"list-item\"><span class=\"tile-icon tone-purple\">${icon('trophy')}</span><div class=\"grow\"><strong>${esc(e.title)}</strong><small>${esc(arenas[e.arena]||e.arena)} · ${esc(date(e.startsAt||e.starts_at,true))}</small></div>${btn('event/'+encodeURIComponent(e.id),'ดูรายละเอียด','','light')}</div>`).join('')}</div>`:empty('calendar','ยังไม่มีอีเวนต์ในช่วงนี้','อีเวนต์ที่ผู้จัดเปิดให้เข้าร่วมจะปรากฏที่นี่')}\r\nfunction home(d){const p=d.progress;return `${heading('LEARNING SPACE',logged()?`สวัสดี ${state.user.name}`:'พื้นที่ฝึกของคุณ','ฝึกการตัดสินใจทางคลินิกสำหรับนักศึกษาเภสัชศาสตร์',pill('เภสัชศาสตร์','steth','mint hide-xs'))}<section class=\"hero\"><div class=\"hero-copy\"><div class=\"hero-label\"><i></i> DAILY CLINICAL PRACTICE</div><h2>ฝึกคิดทางคลินิก<br><em>ไปทีละเคส</em></h2><p>เลือกวิธีดูแลผู้ป่วยจากข้อมูลอาการและการใช้ยา แล้วทบทวนเหตุผลของแต่ละคำตอบ</p><div class=\"actions\">${pharmacyPracticeLink('hero-cta')}<button class=\"hero-link\" data-act=\"orientation\">สาธิตวิธีกดตอบ</button></div></div><img class=\"hero-art\" src=\"/clinical-art.svg\" alt=\"\" fetchpriority=\"high\"></section>${metrics(p)}<div class=\"sec-head\"><h2>เลือกโหมดการฝึก</h2></div><div class=\"mode-grid\">${modeCard('training','steth','tone-green','TRAINING MODE','ฝึกทักษะ','เริ่มจากชุดแนะนำ หรือเลือกหัวข้อและรูปแบบเอง')}${modeCard('competition','trophy','tone-purple','COMPETITION MODE','สนามแข่งขัน','ร่วมอีเวนต์ทางการและการแข่งขันในห้องเรียน')}</div>${d.active?.length?`<div class=\"sec-head\"><h2>ทำต่อจากเดิม</h2></div>${activeList(d.active)}`:''}<div class=\"sec-head\"><h2>อีเวนต์ที่กำลังจะมาถึง</h2><a class=\"text-link\" href=\"#competition\">ดูสนามแข่งขัน ${icon('chev')}</a></div>${eventsList(d.events.filter(e=>!e.endsAt||e.endsAt>Date.now()),2)}<div class=\"footer-note\">สำหรับการศึกษาและฝึกทักษะทางคลินิก · AI ในต้นแบบใช้ตัวจำลอง</div>`}\r\nfunction activeList(items){return `<div class=\"tile-list\">${items.map(x=>`<div class=\"list-item\"><span class=\"tile-icon tone-green\">${icon('play')}</span><div class=\"grow\"><strong>${esc(modes[x.mode]||x.mode)}</strong><small>มีรอบที่ยังทำไม่เสร็จ</small></div>${btn('attempt/'+encodeURIComponent(x.id),'ทำต่อ','','light')}</div>`).join('')}</div>`}\r\nfunction training(d){const list=d.catalog||[];const tags=k=>[...new Set(list.map(x=>x[k]).filter(Boolean))].sort();const choices=k=>tags(k).map(v=>`<option value=\"${esc(v)}\">${esc(v)}</option>`).join('');return `${heading('TRAINING MODE','ห้องฝึกทักษะ','ฝึกตัดสินใจจากอาการของผู้ป่วยและประวัติการใช้ยา หรือเลือกชุดฝึกที่อาจารย์เผยแพร่',pill('เภสัชศาสตร์','steth','mint'))}<div class=\"actions page-actions\" style=\"margin:0 0 16px\">${pharmacyPracticeLink()}${document.getElementById('device-banner')?`<a class=\"btn light\" href=\"#case-library\">${icon('book')} เปิดคลังกรณีศึกษา</a>`:''}</div>${d.active?.length?`<section class=\"panel\"><h2>ฝึกต่อจากเดิม</h2>${activeList(d.active)}</section>`:''}<div class=\"two-col\"><section class=\"panel\"><div class=\"split\"><span class=\"tile-icon tone-green\">${icon('steth')}</span>${pill('AI จำลอง','bolt','mint')}</div><h2 style=\"margin-top:12px\">ชุดฝึกแนะนำ</h2><p>ใช้หัวข้อที่ถึงกำหนดทบทวนและประวัติการตอบ เพื่อเลือกโจทย์ที่เหมาะกับคุณ</p><div class=\"actions\">${list.length?actionsForm('เริ่มชุดแนะนำ','data-act=\"recommended\"'):''}${btn('review','คลังทบทวน','bookmark','light')}</div><p class=\"tiny\">${list.length?`${num(list.length)} รายการที่ใช้ฝึกได้`:'ขณะนี้ยังไม่มีโจทย์คลินิกที่ผ่านการตรวจเผยแพร่'}</p></section><section class=\"panel\"><span class=\"tile-icon tone-purple\">${icon('play')}</span><h2 style=\"margin-top:12px\">สาธิตวิธีใช้ระบบ</h2><p>ลองกดเลือกคำตอบ ยืนยันขั้นตอน และส่งแบบฝึกด้วยตัวอย่างการใช้งาน ระบบแยกผลทดลองจากประวัติการฝึก</p><div class=\"actions\">${actionsForm('สาธิตวิธีกดตอบ','data-act=\"orientation\"','tinted')}${btn('voice','ลองตอบด้วยเสียง','mic','light')}</div></section></div><section class=\"panel\"><div class=\"inline\"><span class=\"tile-icon tone-green\">${icon('filter')}</span><div><h2>จัดชุดฝึกเอง</h2><p class=\"tiny\">เลือกจากโจทย์ที่เปิดใช้งานในคลัง</p></div></div><form id=\"custom-form\" class=\"form-grid\" style=\"margin-top:16px\"><label class=\"field\">รูปแบบ<select name=\"format\"><option value=\"mixed\">คละรูปแบบ</option><option value=\"mcq\">คำถามปรนัย</option><option value=\"branch\">เคสแตกแขนง</option></select></label><label class=\"field\">ระดับความยาก<select name=\"difficulty\"><option value=\"\">ทุกระดับ</option>${[1,2,3,4,5].map(n=>`<option value=\"${n}\">ระดับ ${n}</option>`).join('')}</select></label><label class=\"field\">จำนวนข้อ<input name=\"count\" type=\"number\" value=\"3\" min=\"1\" max=\"5\" required></label><label class=\"field\">ทักษะ<select name=\"skill\"><option value=\"\">ทุกทักษะ</option>${choices('skill')}</select></label><label class=\"field\">กลุ่มโรค<select name=\"disease\"><option value=\"\">ทุกกลุ่มโรค</option>${choices('disease')}</select></label><label class=\"check wide\"><input type=\"checkbox\" name=\"timed\"> เปิดตัวจับเวลา</label><div class=\"actions wide\">${actionsForm('เริ่มชุดฝึก',!list.length?'disabled':'')}<span class=\"tiny\">${list.length?'โควตาฟรีสูงสุด 5 กิจกรรมต่อวัน':'รอข้อสอบที่ผ่านการตรวจ'}</span></div></form></section>`}\r\nfunction competition(d){const filtered=d.events.filter(e=>(!e.scope||e.scope===state.scope)&&(state.arena==='all'||e.arena===state.arena));return `${heading('COMPETITION MODE','สนามแข่งขัน','เลือกอีเวนต์เพื่อดูเวลาเปิดสนาม เกณฑ์คะแนน และกำหนดประกาศผล',pill('Event-based','trophy','lilac'))}${document.getElementById('device-banner')?`<div class=\"actions page-actions\" style=\"margin:0 0 16px\"><a class=\"btn primary\" href=\"../#competition\" data-pharmacy-rehearsal>${icon('trophy')} ซ้อมแข่งด้วยเคสผู้ป่วย</a><span class=\"tiny\">คะแนนรอบซ้อมแยกจากอันดับอีเวนต์</span></div>`:''}<div class=\"panel\"><h2>ปฏิทินอีเวนต์</h2><div class=\"tabbar\">${[['official','ทางการ'],['classroom','ห้องเรียน']].map(([v,s])=>`<button data-scope=\"${v}\" aria-pressed=\"${state.scope===v}\">${s}</button>`).join('')}</div><label class=\"field\">สนาม<select id=\"arena-filter\">${Object.entries({all:'ทุกสนาม',...arenas}).map(([v,k])=>`<option value=\"${v}\" ${state.arena===v?'selected':''}>${k}</option>`).join('')}</select></label><div style=\"margin-top:15px\">${eventsList(filtered)}</div></div><section class=\"panel\"><div class=\"split\"><div><h2>อันดับการแข่งขัน</h2><p class=\"lede\">อันดับรวมทางการคิดจาก Integrated 50% · Disease 25% · Skill 25%</p></div>${btn('ranking','ดูอันดับ','chart','light')}</div></section>`}\r\nfunction eventDetail(d,id){const e=d.events.find(x=>x.id===id);if(!e)return empty('lock','ไม่พบอีเวนต์ที่เข้าถึงได้','ตรวจสอบสิทธิ์ห้องเรียนและสถานะการเข้าสู่ระบบ');const now=Date.now(),start=+e.startsAt,end=+e.endsAt;const open=now>=start&&now<end;return `${heading('EVENT',e.title,arenas[e.arena]||'สนามแข่งขัน')}<section class=\"panel\"><div class=\"pills\">${pill(e.scope==='official'?'ทางการ':'ห้องเรียน','trophy','lilac')}${pill(open?'เปิดให้แข่งขัน':now<start?'ยังไม่เปิด':'ปิดสนามแล้ว','clock')}</div>${[['เปิดสนาม',date(start,true)],['ปิดสนาม',date(end,true)],['ประกาศผล',date(e.releaseAt,true)]].map(([l,v])=>`<div class=\"key-value\"><strong>${l}</strong><span>${esc(v)}</span></div>`).join('')}${notice('เข้าร่วมได้หนึ่งครั้ง คำตอบยืนยันแล้วจะถูกล็อก ตัวจับเวลาเดินต่อเมื่อออกจากหน้า การตัดสินใจที่เป็น Critical Error ทำให้ขาดสิทธิ์เข้าอันดับ')}<div class=\"actions\">${open?actionsForm('เข้าสนาม',`data-event-start=\"${esc(id)}\"`):''}${btn('ranking/'+encodeURIComponent(id),'อันดับสนามนี้','trophy','light')}</div></section>`}\r\nfunction review(d){return `${heading('REVIEW BANK','คลังทบทวน','ย้อนดูหัวข้อที่ยังต้องฝึก และกลับมาทบทวนเมื่อถึงกำหนด',pill(`${num(d.progress.due)} ถึงกำหนด`,'clock','mint'))}${d.mistakes.length?`<div class=\"tile-list\">${d.mistakes.map(x=>`<div class=\"list-item\"><span class=\"tile-icon tone-orange\">${icon('bookmark')}</span><div class=\"grow\"><strong>${esc(x.title)}</strong><small>${esc(x.skill)} · ${esc(x.due||'')}</small></div><button class=\"btn light\" data-retry=\"${esc(x.id)}\">ฝึกซ้ำ</button></div>`).join('')}</div>`:empty('bookmark','ยังไม่มีรายการทบทวน','เมื่อทำชุดฝึกเสร็จ หัวข้อที่ควรฝึกซ้ำจะปรากฏที่นี่')}<div class=\"page-actions\">${btn('training','ไปห้องฝึก','steth')}</div>`}\r\nfunction progress(d){const p=d.progress;return `${heading('LEARNING RECORD','ความก้าวหน้าของฉัน','คะแนนและประวัติจากรอบฝึกและรอบแข่งขันของบัญชีนี้')}${metrics(p)}<div class=\"two-col\"><section class=\"panel\"><h2>ทักษะที่ฝึก</h2>${d.mastery.length?d.mastery.map(x=>`<div class=\"review-row\"><div class=\"split\"><strong>${esc(x.skill)}</strong><span>${score(x.scoreBp)}</span></div><div class=\"bar\"><i style=\"width:${Math.max(0,Math.min(100,Number(x.scoreBp)/100||0))}%\"></i></div><small>${num(x.count)} ครั้ง</small></div>`).join(''):'<p>เริ่มชุดฝึกเพื่อบันทึกคะแนนตามทักษะ</p>'}</section><section class=\"panel\"><h2>ความสำเร็จ</h2>${p.achievements?.length?`<div class=\"pills\">${p.achievements.map(a=>pill(typeof a==='string'?a:a.title,'award','mint')).join('')}</div>`:'<p>เหรียญรางวัลที่ได้รับจะแสดงที่นี่</p>'}</section></div><div class=\"sec-head\"><h2>ประวัติล่าสุด</h2></div>${d.history.length?`<div class=\"tile-list\">${d.history.map(h=>`<div class=\"list-item\"><span class=\"tile-icon tone-green\">${icon('clip')}</span><div class=\"grow\"><strong>${esc(modes[h.mode]||h.mode)}</strong><small>${esc(date(h.date,true))}</small></div><strong>${h.sealed?'รอประกาศผล':score(h.scoreBp)}</strong>${btn('attempt/'+encodeURIComponent(h.id),'ดูผล','','light')}</div>`).join('')}</div>`:empty('clip','ยังไม่มีประวัติการทำชุดฝึก','ประวัติจะปรากฏหลังส่งผลชุดแรก รอบทดลองใช้ระบบจะแยกจากคะแนนจริง')}` }\r\nconst adminRoles=new Set(['super','system','academic']);\r\nfunction roleHome(user){\r\n  if(adminRoles.has(user?.role))return 'admin';\r\n  return user?.role==='teacher'?'teacher':'home';\r\n}\r\nfunction authPage(kind, portal='learner'){\r\n  const register=kind==='register', admin=portal==='admin', teacher=portal==='teacher';\r\n  const local=Boolean(document.getElementById('device-banner'));\r\n  const title=admin?'เข้าสู่ระบบผู้ดูแล':teacher?'เข้าสู่ระบบอาจารย์':register?'สร้างบัญชีผู้เรียน':'เข้าสู่ระบบผู้เรียน';\r\n  const copy=admin?'สำหรับผู้ดูแลระบบ ผู้ดูแลวิชาการ และเจ้าของโครงการ':teacher?'ใช้บัญชีที่ได้รับสิทธิ์อาจารย์เพื่อจัดการห้องเรียน':'ใช้บัญชี MCS เพื่อเข้าห้องฝึกและดูประวัติการเรียน';\r\n  const source=local?notice('พื้นที่ทดลองบนอุปกรณ์นี้ บัญชีและข้อมูลอยู่เฉพาะเบราว์เซอร์นี้','warning'):'';\r\n  const prefix=admin?'staff':teacher?'faculty':'learner';\r\n  const alternate=admin||teacher?`<a href=\"#login\">เข้าสู่ระบบผู้เรียน</a>`:`<a href=\"#teacher\">ทางเข้าอาจารย์</a><a href=\"#admin\">ทางเข้าผู้ดูแล</a>`;\r\n  const switchInfo=logged()?`<div class=\"auth-current\">${icon('user')}<span>กำลังใช้บัญชี <b>${esc(state.user.name)}</b> เมื่อเข้าสู่ระบบสำเร็จจึงจะเปลี่ยนบัญชี</span></div>`:'';\r\n  const submit=register?'สร้างบัญชีผู้เรียน':admin?'เข้าสู่ศูนย์จัดการ':teacher?'เข้าสู่พื้นที่อาจารย์':'เข้าสู่ระบบ';\r\n  return `<section class=\"panel auth-panel portal-auth\" aria-labelledby=\"login-title\">\r\n    <span class=\"tile-icon ${admin?'tone-purple':teacher?'tone-blue':'tone-green'}\">${icon(admin?'shield':teacher?'class':'user')}</span>\r\n    <header><h1 id=\"login-title\">${title}</h1><p>${copy}</p></header>\r\n    ${source}${switchInfo}\r\n    <form id=\"auth-form\" method=\"post\" data-admin=\"${admin}\" data-reg=\"${register}\" data-portal=\"${portal}\">\r\n      ${register?'<label class=\"field\">ชื่อที่ต้องการแสดง<input name=\"name\" required maxlength=\"48\" autocomplete=\"nickname\"></label>':''}\r\n      <label class=\"field\">ชื่อบัญชี<input name=\"login\" required minlength=\"3\" maxlength=\"48\" pattern=\"[A-Za-z0-9][A-Za-z0-9._\\\\-]{2,47}\" autocapitalize=\"none\" spellcheck=\"false\" autocomplete=\"section-${prefix} username\" ${register?'aria-describedby=\"login-hint\"':''}></label>\r\n      ${register?'<p class=\"auth-hint\" id=\"login-hint\">ใช้ 3–48 ตัว ขึ้นต้นด้วยตัวอักษรอังกฤษหรือตัวเลข ต่อด้วยตัวอักษรอังกฤษ ตัวเลข จุด ขีดกลาง หรือขีดล่าง</p>':''}\r\n      <label class=\"field\">${register?'ตั้งรหัสผ่าน':'รหัสผ่าน'}<input name=\"password\" type=\"password\" required ${register?'minlength=\"10\" aria-describedby=\"pass-hint\"':''} maxlength=\"128\" autocomplete=\"section-${prefix} ${register?'new-password':'current-password'}\"></label>\r\n      ${register?'<p class=\"auth-hint\" id=\"pass-hint\">ใช้รหัสผ่าน 10–128 ตัวอักษร</p>':''}\r\n      <p class=\"form-feedback\" role=\"alert\"></p>\r\n      <button class=\"btn primary\" type=\"submit\">${submit}</button>\r\n    </form>\r\n    ${portal==='learner'?`<div class=\"auth-links\">${register?'<a href=\"#login\">มีบัญชีแล้ว เข้าสู่ระบบ</a>':'<a href=\"#register\">สร้างบัญชีผู้เรียน</a><a href=\"#recover\">ลืมรหัสผ่านผู้เรียน</a>'}</div>`:''}\r\n    <nav class=\"portal-links\" aria-label=\"ทางเข้าอื่น\">${alternate}</nav>\r\n    <a class=\"auth-privacy\" href=\"#privacy\">การใช้ข้อมูลและความเป็นส่วนตัว</a>\r\n  </section>`;\r\n}\r\nfunction currentAccount(){\r\n  const target=roleHome(state.user);\r\n  return `${heading('ACCOUNT','บัญชีที่กำลังใช้งาน')}<section class=\"panel auth-panel\"><h2>${esc(state.user.name)}</h2><div class=\"actions\">${btn(target,target==='home'?'ไปหน้าหลัก':target==='teacher'?'เข้าพื้นที่อาจารย์':'เข้าศูนย์จัดการ')}${actionsForm('ออกจากระบบเพื่อเปลี่ยนบัญชี','type=\"button\" data-act=\"logout\" data-destination=\"login\"','light')}</div></section>`;\r\n}\r\nfunction onboarding(){return `${heading('GET STARTED','เลือกวิชาชีพ','ต้นแบบเปิดให้ใช้งานสำหรับนักศึกษาเภสัชศาสตร์')}<div class=\"three-col\">${['เภสัชศาสตร์','แพทยศาสตร์','พยาบาลศาสตร์'].map((v,i)=>`<section class=\"panel\"><span class=\"tile-icon ${i?'tone-blue':'tone-green'}\">${icon(i?'heart':'steth')}</span><h2 style=\"margin-top:12px\">${v}</h2><div class=\"actions\">${i?pill('ยังไม่เปิดให้เล่น','lock'):pharmacyPracticeLink()}</div></section>`).join('')}</div>`}\r\nfunction accountScreen(k){if(k==='security'){if(!state.recoveryCode)return btn('profile','ไปบัญชีของฉัน');return heading('ACCOUNT RECOVERY','เก็บรหัสกู้บัญชีของคุณ')+`<section class=\"panel auth-panel\"><h2>รหัสนี้จะแสดงครั้งเดียว</h2><p>เก็บไว้ในตัวจัดการรหัสผ่าน ใช้ร่วมกับนามแฝงเพื่อกู้บัญชี หากลืมรหัสผ่าน</p><p style=\"font:700 1.2rem monospace;overflow-wrap:anywhere;padding:18px;background:#edf5ef;border-radius:8px;margin:14px 0\" dir=\"ltr\">${esc(state.recoveryCode)}</p><button class=\"btn primary\" data-act=\"saved-recovery\">บันทึกรหัสแล้ว</button></section>`}if(k==='recover')return heading('ACCOUNT RECOVERY','กู้บัญชีผู้เรียน')+`<section class=\"panel auth-panel\"><form id=\"recovery-form\"><label class=\"field\">นามแฝง<input name=\"login\" required autocomplete=\"username\"></label><label class=\"field\">รหัสกู้บัญชีที่เคยบันทึก<input name=\"code\" required autocomplete=\"off\"></label><label class=\"field\">รหัสผ่านใหม่ (อย่างน้อย 10 ตัว)<input name=\"password\" type=\"password\" minlength=\"10\" maxlength=\"128\" required autocomplete=\"new-password\"></label><button class=\"btn primary\">ตั้งรหัสผ่านใหม่</button><p class=\"form-feedback\" role=\"alert\"></p></form></section>`;if(!logged())return authRequired();return heading('ACCOUNT SETTINGS','ตั้งค่าบัญชี')+`<div class=\"two-col\"><section class=\"panel auth-panel\"><h2>ข้อมูลผู้เรียน</h2><form id=\"profile-form\"><label class=\"field\">ชื่อที่แสดง<input name=\"name\" value=\"${esc(state.user.name)}\" required maxlength=\"48\"></label><label class=\"field\">ชั้นปี (ไม่บังคับ)<select name=\"year\"><option value=\"\">ไม่ระบุ</option>${[1,2,3,4,5,6].map(n=>`<option ${+state.user.year===n?'selected':''}>${n}</option>`).join('')}</select></label><button class=\"btn primary\">บันทึกข้อมูล</button><p class=\"form-feedback\" role=\"status\"></p></form></section><section class=\"panel auth-panel\"><h2>เปลี่ยนรหัสผ่าน</h2><form id=\"password-form\"><label class=\"field\">รหัสผ่านเดิม<input name=\"currentPassword\" type=\"password\" required autocomplete=\"current-password\"></label><label class=\"field\">รหัสผ่านใหม่<input name=\"password\" type=\"password\" minlength=\"10\" maxlength=\"128\" required autocomplete=\"new-password\"></label><button class=\"btn primary\">บันทึกรหัสผ่านใหม่</button><p class=\"form-feedback\" role=\"status\"></p></form></section></div>`}\r\ndocument.addEventListener('submit',async e=>{const f=e.target;if(!['password-form','profile-form','recovery-form'].includes(f.id))return;e.preventDefault();const el=f.querySelector('.form-feedback'),d=Object.fromEntries(new FormData(f)),b=f.querySelector('button');b.disabled=true;el.textContent='';try{if(f.id==='recovery-form'){const r=await api('/api/auth/recover',d);replaceSession(r.user,true);state.recoveryCode=r.recoveryCode;navigate('security')}else if(f.id==='profile-form'){d.year=d.year?+d.year:null;const r=await api('/api/profile',d);replaceSession(r.user||state.user,true);el.textContent='บันทึกข้อมูลแล้ว'}else{const r=await api('/api/auth/password',d);if(r.user)replaceSession(r.user,true);f.reset();el.textContent='เปลี่ยนรหัสผ่านแล้ว'}}catch(error){el.textContent=error.message}finally{b.disabled=false}});\r\nfunction safeURL(s){try{const u=new URL(s);return u.protocol==='https:'?u.href:null}catch{return null}}\r\nfunction guidelines(list){return `${heading('GUIDELINE LIBRARY','คลังแนวทาง','ค้นแนวทางที่ผ่านการตรวจสอบ พร้อมแหล่งอ้างอิงและวันที่ทบทวน')}<section class=\"panel\"><label class=\"field\">ค้นชื่อแนวทาง หน่วยงาน หรือหัวข้อ<input class=\"search\" id=\"guide-search\" type=\"search\" placeholder=\"พิมพ์คำค้น\"></label></section><div id=\"guide-results\"></div>`}\r\nfunction guideResults(list,q=''){const selected=list.filter(x=>[x.title,x.organization,x.summary,x.section].join(' ').toLowerCase().includes(q.toLowerCase()));return selected.length?selected.map(x=>`<article class=\"panel\"><div class=\"split\"><h2>${esc(x.title)}</h2>${pill(x.status==='current'?'เป็นปัจจุบัน':'ตรวจสอบสถานะ','book',x.status==='current'?'mint':'warn')}</div><p>${esc(x.organization)} · ฉบับ ${esc(x.version)} · ${esc(x.section)}</p><p style=\"margin-top:9px\">${esc(x.summary)}</p><p class=\"tiny\">ทบทวนล่าสุด ${esc(date(x.updated))} · ทบทวนครั้งถัดไป ${esc(date(x.next_review))}</p>${safeURL(x.source_url)?`<a class=\"text-link\" href=\"${esc(safeURL(x.source_url))}\" target=\"_blank\" rel=\"noreferrer\">เปิดต้นฉบับ ${icon('go')}</a>`:''}</article>`).join(''):empty('book',q?'ไม่พบแนวทางที่ตรงกับคำค้น':'ยังไม่มีแนวทางที่เผยแพร่',q?'ลองค้นจากชื่อแนวทางหรือหน่วยงานอื่น':'รายการจะปรากฏเมื่อผู้ดูแลวิชาการตรวจและเผยแพร่เรียบร้อย')}\r\nfunction classes(d){return `${heading('CLASSROOMS','ห้องเรียนของฉัน','ใช้รหัสที่อาจารย์มอบให้เพื่อเข้าร่วมห้องเรียนและการแข่งขัน')}<section class=\"panel\"><form id=\"join-form\"><label class=\"field\">รหัสเชิญเข้าห้องเรียน<input name=\"code\" maxlength=\"80\" required autocomplete=\"off\" placeholder=\"รหัสเชิญจากอาจารย์\"></label><div class=\"actions\">${actionsForm('เข้าร่วมห้องเรียน')}</div><p class=\"form-feedback\" role=\"alert\"></p></form></section>${d.length?d.map(c=>`<section class=\"panel\"><h2>${esc(c.name)}</h2><p>${esc(c.description||'')}</p><div class=\"actions\"><a class=\"btn light\" href=\"#competition\" data-class-arena>ดูสนามในห้องเรียน</a></div></section>`).join(''):empty('class','ยังไม่ได้เข้าร่วมห้องเรียน','เมื่อป้อนรหัสสำเร็จ ห้องเรียนของคุณจะปรากฏที่นี่')}` }\r\nfunction profile(d){if(!logged())return `${heading('ACCOUNT','บัญชีของฉัน','ใช้บัญชี MCS เพื่อเก็บคะแนนและเชื่อมต่อห้องเรียน')}<section class=\"panel\"><h2>${state.user?'คุณกำลังทดลองใช้ระบบ':'เริ่มฝึกด้วยบัญชีของคุณ'}</h2><div class=\"actions\">${btn('login','เข้าสู่ระบบ','user')}${btn('register','สร้างบัญชีผู้เรียน','','light')}</div></section>${more()}`;return `${heading('PROFILE','บัญชีของฉัน',state.user.name)}<section class=\"panel\"><h2>${esc(state.user.name)}</h2><p>สิทธิ์ ${esc(({student:'นักศึกษา',teacher:'อาจารย์',academic:'ผู้ดูแลวิชาการ',system:'ผู้ดูแลระบบ',super:'ผู้ดูแลหลัก'})[state.user.role]||state.user.role)}</p><div class=\"actions\">${btn('progress','ดูความก้าวหน้า','chart','light')}${btn('settings','ตั้งค่าบัญชี','','light')}${btn('privacy','ความเป็นส่วนตัว','','light')}${actionsForm('ออกจากระบบ','data-act=\"logout\"','light')}</div></section>${more()}`}\r\nfunction more(){return `<section class=\"panel\"><h2>เมนูเพิ่มเติม</h2><div class=\"tile-list\" style=\"margin-top:12px\">${[['review','bookmark','คลังทบทวน'],['guidelines','book','คลังแนวทาง'],['classes','class','ห้องเรียน'],['ranking','trophy','ตารางอันดับ'],['profile','user','บัญชีของฉัน'],['teacher','class','พื้นที่อาจารย์'],['admin','shield','ผู้ดูแลระบบ']].filter(([r])=>r!==routeNow()).map(([r,k,t])=>`<a href=\"#${r}\" class=\"nav-link\">${icon(k)}${t}</a>`).join('')}</div></section>`}\r\nfunction privacy(){return `${heading('PRIVACY','การใช้ข้อมูล','ข้อมูลที่ใช้ในต้นแบบ MCS')}<section class=\"panel stack\"><h2>ข้อมูลบัญชีและการเรียน</h2><p>ระบบใช้นามแฝง บทบาท การเข้าร่วมห้องเรียน และประวัติการตอบ เพื่อบันทึกความก้าวหน้าและจัดอันดับในอีเวนต์ที่เข้าร่วม ตารางอันดับแสดงรหัสผู้เล่น</p><h2>ข้อมูลทางคลินิกและเสียง</h2><p>ใช้โจทย์เพื่อการศึกษา กรุณางดระบุชื่อผู้ป่วย ข้อมูลสุขภาพส่วนบุคคล และข้อมูลระบุตัวบุคคลในคำตอบ ตัวทดลองไมโครโฟนเก็บเสียงภายในหน้านี้และล้างเมื่อออกจากหน้า</p><h2>ติดต่อผู้ดูแล</h2><p>แจ้งผู้จัดห้องเรียนหรือเจ้าของ MCS หากต้องการความช่วยเหลือเกี่ยวกับบัญชี การแก้ไขข้อมูล หรือรายงานข้อสอบ</p>${logged()?`<div class=\"actions\"><button data-privacy=\"access\" class=\"btn light\">ขอเข้าถึงข้อมูลของฉัน</button><button data-privacy=\"delete\" class=\"btn light\">ยื่นคำขอลบข้อมูล</button></div><p id=\"privacy-status\" role=\"status\"></p>`:''}</section>`}\r\nasync function ranks(d,id){const options=d.events.map(e=>`<option value=\"${esc(e.id)}\" ${e.id===id?'selected':''}>${esc(e.title)}</option>`).join('');const seasons=[...new Set(d.events.filter(e=>e.scope==='official'&&e.season).map(e=>e.season))];const e=d.events.find(x=>x.id===id);let content;if(e){const r=await api('/api/leaderboard?eventId='+encodeURIComponent(id));content=r.sealed?notice('ระบบจะเผยแพร่อันดับหลังถึงกำหนดประกาศผล','warning'):r.rows?.length?`<div class=\"table-wrap\"><table><thead><tr><th>อันดับ</th><th>ชื่อที่แสดง</th><th>คะแนน</th></tr></thead><tbody>${r.rows.map(x=>`<tr><td>${num(x.rank)}</td><td>${esc(x.name)}</td><td>${score(x.scoreBp)}</td></tr>`).join('')}</tbody></table></div>`:empty('trophy','ยังไม่มีอันดับที่เผยแพร่','ผู้มีสิทธิ์เข้าอันดับจะแสดงเมื่อมีผลอย่างเป็นทางการ')}else content=empty('trophy','เลือกอีเวนต์เพื่อดูอันดับ','สนามทางการและสนามห้องเรียนมีอันดับแยกกัน');return `${heading('LEADERBOARD','ตารางอันดับ','คะแนนเท่ากันใช้อันดับร่วม โดยไม่มีการตัดสินจากความเร็ว')}<section class=\"panel\"><label class=\"field\">อีเวนต์<select id=\"rank-select\"><option value=\"\">เลือกอีเวนต์</option>${options}</select></label><div style=\"margin-top:15px\">${content}</div></section><section class=\"panel\"><h2>อันดับรวมตามฤดูกาล</h2>${seasons.length?`<div class=\"actions\">${seasons.map(s=>btn('ranking-season/'+encodeURIComponent(s),s,'trophy','light')).join('')}</div>`:'<p>ยังไม่มีฤดูกาลที่ประกาศ</p>'}</section>`}\r\nasync function seasonBoard(d,season){const {rows,sealed}=await api('/api/leaderboard?season='+encodeURIComponent(season));return heading('OFFICIAL LEADERBOARD','อันดับรวมฤดูกาล',season)+`<section class=\"panel\"><h2>อันดับรวมทางการ</h2><p>Integrated 50% · Disease 25% · Skill 25% จัดอันดับเมื่อมีผลครบสามสนามตามอีเวนต์ที่กำหนด</p><div style=\"margin-top:14px\">${sealed?notice('รอผลอย่างเป็นทางการจากสนามที่กำหนดครบทั้งสามประเภท','warning'):rows?.length?`<div class=\"table-wrap\"><table><thead><tr><th>อันดับ</th><th>รหัสผู้เล่น</th><th>คะแนนถ่วงน้ำหนัก</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${num(r.rank)}</td><td>${esc(r.name)}</td><td>${score(r.scoreBp)}</td></tr>`).join('')}</tbody></table></div>`:empty('trophy','ยังไม่มีผู้มีสิทธิ์เข้าอันดับรวม','ต้องมีผลครบสามสนามตามเกณฑ์ของฤดูกาล')}</div><div class=\"actions\">${btn('ranking','กลับอันดับรายอีเวนต์','','light')}</div></section>`}\r\nfunction authRequired(){return `${empty('lock','เข้าสู่ระบบเพื่อใช้ส่วนนี้','ใช้บัญชีของคุณเพื่อเก็บประวัติและจัดการข้อมูลตามสิทธิ์')}<div class=\"page-actions\">${btn('login','เข้าสู่ระบบ','user')}</div>`}\r\nfunction requiredAction(to){if(logged())return true;sessionStorage.setItem('mcs:return',to);navigate('login');return false}\r\nasync function start(body){if(body.mode==='orientation'&&!state.user){const g=await api('/api/auth/guest',{});state.user=g.user}else if(body.mode!=='orientation'&&!requiredAction(routeNow()))return;const a=await api('/api/attempts',{...body,requestId:crypto.randomUUID()});if(!a?.id)throw Error('ไม่พบรหัสรอบฝึกที่สร้าง');navigate('attempt/'+encodeURIComponent(a.id))}\r\nlet guideList=[];\r\nasync function render(){const token=++state.renderId;const route=routeNow(),[key,arg]=route.split('/');window.MCSPlayer?.cleanup?.();state.session=null;shell(route);const el=document.querySelector('#main');el.innerHTML='<div class=\"loading\" role=\"status\">กำลังเปิดหน้าจอ…</div>';document.title=`${titles[key]||'พื้นที่เรียนรู้'} · MCS`;try{let d=dataBlank();if(['home','training','competition','progress','review','event','ranking','profile'].includes(key)){d=await api('/api/learn');state.data=d}if(token!==state.renderId)return;let html;if(['home','main'].includes(key))html=home(d);else if(key==='training')html=training(d);else if(key==='case-library')html=heading('TRAINING LIBRARY','หัวข้อสำหรับฝึกทางคลินิก','เลือกเคสผู้ป่วยเพื่อฝึกตัดสินใจและอ่านเหตุผล หรือค้นหัวข้อพร้อมที่มาสำหรับทบทวน')+'<mcs-case-library></mcs-case-library>'+btn('training','กลับห้องฝึก','steth','light');else if(key==='competition')html=competition(d);else if(key==='progress')html=progress(d);else if(key==='review')html=review(d);else if(key==='profile')html=profile(d);else if(key==='event')html=eventDetail(d,arg);else if(key==='ranking')html=await ranks(d,arg);else if(key==='ranking-season')html=await seasonBoard(d,arg);else if(['recover','security','settings'].includes(key))html=accountScreen(key);else if(key==='more')html=more();else if(key==='privacy')html=privacy();else if(key==='onboarding')html=onboarding();else if(key==='login'||key==='register')html=logged()?currentAccount():authPage(key);else if(key==='guidelines'){if(!state.user)html=authRequired();else{guideList=(await api('/api/guidelines')).guidelines||[];html=guidelines(guideList)}}else if(key==='classes'){html=logged()?classes((await api('/api/classes')).classes||[]):authRequired()}else if(key==='attempt'){if(!state.user)html=authRequired();else {const a=await api('/api/attempts/'+encodeURIComponent(arg));if(token!==state.renderId)return;state.session=a;html=window.MCSPlayer.attempt(a)}}else if(key==='voice')html=window.MCSPlayer.voice();else if(['staff','teacher','admin'].includes(key)){const admin=key!=='teacher';\r\n  if(admin?!adminRoles.has(state.user?.role):!['teacher',...adminRoles].includes(state.user?.role))html=authPage('login',admin?'admin':'teacher');\r\n  else if(window.renderStaff){\r\n    if(key==='teacher'&&adminRoles.has(state.user?.role)){navigate('admin');return}\r\n    await window.renderStaff(el,api,state.user,esc,route);return;\r\n  }else throw Error('เปิดหน้าจอผู้ดูแลไม่ได้')}else html=empty('search','ไม่พบหน้าที่ต้องการ','ใช้เมนูหลักเพื่อกลับไปยังพื้นที่เรียนรู้');if(token!==state.renderId)return;el.innerHTML=html;if(key==='guidelines'&&document.querySelector('#guide-results'))document.querySelector('#guide-results').innerHTML=guideResults(guideList);if(key==='attempt')window.MCSPlayer.mountAttempt(state.session);if(key==='voice')window.MCSPlayer.mountVoice();document.querySelector('#announcer').textContent=titles[key]||'พื้นที่เรียนรู้'}catch(e){if(token===state.renderId)el.innerHTML=`${heading('MCS','เปิดหน้าจอนี้ไม่ได้')}${notice(e.message,'error')}<div class=\"actions\">${actionsForm('ลองอีกครั้ง','data-act=\"refresh\"','light')}${btn('home','หน้าหลัก','','light')}</div>`}}\r\nasync function clickAction(e){const t=e.target.closest('button,a');if(!t)return;const ds=t.dataset;let run;if(ds.act==='saved-recovery')run=()=>{state.recoveryCode=null;navigate('onboarding')};if(ds.act==='orientation')run=()=>start({mode:'orientation',format:'mixed'});if(ds.act==='recommended')run=()=>start({mode:'training',format:'mixed',count:3});if(ds.retry)run=()=>start({mode:'training',ids:[ds.retry],count:1});if(ds.act==='logout')run=async()=>{await api('/api/auth/logout',{});replaceSession(null,true);sessionStorage.removeItem('mcs:return');toast('ออกจากระบบแล้ว');navigate(ds.destination||'home')};if(ds.privacy)run=async()=>{const erase=ds.privacy==='delete';if(erase&&!await confirmAction('ยื่นคำขอลบข้อมูล','คำขอจะถูกส่งให้ผู้ดูแลตรวจสอบก่อนดำเนินการ','ยื่นคำขอ'))return;const r=await api('/api/privacy/requests',{kind:ds.privacy});document.querySelector('#privacy-status').textContent='รับคำขอแล้ว · '+r.id};if(ds.act==='refresh')run=render;if(ds.eventStart)run=async()=>{if(!requiredAction(routeNow()))return;if(await confirmAction('เข้าสนามแข่งขัน','เมื่อเริ่มแล้ว ตัวจับเวลาจะเดินต่อและคุณเข้าร่วมอีเวนต์นี้ได้ครั้งเดียว','เริ่มแข่งขัน'))await start({mode:'competition',eventId:ds.eventStart})};if(ds.scope){state.scope=ds.scope;run=render}if(t.hasAttribute('data-class-arena'))state.scope='classroom';if(run){e.preventDefault();t.disabled=true;try{await run()}catch(err){toast(err.message)}finally{t.disabled=false}}}\r\ndocument.addEventListener('click',e=>{const a=e.target.closest('a[href^=\"#\"]');if(a?.getAttribute('href')==='#main'){e.preventDefault();document.querySelector('#main')?.focus();return}if(a&&state.session?.mode==='competition'&&state.session.status==='active'&&!a.closest('#confirm-dialog')){e.preventDefault();confirmAction('ออกจากสนามชั่วคราว?','ตัวจับเวลายังเดินต่อ คุณสามารถกลับเข้ารอบเดิมได้ก่อนหมดเวลา','ออกจากสนาม').then(yes=>{if(yes)navigate(a.hash.slice(1))});return}clickAction(e)});\r\ndocument.addEventListener('change',e=>{if(e.target.id==='arena-filter'){state.arena=e.target.value;render()}if(e.target.id==='rank-select')navigate('ranking'+(e.target.value?'/'+encodeURIComponent(e.target.value):''))});\r\ndocument.addEventListener('input',e=>{if(e.target.id==='guide-search')document.querySelector('#guide-results').innerHTML=guideResults(guideList,e.target.value)});\r\nasync function submitAccount(form, values){\r\n  const register=form.dataset.reg==='true', admin=form.dataset.admin==='true';\r\n  const action=register?'register':admin?'admin-login':'login';\r\n  const requestedRoute=routeNow();\r\n  const result=await api('/api/auth/'+action,values);\r\n  if(!result.user?.id)throw Error('ยืนยันบัญชีไม่ได้ กรุณาลองอีกครั้ง');\r\n  replaceSession(result.user,true);\r\n  const next=sessionStorage.getItem('mcs:return');\r\n  sessionStorage.removeItem('mcs:return');\r\n  if(register&&result.recoveryCode){\r\n    state.recoveryCode=result.recoveryCode;\r\n    navigate('security');\r\n    return;\r\n  }\r\n  toast(register?'สร้างบัญชีเรียบร้อย':'เข้าสู่ระบบแล้ว');\r\n  const panel=roleHome(result.user);\r\n  if(admin || form.dataset.portal==='teacher'){\r\n    const section=requestedRoute.split('/')[0];\r\n    navigate(section===panel?requestedRoute:panel);\r\n  }else navigate(register?'onboarding':next||panel);\r\n}\r\ndocument.addEventListener('submit',async e=>{const form=e.target;if(!['custom-form','join-form','auth-form'].includes(form.id))return;e.preventDefault();const b=form.querySelector('button[type=submit],button:not([type])'),feedback=form.querySelector('.form-feedback');if(b)b.disabled=true;if(feedback)feedback.textContent='';const values=Object.fromEntries(new FormData(form));try{if(form.id==='custom-form')await start({mode:'training',format:values.format,count:+values.count,skill:values.skill,disease:values.disease,difficulty:values.difficulty||undefined,timed:!!values.timed});else if(form.id==='join-form'){await api('/api/classes/join',{code:values.code});toast('เข้าร่วมห้องเรียนแล้ว');render()}else await submitAccount(form,values)}catch(err){if(feedback)feedback.textContent=err.message;else toast(err.message)}finally{if(b)b.disabled=false}});\r\nwindow.MCS={esc,icon,api,navigate,toast,date,confirmAction,heading,pill,notice,empty,btn,score,formats,modes,arenas,render,state,logged,start};\r\nwindow.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)});window.addEventListener('online',network);window.addEventListener('offline',network);\r\nlet identityVersion=0;\r\nconst authChannel=typeof BroadcastChannel==='function' && !document.getElementById('device-banner')?new BroadcastChannel('mcs-auth-state'):null;\r\nfunction replaceSession(user, notify=false){\r\n  const old=state.user;\r\n  if(old?.id!==user?.id || old?.role!==user?.role){\r\n    state.data=null;\r\n    state.session=null;\r\n    state.recoveryCode=null;\r\n    guideList=[];\r\n  }\r\n  state.user=user||null;\r\n  identityVersion++;\r\n  if(notify)authChannel?.postMessage('session-changed');\r\n}\r\nasync function refreshIdentity(){\r\n  const version=identityVersion;\r\n  try{\r\n    const {user}=await api('/api/me');\r\n    if(version!==identityVersion)return;\r\n    const changed=JSON.stringify(user||null)!==JSON.stringify(state.user);\r\n    if(changed)replaceSession(user);\r\n    if(changed||!state.meReady){state.meReady=true;render()}\r\n  }catch{\r\n    if(!state.meReady){state.meReady=true;render()}\r\n  }\r\n}\r\nif(authChannel)authChannel.onmessage=refreshIdentity;\r\nwindow.addEventListener('pageshow',e=>{if(e.persisted)refreshIdentity()});\r\ndocument.addEventListener('visibilitychange',()=>{if(!document.hidden && state.meReady)refreshIdentity()});\r\nrefreshIdentity();\r\n"],"/case-catalogue.json":["application/json; charset=utf-8","{\r\n \"version\": 1,\r\n \"clinicalBankVersion\": 2,\r\n \"locale\": \"th-TH\",\r\n \"sources\": [\r\n  {\r\n   \"id\": \"lab\",\r\n   \"title\": \"กรณีศึกษาปฏิบัติการโอสถกรรมศาสตร์ 2\",\r\n   \"pages\": 65,\r\n   \"coverageNote\": \"ตรวจ 65 หน้าโดยยึดเลขหน้า PDF แยกใบสั่งสองใบในหัวข้อความวิตกกังวลและสองสถานีย่อยในกุมารเวช พบ 34 กรณี/สถานีใน 11 หน่วย แต่ละรายการเป็นคำถามเรียนรู้ที่เขียนใหม่หนึ่งประเด็น สองรายการเว้นเฉลยเนื่องจากข้อมูลไม่พอหรือขัดแย้ง เนื้อหาที่สอดคล้องกับแหล่งอ้างอิงยังเป็นร่างรอตรวจสิทธิ์และการรับรองทางวิชาการ สถานีหน้า 36 มีเพียงคำสั่งงาน จึงนับเป็นหนึ่งสถานีที่กล่าวถึงและยังไม่ยืนยันว่าเป็นผู้ป่วยคนละรายกับเอกสารอื่น สถานี LabPT2 หน้า 36 ระบุว่าจะให้เวชระเบียนเพิ่มเติม แฟ้มสแกน 17 หน้าอาจเกี่ยวข้อง แต่ยังไม่มีหลักฐานยืนยันว่าเป็นแฟ้มที่ใช้กับสถานีนั้น\",\r\n   \"referenceSections\": [\r\n    {\r\n     \"pages\": \"1–2\",\r\n     \"topic\": \"หน้าปกและสารบัญ\",\r\n     \"reason\": \"ไม่ใช่กรณีผู้ป่วย เลขสารบัญอ้างหน้าพิมพ์ก่อนแทรกภาพบันทึกประกอบ\"\r\n    },\r\n    {\r\n     \"pages\": \"10–13\",\r\n     \"topic\": \"บันทึกประกอบกรณี LAB-04\",\r\n     \"reason\": \"วิเคราะห์ prolactin และยาในรายเดิม ไม่ใช่เคสใหม่และไม่ได้ถือเป็นเฉลยที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"15–21\",\r\n     \"topic\": \"บันทึกประกอบกรณี LAB-05\",\r\n     \"reason\": \"หน้าอภิปรายและติดตาม quetiapine/phenytoin จากใบสั่งเดียวกับหน้า 14\"\r\n    },\r\n    {\r\n     \"pages\": \"24–25\",\r\n     \"topic\": \"บันทึกประกอบกรณี LAB-06\",\r\n     \"reason\": \"โน้ตเขียนมือและข้อความเกี่ยวกับทางเลือก การติดตาม และอาการทางเพศของรายเดิม\"\r\n    },\r\n    {\r\n     \"pages\": \"27–28\",\r\n     \"topic\": \"บันทึกประกอบกรณี LAB-07\",\r\n     \"reason\": \"อภิปรายปฏิกิริยาของ lithium กับยาความดันหลายกลุ่มในเคสเดิม\"\r\n    },\r\n    {\r\n     \"pages\": \"39\",\r\n     \"topic\": \"บันทึกประกอบกรณี LAB-15\",\r\n     \"reason\": \"ภาพแบบประเมินและแนวคิดการช่วยเลิกบุหรี่ ไม่ใช่ผู้ป่วยเพิ่ม\"\r\n    },\r\n    {\r\n     \"pages\": \"53–54\",\r\n     \"topic\": \"คำชี้แจง Formal case presentation\",\r\n     \"reason\": \"รายชื่อการแบ่งกลุ่มซ้ำเป็นการมอบหมาย กรณีจริงเริ่มในหน้า 54\"\r\n    },\r\n    {\r\n     \"pages\": \"58\",\r\n     \"topic\": \"คำชี้แจง OC/HRT/โรคตา\",\r\n     \"reason\": \"รายละเอียดสถานีอยู่หน้า 59–60\"\r\n    },\r\n    {\r\n     \"pages\": \"61\",\r\n     \"topic\": \"คำชี้แจง SLE/BPH/ED\",\r\n     \"reason\": \"ชื่อหน่วยยังกล่าวถึง urinary incontinence แต่ไม่มีผู้ป่วยรายแยกในหน้าที่ตามมา\"\r\n    }\r\n   ],\r\n   \"unreadablePages\": [],\r\n   \"caseCount\": 34,\r\n   \"totalUnits\": 34\r\n  },\r\n  {\r\n   \"id\": \"cases\",\r\n   \"title\": \"เอกสารเคสฉบับสแกน\",\r\n   \"pages\": 17,\r\n   \"coverageNote\": \"ตรวจภาพทุกหน้า 1–17 พบเอกสารของการรับไว้รักษาครั้งเดียว ต้นฉบับเป็นแฟ้มเวชระเบียน ไม่มีข้อสอบหรือเฉลยต้นฉบับ การนับหกหน่วยหมายถึงหกคำถามที่แต่งขึ้นใหม่ในแฟ้มเดียว ภาวะเวอร์นิเกเป็นประเด็นวินิจฉัยแยกโรคสำหรับฝึกคิด ส่วนผลลัพธ์สุดท้ายและการวินิจฉัยยืนยันไม่มีในเอกสาร การเทียบหลักฐานนี้ยังรอผู้ตรวจวิชาการและการตรวจสิทธิ์ก่อนใช้กับผู้เรียน สถานี LabPT2 หน้า 36 ระบุว่าจะให้เวชระเบียนเพิ่มเติม แฟ้มสแกน 17 หน้าอาจเกี่ยวข้อง แต่ยังไม่มีหลักฐานยืนยันว่าเป็นแฟ้มที่ใช้กับสถานีนั้น\",\r\n   \"referenceSections\": [\r\n    {\r\n     \"pages\": \"1\",\r\n     \"topic\": \"หนังสือยินยอมเพื่อการบำบัดรักษา\",\r\n     \"reason\": \"แบบบริหารการรักษา แยกออกจากโจทย์ การยินยอมรับการรักษาไม่ใช่หลักฐานอนุญาตเผยแพร่เวชระเบียน\"\r\n    },\r\n    {\r\n     \"pages\": \"2\",\r\n     \"topic\": \"ตารางติดตามอาการถอนสุรา\",\r\n     \"reason\": \"ข้อมูลแนวโน้มในเคสเดียว ไม่เพิ่มจำนวนเคส และไม่แปลงผลเป็น CIWA-Ar\"\r\n    },\r\n    {\r\n     \"pages\": \"3–4\",\r\n     \"topic\": \"ใบคำสั่งยาติดตามและใบคำสั่งแรกรับ\",\r\n     \"reason\": \"ลำดับหน้ามีคำสั่งฉบับติดตามก่อนใบแรก จึงเทียบลำดับคำสั่งก่อนและหลังโดยไม่ถ่ายสำเนา\"\r\n    },\r\n    {\r\n     \"pages\": \"5\",\r\n     \"topic\": \"กราฟสัญญาณชีพ\",\r\n     \"reason\": \"ข้อมูลติดตามที่ใช้กับคะแนนอาการและระดับความรู้สึกตัว\"\r\n    },\r\n    {\r\n     \"pages\": \"6–8\",\r\n     \"topic\": \"ประวัติแรกเข้า สภาพจิต และการตรวจร่างกาย\",\r\n     \"reason\": \"หลักฐานอาการหลัก ปัจจัยเสี่ยง และสัญญาณที่ต้องคิดถึงสาเหตุร่วม\"\r\n    },\r\n    {\r\n     \"pages\": \"9\",\r\n     \"topic\": \"แบบประเมินบาดแผล\",\r\n     \"reason\": \"ไม่มีเคสบาดแผลแยก และไม่ใช้ภาพร่างเป็นภาพผู้ป่วย\"\r\n    },\r\n    {\r\n     \"pages\": \"10\",\r\n     \"topic\": \"บันทึกติดตามจากทีมแพทย์\",\r\n     \"reason\": \"ใช้แยกอาการที่รายงานจริงออกจากการรักษาที่วางแผน\"\r\n    },\r\n    {\r\n     \"pages\": \"11–12\",\r\n     \"topic\": \"ผลตรวจเคมีคลินิกและความสมบูรณ์ของเม็ดเลือด\",\r\n     \"reason\": \"ใช้เป็นบริบท ไม่มีหลักฐานวินิจฉัยตับวายจากผลเอนไซม์ตับเพียงอย่างเดียว ไม่คัดลอกค่าเฉพาะบุคคล\"\r\n    },\r\n    {\r\n     \"pages\": \"13–14\",\r\n     \"topic\": \"รายงานการพยาบาลตามเวร\",\r\n     \"reason\": \"เปรียบเทียบการเฝ้าระวังกับเหตุการณ์ที่เกิดจริง\"\r\n    },\r\n    {\r\n     \"pages\": \"15–16\",\r\n     \"topic\": \"ประวัติและการประเมินการดูแลตนเอง\",\r\n     \"reason\": \"ประกอบการประเมินความปลอดภัยและการเตรียมส่งต่อ ช่องแบบฟอร์มไม่ใช่ผลการจำหน่าย\"\r\n    },\r\n    {\r\n     \"pages\": \"17\",\r\n     \"topic\": \"แบบคัดกรองโรคร่วม\",\r\n     \"reason\": \"เป็นข้อมูลคัดกรองของการรับไว้รักษาครั้งเดียว ไม่มีข้อสอบหรือการวินิจฉัยโรคติดเชื้อใหม่\"\r\n    }\r\n   ],\r\n   \"unreadablePages\": [],\r\n   \"caseCount\": 6,\r\n   \"totalUnits\": 6,\r\n   \"distinctSourceCases\": 1\r\n  },\r\n  {\r\n   \"id\": \"ple\",\r\n   \"title\": \"แบบทดสอบความรู้วิชาชีพ PLE-CC1\",\r\n   \"pages\": 408,\r\n   \"coverageNote\": \"เลขหน้าเป็นหน้า PDF เริ่มปกที่หน้า 1 (เลขพิมพ์เนื้อหาช้ากว่า PDF 5 หน้า) กรณีเป็นงานเขียนใหม่ยึดหัวข้อและการตัดสินใจที่มีในหนังสือ บางเคสเขียนใหม่ให้มีข้อมูลหรือสัญญาณความเสี่ยงต่างจากต้นฉบับ จึงไม่ใช้ค้นเฉลยสอบเดิม หมวด referenceSections ระบุแบบฝึกวิชาชีพที่จัดกลุ่มและหน้าเฉลยที่ไม่นับเป็นเคสเพิ่ม ได้ตรวจภาพจริงของชุดโครงสร้าง 5 กลุ่ม รวม 21 หน้า ภาพของต้นฉบับอ่านได้และใช้ตรวจขอบเขต ร่างในกลุ่มนี้ยังไม่มีกุญแจคำตอบเพราะต้องจัดทำหรือขอสิทธิ์ใช้สื่อ และให้อาจารย์อิสระทวนการจับคู่ภาพกับตัวเลือกใหม่ก่อนเผยแพร่ อ้างอิงต่างประเทศใช้ยืนยันหลักการเท่านั้น ยังไม่มีการทวนโดยผู้เชี่ยวชาญหรือยืนยันสิทธิ์เผยแพร่เนื้อหาต้นฉบับ บทที่ 13–20 จัดทำกรณีใหม่สำหรับหัวข้อที่เลือกและดัชนีระดับหน้า/ช่วงข้อของแบบฝึกวิชาชีพทั้ง 278 ข้อ การระบุครบในดัชนีไม่เท่ากับการสร้างเคสใหม่ 278 เคสหรือทวนเฉลยเดิมทีละข้อ\",\r\n   \"referenceSections\": [\r\n    {\r\n     \"pages\": \"7, 9–10, 12–16\",\r\n     \"topic\": \"บท 1 · ข้อความรู้แทรกในบทความดัน ไขมัน หัวใจล้มเหลว และหลอดเลือดหัวใจ\",\r\n     \"reason\": \"กลไก โครงสร้าง การติดตามยา เภสัชจลนศาสตร์ และตัวชี้วัดจากบทเก่า แยกจากการตัดสินใจในแต่ละเคส\"\r\n    },\r\n    {\r\n     \"pages\": \"25–27, 30–37\",\r\n     \"topic\": \"บท 2 · ข้อ 7–16, 21–23, 27–29 และ 32–42\",\r\n     \"reason\": \"กลไกยาภูมิแพ้และยาสูด ฤทธิ์เสริม โครงสร้าง และการตรวจวิเคราะห์ รวมถึงตัวเลือกภาพ\"\r\n    },\r\n    {\r\n     \"pages\": \"48–61\",\r\n     \"topic\": \"บท 3 · ข้อคั่นระหว่างเคสและข้อ 35–40\",\r\n     \"reason\": \"กลไกยาทางเดินอาหาร แยกกลุ่มยาลดกรด ชนิดเกลือ โครงสร้างที่ต้องเห็นภาพ\"\r\n    },\r\n    {\r\n     \"pages\": \"71–85\",\r\n     \"topic\": \"บท 4 · คำถามความรู้ร่วม ข้อ 2–16, 21–23, 26–36, 39–40 และ 42–50\",\r\n     \"reason\": \"ผลไม่พึงประสงค์ องค์ประกอบยา วัคซีน สมุนไพร เคมียา และการวิเคราะห์ ให้ผู้เชี่ยวชาญตรวจภาพและใช้แนวทางติดเชื้อฉบับใหม่ก่อนแปลงข้อต้นทาง\"\r\n    },\r\n    {\r\n     \"pages\": \"92–104\",\r\n     \"topic\": \"บท 5 · ข้อ 1, 7, 10, 16, 19–28, 30–32 และ 36–40\",\r\n     \"reason\": \"เภสัชวิทยา เคมียาของยาลดน้ำตาล ยาไทรอยด์และยาลดน้ำหนัก รวมยาที่สถานะทะเบียนอาจเปลี่ยน\"\r\n    },\r\n    {\r\n     \"pages\": \"114–125\",\r\n     \"topic\": \"บท 6 · ข้อ 1–2, 7–11, 13–16, 18–38, 40\",\r\n     \"reason\": \"กระดูกพรุน เกาต์ รูมาตอยด์ ยาระงับปวด โครงสร้างยา และการติดตามความปลอดภัย แยกจากผู้ป่วยรายบุคคล\"\r\n    },\r\n    {\r\n     \"pages\": \"133–144\",\r\n     \"topic\": \"บท 7 · ข้อความรู้ร่วมและภาพประกอบ 2–3, 8–9, 11, 13, 16–17, 21–24, 26–27, 29–32, 35–36, 39–40\",\r\n     \"reason\": \"การจำแนกผื่น กลไกยา ความแรงยาทา รอยโรคและภาพโครงสร้าง ใช้การตรวจทางคลินิกเมื่อประเมินจริง\"\r\n    },\r\n    {\r\n     \"pages\": \"155–169\",\r\n     \"topic\": \"บท 8 · ข้อคั่นและข้อที่ต้องเห็นโครงสร้าง 3, 6–7, 10–13, 18, 20–22, 26–28, 35, 38–40\",\r\n     \"reason\": \"การเตรียมยาตา คำแนะนำใช้ยา หูคอจมูก เคมียาและเภสัชวิทยา ต้นฉบับใช้เลข 38 ซ้อนกันในสองกรณี\"\r\n    },\r\n    {\r\n     \"pages\": \"182–193\",\r\n     \"topic\": \"บท 9 · ข้อแทรกด้านกลไกและเภสัชวิทยา\",\r\n     \"reason\": \"ไมเกรน สารเสพติด การถอนยา ยานอนหลับ ยาสำหรับวิตกกังวล และยาต้านซึมเศร้า แยกทีละสถานการณ์เมื่อพบคนไข้คนละราย\"\r\n    },\r\n    {\r\n     \"pages\": \"208–218\",\r\n     \"topic\": \"บท 10 · ข้อแทรกด้านฮอร์โมน เภสัชเคมีและตำรับ\",\r\n     \"reason\": \"รวมยาคุมหลังคลอด รูปแบบฮอร์โมน ยาต้านอักเสบ สมุนไพร และการแก้ข้อบกพร่องของตำรับ ตัวเลขเก่าไม่ใช้กำหนดขนาดยา\"\r\n    },\r\n    {\r\n     \"pages\": \"226–244\",\r\n     \"topic\": \"บท 11 · ข้อ 1–2, 4–20, 25, 36–37 และภาพประกอบ\",\r\n     \"reason\": \"กดภูมิ แพ้ยา แพ้ข้าม เคมียา เหตุการณ์หลังรับวัคซีน และชนิดวัคซีน ตรวจภาพ/กำหนดการประเทศไทยฉบับปัจจุบันแยกกัน\"\r\n    },\r\n    {\r\n     \"pages\": \"262–273\",\r\n     \"topic\": \"บท 12 · ข้อคั่น 3–10, 13–37\",\r\n     \"reason\": \"การแปลค่าทางโลหิตวิทยา เหล็ก วิตามิน G6PD ธาลัสซีเมีย และภาวะซีดในโรคไต ต้องยืนยันหน่วยและภาพโครงสร้าง\"\r\n    },\r\n    {\r\n     \"pages\": \"1–5\",\r\n     \"topic\": \"ปก คำนำ กิตติกรรมประกาศ และสารบัญ\",\r\n     \"reason\": \"ใช้ตรวจที่มาและเลขพิมพ์ ไม่มีสถานการณ์ฝึก\"\r\n    },\r\n    {\r\n     \"pages\": \"17–23\",\r\n     \"topic\": \"บท 1 · คำอธิบาย/เฉลยเดิม\",\r\n     \"reason\": \"เอกสารใช้เตรียมสอบในอดีต ไม่ใช่แนวทางรักษาหรือกุญแจเฉลยสำหรับเคสใหม่ ไม่คัดลอกไปเผยแพร่\"\r\n    },\r\n    {\r\n     \"pages\": \"38–46\",\r\n     \"topic\": \"บท 2 · คำอธิบาย/เฉลยเดิม\",\r\n     \"reason\": \"เอกสารใช้เตรียมสอบในอดีต ไม่ใช่แนวทางรักษาหรือกุญแจเฉลยสำหรับเคสใหม่ ไม่คัดลอกไปเผยแพร่\"\r\n    },\r\n    {\r\n     \"pages\": \"62–69\",\r\n     \"topic\": \"บท 3 · คำอธิบาย/เฉลยเดิม\",\r\n     \"reason\": \"เอกสารใช้เตรียมสอบในอดีต ไม่ใช่แนวทางรักษาหรือกุญแจเฉลยสำหรับเคสใหม่ ไม่คัดลอกไปเผยแพร่\"\r\n    },\r\n    {\r\n     \"pages\": \"86–91\",\r\n     \"topic\": \"บท 4 · คำอธิบาย/เฉลยเดิม\",\r\n     \"reason\": \"เอกสารใช้เตรียมสอบในอดีต ไม่ใช่แนวทางรักษาหรือกุญแจเฉลยสำหรับเคสใหม่ ไม่คัดลอกไปเผยแพร่\"\r\n    },\r\n    {\r\n     \"pages\": \"105–113\",\r\n     \"topic\": \"บท 5 · คำอธิบาย/เฉลยเดิม\",\r\n     \"reason\": \"เอกสารใช้เตรียมสอบในอดีต ไม่ใช่แนวทางรักษาหรือกุญแจเฉลยสำหรับเคสใหม่ ไม่คัดลอกไปเผยแพร่\"\r\n    },\r\n    {\r\n     \"pages\": \"126–132\",\r\n     \"topic\": \"บท 6 · คำอธิบาย/เฉลยเดิม\",\r\n     \"reason\": \"เอกสารใช้เตรียมสอบในอดีต ไม่ใช่แนวทางรักษาหรือกุญแจเฉลยสำหรับเคสใหม่ ไม่คัดลอกไปเผยแพร่\"\r\n    },\r\n    {\r\n     \"pages\": \"145–154\",\r\n     \"topic\": \"บท 7 · คำอธิบาย/เฉลยเดิม\",\r\n     \"reason\": \"เอกสารใช้เตรียมสอบในอดีต ไม่ใช่แนวทางรักษาหรือกุญแจเฉลยสำหรับเคสใหม่ ไม่คัดลอกไปเผยแพร่\"\r\n    },\r\n    {\r\n     \"pages\": \"170–181\",\r\n     \"topic\": \"บท 8 · คำอธิบาย/เฉลยเดิม\",\r\n     \"reason\": \"เอกสารใช้เตรียมสอบในอดีต ไม่ใช่แนวทางรักษาหรือกุญแจเฉลยสำหรับเคสใหม่ ไม่คัดลอกไปเผยแพร่\"\r\n    },\r\n    {\r\n     \"pages\": \"194–207\",\r\n     \"topic\": \"บท 9 · คำอธิบาย/เฉลยเดิม\",\r\n     \"reason\": \"เอกสารใช้เตรียมสอบในอดีต ไม่ใช่แนวทางรักษาหรือกุญแจเฉลยสำหรับเคสใหม่ ไม่คัดลอกไปเผยแพร่\"\r\n    },\r\n    {\r\n     \"pages\": \"219–225\",\r\n     \"topic\": \"บท 10 · คำอธิบาย/เฉลยเดิม\",\r\n     \"reason\": \"เอกสารใช้เตรียมสอบในอดีต ไม่ใช่แนวทางรักษาหรือกุญแจเฉลยสำหรับเคสใหม่ ไม่คัดลอกไปเผยแพร่\"\r\n    },\r\n    {\r\n     \"pages\": \"245–261\",\r\n     \"topic\": \"บท 11 · คำอธิบาย/เฉลยเดิม\",\r\n     \"reason\": \"เอกสารใช้เตรียมสอบในอดีต ไม่ใช่แนวทางรักษาหรือกุญแจเฉลยสำหรับเคสใหม่ ไม่คัดลอกไปเผยแพร่\"\r\n    },\r\n    {\r\n     \"pages\": \"274–283\",\r\n     \"topic\": \"บท 12 · คำอธิบาย/เฉลยเดิม\",\r\n     \"reason\": \"เอกสารใช้เตรียมสอบในอดีต ไม่ใช่แนวทางรักษาหรือกุญแจเฉลยสำหรับเคสใหม่ ไม่คัดลอกไปเผยแพร่\"\r\n    },\r\n    {\r\n     \"pages\": \"284\",\r\n     \"topic\": \"บท 13 ยาเตรียมรูปแบบของแข็ง ข้อ 1–4\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"285\",\r\n     \"topic\": \"บท 13 ยาเตรียมรูปแบบของแข็ง ข้อ 5–9\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"286\",\r\n     \"topic\": \"บท 13 ยาเตรียมรูปแบบของแข็ง ข้อ 10–13\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"287\",\r\n     \"topic\": \"บท 13 ยาเตรียมรูปแบบของแข็ง ข้อ 14–18\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"288\",\r\n     \"topic\": \"บท 13 ยาเตรียมรูปแบบของแข็ง ข้อ 19–22\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"289\",\r\n     \"topic\": \"บท 13 ยาเตรียมรูปแบบของแข็ง ข้อ 23–26\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"290\",\r\n     \"topic\": \"บท 13 ยาเตรียมรูปแบบของแข็ง ข้อ 27–31\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"291\",\r\n     \"topic\": \"บท 13 ยาเตรียมรูปแบบของแข็ง ข้อ 32–35\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"292\",\r\n     \"topic\": \"บท 13 ยาเตรียมรูปแบบของแข็ง ข้อ 36–39\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"293\",\r\n     \"topic\": \"บท 13 ยาเตรียมรูปแบบของแข็ง ข้อ 40\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"294–299\",\r\n     \"topic\": \"บท 13 เฉลยและคำอธิบายเดิม ข้อ 1–40\",\r\n     \"reason\": \"ใช้ยืนยันหัวข้อในการออกแบบร่างใหม่ การมีเฉลยของนักศึกษาในเล่มเก่าไม่รับรองความถูกต้องตามแนวทางหรือกฎหมายปัจจุบัน\"\r\n    },\r\n    {\r\n     \"pages\": \"300\",\r\n     \"topic\": \"บท 14 ยาเตรียมรูปแบบของเหลว ข้อ 1–4\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"301\",\r\n     \"topic\": \"บท 14 ยาเตรียมรูปแบบของเหลว ข้อ 5–7\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"302\",\r\n     \"topic\": \"บท 14 ยาเตรียมรูปแบบของเหลว ข้อ 8–11\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"303\",\r\n     \"topic\": \"บท 14 ยาเตรียมรูปแบบของเหลว ข้อ 12–14\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"304\",\r\n     \"topic\": \"บท 14 ยาเตรียมรูปแบบของเหลว ข้อ 15–18\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"305\",\r\n     \"topic\": \"บท 14 ยาเตรียมรูปแบบของเหลว ข้อ 19–20\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"306\",\r\n     \"topic\": \"บท 14 ยาเตรียมรูปแบบของเหลว ข้อ 21–23\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"307\",\r\n     \"topic\": \"บท 14 ยาเตรียมรูปแบบของเหลว ข้อ 24–26\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"308\",\r\n     \"topic\": \"บท 14 ยาเตรียมรูปแบบของเหลว ข้อ 27–28\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"309\",\r\n     \"topic\": \"บท 14 ยาเตรียมรูปแบบของเหลว ข้อ 29–32\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"310\",\r\n     \"topic\": \"บท 14 ยาเตรียมรูปแบบของเหลว ข้อ 33–35\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"311\",\r\n     \"topic\": \"บท 14 ยาเตรียมรูปแบบของเหลว ข้อ 36–37\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"312\",\r\n     \"topic\": \"บท 14 ยาเตรียมรูปแบบของเหลว ข้อ 38–40\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"313–317\",\r\n     \"topic\": \"บท 14 เฉลยและคำอธิบายเดิม ข้อ 1–40\",\r\n     \"reason\": \"ใช้ยืนยันหัวข้อในการออกแบบร่างใหม่ การมีเฉลยของนักศึกษาในเล่มเก่าไม่รับรองความถูกต้องตามแนวทางหรือกฎหมายปัจจุบัน\"\r\n    },\r\n    {\r\n     \"pages\": \"318\",\r\n     \"topic\": \"บท 15 ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 1–3\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"319\",\r\n     \"topic\": \"บท 15 ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 4–5\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"320\",\r\n     \"topic\": \"บท 15 ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 6–8\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"321\",\r\n     \"topic\": \"บท 15 ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 9–12\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"322\",\r\n     \"topic\": \"บท 15 ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 13–16\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"323\",\r\n     \"topic\": \"บท 15 ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 17–19\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"324\",\r\n     \"topic\": \"บท 15 ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 20–23\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"325\",\r\n     \"topic\": \"บท 15 ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 24–27\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"326\",\r\n     \"topic\": \"บท 15 ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 28–31\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"327\",\r\n     \"topic\": \"บท 15 ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 32–33\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"328\",\r\n     \"topic\": \"บท 15 ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 34–36\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"329\",\r\n     \"topic\": \"บท 15 ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 37–38\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"331\",\r\n     \"topic\": \"บท 15 ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 39\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"332–345\",\r\n     \"topic\": \"บท 15 เฉลยและคำอธิบายเดิม ข้อ 1–39\",\r\n     \"reason\": \"ใช้ยืนยันหัวข้อในการออกแบบร่างใหม่ การมีเฉลยของนักศึกษาในเล่มเก่าไม่รับรองความถูกต้องตามแนวทางหรือกฎหมายปัจจุบัน\"\r\n    },\r\n    {\r\n     \"pages\": \"346\",\r\n     \"topic\": \"บท 16 เภสัชวิเคราะห์และการตรวจสอบความใช้ได้ของวิธี ข้อ 1–3\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"347\",\r\n     \"topic\": \"บท 16 เภสัชวิเคราะห์และการตรวจสอบความใช้ได้ของวิธี ข้อ 4–7\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"348\",\r\n     \"topic\": \"บท 16 เภสัชวิเคราะห์และการตรวจสอบความใช้ได้ของวิธี ข้อ 8–11\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"349\",\r\n     \"topic\": \"บท 16 เภสัชวิเคราะห์และการตรวจสอบความใช้ได้ของวิธี ข้อ 12–15\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"350\",\r\n     \"topic\": \"บท 16 เภสัชวิเคราะห์และการตรวจสอบความใช้ได้ของวิธี ข้อ 16–17\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"351\",\r\n     \"topic\": \"บท 16 เภสัชวิเคราะห์และการตรวจสอบความใช้ได้ของวิธี ข้อ 18–19\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"352\",\r\n     \"topic\": \"บท 16 เภสัชวิเคราะห์และการตรวจสอบความใช้ได้ของวิธี ข้อ 20–22\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"353\",\r\n     \"topic\": \"บท 16 เภสัชวิเคราะห์และการตรวจสอบความใช้ได้ของวิธี ข้อ 23–25\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"354\",\r\n     \"topic\": \"บท 16 เภสัชวิเคราะห์และการตรวจสอบความใช้ได้ของวิธี ข้อ 26–29\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"355\",\r\n     \"topic\": \"บท 16 เภสัชวิเคราะห์และการตรวจสอบความใช้ได้ของวิธี ข้อ 30–34\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"356\",\r\n     \"topic\": \"บท 16 เภสัชวิเคราะห์และการตรวจสอบความใช้ได้ของวิธี ข้อ 35–38\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"357\",\r\n     \"topic\": \"บท 16 เภสัชวิเคราะห์และการตรวจสอบความใช้ได้ของวิธี ข้อ 39\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"358–359\",\r\n     \"topic\": \"บท 16 เฉลยและคำอธิบายเดิม ข้อ 1–39\",\r\n     \"reason\": \"ใช้ยืนยันหัวข้อในการออกแบบร่างใหม่ การมีเฉลยของนักศึกษาในเล่มเก่าไม่รับรองความถูกต้องตามแนวทางหรือกฎหมายปัจจุบัน\"\r\n    },\r\n    {\r\n     \"pages\": \"360\",\r\n     \"topic\": \"บท 17 เภสัชเวทและสมุนไพร ข้อ 1–5\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"361\",\r\n     \"topic\": \"บท 17 เภสัชเวทและสมุนไพร ข้อ 6–10\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"362\",\r\n     \"topic\": \"บท 17 เภสัชเวทและสมุนไพร ข้อ 11–15\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"363\",\r\n     \"topic\": \"บท 17 เภสัชเวทและสมุนไพร ข้อ 16–20\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"364\",\r\n     \"topic\": \"บท 17 เภสัชเวทและสมุนไพร ข้อ 21–24\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"365\",\r\n     \"topic\": \"บท 17 เภสัชเวทและสมุนไพร ข้อ 25–29\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"366\",\r\n     \"topic\": \"บท 17 เภสัชเวทและสมุนไพร ข้อ 30–34\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"367\",\r\n     \"topic\": \"บท 17 เภสัชเวทและสมุนไพร ข้อ 35–39\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"368\",\r\n     \"topic\": \"บท 17 เภสัชเวทและสมุนไพร ข้อ 40\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"369–373\",\r\n     \"topic\": \"บท 17 เฉลยและคำอธิบายเดิม ข้อ 1–40\",\r\n     \"reason\": \"ใช้ยืนยันหัวข้อในการออกแบบร่างใหม่ การมีเฉลยของนักศึกษาในเล่มเก่าไม่รับรองความถูกต้องตามแนวทางหรือกฎหมายปัจจุบัน\"\r\n    },\r\n    {\r\n     \"pages\": \"374\",\r\n     \"topic\": \"บท 18 กฎหมายยาและวิชาชีพเภสัชกรรม ข้อ 1–5\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"375\",\r\n     \"topic\": \"บท 18 กฎหมายยาและวิชาชีพเภสัชกรรม ข้อ 6–9\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"376\",\r\n     \"topic\": \"บท 18 กฎหมายยาและวิชาชีพเภสัชกรรม ข้อ 10–13\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"377\",\r\n     \"topic\": \"บท 18 กฎหมายยาและวิชาชีพเภสัชกรรม ข้อ 14–17\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"378\",\r\n     \"topic\": \"บท 18 กฎหมายยาและวิชาชีพเภสัชกรรม ข้อ 18–20\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"379\",\r\n     \"topic\": \"บท 18 กฎหมายยาและวิชาชีพเภสัชกรรม ข้อ 21–24\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"380\",\r\n     \"topic\": \"บท 18 กฎหมายยาและวิชาชีพเภสัชกรรม ข้อ 25–28\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"381\",\r\n     \"topic\": \"บท 18 กฎหมายยาและวิชาชีพเภสัชกรรม ข้อ 29–32\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"382\",\r\n     \"topic\": \"บท 18 กฎหมายยาและวิชาชีพเภสัชกรรม ข้อ 33–36\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"383\",\r\n     \"topic\": \"บท 18 กฎหมายยาและวิชาชีพเภสัชกรรม ข้อ 37–40\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"384–388\",\r\n     \"topic\": \"บท 18 เฉลยและคำอธิบายเดิม ข้อ 1–40\",\r\n     \"reason\": \"ใช้ยืนยันหัวข้อในการออกแบบร่างใหม่ การมีเฉลยของนักศึกษาในเล่มเก่าไม่รับรองความถูกต้องตามแนวทางหรือกฎหมายปัจจุบัน\"\r\n    },\r\n    {\r\n     \"pages\": \"389\",\r\n     \"topic\": \"บท 19 ระเบียบวิธีวิจัยและสถิติ ข้อ 1–3\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"390\",\r\n     \"topic\": \"บท 19 ระเบียบวิธีวิจัยและสถิติ ข้อ 4–7\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"391\",\r\n     \"topic\": \"บท 19 ระเบียบวิธีวิจัยและสถิติ ข้อ 8–11\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"392\",\r\n     \"topic\": \"บท 19 ระเบียบวิธีวิจัยและสถิติ ข้อ 12–15\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"393\",\r\n     \"topic\": \"บท 19 ระเบียบวิธีวิจัยและสถิติ ข้อ 16–18\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"394\",\r\n     \"topic\": \"บท 19 ระเบียบวิธีวิจัยและสถิติ ข้อ 19–20\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"395–399\",\r\n     \"topic\": \"บท 19 เฉลยและคำอธิบายเดิม ข้อ 1–20\",\r\n     \"reason\": \"ใช้ยืนยันหัวข้อในการออกแบบร่างใหม่ การมีเฉลยของนักศึกษาในเล่มเก่าไม่รับรองความถูกต้องตามแนวทางหรือกฎหมายปัจจุบัน\"\r\n    },\r\n    {\r\n     \"pages\": \"400\",\r\n     \"topic\": \"บท 20 เภสัชจลนศาสตร์ ข้อ 1–4\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"401\",\r\n     \"topic\": \"บท 20 เภสัชจลนศาสตร์ ข้อ 5–9\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"402\",\r\n     \"topic\": \"บท 20 เภสัชจลนศาสตร์ ข้อ 10–13\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"403\",\r\n     \"topic\": \"บท 20 เภสัชจลนศาสตร์ ข้อ 14–17\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"404\",\r\n     \"topic\": \"บท 20 เภสัชจลนศาสตร์ ข้อ 18–20\",\r\n     \"reason\": \"ทะเบียนข้อสอบต้นทางโดยเลขข้อและหน้า ซึ่งรวมคำถามความรู้ ข้อคำนวณ และแบบจำลอง ไม่ใช่จำนวนผู้ป่วยหรือจำนวนข้อที่ผ่านการรับรอง\"\r\n    },\r\n    {\r\n     \"pages\": \"405–408\",\r\n     \"topic\": \"บท 20 เฉลยและคำอธิบายเดิม ข้อ 1–20\",\r\n     \"reason\": \"ใช้ยืนยันหัวข้อในการออกแบบร่างใหม่ การมีเฉลยของนักศึกษาในเล่มเก่าไม่รับรองความถูกต้องตามแนวทางหรือกฎหมายปัจจุบัน\"\r\n    }\r\n   ],\r\n   \"unreadablePages\": [],\r\n   \"caseCount\": 169,\r\n   \"totalUnits\": 169,\r\n   \"questionIndex\": {\r\n    \"total\": 765,\r\n    \"chapters\": [\r\n     {\r\n      \"number\": 1,\r\n      \"count\": 40,\r\n      \"rows\": [\r\n       {\r\n        \"page\": \"6\",\r\n        \"items\": \"ความดันโลหิตสูง ข้อ 1–3\"\r\n       },\r\n       {\r\n        \"page\": \"7\",\r\n        \"items\": \"ความดันโลหิตสูง 4–7\"\r\n       },\r\n       {\r\n        \"page\": \"8\",\r\n        \"items\": \"ความดันโลหิตสูง 8–10 และไขมัน 1\"\r\n       },\r\n       {\r\n        \"page\": \"9\",\r\n        \"items\": \"ไขมัน 2–5\"\r\n       },\r\n       {\r\n        \"page\": \"10\",\r\n        \"items\": \"ไขมัน 6–10\"\r\n       },\r\n       {\r\n        \"page\": \"11\",\r\n        \"items\": \"หัวใจล้มเหลว 1–3\"\r\n       },\r\n       {\r\n        \"page\": \"12\",\r\n        \"items\": \"หัวใจล้มเหลว 4–8\"\r\n       },\r\n       {\r\n        \"page\": \"13\",\r\n        \"items\": \"หัวใจล้มเหลว 9–10 และบทนำกรณีหลอดเลือดหัวใจ\"\r\n       },\r\n       {\r\n        \"page\": \"14\",\r\n        \"items\": \"หลอดเลือดหัวใจ 1–5\"\r\n       },\r\n       {\r\n        \"page\": \"15\",\r\n        \"items\": \"หลอดเลือดหัวใจ 6–9\"\r\n       },\r\n       {\r\n        \"page\": \"16\",\r\n        \"items\": \"หลอดเลือดหัวใจ 10\"\r\n       }\r\n      ]\r\n     },\r\n     {\r\n      \"number\": 2,\r\n      \"count\": 42,\r\n      \"rows\": [\r\n       {\r\n        \"page\": \"24\",\r\n        \"items\": \"ข้อ 1–3\"\r\n       },\r\n       {\r\n        \"page\": \"25\",\r\n        \"items\": \"ข้อ 4–7\"\r\n       },\r\n       {\r\n        \"page\": \"26\",\r\n        \"items\": \"ข้อ 8–11\"\r\n       },\r\n       {\r\n        \"page\": \"27\",\r\n        \"items\": \"ข้อ 12–15\"\r\n       },\r\n       {\r\n        \"page\": \"28\",\r\n        \"items\": \"ข้อ 16\"\r\n       },\r\n       {\r\n        \"page\": \"29\",\r\n        \"items\": \"ข้อ 17–18\"\r\n       },\r\n       {\r\n        \"page\": \"30\",\r\n        \"items\": \"ข้อ 19–22\"\r\n       },\r\n       {\r\n        \"page\": \"31\",\r\n        \"items\": \"ข้อ 23–24\"\r\n       },\r\n       {\r\n        \"page\": \"32\",\r\n        \"items\": \"ข้อ 25–28\"\r\n       },\r\n       {\r\n        \"page\": \"33\",\r\n        \"items\": \"ข้อ 29–31\"\r\n       },\r\n       {\r\n        \"page\": \"34\",\r\n        \"items\": \"ข้อ 32–36\"\r\n       },\r\n       {\r\n        \"page\": \"35\",\r\n        \"items\": \"ข้อ 37–39\"\r\n       },\r\n       {\r\n        \"page\": \"36\",\r\n        \"items\": \"ข้อ 40–41\"\r\n       },\r\n       {\r\n        \"page\": \"37\",\r\n        \"items\": \"ข้อ 42\"\r\n       }\r\n      ]\r\n     },\r\n     {\r\n      \"number\": 3,\r\n      \"count\": 40,\r\n      \"rows\": [\r\n       {\r\n        \"page\": \"47\",\r\n        \"items\": \"ข้อ 1–3\"\r\n       },\r\n       {\r\n        \"page\": \"48\",\r\n        \"items\": \"ข้อ 4–6\"\r\n       },\r\n       {\r\n        \"page\": \"49\",\r\n        \"items\": \"ข้อ 7–8\"\r\n       },\r\n       {\r\n        \"page\": \"50\",\r\n        \"items\": \"ข้อ 9–12\"\r\n       },\r\n       {\r\n        \"page\": \"51\",\r\n        \"items\": \"ข้อ 13–15\"\r\n       },\r\n       {\r\n        \"page\": \"52\",\r\n        \"items\": \"ข้อ 16–18\"\r\n       },\r\n       {\r\n        \"page\": \"53\",\r\n        \"items\": \"ข้อ 19–22\"\r\n       },\r\n       {\r\n        \"page\": \"54\",\r\n        \"items\": \"ข้อ 23–24\"\r\n       },\r\n       {\r\n        \"page\": \"55\",\r\n        \"items\": \"ข้อ 25–27\"\r\n       },\r\n       {\r\n        \"page\": \"56\",\r\n        \"items\": \"ข้อ 28–30\"\r\n       },\r\n       {\r\n        \"page\": \"57\",\r\n        \"items\": \"ข้อ 31–34\"\r\n       },\r\n       {\r\n        \"page\": \"58\",\r\n        \"items\": \"ข้อ 35–36\"\r\n       },\r\n       {\r\n        \"page\": \"59\",\r\n        \"items\": \"ข้อ 37–38\"\r\n       },\r\n       {\r\n        \"page\": \"60\",\r\n        \"items\": \"ข้อ 39\"\r\n       },\r\n       {\r\n        \"page\": \"61\",\r\n        \"items\": \"ข้อ 40\"\r\n       }\r\n      ]\r\n     },\r\n     {\r\n      \"number\": 4,\r\n      \"count\": 50,\r\n      \"rows\": [\r\n       {\r\n        \"page\": \"70\",\r\n        \"items\": \"ข้อ 1–2\"\r\n       },\r\n       {\r\n        \"page\": \"71\",\r\n        \"items\": \"ข้อ 3–6\"\r\n       },\r\n       {\r\n        \"page\": \"72\",\r\n        \"items\": \"ข้อ 7–10\"\r\n       },\r\n       {\r\n        \"page\": \"73\",\r\n        \"items\": \"ข้อ 11–13\"\r\n       },\r\n       {\r\n        \"page\": \"74\",\r\n        \"items\": \"ข้อ 14–16\"\r\n       },\r\n       {\r\n        \"page\": \"75\",\r\n        \"items\": \"ข้อ 17–19\"\r\n       },\r\n       {\r\n        \"page\": \"76\",\r\n        \"items\": \"ข้อ 20–22\"\r\n       },\r\n       {\r\n        \"page\": \"77\",\r\n        \"items\": \"ต่อจากข้อ 22; ข้อพิมพ์เลข 22 ซ้ำ (ตำแหน่งข้อ 23) และข้อ 24\"\r\n       },\r\n       {\r\n        \"page\": \"78\",\r\n        \"items\": \"ข้อ 25–29\"\r\n       },\r\n       {\r\n        \"page\": \"79\",\r\n        \"items\": \"ข้อ 30–33\"\r\n       },\r\n       {\r\n        \"page\": \"80\",\r\n        \"items\": \"ข้อ 34–37\"\r\n       },\r\n       {\r\n        \"page\": \"81\",\r\n        \"items\": \"ข้อ 38–41\"\r\n       },\r\n       {\r\n        \"page\": \"82\",\r\n        \"items\": \"ข้อ 42–44\"\r\n       },\r\n       {\r\n        \"page\": \"83\",\r\n        \"items\": \"ข้อ 45–47\"\r\n       },\r\n       {\r\n        \"page\": \"84\",\r\n        \"items\": \"ข้อ 48–50\"\r\n       },\r\n       {\r\n        \"page\": \"85\",\r\n        \"items\": \"ต่อเนื่องจากหน้าก่อน\"\r\n       }\r\n      ]\r\n     },\r\n     {\r\n      \"number\": 5,\r\n      \"count\": 40,\r\n      \"rows\": [\r\n       {\r\n        \"page\": \"92\",\r\n        \"items\": \"ข้อ 1–3\"\r\n       },\r\n       {\r\n        \"page\": \"93\",\r\n        \"items\": \"ข้อ 4–6\"\r\n       },\r\n       {\r\n        \"page\": \"94\",\r\n        \"items\": \"ข้อ 7–8\"\r\n       },\r\n       {\r\n        \"page\": \"95\",\r\n        \"items\": \"ข้อ 9–10\"\r\n       },\r\n       {\r\n        \"page\": \"96\",\r\n        \"items\": \"ข้อ 11–13\"\r\n       },\r\n       {\r\n        \"page\": \"97\",\r\n        \"items\": \"ข้อ 14–16\"\r\n       },\r\n       {\r\n        \"page\": \"98\",\r\n        \"items\": \"ข้อ 17–19\"\r\n       },\r\n       {\r\n        \"page\": \"99\",\r\n        \"items\": \"ข้อ 20–23\"\r\n       },\r\n       {\r\n        \"page\": \"100\",\r\n        \"items\": \"ข้อ 24–28\"\r\n       },\r\n       {\r\n        \"page\": \"101\",\r\n        \"items\": \"ข้อ 29–32\"\r\n       },\r\n       {\r\n        \"page\": \"102\",\r\n        \"items\": \"ข้อ 33–35\"\r\n       },\r\n       {\r\n        \"page\": \"103\",\r\n        \"items\": \"ข้อ 36–39\"\r\n       },\r\n       {\r\n        \"page\": \"104\",\r\n        \"items\": \"ข้อ 40\"\r\n       }\r\n      ]\r\n     },\r\n     {\r\n      \"number\": 6,\r\n      \"count\": 40,\r\n      \"rows\": [\r\n       {\r\n        \"page\": \"114\",\r\n        \"items\": \"ข้อ 1–3\"\r\n       },\r\n       {\r\n        \"page\": \"115\",\r\n        \"items\": \"ข้อ 4–7\"\r\n       },\r\n       {\r\n        \"page\": \"116\",\r\n        \"items\": \"ข้อ 8–12\"\r\n       },\r\n       {\r\n        \"page\": \"117\",\r\n        \"items\": \"ข้อ 13–16\"\r\n       },\r\n       {\r\n        \"page\": \"118\",\r\n        \"items\": \"ข้อ 17–20\"\r\n       },\r\n       {\r\n        \"page\": \"119\",\r\n        \"items\": \"ข้อ 21–25\"\r\n       },\r\n       {\r\n        \"page\": \"120\",\r\n        \"items\": \"ข้อ 26–27\"\r\n       },\r\n       {\r\n        \"page\": \"121\",\r\n        \"items\": \"ข้อ 28–30\"\r\n       },\r\n       {\r\n        \"page\": \"122\",\r\n        \"items\": \"ข้อ 31–32\"\r\n       },\r\n       {\r\n        \"page\": \"123\",\r\n        \"items\": \"ข้อ 33–36\"\r\n       },\r\n       {\r\n        \"page\": \"124\",\r\n        \"items\": \"ข้อ 37–39\"\r\n       },\r\n       {\r\n        \"page\": \"125\",\r\n        \"items\": \"ข้อ 40\"\r\n       }\r\n      ]\r\n     },\r\n     {\r\n      \"number\": 7,\r\n      \"count\": 40,\r\n      \"rows\": [\r\n       {\r\n        \"page\": \"133\",\r\n        \"items\": \"ข้อ 1–3\"\r\n       },\r\n       {\r\n        \"page\": \"134\",\r\n        \"items\": \"ข้อ 4–6\"\r\n       },\r\n       {\r\n        \"page\": \"135\",\r\n        \"items\": \"ข้อ 7–10\"\r\n       },\r\n       {\r\n        \"page\": \"136\",\r\n        \"items\": \"ข้อ 11–14\"\r\n       },\r\n       {\r\n        \"page\": \"137\",\r\n        \"items\": \"ข้อ 15–17\"\r\n       },\r\n       {\r\n        \"page\": \"138\",\r\n        \"items\": \"ข้อ 18–20\"\r\n       },\r\n       {\r\n        \"page\": \"139\",\r\n        \"items\": \"ข้อ 21–25\"\r\n       },\r\n       {\r\n        \"page\": \"140\",\r\n        \"items\": \"ข้อ 26–29\"\r\n       },\r\n       {\r\n        \"page\": \"141\",\r\n        \"items\": \"ข้อ 30–32\"\r\n       },\r\n       {\r\n        \"page\": \"142\",\r\n        \"items\": \"ข้อ 33–36\"\r\n       },\r\n       {\r\n        \"page\": \"143\",\r\n        \"items\": \"ข้อ 37–39\"\r\n       },\r\n       {\r\n        \"page\": \"144\",\r\n        \"items\": \"ข้อ 40\"\r\n       }\r\n      ]\r\n     },\r\n     {\r\n      \"number\": 8,\r\n      \"count\": 40,\r\n      \"rows\": [\r\n       {\r\n        \"page\": \"155\",\r\n        \"items\": \"ข้อ 1–3\"\r\n       },\r\n       {\r\n        \"page\": \"156\",\r\n        \"items\": \"ข้อ 4–6\"\r\n       },\r\n       {\r\n        \"page\": \"157\",\r\n        \"items\": \"ข้อ 7–8\"\r\n       },\r\n       {\r\n        \"page\": \"158\",\r\n        \"items\": \"ข้อ 9–12\"\r\n       },\r\n       {\r\n        \"page\": \"159\",\r\n        \"items\": \"ข้อ 13–16\"\r\n       },\r\n       {\r\n        \"page\": \"160\",\r\n        \"items\": \"ข้อ 17–19\"\r\n       },\r\n       {\r\n        \"page\": \"161\",\r\n        \"items\": \"ข้อ 20–22\"\r\n       },\r\n       {\r\n        \"page\": \"162\",\r\n        \"items\": \"ข้อ 23–25\"\r\n       },\r\n       {\r\n        \"page\": \"163\",\r\n        \"items\": \"ข้อ 26–28\"\r\n       },\r\n       {\r\n        \"page\": \"164\",\r\n        \"items\": \"ข้อ 29–30\"\r\n       },\r\n       {\r\n        \"page\": \"165\",\r\n        \"items\": \"ข้อ 31–32\"\r\n       },\r\n       {\r\n        \"page\": \"166\",\r\n        \"items\": \"ข้อ 33\"\r\n       },\r\n       {\r\n        \"page\": \"167\",\r\n        \"items\": \"ข้อ 34–36\"\r\n       },\r\n       {\r\n        \"page\": \"168\",\r\n        \"items\": \"ข้อ 37–38 และบทนำชุดข้อถัดไปที่พิมพ์ช่วง 38–39\"\r\n       },\r\n       {\r\n        \"page\": \"169\",\r\n        \"items\": \"ข้อ 39–40\"\r\n       }\r\n      ]\r\n     },\r\n     {\r\n      \"number\": 9,\r\n      \"count\": 40,\r\n      \"rows\": [\r\n       {\r\n        \"page\": \"182\",\r\n        \"items\": \"ข้อ 1–3\"\r\n       },\r\n       {\r\n        \"page\": \"183\",\r\n        \"items\": \"ข้อ 4–5\"\r\n       },\r\n       {\r\n        \"page\": \"184\",\r\n        \"items\": \"ข้อ 6–7\"\r\n       },\r\n       {\r\n        \"page\": \"185\",\r\n        \"items\": \"ข้อ 8–10\"\r\n       },\r\n       {\r\n        \"page\": \"186\",\r\n        \"items\": \"ข้อ 11–15\"\r\n       },\r\n       {\r\n        \"page\": \"187\",\r\n        \"items\": \"ข้อ 16–19\"\r\n       },\r\n       {\r\n        \"page\": \"188\",\r\n        \"items\": \"ข้อ 20–23\"\r\n       },\r\n       {\r\n        \"page\": \"189\",\r\n        \"items\": \"ข้อ 24–26\"\r\n       },\r\n       {\r\n        \"page\": \"190\",\r\n        \"items\": \"ข้อ 27–30\"\r\n       },\r\n       {\r\n        \"page\": \"191\",\r\n        \"items\": \"ข้อ 31–35\"\r\n       },\r\n       {\r\n        \"page\": \"192\",\r\n        \"items\": \"ข้อ 36–39\"\r\n       },\r\n       {\r\n        \"page\": \"193\",\r\n        \"items\": \"ข้อ 40\"\r\n       }\r\n      ]\r\n     },\r\n     {\r\n      \"number\": 10,\r\n      \"count\": 35,\r\n      \"rows\": [\r\n       {\r\n        \"page\": \"208\",\r\n        \"items\": \"ข้อ 1–4\"\r\n       },\r\n       {\r\n        \"page\": \"209\",\r\n        \"items\": \"ข้อ 5–8\"\r\n       },\r\n       {\r\n        \"page\": \"210\",\r\n        \"items\": \"ข้อ 9–12\"\r\n       },\r\n       {\r\n        \"page\": \"211\",\r\n        \"items\": \"ข้อ 13–15\"\r\n       },\r\n       {\r\n        \"page\": \"212\",\r\n        \"items\": \"ข้อ 16–20\"\r\n       },\r\n       {\r\n        \"page\": \"213\",\r\n        \"items\": \"ข้อ 21–23\"\r\n       },\r\n       {\r\n        \"page\": \"214\",\r\n        \"items\": \"ข้อ 24–27\"\r\n       },\r\n       {\r\n        \"page\": \"215\",\r\n        \"items\": \"ข้อ 28–29\"\r\n       },\r\n       {\r\n        \"page\": \"216\",\r\n        \"items\": \"ข้อ 30–31\"\r\n       },\r\n       {\r\n        \"page\": \"217\",\r\n        \"items\": \"ข้อ 32–34\"\r\n       },\r\n       {\r\n        \"page\": \"218\",\r\n        \"items\": \"ข้อ 35\"\r\n       }\r\n      ]\r\n     },\r\n     {\r\n      \"number\": 11,\r\n      \"count\": 40,\r\n      \"rows\": [\r\n       {\r\n        \"page\": \"226\",\r\n        \"items\": \"ข้อ 1–2\"\r\n       },\r\n       {\r\n        \"page\": \"227\",\r\n        \"items\": \"ข้อ 3–6\"\r\n       },\r\n       {\r\n        \"page\": \"228\",\r\n        \"items\": \"ข้อ 7–11\"\r\n       },\r\n       {\r\n        \"page\": \"229\",\r\n        \"items\": \"ข้อ 12–13\"\r\n       },\r\n       {\r\n        \"page\": \"230\",\r\n        \"items\": \"ข้อ 14–15\"\r\n       },\r\n       {\r\n        \"page\": \"231\",\r\n        \"items\": \"ข้อ 16–17\"\r\n       },\r\n       {\r\n        \"page\": \"232\",\r\n        \"items\": \"ข้อ 18\"\r\n       },\r\n       {\r\n        \"page\": \"233\",\r\n        \"items\": \"ข้อ 19–20\"\r\n       },\r\n       {\r\n        \"page\": \"234\",\r\n        \"items\": \"ข้อ 21\"\r\n       },\r\n       {\r\n        \"page\": \"235\",\r\n        \"items\": \"ข้อ 22\"\r\n       },\r\n       {\r\n        \"page\": \"236\",\r\n        \"items\": \"ข้อ 23\"\r\n       },\r\n       {\r\n        \"page\": \"237\",\r\n        \"items\": \"ข้อ 24\"\r\n       },\r\n       {\r\n        \"page\": \"238\",\r\n        \"items\": \"ข้อ 25–26\"\r\n       },\r\n       {\r\n        \"page\": \"239\",\r\n        \"items\": \"ข้อ 27–29\"\r\n       },\r\n       {\r\n        \"page\": \"240\",\r\n        \"items\": \"ข้อ 30–32\"\r\n       },\r\n       {\r\n        \"page\": \"241\",\r\n        \"items\": \"ข้อ 33–34\"\r\n       },\r\n       {\r\n        \"page\": \"242\",\r\n        \"items\": \"ข้อ 35–37\"\r\n       },\r\n       {\r\n        \"page\": \"243\",\r\n        \"items\": \"ข้อ 38–39 (ข้อ 39 มีสถานการณ์ย่อย 2 ส่วน)\"\r\n       },\r\n       {\r\n        \"page\": \"244\",\r\n        \"items\": \"ข้อ 40\"\r\n       }\r\n      ]\r\n     },\r\n     {\r\n      \"number\": 12,\r\n      \"count\": 40,\r\n      \"rows\": [\r\n       {\r\n        \"page\": \"262\",\r\n        \"items\": \"ข้อ 1–2\"\r\n       },\r\n       {\r\n        \"page\": \"263\",\r\n        \"items\": \"ข้อ 3–7\"\r\n       },\r\n       {\r\n        \"page\": \"264\",\r\n        \"items\": \"ข้อ 8–10\"\r\n       },\r\n       {\r\n        \"page\": \"265\",\r\n        \"items\": \"ข้อ 11–13\"\r\n       },\r\n       {\r\n        \"page\": \"266\",\r\n        \"items\": \"ข้อ 14–17\"\r\n       },\r\n       {\r\n        \"page\": \"267\",\r\n        \"items\": \"ข้อ 18–21\"\r\n       },\r\n       {\r\n        \"page\": \"268\",\r\n        \"items\": \"ข้อ 22–24\"\r\n       },\r\n       {\r\n        \"page\": \"269\",\r\n        \"items\": \"ข้อ 25–27\"\r\n       },\r\n       {\r\n        \"page\": \"270\",\r\n        \"items\": \"ข้อ 28–32\"\r\n       },\r\n       {\r\n        \"page\": \"271\",\r\n        \"items\": \"ข้อ 33–36\"\r\n       },\r\n       {\r\n        \"page\": \"272\",\r\n        \"items\": \"ข้อ 37–39\"\r\n       },\r\n       {\r\n        \"page\": \"273\",\r\n        \"items\": \"ข้อ 40\"\r\n       }\r\n      ]\r\n     },\r\n     {\r\n      \"number\": 13,\r\n      \"count\": 40,\r\n      \"rows\": [\r\n       {\r\n        \"page\": \"284\",\r\n        \"items\": \"ยาเตรียมรูปแบบของแข็ง ข้อ 1–4\"\r\n       },\r\n       {\r\n        \"page\": \"285\",\r\n        \"items\": \"ยาเตรียมรูปแบบของแข็ง ข้อ 5–9\"\r\n       },\r\n       {\r\n        \"page\": \"286\",\r\n        \"items\": \"ยาเตรียมรูปแบบของแข็ง ข้อ 10–13\"\r\n       },\r\n       {\r\n        \"page\": \"287\",\r\n        \"items\": \"ยาเตรียมรูปแบบของแข็ง ข้อ 14–18\"\r\n       },\r\n       {\r\n        \"page\": \"288\",\r\n        \"items\": \"ยาเตรียมรูปแบบของแข็ง ข้อ 19–22\"\r\n       },\r\n       {\r\n        \"page\": \"289\",\r\n        \"items\": \"ยาเตรียมรูปแบบของแข็ง ข้อ 23–26\"\r\n       },\r\n       {\r\n        \"page\": \"290\",\r\n        \"items\": \"ยาเตรียมรูปแบบของแข็ง ข้อ 27–31\"\r\n       },\r\n       {\r\n        \"page\": \"291\",\r\n        \"items\": \"ยาเตรียมรูปแบบของแข็ง ข้อ 32–35\"\r\n       },\r\n       {\r\n        \"page\": \"292\",\r\n        \"items\": \"ยาเตรียมรูปแบบของแข็ง ข้อ 36–39\"\r\n       },\r\n       {\r\n        \"page\": \"293\",\r\n        \"items\": \"ยาเตรียมรูปแบบของแข็ง ข้อ 40\"\r\n       }\r\n      ]\r\n     },\r\n     {\r\n      \"number\": 14,\r\n      \"count\": 40,\r\n      \"rows\": [\r\n       {\r\n        \"page\": \"300\",\r\n        \"items\": \"ยาเตรียมรูปแบบของเหลว ข้อ 1–4\"\r\n       },\r\n       {\r\n        \"page\": \"301\",\r\n        \"items\": \"ยาเตรียมรูปแบบของเหลว ข้อ 5–7\"\r\n       },\r\n       {\r\n        \"page\": \"302\",\r\n        \"items\": \"ยาเตรียมรูปแบบของเหลว ข้อ 8–11\"\r\n       },\r\n       {\r\n        \"page\": \"303\",\r\n        \"items\": \"ยาเตรียมรูปแบบของเหลว ข้อ 12–14\"\r\n       },\r\n       {\r\n        \"page\": \"304\",\r\n        \"items\": \"ยาเตรียมรูปแบบของเหลว ข้อ 15–18\"\r\n       },\r\n       {\r\n        \"page\": \"305\",\r\n        \"items\": \"ยาเตรียมรูปแบบของเหลว ข้อ 19–20\"\r\n       },\r\n       {\r\n        \"page\": \"306\",\r\n        \"items\": \"ยาเตรียมรูปแบบของเหลว ข้อ 21–23\"\r\n       },\r\n       {\r\n        \"page\": \"307\",\r\n        \"items\": \"ยาเตรียมรูปแบบของเหลว ข้อ 24–26\"\r\n       },\r\n       {\r\n        \"page\": \"308\",\r\n        \"items\": \"ยาเตรียมรูปแบบของเหลว ข้อ 27–28\"\r\n       },\r\n       {\r\n        \"page\": \"309\",\r\n        \"items\": \"ยาเตรียมรูปแบบของเหลว ข้อ 29–32\"\r\n       },\r\n       {\r\n        \"page\": \"310\",\r\n        \"items\": \"ยาเตรียมรูปแบบของเหลว ข้อ 33–35\"\r\n       },\r\n       {\r\n        \"page\": \"311\",\r\n        \"items\": \"ยาเตรียมรูปแบบของเหลว ข้อ 36–37\"\r\n       },\r\n       {\r\n        \"page\": \"312\",\r\n        \"items\": \"ยาเตรียมรูปแบบของเหลว ข้อ 38–40\"\r\n       }\r\n      ]\r\n     },\r\n     {\r\n      \"number\": 15,\r\n      \"count\": 39,\r\n      \"rows\": [\r\n       {\r\n        \"page\": \"318\",\r\n        \"items\": \"ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 1–3\"\r\n       },\r\n       {\r\n        \"page\": \"319\",\r\n        \"items\": \"ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 4–5\"\r\n       },\r\n       {\r\n        \"page\": \"320\",\r\n        \"items\": \"ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 6–8\"\r\n       },\r\n       {\r\n        \"page\": \"321\",\r\n        \"items\": \"ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 9–12\"\r\n       },\r\n       {\r\n        \"page\": \"322\",\r\n        \"items\": \"ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 13–16\"\r\n       },\r\n       {\r\n        \"page\": \"323\",\r\n        \"items\": \"ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 17–19\"\r\n       },\r\n       {\r\n        \"page\": \"324\",\r\n        \"items\": \"ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 20–23\"\r\n       },\r\n       {\r\n        \"page\": \"325\",\r\n        \"items\": \"ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 24–27\"\r\n       },\r\n       {\r\n        \"page\": \"326\",\r\n        \"items\": \"ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 28–31\"\r\n       },\r\n       {\r\n        \"page\": \"327\",\r\n        \"items\": \"ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 32–33\"\r\n       },\r\n       {\r\n        \"page\": \"328\",\r\n        \"items\": \"ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 34–36\"\r\n       },\r\n       {\r\n        \"page\": \"329\",\r\n        \"items\": \"ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 37–38\"\r\n       },\r\n       {\r\n        \"page\": \"331\",\r\n        \"items\": \"ยากึ่งแข็ง ยาปราศจากเชื้อและระบบนำส่งยา ข้อ 39\"\r\n       }\r\n      ]\r\n     },\r\n     {\r\n      \"number\": 16,\r\n      \"count\": 39,\r\n      \"rows\": [\r\n       {\r\n        \"page\": \"346\",\r\n        \"items\": \"เภสัชวิเคราะห์และการตรวจสอบความใช้ได้ของวิธี ข้อ 1–3\"\r\n       },\r\n       {\r\n        \"page\": \"347\",\r\n        \"items\": \"เภสัชวิเคราะห์และการตรวจสอบความใช้ได้ของวิธี ข้อ 4–7\"\r\n       },\r\n       {\r\n        \"page\": \"348\",\r\n        \"items\": \"เภสัชวิเคราะห์และการตรวจสอบความใช้ได้ของวิธี ข้อ 8–11\"\r\n       },\r\n       {\r\n        \"page\": \"349\",\r\n        \"items\": \"เภสัชวิเคราะห์และการตรวจสอบความใช้ได้ของวิธี ข้อ 12–15\"\r\n       },\r\n       {\r\n        \"page\": \"350\",\r\n        \"items\": \"เภสัชวิเคราะห์และการตรวจสอบความใช้ได้ของวิธี ข้อ 16–17\"\r\n       },\r\n       {\r\n        \"page\": \"351\",\r\n        \"items\": \"เภสัชวิเคราะห์และการตรวจสอบความใช้ได้ของวิธี ข้อ 18–19\"\r\n       },\r\n       {\r\n        \"page\": \"352\",\r\n        \"items\": \"เภสัชวิเคราะห์และการตรวจสอบความใช้ได้ของวิธี ข้อ 20–22\"\r\n       },\r\n       {\r\n        \"page\": \"353\",\r\n        \"items\": \"เภสัชวิเคราะห์และการตรวจสอบความใช้ได้ของวิธี ข้อ 23–25\"\r\n       },\r\n       {\r\n        \"page\": \"354\",\r\n        \"items\": \"เภสัชวิเคราะห์และการตรวจสอบความใช้ได้ของวิธี ข้อ 26–29\"\r\n       },\r\n       {\r\n        \"page\": \"355\",\r\n        \"items\": \"เภสัชวิเคราะห์และการตรวจสอบความใช้ได้ของวิธี ข้อ 30–34\"\r\n       },\r\n       {\r\n        \"page\": \"356\",\r\n        \"items\": \"เภสัชวิเคราะห์และการตรวจสอบความใช้ได้ของวิธี ข้อ 35–38\"\r\n       },\r\n       {\r\n        \"page\": \"357\",\r\n        \"items\": \"เภสัชวิเคราะห์และการตรวจสอบความใช้ได้ของวิธี ข้อ 39\"\r\n       }\r\n      ]\r\n     },\r\n     {\r\n      \"number\": 17,\r\n      \"count\": 40,\r\n      \"rows\": [\r\n       {\r\n        \"page\": \"360\",\r\n        \"items\": \"เภสัชเวทและสมุนไพร ข้อ 1–5\"\r\n       },\r\n       {\r\n        \"page\": \"361\",\r\n        \"items\": \"เภสัชเวทและสมุนไพร ข้อ 6–10\"\r\n       },\r\n       {\r\n        \"page\": \"362\",\r\n        \"items\": \"เภสัชเวทและสมุนไพร ข้อ 11–15\"\r\n       },\r\n       {\r\n        \"page\": \"363\",\r\n        \"items\": \"เภสัชเวทและสมุนไพร ข้อ 16–20\"\r\n       },\r\n       {\r\n        \"page\": \"364\",\r\n        \"items\": \"เภสัชเวทและสมุนไพร ข้อ 21–24\"\r\n       },\r\n       {\r\n        \"page\": \"365\",\r\n        \"items\": \"เภสัชเวทและสมุนไพร ข้อ 25–29\"\r\n       },\r\n       {\r\n        \"page\": \"366\",\r\n        \"items\": \"เภสัชเวทและสมุนไพร ข้อ 30–34\"\r\n       },\r\n       {\r\n        \"page\": \"367\",\r\n        \"items\": \"เภสัชเวทและสมุนไพร ข้อ 35–39\"\r\n       },\r\n       {\r\n        \"page\": \"368\",\r\n        \"items\": \"เภสัชเวทและสมุนไพร ข้อ 40\"\r\n       }\r\n      ]\r\n     },\r\n     {\r\n      \"number\": 18,\r\n      \"count\": 40,\r\n      \"rows\": [\r\n       {\r\n        \"page\": \"374\",\r\n        \"items\": \"กฎหมายยาและวิชาชีพเภสัชกรรม ข้อ 1–5\"\r\n       },\r\n       {\r\n        \"page\": \"375\",\r\n        \"items\": \"กฎหมายยาและวิชาชีพเภสัชกรรม ข้อ 6–9\"\r\n       },\r\n       {\r\n        \"page\": \"376\",\r\n        \"items\": \"กฎหมายยาและวิชาชีพเภสัชกรรม ข้อ 10–13\"\r\n       },\r\n       {\r\n        \"page\": \"377\",\r\n        \"items\": \"กฎหมายยาและวิชาชีพเภสัชกรรม ข้อ 14–17\"\r\n       },\r\n       {\r\n        \"page\": \"378\",\r\n        \"items\": \"กฎหมายยาและวิชาชีพเภสัชกรรม ข้อ 18–20\"\r\n       },\r\n       {\r\n        \"page\": \"379\",\r\n        \"items\": \"กฎหมายยาและวิชาชีพเภสัชกรรม ข้อ 21–24\"\r\n       },\r\n       {\r\n        \"page\": \"380\",\r\n        \"items\": \"กฎหมายยาและวิชาชีพเภสัชกรรม ข้อ 25–28\"\r\n       },\r\n       {\r\n        \"page\": \"381\",\r\n        \"items\": \"กฎหมายยาและวิชาชีพเภสัชกรรม ข้อ 29–32\"\r\n       },\r\n       {\r\n        \"page\": \"382\",\r\n        \"items\": \"กฎหมายยาและวิชาชีพเภสัชกรรม ข้อ 33–36\"\r\n       },\r\n       {\r\n        \"page\": \"383\",\r\n        \"items\": \"กฎหมายยาและวิชาชีพเภสัชกรรม ข้อ 37–40\"\r\n       }\r\n      ]\r\n     },\r\n     {\r\n      \"number\": 19,\r\n      \"count\": 20,\r\n      \"rows\": [\r\n       {\r\n        \"page\": \"389\",\r\n        \"items\": \"ระเบียบวิธีวิจัยและสถิติ ข้อ 1–3\"\r\n       },\r\n       {\r\n        \"page\": \"390\",\r\n        \"items\": \"ระเบียบวิธีวิจัยและสถิติ ข้อ 4–7\"\r\n       },\r\n       {\r\n        \"page\": \"391\",\r\n        \"items\": \"ระเบียบวิธีวิจัยและสถิติ ข้อ 8–11\"\r\n       },\r\n       {\r\n        \"page\": \"392\",\r\n        \"items\": \"ระเบียบวิธีวิจัยและสถิติ ข้อ 12–15\"\r\n       },\r\n       {\r\n        \"page\": \"393\",\r\n        \"items\": \"ระเบียบวิธีวิจัยและสถิติ ข้อ 16–18\"\r\n       },\r\n       {\r\n        \"page\": \"394\",\r\n        \"items\": \"ระเบียบวิธีวิจัยและสถิติ ข้อ 19–20\"\r\n       }\r\n      ]\r\n     },\r\n     {\r\n      \"number\": 20,\r\n      \"count\": 20,\r\n      \"rows\": [\r\n       {\r\n        \"page\": \"400\",\r\n        \"items\": \"เภสัชจลนศาสตร์ ข้อ 1–4\"\r\n       },\r\n       {\r\n        \"page\": \"401\",\r\n        \"items\": \"เภสัชจลนศาสตร์ ข้อ 5–9\"\r\n       },\r\n       {\r\n        \"page\": \"402\",\r\n        \"items\": \"เภสัชจลนศาสตร์ ข้อ 10–13\"\r\n       },\r\n       {\r\n        \"page\": \"403\",\r\n        \"items\": \"เภสัชจลนศาสตร์ ข้อ 14–17\"\r\n       },\r\n       {\r\n        \"page\": \"404\",\r\n        \"items\": \"เภสัชจลนศาสตร์ ข้อ 18–20\"\r\n       }\r\n      ]\r\n     }\r\n    ]\r\n   }\r\n  },\r\n  {\r\n   \"id\": \"skills\",\r\n   \"title\": \"คู่มือทักษะสมรรถนะร่วม พ.ศ. 2562\",\r\n   \"pages\": 200,\r\n   \"coverageNote\": \"ตรวจ 200 หน้า โดยใช้เลขหน้าของไฟล์ PDF เป็นหลัก (ภาคเนื้อหาเริ่มที่ PDF 13 ตรงกับหน้าเล่ม 1) หน่วยที่เขียนเป็นโจทย์มีกรณีผู้ป่วยที่ผู้เรียบเรียงระบุเป็นกรณีศึกษา 1 เรื่อง และตัวอย่างประยุกต์ที่มีคำถามสืบค้นหรือใบสั่งยา 2 เรื่อง หนังสือบรรยายโครงสอบ 14 สถานีในปี 2562 โดยไม่ได้ให้บทสถานีรายข้อทั้ง 14 สถานี ตารางรายการยา ภาพฉลาก วิธีปฏิบัติ และแบบฟอร์มเปล่าอยู่ในบัญชีหัวข้ออ้างอิง ตรวจ PDF 12 และ 128 จากภาพหน้าของฉบับเผยแพร่โดยสภาเภสัชกรรมซึ่งตรงกับชื่อ ISBN และจำนวนหน้า ทั้งสองหน้าว่าง สถานะ supported ใช้เฉพาะคำตอบของร่างที่เขียนใหม่ ยังต้องผ่านผู้ทบทวนก่อนเผยแพร่\",\r\n   \"referenceSections\": [\r\n    {\r\n     \"pages\": \"1–5\",\r\n     \"topic\": \"ปก ข้อมูลหนังสือ ISBN และที่มาของคู่มือ\",\r\n     \"reason\": \"ระบุฉบับและขอบเขตของหนังสือ\"\r\n    },\r\n    {\r\n     \"pages\": \"6–10\",\r\n     \"topic\": \"กรอบสอบ PLE-CC2 ปี 2562 และสมรรถนะที่เลือกวัด\",\r\n     \"reason\": \"คำอธิบายจำนวนและประเภทสถานีในเวลานั้น ไม่มีโจทย์ประจำสถานีทั้ง 14 แห่ง\"\r\n    },\r\n    {\r\n     \"pages\": \"11–12\",\r\n     \"topic\": \"สารบัญและหน้าว่างก่อนเนื้อหา\",\r\n     \"reason\": \"ตรวจภาพหน้าว่าง PDF 12 ของฉบับสภาเภสัชกรรม\"\r\n    },\r\n    {\r\n     \"pages\": \"13–18\",\r\n     \"topic\": \"มิติวิชาชีพ จริยธรรม กฎหมาย และสิทธิผู้รับบริการ\",\r\n     \"reason\": \"ตัวอย่างการตรวจฉลาก ใบสั่งยา โฆษณา และกระบวนการในร้านยา ต้องตรวจข้อกฎหมายที่มีผลใช้บังคับก่อนใช้สอน\"\r\n    },\r\n    {\r\n     \"pages\": \"19–28\",\r\n     \"topic\": \"สารสนเทศทางยา การสัมภาษณ์ การค้นและประเมินหลักฐาน\",\r\n     \"reason\": \"ข้อยกตัวอย่างมีลักษณะเป็นคำถามหรือตัวอย่างคำค้น ดูร่าง SKILL-DI-01 ที่ PDF 24–25\"\r\n    },\r\n    {\r\n     \"pages\": \"29–31\",\r\n     \"topic\": \"ทักษะการสื่อสาร การสังเกต และการให้ผู้รับบริการสาธิตกลับ\",\r\n     \"reason\": \"คำแนะนำเชิงวิธีการ\"\r\n    },\r\n    {\r\n     \"pages\": \"32–42\",\r\n     \"topic\": \"การจำแนกยาและเภสัชภัณฑ์ ความคงตัว อายุหลังเตรียม การเก็บและบรรจุภัณฑ์\",\r\n     \"reason\": \"ระบุเกณฑ์และยกตัวอย่างผลิตภัณฑ์ อายุหลังเตรียมต้องตรวจข้อมูลจำเพาะและมาตรฐานปัจจุบัน\"\r\n    },\r\n    {\r\n     \"pages\": \"43–49\",\r\n     \"topic\": \"ตัวอย่างยาไวต่อแสง ยาปลดปล่อยพิเศษ และข้อจำกัดในการดัดแปลงรูปแบบยา\",\r\n     \"reason\": \"ตารางผลิตภัณฑ์สำหรับอ้างอิง ต้องตรวจรูปแบบและผู้ผลิตตรงกับยาแต่ละรายการ\"\r\n    },\r\n    {\r\n     \"pages\": \"49–58\",\r\n     \"topic\": \"ยาน้ำ ยาแขวนตะกอน อิมัลชัน และยากึ่งแข็ง\",\r\n     \"reason\": \"ชนิดของเภสัชภัณฑ์และหลักเทคนิค ไม่มีประวัติผู้ป่วยประจำข้อ\"\r\n    },\r\n    {\r\n     \"pages\": \"59–68\",\r\n     \"topic\": \"การเตรียมยาสำหรับผู้ป่วยเฉพาะราย การเลือกสูตร การประเมินความเสี่ยง และการบันทึก\",\r\n     \"reason\": \"หัวข้อกิจกรรมปฏิบัติและเกณฑ์ประเมิน ไม่ใช่สถานีที่กำหนดผู้ป่วยเฉพาะราย\"\r\n    },\r\n    {\r\n     \"pages\": \"69–83\",\r\n     \"topic\": \"เครื่องมือ การชั่งตวง การผสม การกรอง การใช้ความร้อน คำย่อ และโจทย์ตัวอย่างการเจือจาง\",\r\n     \"reason\": \"ทักษะปฏิบัติและแบบอย่างการคำนวณ รายการสารในบทนี้ไม่ใช่ข้อกำหนดให้เตรียมจริง\"\r\n    },\r\n    {\r\n     \"pages\": \"83–87\",\r\n     \"topic\": \"การเลือกบรรจุภัณฑ์และองค์ประกอบฉลากยาที่เตรียม\",\r\n     \"reason\": \"เนื้อหาเชิงอ้างอิงระดับผลิตภัณฑ์\"\r\n    },\r\n    {\r\n     \"pages\": \"88–97\",\r\n     \"topic\": \"ประเมินอาการ ความเร่งด่วน การส่งต่อ ตรวจใบสั่งยา และป้องกันความคลาดเคลื่อน\",\r\n     \"reason\": \"รายการคำถาม เกณฑ์ส่งต่อ และตัวอย่างกลุ่มอาการ ยังไม่ใช่บทผู้ป่วยรายบุคคล\"\r\n    },\r\n    {\r\n     \"pages\": \"97–102\",\r\n     \"topic\": \"การส่งมอบยา การให้คำแนะนำตามข้อบ่งใช้ และคำแนะนำการดูแลตนเอง\",\r\n     \"reason\": \"ตัวอย่างใบสั่ง cloxacillin ที่ผู้เรียบเรียงใช้สาธิตการส่งมอบยาถูกนำมาร่างแยกที่ SKILL-DISP-01 ส่วนรายการภาวะสุขภาพเป็นคำแนะนำทั่วไป\"\r\n    },\r\n    {\r\n     \"pages\": \"102–110\",\r\n     \"topic\": \"การจัดยา การนับยา ฉลากหลัก และวิธีเขียนฉลาก\",\r\n     \"reason\": \"PDF 106–110 ยกฉลาก bisacodyl, cloxacillin, paracetamol, chlorpheniramine และ amoxicillin เป็นตัวอย่างฉลาก ไม่ใช่เคสคนไข้ห้าราย\"\r\n    },\r\n    {\r\n     \"pages\": \"110–119\",\r\n     \"topic\": \"ฉลากเสริม การตรวจยาที่จัดเทียบใบสั่ง และการสอนวิธีใช้ยาก่อนส่งมอบ\",\r\n     \"reason\": \"ตัวอย่างรูปแบบยา รายการคำเตือนและแนวตรวจงานจ่ายยา\"\r\n    },\r\n    {\r\n     \"pages\": \"120–127\",\r\n     \"topic\": \"สัมภาษณ์ ประเมินความสัมพันธ์ของอาการกับยา บัตรแพ้ยา และการรายงาน\",\r\n     \"reason\": \"ตัวอย่างบัตรและแบบรายงานทั่วไป ส่วนกรณีผู้ป่วยเรื่องผื่นอยู่ใน SKILL-ADR-01\"\r\n    },\r\n    {\r\n     \"pages\": \"128–129\",\r\n     \"topic\": \"หน้าว่างและหน้าคั่นภาคผนวก\",\r\n     \"reason\": \"ตรวจภาพหน้าว่าง PDF 128 ของฉบับสภาเภสัชกรรม\"\r\n    },\r\n    {\r\n     \"pages\": \"130–138\",\r\n     \"topic\": \"ภาคผนวก ก ยาหยอด/ป้ายตา ยาหยอดหู ยาหยอดหรือพ่นจมูกและการล้างจมูก\",\r\n     \"reason\": \"เป็นวิธีใช้อุปกรณ์ ต้องอ้างฉลากและข้อมูลปัจจุบันของผลิตภัณฑ์ก่อนทำเป็นสถานี\"\r\n    },\r\n    {\r\n     \"pages\": \"139–149\",\r\n     \"topic\": \"ภาคผนวก ก อุปกรณ์สูดพ่นยาและการดูแลอุปกรณ์แต่ละระบบ\",\r\n     \"reason\": \"แยก MDI, Accuhaler, Turbuhaler, Handihaler, Easyhaler และ Swinghaler ตามรูปแบบ\"\r\n    },\r\n    {\r\n     \"pages\": \"149–156\",\r\n     \"topic\": \"ภาคผนวก ก ยาใต้ลิ้น ยาเหน็บและยาสวน ยาทางช่องคลอด และอินซูลิน\",\r\n     \"reason\": \"เทคนิคเฉพาะรูปแบบและอุปกรณ์ ภาพหรือขั้นตอนมิได้กำหนดผู้ป่วยประจำสถานี\"\r\n    },\r\n    {\r\n     \"pages\": \"156–163\",\r\n     \"topic\": \"ภาคผนวก ก ยาเม็ดคุมกำเนิด ยาผงที่ต้องผสมก่อนใช้ ยาป้อนเด็ก และผลิตภัณฑ์นิโคติน\",\r\n     \"reason\": \"การใช้ยาตามรูปแบบและสถานการณ์ทั่วไป เกณฑ์ลืมยาคุมขึ้นกับสูตรและแนวทางที่ใช้อยู่\"\r\n    },\r\n    {\r\n     \"pages\": \"164–176\",\r\n     \"topic\": \"ภาคผนวก ข การให้คำแนะนำยาที่ต้องระวังเป็นพิเศษชนิดรับประทาน\",\r\n     \"reason\": \"ตัวอย่างรายตัวยา เช่น digoxin, phenytoin, warfarin, ยาต้านมะเร็ง และยาวัณโรค ไม่ใช่คำสั่งยาของผู้ป่วยแต่ละราย\"\r\n    },\r\n    {\r\n     \"pages\": \"177–184\",\r\n     \"topic\": \"ภาคผนวก ข ยาฉีดความเสี่ยงสูง\",\r\n     \"reason\": \"ตารางยาที่ต้องระวังสูงและข้อควรระวังเฉพาะรายการ ใช้เป็นดัชนีทักษะ\"\r\n    },\r\n    {\r\n     \"pages\": \"185–197\",\r\n     \"topic\": \"ภาคผนวก ค แบบรายงานเหตุการณ์ไม่พึงประสงค์ นิยาม เกณฑ์ WHO และ Naranjo\",\r\n     \"reason\": \"แนวทางกรอกแบบฟอร์มและแบบฟอร์มตัวอย่าง โปรดตรวจระบบรายงานที่ใช้อยู่เมื่อจะนำไปสอน\"\r\n    },\r\n    {\r\n     \"pages\": \"198–200\",\r\n     \"topic\": \"บรรณานุกรม\",\r\n     \"reason\": \"แหล่งอ้างอิงของฉบับพิมพ์ปี 2562\"\r\n    }\r\n   ],\r\n   \"unreadablePages\": [],\r\n   \"caseCount\": 3,\r\n   \"totalUnits\": 3\r\n  }\r\n ],\r\n \"cases\": [\r\n  {\r\n   \"id\": \"lab-01\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"ยากันชักกับยารักษาเชื้อรา\",\r\n   \"pages\": \"3–4\",\r\n   \"topic\": \"Epilepsy\",\r\n   \"skill\": \"drug_interaction\",\r\n   \"sourceUnit\": \"Epilepsy 1\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"DailyMed · Itraconazole\",\r\n     \"url\": \"https://dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=6242b7ad-eaa0-a524-b6e0-ec33e63407db\",\r\n     \"locator\": \"Drug Interactions, Table 2: drugs that decrease itraconazole concentrations, Anticonvulsants — Phenytoin\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-02\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"ชักต่อเนื่องและคำสั่งยาฉีด\",\r\n   \"pages\": \"5–6\",\r\n   \"topic\": \"Status epilepticus\",\r\n   \"skill\": \"medication_safety\",\r\n   \"sourceUnit\": \"Status epilepticus 2\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"DailyMed · Phenytoin Sodium Injection\",\r\n     \"url\": \"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=a52cf1bd-dc1f-47be-aba8-29066d9a50fb\",\r\n     \"locator\": \"Dosage and Administration: adult dosage, intravenous administration / infusion, dextrose incompatibility and normal saline\"\r\n    },\r\n    {\r\n     \"title\": \"NICE NG217 · Status epilepticus\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng217/chapter/treating-status-epilepticus-repeated-or-cluster-seizures-and-prolonged-seizures\",\r\n     \"locator\": \"7.1 · Convulsive status epilepticus\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-03\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"ชักซ้ำขณะให้อาหารทางสาย\",\r\n   \"pages\": \"7\",\r\n   \"topic\": \"Post-stroke epilepsy\",\r\n   \"skill\": \"medication_safety\",\r\n   \"sourceUnit\": \"Epilepsy 3 · ทบทวนใบสั่งยา\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS SPS · Enteral feed interactions\",\r\n     \"url\": \"https://sps.nhs.uk/articles/managing-interactions-between-medicines-and-enteral-feeds/\",\r\n     \"locator\": \"Phenytoin\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-04\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"โปรแลกตินสูงระหว่างรักษาจิตเภท\",\r\n   \"pages\": \"8–13\",\r\n   \"topic\": \"Schizophrenia\",\r\n   \"skill\": \"monitoring\",\r\n   \"sourceUnit\": \"Schizophrenia 1\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"DailyMed · RISPERDAL\",\r\n     \"url\": \"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=01859e07-1262-4cc6-b7ed-5a273cbf0c36\",\r\n     \"locator\": \"Warnings: hyperprolactinemia; drug interactions: fluoxetine\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-05\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"ปฏิกิริยาระหว่างยากันชักกับยาจิตเวช\",\r\n   \"pages\": \"14–21\",\r\n   \"topic\": \"Schizophrenia\",\r\n   \"skill\": \"drug_interaction\",\r\n   \"sourceUnit\": \"Schizophrenia · ใบสั่งยา quetiapine/phenytoin\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"DailyMed · SEROQUEL\",\r\n     \"url\": \"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=8ae62aaf-f8c5-417f-baac-0098369ca322\",\r\n     \"locator\": \"Drug interactions · CYP3A4 inducers, phenytoin\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-06\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"อาการทางเพศหลังเริ่มยาต้านเศร้า\",\r\n   \"pages\": \"22–25\",\r\n   \"topic\": \"Major depressive disorder\",\r\n   \"skill\": \"adverse_effect\",\r\n   \"sourceUnit\": \"Major depressive disorders 1\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"DailyMed · Sertraline\",\r\n     \"url\": \"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=957ba196-0b9b-4cda-bd15-28357ced8d2f\",\r\n     \"locator\": \"Warnings · sexual dysfunction\"\r\n    },\r\n    {\r\n     \"title\": \"NICE NG222 · Depression in adults\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng222/chapter/recommendations\",\r\n     \"locator\": \"Starting antidepressant medication; reviewing response and side effects\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-07\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"ลิเทียมเมื่อมีการเพิ่มยาลดความดัน\",\r\n   \"pages\": \"26–28\",\r\n   \"topic\": \"Bipolar disorder\",\r\n   \"skill\": \"drug_interaction\",\r\n   \"sourceUnit\": \"Mood disorders 2 · ใบสั่งยา\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"DailyMed · Lithium Carbonate\",\r\n     \"url\": \"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=a8f37c66-0b88-4f7c-e053-2995a90a4dea\",\r\n     \"locator\": \"Drug interactions · renin–angiotensin system antagonists and serum lithium monitoring\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-08\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"ทบทวนความปลอดภัยในไบโพลาร์ระยะซึมเศร้า\",\r\n   \"pages\": \"29–30\",\r\n   \"topic\": \"Bipolar I depression\",\r\n   \"skill\": \"patient_assessment\",\r\n   \"sourceUnit\": \"Mood disorders 3\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE CG185 · Bipolar disorder\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg185/chapter/recommendations\",\r\n     \"locator\": \"Assessing and managing risk; managing bipolar depression in adults\"\r\n    },\r\n    {\r\n     \"title\": \"CANMAT/ISBD — Recommendations for bipolar disorder and 2023 update\",\r\n     \"url\": \"https://pubmed.ncbi.nlm.nih.gov/38695002/\",\r\n     \"locator\": \"2023 update: acute bipolar depression, safety and treatment selection; PubMed links full text\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-09\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"เลือกแนวทางรักษาความวิตกกังวลที่กระทบชีวิต\",\r\n   \"pages\": \"31–32\",\r\n   \"topic\": \"Generalised anxiety disorder\",\r\n   \"skill\": \"treatment_selection\",\r\n   \"sourceUnit\": \"Anxiety and sleep 1\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE CG113 · Generalised anxiety and panic disorders\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg113/chapter/recommendations\",\r\n     \"locator\": \"GAD step 3 and panic disorder: psychological interventions, antidepressants and benzodiazepines\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-10\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"ตรวจแผนเปลี่ยนยา serotonergic\",\r\n   \"pages\": \"33\",\r\n   \"topic\": \"Generalised anxiety disorder\",\r\n   \"skill\": \"medication_reconciliation\",\r\n   \"sourceUnit\": \"Anxiety and sleep 2 · ใบสั่งที่หนึ่ง\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS SPS · SSRIs to other antidepressants\",\r\n     \"url\": \"https://sps.nhs.uk/articles/ssris-to-other-antidepressants-switching-in-adults/\",\r\n     \"locator\": \"SNRIs · switching from fluoxetine\"\r\n    },\r\n    {\r\n     \"title\": \"NICE CG113 · Generalised anxiety and panic disorders\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg113/chapter/recommendations\",\r\n     \"locator\": \"GAD step 3 and panic disorder: psychological interventions, antidepressants and benzodiazepines\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-11\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"เริ่มยาสำหรับ panic disorder\",\r\n   \"pages\": \"34\",\r\n   \"topic\": \"Panic disorder\",\r\n   \"skill\": \"counseling\",\r\n   \"sourceUnit\": \"Anxiety and sleep 2 · ใบสั่งที่สอง\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE CG113 · Generalised anxiety and panic disorders\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg113/chapter/recommendations\",\r\n     \"locator\": \"GAD step 3 and panic disorder: psychological interventions, antidepressants and benzodiazepines\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-12\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"ง่วงกลางวันในผู้สูงอายุที่รักษานอนไม่หลับ\",\r\n   \"pages\": \"35\",\r\n   \"topic\": \"Insomnia\",\r\n   \"skill\": \"monitoring\",\r\n   \"sourceUnit\": \"Anxiety and sleep 3\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"American College of Physicians · Chronic Insomnia\",\r\n     \"url\": \"https://doi.org/10.7326/M15-2175\",\r\n     \"locator\": \"Recommendation 1 · CBT-I as initial therapy\"\r\n    },\r\n    {\r\n     \"title\": \"NICE NG215 · Medicines associated with dependence\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng215/chapter/recommendations\",\r\n     \"locator\": \"Dose reduction when withdrawing benzodiazepines\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-13\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"ข้อมูลเคสการใช้สารที่ต้องขอเพิ่ม\",\r\n   \"pages\": \"36\",\r\n   \"topic\": \"Substance use assessment\",\r\n   \"skill\": \"history_taking\",\r\n   \"sourceUnit\": \"Substance use 1 · เวชระเบียนให้ในห้องเรียน\",\r\n   \"status\": \"needs-review\",\r\n   \"verification\": \"needs-review\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"WHO · ASSIST\",\r\n     \"url\": \"https://www.who.int/teams/mental-health-and-substance-use/alcohol-drugs-and-addictive-behaviours/assist\",\r\n     \"locator\": \"การคัดกรองการใช้สารแต่ละประเภทและผลกระทบ\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-14\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"ทบทวนยาหลังอาการโรคจิตจากสารกระตุ้นสงบ\",\r\n   \"pages\": \"37\",\r\n   \"topic\": \"Stimulant-induced psychosis\",\r\n   \"skill\": \"medication_reconciliation\",\r\n   \"sourceUnit\": \"Substance use 2 · ใบสั่งจำหน่าย\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"ASAM/AAAP · Stimulant Use Disorder\",\r\n     \"url\": \"https://pmc.ncbi.nlm.nih.gov/articles/PMC11105801/\",\r\n     \"locator\": \"Management of stimulant-induced psychosis and taper following remission\"\r\n    },\r\n    {\r\n     \"title\": \"NICE NG215 · Medicines associated with dependence\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng215/chapter/recommendations\",\r\n     \"locator\": \"Dose reduction when withdrawing benzodiazepines\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-15\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"ประวัติลมชักกับทางเลือกช่วยเลิกบุหรี่\",\r\n   \"pages\": \"38–39\",\r\n   \"topic\": \"Tobacco dependence\",\r\n   \"skill\": \"contraindication\",\r\n   \"sourceUnit\": \"Substance use 3\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Zyban (bupropion) — Summary of Product Characteristics\",\r\n     \"url\": \"https://www.medicines.org.uk/emc/product/3827/smpc\",\r\n     \"locator\": \"4.1 smoking cessation and 4.3 contraindications: current seizure disorder or any history of seizures\"\r\n    },\r\n    {\r\n     \"title\": \"WHO · Clinical treatment guideline for tobacco cessation in adults\",\r\n     \"url\": \"https://www.who.int/publications/i/item/9789240096431\",\r\n     \"locator\": \"Behavioural support and pharmacological interventions\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-16\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"ค้นหาสาเหตุที่แก้ไขได้ในภาวะสมองเสื่อม\",\r\n   \"pages\": \"40–42\",\r\n   \"topic\": \"Alzheimer disease\",\r\n   \"skill\": \"patient_assessment\",\r\n   \"sourceUnit\": \"Dementia and Parkinson 1\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE NG97 · Dementia\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng97/chapter/recommendations\",\r\n     \"locator\": \"1.7 Managing non-cognitive symptoms; structured assessment of distress\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-17\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"อาการเกือบเป็นลมระหว่างใช้ donepezil\",\r\n   \"pages\": \"42\",\r\n   \"topic\": \"Alzheimer disease\",\r\n   \"skill\": \"medication_safety\",\r\n   \"sourceUnit\": \"Dementia and Parkinson 2 · ใบสั่งยา\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Medsafe · Donepezil, syncope and beta blockade\",\r\n     \"url\": \"https://medsafe.govt.nz/profs/PUArticles/Sept2013Donepezil.htm\",\r\n     \"locator\": \"Syncope, heart block and beta-adrenergic blockade\"\r\n    },\r\n    {\r\n     \"title\": \"American Heart Association — Adult Bradycardia With a Pulse Algorithm (2025)\",\r\n     \"url\": \"https://professional.heart.org/en/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-ACLS-Bradycardia-250514.pdf\",\r\n     \"locator\": \"Cardiopulmonary compromise; hypotension, acutely altered mental status, and ECG\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-18\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"อาการกลับมาก่อนถึงยา levodopa มื้อถัดไป\",\r\n   \"pages\": \"43–44\",\r\n   \"topic\": \"Parkinson disease\",\r\n   \"skill\": \"monitoring\",\r\n   \"sourceUnit\": \"Dementia and Parkinson 3\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE NG71 · Parkinson’s disease\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng71/chapter/recommendations\",\r\n     \"locator\": \"Adjunct treatment for motor fluctuations; non-motor symptoms\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-19\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"ปวดแสบหลังงูสวัดในผู้มีประวัติชัก\",\r\n   \"pages\": \"45–47\",\r\n   \"topic\": \"Neuropathic pain\",\r\n   \"skill\": \"medication_safety\",\r\n   \"sourceUnit\": \"Pain and migraine 1\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE CG173 · Neuropathic pain\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg173/chapter/recommendations\",\r\n     \"locator\": \"Initial treatment; tramadol for acute rescue only\"\r\n    },\r\n    {\r\n     \"title\": \"DailyMed · Tramadol\",\r\n     \"url\": \"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=007bf37f-0e46-426a-ac8c-be63d4b7414c\",\r\n     \"locator\": \"Warnings · increased risk of seizures\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-20\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"NSAIDs ซ้ำซ้อนกับประวัติผื่นแพ้ยา\",\r\n   \"pages\": \"47\",\r\n   \"topic\": \"Acute musculoskeletal pain\",\r\n   \"skill\": \"medication_safety\",\r\n   \"sourceUnit\": \"Pain and migraine 2 · ใบสั่งยา\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Etoricoxib SmPC\",\r\n     \"url\": \"https://www.medicines.org.uk/emc/product/9963/smpc\",\r\n     \"locator\": \"4.2 Posology: once daily and indication-specific limits; 4.3 Hypersensitivity to NSAIDs; 4.5 concomitant nonsteroidal anti-inflammatory drugs\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-21\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"การซักประวัติก่อนจ่ายยาปวดศีรษะ\",\r\n   \"pages\": \"47\",\r\n   \"topic\": \"Headache\",\r\n   \"skill\": \"triage\",\r\n   \"sourceUnit\": \"Pain and migraine 3 · ร้านยา\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE CG150 · Headaches\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg150/chapter/recommendations\",\r\n     \"locator\": \"Assessment · symptoms or signs warranting further investigation or referral\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-22\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"คัดจมูกจากภูมิแพ้แม้รับประทานยาแก้แพ้\",\r\n   \"pages\": \"48–50\",\r\n   \"topic\": \"Allergic rhinitis\",\r\n   \"skill\": \"treatment_selection\",\r\n   \"sourceUnit\": \"Allergy/pregnancy/paediatrics 1\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"AAAAI/ACAAI · Rhinitis 2020\",\r\n     \"url\": \"https://www.aaaai.org/Aaaai/media/MediaLibrary/PDF%20Documents/Practice%20and%20Parameters/Rhinitis-2020-A-practice-parameter-update.pdf\",\r\n     \"locator\": \"Intranasal corticosteroids for persistent allergic rhinitis\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-23\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"ความดันสูงหลังครึ่งแรกของการตั้งครรภ์\",\r\n   \"pages\": \"50–51\",\r\n   \"topic\": \"Hypertension in pregnancy\",\r\n   \"skill\": \"risk_assessment\",\r\n   \"sourceUnit\": \"Allergy/pregnancy/paediatrics 2\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE NG133 · Hypertension in pregnancy\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng133/chapter/recommendations\",\r\n     \"locator\": \"Assessment of gestational hypertension; pre-eclampsia definition and risk factors\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-24\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"คำนวณอายุหลังประจำเดือนในทารกเกิดก่อนกำหนด\",\r\n   \"pages\": \"52\",\r\n   \"topic\": \"Neonatal pharmacotherapy\",\r\n   \"skill\": \"calculation\",\r\n   \"sourceUnit\": \"Allergy/pregnancy/paediatrics 3.1\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"AAP · Age terminology during the perinatal period\",\r\n     \"url\": \"https://publications.aap.org/pediatrics/article/114/5/1362/67715/Age-Terminology-During-the-Perinatal-Period\",\r\n     \"locator\": \"Age Terminology During the Perinatal Period: postmenstrual age = gestational age at birth + chronological age\"\r\n    },\r\n    {\r\n     \"title\": \"NICE NG195 · Neonatal infection\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng195/chapter/Antibiotics-for-early-onset-neonatal-infection\",\r\n     \"locator\": \"Gentamicin dosing and links to therapeutic drug monitoring\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-25\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"น้ำหนักและโรคในเรื่องเล่าขัดแย้งกับใบสั่งยา\",\r\n   \"pages\": \"52\",\r\n   \"topic\": \"Paediatric prescription verification\",\r\n   \"skill\": \"medication_safety\",\r\n   \"sourceUnit\": \"Allergy/pregnancy/paediatrics 3.2\",\r\n   \"status\": \"needs-review\",\r\n   \"verification\": \"needs-review\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"CDC · Outpatient pediatric antibiotic prescribing\",\r\n     \"url\": \"https://www.cdc.gov/antibiotic-use/hcp/clinical-care/pediatric-outpatient.html\",\r\n     \"locator\": \"Acute otitis media and pharyngitis\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-26\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"สับสนเฉียบพลันซ้อนภาวะสมองเสื่อม\",\r\n   \"pages\": \"54–55\",\r\n   \"topic\": \"Delirium\",\r\n   \"skill\": \"patient_assessment\",\r\n   \"sourceUnit\": \"Formal case 1\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE CG103 · Delirium\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg103/chapter/recommendations\",\r\n     \"locator\": \"Assessment, diagnosis and treatment of underlying causes; medicines review\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-27\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"ประเมินโรคร่วมในผู้ขอลดน้ำหนัก\",\r\n   \"pages\": \"55–56\",\r\n   \"topic\": \"Obesity\",\r\n   \"skill\": \"risk_assessment\",\r\n   \"sourceUnit\": \"Formal case 2\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE NG246 · Overweight and obesity management\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng246/chapter/Identifying-and-assessing-overweight-obesity-and-central-adiposity\",\r\n     \"locator\": \"Adult BMI and waist-to-height ratio; assessment of comorbidities\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-28\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"ชีพจรช้าร่วมกับไตทำงานลดลงในผู้รับ digoxin\",\r\n   \"pages\": \"56–57\",\r\n   \"topic\": \"Geriatric pharmacotherapy\",\r\n   \"skill\": \"medication_safety\",\r\n   \"sourceUnit\": \"Formal case 3\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"DailyMed · Digoxin\",\r\n     \"url\": \"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=dba3b3f7-3ff2-4996-8653-b0e54a398bf9\",\r\n     \"locator\": \"5 · toxicity and bradycardia; monitoring; renal impairment\"\r\n    },\r\n    {\r\n     \"title\": \"American Heart Association — Adult Bradycardia With a Pulse Algorithm (2025)\",\r\n     \"url\": \"https://professional.heart.org/en/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-ACLS-Bradycardia-250514.pdf\",\r\n     \"locator\": \"Cardiopulmonary compromise; hypotension, acutely altered mental status, and ECG\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-29\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"คัดกรองก่อนเริ่มยาคุมชนิดฮอร์โมนรวม\",\r\n   \"pages\": \"59\",\r\n   \"topic\": \"Combined hormonal contraception\",\r\n   \"skill\": \"risk_assessment\",\r\n   \"sourceUnit\": \"OC/HRT/Eye 1\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"CDC U.S. SPR · Combined hormonal contraceptives\",\r\n     \"url\": \"https://www.cdc.gov/contraception/hcp/usspr/combined-hormonal-contraceptives.html\",\r\n     \"locator\": \"Blood pressure; late or missed active pills and emergency contraception\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-30\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"ประวัติ DVT กับการขอฮอร์โมนวัยหมดประจำเดือน\",\r\n   \"pages\": \"59–60\",\r\n   \"topic\": \"Menopausal symptoms\",\r\n   \"skill\": \"risk_assessment\",\r\n   \"sourceUnit\": \"OC/HRT/Eye 2\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE NG23 · Menopause\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng23/chapter/recommendations\",\r\n     \"locator\": \"Venous thromboembolism; referral to menopause specialist if contraindications or uncertainty\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-31\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"ข้อมูลจำเป็นก่อนตัดสินคุมกำเนิดฉุกเฉิน\",\r\n   \"pages\": \"60\",\r\n   \"topic\": \"Missed combined pills\",\r\n   \"skill\": \"history_taking\",\r\n   \"sourceUnit\": \"OC/HRT/Eye 3\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"CDC U.S. SPR · Combined hormonal contraceptives\",\r\n     \"url\": \"https://www.cdc.gov/contraception/hcp/usspr/combined-hormonal-contraceptives.html\",\r\n     \"locator\": \"Blood pressure; late or missed active pills and emergency contraception\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-32\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"คัดกรองตาแดงที่ควรส่งต่อ\",\r\n   \"pages\": \"60\",\r\n   \"topic\": \"Red eye\",\r\n   \"skill\": \"triage\",\r\n   \"sourceUnit\": \"OC/HRT/Eye 4\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Red eye\",\r\n     \"url\": \"https://www.nhs.uk/symptoms/red-eye/\",\r\n     \"locator\": \"Urgent advice and immediate assessment for red flags\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-33\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"วางแผนประเมินอวัยวะใน SLE ที่เพิ่งวินิจฉัย\",\r\n   \"pages\": \"62–63\",\r\n   \"topic\": \"Systemic lupus erythematosus\",\r\n   \"skill\": \"disease_assessment\",\r\n   \"sourceUnit\": \"SLE/urology 1\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"EULAR recommendations for management of SLE\",\r\n     \"url\": \"https://pubmed.ncbi.nlm.nih.gov/37827694/\",\r\n     \"locator\": \"2023 update · hydroxychloroquine subject to contraindications and risk\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-34\",\r\n   \"sourceId\": \"lab\",\r\n   \"title\": \"หน้ามืดหลังปรับยารักษา BPH\",\r\n   \"pages\": \"64–65\",\r\n   \"topic\": \"Benign prostatic hyperplasia / ED\",\r\n   \"skill\": \"drug_interaction\",\r\n   \"sourceUnit\": \"SLE/urology 2\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"DailyMed · Doxazosin\",\r\n     \"url\": \"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=30a6bb83-f91b-4c4f-a849-4f2be3735a0e\",\r\n     \"locator\": \"Postural hypotension; interactions with PDE-5 inhibitors\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"cases-case-aws-01\",\r\n   \"sourceId\": \"cases\",\r\n   \"title\": \"คัดกรองความเสี่ยงก่อนเลือกระดับการดูแล\",\r\n   \"pages\": \"2, 5–8, 14–16\",\r\n   \"topic\": \"ภาวะถอนสุราและความปลอดภัยในการใช้ยา\",\r\n   \"skill\": \"patient_assessment\",\r\n   \"sourceUnit\": \"เคสต้นฉบับ 1 · เวชระเบียนชุดเดียว\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"กรมสุขภาพจิต · แนวทางการดูแลผู้ป่วยจิตเวชและสารเสพติดฉุกเฉิน (Acute Care) ฉบับปรับปรุง 2568\",\r\n     \"url\": \"https://mhso.dmh.go.th/assets/pdf/guidebook/general/52.pdf\",\r\n     \"locator\": \"บทการประเมินอาการถอนสุรา หน้าเนื้อหา 30 และหน้าต่อเนื่อง\"\r\n    },\r\n    {\r\n     \"title\": \"The ASAM Clinical Practice Guideline on Alcohol Withdrawal Management\",\r\n     \"url\": \"https://www.asam.org/quality-care/clinical-guidelines/alcohol-withdrawal-management-guideline\",\r\n     \"locator\": \"Recommendations I.9, II.4–II.7\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"cases-case-aws-02\",\r\n   \"sourceId\": \"cases\",\r\n   \"title\": \"แยกสัญญาณทางระบบประสาทออกจากอาการถอน\",\r\n   \"pages\": \"6–8, 10, 13–16\",\r\n   \"topic\": \"ภาวะถอนสุราและความปลอดภัยในการใช้ยา\",\r\n   \"skill\": \"clinical_reasoning\",\r\n   \"sourceUnit\": \"เคสต้นฉบับ 1 · เวชระเบียนชุดเดียว\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"โรงพยาบาลสวนปรุง กรมสุขภาพจิต · แนวทางการบำบัดรักษาผู้มีปัญหาสุขภาพจิตจากแอลกอฮอล์ในสถานการณ์การระบาดของโรคติดเชื้อไวรัสโคโรนา 2019\",\r\n     \"url\": \"https://www.suanprung.go.th/suanprung2021/pdf/al31032565.pdf\",\r\n     \"locator\": \"ข้อ 5.2.5 เฝ้าระวังภาวะ Wernicke-Korsakoff หน้าเนื้อหา 39\"\r\n    },\r\n    {\r\n     \"title\": \"UK Department of Health and Social Care · Clinical guidelines for alcohol treatment, chapter 16\",\r\n     \"url\": \"https://www.gov.uk/guidance/clinical-guidelines-for-alcohol-treatment/16-alcohol-care-in-acute-hospitals\",\r\n     \"locator\": \"16.9.4 Wernicke’s encephalopathy\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"cases-case-aws-03\",\r\n   \"sourceId\": \"cases\",\r\n   \"title\": \"ทบทวนข้อบ่งใช้ของไทอะมีน\",\r\n   \"pages\": \"3–4, 6, 8, 10\",\r\n   \"topic\": \"ภาวะถอนสุราและความปลอดภัยในการใช้ยา\",\r\n   \"skill\": \"drug_selection\",\r\n   \"sourceUnit\": \"เคสต้นฉบับ 1 · เวชระเบียนชุดเดียว\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"โรงพยาบาลสวนปรุง กรมสุขภาพจิต · แนวทางการบำบัดรักษาผู้มีปัญหาสุขภาพจิตจากแอลกอฮอล์ในสถานการณ์การระบาดของโรคติดเชื้อไวรัสโคโรนา 2019\",\r\n     \"url\": \"https://www.suanprung.go.th/suanprung2021/pdf/al31032565.pdf\",\r\n     \"locator\": \"ข้อ 5.2.5 เฝ้าระวังภาวะ Wernicke-Korsakoff หน้าเนื้อหา 39\"\r\n    },\r\n    {\r\n     \"title\": \"UK Department of Health and Social Care · Clinical guidelines for alcohol treatment, chapter 16\",\r\n     \"url\": \"https://www.gov.uk/guidance/clinical-guidelines-for-alcohol-treatment/16-alcohol-care-in-acute-hospitals\",\r\n     \"locator\": \"16.9.4 · Preventing and treating Wernicke’s encephalopathy; treatment for suspected or established disease\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"cases-case-aws-04\",\r\n   \"sourceId\": \"cases\",\r\n   \"title\": \"ประเมินอาการที่กลับมากำเริบและความเสี่ยงจากยากดประสาท\",\r\n   \"pages\": \"2–5, 10, 13–14\",\r\n   \"topic\": \"ภาวะถอนสุราและความปลอดภัยในการใช้ยา\",\r\n   \"skill\": \"monitoring\",\r\n   \"sourceUnit\": \"เคสต้นฉบับ 1 · เวชระเบียนชุดเดียว\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"MHRA · Benzodiazepines for the management of alcohol withdrawal\",\r\n     \"url\": \"https://cpd.mhra.gov.uk/benzodiazepines/CON234573_17/\",\r\n     \"locator\": \"Module 4.3 · assessment, dose titration and vital-sign monitoring\"\r\n    },\r\n    {\r\n     \"title\": \"The ASAM Clinical Practice Guideline on Alcohol Withdrawal Management\",\r\n     \"url\": \"https://www.asam.org/quality-care/clinical-guidelines/alcohol-withdrawal-management-guideline\",\r\n     \"locator\": \"Recommendations V.21–V.25; VI.9 · monitoring and withdrawal delirium\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"cases-case-aws-05\",\r\n   \"sourceId\": \"cases\",\r\n   \"title\": \"ทบทวนประวัติชักและแผนเฝ้าระวัง\",\r\n   \"pages\": \"4, 6, 10, 13–14\",\r\n   \"topic\": \"ภาวะถอนสุราและความปลอดภัยในการใช้ยา\",\r\n   \"skill\": \"medication_safety\",\r\n   \"sourceUnit\": \"เคสต้นฉบับ 1 · เวชระเบียนชุดเดียว\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"The ASAM Clinical Practice Guideline on Alcohol Withdrawal Management\",\r\n     \"url\": \"https://www.asam.org/quality-care/clinical-guidelines/alcohol-withdrawal-management-guideline\",\r\n     \"locator\": \"Recommendations VI.1–VI.6 · alcohol withdrawal seizure\"\r\n    },\r\n    {\r\n     \"title\": \"UK Department of Health and Social Care · Clinical guidelines for alcohol treatment, chapter 16\",\r\n     \"url\": \"https://www.gov.uk/guidance/clinical-guidelines-for-alcohol-treatment/16-alcohol-care-in-acute-hospitals\",\r\n     \"locator\": \"16.9.2 Managing seizures\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"cases-case-aws-06\",\r\n   \"sourceId\": \"cases\",\r\n   \"title\": \"วางแผนส่งต่อเมื่ออาการเฉียบพลันคงที่\",\r\n   \"pages\": \"6, 10, 13–16\",\r\n   \"topic\": \"ภาวะถอนสุราและความปลอดภัยในการใช้ยา\",\r\n   \"skill\": \"counseling\",\r\n   \"sourceUnit\": \"เคสต้นฉบับ 1 · เวชระเบียนชุดเดียว\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"The ASAM Clinical Practice Guideline on Alcohol Withdrawal Management\",\r\n     \"url\": \"https://www.asam.org/quality-care/clinical-guidelines/alcohol-withdrawal-management-guideline\",\r\n     \"locator\": \"About the Guideline · engagement in long-term treatment for alcohol use disorder\"\r\n    },\r\n    {\r\n     \"title\": \"UK Department of Health and Social Care · Clinical guidelines for alcohol treatment, chapter 16\",\r\n     \"url\": \"https://www.gov.uk/guidance/clinical-guidelines-for-alcohol-treatment/16-alcohol-care-in-acute-hospitals\",\r\n     \"locator\": \"16.18.1 and 16.18.3 · discharge planning and referral\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-01-01\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ทวนความดันที่เพิ่งพบสูง\",\r\n   \"pages\": \"6–8\",\r\n   \"topic\": \"หัวใจและหลอดเลือด\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 1 หัวใจและหลอดเลือด · ข้อ HT 1–10\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Hypertension in adults: diagnosis and management\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng136/resources/hypertension-in-adults-diagnosis-and-managementpdf-66141722710213#page=7\",\r\n     \"locator\": \"NG136 ข้อ 1.2.2–1.2.4 การวัดซ้ำในการตรวจครั้งเดียว การยืนยันด้วย ABPM หรือ HBPM\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-01-02\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ทบทวนยาก่อนเริ่มสแตติน\",\r\n   \"pages\": \"8–10\",\r\n   \"topic\": \"หัวใจและหลอดเลือด\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 1 หัวใจและหลอดเลือด · ข้อ ไขมัน 1–10\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Recommendations | Cardiovascular disease: risk assessment and reduction, including lipid modification | Guidance | NICE\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng238/chapter/recommendations\",\r\n     \"locator\": \"NG238 หัวข้อ Before starting statins และ Interactions with statins ยาร่วมและอาการกล้ามเนื้อก่อนเริ่มยา\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-01-03\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"หอบนอนราบไม่ได้\",\r\n   \"pages\": \"11–13\",\r\n   \"topic\": \"หัวใจและหลอดเลือด\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 1 หัวใจและหลอดเลือด · ข้อ HF 1–10\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Heart failure - NHS\",\r\n     \"url\": \"https://www.nhs.uk/conditions/heart-failure/\",\r\n     \"locator\": \"NHS Heart failure หัวข้อ Symptoms of heart failure และ When to get medical advice เมื่ออาการเกิดกะทันหันหรือรุนแรง\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-01-04\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"เจ็บแน่นอกที่ร้านยา\",\r\n   \"pages\": \"13–15\",\r\n   \"topic\": \"หัวใจและหลอดเลือด\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 1 หัวใจและหลอดเลือด · ข้อ CAD 1–10\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Heart attack - NHS\",\r\n     \"url\": \"https://www.nhs.uk/conditions/heart-attack/\",\r\n     \"locator\": \"NHS Heart attack หัวข้อ Immediate action required และอาการเจ็บแน่นที่ร้าวไปแขน\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-01-05\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ปวดกล้ามเนื้อหลังเริ่มสแตติน\",\r\n   \"pages\": \"8–10\",\r\n   \"topic\": \"หัวใจและหลอดเลือด\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 1 หัวใจและหลอดเลือด · ข้อ ไขมัน 6–9\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Recommendations | Cardiovascular disease: risk assessment and reduction, including lipid modification | Guidance | NICE\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng238/chapter/recommendations\",\r\n     \"locator\": \"NG238 ข้อ 1.11.3–1.11.6 อาการปวด กดเจ็บ หรือกล้ามเนื้ออ่อนแรงระหว่างใช้สแตตินและการตรวจ CK\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-01-06\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ทวนยาหลังหัตถการหลอดเลือดหัวใจ\",\r\n   \"pages\": \"13–15\",\r\n   \"topic\": \"หัวใจและหลอดเลือด\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 1 หัวใจและหลอดเลือด · ข้อ CAD 3–7\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE NG5 · Medicines optimisation\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng5/chapter/recommendations\",\r\n     \"locator\": \"NG5 ข้อ 1.2 การสื่อสารเมื่อเปลี่ยนสถานพยาบาล และ 1.3 การตรวจสอบความสอดคล้องของรายการยา\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-02-01\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"จามหลังสัมผัสเกสร\",\r\n   \"pages\": \"24–27\",\r\n   \"topic\": \"ระบบทางเดินหายใจ\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 2 ระบบทางเดินหายใจ · ข้อ 1–12\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Allergic rhinitis - NHS\",\r\n     \"url\": \"https://www.nhs.uk/conditions/allergic-rhinitis/\",\r\n     \"locator\": \"NHS Allergic rhinitis หัวข้อ Symptoms, Causes และ How to avoid allergens โดยเฉพาะการสัมผัสเกสร\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-02-02\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ทบทวนผลกระทบของ COPD\",\r\n   \"pages\": \"27–31\",\r\n   \"topic\": \"ระบบทางเดินหายใจ\",\r\n   \"skill\": \"สอนใช้ยาและอุปกรณ์\",\r\n   \"sourceUnit\": \"บท 2 ระบบทางเดินหายใจ · ข้อ 13–23\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Chronic obstructive pulmonary disease in over 16s: diagnosis and management\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng115/resources/chronic-obstructive-pulmonary-disease-in-over-16s-diagnosis-and-management-pdf-66141600098245#page=28\",\r\n     \"locator\": \"NG115 หมวด 1.2 Smoking cessation และ Delivering inhaled therapy ข้อ 1.2.20 เป็นต้นไป\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-02-03\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"เครื่องสูดใหม่ใน COPD\",\r\n   \"pages\": \"31–32\",\r\n   \"topic\": \"ระบบทางเดินหายใจ\",\r\n   \"skill\": \"สอนใช้ยาและอุปกรณ์\",\r\n   \"sourceUnit\": \"บท 2 ระบบทางเดินหายใจ · ข้อ 24–28\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Chronic obstructive pulmonary disease in over 16s: diagnosis and management\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng115/resources/chronic-obstructive-pulmonary-disease-in-over-16s-diagnosis-and-management-pdf-66141600098245#page=28\",\r\n     \"locator\": \"NG115 หมวด Delivering inhaled therapy ข้อแนะนำให้สอนและให้ผู้ป่วยแสดงวิธีใช้ได้ก่อนสั่งเครื่องสูด\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-02-04\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"หืดมีอาการกลางคืน\",\r\n   \"pages\": \"33–36\",\r\n   \"topic\": \"ระบบทางเดินหายใจ\",\r\n   \"skill\": \"สอนใช้ยาและอุปกรณ์\",\r\n   \"sourceUnit\": \"บท 2 ระบบทางเดินหายใจ · ข้อ 29–42\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Recommendations | Asthma: diagnosis, monitoring and chronic asthma management (BTS, NICE, SIGN) | Guidance | NICE\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng245/chapter/Recommendations\",\r\n     \"locator\": \"NG245 ข้อ 1.6.1 ปัจจัยที่ต้องประเมินก่อนปรับยาหืด และหมวด Self-management รวมแผนเมื่อกำเริบ\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-02-05\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ยาภูมิแพ้หลายผลิตภัณฑ์\",\r\n   \"pages\": \"24–27\",\r\n   \"topic\": \"ระบบทางเดินหายใจ\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 2 ระบบทางเดินหายใจ · ข้อ 7–16\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Decongestants\",\r\n     \"url\": \"https://www.nhs.uk/medicines/decongestants/\",\r\n     \"locator\": \"NHS Decongestants หัวข้อ All-in-one remedies และ Who can take decongestants\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-02-06\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ความแตกต่างของยาควบคุมและยาบรรเทา\",\r\n   \"pages\": \"31–36\",\r\n   \"topic\": \"ระบบทางเดินหายใจ\",\r\n   \"skill\": \"สอนใช้ยาและอุปกรณ์\",\r\n   \"sourceUnit\": \"บท 2 ระบบทางเดินหายใจ · ข้อ 32–42\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Recommendations | Asthma: diagnosis, monitoring and chronic asthma management (BTS, NICE, SIGN) | Guidance | NICE\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng245/chapter/Recommendations\",\r\n     \"locator\": \"NG245 หมวด Inhalers และ Pharmacological management in people aged 12 and over รวมคำอธิบายการใช้ยาแบบ MART\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-03-01\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"เลือดติดกระดาษชำระ\",\r\n   \"pages\": \"47–48\",\r\n   \"topic\": \"ระบบทางเดินอาหาร\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 3 ระบบทางเดินอาหาร · ข้อ 1–4\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Bleeding from the bottom (rectal bleeding) - NHS\",\r\n     \"url\": \"https://www.nhs.uk/symptoms/bleeding-from-the-bottom-rectal-bleeding/\",\r\n     \"locator\": \"NHS Rectal bleeding หัวข้อ When to seek help กรณีมีเลือดออกและน้ำหนักลดโดยไม่ตั้งใจ\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-03-02\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ท้องเสียขณะตั้งครรภ์\",\r\n   \"pages\": \"48–49\",\r\n   \"topic\": \"ระบบทางเดินอาหาร\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 3 ระบบทางเดินอาหาร · ข้อ 5–8\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS Healthier Together · Diarrhoea and vomiting in pregnancy\",\r\n     \"url\": \"https://www.hwehealthiertogether.nhs.uk/pregnant-women/worried-you-are-unwell-during-pregnancy/diarrhoea-and-vomiting\",\r\n     \"locator\": \"Healthier Together NHS หัวข้อ Diarrhoea and vomiting in pregnancy เกณฑ์ดื่มน้ำไม่ได้และปัสสาวะลดลง\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-03-03\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"อาการลิ้นปี่ระหว่างใช้ยาแก้ปวด\",\r\n   \"pages\": \"49–51\",\r\n   \"topic\": \"ระบบทางเดินอาหาร\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 3 ระบบทางเดินอาหาร · ข้อ 9–14\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Vomiting blood - NHS\",\r\n     \"url\": \"https://www.nhs.uk/symptoms/vomiting-blood/\",\r\n     \"locator\": \"NHS Vomiting blood หัวข้อ Immediate action required เมื่ออาเจียนเป็นเลือดร่วมกับหน้ามืด และสาเหตุจากยาที่เกี่ยวข้อง\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-03-04\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ประเมินการขาดน้ำในเด็ก\",\r\n   \"pages\": \"51–52\",\r\n   \"topic\": \"ระบบทางเดินอาหาร\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 3 ระบบทางเดินอาหาร · ข้อ 15–18\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE CG84 · Diarrhoea and vomiting caused by gastroenteritis in under 5s\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg84/chapter/Recommendations\",\r\n     \"locator\": \"NICE CG84 หมวด 1.2 Assessing dehydration and shock ตาราง 1 ความรู้สึกตัวและปริมาณปัสสาวะ\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-03-05\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ประวัติแพ้ยากับการรักษาแผล\",\r\n   \"pages\": \"52–54\",\r\n   \"topic\": \"ระบบทางเดินอาหาร\",\r\n   \"skill\": \"ประเมินและบันทึกประวัติแพ้ยา\",\r\n   \"sourceUnit\": \"บท 3 ระบบทางเดินอาหาร · ข้อ 19–22\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Recommendations | Drug allergy: diagnosis and management | Guidance | NICE\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg183/chapter/Recommendations\",\r\n     \"locator\": \"NICE CG183 ข้อ 1.2.3 Documenting new suspected drug allergic reactions รวมชื่อยา ระยะเวลา จำนวนครั้งที่รับยา และลักษณะอาการ\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-03-06\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ถ่ายเป็นน้ำหลังรับประทานอาหาร\",\r\n   \"pages\": \"54\",\r\n   \"topic\": \"ระบบทางเดินอาหาร\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 3 ระบบทางเดินอาหาร · ข้อ 23\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Diarrhoea and vomiting - NHS\",\r\n     \"url\": \"https://www.nhs.uk/symptoms/diarrhoea-and-vomiting/\",\r\n     \"locator\": \"NHS Diarrhoea and vomiting หัวข้อ How to treat diarrhoea and vomiting yourself และ A pharmacist can help รวม oral rehydration sachets\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-03-07\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ประเมินอาการกรดไหลย้อน\",\r\n   \"pages\": \"54–56\",\r\n   \"topic\": \"ระบบทางเดินอาหาร\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 3 ระบบทางเดินอาหาร · ข้อ 24–27\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Gastro-oesophageal reflux disease and dyspepsia in adults: investigation and management\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg184/resources/gastrooesophageal-reflux-disease-and-dyspepsia-in-adults-investigation-and-management-pdf-35109812699845#page=17\",\r\n     \"locator\": \"NICE CG184 หมวด 1.3 Referral guidance และ 1.4 Interventions for uninvestigated dyspepsia การทบทวนยาร่วมและสาเหตุอื่น\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-03-08\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"แน่นท้องกับยาหลายชนิด\",\r\n   \"pages\": \"54–56\",\r\n   \"topic\": \"ระบบทางเดินอาหาร\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 3 ระบบทางเดินอาหาร · ข้อ 28–29\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Antacids\",\r\n     \"url\": \"https://www.nhs.uk/medicines/antacids/\",\r\n     \"locator\": \"NHS Antacids หัวข้อ Common types และ Taking antacids with other medicines ความเสี่ยงรบกวนการดูดซึม\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-03-09\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ท้องผูกระหว่างตั้งครรภ์\",\r\n   \"pages\": \"56–57\",\r\n   \"topic\": \"ระบบทางเดินอาหาร\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 3 ระบบทางเดินอาหาร · ข้อ 30–32\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Common health problems in pregnancy\",\r\n     \"url\": \"https://www.nhs.uk/pregnancy/common-symptoms/common-health-problems/\",\r\n     \"locator\": \"NHS Common health problems in pregnancy หัวข้อ Constipation in pregnancy ใยอาหาร น้ำ กิจกรรม และธาตุเหล็ก\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-03-10\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ถ่ายมีเลือดและไข้\",\r\n   \"pages\": \"57–58\",\r\n   \"topic\": \"ระบบทางเดินอาหาร\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 3 ระบบทางเดินอาหาร · ข้อ 33–40\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Diarrhoea and vomiting - NHS\",\r\n     \"url\": \"https://www.nhs.uk/symptoms/diarrhoea-and-vomiting/\",\r\n     \"locator\": \"NHS Diarrhoea and vomiting หัวข้อ Urgent advice เมื่อถ่ายเป็นเลือด และอาการขาดน้ำรุนแรง\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-03-11\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ภาพเปรียบเทียบโครงสร้างยาในระบบทางเดินอาหาร\",\r\n   \"pages\": \"58–61\",\r\n   \"topic\": \"ระบบทางเดินอาหาร\",\r\n   \"skill\": \"ตรวจสอบภาพและหลักฐาน\",\r\n   \"sourceUnit\": \"บท 3 ระบบทางเดินอาหาร · ข้อ 35–40 · PDF หน้า 58–61\",\r\n   \"status\": \"needs-review\",\r\n   \"verification\": \"needs-review\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NIH PubChem · Search by Chemical Structure or Formula\",\r\n     \"url\": \"https://pubchem.ncbi.nlm.nih.gov/docs/structure-search\",\r\n     \"locator\": \"Starting Points · Identity search using a chemical structure; ใช้เทียบเอกลักษณ์โครงสร้างภายหลังจัดทำภาพใหม่\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-04-01\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ติดตามอาการระหว่างรักษาวัณโรค\",\r\n   \"pages\": \"70–71\",\r\n   \"topic\": \"โรคติดเชื้อ\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 4 โรคติดเชื้อ · ข้อ 1–5\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"CDC · Adverse Events During TB Treatment\",\r\n     \"url\": \"https://www.cdc.gov/tb/hcp/treatment/adverse-events.html\",\r\n     \"locator\": \"CDC Adverse Events During TB Treatment หัวข้อ Patient education และตาราง Hepatic toxicity เทียบกับ Discoloration of body fluids\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-04-02\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"วัณโรคร่วมกับการรักษาเอชไอวี\",\r\n   \"pages\": \"70–73\",\r\n   \"topic\": \"โรคติดเชื้อ\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 4 โรคติดเชื้อ · ข้อ 6–16\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Tuberculosis/HIV Coinfection | NIH\",\r\n     \"url\": \"https://clinicalinfo.hiv.gov/en/guidelines/hiv-clinical-guidelines-adult-and-adolescent-arv/coinfections-tuberculosis-hiv?view=full\",\r\n     \"locator\": \"NIH Adult and Adolescent ARV Guidelines หัวข้อ Drug Interaction Considerations ระหว่าง rifampin, rifabutin, rifapentine กับ ARV\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-04-03\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ปัสสาวะแสบขัดกับอาการใหม่\",\r\n   \"pages\": \"75–77\",\r\n   \"topic\": \"โรคติดเชื้อ\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 4 โรคติดเชื้อ · ข้อ 17–23\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Recommendations | Pyelonephritis (acute): antimicrobial prescribing | Guidance | NICE\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng111/chapter/recommendations\",\r\n     \"locator\": \"NICE NG111 หมวด 1.1 การประเมิน pyelonephritis และ Referral and seeking specialist advice โดยเฉพาะ systemic illness หรือ sepsis\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-04-04\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ตาแดงมีขี้ตา\",\r\n   \"pages\": \"77–79\",\r\n   \"topic\": \"โรคติดเชื้อ\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 4 โรคติดเชื้อ · ข้อ 24–29\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Red eye - NHS\",\r\n     \"url\": \"https://www.nhs.uk/symptoms/red-eye/\",\r\n     \"locator\": \"NHS Red eye หัวข้อ Urgent advice เมื่อใส่คอนแทคเลนส์และตาแดง และ Immediate action required เมื่อปวดแพ้แสงหรือสายตาเปลี่ยน\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-04-05\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ป้องกันเม็ดเลือดแดงแตกจากยามาลาเรีย\",\r\n   \"pages\": \"79–80\",\r\n   \"topic\": \"โรคติดเชื้อ\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 4 โรคติดเชื้อ · ข้อ 30–36\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"CDC · Malaria Treatment Tables, June 2026\",\r\n     \"url\": \"https://www.cdc.gov/malaria/media/pdfs/2026/06/Malaria-Treatment-Tables_20260624.pdf#page=3\",\r\n     \"locator\": \"CDC Malaria Treatment Tables ตาราง Uncomplicated P. vivax or P. ovale ส่วน Anti-relapse treatment และเชิงอรรถเรื่อง quantitative G6PD testing\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-04-06\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"อาการคันรอบทวารเวลากลางคืน\",\r\n   \"pages\": \"80–81\",\r\n   \"topic\": \"โรคติดเชื้อ\",\r\n   \"skill\": \"ให้คำแนะนำและลดการเกิดซ้ำ\",\r\n   \"sourceUnit\": \"บท 4 โรคติดเชื้อ · ข้อ 37–40\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Preventing Pinworm Infection | Pinworm Infection | CDC\",\r\n     \"url\": \"https://www.cdc.gov/pinworm/prevention/index.html\",\r\n     \"locator\": \"CDC Preventing Pinworm Infection หัวข้อ How to prevent infection รวมล้างมือ ทำความสะอาดเล็บ และข้อแนะนำเพื่อป้องกันการติดซ้ำในครัวเรือน\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-04-07\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"โรคติดเชื้อที่ส่งต่อระหว่างคู่เพศสัมพันธ์\",\r\n   \"pages\": \"81–83\",\r\n   \"topic\": \"โรคติดเชื้อ\",\r\n   \"skill\": \"ให้คำแนะนำและลดการเกิดซ้ำ\",\r\n   \"sourceUnit\": \"บท 4 โรคติดเชื้อ · ข้อ 41–50\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"CDC · Trichomoniasis, STI Treatment Guidelines\",\r\n     \"url\": \"https://www.cdc.gov/std/treatment-guidelines/trichomoniasis.htm\",\r\n     \"locator\": \"CDC STI Treatment Guidelines หัวข้อ Other management considerations และ Management of sex partners ของ Trichomoniasis\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-04-08\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ประเมินประวัติวัคซีนก่อนให้บริการ\",\r\n   \"pages\": \"73, 79\",\r\n   \"topic\": \"โรคติดเชื้อ\",\r\n   \"skill\": \"คัดกรองประวัติและความพร้อมรับวัคซีน\",\r\n   \"sourceUnit\": \"บท 4 โรคติดเชื้อ · ข้อ 12–16 และ 29–32\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"กรมควบคุมโรค · กำหนดการให้วัคซีนตามแผนงานสร้างเสริมภูมิคุ้มกันโรค พ.ศ. 2569\",\r\n     \"url\": \"https://ddc.moph.go.th/iag/publishinfodetail.php?publish=17937\",\r\n     \"locator\": \"กรมควบคุมโรค กำหนดการให้วัคซีนตามแผนงานสร้างเสริมภูมิคุ้มกันโรค พ.ศ. 2569 ตารางรายอายุ\"\r\n    },\r\n    {\r\n     \"title\": \"CDC · Vaccine Administration Before Giving Vaccine\",\r\n     \"url\": \"https://www.cdc.gov/vaccines/hcp/administration/before.html\",\r\n     \"locator\": \"Assess needed vaccines และ Screen for contraindications and precautions การตรวจประวัติจากสมุดและหน่วยบริการ\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-04-09\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ภาพตำแหน่งบนโครงสร้างยาต้านจุลชีพ\",\r\n   \"pages\": \"82–85\",\r\n   \"topic\": \"โรคติดเชื้อ\",\r\n   \"skill\": \"ตรวจสอบภาพและหลักฐาน\",\r\n   \"sourceUnit\": \"บท 4 โรคติดเชื้อ · ข้อ 42–50 · PDF หน้า 82–85\",\r\n   \"status\": \"needs-review\",\r\n   \"verification\": \"needs-review\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NIH PubChem · Search by Chemical Structure or Formula\",\r\n     \"url\": \"https://pubchem.ncbi.nlm.nih.gov/docs/structure-search\",\r\n     \"locator\": \"Starting Points · Identity search using a chemical structure; ใช้เทียบเอกลักษณ์โครงสร้างภายหลังจัดทำภาพใหม่\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-05-01\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"เริ่มยาเมตฟอร์มิน\",\r\n   \"pages\": \"92\",\r\n   \"topic\": \"ต่อมไร้ท่อ\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 5 ต่อมไร้ท่อ · ข้อ 2\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE NG5 · Medicines optimisation\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng5/chapter/recommendations\",\r\n     \"locator\": \"NG5 หมวด 1.3 Medicines reconciliation การทำรายการยาที่ถูกต้องและตรวจเทียบข้อมูลหลายแหล่ง\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-05-02\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ยารักษาเบาหวานกับยาใหม่\",\r\n   \"pages\": \"92–93\",\r\n   \"topic\": \"ต่อมไร้ท่อ\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 5 ต่อมไร้ท่อ · ข้อ 3\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Low Blood Glucose (Hypoglycemia) - NIDDK\",\r\n     \"url\": \"https://www.niddk.nih.gov/health-information/diabetes/overview/preventing-problems/low-blood-glucose-hypoglycemia?dkrd=www2.niddk.nih.gov\",\r\n     \"locator\": \"NIDDK Low Blood Glucose หัวข้อ How do I treat low blood glucose และ How should other people treat me if I have severe hypoglycemia\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-05-03\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"เป้าหมายเบาหวานเฉพาะบุคคล\",\r\n   \"pages\": \"93\",\r\n   \"topic\": \"ต่อมไร้ท่อ\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 5 ต่อมไร้ท่อ · ข้อ 4–5\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Blood glucose management | Type 2 diabetes in adults: management  | Guidance | NICE\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng28/chapter/Blood-glucose-management\",\r\n     \"locator\": \"NG28 Blood glucose management หัวข้อ HbA1c targets การตกลงเป้าหมายและการผ่อนเป้าหมายในผู้ที่เสี่ยงภาวะน้ำตาลต่ำ\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-05-04\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ระบุยาจากข้อมูลไม่ครบ\",\r\n   \"pages\": \"93–94\",\r\n   \"topic\": \"ต่อมไร้ท่อ\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 5 ต่อมไร้ท่อ · ข้อ 6–7\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE NG5 · Medicines optimisation\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng5/chapter/recommendations\",\r\n     \"locator\": \"NG5 หมวด 1.2 Communication systems และ 1.3 Medicines reconciliation การระบุชื่อ ขนาด รูปแบบ ความถี่จากแหล่งยืนยัน\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-05-05\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ภาวะไตกับการปรับยาเบาหวาน\",\r\n   \"pages\": \"94–95\",\r\n   \"topic\": \"ต่อมไร้ท่อ\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 5 ต่อมไร้ท่อ · ข้อ 8–10\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"DailyMed · Metformin hydrochloride extended-release tablets\",\r\n     \"url\": \"https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?audience=professional&setid=9eebed09-2562-4d21-b3b3-c06562fe3f99\",\r\n     \"locator\": \"Metformin hydrochloride extended-release tablets ฉลากยา หัวข้อ 2.3 Recommendations for Use in Renal Impairment\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-05-06\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ยาหัวใจและยาเบาหวานหลังจำหน่าย\",\r\n   \"pages\": \"96\",\r\n   \"topic\": \"ต่อมไร้ท่อ\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 5 ต่อมไร้ท่อ · ข้อ 11–12\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE NG5 · Medicines optimisation\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng5/chapter/recommendations\",\r\n     \"locator\": \"NG5 หมวด 1.2 Communication systems for when patients move between care settings และ 1.3 ตรวจสอบรายการยาหลังเปลี่ยนสถานพยาบาล\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-05-07\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ทบทวนก่อนเพิ่มยาลดน้ำตาล\",\r\n   \"pages\": \"96–97\",\r\n   \"topic\": \"ต่อมไร้ท่อ\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 5 ต่อมไร้ท่อ · ข้อ 13–14\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE NG28 · Reviewing medicines\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/NG28/chapter/reviewing-medicines\",\r\n     \"locator\": \"NG28 Reviewing medicines หัวข้อ At each medication review การทบทวนความสม่ำเสมอ ผลข้างเคียง และปัญหาในการใช้ยา\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-05-08\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"เบาหวานกับโรคร่วม\",\r\n   \"pages\": \"96–97\",\r\n   \"topic\": \"ต่อมไร้ท่อ\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 5 ต่อมไร้ท่อ · ข้อ 15–16\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE NG28 · Reviewing medicines\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/NG28/chapter/reviewing-medicines\",\r\n     \"locator\": \"NG28 Reviewing medicines หัวข้อ Medication review การเลือกแผนตามความต้องการ ประวัติการรักษา และโรคร่วม\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-05-09\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ไทรอยด์เป็นพิษในครรภ์\",\r\n   \"pages\": \"97–99\",\r\n   \"topic\": \"ต่อมไร้ท่อ\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 5 ต่อมไร้ท่อ · ข้อ 17–24\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Hyperthyroidism in Pregnancy  | American Thyroid Association\",\r\n     \"url\": \"https://www.thyroid.org/hyperthyroidism-in-pregnancy/\",\r\n     \"locator\": \"American Thyroid Association, Hyperthyroidism in Pregnancy หัวข้อ How should hyperthyroidism be treated during pregnancy?\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-05-10\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ทบทวนยาทดแทนไทรอยด์\",\r\n   \"pages\": \"100–101\",\r\n   \"topic\": \"ต่อมไร้ท่อ\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 5 ต่อมไร้ท่อ · ข้อ 25–32\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"DailyMed · SYNTHROID (levothyroxine sodium), prescribing information\",\r\n     \"url\": \"https://www.dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=b9aea421-ae9b-439a-90a3-07a0a50e835d&type=display\",\r\n     \"locator\": \"SYNTHROID prescribing information หัวข้อ 2.1 General Administration Information และ 7.1 Drugs Known to Affect Thyroid Hormone Pharmacokinetics ตาราง calcium carbonate และ ferrous sulfate\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-05-11\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ประเมินผลิตภัณฑ์ควบคุมน้ำหนัก\",\r\n   \"pages\": \"102–104\",\r\n   \"topic\": \"ต่อมไร้ท่อ\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 5 ต่อมไร้ท่อ · ข้อ 33–40\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"US FDA · Weight Loss Product Notifications\",\r\n     \"url\": \"https://www.fda.gov/drugs/medication-health-fraud-notifications/weight-loss-product-notifications\",\r\n     \"locator\": \"FDA Weight Loss Product Notifications บทนำและรายชื่อผลิตภัณฑ์ที่ตรวจพบส่วนประกอบยาแอบแฝง\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-05-12\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ภาพโครงสร้างยาเบาหวานคนละชุด\",\r\n   \"pages\": \"92–95\",\r\n   \"topic\": \"ต่อมไร้ท่อ\",\r\n   \"skill\": \"ตรวจสอบภาพและหลักฐาน\",\r\n   \"sourceUnit\": \"บท 5 ต่อมไร้ท่อ · ข้อ 1, 6–10 · PDF หน้า 92–95\",\r\n   \"status\": \"needs-review\",\r\n   \"verification\": \"needs-review\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NIH PubChem · Search by Chemical Structure or Formula\",\r\n     \"url\": \"https://pubchem.ncbi.nlm.nih.gov/docs/structure-search\",\r\n     \"locator\": \"Starting Points · Identity search using a chemical structure; ใช้เทียบเอกลักษณ์โครงสร้างภายหลังจัดทำภาพใหม่\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-05-13\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"แปลผลต่อมไทรอยด์จากข้อมูลไม่ครบ\",\r\n   \"pages\": \"101\",\r\n   \"topic\": \"ต่อมไร้ท่อ\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 5 ต่อมไร้ท่อ · ข้อ 29–32\",\r\n   \"status\": \"needs-review\",\r\n   \"verification\": \"needs-review\",\r\n   \"refs\": []\r\n  },\r\n  {\r\n   \"id\": \"ple-06-01\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ปวดข้อระหว่างใช้ยาหัวใจ\",\r\n   \"pages\": \"114–115\",\r\n   \"topic\": \"กระดูกและข้อ\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 6 กระดูกและข้อ · ข้อ 1–3\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE NG226 · Osteoarthritis in over 16s\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng226/chapter/Recommendations\",\r\n     \"locator\": \"NICE NG226 ข้อ 1.4.4 Oral NSAIDs ปัจจัยเสี่ยงของทางเดินอาหาร ไต ตับ หัวใจ ยาที่ใช้ และโรคร่วม\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-06-02\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"กระดูกหักจากการล้มในบ้าน\",\r\n   \"pages\": \"114–116\",\r\n   \"topic\": \"กระดูกและข้อ\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 6 กระดูกและข้อ · ข้อ 4–10\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NOGG · Clinical guideline for the prevention and treatment of osteoporosis (2024)\",\r\n     \"url\": \"https://www.nogg.org.uk/sites/nogg/download/NOGG-Guideline-2024.pdf?v5=#page=46\",\r\n     \"locator\": \"NOGG 2024 หมวด 9 Models of care for fracture prevention และหัวข้อ Fracture liaison services ประเมินความเสี่ยงหักซ้ำและการล้มหลัง fragility fracture\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-06-03\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"เกาต์กำเริบซ้ำ\",\r\n   \"pages\": \"116–118\",\r\n   \"topic\": \"กระดูกและข้อ\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 6 กระดูกและข้อ · ข้อ 11–15\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Gout: diagnosis and management\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng219/resources/gout-diagnosis-and-management-pdf-66143783599045#page=11\",\r\n     \"locator\": \"NICE NG219 หมวด 1.3 Follow-up after a gout flare และ 1.5 Long-term management of gout ข้อ 1.5.1 กรณีกำเริบหลายครั้ง\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-06-04\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ข้ออักเสบและการติดตามยา\",\r\n   \"pages\": \"122–123\",\r\n   \"topic\": \"กระดูกและข้อ\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 6 กระดูกและข้อ · ข้อ 16–34\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Methotrexate monitoring – NHS SPS - Specialist Pharmacy Service – The first stop for professional medicines advice\",\r\n     \"url\": \"https://sps.nhs.uk/monitorings/methotrexate-monitoring/\",\r\n     \"locator\": \"NHS SPS Methotrexate monitoring หัวข้อ After started or dose changed — Rheumatology patients และ Ongoing once stable — Rheumatology patients\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-06-05\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"เลือกยาบรรเทาปวดในวัยสูงอายุ\",\r\n   \"pages\": \"123–125\",\r\n   \"topic\": \"กระดูกและข้อ\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 6 กระดูกและข้อ · ข้อ 35–40\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE NG226 · Osteoarthritis in over 16s\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng226/chapter/Recommendations\",\r\n     \"locator\": \"NICE NG226 ข้อ 1.4.2–1.4.4 ยาทา NSAID ในข้อเข่าเสื่อม และการพิจารณายากินเมื่อยาทาไม่เหมาะหรือไม่ได้ผล\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-06-06\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ข้ออักเสบหลายข้อที่นิ้วมือ\",\r\n   \"pages\": \"118, 122–123\",\r\n   \"topic\": \"กระดูกและข้อ\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 6 กระดูกและข้อ · ข้อ 17\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Recommendations | Rheumatoid arthritis in adults: management | Guidance | NICE\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng100/chapter/Recommendations\",\r\n     \"locator\": \"NICE NG100 ข้อ 1.1.1 Referral from primary care ผู้มี persistent synovitis โดยเฉพาะข้อเล็กหรือหลายข้อ แม้ผลเลือดปกติ\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-07-01\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ผื่นเรื้อรังที่ไรผม\",\r\n   \"pages\": \"133\",\r\n   \"topic\": \"ผิวหนัง\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 7 ผิวหนัง · ข้อ 1–3\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"MHRA · Topical corticosteroids and withdrawal reactions\",\r\n     \"locator\": \"About topical steroids — potency, face and eyelids\",\r\n     \"url\": \"https://www.gov.uk/guidance/topical-corticosteroids-and-withdrawal-reactions\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-07-02\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ตุ่มรอบปากกับอาการทางตา\",\r\n   \"pages\": \"134\",\r\n   \"topic\": \"ผิวหนัง\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 7 ผิวหนัง · ข้อ 4\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Herpes simplex eye infections\",\r\n     \"locator\": \"Urgent advice; Treatment for herpes simplex eye infections — same-day eye specialist assessment\",\r\n     \"url\": \"https://www.nhs.uk/conditions/herpes-simplex-eye-infections/\"\r\n    },\r\n    {\r\n     \"title\": \"NHS · Red eye\",\r\n     \"locator\": \"Urgent advice and Immediate action required — pain, light sensitivity and change in sight\",\r\n     \"url\": \"https://www.nhs.uk/symptoms/red-eye/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-07-03\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"สิวอักเสบที่รักษาต่อเนื่อง\",\r\n   \"pages\": \"134–135\",\r\n   \"topic\": \"ผิวหนัง\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 7 ผิวหนัง · ข้อ 5–6\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE NG198 · Acne vulgaris\",\r\n     \"locator\": \"Recommendations 1.5.11–1.5.12 — antibiotic monotherapy and review at 12 weeks\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng198/resources/acnevulgaris-management-pdf-66142088866501#page=16\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-07-04\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"สะเก็ดเงินกับแผนยาที่ออกฤทธิ์ทั่วร่างกาย\",\r\n   \"pages\": \"135\",\r\n   \"topic\": \"ผิวหนัง\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 7 ผิวหนัง · ข้อ 7–9\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE CG153 · Psoriasis: assessment and management\",\r\n     \"locator\": \"1.5.2.12–1.5.2.16 Methotrexate and risk of hepatotoxicity\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg153/chapter/Recommendations\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-07-05\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ผื่นที่เท้าในคนใส่รองเท้าปิด\",\r\n   \"pages\": \"135–136\",\r\n   \"topic\": \"ผิวหนัง\",\r\n   \"skill\": \"ให้คำแนะนำและลดการเกิดซ้ำ\",\r\n   \"sourceUnit\": \"บท 7 ผิวหนัง · ข้อ 10–11\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Athlete’s foot\",\r\n     \"locator\": \"How you can treat athlete’s foot yourself; How to prevent athlete’s foot\",\r\n     \"url\": \"https://www.nhs.uk/conditions/Athletes-foot/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-07-06\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"บวมและหายใจลำบากหลังใช้ยา\",\r\n   \"pages\": \"136\",\r\n   \"topic\": \"ผิวหนัง\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 7 ผิวหนัง · ข้อ 12–14\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Resuscitation Council UK · First Aid Guidelines 2025\",\r\n     \"locator\": \"Anaphylaxis — recognition, summoning emergency services and intramuscular adrenaline\",\r\n     \"url\": \"https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/first-aid-guidelines\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-07-07\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ผื่นสัมผัสรองเท้าหรือสารใหม่\",\r\n   \"pages\": \"137\",\r\n   \"topic\": \"ผิวหนัง\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 7 ผิวหนัง · ข้อ 15–17\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Contact dermatitis: Diagnosis\",\r\n     \"locator\": \"Identifying the cause — products, work, hobbies and symptom pattern\",\r\n     \"url\": \"https://www.nhs.uk/conditions/contact-dermatitis/diagnosis/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-07-08\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"บาดแผลกับประวัติแพ้เพนิซิลลิน\",\r\n   \"pages\": \"138\",\r\n   \"topic\": \"ผิวหนัง\",\r\n   \"skill\": \"ประเมินและบันทึกประวัติแพ้ยา\",\r\n   \"sourceUnit\": \"บท 7 ผิวหนัง · ข้อ 18–19\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE CG183 · Drug allergy: diagnosis and management\",\r\n     \"locator\": \"1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-07-09\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ตาปลากับแรงกดที่เท้า\",\r\n   \"pages\": \"138–139\",\r\n   \"topic\": \"ผิวหนัง\",\r\n   \"skill\": \"ให้คำแนะนำและลดการเกิดซ้ำ\",\r\n   \"sourceUnit\": \"บท 7 ผิวหนัง · ข้อ 20–21\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Corns and calluses\",\r\n     \"locator\": \"How you can treat corns and calluses yourself — wide shoes, cushions and footwear\",\r\n     \"url\": \"https://www.nhs.uk/conditions/corns-and-calluses/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-07-10\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"เล็บเปลี่ยนสีก่อนใช้ยารับประทาน\",\r\n   \"pages\": \"139–140\",\r\n   \"topic\": \"ผิวหนัง\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 7 ผิวหนัง · ข้อ 25–26\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"American Academy of Dermatology · Choosing Wisely\",\r\n     \"locator\": \"Oral antifungal therapy for suspected nail fungus — confirm fungal infection first\",\r\n     \"url\": \"https://www.aad.org/member/clinical-quality/clinical-care/wisely\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-07-11\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ผื่นคันในคนร่วมบ้าน\",\r\n   \"pages\": \"140–141\",\r\n   \"topic\": \"ผิวหนัง\",\r\n   \"skill\": \"ให้คำแนะนำและลดการเกิดซ้ำ\",\r\n   \"sourceUnit\": \"บท 7 ผิวหนัง · ข้อ 28–30\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"CDC · Preventing Scabies\",\r\n     \"locator\": \"Preventing scabies — simultaneous treatment of household members and close contacts; bedding and clothing\",\r\n     \"url\": \"https://www.cdc.gov/scabies/prevention/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-07-12\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ผื่นหลายตำแหน่งกับการเลือกยาทา\",\r\n   \"pages\": \"141\",\r\n   \"topic\": \"ผิวหนัง\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 7 ผิวหนัง · ข้อ 31–32\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"MHRA · Topical corticosteroids and withdrawal reactions\",\r\n     \"locator\": \"About topical steroids — potency, face and eyelids\",\r\n     \"url\": \"https://www.gov.uk/guidance/topical-corticosteroids-and-withdrawal-reactions\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-07-13\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ตุ่มน้ำบริเวณอวัยวะเพศ\",\r\n   \"pages\": \"142\",\r\n   \"topic\": \"ผิวหนัง\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 7 ผิวหนัง · ข้อ 33\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"CDC · Diseases characterized by genital, anal, or perianal ulcers\",\r\n     \"locator\": \"Diagnostic evaluation of genital ulcers — syphilis tests and HSV NAAT or culture\",\r\n     \"url\": \"https://www.cdc.gov/std/treatment-guidelines/genital-ulcers.htm\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-07-14\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ผื่นพุพองในผู้ใช้ยากันชัก\",\r\n   \"pages\": \"142–143\",\r\n   \"topic\": \"ผิวหนัง\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 7 ผิวหนัง · ข้อ 34–36\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Stevens-Johnson syndrome\",\r\n     \"locator\": \"Immediate action required — rash, blistering, peeling skin and mouth or eye involvement\",\r\n     \"url\": \"https://www.nhs.uk/conditions/stevens-johnson-syndrome/\"\r\n    },\r\n    {\r\n     \"title\": \"NICE CG183 · Drug allergy: diagnosis and management\",\r\n     \"locator\": \"1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-07-15\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"คันหนังศีรษะในเด็กนักเรียน\",\r\n   \"pages\": \"143\",\r\n   \"topic\": \"ผิวหนัง\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 7 ผิวหนัง · ข้อ 37\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Head lice and nits\",\r\n     \"locator\": \"How to check if someone has head lice; Wet combing\",\r\n     \"url\": \"https://www.nhs.uk/conditions/head-lice-and-nits/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-07-16\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ตุ่มผิวขรุขระที่มือ\",\r\n   \"pages\": \"143–144\",\r\n   \"topic\": \"ผิวหนัง\",\r\n   \"skill\": \"ให้คำแนะนำและลดการเกิดซ้ำ\",\r\n   \"sourceUnit\": \"บท 7 ผิวหนัง · ข้อ 38–39\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Warts and verrucas\",\r\n     \"locator\": \"How to stop warts and verrucas spreading — avoid picking and sharing personal items\",\r\n     \"url\": \"https://www.nhs.uk/conditions/warts-and-verrucas/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-07-17\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ผลิตภัณฑ์ทาผิวซ้ำและไวต่อแสง\",\r\n   \"pages\": \"139–140\",\r\n   \"topic\": \"ผิวหนัง\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 7 ผิวหนัง · ข้อ 22–24, 27\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Contact dermatitis: Diagnosis\",\r\n     \"locator\": \"Identifying the cause — products, work, hobbies and symptom pattern\",\r\n     \"url\": \"https://www.nhs.uk/conditions/contact-dermatitis/diagnosis/\"\r\n    },\r\n    {\r\n     \"title\": \"DermNet · Photocontact dermatitis\",\r\n     \"locator\": \"How is photocontact dermatitis diagnosed? — temporal association of skin contact and sun exposure\",\r\n     \"url\": \"https://dermnetnz.org/topics/photocontact-dermatitis\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-08-01\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ตาแดงตามัวและโรคต้อหินที่ติดตามภายหลัง\",\r\n   \"pages\": \"155\",\r\n   \"topic\": \"ตา หู จมูก และคอ\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 8 ตา หู จมูก และคอ · ข้อ 1–3\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Red eye\",\r\n     \"locator\": \"Urgent advice and Immediate action required — pain, light sensitivity and change in sight\",\r\n     \"url\": \"https://www.nhs.uk/symptoms/red-eye/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-08-02\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ตาแดงข้างเดียวร่วมกับปวดตา\",\r\n   \"pages\": \"156–157\",\r\n   \"topic\": \"ตา หู จมูก และคอ\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 8 ตา หู จมูก และคอ · ข้อ 4–7\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Red eye\",\r\n     \"locator\": \"Urgent advice and Immediate action required — pain, light sensitivity and change in sight\",\r\n     \"url\": \"https://www.nhs.uk/symptoms/red-eye/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-08-03\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"อาการทางตาที่เปลี่ยนระหว่างใช้ยา\",\r\n   \"pages\": \"157–158\",\r\n   \"topic\": \"ตา หู จมูก และคอ\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 8 ตา หู จมูก และคอ · ข้อ 8–9\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Red eye\",\r\n     \"locator\": \"Urgent advice and Immediate action required — pain, light sensitivity and change in sight\",\r\n     \"url\": \"https://www.nhs.uk/symptoms/red-eye/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-08-04\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ปวดตารุนแรง เห็นวงรอบไฟ\",\r\n   \"pages\": \"159\",\r\n   \"topic\": \"ตา หู จมูก และคอ\",\r\n   \"skill\": \"คัดกรองต้อหินมุมปิดเฉียบพลัน\",\r\n   \"sourceUnit\": \"บท 8 ตา หู จมูก และคอ · ข้อ 14–16\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Glaucoma Research Foundation · Allergy and decongestant medications\",\r\n     \"locator\": \"Angle-closure and open-angle glaucoma; checking OTC combination products with the eye specialist\",\r\n     \"url\": \"https://glaucoma.org/articles/when-people-with-glaucoma-should-avoid-allergy-and-decongestant-medications\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-08-05\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ปวดหูและการได้ยินเปลี่ยน\",\r\n   \"pages\": \"160\",\r\n   \"topic\": \"ตา หู จมูก และคอ\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 8 ตา หู จมูก และคอ · ข้อ 17–18\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Ear infections\",\r\n     \"locator\": \"Urgent advice — new hearing loss or change in hearing; clinical examination of the ear\",\r\n     \"url\": \"https://www.nhs.uk/conditions/ear-infections/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-08-06\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ปวดหูหลังสัมผัสน้ำ\",\r\n   \"pages\": \"160–161\",\r\n   \"topic\": \"ตา หู จมูก และคอ\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 8 ตา หู จมูก และคอ · ข้อ 19–22\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"AAO-HNSF · Acute Otitis Externa clinical practice guideline\",\r\n     \"locator\": \"Key action statements 2 and 7 — tympanic membrane status and non-ototoxic topical preparations\",\r\n     \"url\": \"https://www.entnet.org/resource/aao-hnsf-updated-cpg-acute-otitis-externa-press-release-fact-sheet/\"\r\n    },\r\n    {\r\n     \"title\": \"NHS · Ear infections\",\r\n     \"locator\": \"Urgent advice — new hearing loss or change in hearing; clinical examination of the ear\",\r\n     \"url\": \"https://www.nhs.uk/conditions/ear-infections/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-08-07\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ภูมิแพ้กับยาพ่นจมูก\",\r\n   \"pages\": \"162–163\",\r\n   \"topic\": \"ตา หู จมูก และคอ\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 8 ตา หู จมูก และคอ · ข้อ 23–28\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Allergic rhinitis\",\r\n     \"locator\": \"Causes of allergic rhinitis; How to prevent allergic rhinitis\",\r\n     \"url\": \"https://www.nhs.uk/conditions/allergic-rhinitis/\"\r\n    },\r\n    {\r\n     \"title\": \"King’s College Hospital NHS Foundation Trust · How to use your nasal spray\",\r\n     \"locator\": \"Patient information leaflet, p. 1 — preparation, positioning and spray technique\",\r\n     \"url\": \"https://www.kch.nhs.uk/wp-content/uploads/2023/01/pl-058.3-nasal-spray.pdf#page=1\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-08-08\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ไซนัสอักเสบกับประวัติแพ้ยา\",\r\n   \"pages\": \"164\",\r\n   \"topic\": \"ตา หู จมูก และคอ\",\r\n   \"skill\": \"ประเมินและบันทึกประวัติแพ้ยา\",\r\n   \"sourceUnit\": \"บท 8 ตา หู จมูก และคอ · ข้อ 29–30\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE CG183 · Drug allergy: diagnosis and management\",\r\n     \"locator\": \"1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-08-09\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"คัดจมูกมากขึ้นหลังพ่นยาบ่อย\",\r\n   \"pages\": \"165\",\r\n   \"topic\": \"ตา หู จมูก และคอ\",\r\n   \"skill\": \"แยกภาวะคัดจมูกจากยา\",\r\n   \"sourceUnit\": \"บท 8 ตา หู จมูก และคอ · ข้อ 31\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE NG5 · Medicines optimisation\",\r\n     \"locator\": \"1.2 Medicines-related communication systems and 1.3 Medicines reconciliation — current medicine name, strength, form, dose, timing and frequency\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng5/chapter/recommendations\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-08-10\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ยาหวัดในเด็กเล็ก\",\r\n   \"pages\": \"165–166\",\r\n   \"topic\": \"ตา หู จมูก และคอ\",\r\n   \"skill\": \"ความปลอดภัยของยาที่ผู้ดูแลให้เด็ก\",\r\n   \"sourceUnit\": \"บท 8 ตา หู จมูก และคอ · ข้อ 32\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"US FDA · Giving children the right medicine and dose\",\r\n     \"locator\": \"Read the Drug Facts label — active ingredients, age or weight directions and measuring devices\",\r\n     \"url\": \"https://www.fda.gov/drugs/safe-use-over-counter-otc-medicines-children/got-sick-kid-dont-guess-read-label-make-sure-youre-giving-your-children-right-medicine-and-right\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-08-11\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"เจ็บคอร่วมกับประวัติแพ้ยาและยาประจำ\",\r\n   \"pages\": \"166–167\",\r\n   \"topic\": \"ตา หู จมูก และคอ\",\r\n   \"skill\": \"ใช้ยาปฏิชีวนะอย่างสมเหตุผล\",\r\n   \"sourceUnit\": \"บท 8 ตา หู จมูก และคอ · ข้อ 33–35\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"AHRQ · Use the Teach-Back Method: Tool 5\",\r\n     \"locator\": \"Health Literacy Universal Precautions Toolkit, 3rd ed., Tool 5: ask patients to explain instructions in their own words\",\r\n     \"url\": \"https://www.ahrq.gov/health-literacy/improve/precautions/tool5.html\"\r\n    },\r\n    {\r\n     \"title\": \"NICE NG5 · Medicines optimisation\",\r\n     \"locator\": \"1.2 Medicines-related communication systems and 1.3 Medicines reconciliation — current medicine name, strength, form, dose, timing and frequency\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng5/chapter/recommendations\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-08-12\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"เจ็บคอและความน่าจะเป็นของเชื้อ\",\r\n   \"pages\": \"167–168\",\r\n   \"topic\": \"ตา หู จมูก และคอ\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 8 ตา หู จมูก และคอ · ข้อ 36–38\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"CDC · Clinical Guidance for Group A Streptococcal Pharyngitis\",\r\n     \"locator\": \"Testing and diagnosis — viral features, RADT or throat culture and negative test in children\",\r\n     \"url\": \"https://www.cdc.gov/group-a-strep/hcp/clinical-guidance/strep-throat.html\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-08-13\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"เจ็บคอในเด็กกับปัญหารายการยา\",\r\n   \"pages\": \"168–169\",\r\n   \"topic\": \"ตา หู จมูก และคอ\",\r\n   \"skill\": \"ประเมินและบันทึกประวัติแพ้ยา\",\r\n   \"sourceUnit\": \"บท 8 ตา หู จมูก และคอ · ข้อ 38–40\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"US FDA · Giving children the right medicine and dose\",\r\n     \"locator\": \"Read the Drug Facts label — active ingredients, age or weight directions and measuring devices\",\r\n     \"url\": \"https://www.fda.gov/drugs/safe-use-over-counter-otc-medicines-children/got-sick-kid-dont-guess-read-label-make-sure-youre-giving-your-children-right-medicine-and-right\"\r\n    },\r\n    {\r\n     \"title\": \"NICE CG183 · Drug allergy: diagnosis and management\",\r\n     \"locator\": \"1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-08-14\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"จ่ายยาหยอดตาคนละรูปแบบ\",\r\n   \"pages\": \"158–159\",\r\n   \"topic\": \"ตา หู จมูก และคอ\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 8 ตา หู จมูก และคอ · ข้อ 10–13\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE NG5 · Medicines optimisation\",\r\n     \"locator\": \"1.2 Medicines-related communication systems and 1.3 Medicines reconciliation — current medicine name, strength, form, dose, timing and frequency\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng5/chapter/recommendations\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-09-01\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ประเมินรูปแบบปวดศีรษะ\",\r\n   \"pages\": \"182–183\",\r\n   \"topic\": \"ระบบประสาทและจิตเวช\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 9 ระบบประสาทและจิตเวช · ข้อ 1–4\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE CG150 · Headaches in over 12s\",\r\n     \"locator\": \"1.1 Assessment and 1.2 Diagnosis — headache features, diary and medication use\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg150/chapter/Recommendations\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-09-02\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ไมเกรนกับโรคร่วม\",\r\n   \"pages\": \"183\",\r\n   \"topic\": \"ระบบประสาทและจิตเวช\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 9 ระบบประสาทและจิตเวช · ข้อ 5\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE CG150 · Headaches in over 12s\",\r\n     \"locator\": \"1.1 Assessment and 1.2 Diagnosis — headache features, diary and medication use\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg150/chapter/Recommendations\"\r\n    },\r\n    {\r\n     \"title\": \"DailyMed · Sumatriptan tablets, prescribing information\",\r\n     \"locator\": \"4 Contraindications and 5.1 Myocardial ischemia — ischemic coronary disease and coronary vasospasm\",\r\n     \"url\": \"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=2efd4269-5657-9669-e063-6394a90a583a\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-09-03\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ปวดศีรษะและแพ้ยาแก้ปวด\",\r\n   \"pages\": \"184\",\r\n   \"topic\": \"ระบบประสาทและจิตเวช\",\r\n   \"skill\": \"ประเมินและบันทึกประวัติแพ้ยา\",\r\n   \"sourceUnit\": \"บท 9 ระบบประสาทและจิตเวช · ข้อ 6\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE CG183 · Drug allergy: diagnosis and management\",\r\n     \"locator\": \"1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-09-04\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ปวดศีรษะทุกวันช่วงงานหนัก\",\r\n   \"pages\": \"184\",\r\n   \"topic\": \"ระบบประสาทและจิตเวช\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 9 ระบบประสาทและจิตเวช · ข้อ 7\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE CG150 · Headaches in over 12s\",\r\n     \"locator\": \"1.1 Assessment and 1.2 Diagnosis — headache features, diary and medication use\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg150/chapter/Recommendations\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-09-05\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ปวดศีรษะในครรภ์\",\r\n   \"pages\": \"185\",\r\n   \"topic\": \"ระบบประสาทและจิตเวช\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 9 ระบบประสาทและจิตเวช · ข้อ 8\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"AAFP · Headache During Pregnancy and Breastfeeding: ACOG Recommendations\",\r\n     \"locator\": \"Secondary headaches in pregnancy, Table 1 — change from baseline, high blood pressure and other red flags\",\r\n     \"url\": \"https://www.aafp.org/afp/2023/0700/practice-guidelines-headache-pregnancy-breastfeeding.pdf#page=2\"\r\n    },\r\n    {\r\n     \"title\": \"NICE CG150 · Headaches in over 12s\",\r\n     \"locator\": \"1.1 Assessment and 1.2 Diagnosis — headache features, diary and medication use\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg150/chapter/Recommendations\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-09-06\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"สับสนหลังหยุดดื่มแอลกอฮอล์\",\r\n   \"pages\": \"185–186\",\r\n   \"topic\": \"ระบบประสาทและจิตเวช\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 9 ระบบประสาทและจิตเวช · ข้อ 9–13\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE CG100 · Alcohol-use disorders: physical complications\",\r\n     \"locator\": \"1.1.1 Admission to hospital and 1.1.2 Assessment and monitoring of acute alcohol withdrawal\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg100/chapter/Recommendations\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-09-07\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"มือสั่นภายหลังลดการดื่ม\",\r\n   \"pages\": \"186\",\r\n   \"topic\": \"ระบบประสาทและจิตเวช\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 9 ระบบประสาทและจิตเวช · ข้อ 14\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE CG100 · Alcohol-use disorders: physical complications\",\r\n     \"locator\": \"1.1.1 Admission to hospital and 1.1.2 Assessment and monitoring of acute alcohol withdrawal\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg100/chapter/Recommendations\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-09-08\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ไม่รู้สึกตัวและหายใจช้าหลังได้รับยา\",\r\n   \"pages\": \"186–187\",\r\n   \"topic\": \"ระบบประสาทและจิตเวช\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 9 ระบบประสาทและจิตเวช · ข้อ 15–16\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"CDC · What to Do If You Think Someone Is Overdosing\",\r\n     \"locator\": \"Steps to respond to suspected opioid overdose — emergency services, naloxone and breathing support\",\r\n     \"url\": \"https://www.cdc.gov/stop-overdose/response/index.html\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-09-09\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"เลือกวิธีใช้นิโคตินทดแทน\",\r\n   \"pages\": \"187–188\",\r\n   \"topic\": \"ระบบประสาทและจิตเวช\",\r\n   \"skill\": \"สอนใช้ยาและอุปกรณ์\",\r\n   \"sourceUnit\": \"บท 9 ระบบประสาทและจิตเวช · ข้อ 17–20\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"CDC · How to Use Quit Smoking Medicines\",\r\n     \"locator\": \"Nicotine patch and nicotine gum — product-specific instructions for use\",\r\n     \"url\": \"https://www.cdc.gov/tobacco/campaign/tips/quit-smoking/quit-smoking-medications/how-to-use-quit-smoking-medicines/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-09-10\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"กลับมาวางแผนเลิกบุหรี่หลังเคยไม่สำเร็จ\",\r\n   \"pages\": \"188\",\r\n   \"topic\": \"ระบบประสาทและจิตเวช\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 9 ระบบประสาทและจิตเวช · ข้อ 21\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"WHO · Clinical treatment guideline for tobacco cessation in adults\",\r\n     \"locator\": \"Recommendations for behavioural support and pharmacotherapy; combining behavioural and pharmacological treatments\",\r\n     \"url\": \"https://www.who.int/publications/i/item/9789240096431\"\r\n    },\r\n    {\r\n     \"title\": \"CDC · How to Use Quit Smoking Medicines\",\r\n     \"locator\": \"Nicotine patch and nicotine gum — product-specific instructions for use\",\r\n     \"url\": \"https://www.cdc.gov/tobacco/campaign/tips/quit-smoking/quit-smoking-medications/how-to-use-quit-smoking-medicines/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-09-11\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"เลิกบุหรี่ในผู้มีโรคร่วม\",\r\n   \"pages\": \"188\",\r\n   \"topic\": \"ระบบประสาทและจิตเวช\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 9 ระบบประสาทและจิตเวช · ข้อ 22–23\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"WHO · Clinical treatment guideline for tobacco cessation in adults\",\r\n     \"locator\": \"Recommendations for behavioural support and pharmacotherapy; combining behavioural and pharmacological treatments\",\r\n     \"url\": \"https://www.who.int/publications/i/item/9789240096431\"\r\n    },\r\n    {\r\n     \"title\": \"CDC · How to Use Quit Smoking Medicines\",\r\n     \"locator\": \"Nicotine patch and nicotine gum — product-specific instructions for use\",\r\n     \"url\": \"https://www.cdc.gov/tobacco/campaign/tips/quit-smoking/quit-smoking-medications/how-to-use-quit-smoking-medicines/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-09-12\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ความวิตกกังวลที่ส่งผลต่อชีวิต\",\r\n   \"pages\": \"189\",\r\n   \"topic\": \"ระบบประสาทและจิตเวช\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 9 ระบบประสาทและจิตเวช · ข้อ 24\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE CG113 · Generalised anxiety disorder and panic disorder in adults\",\r\n     \"locator\": \"1.2 Stepped care for people with GAD — Step 1 identification and comprehensive assessment of distress, function and comorbidities\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg113/chapter/Recommendations\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-09-13\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"นอนไม่หลับช่วงมีความเครียด\",\r\n   \"pages\": \"189\",\r\n   \"topic\": \"ระบบประสาทและจิตเวช\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 9 ระบบประสาทและจิตเวช · ข้อ 25–26\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Insomnia\",\r\n     \"locator\": \"Symptoms of insomnia; What causes insomnia? — daytime effects, caffeine, alcohol, medicines and other conditions\",\r\n     \"url\": \"https://www.nhs.uk/conditions/insomnia/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-09-14\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ทุกข์หลังผ่านเหตุการณ์สะเทือนใจ\",\r\n   \"pages\": \"190\",\r\n   \"topic\": \"ระบบประสาทและจิตเวช\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 9 ระบบประสาทและจิตเวช · ข้อ 27\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE NG116 · Post-traumatic stress disorder\",\r\n     \"locator\": \"1.1.3 Recognition of PTSD; Assessment and coordination of care — risk and functional impairment\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng116/chapter/recommendations\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-09-15\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ความกังวลกับยาที่ทำให้ง่วง\",\r\n   \"pages\": \"191\",\r\n   \"topic\": \"ระบบประสาทและจิตเวช\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 9 ระบบประสาทและจิตเวช · ข้อ 31–32\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"US FDA · Some Medicines and Driving Don’t Mix\",\r\n     \"locator\": \"Which medicines can affect driving? — sedatives and antihistamines\",\r\n     \"url\": \"https://www.fda.gov/consumers/consumer-updates/some-medicines-and-driving-dont-mix\"\r\n    },\r\n    {\r\n     \"title\": \"NICE NG5 · Medicines optimisation\",\r\n     \"locator\": \"1.2 Medicines-related communication systems and 1.3 Medicines reconciliation — current medicine name, strength, form, dose, timing and frequency\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng5/chapter/recommendations\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-09-16\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ติดตามความปลอดภัยหลังเริ่มยาต้านซึมเศร้า\",\r\n   \"pages\": \"191–192\",\r\n   \"topic\": \"ระบบประสาทและจิตเวช\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 9 ระบบประสาทและจิตเวช · ข้อ 33–38\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE NG222 · Depression in adults: treatment and management\",\r\n     \"locator\": \"1.2 Recognition and assessment — functional impairment, course, risk assessment and suicide risk\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng222/resources/depression-in-adults-treatment-and-management-pdf-66143832307909#page=10\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-09-17\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ภาวะซึมเศร้าที่กินได้น้อยลง\",\r\n   \"pages\": \"192–193\",\r\n   \"topic\": \"ระบบประสาทและจิตเวช\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 9 ระบบประสาทและจิตเวช · ข้อ 39\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE NG222 · Depression in adults: treatment and management\",\r\n     \"locator\": \"1.2 Recognition and assessment — functional impairment, course, risk assessment and suicide risk\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng222/resources/depression-in-adults-treatment-and-management-pdf-66143832307909#page=10\"\r\n    },\r\n    {\r\n     \"title\": \"NHLBI · Anemia: Diagnosis\",\r\n     \"locator\": \"Medical history, complete blood count and additional tests to establish cause\",\r\n     \"url\": \"https://www.nhlbi.nih.gov/health/anemia/diagnosis\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-09-18\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ภาวะซึมเศร้าหลังเหตุการณ์หัวใจ\",\r\n   \"pages\": \"193\",\r\n   \"topic\": \"ระบบประสาทและจิตเวช\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 9 ระบบประสาทและจิตเวช · ข้อ 40\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS Specialist Pharmacy Service · Choosing an antidepressant for people with coronary heart disease\",\r\n     \"locator\": \"General considerations; preferred antidepressants — cardiovascular effects and medicines-related risks\",\r\n     \"url\": \"https://sps.nhs.uk/articles/choosing-an-antidepressant-for-people-with-coronary-heart-disease/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-09-19\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ยากดประสาทหลายชนิด\",\r\n   \"pages\": \"187\",\r\n   \"topic\": \"ระบบประสาทและจิตเวช\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 9 ระบบประสาทและจิตเวช · ข้อ 16\",\r\n   \"status\": \"needs-review\",\r\n   \"verification\": \"needs-review\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Poisoning\",\r\n     \"locator\": \"Immediate action required — loss of consciousness or breathing difficulty after possible exposure\",\r\n     \"url\": \"https://www.nhs.uk/conditions/Poisoning/\"\r\n    },\r\n    {\r\n     \"title\": \"CDC · What to Do If You Think Someone Is Overdosing\",\r\n     \"locator\": \"Steps to respond to suspected opioid overdose — emergency services, naloxone and breathing support\",\r\n     \"url\": \"https://www.cdc.gov/stop-overdose/response/index.html\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-10-01\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"รับแจ้งอาการไม่พึงประสงค์จากยาคุม\",\r\n   \"pages\": \"208\",\r\n   \"topic\": \"นรีเวช\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 10 นรีเวช · ข้อ 1–4\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Mayo Clinic · Combination birth control pills\",\r\n     \"locator\": \"When to call your health care provider — clot or vascular warning signs, including new chest pain or shortness of breath\",\r\n     \"url\": \"https://www.mayoclinic.org/tests-procedures/combination-birth-control-pills/about/pac-20385282\"\r\n    },\r\n    {\r\n     \"title\": \"NICE NG5 · Medicines optimisation\",\r\n     \"locator\": \"1.2 Medicines-related communication systems and 1.3 Medicines reconciliation — current medicine name, strength, form, dose, timing and frequency\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng5/chapter/recommendations\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-10-02\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"อาการช่วงเปลี่ยนผ่านสู่หมดประจำเดือน\",\r\n   \"pages\": \"209–211\",\r\n   \"topic\": \"นรีเวช\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 10 นรีเวช · ข้อ 5–15\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE NG23 · Menopause: identification and management\",\r\n     \"locator\": \"Individualised care; benefits and risks of HRT; Starting and stopping HRT; Reviewing treatment\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng23/chapter/recommendations\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-10-03\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ปวดประจำเดือนกระทบกิจวัตร\",\r\n   \"pages\": \"211–212\",\r\n   \"topic\": \"นรีเวช\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 10 นรีเวช · ข้อ 16–20\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Period pain\",\r\n     \"locator\": \"Urgent advice — severe or worse-than-usual pain; when to see a GP for heavier or more painful periods\",\r\n     \"url\": \"https://www.nhs.uk/symptoms/period-pain/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-10-04\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ขอใช้ยาแก้ปวดหลายตัวในรอบเดือน\",\r\n   \"pages\": \"213–214\",\r\n   \"topic\": \"นรีเวช\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 10 นรีเวช · ข้อ 21–26\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE NG5 · Medicines optimisation\",\r\n     \"locator\": \"1.2 Medicines-related communication systems and 1.3 Medicines reconciliation — current medicine name, strength, form, dose, timing and frequency\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng5/chapter/recommendations\"\r\n    },\r\n    {\r\n     \"title\": \"NHS · Ibuprofen for adults\",\r\n     \"locator\": \"Taking ibuprofen with other medicines — other NSAIDs and increased ulcer risk\",\r\n     \"url\": \"https://www.nhs.uk/medicines/ibuprofen-for-adults/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-10-05\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"คุมกำเนิดฉุกเฉินและแผนระยะยาว\",\r\n   \"pages\": \"214–216\",\r\n   \"topic\": \"นรีเวช\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 10 นรีเวช · ข้อ 27–30\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"CDC · US Selected Practice Recommendations: Emergency contraception\",\r\n     \"locator\": \"Timing; use of regular contraception after emergency contraceptive pills\",\r\n     \"url\": \"https://www.cdc.gov/contraception/hcp/usspr/emergency-contraception.html\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-10-06\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ประเมินซ้ำเมื่อใช้ฮอร์โมนทดแทน\",\r\n   \"pages\": \"216–218\",\r\n   \"topic\": \"นรีเวช\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 10 นรีเวช · ข้อ 31–35\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE NG23 · Menopause: identification and management\",\r\n     \"locator\": \"Individualised care; benefits and risks of HRT; Starting and stopping HRT; Reviewing treatment\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng23/chapter/recommendations\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-11-01\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ยากดภูมิกับยารักษาเกาต์\",\r\n   \"pages\": \"226–228\",\r\n   \"topic\": \"ภูมิคุ้มกันและการแพ้ยา\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 1–11 โดยเฉพาะ 3–4\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"DailyMed · IMURAN (azathioprine) label\",\r\n     \"locator\": \"Drug Interactions — Use with xanthine oxidase inhibitors; Laboratory Tests — complete blood counts\",\r\n     \"url\": \"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=4d62b6e4-a9d4-4818-e063-6394a90aa208\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-11-02\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"แพ้ยาต้านการอักเสบ\",\r\n   \"pages\": \"228\",\r\n   \"topic\": \"ภูมิคุ้มกันและการแพ้ยา\",\r\n   \"skill\": \"ประเมินและบันทึกประวัติแพ้ยา\",\r\n   \"sourceUnit\": \"บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 8\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE CG183 · Drug allergy: diagnosis and management\",\r\n     \"locator\": \"1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-11-03\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ข้อมูลแพ้ข้ามจากรูปสาร\",\r\n   \"pages\": \"234–235\",\r\n   \"topic\": \"ภูมิคุ้มกันและการแพ้ยา\",\r\n   \"skill\": \"ประเมินและบันทึกประวัติแพ้ยา\",\r\n   \"sourceUnit\": \"บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 21\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE CG183 · Drug allergy: diagnosis and management\",\r\n     \"locator\": \"1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16\"\r\n    },\r\n    {\r\n     \"title\": \"CDC · Penicillin Allergy\",\r\n     \"locator\": \"Validating penicillin or another β-lactam antibiotic allergy — detailed history, specialist evaluation when appropriate\",\r\n     \"url\": \"https://www.cdc.gov/std/treatment-guidelines/penicillin-allergy.htm\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-11-04\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"สงสัยพาราเซตามอลเกินขนาด\",\r\n   \"pages\": \"235\",\r\n   \"topic\": \"ภูมิคุ้มกันและการแพ้ยา\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 22\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"US FDA · Acetaminophen\",\r\n     \"locator\": \"Acetaminophen overdose — get medical help or contact Poison Control immediately\",\r\n     \"url\": \"https://www.fda.gov/drugs/safe-use-over-counter-pain-relievers-and-fever-reducers/acetaminophen\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-11-05\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ประวัติแพ้เพนิซิลลินก่อนรับยาปฏิชีวนะ\",\r\n   \"pages\": \"236\",\r\n   \"topic\": \"ภูมิคุ้มกันและการแพ้ยา\",\r\n   \"skill\": \"ประเมินและบันทึกประวัติแพ้ยา\",\r\n   \"sourceUnit\": \"บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 23\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE CG183 · Drug allergy: diagnosis and management\",\r\n     \"locator\": \"1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-11-06\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ภูมิแพ้หลังกวาดฝุ่น\",\r\n   \"pages\": \"237\",\r\n   \"topic\": \"ภูมิคุ้มกันและการแพ้ยา\",\r\n   \"skill\": \"ให้คำแนะนำและลดการเกิดซ้ำ\",\r\n   \"sourceUnit\": \"บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 24\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Allergic rhinitis\",\r\n     \"locator\": \"Causes of allergic rhinitis; How to prevent allergic rhinitis\",\r\n     \"url\": \"https://www.nhs.uk/conditions/allergic-rhinitis/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-11-07\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ภูมิแพ้ในผู้ต้องขับรถ\",\r\n   \"pages\": \"238\",\r\n   \"topic\": \"ภูมิคุ้มกันและการแพ้ยา\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 25–26\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"US FDA · Some Medicines and Driving Don’t Mix\",\r\n     \"locator\": \"Which medicines can affect driving? — sedatives and antihistamines\",\r\n     \"url\": \"https://www.fda.gov/consumers/consumer-updates/some-medicines-and-driving-dont-mix\"\r\n    },\r\n    {\r\n     \"title\": \"NHS · About chlorphenamine\",\r\n     \"locator\": \"Key facts — sedating antihistamine and combination products\",\r\n     \"url\": \"https://www.nhs.uk/medicines/chlorphenamine-including-piriton/about-chlorphenamine/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-11-08\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ภูมิแพ้จมูกร่วมกับโรคตา\",\r\n   \"pages\": \"239\",\r\n   \"topic\": \"ภูมิคุ้มกันและการแพ้ยา\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 27\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Glaucoma Research Foundation · Allergy and decongestant medications\",\r\n     \"locator\": \"Angle-closure and open-angle glaucoma; checking OTC combination products with the eye specialist\",\r\n     \"url\": \"https://glaucoma.org/articles/when-people-with-glaucoma-should-avoid-allergy-and-decongestant-medications\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-11-09\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ภูมิแพ้รบกวนการนอนของเด็กเล็ก\",\r\n   \"pages\": \"239\",\r\n   \"topic\": \"ภูมิคุ้มกันและการแพ้ยา\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 28\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"US FDA · Giving children the right medicine and dose\",\r\n     \"locator\": \"Read the Drug Facts label — active ingredients, age or weight directions and measuring devices\",\r\n     \"url\": \"https://www.fda.gov/drugs/safe-use-over-counter-otc-medicines-children/got-sick-kid-dont-guess-read-label-make-sure-youre-giving-your-children-right-medicine-and-right\"\r\n    },\r\n    {\r\n     \"title\": \"NHS · Allergic rhinitis\",\r\n     \"locator\": \"Causes of allergic rhinitis; How to prevent allergic rhinitis\",\r\n     \"url\": \"https://www.nhs.uk/conditions/allergic-rhinitis/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-11-10\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"เด็กวัยเรียนจามซ้ำ\",\r\n   \"pages\": \"239\",\r\n   \"topic\": \"ภูมิคุ้มกันและการแพ้ยา\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 29\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"BSACI · Guideline for diagnosis and management of allergic and non-allergic rhinitis\",\r\n     \"locator\": \"Paediatric rhinitis, PDF p. 21 — sleep problems and effects on school performance\",\r\n     \"url\": \"https://www.bsaci.org/wp-content/uploads/2020/01/Scadding_et_al-2017-Clinical_amp_Experimental_Allergy.pdf#page=21\"\r\n    },\r\n    {\r\n     \"title\": \"NHS · Allergic rhinitis\",\r\n     \"locator\": \"Causes of allergic rhinitis; How to prevent allergic rhinitis\",\r\n     \"url\": \"https://www.nhs.uk/conditions/allergic-rhinitis/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-11-11\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"น้ำมูกใสหลังใกล้ชิดสัตว์เลี้ยง\",\r\n   \"pages\": \"240\",\r\n   \"topic\": \"ภูมิคุ้มกันและการแพ้ยา\",\r\n   \"skill\": \"ให้คำแนะนำและลดการเกิดซ้ำ\",\r\n   \"sourceUnit\": \"บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 30\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Allergic rhinitis\",\r\n     \"locator\": \"Causes of allergic rhinitis; How to prevent allergic rhinitis\",\r\n     \"url\": \"https://www.nhs.uk/conditions/allergic-rhinitis/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-11-12\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ปากบวมและหายใจลำบาก\",\r\n   \"pages\": \"240\",\r\n   \"topic\": \"ภูมิคุ้มกันและการแพ้ยา\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 31\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Resuscitation Council UK · First Aid Guidelines 2025\",\r\n     \"locator\": \"Anaphylaxis — recognition, summoning emergency services and intramuscular adrenaline\",\r\n     \"url\": \"https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/first-aid-guidelines\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-11-13\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"บวมหลังมีการเปลี่ยนรายการยา\",\r\n   \"pages\": \"240–241\",\r\n   \"topic\": \"ภูมิคุ้มกันและการแพ้ยา\",\r\n   \"skill\": \"ทบทวนความปลอดภัยด้านยา\",\r\n   \"sourceUnit\": \"บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 32\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Oedema\",\r\n     \"locator\": \"Urgent advice and Immediate action required — unexplained swelling in one leg, chest pain or breathlessness\",\r\n     \"url\": \"https://www.nhs.uk/conditions/oedema/\"\r\n    },\r\n    {\r\n     \"title\": \"NICE NG5 · Medicines optimisation\",\r\n     \"locator\": \"1.2 Medicines-related communication systems and 1.3 Medicines reconciliation — current medicine name, strength, form, dose, timing and frequency\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng5/chapter/recommendations\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-11-14\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ผิวลอกหลังได้รับยาต้านเชื้อ\",\r\n   \"pages\": \"241\",\r\n   \"topic\": \"ภูมิคุ้มกันและการแพ้ยา\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 33\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Stevens-Johnson syndrome\",\r\n     \"locator\": \"Immediate action required — rash, blistering, peeling skin and mouth or eye involvement\",\r\n     \"url\": \"https://www.nhs.uk/conditions/stevens-johnson-syndrome/\"\r\n    },\r\n    {\r\n     \"title\": \"NICE CG183 · Drug allergy: diagnosis and management\",\r\n     \"locator\": \"1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-11-15\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ผื่นที่ปลายมือและริมฝีปาก\",\r\n   \"pages\": \"241–242\",\r\n   \"topic\": \"ภูมิคุ้มกันและการแพ้ยา\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 34\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Stevens-Johnson syndrome\",\r\n     \"locator\": \"Immediate action required — rash, blistering, peeling skin and mouth or eye involvement\",\r\n     \"url\": \"https://www.nhs.uk/conditions/stevens-johnson-syndrome/\"\r\n    },\r\n    {\r\n     \"title\": \"NICE CG183 · Drug allergy: diagnosis and management\",\r\n     \"locator\": \"1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-11-16\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"หนังตาบวมหลังใช้ยา\",\r\n   \"pages\": \"242\",\r\n   \"topic\": \"ภูมิคุ้มกันและการแพ้ยา\",\r\n   \"skill\": \"ประเมินและบันทึกประวัติแพ้ยา\",\r\n   \"sourceUnit\": \"บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 35\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Resuscitation Council UK · First Aid Guidelines 2025\",\r\n     \"locator\": \"Anaphylaxis — recognition, summoning emergency services and intramuscular adrenaline\",\r\n     \"url\": \"https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/first-aid-guidelines\"\r\n    },\r\n    {\r\n     \"title\": \"NICE CG183 · Drug allergy: diagnosis and management\",\r\n     \"locator\": \"1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-11-17\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"บาดทะยักในครรภ์\",\r\n   \"pages\": \"242–243\",\r\n   \"topic\": \"ภูมิคุ้มกันและการแพ้ยา\",\r\n   \"skill\": \"คัดกรองประวัติและความพร้อมรับวัคซีน\",\r\n   \"sourceUnit\": \"บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 36–38\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"กรมควบคุมโรค · โปสเตอร์กำหนดการให้วัคซีน ปี 2569\",\r\n     \"locator\": \"หน้า 1 ตารางหญิงตั้งครรภ์ และตารางเด็กที่มารับวัคซีนไม่ครบถ้วนหรือล่าช้า\",\r\n     \"url\": \"https://ddc.moph.go.th/uploads/publish/1763420260107121721.pdf#page=1\"\r\n    },\r\n    {\r\n     \"title\": \"กรมควบคุมโรค · กำหนดการให้วัคซีนตามแผนงานสร้างเสริมภูมิคุ้มกันโรค ปี 2569\",\r\n     \"locator\": \"เอกสารแนบกำหนดการให้วัคซีนตามแผนงานฯ เผยแพร่ 14 กรกฎาคม 2569\",\r\n     \"url\": \"https://ddc.moph.go.th/dncd/publishinfodetail.php?publish=17937\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-11-18\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"วัคซีนหลังคลอดในทารกเสี่ยง\",\r\n   \"pages\": \"243\",\r\n   \"topic\": \"ภูมิคุ้มกันและการแพ้ยา\",\r\n   \"skill\": \"คัดกรองประวัติและความพร้อมรับวัคซีน\",\r\n   \"sourceUnit\": \"บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 39 สถานการณ์ 1–2\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"CDC · Management of Infants Born to Women with HBV Infection\",\r\n     \"locator\": \"Page 1 — birth prophylaxis within 12 hours, vaccine and HBIG at separate sites; birth weight-specific schedules\",\r\n     \"url\": \"https://www.cdc.gov/vaccines/programs/perinatal-hepb/downloads/HepB-Provider-tipsheet-508.pdf#page=1\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-11-19\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"เด็กขาดนัดวัคซีน\",\r\n   \"pages\": \"244\",\r\n   \"topic\": \"ภูมิคุ้มกันและการแพ้ยา\",\r\n   \"skill\": \"คัดกรองประวัติและความพร้อมรับวัคซีน\",\r\n   \"sourceUnit\": \"บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 40\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"กรมควบคุมโรค · โปสเตอร์กำหนดการให้วัคซีน ปี 2569\",\r\n     \"locator\": \"หน้า 1 ตารางหญิงตั้งครรภ์ และตารางเด็กที่มารับวัคซีนไม่ครบถ้วนหรือล่าช้า\",\r\n     \"url\": \"https://ddc.moph.go.th/uploads/publish/1763420260107121721.pdf#page=1\"\r\n    },\r\n    {\r\n     \"title\": \"กรมควบคุมโรค · กำหนดการให้วัคซีนตามแผนงานสร้างเสริมภูมิคุ้มกันโรค ปี 2569\",\r\n     \"locator\": \"เอกสารแนบกำหนดการให้วัคซีนตามแผนงานฯ เผยแพร่ 14 กรกฎาคม 2569\",\r\n     \"url\": \"https://ddc.moph.go.th/dncd/publishinfodetail.php?publish=17937\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-11-20\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ภาพหลายชุดของยาแก้แพ้และยาที่เกี่ยวกับภูมิคุ้มกัน\",\r\n   \"pages\": \"228–234\",\r\n   \"topic\": \"ภูมิคุ้มกันและการแพ้ยา\",\r\n   \"skill\": \"ตรวจสอบภาพและหลักฐาน\",\r\n   \"sourceUnit\": \"บท 11 ภูมิคุ้มกัน · ข้อ 9–20 · PDF หน้า 228–234\",\r\n   \"status\": \"needs-review\",\r\n   \"verification\": \"needs-review\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NIH PubChem · Search by Chemical Structure or Formula\",\r\n     \"url\": \"https://pubchem.ncbi.nlm.nih.gov/docs/structure-search\",\r\n     \"locator\": \"Starting Points · Identity search using a chemical structure; ใช้เทียบเอกลักษณ์โครงสร้างภายหลังจัดทำภาพใหม่\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-12-01\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ประเมินภาวะซีด\",\r\n   \"pages\": \"262–264\",\r\n   \"topic\": \"ระบบเลือด\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 12 ระบบเลือด · ข้อ 1–9\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHLBI · Anemia: Diagnosis\",\r\n     \"locator\": \"Medical history, complete blood count and additional tests to establish cause\",\r\n     \"url\": \"https://www.nhlbi.nih.gov/health/anemia/diagnosis\"\r\n    },\r\n    {\r\n     \"title\": \"NHLBI · Iron-deficiency anemia\",\r\n     \"locator\": \"How is iron-deficiency anemia diagnosed? — CBC, iron studies and looking for blood loss\",\r\n     \"url\": \"https://www.nhlbi.nih.gov/health/anemia/iron-deficiency-anemia\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-12-02\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ภาวะเม็ดเลือดแดงแตกในเด็ก\",\r\n   \"pages\": \"264–266\",\r\n   \"topic\": \"ระบบเลือด\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 12 ระบบเลือด · ข้อ 10–16\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Royal Children’s Hospital Melbourne · G6PD deficiency\",\r\n     \"locator\": \"Signs and symptoms; when to see a doctor — jaundice, dark urine and triggers including infection and some medicines\",\r\n     \"url\": \"https://www.rch.org.au/kidsinfo/fact_sheets/G6PD_deficiency/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-12-03\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ธาลัสซีเมียกับการซื้อธาตุเหล็ก\",\r\n   \"pages\": \"266–271\",\r\n   \"topic\": \"ระบบเลือด\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 12 ระบบเลือด · ข้อ 17–33\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NHS · Thalassaemia carriers\",\r\n     \"locator\": \"Anaemia in thalassaemia carriers — iron supplements only if iron deficiency is diagnosed\",\r\n     \"url\": \"https://www.nhs.uk/conditions/thalassaemia/carriers/\"\r\n    },\r\n    {\r\n     \"title\": \"NHLBI · Iron-deficiency anemia\",\r\n     \"locator\": \"How is iron-deficiency anemia diagnosed? — CBC, iron studies and looking for blood loss\",\r\n     \"url\": \"https://www.nhlbi.nih.gov/health/anemia/iron-deficiency-anemia\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-12-04\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ซีดในโรคไตเรื้อรัง\",\r\n   \"pages\": \"271–272\",\r\n   \"topic\": \"ระบบเลือด\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 12 ระบบเลือด · ข้อ 34–37\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"KDIGO · 2026 Clinical Practice Guideline for the Management of Anemia in CKD\",\r\n     \"locator\": \"Screening and evaluation algorithm for adults with CKD, PDF p. 19 — CBC, reticulocytes, ferritin and TSAT\",\r\n     \"url\": \"https://kdigo.org/wp-content/uploads/2026/01/KDIGO-2026-Anemia-in-CKD-Guideline.pdf#page=19\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-12-05\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ซีดร่วมกับถ่ายดำหลังใช้ NSAID\",\r\n   \"pages\": \"272\",\r\n   \"topic\": \"ระบบเลือด\",\r\n   \"skill\": \"คัดกรองและส่งต่อ\",\r\n   \"sourceUnit\": \"บท 12 ระบบเลือด · ข้อ 38\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NIDDK · Symptoms and causes of gastrointestinal bleeding\",\r\n     \"locator\": \"Symptoms of acute GI bleeding and symptoms of shock — black or tarry stool, fatigue and light-headedness\",\r\n     \"url\": \"https://www.niddk.nih.gov/health-information/digestive-diseases/gastrointestinal-bleeding/symptoms-causes/\"\r\n    },\r\n    {\r\n     \"title\": \"NHS · Ibuprofen for adults\",\r\n     \"locator\": \"Taking ibuprofen with other medicines — other NSAIDs and increased ulcer risk\",\r\n     \"url\": \"https://www.nhs.uk/medicines/ibuprofen-for-adults/\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-12-06\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ซีดในผู้รับประทานอาหารจากพืช\",\r\n   \"pages\": \"272–273\",\r\n   \"topic\": \"ระบบเลือด\",\r\n   \"skill\": \"ประเมินและรวบรวมข้อมูล\",\r\n   \"sourceUnit\": \"บท 12 ระบบเลือด · ข้อ 39–40\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NICE NG239 · Vitamin B12 deficiency in over 16s\",\r\n     \"locator\": \"1.2 Recognising vitamin B12 deficiency — Box 1 symptoms, Box 2 risk factors; 1.3 Diagnosing vitamin B12 deficiency\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng239/chapter/Recommendations\"\r\n    },\r\n    {\r\n     \"title\": \"NHLBI · Iron-deficiency anemia\",\r\n     \"locator\": \"How is iron-deficiency anemia diagnosed? — CBC, iron studies and looking for blood loss\",\r\n     \"url\": \"https://www.nhlbi.nih.gov/health/anemia/iron-deficiency-anemia\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-12-07\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"โครงสร้างวิตามินบี 12 ในภาพห้าตัวเลือก\",\r\n   \"pages\": \"269\",\r\n   \"topic\": \"ระบบเลือด\",\r\n   \"skill\": \"ตรวจสอบภาพและหลักฐาน\",\r\n   \"sourceUnit\": \"บท 12 ระบบเลือด · ข้อ 25 · PDF หน้า 269 (เลขพิมพ์ 264)\",\r\n   \"status\": \"needs-review\",\r\n   \"verification\": \"needs-review\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"NIH PubChem · Search by Chemical Structure or Formula\",\r\n     \"url\": \"https://pubchem.ncbi.nlm.nih.gov/docs/structure-search\",\r\n     \"locator\": \"Starting Points · Identity search using a chemical structure; ใช้เทียบเอกลักษณ์โครงสร้างภายหลังจัดทำภาพใหม่\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-13-01\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"เลือกหลักฐานสำหรับยาที่ไวต่อแสง\",\r\n   \"pages\": \"284\",\r\n   \"topic\": \"ความคงตัวและบรรจุภัณฑ์\",\r\n   \"skill\": \"ความคงตัวและบรรจุภัณฑ์\",\r\n   \"sourceUnit\": \"บท 13 ข้อ 1, 3 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"ICH Q1 — Stability Testing of Drug Substances and Drug Products\",\r\n     \"url\": \"https://ich.org/guidelines/q1-stability-testing-of-drug-substances-and-drug-products/\",\r\n     \"locator\": \"Stability data, storage conditions and photostability of drug products\"\r\n    },\r\n    {\r\n     \"title\": \"Q1B Photostability Testing of New Active Substances and Medicinal Products\",\r\n     \"url\": \"https://www.ema.europa.eu/en/documents/scientific-guideline/ich-q-1-b-photostability-testing-new-active-substances-and-medicinal-products-step-5_en.pdf#page=7\",\r\n     \"locator\": \"Q1B, testing immediate pack / marketing pack\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-13-02\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"แบ่งยาเม็ดออกฤทธิ์นานได้หรือไม่\",\r\n   \"pages\": \"285–287\",\r\n   \"topic\": \"ความปลอดภัยในการปรับรูปแบบยา\",\r\n   \"skill\": \"ความปลอดภัยในการปรับรูปแบบยา\",\r\n   \"sourceUnit\": \"บท 13 ข้อ 7, 15 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Tablet Splitting | FDA\",\r\n     \"url\": \"https://www.fda.gov/drugs/buying-using-medicine-safely/tablet-splitting\",\r\n     \"locator\": \"How to know if a tablet can be split\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-14-01\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ตะกอนแน่นที่ก้นขวด\",\r\n   \"pages\": \"306–308\",\r\n   \"topic\": \"ความสม่ำเสมอของยาน้ำแขวนตะกอน\",\r\n   \"skill\": \"ความสม่ำเสมอของยาน้ำแขวนตะกอน\",\r\n   \"sourceUnit\": \"บท 14 ข้อ 21–27 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Oral Solutions and Suspensions (8/94) | FDA\",\r\n     \"url\": \"https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/inspection-guides/oral-solutions-and-suspensions-894\",\r\n     \"locator\": \"sections V–VIII, uniformity and sampling\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-14-02\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"คำนวณ HLB ของส่วนผสมจากสัดส่วนโดยน้ำหนัก\",\r\n   \"pages\": \"310–327\",\r\n   \"topic\": \"การคำนวณค่า HLB\",\r\n   \"skill\": \"การคำนวณค่า HLB\",\r\n   \"sourceUnit\": \"บท 14 ข้อ 33–34; บท 15 ข้อ 32 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Emulsions and creams — Chapter 27\",\r\n     \"url\": \"https://library.uniq.edu.iq/storage/books/file/Pharmaceutics/1668413210Aulton2022.pdf#page=490\",\r\n     \"locator\": \"Aulton's Pharmaceutics, chapter 27 — Calculation of ratio of emulsifier to produce a particular required HLB value\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-15-01\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ครีมสองรุ่นให้ลักษณะไม่เหมือนกัน\",\r\n   \"pages\": \"321–331\",\r\n   \"topic\": \"ความคงตัวของยากึ่งแข็ง\",\r\n   \"skill\": \"ความคงตัวของยากึ่งแข็ง\",\r\n   \"sourceUnit\": \"บท 15 ข้อ 12, 39 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Physicochemical and Structural (Q3) Characterization of Topical Drug Products Submitted in ANDAs | FDA\",\r\n     \"url\": \"https://www.fda.gov/regulatory-information/search-fda-guidance-documents/physicochemical-and-structural-q3-characterization-topical-drug-products-submitted-andas\",\r\n     \"locator\": \"Physicochemical and structural characterization; microstructure\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-15-02\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"อธิบายวิธีใช้ยาหยอดตาขวดหลายครั้ง\",\r\n   \"pages\": \"323\",\r\n   \"topic\": \"การป้องกันการปนเปื้อน\",\r\n   \"skill\": \"การป้องกันการปนเปื้อน\",\r\n   \"sourceUnit\": \"บท 15 ข้อ 18 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"US FDA — VEVYE prescribing information\",\r\n     \"url\": \"https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/217469s007lbl.pdf#page=6\",\r\n     \"locator\": \"Patient information: Risk of Contamination\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-15-03\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"เลือกเนื้อผลิตภัณฑ์สำหรับทากลางวัน\",\r\n   \"pages\": \"328\",\r\n   \"topic\": \"เลือกพาหะตามความต้องการผู้ใช้\",\r\n   \"skill\": \"เลือกพาหะตามความต้องการผู้ใช้\",\r\n   \"sourceUnit\": \"บท 15 ข้อ 35 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Emollients — NHS\",\r\n     \"url\": \"https://www.nhs.uk/tests-and-treatments/emollients/\",\r\n     \"locator\": \"Types of emollients; creams and ointments\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-15-04\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"สงสัยแก้วหูทะลุขณะถามหายาละลายขี้หู\",\r\n   \"pages\": \"328–329\",\r\n   \"topic\": \"คัดกรองก่อนจ่ายยาหยอดหู\",\r\n   \"skill\": \"คัดกรองก่อนจ่ายยาหยอดหู\",\r\n   \"sourceUnit\": \"บท 15 ข้อ 36 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Perforated eardrum - NHS\",\r\n     \"url\": \"https://www.nhs.uk/conditions/perforated-eardrum/\",\r\n     \"locator\": \"Things you can do if you have a perforated eardrum\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-16-01\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ตรวจสมการสอบเทียบก่อนรายงานผล\",\r\n   \"pages\": \"346–354\",\r\n   \"topic\": \"การคำนวณความเข้มข้นจากการดูดกลืนแสง\",\r\n   \"skill\": \"การคำนวณความเข้มข้นจากการดูดกลืนแสง\",\r\n   \"sourceUnit\": \"บท 16 ข้อ 1, 27–28 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"IUPAC - Beer–Lambert law (B00626)\",\r\n     \"url\": \"https://goldbook.iupac.org/terms/view/B00626\",\r\n     \"locator\": \"Beer–Lambert law A = εcl\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-16-02\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ตรวจเลขชี้กำลังของ pH\",\r\n   \"pages\": \"354\",\r\n   \"topic\": \"พีเอชและแอ็กทิวิตี\",\r\n   \"skill\": \"พีเอชและแอ็กทิวิตี\",\r\n   \"sourceUnit\": \"บท 16 ข้อ 26 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"IUPAC - pH (P04524)\",\r\n     \"url\": \"https://goldbook.iupac.org/terms/view/P04524\",\r\n     \"locator\": \"Definition of pH in terms of activity\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-16-03\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ความแปรปรวนต่ำบอกอะไร\",\r\n   \"pages\": \"356–357\",\r\n   \"topic\": \"การทวนสอบวิธีวิเคราะห์\",\r\n   \"skill\": \"การทวนสอบวิธีวิเคราะห์\",\r\n   \"sourceUnit\": \"บท 16 ข้อ 36–39 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"ICH Q2(R2) Guideline\",\r\n     \"url\": \"https://database.ich.org/sites/default/files/ICH_Q2%28R2%29_Guideline_2023_1130.pdf\",\r\n     \"locator\": \"ICH Q2(R2), precision and repeatability\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-17-01\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"เด็กมีน้ำร้อนลวกที่แขน\",\r\n   \"pages\": \"360\",\r\n   \"topic\": \"ปฐมพยาบาลแผลลวก\",\r\n   \"skill\": \"ปฐมพยาบาลแผลลวก\",\r\n   \"sourceUnit\": \"บท 17 ข้อ 2 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Burns and scalds - NHS\",\r\n     \"url\": \"https://www.nhs.uk/conditions/Burns-and-scalds/\",\r\n     \"locator\": \"First aid — cooling the injury\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-17-02\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ผื่นเป็นตุ่มน้ำรอบดวงตา\",\r\n   \"pages\": \"360\",\r\n   \"topic\": \"คัดกรองก่อนแนะนำสมุนไพร\",\r\n   \"skill\": \"คัดกรองก่อนแนะนำสมุนไพร\",\r\n   \"sourceUnit\": \"บท 17 ข้อ 3 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Shingles - NHS\",\r\n     \"url\": \"https://www.nhs.uk/conditions/shingles/?src=conditionswidget\",\r\n     \"locator\": \"When to get help and antiviral treatment\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-17-03\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"นอนไม่หลับต่อเนื่องและอยากลองผลิตภัณฑ์ธรรมชาติ\",\r\n   \"pages\": \"360\",\r\n   \"topic\": \"ทบทวนหลักฐานสมุนไพรและการนอน\",\r\n   \"skill\": \"ทบทวนหลักฐานสมุนไพรและการนอน\",\r\n   \"sourceUnit\": \"บท 17 ข้อ 4 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Sleep Disorders and Complementary Health Approaches: Usefulness and Safety | NCCIH\",\r\n     \"url\": \"https://www.nccih.nih.gov/health/sleep-disorders-and-complementary-health-approaches\",\r\n     \"locator\": \"What do we know about complementary approaches for sleep disorders?\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-17-04\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ผู้ดูแลต้องการถ่ายพยาธิให้เด็ก\",\r\n   \"pages\": \"360\",\r\n   \"topic\": \"ความปลอดภัยของสมุนไพรในเด็ก\",\r\n   \"skill\": \"ความปลอดภัยของสมุนไพรในเด็ก\",\r\n   \"sourceUnit\": \"บท 17 ข้อ 5 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"The selection and use of essential medicines2023We\",\r\n     \"url\": \"https://iris.who.int/bitstream/handle/10665/371091/WHO-MHP-HPS-EML-2023.03-eng.pdf?sequence=1#page=9\",\r\n     \"locator\": \"Anthelmintics §6.1.1\"\r\n    },\r\n    {\r\n     \"title\": \"กองผลิตภัณฑ์สมุนไพร\",\r\n     \"url\": \"https://herbal.fda.moph.go.th/drug-list/drug-list02\",\r\n     \"locator\": \"ทะเบียนประกาศบัญชียาหลักแห่งชาติด้านสมุนไพรและฉบับแก้ไข\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-17-05\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"คลื่นไส้ตลอดวันและถามหาขิง\",\r\n   \"pages\": \"363\",\r\n   \"topic\": \"การประเมินอาการก่อนเลือกสมุนไพร\",\r\n   \"skill\": \"การประเมินอาการก่อนเลือกสมุนไพร\",\r\n   \"sourceUnit\": \"บท 17 ข้อ 16 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Ginger: Usefulness and Safety | NCCIH\",\r\n     \"url\": \"https://www.nccih.nih.gov/health/ginger\",\r\n     \"locator\": \"What Do We Know About Effectiveness? Safety\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-17-06\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ผื่นลมพิษและเสียงเปลี่ยนระหว่างเข้าค่าย\",\r\n   \"pages\": \"363\",\r\n   \"topic\": \"แยกลมพิษจากภาวะแพ้รุนแรง\",\r\n   \"skill\": \"แยกลมพิษจากภาวะแพ้รุนแรง\",\r\n   \"sourceUnit\": \"บท 17 ข้อ 18 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Anaphylaxis - NHS\",\r\n     \"url\": \"https://www.nhs.uk/conditions/anaphylaxis/\",\r\n     \"locator\": \"Symptoms and emergency treatment\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-17-07\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ผู้ป่วยขอครีมผสมเพื่อรักษากลาก\",\r\n   \"pages\": \"365\",\r\n   \"topic\": \"ให้คำปรึกษาเรื่องผื่นสงสัยเชื้อรา\",\r\n   \"skill\": \"ให้คำปรึกษาเรื่องผื่นสงสัยเชื้อรา\",\r\n   \"sourceUnit\": \"บท 17 ข้อ 25 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Treatment of Ringworm | Ringworm | CDC\",\r\n     \"url\": \"https://www.cdc.gov/ringworm/treatment/index.html\",\r\n     \"locator\": \"Treatment by location; avoiding corticosteroids\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-17-08\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"เลือกหลักฐานก่อนพัฒนาผลิตภัณฑ์บรรเทาปวดจากสมุนไพร\",\r\n   \"pages\": \"367\",\r\n   \"topic\": \"ประเมินหลักฐานของผลิตภัณฑ์สมุนไพร\",\r\n   \"skill\": \"ประเมินหลักฐานของผลิตภัณฑ์สมุนไพร\",\r\n   \"sourceUnit\": \"บท 17 ข้อ 38–39 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Safe Use of Complementary Health Products and Practices | NCCIH\",\r\n     \"url\": \"https://www.nccih.nih.gov/health/safety\",\r\n     \"locator\": \"Safe use of nutritional approaches and discussions with healthcare providers\"\r\n    },\r\n    {\r\n     \"title\": \"กองผลิตภัณฑ์สมุนไพร\",\r\n     \"url\": \"https://herbal.fda.moph.go.th/drug-list/drug-list02\",\r\n     \"locator\": \"ทะเบียนประกาศบัญชียาหลักแห่งชาติด้านสมุนไพรและฉบับแก้ไข\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-18-01\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ค้นหน้าที่ของผู้รับอนุญาตเมื่อเปลี่ยนการดำเนินกิจการ\",\r\n   \"pages\": \"374–377\",\r\n   \"topic\": \"สืบค้นกฎหมายยาไทย\",\r\n   \"skill\": \"สืบค้นกฎหมายยาไทย\",\r\n   \"sourceUnit\": \"บท 18 ข้อ 1, 11, 15–16 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"สำนักงานคณะกรรมการอาหารและยา กองยา\",\r\n     \"url\": \"https://drug.fda.moph.go.th/drug-act/drug-act-2510/\",\r\n     \"locator\": \"ดาวน์โหลดฉบับประมวลจากสำนักงานคณะกรรมการกฤษฎีกา\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-18-02\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ผู้แสดงตนเป็นเภสัชกรยังสอบขึ้นทะเบียนไม่ผ่าน\",\r\n   \"pages\": \"376–378\",\r\n   \"topic\": \"ตรวจสิทธิการปฏิบัติวิชาชีพ\",\r\n   \"skill\": \"ตรวจสิทธิการปฏิบัติวิชาชีพ\",\r\n   \"sourceUnit\": \"บท 18 ข้อ 13, 17–18 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"พระราชบัญญัติ\",\r\n     \"url\": \"https://www.pharmacycouncil.org/download_file.php?file=3E9F7C16BD1CDEA78F8E2EEA72DFDFBE&h=7361&itemid=2520#page=8\",\r\n     \"locator\": \"มาตรา 28 และข้อยกเว้นในมาตราเดียวกัน\"\r\n    },\r\n    {\r\n     \"title\": \"สำนักงานคณะกรรมการอาหารและยา กองยา\",\r\n     \"url\": \"https://drug.fda.moph.go.th/manual-establishment-lic/gpp-1\",\r\n     \"locator\": \"คู่มือการตรวจประเมิน GPP สำหรับร้านขายยาแผนปัจจุบัน (ข.ย.1) · หน้าเผยแพร่คู่มือ GPP Guideline และ Manual; ใช้ประกอบการอ่าน พ.ร.บ.วิชาชีพเภสัชกรรม มาตรา 28\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-18-03\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ตรวจสถานะทรามาดอลเมื่อพบเฉลยเก่า\",\r\n   \"pages\": \"378–379\",\r\n   \"topic\": \"การจัดประเภทตามกฎหมายปัจจุบัน\",\r\n   \"skill\": \"การจัดประเภทตามกฎหมายปัจจุบัน\",\r\n   \"sourceUnit\": \"บท 18 ข้อ 20–21 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"ราชกิจจานุเบกษา ประกาศกระทรวงสาธารณสุข เรื่อง ยาควบคุมพิเศษ ฉบับที่ 57\",\r\n     \"url\": \"https://ratchakitcha.soc.go.th/documents/77153.pdf\",\r\n     \"locator\": \"ข้อ 1 กำหนดวันใช้บังคับ และข้อ 2 เพิ่มลำดับ (99) เฉพาะยาเดี่ยวชนิดรับประทาน\"\r\n    },\r\n    {\r\n     \"title\": \"สำนักงานคณะกรรมการอาหารและยา กองยา\",\r\n     \"url\": \"https://drug.fda.moph.go.th/announcement-ministry/category/specially-controlled-drug/\",\r\n     \"locator\": \"บัญชีรายชื่อยาควบคุมพิเศษ รายการ (99) ฉบับที่ 57 ยาเดี่ยวชนิดรับประทาน\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-18-04\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"มีเลขทะเบียนยาแล้วใช้ข้อความโฆษณาใดก็ได้หรือไม่\",\r\n   \"pages\": \"375–383\",\r\n   \"topic\": \"การโฆษณาขายยาและการตรวจข้อความ\",\r\n   \"skill\": \"การโฆษณาขายยาและการตรวจข้อความ\",\r\n   \"sourceUnit\": \"บท 18 ข้อ 7, 23, 25, 37 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"สำนักงานคณะกรรมการอาหารและยา กองยา\",\r\n     \"url\": \"https://drug.fda.moph.go.th/sale-faq/qa-04/\",\r\n     \"locator\": \"ขั้นตอนขออนุญาตโฆษณาขายยา\"\r\n    },\r\n    {\r\n     \"title\": \"สำนักงานคณะกรรมการอาหารและยา กองยา\",\r\n     \"url\": \"https://drug.fda.moph.go.th/drug-act/drug-act-2510/\",\r\n     \"locator\": \"ดาวน์โหลดฉบับประมวลจากสำนักงานคณะกรรมการกฤษฎีกา\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-18-05\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ผู้มารับบริการถามหา isotretinoin ชนิดรับประทาน\",\r\n   \"pages\": \"382\",\r\n   \"topic\": \"ความปลอดภัยของยาในผู้ที่อาจตั้งครรภ์\",\r\n   \"skill\": \"ความปลอดภัยของยาในผู้ที่อาจตั้งครรภ์\",\r\n   \"sourceUnit\": \"บท 18 ข้อ 35 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Updated measures for pregnancy prevention during retinoid use\",\r\n     \"url\": \"https://www.ema.europa.eu/en/documents/press-release/updated-measures-pregnancy-prevention-during-retinoid-use_en.pdf#page=2\",\r\n     \"locator\": \"Oral retinoids — pregnancy and pregnancy prevention\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-18-06\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"พบผลิตภัณฑ์ที่ข้อมูลบนฉลากไม่ตรงกับระบบ อย.\",\r\n   \"pages\": \"380–381\",\r\n   \"topic\": \"ตรวจสอบแหล่งและสถานะทะเบียนยา\",\r\n   \"skill\": \"ตรวจสอบแหล่งและสถานะทะเบียนยา\",\r\n   \"sourceUnit\": \"บท 18 ข้อ 26, 30, 32 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"สำนักงานคณะกรรมการอาหารและยา\",\r\n     \"url\": \"https://www.fda.moph.go.th/e-serivice/products-verify/\",\r\n     \"locator\": \"ตรวจสอบการอนุญาต สถานที่/ผลิตภัณฑ์สุขภาพ\"\r\n    },\r\n    {\r\n     \"title\": \"สำนักงานคณะกรรมการอาหารและยา กองยา\",\r\n     \"url\": \"https://drug.fda.moph.go.th/drug-act/drug-act-2510/\",\r\n     \"locator\": \"ดาวน์โหลดฉบับประมวลจากสำนักงานคณะกรรมการกฤษฎีกา\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-19-01\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"วิธีคัดผู้เข้าร่วมสำคัญกว่าเวลาตรวจเลือด\",\r\n   \"pages\": \"389\",\r\n   \"topic\": \"จำแนกรูปแบบการศึกษา\",\r\n   \"skill\": \"จำแนกรูปแบบการศึกษา\",\r\n   \"sourceUnit\": \"บท 19 ข้อ 1–3 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Designing and Conducting Analytic Studies in the Field | Field Epi Manual | CDC\",\r\n     \"url\": \"https://www.cdc.gov/field-epi-manual/php/chapters/design-conduct-analyze-field-studies.html\",\r\n     \"locator\": \"Study designs for testing hypotheses; case-control vs cohort\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-19-02\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ตัดสินผลการทดลองจากขอบเขตความไม่ด้อยกว่า\",\r\n   \"pages\": \"390\",\r\n   \"topic\": \"แปลผลการทดลองแบบไม่ด้อยกว่า\",\r\n   \"skill\": \"แปลผลการทดลองแบบไม่ด้อยกว่า\",\r\n   \"sourceUnit\": \"บท 19 ข้อ 4–5 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Non-Inferiority Clinical Trials | FDA\",\r\n     \"url\": \"https://www.fda.gov/regulatory-information/search-fda-guidance-documents/non-inferiority-clinical-trials\",\r\n     \"locator\": \"Choosing and interpreting a non-inferiority margin\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-19-03\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"วัดความสัมพันธ์ในงานวิจัยไมเกรน\",\r\n   \"pages\": \"391\",\r\n   \"topic\": \"แปล odds ratio\",\r\n   \"skill\": \"แปล odds ratio\",\r\n   \"sourceUnit\": \"บท 19 ข้อ 8–10 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Designing and Conducting Analytic Studies in the Field | Field Epi Manual | CDC\",\r\n     \"url\": \"https://www.cdc.gov/field-epi-manual/php/chapters/design-conduct-analyze-field-studies.html\",\r\n     \"locator\": \"Study designs for testing hypotheses; case-control vs cohort\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-19-04\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"เปรียบเทียบผลเมื่อผู้เข้าร่วมคนเดียวได้รับสองวิธี\",\r\n   \"pages\": \"392\",\r\n   \"topic\": \"เลือกการทดสอบสำหรับข้อมูลจับคู่\",\r\n   \"skill\": \"เลือกการทดสอบสำหรับข้อมูลจับคู่\",\r\n   \"sourceUnit\": \"บท 19 ข้อ 12–14 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"1. Exploratory Data Analysis\",\r\n     \"url\": \"https://www.itl.nist.gov/div898/handbook/toolaids/pff/E-Handbook.pdf#page=2056\",\r\n     \"locator\": \"Paired observations and paired-sample t test\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-20-01\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"พบใบสั่ง gemfibrozil ในผู้ใช้ simvastatin\",\r\n   \"pages\": \"400\",\r\n   \"topic\": \"ป้องกันอันตรกิริยาระหว่างยา\",\r\n   \"skill\": \"ป้องกันอันตรกิริยาระหว่างยา\",\r\n   \"sourceUnit\": \"บท 20 ข้อ 1 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"SIMVASTATIN- simvastatin tablet, film coated\",\r\n     \"url\": \"https://dailymed.nlm.nih.gov/dailymed/getFile.cfm?setid=462cc021-2c48-4665-b9a9-f293d153fb03&type=pdf#page=10\",\r\n     \"locator\": \"Contraindications section 4; drug interactions section 7\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-20-02\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"คำนวณค่า CrCl เมื่อโจทย์กำหนดน้ำหนักที่ใช้แล้ว\",\r\n   \"pages\": \"401\",\r\n   \"topic\": \"คำนวณ creatinine clearance\",\r\n   \"skill\": \"คำนวณ creatinine clearance\",\r\n   \"sourceUnit\": \"บท 20 ข้อ 7 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Prescribing medicines in renal impairment: using the appropriate estimate of renal function to avoid the risk of adverse drug reactions - GOV.UK\",\r\n     \"url\": \"https://www.gov.uk/drug-safety-update/prescribing-medicines-in-renal-impairment-using-the-appropriate-estimate-of-renal-function-to-avoid-the-risk-of-adverse-drug-reactions\",\r\n     \"locator\": \"When to use Cockcroft–Gault; extremes of muscle mass and body size\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-20-03\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"คำนวณปริมาณยาที่เข้าสู่ระบบจากค่าชีวปริมาณออกฤทธิ์\",\r\n   \"pages\": \"401\",\r\n   \"topic\": \"ตีความชีวปริมาณออกฤทธิ์\",\r\n   \"skill\": \"ตีความชีวปริมาณออกฤทธิ์\",\r\n   \"sourceUnit\": \"บท 20 ข้อ 8 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Table: Formulas Defining Basic Pharmacokinetic Parameters-MSD Manual Professional Edition\",\r\n     \"url\": \"https://www.msdmanuals.com/professional/multimedia/table/formulas-defining-basic-pharmacokinetic-parameters\",\r\n     \"locator\": \"Bioavailability and elimination half-life\"\r\n    },\r\n    {\r\n     \"title\": \"US FDA — Bioavailability Studies Submitted in NDAs or INDs\",\r\n     \"url\": \"https://www.fda.gov/media/157685/download\",\r\n     \"locator\": \"Assessing Bioavailability: rate and extent of absorption\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-20-04\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ใช้ครึ่งชีวิตกับแบบจำลองการกำจัดอันดับหนึ่ง\",\r\n   \"pages\": \"402\",\r\n   \"topic\": \"คำนวณครึ่งชีวิต\",\r\n   \"skill\": \"คำนวณครึ่งชีวิต\",\r\n   \"sourceUnit\": \"บท 20 ข้อ 10 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Table: Formulas Defining Basic Pharmacokinetic Parameters-MSD Manual Professional Edition\",\r\n     \"url\": \"https://www.msdmanuals.com/professional/multimedia/table/formulas-defining-basic-pharmacokinetic-parameters\",\r\n     \"locator\": \"Bioavailability and elimination half-life\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-20-05\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ระดับ phenytoin สูงเกินคาดหลังปรับยา\",\r\n   \"pages\": \"402–403\",\r\n   \"topic\": \"ประเมินจลนศาสตร์ไม่เป็นเส้นตรง\",\r\n   \"skill\": \"ประเมินจลนศาสตร์ไม่เป็นเส้นตรง\",\r\n   \"sourceUnit\": \"บท 20 ข้อ 12, 17 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"US DailyMed — DILANTIN prescribing information\",\r\n     \"url\": \"https://www.dailymed.nlm.nih.gov/dailymed/getFile.cfm?setid=ca119a89-2394-4d34-8078-cd1fa4e8e2f1&type=pdf#page=18\",\r\n     \"locator\": \"Clinical Pharmacology — saturable hepatic metabolism\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-20-06\",\r\n   \"sourceId\": \"ple\",\r\n   \"title\": \"ติดตามผลทางคลินิกของยาต้านการแข็งตัว\",\r\n   \"pages\": \"401\",\r\n   \"topic\": \"เลือกตัวชี้วัดติดตาม warfarin\",\r\n   \"skill\": \"เลือกตัวชี้วัดติดตาม warfarin\",\r\n   \"sourceUnit\": \"บท 20 ข้อ 5 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"Warfarin: medicine used to prevent and treat blood clots - NHS\",\r\n     \"url\": \"https://www.nhs.uk/medicines/warfarin/\",\r\n     \"locator\": \"Blood tests while taking warfarin\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"skills-skill-di-01\",\r\n   \"sourceId\": \"skills\",\r\n   \"title\": \"ออกแบบคำค้นเรื่องยาแก้แพ้ในเด็กที่เป็นหวัด\",\r\n   \"pages\": \"24–25\",\r\n   \"topic\": \"สารสนเทศทางยา\",\r\n   \"skill\": \"สร้างคำค้นจากประชากร ภาวะ และชื่อยา\",\r\n   \"sourceUnit\": \"ตัวอย่างการสืบค้นข้อมูลหมวด 1.3 หน้าเล่ม 12–13\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"สภาเภสัชกรรม คู่มือทักษะสมรรถนะร่วม พ.ศ. 2562\",\r\n     \"url\": \"https://www.pharmacycouncil.org/download_file.php?file=F0B1D5879866F2C2EBA77F39993D1184&h=3051&itemid=1433\",\r\n     \"locator\": \"PDF 24–25\"\r\n    },\r\n    {\r\n     \"title\": \"US National Library of Medicine — PubMed User Guide\",\r\n     \"url\": \"https://pubmed.ncbi.nlm.nih.gov/help/\",\r\n     \"locator\": \"Combining search terms with Boolean operators (AND, OR, NOT)\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"skills-skill-disp-01\",\r\n   \"sourceId\": \"skills\",\r\n   \"title\": \"ให้ผู้รับยาอธิบายเวลากิน cloxacillin\",\r\n   \"pages\": \"98–99\",\r\n   \"topic\": \"การจ่ายยาต้านแบคทีเรีย\",\r\n   \"skill\": \"ให้คำปรึกษาขณะส่งมอบยา\",\r\n   \"sourceUnit\": \"ตัวอย่างการให้คำแนะนำเมื่อจ่าย cloxacillin หมวด 5.1.2 หน้าเล่ม 86–87\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"สภาเภสัชกรรม คู่มือทักษะสมรรถนะร่วม พ.ศ. 2562\",\r\n     \"url\": \"https://www.pharmacycouncil.org/download_file.php?file=F0B1D5879866F2C2EBA77F39993D1184&h=3051&itemid=1433\",\r\n     \"locator\": \"PDF 98–99\"\r\n    },\r\n    {\r\n     \"title\": \"สำนักงานคณะกรรมการอาหารและยา — เอกสารกำกับยาสำหรับประชาชน คลอกซาซิลลิน\",\r\n     \"url\": \"https://ndi.fda.moph.go.th/uploads/drug_doc/f1f833884e6f9a76eb91c0365062f342.pdf\",\r\n     \"locator\": \"ข้อ 3.1 และ 3.2 ขนาดและวิธีใช้ / หากลืมกินยา\"\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"skills-skill-adr-01\",\r\n   \"sourceId\": \"skills\",\r\n   \"title\": \"บันทึกผื่นหลังเริ่ม amoxicillin โดยแยกข้อสงสัยจากผลยืนยัน\",\r\n   \"pages\": \"126–127\",\r\n   \"topic\": \"อาการไม่พึงประสงค์จากยา\",\r\n   \"skill\": \"เก็บประวัติและสื่อสารเรื่องสงสัยแพ้ยา\",\r\n   \"sourceUnit\": \"กรณีศึกษาอาการไม่พึงประสงค์จาก amoxicillin หน้าเล่ม 114–115\",\r\n   \"status\": \"supported\",\r\n   \"verification\": \"supported\",\r\n   \"refs\": [\r\n    {\r\n     \"title\": \"สภาเภสัชกรรม คู่มือทักษะสมรรถนะร่วม พ.ศ. 2562\",\r\n     \"url\": \"https://www.pharmacycouncil.org/download_file.php?file=F0B1D5879866F2C2EBA77F39993D1184&h=3051&itemid=1433\",\r\n     \"locator\": \"PDF 126–127\"\r\n    },\r\n    {\r\n     \"title\": \"NICE CG183 — Drug allergy: diagnosis and management\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg183/chapter/recommendations\",\r\n     \"locator\": \"1.1.1–1.1.3, 1.2.2–1.2.3, 1.3.1 และ 1.4.1\"\r\n    }\r\n   ]\r\n  }\r\n ],\r\n \"demonstrations\": [\r\n  {\r\n   \"id\": \"lab-conflicting-fields\",\r\n   \"sourceId\": \"lab\",\r\n   \"caseId\": \"lab-24\",\r\n   \"sourceCaseId\": \"LAB-24\",\r\n   \"pages\": \"52\",\r\n   \"title\": \"ตรวจแผน gentamicin ในทารกคลอดก่อนกำหนด\",\r\n   \"prompt\": \"ทารกเกิดเมื่ออายุครรภ์ 30 สัปดาห์ 6 วัน วันนี้อายุหลังคลอด 3 วัน ได้ gentamicin ครั้งแรกไปแล้ว ก่อนทีมวางแผนยาครั้งถัดไป เภสัชกรควรนำข้อมูลชุดใดไปทบทวน?\",\r\n   \"options\": [\r\n    {\r\n     \"text\": \"อายุหลังคลอด 3 วัน และช่วงให้ยาของทารกครบกำหนด\",\r\n     \"feedback\": \"ทารกที่เกิดวันเดียวกันอาจมีวุฒิภาวะของไตต่างกัน การจัดกลุ่มด้วยจำนวนวันหลังคลอดอย่างเดียวจึงอาจทำให้เลือกรอบยาไม่เหมาะสม\"\r\n    },\r\n    {\r\n     \"text\": \"อายุ 30 สัปดาห์ 6 วัน และน้ำหนักแรกเกิดตามเวชระเบียน\",\r\n     \"feedback\": \"ตัวเลขแรกคืออายุครรภ์ ณ วันเกิด ต้องรวมเวลาหลังคลอดเพื่อหาอายุหลังประจำเดือน และทบทวนข้อมูลปัจจุบันของทารก\"\r\n    },\r\n    {\r\n     \"text\": \"อายุหลังประจำเดือน 31 สัปดาห์ 2 วัน น้ำหนักที่ใช้คำนวณ ภาวะไต และแผนวัดระดับยา\",\r\n     \"feedback\": \"30 สัปดาห์ 6 วัน บวกอีก 3 วัน เท่ากับ 31 สัปดาห์ 2 วัน ประกอบกับเวลาให้ยาครั้งแรก การทำงานของไต และระดับยาต่ำสุดตามแนวทางทารกแรกเกิด จึงทบทวนแผนได้ ถ้าให้ครั้งที่สอง แนวทาง NICE ให้เจาะระดับยาก่อนครั้งนั้นและนำผลมาพิจารณาก่อนครั้งที่สาม\"\r\n    },\r\n    {\r\n     \"text\": \"อายุหลังประจำเดือน 31 สัปดาห์ 2 วัน และช่วงให้ยาตามอายุเพียงอย่างเดียว\",\r\n     \"feedback\": \"แม้นับอายุถูก แต่ gentamicin ถูกกำจัดทางไต ทารกที่อายุเท่ากันอาจกำจัดยาต่างกัน จึงยังสรุปช่วงให้ยาจากอายุลำพังไม่ได้\"\r\n    }\r\n   ],\r\n   \"correct\": 2,\r\n   \"refs\": [\r\n    {\r\n     \"label\": \"US FDA · อายุที่ใช้ในเภสัชวิทยาทารกแรกเกิด\",\r\n     \"title\": \"US FDA · อายุที่ใช้ในเภสัชวิทยาทารกแรกเกิด\",\r\n     \"url\": \"https://www.fda.gov/media/129532/download#page=7\",\r\n     \"locator\": \"General Clinical Pharmacology Considerations for Neonatal Studies — postmenstrual age, gestational age and postnatal age\"\r\n    },\r\n    {\r\n     \"label\": \"NICE NG195 · การติดตามระดับ gentamicin ในทารก\",\r\n     \"title\": \"NICE NG195 · การติดตามระดับ gentamicin ในทารก\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng195/resources/neonatal-infection-antibiotics-for-prevention-and-treatment-pdf-66142083827653#page=51\",\r\n     \"locator\": \"ข้อ 1.35.1–1.35.5 การเจาะระดับยาต่ำสุด การปรับช่วงให้ยา และการพิจารณาไต\"\r\n    }\r\n   ],\r\n   \"variants\": [\r\n    {\r\n     \"variantId\": \"gentamicin-sample-time\",\r\n     \"title\": \"ผลระดับยาที่เจาะหลังให้ยา\",\r\n     \"prompt\": \"หอทารกส่งผล gentamicin มาโดยระบุว่าเป็นระดับต่ำสุด เภสัชกรพบว่าเก็บเลือดหลังจบการให้ยาครั้งที่สอง 1 ชั่วโมง ทีมกำลังจะใช้ค่านี้ปรับช่วงห่างของยา ควรแนะนำอย่างไร?\",\r\n     \"options\": [\r\n      {\r\n       \"text\": \"ใช้ค่าที่ได้เทียบเป้าหมายระดับต่ำสุด เพราะเป็นการให้ยาครั้งที่สอง\",\r\n       \"feedback\": \"ลำดับครั้งที่ให้ยาไม่ได้บอกว่าตัวอย่างเลือดอยู่ที่จุดต่ำสุด\"\r\n      },\r\n      {\r\n       \"text\": \"ทวนเวลาที่ให้ยาและเจาะเลือดกับทีม วางแผนเก็บตัวอย่างก่อนยาครั้งถัดไปตามแนวทาง\",\r\n       \"feedback\": \"ตัวอย่างหลังให้ยาไม่ใช่ระดับต่ำสุด การปรับช่วงห่างต้องใช้ระดับที่เก็บถูกเวลา ร่วมกับการทำงานของไตและสภาพผู้ป่วย\"\r\n      },\r\n      {\r\n       \"text\": \"ประมาณระดับต่ำสุดจากผลครั้งนี้โดยใช้ครึ่งชีวิตมาตรฐานของผู้ใหญ่\",\r\n       \"feedback\": \"การกำจัดยาในทารกแตกต่างกัน และข้อมูลที่ให้ไม่พอสำหรับการประมาณเช่นนั้น\"\r\n      },\r\n      {\r\n       \"text\": \"ปรับลดขนาดทันทีเพราะระดับหลังให้ยาควรต่ำเท่ากับก่อนให้ยา\",\r\n       \"feedback\": \"ความเข้มข้นหลังให้ยากับก่อนให้ยามีความหมายคนละอย่าง\"\r\n      }\r\n     ],\r\n     \"correct\": 1,\r\n     \"refs\": [\r\n      {\r\n       \"title\": \"NICE NG195 • Therapeutic drug monitoring\",\r\n       \"label\": \"NICE NG195 • Therapeutic drug monitoring\",\r\n       \"url\": \"https://www.nice.org.uk/guidance/ng195/chapter/recommendations\",\r\n       \"locator\": \"Therapeutic monitoring of gentamicin · การกำหนดเวลาเจาะระดับต่ำสุด\"\r\n      }\r\n     ]\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-identify-evidence\",\r\n   \"sourceId\": \"ple\",\r\n   \"caseId\": \"ple-02-03\",\r\n   \"sourceCaseId\": \"ple-02-03\",\r\n   \"pages\": \"31–32\",\r\n   \"title\": \"ใช้ยาสูดทุกวัน แต่เครื่องใหม่ให้ความรู้สึกต่างไป\",\r\n   \"prompt\": \"ผู้ป่วยปอดอุดกั้นเรื้อรังเปลี่ยนจากเครื่องสูดยาเดิมมาใช้อุปกรณ์คนละแบบ หลังใช้หนึ่งสัปดาห์บอกว่า “เหมือนสูดยาไม่เข้า” ตอนนี้อาการคงที่ ไม่มีเหนื่อยมากขึ้น เภสัชกรควรทำอะไรก่อนเสนอเปลี่ยนยา?\",\r\n   \"options\": [\r\n    {\r\n     \"text\": \"ขอให้สาธิตวิธีใช้เครื่องใหม่ แล้วแก้จุดที่ติดขัดและให้ลองทำซ้ำ\",\r\n     \"feedback\": \"วิธีเตรียมยา การจับเครื่อง และลักษณะการสูดต่างกันตามอุปกรณ์ การเห็นผู้ป่วยทำเองช่วยหาจุดที่ยาอาจไปไม่ถึง หากยังทำไม่ได้แม้สอนแล้ว จึงหารือเรื่องอุปกรณ์ที่เหมาะกับผู้ป่วย\"\r\n    },\r\n    {\r\n     \"text\": \"เสนอให้เพิ่มความแรง เพราะความรู้สึกหลังสูดบ่งว่ายาออกฤทธิ์น้อย\",\r\n     \"feedback\": \"ความรู้สึกหลังสูดอย่างเดียวใช้บอกปริมาณยาที่เข้าปอดไม่ได้ หากเทคนิคยังผิด การเพิ่มความแรงอาจทำให้ปัญหาเดิมคงอยู่\"\r\n    },\r\n    {\r\n     \"text\": \"ใช้จำนวนครั้งที่ตัวนับลดลงยืนยันว่าเทคนิคการสูดถูกต้องแล้ว\",\r\n     \"feedback\": \"ตัวนับช่วยติดตามการใช้บางส่วน แต่ไม่บอกว่าผู้ป่วยเตรียมเครื่อง ถือเครื่อง หรือสูดตามวิธีของอุปกรณ์ชนิดนั้นได้ถูกต้อง\"\r\n    },\r\n    {\r\n     \"text\": \"ให้ผู้ป่วยอ่านวิธีใช้กลับให้ฟัง แล้วนัดดูผลโดยยังไม่ต้องลองกับเครื่อง\",\r\n     \"feedback\": \"การบอกขั้นตอนได้ยังต่างจากการทำได้จริง การให้สาธิตกับเครื่องฝึกหรืออุปกรณ์ที่เหมาะสมช่วยตรวจทั้งความเข้าใจและทักษะ\"\r\n    }\r\n   ],\r\n   \"correct\": 0,\r\n   \"refs\": [\r\n    {\r\n     \"label\": \"NICE NG115 · การเลือกและประเมินวิธีใช้ยาสูดใน COPD\",\r\n     \"title\": \"NICE NG115 · การเลือกและประเมินวิธีใช้ยาสูดใน COPD\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng115/resources/chronic-obstructive-pulmonary-disease-in-over-16s-diagnosis-and-management-pdf-66141600098245#page=28\",\r\n     \"locator\": \"ข้อ 1.2.21–1.2.23 การให้ผู้ป่วยแสดงวิธีใช้และการเลือกเครื่องที่เหมาะสม\"\r\n    }\r\n   ],\r\n   \"variants\": [\r\n    {\r\n     \"variantId\": \"copd-device-selection\",\r\n     \"title\": \"เลือกเครื่องสูดยาให้เหมาะกับมือของผู้ป่วย\",\r\n     \"prompt\": \"ผู้ป่วย COPD มีข้ออักเสบที่มือ อาการทางปอดคงที่ แต่หลังสอนและลองซ้ำยังบรรจุยาในอุปกรณ์ชนิดเดิมด้วยตนเองไม่ได้ หากต้องจัดแผนใช้ยาที่บ้าน เภสัชกรควรเสนออะไร?\",\r\n     \"options\": [\r\n      {\r\n       \"text\": \"เพิ่มจำนวนครั้งที่พ่นจากอุปกรณ์เดิม\",\r\n       \"feedback\": \"เพิ่มความถี่ไม่ได้แก้ขั้นตอนบรรจุยา และอาจทำให้ใช้ยาผิดขนาด\"\r\n      },\r\n      {\r\n       \"text\": \"จ่ายอุปกรณ์เดิมพร้อมใบกำกับเพียงอย่างเดียว\",\r\n       \"feedback\": \"ผู้ป่วยเข้าใจวิธีแล้ว แต่ข้อจำกัดอยู่ที่การใช้มือ จึงต้องทดสอบอุปกรณ์ที่ใช้ได้จริง\"\r\n      },\r\n      {\r\n       \"text\": \"ร่วมกับผู้ป่วยและผู้สั่งยาเลือกอุปกรณ์ที่จับและใช้งานได้ แล้วให้ผู้ป่วยสาธิตก่อนกลับ\",\r\n       \"feedback\": \"ชนิดอุปกรณ์ควรเหมาะกับความสามารถของผู้ใช้ การสาธิตช่วยยืนยันว่าสามารถรับยาได้จริง\"\r\n      },\r\n      {\r\n       \"text\": \"สรุปว่ายาสูดไม่ได้ผลและเสนอเปลี่ยนกลุ่มยาทันที\",\r\n       \"feedback\": \"ยังไม่มีหลักฐานว่ายาเดิมไม่ได้ผลเมื่อส่งยาถึงทางเดินหายใจได้\"\r\n      }\r\n     ],\r\n     \"correct\": 2,\r\n     \"refs\": [\r\n      {\r\n       \"title\": \"NICE NG115 • Inhaler delivery systems\",\r\n       \"label\": \"NICE NG115 • Inhaler delivery systems\",\r\n       \"url\": \"https://www.nice.org.uk/guidance/ng115/chapter/recommendations\",\r\n       \"locator\": \"ข้อ 1.2.21–1.2.23 · การเลือกอุปกรณ์และตรวจวิธีใช้\"\r\n      }\r\n     ]\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"chart-deidentify\",\r\n   \"sourceId\": \"cases\",\r\n   \"caseId\": \"cases-case-aws-03\",\r\n   \"sourceCaseId\": \"CASE-AWS-03\",\r\n   \"pages\": \"3–4, 6, 8, 10\",\r\n   \"title\": \"สับสนและเดินเซระหว่างรักษาอาการถอนสุรา\",\r\n   \"prompt\": \"ผู้ป่วยในที่ดื่มสุราเป็นประจำและรับประทานอาหารได้น้อย เริ่มสับสน เดินเซ และมีตากระตุก ทีมกำลังดูแลอาการถอนสุราอยู่ เภสัชกรควรเสนอให้ทีมทำอะไรเพิ่มทันที?\",\r\n   \"options\": [\r\n    {\r\n     \"text\": \"ติดตามคะแนนอาการถอนสุรารอบหน้า แล้วค่อยประเมินสาเหตุอื่น\",\r\n     \"feedback\": \"ภาวะถอนสุราอาจเกิดร่วมกับ Wernicke encephalopathy ได้ อาการทางตาและการทรงตัวทำให้ต้องประเมินพร้อมกัน การรอคะแนนรอบต่อไปอาจเสียเวลา\"\r\n    },\r\n    {\r\n     \"text\": \"ใช้ไทอะมีนขนาดป้องกันชนิดรับประทานและติดตามการเดินวันถัดไป\",\r\n     \"feedback\": \"การป้องกันกับการรักษาเมื่อสงสัยโรคเป็นคนละสถานการณ์ อาการทางระบบประสาทในผู้ที่โภชนาการไม่ดีต้องให้ทีมประเมินและรักษาเร่งด่วน\"\r\n    },\r\n    {\r\n     \"text\": \"ขอผลตรวจยืนยันการขาดวิตามินบี 1 ก่อนพิจารณาให้ไทอะมีน\",\r\n     \"feedback\": \"การรักษาภาวะที่สงสัยไม่ควรรอผลยืนยัน เพราะการรักษาช้าอาจทำให้ความเสียหายทางระบบประสาทคงอยู่\"\r\n    },\r\n    {\r\n     \"text\": \"แจ้งว่าสงสัย Wernicke encephalopathy และประสานให้ไทอะมีนชนิดฉีดโดยเร็ว\",\r\n     \"feedback\": \"อาการสับสน เดินเซ และการกลอกตาผิดปกติในผู้มีความเสี่ยงทำให้สงสัยภาวะขาดไทอะมีนที่กระทบสมอง ควรให้ทีมเริ่มไทอะมีนทางฉีดตามแนวทางโรงพยาบาล พร้อมประเมินสาเหตุอื่นและดูแลการถอนสุราต่อ\"\r\n    }\r\n   ],\r\n   \"correct\": 3,\r\n   \"refs\": [\r\n    {\r\n     \"label\": \"NICE CG100 · ไทอะมีนเมื่อสงสัย Wernicke encephalopathy\",\r\n     \"title\": \"NICE CG100 · ไทอะมีนเมื่อสงสัย Wernicke encephalopathy\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg100/resources/alcoholuse-disorders-diagnosis-and-management-of-physical-complications-pdf-35109322251973#page=9\",\r\n     \"locator\": \"ข้อ 1.2.1.1–1.2.1.4 ข้อบ่งใช้และวิถีการให้ไทอะมีน\"\r\n    },\r\n    {\r\n     \"label\": \"UK DHSC · การดูแลผู้ป่วยที่มีปัญหาจากแอลกอฮอล์ในโรงพยาบาล\",\r\n     \"title\": \"UK DHSC · การดูแลผู้ป่วยที่มีปัญหาจากแอลกอฮอล์ในโรงพยาบาล\",\r\n     \"url\": \"https://www.gov.uk/guidance/clinical-guidelines-for-alcohol-treatment/16-alcohol-care-in-acute-hospitals\",\r\n     \"locator\": \"ข้อ 16.9.4 การประเมิน ป้องกัน และรักษา Wernicke encephalopathy\"\r\n    }\r\n   ],\r\n   \"variants\": [\r\n    {\r\n     \"variantId\": \"thiamine-prevention\",\r\n     \"title\": \"ป้องกันภาวะขาดไทอะมีนในหอผู้ป่วย\",\r\n     \"prompt\": \"ผู้ป่วยที่มีภาวะพึ่งพาแอลกอฮอล์และทุพโภชนาการเข้ารักษาในโรงพยาบาลด้วยปอดอักเสบ ยังรู้สึกตัวดี ไม่มีตากระตุกหรือเดินเซ เมื่อตรวจแผนยา เภสัชกรควรเสนอการป้องกันแบบใดตาม NICE?\",\r\n     \"options\": [\r\n      {\r\n       \"text\": \"เสนอไทอะมีนชนิดฉีดเพื่อป้องกัน แล้วให้ชนิดรับประทานต่อเมื่อเหมาะสม\",\r\n       \"feedback\": \"ภาวะทุพโภชนาการร่วมกับการรับไว้รักษาด้วยโรคเฉียบพลันเข้าเกณฑ์ป้องกันด้วยไทอะมีนชนิดฉีดแม้ยังไม่มีอาการทางระบบประสาท\"\r\n      },\r\n      {\r\n       \"text\": \"รอจนมีตากระตุกหรือสับสนจึงประเมินไทอะมีน\",\r\n       \"feedback\": \"การรออาการจะพลาดช่วงป้องกัน หากสงสัย Wernicke ต้องประเมินเพื่อรักษา\"\r\n      },\r\n      {\r\n       \"text\": \"ใช้คะแนนถอนสุราเป็นเงื่อนไขเพียงข้อเดียวในการให้วิตามิน\",\r\n       \"feedback\": \"ความเสี่ยงขาดไทอะมีนสัมพันธ์กับภาวะโภชนาการและโรคร่วมด้วย\"\r\n      },\r\n      {\r\n       \"text\": \"แนะนำอาหารที่มีวิตามินแล้วเลื่อนการพิจารณายาไปหลังออกจากโรงพยาบาล\",\r\n       \"feedback\": \"อาหารเป็นส่วนหนึ่งของการดูแล แต่ผู้ป่วยรายนี้มีข้อบ่งชี้ให้ป้องกันตั้งแต่ขณะรักษาตัว\"\r\n      }\r\n     ],\r\n     \"correct\": 0,\r\n     \"refs\": [\r\n      {\r\n       \"title\": \"NICE CG100 • Wernicke’s encephalopathy\",\r\n       \"label\": \"NICE CG100 • Wernicke’s encephalopathy\",\r\n       \"url\": \"https://www.nice.org.uk/guidance/cg100/chapter/recommendations\",\r\n       \"locator\": \"ข้อ 1.2.1.3 · prophylactic parenteral thiamine followed by oral thiamine\"\r\n      }\r\n     ]\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"skills-search\",\r\n   \"sourceId\": \"skills\",\r\n   \"caseId\": \"skills-skill-disp-01\",\r\n   \"sourceCaseId\": \"SKILL-DISP-01\",\r\n   \"pages\": \"98–99\",\r\n   \"title\": \"เมื่อลืม cloxacillin ไปหนึ่งมื้อ\",\r\n   \"prompt\": \"ผู้ใหญ่ได้รับ cloxacillin ชนิดแคปซูลตามใบสั่ง โทรมาบอกว่าลืมกินยาครั้งก่อนและตอนนี้ใกล้เวลาครั้งถัดไปแล้ว ผู้ป่วยถามด้วยว่าควรจัดยาอย่างไรให้สัมพันธ์กับอาหาร ควรตอบอย่างไร?\",\r\n   \"options\": [\r\n    {\r\n     \"text\": \"กินมื้อที่ลืมพร้อมมื้อถัดไป แล้วนับเวลาเริ่มใหม่จากมื้อนั้น\",\r\n     \"feedback\": \"การกินรวบสองมื้อเพิ่มปริมาณยาที่ได้รับในครั้งเดียว เมื่อใกล้เวลาครั้งถัดไป เอกสารกำกับยาให้ข้ามครั้งที่ลืม\"\r\n    },\r\n    {\r\n     \"text\": \"ข้ามครั้งที่ลืม กินมื้อถัดไปตามตารางเดิม ให้ห่างก่อนอาหาร 1 ชั่วโมงหรือหลังอาหาร 2 ชั่วโมง\",\r\n     \"feedback\": \"คำแนะนำนี้แก้ทั้งเรื่องมื้อที่ลืมและการใช้ยาขณะท้องว่าง หากลืมครั้งอื่นและยังห่างจากมื้อถัดไปจึงกินเมื่อนึกได้ โดยไม่เพิ่มขนาดยาเป็นสองเท่า\"\r\n    },\r\n    {\r\n     \"text\": \"กินครั้งที่ลืมตอนนี้ แล้วกินมื้อถัดไปตามเวลาเดิมพร้อมอาหาร\",\r\n     \"feedback\": \"การกินสองครั้งใกล้กันขัดกับคำแนะนำเมื่อใกล้มื้อถัดไป และการกินพร้อมอาหารไม่ตรงกับวิธีใช้แคปซูลนี้\"\r\n    },\r\n    {\r\n     \"text\": \"ข้ามครั้งที่ลืม กินมื้อถัดไปทันทีหลังอาหารเพื่อช่วยให้ยาดูดซึม\",\r\n     \"feedback\": \"การข้ามมื้อที่ลืมเหมาะสมแล้ว ส่วนการกินทันทีหลังอาหารยังไม่ใช่ช่วงท้องว่างตามเอกสารกำกับ cloxacillin\"\r\n    }\r\n   ],\r\n   \"correct\": 1,\r\n   \"refs\": [\r\n    {\r\n     \"label\": \"อย. ไทย · เอกสารกำกับยา cloxacillin sodium ชนิดรับประทาน\",\r\n     \"title\": \"อย. ไทย · เอกสารกำกับยา cloxacillin sodium ชนิดรับประทาน\",\r\n     \"url\": \"https://ndi.fda.moph.go.th/uploads/drug_doc/f1f833884e6f9a76eb91c0365062f342.pdf#page=1\",\r\n     \"locator\": \"ข้อ 3.1 กินยาขณะท้องว่าง และข้อ 3.2 การจัดการเมื่อลืมกินยา\"\r\n    }\r\n   ],\r\n   \"variants\": [\r\n    {\r\n     \"variantId\": \"cellulitis-return\",\r\n     \"title\": \"ให้คำแนะนำเมื่อรอยแดงลุกลาม\",\r\n     \"prompt\": \"เมื่อวานผู้ป่วยเริ่มยาปฏิชีวนะชนิดรับประทานตามใบสั่งสำหรับผิวหนังอักเสบติดเชื้อ วันนี้กลับมาที่ร้านยาเพราะรอยแดงขยายรวดเร็ว ปวดมากขึ้นและเริ่มมีไข้ เภสัชกรควรทำอะไรก่อน?\",\r\n     \"options\": [\r\n      {\r\n       \"text\": \"ให้กินต่อจนหมด แล้วจึงกลับมาถ้ายังมีรอยแดง\",\r\n       \"feedback\": \"การอักเสบอาจใช้เวลาลดลง แต่การแย่ลงเร็วร่วมกับไข้ต้องได้รับการประเมินก่อนหมดคอร์ส\"\r\n      },\r\n      {\r\n       \"text\": \"เพิ่มจำนวนเม็ดยาต่อมื้อทันที\",\r\n       \"feedback\": \"ต้องประเมินความรุนแรงและตรวจสาเหตุก่อนปรับการรักษา\"\r\n      },\r\n      {\r\n       \"text\": \"ให้ถ่ายภาพแล้วรอติดตามทางโทรศัพท์อีกสองถึงสามวัน\",\r\n       \"feedback\": \"การติดตามด้วยภาพอย่างเดียวไม่พอเมื่ออาการแย่ลงรวดเร็วและมีอาการทั่วร่างกาย\"\r\n      },\r\n      {\r\n       \"text\": \"จัดให้ได้รับการประเมินทางการแพทย์อย่างเร่งด่วน พร้อมแจ้งอาการที่เปลี่ยนและยาที่ใช้\",\r\n       \"feedback\": \"ต้องประเมินการลุกลาม ภาวะแทรกซ้อน และความจำเป็นในการรักษาระดับโรงพยาบาล\"\r\n      }\r\n     ],\r\n     \"correct\": 3,\r\n     \"refs\": [\r\n      {\r\n       \"title\": \"NICE NG141 • Cellulitis and erysipelas\",\r\n       \"label\": \"NICE NG141 • Cellulitis and erysipelas\",\r\n       \"url\": \"https://www.nice.org.uk/guidance/ng141/chapter/Recommendations\",\r\n       \"locator\": \"ข้อ 1.1.9 และ 1.1.13 · reassessment and referral\"\r\n      }\r\n     ]\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"skills-rash-sequence\",\r\n   \"sourceId\": \"skills\",\r\n   \"caseId\": \"skills-skill-adr-01\",\r\n   \"sourceCaseId\": \"SKILL-ADR-01\",\r\n   \"pages\": \"126–127\",\r\n   \"title\": \"ผื่นหลังเริ่มยาสองชนิด ควรส่งต่อข้อมูลอย่างไร\",\r\n   \"prompt\": \"หลังเริ่ม amoxicillin และ paracetamol ผู้ป่วยมีผื่นแดงกระจาย ทีมตรวจแล้วไม่พบหายใจลำบาก ตุ่มพอง หรือแผลเยื่อบุ และหยุดยาที่สงสัยแล้ว ผู้ป่วยถามว่าต่อไปควรบอกเภสัชกรร้านอื่นอย่างไร?\",\r\n   \"options\": [\r\n    {\r\n     \"text\": \"แจ้งว่าแพ้ penicillin แบบรุนแรงแน่นอน เพราะผื่นเริ่มหลังได้ amoxicillin\",\r\n     \"feedback\": \"เวลาเกิดผื่นช่วยประเมินความสัมพันธ์ แต่ยังไม่ยืนยันตัวยาหรือระดับความรุนแรง การระบุว่าเกิด anaphylaxis ทั้งที่ไม่มีข้อมูลอาจทำให้หลีกเลี่ยงยาที่จำเป็นในอนาคต\"\r\n    },\r\n    {\r\n     \"text\": \"ถ้าผื่นยุบแล้วให้แจ้งว่าใช้ยาเดิมได้ การแพ้จริงต้องมีอาการหอบร่วมด้วย\",\r\n     \"feedback\": \"อาการทางผิวหนังอย่างเดียวก็เป็นปฏิกิริยาจากยาได้ การที่ผื่นหายไม่ได้ยืนยันว่ากลับไปใช้ยาเองได้อย่างปลอดภัย\"\r\n    },\r\n    {\r\n     \"text\": \"แจ้งว่า “สงสัยแพ้ยา” พร้อมชื่อยาทั้งสอง ลักษณะและเวลาเกิดผื่น และเลี่ยงยาที่ทีมระบุจนประเมินต่อ\",\r\n     \"feedback\": \"บันทึกชื่อขนาดยาและลำดับเวลาที่ใช้จริง วันที่เริ่มผื่น ความรุนแรง และผลหลังหยุดยา ให้ข้อมูลนี้แก่ผู้ป่วยและผู้ดูแลครั้งต่อไป หากเกิดหายใจลำบาก บวมที่ลิ้น หรือผื่นพองลอกให้ไปฉุกเฉิน\"\r\n    },\r\n    {\r\n     \"text\": \"รอผลทดสอบภูมิแพ้ก่อนบันทึก เพื่อไม่ให้ข้อมูลที่ยังไม่ยืนยันติดในประวัติ\",\r\n     \"feedback\": \"ทีมอื่นจำเป็นต้องทราบเหตุการณ์ก่อนจ่ายยาครั้งต่อไป ระบุความไม่แน่นอนและแผนหลีกเลี่ยงชั่วคราวได้โดยไม่ต้องรอผลทดสอบ\"\r\n    }\r\n   ],\r\n   \"correct\": 2,\r\n   \"refs\": [\r\n    {\r\n     \"label\": \"NICE CG183 · การประเมิน บันทึก และสื่อสารเมื่อสงสัยแพ้ยา\",\r\n     \"title\": \"NICE CG183 · การประเมิน บันทึก และสื่อสารเมื่อสงสัยแพ้ยา\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/CG183/chapter/recommendations\",\r\n     \"locator\": \"ข้อ 1.1.1 และตาราง 1–3 ลักษณะปฏิกิริยา ข้อ 1.2.3 และ 1.4.1 การบันทึกและการหลีกเลี่ยงยาที่สงสัย\"\r\n    }\r\n   ],\r\n   \"variants\": [\r\n    {\r\n     \"variantId\": \"drug-rash-danger-signs\",\r\n     \"title\": \"ผื่นจากยาที่ต้องส่งฉุกเฉิน\",\r\n     \"prompt\": \"หลังเริ่มยาใหม่ ผู้ป่วยมีไข้ ผื่นเจ็บตามตัว มีตุ่มพองและแผลในปาก ญาติถามว่าจะให้ยาแก้แพ้แล้วรอดูได้ไหม การตอบสนองใดเหมาะที่สุด?\",\r\n     \"options\": [\r\n      {\r\n       \"text\": \"แนะนำยาแก้คันแล้วติดตามในวันรุ่งขึ้น\",\r\n       \"feedback\": \"แผลที่เยื่อบุ ตุ่มพองและผื่นเจ็บร่วมกับไข้เป็นสัญญาณเตือนที่ต้องประเมินทันที\"\r\n      },\r\n      {\r\n       \"text\": \"ประสานส่งห้องฉุกเฉินทันที แจ้งยาที่สงสัยและเวลาที่ใช้ พร้อมแนะนำให้งดยาที่สงสัยระหว่างส่งประเมิน\",\r\n       \"feedback\": \"อาการอาจเข้าได้กับปฏิกิริยาทางผิวหนังรุนแรง ต้องรักษาเร่งด่วนและประเมินสาเหตุโดยทีมรักษา\"\r\n      },\r\n      {\r\n       \"text\": \"ทดสอบด้วยการรับยาที่สงสัยอีกครั้งเพื่อยืนยัน\",\r\n       \"feedback\": \"การให้ซ้ำอาจทำให้ปฏิกิริยารุนแรงขึ้น และไม่ใช่การทดสอบที่เหมาะสมในสถานการณ์นี้\"\r\n      },\r\n      {\r\n       \"text\": \"บันทึกว่าแพ้ยาทุกชนิดในใบสั่งแล้วให้กลับบ้าน\",\r\n       \"feedback\": \"ยังระบุตัวยาไม่ได้ และการติดป้ายแพ้ยาไม่ได้แก้ความเร่งด่วนของอาการ\"\r\n      }\r\n     ],\r\n     \"correct\": 1,\r\n     \"refs\": [\r\n      {\r\n       \"title\": \"NICE CG183 • Drug allergy\",\r\n       \"label\": \"NICE CG183 • Drug allergy\",\r\n       \"url\": \"https://www.nice.org.uk/guidance/cg183/chapter/recommendations\",\r\n       \"locator\": \"หัวข้อ 1.1 การประเมินปฏิกิริยารุนแรงทางผิวหนัง และข้อ 1.4.1 การจัดการเมื่อสงสัยแพ้ยา\"\r\n      }\r\n     ]\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"ple-clinic-bp-follow-up\",\r\n   \"sourceId\": \"ple\",\r\n   \"caseId\": \"ple-01-01\",\r\n   \"sourceCaseId\": \"ple-01-01\",\r\n   \"pages\": \"6–8\",\r\n   \"title\": \"พบความดันสูงครั้งแรกในคลินิก\",\r\n   \"prompt\": \"ผู้ใหญ่ที่ไม่มีประวัติความดันโลหิตสูงมาตรวจคัดกรอง วัดครั้งแรกได้ 152/94 มม.ปรอท ไม่มีเจ็บหน้าอก หอบ หรืออาการทางระบบประสาท หากใช้แนวทาง NICE เภสัชกรควรช่วยวางแผนอย่างไร?\",\r\n   \"options\": [\r\n    {\r\n     \"text\": \"บันทึกว่าเป็นความดันโลหิตสูงและเสนอเริ่มยาจากค่าที่วัดได้ครั้งนี้\",\r\n     \"feedback\": \"ค่าจากการวัดครั้งเดียวในคนที่ไม่มีอาการอาจแปรตามเทคนิคหรือสภาพแวดล้อม การยืนยันด้วยการวัดซ้ำและการวัดนอกคลินิกช่วยลดการวินิจฉัยคลาดเคลื่อน\"\r\n    },\r\n    {\r\n     \"text\": \"ส่งห้องฉุกเฉินทันทีจากตัวเลขครั้งเดียว แม้ประเมินแล้วไม่มีสัญญาณอันตราย\",\r\n     \"feedback\": \"ในสถานการณ์นี้ตัวเลขและอาการที่ระบุอยู่ในกลุ่มที่ควรวัดซ้ำและยืนยันนอกคลินิก หากมีอาการอันตรายเกิดขึ้นหรือความดันสูงมากต้องประเมินความเร่งด่วนใหม่\"\r\n    },\r\n    {\r\n     \"text\": \"แนะนำให้วัดที่บ้านเฉพาะวันที่ปวดศีรษะ แล้วนำค่าที่สูงที่สุดมาให้คลินิก\",\r\n     \"feedback\": \"ความดันสูงมักไม่มีอาการ การเลือกเฉพาะวันที่ปวดหรือเฉพาะค่าสูงสุดอาจทำให้ผลคลาดเคลื่อน ควรวัดตามตารางและใช้ผลรวมตามเกณฑ์\"\r\n    },\r\n    {\r\n     \"text\": \"วัดซ้ำอย่างถูกวิธี ถ้ายังสูงในช่วงนี้ให้ยืนยันด้วยเครื่องวัดแบบพกติดตัว หรือวัดที่บ้านตามเกณฑ์\",\r\n     \"feedback\": \"ทวนท่านั่ง ขนาดผ้าพันแขน และวัดซ้ำในครั้งเดียวกัน หากค่ายังอยู่ในช่วงนี้ให้เสนอการวัดแบบพกติดตัวระหว่างวัน (ABPM) เมื่อวิธีนั้นไม่เหมาะหรือผู้ป่วยทนไม่ได้จึงใช้การวัดที่บ้าน (HBPM) ตามตาราง\"\r\n    }\r\n   ],\r\n   \"correct\": 3,\r\n   \"refs\": [\r\n    {\r\n     \"label\": \"NICE NG136 · การยืนยันผลความดันสูงที่วัดในคลินิก\",\r\n     \"title\": \"NICE NG136 · การยืนยันผลความดันสูงที่วัดในคลินิก\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/ng136/chapter/recommendations\",\r\n     \"locator\": \"ข้อ 1.2.2–1.2.4 การวัดซ้ำ การตรวจความดันตลอดวัน และการวัดที่บ้าน\"\r\n    }\r\n   ],\r\n   \"variants\": [\r\n    {\r\n     \"variantId\": \"home-bp-protocol\",\r\n     \"title\": \"สอนวัดความดันที่บ้านเพื่อยืนยันผล\",\r\n     \"prompt\": \"ผู้ใหญ่มีความดันในคลินิกสูงเมื่อวัดซ้ำและไม่มีอาการฉุกเฉิน ผู้ป่วยใส่เครื่องวัดความดันตลอดวันไม่ได้ แพทย์จึงให้ใช้เครื่องวัดที่บ้าน เภสัชกรควรอธิบายการเก็บค่าตาม NICE อย่างไร?\",\r\n     \"options\": [\r\n      {\r\n       \"text\": \"วัดเฉพาะเวลาปวดศีรษะให้ครบเจ็ดครั้ง\",\r\n       \"feedback\": \"การเลือกวัดเมื่อมีอาการอาจทำให้ข้อมูลไม่สะท้อนระดับความดันปกติ\"\r\n      },\r\n      {\r\n       \"text\": \"วัดทุกชั่วโมงในวันแรกแล้วส่งค่าเฉลี่ยวันนั้น\",\r\n       \"feedback\": \"การวัดหลายครั้งในวันเดียวไม่ได้แสดงความแปรปรวนระหว่างวัน\"\r\n      },\r\n      {\r\n       \"text\": \"นั่งวัดเช้าและเย็น ครั้งละสองค่าห่างกันอย่างน้อยหนึ่งนาที อย่างน้อยสี่วัน โดยควรครบเจ็ดวัน ตัดวันแรกแล้วเฉลี่ยวันที่เหลือ\",\r\n       \"feedback\": \"การวัดซ้ำตามช่วงเวลาที่กำหนดและเฉลี่ยหลังตัดวันแรกช่วยยืนยันผลได้ตามวิธี HBPM ของแนวทางนี้\"\r\n      },\r\n      {\r\n       \"text\": \"วัดวันละครั้งเจ็ดวันแล้วรายงานเฉพาะค่าสูงสุด\",\r\n       \"feedback\": \"ค่าสูงสุดเพียงค่าเดียวไม่ใช่ค่าเฉลี่ยที่ใช้ยืนยันการวินิจฉัย\"\r\n      }\r\n     ],\r\n     \"correct\": 2,\r\n     \"refs\": [\r\n      {\r\n       \"title\": \"NICE NG136 • Home blood pressure monitoring\",\r\n       \"label\": \"NICE NG136 • Home blood pressure monitoring\",\r\n       \"url\": \"https://www.nice.org.uk/guidance/ng136/chapter/recommendations\",\r\n       \"locator\": \"ข้อ 1.2.7 · วิธีบันทึกและเฉลี่ยผล HBPM\"\r\n      }\r\n     ]\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"cases-alcohol-clock\",\r\n   \"sourceId\": \"cases\",\r\n   \"caseId\": \"cases-case-aws-01\",\r\n   \"sourceCaseId\": \"CASE-AWS-01\",\r\n   \"pages\": \"2, 5–8, 14–16\",\r\n   \"title\": \"มือสั่นหลังหยุดดื่ม และเคยชักครั้งก่อน\",\r\n   \"prompt\": \"ญาติพาผู้ใหญ่ที่เพิ่งหยุดสุรามาขอคำแนะนำ ผู้ป่วยมือสั่น เหงื่อออกมาก และเริ่มสับสน ญาติยืนยันว่าเคยชักระหว่างถอนสุราครั้งก่อน ควรจัดการอย่างไรก่อน?\",\r\n   \"options\": [\r\n    {\r\n     \"text\": \"ประสานส่งโรงพยาบาลทันที พร้อมแจ้งเวลาที่ดื่มล่าสุด อาการที่เปลี่ยน และประวัติชัก\",\r\n     \"feedback\": \"อาการปัจจุบันร่วมกับการเคยชักระหว่างถอนเพิ่มความเสี่ยงต่อภาวะแทรกซ้อน ต้องอยู่ในสถานที่ที่เฝ้าระวังและรักษาได้ พร้อมประเมินสาเหตุอื่นของการสับสน ประวัติชักเดิมไม่ได้แปลว่าครั้งนี้ชักแล้ว\"\r\n    },\r\n    {\r\n     \"text\": \"วัดชีพจรซ้ำ ถ้าค่าไม่สูงให้ญาติพากลับบ้านและนัดประเมินพรุ่งนี้\",\r\n     \"feedback\": \"ชีพจรครั้งเดียวไม่ตัดความเสี่ยงจากประวัติชักและการเปลี่ยนแปลงของการรู้สึกตัว การติดตามที่บ้านไม่เพียงพอสำหรับอาการชุดนี้\"\r\n    },\r\n    {\r\n     \"text\": \"ประเมินคะแนนอาการถอนก่อน และให้คะแนนครั้งนี้เป็นเกณฑ์เดียวในการส่งต่อ\",\r\n     \"feedback\": \"คะแนนช่วยติดตามอาการได้ แต่ความสับสนอาจทำให้ตอบคำถามได้ไม่ครบ ประวัติชักและการรู้สึกตัวที่เปลี่ยนเป็นข้อมูลสำคัญที่ต้องส่งให้ทีมประเมินทันที\"\r\n    },\r\n    {\r\n     \"text\": \"ให้คำแนะนำเรื่องเลิกดื่มและนัดคลินิกบำบัดในวันถัดไปเป็นแผนหลัก\",\r\n     \"feedback\": \"การบำบัดต่อเนื่องมีประโยชน์ แต่ช่วงนี้ต้องจัดการความเสี่ยงเฉียบพลันก่อน แล้วจึงเชื่อมต่อบริการดูแลการดื่มในระยะยาว\"\r\n    }\r\n   ],\r\n   \"correct\": 0,\r\n   \"refs\": [\r\n    {\r\n     \"label\": \"NICE CG100 · ข้อบ่งชี้รับผู้ที่ถอนสุราไว้ในโรงพยาบาล\",\r\n     \"title\": \"NICE CG100 · ข้อบ่งชี้รับผู้ที่ถอนสุราไว้ในโรงพยาบาล\",\r\n     \"url\": \"https://www.nice.org.uk/guidance/cg100/resources/alcoholuse-disorders-diagnosis-and-management-of-physical-complications-35109322251973#page=6\",\r\n     \"locator\": \"ข้อ 1.1.1.1 การรับไว้ดูแลเมื่อมีหรือเสี่ยงสูงต่ออาการชักหรือเพ้อจากการถอนสุรา\"\r\n    },\r\n    {\r\n     \"label\": \"ASAM · Clinical Practice Guideline on Alcohol Withdrawal Management\",\r\n     \"title\": \"ASAM · Clinical Practice Guideline on Alcohol Withdrawal Management\",\r\n     \"url\": \"https://www.asam.org/quality-care/clinical-guidelines/alcohol-withdrawal-management-guideline\",\r\n     \"locator\": \"คำแนะนำ II.5 ปัจจัยเสี่ยง รวมถึงประวัติชักหรือเพ้อจากการถอนสุรา\"\r\n    }\r\n   ],\r\n   \"variants\": [\r\n    {\r\n     \"variantId\": \"withdrawal-positive-level\",\r\n     \"title\": \"มีแอลกอฮอล์ในเลือดขณะเริ่มมีอาการ\",\r\n     \"prompt\": \"ผู้ที่ดื่มหนักทุกวันลดปริมาณลงมากในช่วงสองวันที่ผ่านมา วันนี้มือสั่น เหงื่อออก ใจสั่น ผลตรวจยังพบแอลกอฮอล์ในเลือด ทีมถามว่าใช้ผลนี้ตัดภาวะถอนสุราออกได้หรือไม่ เภสัชกรควรตอบอย่างไร?\",\r\n     \"options\": [\r\n      {\r\n       \"text\": \"ยังตัดออกไม่ได้ ให้ประเมินอาการ ช่วงเวลาที่ลดดื่ม ความเสี่ยง และสาเหตุอื่นร่วมกัน\",\r\n       \"feedback\": \"การลดปริมาณลงมากอาจทำให้เกิดอาการถอนได้ขณะที่ยังตรวจพบแอลกอฮอล์ ผลเลือดเพียงค่าเดียวไม่ยืนยันหรือตัดโรค\"\r\n      },\r\n      {\r\n       \"text\": \"ตัดออกได้ ต้องรอให้ผลเลือดเป็นศูนย์ก่อนมีอาการ\",\r\n       \"feedback\": \"อาการอาจเกิดขึ้นในช่วงที่ระดับแอลกอฮอล์ลดลง จึงไม่ควรรอผลเป็นศูนย์\"\r\n      },\r\n      {\r\n       \"text\": \"ยืนยันได้ว่าเป็นอาการถอนสุราเพราะผลเลือดเป็นบวก\",\r\n       \"feedback\": \"ผลบวกบอกว่ามีแอลกอฮอล์อยู่ แต่ไม่ระบุสาเหตุของอาการมือสั่นหรือใจสั่น\"\r\n      },\r\n      {\r\n       \"text\": \"ใช้ระดับแอลกอฮอล์อย่างเดียวเพื่อกำหนดความรุนแรงของอาการ\",\r\n       \"feedback\": \"ต้องพิจารณาการตรวจผู้ป่วยและประวัติร่วมด้วย ระดับเลือดอย่างเดียวไม่จัดระดับความรุนแรงของการถอนได้\"\r\n      }\r\n     ],\r\n     \"correct\": 0,\r\n     \"refs\": [\r\n      {\r\n       \"title\": \"ASAM • Alcohol Withdrawal Management\",\r\n       \"label\": \"ASAM • Alcohol Withdrawal Management\",\r\n       \"url\": \"https://www.asam.org/quality-care/clinical-guidelines/alcohol-withdrawal-management-guideline\",\r\n       \"locator\": \"Recommendation I.7 · การแปลผลระดับแอลกอฮอล์ในเลือด\"\r\n      }\r\n     ]\r\n    }\r\n   ]\r\n  },\r\n  {\r\n   \"id\": \"lab-two-prescribers\",\r\n   \"sourceId\": \"lab\",\r\n   \"caseId\": \"lab-07\",\r\n   \"sourceCaseId\": \"LAB-07\",\r\n   \"pages\": \"26–28\",\r\n   \"title\": \"คลินิกความดันเพิ่ม enalapril ให้คนที่ใช้ lithium\",\r\n   \"prompt\": \"ผู้ป่วยไบโพลาร์ใช้ lithium ขนาดคงที่และไม่มีอาการผิดปกติ วันนี้นำใบสั่ง enalapril จากอีกคลินิกมาให้ร้านยา ยังไม่มีแผนติดตามหลังเริ่มยาใหม่ เภสัชกรควรประสานเรื่องใด?\",\r\n   \"options\": [\r\n    {\r\n     \"text\": \"ให้แยกเวลารับประทานยาสองชนิดเพื่อลดการรบกวนการดูดซึม\",\r\n     \"feedback\": \"อันตรกิริยานี้เกี่ยวข้องกับการกำจัด lithium ทางไต การเว้นช่วงกินยาไม่ได้ป้องกันระดับ lithium สูง จึงยังต้องวางแผนติดตาม\"\r\n    },\r\n    {\r\n     \"text\": \"ทบทวนค่าการทำงานของไตและระดับ lithium ล่าสุด ตกลงแผนตรวจหลังเริ่มยา และอธิบายอาการพิษ\",\r\n     \"feedback\": \"enalapril อาจทำให้ระดับ lithium สูงขึ้นแม้ขนาด lithium คงเดิม ควรประสานผู้สั่งยาเรื่องการเจาะระดับยาที่แปลผลได้และติดตามไต พร้อมให้ผู้ป่วยขอประเมินเร่งด่วนหากสั่นมากขึ้น เดินเซ หรือสับสน\"\r\n    },\r\n    {\r\n     \"text\": \"ติดตามเฉพาะความดันและโพแทสเซียม เพราะขนาด lithium ยังเท่าเดิม\",\r\n     \"feedback\": \"การติดตาม enalapril มีความสำคัญ แต่การเพิ่มยาที่มีผลต่อไตทำให้ระดับ lithium เปลี่ยนได้ จึงต้องรวมการติดตาม lithium ไว้ในแผนด้วย\"\r\n    },\r\n    {\r\n     \"text\": \"รอให้ผู้ป่วยมีอาการพิษก่อนเจาะระดับ lithium เพราะครั้งก่อนอยู่ในเป้าหมาย\",\r\n     \"feedback\": \"ผลเดิมสะท้อนช่วงก่อนเพิ่ม enalapril การรออาการชัดอาจพบพิษช้า ควรกำหนดการติดตามล่วงหน้าร่วมกับผู้ดูแล\"\r\n    }\r\n   ],\r\n   \"correct\": 1,\r\n   \"refs\": [\r\n    {\r\n     \"label\": \"DailyMed · เอกสารกำกับยา lithium carbonate\",\r\n     \"title\": \"DailyMed · เอกสารกำกับยา lithium carbonate\",\r\n     \"url\": \"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=a8f37c66-0b88-4f7c-e053-2995a90a4dea\",\r\n     \"locator\": \"ข้อ 2.3 การติดตามหลังเปลี่ยนยาที่ใช้ร่วม และข้อ 7.1 Renin–Angiotensin System Antagonists ในตารางอันตรกิริยา\"\r\n    }\r\n   ],\r\n   \"variants\": [\r\n    {\r\n     \"variantId\": \"lithium-toxicity-triage\",\r\n     \"title\": \"อาเจียนและเดินเซระหว่างใช้ lithium\",\r\n     \"prompt\": \"ผู้ใช้ lithium มีอาเจียนมาก รับประทานน้ำได้น้อย วันนี้มือสั่นหยาบและเดินเซ ญาติพามาที่ร้านยาและถามว่าควรกินยามื้อถัดไปหรือไม่ เภสัชกรควรจัดการอย่างไร?\",\r\n     \"options\": [\r\n      {\r\n       \"text\": \"ให้กินมื้อต่อไปตามเดิมเพราะเคยใช้ขนาดนี้ได้\",\r\n       \"feedback\": \"ภาวะขาดน้ำอาจเพิ่มความเสี่ยงพิษ และอาการทางระบบประสาทครั้งใหม่ต้องประเมินเร่งด่วน\"\r\n      },\r\n      {\r\n       \"text\": \"รอเจาะระดับยาตามเวลาตรวจประจำครั้งหน้า\",\r\n       \"feedback\": \"เมื่อสงสัยพิษต้องประเมินและตรวจเร่งด่วน การรอกำหนดเดิมอาจทำให้อาการรุนแรงขึ้น\"\r\n      },\r\n      {\r\n       \"text\": \"ลดขนาดยาเองครึ่งหนึ่งแล้วติดตามอาทิตย์หน้า\",\r\n       \"feedback\": \"การปรับขนาดล่วงหน้าโดยไม่ทราบระดับยา การทำงานของไต และความรุนแรงไม่เพียงพอ\"\r\n      },\r\n      {\r\n       \"text\": \"งด lithium มื้อถัดไปชั่วคราวและประสานส่งประเมินฉุกเฉิน ตรวจระดับยา เกลือแร่และการทำงานของไต\",\r\n       \"feedback\": \"อาเจียนร่วมกับมือสั่นหยาบและเดินเซทำให้สงสัยพิษจาก lithium ต้องหยุดรับยาระหว่างรอการประเมินอย่างเร่งด่วน\"\r\n      }\r\n     ],\r\n     \"correct\": 3,\r\n     \"refs\": [\r\n      {\r\n       \"title\": \"NHS SPS • Lithium monitoring\",\r\n       \"label\": \"NHS SPS • Lithium monitoring\",\r\n       \"url\": \"https://sps.nhs.uk/monitorings/lithium-monitoring/\",\r\n       \"locator\": \"Risk of toxicity · Signs and symptoms / Action required\"\r\n      }\r\n     ]\r\n    }\r\n   ]\r\n  }\r\n ]\r\n}\r\n"],"/case-library.css":["text/css; charset=utf-8",".cr-library{--cr-ink:#1b333b;--cr-sub:#455c60;--cr-brand:#176756;--cr-line:#cfddd5;display:block;min-width:0;margin:20px 0;color:var(--cr-ink);font-family:\"Noto Sans Thai\",\"Leelawadee UI\",system-ui,sans-serif;line-height:1.55;text-align:start}\r\n.cr-library *{box-sizing:border-box}\r\n.cr-library [hidden]{display:none!important}\r\n.cr-library>.cr-shell{display:block;min-width:0;border:1px solid var(--cr-line);border-radius:22px;background:#fffefb;padding:clamp(14px,3vw,32px);color:var(--cr-ink)}\r\n.cr-library :is(h2,h3,h4,p){margin:0;letter-spacing:normal}\r\n.cr-library .cr-title{display:block;margin:0 0 16px;text-align:start}\r\n.cr-title h2{font-size:clamp(1.5rem,2.6vw,2.05rem);line-height:1.3;color:var(--cr-ink)}\r\n.cr-title p,.cr-drill-head p{margin-top:4px;font-size:.94rem;color:var(--cr-sub)}\r\n.cr-library :is(a,p,h3,h4,summary,label,li){overflow-wrap:anywhere}\r\n.cr-library button,.cr-library select,.cr-library input{font:inherit;color:var(--cr-ink)}\r\n.cr-library button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 14px;border:1px solid #afc5bb;border-radius:11px;background:#fff;font-weight:700;line-height:1.4;cursor:pointer}\r\n.cr-library button:hover:not(:disabled){border-color:var(--cr-brand);background:#ecf6ef}\r\n.cr-library button:disabled{opacity:.52;cursor:default}\r\n.cr-library :is(button,input,select,a,summary):focus-visible,.cr-library [tabindex=\"-1\"]:focus-visible{outline:3px solid #a15412;outline-offset:3px}\r\n.cr-library .cr-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));max-width:550px;border:1px solid var(--cr-line);background:#edf2ec;border-radius:14px;padding:4px;gap:4px;margin:0 0 20px}\r\n.cr-library .cr-tabs button{min-width:0;gap:7px;background:transparent;border:1px solid transparent;box-shadow:none}\r\n.cr-library .cr-tabs button[aria-selected=\"true\"]{background:#fff;border-color:#bdd0c3;color:#135947;box-shadow:0 2px 4px #153a2712}\r\n.cr-qty{border-radius:20px;background:#dde9e0;padding:1px 7px;font-size:.76rem}\r\n.cr-library button[aria-selected=\"true\"] .cr-qty{background:#bcead0;color:#133f35}\r\n.cr-library button.cr-primary,.cr-library [data-cr-import]{color:white;border-color:var(--cr-brand);background:var(--cr-brand)}\r\n.cr-library button.cr-primary:hover:not(:disabled),.cr-library [data-cr-import]:hover:not(:disabled){background:#114e42;color:#fff}\r\n.cr-drill-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;margin-bottom:16px}\r\n.cr-drill-head h3{font-size:1.2rem}\r\n.cr-progress{display:grid;grid-template-columns:minmax(100px,1fr);gap:4px;min-width:175px;max-width:100%;font-size:.88rem}\r\n.cr-progress small,.cr-library .cr-meta,.cr-row-refs,.cr-refs small,.cr-card-state{font-size:.84rem;color:var(--cr-sub)}\r\n.cr-progress progress{appearance:none;width:100%;height:7px;background:#d8e8da;border:0;border-radius:10px;color:#207159;overflow:hidden}\r\n.cr-progress progress::-webkit-progress-bar{background:#d8e8da;border-radius:10px}.cr-progress progress::-webkit-progress-value{background:#207159;border-radius:10px}.cr-progress progress::-moz-progress-bar{background:#207159}\r\n.cr-deck{display:grid;gap:8px}\r\n.cr-deck>details{min-width:0;border:1px solid var(--cr-line);border-radius:13px;background:white}\r\n.cr-deck>details[open]{border-color:#82ae97;box-shadow:0 3px 9px #173c2810}\r\n.cr-deck>details>summary{display:flex;align-items:center;gap:12px;padding:10px 13px;min-height:58px;list-style:none;font-weight:720;line-height:1.5;cursor:pointer}\r\n.cr-deck>details>summary::-webkit-details-marker{display:none}\r\n.cr-marker{display:grid;place-items:center;align-self:center;flex:0 0 31px;height:31px;border-radius:11px;background:#e7e3f7;color:#3e3a69;font-size:.92rem;font-weight:750}\r\n.cr-done .cr-marker{color:#14553f;background:#bcead0}\r\n.cr-card-state{display:block;font-size:.74rem;font-weight:650;color:#266650}\r\n.cr-chevron{flex:0 0 8px;width:8px;height:8px;margin-inline-start:auto;margin-inline-end:5px;border-inline-end:2px solid #466057;border-bottom:2px solid #466057;transform:rotate(45deg)}\r\n.cr-deck>details[open]>summary .cr-chevron{transform:rotate(225deg)}\r\n.cr-demo form{border-top:1px solid #e2ebe4;padding:15px}\r\n.cr-library fieldset{min-width:0;margin:0;padding:0;border:0}\r\n.cr-library legend{max-width:100%;padding:0 0 9px;font-weight:650}\r\n.cr-demo-choice{display:flex;align-items:flex-start;gap:10px;min-height:46px;margin:5px 0;border:1px solid #ccd9d0;border-radius:10px;background:#fbfcf9;padding:10px 12px;cursor:pointer}\r\n.cr-demo-choice:hover,.cr-demo-choice:has(input:checked){border-color:#749e8b;background:#eef5ee}\r\n.cr-demo-choice input[type=radio]{position:static;opacity:1;flex:0 0 17px;appearance:auto;width:17px;height:17px;min-height:0;margin:4px 0 0;accent-color:var(--cr-brand)}\r\n.cr-library .cr-actions{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:12px 0}\r\n.cr-library .cr-hint,.cr-evidence,.cr-demo [data-cr-demo-feedback]{margin:10px 0;padding:12px 14px;border-radius:10px;background:#edf6ee;color:#284d3d}\r\n.cr-demo [data-cr-demo-feedback].cr-revisit{background:#fff2d9;color:#61480f}\r\n.cr-demo [data-cr-demo-feedback] p,.cr-evidence p{margin:5px 0}\r\n.cr-demo [data-cr-demo-feedback] summary,.cr-row-refs summary,.cr-coverage summary{min-height:44px;align-content:center;cursor:pointer;color:#245c50;font-weight:650}\r\n.cr-library .cr-search{display:flex;align-items:flex-end;gap:8px}\r\n.cr-search label{flex:1;min-width:0}\r\n.cr-search label,.cr-controls label{display:grid;gap:4px;font-size:.88rem;font-weight:700;color:#314e4b}\r\n.cr-library .cr-controls{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:10px 0}\r\n.cr-controls>label{min-width:0}\r\n.cr-library :is(input[type=search],select){min-width:0;width:100%;max-width:100%;min-height:44px;border:1px solid #a6bcb2;border-radius:10px;background:white;padding:7px 10px;font-size:.96rem;font-weight:500}\r\n.cr-search input[type=search]::-webkit-search-cancel-button{display:none}\r\n.cr-controls select{text-overflow:ellipsis}\r\n.cr-library .cr-results-bar{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;min-height:54px}\r\n.cr-count{color:var(--cr-sub);font-size:.9rem;font-weight:650}\r\n.cr-library [data-cr-list]{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));align-items:start;gap:10px}\r\n.cr-library .cr-row{display:block;min-width:0;padding:15px;border:1px solid var(--cr-line);border-radius:14px;background:#fff}\r\n.cr-topic{color:#306858;font-size:.8rem;font-weight:750}\r\n.cr-library .cr-row h3{margin:3px 0;font-size:1.08rem;line-height:1.45}\r\n.cr-row-footer{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:9px 0}\r\n.cr-library .cr-state{display:inline-block;padding:2px 8px;border-radius:6px;color:#285442;background:#eaf4e9;font-size:.78rem;font-weight:640}\r\n.cr-library .cr-check{color:#674c14;background:#fff0cc}\r\n.cr-library .cr-row-refs{border-top:1px solid #e1e9e1}\r\n.cr-row-refs p{margin:3px 0}\r\n.cr-library a,.cr-evidence a{color:#155d50;text-decoration:underline;text-underline-offset:2px}\r\n.cr-library ul,.cr-library ol,.cr-evidence ul{padding-inline-start:20px;margin:7px 0}\r\n.cr-library li{margin:4px 0}\r\n.cr-detail{width:100%;min-width:0;margin-top:10px;border-top:1px solid var(--cr-line);padding-top:12px;overflow-wrap:anywhere}\r\n.cr-detail h4,.cr-evidence h4{margin:8px 0 4px}\r\n.cr-feedback:empty{display:none}\r\n.cr-library .cr-pages{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;margin:17px 0}\r\n.cr-pages label{display:flex;align-items:center;gap:6px;font-size:.9rem}\r\n.cr-library .cr-pages select{width:auto}\r\n.cr-sources{margin-top:15px;border-top:1px solid var(--cr-line)}\r\n.cr-library .cr-coverage{margin:6px 0;border-bottom:1px solid #e1e9e1}\r\n.cr-coverage>summary,.cr-coverage>section,.cr-coverage>details{padding:3px 5px}\r\n.cr-coverage h4{margin:10px 0 3px}\r\n.cr-coverage :is(p,li){font-size:.87rem}\r\n@media(max-width:560px){.cr-library{margin:12px 0}.cr-library>.cr-shell{border-radius:15px}.cr-library .cr-controls{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.cr-controls label:first-child{grid-column:1/-1}.cr-drill-head{gap:10px}.cr-progress{width:100%;grid-template-columns:1fr auto;align-items:center}.cr-progress progress{grid-column:1/-1;grid-row:2}.cr-progress small{font-size:.75rem}.cr-library .cr-tabs{margin-bottom:15px}.cr-library .cr-row{padding:12px}.cr-demo form{padding:12px}.cr-library .cr-pages{justify-content:space-between;gap:4px}.cr-library .cr-pages button{padding:7px 9px}.cr-deck>details>summary{padding:9px;gap:9px}}\r\n@media(max-width:340px){.cr-library>.cr-shell{padding:10px}.cr-library .cr-tabs button{padding:7px 4px}.cr-library .cr-pages label{gap:1px}.cr-library .cr-pages select{padding-inline:4px}}\r\n"],"/case-library.js":["text/javascript; charset=utf-8","(function(){\r\n'use strict';\r\nconst scriptFile=document.currentScript?.src||document.baseURI;\r\nconst catalogueUrl=new URL('./case-catalogue.json',scriptFile).href;\r\nlet publicRequest;\r\nconst html=v=>String(v??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]));\r\nfunction safeUrl(raw){try{const u=new URL(raw);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}}\r\nfunction pages(v){return Array.isArray(v)?v.join(', '):String(v||'');}\r\nfunction sourceQuestionIndex(source){\r\n const index=source.questionIndex;\r\n if(!index?.chapters?.length)return '';\r\n const chapters=index.chapters.map(chapter=>{\r\n   const entries=chapter.rows.map(row=>`<li>หน้า PDF ${html(row.page)} · ${html(row.items)}</li>`).join('');\r\n   return `<details><summary>บทที่ ${html(chapter.number)} · ${html(chapter.count)} ข้อในเล่ม</summary><ul>${entries}</ul></details>`;\r\n }).join('');\r\n return `<details class=\"cr-coverage\"><summary>ดัชนีเลขข้อใน ${html(source.title)} · ${html(index.total)} ข้อ</summary><p>เลือกบทเพื่อค้นเลขข้อและหน้า PDF ของเอกสารเดิม จำนวนร่างฝึกที่เขียนใหม่แสดงในคลังด้านล่าง</p>${chapters}</details>`;\r\n}\r\nfunction refs(list=[]){return list.length?`<ul class=\"cr-refs\">${list.map(r=>`<li>${safeUrl(r.url)?`<a href=\"${html(safeUrl(r.url))}\" rel=\"noopener noreferrer\" target=\"_blank\">${html(r.title||'เปิดแหล่งอ้างอิง')}</a>`:html(r.title||'แหล่งอ้างอิง')}${r.locator?` <small>· ${html(r.locator)}</small>`:''}</li>`).join('')}</ul>`:'<p>ยังไม่มีแหล่งอ้างอิงที่ผูกกับหัวข้อนี้</p>'}\r\nfunction evidence(s){const notes=Array.isArray(s.issues)?s.issues:[];return `<div class=\"cr-evidence\"><strong>บันทึกสำหรับผู้เขียนและผู้ตรวจ</strong><p>ร่างที่เขียนขึ้นใหม่พร้อมเฉลยที่เสนอนี้ใช้เพื่อฝึกหลังผ่านการตรวจเท่านั้น ห้ามนำเข้าสนามแข่งขันทุกประเภท</p>${s.clinicalNote?`<p>${html(s.clinicalNote)}</p>`:''}${notes.length?`<ul>${notes.map(x=>`<li>${html(x)}</li>`).join('')}</ul>`:''}<h4>แหล่งข้อมูลประกอบการตรวจ</h4>${refs(s.refs)}</div>`}\r\nasync function loadPublic(){\r\n if(!publicRequest)publicRequest=fetch(catalogueUrl,{credentials:'same-origin',cache:'no-cache'}).then(async r=>{if(!r.ok)throw Error('เปิดสารบัญกรณีศึกษาไม่ได้');const d=await r.json();if(!Array.isArray(d.cases)||!Array.isArray(d.sources))throw Error('สารบัญยังไม่พร้อมใช้งาน');return d}).catch(err=>{publicRequest=null;throw err});\r\n return publicRequest;\r\n}\r\nlet instanceCount=0;\r\nlet onlineSignedIn=null;\r\nwindow.addEventListener('mcs-online-state',event=>{\r\n if(typeof event.detail?.signedIn==='boolean')onlineSignedIn=event.detail.signedIn;\r\n});\r\nconst skillNames={\r\n \"adverse_effect\": \"อาการไม่พึงประสงค์\",\r\n \"calculation\": \"คำนวณ\",\r\n \"clinical_reasoning\": \"ให้เหตุผลทางคลินิก\",\r\n \"contraindication\": \"ประเมินข้อห้ามใช้\",\r\n \"counseling\": \"ให้คำปรึกษา\",\r\n \"disease_assessment\": \"ประเมินโรค\",\r\n \"drug_interaction\": \"ตรวจอันตรกิริยาระหว่างยา\",\r\n \"drug_selection\": \"เลือกยา\",\r\n \"history_taking\": \"ซักประวัติ\",\r\n \"medication_reconciliation\": \"ทวนสอบรายการยา\",\r\n \"medication_safety\": \"ทบทวนความปลอดภัยด้านยา\",\r\n \"monitoring\": \"ติดตามผล\",\r\n \"patient_assessment\": \"ประเมินผู้ป่วย\",\r\n \"risk_assessment\": \"ประเมินความเสี่ยง\",\r\n \"treatment_selection\": \"เลือกการรักษา\",\r\n \"triage\": \"คัดกรองและส่งต่อ\"\r\n};\r\nwindow.MCSCaseSkillName = code => skillNames[code] || code;\r\nclass CaseLibrary extends HTMLElement {\r\n\r\n connectedCallback(){\r\n  if(this.started)return;\r\n  this.started=true;\r\n  this.staff=this.getAttribute('context')==='staff';\r\n  this.mode=this.staff?'browse':'practice';\r\n  this.page=1;this.perPage=10;this.source='';this.topic='';this.filter='';this.query='';\r\n  this.instance='cr-'+(++instanceCount);\r\n  this.completed=new Set();this.hostProgress=false;\r\n  this.progressListener=e=>this.setHostProgress(e.detail);\r\n  this.renderShell();this.bind();this.load();\r\n  if(!this.staff){\r\n   window.addEventListener('mcs:reading-progress',this.progressListener);\r\n   this.syncErrorListener=e=>{\r\n    if(!this.demos?.some(d=>d.id===e.detail?.exerciseId))return;\r\n    const message=this.querySelector('[data-cr-sync]');\r\n    if(message){message.hidden=false;message.textContent='แสดงผลการฝึกในหน้านี้แล้ว แต่ยังบันทึกเข้าบัญชีไม่ได้';}\r\n   };\r\n   window.addEventListener('mcs:reading-sync-error',this.syncErrorListener);\r\n  }\r\n }\r\n disconnectedCallback(){\r\n  window.removeEventListener('mcs:reading-progress',this.progressListener);\r\n  if(this.syncErrorListener)window.removeEventListener('mcs:reading-sync-error',this.syncErrorListener);\r\n  this.started=false;\r\n }\r\n renderShell(){\r\n  this.classList.add('cr-library');\r\n  const localStaff=this.staff&&document.getElementById('device-banner');\r\n  const tab=(mode,label)=>`<button type=\"button\" id=\"${this.instance}-${mode}-tab\" role=\"tab\" aria-controls=\"${this.instance}-${mode}\" data-cr-mode=\"${mode}\">${label} <span class=\"cr-qty\" data-cr-total=\"${mode}\"></span></button>`;\r\n  this.innerHTML=`<section class=\"cr-shell\" aria-label=\"คลังกรณีศึกษา\">\r\n    <header class=\"cr-title\"><h2>${this.staff?'คลังร่างสำหรับผู้สอน':'คลังกรณีศึกษา'}</h2><p>${this.staff?'เลือกต้นแบบข้อสอบที่เขียนใหม่ ตรวจหลักฐาน แล้วนำไปสร้างและแก้ไขข้อสอบของคุณ':'เลือกเคสผู้ป่วยสมมติ ตัดสินใจในบทบาทเภสัชกร แล้วตรวจเหตุผลกับแหล่งอ้างอิงหลังส่งคำตอบ'}</p></header>\r\n    ${localStaff?'<p class=\"cr-hint\">พื้นที่ทดลองบนอุปกรณ์นี้ ร่างที่นำเข้าจะบันทึกไว้ในเบราว์เซอร์นี้</p>':''}\r\n    <p class=\"cr-load\" data-cr-loading role=\"status\">กำลังเปิดคลัง…</p>\r\n    ${this.staff?'':`<div class=\"cr-tabs\" aria-label=\"เลือกส่วนของคลัง\" role=\"tablist\" hidden>${tab('practice','ฝึกตัดสินใจ')}${tab('browse','ค้นหัวข้อ')}</div>`}\r\n    <section id=\"${this.instance}-practice\" class=\"cr-demo\" data-cr-panel=\"practice\" ${this.staff?'':`role=\"tabpanel\" aria-labelledby=\"${this.instance}-practice-tab\"`} hidden></section>\r\n    <section id=\"${this.instance}-browse\" class=\"cr-browse\" data-cr-panel=\"browse\" ${this.staff?'':`role=\"tabpanel\" aria-labelledby=\"${this.instance}-browse-tab\"`} hidden>\r\n      <div class=\"cr-search\"><label>ค้นในคลัง<input type=\"search\" data-cr-search placeholder=\"เช่น ยากันชัก หัวใจ หรือชื่อเอกสาร\"></label><button type=\"button\" data-cr-clear-search hidden>ล้างคำค้น</button></div>\r\n      <div class=\"cr-controls\"><label>เอกสาร<select data-cr-source></select></label><label>หัวข้อ<select data-cr-topic></select></label><label>การตรวจหลักฐาน<select data-cr-status><option value=\"\">ทุกสถานะ</option><option value=\"supported\">เทียบหลักฐานแล้ว</option><option value=\"needs-review\">ต้องทบทวนเพิ่ม</option></select></label></div>\r\n      <div class=\"cr-results-bar\"><p class=\"cr-count\" role=\"status\" tabindex=\"-1\"></p><button type=\"button\" data-cr-clear-all hidden>ล้างตัวกรอง</button></div>\r\n      <div data-cr-list></div>\r\n      <nav class=\"cr-pages\" aria-label=\"หน้าผลการค้นหา\" hidden><button type=\"button\" data-cr-prev>ก่อนหน้า</button><label>หน้า <select data-cr-page aria-label=\"เลือกหน้าผลการค้นหา\"></select></label><button type=\"button\" data-cr-more>ถัดไป</button></nav>\r\n      <div class=\"cr-sources\" data-cr-coverage></div>\r\n    </section></section>`;\r\n }\r\n bind(){\r\n  this.querySelector('[data-cr-search]').addEventListener('input',e=>{this.query=e.target.value;this.changed()});\r\n  for(const [selector,field] of [['source','source'],['topic','topic'],['status','filter']]){\r\n   this.querySelector('[data-cr-'+selector+']').addEventListener('change',e=>{this[field]=e.target.value;this.changed()});\r\n  }\r\n  this.querySelector('[data-cr-page]').addEventListener('change',e=>this.go(Number(e.target.value)));\r\n  this.querySelector('[role=tablist]')?.addEventListener('keydown',e=>{\r\n   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;\r\n   e.preventDefault();\r\n   const mode=e.key==='Home'?'practice':e.key==='End'?'browse':this.mode==='practice'?'browse':'practice';\r\n   this.switchMode(mode);this.querySelector('[data-cr-mode=\"'+mode+'\"]').focus();\r\n  });\r\n  this.onclick=e=>{\r\n   const b=e.target.closest('button');if(!b||!this.contains(b))return;\r\n   if(b.dataset.crMode)return this.switchMode(b.dataset.crMode);\r\n   if(b.dataset.crPracticeCase){\r\n    const index=this.demos?.findIndex(d=>d.caseId===b.dataset.crPracticeCase);\r\n    if(index>=0){\r\n     this.switchMode('practice');\r\n     const card=this.querySelector('[data-cr-demo-card=\"'+index+'\"]');\r\n     card.open=true;card.querySelector('summary').focus();\r\n    }\r\n    return;\r\n   }\r\n   if(b.hasAttribute('data-cr-reload'))return this.load();\r\n   if(b.hasAttribute('data-cr-clear-search')||b.hasAttribute('data-cr-clear-all')){\r\n    this.query='';const input=this.querySelector('[data-cr-search]');input.value='';\r\n    if(b.hasAttribute('data-cr-clear-all')){\r\n     this.source='';this.topic='';this.filter='';\r\n     this.querySelectorAll('.cr-controls select').forEach(s=>{s.value=''});\r\n    }\r\n    this.changed();input.focus();return;\r\n   }\r\n   if(b.hasAttribute('data-cr-more'))return this.go(this.page+1);\r\n   if(b.hasAttribute('data-cr-prev'))return this.go(this.page-1);\r\n   if(b.hasAttribute('data-cr-detail'))return this.open(b);\r\n   if(b.hasAttribute('data-cr-import'))return this.importDraft(b);\r\n   if(b.hasAttribute('data-cr-next-demo'))return this.nextDemo(Number(b.closest('[data-cr-demo-card]').dataset.crDemoCard));\r\n   if(b.hasAttribute('data-cr-variant')){\r\n    const card=b.closest('[data-cr-demo-card]'),index=Number(card.dataset.crDemoCard);\r\n    const formCount=1+this.demos[index].variants.length;\r\n    card.dataset.form=String((Number(card.dataset.form||0)+1)%formCount);\r\n    this.drawDemonstration(card,index);card.querySelector('legend')?.scrollIntoView({block:'nearest'});\r\n    card.querySelector('input')?.focus();return;\r\n   }\r\n   if(b.hasAttribute('data-cr-demo-reset')){\r\n    const card=b.closest('[data-cr-demo-card]');this.drawDemonstration(card,Number(card.dataset.crDemoCard));\r\n    card.querySelector('input')?.focus();\r\n   }\r\n  };\r\n  this.onsubmit=e=>{\r\n   const form=e.target.closest('[data-cr-demo-form]');if(!form)return;\r\n   e.preventDefault();this.submitDrill(form);\r\n  };\r\n }\r\n switchMode(mode){\r\n  if(this.staff)mode='browse';\r\n  this.mode=mode;\r\n  this.querySelectorAll('[data-cr-panel]').forEach(p=>{p.hidden=p.dataset.crPanel!==mode});\r\n  this.querySelectorAll('[data-cr-mode]').forEach(b=>{\r\n   const on=b.dataset.crMode===mode;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;\r\n  });\r\n }\r\n async load(){\r\n  const loading=this.querySelector('[data-cr-loading]');loading.hidden=false;loading.textContent='กำลังเปิดคลัง…';\r\n  try{\r\n   const data=await loadPublic();if(!this.isConnected)return;\r\n   this.sourceRows=data.sources;this.sources=new Map(data.sources.map(s=>[String(s.id),String(s.title||s.name||s.id)]));\r\n   this.rows=data.cases.map(c=>({...c,id:String(c.id),sourceId:String(c.sourceId||'')}));\r\n   if(this.staff){\r\n    const {cases}=await window.MCS.api('/api/staff/source-cases');\r\n    const available=new Map(cases.map(c=>[c.id,c]));\r\n    this.rows=this.rows.map(c=>({...c,...available.get(c.id),refs:c.refs||[],available:available.has(c.id)}));\r\n   }\r\n   this.querySelector('[data-cr-source]').innerHTML='<option value=\"\">ทุกเอกสาร</option>'+[...this.sources].map(([id,name])=>`<option value=\"${html(id)}\">${html(name)}</option>`).join('');\r\n   const topics=[...new Set(this.rows.map(c=>c.topic).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'th'));\r\n   this.querySelector('[data-cr-topic]').innerHTML='<option value=\"\">ทุกหัวข้อ</option>'+topics.map(t=>`<option value=\"${html(t)}\">${html(t)}</option>`).join('');\r\n   if(!this.staff){\r\n    this.attachDemonstrations(data);\r\n    this.querySelector('[data-cr-total=\"practice\"]').textContent=this.demos.length;\r\n    this.querySelector('[data-cr-total=\"browse\"]').textContent=this.rows.length;\r\n    this.querySelector('.cr-tabs').hidden=false;\r\n    if(!this.demos.length)this.mode='browse';\r\n   }\r\n   this.draw();this.switchMode(this.mode);loading.hidden=true;\r\n  }catch(err){loading.innerHTML=`${html(err.message||'เปิดคลังไม่สำเร็จ')} <button type=\"button\" data-cr-reload>ลองอีกครั้ง</button>`}\r\n }\r\n changed(){this.page=1;this.draw()}\r\n go(page){\r\n  this.page=Math.max(1,Math.min(this.pageCount,page));this.draw();\r\n  this.querySelector('.cr-count').focus();\r\n }\r\n\r\n attachDemonstrations(data){\r\n  this.demos=(Array.isArray(data.demonstrations)?data.demonstrations:[]).filter(d=>typeof d?.id==='string'&&typeof d.title==='string'&&typeof d.prompt==='string'&&Array.isArray(d.options)&&d.options.length>=2&&Number.isInteger(d.correct)&&d.correct>=0&&d.correct<d.options.length&&d.options.every(o=>typeof o.text==='string'&&typeof o.feedback==='string'));\r\n  const userId=window.MCS?.state?.user?.id||'anonymous';\r\n  if(data.clinicalBankVersion!==2)throw Error('กำลังปรับปรุงชุดข้อสอบ กรุณาลองเปิดคลังอีกครั้ง');\r\n  this.storageKey='mcs.clinical.tab.v2.'+userId;\r\n  if(!this.hostProgress)this.restoreTabProgress();\r\n  const group=this.querySelector('.cr-demo');\r\n  group.innerHTML=`<div class=\"cr-drill-head\"><div><h3>ฝึกตัดสินใจทีละเคส</h3><p>ข้อสอบตัวอย่างเขียนใหม่จากทักษะในเอกสารต้นทาง ส่งคำตอบแต่ละเคสเพื่อดูเฉลยและเหตุผล รุ่นนี้ใช้ซ้อมก่อนการตรวจรับสำหรับสอบเก็บคะแนน</p></div><div class=\"cr-progress\"><strong data-cr-done></strong><progress data-cr-meter aria-label=\"จำนวนเคสที่ทำแล้ว\"></progress><small data-cr-scope></small></div></div><div class=\"cr-deck\"></div>`;\r\n  const deck=group.querySelector('.cr-deck');\r\n  const notice=document.createElement('p');notice.dataset.crSync='';notice.hidden=true;notice.className='cr-hint';notice.setAttribute('role','status');deck.before(notice);\r\n  this.demos.forEach((d,i)=>{\r\n   const card=document.createElement('details');card.dataset.crDemoCard=String(i);card.setAttribute('name',this.instance+'-drill');\r\n   this.drawDemonstration(card,i);deck.append(card);\r\n  });\r\n  if(!this.demos.length)deck.textContent='ยังไม่มีเคสพร้อมให้ฝึก';\r\n  group.addEventListener('toggle',e=>{\r\n   const card=e.target;if(!card.matches('[data-cr-demo-card]')||!card.open)return;\r\n   for(const other of deck.children)if(other!==card)other.open=false;\r\n  },true);\r\n  this.updateProgress();\r\n  window.dispatchEvent(new CustomEvent('mcs:reading-ready'));\r\n }\r\n setHostProgress(detail){\r\n  if(!detail||!Array.isArray(detail.completedIds))return;\r\n  const signedIn=typeof detail.signedIn==='boolean'?detail.signedIn:onlineSignedIn;\r\n  if(signedIn===false||(signedIn===null&&!detail.completedIds.length&&!this.hostProgress)){\r\n   this.hostProgress=false;this.waitingForAccount=false;this.restoreTabProgress();this.updateProgress();return;\r\n  }\r\n  this.hostProgress=true;this.waitingForAccount=detail.available===false;\r\n  const notice=this.querySelector('[data-cr-sync]');if(notice)notice.hidden=true;\r\n  this.completed=new Set(detail.completedIds.filter(id=>typeof id==='string'));\r\n  this.updateProgress();\r\n }\r\n restoreTabProgress(){\r\n  if(!this.storageKey||!this.demos)return;\r\n  this.completed=new Set();\r\n  try{\r\n   const stored=JSON.parse(sessionStorage.getItem(this.storageKey)||'[]');\r\n   if(Array.isArray(stored))this.completed=new Set(stored.filter(id=>this.demos.some(d=>d.id===id)));\r\n  }catch{}\r\n }\r\n updateProgress(){\r\n  if(!this.demos)return;\r\n  const done=this.demos.filter(d=>this.completed.has(d.id)).length,total=this.demos.length;\r\n  const group=this.querySelector('.cr-demo'),counter=group.querySelector('[data-cr-done]');if(!counter)return;\r\n  counter.textContent=done===total&&total?`ทำครบ ${total} ข้อแล้ว`:`ทำแล้ว ${done} จาก ${total} ข้อ`;\r\n  const meter=group.querySelector('progress');meter.max=Math.max(1,total);meter.value=done;\r\n  group.querySelector('[data-cr-scope]').textContent=this.waitingForAccount?'ยังตรวจผลจากบัญชีไม่ได้':this.hostProgress?'ประวัติเคสฝึกในบัญชี':'ประวัติเคสฝึกในแท็บนี้';\r\n  group.querySelectorAll('[data-cr-demo-card]').forEach(card=>{\r\n   const i=Number(card.dataset.crDemoCard),complete=this.completed.has(this.demos[i].id);\r\n   card.classList.toggle('cr-done',complete);\r\n   const status=card.querySelector('[data-cr-marker]');status.textContent=complete?'✓':String(i+1);\r\n   const text=card.querySelector('[data-cr-card-state]');text.textContent=complete?'ทำแล้ว':'';\r\n  });\r\n }\r\n activeForm(card,index){\r\n  const base=this.demos[index],variant=base.variants?.[Number(card.dataset.form||0)-1];\r\n  return variant?{...base,...variant,id:base.id}:base;\r\n }\r\n drawDemonstration(card,index){\r\n  const d=this.activeForm(card,index),source=this.sources.get(String(d.sourceId))||d.sourceId;\r\n  const complete=this.completed.has(d.id);card.classList.toggle('cr-done',complete);\r\n  card.innerHTML=`<summary><span class=\"cr-marker\" data-cr-marker aria-hidden=\"true\">${complete?'✓':index+1}</span><span>${html(d.title)}<small class=\"cr-card-state\" data-cr-card-state>${complete?'ทำแล้ว':''}</small></span><span class=\"cr-chevron\" aria-hidden=\"true\"></span></summary><form data-cr-demo-form>\r\n    <fieldset><legend>${html(d.prompt)}</legend>${d.options.map((o,i)=>`<label class=\"cr-demo-choice\"><input type=\"radio\" name=\"choice\" value=\"${i}\" required><span>${html(o.text)}</span></label>`).join('')}</fieldset>\r\n    <div data-cr-demo-feedback tabindex=\"-1\" role=\"status\" hidden></div>\r\n    <div class=\"cr-actions\"><button class=\"cr-primary\" type=\"submit\">ตรวจคำตอบ</button><button type=\"button\" class=\"cr-primary\" data-cr-next-demo hidden>ข้อถัดไป</button>${d.variants?.length?'<button type=\"button\" data-cr-variant hidden>ลองโจทย์ใหม่ในหัวข้อนี้</button>':''}<button type=\"button\" data-cr-demo-reset hidden>ลองอีกครั้ง</button></div>\r\n    <p class=\"cr-meta\">${html(source)}${pages(d.pages)?' · หน้า PDF '+html(pages(d.pages)):''}</p></form>`;\r\n }\r\n submitDrill(form){\r\n  const card=form.closest('[data-cr-demo-card]'),item=this.activeForm(card,Number(card.dataset.crDemoCard));\r\n  const selected=form.querySelector('input:checked');if(!selected||selected.disabled)return;\r\n  const index=Number(selected.value),choice=item.options[index];if(!choice)return;\r\n  const out=form.querySelector('[data-cr-demo-feedback]'),correct=index===item.correct;\r\n  out.classList.toggle('cr-revisit',!correct);\r\n  const best=item.options[item.correct];\r\n  out.innerHTML=`<strong>${correct?'ตอบถูก':'คำตอบนี้ยังไม่เหมาะที่สุด'}</strong><p>${html(choice.feedback)}</p>${correct?'':`<p><strong>คำตอบที่เหมาะที่สุด</strong> ${html(best.text)}</p><p>${html(best.feedback)}</p>`}${item.refs?.length?`<details><summary>เปิดแหล่งอ้างอิง</summary>${refs(item.refs)}</details>`:''}`;\r\n  out.hidden=false;form.querySelectorAll('input').forEach(i=>i.disabled=true);\r\n  form.querySelector('[type=submit]').hidden=true;form.querySelector('[data-cr-demo-reset]').hidden=false;\r\n  const variantButton=form.querySelector('[data-cr-variant]');if(variantButton)variantButton.hidden=false;\r\n  this.completed.add(item.id);\r\n  if(!this.hostProgress){try{sessionStorage.setItem(this.storageKey,JSON.stringify([...this.completed]))}catch{}}\r\n  this.updateProgress();\r\n  form.querySelector('[data-cr-next-demo]').hidden=this.demos.every(d=>this.completed.has(d.id));\r\n  out.focus();\r\n  window.dispatchEvent(new CustomEvent('mcs:reading-complete',{detail:{exerciseId:item.id,clinicalBankVersion:2}}));\r\n }\r\n nextDemo(index){\r\n  const ordered=[...this.demos.keys()].map(i=>(index+1+i)%this.demos.length);\r\n  const next=ordered.find(i=>!this.completed.has(this.demos[i].id));if(next===undefined)return;\r\n  const card=this.querySelector('[data-cr-demo-card=\"'+next+'\"]');card.open=true;card.querySelector('summary').focus();\r\n }\r\n\r\n draw(){\r\n  const term=this.query.trim().normalize('NFKC').toLocaleLowerCase('th-TH');\r\n  const status=c=>c.verification==='needs-review'||c.status==='needs-review'?'needs-review':'supported';\r\n  const rows=this.rows.filter(c=>{\r\n   if(this.source&&c.sourceId!==this.source||this.topic&&c.topic!==this.topic||this.filter&&status(c)!==this.filter)return false;\r\n   const text=[c.id,c.title,c.topic,c.skill,skillNames[c.skill],c.sourceUnit,this.sources.get(c.sourceId)].join(' ').normalize('NFKC').toLocaleLowerCase('th-TH');\r\n   return !term||text.includes(term);\r\n  });\r\n  this.pageCount=Math.max(1,Math.ceil(rows.length/this.perPage));\r\n  this.page=Math.min(this.page,this.pageCount);\r\n  const start=(this.page-1)*this.perPage,end=Math.min(rows.length,start+this.perPage);\r\n  this.querySelector('.cr-count').textContent=rows.length?`แสดง ${start+1}–${end} จาก ${rows.length} หัวข้อ`:'ไม่พบหัวข้อที่ตรงกัน';\r\n  this.querySelector('[data-cr-clear-search]').hidden=!this.query;\r\n  this.querySelector('[data-cr-clear-all]').hidden=!(this.query||this.source||this.filter||this.topic);\r\n  this.querySelector('.cr-pages').hidden=this.pageCount===1;\r\n  const pageSelect=this.querySelector('[data-cr-page]');\r\n  pageSelect.innerHTML=Array.from({length:this.pageCount},(_,i)=>`<option value=\"${i+1}\" ${i+1===this.page?'selected':''}>${i+1} / ${this.pageCount}</option>`).join('');\r\n  this.querySelector('[data-cr-prev]').disabled=this.page===1;\r\n  this.querySelector('[data-cr-more]').disabled=this.page===this.pageCount;\r\n  if(this.coverageSource!==this.source){this.drawCoverage();this.coverageSource=this.source;}\r\n  this.querySelector('[data-cr-list]').innerHTML=rows.slice(start,end).map(c=>{\r\n   const source=this.sources.get(c.sourceId)||c.sourceUnit||'เอกสารต้นทาง',loc=pages(c.pages);\r\n   const citations=Array.isArray(c.refs)?c.refs.filter(r=>safeUrl(r?.url)):[];\r\n   const check=status(c)==='needs-review';\r\n   return `<article class=\"cr-row\" data-cr-id=\"${html(c.id)}\"><div class=\"cr-row-main\"><p class=\"cr-topic\">${html(c.topic||'กรณีศึกษา')}</p><h3>${html(c.title||'หัวข้อกรณีศึกษา')}</h3><p class=\"cr-meta\">${html(source)}${loc?` · หน้า PDF ${html(loc)}`:''}</p>\r\n    <div class=\"cr-row-footer\"><small class=\"cr-state${check?' cr-check':''}\">${check?'ต้องทบทวนหลักฐาน':'เทียบหลักฐานแล้ว · รอผู้เชี่ยวชาญ'}</small>${!this.staff&&this.demos?.some(d=>d.caseId===c.id)?`<button type=\"button\" data-cr-practice-case=\"${html(c.id)}\">ลองข้อสอบจากหัวข้อนี้</button>`:''}${this.staff&&c.available?'<button type=\"button\" data-cr-detail aria-expanded=\"false\">เปิดร่างและตรวจทาน</button>':''}</div>\r\n    <details class=\"cr-row-refs\"><summary>ทักษะและแหล่งที่มา</summary>${c.skill?`<p>ทักษะ · ${html(skillNames[c.skill]||c.skill)}</p>`:''}${c.sourceUnit&&c.sourceUnit!==source?`<p>ส่วนต้นทาง · ${html(c.sourceUnit)}</p>`:''}${refs(citations)}</details></div><div class=\"cr-detail\" data-cr-body hidden></div></article>`;\r\n  }).join('')||'<p class=\"cr-hint\">ลองค้นด้วยชื่อโรค ทักษะ หรือชื่อเอกสารสั้น ๆ หรือล้างตัวกรองเพื่อดูหัวข้อทั้งหมด</p>';\r\n }\r\n\r\n drawCoverage(){\r\n  const coverage=this.querySelector('[data-cr-coverage]');\r\n  const records=this.sourceRows.filter(s=>!this.source||s.id===this.source);\r\n  coverage.innerHTML=`<details class=\"cr-coverage\"><summary>ขอบเขตการอ่านและจำนวนหัวข้อแยกตามเอกสาร</summary>${records.map(s=>{const n=this.rows.filter(r=>r.sourceId===s.id).length;const refs=Array.isArray(s.referenceSections)?s.referenceSections:[];const unavailable=Array.isArray(s.unreadablePages)?s.unreadablePages:[];return `<section><h4>${html(s.title||s.id)} · ${n.toLocaleString('th-TH')} หัวข้อ</h4>${s.coverageNote?`<p>${html(s.coverageNote)}</p>`:''}${refs.length?`<ul>${refs.map(x=>`<li>หน้า ${html(pages(x.pages))} · ${html(x.topic||'เอกสารประกอบ')}${x.reason?' · '+html(x.reason):''}</li>`).join('')}</ul>`:''}${unavailable.length?`<p><strong>หน้าที่ยังตรวจไม่ได้</strong> · ${html(unavailable.map(x=>typeof x==='object'?[pages(x.pages||x.page),x.reason].filter(Boolean).join(' · '):x).join(', '))}</p>`:''}</section>`}).join('')}</details>`;\r\n  coverage.insertAdjacentHTML('beforeend',records.map(sourceQuestionIndex).join(''));\r\n }\r\n async open(button){\r\n  const article=button.closest('[data-cr-id]'),id=article.dataset.crId,target=article.querySelector('[data-cr-body]');\r\n  if(!target.hidden){target.hidden=true;button.setAttribute('aria-expanded','false');return}\r\n  button.disabled=true;button.setAttribute('aria-expanded','true');target.hidden=false;target.textContent='กำลังเปิดร่าง…';\r\n  try{\r\n    const {case:c}=await window.MCS.api('/api/staff/source-cases/'+encodeURIComponent(id));\r\n    const hasSelected=c.correct!==null&&Number.isInteger(c.correct)&&Boolean(c.options[c.correct]);\r\n    target.innerHTML=`<h4>โจทย์ที่เขียนขึ้นใหม่ · ฉบับร่าง</h4><p>${html(c.prompt||'ผู้เขียนต้องร่างโจทย์จากหัวข้อนี้ก่อน')}</p>${c.options.length?`<ol class=\"cr-options\">${c.options.map(o=>`<li><strong>${html(o.text||'รอระบุตัวเลือก')}</strong>${o.rationale?`<p>${html(o.rationale)}</p>`:''}</li>`).join('')}</ol>`:''}<p class=\"cr-hint\">${hasSelected?`เฉลยที่เสนอเพื่ออภิปราย · ตัวเลือก ${c.correct+1}`:'ยังไม่มีเฉลยที่สรุปได้'}${c.verification!=='supported'?' · การนำเข้าจะเว้นเฉลยไว้ให้ผู้เขียนพิจารณา':''}</p>${evidence(c)}<div class=\"cr-actions\"><button type=\"button\" data-cr-import>นำเข้าเป็นร่าง</button><a data-cr-design href=\"#${window.MCS.state.user?.role==='teacher'?'teacher':'admin'}/new-from-source/${encodeURIComponent(c.id)}\">ใช้หัวข้อนี้ออกข้อสอบใหม่</a></div><p class=\"cr-feedback\" role=\"status\"></p>`;\r\n  }catch(err){target.textContent=err.message||'เปิดร่างไม่ได้'}finally{button.disabled=false}\r\n }\r\n async importDraft(button){\r\n  const article=button.closest('[data-cr-id]'),out=article.querySelector('.cr-feedback');button.disabled=true;\r\n  try{\r\n   const r=await window.MCS.api('/api/staff/source-cases/'+encodeURIComponent(article.dataset.crId)+'/import',{});\r\n   if(!r.id)throw Error('ไม่ได้รับรหัสร่างจากระบบ');\r\n   out.textContent=r.created?'บันทึกร่างเรียบร้อย':'เปิดร่างที่เคยนำเข้าไว้';\r\n   window.MCS.toast(out.textContent);\r\n   window.MCS.navigate((window.MCS.state.user?.role==='teacher'?'teacher':'admin')+'/edit/'+encodeURIComponent(r.id));\r\n  }catch(err){out.textContent=err.message||'นำเข้าร่างไม่ได้'}finally{button.disabled=false}\r\n }\r\n}\r\ncustomElements.define('mcs-case-library',CaseLibrary);\r\nwindow.MCSCaseEvidence=evidence;\r\n})();\r\n"],"/clinical-art.svg":["image/svg+xml; charset=utf-8","<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"480\" height=\"380\" viewBox=\"0 0 480 380\" fill=\"none\">\n  <title>ภาพประกอบอุปกรณ์ฝึกเภสัชกรรม</title>\n  <defs>\n    <linearGradient id=\"board\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\" gradientUnits=\"objectBoundingBox\">\n      <stop stop-color=\"#77e2ce\"/><stop offset=\".46\" stop-color=\"#43baa8\"/><stop offset=\"1\" stop-color=\"#258e85\"/>\n    </linearGradient>\n    <linearGradient id=\"paper\" x1=\".2\" y1=\"0\" x2=\".9\" y2=\"1\" gradientUnits=\"objectBoundingBox\">\n      <stop stop-color=\"#fffef7\"/><stop offset=\"1\" stop-color=\"#dceee6\"/>\n    </linearGradient>\n    <linearGradient id=\"steel\" x1=\"0\" y1=\"0\" x2=\"0.8\" y2=\"1\" gradientUnits=\"objectBoundingBox\">\n      <stop stop-color=\"#517a82\"/><stop offset=\".28\" stop-color=\"#d1efe7\"/><stop offset=\".5\" stop-color=\"#8eafae\"/><stop offset=\".74\" stop-color=\"#e3f8ed\"/><stop offset=\"1\" stop-color=\"#618b90\"/>\n    </linearGradient>\n    <linearGradient id=\"purple\" x1=\"0\" y1=\"0\" x2=\".2\" y2=\"1\" gradientUnits=\"objectBoundingBox\">\n      <stop stop-color=\"#e2d8ff\"/><stop offset=\".42\" stop-color=\"#a895dd\"/><stop offset=\"1\" stop-color=\"#715fba\"/>\n    </linearGradient>\n    <linearGradient id=\"foil\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\".75\" gradientUnits=\"objectBoundingBox\">\n      <stop stop-color=\"#b1c8d6\"/><stop offset=\".27\" stop-color=\"#f5f4ff\"/><stop offset=\".62\" stop-color=\"#c3c2e0\"/><stop offset=\"1\" stop-color=\"#a1b7c7\"/>\n    </linearGradient>\n    <pattern id=\"dimples\" width=\"4\" height=\"4\" patternUnits=\"userSpaceOnUse\"><circle cx=\"1.1\" cy=\"1\" r=\".6\" fill=\"#5c7391\" opacity=\".48\"/></pattern>\n    <filter id=\"blur\" x=\"-35%\" y=\"-60%\" width=\"180%\" height=\"230%\"><feGaussianBlur stdDeviation=\"7\"/></filter>\n    <g id=\"tablet\">\n      <rect x=\"-1\" y=\"2\" width=\"31\" height=\"22\" rx=\"11\" fill=\"#688398\" opacity=\".52\"/>\n      <rect x=\"-1\" y=\"-1\" width=\"31\" height=\"22\" rx=\"11\" fill=\"#edf3fa\" stroke=\"#8e9bb1\" stroke-width=\"1.4\"/>\n      <rect x=\"2.3\" y=\"1.8\" width=\"25\" height=\"16.4\" rx=\"8.1\" fill=\"url(#purple)\"/>\n      <path d=\"M14.8 3.1v13.8\" stroke=\"#7465aa\" stroke-width=\"1.15\"/>\n      <path d=\"M5.7 7.5c2-3.1 5.1-3.4 7.1-3.4m4 0c3.1-.2 5 .8 6.5 2\" stroke=\"white\" stroke-opacity=\".88\" stroke-width=\"1.45\" stroke-linecap=\"round\"/>\n    </g>\n    <g id=\"check\"><rect x=\".5\" y=\".5\" width=\"12\" height=\"12\" rx=\"3\" fill=\"#def2e9\" stroke=\"#94bfb0\"/><path d=\"m3.5 6.8 2.1 2.1 4-4.7\" stroke=\"#428a76\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g>\n  </defs>\n  <!-- Broad, soft contact shadows separate the loose objects from the field. -->\n  <g fill=\"#073e43\" opacity=\".23\" filter=\"url(#blur)\">\n    <path d=\"m65 220 110-157 187 65-116 173z\"/>\n    <path d=\"m221 320 80-49 73 28-71 54z\"/>\n    <ellipse cx=\"368\" cy=\"220\" rx=\"42\" ry=\"10\" transform=\"rotate(18 368 220)\"/>\n  </g>\n  <!-- The tube lies behind the board; the diaphragm rests on its lower corner. -->\n  <path d=\"M369 113c12 22 48 25 53 58 4 26-17 34-38 30-21-5-37-2-40 14-3 18 28 20 20 40-5 14-23 17-37 8\" stroke=\"#194e58\" stroke-width=\"12\" stroke-linecap=\"round\"/>\n  <path d=\"M369 111c12 22 48 25 53 58 4 26-17 34-38 30-21-5-37-2-40 14-3 18 28 20 20 40-5 14-23 17-37 8\" stroke=\"#34767b\" stroke-width=\"8\" stroke-linecap=\"round\"/>\n  <path d=\"M369 109c12 22 48 25 53 58 4 26-17 34-38 30\" stroke=\"#69a39c\" stroke-opacity=\".76\" stroke-width=\"2\" stroke-linecap=\"round\"/>\n  <!-- Clipboard and its paper are drawn on a single oblique plane. -->\n  <g transform=\"matrix(.96 .32 -.53 .82 171 36)\">\n    <rect x=\"1\" y=\"7\" width=\"216\" height=\"248\" rx=\"12\" fill=\"#135f60\" stroke=\"#276f70\" stroke-width=\"2\"/>\n    <rect x=\"0\" y=\"0\" width=\"216\" height=\"248\" rx=\"12\" fill=\"url(#board)\" stroke=\"#317f78\" stroke-width=\"2\"/>\n    <rect x=\"3.8\" y=\"3.5\" width=\"207\" height=\"237\" rx=\"9\" stroke=\"#abf2dc\" stroke-opacity=\".61\" stroke-width=\"1.5\"/>\n    <path d=\"M18 22h178v209H18z\" fill=\"#20786c\" opacity=\".36\"/>\n    <rect x=\"14\" y=\"20\" width=\"183\" height=\"208\" rx=\"3\" fill=\"#abc9b6\" stroke=\"#70a796\"/>\n    <rect x=\"14\" y=\"17\" width=\"182\" height=\"208\" rx=\"3\" fill=\"#d4e6d7\" stroke=\"#92b9a8\"/>\n    <path d=\"M18 13h169l10 12v189c0 3-1 5-5 5H18a4 4 0 0 1-4-4V17a4 4 0 0 1 4-4Z\" fill=\"url(#paper)\" stroke=\"#9fc4b3\"/>\n    <path d=\"M187 13v11c0 2 2 3 4 3h6\" fill=\"#caddcf\"/>\n    <path d=\"M17 216h173\" stroke=\"#fff\" stroke-opacity=\".8\" stroke-width=\"1.5\"/>\n    <g>\n      <path d=\"M72 8h18c1-11 8-17 18-17s17 6 18 17h18a5 5 0 0 1 5 5v10H67V13a5 5 0 0 1 5-5Z\" fill=\"#598c83\" opacity=\".48\" transform=\"translate(0 4)\"/>\n      <path d=\"M72 6h18c1-11 8-17 18-17s17 6 18 17h18a5 5 0 0 1 5 5v10H67V11a5 5 0 0 1 5-5Z\" fill=\"url(#steel)\" stroke=\"#507d7a\" stroke-width=\"1.7\"/>\n      <path d=\"M71 17h74\" stroke=\"#608b84\" stroke-width=\"3\" stroke-linecap=\"round\"/>\n      <circle cx=\"108\" cy=\"1\" r=\"4.7\" fill=\"#508780\" stroke=\"#d4ede1\" stroke-width=\"1.7\"/>\n    </g>\n    <rect x=\"30\" y=\"40\" width=\"26\" height=\"26\" rx=\"7\" fill=\"#288e83\"/>\n    <path d=\"M43 46v14m-7-7h14\" stroke=\"#eefff1\" stroke-width=\"4\" stroke-linecap=\"round\"/>\n    <path d=\"M67 46h48m-48 10h29\" stroke=\"#688a83\" stroke-width=\"4.4\" stroke-linecap=\"round\"/>\n    <path d=\"M31 77h149\" stroke=\"#b5cec1\" stroke-width=\"1.4\"/>\n    <g transform=\"translate(32 91)\"><use href=\"#check\"/><path d=\"M23 4h61m-61 7h42\" stroke=\"#91aaa0\" stroke-width=\"3\" stroke-linecap=\"round\"/></g>\n    <g transform=\"translate(32 115)\"><use href=\"#check\"/><path d=\"M23 4h79m-79 7h48\" stroke=\"#91aaa0\" stroke-width=\"3\" stroke-linecap=\"round\"/></g>\n    <g transform=\"translate(32 139)\"><use href=\"#check\"/><path d=\"M23 4h54m-54 7h30\" stroke=\"#91aaa0\" stroke-width=\"3\" stroke-linecap=\"round\"/></g>\n    <path d=\"M31 169h149\" stroke=\"#bdd2c5\"/>\n    <path d=\"M33 185h34m-34 8h21\" stroke=\"#97b3a3\" stroke-width=\"2.8\" stroke-linecap=\"round\"/>\n    <path d=\"M106 197c4-3 7-7 9-13 3-6 7-11 9-6 3 9-13 26-10 20 2-4 8-12 12-12 3 0-2 8 2 8s8-6 11-3c3 3 8 0 12-1\" stroke=\"#5d9286\" stroke-width=\"2.3\" stroke-linecap=\"round\"/>\n  </g>\n  <!-- Stethoscope yoke, ear tubes, and softly beveled end caps. -->\n  <g stroke-linecap=\"round\" stroke-linejoin=\"round\">\n    <path d=\"M359 51c-10 0-15 6-15 17 1 16 7 29 19 40m30-66c7 5 9 11 6 23-4 18-13 36-30 45\" stroke=\"#527882\" stroke-width=\"6\"/>\n    <path d=\"M359 49c-10 0-15 6-15 17 1 16 7 29 19 40m30-66c7 5 9 11 6 23-4 18-13 36-30 45\" stroke=\"#d2e8df\" stroke-width=\"4.6\"/>\n    <path d=\"M348 81c2 9 8 19 15 26m28-25c-4 11-12 22-22 28\" stroke=\"#245b65\" stroke-width=\"8\"/>\n    <path d=\"M351 88c3 7 8 14 13 18m23-17c-4 8-10 15-18 20\" stroke=\"#447e80\" stroke-width=\"2\"/>\n    <path d=\"m362 106 7 9 4-8\" stroke=\"#255c65\" stroke-width=\"9\"/>\n    <path d=\"m357 50 6 1m29-10-5-2\" stroke=\"#184a56\" stroke-width=\"9\"/>\n    <path d=\"m358 47 4 1m30-9-4-2\" stroke=\"#4b7e80\" stroke-width=\"2\"/>\n  </g>\n  <path d=\"m322 260 7 1\" stroke=\"#70949a\" stroke-width=\"9\" stroke-linecap=\"round\"/>\n  <g transform=\"rotate(14 310 258)\">\n    <ellipse cx=\"309\" cy=\"263\" rx=\"23\" ry=\"16.4\" fill=\"#214f5b\"/>\n    <ellipse cx=\"309\" cy=\"259\" rx=\"23\" ry=\"17.4\" fill=\"url(#steel)\" stroke=\"#477881\" stroke-width=\"1.4\"/>\n    <ellipse cx=\"309\" cy=\"256\" rx=\"18.2\" ry=\"12.7\" fill=\"#4d8e8f\" stroke=\"#e0eee3\" stroke-width=\"1.5\"/>\n    <ellipse cx=\"309\" cy=\"255\" rx=\"13.2\" ry=\"8.6\" fill=\"#377782\" stroke=\"#376c73\" stroke-width=\"1.2\"/>\n    <path d=\"M306 250c-4 0-7 2-8 4\" stroke=\"#a6d6c9\" stroke-width=\"1.7\" stroke-linecap=\"round\"/>\n  </g>\n  <!-- Independent foil card with six individually moulded blisters. -->\n  <g transform=\"matrix(.92 .31 -.6 .78 264 233)\">\n    <rect x=\"1\" y=\"4\" width=\"99\" height=\"98\" rx=\"9\" fill=\"#7892a7\" stroke=\"#66869a\" stroke-width=\"1.8\"/>\n    <rect width=\"99\" height=\"98\" rx=\"8\" fill=\"url(#foil)\" stroke=\"#8195ae\" stroke-width=\"1.6\"/>\n    <rect x=\"3\" y=\"3\" width=\"93\" height=\"92\" rx=\"6\" fill=\"url(#dimples)\" stroke=\"#ecedf4\"/>\n    <path d=\"M49.5 5v87M5 33h89M5 64h89\" stroke=\"#8293aa\" stroke-opacity=\".55\" stroke-dasharray=\"2 3\"/>\n    <use href=\"#tablet\" x=\"10\" y=\"7\"/><use href=\"#tablet\" x=\"58\" y=\"7\"/>\n    <use href=\"#tablet\" x=\"10\" y=\"38\"/><use href=\"#tablet\" x=\"58\" y=\"38\"/>\n    <use href=\"#tablet\" x=\"10\" y=\"69\"/><use href=\"#tablet\" x=\"58\" y=\"69\"/>\n  </g>\n</svg>\n"],"/index.html":["text/html; charset=utf-8","<!doctype html>\n<html lang=\"th-TH\">\n<head>\n  <meta charset=\"utf-8\">\n  <meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\">\n  <meta name=\"theme-color\" content=\"#064f52\">\n  <meta name=\"description\" content=\"พื้นที่ฝึกทักษะการตัดสินใจทางคลินิกสำหรับนักศึกษาเภสัชศาสตร์\">\n  <title>MCS · พื้นที่ฝึกทักษะทางคลินิก</title>\n  <link rel=\"icon\" href=\"/mcs-mark.svg\" type=\"image/svg+xml\">\n  <link rel=\"stylesheet\" href=\"/theme.css\">\n  <link rel=\"stylesheet\" href=\"/case-library.css\">\n  <script defer src=\"/case-library.js\"></script>\n  <script defer src=\"/staff-ui.js\"></script>\n  <script defer src=\"/player.js\"></script>\n  <script defer src=\"/app.js\"></script>\n</head>\n<body>\n  <a class=\"skip\" href=\"#main\">ข้ามไปยังเนื้อหา</a>\n  <div id=\"shell\"></div>\n  <div id=\"announcer\" class=\"sr\" role=\"status\" aria-live=\"polite\"></div>\n  <div id=\"notices\"></div>\n  <dialog id=\"confirm-dialog\"><form method=\"dialog\"><div class=\"dialog-mark\" id=\"dialog-icon\"></div><h2 id=\"dialog-title\"></h2><p id=\"dialog-copy\"></p><div class=\"actions\"><button class=\"btn light\" value=\"cancel\">กลับ</button><button class=\"btn primary\" id=\"dialog-yes\" value=\"confirm\">ยืนยัน</button></div></form></dialog>\n  <noscript>กรุณาเปิด JavaScript เพื่อใช้งาน MCS</noscript>\n</body>\n</html>\n"],"/mcs-mark.svg":["image/svg+xml; charset=utf-8","<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><rect width=\"40\" height=\"40\" rx=\"12\" fill=\"#106b67\"/><g fill=\"#fff\"><path d=\"M17 6h6v11h11v6H23v11h-6V23H6v-6h11z\"/><circle cx=\"30\" cy=\"10\" r=\"3\" fill=\"#b7eb8b\"/></g></svg>\n"],"/player.js":["text/javascript; charset=utf-8","(function(){\r\n'use strict';\r\nlet timer=null,stream=null,recorder=null,voiceUrl=null,voiceStarted=0,hardStop=null,generation=0;\r\nfunction cleanup(){generation++;clearInterval(timer);clearTimeout(hardStop);timer=null;hardStop=null;if(recorder?.state==='recording'){recorder.onstop=null;recorder.stop()}stream?.getTracks().forEach(t=>t.stop());stream=null;recorder=null;if(voiceUrl)URL.revokeObjectURL(voiceUrl);voiceUrl=null}\r\nconst M=()=>window.MCS;\r\nconst pct=r=>Math.max(0,Math.min(100,Math.round(100*r)));\r\nfunction safeSource(s){const {esc}=M();if(!s)return '';let url;try{url=new URL(s)}catch{}return url?.protocol==='https:'?`<a class=\"text-link\" target=\"_blank\" rel=\"noreferrer\" href=\"${esc(url.href)}\">ต้นฉบับอ้างอิง</a>`:`<small class=\"subtle\">${esc(s)}</small>`}\r\nfunction report(a){const {heading,notice,btn,esc,pill,score,icon}=M(),r=a.report;if(a.sealed)return `${heading('EVENT RESULT','บันทึกผลการแข่งขันแล้ว')}${notice('ระบบจะเปิดคะแนน เฉลย และอันดับเมื่อถึงกำหนดประกาศผล')}<div class=\"actions\">${btn('competition','กลับสนามแข่งขัน','trophy')}</div>`;if(!r)return `${heading('SESSION','รอบนี้สิ้นสุดแล้ว')}${btn('training','กลับห้องฝึก','steth')}`;const demo=a.mode==='orientation',safety=({FAIL:'พบข้อผิดพลาดด้านความปลอดภัย',PASS:'ผ่านเกณฑ์ความปลอดภัย',NOT_ASSESSED:'ไม่มีการประเมินความปลอดภัยในรอบนี้'})[r.safety]||'รอตรวจ';return `<div class=\"result-wrap\">${heading('SESSION RESULTS',demo?'ผลการทดลองใช้ระบบ':'ผลการทำชุดฝึก',demo?'ผลรอบทดลองจะแยกออกจากประวัติและตารางอันดับจริง':'ทบทวนการตัดสินใจจากเหตุผลในแต่ละข้อ')}<section class=\"panel\"><div class=\"split\"><div><p class=\"tiny\">คะแนนรวม</p><strong class=\"result-score\">${score(r.scoreBp)}</strong><p>${esc(r.earned)} / ${esc(r.possible)} คะแนน</p></div><span class=\"tile-icon tone-green\">${icon('award')}</span></div><div class=\"pills\" style=\"margin-top:12px\">${pill(safety,'shield',r.safety==='FAIL'?'warn':'mint')}${!demo?pill('+'+(r.xp||0)+' EXP','bolt'):''}${r.assisted?pill('ใช้แนวทางระหว่างฝึก','book'):''}</div></section><section class=\"panel\"><h2>เฉลยและเหตุผล</h2>${r.feedback.map((x,i)=>`<div class=\"review-row\"><h3>${esc(i+1)}. ${esc(x.prompt)}</h3><p>คำตอบของคุณ · <strong>${esc(x.choice)}</strong></p><p>คำตอบที่ได้คะแนนเต็ม · ${esc(x.correct)}</p><p class=\"note-line\">${esc(x.rationale)}</p>${safeSource(x.source)}<details><summary>เปิดแฟลชการ์ด</summary><strong>${esc(x.flashcard?.front||x.prompt)}</strong><p>${esc(x.flashcard?.back||x.correct)}</p></details></div>`).join('')}</section>${!demo?`<mcs-issue-report attempt=\"${esc(a.id)}\"></mcs-issue-report>`:''}<div class=\"actions\">${btn('training','กลับห้องฝึก','steth')}${btn(demo?'register':'progress',demo?'สร้างบัญชีผู้เรียน':'ดูความก้าวหน้า',demo?'user':'chart','light')}</div></div>`}\r\nfunction revisions(a){const {esc}=M();return a.revisable?.length?`<details style=\"margin:16px 0\"><summary>ทบทวนคำตอบปรนัยที่เลือกไว้</summary>${a.revisable.map(r=>`<form class=\"revise-form review-row\" data-index=\"${r.index}\"><label class=\"field\">${esc(r.prompt)}<select name=\"choice\">${r.options.map(o=>`<option value=\"${esc(o.id)}\" ${r.selected===o.id?'selected':''}>${esc(o.text)}</option>`).join('')}</select></label><button class=\"btn light\" style=\"margin-top:8px\">บันทึกคำตอบที่แก้</button></form>`).join('')}</details>`:''}\r\nfunction attempt(a){const {heading,esc,icon,pill,notice,btn,modes,formats}=M();if(a.status!=='active')return report(a);const demo=a.mode==='orientation',comp=a.mode==='competition',q=a.question;const ix=Math.min(a.index+1,a.total);const meta=`<header class=\"split\" style=\"margin-bottom:16px\"><div class=\"pills\">${pill(modes[a.mode]||'รอบฝึก',comp?'trophy':'steth',comp?'lilac':'mint')}${q?pill(formats[q.format]||q.format,'clip'):''}</div>${a.deadline?'<span class=\"pill warn\" id=\"clock\"></span>':''}</header><div class=\"split\"><small>กิจกรรม ${esc(ix)} / ${esc(a.total)}</small><small>${a.readyToSubmit?'ครบทุกกิจกรรม':'กำลังทำ'}</small></div><div class=\"bar\" style=\"margin:7px 0 18px\"><i style=\"width:${pct(a.index/Math.max(1,a.total))}%\"></i></div>`;if(a.readyToSubmit)return `<div class=\"question-wrap\">${heading('SUBMISSION','พร้อมส่งชุดคำตอบ')}${meta}<section class=\"panel\"><h2>ทำครบทุกกิจกรรมแล้ว</h2><p>${comp?'หลังส่งแล้ว คะแนนและเฉลยจะเปิดตามกำหนดประกาศผล':'ส่งทั้งชุดเพื่อดูเฉลย เหตุผล และแฟลชการ์ด'}</p>${revisions(a)}<div class=\"actions\"><button class=\"btn primary\" id=\"submit-attempt\">${icon('check')} ส่งชุดคำตอบ</button></div><div id=\"play-error\"></div></section></div>`;if(!q)return `<div class=\"question-wrap\">${notice('ยังไม่มีข้อที่ต้องตอบ')} ${btn('training','กลับห้องฝึก')}</div>`;return `<div class=\"question-wrap\">${heading(comp?'COMPETITION':'PRACTICE SESSION',q.title)}${meta}${demo?notice('รอบทดลองใช้ระบบ · โจทย์นี้สอนวิธีใช้ MCS และไม่มีผลต่อคะแนนสะสม'):''}<section class=\"panel\"><h2 id=\"question-prompt\">${esc(q.prompt)}</h2><form id=\"answer-form\"><fieldset class=\"question-options\" style=\"border:0;padding:0\" aria-labelledby=\"question-prompt\">${q.options.map((o,i)=>`<label class=\"option\"><input type=\"radio\" required name=\"optionId\" value=\"${esc(o.id)}\" ${a.selected===o.id?'checked':''}><span class=\"opt-letter\">${String.fromCharCode(65+i)}</span><span>${esc(o.text)}</span></label>`).join('')}</fieldset><div class=\"actions\"><button class=\"btn primary\" type=\"submit\">${icon('check')} ยืนยันคำตอบ</button>${!comp?'<button class=\"btn light\" type=\"button\" id=\"read-guide\">เปิดแนวทาง</button>':''}</div></form><p class=\"tiny\" id=\"saved-state\" role=\"status\"></p><div id=\"play-error\" role=\"alert\"></div><div id=\"play-guide\"></div>${revisions(a)}</section></div>`}\r\nfunction mountAttempt(a){if(a?.status!=='active')return;const {api,confirmAction,notice,esc,toast}=M();const base='/api/attempts/'+encodeURIComponent(a.id);let busy=false, saveQueue=Promise.resolve();function paint(next){if(!document.querySelector('#main')||M().state.session?.id!==a.id)return;cleanup();M().state.session=next;document.querySelector('#main').innerHTML=attempt(next);mountAttempt(next);document.querySelector('#announcer').textContent=next.readyToSubmit?'พร้อมส่งคำตอบ':next.status==='submitted'?'เปิดผลแล้ว':`กิจกรรมที่ ${next.index+1}`}\r\nfunction error(e){const n=document.querySelector('#play-error');if(n)n.innerHTML=notice(e.message,'error');else toast(e.message)}\r\nasync function work(fn){if(busy)return;busy=true;try{await fn()}catch(e){error(e)}finally{busy=false}}\r\nconst buttons=document.querySelector('#answer-form');if(buttons)buttons.addEventListener('change',e=>{if(e.target.name!=='optionId')return;const value=e.target.value,el=document.querySelector('#saved-state');el.textContent='กำลังบันทึกตัวเลือก…';saveQueue=saveQueue.then(async()=>{const saved=await api(base+'/answer',{step:a.step,optionId:value,action:'save'});if(M().state.session?.id!==a.id||M().state.session?.step!==a.step)return;if(saved.step!==a.step)paint(saved);else el.textContent='บันทึกตัวเลือกแล้ว';}).catch(e=>{el.textContent='บันทึกตัวเลือกไม่สำเร็จ';error(e)})});if(buttons)buttons.addEventListener('submit',e=>{e.preventDefault();work(async()=>{await saveQueue;const v=new FormData(buttons).get('optionId');if(!v)return;if((a.mode==='competition'||a.question.format==='branch')&&!await confirmAction('ยืนยันการตัดสินใจ','เมื่อยืนยันแล้ว คุณจะย้อนกลับมาเปลี่ยนคำตอบข้อนี้ไม่ได้','ยืนยันคำตอบ'))return;paint(await api(base+'/answer',{step:a.step,optionId:v,action:'confirm'}))})});\r\ndocument.querySelector('#submit-attempt')?.addEventListener('click',()=>work(async()=>{if(await confirmAction('ส่งชุดคำตอบ','เมื่อส่งแล้ว ระบบจะบันทึกผลและปิดรอบนี้','ส่งชุดคำตอบ'))paint(await api(base+'/submit',{}))}));\r\ndocument.querySelector('#read-guide')?.addEventListener('click',()=>work(async()=>{await saveQueue;const r=await api(base+'/guideline',{});document.querySelector('#play-guide').innerHTML=`<aside class=\"notice\"><div><strong>แนวทางประกอบการฝึก</strong><p>${esc(r.text)}</p>${safeSource(r.source)}</div></aside>`}));\r\ndocument.querySelectorAll('.revise-form').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();work(async()=>{const r=await api(base+'/answer',{step:a.step,index:+f.dataset.index,optionId:new FormData(f).get('choice'),action:'confirm'});toast('บันทึกคำตอบแล้ว');paint(r)})}));\r\nif(a.deadline){const delta=(a.serverTime||Date.now())-Date.now();const tick=()=>{const n=document.querySelector('#clock');if(!n)return;const sec=Math.max(0,Math.ceil((a.deadline-Date.now()-delta)/1000));n.textContent=`เหลือ ${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')} นาที`;if(sec===0&&!busy){clearInterval(timer);timer=null;work(async()=>paint(await api(base)))}};timer=setInterval(tick,500);tick()}}\r\nfunction voice(){const {heading,icon,pill,notice,btn}=M();return `${heading('VOICE PRACTICE','ทดลองตอบด้วยเสียง','ฝึกบันทึกและฟังเสียงตัวเอง ก่อนใช้รูปแบบคำตอบทางเดียว',pill('โหมดจำลอง','mic','lilac'))}<section class=\"panel question-wrap\"><span class=\"tile-icon tone-purple\">${icon('mic')}</span><h2 style=\"margin-top:12px\">อธิบายวิธีเริ่มชุดฝึกให้เพื่อนฟัง</h2><p>ลองพูดสั้น ๆ ว่าจะเลือกโหมดฝึก เลือกหัวข้อ และตรวจคำตอบหลังส่งอย่างไร ใช้เวลาไม่เกิน 60 วินาที</p>${notice('ตัวอย่างนี้ให้ลองไมโครโฟนในอุปกรณ์ เสียงจะถูกล้างเมื่อออกจากหน้า ไม่มีการส่งเสียงหรือให้คะแนนทางคลินิก')}<div class=\"voice-box\"><label class=\"check\"><input type=\"checkbox\" id=\"voice-consent\"> ฉันยินยอมให้เบราว์เซอร์ใช้ไมโครโฟนสำหรับรอบนี้</label><div class=\"actions\"><button class=\"btn primary\" id=\"voice-record\" disabled>${icon('mic')} เริ่มบันทึก</button><button class=\"btn light\" id=\"voice-stop\" disabled>หยุดบันทึก</button></div><p id=\"voice-state\" class=\"tiny\" role=\"status\">รอการอนุญาต</p><div id=\"voice-playback\"></div></div><div class=\"actions\">${btn('training','กลับห้องฝึก','steth','light')}</div></section>`}\r\nfunction mountVoice(){const c=document.querySelector('#voice-consent'),b=document.querySelector('#voice-record'),s=document.querySelector('#voice-stop'),v=document.querySelector('#voice-state'),preview=document.querySelector('#voice-playback');if(!c||!b)return;const epoch=generation;if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){v.textContent='เบราว์เซอร์นี้ยังบันทึกเสียงไม่ได้ ลองใช้ Chrome, Edge หรือ Safari รุ่นปัจจุบันบน HTTPS';c.disabled=true;return}c.onchange=()=>{b.disabled=!c.checked;v.textContent=c.checked?'พร้อมบันทึก':'รอการอนุญาต'};b.onclick=async()=>{b.disabled=true;try{const mic=await navigator.mediaDevices.getUserMedia({audio:true});if(epoch!==generation){mic.getTracks().forEach(t=>t.stop());return}stream=mic;const rec=new MediaRecorder(mic),chunks=[];recorder=rec;const current=rec;rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};rec.onstop=()=>{clearTimeout(hardStop);clearInterval(timer);mic.getTracks().forEach(t=>t.stop());if(generation!==epoch)return;if(voiceUrl)URL.revokeObjectURL(voiceUrl);voiceUrl=URL.createObjectURL(new Blob(chunks,{type:current.mimeType||'audio/webm'}));const player=new Audio(voiceUrl);player.controls=true;preview.replaceChildren(player);v.textContent='บันทึกแล้ว กดเล่นเพื่อฟัง หรือบันทึกใหม่';s.disabled=true;c.disabled=false;b.disabled=!c.checked};preview.replaceChildren();rec.start();voiceStarted=Date.now();s.disabled=false;c.disabled=true;v.textContent='กำลังบันทึก 0 วินาที';timer=setInterval(()=>{v.textContent='กำลังบันทึก '+Math.floor((Date.now()-voiceStarted)/1000)+' วินาที'},500);hardStop=setTimeout(()=>{if(rec.state==='recording')rec.stop()},60000)}catch(err){stream?.getTracks().forEach(t=>t.stop());if(epoch!==generation)return;v.textContent=err.name==='NotAllowedError'?'ไม่ได้รับอนุญาตให้ใช้ไมโครโฟน เปิดสิทธิ์ในเบราว์เซอร์แล้วลองอีกครั้ง':'ไม่พบไมโครโฟนที่พร้อมใช้งาน กรุณาตรวจอุปกรณ์แล้วลองอีกครั้ง';b.disabled=!c.checked}};s.onclick=()=>{if(recorder?.state==='recording'){s.disabled=true;recorder.stop()}}}\r\nwindow.MCSPlayer={attempt,mountAttempt,voice,mountVoice,cleanup};\r\n})();\r\n"],"/staff-ui.js":["text/javascript; charset=utf-8","/* Staff actions always go through the authenticated API. Draft previews stay in the staff view. */\r\n(() => {\r\n  const roleLabels={super:'ผู้ดูแลสูงสุด',system:'ผู้ดูแลระบบ',academic:'ผู้ดูแลวิชาการ',teacher:'อาจารย์',student:'นักศึกษา'};\r\n  const labels={draft:'ฉบับร่าง',review:'รอตรวจ',returned:'ส่งกลับให้แก้ไข',published:'เผยแพร่แล้ว',retired:'ยุติการใช้',mcq:'ปรนัย',branch:'เคสแตกแขนง',voice:'ตอบด้วยเสียง'};\r\n  const style=document.createElement('style');\r\n  style.textContent=`.stf{max-width:1120px;margin:0 auto;color:var(--ink,#192e3c);padding:4px 0 40px}.stf *{box-sizing:border-box}.stf h1,.stf h2,.stf h3,.stf p{margin:0}.stf h1{font-size:clamp(1.7rem,4vw,2.5rem);letter-spacing:-.045em;line-height:1.25}.stf h2{font-size:1.2rem}.stf h3{font-size:1rem}.stf .sh{padding:24px 0 20px}.stf .sub,.stf small{color:#516771}.stf .kicker{font-size:.82rem;font-weight:750;color:#186f66;letter-spacing:.04em;margin-bottom:7px}.stf .sub{margin-top:8px}.stf .tabs{display:flex;gap:6px;flex-wrap:wrap;border-bottom:1px solid #d8e2e6;margin:0 0 18px;padding:0 0 10px}.stf .tabs a{padding:9px 12px;text-decoration:none;border-radius:8px;color:#425864;font-weight:650}.stf .tabs a[aria-current]{background:#d9f0e9;color:#115e54}.stf .panel{background:#fff;border:1px solid #dce6e7;border-radius:16px;padding:clamp(14px,3vw,24px);margin:0 0 14px}.stf .panel>h2,.stf .panel>h3{margin-bottom:12px}.stf .row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;border-top:1px solid #edf1f2;padding:13px 0}.stf .row:last-child{padding-bottom:0}.stf .row .title{font-weight:700;overflow-wrap:anywhere}.stf .actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.stf :is(button,.btn){font:inherit;font-size:.92rem;font-weight:650;text-align:center;padding:9px 14px;min-height:44px;display:inline-flex;align-items:center;justify-content:center;line-height:1.35;border:1px solid #cbdedb;border-radius:9px;cursor:pointer;text-decoration:none;background:#fff;color:#175d54}.stf .primary{background:#166b5d;color:white;border-color:#166b5d}.stf button[disabled]{opacity:.5;cursor:default}.stf form{display:grid;gap:12px}.stf .fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr));gap:14px}.stf label{display:grid;gap:5px;min-width:0;font-size:.93rem;font-weight:600}.stf input:not([type=checkbox]):not([type=radio]),.stf select,.stf textarea{min-width:0;width:100%;padding:10px 12px;min-height:44px;border:1px solid #bbcdd0;border-radius:8px;background:#fff;color:#1d3341;font:inherit}.stf textarea{resize:vertical;min-height:76px}.stf input[type=checkbox],.stf input[type=radio]{width:17px;height:17px;accent-color:#176c60}.stf .check{display:flex;gap:10px;align-items:center;line-height:1.5;min-height:36px}.stf fieldset{border:1px solid #dae6e6;border-radius:10px;padding:12px;min-width:0}.stf fieldset legend{font-weight:700;padding:0 5px}.stf .opt{display:grid;gap:7px;border-top:1px solid #e6efed;padding:9px 0}.stf .empty{padding:16px;background:#f0f6f4;border-radius:9px;color:#385b55}.stf .msg:not(:empty){border-left:4px solid #218675;background:#eaf5f0;padding:13px;margin:12px 0;white-space:pre-wrap}.stf .msg.err:not(:empty){border-color:#b74549;background:#fff0ef;color:#8a2e33}.stf .numbers{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:16px}.stf .stat{background:#f1f6f5;border-radius:11px;padding:14px 17px;flex:1 1 120px}.stf .stat b{display:block;font-size:1.65rem}.stf .badge{display:inline-block;border-radius:30px;padding:3px 9px;font-size:.8rem;background:#e8f2ee;color:#286951}.stf details{padding:8px 0}.stf summary{cursor:pointer;font-weight:700}.stf a{color:#09665d}.stf .pre{white-space:pre-wrap;overflow-wrap:anywhere}.stf .code{font-size:1.5rem;letter-spacing:.13em;font-weight:750}.stf .meta{font-size:.875rem;color:#506974}.stf .mt{margin-top:12px}.stf .locked{padding:12px;border-radius:8px;background:#fff7e3;color:#71551b}.stf :focus-visible{outline:3px solid #078777;outline-offset:2px}`;\r\n  document.head.append(style);\r\n  const thDate=t=>new Intl.DateTimeFormat('th-TH',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Bangkok'}).format(new Date(t));\r\n  const localDate=t=>new Date(t+7*3600000).toISOString().slice(0,16);\r\n  const timeVal=v=>Date.parse(v+':00+07:00');\r\n  const formatName=q=>labels[q]||q;\r\n  const uid=()=>crypto.randomUUID();\r\n  let token=0;\r\n  window.renderStaff=async(app,api,me,e,route)=>{\r\n    const sequence=++token;\r\n    if(!me||!['super','system','academic','teacher'].includes(me.role)){app.innerHTML='<section class=\"stf\"><h1>พื้นที่สำหรับผู้ดูแล</h1><p>เข้าสู่ระบบด้วยบัญชีที่ได้รับสิทธิ์ก่อน</p></section>';return;}\r\n    const canAuthor=['teacher','academic','super'].includes(me.role), canReview=me.role==='academic',people=['super','system'].includes(me.role),teacher=me.role==='teacher';\r\n    const deviceOnly=Boolean(document.getElementById('device-banner'));\r\n    const base=teacher?'#teacher':'#admin';const parts=(location.hash||String(route||'')).replace(/^#/,'').split('/');\r\n    const tab=parts[1]||'home';const target=parts[2]||'';\r\n    const nav=(name,id)=>`<a href=\"${base}/${id}\" ${tab===id?'aria-current=\"page\"':''}>${name}</a>`;\r\n    const field=(name,label,value='',type='text',req=true,extra='')=>`<label>${label}<input name=\"${name}\" type=\"${type}\" value=\"${e(String(value??''))}\" ${req?'required':''} ${extra}></label>`;\r\n    const area=(name,label,value='',req=true)=>`<label>${label}<textarea name=\"${name}\" ${req?'required':''}>${e(String(value??''))}</textarea></label>`;\r\n    const check=(name,label,current=false)=>`<label class=\"check\"><input name=\"${name}\" type=\"checkbox\" ${current?'checked':''}>${label}</label>`;\r\n    const option=(value,label,selected)=>`<option value=\"${e(String(value))}\" ${selected===value?'selected':''}>${e(String(label))}</option>`;\r\n    const sel=(name,label,opts,selected)=>`<label>${label}<select name=\"${name}\">${opts.map(([v,n])=>option(v,n,selected)).join('')}</select></label>`;\r\n    const btn=(title,act,key='',primary=false)=>`<button type=\"button\" data-action=\"${act}\" data-id=\"${e(key)}\" class=\"${primary?'primary':''}\">${title}</button>`;\r\n    const link=(title,key,primary=false)=>`<a class=\"btn ${primary?'primary':''}\" href=\"${base}/${e(key)}\">${title}</a>`;\r\n    const empty=title=>`<p class=\"empty\">${title}</p>`;\r\n    const box=(title,body)=>`<section class=\"panel\"><h2>${title}</h2>${body}</section>`;\r\n    const row=(title,meta,actions='')=>`<div class=\"row\"><div><div class=\"title\">${title}</div><div class=\"meta\">${meta}</div></div><div class=\"actions\">${actions}</div></div>`;\r\n    const submit=title=>`<div><button type=\"submit\" class=\"primary\">${title}</button></div>`;\r\n    const call=(path,body)=>api('/api/staff/'+path,body);\r\n    const root=document.createElement('section');root.className='stf';\r\n    root.innerHTML=`<header class=\"sh\"><p class=\"kicker\">MCS · ${e(roleLabels[me.role])}</p><h1>${teacher?'พื้นที่อาจารย์':'ศูนย์จัดการ MCS'}</h1><p class=\"sub\">${teacher?'จัดห้องเรียน ออกแบบข้อสอบ และดูผลการแข่งขันของห้องเรียน':'จัดการข้อมูลและการเผยแพร่ตามสิทธิ์ของบัญชีนี้'}</p></header><nav class=\"tabs\" aria-label=\"เมนูเจ้าหน้าที่\">${nav('ภาพรวม','home')}${teacher?nav('ห้องเรียน','rooms'):''}${canAuthor?nav('สตูดิโอข้อสอบ','studio')+nav('คลังร่างจากเอกสาร','source-cases'):''}${canReview?nav('ตรวจวิชาการ','review')+nav('แนวทาง','guides'):''}${teacher||people?nav('การแข่งขัน','events'):''}${people?nav('ผู้ใช้งาน','users'):''}${me.role==='super'?nav('บันทึกระบบ','audit'):''}</nav><div class=\"msg\" role=\"status\" aria-live=\"polite\"></div><div class=\"body\" aria-busy=\"true\">กำลังโหลดข้อมูล…</div>`;\r\n    app.replaceChildren(root);\r\n    const body=root.querySelector('.body'),message=root.querySelector('.msg');\r\n    const notice=(s,err=false)=>{message.textContent=s;message.className='msg'+(err?' err':'');message.scrollIntoView({block:'nearest'});};\r\n    const confirm=async title=>window.MCS?.confirmAction?await window.MCS.confirmAction(title,'','ยืนยัน'):window.confirm(title);\r\n    let data={};\r\n    const load=async()=>{data=await api('/api/staff');};\r\n    const date=t=>t?e(thDate(t)):'—';\r\n    const bankItems=()=>data.bank.filter(q=>!q.public_practice&&q.format!=='voice'&&(teacher||q.scope==='central'));\r\n    function overview(){\r\n      const stats=teacher?[[data.rooms.length,'ห้องของฉัน'],[data.mine.length,'ข้อสอบของฉัน'],[data.events.length,'การแข่งขัน']]:canReview?[[data.queue.length,'รอตรวจอิสระ'],[data.bank.length,'ข้อสอบเผยแพร่'],[data.guidelines.length,'แนวทาง']]:[[data.users.length,'บัญชีที่แสดง'],[data.events.length,'การแข่งขันทางการ'],[data.bank.length,'ข้อสอบพร้อมใช้']];\r\n      const actions=teacher?link('สร้างห้องเรียน','rooms',true)+link('เขียนข้อสอบ','studio'):canReview?link('เปิดคิวตรวจ','review',true)+link('จัดการแนวทาง','guides'):link('จัดการบทบาทผู้ใช้','users',true)+link('ดูการแข่งขัน','events');\r\n      return `<div class=\"numbers\">${stats.map(([n,t])=>`<div class=\"stat\"><b>${n}</b>${t}</div>`).join('')}</div>`+box('งานของคุณ',`<div class=\"actions\">${actions}</div>`)+box('การใช้คลังข้อสอบ',`<p>ผู้เรียนจะได้รับเฉพาะข้อสอบที่ผู้ตรวจด้านวิชาการคนละบัญชีกับผู้เขียนอนุมัติแล้ว อาจารย์เลือกได้ว่าจะใช้เฉพาะในห้องของตนหรือสมทบคลังกลาง</p>`);\r\n    }\r\n    function rooms(){\r\n      return box('ห้องเรียนของฉัน',data.rooms.length?data.rooms.map(r=>row(e(r.name),'สมาชิก '+r.member_count+' คน · '+e(r.description||''),link('สมาชิก','room/'+r.id)+btn('ออกรหัสใหม่','rotate',r.id))).join(''):empty('ยังไม่มีห้องเรียน สร้างห้องแรกเพื่อรับรหัสเชิญนักศึกษา'))+\r\n        box('สร้างห้องเรียน',`<form data-form=\"room\">${field('name','ชื่อห้องเรียน','','text',true,'maxlength=\"150\"')}${area('description','คำอธิบาย (ถ้ามี)','',false)}${submit('สร้างห้องและรับรหัสเชิญ')}</form>`);\r\n    }\r\n    const qrow=q=>row(e(q.title),e(formatName(q.format))+' · รุ่น '+q.version+' · '+e(formatName(q.state)),link('เปิดข้อสอบ','item/'+q.id));\r\n    function studio(){return box('ข้อสอบของฉัน',`<div class=\"actions\">${link('ออกข้อสอบใหม่จากหัวข้อต้นแบบ','source-cases',true)}${link('เขียนข้อสอบจากหน้าว่าง','new')}</div><div class=\"mt\">${data.mine.length?data.mine.map(qrow).join(''):empty('ยังไม่มีข้อสอบส่วนตัว')}</div>`);}\r\n    function designSummary(brief){\r\n      if(!brief)return '';\r\n      const competency=window.MCSCaseSkillName?.(brief.skill)||brief.skill;\r\n      return `<aside class=\"empty\" data-design-brief><strong>หัวข้อต้นแบบ · ${e(brief.title)}</strong><p>สมรรถนะ · ${e(competency)} · ${e(brief.topic)}</p><p>ที่มา · ${e(brief.sourceTitle)} · ${e(brief.sourceUnit)} · หน้า PDF ${e(String(brief.pages||''))}</p></aside>`;\r\n    }\r\n    function editor(q={}){\r\n      const c=q.content||{}, f=q.format||'mcq';\r\n      return box(q.id?'แก้ไขหรือสร้างรุ่นใหม่':deviceOnly?'เขียนข้อสอบบนอุปกรณ์นี้':'สร้างข้อสอบส่วนตัว',`<form data-form=\"question\">\r\n        ${c.caseSource&&window.MCSCaseEvidence?window.MCSCaseEvidence(c.caseSource):''}\r\n        ${c.designSource?designSummary(c.designSource)+'<p>เขียนสถานการณ์ผู้ป่วยสมมติขึ้นใหม่ กำหนดคำตอบกับเหตุผลให้สอดคล้องกับสมรรถนะ แล้วตรวจว่าหลักฐานอ้างอิงใช้ได้กับเคสนี้</p>':''}\r\n        ${field('title','ชื่อข้อสอบ',q.title,'text',true,'maxlength=\"200\"')}\r\n        <div class=\"fields\">${sel('format','รูปแบบ',[['mcq','ปรนัย'],['branch','เคสแตกแขนง'],['voice','ตอบด้วยเสียง']],f)}${field('skill','ทักษะหลัก',q.skill)}${field('disease','กลุ่มโรค (ถ้ามี)',q.disease,'text',false)}</div>\r\n        <div class=\"fields\">${sel('difficulty','ระดับความยาก',[['1','พื้นฐาน'],['2','ประยุกต์'],['3','คลินิก']],String(c.difficulty||1))}${field('objective','จุดประสงค์การเรียนรู้ (ถ้ามี)',c.objective,'text',false)}</div>\r\n        <div class=\"actions\">${btn('สร้างโครงร่างจากจุดประสงค์ · Mock','template')}</div>\r\n        <div data-editor></div>\r\n        <div class=\"fields\">${field('sourceUrl','ลิงก์อ้างอิง HTTPS',q.source_url,'url',false)}${field('section','หน้า / หัวข้อที่อ้างอิง',q.section,'text',false)}</div>\r\n        ${check('safetyAssessed','ข้อสอบนี้ประเมินความปลอดภัย',!!c.safetyAssessed)}\r\n        ${check('rights','ยืนยันสิทธิ์ใช้เนื้อหาและได้ตัดข้อมูลระบุตัวผู้ป่วยแล้ว',!!q.rights)}\r\n        ${check('synthetic','เก็บเป็นตัวอย่างสาธิตเท่านั้น (เผยแพร่ให้ผู้เรียนไม่ได้)',!!q.synthetic)}\r\n        ${btn('ทดลองทำร่างปรนัยก่อนบันทึก','author-preview')}<div data-author-preview></div>${submit(deviceOnly?'บันทึกร่างบนอุปกรณ์นี้':'บันทึกฉบับร่างส่วนตัว')}</form>`);\r\n    }\r\n    const defaultBranch=()=>({start:'first',nodes:{first:{prompt:'',maxPoints:10,timeSeconds:90,timeoutNext:'end',options:[{id:'a',text:'',rationale:'',points:10,next:'end'},{id:'b',text:'',rationale:'',points:0,next:'end'}]},end:{terminal:true}}});\r\n    function authorFields(f,c={}){\r\n      if(f==='branch')return `<p class=\"empty\">กำหนดจุดเริ่มและทางเลือกของแต่ละขั้นด้วยตารางโหนด เมื่อส่งตรวจ ระบบตรวจปลายทาง วงวน และคะแนนเต็มของแต่ละเส้นทาง</p><label>โหนดเริ่มต้น<input name=\"start\" required value=\"${e(c.start||'first')}\"></label><div class=\"node-list\">${Object.entries(c.nodes||defaultBranch().nodes).map(([key,n])=>branchNode(key,n)).join('')}</div><div class=\"actions\">${btn('เพิ่มจุดตัดสินใจ','add-node')}${btn('เพิ่มปลายทาง','add-terminal')}</div>`;\r\n      if(f==='voice')return `${area('prompt','คำสั่งสำหรับผู้ตอบ',c.prompt)}<div class=\"fields\">${field('timeSeconds','เวลาบันทึก (วินาที)',c.timeSeconds||60,'number',true,'min=\"10\" max=\"90\"')}${field('maxPoints','คะแนนเต็ม',c.maxPoints||10,'number',true,'min=\"1\"')}</div>\r\n        <div class=\"rubric-list\">${(c.rubric||[{concept:'',points:10}]).map(r=>rubricRow(r)).join('')}</div>${btn('เพิ่มเกณฑ์ประเมิน','add-rubric')}<p class=\"meta\">ต้นแบบรองรับการทดลองบันทึก การให้คะแนนเสียงจริงยังรอผู้เชี่ยวชาญตรวจสอบ</p>`;\r\n      return `${area('prompt','โจทย์',c.prompt)}<div class=\"fields\">${field('maxPoints','คะแนนเต็ม',c.maxPoints||10,'number',true,'min=\"1\" max=\"1000\"')}${field('timeSeconds','เวลาต่อข้อ (วินาที)',c.timeSeconds||90,'number',true,'min=\"1\" max=\"3600\"')}</div>\r\n        <fieldset><legend>ตัวเลือกและเหตุผล</legend><div class=\"opts\">${(c.options||[{id:'a'},{id:'b'},{id:'c'},{id:'d'},{id:'e'}]).map((o,i)=>mcqOption(o,c.correct||'',i)).join('')}</div>${btn('เพิ่มตัวเลือก','add-option')}</fieldset>`;\r\n    }\r\n    function mcqOption(o,correct,i){return `<div class=\"opt\" data-choice=\"${e(o.id)}\"><label class=\"check\"><input type=\"radio\" name=\"correct\" value=\"${e(o.id)}\" ${o.id===correct?'checked':''}>เลือกข้อ ${i+1} เป็นคำตอบที่ถูก</label><div class=\"fields\">${field('choiceText','คำตอบ',o.text,'text',false)}${field('reason','เหตุผล',o.rationale,'text',false)}${field('critical','รหัส Critical Error (ถ้ามี)',(o.critical||[]).join(', '),'text',false)}</div>${btn('ลบตัวเลือก','remove-field')}</div>`;}\r\n    function rubricRow(r={}){return `<div class=\"opt fields\" data-rubric>${field('concept','แนวคิดที่ต้องอธิบาย',r.concept)}${field('points','คะแนน',r.points||1,'number',true,'min=\"1\"')}${btn('ลบเกณฑ์','remove-field')}</div>`;}\r\n    function branchNode(k,n){return `<fieldset data-node><legend>${n.terminal?'ปลายทาง':'จุดตัดสินใจ'}</legend>${field('nodeKey','รหัสโหนด',k)}${n.terminal?'<input type=\"hidden\" name=\"terminal\" value=\"yes\">':`${area('nodePrompt','สถานการณ์',n.prompt,false)}<div class=\"fields\">${field('nodeMax','คะแนนเต็ม',n.maxPoints||10,'number')}${field('nodeTime','เวลา (วินาที)',n.timeSeconds||90,'number')}${field('timeout','ไปโหนดนี้เมื่อหมดเวลา',n.timeoutNext||'end')}</div><div data-paths>${(n.options||[]).map(branchOption).join('')}</div>${btn('เพิ่มทางเลือก','add-path')}`}${btn('ลบโหนด','remove-node')}</fieldset>`;}\r\n    function branchOption(o={}){return `<div data-path class=\"opt\"><div class=\"fields\">${field('pathKey','รหัสทางเลือก',o.id||uid().slice(0,5))}${field('pathText','คำตอบ',o.text,'text',false)}${field('pathReason','เหตุผล',o.rationale,'text',false)}${field('pathPoints','คะแนน',o.points||0,'number')}${field('next','โหนดถัดไป',o.next||'end')}${field('pathCritical','รหัส Critical Error (ถ้ามี)',(o.critical||[]).join(','),'text',false)}</div>${btn('ลบทางเลือก','remove-field')}</div>`;}\r\n    const value=(el,key)=>el.querySelector('[name=\"'+key+'\"]')?.value.trim()||'';\r\n    const codes=s=>s.split(',').map(x=>x.trim()).filter(Boolean);\r\n    function pack(f){\r\n      const d=Object.fromEntries(new FormData(f)),fmt=d.format;let content;\r\n      if(fmt==='branch'){\r\n        const nodes=Object.create(null);for(const n of f.querySelectorAll('[data-node]')){\r\n          const key=value(n,'nodeKey');if(Object.hasOwn(nodes,key)||['__proto__','constructor','prototype'].includes(key))throw Error('รหัสโหนดต้องไม่ซ้ำและเป็นชื่อที่ใช้ได้');\r\n          nodes[key]=value(n,'terminal')?{terminal:true}:{prompt:value(n,'nodePrompt'),maxPoints:Number(value(n,'nodeMax')),timeSeconds:Number(value(n,'nodeTime')),timeoutNext:value(n,'timeout'),options:[...n.querySelectorAll('[data-path]')].map(p=>({id:value(p,'pathKey'),text:value(p,'pathText'),points:Number(value(p,'pathPoints')),rationale:value(p,'pathReason'),next:value(p,'next'),critical:codes(value(p,'pathCritical'))}))};\r\n        }content={start:d.start,nodes};\r\n      }else if(fmt==='voice'){content={prompt:d.prompt,maxPoints:Number(d.maxPoints),timeSeconds:Number(d.timeSeconds),rubric:[...f.querySelectorAll('[data-rubric]')].map(r=>({concept:value(r,'concept'),points:Number(value(r,'points'))}))};}\r\n      else{content={prompt:d.prompt,correct:d.correct,maxPoints:Number(d.maxPoints),timeSeconds:Number(d.timeSeconds),options:[...f.querySelectorAll('[data-choice]')].map(o=>({id:o.dataset.choice,text:value(o,'choiceText'),rationale:value(o,'reason'),critical:codes(value(o,'critical'))})).filter(o=>o.text||o.rationale)};}\r\n      content.safetyAssessed=!!d.safetyAssessed;content.difficulty=Number(d.difficulty||1);content.objective=d.objective||'';content.reference=[d.sourceUrl,d.section].filter(Boolean).join(' · ');\r\n      return {title:d.title,format:fmt,disease:d.disease,skill:d.skill,sourceUrl:d.sourceUrl,section:d.section,synthetic:!!d.synthetic,rights:!!d.rights,content};\r\n    }\r\n    let currentQ=null,preview=null;\r\n    function item(q){\r\n      const own=me.id===q.owner_id,editable=['draft','returned'].includes(q.state);\r\n      return box(e(q.title),`${designSummary(q.content?.designSource)}${q.content?.caseSource&&window.MCSCaseEvidence?window.MCSCaseEvidence(q.content.caseSource):''}<p><span class=\"badge\">${e(formatName(q.state))}</span> · ${e(formatName(q.format))} · รุ่น ${q.version}</p><p class=\"sub\">${e(q.skill)} · ${q.scope==='central'?'คลังกลาง':deviceOnly?'ร่างในฐานข้อมูลบนอุปกรณ์นี้':'เฉพาะเจ้าของและห้องที่ได้รับสิทธิ์'}</p>${q.review_note?`<p class=\"empty\">ความเห็นผู้ตรวจ · ${e(q.review_note)}</p>`:''}<p class=\"sub\">${q.source_url?`<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"${e(q.source_url)}\">เปิดแหล่งอ้างอิง</a> · ${e(q.section)}`: 'ยังไม่มีแหล่งอ้างอิง'}</p><div class=\"actions mt\">${btn('ทดลองทำแบบผู้เรียน','preview',q.id,true)}${own?link(editable?'แก้ไขร่าง':'คัดลอกเป็นรุ่นใหม่','edit/'+q.id):''}</div><div data-preview></div>`)+\r\n      (own&&editable?box('ส่งให้ผู้ตรวจอิสระ',`<form data-form=\"submitItem\">${sel('scope','ขอบเขตการใช้',[['private','ใช้ในห้องเรียนของฉัน'],['central','สมทบคลังกลาง']],'private')}${check('consent','ยินยอมสมทบคลังกลางเมื่อเลือกขอบเขตคลังกลาง')}${submit('ส่งตรวจวิชาการ')}</form>`):'')+\r\n      (canReview&&!own&&q.state==='review'?box('บันทึกผลตรวจวิชาการ',`<form data-form=\"decision\">${sel('decision','ผลการตรวจ',[['return','ส่งกลับให้แก้ไข'],['approve','อนุมัติและเผยแพร่']],'return')}${area('reason','เหตุผลและหลักฐานการตรวจ')}${check('qualified','ยืนยันคุณสมบัติผู้ตรวจในหัวข้อนี้')}${check('checked','ตรวจเนื้อหา สิทธิ์ แหล่งอ้างอิง เฉลย คะแนน และความปลอดภัยครบแล้ว')}${submit('ยืนยันผลตรวจ')}</form>`):'');\r\n    }\r\n    function showPreview(nodeId){\r\n      const c=currentQ.content; const node=currentQ.format==='branch'?c.nodes?.[nodeId||c.start]:c;\r\n      const out=root.querySelector('[data-preview]');if(!out)return;\r\n      if(!node){out.innerHTML=empty('ไม่มีโหนดนี้ในฉบับร่าง');return;}\r\n      if(node.terminal){out.innerHTML=box('จบเส้นทางตัวอย่าง',btn('ทดลองใหม่','preview'));return;}\r\n      if(currentQ.format==='voice'){out.innerHTML=box('ตัวอย่างเกณฑ์เสียง',`<p>${e(node.prompt||'')}</p>${(node.rubric||[]).map(r=>row(e(r.concept),e(String(r.points))+' คะแนน')).join('')}`);return;}\r\n      preview=node;out.innerHTML=box('ทดลองทำ · ไม่บันทึกคะแนน',`<p>${e(node.prompt||'ยังไม่มีโจทย์')}</p><div class=\"actions mt\">${(node.options||[]).map(o=>btn(e(o.text||'ยังไม่มีข้อความ'),'preview-answer',o.id)).join('')}</div><p data-reason class=\"sub\"></p>`);\r\n    }\r\n    function eventTab(){const bank=bankItems();return box('การแข่งขันที่จัด',data.events.length?data.events.map(v=>row(e(v.title),e(v.arena)+' · '+date(v.starts_at)+' – '+date(v.ends_at)+' · '+(v.status==='cancelled'?'ยกเลิกแล้ว':v.scope==='official'?'ทางการ':'ห้องเรียน'),(v.release_at<=Date.now()?link('ดูผล','result/'+v.id):'')+(v.starts_at>Date.now()&&v.status!=='cancelled'?btn('ยกเลิก','cancel',v.id):''))).join(''):empty('ยังไม่มีรายการแข่งขัน'))+\r\n      box('จัดการแข่งขัน',box('ข้อสอบสำหรับสนามแข่งขัน',`<p>เลือกข้อสอบใหม่ที่ยังไม่เปิดเฉลย ข้อจากคลังร่างสาธารณะใช้ฝึกได้หลังผ่านการตรวจเท่านั้น เพราะเฉลยตัวอย่างแจกมาพร้อมหน้าเว็บ</p>${canAuthor?link('เขียนข้อสอบใหม่สำหรับสนาม','new'):''}`)+(!bank.length?empty('ยังไม่มีข้อสอบที่ผ่านการตรวจสำหรับสร้างชุดแข่งขัน'):'')+(!teacher||data.rooms.length?`<form data-form=\"event\" class=\"mt\">${field('title','ชื่อการแข่งขัน')}${teacher?sel('classId','ห้องเรียน',data.rooms.map(r=>[r.id,r.name])):''}<div class=\"fields\">${sel('arena','สนาม',[['disease','Disease Arena'],['skill','Skill Arena'],['integrated','Integrated Arena']],'disease')}${field('seconds','เวลาต่อข้อ (วินาที)',90,'number',true,'min=\"5\" max=\"3600\"')}</div><div class=\"fields\">${field('startsAt','เริ่ม (เวลาไทย)',localDate(Date.now()+3600000),'datetime-local')}${field('endsAt','ปิดรับ (เวลาไทย)',localDate(Date.now()+86400000),'datetime-local')}</div>${field('releaseAt','ประกาศผล (เวลาไทย / เว้นไว้เพื่อประกาศเมื่อปิดรับ)','','datetime-local',false)}${teacher?'':field('season','ชื่อฤดูกาล (ถ้ามี)','','text',false)+check('designated','ใช้สนามนี้คำนวณอันดับรวมของฤดูกาล')}${check('safetyRequired','สนามนี้ต้องมีข้อที่ประเมินความปลอดภัย')}<fieldset><legend>ข้อสอบที่ผ่านการรับรอง</legend>${bank.map(q=>`<label class=\"check\"><input type=\"checkbox\" name=\"qid\" value=\"${e(q.id)}\">${e(q.title)} · รุ่น ${q.version}</label>`).join('')||'รอข้อสอบที่ผ่านการรับรอง'}</fieldset>${bank.length?submit('ยืนยันชุดและเผยแพร่การแข่งขัน'):''}</form>`:empty('สร้างห้องเรียนก่อนจัดการแข่งขัน')));}\r\n    function users(){\r\n      const allowed=me.role==='super'?['student','teacher','system','academic']:['student','teacher'];\r\n      return box('จัดการสิทธิ์ผู้ใช้งาน',`<p class=\"meta\">ตรวจสอบตัวตนและคุณสมบัติของผู้ใช้ก่อนให้สิทธิ์อาจารย์หรือผู้ตรวจทางวิชาการ</p>${data.users.map(u=>row(e(u.name),e(roleLabels[u.role]||u.role),u.id!==me.id&&allowed.includes(u.role)?btn('เปลี่ยนบทบาท','role',u.id):'')).join('')}<div data-role-form></div>`);\r\n    }\r\n    function guides(){return box('ทะเบียนแนวทาง',data.guidelines.length?data.guidelines.map(g=>row(e(g.title),e(g.organization)+' · '+e(g.version)+' · '+(g.status==='withdrawn'?'ถอนแล้ว':g.next_review<Date.now()?'ถึงกำหนดทบทวน':'ทบทวน '+date(g.next_review)),g.status==='current'?btn('ถอนแนวทาง','withdraw',g.id):'')).join(''):empty('ยังไม่มีแนวทางที่ผ่านการตรวจ'))+box('เพิ่มแนวทางที่ตรวจแล้ว',`<form data-form=\"guide\">${field('title','ชื่อแนวทาง')}<div class=\"fields\">${field('organization','หน่วยงานผู้ออก')}${field('version','ปีหรือรุ่น')}</div>${field('sourceUrl','ลิงก์ต้นฉบับทางการ','','url')}${field('section','หน้า / หัวข้อ')}${area('summary','สรุปที่ตรวจแล้วและมีสิทธิ์เผยแพร่')}${check('checked','ยืนยันว่าตรวจแหล่งข้อมูลและสิทธิ์เผยแพร่แล้ว')}${submit('บันทึกแนวทาง')}</form>`);}\r\n    async function paint(){\r\n      if(sequence!==token||!root.isConnected)return;\r\n      let html; currentQ=null;\r\n      if(tab==='rooms'&&teacher)html=rooms();\r\n      else if(tab==='room'&&teacher){const r=data.rooms.find(x=>x.id===target);if(!r)throw Error('ไม่มีสิทธิ์ดูห้องนี้');const m=(await call('members?id='+encodeURIComponent(target))).members;html=box(e(r.name),m.length?m.map(u=>row(e(u.name),'เข้าร่วม '+date(u.created),btn('นำออกจากห้อง','remove',u.id))).join(''):empty('ยังไม่มีนักศึกษาเข้าร่วม'));}\r\n      else if(tab==='studio'&&canAuthor)html=studio();\r\n      else if(tab==='source-cases'&&canAuthor)html='<mcs-case-library context=\"staff\"></mcs-case-library>';\r\n      else if(tab==='new'&&canAuthor)html=editor();\r\n      else if(tab==='new-from-source'&&canAuthor){\r\n        const {brief}=await call('source-cases/'+encodeURIComponent(target)+'/brief');\r\n        const skill=window.MCSCaseSkillName?.(brief.skill)||brief.skill;\r\n        currentQ={format:'mcq',skill,disease:brief.topic,source_url:brief.reference?.url||'',section:brief.reference?.locator||'',\r\n          content:{designSource:brief,objective:'ประเมิน'+brief.title+'โดยใช้ทักษะ '+skill}};\r\n        html=editor(currentQ);\r\n      }\r\n      else if(['item','edit'].includes(tab)){currentQ=(await call('question?id='+encodeURIComponent(target))).question; html=tab==='item'?item(currentQ):editor(currentQ);}\r\n      else if(tab==='review'&&canReview)html=box('รอตรวจโดยผู้เชี่ยวชาญอิสระ',data.queue.length?data.queue.map(qrow).join(''):empty('ยังไม่มีข้อสอบในคิวตรวจ'))+box('คลังข้อสอบที่เผยแพร่',data.bank.length?data.bank.map(q=>row(e(q.title),e(q.skill)+' · รุ่น '+q.version,link('ดูรายละเอียด','item/'+q.id)+btn('ยุติการใช้','retire',q.id))).join(''):empty('ยังไม่มีข้อสอบที่เผยแพร่'));\r\n      else if(tab==='appeals'&&canReview)html=box('คำร้องตรวจข้อสอบ',data.issues.length?data.issues.map(i=>box(e(i.title),`<p>${e(i.reason)}</p>${i.source_url?`<a href=\"${e(i.source_url)}\" target=\"_blank\" rel=\"noopener noreferrer\">เอกสารประกอบคำร้อง</a>`:''}${i.status==='open'?`<form class=\"mt\" data-form=\"resolve\" data-id=\"${e(i.id)}\">${sel('decision','ผลตรวจสอบ',[['accepted','รับข้อสังเกต'],['declined','ยืนยันเฉลยเดิม']])}${area('reason','คำอธิบายสำหรับผู้เรียน')}${submit('ปิดคำร้อง')}</form>`:`<p class=\"meta\">${e(i.resolution)}</p>`}`)).join(''):empty('ไม่มีคำร้องรอตรวจ'));\r\n      else if(tab==='guides'&&canReview)html=guides();\r\n      else if(tab==='events'&&(teacher||people))html=eventTab();\r\n      else if(tab==='result'&&(teacher||people)){const r=await call('results?id='+encodeURIComponent(target));html=box('ผลการแข่งขัน',r.results.length?r.results.map(v=>row(e(v.display_name),v.eligible?'มีสิทธิ์จัดอันดับ':'ไม่เข้าเกณฑ์จัดอันดับ',e(String((v.score_bp/100).toFixed(2)))+'%')).join(''):empty('ยังไม่มีผลสอบที่สรุปแล้ว'))+box('คุณภาพข้อสอบรายข้อ',r.quality.length?r.quality.map(q=>row(e(q.title),'ผู้ตอบ '+q.n+' คน',q.n<30?'ข้อมูลยังไม่พอสำหรับสถิติ':'ถูก '+q.correct+' คน · เว้น '+q.unanswered+' คน')).join(''):empty('ยังไม่มีข้อมูลคำตอบ'));}\r\n      else if(tab==='users'&&people)html=users();\r\n      else if(tab==='audit'&&me.role==='super')html=box('ประวัติการจัดการระบบ',data.logs.length?data.logs.map(l=>row(e(l.action),e(l.actor||'')+' · '+date(l.created),e(l.reason||''))).join(''):empty('ยังไม่มีการเปลี่ยนแปลงที่บันทึก'));\r\n      else html=overview();\r\n      if(tab==='review'&&canReview)html+=box('ข้อสังเกตจากผู้เรียน',link('ตรวจคำร้อง ('+data.issues.filter(i=>i.status==='open').length+')','appeals'));\r\n      if(tab==='events'&&bankItems().length)html=box('วางสัดส่วนชุดแข่งขัน',`<form data-form=\"blueprint\"><div class=\"fields\">${field('mcq','จำนวนข้อปรนัย',3,'number',true,'min=\"0\" max=\"50\"')}${field('branch','จำนวนเคสแตกแขนง',1,'number',true,'min=\"0\" max=\"50\"')}${sel('difficulty','ระดับ',[['','ทุกระดับ'],['1','พื้นฐาน'],['2','ประยุกต์'],['3','คลินิก']],'')}${field('skill','ทักษะที่ต้องการ (เว้นได้)','','text',false)}${field('disease','โรคที่ต้องการ (เว้นได้)','','text',false)}</div>${submit('เลือกข้อที่ตรงแผน')}</form>`)+html;\r\n      body.innerHTML=html;body.setAttribute('aria-busy','false');const ed=body.querySelector('[data-editor]');if(ed)ed.innerHTML=authorFields(currentQ?.format||'mcq',currentQ?.content);\r\n    }\r\n    async function refresh(){await load();await paint();}\r\n    function incident(action,id){\r\n      const label={cancel:'ยกเลิกการแข่งขัน',remove:'นำสมาชิกออกจากห้อง',retire:'ยุติการใช้ข้อสอบ',withdraw:'ถอนแนวทาง'}[action];\r\n      body.insertAdjacentHTML('afterbegin',box(label,`<form data-form=\"incident\" data-action-id=\"${e(action)}\" data-id=\"${e(id)}\">${area('reason','เหตุผลที่บันทึกในประวัติ')}${submit('ยืนยัน'+label)}</form>`));body.querySelector('textarea').focus();\r\n    }\r\n    root.addEventListener('change',event=>{if(event.target.name==='format')body.querySelector('[data-editor]').innerHTML=authorFields(event.target.value);});\r\n    root.addEventListener('click',async ev=>{const button=ev.target.closest('button[data-action]');if(!button)return;\r\n      const act=button.dataset.action,key=button.dataset.id;const f=button.closest('form');\r\n      try{\r\n        if(act==='add-option'){const opts=f.querySelector('.opts');if(opts.children.length>=10)throw Error('เพิ่มได้สูงสุด 10 ตัวเลือก');opts.insertAdjacentHTML('beforeend',mcqOption({id:uid().slice(0,8)},'',opts.children.length));}\r\n        if(act==='add-path')button.closest('[data-node]').querySelector('[data-paths]').insertAdjacentHTML('beforeend',branchOption());\r\n        if(act==='add-node'||act==='add-terminal')f.querySelector('.node-list').insertAdjacentHTML('beforeend',branchNode('node_'+uid().slice(0,5),act==='add-terminal'?{terminal:true}:{options:[{},{}]}));\r\n        if(act==='remove-field')button.closest('.opt').remove();\r\n        if(act==='remove-node')button.closest('[data-node]').remove();\r\n        if(act==='add-rubric')f.querySelector('.rubric-list').insertAdjacentHTML('beforeend',rubricRow());\r\n        if(act==='template'){const goal=value(f,'objective');if(!goal)throw Error('ระบุจุดประสงค์การเรียนรู้ก่อนสร้างโครงร่าง');const prompt=f.querySelector('[name=prompt],[name=nodePrompt]');if(prompt?.value && !await confirm('แทนที่ข้อความโจทย์ในร่างนี้หรือไม่'))return;if(prompt)prompt.value='จากสถานการณ์ที่ผู้เขียนกำหนด ผู้เรียนจะอธิบายหรือประยุกต์ '+goal+' อย่างไร';notice('เพิ่มโครงร่างจากแม่แบบ Mock แล้ว กรุณาเขียนสถานการณ์ ตัวเลือก เหตุผล และแหล่งอ้างอิงก่อนส่งตรวจ');}\r\n        if(act==='rotate'){if(!await confirm('ออกรหัสใหม่และยุติการใช้รหัสเดิมหรือไม่'))return;const r=await call('rotate',{id:key});notice('รหัสเชิญใหม่  '+r.code+'  · ใช้ได้ถึง '+thDate(r.expiresAt));}\r\n        if(['cancel','remove','retire','withdraw'].includes(act))incident(act,key);\r\n        if(act==='author-preview'){\r\n          const draft=pack(f);if(draft.format!=='mcq')throw Error('ตัวอย่างก่อนบันทึกรองรับเฉพาะปรนัย รูปแบบอื่นให้บันทึกร่างก่อนทดลอง');\r\n          const c=draft.content,box=f.querySelector('[data-author-preview]');\r\n          if(!c.prompt?.trim()||c.options.length<2)throw Error('กรอกโจทย์และตัวเลือกอย่างน้อยสองข้อก่อนทดลอง');\r\n          box.innerHTML='<div class=\"panel\"><h3>ตัวอย่างปรนัยจากร่างปัจจุบัน</h3><p>ทดลองเลือกคำตอบโดยไม่บันทึกคะแนน</p><p>'+e(c.prompt)+'</p><div class=\"actions\">'+c.options.map(o=>btn(e(o.text||'ตัวเลือกยังไม่มีข้อความ'),'author-answer',o.id)).join('')+'</div><p role=\"status\" data-draft-feedback></p></div>';\r\n        }\r\n        if(act==='author-answer'){\r\n          const c=pack(f).content,o=c.options.find(x=>x.id===key);if(!o)return;\r\n          f.querySelector('[data-draft-feedback]').textContent=(c.correct?(c.correct===key?'ตรงกับเฉลยร่าง':'ต่างจากเฉลยร่าง'):'ยังไม่มีเฉลยที่กำหนด')+' · '+(o.rationale||'รอผู้เขียนระบุเหตุผล');\r\n        }\r\n        if(act==='preview')showPreview();\r\n        if(act==='preview-answer'){const o=preview?.options?.find(x=>x.id===key);if(!o)return;if(currentQ.format==='branch'){showPreview(o.next);notice('เหตุผลของทางเลือก · '+o.rationale);}else root.querySelector('[data-reason]').textContent=(key===currentQ.content.correct?'ตอบถูก · ':'ทบทวน · ')+o.rationale;}\r\n        if(act==='role'){const who=data.users.find(x=>x.id===key);const choices=(me.role==='super'?['student','teacher','system','academic']:['student','teacher']).filter(x=>x!==who.role);body.querySelector('[data-role-form]').innerHTML=box('เปลี่ยนบทบาท · '+e(who.name),`<form data-form=\"role\" data-id=\"${e(key)}\">${sel('role','บทบาทใหม่',choices.map(r=>[r,roleLabels[r]]))}${area('reason','หลักฐานการตรวจสอบหรือเหตุผล')}${submit('ยืนยันเปลี่ยนบทบาท')}</form>`);body.querySelector('[data-role-form] select').focus();}\r\n      }catch(err){notice(err.message,true);}\r\n    });\r\n    root.addEventListener('submit',async ev=>{ev.preventDefault();const f=ev.target,d=Object.fromEntries(new FormData(f)),k=f.dataset.form,button=f.querySelector('[type=submit]');if(!button||button.disabled)return;button.disabled=true;\r\n      try{\r\n        if(k==='room'){const r=await call('classes',d);await refresh();notice('สร้างห้องแล้ว · รหัสเชิญ  '+r.code+'  · ใช้ได้ถึง '+thDate(r.expiresAt));return;}\r\n        if(k==='question'){const payload=pack(f);if(!currentQ?.id&&currentQ?.content?.designSource)payload.designCaseId=currentQ.content.designSource.id;if(currentQ?.id){if(['draft','returned'].includes(currentQ.state))payload.id=currentQ.id;else payload.parentId=currentQ.id;}const r=await call('questions',payload);location.hash=base+'/item/'+r.id;return;}\r\n        if(k==='submitItem'){if(!await confirm('ส่งรุ่นนี้ให้ผู้ตรวจทางวิชาการหรือไม่'))return;await call('submit',{id:currentQ.id,scope:d.scope,consent:!!d.consent});}\r\n        if(k==='decision'){if(!await confirm('บันทึกผลตรวจของคุณหรือไม่'))return;await call('review',{id:currentQ.id,decision:d.decision,reason:d.reason,qualified:!!d.qualified,checked:!!d.checked});location.hash=base+'/review';return;}\r\n        if(k==='role'){if(!await confirm('ยืนยันการเปลี่ยนสิทธิ์บัญชีหรือไม่'))return;await call('roles',{id:f.dataset.id,role:d.role,reason:d.reason});}\r\n        if(k==='guide')await call('guidelines',{...d,checked:!!d.checked});\r\n        if(k==='blueprint'){const mcq=Number(d.mcq),branch=Number(d.branch);if(mcq+branch<1||mcq+branch>50)throw Error('เลือกจำนวนรวม 1–50 ข้อ');const pool=bankItems().filter(q=>(!d.difficulty||q.difficulty===Number(d.difficulty))&&(!d.skill||q.skill===d.skill)&&(!d.disease||q.disease===d.disease));const a=pool.filter(q=>q.format==='mcq').slice(0,mcq),b=pool.filter(q=>q.format==='branch').slice(0,branch),ids=new Set([...a,...b].map(q=>q.id));for(const input of body.querySelectorAll('[name=qid]'))input.checked=ids.has(input.value);notice('เลือกข้อปรนัย '+a.length+'/'+mcq+' และเคส '+b.length+'/'+branch+' ข้อ จากคลังที่ผ่านการรับรอง กรุณาตรวจชุดและช่วงเวลาก่อนเผยแพร่');return;}\r\n        if(k==='resolve')await call('resolve',{id:f.dataset.id,decision:d.decision,reason:d.reason});\r\n        if(k==='incident'){const act=f.dataset.actionId;const payload={id:f.dataset.id,reason:d.reason};if(act==='remove'){payload.userId=payload.id;payload.id=target;}await call({remove:'remove-member',cancel:'cancel-event',retire:'retire',withdraw:'withdraw-guideline'}[act],payload);}\r\n        if(k==='event'){if(!await confirm('เผยแพร่การแข่งขันและล็อกชุดข้อสอบนี้หรือไม่'))return;await call('events',{...d,scope:teacher?'classroom':'official',startsAt:timeVal(d.startsAt),endsAt:timeVal(d.endsAt),releaseAt:d.releaseAt?timeVal(d.releaseAt):undefined,seconds:Number(d.seconds),safetyRequired:!!d.safetyRequired,designated:!!d.designated,questionIds:new FormData(f).getAll('qid')});}\r\n        await refresh();notice('บันทึกแล้ว');\r\n      }catch(err){notice(err.message,true);}finally{button.disabled=false;}\r\n    });\r\n    try{await refresh();}catch(err){if(!root.isConnected)return;body.innerHTML=empty('โหลดข้อมูลไม่สำเร็จ');notice(err.message,true);}\r\n  };\r\n  if(window.customElements && !customElements.get('mcs-issue-report'))customElements.define('mcs-issue-report',class extends HTMLElement{\r\n    connectedCallback(){\r\n      this.innerHTML='<details class=\"stf\"><summary>รายงานข้อสอบหรือขอตรวจเฉลย</summary><div class=\"panel\" aria-live=\"polite\"></div></details>';\r\n      const el=this.querySelector('.panel'),details=this.querySelector('details'),attempt=this.getAttribute('attempt');let loaded=false;\r\n      const render=async()=>{\r\n        if(!window.MCS)return;const {api,esc:e}=window.MCS;\r\n        try{const {items,issues}=await api('/api/issues?attempt='+encodeURIComponent(attempt));const left=items.filter(i=>!issues.some(t=>t.question_id===i.id));\r\n          el.innerHTML=issues.map(t=>`<p>${e(items.find(i=>i.id===t.question_id)?.title||'ข้อสอบ')} · ${t.status==='open'?'กำลังรอตรวจ':e(t.resolution)}</p>`).join('')+(left.length?`<form><label>ข้อที่ต้องการรายงาน<select name=\"itemId\">${left.map(i=>`<option value=\"${e(i.id)}\">${e(i.title)}</option>`).join('')}</select></label><label>ประเด็นที่ต้องการตรวจ<textarea minlength=\"5\" maxlength=\"900\" name=\"reason\" required></textarea></label><label>ลิงก์อ้างอิง (ถ้ามี)<input type=\"url\" name=\"sourceUrl\"></label><p>กรุณาใช้เฉพาะข้อมูลของข้อสอบและเว้นข้อมูลที่ระบุตัวผู้ป่วย</p><button class=\"primary\" type=\"submit\">ส่งให้ผู้ตรวจวิชาการ</button><span role=\"status\"></span></form>`:'');loaded=true;\r\n          const form=el.querySelector('form');form?.addEventListener('submit',async ev=>{ev.preventDefault();const d=new FormData(form);const button=form.querySelector('button');button.disabled=true;try{await api('/api/issues',{attempt,questionId:d.get('itemId'),reason:d.get('reason'),sourceUrl:d.get('sourceUrl')});await render();}catch(err){form.querySelector('[role=status]').textContent=err.message;button.disabled=false;}});\r\n        }catch(err){el.textContent=err.message;}\r\n      };\r\n      details.addEventListener('toggle',()=>{if(details.open&&!loaded)render();});\r\n    }\r\n  });\r\n})();\r\n"],"/theme.css":["text/css; charset=utf-8",":root{color-scheme:light;--bg:#f6f8f7;--paper:#fff;--ink:#142c30;--muted:#526b6c;--line:#dce5e1;--teal:#106c66;--tealdark:#084d4b;--mint:#e0f2e9;--violet:#584795;--lilac:#efebfa;--gold:#8e610a;--radius:19px;--shadow:0 4px 16px rgb(25 62 52 / .045);font-family:\"Noto Sans Thai\",\"Leelawadee UI\",\"Tahoma\",\"Arial\",sans-serif;font-size:16px}\n*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);line-height:1.57}button,input,select,textarea{font:inherit;color:inherit}button,a,input,select,summary{touch-action:manipulation}button,a{ -webkit-tap-highlight-color:transparent}button{cursor:pointer}button:disabled{cursor:not-allowed;opacity:.54}a{color:var(--teal);text-underline-offset:4px}a.btn{text-decoration:none}button:focus-visible,a:focus-visible,select:focus-visible,input:focus-visible,textarea:focus-visible,summary:focus-visible{outline:3px solid #C0781F;outline-offset:3px}h1,h2,h3,h4,p{margin:0}h1,h2,h3,h4{line-height:1.34}small{font-size:.86rem}svg.ico{width:1.18em;height:1.18em;flex:none;vertical-align:middle;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.sr,.skip:not(:focus){position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}.skip:focus{position:fixed;z-index:30;background:white;padding:.8rem}.frame{display:grid;grid-template-columns:226px minmax(0,1fr);min-height:100vh}.rail{min-height:100vh;display:flex;flex-direction:column;position:sticky;top:0;height:100vh;height:100dvh;background:#fff;border-right:1px solid var(--line);padding:30px 17px 18px;overflow:auto}.brand{color:var(--ink);display:inline-flex;align-items:center;gap:10px;text-decoration:none;font-family:Arial,sans-serif;padding:0 11px}.brand img{height:39px;width:39px}.brand b{display:block;font-size:1.87rem;line-height:1.04;letter-spacing:-1.6px}.brand small{display:block;font-size:.58rem;letter-spacing:1.68px;font-weight:700;line-height:1.8;color:#57726f}.rail nav{margin-top:45px;display:grid;gap:5px}.nav-group{margin:19px 12px 6px;color:#607570;font-size:.78rem;font-weight:650}.nav-group:first-child{margin-top:0}.nav-link{display:flex;align-items:center;gap:13px;text-decoration:none;color:#506460;padding:10px 13px;min-height:45px;font-weight:550;border-radius:10px;font-size:.94rem}.nav-link .ico{width:20px;height:20px}.nav-link:hover{background:#f1f6f3}.nav-link.current{background:#e3f2e9;color:#125f51;font-weight:750}.rail-foot{margin-top:auto;padding:20px 4px 0}.rail-foot .nav-link{border-top:1px solid var(--line);border-radius:0;padding:15px 10px 0}.desk{min-width:0}.topbar{height:77px;border-bottom:1px solid var(--line);background:rgba(255,255,255,.95);display:flex;align-items:center;justify-content:space-between;padding:0 clamp(21px,3.1vw,60px);gap:12px}.crumb{display:flex;align-items:center;gap:11px;font-size:.89rem;color:#667873}.crumb b{color:#263f39;font-weight:650}.crumb .ico{width:16px;height:16px}.top-actions,.actions,.inline,.split,.pills{display:flex;align-items:center;gap:10px}.actions,.pills{flex-wrap:wrap}.split{justify-content:space-between}.top-actions{gap:14px}.user-link{display:inline-flex;align-items:center;gap:9px;color:#25473f;text-decoration:none;font-size:.88rem;font-weight:700;min-height:44px}.avatar{display:inline-grid;place-items:center;height:34px;width:34px;background:#e7f0ea;border:1px solid #cbded3;color:#285f4d;border-radius:50%;font-size:.83rem}.top-date{font-size:.82rem;color:var(--muted);padding-right:14px;border-right:1px solid var(--line)}.top-date .ico{margin-right:6px}.mobile-brand,.bottom-nav{display:none}.workspace{max-width:1530px;margin:0 auto;padding:29px clamp(23px,3.1vw,60px) 50px;min-width:0;outline:0}.eyebrow{display:inline-flex;align-items:center;gap:7px;font:700 .69rem/1.4 Arial,sans-serif;letter-spacing:2px;color:#457975}.eyebrow:before{content:\"\";width:17px;height:2px;background:#62a793}.page-head{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;margin-bottom:23px}.page-head h1{font-weight:760;font-size:clamp(1.75rem,2.45vw,2.65rem);letter-spacing:-.055em;margin:4px 0 2px}.page-head p,.lede{color:var(--muted);font-size:.94rem}.pill{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);padding:4px 10px;border-radius:100px;background:#fff;color:#47605a;font-weight:600;font-size:.78rem;white-space:nowrap}.pill.mint{border-color:#c4e5d4;background:#eaf6ed;color:#26674a}.pill.lilac{border-color:#ded8ee;background:var(--lilac);color:var(--violet)}.pill.warn{border-color:#f1dfae;background:#fff6dd;color:#79580c}.pill .ico{height:14px;width:14px}.hero{position:relative;isolation:isolate;min-height:270px;border-radius:22px;background:radial-gradient(ellipse at 85% 100%,#18776d 0,transparent 49%),linear-gradient(106deg,#073f41 0,#075153 60%,#0e6861 100%);overflow:hidden;color:#fff;display:flex;align-items:center;padding:30px 4%;box-shadow:var(--shadow)}.hero:before{content:\"\";z-index:-1;inset:0;position:absolute;opacity:.37;background-image:linear-gradient(rgba(177,229,201,.18) 1px,transparent 1px),linear-gradient(90deg,rgba(177,229,201,.18) 1px,transparent 1px);background-size:35px 35px;mask-image:linear-gradient(90deg,transparent 8%,#000 62%)}.hero:after{content:\"\";position:absolute;right:-6%;bottom:-89%;width:62%;aspect-ratio:1;border:1px solid #aad9b133;border-radius:50%;box-shadow:0 0 0 38px #ffffff07,0 0 0 76px #ffffff05;z-index:-1}.hero-copy{position:relative;z-index:2;width:55%;max-width:560px}.hero-label{display:inline-flex;align-items:center;gap:8px;font:700 .67rem Arial,sans-serif;letter-spacing:2.3px;color:#c8f0b0;margin-bottom:12px}.hero-label i{height:7px;width:7px;background:#b5eb89;border-radius:50%}.hero h2{font-size:clamp(2.1rem,3.45vw,3.8rem);font-weight:730;line-height:1.16;letter-spacing:-.055em}.hero h2 em{font-style:normal;color:#ceefae}.hero p{max-width:430px;margin:10px 0 19px;color:#d4e8df;font-size:.94rem}.hero-art{position:absolute;inset:0 1.1% 0 auto;width:46%;height:100%;object-fit:contain;object-position:center}.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:9px 17px;border-radius:10px;font-size:.91rem;font-weight:680;line-height:1.4;border:1px solid transparent;transition:background .15s,transform .15s}.btn:hover{transform:translateY(-1px)}.primary{color:#fff;background:var(--teal)}.primary:hover{background:var(--tealdark)}.light{background:#fff;border-color:#cddbd4;color:#25483d}.tinted{background:#e4f2e8;color:#205d44}.hero-cta{background:#caf0ac;color:#143e34}.hero-cta:hover{background:#daf6c4}.hero-link{color:#fff;text-decoration:underline;background:transparent;border:0;padding:10px;font-weight:600;font-size:.91rem}.text-link{color:var(--teal);font-weight:650;font-size:.86rem;text-decoration:none;display:inline-flex;align-items:center;gap:5px;min-height:44px}.sec-head{margin:24px 0 13px;display:flex;align-items:center;justify-content:space-between;gap:12px}.sec-head h2,.panel h2{font-size:1.28rem;letter-spacing:-.035em}.sec-head p{color:var(--muted);font-size:.82rem}.metric-row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));background:white;border:1px solid var(--line);border-radius:16px;margin:17px 0 24px;padding:18px 0;box-shadow:var(--shadow)}.metric{display:flex;align-items:center;gap:12px;padding:0 clamp(13px,1.6vw,28px);border-left:1px solid var(--line)}.metric:first-child{border:0}.metric-icon,.tile-icon,.empty-ico,.dialog-mark{display:grid;place-items:center;border-radius:12px;flex:none}.metric-icon{width:39px;height:39px}.metric-icon .ico{width:20px;height:20px}.tone-green{background:#e4f2e9;color:#24785b}.tone-orange{background:#fcf0de;color:#946323}.tone-purple{background:#efebfa;color:#6653a2}.tone-blue{background:#e8f0fc;color:#426a9e}.metric b{font-family:Arial,sans-serif;font-size:1.35rem;line-height:1.15}.metric small{display:block;font-size:.78rem;color:var(--muted)}.mode-grid,.two-col,.three-col{display:grid;gap:16px;grid-template-columns:repeat(2,minmax(0,1fr))}.three-col{grid-template-columns:repeat(3,minmax(0,1fr))}.mode-card,.panel,.empty{border:1px solid var(--line);box-shadow:var(--shadow);border-radius:var(--radius);background:var(--paper);padding:22px;min-width:0}.mode-card{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:8px;overflow:hidden;text-decoration:none;color:var(--ink);transition:transform .18s,border-color .18s}.mode-card:hover{transform:translateY(-2px);border-color:#9cc7b2}.mode-card:nth-child(2):hover{border-color:#b5aad8}.mode-top{width:100%;display:flex;justify-content:space-between;align-items:flex-start}.tile-icon{width:42px;height:42px}.tile-icon .ico{width:23px;height:23px}.circle-go{display:grid;place-items:center;border-radius:50%;width:29px;height:29px;background:#f2f6f3;color:#537166}.circle-go .ico{width:16px}.mode-card h3{font-size:1.14rem;letter-spacing:-.025em}.mode-card p,.panel>p,.empty p{color:var(--muted);font-size:.91rem}.mode-card .small-label{font:700 .65rem/1 Arial,sans-serif;color:var(--teal);letter-spacing:1.6px}.mode-card:nth-child(2) .small-label{color:var(--violet)}.panel{margin-bottom:16px}.panel h2+.lede,.panel h3+p{margin-top:5px}.panel .actions,.panel form+.actions{margin-top:16px}.stack{display:grid;gap:12px}.tile-list{display:grid;gap:9px}.list-item{display:flex;align-items:center;gap:12px;padding:14px;border:1px solid var(--line);border-radius:11px;background:#fff;min-width:0}.list-item .grow,.grow{flex:1;min-width:0}.list-item small{display:block;color:var(--muted)}.empty{padding:24px;display:flex;align-items:center;gap:16px;box-shadow:none}.empty-ico,.dialog-mark{width:45px;height:45px;background:#edf4ef;color:#517763}.empty h3{font-size:1.02rem}.empty p{margin-top:3px}.tiny{font-size:.83rem;color:var(--muted)}.notice{display:flex;align-items:flex-start;gap:10px;padding:13px 15px;border:1px solid #bcded1;border-radius:11px;background:#eff8f1;color:#2c5d48;font-size:.91rem;margin:12px 0}.notice .ico{margin-top:3px}.notice.warning{background:#fff8e7;border-color:#ead7a4;color:#795b1e}.notice.error{background:#fff0ed;border-color:#ecc8c1;color:#833e33}.subtle{color:var(--muted)}.tabbar{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0 18px}.tabbar button,.choice-chip{border:1px solid var(--line);border-radius:10px;padding:8px 14px;min-height:44px;background:#fff;font-weight:600}.tabbar button[aria-pressed=true],.choice-chip.active{background:#e2f0e9;color:#175b4b;border-color:#a5cab4}form .field{display:grid;gap:5px;font-size:.91rem;font-weight:650}.form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.field input,.field select,.field textarea,input.search{background:#fff;border:1px solid #b6c9be;padding:9px 12px;border-radius:9px;min-height:44px;width:100%;font-weight:450}.field input[type=checkbox],input[type=checkbox]{width:18px;height:18px;min-height:0;accent-color:var(--teal)}.wide{grid-column:1/-1}.check{display:flex;align-items:center;gap:9px;font-size:.92rem}.auth-panel{max-width:545px;margin:20px auto}.auth-panel h2{margin-bottom:7px}.auth-panel form{display:grid;gap:14px}.auth-panel .btn{width:100%}.auth-extra{margin-top:17px;text-align:center}.bar{height:7px;border-radius:99px;background:#e3ece5;overflow:hidden}.bar i{height:100%;display:block;background:#418d76}.question-wrap,.result-wrap{max-width:850px;margin:auto}.question-wrap h2{font-size:clamp(1.25rem,2.6vw,1.85rem);line-height:1.5}.question-options{display:grid;gap:10px;margin:19px 0}.option{display:flex;align-items:center;gap:12px;min-height:53px;padding:10px 13px;border:1px solid #c6d5cc;border-radius:11px;cursor:pointer}.option:has(input:checked){border-color:#39826a;background:#e9f5ec}.option input{accent-color:var(--teal);width:18px;height:18px}.opt-letter{font:700 .78rem Arial;color:#517463}.question-meta{margin:13px 0}.note-line{border-left:3px solid #78a88c;padding:6px 14px;background:#f5f9f5}.review-row{padding:15px 0;border-top:1px solid var(--line)}.review-row:first-child{border:0}details summary{cursor:pointer;font-weight:650;min-height:42px;padding-top:7px}details[open] summary{margin-bottom:7px}.result-score{font:700 3.5rem/1.1 Arial,sans-serif;color:var(--teal)}.key-value{display:flex;justify-content:space-between;gap:16px;padding:8px 0}.footer-note{font-size:.76rem;color:#667a70;text-align:center;padding:22px 0 0}.voice-box{background:#f4f8f5;border:1px dashed #afc5b6;padding:16px;border-radius:12px}.voice-box audio{width:100%;margin-top:10px}.voice-box .actions{align-items:center}.table-wrap{overflow-x:auto}table{border-collapse:collapse;width:100%;text-align:left}th,td{padding:10px;border-bottom:1px solid var(--line)}th{font-size:.84rem;color:var(--muted)}.loading{color:var(--muted);padding:45px;text-align:center}dialog{border:1px solid var(--line);border-radius:17px;width:min(420px,calc(100vw - 32px));color:var(--ink);padding:23px;box-shadow:0 18px 90px #102d2840}dialog::backdrop{background:#102c2870}dialog h2{margin:12px 0 5px}dialog p{color:var(--muted);margin-bottom:16px}#notices{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:10;max-width:calc(100vw - 30px)}.toast{background:#183d37;color:#fff;border-radius:12px;padding:11px 18px;margin-top:5px;box-shadow:var(--shadow);font-size:.9rem}.offline{padding:9px 17px;margin:0;background:#fff3cf;color:#6d501e;font-size:.88rem}.link-button{background:none;border:0;padding:10px;color:var(--teal);font-weight:600;text-decoration:underline}.page-actions{margin-top:20px}.danger{background:#844234;color:white}.as-block{display:block}.mid-rule{display:flex;align-items:center;gap:10px;color:#688078;font-size:.82rem;margin:14px 0}.mid-rule:before,.mid-rule:after{content:\"\";height:1px;flex:1;background:var(--line)}\n@media(min-width:1550px){.rail{padding-left:22px;padding-right:22px}.frame{grid-template-columns:252px minmax(0,1fr)}.hero{min-height:310px}.workspace{padding-top:35px}}\n@media(max-width:1100px){.frame{grid-template-columns:190px minmax(0,1fr)}.rail{padding-left:10px;padding-right:10px}.hero{min-height:258px}.metric{gap:8px;padding:0 10px}.metric-icon{width:32px;height:32px}.metric b{font-size:1.15rem}.workspace{padding-left:22px;padding-right:22px}}\n@media(max-width:850px){.top-date{display:none}.frame{grid-template-columns:72px minmax(0,1fr)}.rail{align-items:center;padding:20px 7px}.rail .brand{padding:0}.rail .brand span,.rail .nav-label,.rail .nav-group,.rail-foot .nav-label{display:none}.rail nav{margin-top:30px}.rail .nav-link{justify-content:center;padding:12px}.rail-foot{padding:10px 0}.hero-copy{width:57%}.hero-art{width:45%;right:0}.three-col{grid-template-columns:repeat(2,minmax(0,1fr))}}\n@media(max-width:640px){.frame{display:block}.rail,.crumb,.desktop-only{display:none}.mobile-brand{display:inline-flex;padding:0}.mobile-brand img{width:32px;height:32px}.mobile-brand b{font-size:1.5rem}.mobile-brand small{font-size:.48rem}.topbar{height:61px;padding:0 16px}.top-actions{gap:7px}.top-actions .btn{padding:7px 11px;font-size:.84rem}.workspace{padding:18px 14px 89px}.page-head{margin-bottom:14px;align-items:flex-start}.page-head h1{font-size:1.72rem}.page-head p{font-size:.87rem}.page-head>.pill{margin-top:9px}.hero{min-height:244px;padding:21px 17px;border-radius:17px;align-items:flex-start}.hero-copy{width:68%}.hero h2{font-size:clamp(1.95rem,7.5vw,2.8rem)}.hero-label{font-size:.58rem;letter-spacing:1.4px;margin-bottom:9px}.hero p{font-size:.84rem;margin:9px 0 13px}.hero-art{width:44%;height:74%;top:12%;right:-4%;opacity:.9}.hero .actions{gap:2px}.hero .btn,.hero-link{font-size:.84rem}.hero-link{padding:8px}.metric-row{grid-template-columns:repeat(2,minmax(0,1fr));padding:0;margin:12px 0 17px}.metric{padding:12px;gap:8px}.metric:nth-child(3){border-left:0}.metric:nth-child(n+3){border-top:1px solid var(--line)}.mode-grid{gap:9px}.mode-card{padding:13px;gap:7px;border-radius:14px}.mode-card h3{font-size:1.02rem}.mode-card p{font-size:.84rem}.tile-icon{width:35px;height:35px}.tile-icon .ico{width:20px;height:20px}.circle-go{height:23px;width:23px}.mode-card .small-label{font-size:.57rem;letter-spacing:1.05px}.sec-head{margin-top:19px;margin-bottom:10px}.sec-head h2,.panel h2{font-size:1.13rem}.panel,.empty{padding:15px;border-radius:13px}.two-col,.three-col{grid-template-columns:1fr;gap:0}.form-grid{grid-template-columns:1fr}.bottom-nav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));padding:5px 4px max(5px,env(safe-area-inset-bottom));position:fixed;z-index:5;bottom:0;left:0;right:0;background:#fff;border-top:1px solid var(--line)}.bottom-nav .nav-link{display:flex;flex-direction:column;gap:2px;min-height:44px;padding:4px 0;font-size:.67rem;border-radius:8px}.bottom-nav .nav-link .ico{width:19px;height:19px}#notices{bottom:76px}.key-value{font-size:.89rem}.pills{gap:5px}.eyebrow{font-size:.59rem}.form-grid>.wide{grid-column:auto}}\n@media(max-width:385px){.hero{min-height:235px}.hero-copy{width:72%}.hero-art{right:-9%;opacity:.76}.hero p{max-width:190px}.hero-link{display:block;margin-top:2px}.mode-card{padding:10px}.page-head>.pill.hide-xs{display:none}.empty{gap:9px}.metric{padding:10px 8px}.topbar .pill{display:none}.split{align-items:flex-start;flex-wrap:wrap}}\n@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;animation:none!important;transition:none!important}}\n.brand small{white-space:nowrap}.hero-art{pointer-events:none}.auth-panel .form-feedback:empty{display:none}.auth-panel .form-feedback:not(:empty){border-left:3px solid #597f70;padding:7px 10px;background:#f2f7f4}\n.portal-auth{width:min(100%,32rem);margin:clamp(12px,5vh,60px) auto;padding:clamp(22px,4vw,40px);display:grid;gap:20px}\n.portal-auth header h1{font-size:clamp(1.6rem,3.2vw,2.1rem);letter-spacing:-.04em}\n.portal-auth header p{color:#566b63;margin-top:6px}\n.portal-auth .notice{margin:0}\n.portal-auth form{gap:14px}\n.portal-auth .auth-hint{font-size:.82rem;color:#53685f;line-height:1.5;margin-top:-8px}\n.portal-auth .auth-links,.portal-auth .portal-links{display:flex;flex-wrap:wrap;gap:8px 20px;font-size:.9rem}\n.portal-auth .portal-links{border-top:1px solid var(--line);padding-top:16px}\n.portal-auth .auth-privacy{justify-self:start;font-size:.78rem;color:#52675f}\n.auth-current{display:flex;align-items:flex-start;gap:10px;color:#365e50;background:#edf5ef;border-radius:8px;padding:12px;font-size:.88rem}\n.auth-current .ico{margin-top:3px}\n@media(max-width:560px){.session-exit span{display:none}.portal-auth{margin-top:8px}.top-actions .session-exit{padding-inline:10px}}\n@media(max-width:385px){.hero-art{right:0;width:36%;top:6%}.bottom-nav .nav-label{font-size:.64rem;white-space:nowrap}.bottom-nav .nav-link{overflow:hidden}}\n"]};
export default {
  async fetch(request,env,ctx){
    const url=new URL(request.url);
    if(url.pathname.startsWith('/api/'))return api.fetch(request,env,ctx);
    if(!['GET','HEAD'].includes(request.method))return new Response('',{status:405});
    const asset=assets[url.pathname==='/'?'/index.html':url.pathname];
    if(!asset)return new Response('ไม่พบหน้าที่ต้องการ',{status:404});
    return new Response(request.method==='HEAD'?null:asset[1],{headers:{
      'Content-Type':asset[0],
      'Cache-Control':'no-cache',
      'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self' blob:; connect-src 'self'; frame-ancestors 'self'; object-src 'none'; form-action 'self'; base-uri 'self'",
      'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff',
      'Permissions-Policy':'camera=(), microphone=(self), geolocation=()'
    }});
  }
};
