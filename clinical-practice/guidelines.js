// Fixed, public reading list. Session references are attached only to a submitted review.
(() => {
  'use strict';
  function node(parent,tag,text,cls){
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(text!=null)el.textContent=text;
    parent.append(el);
    return el;
  }
  function original(parent,tag,value){
    const el=node(parent,tag,value);
    el.setAttribute('translate','no');
    el.lang=/[ก-๛]/.test(value)?'th-TH':'en-US';
  }
  const types={"guideline":"แนวทางเวชปฏิบัติ","consensus":"ฉันทามติ","news":"ข่าว","standard":"มาตรฐาน","guidance":"คำแนะนำ","article":"บทความ","dosing":"ขนาดยา","label":"เอกสารกำกับยา","summary":"บทสรุป","statement":"แถลงการณ์"};
  function safe(value){
    try{
      if(typeof value!=='string'||!/^https:\/\/[^\s\\]+$/i.test(value))return null;
      const url=new URL(value);
      return url.protocol==='https:' && !url.username && !url.password ? url : null;
    }catch{return null}
  }
  function external(parent,url,label,title){
    if(!safe(url))return false;
    const a=node(parent,'a',title?label:null,'guide-link');
    if(!title)original(a,'span',label);
    a.setAttribute('href',url);
    a.target='_blank';a.rel='noopener noreferrer';
    a.setAttribute('aria-label',title?label+': '+title+' (เปิดในแท็บใหม่)':'เปิดลิงก์ '+label+' ในแท็บใหม่');
    node(a,'span','↗').setAttribute('aria-hidden','true');
    return true;
  }
  function source(parent,s,labels){
    const article=node(parent,'article',null,'guide-source tier-'+s.tier);
    article.dataset.sourceId=s.sourceId;
    const meta=node(article,'div',null,'guide-meta');
    node(meta,'span',types[s.type]||s.type);
    original(meta,'small',safe(s.links[0]?.url)?.hostname||'');
    original(article,'h3',s.title);
    const publisher=node(article,'p');
    node(publisher,'span',labels.sourceField.th);
    original(publisher,'span',' · '+[s.org,s.journal].filter(Boolean).join(' · '));
    if(s.edition||s.updated){
      const edition=node(article,'p');
      if(s.edition)original(edition,'span',s.edition);
      if(s.updated){
        if(s.edition)edition.append(' · ');
        node(edition,'span','ปรับปรุงล่าสุด');
        original(edition,'span',' '+s.updated);
      }
    }
    const links=node(article,'div',null,'guide-actions');
    for(const {kind,url} of s.links)external(links,url,labels.kinds[kind].th,s.title);
  }
  async function directory(){
    const response=await fetch('./data/guideline-library.json');
    if(!response.ok)throw Error('Library offline');
    const {schema,sources,topics,labels}=await response.json();
    if(schema!=='mcs-guideline-library/2')throw Error('Unexpected format');
    const lookup=new Map(sources.map(s=>[s.sourceId,s]));
    const frag=document.createDocumentFragment();
    const header=node(frag,'header',null,'page-head guide-head');
    const title=node(header,'div');
    node(title,'h1','คลังแนวทางตามหัวข้อ');
    node(title,'p',labels.headerNote.th);
    node(title,'p','บางเว็บไซต์อาจขอยืนยันว่าไม่ใช่บอท หรือเปิดเอกสาร PDF');
    const counts=node(title,'strong','ทั้งหมด '+topics.length+' หัวข้อ · '+lookup.size+' แหล่ง · '+sources.reduce((n,s)=>n+s.links.length,0)+' ลิงก์');
    counts.className='guide-count';
    const list=node(frag,'section',null,'guide-list');
    for(const topic of topics){
      const card=node(list,'details',null,'guide-topic');
      const summary=node(card,'summary');
      original(summary,'span',topic.topic);
      node(summary,'small','แหล่งข้อมูล '+topic.sourceIds.length);
      const rows=topic.sourceIds.map(id=>lookup.get(id));
      for(const tier of ['primary','further','archive']){
        const group=rows.filter(s=>s.tier===tier);
        if(!group.length)continue;
        if(tier!=='primary')node(card,'h2',labels.tiers[tier].th);
        for(const s of group)source(card,s,labels);
      }
    }
    return frag;
  }
  function references(list,items){
    for(const item of items||[]){
      const li=node(list,'li');
      const value=String(item).replace(/\\&/g,'&');
      const raw=text=>{if(text)original(li,'span',text)};
      let start=0;
      for(const m of value.matchAll(/\[([^\]\n]+)\]\((https:\/\/(?:[^\s()]|\([^\s()]*\))+)\)|https:\/\/[^\s<>"\]]+/gi)){
        raw(value.slice(start,m.index));
        let url=m[2]||m[0].replace(/[.,;:!?]+$/,'');
        if(!m[2])while(url.endsWith(')') && url.split(')').length>url.split('(').length)url=url.slice(0,-1);
        if(!external(li,url,m[1]||url))raw(m[0]);
        else if(!m[2])raw(m[0].slice(url.length));
        start=m.index+m[0].length;
      }
      raw(value.slice(start));
    }
  }
  window.MCSGuides=Object.freeze({directory,references});
})();