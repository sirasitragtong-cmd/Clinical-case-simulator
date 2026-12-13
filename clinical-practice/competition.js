(function(){
  'use strict';

  const ids = /^(?!__.*__$)[A-Za-z0-9_-]{1,64}$/;
  const arenas = ['D','S','I'];
  const titles = {D:'ด้านโรค', S:'ทักษะปฏิบัติ', I:'บูรณาการ'};
  const questions = ['q1','q2','q3','q4'];
  const letters = 'ABCD';
  const escape = value => String(value ?? '').replace(/[&<>"']/g,
    c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const button = (name,text,light=false,disabled=false) =>
    `<button type="button" data-action="${name}" class="${light?'mc-light':''}" ${disabled?'disabled':''}>${escape(text)}</button>`;
  const backLink = '<a class="mc-light" href="#competition">เปลี่ยนรหัสกิจกรรม</a>';
  const actions = items => `<div class="mc-actions">${items}</div>`;
  const note = msg => `<p role="status" class="mc-note">${escape(msg)}</p>`;
  const alert = msg => `<p role="alert" class="mc-alert">${escape(msg)}</p>`;
  const error = code => Object.assign(new Error(code),{code});
  const requireData = condition => { if(!condition) throw error('invalid'); };
  const isText = value => typeof value==='string' && value.trim().length>0;
  const hhmm = timestamp => new Intl.DateTimeFormat('th-TH',{
    hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Asia/Bangkok'
  }).format(timestamp);
  const dateTime = timestamp => new Intl.DateTimeFormat('th-TH',{
    day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Bangkok'
  }).format(timestamp)+' เวลา '+hhmm(timestamp)+' น.';
  const remaining = ms => {
    const seconds=Math.max(0,Math.ceil(ms/1000));
    return [Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
  };

  // fy-v1. Only the order of displayed options changes. The stored identity never does.
  async function shuffle(options,seed,bankVersion,arena,questionId){
    const encoded=new TextEncoder().encode(JSON.stringify([seed,bankVersion,arena,questionId]));
    const hash=new DataView(await crypto.subtle.digest('SHA-256',encoded));
    const result=options.slice();
    for(let i=result.length-1,k=0;i>0;i--,k++){
      const j=hash.getUint32(k*4,false)%(i+1);
      [result[i],result[j]]=[result[j],result[i]];
    }
    return result;
  }

  function decode(v){
    if('stringValue' in v) return v.stringValue;
    if('integerValue' in v) return Number(v.integerValue);
    if('doubleValue' in v) return v.doubleValue;
    if('timestampValue' in v) return Date.parse(v.timestampValue);
    if('booleanValue' in v) return v.booleanValue;
    if('arrayValue' in v) return (v.arrayValue.values||[]).map(decode);
    if('mapValue' in v) return decodeFields(v.mapValue.fields);
    if('nullValue' in v) return null;
    throw error('invalid');
  }
  function decodeFields(fields){
    return Object.fromEntries(Object.entries(fields||{}).map(([key,v])=>[key,decode(v)]));
  }

  function failureMessage(err){
    const code=String(err?.code||'');
    if(code.startsWith('auth/') || code==='unauthenticated')
      return 'ยืนยันบัญชีไม่ได้ โปรดเข้าสู่ระบบด้วยบัญชีเดิมอีกครั้ง';
    if(code==='permission-denied')
      return 'ไม่มีสิทธิ์ในขั้นตอนนี้ โปรดตรวจสอบบัญชี รหัสกิจกรรม และเวลากับผู้คุมสอบ';
    if(code==='resource-exhausted')
      return 'คำขอเกินโควตาของระบบ โปรดแจ้งผู้คุมสอบและรอก่อนลองใหม่';
    if(code==='invalid') return 'ข้อมูลกิจกรรมไม่ตรงกัน โปรดแจ้งผู้คุมสอบ';
    if(code==='offline') return 'ออฟไลน์ โปรดเชื่อมต่ออินเทอร์เน็ต เวลายังเดินต่อ';
    return 'ยังเชื่อมต่อเซิร์ฟเวอร์ไม่ได้ โปรดตรวจสอบเครือข่าย';
  }

  function patient(q){
    const profile=q.patientProfile;
    let html='';
    if(profile?.text || profile?.table?.length){
      html+='<h2>ข้อมูลผู้ป่วย</h2>';
      if(profile.text) html+=`<p class="mc-story">${escape(profile.text)}</p>`;
      if(profile.table?.length) html+=`<div class="mc-scroll"><table class="mc-chart" aria-label="ข้อมูลผู้ป่วย">
        <tbody>${profile.table.map(row=>`<tr><th scope="row">${escape(row.label)}</th><td>${escape(row.value)}</td></tr>`).join('')}</tbody>
      </table></div>`;
    }
    if(q.newInfo) html+=`<h2>ข้อมูลเพิ่มเติม</h2><p class="mc-lines mc-note">${escape(q.newInfo)}</p>`;
    for(const [label,doc,sig] of [['ใบสั่งยา',q.prescription,'sig'],['รายการยาที่จัด',q.dispensingList,'labelSig']]){
      if(!doc?.items?.length) continue;
      html+=`<h2>${label}</h2>`;
      if(doc.prescriber || doc.date) html+=`<p class="mc-muted">${[doc.prescriber,doc.date].filter(Boolean).map(escape).join(' · ')}</p>`;
      const sigLabel=sig==='sig'?'วิธีใช้':'ฉลากยา';
      html+=`<div class="mc-scroll">
          <table class="mc-rx" role="table" aria-label="${label}"><thead role="rowgroup"><tr role="row">
            <th scope="col" role="columnheader">ชื่อและรูปแบบยา</th>
            <th scope="col" role="columnheader">${sigLabel}</th><th scope="col" role="columnheader">จำนวน</th></tr></thead>
            <tbody role="rowgroup">${doc.items.map(row=>`<tr role="row"><th role="rowheader" scope="row">${escape(row.drug)}<small>${[row.strength,row.dosageForm].filter(Boolean).map(escape).join(' · ')}</small></th>
              <td role="cell"><b class="mc-cell-label" aria-hidden="true">${sigLabel} </b>${escape(row[sig])}</td>
              <td role="cell"><b class="mc-cell-label" aria-hidden="true">จำนวน </b>${escape(row.quantity)}</td></tr>`).join('')}</tbody>
          </table>
        </div>`;
    }
    return html;
  }
  function validateQuestion(q,a,index,version){
    requireData(q && q.bankVersion===version && q.questionId===questions[index] &&
      q.ordinal===index+1 && q.previousQuestionId===(questions[index-1]||null) &&
      isText(q.stem) && q.options?.length===4 && new Set(q.options.map(o=>o.optionId)).size===4 &&
      q.options.every(o=>/^[a-f0-9]{32}$/i.test(o.optionId) && isText(o.text)) && arenas.includes(a));
  }

  function mount(main){
    const path=location.hash.match(/^#competition\/(practice|official)\/((?!__.*__$)[a-zA-Z0-9_-]{1,64})$/);
    const mode=path?.[1], eventId=path?.[2];
    const eventPath=(mode==='official'?'competitionEvents/':'practiceEvents/')+eventId;
    const root=document.createElement('section');
    root.className='mcs-comp';
    root.lang='th-TH';
    root.dataset.mode=mode||'';
    main.replaceChildren(root);

    let live=true, controller, stopAuth, stopEvent, app, user, owner, prefix;
    let event, player, schedule, opened=false, current, locked, choice, confirmation='';
    let anchor, monitoredPhase=null, noticeShown=false;
    let suspended=!!document.hidden, terminal=false, watchGeneration=0, cancelledPending='';
    let playWindow, deadline;
    let results, pages=[], page=0, mine, reviews, reviewIndex=0;
    const get=selector=>root.querySelector(selector);
    const screen=()=>root.dataset.screen;
    const now=()=>anchor?anchor.server+(performance.now()-anchor.local):NaN;
    const active=()=>schedule?.find(a=>now()>=a.opensAt && now()<a.closesAt);
    const phase=()=>now()<event.lobbyOpensAt?'before':now()<event.opensAt?'lobby':
      active()?.id || 'closed';
    const ownAnswers=(arena,q)=>`${owner}/arenas/${arena}/answers/${q}`;
    const resultPath=()=>`${eventPath}/resultRuns/${event.publishedRunId}`;
    const canRank=()=>!terminal && !suspended && event?.ready===true && event.cancelled===false && now()>=event.closesAt &&
      isText(event.publishedRunId) && ids.test(event.publishedRunId);
    const canReview=()=>canRank() && event.reviewReleased===true && Number.isFinite(event.reviewReleaseAt) &&
      now()>=event.reviewReleaseAt && event.reviewRunId===event.publishedRunId &&
      event.reviewBankVersion===event.bankVersion;

    function render(state,title,body='',opts={}){
      if(!live) return;
      const tags=path?`<div class="mc-tags"><span class="mc-tag">${mode==='practice'?'รอบซ้อม':'รอบแข่งขันจริง'}</span><span>${escape(eventId)}</span></div>`:'';
      root.dataset.screen=state;
      root.innerHTML=`${opts.bar||''}<div class="mc-card${opts.narrow?' mc-prompt':''}">
        ${tags}<h1 tabindex="-1">${escape(title)}</h1>${body}</div>`;
      noticeShown=false;
      if(opts.bar) updateTimer();
      if(state!=='loading'){
        const target=opts.focus && get(opts.focus) || get('h1');
        target.focus({preventScroll:true});
        if(opts.focus) target.scrollIntoView({block:'center'});
        else if(root.getBoundingClientRect().top<0) root.scrollIntoView({block:'start'});
      }
    }
    function loading(message='กำลังตรวจสอบสถานะกับเซิร์ฟเวอร์'){
      render('loading','สนามแข่งขัน',note(message),{narrow:true});
    }
    function login(){
      render('login','เข้าสู่ระบบก่อนเข้าร่วม',
        `<p>ใช้บัญชีที่ลงทะเบียนกับผู้จัด หากเปลี่ยนเครื่อง ให้ผู้คุมสอบยืนยันตัวตนแล้วกลับเข้าบัญชีเดิม</p>
         <p class="mc-muted">หลังเข้าสู่ระบบ ให้เปิดลิงก์กิจกรรมนี้อีกครั้ง เวลาแข่งขันจะไม่เริ่มใหม่</p>`+
        actions('<a href="#online-login">เข้าสู่ระบบ</a>'+backLink),{narrow:true});
    }
    function entry(){
      const invalid=location.hash!=='#competition';
      render('entry','เข้าร่วมการแข่งขัน',
        `${invalid?alert('ลิงก์กิจกรรมไม่ถูกต้อง กรุณาตรวจรหัสกับผู้จัด'):''}
        <p class="mc-muted">เลือกรอบและกรอกรหัสที่ได้รับจากผู้จัด ใช้บัญชีเดียวกับที่ลงทะเบียนไว้</p>
        <form class="mc-entry" autocomplete="off">
          <label for="comp-mode">ประเภทกิจกรรม<select id="comp-mode" name="mode">
            <option value="practice">รอบซ้อม</option><option value="official">รอบแข่งขันจริง</option></select></label>
          <label for="comp-id">รหัสกิจกรรม
            <input id="comp-id" type="text" name="eventId" required maxlength="64" spellcheck="false" autocapitalize="off" aria-describedby="comp-tip"></label>
          <p id="comp-tip" class="mc-small mc-muted">ใช้ตัวอักษรอังกฤษ ตัวเลข ขีดกลาง หรือขีดล่าง สูงสุด 64 ตัว</p>
          <p class="mc-alert" id="comp-invalid" role="alert"></p>
          ${actions('<button type="submit" data-action="join">ตรวจสอบสิทธิ์</button>')}
        </form>`,{narrow:true});
    }

    function forgetContent(){
      current=results=reviews=mine=null;
      pages=[];
      page=reviewIndex=0;
    }
    function clearDeadline(){
      clearTimeout(deadline);
      playWindow=null;
    }
    // Bound active reads, retries and commits to one arena, even while waiting
    // for a token or server response. Receipt reads remain valid after close.
    function monitorArena(arena){
      clearDeadline();
      playWindow=arena;
      deadline=setTimeout(function wake(){
        if(playWindow!==arena || !live || suspended || terminal) return;
        if(!expireArena()) deadline=setTimeout(wake,Math.max(1,Math.ceil(arena.closesAt-now())));
      },Math.max(1,Math.ceil(arena.closesAt-now())));
    }
    function expireArena(){
      if(!playWindow || now()<playWindow.closesAt) return false;
      clearDeadline();
      current=choice=null;
      // Aborting a commit cannot determine its outcome. Keep the locked
      // identity until a fresh read checks its receipt before changing arenas.
      if(navigator.onLine===false) offline();
      else run(sync);
      return true;
    }
    function startOperation(){
      clearDeadline();
      controller?.abort();
      controller=new AbortController();
      return controller.signal;
    }
    function check(signal){
      if(signal.aborted || !live || suspended || expireArena()) throw error('aborted');
      if(user && app.auth().currentUser?.uid!==user.uid) throw error('unauthenticated');
    }
    async function run(work){
      if(!live || suspended || (terminal && event && work!==receipts)) return;
      const signal=startOperation();
      monitoredPhase=null;
      try { await work(signal); }
      catch(err){
        if(signal.aborted || !live) return;
        if(locked){ unknown(err); return; }
        showError(err);
      }
    }
    function showError(err){
      clearDeadline();
      forgetContent();
      if(terminal && event){cancellation(failureMessage(err));return;}
      const auth=String(err?.code||'').startsWith('auth/') || err?.code==='unauthenticated';
      render('error','ยังตรวจสอบสถานะไม่ได้',
        alert(failureMessage(err))+
        (!anchor?'<p>ยังยืนยันเวลาเซิร์ฟเวอร์ไม่ได้</p>':'')+
        (confirmation?note(confirmation):'')+
        actions((auth?'<a href="#online-login">เข้าสู่ระบบ</a>':'')+
          button('refresh','ตรวจสอบอีกครั้ง',auth,navigator.onLine===false)+backLink),{narrow:true});
    }

    // Authenticated REST requests never use the Firestore local cache or its write queue.
    // Timeout is ambiguous for a commit. Never replay it automatically.
    async function request(signal,endpoint,body,write=false){
      for(let attempt=0; ; attempt++){
        check(signal);
        if(navigator.onLine===false) throw error('offline');
        const local=new AbortController();
        const abort=()=>local.abort();
        signal.addEventListener('abort',abort,{once:true});
        let timeout;
        const deadline=new Promise((_,reject)=>{
          timeout=setTimeout(()=>{local.abort();reject(error('unavailable'));},9000);
        });
        try{
          const execute=async()=>{
            const token=await user.getIdToken();
            check(signal);
            if(local.signal.aborted) throw error('unavailable');
            const response=await fetch('https://firestore.googleapis.com/v1/'+prefix+endpoint,{
              method:'POST',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',
              redirect:'error',signal:local.signal,
              headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
              body:JSON.stringify(body)
            });
            if(!response.ok){
              const code=({400:'invalid',401:'unauthenticated',403:'permission-denied',
                404:'not-found',409:'conflict',429:'resource-exhausted'})[response.status]||'unavailable';
              throw error(code);
            }
            const data=await response.json();
            check(signal);
            return data;
          };
          return await Promise.race([execute(),deadline]);
        }catch(e){
          check(signal);
          if(write || attempt>=2 || (e.code && e.code!=='unavailable' && e.name!=='AbortError')) throw e;
        }finally{
          clearTimeout(timeout);
          signal.removeEventListener('abort',abort);
        }
        await new Promise(resolve=>setTimeout(resolve,400*2**attempt));
      }
    }
    function setAnchor(time){
      const server=Date.parse(time);
      requireData(Number.isFinite(server));
      // A delayed read from this session must not roll the countdown back.
      anchor={server:anchor?Math.max(now(),server):server,local:performance.now()};
    }
    // Batch responses are unordered. A missing record is distinct from a failed read.
    async function read(signal,paths){
      const documents=paths.map(p=>prefix+'/'+p);
      const rows=await request(signal,':batchGet',{documents});
      check(signal);
      requireData(Array.isArray(rows) && rows.length===paths.length);
      const data=new Map();
      for(const row of rows){
        const name=row.found?.name || row.missing;
        requireData(documents.includes(name) && !data.has(name) && !row.error);
        data.set(name,row.found?decodeFields(row.found.fields):null);
      }
      setAnchor(rows[rows.length-1].readTime);
      return documents.map(name=>data.get(name));
    }
    async function commit(signal,answer){
      const requestTime={fieldPath:'submittedAt',setToServerValue:'REQUEST_TIME'};
      const payload={writes:[{
        update:{name:prefix+'/'+answer.path,fields:{
          selectedOptionId:{stringValue:answer.option},
          bankVersion:{stringValue:answer.bankVersion}
        }},
        currentDocument:{exists:false},updateTransforms:[requestTime]
      }]};
      const ack=await request(signal,':commit',payload,true);
      check(signal);
      const accepted=Date.parse(ack?.writeResults?.[0]?.transformResults?.[0]?.timestampValue);
      if(ack?.writeResults?.length!==1 || !Number.isFinite(accepted) ||
         accepted<answer.arena.opensAt || accepted>=answer.arena.closesAt) throw error('unavailable');
      // A delayed ACK proves acceptance, but its commit time is not the current time.
    }

    function unwatch(){
      watchGeneration++;
      stopEvent?.();
      stopEvent=null;
    }
    function watchEvent(){
      if(stopEvent || terminal) return;
      const generation=++watchGeneration;
      const stop=app.firestore().doc(eventPath).onSnapshot({includeMetadataChanges:true},snap=>{
        if(!live || terminal || !event || watchGeneration!==generation ||
           snap.metadata?.fromCache!==false || snap.metadata?.hasPendingWrites!==false) return;
        if(!snap.exists){run(sync);return;}
        const next=snap.data();
        if(next.cancelled===true){
          cancellation();
          return;
        }
        const changed=['ready','bankVersion','rosterVersion','scoringVersion','shuffleVersion',
          'publishedRunId','reviewReleased','reviewRunId','reviewBankVersion'];
        if(changed.some(field=>(next[field]??null)!==(event[field]??null))) run(sync);
      },err=>{
        if(!live || watchGeneration!==generation || terminal) return;
        unwatch();
        startOperation();
        monitoredPhase=null;
        if(locked) unknown(err);
        else showError(err);
      });
      if(generation===watchGeneration) stopEvent=stop;
      else stop();
    }

    function cancellation(reason=''){
      terminal=true;
      event.cancelled=true;
      unwatch();
      startOperation();
      monitoredPhase=null;
      if(locked) cancelledPending=`ยังไม่ได้ยืนยันการรับคำตอบสนาม ${locked.arena.id} ข้อ ${locked.index+1} ตรวจสอบใบรับคำตอบได้ด้านล่าง`;
      locked=choice=null;
      forgetContent();
      render('cancelled','กิจกรรมถูกยกเลิก',
        alert('ปิดการส่งคำตอบและการดูผลแล้ว โปรดติดตามประกาศจากผู้จัด')+
        (reason?alert(reason):'')+note(cancelledPending)+
        actions((player?.admitted?button('receipts','ตรวจสอบการรับคำตอบ'):'')+backLink),{narrow:true});
    }
    function validateSchedule(){
      requireData(event.mode===mode && event.cancelled===false && event.shuffleVersion==='fy-v1' &&
        event.arenaOrder?.join(',')===arenas.join(',') &&
        isText(event.bankVersion) && isText(event.rosterVersion) && isText(event.scoringVersion) &&
        isText(player.shuffleSeed) && isText(player.candidateCode) && ids.test(player.candidateCode) &&
        player.rosterVersion===event.rosterVersion && Number.isFinite(event.lobbyOpensAt) &&
        event.lobbyOpensAt<=event.opensAt);
      schedule.forEach((a,i)=>{
        requireData(a.bankVersion===event.bankVersion && a.questionCount===4 &&
          a.weight===[25,25,50][i] && Number.isFinite(a.opensAt) && Number.isFinite(a.closesAt) &&
          a.opensAt<a.closesAt && a.opensAt===(i?schedule[i-1].closesAt:event.opensAt));
      });
      requireData(schedule[2].closesAt===event.closesAt);
    }
    async function sync(signal){
      forgetContent();
      if(!user || app.auth().currentUser?.uid!==user.uid){login();return;}
      loading();
      const [meta,entrant,...lanes]=await read(signal,[eventPath,owner,...arenas.map(id=>eventPath+'/arenas/'+id)]);
      check(signal);
      if(!meta || meta.mode!==mode) throw error('permission-denied');
      event=meta;
      player=entrant;
      schedule=lanes.map((lane,i)=>({id:arenas[i],opensAt:lane?.opensAt,closesAt:lane?.closesAt,
        weight:lane?.weight,questionCount:lane?.questionCount,bankVersion:lane?.bankVersion}));
      if(terminal || event.cancelled===true){cancellation();return;}
      if(!player || player.admitted!==true){
        choice=null;
        render('lobby','ไม่พบสิทธิ์เข้าร่วม',
          alert('ตรวจสอบบัญชีกับรายชื่อของผู้จัดก่อนเริ่มกิจกรรม')+
          actions('<a href="#online-login">ตรวจสอบบัญชี</a>'+backLink),{narrow:true});
        return;
      }
      watchEvent();
      check(signal);
      if(event.ready!==true){
        choice=null;
        render('lobby','ผู้จัดยังไม่เปิดกิจกรรม',note('พบสิทธิ์เข้าร่วมแล้ว โปรดรอผู้จัดยืนยันกำหนดการ')+
          actions(button('refresh','ตรวจสอบอีกครั้ง')+backLink),{narrow:true});
        return;
      }
      validateSchedule();
      if(choice && (choice.arena!==active()?.id || choice.bankVersion!==event.bankVersion ||
          choice.rosterVersion!==event.rosterVersion)) choice=null;
      if(locked){
        requireData(locked.bankVersion===event.bankVersion && locked.path===ownAnswers(locked.arena.id,locked.id));
        if(await reconcile(signal)) return;
      }
      if(phase()==='closed'){closed();return;}
      if(!opened || !active()){lobby();return;}
      await resume(signal,active());
    }

    function lanes(){
      return `<div class="mc-lanes">${schedule.map(a=>{
        const here=a.id===phase();
        return `<div class="mc-lane" ${here?'aria-current="step"':''}>
          <strong>${a.id}</strong><span><b>${titles[a.id]}</b> · ${a.weight} คะแนน
          <small>${hhmm(a.opensAt)}–${hhmm(a.closesAt)} น. · 4 ข้อ</small></span>
          <b>${here?'กำลังเปิด':now()<a.opensAt?'รอเปิด':'ปิดแล้ว'}</b></div>`;
      }).join('')}</div>`;
    }
    function timer(label,target,context){
      return `<div class="mc-bar"><span>${escape(context)}</span><span>${escape(label)}
        <span role="timer" aria-live="off" data-until="${target}"></span></span>
        <span class="sr" role="status" data-warning></span></div>`;
    }
    function updateTimer(){
      const clock=get('[role="timer"]');
      if(!clock) return;
      const left=Number(clock.dataset.until)-now();
      const text=remaining(left);
      if(clock.textContent!==text){
        clock.textContent=text;
        clock.dataset.soon=String(left<=60000);
      }
      if(!noticeShown && left>0 && left<=60000){
        noticeShown=true;
        get('[data-warning]').textContent='เหลือเวลาไม่เกินหนึ่งนาที';
      }
    }
    function tick(){
      if(!live || suspended || terminal || !anchor || expireArena()) return;
      updateTimer();
      if(!monitoredPhase || navigator.onLine===false) return;
      if(monitoredPhase!==phase()){
        run(sync);
      }else if(screen()==='closed' && canReview() && !get('[data-action=review]')){
        closed();
      }else if(screen()==='ranking' && canReview() && !get('[data-action=review]')){
        ranking();
      }
    }
    function lobby(){
      monitoredPhase=phase();
      const arena=active();
      const before=phase()==='before';
      const intro=arena?`เข้าสนาม ${arena.id} · ${titles[arena.id]}`:before?'รอเปิดห้องแข่งขัน':'รอเริ่มการแข่งขัน';
      const label=before?'เปิดห้องใน':arena?'เหลือเวลา':'เริ่มใน';
      const until=before?event.lobbyOpensAt:arena?.closesAt||event.opensAt;
      const access=before?`เปิดให้เข้าห้อง ${dateTime(event.lobbyOpensAt)}`:
        `${player.alias} · ${player.candidateCode} มีสิทธิ์เข้าร่วม`;
      render('lobby',intro,note(access)+
        `${arena?actions(button('start','เริ่มหรือกลับเข้าสนาม '+arena.id)):''}
        <h2>กำหนดการแข่งขัน</h2>
        <p>${dateTime(event.opensAt)} · เวลาไทย (UTC+7)</p>${lanes()}
        <h2>กติกา</h2>
        <ul><li>สนามละ 8 นาที รวม 24 นาที ทุกคนใช้เวลาเปิดและปิดเดียวกัน เริ่มช้าไม่มีการทดเวลา</li>
        <li>ทำได้ครั้งเดียว ตอบเรียงข้อ ยืนยันแล้วแก้ไขหรือย้อนกลับไม่ได้ ข้อที่เซิร์ฟเวอร์ไม่ได้รับนับเป็นศูนย์</li>
        <li>ทำข้อสอบโดยไม่เปิดเอกสาร ยกเว้นสิ่งที่ผู้จัดอนุญาต หากต้องเปลี่ยนเครื่องให้แจ้งผู้คุมสอบแล้วใช้บัญชีเดิม</li>
        <li>คะแนนเต็ม 100 คะแนน คิดตามสัดส่วนข้อที่ตอบถูกในแต่ละสนาม คะแนนเท่ากันได้อันดับร่วม</li></ul>
        <p class="mc-muted mc-small">เวลานับถอยหลังเป็นค่าประมาณ การรับคำตอบยึดเวลาเซิร์ฟเวอร์</p>`+
        actions(backLink),{bar:timer(label,until,arena?'สนาม '+arena.id:'ห้องแข่งขัน')});
    }

    function waiting(arena){
      clearDeadline();
      current=choice=null;
      monitoredPhase=arena.id;
      const next=schedule[arenas.indexOf(arena.id)+1];
      const info=next?`สนาม ${next.id} เปิดเวลา ${hhmm(next.opensAt)} น. ระบบจะเปิดข้อแรกอัตโนมัติเมื่อถึงเวลา`:
        'เมื่อปิดการแข่งขันแล้ว โปรดรอผู้จัดประกาศผล';
      render('waiting',`ส่งครบ 4 ข้อในสนาม ${arena.id} แล้ว`,note(confirmation)+`<p>${info}</p>`+
        lanes()+actions(button('refresh','ตรวจสอบสถานะ',true)),{
          bar:timer(next?'เปิดใน':'ปิดใน',arena.closesAt,next?'สนาม '+next.id:'การแข่งขัน')});
    }
    function closed(){
      clearDeadline();
      monitoredPhase='closed';
      current=choice=null;
      const released=canRank();
      const review=canReview();
      const pendingReview=Number.isFinite(event.reviewReleaseAt) && event.reviewReleaseAt>now()?
        `เปิดเฉลยได้เร็วที่สุด ${dateTime(event.reviewReleaseAt)} ตามเวลาไทย`:'รอผู้จัดเปิดเฉลย';
      render('closed','ปิดการแข่งขันแล้ว',note(confirmation)+
        `<p>${released?'ประกาศผลแล้ว':'อยู่ระหว่างตรวจผล กรุณารอประกาศจากผู้จัด'}</p>
        ${!review?`<p class="mc-muted">${pendingReview}</p>`:''}`+
        actions((released?button('ranking','ดูอันดับและคะแนน'):'')+
          (review?button('review','ทบทวนคำตอบ'):'')+
          button('receipts','ตรวจสอบการรับคำตอบ',true)+button('refresh','ตรวจสอบสถานะ',true)),{narrow:true});
    }

    function verified(receipt,arena){
      if(!receipt) return null;
      requireData(receipt.bankVersion===event.bankVersion &&
        /^[a-f0-9]{32}$/i.test(receipt.selectedOptionId) && Number.isFinite(receipt.submittedAt) &&
        receipt.submittedAt>=arena.opensAt && receipt.submittedAt<arena.closesAt);
      return receipt;
    }
    function receiptSeries(receipts,arena){
      let index=0;
      for(const [j,receipt] of receipts.entries()){
        if(verified(receipt,arena)){
          requireData(j===index);
          index++;
        }
      }
      return index;
    }
    async function resume(signal,arena,blocked){
      if(!arena || phase()!==arena.id) return sync(signal);
      monitorArena(arena);
      loading('กำลังตรวจสอบคำตอบที่เซิร์ฟเวอร์ได้รับ');
      const receipts=await read(signal,questions.map(id=>ownAnswers(arena.id,id)));
      check(signal);
      const index=receiptSeries(receipts,arena);
      if(phase()!==arena.id) return sync(signal);
      if(index===blocked) throw error('permission-denied');
      if(index && (!confirmation || blocked!==undefined))
        confirmation=`บันทึกคำตอบแล้ว · สนาม ${arena.id} จำนวน ${index} ข้อ`;
      if(index===4){waiting(arena);return;}
      await question(signal,arena,index,blocked===undefined);
    }

    async function question(signal,arena,index,recheck=true){
      if(phase()!==arena.id) return sync(signal);
      monitorArena(arena);
      loading(confirmation || 'กำลังเปิดคำถาม');
      const id=questions[index];
      let q;
      try {
        [q]=await read(signal,[`${eventPath}/arenas/${arena.id}/questions/${id}`]);
      }catch(err){
        check(signal);
        if(err.code==='permission-denied' && recheck) return resume(signal,arena,index);
        throw err;
      }
      check(signal);
      validateQuestion(q,arena.id,index,event.bankVersion);
      requireData(q.optionIds?.length===4 && q.options.every(o=>q.optionIds.includes(o.optionId)));
      const options=await shuffle(q.options,player.shuffleSeed,event.bankVersion,arena.id,id);
      check(signal);
      if(phase()!==arena.id) return sync(signal);
      if(choice?.arena!==arena.id || choice?.id!==id || !options.some(o=>o.optionId===choice.value)) choice=null;
      current={q,arena,index,id,options};
      ask();
    }

    function ask(focusChoice=false){
      const {q,arena,index,id,options}=current;
      monitoredPhase=arena.id;
      const optionsHtml=options.map((o,k)=>`<label class="mc-option">
        <input name="answer" type="radio" value="${escape(o.optionId)}" autocomplete="off" ${choice?.value===o.optionId?'checked':''}>
        <b>${letters[k]}</b><span>${escape(o.text)}</span></label>`).join('');
      const count=`ข้อ ${index+1} จาก 4`;
      const progress=questions.map((_,i)=>`<i class="${i<index?'mc-done':i===index?'mc-current':''}"></i>`).join('');
      render('question',`${titles[arena.id]} · ${count}`,`
        <div data-question="${id}" data-arena="${arena.id}">
          <div class="mc-track" aria-hidden="true">${progress}</div>${note(confirmation)}
          ${patient(q)}<fieldset><legend>${escape(q.stem)}</legend>${optionsHtml}</fieldset>
          <p class="mc-muted mc-small">เลือก 1 ข้อ แล้วตรวจสอบก่อนยืนยัน</p>
          ${actions(button('confirm','ตรวจสอบคำตอบ',false,!choice))}
        </div>`,{bar:timer('เหลือเวลา',arena.closesAt,`สนาม ${arena.id} · ${index+1}/4`),
          focus:focusChoice?'input:checked':null});
    }
    function confirmAnswer(){
      const {q,arena,index,options}=current;
      if(phase()!==arena.id){run(sync);return;}
      const selected=options.findIndex(o=>o.optionId===choice?.value);
      if(selected<0) return;
      render('confirm','ยืนยันคำตอบนี้หรือไม่',
        `<p class="mc-lines">${escape(q.stem)}</p>
        <div class="mc-choice"><b>คำตอบ ${letters[selected]}</b>${escape(options[selected].text)}</div>
        <p>เมื่อเซิร์ฟเวอร์รับคำตอบแล้วจะแก้ไขไม่ได้</p>`+
        actions(button('submit','ล็อกคำตอบและไปต่อ')+button('back','กลับไปแก้ไข',true)),{
          bar:timer('เหลือเวลา',arena.closesAt,`สนาม ${arena.id} · ${index+1}/4`),narrow:true});
    }

    function unknown(err,rejected=false){
      const canRetry=navigator.onLine!==false;
      clearDeadline();
      monitoredPhase=active()?.id===locked.arena.id?locked.arena.id:null;
      const title=rejected?'เซิร์ฟเวอร์ปฏิเสธคำขอ':'ยังตรวจสอบสถานะไม่ได้';
      const text=rejected?'ตรวจสอบการรับคำตอบก่อนลองส่งใหม่':
        'ยังไม่ทราบว่าเซิร์ฟเวอร์ได้รับคำตอบหรือไม่ ระบบจะตรวจสอบก่อนส่งคำตอบเดิมซ้ำ';
      const auth=String(err?.code||'').startsWith('auth/') || err?.code==='unauthenticated';
      render(rejected?'rejected':'unknown',title,
        alert(failureMessage(err))+`<p>${text}</p>`+
        actions(button('retry','ตรวจสอบคำตอบอีกครั้ง',false,!canRetry)+
          (auth?'<a class="mc-light" href="#online-login">เข้าสู่ระบบ</a>':'')),{narrow:true});
    }

    function accepted(answer,receipt){
      confirmation=`บันทึกคำตอบแล้ว · สนาม ${answer.arena.id} ข้อ ${answer.index+1}`;
      if(receipt && receipt.selectedOptionId!==answer.option){
        confirmation+=' · ยึดคำตอบที่เซิร์ฟเวอร์รับไว้ก่อนจากหน้าต่างอื่น';
      }
      locked=choice=current=null;
    }

    // A second tab may have won. Only a receipt from the original path resolves that race.
    async function reconcile(signal,err,resend=false){
      const answer=locked;
      const [raw]=await read(signal,[answer.path]);
      check(signal);
      const receipt=verified(raw,answer.arena);
      if(receipt){ accepted(answer,receipt); return false; }
      if(now()>=answer.arena.closesAt){
        confirmation=`หมดเวลาสนาม ${answer.arena.id} · ไม่พบการรับคำตอบข้อ ${answer.index+1}`;
        locked=choice=current=null;
        return false;
      }
      if(resend){
        await send(signal);
        return true;
      }
      if(err){
        const rejected=['permission-denied','conflict','invalid','resource-exhausted','unauthenticated'].includes(err.code);
        unknown(err,rejected);
      }else{
        monitoredPhase=answer.arena.id;
        render('unknown','ยังไม่พบใบรับคำตอบ',
          `<p>ตรวจสอบแล้ว ยังไม่พบคำตอบข้อ ${answer.index+1} บนเซิร์ฟเวอร์ ลองส่งคำตอบเดิมอีกครั้งได้ก่อนหมดเวลา</p>`+
          actions(button('resend','ลองส่งคำตอบเดิมอีกครั้ง')+button('retry','ตรวจสอบอีกครั้ง',true)),
          {bar:timer('เหลือเวลา',answer.arena.closesAt,'สนาม '+answer.arena.id),narrow:true});
      }
      return true;
    }

    async function send(signal){
      const answer=locked;
      if(!answer || now()>=answer.arena.closesAt) return sync(signal);
      monitorArena(answer.arena);
      render('pending','กำลังส่งคำตอบ',note('รอการยืนยันจากเซิร์ฟเวอร์ โปรดอย่าปิดหน้านี้'),
        {bar:timer('เหลือเวลา',answer.arena.closesAt,'สนาม '+answer.arena.id),narrow:true});
      try{
        await commit(signal,answer);
        check(signal);
      }catch(err){
        check(signal);
        if(navigator.onLine===false || err.code==='unauthenticated' || err.code==='resource-exhausted'){
          unknown(err,err.code==='unauthenticated'||err.code==='resource-exhausted');
          return;
        }
        if(!await reconcile(signal,err)) await sync(signal);
        return;
      }
      accepted(answer);
      if(phase()!==answer.arena.id) return sync(signal);
      if(answer.index===3){waiting(answer.arena);return;}
      await question(signal,answer.arena,answer.index+1);
    }

    function submit(){
      if(!current || !choice || locked || screen()!=='confirm') return;
      const {arena,id,index,options}=current;
      if(phase()!==arena.id){run(sync);return;}
      if(!options.some(o=>o.optionId===choice.value)) return;
      locked={arena,id,index,option:choice.value,bankVersion:event.bankVersion,path:ownAnswers(arena.id,id)};
      current=choice=null;
      run(send);
    }

    async function receipts(signal){
      loading();
      const records=await read(signal,arenas.flatMap(a=>questions.map(id=>ownAnswers(a,id))));
      check(signal);
      const rows=schedule.map((a,i)=>{
        const list=records.slice(i*4,i*4+4);
        const count=receiptSeries(list,a);
        return `<h2>สนาม ${a.id} · รับแล้ว ${count} จาก 4 ข้อ</h2>
          <ol>${list.map(item=>`<li>${item?'รับแล้ว เวลา '+hhmm(item.submittedAt)+' น.':'ไม่พบใบรับคำตอบ'}</li>`).join('')}</ol>`;
      }).join('');
      cancelledPending='';
      render('receipts','สถานะการรับคำตอบ','<p class="mc-muted">เวลาที่เซิร์ฟเวอร์รับคำตอบ แสดงตามเวลาไทย</p>'+
        rows+actions(button('return','กลับ')),{narrow:true});
    }

    async function requireResults(signal){
      if(!canRank()) throw error('permission-denied');
      if(!results){
        const [run]=await read(signal,[resultPath()]);
        check(signal);
        requireData(run?.complete===true && run.actualCount===run.expectedCount &&
          Number.isInteger(run.actualCount) && run.actualCount>0 &&
          ['bankVersion','rosterVersion','scoringVersion'].every(key=>run[key]===event[key]));
        results=run;
      }
    }

    async function openRanking(signal,index=0){
      loading('กำลังตรวจสอบผลการแข่งขัน');
      await requireResults(signal);
      check(signal);
      const base=resultPath();
      if(mine===undefined || mine===null){
        const [self]=await read(signal,[`${base}/ranking/${player.candidateCode}`]);
        check(signal);
        requireData(!self || self.candidateCode===player.candidateCode);
        mine=self||false;
      }
      if(!pages[index]){
        const structuredQuery={
          from:[{collectionId:'ranking'}],
          orderBy:['rank','__name__'].map(fieldPath=>({field:{fieldPath},direction:'ASCENDING'})),
          limit:20
        };
        if(index>0){
          const previous=pages[index-1].at(-1);
          structuredQuery.startAt={before:false,values:[
            {integerValue:String(previous.rank)},
            {referenceValue:`${prefix}/${base}/ranking/${previous.candidateCode}`}
          ]};
        }
        const data=await request(signal,`/${base}:runQuery`,{structuredQuery});
        check(signal);
        requireData(Array.isArray(data) && data.every(row=>!row.error));
        const list=data.filter(row=>row.document).map(row=>decodeFields(row.document.fields));
        requireData(list.length<=20 && list.every(row=>ids.test(row.candidateCode) &&
          Number.isInteger(row.rank) && row.rank>0 && Number.isFinite(row.score)));
        pages[index]=list;
      }
      page=index;
      ranking();
    }

    function ranking(){
      if(!canRank()){run(sync);return;}
      monitoredPhase='closed';
      const list=pages[page], start=page*20;
      const myResult=mine?
        `<div class="mc-note"><p><b>${escape(mine.alias)} · ${escape(mine.candidateCode)}</b></p>
          <div class="mc-detail"><span class="mc-total">${escape(mine.score)} / 100</span>
          <strong>อันดับ ${escape(mine.rank)}</strong></div>
          <p>จำนวนข้อที่ตอบถูก ${arenas.map(a=>`${a} ${escape(mine[a])}/4`).join(' · ')}</p></div>`:
        note('ไม่ได้เข้าร่วม · ไม่มีอันดับ');
      const table=list.length?`<table class="mc-ranking"><caption>ลำดับแสดงผล ${start+1}–${start+list.length}</caption>
        <thead><tr><th scope="col">อันดับ</th><th scope="col">ผู้แข่งขัน</th><th scope="col">คะแนน</th></tr></thead>
        <tbody>${list.map(r=>{
          const me=r.candidateCode===player.candidateCode;
          return `<tr ${me?'aria-current="true"':''}><td>${escape(r.rank)}</td>
            <th scope="row">${escape(r.alias)}${me?' (คุณ)':''}<small>${escape(r.candidateCode)}</small></th>
            <td>${escape(r.score)}</td></tr>`;
        }).join('')}</tbody></table>`:note('ไม่มีรายชื่อเพิ่มเติม');
      const more=list.length===20 && start+list.length<results.actualCount;
      render('ranking','คะแนนและอันดับ',myResult+
        '<p class="mc-muted">คะแนนเท่ากันได้อันดับร่วม เรียงรหัสผู้แข่งขันภายในอันดับเดียวกัน</p>'+
        `<div class="mc-scroll">${table}</div>`+
        actions((page>0?button('previous','หน้าก่อนหน้า',true):'')+(more?button('next','หน้าถัดไป',true):'')+
          (canReview()?button('review','ทบทวนคำตอบ'):'')+button('return','กลับ',true)));
    }

    async function openReview(signal){
      loading('กำลังตรวจสอบสิทธิ์ทบทวนคำตอบ');
      await requireResults(signal);
      check(signal);
      if(!canReview()) throw error('permission-denied');
      if(!reviews){
        const all=await read(signal,arenas.flatMap(a=>[
          `${eventPath}/review/${a}`,...questions.map(q=>`${eventPath}/review/${a}_${q}`),
          ...questions.map(q=>ownAnswers(a,q))
        ]));
        check(signal);
        requireData(canReview());
        const byArena=[];
        for(const [i,a] of arenas.entries()){
          const offset=i*9;
          const c=all[offset];
          const answers=all.slice(offset+5,offset+9);
          receiptSeries(answers,schedule[i]);
          requireData(c?.bankVersion===event.bankVersion);
          for(const [j,id] of questions.entries()){
            const q=all[offset+j+1];
            validateQuestion(q,a,j,event.bankVersion);
            const selected=answers[j]?.selectedOptionId;
            requireData(q.options.filter(o=>o.correct===true).length===1 &&
              (!selected || q.options.some(o=>o.optionId===selected)));
            const options=await shuffle(q.options,player.shuffleSeed,event.bankVersion,a,id);
            check(signal);
            byArena.push({c,q,a,j,selected,options});
          }
        }
        reviews=byArena;
      }
      review();
    }
    function review(){
      if(!canReview()){run(sync);return;}
      monitoredPhase='closed';
      const {c,q,a,j,selected,options}=reviews[reviewIndex];
      const chosen=options.find(o=>o.optionId===selected);
      const status=!chosen?'ไม่มีคำตอบที่รับไว้':chosen.correct?'ตอบถูก':'ตอบไม่ถูก';
      const safety=chosen?.critical?alert('ข้อควรระวังด้านความปลอดภัย · '+chosen.rationale):'';
      const rationale=options.map((o,k)=>{
        const result=[letters[k],o.optionId===selected?'คุณเลือก':'',o.correct?'คำตอบที่ถูก':'',
          o.critical?'ข้อควรระวังด้านความปลอดภัย':''].filter(Boolean).join(' · ');
        return `<div class="mc-choice" data-good="${o.correct===true}"><b>${result}</b>${escape(o.text)}<p>${escape(o.rationale)}</p></div>`;
      }).join('');
      const list=(heading,items)=>items?.length?
        `<h3>${heading}</h3><ul>${items.map(item=>`<li>${escape(item)}</li>`).join('')}</ul>`:'';
      const flashcards=(c.flashcards||[]).map(f=>
        `<details><summary>${escape(f.q)}</summary><div><p>${escape(f.a)}</p></div></details>`).join('');
      const nav=actions((reviewIndex?button('previous','ข้อก่อนหน้า',true):'')+
        (reviewIndex<reviews.length-1?button('next','ข้อถัดไป'):'')+
        button('ranking','ดูอันดับ',true)+button('return','กลับ',true));
      render('review',`ทบทวนสนาม ${a} · ข้อ ${j+1} จาก 4`,
        `<h2>${escape(c.title)}</h2>${note(status)}${safety}
         <details><summary>ดูข้อมูลผู้ป่วยและบริบท</summary><div>${patient(q)}</div></details>
         <h2 class="mc-lines">${escape(q.stem)}</h2>${rationale}
         <h2>คำอธิบาย</h2><p class="mc-lines">${escape(q.explanation)}</p>
         ${list('แหล่งอ้างอิง',q.references)}${list('เป้าหมายการเรียนรู้',c.learningObjectives)}
         ${list('ทักษะ',c.skillTags)}${c.errorType?`<p>ประเภทข้อผิดพลาด · ${escape(c.errorType)}</p>`:''}
         ${flashcards?`<h2>บัตรทบทวนสนาม ${a}</h2>${flashcards}`:''}${nav}`);
    }

    function click(e){
      if(suspended || expireArena()) return;
      const name=e.target.closest('[data-action]')?.dataset.action;
      switch(name){
        case 'start':
          if(!active()){run(sync);return;}
          opened=true;
          run(signal=>resume(signal,active()));
          break;
        case 'confirm': if(screen()==='question') confirmAnswer(); break;
        case 'back': if(screen()==='confirm') ask(true); break;
        case 'submit': submit(); break;
        case 'refresh':
          if(!app || !user) initialize();
          else run(sync);
          break;
        case 'retry': if(locked) run(sync); break;
        case 'resend':
          if(locked) run(async signal=>{
            loading();
            if(!await reconcile(signal,null,true)) await sync(signal);
          });
          break;
        case 'ranking': run(signal=>openRanking(signal)); break;
        case 'review': run(openReview); break;
        case 'receipts': run(receipts); break;
        case 'return':
          if(event.cancelled) cancellation();
          else closed();
          break;
        case 'next': case 'previous': {
          const step=name==='next'?1:-1;
          if(screen()==='ranking') run(signal=>openRanking(signal,page+step));
          else if(screen()==='review'){
            reviewIndex+=step;
            review();
          }
          break;
        }
      }
    }

    function change(e){
      if(suspended || terminal || expireArena() || screen()!=='question' || !current || e.target.name!=='answer') return;
      choice={arena:current.arena.id,id:current.id,value:e.target.value,
        bankVersion:event.bankVersion,rosterVersion:event.rosterVersion};
      get('[data-action=confirm]').disabled=false;
    }
    function join(e){
      e.preventDefault();
      if(screen()!=='entry') return;
      const id=get('#comp-id').value.trim();
      if(!ids.test(id)){
        get('#comp-invalid').textContent='รหัสกิจกรรมไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง';
        get('#comp-id').focus();
        return;
      }
      location.hash='competition/'+get('#comp-mode').value+'/'+id;
    }
    function resetSession(){
      startOperation();
      unwatch();
      user=owner=event=player=schedule=current=locked=choice=anchor=monitoredPhase=null;
      forgetContent();
      opened=false;
      confirmation=cancelledPending='';
    }

    function accountChanged(next){
      if(!live) return;
      if(next?.uid && user?.uid===next.uid && !next.isAnonymous) return;
      resetSession();
      if(!next?.uid || next.isAnonymous!==false || next.uid.includes('/')){
        login();
        return;
      }
      user=next;
      owner=`${eventPath}/entrants/${user.uid}`;
      run(sync);
    }
    async function initialize(){
      loading('กำลังตรวจสอบบัญชี');
      try{
        app=await window.mcsDatabaseReady();
        if(!live) return;
        requireData(/^[A-Za-z0-9-]+$/.test(app.options.projectId));
        prefix=`projects/${app.options.projectId}/databases/(default)/documents`;
        stopAuth?.();
        stopAuth=app.auth().onAuthStateChanged(accountChanged,()=>{
          if(!live) return;
          resetSession();
          login();
        });
      }catch(err){
        if(live) showError(err);
      }
    }
    function offline(){
      if(!live || !user || suspended || terminal) return;
      startOperation();
      monitoredPhase=null;
      if(locked) unknown(error('offline'));
      else showError(error('offline'));
    }
    function online(){
      if(!live || suspended || terminal) return;
      if(user) run(sync);
      else if(screen()==='error') initialize();
    }
    function suspend(){
      if(!live || suspended) return;
      suspended=true;
      startOperation();
      monitoredPhase=null;
      forgetContent();
      // Never restore a prior question or released content from a frozen tab.
      // Only the uncommitted option ID or the locked receipt identity survives.
      if(user && screen()!=='cancelled') loading();
    }
    function visible(){
      if(!live) return;
      if(document.hidden || document.visibilityState==='hidden'){suspend();return;}
      if(!suspended){tick();return;}
      suspended=false;
      if(!user) return;
      if(terminal && event){cancellation();return;}
      if(navigator.onLine===false) offline();
      else run(sync);
    }
    function leave(){
      if(!live) return;
      live=false;
      stopAuth?.();
      resetSession();
      clearInterval(interval);
      languageObserver?.disconnect();
      window.removeEventListener('pagehide',suspend);
      window.removeEventListener('pageshow',visible);
      window.removeEventListener('online',online);
      window.removeEventListener('offline',offline);
      document.removeEventListener('visibilitychange',visible);
      root.removeEventListener('click',click);
      root.removeEventListener('change',change);
      root.removeEventListener('submit',join);
      root.replaceChildren();
      root.remove();
    }
    root.addEventListener('click',click);
    root.addEventListener('change',change);
    root.addEventListener('submit',join);
    const interval=path?setInterval(tick,250):null;
    const languageObserver=path?new MutationObserver(tick):null;
    if(!path) entry();
    else{
      // A language attribute change is not a new authorization or a new attempt.
      languageObserver.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
      window.addEventListener('pagehide',suspend);
      window.addEventListener('pageshow',visible);
      window.addEventListener('online',online);
      window.addEventListener('offline',offline);
      document.addEventListener('visibilitychange',visible);
      initialize();
    }
    return leave;
  }

  window.MCSCompetition=Object.freeze({mount,shuffle});
})();
