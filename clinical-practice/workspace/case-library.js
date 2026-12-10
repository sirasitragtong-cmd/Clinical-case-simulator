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
class CaseLibrary extends HTMLElement {
 connectedCallback(){
  if(this.started)return;
  this.started=true;this.size=12;this.source='';this.query='';this.topic='';this.filter='';this.staff=this.getAttribute('context')==='staff';this.selected=null;
  this.renderShell();this.bind();this.load();
 }
 renderShell(){
  this.classList.add('cr-library');
  const explicitLocal=Boolean(document.getElementById('device-banner'));
  this.innerHTML=`<section aria-label="คลังกรณีศึกษา"><div class="cr-title"><div><span class="cr-overline" lang="en-US">CASE LIBRARY</span><h2>${this.staff?'คลังร่างสำหรับตรวจทาน':'คลังหัวข้อกรณีศึกษา'}</h2></div><span class="cr-state">รอตรวจวิชาการ</span></div><p>${this.staff?'เปิดร่างเพื่อตรวจโจทย์ ตัวเลือก เฉลยที่เสนอ เหตุผล และแหล่งอ้างอิง แล้วนำเข้าไปแก้ในสตูดิโอข้อสอบ':'ค้นหัวข้อที่นำมาพัฒนาเป็นข้อฝึก ดูทักษะที่เกี่ยวข้องและเลขหน้าสำหรับกลับไปอ่านต้นทาง'}</p>${this.staff&&explicitLocal?'<p class="cr-hint">เครื่องมือนี้เก็บการแก้ไขเฉพาะเบราว์เซอร์ เนื้อหาตัวอย่างที่เขียนขึ้นใหม่มาพร้อมหน้าเว็บสาธารณะ ห้ามใส่ข้อสอบลับหรือข้อมูลผู้ป่วย</p>':''}<p class="cr-count" role="status">กำลังเปิดสารบัญ…</p><div class="cr-controls" hidden><label>ค้นหัวข้อหรือทักษะ<input type="search" data-cr-search placeholder="ชื่อกรณีศึกษา หัวข้อ หรือทักษะ"></label><label>เอกสารต้นทาง<select data-cr-source><option value="">ทุกเอกสาร</option></select></label><label>หัวข้อ<select data-cr-topic><option value="">ทุกหัวข้อ</option></select></label><label>สถานะ<select data-cr-status><option value="">ทุกสถานะ</option><option value="supported">ตรวจเทียบแหล่งอ้างอิงแล้ว · รอผู้เชี่ยวชาญ</option><option value="needs-review">ต้องทบทวนหลักฐาน</option></select></label></div><div data-cr-coverage></div><div data-cr-list></div><div class="cr-actions"><button type="button" data-cr-more hidden>แสดงเพิ่มเติม</button></div></section>`;
 }
 bind(){
  this.querySelector('[data-cr-search]').addEventListener('input',e=>{this.query=e.target.value;this.changed()});
  this.querySelector('[data-cr-source]').addEventListener('change',e=>{this.source=e.target.value;this.changed()});
  this.querySelector('[data-cr-topic]').addEventListener('change',e=>{this.topic=e.target.value;this.changed()});
  this.querySelector('[data-cr-status]').addEventListener('change',e=>{this.filter=e.target.value;this.changed()});
  this.addEventListener('click',async e=>{
    const b=e.target.closest('button');if(!b||!this.contains(b))return;
    if(b.hasAttribute('data-cr-reload'))return this.load();
    if(b.hasAttribute('data-cr-more')){this.size+=12;return this.draw()}
    if(b.hasAttribute('data-cr-detail'))return this.open(b);
    if(b.hasAttribute('data-cr-import'))return this.importDraft(b);
    if(b.hasAttribute('data-cr-demo-reset')){
      const card=b.closest('[data-cr-demo-card]');this.drawDemonstration(card,Number(card.dataset.crDemoCard));
      card.querySelector('input')?.focus();
    }
  });
  this.addEventListener('submit',event=>{
    const form=event.target.closest('[data-cr-demo-form]');if(!form||!this.contains(form))return;
    event.preventDefault();const card=form.closest('[data-cr-demo-card]');
    const item=this.demos?.[Number(card.dataset.crDemoCard)];
    const selected=form.querySelector('input:checked');if(!item||!selected)return;
    const index=Number(selected.value),choice=item.options[index];if(!choice)return;
    const out=form.querySelector('[data-cr-demo-feedback]');
    const result=document.createElement('strong');result.textContent=index===item.correct?'ตรงกับวิธีอ่านข้อมูลของตัวอย่าง':'ลองทบทวนการอ่านข้อมูล';
    const copy=document.createElement('p');copy.textContent=choice.feedback||'';
    out.replaceChildren(result,copy);
    if(Array.isArray(item.refs)&&item.refs.length){
      const sources=document.createElement('details');
      sources.innerHTML='<summary>อ่านหลักฐานประกอบ</summary>'+refs(item.refs);
      out.append(sources);
    }
    out.hidden=false;
    form.querySelectorAll('input').forEach(i=>{i.disabled=true});
    form.querySelector('button[type=submit]').hidden=true;
    form.querySelector('[data-cr-demo-reset]').hidden=false;
    out.focus();
  });
 }
 drawDemonstration(card,index){
  const d=this.demos[index],source=this.sources.get(String(d.sourceId))||d.sourceId;
  card.innerHTML=`<summary>${html(d.title)}</summary><form data-cr-demo-form><fieldset><legend>${html(d.prompt)}</legend>${d.options.map((o,i)=>`<label class="cr-demo-choice"><input type="radio" name="choice" value="${i}" required><span>${html(o.text)}</span></label>`).join('')}</fieldset><div data-cr-demo-feedback tabindex="-1" role="status" hidden></div><div class="cr-actions"><button type="submit">ดูเหตุผล</button><button type="button" data-cr-demo-reset hidden>ลองอีกครั้ง</button></div><p class="cr-meta">${html(source||'')}${pages(d.pages)?' · หน้า PDF '+html(pages(d.pages)):''}</p></form>`;
 }
 attachDemonstrations(data){
  if(this.staff)return;
  this.demos=(Array.isArray(data.demonstrations)?data.demonstrations:[]).filter(d=>typeof d?.title==='string'&&typeof d.prompt==='string'&&Array.isArray(d.options)&&d.options.length>=2&&Number.isInteger(d.correct)&&d.correct>=0&&d.correct<d.options.length&&d.options.every(o=>typeof o.text==='string'&&typeof o.feedback==='string'));
  if(!this.demos.length)return;
  const group=document.createElement('section');group.className='cr-demo';
  group.innerHTML='<p class="cr-overline">READING PRACTICE</p><h3>ลองอ่านเคส</h3><p>เปิดตัวอย่างเพื่อฝึกแยกข้อเท็จจริง ตรวจคุณภาพข้อมูล และพิจารณาแหล่งอ้างอิง เลือกคำตอบแล้วดูเหตุผลได้ทันที</p><p class="cr-meta">แบบฝึกนี้ไม่บันทึกคะแนน ส่วนโจทย์ตัดสินใจทางคลินิกอยู่ในพื้นที่ตรวจทานของอาจารย์จนกว่าจะผ่านการอนุมัติ</p>';
  this.demos.forEach((d,i)=>{const item=document.createElement('details');item.dataset.crDemoCard=String(i);this.drawDemonstration(item,i);group.append(item)});
  this.querySelector('.cr-demo')?.remove();this.querySelector('.cr-count').before(group);
 }
 async load(){
  try{const publicData=await loadPublic();this.sourceRows=publicData.sources;this.sources=new Map(publicData.sources.map(s=>[String(s.id),String(s.title||s.name||s.id)]));
   this.rows=publicData.cases.map(c=>({...c,id:String(c.id),sourceId:String(c.sourceId||'')}));
   if(this.staff){
     const {cases}=await window.MCS.api('/api/staff/source-cases');
     const available=new Map(cases.map(c=>[c.id,c]));
     this.rows=this.rows.map(c=>({...c,...available.get(c.id),refs:c.refs||[],available:available.has(c.id)}));
   }
   const select=this.querySelector('[data-cr-source]');select.innerHTML='<option value="">ทุกเอกสาร</option>'+[...this.sources].map(([id,name])=>`<option value="${html(id)}">${html(name)}</option>`).join('');
   const topics=[...new Set(this.rows.map(c=>c.topic).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'th'));
   this.querySelector('[data-cr-topic]').innerHTML='<option value="">ทุกหัวข้อ</option>'+topics.map(t=>`<option value="${html(t)}">${html(t)}</option>`).join('');
   this.attachDemonstrations(publicData);
   this.querySelector('.cr-controls').hidden=false;this.draw();
  }catch(err){this.querySelector('.cr-count').textContent=err.message||'เปิดสารบัญไม่ได้';this.querySelector('[data-cr-list]').innerHTML='<button type="button" data-cr-reload>ลองอีกครั้ง</button>'}
 }
 changed(){this.size=12;this.selected=null;this.draw()}
 draw(){
  const term=this.query.trim().toLocaleLowerCase('th-TH');const ver=c=>c.verification==='needs-review'||c.status==='needs-review'?'needs-review':'supported';
  const rows=this.rows.filter(c=>(!this.source||c.sourceId===this.source)&&(!this.topic||c.topic===this.topic)&&(!this.filter||ver(c)===this.filter)&&(!term||[c.title,c.topic,c.skill,c.sourceUnit,this.sources.get(c.sourceId)].join(' ').toLocaleLowerCase('th-TH').includes(term)));
  const counts=new Set(rows.map(c=>c.sourceId).filter(Boolean));
  this.querySelector('.cr-count').textContent=`พบ ${rows.length.toLocaleString('th-TH')} หัวข้อ จาก ${counts.size} เอกสาร`;
  const coverage=this.querySelector('[data-cr-coverage]');
  const records=this.sourceRows.filter(s=>!this.source||s.id===this.source);
  coverage.innerHTML=`<details class="cr-coverage"><summary>ขอบเขตการอ่านและจำนวนหัวข้อแยกตามเอกสาร</summary>${records.map(s=>{const n=this.rows.filter(r=>r.sourceId===s.id).length;const refs=Array.isArray(s.referenceSections)?s.referenceSections:[];const unavailable=Array.isArray(s.unreadablePages)?s.unreadablePages:[];return `<section><h4>${html(s.title||s.id)} · ${n.toLocaleString('th-TH')} หัวข้อ</h4>${s.coverageNote?`<p>${html(s.coverageNote)}</p>`:''}${refs.length?`<ul>${refs.map(x=>`<li>หน้า ${html(pages(x.pages))} · ${html(x.topic||'เอกสารประกอบ')}${x.reason?' · '+html(x.reason):''}</li>`).join('')}</ul>`:''}${unavailable.length?`<p><strong>หน้าที่ยังตรวจไม่ได้</strong> · ${html(unavailable.map(x=>typeof x==='object'?[pages(x.pages||x.page),x.reason].filter(Boolean).join(' · '):x).join(', '))}</p>`:''}</section>`}).join('')}</details>`;
  coverage.insertAdjacentHTML('beforeend',records.map(sourceQuestionIndex).join(''));
  const container=this.querySelector('[data-cr-list]');
  container.innerHTML=rows.slice(0,this.size).map(c=>{
   const source=this.sources.get(c.sourceId)||c.sourceUnit||'เอกสารต้นทาง';
   const loc=pages(c.pages);const citations=(Array.isArray(c.refs)?c.refs:[]).filter(r=>safeUrl(r?.url)).slice(0,2);
   return `<article class="cr-row" data-cr-id="${html(c.id)}"><div class="cr-row-main"><p class="cr-topic">${html(c.topic||'กรณีศึกษา')}</p><h3>${html(c.title||'หัวข้อกรณีศึกษา')}</h3><p class="cr-meta">${c.skill?`ทักษะ · ${html(c.skill)}<br>`:''}${html(source)}${loc?` · หน้า PDF ${html(loc)}`:''}${c.sourceUnit&&c.sourceUnit!==source?`<br>ส่วนต้นทาง · ${html(c.sourceUnit)}`:''}</p>${citations.length?`<p class="cr-citations">${citations.map(r=>`<a href="${html(safeUrl(r.url))}" target="_blank" rel="noopener noreferrer">${html(r.title||'แหล่งอ้างอิง')}</a>`).join(' · ')}</p>`:''}<small class="cr-state ${ver(c)==='needs-review'?'cr-check':''}">${ver(c)==='needs-review'?'ต้องทบทวนหลักฐาน':'ตรวจเทียบแหล่งอ้างอิงแล้ว · รอผู้เชี่ยวชาญ'}</small></div>${this.staff&&c.available?'<button type="button" data-cr-detail aria-expanded="false">เปิดร่างและตรวจทาน</button>':''}<div class="cr-detail" data-cr-body hidden></div></article>`;
  }).join('')||'<p class="cr-hint">ไม่พบหัวข้อที่ตรงกับตัวกรอง</p>';
  this.querySelector('[data-cr-more]').hidden=rows.length<=this.size;
 }
 async open(button){
  const article=button.closest('[data-cr-id]'),id=article.dataset.crId,target=article.querySelector('[data-cr-body]');
  if(!target.hidden){target.hidden=true;button.setAttribute('aria-expanded','false');return}
  button.disabled=true;button.setAttribute('aria-expanded','true');target.hidden=false;target.textContent='กำลังเปิดร่าง…';
  try{
    const {case:c}=await window.MCS.api('/api/staff/source-cases/'+encodeURIComponent(id));
    const hasSelected=c.correct!==null&&Number.isInteger(c.correct)&&Boolean(c.options[c.correct]);
    target.innerHTML=`<h4>โจทย์ที่เขียนขึ้นใหม่ · ฉบับร่าง</h4><p>${html(c.prompt||'ผู้เขียนต้องร่างโจทย์จากหัวข้อนี้ก่อน')}</p>${c.options.length?`<ol class="cr-options">${c.options.map(o=>`<li><strong>${html(o.text||'รอระบุตัวเลือก')}</strong>${o.rationale?`<p>${html(o.rationale)}</p>`:''}</li>`).join('')}</ol>`:''}<p class="cr-hint">${hasSelected?`เฉลยที่เสนอเพื่ออภิปราย · ตัวเลือก ${c.correct+1}`:'ยังไม่มีเฉลยที่สรุปได้'}${c.verification!=='supported'?' · การนำเข้าจะเว้นเฉลยไว้ให้ผู้เขียนพิจารณา':''}</p>${evidence(c)}<div class="cr-actions"><button type="button" data-cr-import>นำเข้าเป็นร่าง</button><a href="#${window.MCS.state.user?.role==='teacher'?'teacher':'admin'}/new">เขียนข้อสอบใหม่สำหรับสนามแข่งขัน</a></div><p class="cr-feedback" role="status"></p>`;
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
