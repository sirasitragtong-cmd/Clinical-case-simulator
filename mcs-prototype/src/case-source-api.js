import { caseDrafts } from './case-drafts.js';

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
export function designBrief(key) {
  if(!Object.hasOwn(caseDrafts,key))return null;
  const row=caseDrafts[key],m=metadata(row,key);
  const link=(row.refs||[]).find(r=>safeLink(r?.url));
  return {id:key,title:m.title,topic:m.topic,skill:m.skill,sourceId:m.sourceId,
    sourceTitle:sourceLabels[m.sourceId]||m.sourceId,sourceUnit:m.sourceUnit,pages:m.pages,
    reference:link?{title:clip(link.title,220),url:safeLink(link.url),locator:clip(link.locator,300)}:null};
}
export function repeatsDesignExample(key,format,content) {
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
export async function caseSourceApi(ctx) {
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
