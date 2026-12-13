// Read-only organizer console. Only the selected event's metadata is observed.
const server = {source:'server'};
const id = x => typeof x === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(x);
const text = x => typeof x === 'string' && x.trim() ? x : '—';
const count = n => Number.isSafeInteger(n) && n >= 0 ? n : '—';
const time = t => t?.toDate ? t.toDate().toLocaleString('th-TH',{
  timeZone:'Asia/Bangkok', dateStyle:'medium', timeStyle:'medium'
}) : 'ยังไม่ระบุ';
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
  const el = add(parent,'table');
  add(el,'caption',caption);
  const header = add(add(el,'thead'),'tr');
  for(const column of columns)add(header,'th',column).scope = 'col';
  const body = add(el,'tbody');
  return (...values) => {
    const row = add(body,'tr');
    for(const v of values)add(row,'td',v);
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
  const mode = add(add(form,'label','ประเภท'), 'select');
  add(mode,'option','รอบซ้อม').value = 'practice';
  add(mode,'option','รอบจริง').value = 'official';
  const input = add(add(form,'label','รหัสอีเวนต์'),'input');
  input.required = true;
  input.maxLength = 64;
  input.autocapitalize = 'none';
  input.spellcheck = false;
  input.dir = 'ltr';
  input.placeholder = 'Event ID';
  const submit = add(form,'button','ดูสถานะ');
  const notice = add(picker,'p');
  notice.setAttribute('role','status');
  const training = section('ความพร้อมของคลังฝึก');
  const bank = add(training,'div','กำลังอ่านข้อมูล…');
  bank.setAttribute('aria-live','polite');
  const refresh = button(training,'อัปเดตข้อมูล',overview);
  refresh.className = 'secondary';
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
      add(bank,'strong',items.length+' ชุด · '+items.reduce((n,i)=>n+Number(i.questionCount||0),0)+' ข้อ');
      add(bank,'p','เวอร์ชัน '+text(m.version)+' · อัปเดต '+time(m.updatedAt));
      const counts = new Map();
      for(const item of items){
        const state = item.reviewStatus || 'ไม่ระบุสถานะ';
        counts.set(state,(counts.get(state)||0)+1);
      }
      add(bank,'p',[...counts].map(([k,n])=>k+' '+n+' ชุด').join(' · '));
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
        const heading = (official?'รอบจริง':'รอบซ้อม')+' · '+key;
        notice.textContent = 'แสดงข้อมูล '+heading;
        report.hidden = false;
        add(report,'h2',heading);
        add(report,'strong','สถานะ ณ '+time(status.generatedAt)+' น. เวลาไทย · '+(phases.get(status.phase)||'ยังไม่ระบุ'));
        add(report,'p','สรุปนี้อัปเดตเมื่อผู้จัดเรียกใช้สคริปต์ กด “อัปเดตสถานะ” เพื่ออ่านสรุปล่าสุด');
        add(report,'p','เวอร์ชัน '+text(status.bankVersion)+' · '+count(status.caseCount)+' ชุด · '+count(status.questionCount)+' ข้อ · ตรวจทาน '+text(status.reviewStatus));
        add(report,'p','เปิด '+time(event.opensAt)+' · ปิด '+time(event.closesAt)+' น. เวลาไทย');
        if(status.runId)add(report,'p','รหัสผล '+text(status.runId)+(event.publishedRunId === status.runId?' · ประกาศแล้ว':' · ยังไม่ประกาศ'));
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
          add(body,'p',names[i]+' · '+(a && a.bankVersion === event.bankVersion ? time(a.opensAt)+' – '+time(a.closesAt)+' น.' : 'ยังไม่ระบุ'));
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
            row(text(candidateCode),text(alias),admitted === true ? 'ผ่าน':'ไม่ผ่าน');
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
        for(const r of rows)row(r.rank,r.code+' · '+r.alias,[r.D,r.S,r.I].join(' / '),r.score);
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
