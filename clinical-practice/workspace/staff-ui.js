/* Staff actions always go through the authenticated API. Draft previews stay in the staff view. */
(() => {
  const roleLabels={super:'ผู้ดูแลสูงสุด',system:'ผู้ดูแลระบบ',academic:'ผู้ดูแลวิชาการ',teacher:'อาจารย์',student:'นักศึกษา'};
  const labels={draft:'ฉบับร่าง',review:'รอตรวจ',returned:'ส่งกลับให้แก้ไข',published:'เผยแพร่แล้ว',retired:'ยุติการใช้',mcq:'ปรนัย',branch:'เคสแตกแขนง',voice:'ตอบด้วยเสียง'};
  const style=document.createElement('style');
  style.textContent=`.stf{max-width:1120px;margin:0 auto;color:var(--ink,#192e3c);padding:4px 0 40px}.stf *{box-sizing:border-box}.stf h1,.stf h2,.stf h3,.stf p{margin:0}.stf h1{font-size:clamp(1.7rem,4vw,2.5rem);letter-spacing:-.045em;line-height:1.25}.stf h2{font-size:1.2rem}.stf h3{font-size:1rem}.stf .sh{padding:24px 0 20px}.stf .sub,.stf small{color:#516771}.stf .kicker{font-size:.82rem;font-weight:750;color:#186f66;letter-spacing:.04em;margin-bottom:7px}.stf .sub{margin-top:8px}.stf .tabs{display:flex;gap:6px;flex-wrap:wrap;border-bottom:1px solid #d8e2e6;margin:0 0 18px;padding:0 0 10px}.stf .tabs a{padding:9px 12px;text-decoration:none;border-radius:8px;color:#425864;font-weight:650}.stf .tabs a[aria-current]{background:#d9f0e9;color:#115e54}.stf .panel{background:#fff;border:1px solid #dce6e7;border-radius:16px;padding:clamp(14px,3vw,24px);margin:0 0 14px}.stf .panel>h2,.stf .panel>h3{margin-bottom:12px}.stf .row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;border-top:1px solid #edf1f2;padding:13px 0}.stf .row:last-child{padding-bottom:0}.stf .row .title{font-weight:700;overflow-wrap:anywhere}.stf .actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.stf :is(button,.btn){font:inherit;font-size:.92rem;font-weight:650;text-align:center;padding:9px 14px;min-height:44px;display:inline-flex;align-items:center;justify-content:center;line-height:1.35;border:1px solid #cbdedb;border-radius:9px;cursor:pointer;text-decoration:none;background:#fff;color:#175d54}.stf .primary{background:#166b5d;color:white;border-color:#166b5d}.stf button[disabled]{opacity:.5;cursor:default}.stf form{display:grid;gap:12px}.stf .fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr));gap:14px}.stf label{display:grid;gap:5px;min-width:0;font-size:.93rem;font-weight:600}.stf input:not([type=checkbox]):not([type=radio]),.stf select,.stf textarea{min-width:0;width:100%;padding:10px 12px;min-height:44px;border:1px solid #bbcdd0;border-radius:8px;background:#fff;color:#1d3341;font:inherit}.stf textarea{resize:vertical;min-height:76px}.stf input[type=checkbox],.stf input[type=radio]{width:17px;height:17px;accent-color:#176c60}.stf .check{display:flex;gap:10px;align-items:center;line-height:1.5;min-height:36px}.stf fieldset{border:1px solid #dae6e6;border-radius:10px;padding:12px;min-width:0}.stf fieldset legend{font-weight:700;padding:0 5px}.stf .opt{display:grid;gap:7px;border-top:1px solid #e6efed;padding:9px 0}.stf .empty{padding:16px;background:#f0f6f4;border-radius:9px;color:#385b55}.stf .msg:not(:empty){border-left:4px solid #218675;background:#eaf5f0;padding:13px;margin:12px 0;white-space:pre-wrap}.stf .msg.err:not(:empty){border-color:#b74549;background:#fff0ef;color:#8a2e33}.stf .numbers{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:16px}.stf .stat{background:#f1f6f5;border-radius:11px;padding:14px 17px;flex:1 1 120px}.stf .stat b{display:block;font-size:1.65rem}.stf .badge{display:inline-block;border-radius:30px;padding:3px 9px;font-size:.8rem;background:#e8f2ee;color:#286951}.stf details{padding:8px 0}.stf summary{cursor:pointer;font-weight:700}.stf a{color:#09665d}.stf .pre{white-space:pre-wrap;overflow-wrap:anywhere}.stf .code{font-size:1.5rem;letter-spacing:.13em;font-weight:750}.stf .meta{font-size:.875rem;color:#506974}.stf .mt{margin-top:12px}.stf .locked{padding:12px;border-radius:8px;background:#fff7e3;color:#71551b}.stf :focus-visible{outline:3px solid #078777;outline-offset:2px}`;
  document.head.append(style);
  const thDate=t=>new Intl.DateTimeFormat('th-TH',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Bangkok'}).format(new Date(t));
  const localDate=t=>new Date(t+7*3600000).toISOString().slice(0,16);
  const timeVal=v=>Date.parse(v+':00+07:00');
  const formatName=q=>labels[q]||q;
  const uid=()=>crypto.randomUUID();
  let token=0;
  window.renderStaff=async(app,api,me,e,route)=>{
    const sequence=++token;
    if(!me||!['super','system','academic','teacher'].includes(me.role)){app.innerHTML='<section class="stf"><h1>พื้นที่สำหรับผู้ดูแล</h1><p>เข้าสู่ระบบด้วยบัญชีที่ได้รับสิทธิ์ก่อน</p></section>';return;}
    const canAuthor=['teacher','academic','super'].includes(me.role), canReview=me.role==='academic',people=['super','system'].includes(me.role),teacher=me.role==='teacher';
    const deviceOnly=Boolean(document.getElementById('device-banner'));
    const base=teacher?'#teacher':'#admin';const parts=(location.hash||String(route||'')).replace(/^#/,'').split('/');
    const tab=parts[1]||'home';const target=parts[2]||'';
    const nav=(name,id)=>`<a href="${base}/${id}" ${tab===id?'aria-current="page"':''}>${name}</a>`;
    const field=(name,label,value='',type='text',req=true,extra='')=>`<label>${label}<input name="${name}" type="${type}" value="${e(String(value??''))}" ${req?'required':''} ${extra}></label>`;
    const area=(name,label,value='',req=true)=>`<label>${label}<textarea name="${name}" ${req?'required':''}>${e(String(value??''))}</textarea></label>`;
    const check=(name,label,current=false)=>`<label class="check"><input name="${name}" type="checkbox" ${current?'checked':''}>${label}</label>`;
    const option=(value,label,selected)=>`<option value="${e(String(value))}" ${selected===value?'selected':''}>${e(String(label))}</option>`;
    const sel=(name,label,opts,selected)=>`<label>${label}<select name="${name}">${opts.map(([v,n])=>option(v,n,selected)).join('')}</select></label>`;
    const btn=(title,act,key='',primary=false)=>`<button type="button" data-action="${act}" data-id="${e(key)}" class="${primary?'primary':''}">${title}</button>`;
    const link=(title,key,primary=false)=>`<a class="btn ${primary?'primary':''}" href="${base}/${e(key)}">${title}</a>`;
    const empty=title=>`<p class="empty">${title}</p>`;
    const box=(title,body)=>`<section class="panel"><h2>${title}</h2>${body}</section>`;
    const row=(title,meta,actions='')=>`<div class="row"><div><div class="title">${title}</div><div class="meta">${meta}</div></div><div class="actions">${actions}</div></div>`;
    const submit=title=>`<div><button type="submit" class="primary">${title}</button></div>`;
    const call=(path,body)=>api('/api/staff/'+path,body);
    const root=document.createElement('section');root.className='stf';
    root.innerHTML=`<header class="sh"><p class="kicker">MCS · ${e(roleLabels[me.role])}</p><h1>${teacher?'พื้นที่อาจารย์':'ศูนย์จัดการ MCS'}</h1><p class="sub">${teacher?'จัดห้องเรียน ออกแบบข้อสอบ และดูผลการแข่งขันของห้องเรียน':'จัดการข้อมูลและการเผยแพร่ตามสิทธิ์ของบัญชีนี้'}</p></header><nav class="tabs" aria-label="เมนูเจ้าหน้าที่">${nav('ภาพรวม','home')}${teacher?nav('ห้องเรียน','rooms'):''}${canAuthor?nav('สตูดิโอข้อสอบ','studio')+nav('คลังร่างจากเอกสาร','source-cases'):''}${canReview?nav('ตรวจวิชาการ','review')+nav('แนวทาง','guides'):''}${teacher||people?nav('การแข่งขัน','events'):''}${people?nav('ผู้ใช้งาน','users'):''}${me.role==='super'?nav('บันทึกระบบ','audit'):''}</nav><div class="msg" role="status" aria-live="polite"></div><div class="body" aria-busy="true">กำลังโหลดข้อมูล…</div>`;
    app.replaceChildren(root);
    const body=root.querySelector('.body'),message=root.querySelector('.msg');
    const notice=(s,err=false)=>{message.textContent=s;message.className='msg'+(err?' err':'');message.scrollIntoView({block:'nearest'});};
    const confirm=async title=>window.MCS?.confirmAction?await window.MCS.confirmAction(title,'','ยืนยัน'):window.confirm(title);
    let data={};
    const load=async()=>{data=await api('/api/staff');};
    const date=t=>t?e(thDate(t)):'—';
    const bankItems=()=>data.bank.filter(q=>!q.public_practice&&q.format!=='voice'&&(teacher||q.scope==='central'));
    function overview(){
      const stats=teacher?[[data.rooms.length,'ห้องของฉัน'],[data.mine.length,'ข้อสอบของฉัน'],[data.events.length,'การแข่งขัน']]:canReview?[[data.queue.length,'รอตรวจอิสระ'],[data.bank.length,'ข้อสอบเผยแพร่'],[data.guidelines.length,'แนวทาง']]:[[data.users.length,'บัญชีที่แสดง'],[data.events.length,'การแข่งขันทางการ'],[data.bank.length,'ข้อสอบพร้อมใช้']];
      const actions=teacher?link('สร้างห้องเรียน','rooms',true)+link('เขียนข้อสอบ','studio'):canReview?link('เปิดคิวตรวจ','review',true)+link('จัดการแนวทาง','guides'):link('จัดการบทบาทผู้ใช้','users',true)+link('ดูการแข่งขัน','events');
      return `<div class="numbers">${stats.map(([n,t])=>`<div class="stat"><b>${n}</b>${t}</div>`).join('')}</div>`+box('งานของคุณ',`<div class="actions">${actions}</div>`)+box('การใช้คลังข้อสอบ',`<p>ผู้เรียนจะได้รับเฉพาะข้อสอบที่ผู้ตรวจด้านวิชาการคนละบัญชีกับผู้เขียนอนุมัติแล้ว อาจารย์เลือกได้ว่าจะใช้เฉพาะในห้องของตนหรือสมทบคลังกลาง</p>`);
    }
    function rooms(){
      return box('ห้องเรียนของฉัน',data.rooms.length?data.rooms.map(r=>row(e(r.name),'สมาชิก '+r.member_count+' คน · '+e(r.description||''),link('สมาชิก','room/'+r.id)+btn('ออกรหัสใหม่','rotate',r.id))).join(''):empty('ยังไม่มีห้องเรียน สร้างห้องแรกเพื่อรับรหัสเชิญนักศึกษา'))+
        box('สร้างห้องเรียน',`<form data-form="room">${field('name','ชื่อห้องเรียน','','text',true,'maxlength="150"')}${area('description','คำอธิบาย (ถ้ามี)','',false)}${submit('สร้างห้องและรับรหัสเชิญ')}</form>`);
    }
    const qrow=q=>row(e(q.title),e(formatName(q.format))+' · รุ่น '+q.version+' · '+e(formatName(q.state)),link('เปิดข้อสอบ','item/'+q.id));
    function studio(){return box('ข้อสอบของฉัน',`<div class="actions">${link('ออกข้อสอบใหม่จากหัวข้อต้นแบบ','source-cases',true)}${link('เขียนข้อสอบจากหน้าว่าง','new')}</div><div class="mt">${data.mine.length?data.mine.map(qrow).join(''):empty('ยังไม่มีข้อสอบส่วนตัว')}</div>`);}
    function designSummary(brief){
      if(!brief)return '';
      const competency=window.MCSCaseSkillName?.(brief.skill)||brief.skill;
      return `<aside class="empty" data-design-brief><strong>หัวข้อต้นแบบ · ${e(brief.title)}</strong><p>สมรรถนะ · ${e(competency)} · ${e(brief.topic)}</p><p>ที่มา · ${e(brief.sourceTitle)} · ${e(brief.sourceUnit)} · หน้า PDF ${e(String(brief.pages||''))}</p></aside>`;
    }
    function editor(q={}){
      const c=q.content||{}, f=q.format||'mcq';
      return box(q.id?'แก้ไขหรือสร้างรุ่นใหม่':deviceOnly?'เขียนข้อสอบบนอุปกรณ์นี้':'สร้างข้อสอบส่วนตัว',`<form data-form="question">
        ${c.caseSource&&window.MCSCaseEvidence?window.MCSCaseEvidence(c.caseSource):''}
        ${c.designSource?designSummary(c.designSource)+'<p>เขียนสถานการณ์ผู้ป่วยสมมติขึ้นใหม่ กำหนดคำตอบกับเหตุผลให้สอดคล้องกับสมรรถนะ แล้วตรวจว่าหลักฐานอ้างอิงใช้ได้กับเคสนี้</p>':''}
        ${field('title','ชื่อข้อสอบ',q.title,'text',true,'maxlength="200"')}
        <div class="fields">${sel('format','รูปแบบ',[['mcq','ปรนัย'],['branch','เคสแตกแขนง'],['voice','ตอบด้วยเสียง']],f)}${field('skill','ทักษะหลัก',q.skill)}${field('disease','กลุ่มโรค (ถ้ามี)',q.disease,'text',false)}</div>
        <div class="fields">${sel('difficulty','ระดับความยาก',[['1','พื้นฐาน'],['2','ประยุกต์'],['3','คลินิก']],String(c.difficulty||1))}${field('objective','จุดประสงค์การเรียนรู้ (ถ้ามี)',c.objective,'text',false)}</div>
        <div class="actions">${btn('สร้างโครงร่างจากจุดประสงค์ · Mock','template')}</div>
        <div data-editor></div>
        <div class="fields">${field('sourceUrl','ลิงก์อ้างอิง HTTPS',q.source_url,'url',false)}${field('section','หน้า / หัวข้อที่อ้างอิง',q.section,'text',false)}</div>
        ${check('safetyAssessed','ข้อสอบนี้ประเมินความปลอดภัย',!!c.safetyAssessed)}
        ${check('rights','ยืนยันสิทธิ์ใช้เนื้อหาและได้ตัดข้อมูลระบุตัวผู้ป่วยแล้ว',!!q.rights)}
        ${check('synthetic','เก็บเป็นตัวอย่างสาธิตเท่านั้น (เผยแพร่ให้ผู้เรียนไม่ได้)',!!q.synthetic)}
        ${btn('ทดลองทำร่างปรนัยก่อนบันทึก','author-preview')}<div data-author-preview></div>${submit(deviceOnly?'บันทึกร่างบนอุปกรณ์นี้':'บันทึกฉบับร่างส่วนตัว')}</form>`);
    }
    const defaultBranch=()=>({start:'first',nodes:{first:{prompt:'',maxPoints:10,timeSeconds:90,timeoutNext:'end',options:[{id:'a',text:'',rationale:'',points:10,next:'end'},{id:'b',text:'',rationale:'',points:0,next:'end'}]},end:{terminal:true}}});
    function authorFields(f,c={}){
      if(f==='branch')return `<p class="empty">กำหนดจุดเริ่มและทางเลือกของแต่ละขั้นด้วยตารางโหนด เมื่อส่งตรวจ ระบบตรวจปลายทาง วงวน และคะแนนเต็มของแต่ละเส้นทาง</p><label>โหนดเริ่มต้น<input name="start" required value="${e(c.start||'first')}"></label><div class="node-list">${Object.entries(c.nodes||defaultBranch().nodes).map(([key,n])=>branchNode(key,n)).join('')}</div><div class="actions">${btn('เพิ่มจุดตัดสินใจ','add-node')}${btn('เพิ่มปลายทาง','add-terminal')}</div>`;
      if(f==='voice')return `${area('prompt','คำสั่งสำหรับผู้ตอบ',c.prompt)}<div class="fields">${field('timeSeconds','เวลาบันทึก (วินาที)',c.timeSeconds||60,'number',true,'min="10" max="90"')}${field('maxPoints','คะแนนเต็ม',c.maxPoints||10,'number',true,'min="1"')}</div>
        <div class="rubric-list">${(c.rubric||[{concept:'',points:10}]).map(r=>rubricRow(r)).join('')}</div>${btn('เพิ่มเกณฑ์ประเมิน','add-rubric')}<p class="meta">ต้นแบบรองรับการทดลองบันทึก การให้คะแนนเสียงจริงยังรอผู้เชี่ยวชาญตรวจสอบ</p>`;
      return `${area('prompt','โจทย์',c.prompt)}<div class="fields">${field('maxPoints','คะแนนเต็ม',c.maxPoints||10,'number',true,'min="1" max="1000"')}${field('timeSeconds','เวลาต่อข้อ (วินาที)',c.timeSeconds||90,'number',true,'min="1" max="3600"')}</div>
        <fieldset><legend>ตัวเลือกและเหตุผล</legend><div class="opts">${(c.options||[{id:'a'},{id:'b'},{id:'c'},{id:'d'},{id:'e'}]).map((o,i)=>mcqOption(o,c.correct||'',i)).join('')}</div>${btn('เพิ่มตัวเลือก','add-option')}</fieldset>`;
    }
    function mcqOption(o,correct,i){return `<div class="opt" data-choice="${e(o.id)}"><label class="check"><input type="radio" name="correct" value="${e(o.id)}" ${o.id===correct?'checked':''}>เลือกข้อ ${i+1} เป็นคำตอบที่ถูก</label><div class="fields">${field('choiceText','คำตอบ',o.text,'text',false)}${field('reason','เหตุผล',o.rationale,'text',false)}${field('critical','รหัส Critical Error (ถ้ามี)',(o.critical||[]).join(', '),'text',false)}</div>${btn('ลบตัวเลือก','remove-field')}</div>`;}
    function rubricRow(r={}){return `<div class="opt fields" data-rubric>${field('concept','แนวคิดที่ต้องอธิบาย',r.concept)}${field('points','คะแนน',r.points||1,'number',true,'min="1"')}${btn('ลบเกณฑ์','remove-field')}</div>`;}
    function branchNode(k,n){return `<fieldset data-node><legend>${n.terminal?'ปลายทาง':'จุดตัดสินใจ'}</legend>${field('nodeKey','รหัสโหนด',k)}${n.terminal?'<input type="hidden" name="terminal" value="yes">':`${area('nodePrompt','สถานการณ์',n.prompt,false)}<div class="fields">${field('nodeMax','คะแนนเต็ม',n.maxPoints||10,'number')}${field('nodeTime','เวลา (วินาที)',n.timeSeconds||90,'number')}${field('timeout','ไปโหนดนี้เมื่อหมดเวลา',n.timeoutNext||'end')}</div><div data-paths>${(n.options||[]).map(branchOption).join('')}</div>${btn('เพิ่มทางเลือก','add-path')}`}${btn('ลบโหนด','remove-node')}</fieldset>`;}
    function branchOption(o={}){return `<div data-path class="opt"><div class="fields">${field('pathKey','รหัสทางเลือก',o.id||uid().slice(0,5))}${field('pathText','คำตอบ',o.text,'text',false)}${field('pathReason','เหตุผล',o.rationale,'text',false)}${field('pathPoints','คะแนน',o.points||0,'number')}${field('next','โหนดถัดไป',o.next||'end')}${field('pathCritical','รหัส Critical Error (ถ้ามี)',(o.critical||[]).join(','),'text',false)}</div>${btn('ลบทางเลือก','remove-field')}</div>`;}
    const value=(el,key)=>el.querySelector('[name="'+key+'"]')?.value.trim()||'';
    const codes=s=>s.split(',').map(x=>x.trim()).filter(Boolean);
    function pack(f){
      const d=Object.fromEntries(new FormData(f)),fmt=d.format;let content;
      if(fmt==='branch'){
        const nodes=Object.create(null);for(const n of f.querySelectorAll('[data-node]')){
          const key=value(n,'nodeKey');if(Object.hasOwn(nodes,key)||['__proto__','constructor','prototype'].includes(key))throw Error('รหัสโหนดต้องไม่ซ้ำและเป็นชื่อที่ใช้ได้');
          nodes[key]=value(n,'terminal')?{terminal:true}:{prompt:value(n,'nodePrompt'),maxPoints:Number(value(n,'nodeMax')),timeSeconds:Number(value(n,'nodeTime')),timeoutNext:value(n,'timeout'),options:[...n.querySelectorAll('[data-path]')].map(p=>({id:value(p,'pathKey'),text:value(p,'pathText'),points:Number(value(p,'pathPoints')),rationale:value(p,'pathReason'),next:value(p,'next'),critical:codes(value(p,'pathCritical'))}))};
        }content={start:d.start,nodes};
      }else if(fmt==='voice'){content={prompt:d.prompt,maxPoints:Number(d.maxPoints),timeSeconds:Number(d.timeSeconds),rubric:[...f.querySelectorAll('[data-rubric]')].map(r=>({concept:value(r,'concept'),points:Number(value(r,'points'))}))};}
      else{content={prompt:d.prompt,correct:d.correct,maxPoints:Number(d.maxPoints),timeSeconds:Number(d.timeSeconds),options:[...f.querySelectorAll('[data-choice]')].map(o=>({id:o.dataset.choice,text:value(o,'choiceText'),rationale:value(o,'reason'),critical:codes(value(o,'critical'))})).filter(o=>o.text||o.rationale)};}
      content.safetyAssessed=!!d.safetyAssessed;content.difficulty=Number(d.difficulty||1);content.objective=d.objective||'';content.reference=[d.sourceUrl,d.section].filter(Boolean).join(' · ');
      return {title:d.title,format:fmt,disease:d.disease,skill:d.skill,sourceUrl:d.sourceUrl,section:d.section,synthetic:!!d.synthetic,rights:!!d.rights,content};
    }
    let currentQ=null,preview=null;
    function item(q){
      const own=me.id===q.owner_id,editable=['draft','returned'].includes(q.state);
      return box(e(q.title),`${designSummary(q.content?.designSource)}${q.content?.caseSource&&window.MCSCaseEvidence?window.MCSCaseEvidence(q.content.caseSource):''}<p><span class="badge">${e(formatName(q.state))}</span> · ${e(formatName(q.format))} · รุ่น ${q.version}</p><p class="sub">${e(q.skill)} · ${q.scope==='central'?'คลังกลาง':deviceOnly?'ร่างในฐานข้อมูลบนอุปกรณ์นี้':'เฉพาะเจ้าของและห้องที่ได้รับสิทธิ์'}</p>${q.review_note?`<p class="empty">ความเห็นผู้ตรวจ · ${e(q.review_note)}</p>`:''}<p class="sub">${q.source_url?`<a target="_blank" rel="noopener noreferrer" href="${e(q.source_url)}">เปิดแหล่งอ้างอิง</a> · ${e(q.section)}`: 'ยังไม่มีแหล่งอ้างอิง'}</p><div class="actions mt">${btn('ทดลองทำแบบผู้เรียน','preview',q.id,true)}${own?link(editable?'แก้ไขร่าง':'คัดลอกเป็นรุ่นใหม่','edit/'+q.id):''}</div><div data-preview></div>`)+
      (own&&editable?box('ส่งให้ผู้ตรวจอิสระ',`<form data-form="submitItem">${sel('scope','ขอบเขตการใช้',[['private','ใช้ในห้องเรียนของฉัน'],['central','สมทบคลังกลาง']],'private')}${check('consent','ยินยอมสมทบคลังกลางเมื่อเลือกขอบเขตคลังกลาง')}${submit('ส่งตรวจวิชาการ')}</form>`):'')+
      (canReview&&!own&&q.state==='review'?box('บันทึกผลตรวจวิชาการ',`<form data-form="decision">${sel('decision','ผลการตรวจ',[['return','ส่งกลับให้แก้ไข'],['approve','อนุมัติและเผยแพร่']],'return')}${area('reason','เหตุผลและหลักฐานการตรวจ')}${check('qualified','ยืนยันคุณสมบัติผู้ตรวจในหัวข้อนี้')}${check('checked','ตรวจเนื้อหา สิทธิ์ แหล่งอ้างอิง เฉลย คะแนน และความปลอดภัยครบแล้ว')}${submit('ยืนยันผลตรวจ')}</form>`):'');
    }
    function showPreview(nodeId){
      const c=currentQ.content; const node=currentQ.format==='branch'?c.nodes?.[nodeId||c.start]:c;
      const out=root.querySelector('[data-preview]');if(!out)return;
      if(!node){out.innerHTML=empty('ไม่มีโหนดนี้ในฉบับร่าง');return;}
      if(node.terminal){out.innerHTML=box('จบเส้นทางตัวอย่าง',btn('ทดลองใหม่','preview'));return;}
      if(currentQ.format==='voice'){out.innerHTML=box('ตัวอย่างเกณฑ์เสียง',`<p>${e(node.prompt||'')}</p>${(node.rubric||[]).map(r=>row(e(r.concept),e(String(r.points))+' คะแนน')).join('')}`);return;}
      preview=node;out.innerHTML=box('ทดลองทำ · ไม่บันทึกคะแนน',`<p>${e(node.prompt||'ยังไม่มีโจทย์')}</p><div class="actions mt">${(node.options||[]).map(o=>btn(e(o.text||'ยังไม่มีข้อความ'),'preview-answer',o.id)).join('')}</div><p data-reason class="sub"></p>`);
    }
    function eventTab(){const bank=bankItems();return box('การแข่งขันที่จัด',data.events.length?data.events.map(v=>row(e(v.title),e(v.arena)+' · '+date(v.starts_at)+' – '+date(v.ends_at)+' · '+(v.status==='cancelled'?'ยกเลิกแล้ว':v.scope==='official'?'ทางการ':'ห้องเรียน'),(v.release_at<=Date.now()?link('ดูผล','result/'+v.id):'')+(v.starts_at>Date.now()&&v.status!=='cancelled'?btn('ยกเลิก','cancel',v.id):''))).join(''):empty('ยังไม่มีรายการแข่งขัน'))+
      box('จัดการแข่งขัน',box('ข้อสอบสำหรับสนามแข่งขัน',`<p>เลือกข้อสอบใหม่ที่ยังไม่เปิดเฉลย ข้อจากคลังร่างสาธารณะใช้ฝึกได้หลังผ่านการตรวจเท่านั้น เพราะเฉลยตัวอย่างแจกมาพร้อมหน้าเว็บ</p>${canAuthor?link('เขียนข้อสอบใหม่สำหรับสนาม','new'):''}`)+(!bank.length?empty('ยังไม่มีข้อสอบที่ผ่านการตรวจสำหรับสร้างชุดแข่งขัน'):'')+(!teacher||data.rooms.length?`<form data-form="event" class="mt">${field('title','ชื่อการแข่งขัน')}${teacher?sel('classId','ห้องเรียน',data.rooms.map(r=>[r.id,r.name])):''}<div class="fields">${sel('arena','สนาม',[['disease','Disease Arena'],['skill','Skill Arena'],['integrated','Integrated Arena']],'disease')}${field('seconds','เวลาต่อข้อ (วินาที)',90,'number',true,'min="5" max="3600"')}</div><div class="fields">${field('startsAt','เริ่ม (เวลาไทย)',localDate(Date.now()+3600000),'datetime-local')}${field('endsAt','ปิดรับ (เวลาไทย)',localDate(Date.now()+86400000),'datetime-local')}</div>${field('releaseAt','ประกาศผล (เวลาไทย / เว้นไว้เพื่อประกาศเมื่อปิดรับ)','','datetime-local',false)}${teacher?'':field('season','ชื่อฤดูกาล (ถ้ามี)','','text',false)+check('designated','ใช้สนามนี้คำนวณอันดับรวมของฤดูกาล')}${check('safetyRequired','สนามนี้ต้องมีข้อที่ประเมินความปลอดภัย')}<fieldset><legend>ข้อสอบที่ผ่านการรับรอง</legend>${bank.map(q=>`<label class="check"><input type="checkbox" name="qid" value="${e(q.id)}">${e(q.title)} · รุ่น ${q.version}</label>`).join('')||'รอข้อสอบที่ผ่านการรับรอง'}</fieldset>${bank.length?submit('ยืนยันชุดและเผยแพร่การแข่งขัน'):''}</form>`:empty('สร้างห้องเรียนก่อนจัดการแข่งขัน')));}
    function users(){
      const allowed=me.role==='super'?['student','teacher','system','academic']:['student','teacher'];
      return box('จัดการสิทธิ์ผู้ใช้งาน',`<p class="meta">ตรวจสอบตัวตนและคุณสมบัติของผู้ใช้ก่อนให้สิทธิ์อาจารย์หรือผู้ตรวจทางวิชาการ</p>${data.users.map(u=>row(e(u.name),e(roleLabels[u.role]||u.role),u.id!==me.id&&allowed.includes(u.role)?btn('เปลี่ยนบทบาท','role',u.id):'')).join('')}<div data-role-form></div>`);
    }
    function guides(){return box('ทะเบียนแนวทาง',data.guidelines.length?data.guidelines.map(g=>row(e(g.title),e(g.organization)+' · '+e(g.version)+' · '+(g.status==='withdrawn'?'ถอนแล้ว':g.next_review<Date.now()?'ถึงกำหนดทบทวน':'ทบทวน '+date(g.next_review)),g.status==='current'?btn('ถอนแนวทาง','withdraw',g.id):'')).join(''):empty('ยังไม่มีแนวทางที่ผ่านการตรวจ'))+box('เพิ่มแนวทางที่ตรวจแล้ว',`<form data-form="guide">${field('title','ชื่อแนวทาง')}<div class="fields">${field('organization','หน่วยงานผู้ออก')}${field('version','ปีหรือรุ่น')}</div>${field('sourceUrl','ลิงก์ต้นฉบับทางการ','','url')}${field('section','หน้า / หัวข้อ')}${area('summary','สรุปที่ตรวจแล้วและมีสิทธิ์เผยแพร่')}${check('checked','ยืนยันว่าตรวจแหล่งข้อมูลและสิทธิ์เผยแพร่แล้ว')}${submit('บันทึกแนวทาง')}</form>`);}
    async function paint(){
      if(sequence!==token||!root.isConnected)return;
      let html; currentQ=null;
      if(tab==='rooms'&&teacher)html=rooms();
      else if(tab==='room'&&teacher){const r=data.rooms.find(x=>x.id===target);if(!r)throw Error('ไม่มีสิทธิ์ดูห้องนี้');const m=(await call('members?id='+encodeURIComponent(target))).members;html=box(e(r.name),m.length?m.map(u=>row(e(u.name),'เข้าร่วม '+date(u.created),btn('นำออกจากห้อง','remove',u.id))).join(''):empty('ยังไม่มีนักศึกษาเข้าร่วม'));}
      else if(tab==='studio'&&canAuthor)html=studio();
      else if(tab==='source-cases'&&canAuthor)html='<mcs-case-library context="staff"></mcs-case-library>';
      else if(tab==='new'&&canAuthor)html=editor();
      else if(tab==='new-from-source'&&canAuthor){
        const {brief}=await call('source-cases/'+encodeURIComponent(target)+'/brief');
        const skill=window.MCSCaseSkillName?.(brief.skill)||brief.skill;
        currentQ={format:'mcq',skill,disease:brief.topic,source_url:brief.reference?.url||'',section:brief.reference?.locator||'',
          content:{designSource:brief,objective:'ประเมิน'+brief.title+'โดยใช้ทักษะ '+skill}};
        html=editor(currentQ);
      }
      else if(['item','edit'].includes(tab)){currentQ=(await call('question?id='+encodeURIComponent(target))).question; html=tab==='item'?item(currentQ):editor(currentQ);}
      else if(tab==='review'&&canReview)html=box('รอตรวจโดยผู้เชี่ยวชาญอิสระ',data.queue.length?data.queue.map(qrow).join(''):empty('ยังไม่มีข้อสอบในคิวตรวจ'))+box('คลังข้อสอบที่เผยแพร่',data.bank.length?data.bank.map(q=>row(e(q.title),e(q.skill)+' · รุ่น '+q.version,link('ดูรายละเอียด','item/'+q.id)+btn('ยุติการใช้','retire',q.id))).join(''):empty('ยังไม่มีข้อสอบที่เผยแพร่'));
      else if(tab==='appeals'&&canReview)html=box('คำร้องตรวจข้อสอบ',data.issues.length?data.issues.map(i=>box(e(i.title),`<p>${e(i.reason)}</p>${i.source_url?`<a href="${e(i.source_url)}" target="_blank" rel="noopener noreferrer">เอกสารประกอบคำร้อง</a>`:''}${i.status==='open'?`<form class="mt" data-form="resolve" data-id="${e(i.id)}">${sel('decision','ผลตรวจสอบ',[['accepted','รับข้อสังเกต'],['declined','ยืนยันเฉลยเดิม']])}${area('reason','คำอธิบายสำหรับผู้เรียน')}${submit('ปิดคำร้อง')}</form>`:`<p class="meta">${e(i.resolution)}</p>`}`)).join(''):empty('ไม่มีคำร้องรอตรวจ'));
      else if(tab==='guides'&&canReview)html=guides();
      else if(tab==='events'&&(teacher||people))html=eventTab();
      else if(tab==='result'&&(teacher||people)){const r=await call('results?id='+encodeURIComponent(target));html=box('ผลการแข่งขัน',r.results.length?r.results.map(v=>row(e(v.display_name),v.eligible?'มีสิทธิ์จัดอันดับ':'ไม่เข้าเกณฑ์จัดอันดับ',e(String((v.score_bp/100).toFixed(2)))+'%')).join(''):empty('ยังไม่มีผลสอบที่สรุปแล้ว'))+box('คุณภาพข้อสอบรายข้อ',r.quality.length?r.quality.map(q=>row(e(q.title),'ผู้ตอบ '+q.n+' คน',q.n<30?'ข้อมูลยังไม่พอสำหรับสถิติ':'ถูก '+q.correct+' คน · เว้น '+q.unanswered+' คน')).join(''):empty('ยังไม่มีข้อมูลคำตอบ'));}
      else if(tab==='users'&&people)html=users();
      else if(tab==='audit'&&me.role==='super')html=box('ประวัติการจัดการระบบ',data.logs.length?data.logs.map(l=>row(e(l.action),e(l.actor||'')+' · '+date(l.created),e(l.reason||''))).join(''):empty('ยังไม่มีการเปลี่ยนแปลงที่บันทึก'));
      else html=overview();
      if(tab==='review'&&canReview)html+=box('ข้อสังเกตจากผู้เรียน',link('ตรวจคำร้อง ('+data.issues.filter(i=>i.status==='open').length+')','appeals'));
      if(tab==='events'&&bankItems().length)html=box('วางสัดส่วนชุดแข่งขัน',`<form data-form="blueprint"><div class="fields">${field('mcq','จำนวนข้อปรนัย',3,'number',true,'min="0" max="50"')}${field('branch','จำนวนเคสแตกแขนง',1,'number',true,'min="0" max="50"')}${sel('difficulty','ระดับ',[['','ทุกระดับ'],['1','พื้นฐาน'],['2','ประยุกต์'],['3','คลินิก']],'')}${field('skill','ทักษะที่ต้องการ (เว้นได้)','','text',false)}${field('disease','โรคที่ต้องการ (เว้นได้)','','text',false)}</div>${submit('เลือกข้อที่ตรงแผน')}</form>`)+html;
      body.innerHTML=html;body.setAttribute('aria-busy','false');const ed=body.querySelector('[data-editor]');if(ed)ed.innerHTML=authorFields(currentQ?.format||'mcq',currentQ?.content);
    }
    async function refresh(){await load();await paint();}
    function incident(action,id){
      const label={cancel:'ยกเลิกการแข่งขัน',remove:'นำสมาชิกออกจากห้อง',retire:'ยุติการใช้ข้อสอบ',withdraw:'ถอนแนวทาง'}[action];
      body.insertAdjacentHTML('afterbegin',box(label,`<form data-form="incident" data-action-id="${e(action)}" data-id="${e(id)}">${area('reason','เหตุผลที่บันทึกในประวัติ')}${submit('ยืนยัน'+label)}</form>`));body.querySelector('textarea').focus();
    }
    root.addEventListener('change',event=>{if(event.target.name==='format')body.querySelector('[data-editor]').innerHTML=authorFields(event.target.value);});
    root.addEventListener('click',async ev=>{const button=ev.target.closest('button[data-action]');if(!button)return;
      const act=button.dataset.action,key=button.dataset.id;const f=button.closest('form');
      try{
        if(act==='add-option'){const opts=f.querySelector('.opts');if(opts.children.length>=10)throw Error('เพิ่มได้สูงสุด 10 ตัวเลือก');opts.insertAdjacentHTML('beforeend',mcqOption({id:uid().slice(0,8)},'',opts.children.length));}
        if(act==='add-path')button.closest('[data-node]').querySelector('[data-paths]').insertAdjacentHTML('beforeend',branchOption());
        if(act==='add-node'||act==='add-terminal')f.querySelector('.node-list').insertAdjacentHTML('beforeend',branchNode('node_'+uid().slice(0,5),act==='add-terminal'?{terminal:true}:{options:[{},{}]}));
        if(act==='remove-field')button.closest('.opt').remove();
        if(act==='remove-node')button.closest('[data-node]').remove();
        if(act==='add-rubric')f.querySelector('.rubric-list').insertAdjacentHTML('beforeend',rubricRow());
        if(act==='template'){const goal=value(f,'objective');if(!goal)throw Error('ระบุจุดประสงค์การเรียนรู้ก่อนสร้างโครงร่าง');const prompt=f.querySelector('[name=prompt],[name=nodePrompt]');if(prompt?.value && !await confirm('แทนที่ข้อความโจทย์ในร่างนี้หรือไม่'))return;if(prompt)prompt.value='จากสถานการณ์ที่ผู้เขียนกำหนด ผู้เรียนจะอธิบายหรือประยุกต์ '+goal+' อย่างไร';notice('เพิ่มโครงร่างจากแม่แบบ Mock แล้ว กรุณาเขียนสถานการณ์ ตัวเลือก เหตุผล และแหล่งอ้างอิงก่อนส่งตรวจ');}
        if(act==='rotate'){if(!await confirm('ออกรหัสใหม่และยุติการใช้รหัสเดิมหรือไม่'))return;const r=await call('rotate',{id:key});notice('รหัสเชิญใหม่  '+r.code+'  · ใช้ได้ถึง '+thDate(r.expiresAt));}
        if(['cancel','remove','retire','withdraw'].includes(act))incident(act,key);
        if(act==='author-preview'){
          const draft=pack(f);if(draft.format!=='mcq')throw Error('ตัวอย่างก่อนบันทึกรองรับเฉพาะปรนัย รูปแบบอื่นให้บันทึกร่างก่อนทดลอง');
          const c=draft.content,box=f.querySelector('[data-author-preview]');
          if(!c.prompt?.trim()||c.options.length<2)throw Error('กรอกโจทย์และตัวเลือกอย่างน้อยสองข้อก่อนทดลอง');
          box.innerHTML='<div class="panel"><h3>ตัวอย่างปรนัยจากร่างปัจจุบัน</h3><p>ทดลองเลือกคำตอบโดยไม่บันทึกคะแนน</p><p>'+e(c.prompt)+'</p><div class="actions">'+c.options.map(o=>btn(e(o.text||'ตัวเลือกยังไม่มีข้อความ'),'author-answer',o.id)).join('')+'</div><p role="status" data-draft-feedback></p></div>';
        }
        if(act==='author-answer'){
          const c=pack(f).content,o=c.options.find(x=>x.id===key);if(!o)return;
          f.querySelector('[data-draft-feedback]').textContent=(c.correct?(c.correct===key?'ตรงกับเฉลยร่าง':'ต่างจากเฉลยร่าง'):'ยังไม่มีเฉลยที่กำหนด')+' · '+(o.rationale||'รอผู้เขียนระบุเหตุผล');
        }
        if(act==='preview')showPreview();
        if(act==='preview-answer'){const o=preview?.options?.find(x=>x.id===key);if(!o)return;if(currentQ.format==='branch'){showPreview(o.next);notice('เหตุผลของทางเลือก · '+o.rationale);}else root.querySelector('[data-reason]').textContent=(key===currentQ.content.correct?'ตอบถูก · ':'ทบทวน · ')+o.rationale;}
        if(act==='role'){const who=data.users.find(x=>x.id===key);const choices=(me.role==='super'?['student','teacher','system','academic']:['student','teacher']).filter(x=>x!==who.role);body.querySelector('[data-role-form]').innerHTML=box('เปลี่ยนบทบาท · '+e(who.name),`<form data-form="role" data-id="${e(key)}">${sel('role','บทบาทใหม่',choices.map(r=>[r,roleLabels[r]]))}${area('reason','หลักฐานการตรวจสอบหรือเหตุผล')}${submit('ยืนยันเปลี่ยนบทบาท')}</form>`);body.querySelector('[data-role-form] select').focus();}
      }catch(err){notice(err.message,true);}
    });
    root.addEventListener('submit',async ev=>{ev.preventDefault();const f=ev.target,d=Object.fromEntries(new FormData(f)),k=f.dataset.form,button=f.querySelector('[type=submit]');if(!button||button.disabled)return;button.disabled=true;
      try{
        if(k==='room'){const r=await call('classes',d);await refresh();notice('สร้างห้องแล้ว · รหัสเชิญ  '+r.code+'  · ใช้ได้ถึง '+thDate(r.expiresAt));return;}
        if(k==='question'){const payload=pack(f);if(!currentQ?.id&&currentQ?.content?.designSource)payload.designCaseId=currentQ.content.designSource.id;if(currentQ?.id){if(['draft','returned'].includes(currentQ.state))payload.id=currentQ.id;else payload.parentId=currentQ.id;}const r=await call('questions',payload);location.hash=base+'/item/'+r.id;return;}
        if(k==='submitItem'){if(!await confirm('ส่งรุ่นนี้ให้ผู้ตรวจทางวิชาการหรือไม่'))return;await call('submit',{id:currentQ.id,scope:d.scope,consent:!!d.consent});}
        if(k==='decision'){if(!await confirm('บันทึกผลตรวจของคุณหรือไม่'))return;await call('review',{id:currentQ.id,decision:d.decision,reason:d.reason,qualified:!!d.qualified,checked:!!d.checked});location.hash=base+'/review';return;}
        if(k==='role'){if(!await confirm('ยืนยันการเปลี่ยนสิทธิ์บัญชีหรือไม่'))return;await call('roles',{id:f.dataset.id,role:d.role,reason:d.reason});}
        if(k==='guide')await call('guidelines',{...d,checked:!!d.checked});
        if(k==='blueprint'){const mcq=Number(d.mcq),branch=Number(d.branch);if(mcq+branch<1||mcq+branch>50)throw Error('เลือกจำนวนรวม 1–50 ข้อ');const pool=bankItems().filter(q=>(!d.difficulty||q.difficulty===Number(d.difficulty))&&(!d.skill||q.skill===d.skill)&&(!d.disease||q.disease===d.disease));const a=pool.filter(q=>q.format==='mcq').slice(0,mcq),b=pool.filter(q=>q.format==='branch').slice(0,branch),ids=new Set([...a,...b].map(q=>q.id));for(const input of body.querySelectorAll('[name=qid]'))input.checked=ids.has(input.value);notice('เลือกข้อปรนัย '+a.length+'/'+mcq+' และเคส '+b.length+'/'+branch+' ข้อ จากคลังที่ผ่านการรับรอง กรุณาตรวจชุดและช่วงเวลาก่อนเผยแพร่');return;}
        if(k==='resolve')await call('resolve',{id:f.dataset.id,decision:d.decision,reason:d.reason});
        if(k==='incident'){const act=f.dataset.actionId;const payload={id:f.dataset.id,reason:d.reason};if(act==='remove'){payload.userId=payload.id;payload.id=target;}await call({remove:'remove-member',cancel:'cancel-event',retire:'retire',withdraw:'withdraw-guideline'}[act],payload);}
        if(k==='event'){if(!await confirm('เผยแพร่การแข่งขันและล็อกชุดข้อสอบนี้หรือไม่'))return;await call('events',{...d,scope:teacher?'classroom':'official',startsAt:timeVal(d.startsAt),endsAt:timeVal(d.endsAt),releaseAt:d.releaseAt?timeVal(d.releaseAt):undefined,seconds:Number(d.seconds),safetyRequired:!!d.safetyRequired,designated:!!d.designated,questionIds:new FormData(f).getAll('qid')});}
        await refresh();notice('บันทึกแล้ว');
      }catch(err){notice(err.message,true);}finally{button.disabled=false;}
    });
    try{await refresh();}catch(err){if(!root.isConnected)return;body.innerHTML=empty('โหลดข้อมูลไม่สำเร็จ');notice(err.message,true);}
  };
  if(window.customElements && !customElements.get('mcs-issue-report'))customElements.define('mcs-issue-report',class extends HTMLElement{
    connectedCallback(){
      this.innerHTML='<details class="stf"><summary>รายงานข้อสอบหรือขอตรวจเฉลย</summary><div class="panel" aria-live="polite"></div></details>';
      const el=this.querySelector('.panel'),details=this.querySelector('details'),attempt=this.getAttribute('attempt');let loaded=false;
      const render=async()=>{
        if(!window.MCS)return;const {api,esc:e}=window.MCS;
        try{const {items,issues}=await api('/api/issues?attempt='+encodeURIComponent(attempt));const left=items.filter(i=>!issues.some(t=>t.question_id===i.id));
          el.innerHTML=issues.map(t=>`<p>${e(items.find(i=>i.id===t.question_id)?.title||'ข้อสอบ')} · ${t.status==='open'?'กำลังรอตรวจ':e(t.resolution)}</p>`).join('')+(left.length?`<form><label>ข้อที่ต้องการรายงาน<select name="itemId">${left.map(i=>`<option value="${e(i.id)}">${e(i.title)}</option>`).join('')}</select></label><label>ประเด็นที่ต้องการตรวจ<textarea minlength="5" maxlength="900" name="reason" required></textarea></label><label>ลิงก์อ้างอิง (ถ้ามี)<input type="url" name="sourceUrl"></label><p>กรุณาใช้เฉพาะข้อมูลของข้อสอบและเว้นข้อมูลที่ระบุตัวผู้ป่วย</p><button class="primary" type="submit">ส่งให้ผู้ตรวจวิชาการ</button><span role="status"></span></form>`:'');loaded=true;
          const form=el.querySelector('form');form?.addEventListener('submit',async ev=>{ev.preventDefault();const d=new FormData(form);const button=form.querySelector('button');button.disabled=true;try{await api('/api/issues',{attempt,questionId:d.get('itemId'),reason:d.get('reason'),sourceUrl:d.get('sourceUrl')});await render();}catch(err){form.querySelector('[role=status]').textContent=err.message;button.disabled=false;}});
        }catch(err){el.textContent=err.message;}
      };
      details.addEventListener('toggle',()=>{if(details.open&&!loaded)render();});
    }
  });
})();
