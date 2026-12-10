import { auth, identify } from './auth.js';
import { learning } from './learning.js';
import { staff } from './staff.js';
import { caseSourceApi } from './case-source-api.js';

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
export default {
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
