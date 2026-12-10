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
  this.classList.add('cr-library');
  if(!this.staff){this.showTopics();return}
  this.page=1;this.perPage=10;this.source='';this.topic='';this.filter='';this.query='';
  this.renderStaff();this.bind();this.load();
 }
 disconnectedCallback(){this.started=false}
 async showTopics(){
  this.innerHTML='<section class="cr-shell"><h2>เลือกหัวข้อฝึก</h2><p role="status">กำลังเปิดหัวข้อ…</p></section>';
  const status=this.querySelector('[role=status]');
  try{
   if(!publicRequest)publicRequest=fetch(catalogueUrl,{credentials:'same-origin',cache:'no-cache'}).then(async response=>{
    if(!response.ok)throw Error('เปิดรายการหัวข้อไม่ได้');
    const data=await response.json();
    if(!Array.isArray(data.topics)||!data.topics.length)throw Error('ยังไม่มีหัวข้อพร้อมเปิดฝึก');
    return data.topics.filter(t=>typeof t.title==='string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(t.id));
   }).catch(error=>{publicRequest=null;throw error});
   const topics=await publicRequest;
   if(!this.isConnected)return;
   const target=document.getElementById('device-banner')?'../':this.closest('#mcs-catalog-entry')?'':'https://sirasitragtong-cmd.github.io/Clinical-case-simulator/clinical-practice/';
   const links=topics.map(t=>`<a class="cr-training-topic" data-cr-training-topic="${html(t.id)}" href="${target}#training/${html(t.id)}"><span>${html(t.title)}</span><span aria-hidden="true">›</span></a>`).join('');
   this.innerHTML=`<nav class="cr-shell" aria-label="หัวข้อสำหรับเริ่มฝึก"><h2>เลือกหัวข้อฝึก</h2><p>เลือกหัวข้อเพื่อเริ่มรอบฝึกในบทบาทเภสัชกร</p><div class="cr-topic-grid">${links}</div></nav>`;
  }catch(error){status.textContent=error.message||'เปิดรายการหัวข้อไม่ได้';const button=document.createElement('button');button.type='button';button.textContent='ลองอีกครั้ง';button.onclick=()=>this.showTopics();status.after(button)}
 }
 renderStaff(){
  this.innerHTML=`<section class="cr-shell" aria-label="คลังร่างสำหรับผู้สอน"><header class="cr-title"><h2>คลังร่างสำหรับผู้สอน</h2><p>เลือกหัวข้อต้นแบบ ตรวจแหล่งอ้างอิง แล้วออกข้อสอบใหม่สำหรับผู้เรียน</p></header>
   <p class="cr-load" data-cr-loading role="status">กำลังเปิดคลังของผู้สอน…</p>
   <section class="cr-browse" data-cr-panel="browse" hidden>
    <div class="cr-search"><label>ค้นในคลังผู้สอน<input type="search" data-cr-search placeholder="ค้นด้วยโรค ทักษะ หรือเอกสาร"></label><button type="button" data-cr-clear-search hidden>ล้างคำค้น</button></div>
    <div class="cr-controls"><label>เอกสาร<select data-cr-source></select></label><label>หัวข้อ<select data-cr-topic></select></label><label>การตรวจหลักฐาน<select data-cr-status><option value="">ทุกสถานะ</option><option value="supported">เทียบหลักฐานแล้ว</option><option value="needs-review">ต้องทบทวนเพิ่ม</option></select></label></div>
    <div class="cr-results-bar"><p class="cr-count" role="status" tabindex="-1"></p><button type="button" data-cr-clear-all hidden>ล้างตัวกรอง</button></div><div data-cr-list></div>
    <nav class="cr-pages" aria-label="หน้าผลการค้นหา" hidden><button type="button" data-cr-prev>ก่อนหน้า</button><label>หน้า <select data-cr-page aria-label="เลือกหน้าผลการค้นหา"></select></label><button type="button" data-cr-more>ถัดไป</button></nav><div class="cr-sources" data-cr-coverage></div>
   </section></section>`;
 }
 bind(){
  this.querySelector('[data-cr-search]').addEventListener('input',e=>{this.query=e.target.value;this.changed()});
  for(const [selector,field] of [['source','source'],['topic','topic'],['status','filter']])
   this.querySelector('[data-cr-'+selector+']').addEventListener('change',e=>{this[field]=e.target.value;this.changed()});
  this.querySelector('[data-cr-page]').addEventListener('change',e=>this.go(Number(e.target.value)));
  this.onclick=e=>{
   const b=e.target.closest('button');if(!b||!this.contains(b))return;
   if(b.hasAttribute('data-cr-reload'))return this.load();
   if(b.hasAttribute('data-cr-clear-search')||b.hasAttribute('data-cr-clear-all')){
    this.query='';const input=this.querySelector('[data-cr-search]');input.value='';
    if(b.hasAttribute('data-cr-clear-all')){this.source='';this.topic='';this.filter='';this.querySelectorAll('.cr-controls select').forEach(s=>{s.value=''})}
    this.changed();input.focus();return;
   }
   if(b.hasAttribute('data-cr-more'))return this.go(this.page+1);
   if(b.hasAttribute('data-cr-prev'))return this.go(this.page-1);
   if(b.hasAttribute('data-cr-detail'))return this.open(b);
   if(b.hasAttribute('data-cr-import'))return this.importDraft(b);
  };
 }
 async load(){
  const loading=this.querySelector('[data-cr-loading]');loading.hidden=false;loading.textContent='กำลังเปิดคลังของผู้สอน…';
  try{
   const data=await window.MCS.api('/api/staff/source-cases');if(!this.isConnected)return;
   if(!data.cases.length){
    loading.innerHTML=`คลังต้นแบบฉบับเต็มอยู่ในพื้นที่อาจารย์ที่เชื่อมกับเซิร์ฟเวอร์ · <a href="#${window.MCS.state.user?.role==='teacher'?'teacher':'admin'}/new">เขียนข้อสอบใหม่จากหน้าว่าง</a>`;
    return;
   }
   this.rows=data.cases;this.sourceRows=data.sources;this.sources=new Map(data.sources.map(s=>[s.id,s.title]));
   this.querySelector('[data-cr-source]').innerHTML='<option value="">ทุกเอกสาร</option>'+[...this.sources].map(([id,name])=>`<option value="${html(id)}">${html(name)}</option>`).join('');
   const topics=[...new Set(this.rows.map(c=>c.topic).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'th'));
   this.querySelector('[data-cr-topic]').innerHTML='<option value="">ทุกหัวข้อ</option>'+topics.map(t=>`<option value="${html(t)}">${html(t)}</option>`).join('');
   this.draw();this.querySelector('[data-cr-panel=browse]').hidden=false;loading.hidden=true;
  }catch(err){loading.innerHTML=`${html(err.message||'เปิดคลังผู้สอนไม่สำเร็จ')} <button type="button" data-cr-reload>ลองอีกครั้ง</button>`}
 }
 changed(){this.page=1;this.draw()}
 go(page){
  this.page=Math.max(1,Math.min(this.pageCount,page));this.draw();
  this.querySelector('.cr-count').focus();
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
    <div class="cr-row-footer"><small class="cr-state${check?' cr-check':''}">${check?'ต้องทบทวนหลักฐาน':'เทียบหลักฐานแล้ว · รอผู้เชี่ยวชาญ'}</small>${this.staff?'<button type="button" data-cr-detail aria-expanded="false">เปิดร่างและตรวจทาน</button>':''}</div>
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
