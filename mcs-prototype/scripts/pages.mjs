import { readFileSync, writeFileSync, copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import { browserWorker } from './build.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const output=path.join(root,'browser-workspace');
mkdirSync(output,{recursive:true});
for(const file of readdirSync(path.join(root,'public'))){
  if(file==='index.html')continue;
  const source=path.join(root,'public',file),dest=path.join(output,file);
  if(file==='app.js'){
    const app=readFileSync(source,'utf8').replaceAll('"/mcs-mark.svg"','"./mcs-mark.svg"').replaceAll('"/clinical-art.svg"','"./clinical-art.svg"').replaceAll("'/mcs-mark.svg'","'./mcs-mark.svg'").replaceAll("'/clinical-art.svg'","'./clinical-art.svg'");
    writeFileSync(dest,app);
  }else copyFileSync(source,dest);
}
copyFileSync(path.join(root,'drizzle/0000_mcs.sql'),path.join(output,'schema.sql'));
writeFileSync(path.join(output,'app-worker.js'),browserWorker());
console.log('Prepared GitHub Pages workspace with relative URLs.');
