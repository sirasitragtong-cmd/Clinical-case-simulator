(function(){
'use strict';
const scriptFile=document.currentScript?.src||document.baseURI;
const catalogueUrl=new URL('./case-catalogue.json',scriptFile).href;
let publicRequest;
const html=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function safeUrl(raw){try{const u=new URL(raw);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}}
function pages(v){return Array.isArray(v)?v.join(', '):String(v||'');}
function sourceQuestionIndex(source){
 const index=source.questionIndex;
 if(!index?.chapters?.length)return '';
 const chapters=index.chapters.map(chapter=>{
   const entries=chapter.rows.map(row=>`<li>หน้า PDF ${html(row.page)} · ${html(row.items)}</li>`).join('');
   return `<details><summary>บทที่ ${html(chapter.number)} · ${html(chapter.count)} ข้อในเล่ม</summary><ul>${entries}</ul></details>`;
 }).join('');
 return `<details class="cr-coverage"><summary>ดัชนีเลขข้อใน ${html(source.title)} · ${html(index.total)} ข้อ</summary><p>เลือกบทเพื่อค้นเลขข้อและหน้า PDF ของเอกสารเดิม จำนวนร่างฝึกที่เขียนใหม่แสดงในคลังด้านล่าง</p>${chapters}</details>`;
}
function refs(list=[]){return list.length?`<ul class="cr-refs">${list.map(r=>`<li>${safeUrl(r.url)?`<a href="${html(safeUrl(r.url))}" rel="noopener noreferrer" target="_blank">${html(r.title||'เปิดแหล่งอ้างอิง')}</a>`:html(r.title||'แหล่งอ้างอิง')}${r.locator?` <small>· ${html(r.locator)}</small>`:''}</li>`).join('')}</ul>`:'<p>ยังไม่มีแหล่งอ้างอิงที่ผูกกับหัวข้อนี้</p>'}
function evidence(s){const notes=Array.isArray(s.issues)?s.issues:[];return `<div class="cr-evidence"><strong>บันทึกสำหรับผู้เขียนและผู้ตรวจ</strong><p>ร่างที่เขียนขึ้นใหม่พร้อมเฉลยที่เสนอนี้ใช้เพื่อฝึกหลังผ่านการตรวจเท่านั้น ห้ามนำเข้าสนามแข่งขันทุกประเภท</p>${s.clinicalNote?`<p>${html(s.clinicalNote)}</p>`:''}${notes.length?`<ul>${notes.map(x=>`<li>${html(x)}</li>`).join('')}</ul>`:''}<h4>แหล่งข้อมูลประกอบการตรวจ</h4>${refs(s.refs)}</div>`}
async function loadPublic(){
 if(!publicRequest)publicRequest=fetch(catalogueUrl,{credentials:'same-origin',cache:'no-cache'}).then(async r=>{if(!r.ok)throw Error('เปิดสารบัญกรณีศึกษาไม่ได้');const d=await r.json();if(!Array.isArray(d.cases)||!Array.isArray(d.sources))throw Error('สารบัญยังไม่พร้อมใช้งาน');return d}).catch(err=>{publicRequest=null;throw err});
 return publicRequest;
}
let instanceCount=0;
let onlineSignedIn=null;
window.addEventListener('mcs-online-state',event=>{
 if(typeof event.detail?.signedIn==='boolean')onlineSignedIn=event.detail.signedIn;
});
const skillNames={
 "adverse_effect": "อาการไม่พึงประสงค์",
 "calculation": "คำนวณ",
 "clinical_reasoning": "ให้เหตุผลทางคลินิก",
 "contraindication": "ประเมินข้อห้ามใช้",
 "counseling": "ให้คำปรึกษา",
 "disease_assessment": "ประเมินโรค",
 "drug_interaction": "ตรวจอันตรกิริยาระหว่างยา",
 "drug_selection": "เลือกยา",
 "history_taking": "ซักประวัติ",
 "medication_reconciliation": "ทวนสอบรายการยา",
 "medication_safety": "ทบทวนความปลอดภัยด้านยา",
 "monitoring": "ติดตามผล",
 "patient_assessment": "ประเมินผู้ป่วย",
 "risk_assessment": "ประเมินความเสี่ยง",
 "treatment_selection": "เลือกการรักษา",
 "triage": "คัดกรองและส่งต่อ"
};
window.MCSCaseSkillName = code => skillNames[code] || code;
class CaseLibrary extends HTMLElement {

 connectedCallback(){
  if(this.started)return;
  this.started=true;
  this.staff=this.getAttribute('context')==='staff';
  this.mode=this.staff?'browse':'practice';
  this.page=1;this.perPage=10;this.source='';this.topic='';this.filter='';this.query='';
  this.instance='cr-'+(++instanceCount);
  this.completed=new Set();this.hostProgress=false;
  this.progressListener=e=>this.setHostProgress(e.detail);
  this.renderShell();this.bind();this.load();
  if(!this.staff){
   window.addEventListener('mcs:reading-progress',this.progressListener);
   this.syncErrorListener=e=>{
    if(!this.demos?.some(d=>d.id===e.detail?.exerciseId))return;
    const message=this.querySelector('[data-cr-sync]');
    if(message){message.hidden=false;message.textContent='แสดงผลการฝึกในหน้านี้แล้ว แต่ยังบันทึกเข้าบัญชีไม่ได้';}
   };
   window.addEventListener('mcs:reading-sync-error',this.syncErrorListener);
  }
 }
 disconnectedCallback(){
  window.removeEventListener('mcs:reading-progress',this.progressListener);
  if(this.syncErrorListener)window.removeEventListener('mcs:reading-sync-error',this.syncErrorListener);
  this.started=false;
 }
 renderShell(){
  this.classList.add('cr-library');
  const localStaff=this.staff&&document.getElementById('device-banner');
  const tab=(mode,label)=>`<button type="button" id="${this.instance}-${mode}-tab" role="tab" aria-controls="${this.instance}-${mode}" data-cr-mode="${mode}">${label} <span class="cr-qty" data-cr-total="${mode}"></span></button>`;
  this.innerHTML=`<section class="cr-shell" aria-label="คลังกรณีศึกษา">
    <header class="cr-title"><h2>${this.staff?'คลังร่างสำหรับผู้สอน':'คลังกรณีศึกษา'}</h2><p>${this.staff?'เลือกต้นแบบข้อสอบที่เขียนใหม่ ตรวจหลักฐาน แล้วนำไปสร้างและแก้ไขข้อสอบของคุณ':'เลือกเคสผู้ป่วยสมมติ ตัดสินใจในบทบาทเภสัชกร แล้วตรวจเหตุผลกับแหล่งอ้างอิงหลังส่งคำตอบ'}</p></header>
    ${localStaff?'<p class="cr-hint">พื้นที่ทดลองบนอุปกรณ์นี้ ร่างที่นำเข้าจะบันทึกไว้ในเบราว์เซอร์นี้</p>':''}
    <p class="cr-load" data-cr-loading role="status">กำลังเปิดคลัง…</p>
    ${this.staff?'':`<div class="cr-tabs" aria-label="เลือกส่วนของคลัง" role="tablist" hidden>${tab('practice','ฝึกตัดสินใจ')}${tab('browse','ค้นหัวข้อ')}</div>`}
    <section id="${this.instance}-practice" class="cr-demo" data-cr-panel="practice" ${this.staff?'':`role="tabpanel" aria-labelledby="${this.instance}-practice-tab"`} hidden></section>
    <section id="${this.instance}-browse" class="cr-browse" data-cr-panel="browse" ${this.staff?'':`role="tabpanel" aria-labelledby="${this.instance}-browse-tab"`} hidden>
      <div class="cr-search"><label>ค้นในคลัง<input type="search" data-cr-search placeholder="เช่น ยากันชัก หัวใจ หรือชื่อเอกสาร"></label><button type="button" data-cr-clear-search hidden>ล้างคำค้น</button></div>
      <div class="cr-controls"><label>เอกสาร<select data-cr-source></select></label><label>หัวข้อ<select data-cr-topic></select></label><label>การตรวจหลักฐาน<select data-cr-status><option value="">ทุกสถานะ</option><option value="supported">เทียบหลักฐานแล้ว</option><option value="needs-review">ต้องทบทวนเพิ่ม</option></select></label></div>
      <div class="cr-results-bar"><p class="cr-count" role="status" tabindex="-1"></p><button type="button" data-cr-clear-all hidden>ล้างตัวกรอง</button></div>
      <div data-cr-list></div>
      <nav class="cr-pages" aria-label="หน้าผลการค้นหา" hidden><button type="button" data-cr-prev>ก่อนหน้า</button><label>หน้า <select data-cr-page aria-label="เลือกหน้าผลการค้นหา"></select></label><button type="button" data-cr-more>ถัดไป</button></nav>
      <div class="cr-sources" data-cr-coverage></div>
    </section></section>`;
 }
 bind(){
  this.querySelector('[data-cr-search]').addEventListener('input',e=>{this.query=e.target.value;this.changed()});
  for(const [selector,field] of [['source','source'],['topic','topic'],['status','filter']]){
   this.querySelector('[data-cr-'+selector+']').addEventListener('change',e=>{this[field]=e.target.value;this.changed()});
  }
  this.querySelector('[data-cr-page]').addEventListener('change',e=>this.go(Number(e.target.value)));
  this.querySelector('[role=tablist]')?.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
   e.preventDefault();
   const mode=e.key==='Home'?'practice':e.key==='End'?'browse':this.mode==='practice'?'browse':'practice';
   this.switchMode(mode);this.querySelector('[data-cr-mode="'+mode+'"]').focus();
  });
  this.onclick=e=>{
   const b=e.target.closest('button');if(!b||!this.contains(b))return;
   if(b.dataset.crMode)return this.switchMode(b.dataset.crMode);
   if(b.dataset.crPracticeCase){
    const index=this.demos?.findIndex(d=>d.caseId===b.dataset.crPracticeCase);
    if(index>=0){
     this.switchMode('practice');
     const card=this.querySelector('[data-cr-demo-card="'+index+'"]');
     card.open=true;card.querySelector('summary').focus();
    }
    return;
   }
   if(b.hasAttribute('data-cr-reload'))return this.load();
   if(b.hasAttribute('data-cr-clear-search')||b.hasAttribute('data-cr-clear-all')){
    this.query='';const input=this.querySelector('[data-cr-search]');input.value='';
    if(b.hasAttribute('data-cr-clear-all')){
     this.source='';this.topic='';this.filter='';
     this.querySelectorAll('.cr-controls select').forEach(s=>{s.value=''});
    }
    this.changed();input.focus();return;
   }
   if(b.hasAttribute('data-cr-more'))return this.go(this.page+1);
   if(b.hasAttribute('data-cr-prev'))return this.go(this.page-1);
   if(b.hasAttribute('data-cr-detail'))return this.open(b);
   if(b.hasAttribute('data-cr-import'))return this.importDraft(b);
   if(b.hasAttribute('data-cr-next-demo'))return this.nextDemo(Number(b.closest('[data-cr-demo-card]').dataset.crDemoCard));
   if(b.hasAttribute('data-cr-variant')){
    const card=b.closest('[data-cr-demo-card]'),index=Number(card.dataset.crDemoCard);
    const formCount=1+this.demos[index].variants.length;
    card.dataset.form=String((Number(card.dataset.form||0)+1)%formCount);
    this.drawDemonstration(card,index);card.querySelector('legend')?.scrollIntoView({block:'nearest'});
    card.querySelector('input')?.focus();return;
   }
   if(b.hasAttribute('data-cr-demo-reset')){
    const card=b.closest('[data-cr-demo-card]');this.drawDemonstration(card,Number(card.dataset.crDemoCard));
    card.querySelector('input')?.focus();
   }
  };
  this.onsubmit=e=>{
   const form=e.target.closest('[data-cr-demo-form]');if(!form)return;
   e.preventDefault();this.submitDrill(form);
  };
 }
 switchMode(mode){
  if(this.staff)mode='browse';
  this.mode=mode;
  this.querySelectorAll('[data-cr-panel]').forEach(p=>{p.hidden=p.dataset.crPanel!==mode});
  this.querySelectorAll('[data-cr-mode]').forEach(b=>{
   const on=b.dataset.crMode===mode;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;
  });
 }
 async load(){
  const loading=this.querySelector('[data-cr-loading]');loading.hidden=false;loading.textContent='กำลังเปิดคลัง…';
  try{
   const data=await loadPublic();if(!this.isConnected)return;
   this.sourceRows=data.sources;this.sources=new Map(data.sources.map(s=>[String(s.id),String(s.title||s.name||s.id)]));
   this.rows=data.cases.map(c=>({...c,id:String(c.id),sourceId:String(c.sourceId||'')}));
   if(this.staff){
    const {cases}=await window.MCS.api('/api/staff/source-cases');
    const available=new Map(cases.map(c=>[c.id,c]));
    this.rows=this.rows.map(c=>({...c,...available.get(c.id),refs:c.refs||[],available:available.has(c.id)}));
   }
   this.querySelector('[data-cr-source]').innerHTML='<option value="">ทุกเอกสาร</option>'+[...this.sources].map(([id,name])=>`<option value="${html(id)}">${html(name)}</option>`).join('');
   const topics=[...new Set(this.rows.map(c=>c.topic).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'th'));
   this.querySelector('[data-cr-topic]').innerHTML='<option value="">ทุกหัวข้อ</option>'+topics.map(t=>`<option value="${html(t)}">${html(t)}</option>`).join('');
   if(!this.staff){
    this.attachDemonstrations(data);
    this.querySelector('[data-cr-total="practice"]').textContent=this.demos.length;
    this.querySelector('[data-cr-total="browse"]').textContent=this.rows.length;
    this.querySelector('.cr-tabs').hidden=false;
    if(!this.demos.length)this.mode='browse';
   }
   this.draw();this.switchMode(this.mode);loading.hidden=true;
  }catch(err){loading.innerHTML=`${html(err.message||'เปิดคลังไม่สำเร็จ')} <button type="button" data-cr-reload>ลองอีกครั้ง</button>`}
 }
 changed(){this.page=1;this.draw()}
 go(page){
  this.page=Math.max(1,Math.min(this.pageCount,page));this.draw();
  this.querySelector('.cr-count').focus();
 }

 attachDemonstrations(data){
  this.demos=(Array.isArray(data.demonstrations)?data.demonstrations:[]).filter(d=>typeof d?.id==='string'&&typeof d.title==='string'&&typeof d.prompt==='string'&&Array.isArray(d.options)&&d.options.length>=2&&Number.isInteger(d.correct)&&d.correct>=0&&d.correct<d.options.length&&d.options.every(o=>typeof o.text==='string'&&typeof o.feedback==='string'));
  const userId=window.MCS?.state?.user?.id||'anonymous';
  if(data.clinicalBankVersion!==2)throw Error('กำลังปรับปรุงชุดข้อสอบ กรุณาลองเปิดคลังอีกครั้ง');
  this.storageKey='mcs.clinical.tab.v2.'+userId;
  if(!this.hostProgress)this.restoreTabProgress();
  const group=this.querySelector('.cr-demo');
  group.innerHTML=`<div class="cr-drill-head"><div><h3>ฝึกตัดสินใจทีละเคส</h3><p>ข้อสอบตัวอย่างเขียนใหม่จากทักษะในเอกสารต้นทาง ส่งคำตอบแต่ละเคสเพื่อดูเฉลยและเหตุผล รุ่นนี้ใช้ซ้อมก่อนการตรวจรับสำหรับสอบเก็บคะแนน</p></div><div class="cr-progress"><strong data-cr-done></strong><progress data-cr-meter aria-label="จำนวนเคสที่ทำแล้ว"></progress><small data-cr-scope></small></div></div><div class="cr-deck"></div>`;
  const deck=group.querySelector('.cr-deck');
  const notice=document.createElement('p');notice.dataset.crSync='';notice.hidden=true;notice.className='cr-hint';notice.setAttribute('role','status');deck.before(notice);
  this.demos.forEach((d,i)=>{
   const card=document.createElement('details');card.dataset.crDemoCard=String(i);card.setAttribute('name',this.instance+'-drill');
   this.drawDemonstration(card,i);deck.append(card);
  });
  if(!this.demos.length)deck.textContent='ยังไม่มีเคสพร้อมให้ฝึก';
  group.addEventListener('toggle',e=>{
   const card=e.target;if(!card.matches('[data-cr-demo-card]')||!card.open)return;
   for(const other of deck.children)if(other!==card)other.open=false;
  },true);
  this.updateProgress();
  window.dispatchEvent(new CustomEvent('mcs:reading-ready'));
 }
 setHostProgress(detail){
  if(!detail||!Array.isArray(detail.completedIds))return;
  const signedIn=typeof detail.signedIn==='boolean'?detail.signedIn:onlineSignedIn;
  if(signedIn===false||(signedIn===null&&!detail.completedIds.length&&!this.hostProgress)){
   this.hostProgress=false;this.waitingForAccount=false;this.restoreTabProgress();this.updateProgress();return;
  }
  this.hostProgress=true;this.waitingForAccount=detail.available===false;
  const notice=this.querySelector('[data-cr-sync]');if(notice)notice.hidden=true;
  this.completed=new Set(detail.completedIds.filter(id=>typeof id==='string'));
  this.updateProgress();
 }
 restoreTabProgress(){
  if(!this.storageKey||!this.demos)return;
  this.completed=new Set();
  try{
   const stored=JSON.parse(sessionStorage.getItem(this.storageKey)||'[]');
   if(Array.isArray(stored))this.completed=new Set(stored.filter(id=>this.demos.some(d=>d.id===id)));
  }catch{}
 }
 updateProgress(){
  if(!this.demos)return;
  const done=this.demos.filter(d=>this.completed.has(d.id)).length,total=this.demos.length;
  const group=this.querySelector('.cr-demo'),counter=group.querySelector('[data-cr-done]');if(!counter)return;
  counter.textContent=done===total&&total?`ทำครบ ${total} ข้อแล้ว`:`ทำแล้ว ${done} จาก ${total} ข้อ`;
  const meter=group.querySelector('progress');meter.max=Math.max(1,total);meter.value=done;
  group.querySelector('[data-cr-scope]').textContent=this.waitingForAccount?'ยังตรวจผลจากบัญชีไม่ได้':this.hostProgress?'ประวัติเคสฝึกในบัญชี':'ประวัติเคสฝึกในแท็บนี้';
  group.querySelectorAll('[data-cr-demo-card]').forEach(card=>{
   const i=Number(card.dataset.crDemoCard),complete=this.completed.has(this.demos[i].id);
   card.classList.toggle('cr-done',complete);
   const status=card.querySelector('[data-cr-marker]');status.textContent=complete?'✓':String(i+1);
   const text=card.querySelector('[data-cr-card-state]');text.textContent=complete?'ทำแล้ว':'';
  });
 }
 activeForm(card,index){
  const base=this.demos[index],variant=base.variants?.[Number(card.dataset.form||0)-1];
  return variant?{...base,...variant,id:base.id}:base;
 }
 drawDemonstration(card,index){
  const d=this.activeForm(card,index),source=this.sources.get(String(d.sourceId))||d.sourceId;
  const complete=this.completed.has(d.id);card.classList.toggle('cr-done',complete);
  card.innerHTML=`<summary><span class="cr-marker" data-cr-marker aria-hidden="true">${complete?'✓':index+1}</span><span>${html(d.title)}<small class="cr-card-state" data-cr-card-state>${complete?'ทำแล้ว':''}</small></span><span class="cr-chevron" aria-hidden="true"></span></summary><form data-cr-demo-form>
    <fieldset><legend>${html(d.prompt)}</legend>${d.options.map((o,i)=>`<label class="cr-demo-choice"><input type="radio" name="choice" value="${i}" required><span>${html(o.text)}</span></label>`).join('')}</fieldset>
    <div data-cr-demo-feedback tabindex="-1" role="status" hidden></div>
    <div class="cr-actions"><button class="cr-primary" type="submit">ตรวจคำตอบ</button><button type="button" class="cr-primary" data-cr-next-demo hidden>ข้อถัดไป</button>${d.variants?.length?'<button type="button" data-cr-variant hidden>ลองโจทย์ใหม่ในหัวข้อนี้</button>':''}<button type="button" data-cr-demo-reset hidden>ลองอีกครั้ง</button></div>
    <p class="cr-meta">${html(source)}${pages(d.pages)?' · หน้า PDF '+html(pages(d.pages)):''}</p></form>`;
 }
 submitDrill(form){
  const card=form.closest('[data-cr-demo-card]'),item=this.activeForm(card,Number(card.dataset.crDemoCard));
  const selected=form.querySelector('input:checked');if(!selected||selected.disabled)return;
  const index=Number(selected.value),choice=item.options[index];if(!choice)return;
  const out=form.querySelector('[data-cr-demo-feedback]'),correct=index===item.correct;
  out.classList.toggle('cr-revisit',!correct);
  const best=item.options[item.correct];
  out.innerHTML=`<strong>${correct?'ตอบถูก':'คำตอบนี้ยังไม่เหมาะที่สุด'}</strong><p>${html(choice.feedback)}</p>${correct?'':`<p><strong>คำตอบที่เหมาะที่สุด</strong> ${html(best.text)}</p><p>${html(best.feedback)}</p>`}${item.refs?.length?`<details><summary>เปิดแหล่งอ้างอิง</summary>${refs(item.refs)}</details>`:''}`;
  out.hidden=false;form.querySelectorAll('input').forEach(i=>i.disabled=true);
  form.querySelector('[type=submit]').hidden=true;form.querySelector('[data-cr-demo-reset]').hidden=false;
  const variantButton=form.querySelector('[data-cr-variant]');if(variantButton)variantButton.hidden=false;
  this.completed.add(item.id);
  if(!this.hostProgress){try{sessionStorage.setItem(this.storageKey,JSON.stringify([...this.completed]))}catch{}}
  this.updateProgress();
  form.querySelector('[data-cr-next-demo]').hidden=this.demos.every(d=>this.completed.has(d.id));
  out.focus();
  window.dispatchEvent(new CustomEvent('mcs:reading-complete',{detail:{exerciseId:item.id,clinicalBankVersion:2}}));
 }
 nextDemo(index){
  const ordered=[...this.demos.keys()].map(i=>(index+1+i)%this.demos.length);
  const next=ordered.find(i=>!this.completed.has(this.demos[i].id));if(next===undefined)return;
  const card=this.querySelector('[data-cr-demo-card="'+next+'"]');card.open=true;card.querySelector('summary').focus();
 }

 draw(){
  const term=this.query.trim().normalize('NFKC').toLocaleLowerCase('th-TH');
  const status=c=>c.verification==='needs-review'||c.status==='needs-review'?'needs-review':'supported';
  const rows=this.rows.filter(c=>{
   if(this.source&&c.sourceId!==this.source||this.topic&&c.topic!==this.topic||this.filter&&status(c)!==this.filter)return false;
   const text=[c.id,c.title,c.topic,c.skill,skillNames[c.skill],c.sourceUnit,this.sources.get(c.sourceId)].join(' ').normalize('NFKC').toLocaleLowerCase('th-TH');
   return !term||text.includes(term);
  });
  this.pageCount=Math.max(1,Math.ceil(rows.length/this.perPage));
  this.page=Math.min(this.page,this.pageCount);
  const start=(this.page-1)*this.perPage,end=Math.min(rows.length,start+this.perPage);
  this.querySelector('.cr-count').textContent=rows.length?`แสดง ${start+1}–${end} จาก ${rows.length} หัวข้อ`:'ไม่พบหัวข้อที่ตรงกัน';
  this.querySelector('[data-cr-clear-search]').hidden=!this.query;
  this.querySelector('[data-cr-clear-all]').hidden=!(this.query||this.source||this.filter||this.topic);
  this.querySelector('.cr-pages').hidden=this.pageCount===1;
  const pageSelect=this.querySelector('[data-cr-page]');
  pageSelect.innerHTML=Array.from({length:this.pageCount},(_,i)=>`<option value="${i+1}" ${i+1===this.page?'selected':''}>${i+1} / ${this.pageCount}</option>`).join('');
  this.querySelector('[data-cr-prev]').disabled=this.page===1;
  this.querySelector('[data-cr-more]').disabled=this.page===this.pageCount;
  if(this.coverageSource!==this.source){this.drawCoverage();this.coverageSource=this.source;}
  this.querySelector('[data-cr-list]').innerHTML=rows.slice(start,end).map(c=>{
   const source=this.sources.get(c.sourceId)||c.sourceUnit||'เอกสารต้นทาง',loc=pages(c.pages);
   const citations=Array.isArray(c.refs)?c.refs.filter(r=>safeUrl(r?.url)):[];
   const check=status(c)==='needs-review';
   return `<article class="cr-row" data-cr-id="${html(c.id)}"><div class="cr-row-main"><p class="cr-topic">${html(c.topic||'กรณีศึกษา')}</p><h3>${html(c.title||'หัวข้อกรณีศึกษา')}</h3><p class="cr-meta">${html(source)}${loc?` · หน้า PDF ${html(loc)}`:''}</p>
    <div class="cr-row-footer"><small class="cr-state${check?' cr-check':''}">${check?'ต้องทบทวนหลักฐาน':'เทียบหลักฐานแล้ว · รอผู้เชี่ยวชาญ'}</small>${!this.staff&&this.demos?.some(d=>d.caseId===c.id)?`<button type="button" data-cr-practice-case="${html(c.id)}">ลองข้อสอบจากหัวข้อนี้</button>`:''}${this.staff&&c.available?'<button type="button" data-cr-detail aria-expanded="false">เปิดร่างและตรวจทาน</button>':''}</div>
    <details class="cr-row-refs"><summary>ทักษะและแหล่งที่มา</summary>${c.skill?`<p>ทักษะ · ${html(skillNames[c.skill]||c.skill)}</p>`:''}${c.sourceUnit&&c.sourceUnit!==source?`<p>ส่วนต้นทาง · ${html(c.sourceUnit)}</p>`:''}${refs(citations)}</details></div><div class="cr-detail" data-cr-body hidden></div></article>`;
  }).join('')||'<p class="cr-hint">ลองค้นด้วยชื่อโรค ทักษะ หรือชื่อเอกสารสั้น ๆ หรือล้างตัวกรองเพื่อดูหัวข้อทั้งหมด</p>';
 }

 drawCoverage(){
  const coverage=this.querySelector('[data-cr-coverage]');
  const records=this.sourceRows.filter(s=>!this.source||s.id===this.source);
  coverage.innerHTML=`<details class="cr-coverage"><summary>ขอบเขตการอ่านและจำนวนหัวข้อแยกตามเอกสาร</summary>${records.map(s=>{const n=this.rows.filter(r=>r.sourceId===s.id).length;const refs=Array.isArray(s.referenceSections)?s.referenceSections:[];const unavailable=Array.isArray(s.unreadablePages)?s.unreadablePages:[];return `<section><h4>${html(s.title||s.id)} · ${n.toLocaleString('th-TH')} หัวข้อ</h4>${s.coverageNote?`<p>${html(s.coverageNote)}</p>`:''}${refs.length?`<ul>${refs.map(x=>`<li>หน้า ${html(pages(x.pages))} · ${html(x.topic||'เอกสารประกอบ')}${x.reason?' · '+html(x.reason):''}</li>`).join('')}</ul>`:''}${unavailable.length?`<p><strong>หน้าที่ยังตรวจไม่ได้</strong> · ${html(unavailable.map(x=>typeof x==='object'?[pages(x.pages||x.page),x.reason].filter(Boolean).join(' · '):x).join(', '))}</p>`:''}</section>`}).join('')}</details>`;
  coverage.insertAdjacentHTML('beforeend',records.map(sourceQuestionIndex).join(''));
 }
 async open(button){
  const article=button.closest('[data-cr-id]'),id=article.dataset.crId,target=article.querySelector('[data-cr-body]');
  if(!target.hidden){target.hidden=true;button.setAttribute('aria-expanded','false');return}
  button.disabled=true;button.setAttribute('aria-expanded','true');target.hidden=false;target.textContent='กำลังเปิดร่าง…';
  try{
    const {case:c}=await window.MCS.api('/api/staff/source-cases/'+encodeURIComponent(id));
    const hasSelected=c.correct!==null&&Number.isInteger(c.correct)&&Boolean(c.options[c.correct]);
    target.innerHTML=`<h4>โจทย์ที่เขียนขึ้นใหม่ · ฉบับร่าง</h4><p>${html(c.prompt||'ผู้เขียนต้องร่างโจทย์จากหัวข้อนี้ก่อน')}</p>${c.options.length?`<ol class="cr-options">${c.options.map(o=>`<li><strong>${html(o.text||'รอระบุตัวเลือก')}</strong>${o.rationale?`<p>${html(o.rationale)}</p>`:''}</li>`).join('')}</ol>`:''}<p class="cr-hint">${hasSelected?`เฉลยที่เสนอเพื่ออภิปราย · ตัวเลือก ${c.correct+1}`:'ยังไม่มีเฉลยที่สรุปได้'}${c.verification!=='supported'?' · การนำเข้าจะเว้นเฉลยไว้ให้ผู้เขียนพิจารณา':''}</p>${evidence(c)}<div class="cr-actions"><button type="button" data-cr-import>นำเข้าเป็นร่าง</button><a data-cr-design href="#${window.MCS.state.user?.role==='teacher'?'teacher':'admin'}/new-from-source/${encodeURIComponent(c.id)}">ใช้หัวข้อนี้ออกข้อสอบใหม่</a></div><p class="cr-feedback" role="status"></p>`;
  }catch(err){target.textContent=err.message||'เปิดร่างไม่ได้'}finally{button.disabled=false}
 }
 async importDraft(button){
  const article=button.closest('[data-cr-id]'),out=article.querySelector('.cr-feedback');button.disabled=true;
  try{
   const r=await window.MCS.api('/api/staff/source-cases/'+encodeURIComponent(article.dataset.crId)+'/import',{});
   if(!r.id)throw Error('ไม่ได้รับรหัสร่างจากระบบ');
   out.textContent=r.created?'บันทึกร่างเรียบร้อย':'เปิดร่างที่เคยนำเข้าไว้';
   window.MCS.toast(out.textContent);
   window.MCS.navigate((window.MCS.state.user?.role==='teacher'?'teacher':'admin')+'/edit/'+encodeURIComponent(r.id));
  }catch(err){out.textContent=err.message||'นำเข้าร่างไม่ได้'}finally{button.disabled=false}
 }
}
customElements.define('mcs-case-library',CaseLibrary);
window.MCSCaseEvidence=evidence;
})();
