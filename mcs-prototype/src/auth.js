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
export async function identify(request, env) {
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
export async function auth(ctx) {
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
