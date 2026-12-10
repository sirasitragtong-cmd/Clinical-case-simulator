import { createServer } from 'node:http';
import { randomBytes,pbkdf2Sync } from 'node:crypto';
import { mkdirSync, readFileSync, existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {database} from './sqlite.mjs';
import '../scripts/build.mjs';
import { pathToFileURL } from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const {default:worker}=await import(pathToFileURL(path.join(root,'dist/server/index.js')));
const local=path.join(root,'.local');
mkdirSync(local,{recursive:true});
const db=database(path.join(local,'mcs.sqlite'));
const schema=db.prepare('PRAGMA user_version').first().user_version;
if(schema===0){
  try{db.exec('BEGIN IMMEDIATE;\n'+readFileSync(path.join(root,'drizzle/0000_mcs.sql'),'utf8')+'\nPRAGMA user_version=1; COMMIT');}
  catch(error){db.exec('ROLLBACK');throw error;}
}else if(schema!==1)throw Error('Unsupported database version. Preserve the data before upgrading.');
let owner={ADMIN_LOGIN:process.env.ADMIN_LOGIN,ADMIN_PASSWORD_HASH:process.env.ADMIN_PASSWORD_HASH};
if(!owner.ADMIN_LOGIN||!owner.ADMIN_PASSWORD_HASH){
  const config=path.join(local,'bootstrap.json');
  if(existsSync(config))owner=JSON.parse(readFileSync(config,'utf8'));
  else{
    const password=randomBytes(20).toString('base64url'),salt=randomBytes(16);
    owner={ADMIN_LOGIN:'mcs-owner',ADMIN_PASSWORD_HASH:['pbkdf2',100000,salt.toString('base64url'),pbkdf2Sync(password,salt,100000,32,'sha256').toString('base64url')].join('$')};
    writeFileSync(config,JSON.stringify(owner),{flag:'wx',mode:0o600});
    console.log('Local owner login: mcs-owner\nInitial password (shown once): '+password);
  }
}
const env={DB:db,...owner};
const port=Number(process.env.MCS_PORT||4317);
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid MCS_PORT');
const origin='http://127.0.0.1:'+port;
const server=createServer(async(incoming,res)=>{
  try{
    if(!['127.0.0.1:'+port,'localhost:'+port].includes(incoming.headers.host)){res.writeHead(403);res.end();return;}
    let size=0;const chunks=[];
    for await(const chunk of incoming){size+=chunk.length;if(size>160000){res.writeHead(413);res.end();return;}chunks.push(chunk);}
    // Only the loopback adapter accepts a local development cookie name.
    const headers=new Headers();
    for(const [key,value] of Object.entries(incoming.headers))if(value!==undefined)headers.set(key,Array.isArray(value)?value.join(', '):value);
    if(headers.has('cookie'))headers.set('cookie',headers.get('cookie').replace(/(?:^|;\s*)mcs_local_session=/g,m=>m.replace('mcs_local_session=','__Host-mcs_session=')));
    const hostOrigin='http://'+incoming.headers.host;
    const req=new Request(new URL(incoming.url,hostOrigin),{method:incoming.method,headers,body:chunks.length?Buffer.concat(chunks):undefined});
    const out=await worker.fetch(req,env,{waitUntil(){}});
    res.statusCode=out.status;
    for(const [key,value] of out.headers)res.setHeader(key,key==='set-cookie'?value.replace('__Host-mcs_session=','mcs_local_session=').replace('; Secure;',';'):value);
    res.end(Buffer.from(await out.arrayBuffer()));
  }catch{res.writeHead(500);res.end('Local server error');}
});
server.on('error',e=>{console.error('MCS startup failed: '+e.code);db.close();process.exitCode=1;});
server.listen(port,'127.0.0.1',()=>console.log('MCS local · '+origin+'  Admin · '+origin+'/#admin'));
for(const signal of ['SIGTERM','SIGINT'])process.once(signal,()=>server.close(()=>{db.close();process.exit(0)}));
