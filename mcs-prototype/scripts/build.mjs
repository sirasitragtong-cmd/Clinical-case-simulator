import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=f=>readFileSync(path.join(root,f),'utf8');
const write=(f,data)=>{const full=path.join(root,f);mkdirSync(path.dirname(full),{recursive:true});writeFileSync(full,data)};
function serverModules(includeInstructor){
  const modules=new Map(), parts=[];
  function bundle(file){
    if(modules.has(file))return modules.get(file);
    const name='module'+modules.size; modules.set(file,name);
    const exports=[];
    const redacted={'src/case-drafts.js':'export const caseDrafts = {};','src/case-source-descriptions.js':'export const caseSources = [];'};
    const source=!includeInstructor && Object.hasOwn(redacted,file)?redacted[file]:read(file);
    let body=source.replace(/^import\s+\{([^}]+)\}\s+from\s+['"]([^'"]+)['"];?\s*$/gm,(_,fields,dep)=>{
      const target=path.posix.normalize(path.posix.join(path.posix.dirname(file),dep));
      return 'const {'+fields+'} = '+bundle(target)+';';
    });
    body=body.replace(/\bexport (async )?function (\w+)/g,(_,async,fn)=>{exports.push(fn);return (async||'')+'function '+fn});
    body=body.replace(/\bexport (const|class) (\w+)/g,(_,kind,field)=>{exports.push(field);return kind+' '+field});
    if(body.includes('export default ')){body=body.replace('export default ','const primary = ');exports.push('default:primary')}
    parts.push('const '+name+' = (()=>{\n'+body+'\nreturn {'+exports.join(',')+'};\n})();');
    return name;
  }
  const entry=bundle('src/worker.js');
  return {code:parts.join('\n')+'\nconst api='+entry+'.default;\n',count:modules.size};
}
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml; charset=utf-8','.json':'application/json; charset=utf-8'};
const practiceTopics=JSON.parse(read('portable-demo/practice/topics.json')).topics.map(({id,title})=>({id,title}));
if(!practiceTopics.length)throw Error('The practice topic list is empty');
write('public/case-catalogue.json',JSON.stringify({version:1,locale:'th-TH',topics:practiceTopics},null,2)+'\n');
const assets={};
for(const file of readdirSync(path.join(root,'public'))){
  if(!types[path.extname(file)])throw Error('Unsupported asset: '+file);
  const source=read('public/'+file);
  if(file.endsWith('.js'))new vm.Script(source,{filename:file});
  if(file.endsWith('.json'))JSON.parse(source);
  assets['/'+file]=[types[path.extname(file)],source];
}
for(const match of assets['/index.html'][1].matchAll(/(?:src|href)="(\/[^"]+)"/g))if(!assets[match[1]])throw Error('Missing asset '+match[1]);
const serve=read('scripts/serve-assets.txt');
const assetHandler='const assets='+JSON.stringify(assets)+';\n'+serve;
const hosted=serverModules(true);
write('dist/server/index.js',hosted.code+assetHandler);
export function browserWorker(){return serverModules(false).code+assetHandler;}
const manifest=existsSync(path.join(root,'.openai/hosting.json'))?read('.openai/hosting.json'):JSON.stringify({d1:'DB',r2:null},null,2);
write('dist/.openai/hosting.json',manifest);
const sql=['auth','staff','learning'].map(name=>read('src/'+name+'.sql').trim()).join('\n');
write('drizzle/0000_mcs.sql',sql.replace(/;\s*(?=(?:CREATE|ALTER)\s)/gi,';\n--> statement-breakpoint\n')+'\n');
write('drizzle/meta/_journal.json',JSON.stringify({version:'7',dialect:'sqlite',entries:[{idx:0,version:'6',when:1796860800000,tag:'0000_mcs',breakpoints:true}]},null,2)+'\n');
console.log('Built '+Object.keys(assets).length+' browser assets, '+hosted.count+' server modules and the initial database migration.');
