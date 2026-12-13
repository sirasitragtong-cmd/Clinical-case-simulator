// Read-only organizer console. Render only approved fields from the public schedule and generated reports.
const time = value => value?.toDate ? value.toDate().toLocaleString('th-TH',{timeZone:'Asia/Bangkok',dateStyle:'short',timeStyle:'short'}) : 'ยังไม่ระบุ';
const value = v => typeof v === 'string' && v.trim() ? v : '—';
function add(parent,tag,text){
  const el = document.createElement(tag);
  if(text !== undefined)el.textContent = text;
  parent.append(el);
  return el;
}
function status(e){
  if(e.cancelled)return 'ยกเลิก';
  if(!e.ready)return 'ยังไม่พร้อม';
  if(!e.opensAt?.toMillis || !e.closesAt?.toMillis)return 'รอกำหนดเวลา';
  if(Date.now() >= e.closesAt.toMillis())return 'ปิดรอบ';
  return Date.now() >= e.opensAt.toMillis() ? 'กำลังแข่ง' : 'พร้อม';
}
function csv(rows){
  // Columns are generated ordinals and validated numbers only.
  const data = ['rank,score',...rows.map(r=>[r.rank,r.score].join(','))].join('\r\n');
  const a = document.createElement('a');
  const url = URL.createObjectURL(new Blob(['\uFEFF',data],{type:'text/csv;charset=utf-8'}));
  a.href = url; a.download = 'mcs-results.csv'; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),0);
}
export function mount(panel,db,current,fail){
  const live = [];
  let generation = 0,clock;
  const server = {source:'server'};
  const home = add(panel,'h1','ภาพรวมสำหรับผู้จัด');
  home.tabIndex = -1; home.focus();
  function section(name){
    const s = add(panel,'section');
    add(s,'h2',name);
    const body = add(s,'div','กำลังอ่านข้อมูล…');
    body.setAttribute('aria-live','polite');
    return body;
  }
  const bank = section('ความพร้อมของคลังฝึก');
  const schedule = section('สถานะอีเวนต์ · เวลาไทย');
  const results = section('ผลหลังปิดรอบ');
  const refresh = add(panel,'button','อัปเดตข้อมูล');
  refresh.onclick = () => location.reload();
  async function overview(){
    const [catalog,meta] = await Promise.all([
      db.collection('catalog6').get(server),
      db.doc('competitionAdmin/training/reports/bank').get(server)
    ]);
    if(!current())return;
    const items = catalog.docs.map(d=>JSON.parse(d.data().body));
    const m = meta.data() || {};
    bank.replaceChildren();
    add(bank,'strong',items.length+' ชุด · '+items.reduce((n,i)=>n+Number(i.questionCount||0),0)+' ข้อ');
    add(bank,'p','เวอร์ชัน '+value(m.version)+' · อัปเดต '+time(m.updatedAt));
    const counts = new Map();
    for(const item of items){
      const state = item.reviewStatus || 'ไม่ระบุสถานะ';
      counts.set(state,(counts.get(state)||0)+1);
    }
    add(bank,'p',[...counts].map(([k,n])=>k+' '+n+' ชุด').join(' · '));
  }
  async function roster(event,slot){
    const list = await event.collection('entrants').get(server);
    if(!current() || !slot.isConnected)return;
    slot.replaceChildren();
    add(slot,'strong',list.size+' คน');
    for(const doc of list.docs)add(slot,'p',value(doc.data().alias));
  }
  async function preview(id,slot,n){
    const snap = await db.doc('competitionAdmin/'+id+'/reports/results').get(server);
    if(!current() || generation!==n)return;
    const data = snap.data();
    if(!data){add(slot,'p','รอผลจากผู้จัด');return}
    add(slot,'p','สถานะการตรวจ '+value(data.gradingStatus));
    if(!Array.isArray(data.rows) || !data.rows.length)return;
    const rows = data.rows.map(({rank,score})=>({rank,score}));
    if(!rows.every(r=>Number.isSafeInteger(r.rank)&&r.rank>0&&Number.isFinite(r.score))) {
      add(slot,'p','รูปแบบผลไม่สมบูรณ์');return;
    }
    add(slot,'p','ผู้เข้าร่วม '+rows.length+' คน');
    for(const r of rows)add(slot,'p','อันดับ '+r.rank+' · '+r.score+' คะแนน');
    add(slot,'button','ดาวน์โหลด CSV').onclick = () => {if(current() && n===generation)csv(rows)};
  }
  function draw(events){
    const n = ++generation;
    clearInterval(clock);
    schedule.replaceChildren();results.replaceChildren();
    if(events.empty){
      add(schedule,'p','ยังไม่มีอีเวนต์');
      add(results,'p','ยังไม่มีรอบที่ปิดแล้ว');
      return;
    }
    const labels = [];
    for(const evt of events.docs){
      const e = evt.data(), title = value(e.title);
      const s = add(schedule,'article');
      add(s,'h3',title);
      function arena(a){
        labels.push([add(s,'strong',status(a)),a]);
        add(s,'p',time(a.opensAt)+' – '+time(a.closesAt));
      }
      arena(e);
      for(const a of Array.isArray(e.arenas)?e.arenas:[]){
        add(s,'h3',value(a.title));arena({...a,ready:e.ready && a.ready!==false,cancelled:e.cancelled||a.cancelled});
      }
      const details = add(s,'details');
      add(details,'summary','รายชื่อผู้เข้าร่วม');
      const people = add(details,'div','กำลังอ่านข้อมูล…');
      details.ontoggle = () => {
        if(!current() || !details.open || n!==generation)return;
        details.ontoggle = null; roster(evt.ref,people).catch(err=>{if(n===generation)fail(err)});
      };
      const r = add(results,'article');
      add(r,'h3',title);
      if(status(e)==='ปิดรอบ')preview(evt.id,r,n).catch(err=>{if(n===generation)fail(err)});
      else add(r,'p',e.cancelled?'ยกเลิกรอบแล้ว':'ดูผลได้หลังปิดรอบ');
    }
    clock = setInterval(()=>{for(const [label,row] of labels)label.textContent=status(row)},15000);
  }
  overview().catch(fail);
  live.push(db.collection('events').onSnapshot({includeMetadataChanges:true},snap=>{
    if(!current())return;
    if(snap.metadata.fromCache || snap.metadata.hasPendingWrites){
      if(generation)fail();
      return;
    }
    try{draw(snap)}catch(e){fail(e)}
  },fail));
  return ()=>{ ++generation;clearInterval(clock);for(const stop of live)stop();panel.replaceChildren() };
}