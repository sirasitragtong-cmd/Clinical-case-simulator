(() => {
'use strict';
// Store only simulation data. Never enumerate storage, and isolate guest and account keys.
const subject=()=>window.MCSOnlineAccountState?.subject||null;
const scoped=key=>'mcs-'+key+':'+(subject()||'guest');
const temp=new Map();
function read(k,legacy=false) {
  if(temp.has(k))return temp.get(k);
  for(const kind of legacy?['localStorage','sessionStorage']:['localStorage']){
    try{
      const value=JSON.parse(window[kind].getItem(k));
      if(value!==null)return value;
    }catch{}
  }
  return null;
}
function put(k,v) {
  try{
    if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));
    temp.delete(k);return true;
  }catch{temp.set(k,v);return false;}
}
const obj=(k,legacy)=>{const r=read(scoped(k),legacy);return r&&typeof r==='object'&&!Array.isArray(r)?r:{};};
const results={
  list(){return obj('local-results',true);},
  get(id){return this.list()[id]||obj('first-practice')[id]||null;},
  latest(){return obj('recent-practice');},
  add({id,picks,earned,first,at}){
    // First results are owned by levels.js or the online service. Keep replay data separately.
    const last=this.latest();
    if(first&&!this.get(id)){
      const entries=obj('first-practice');
      entries[id]={answers:[...picks],at};
      put(scoped('first-practice'),entries);
    }
    last[id]={picks,earned,at,first};
    return put(scoped('recent-practice'),last);
  }
};
const review={
  all:()=>obj('review'),
  mark(key,ok,now=Date.now()){
    const state=this.all(), old=state[key]||{};
    const stage=Number.isInteger(old.stage)?old.stage:0;
    const days=window.MCSCoach?.schedule||[1,3,7];
    if(ok && stage>0 && (stage>days.length || dateKey(now)<dateKey(old.at)+days[stage-1]))return true;
    state[key]={stage:ok?Math.min(days.length+1,stage+1):0,at:now};
    return put(scoped('review'),state);
  }
};
const dateKey=ms=>Math.floor((ms+25200000)/86400000);
const day={
  get(now=Date.now()){
    const r=obj('quest-day',true);
    return r.day===dateKey(now)&&Array.isArray(r.sets)&&Array.isArray(r.cards)?r:{day:dateKey(now),sets:[],cards:[]};
  },
  addSet(id,now){return this.add('sets',id,now);},
  addCard(id,now){return this.add('cards',id,now);},
  add(group,id,now){const d=this.get(now);if(!d[group].includes(id))d[group].push(id);put(scoped('quest-day'),d);return d;}
};
const draft={
  get(){const d=read(scoped('draft'));return d&&typeof d.id==='string'&&Array.isArray(d.picks)&&Array.isArray(d.asked)&&Array.isArray(d.locked)?d:null;},
  set(d){return put(scoped('draft'),d);},clear(){return put(scoped('draft'),null);}
};
const prefs={
  get(k,f){return obj('prefs')[k]??f;},
  set(k,v){return put(scoped('prefs'),{...obj('prefs'),[k]:v});}
};
// Keep a signed-in learner's synced level when clearing offline activity.
const keys=()=>['local-results','recent-practice','first-practice','draft','prefs',...(subject()?[]:['level']),'quest-day','review','card-review'].map(scoped);
function summary(){
  const entries={...results.latest(),...results.list()};
  return {sets:Object.keys(entries).length,answers:Object.values(entries).reduce((n,o)=>n+(o?.answers||o?.picks||[]).length,0),bytes:keys().reduce((n,k)=>n+JSON.stringify(read(k,true)).length*2,0)};
}
function clearDevice(){
  let ok=true;
  for(const key of keys()){
    if(!put(key,null))ok=false;
    try{sessionStorage.removeItem(key);}catch{ok=false;}
  }
  window.MCSLevels?.resetCache?.();
  window.dispatchEvent(new CustomEvent('mcs-practice-cleared'));
  return ok;
}
const api={subject,results,review,day,draft,prefs,summary,clearDevice,notes:{guest:['บันทึกการฝึกบนอุปกรณ์นี้','Practice is saved on this device.'],online:['เก็บผลครั้งแรกไว้ในระบบออนไลน์','First results are saved online.'],clear:['ล้างเฉพาะผลในอุปกรณ์นี้','Clear device data only.']}};
if(typeof window!=='undefined') window.MCSStore=api;
if(typeof module!=='undefined')module.exports=api;
})();
