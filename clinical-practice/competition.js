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
  const original = value => `<span translate="no" lang="${/[ก-๙]/.test(value)?'th-TH':'en-US'}">${escape(value)}</span>`;
  const caseNote='<p class="mc-muted mc-small mcs-en-only" lang="en-US">Case content remains in its original language.</p>';
  const error = code => Object.assign(new Error(code),{code});
  const requireData = condition => { if(!condition) throw error('invalid'); };
  const isText = value => typeof value==='string' && value.trim().length>0;
  const opaque = value => typeof value==='string' && /^[a-f0-9]{32}$/i.test(value);
  const exact = (obj,fields) => obj && typeof obj==='object' && !Array.isArray(obj) &&
    Object.keys(obj).length===fields.length && fields.every(k=>Object.hasOwn(obj,k));
  const strings = (obj,fields) => exact(obj,fields) && fields.every(k=>isText(obj[k]));
  const alias = value => isText(value) && value===value.trim() && value.length<=64 && !/[@\p{Cc}\p{Cf}<>]/u.test(value);
  const rankLimit=20, maxPages=5;
  const eventFields=['mode','bankVersion','rosterVersion','scoringVersion','shuffleVersion','arenaOrder',
    'lobbyOpensAt','opensAt','closesAt','reviewReleaseAt','ready','cancelled','armedAt',
    'publishedRunId','reviewReleased','reviewRunId','reviewBankVersion'];
  const arenaFields=['weight','questionCount','opensAt','closesAt','bankVersion'];
  const entrantFields=['candidateCode','alias','admitted','shuffleSeed','rosterVersion'];
  const frozenFields=eventFields.slice(0,10).concat('armedAt');
  // Numeric Gregorian event dates are shared by both locales. Never parse
  // the rendered values back into the competition clock.
  const calendar={calendar:'gregory',numberingSystem:'latn',hourCycle:'h23',hour:'2-digit',minute:'2-digit'};
  const clock=new Intl.DateTimeFormat('th-TH',{...calendar,timeZone:'Asia/Bangkok'});
  const hhmm = timestamp => clock.format(timestamp);
  const dateTime = timestamp => ['Asia/Bangkok','Asia/Singapore'].map((timeZone,i)=>{
    const parts=new Intl.DateTimeFormat('th-TH',{...calendar,timeZone,day:'2-digit',month:'2-digit',year:'numeric'});
    const p=Object.fromEntries(parts.formatToParts(timestamp).map(x=>[x.type,x.value]));
    return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute} ${i?'SGT (UTC+08:00)':'ICT (UTC+07:00)'}`;
  }).join(' · ');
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
    if(code==='already-exists') return 'มีคำตอบอยู่แล้ว โปรดตรวจสอบใบรับคำตอบ';
    if(code==='aborted' || code==='conflict') return 'คำขอขัดแย้งกับรายการอื่น โปรดตรวจสอบสถานะอีกครั้ง';
    if(code==='failed-precondition') return 'สถานะไม่ตรงตามเงื่อนไขของรายการ โปรดตรวจสอบสถานะอีกครั้ง';
    if(code==='limit') return 'ถึงจำนวนครั้งที่ตรวจสอบได้ในหน้านี้ โปรดแจ้งผู้คุมสอบ';
    if(code==='manual-check') return 'หยุดเชื่อมต่ออัตโนมัติแล้ว เมื่อเครือข่ายพร้อมให้กดตรวจสอบอีกครั้ง';
    if(code==='clock') return 'ยังยืนยันเวลาเซิร์ฟเวอร์ไม่ได้ โปรดตรวจสอบการเชื่อมต่อแล้วลองอีกครั้ง';
    if(code==='not-found') return 'ไม่พบข้อมูลที่ร้องขอ โปรดตรวจสอบกับผู้คุมสอบ';
    if(code==='invalid') return 'ข้อมูลกิจกรรมไม่ตรงกัน โปรดแจ้งผู้คุมสอบ';
    if(code==='offline') return 'ออฟไลน์ โปรดเชื่อมต่ออินเทอร์เน็ต เวลายังเดินต่อ';
    return 'ยังเชื่อมต่อเซิร์ฟเวอร์ไม่ได้ โปรดตรวจสอบเครือข่าย';
  }

  function patient(q){
    const profile=q.patientProfile;
    let html='';
    if(profile?.text || profile?.table?.length){
      html+='<h2>ข้อมูลผู้ป่วย</h2>';
      if(profile.text) html+=`<p class="mc-story">${original(profile.text)}</p>`;
      if(profile.table?.length) html+=`<div class="mc-scroll"><table class="mc-chart" aria-label="ข้อมูลผู้ป่วย">
        <tbody>${profile.table.map(row=>`<tr><th scope="row">${original(row.label)}</th><td>${original(row.value)}</td></tr>`).join('')}</tbody>
      </table></div>`;
    }
    if(q.newInfo) html+=`<h2>ข้อมูลเพิ่มเติม</h2><p class="mc-lines mc-note">${original(q.newInfo)}</p>`;
    for(const [label,doc,sig] of [['ใบสั่งยา',q.prescription,'sig'],['รายการยาที่จัด',q.dispensingList,'labelSig']]){
      if(!doc?.items?.length) continue;
      html+=`<h2>${label}</h2>`;
      if(doc.prescriber || doc.date) html+=`<p class="mc-muted">${[doc.prescriber,doc.date].filter(Boolean).map(original).join(' · ')}</p>`;
      const sigLabel=sig==='sig'?'วิธีใช้':'ฉลากยา';
      html+=`<div class="mc-scroll">
          <table class="mc-rx" role="table" aria-label="${label}"><thead role="rowgroup"><tr role="row">
            <th scope="col" role="columnheader">ชื่อและรูปแบบยา</th>
            <th scope="col" role="columnheader">${sigLabel}</th><th scope="col" role="columnheader">จำนวน</th></tr></thead>
            <tbody role="rowgroup">${doc.items.map(row=>`<tr role="row"><th role="rowheader" scope="row">${original(row.drug)}<small>${[row.strength,row.dosageForm].filter(Boolean).map(original).join(' · ')}</small></th>
              <td role="cell"><b class="mc-cell-label" aria-hidden="true">${sigLabel} </b>${original(row[sig])}</td>
              <td role="cell"><b class="mc-cell-label" aria-hidden="true">จำนวน </b>${original(row.quantity)}</td></tr>`).join('')}</tbody>
          </table>
        </div>`;
    }
    return html;
  }
  // R2 packs clinical rows as fixed-width strings. During the H2 transition
  // also accept the prior exact maps, never a mixture of wire formats.
  function unpackClinical(q,a){
    let format;
    function rows(values,keys,max,min=0){
      requireData(Array.isArray(values));
      if(!values.length && !min) return [];
      const flat=typeof values[0]==='string';
      requireData(format===undefined || format===flat);
      format=flat;
      const size=values.length/(flat?keys.length:1);
      requireData(Number.isInteger(size) && size>=min && size<=max);
      if(!flat){
        requireData(values.every(row=>strings(row,keys)));
        return values;
      }
      requireData(values.every(v=>isText(v) && !v.includes('\0')));
      return Array.from({length:size},(_,i)=>
        Object.fromEntries(keys.map((k,j)=>[k,values[i*keys.length+j]])));
    }
    const p=q.patientProfile;
    requireData(exact(p,['text','table']) && isText(p.text));
    p.table=rows(p.table,['label','value'],32);
    if(a==='S'){
      const rx=q.prescription, dispense=q.dispensingList;
      requireData(exact(rx,['prescriber','date','items']) && isText(rx.prescriber) &&
        isText(rx.date) && exact(dispense,['items']));
      const keys=sig=>['drug','strength','dosageForm',sig,'quantity'];
      rx.items=rows(rx.items,keys('sig'),4,1);
      dispense.items=rows(dispense.items,keys('labelSig'),4,1);
    }
  }
  function validateQuestion(q,a,index,version,review=false){
    const fields=['questionId','ordinal','previousQuestionId','bankVersion','stem','newInfo',
      'patientProfile','options','optionIds'];
    if(a==='S') fields.push('prescription','dispensingList');
    if(review) fields.push('references','explanation');
    requireData(exact(q,fields) && q.bankVersion===version && q.questionId===questions[index] &&
      q.ordinal===index+1 && q.previousQuestionId===(questions[index-1]||null) &&
      isText(q.stem) && (q.newInfo===null || typeof q.newInfo==='string') && arenas.includes(a) &&
      Array.isArray(q.options) && q.options.length===4 && new Set(q.options.map(o=>o.optionId)).size===4 &&
      Array.isArray(q.optionIds) && q.optionIds.length===4 &&
      q.options.every((o,k)=>opaque(o.optionId) && isText(o.text) && o.optionId===q.optionIds[k] &&
        (review ? exact(o,['optionId','text','correct','critical','rationale']) &&
          typeof o.correct==='boolean' && typeof o.critical==='boolean' && isText(o.rationale)
          : exact(o,['optionId','text']))));
    unpackClinical(q,a);
    if(review) requireData(isText(q.explanation) && Array.isArray(q.references) &&
      q.references.length<=8 && q.references.every(isText));
  }

  function validateRanking(r){
    requireData(exact(r,['candidateCode','alias','D','S','I','scoreUnits','score','rank']) &&
      isText(r.candidateCode) && ids.test(r.candidateCode) && alias(r.alias) &&
      arenas.every(a=>Number.isInteger(r[a]) && r[a]>=0 && r[a]<=4) &&
      r.scoreUnits===r.D*25+r.S*25+r.I*50 && r.score===r.scoreUnits/4 &&
      Number.isInteger(r.rank) && r.rank>0);
  }

  function restFailure(status,http){
    // Only report known, redacted codes. Neither messages nor raw payloads are displayed.
    const known=['ALREADY_EXISTS','ABORTED','FAILED_PRECONDITION','PERMISSION_DENIED','UNAUTHENTICATED',
      'RESOURCE_EXHAUSTED','NOT_FOUND','UNAVAILABLE','DEADLINE_EXCEEDED','INTERNAL','CANCELLED','UNKNOWN'];
    if(known.includes(status)) return error(status.toLowerCase().replaceAll('_','-'));
    if(['INVALID_ARGUMENT','OUT_OF_RANGE','DATA_LOSS','UNIMPLEMENTED'].includes(status)) return error('invalid');
    return error(({400:'invalid',401:'unauthenticated',403:'permission-denied',404:'not-found',
      409:'conflict',412:'failed-precondition',429:'resource-exhausted'})[http]||'unavailable');
  }

  function mount(main){
    const path=location.hash.match(/^#competition\/(practice|official)\/((?!__.*__$)[a-zA-Z0-9_-]{1,64})$/);
    const mode=path?.[1], eventId=path?.[2];
    const eventPath=(mode==='official'?'competitionEvents/':'practiceEvents/')+eventId;
    const root=document.createElement('section');
    root.className='mcs-comp';
    root.dataset.mode=mode||'';
    main.replaceChildren(root);

    let live=true, controller, stopAuth, stopEvent, app, user, owner, prefix;
    let event, player, schedule, opened=false, current, locked, choice, confirmation='';
    let played=false, survey=null;
    let anchor, frozen, monitoredPhase=null, noticeShown=false;
    let listenerTimer, watchUntil, subscriptions=0, snapshots=0, reconnects=0, disconnected=false;
    let probes=0, retries=0, resends=0, reserve=96, rankingCalls=0, loadedPages=0, lastProbe;
    const charged=new Set(), earlier=new Map();
    let suspended=!!document.hidden, terminal=false, watchGeneration=0, cancelledPending='';
    let playWindow, deadline;
    let results, pages=[], page=0, mine, reviews, reviewIndex=0;
    const get=selector=>root.querySelector(selector);
    const screen=()=>root.dataset.screen;
    // Open on the earliest possible server time and stop on the latest.
    // This also prevents crossing directly into a future arena on a slow connection.
    const now=()=>anchor?anchor.server+(performance.now()-anchor.local):NaN;
    const latest=()=>anchor?anchor.upper+(performance.now()-anchor.local):NaN;
    const active=()=>schedule?.find(a=>!earlier.has(a.id) && now()>=a.opensAt && latest()<a.closesAt);
    const phase=()=>now()<event.lobbyOpensAt?'before':now()<event.opensAt?'lobby':
      active()?.id || (now()<event.closesAt?'boundary':'closed');
    const ownAnswers=(arena,q)=>`${owner}/arenas/${arena}/answers/${q}`;
    const resultPath=()=>`${eventPath}/resultRuns/${event.publishedRunId}`;
    const canRank=()=>!terminal && !suspended && event?.ready===true && event.cancelled===false && now()>=event.closesAt &&
      isText(event.publishedRunId) && ids.test(event.publishedRunId);
    const canReview=()=>canRank() && event.reviewReleased===true && Number.isFinite(event.reviewReleaseAt) &&
      event.reviewReleaseAt>=event.closesAt && now()>=event.reviewReleaseAt && event.reviewRunId===event.publishedRunId &&
      event.reviewBankVersion===event.bankVersion;
    const extra=(key,cost)=>charged.has(key)?cost:0;
    const canWatch=()=>!!stopEvent || (subscriptions<6 && snapshots<12 && (!watchUntil || performance.now()<watchUntil));
    const canRefresh=()=>{
      const slot=frozen?phase():'initial';
      const lane=frozen && opened && active()?.id;
      const currentCost=lane ? extra('resume:'+lane,12)+
        Math.max(...questions.map((q,i)=>extra('question:'+lane+q,i?6:5))) : 0;
      return canWatch() && reserve>=extra('metadata:'+slot,2)+extra('lanes:'+slot,6)+currentCost+(locked?3:0);
    };
    const canLoadPage=index=>!!pages[index] || (loadedPages<maxPages && rankingCalls<maxPages+1 &&
      reserve>=(results?0:extra('run',3))+(mine==null?extra('mine',4):0)+extra('ranking:'+index,rankLimit+3));
    const canLoadReview=()=>!!reviews || reserve>=(results?0:extra('run',3))+extra('review',96);
    const limitNote=disabled=>disabled?note(failureMessage(error('limit'))):'';

    function render(state,title,body='',opts={}){
      if(!live) return;
      const tags=path?`<div class="mc-tags"><span class="mc-tag">${mode==='practice'?'รอบซ้อม':'รอบแข่งขันจริง'}</span>${original(eventId)}</div>`:'';
      root.dataset.screen=state;
      root.innerHTML=`${opts.bar||''}<div class="mc-card${opts.narrow?' mc-prompt':''}">
        ${tags}<h1 tabindex="-1">${escape(title)}</h1>${opts.bar?'<p class="mc-alert" role="status" data-clock-note></p>':''}
        <div data-pending-receipts role="status"></div>${body}${['lobby','question','review'].includes(state)?caseNote:''}</div>`;
      updateEarlier();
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
        <p class="mc-alert" data-demo-notice><b>รอบแข่งขันทางการจะเปิดเมื่อผู้จัดประกาศรหัส</b></p>
        <p class="mc-muted">เลือกรอบและกรอกรหัสที่ได้รับจากผู้จัด ใช้บัญชีเดียวกับที่ลงทะเบียนไว้</p>
        <form class="mc-entry" autocomplete="off" novalidate>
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
        if(!expireArena()) deadline=setTimeout(wake,Math.max(1,Math.ceil(arena.closesAt-latest())));
      },Math.max(1,Math.ceil(arena.closesAt-latest())));
    }
    function expireArena(){
      if(!playWindow || latest()<playWindow.closesAt) return false;
      clearDeadline();
      current=choice=null;
      retireLock();
      if(navigator.onLine===false) offline();
      else if(phase()==='boundary'){
        startOperation();
        boundary();
      }else run(sync);
      return true;
    }
    function boundary(){
      monitoredPhase='boundary';
      loading('กำลังตรวจสอบเวลาเปลี่ยนสนามกับเซิร์ฟเวอร์');
    }
    function startOperation(){
      clearDeadline();
      controller?.abort();
      controller=new AbortController();
      return controller.signal;
    }
    function check(signal){
      if(signal.aborted || !live || suspended || (signal===controller?.signal && expireArena())) throw error('aborted');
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
      if(frozen && !suspended && navigator.onLine!==false && canWatch())
        monitoredPhase=phase();
      const limited=!canRefresh();
      const auth=String(err?.code||'').startsWith('auth/') || err?.code==='unauthenticated';
      render('error','ยังตรวจสอบสถานะไม่ได้',
        alert(failureMessage(limited?error('limit'):err))+
        (!anchor && err.code!=='clock'?'<p>ยังยืนยันเวลาเซิร์ฟเวอร์ไม่ได้</p>':'')+
        (confirmation?note(confirmation):'')+
        actions((auth?'<a href="#online-login">เข้าสู่ระบบ</a>':'')+
          button('refresh','ตรวจสอบอีกครั้ง',auth,navigator.onLine===false || limited)+backLink),{narrow:true});
    }

    // Authenticated REST requests never use the Firestore local cache or its write queue.
    // Timeout is ambiguous for a commit. Never replay it automatically.
    // Each ordinary slot is reserved once per mount. Refreshes, repeated
    // page fetches, retries and reconnects must pay from a finite extra pool.
    // Costs count documents plus worst-case Rules dependencies, without caching.
    function spend({key,cost,write,ranking}){
      if(ranking && (loadedPages>=maxPages || ++rankingCalls>maxPages+1)) throw error('limit');
      if(key && !charged.has(key)){charged.add(key);return;}
      if(cost>reserve || (write && resends>=3)) throw error('limit');
      reserve-=cost;
      if(write) resends++;
    }
    async function request(signal,endpoint,body,budget){
      for(let attempt=0; ; attempt++){
        check(signal);
        if(navigator.onLine===false) throw error('offline');
        const local=new AbortController();
        const abort=()=>local.abort();
        signal.addEventListener('abort',abort,{once:true});
        let timeout;
        const deadline=new Promise((_,reject)=>{
          timeout=setTimeout(()=>{local.abort();reject(error('unavailable'));},11000);
        });
        try{
          const execute=async()=>{
            const token=await user.getIdToken();
            check(signal);
            if(local.signal.aborted) throw error('unavailable');
            spend(budget);
            const started=performance.now();
            const response=await fetch('https://firestore.googleapis.com/v1/'+prefix+endpoint,{
              method:'POST',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',
              redirect:'error',signal:local.signal,
              headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
              body:JSON.stringify(body)
            });
            const data=await response.json().catch(()=>null);
            check(signal);
            const failure=data?.error || (Array.isArray(data) && data.find(r=>r?.error)?.error);
            if(!response.ok || failure) throw restFailure(failure?.status,response.status);
            if(!data) throw error('unavailable');
            return {data,started};
          };
          return await Promise.race([execute(),deadline]);
        }catch(e){
          check(signal);
          if(budget.write || budget.once || attempt>=2 || retries>=6 ||
             (e.code && !['unavailable','deadline-exceeded'].includes(e.code) && e.name!=='AbortError')) throw e;
          retries++;
        }finally{
          clearTimeout(timeout);
          signal.removeEventListener('abort',abort);
        }
        await new Promise(resolve=>setTimeout(resolve,400*2**attempt));
      }
    }
    function setAnchor(rows,started){
      const local=performance.now(), rtt=local-started;
      const times=rows.map(row=>Date.parse(row.readTime));
      if(!times.every(Number.isFinite) || rtt<0 || rtt>11000) throw error('clock');
      // readTime is sampled between dispatch and parsing, not on arrival.
      // Intersect the bounds with a prior monotonic estimate. Never move the
      // lower bound back, even when an older answer arrives out of order.
      const floor=Math.max(...times), ceiling=Math.min(...times)+rtt+1;
      if(ceiling<floor) throw error('clock');
      const elapsed=anchor?local-anchor.local:0;
      const server=Math.max(floor,anchor?anchor.server+elapsed:floor);
      const prior=anchor?.upper+elapsed;
      if(anchor && ceiling<server){
        // Preserve the prior estimate on small timestamp reversals. A large
        // disagreement after suspension cannot support a verified countdown.
        if(anchor.stale && server-ceiling>11000) throw error('clock');
        return;
      }
      const upper=anchor && prior>=server && !anchor.stale ? Math.min(prior,ceiling) : ceiling;
      anchor={server,upper,local,rtt};
    }
    // Batch responses are unordered. A missing record is distinct from a failed read.
    async function read(signal,paths,budget){
      const documents=paths.map(p=>prefix+'/'+p);
      const {data:rows,started}=await request(signal,':batchGet',{documents},budget);
      check(signal);
      requireData(Array.isArray(rows) && rows.length===paths.length);
      const data=new Map();
      for(const row of rows){
        const name=row.found?.name || row.missing;
        requireData(documents.includes(name) && !data.has(name) && !row.error);
        data.set(name,row.found?decodeFields(row.found.fields):null);
      }
      if(!budget.detached) setAnchor(rows,started);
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
      const {data:ack}=await request(signal,':commit',payload,
        {key:'write:'+answer.arena.id+answer.id,cost:answer.index?5:4,write:true});
      check(signal);
      const accepted=Date.parse(ack?.writeResults?.[0]?.transformResults?.[0]?.timestampValue);
      if(ack?.writeResults?.length!==1 || !Number.isFinite(accepted) ||
         accepted<answer.arena.opensAt || accepted>=answer.arena.closesAt) throw error('unavailable');
      // A delayed ACK proves acceptance, but its commit time is not the current time.
    }

    function unwatch(){
      watchGeneration++;
      clearTimeout(listenerTimer);
      stopEvent?.();
      stopEvent=null;
    }
    function watchFailure(err){
      unwatch();
      stopChecks();
      startOperation();
      monitoredPhase=null;
      if(locked) unknown(err);
      else showError(err);
    }
    function metadataChanged(next){
      return !exact(next,eventFields) || eventFields.some(field=>{
        const value=next[field];
        return JSON.stringify(value?.toMillis?Math.floor(value.toMillis()):value)!==JSON.stringify(event[field]);
      });
    }
    function watchEvent(){
      if(stopEvent || terminal) return;
      // Only the event path can stream. Backstop SDK reconnects with a total
      // subscription lifetime and a cap on server deliveries for this mount.
      watchUntil??=performance.now()+35*60000;
      if(subscriptions>=6 || snapshots>=12 || performance.now()>=watchUntil) throw error('limit');
      subscriptions++;
      const generation=++watchGeneration;
      listenerTimer=setTimeout(()=>{
        if(live && generation===watchGeneration && !terminal) watchFailure(error('limit'));
      },watchUntil-performance.now());
      const stop=app.firestore().doc(eventPath).onSnapshot({includeMetadataChanges:true},snap=>{
        if(!live || terminal || !event || watchGeneration!==generation ||
           snap.metadata?.fromCache!==false || snap.metadata?.hasPendingWrites!==false) return;
        snapshots++;
        if(!snap.exists){watchFailure(error('not-found'));return;}
        const next=snap.data();
        if(next.cancelled===true){
          cancellation();
          return;
        }
        if(snapshots>=12 || performance.now()>=watchUntil){watchFailure(error('limit'));return;}
        if(metadataChanged(next)) run(sync);
      },err=>{
        if(!live || watchGeneration!==generation || terminal) return;
        watchFailure(err);
      });
      if(generation===watchGeneration) stopEvent=stop;
      else stop();
    }

    function cancellation(reason=''){
      terminal=true;
      event.cancelled=true;
      // Cancellation can precede the first arena read. The fixed eight-minute
      // schedule still permits verification of the owner's receipts alone.
      schedule??=arenas.map((id,i)=>({id,opensAt:event.opensAt+i*480000,closesAt:event.opensAt+(i+1)*480000}));
      unwatch();
      stopChecks();
      startOperation();
      monitoredPhase=null;
      if(locked) cancelledPending=`ยังไม่ได้ยืนยันการรับคำตอบสนาม ${locked.arena.id} ข้อ ${locked.index+1} ตรวจสอบใบรับคำตอบได้ด้านล่าง`;
      locked=choice=null;
      forgetContent();
      render('cancelled','กิจกรรมถูกยกเลิก',
        alert('ปิดการส่งคำตอบและการดูผลแล้ว โปรดติดตามประกาศจากผู้จัด')+
        (reason?alert(reason):'')+note(cancelledPending)+
        limitNote(reserve<extra('receipts',36))+
        actions((player?.admitted?button('receipts','ตรวจสอบการรับคำตอบ',false,reserve<extra('receipts',36)):'')+backLink),{narrow:true});
    }
    function validateSchedule(){
      requireData(event.mode===mode && event.cancelled===false && event.shuffleVersion==='fy-v1' &&
        Array.isArray(event.arenaOrder) && event.arenaOrder.join(',')===arenas.join(',') &&
        isText(event.bankVersion) && isText(event.rosterVersion) && isText(event.scoringVersion) &&
        opaque(player.shuffleSeed) && alias(player.alias) && isText(player.candidateCode) && ids.test(player.candidateCode) &&
        player.rosterVersion===event.rosterVersion && Number.isFinite(event.lobbyOpensAt) &&
        Number.isFinite(event.armedAt) && event.armedAt+60000<event.opensAt &&
        event.lobbyOpensAt<event.opensAt && Number.isFinite(event.reviewReleaseAt));
      schedule.forEach((a,i)=>{
        requireData(a.bankVersion===event.bankVersion && a.questionCount===4 &&
          a.weight===[25,25,50][i] && Number.isFinite(a.opensAt) && Number.isFinite(a.closesAt) &&
          a.closesAt-a.opensAt===480000 && a.opensAt===(i?schedule[i-1].closesAt:event.opensAt));
      });
      requireData(schedule[2].closesAt===event.closesAt);
      const seal=JSON.stringify([frozenFields.map(k=>event[k]),entrantFields.map(k=>player[k]),schedule]);
      if(frozen) requireData(frozen===seal);
      else frozen=seal;
    }
    async function sync(signal){
      forgetContent();
      if(!user || app.auth().currentUser?.uid!==user.uid){login();return;}
      // Retire before any fallible request. A denied metadata refresh at a
      // boundary must not keep scheduling work for an expired submission.
      retireLock();
      if(locked) monitorArena(locked.arena);
      loading();
      const slot=frozen ? phase() : 'initial';
      const [meta,entrant]=await read(signal,[eventPath,owner],{key:'metadata:'+slot,cost:2});
      check(signal);
      if(!meta || meta.mode!==mode) throw error('permission-denied');
      const slowMetadata=anchor.rtt>=1000;
      requireData(exact(meta,eventFields) && typeof meta.ready==='boolean' && typeof meta.cancelled==='boolean' &&
        (!entrant || exact(entrant,entrantFields)));
      event=meta;
      player=entrant;
      if(!player || player.admitted!==true){
        unwatch();
        choice=null;
        render('lobby','ไม่พบสิทธิ์เข้าร่วม',
          alert('ตรวจสอบบัญชีกับรายชื่อของผู้จัดก่อนเริ่มกิจกรรม')+
          actions('<a href="#online-login">ตรวจสอบบัญชี</a>'+backLink),{narrow:true});
        return;
      }
      requireData(player.rosterVersion===event.rosterVersion && isText(event.rosterVersion) &&
        opaque(player.shuffleSeed) && alias(player.alias) && isText(player.candidateCode) && ids.test(player.candidateCode));
      if(terminal || event.cancelled===true){cancellation();return;}
      requireData(!frozen || event.ready===true);
      watchEvent();
      check(signal);
      if(event.ready!==true){
        choice=null;
        render('lobby','ผู้จัดยังไม่เปิดกิจกรรม',note('พบสิทธิ์เข้าร่วมแล้ว โปรดรอผู้จัดยืนยันกำหนดการ')+
          limitNote(!canRefresh())+actions(button('refresh','ตรวจสอบอีกครั้ง',false,!canRefresh())+backLink),{narrow:true});
        return;
      }
      const lanes=await read(signal,arenas.map(id=>eventPath+'/arenas/'+id),{key:'lanes:'+slot,cost:6});
      check(signal);
      requireData(lanes.every(lane=>exact(lane,arenaFields)));
      schedule=lanes.map((lane,i)=>({id:arenas[i],opensAt:lane.opensAt,closesAt:lane.closesAt,
        weight:lane.weight,questionCount:lane.questionCount,bankVersion:lane.bankVersion}));
      validateSchedule();
      if(slowMetadata || anchor.upper-anchor.server>=1000) await probeTime(signal);
      check(signal);
      retireLock();
      checkEarlier();
      if(phase()==='boundary'){boundary();return;}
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

    async function probeTime(signal){
      if(probes>=4) return;
      const [meta]=await read(signal,[eventPath],{key:'probe:'+ ++probes,cost:1,once:true});
      check(signal);
      if(meta?.cancelled===true){cancellation();return;}
      if(!meta || metadataChanged(meta)) throw error('invalid');
    }

    function lanes(){
      return `<div class="mc-lanes">${schedule.map(a=>{
        const here=a.id===phase();
        return `<div class="mc-lane" ${here?'aria-current="step"':''}>
          <strong>${a.id}</strong><span><b>${titles[a.id]}</b> · ${a.weight} คะแนน
          <small>${hhmm(a.opensAt)}–${hhmm(a.closesAt)} ICT · <span>4 ข้อ</span></small></span>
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
      const left=Number(clock.dataset.until)-latest();
      const warning=anchor.upper-anchor.server>=1000 || anchor.stale ?
        'เวลาอาจคลาดเคลื่อนเพราะการเชื่อมต่อช้า โปรดส่งล่วงหน้า ระบบยึดเวลาที่เซิร์ฟเวอร์รับคำตอบ':'';
      const status=get('[data-clock-note]');
      if(status && Boolean(status.textContent)!==Boolean(warning)) status.textContent=warning;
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
      }else if(active() && active().closesAt-latest()<=15000 && lastProbe!==monitoredPhase &&
          (performance.now()-anchor.local>=60000 || anchor.upper-anchor.server>=1000) &&
          ['question','confirm','waiting','lobby'].includes(screen())){
        lastProbe=monitoredPhase;
        const signal=controller.signal;
        probeTime(signal).catch(err=>{
          if(signal.aborted) return;
          if(err.code==='unavailable' || err.name==='TypeError') anchor.stale=true;
          else watchFailure(err);
        });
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
      const access=before?`<span>เปิดให้เข้าห้อง</span> ${dateTime(event.lobbyOpensAt)}`:
        `${original(player.alias)} · ${original(player.candidateCode)} <span>มีสิทธิ์เข้าร่วม</span>`;
      render('lobby',intro,`<p role="status" class="mc-note">${access}</p>`+
        `${arena?actions(button('start','เริ่มหรือกลับเข้าสนาม '+arena.id)):''}
        <h2>กำหนดการแข่งขัน</h2>
        <p>${dateTime(event.opensAt)}</p>${lanes()}
        <h2>กติกา</h2>
        <ul><li>สนามละ 8 นาที รวม 24 นาที ทุกคนใช้เวลาเปิดและปิดเดียวกัน เริ่มช้าไม่มีการทดเวลา</li>
        <li>ทำได้ครั้งเดียว ตอบเรียงข้อ ยืนยันแล้วแก้ไขหรือย้อนกลับไม่ได้ ข้อที่เซิร์ฟเวอร์ไม่ได้รับนับเป็นศูนย์</li>
        <li>ทำข้อสอบโดยไม่เปิดเอกสาร ยกเว้นสิ่งที่ผู้จัดอนุญาต หากต้องเปลี่ยนเครื่องให้แจ้งผู้คุมสอบแล้วใช้บัญชีเดิม</li>
        <li>คะแนนเต็ม 100 คะแนน คิดตามสัดส่วนข้อที่ตอบถูกในแต่ละสนาม คะแนนเท่ากันได้อันดับร่วม</li></ul>
        <p class="mc-muted mc-small">เวลานับถอยหลังเป็นค่าประมาณ การรับคำตอบยึดเวลาเซิร์ฟเวอร์</p>`+
        actions(backLink),{bar:timer(label,until,arena?'สนาม '+arena.id:'ห้องแข่งขัน')});
    }

    // One invitation per played event, outside the repeatedly refreshed status panel.
    function inviteAfterEvent(){
      if(!played || survey || !live || !root.isConnected) return;
      survey=document.createElement('mcs-survey');
      survey.setAttribute('invite','competition');
      main.append(survey);
    }
    function waiting(arena){
      clearDeadline();
      current=choice=null;
      monitoredPhase=arena.id;
      const next=schedule[arenas.indexOf(arena.id)+1];
      const info=next?`สนาม ${next.id} เปิดเวลา ${hhmm(next.opensAt)} ICT ระบบจะเปิดข้อแรกอัตโนมัติเมื่อถึงเวลา`:
        'เมื่อปิดการแข่งขันแล้ว โปรดรอผู้จัดประกาศผล';
      render('waiting',`ส่งครบ 4 ข้อในสนาม ${arena.id} แล้ว`,note(confirmation)+`<p>${info}</p>`+
        lanes()+limitNote(!canRefresh())+actions(button('refresh','ตรวจสอบสถานะ',true,!canRefresh())),{
          bar:timer(next?'เปิดใน':'ปิดใน',arena.closesAt,next?'สนาม '+next.id:'การแข่งขัน')});
      if(!next) inviteAfterEvent();
    }
    function closed(){
      clearDeadline();
      monitoredPhase='closed';
      current=choice=null;
      const released=canRank();
      const review=canReview();
      const pendingReview=Number.isFinite(event.reviewReleaseAt) && event.reviewReleaseAt>now()?
        ` <span>เปิดเฉลยได้เร็วที่สุด</span> ${dateTime(event.reviewReleaseAt)}`:'';
      render('closed','ปิดการแข่งขันแล้ว',note(confirmation)+
        `<p>${released?'ประกาศผลแล้ว':'รอประกาศผล'}</p>
        ${!review?`<p class="mc-muted"><span>ยังไม่เปิดเฉลย</span>${pendingReview}</p>`:''}`+
        limitNote((released && !canLoadPage(0)) || (review && !canLoadReview()) ||
          reserve<extra('receipts',36) || !canRefresh())+
        actions((released?button('ranking','ดูอันดับและคะแนน',false,!canLoadPage(0)):'')+
          (review?button('review','ทบทวนคำตอบ',false,!canLoadReview()):'')+
          button('receipts','ตรวจสอบการรับคำตอบ',true,reserve<extra('receipts',36))+
          button('refresh','ตรวจสอบสถานะ',true,!canRefresh())),{narrow:true});
      inviteAfterEvent();
    }

    function verified(receipt,arena){
      if(!receipt) return null;
      requireData(exact(receipt,['bankVersion','selectedOptionId','submittedAt']) &&
        receipt.bankVersion===event.bankVersion && opaque(receipt.selectedOptionId) && Number.isFinite(receipt.submittedAt) &&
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
      const receipts=await read(signal,questions.map(id=>ownAnswers(arena.id,id)),
        {key:'resume:'+arena.id,cost:12});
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
        [q]=await read(signal,[`${eventPath}/arenas/${arena.id}/questions/${id}`],
          {key:'question:'+arena.id+id,cost:index?6:5});
      }catch(err){
        check(signal);
        if(err.code==='permission-denied' && recheck) return resume(signal,arena,index);
        throw err;
      }
      check(signal);
      validateQuestion(q,arena.id,index,event.bankVersion);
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
        <b>${letters[k]}</b>${original(o.text)}</label>`).join('');
      const count=`ข้อ ${index+1} จาก 4`;
      const progress=questions.map((_,i)=>`<i class="${i<index?'mc-done':i===index?'mc-current':''}"></i>`).join('');
      played=true;
      render('question',`${titles[arena.id]} · ${count}`,`
        <div data-question="${id}" data-arena="${arena.id}">
          <div class="mc-track" aria-hidden="true">${progress}</div>${note(confirmation)}
          ${patient(q)}<fieldset><legend>${original(q.stem)}</legend>${optionsHtml}</fieldset>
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
        `<p class="mc-lines">${original(q.stem)}</p>
        <div class="mc-choice"><b>คำตอบ ${letters[selected]}</b>${original(options[selected].text)}</div>
        <p class="mc-lock-caption">เมื่อเซิร์ฟเวอร์รับคำตอบแล้วจะแก้ไขไม่ได้</p>`+
        actions(button('submit','ล็อกคำตอบและไปต่อ')+button('back','กลับไปแก้ไข',true)),{
          bar:timer('เหลือเวลา',arena.closesAt,`สนาม ${arena.id} · ${index+1}/4`),narrow:true});
    }

    // An in-flight create may commit despite local abort. Keep one unresolved
    // identity per expired arena, never a gate on the next arena's requests.
    function retireLock(){
      if(!locked || latest()<locked.arena.closesAt) return;
      const answer=locked;
      earlier.set(answer.arena.id,{answer,checks:0,
        text:`สนาม ${answer.arena.id} ข้อ ${answer.index+1} ยังรอยืนยันการรับคำตอบ`});
      locked=current=choice=null;
      confirmation='';
    }
    function updateEarlier(){
      const panel=get('[data-pending-receipts]');
      if(!panel || suspended || !user || ['login','receipts','loading'].includes(screen())) return;
      const list=Array.from(earlier.values());
      const pending=!terminal && reserve>=3 && list.some(item=>item.answer && !item.check && item.checks<3);
      panel.innerHTML=list.map(item=>note(item.text)+(item.reason?alert(item.reason):'')).join('')+
        (pending?actions(button('check-earlier','ตรวจใบรับสนามก่อนหน้า',true,navigator.onLine===false)):'');
    }
    function stopChecks(){
      for(const item of earlier.values()){
        item.check?.abort();
        item.check=null;
      }
    }
    function checkEarlier(manual=false){
      if(!live || terminal || suspended || disconnected || navigator.onLine===false) return;
      for(const item of earlier.values()){
        if(!item.answer || item.check || item.checks>=(manual?3:1)) continue;
        const checkController=new AbortController();
        item.reason='';
        item.check=checkController;
        item.checks++;
        resolveEarlier(item,checkController.signal);
      }
      updateEarlier();
    }
    async function resolveEarlier(item,signal){
      const answer=item.answer;
      try{
        const [raw]=await read(signal,[answer.path],{cost:3,once:true,detached:true});
        check(signal);
        const receipt=verified(raw,answer.arena);
        if(receipt){
          item.text=acceptedText(answer,receipt);
          item.answer=null;
        }else{
          item.text=`สนาม ${answer.arena.id} ข้อ ${answer.index+1} ยังไม่พบใบรับ ตรวจสอบได้อีกครั้งหลังจบการแข่งขัน`;
        }
      }catch(err){
        if(!signal.aborted){
          item.text=`สนาม ${answer.arena.id} ข้อ ${answer.index+1} ยังยืนยันการรับคำตอบไม่ได้`;
          item.reason=failureMessage(err);
        }
      }finally{
        if(!signal.aborted){item.check=null;updateEarlier();}
      }
    }

    function unknown(err,rejected=false){
      const canRetry=navigator.onLine!==false && canRefresh();
      clearDeadline();
      monitoredPhase=locked.arena.id;
      const title=rejected?'เซิร์ฟเวอร์ปฏิเสธคำขอ':'ยังยืนยันการบันทึกคำตอบไม่ได้';
      const text=rejected?'ตรวจสอบการรับคำตอบก่อนลองส่งใหม่':
        'ยังไม่ทราบว่าเซิร์ฟเวอร์ได้รับคำตอบหรือไม่ ระบบจะตรวจสอบก่อนส่งคำตอบเดิมซ้ำ';
      const auth=String(err?.code||'').startsWith('auth/') || err?.code==='unauthenticated';
      render(rejected?'rejected':'unknown',title,
        alert(failureMessage(err))+`<p>${text}</p>`+limitNote(!canRefresh() && err.code!=='limit')+
        actions(button('retry','ตรวจสอบคำตอบอีกครั้ง',false,!canRetry)+
          (auth?'<a class="mc-light" href="#online-login">เข้าสู่ระบบ</a>':'')),{narrow:true});
    }

    function acceptedText(answer,receipt){
      return `บันทึกคำตอบแล้ว · สนาม ${answer.arena.id} ข้อ ${answer.index+1}`+
        (receipt && receipt.selectedOptionId!==answer.option?' · ยึดคำตอบที่เซิร์ฟเวอร์รับไว้ก่อนจากหน้าต่างอื่น':'');
    }
    function accepted(answer,receipt){
      confirmation=acceptedText(answer,receipt);
      locked=choice=current=null;
    }

    // A second tab may have won. Only a receipt from the original path resolves that race.
    async function reconcile(signal,err,resend=false){
      const answer=locked;
      monitorArena(answer.arena);
      check(signal);
      const [raw]=await read(signal,[answer.path],{cost:3});
      check(signal);
      const receipt=verified(raw,answer.arena);
      if(receipt){ accepted(answer,receipt); return false; }
      if(resend){
        await send(signal);
        return true;
      }
      if(err){
        const rejected=['permission-denied','conflict','already-exists','aborted','failed-precondition',
          'invalid','not-found','resource-exhausted','unauthenticated'].includes(err.code);
        unknown(err,rejected);
      }else{
        monitoredPhase=answer.arena.id;
        const limited=resends>=3 || reserve<3+extra('write:'+answer.arena.id+answer.id,answer.index?5:4);
        render('unknown','ยังยืนยันการบันทึกคำตอบไม่ได้',
          `<p>ตรวจสอบแล้ว ยังไม่พบคำตอบข้อ ${answer.index+1} บนเซิร์ฟเวอร์</p>`+limitNote(limited || !canRefresh())+
          actions(button('resend','ลองส่งคำตอบเดิมอีกครั้ง',false,limited)+button('retry','ตรวจสอบอีกครั้ง',true,!canRefresh())),
          {bar:timer('เหลือเวลา',answer.arena.closesAt,'สนาม '+answer.arena.id),narrow:true});
      }
      return true;
    }

    async function send(signal){
      const answer=locked;
      if(!answer || latest()>=answer.arena.closesAt) return sync(signal);
      monitorArena(answer.arena);
      render('pending','กำลังส่งคำตอบ…',note('รอการยืนยันจากเซิร์ฟเวอร์ โปรดอย่าปิดหน้านี้'),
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
      const records=await read(signal,arenas.flatMap(a=>questions.map(id=>ownAnswers(a,id))),
        {key:'receipts',cost:36,once:true});
      check(signal);
      const rows=schedule.map((a,i)=>{
        const list=records.slice(i*4,i*4+4);
        const count=receiptSeries(list,a);
        return `<h2>สนาม ${a.id} · รับแล้ว ${count} จาก 4 ข้อ</h2>
          <ol>${list.map(item=>`<li>${item?'รับแล้ว เวลา '+hhmm(item.submittedAt)+' ICT':'ไม่พบใบรับคำตอบ'}</li>`).join('')}</ol>`;
      }).join('');
      cancelledPending='';
      stopChecks();
      earlier.clear();
      render('receipts','สถานะการรับคำตอบ','<p class="mc-muted">เวลาที่เซิร์ฟเวอร์รับคำตอบ แสดงตามเวลาไทย</p>'+
        rows+actions(button('return','กลับ')),{narrow:true});
    }

    async function requireResults(signal){
      if(!canRank()) throw error('permission-denied');
      if(!results){
        const [run]=await read(signal,[resultPath()],{key:'run',cost:3});
        check(signal);
        requireData(exact(run,['complete','actualCount','expectedCount','bankVersion','rosterVersion','scoringVersion']) &&
          run.complete===true && run.actualCount===run.expectedCount &&
          Number.isInteger(run.actualCount) && run.actualCount>0 &&
          ['bankVersion','rosterVersion','scoringVersion'].every(key=>run[key]===event[key]));
        results=run;
      }
    }

    async function openRanking(signal,index=0){
      loading('กำลังตรวจสอบผลการแข่งขัน');
      await requireResults(signal);
      check(signal);
      requireData(Number.isInteger(index) && index>=0 && index<maxPages && index*rankLimit<results.actualCount);
      const base=resultPath();
      if(mine===undefined || mine===null){
        const [self]=await read(signal,[`${base}/ranking/${player.candidateCode}`],{key:'mine',cost:4});
        check(signal);
        if(self){
          validateRanking(self);
          requireData(self.candidateCode===player.candidateCode && self.alias===player.alias);
        }
        mine=self||false;
      }
      if(!pages[index]){
        const structuredQuery={
          from:[{collectionId:'ranking'}],
          orderBy:['rank','__name__'].map(fieldPath=>({field:{fieldPath},direction:'ASCENDING'})),
          limit:rankLimit
        };
        if(index>0){
          const previous=pages[index-1].at(-1);
          structuredQuery.startAt={before:false,values:[
            {integerValue:String(previous.rank)},
            {referenceValue:`${prefix}/${base}/ranking/${previous.candidateCode}`}
          ]};
        }
        const {data}=await request(signal,`/${base}:runQuery`,{structuredQuery},
          {key:'ranking:'+index,cost:rankLimit+3,ranking:true});
        check(signal);
        requireData(Array.isArray(data) && data.every(row=>!row.error));
        const list=data.filter(row=>row.document).map(({document})=>{
          const r=decodeFields(document.fields);
          validateRanking(r);
          requireData(document.name===`${prefix}/${base}/ranking/${r.candidateCode}`);
          return r;
        });
        requireData(list.length===Math.min(rankLimit,results.actualCount-index*rankLimit));
        const seen=new Set(pages.flat().map(r=>r.candidateCode));
        let previous=pages[index-1]?.at(-1);
        for(const row of list){
          requireData(!seen.has(row.candidateCode) && (!previous || previous.rank<row.rank ||
            (previous.rank===row.rank && previous.candidateCode<row.candidateCode)));
          seen.add(row.candidateCode);
          previous=row;
        }
        loadedPages++;
        pages[index]=list;
      }
      page=index;
      ranking();
    }

    function ranking(){
      if(!canRank()){run(sync);return;}
      monitoredPhase='closed';
      const list=pages[page], start=page*rankLimit;
      const myResult=mine?
        `<div class="mc-note"><p><b>${original(mine.alias)} · ${original(mine.candidateCode)}</b></p>
          <div class="mc-detail"><span class="mc-total">${escape(mine.score)} / 100</span>
          <strong>อันดับ ${escape(mine.rank)}</strong></div>
          <p><span>จำนวนข้อที่ตอบถูก</span> ${arenas.map(a=>`${a} ${escape(mine[a])}/4`).join(' · ')}</p></div>`:
        note('ไม่ได้เข้าร่วม · ไม่มีอันดับ');
      const table=list.length?`<table class="mc-ranking"><caption>ลำดับแสดงผล ${start+1}–${start+list.length}</caption>
        <thead><tr><th scope="col">อันดับ</th><th scope="col">ผู้แข่งขัน</th><th scope="col">คะแนน</th></tr></thead>
        <tbody>${list.map(r=>{
          const me=r.candidateCode===player.candidateCode;
          return `<tr ${me?'aria-current="true"':''}><td>${escape(r.rank)}</td>
            <th scope="row">${original(r.alias)}${me?' (คุณ)':''}<small>${original(r.candidateCode)}</small></th>
            <td>${escape(r.score)}</td></tr>`;
        }).join('')}</tbody></table>`:note('ไม่มีรายชื่อเพิ่มเติม');
      const more=page+1<maxPages && list.length===rankLimit && start+list.length<results.actualCount;
      render('ranking','คะแนนและอันดับ',myResult+
        '<p class="mc-muted">คะแนนเท่ากันได้อันดับร่วม เรียงรหัสผู้แข่งขันภายในอันดับเดียวกัน</p>'+
        `<div class="mc-scroll">${table}</div>`+
        (results.actualCount>maxPages*rankLimit ? note('แสดงรายชื่อ 100 คนแรกและผลของคุณ'):'')+
        limitNote((more && !canLoadPage(page+1)) || (canReview() && !canLoadReview()))+
        actions((page>0?button('previous','หน้าก่อนหน้า',true):'')+(more?button('next','หน้าถัดไป',true,!canLoadPage(page+1)):'')+
          (canReview()?button('review','ทบทวนคำตอบ',false,!canLoadReview()):'')+button('return','กลับ',true)));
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
        ]),{key:'review',cost:96,once:true});
        check(signal);
        requireData(canReview());
        const byArena=[];
        for(const [i,a] of arenas.entries()){
          const offset=i*9;
          const c=all[offset];
          const answers=all.slice(offset+5,offset+9);
          receiptSeries(answers,schedule[i]);
          requireData(exact(c,['bankVersion','title','skillTags','errorType','learningObjectives','reviewStatus','flashcards']) &&
            c.bankVersion===event.bankVersion && isText(c.title) && isText(c.reviewStatus) &&
            (c.errorType===null || isText(c.errorType)) &&
            [c.skillTags,c.learningObjectives].every(a=>Array.isArray(a) && a.length<=8 && a.every(isText)) &&
            Array.isArray(c.flashcards) && c.flashcards.length<=10 && c.flashcards.every(f=>strings(f,['q','a'])));
          for(const [j,id] of questions.entries()){
            const q=all[offset+j+1];
            validateQuestion(q,a,j,event.bankVersion,true);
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
      const safety=chosen?.critical?`<p role="alert" class="mc-alert"><b>ข้อควรระวังด้านความปลอดภัย</b> · ${original(chosen.rationale)}</p>`:'';
      const rationale=options.map((o,k)=>{
        const result=[letters[k],o.optionId===selected?'คุณเลือก':'',o.correct?'คำตอบที่ถูก':'',
          o.critical?'ข้อควรระวังด้านความปลอดภัย':''].filter(Boolean).map(s=>`<span>${s}</span>`).join(' · ');
        return `<div class="mc-choice" data-good="${o.correct===true}"><b>${result}</b>${original(o.text)}<p>${original(o.rationale)}</p></div>`;
      }).join('');
      const list=(heading,items)=>items?.length?
        `<h3>${heading}</h3><ul>${items.map(item=>`<li>${original(item)}</li>`).join('')}</ul>`:'';
      const flashcards=(c.flashcards||[]).map(f=>
        `<details><summary>${original(f.q)}</summary><div><p>${original(f.a)}</p></div></details>`).join('');
      const nav=actions((reviewIndex?button('previous','ข้อก่อนหน้า',true):'')+
        (reviewIndex<reviews.length-1?button('next','ข้อถัดไป'):'')+
        button('ranking','ดูอันดับ',true,!canLoadPage(0))+button('return','กลับ',true));
      render('review',`ทบทวนสนาม ${a} · ข้อ ${j+1} จาก 4`,
        `<h2>${original(c.title)}</h2>${note(status)}${safety}
         <details><summary>ดูข้อมูลผู้ป่วยและบริบท</summary><div>${patient(q)}</div></details>
         <h2 class="mc-lines">${original(q.stem)}</h2>${rationale}
         <h2>คำอธิบาย</h2><p class="mc-lines">${original(q.explanation)}</p>
         ${list('แหล่งอ้างอิง',q.references)}${list('เป้าหมายการเรียนรู้',c.learningObjectives)}
         ${list('ทักษะ',c.skillTags)}${c.errorType?`<p><span>ประเภทข้อผิดพลาด</span> · ${original(c.errorType)}</p>`:''}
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
        case 'check-earlier': checkEarlier(true); break;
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
      stopChecks();
      earlier.clear();
      frozen=lastProbe=null;
      user=owner=event=player=schedule=current=locked=choice=anchor=monitoredPhase=null;
      forgetContent();
      opened=false;
      played=false;
      survey?.remove();
      survey=null;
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
      disconnected=true;
      unwatch();
      stopChecks();
      startOperation();
      monitoredPhase=null;
      if(locked) unknown(error('offline'));
      else showError(error('offline'));
    }
    function online(){
      if(!live || suspended || terminal) return;
      if(user){
        if(!disconnected) return;
        disconnected=false;
        if(++reconnects<=2 && canRefresh()) run(sync);
        else if(locked) unknown(error('manual-check'));
        else showError(error('manual-check'));
      }
      else if(screen()==='error') initialize();
    }
    function suspend(){
      if(!live || suspended) return;
      suspended=true;
      if(anchor) anchor.stale=true;
      unwatch();
      stopChecks();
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
      disconnected=false;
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
    if(!path) entry();
    else{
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
