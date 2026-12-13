'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {join}=require('node:path');
const root='https://example.invalid/Clinical-case-simulator/';
function shell(){
 const handlers={},written=[];
 const context={self:{location:{origin:new URL(root).origin},addEventListener:(name,f)=>handlers[name]=f},caches:{open:async()=>({put:async(req)=>written.push(req.url)})},URL,Response,Request,fetch:async req=>new Response('mock',{headers:{'cache-control':req.url.includes('special')?'no-store':'public'}})};
 vm.runInNewContext(fs.readFileSync(join(__dirname,'..','sw.js'),'utf8'),context);
 return {written,dispatch:(path,init={})=>{let result;handlers.fetch({request:new Request(new URL(path,root),init),respondWith:r=>{result=r}});return result}};
}
test('Root service worker bypasses every clinical route, no-store requests and external transports',async()=>{
 const {written,dispatch}=shell();
 for(const p of ['clinical-practice/','clinical-practice/competition.js?v=local','clinical-practice/admin/','clinical-practice','https://firestore.googleapis.com/v1/mock']) assert.equal(dispatch(p),undefined);
 assert.equal(dispatch('js/private',{cache:'no-store'}),undefined);
 await dispatch('js/special');assert.deepEqual(written,[]);
 await dispatch('js/shell');assert.deepEqual(written,[root+'js/shell']);
});
