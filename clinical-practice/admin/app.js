// Read-only organizer console. Only the selected event's metadata is observed.
const server = {source:'server'};
const id = x => typeof x === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(x);
const text = x => typeof x === 'string' && x.trim() ? x : '—';
const count = n => Number.isSafeInteger(n) && n >= 0 ? n : '—';
// Fixed ISO date order and 24-hour time in both languages. No UI date is parsed.
const zones = [['Asia/Bangkok','ICT (UTC+07:00)'],['Asia/Singapore','SGT (UTC+08:00)']]
  .map(([timeZone,label])=>[new Intl.DateTimeFormat('en-US',{
    timeZone,calendar:'gregory',numberingSystem:'latn',hourCycle:'h23',
    year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'
  }),label]);
function time(parent,t){
  if(!t?.toDate){add(parent,'span','ยังไม่ระบุ');return;}
  const date=t.toDate();
  const group=add(parent,'span');group.className='times';
  for(const [fmt,zone] of zones){
    const p=Object.fromEntries(fmt.formatToParts(date).map(x=>[x.type,x.value]));
    const el=add(group,'time',p.year+'-'+p.month+'-'+p.day+' '+p.hour+':'+p.minute+':'+p.second+' '+zone);
    el.dateTime=date.toISOString();
    el.translate=false;
    el.lang='en-US';
  }
}
// One compact Bangkok time for dense tables.
function shortTime(parent,t){
  if(!t?.toDate){add(parent,'span','—');return;}
  const date=t.toDate();
  const p=Object.fromEntries(zones[0][0].formatToParts(date).map(x=>[x.type,x.value]));
  const el=add(parent,'time',p.year+'-'+p.month+'-'+p.day+' '+p.hour+':'+p.minute+' ICT');
  el.dateTime=date.toISOString();
  el.translate=false;
  el.lang='en-US';
}
// Only leaf values (never labels, errors or views) are exempt from localization.
function original(value){
  const el=document.createElement('bdi');
  el.textContent=text(value);
  el.translate=false;
  el.lang=/[\u0E00-\u0E7F]/u.test(el.textContent)?'th-TH':'en-US';
  return el;
}
function parts(parent,...values){
  for(const value of values){
    if(value instanceof Node)parent.append(value);
    else add(parent,'span',value);
  }
  return parent;
}
const reviewStates=new Map([
  ['pending','รอการตรวจรับรองทางวิชาการ'],['approved','ผ่านการรับรองทางวิชาการ'],
  ['reviewed','ตรวจทานแล้ว'],['draft','ร่าง']
]);
const reviewLabel=key=>reviewStates.get(key)||'ไม่ระบุสถานะ';
const quantities=(cases,questions)=>'จำนวนเคส '+count(cases)+' ชุด · คำถาม '+count(questions)+' ข้อ';
const phases = new Map([
  ['DRAFT','ร่าง'],['VALIDATED','ตรวจข้อมูลแล้ว'],['ARMED','พร้อมแข่งขัน'],
  ['RUNNING','กำลังแข่งขัน'],['CLOSED','ปิดรอบ'],['GRADED','ให้คะแนนแล้ว'],
  ['PUBLISHED','ประกาศผลแล้ว'],['REVIEW_RELEASED','เปิดทบทวนแล้ว'],['CANCELLED','ยกเลิกรอบแล้ว']
]);
function add(parent,tag,label){
  const el = document.createElement(tag);
  if(label !== undefined)el.textContent = label;
  parent.append(el);
  return el;
}
function button(parent,label,onClick){
  const el = add(parent,'button',label);
  el.type = 'button';
  el.onclick = onClick;
  return el;
}
function table(parent,caption,columns){
  const frame=add(parent,'div');
  frame.className='table-frame';
  frame.setAttribute('role','region');
  frame.setAttribute('aria-label',caption);
  frame.tabIndex=0;
  const el = add(frame,'table');
  add(el,'caption',caption);
  const header = add(add(el,'thead'),'tr');
  for(const column of columns)add(header,'th',column).scope = 'col';
  const body = add(el,'tbody');
  return (...values) => {
    const row = add(body,'tr');
    for(const v of values){
      const cell=add(row,'td');
      if(v instanceof Node)cell.append(v);
      else cell.textContent=v;
    }
  };
}
function confirmed(snap){
  return snap.metadata?.fromCache === false && snap.metadata.hasPendingWrites === false;
}
async function read(ref){
  const snap = await ref.get(server);
  if(!confirmed(snap))throw {code:'unavailable'};
  return snap;
}
function checkedRows(rows){
  if(!Array.isArray(rows))return null;
  const codes = new Set(), result = [];
  for(const r of rows){
    if(!r || !id(r.candidateCode) || codes.has(r.candidateCode) ||
       ![r.D,r.S,r.I].every(n => Number.isInteger(n) && n >= 0 && n <= 4) ||
       r.scoreUnits !== 25*r.D + 25*r.S + 50*r.I || r.score !== r.scoreUnits/4)return null;
    codes.add(r.candidateCode);
    result.push({code:r.candidateCode,alias:text(r.alias),rank:r.rank,score:r.score,D:r.D,S:r.S,I:r.I});
  }
  result.sort((a,b)=>b.score-a.score);
  let rank = 0;
  for(const [i,row] of result.entries()){
    if(!i || row.score !== result[i-1].score)rank = i+1;
    if(row.rank !== rank)return null;
  }
  return result;
}
function csv(rows){
  // Keep F's two numeric columns. No user-supplied strings or identifiers.
  const data = ['rank,score',...rows.map(r=>[r.rank,r.score].join(','))].join('\r\n');
  const a = document.createElement('a');
  const url = URL.createObjectURL(new Blob(['\uFEFF',data],{type:'text/csv;charset=utf-8'}));
  a.href = url; a.download = 'mcs-results.csv'; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),0);
}
// Learner levels (mcs_users). Self-reported practice data: no names, emails or user IDs leave this page.
const tierNames = new Map([[1,'พื้นฐาน'],[2,'ปานกลาง'],[3,'ขั้นสูง']]);
const sourceNames = new Map([['placement','แบบวัดระดับ'],['manual','เลือกเอง'],['adaptive','ปรับอัตโนมัติ'],['account','จากบัญชี']]);
const tally = n => Number.isSafeInteger(n) && n >= 0 && n <= 1e6 ? n : null;
function learner(doc){
  const d = doc.data() || {}, p = d.placement;
  const placed = p && [p.b,p.i,p.a].every(n=>Number.isInteger(n) && n >= 0 && n <= 4) ? [p.b,p.i,p.a] : null;
  const answered = tally(d.answered), correct = tally(d.correct);
  return {level:tierNames.has(d.level)?d.level:0, source:sourceNames.has(d.levelSource)?d.levelSource:'',
    placed, sets:tally(d.sets), answered, correct:correct!==null && answered!==null && correct<=answered?correct:null,
    updatedAt:d.updatedAt?.toDate?d.updatedAt:null};
}
function learnerCsv(rows){
  const cells = r => [r.level||'',r.source,...(r.placed||['','','']),r.sets??'',r.answered??'',r.correct??'',
    r.updatedAt?r.updatedAt.toDate().toISOString():''];
  const data = ['level,levelSource,placementBasic,placementIntermediate,placementAdvanced,sets,answered,correct,updatedAt',
    ...rows.map(r=>cells(r).join(','))].join('\r\n');
  const a = document.createElement('a');
  const url = URL.createObjectURL(new Blob(['﻿',data],{type:'text/csv;charset=utf-8'}));
  a.href = url; a.download = 'mcs-learner-levels.csv'; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),0);
}
function mayPreview(event,status){
  return event.ready === true && event.cancelled === false &&
    status?.bankVersion === event.bankVersion && id(status?.runId) &&
    ['GRADED','PUBLISHED','REVIEW_RELEASED'].includes(status.phase) &&
    status.generatedAt?.toMillis() >= event.closesAt?.toMillis();
}

export function mount(panel,db,current,fail){
  let revision = 0, stop, timer, disposed = false;
  const active = () => !disposed && current();
  const home = add(panel,'h1','ภาพรวมสำหรับผู้จัด');
  home.tabIndex = -1; home.focus();
  function section(name){
    const s = add(panel,'section');
    add(s,'h2',name);
    return s;
  }
  const picker = section('ตรวจสถานะอีเวนต์');
  const form = add(picker,'form');
  form.autocomplete = 'off';
  form.noValidate = true;
  const mode = add(add(form,'label','ประเภท'), 'select');
  add(mode,'option','รอบซ้อม').value = 'practice';
  add(mode,'option','รอบจริง').value = 'official';
  const input = add(add(form,'label','รหัสอีเวนต์'),'input');
  input.required = true;
  input.maxLength = 64;
  input.autocapitalize = 'none';
  input.spellcheck = false;
  input.dir = 'ltr';
  input.placeholder = 'รหัสอีเวนต์';
  const submit = add(form,'button','ดูสถานะ');
  const notice = add(picker,'p');
  notice.setAttribute('role','status');
  const training = section('ความพร้อมของคลังฝึก');
  const bank = add(training,'div','กำลังอ่านข้อมูล…');
  bank.setAttribute('aria-live','polite');
  const refresh = button(training,'อัปเดตข้อมูล',overview);
  refresh.className = 'secondary';
  const people = section('ข้อมูลผู้เรียน');
  people.className = 'wide learners';
  add(people,'p','ระดับความยากและยอดการฝึกที่ผู้เรียนบันทึกจากบัญชีของตนเอง ไม่มีชื่อ อีเมล หรือรหัสผู้ใช้');
  const roll = add(people,'div');
  roll.setAttribute('aria-live','polite');
  const loadPeople = button(people,'ดูข้อมูลผู้เรียน',learners);
  loadPeople.className = 'secondary';
  let peopleTicket = 0;
  // Read on request only (up to 500 documents), never on page open.
  async function learners(){
    const ticket = ++peopleTicket, live = () => active() && ticket === peopleTicket;
    loadPeople.disabled = true;
    roll.replaceChildren();
    add(roll,'p','กำลังอ่านข้อมูลผู้เรียน…');
    try{
      const snap = await read(db.collection('mcs_users').orderBy('updatedAt','desc').limit(500));
      if(!live())return;
      const rows = snap.docs.map(learner);
      roll.replaceChildren();
      loadPeople.textContent = 'อัปเดตข้อมูลผู้เรียน';
      if(!rows.length){add(roll,'p','ยังไม่มีผู้เรียนบันทึกข้อมูล');return}
      const counts = [0,0,0,0];
      for(const r of rows)counts[r.level]++;
      add(roll,'strong','ผู้เรียน '+rows.length+' คน');
      const list = add(roll,'ul');
      for(const n of [1,2,3,0])if(n||counts[0])parts(add(list,'li'),n?tierNames.get(n):'ยังไม่มีระดับ',' · ','จำนวน '+counts[n]+' คน');
      if(snap.size >= 500)add(roll,'p','แสดง 500 คนที่อัปเดตล่าสุด');
      const row = table(roll,'ผู้เรียนที่อัปเดตล่าสุด',['ลำดับ','ระดับ','ที่มาของระดับ','ผลวัดระดับ (พื้นฐาน / ปานกลาง / ขั้นสูง)','ชุดที่ฝึก','ตอบถูก / ตอบทั้งหมด','อัปเดตล่าสุด']);
      const state = add(roll,'p');
      state.setAttribute('role','status');
      const more = button(roll,'ดูเพิ่ม',()=>show(20));
      let shown = 0;
      function show(n){
        for(const r of rows.slice(shown,shown+n)){
          const when = document.createElement('span');
          shortTime(when,r.updatedAt);
          row(String(++shown),r.level?tierNames.get(r.level):'ยังไม่มีระดับ',r.source?sourceNames.get(r.source):'—',
            r.placed?r.placed.join(' / '):'—',r.sets===null?'—':String(r.sets),
            r.answered===null?'—':(r.correct===null?'—':r.correct)+' / '+r.answered,when);
        }
        state.textContent = 'แสดง '+shown+' คน';
        more.hidden = shown >= rows.length;
      }
      show(20);
      const download = button(roll,'ดาวน์โหลด CSV',()=>learnerCsv(rows));
      download.className = 'secondary';
      add(roll,'p','ไฟล์มีเฉพาะระดับและยอดการฝึก ไม่มีชื่อ อีเมล หรือรหัสผู้ใช้');
    }catch(e){
      if(!live())return;
      roll.replaceChildren();
      // Until the owner publishes the mcs_users rule, this section alone says so; the rest of the console keeps working.
      if(e?.code === 'permission-denied'){
        add(roll,'strong','รอเปิดสิทธิ์อ่านข้อมูลผู้เรียน');
        add(roll,'p','เจ้าของโครงการต้องเผยแพร่กฎความปลอดภัยของ mcs_users ใน Firebase Console ก่อน ระหว่างนี้ระดับของผู้เรียนยังเก็บในเบราว์เซอร์ของแต่ละคนตามปกติ');
      } else add(roll,'p','อ่านข้อมูลผู้เรียนไม่สำเร็จ กรุณาลองอีกครั้ง');
    }finally{if(live())loadPeople.disabled = false}
  }
  const report = add(panel,'section');
  report.hidden = true;

  async function overview(){
    refresh.disabled = true;
    try{
      const [catalog,meta] = await Promise.all([
        read(db.collection('catalog6')),
        read(db.doc('competitionAdmin/training/reports/bank'))
      ]);
      if(!active())return;
      const items = catalog.docs.map(d=>JSON.parse(d.data().body));
      const m = meta.data() || {};
      bank.replaceChildren();
      add(bank,'strong',quantities(items.length,items.reduce((n,i)=>n+Number(i.questionCount||0),0)));
      const update=parts(add(bank,'p'),'เวอร์ชัน',' ',original(m.version),' · ','อัปเดตเมื่อ');
      time(update,m.updatedAt);
      const counts = new Map();
      for(const item of items){
        const state = item.reviewStatus;
        counts.set(state,(counts.get(state)||0)+1);
      }
      for(const [key,n] of counts)parts(add(bank,'p'),reviewLabel(key),' · ','รวม '+n+' ชุด');
      refresh.disabled = false;
    }catch(e){if(active())fail(e)}
  }

  function reset(){
    ++revision;
    clearTimeout(timer);
    stop?.(); stop = null;
    report.replaceChildren();
    report.hidden = true;
    notice.textContent = '';
    submit.textContent = 'ดูสถานะ';
  }
  mode.onchange = input.oninput = reset;
  form.onsubmit = e => {
    e.preventDefault();
    reset();
    if(!active())return;
    const key = input.value.trim(), official = mode.value === 'official';
    if(!id(key)){
      notice.textContent = 'ใช้ A–Z, a–z, 0–9, ขีดกลาง หรือขีดล่าง 1–64 ตัว';
      input.focus();
      return;
    }
    const modeName = mode.value;
    const eventRef = db.doc((official?'competitionEvents/':'practiceEvents/')+key);
    const adminPath = (official?'competitionAdmin/':'practiceAdmin/')+key;
    const statusRef = db.doc(adminPath+'/status/current');
    const selected = revision;
    const valid = () => active() && selected === revision;
    let version = 0;
    const error = reason => { if(valid())fail(reason) };
    notice.textContent = 'กำลังอ่านสถานะ…';
    timer = setTimeout(()=>error({code:'deadline-exceeded'}),15000);
    stop = eventRef.onSnapshot({includeMetadataChanges:true}, async snap => {
      if(!valid())return;
      if(!confirmed(snap)){
        if(version || snap.metadata?.hasPendingWrites)error({code:'unavailable'});
        return;
      }
      clearTimeout(timer);
      const request = ++version;
      const live = () => valid() && request === version;
      report.replaceChildren();
      report.hidden = true;
      submit.textContent = 'อัปเดตสถานะ';
      const event = snap.data();
      if(!event || event.mode !== modeName){
        notice.textContent = 'ไม่พบอีเวนต์ในรอบที่เลือก';
        return;
      }
      if(event.cancelled !== false){
        notice.textContent = event.cancelled === true ? 'ยกเลิกรอบแล้ว' : 'ตรวจสอบสถานะรอบไม่ได้';
        return;
      }
      notice.textContent = 'กำลังอ่านสรุปจากผู้จัด…';
      try{
        const status = (await read(statusRef)).data();
        if(!live())return;
        if(!status || !status.generatedAt?.toDate || !event.bankVersion || status.bankVersion !== event.bankVersion){
          notice.textContent = 'ยังไม่มีสรุปที่ตรงกับเวอร์ชันของรอบนี้';
          return;
        }
        const heading = official?'รอบจริง':'รอบซ้อม';
        notice.replaceChildren();
        parts(notice,'แสดงข้อมูล',' ',heading,' · ',original(key));
        report.hidden = false;
        parts(add(report,'h2'),heading,' · ',original(key));
        const stamp=parts(add(report,'strong'),phases.get(status.phase)||'ยังไม่ระบุ',' · ','สถานะ ณ');
        time(stamp,status.generatedAt);
        add(report,'p','สรุปนี้อัปเดตเมื่อผู้จัดเรียกใช้สคริปต์ กด “อัปเดตสถานะ” เพื่ออ่านสรุปล่าสุด');
        parts(add(report,'p'),'เวอร์ชัน',' ',original(status.bankVersion),' · ',quantities(status.caseCount,status.questionCount));
        add(report,'p',reviewLabel(status.reviewStatus));
        time(add(report,'p','เปิดรอบ'),event.opensAt);
        time(add(report,'p','ปิดรับคำตอบ'),event.closesAt);
        if(status.runId)parts(add(report,'p'),'รหัสผล',' ',original(status.runId),' · ',
          event.publishedRunId === status.runId?'ประกาศแล้ว':'ยังไม่ประกาศ');
        const guard = reason => { if(live())fail(reason) };
        schedule(eventRef,event,live,guard);
        roster(eventRef,status,live,guard);
        preview({event,status,eventRef,statusRef,adminPath,live,guard});
      }catch(reason){if(live())fail(reason)}
    },error);
  };

  function schedule(ref,event,live,guard){
    const slot = add(report,'details');
    add(slot,'summary','กำหนดเวลาแต่ละสนาม');
    slot.ontoggle = async () => {
      if(!live() || !slot.open)return;
      slot.ontoggle = null;
      const body = add(slot,'div','กำลังอ่านกำหนดเวลา…');
      try{
        const names = ['D','S','I'];
        const arenas = await Promise.all(names.map(a=>read(ref.collection('arenas').doc(a))));
        if(!live())return;
        body.replaceChildren();
        for(const [i,snap] of arenas.entries()){
          const a = snap.data();
          const line=parts(add(body,'p'),names[i],' · ');
          if(a && a.bankVersion===event.bankVersion){
            parts(line,'เปิดรอบ');time(line,a.opensAt);
            parts(line,'ปิดรับคำตอบ');time(line,a.closesAt);
          } else parts(line,'ยังไม่ระบุ');
        }
      }catch(e){guard(e)}
    };
  }

  function roster(ref,status,live,guard){
    const slot = add(report,'details');
    add(slot,'summary','รายชื่อผู้เข้าร่วม · '+count(status.rosterCount)+' คน');
    const body = add(slot,'div');
    let page = 0;
    slot.ontoggle = () => {
      body.replaceChildren();
      const ticket = ++page;
      if(!live() || !slot.open)return;
      const visible = () => live() && slot.open && ticket === page;
      const row = table(body,'รายชื่อในรอบนี้',['รหัส','ชื่อแสดงผล','สิทธิ์เข้าร่วม']);
      const state = add(body,'p');
      state.setAttribute('role','status');
      const more = button(body,'ดูเพิ่ม',load);
      let cursor, shown = 0;
      async function load(){
        if(!visible())return;
        more.disabled = true;
        state.textContent = 'กำลังอ่านรายชื่อ…';
        try{
          let query = ref.collection('entrants').orderBy(firebase.firestore.FieldPath.documentId()).limit(20);
          if(cursor)query = query.startAfter(cursor);
          const list = await read(query);
          if(!visible())return;
          for(const doc of list.docs){
            const {candidateCode,alias,admitted} = doc.data();
            row(original(candidateCode),original(alias),admitted === true ? 'ผ่าน':'ไม่ผ่าน');
            cursor = doc.id;
            ++shown;
          }
          state.textContent = 'แสดง '+shown+' คน';
          more.hidden = list.size < 20;
          more.disabled = false;
        }catch(e){guard(e)}
      }
      load();
    };
  }

  function preview({event,status,eventRef,statusRef,adminPath,live,guard}){
    const slot = add(report,'article');
    add(slot,'h3','ผลหลังปิดรอบ');
    if(!mayPreview(event,status)){
      add(slot,'p','ดูผลได้เมื่อปิดรอบและผู้จัดให้คะแนนแล้ว');
      return;
    }
    const ref = db.doc(adminPath+'/resultPreviews/'+status.runId);
    const state = add(slot,'p');
    state.setAttribute('role','status');
    const open = button(slot,'ดูตัวอย่างผล',async () => {
      if(!live())return;
      open.disabled = true;
      state.textContent = 'กำลังตรวจสอบผล…';
      try{
        const snap = await read(ref);
        if(!live())return;
        const rows = checkedRows(snap.data()?.rows);
        if(!rows?.length){
          state.textContent = rows ? 'ไม่มีผู้เข้าร่วมที่มีผลคะแนน' : 'ไม่พบผลที่สมบูรณ์สำหรับรอบนี้';
          return;
        }
        open.remove();
        state.textContent = 'ผลสำหรับผู้จัด · '+rows.length+' คน';
        const row = table(slot,'จำนวนข้อถูกและคะแนนรวม',['อันดับ','ผู้เข้าร่วม','D / S / I','คะแนน']);
        for(const r of rows)row(r.rank,parts(document.createElement('span'),original(r.code),' · ',original(r.alias)),
          [r.D,r.S,r.I].join(' / '),r.score);
        if(event.publishedRunId !== status.runId)return;
        const download = button(slot,'ดาวน์โหลด CSV',async () => {
          if(!live())return;
          download.disabled = true;
          try{
            // Re-authorize on the server and recheck both pointers before exporting.
            const [e,s,p] = await Promise.all([read(eventRef),read(statusRef),read(ref)]);
            if(!live())return;
            const latest = e.data(), summary = s.data(), results = checkedRows(p.data()?.rows);
            if(latest?.mode !== event.mode || latest.bankVersion !== event.bankVersion ||
               latest.publishedRunId !== status.runId || summary?.runId !== status.runId ||
               !mayPreview(latest,summary) || JSON.stringify(results) !== JSON.stringify(rows)){
              reset();
              notice.textContent = 'ข้อมูลเปลี่ยนแปลง กรุณาอ่านสถานะอีกครั้ง';
              return;
            }
            csv(results);
            download.disabled = false;
          }catch(e){guard(e)}
        });
        add(slot,'p','ไฟล์มีเฉพาะอันดับและคะแนนรวม');
      }catch(e){guard(e)}
    });
  }

  overview();
  return () => { disposed = true; reset(); panel.replaceChildren() };
}
