(() => {
'use strict';
const A=window.MCSApp;
const {$,$$,screens,art,icon,say,t,tt,lang,pick,esc,source,room,store,heading,levelName,facts,button,link,wait,notice,go,focusPage,caseEntry}=A;
const closeButton=(learn=false)=>button(icon('close')+say(learn?'first.skip':'play.exit'),learn?'skip-tutorial':'exit','text-btn');
const footer=(html,extra='')=>`<div class="dock">${extra}${html}</div>`;
const number=(n,m)=>`<span>${say('decide.count',{n,m})}</span><progress max="${m}" value="${n}"></progress>`;
function options(q,selected,unsure=false){
  const opts=unsure?[...q.options,{key:'?',text:t('placement.unsure')}]:q.options;
  return `<fieldset class="options"><legend class="sr">${say('decide.need')}</legend>${opts.map((o,i)=>`<label class="option"><input name="choice" type="radio" value="${esc(o.key)}"${o.key===selected?' checked':''}><span class="letter" aria-hidden="true">${o.key==='?'?'?':String.fromCharCode(65+i)}</span><span>${source(o.text)}</span>${icon('check')}</label>`).join('')}</fieldset>`;
}
const refsFor=q=>q.references|| (q.ref?[q.ref]:[]);
function references(root,questions){
  $$('[data-refs]',root).forEach(el=>{
    const refs=refsFor(questions[+el.dataset.refs]||{});
    if(refs?.length) window.MCSGuides?.references(el,refs);
  });
}
function answer(q,pickKey,index,showRef=true){
  const best=q.options.find(o=>o.correct||o.key===q.bestKey);
  const yours=q.options.find(o=>o.key===pickKey);
  const ok=best&&best.key===pickKey;
  const rest=q.options.filter(o=>o!==best&&o!==yours&&o.rationale);
  return `<div class="answer ${ok?'right':'wrong'}"><h2>${icon(ok?'check':'cross')}${say(ok?'result.right':'result.wrong')}</h2>
    ${!ok&&yours?`<p><b>${say('result.yours')}</b> ${source(yours.text)}</p>${yours.critical?`<strong class="danger-text">${say('result.critical')}</strong>`:''}${yours.rationale?`<p>${source(yours.rationale)}</p>`:''}`:''}
    <div class="best"><b>${say('result.best')}</b><p>${source(best?.text)}</p></div>
    ${q.explanation||best?.rationale?`<h3>${say('result.why')}</h3><p>${source(q.explanation||best.rationale)}</p>`:''}
    ${rest.length?`<details><summary>${say('result.others')}</summary>${rest.map(o=>`<p><b>${source(o.text)}</b><br>${source(o.rationale)}</p>`).join('')}</details>`:''}
    ${showRef&&refsFor(q).length?`<details><summary>${say('sum.refs')}</summary><ol data-refs="${index}"></ol></details>`:''}</div>`;
}
function answers(key,picks,earned) {
  return `<div class="recap"><h2>${say('sum.answers')}</h2>${key.questions.map((q,i)=>{
    const ok=earned?earned[i]:q.options.some(o=>o.key===picks[i]&&o.correct);
    return `<details><summary><span class="${ok?'pass':'miss'}">${icon(ok?'check':'cross')}<span class="sr">${say(ok?'result.right':'result.wrong')}</span></span><span>${i+1}. ${source(q.stem)}</span></summary>
    ${q.newInfo?`<p>${source(q.newInfo)}</p>`:''}${answer(q,picks[i]??(ok?q.options.find(o=>o.correct)?.key:null),i)}</details>`;
  }).join('')}</div>`;
}
function question(q) {
  return `${q.newInfo?`<div class="update"><b>${say('decide.new')}</b><p>${source(q.newInfo)}</p></div>`:''}<h1 class="stem">${source(q.stem)}</h1>`;
}
function onChoice(root,fn){
  const field=$('.options',root);
  field.onchange=e=>{
    if(field.disabled||!field.isConnected||e.target.name!=='choice')return;
    fn(e.target.value);
    $('[data-submit]',root).disabled=false;
    const instruction=$('[data-need]',root);
    if(instruction)instruction.hidden=true;
  };
}
const norm=s=>String(s).normalize('NFC').toLowerCase().replace(/[?.,!ฯ:()/-]/g,' ').replace(/\s+/g,' ').trim();
function match(rows,query){
  // A missing matcher must never turn an unknown question into a different answer.
  const text=norm(query);
  return rows.flatMap((row,i)=>text&&[row.label,...row.meta.name,...row.meta.ask].some(term=>norm(term)===text)?[i]:[]);
}
function annotated(data,tutorial=false){
  const rows=data.patientProfile?.table||[];
  return rows.map(r=>({...r,meta:(!tutorial&&MCSCaseMap.labels[r.label])||{kind:tutorial?'ask':'document',icon:tutorial?'brain':'other',name:[r.label,r.label],ask:[r.label,r.label],words:[r.label]}}));
}
const rowData=(r)=>`<div class="record"><dt>${art.prop(r.meta.icon)}<span>${esc(pick(r.meta.name))}${pick(r.meta.name)!==r.label?`<small>${source(r.label)}</small>`:''}</span></dt><dd>${source(r.value)}</dd></div>`;
function chart(data,rows,index,learn=false){
  const extras=data.questions.slice(0,index+1).map((q,i)=>q.newInfo?`<p><b>${say('chart.from',{n:i+1})}</b><br>${source(q.newInfo)}</p>`:'').join('');
  return `<dialog class="chart" aria-labelledby="chart-heading"><div class="row between"><h2 id="chart-heading">${icon('chart')}${say(learn?'learn.chart':'chart.title')}</h2>${button(icon('close')+say('close'),'close-chart','text-btn')}</div><p>${source(data.patientProfile?.text)}</p>${extras}<dl>${rows.map(rowData).join('')}</dl>${button(say('chart.close'),'close-chart','btn primary')}</dialog>`;
}
function chartHandlers(root){
  const dialog=$('dialog.chart',root);
  $$('[data-act=open-chart],[data-act=show-all]',root).forEach(b=>b.onclick=()=>{dialog.showModal();dialog.scrollTop=0;});
  $$('[data-act=close-chart]',root).forEach(b=>b.onclick=()=>dialog.close());
}
const chartButton=()=>button(icon('chart')+say('chart.open'),'open-chart','text-btn');
const survey=()=>A.localOnly()?'':`<aside class="survey-line"><mcs-survey invite="practice"></mcs-survey></aside>`;
function ensureSurvey(root){
  const el=$('mcs-survey[invite]',root);
  if(el?.firstElementChild)el.firstElementChild.dataset.act='survey';
}
Object.assign(A,{options,question,onChoice,number,answer,answers,footer,references,chart,chartButton,chartHandlers,annotated,match,progressNumber:number,survey});
function guide(learn,i) {
  if(!learn)return '';
  const step=MCSTutorial.steps[i];
  return `<div class="coach-tip" data-coach="${step.id}" role="status">${icon('hint')}<div><b>${say('learn.step',{n:i+1,m:MCSTutorial.steps.length})}</b> ${esc(pick(step.text))}</div></div>`;
}
function emphasize(root,learn,i){
  if(!learn)return;
  const target=$(MCSTutorial.steps[i].target,root);
  if(target) target.classList.add('target');
}
function cost(data,topic,learn,per){
  if(learn)return '';
  return `<div class="caption">${icon('info')}${say(topic.source==='remote'?'play.online':per?'play.local':'play.end')}</div>`;
}
function restore(d,data,per) {
  const fresh={step:'meet',asked:[],picks:[],locked:[],index:0};
  if(!d||d.id!==data.id|| !Array.isArray(d.picks)|| !Array.isArray(d.asked))return fresh;
  const qs=data.questions;
  if(d.ids&&d.ids.join('|')!==qs.map(q=>q.id).join('|'))return fresh;
  const picks=qs.map((q,i)=>q.options.some(o=>o.key===d.picks[i])?d.picks[i]:null);
  const locked=picks.map((k,i)=>!!k&&!!d.locked?.[i]);
  let index=locked.findIndex(v=>!v);
  if(index<0)index=qs.length;
  const result=d.step==='result'&&per&&index>0;
  if(result||index===qs.length)index--;
  const step=result?'result':d.step==='ask'&&!locked[index]?'ask':index||picks[0]||d.step==='decide'||d.step==='result'?'decide':'meet';
  return {step,asked:[...new Set(d.asked.filter(i=>Number.isInteger(i)&&data.patientProfile?.table?.[i]))],picks,locked,index};
}
async function loadCase(ctx,learn) {
  const {root,live,route}=ctx;
  if(learn){
    const tut=window.MCSTutorial;
    const data=lang()?tut.caseEn:tut.case;
    return run(ctx,{data},data,true,null);
  }
  root.innerHTML=wait(t('play.loading'));
  const list=await A.topics();
  if(!live())return;
  const topic=list.find(x=>x.id===route.id);
  if(!topic){
    root.innerHTML=notice({title:t('play.closed'),actions:button(say('reconnect'),'reconnect')+link(say('lib.back'),'library')});
    return;
  }
  const d=store.draft.get();
  if(d&&d.id!==route.id){
    const replace=await A.confirm({title:t('draft.replace'),text:t('draft.warning'),yes:t('draft.confirm'),no:t('draft.keep'),danger:true});
    if(!live())return;
    if(!replace){go('home');return;}
  }
  async function begin(){
    root.innerHTML=wait(t('play.loading'));
    try{
      const session=await A.service().openCase(route.id);
      if(!live())return;
      if(!session.data.questions?.length)throw Error('empty');
      const locked=d?.id===route.id && d.locked.length===session.data.questions.length && d.locked.every(Boolean);
      const past=locked && session.recover ? await A.history(true) : null;
      if(live())run(ctx,session,topic,false,d,past?.items?.find(item=>item.topic.id===route.id));
    }catch(err){
      if(!live())return;
      root.innerHTML=notice({title:t('play.fail'),text:t('lib.need'),actions:button(say('retry'),'retry')+link(say('lib.back'),'library')});
      $('[data-act=retry]',root).onclick=begin;focusPage();
    }
  }
  if(topic.source==='remote'&&!A.identity.signedIn){
    root.innerHTML=notice({title:t('guest.title'),text:t('guest.online')+' '+t('guest.tab'),actions:button(say('guest.play'),'guest-play')+link(say('account.in'),'online-login')+link(say('guest.local'),'library','text-btn','data-act="guest-local"')});
    $('[data-act=guest-local]',root).onclick=()=>{A.localFilter=true;};
    $('[data-act=guest-play]',root).onclick=begin;
    return;
  }
  await begin();
}
function run(ctx,session,topic,learn,d,committed) {
  const {root,live}=ctx, data=session.data, id=data.id, entry=caseEntry(id);
  const list=data.questions, total=list.length, rows=annotated(data,learn);
  if(!learn&&!A.myLevel())MCSLevels.set(1,'manual');
  const tier=A.myLevel()||1;
  const canAsk=rows.length>0 && (learn||['integrated','prescription_review'].includes(topic.caseType));
  const per=learn||topic.source==='local'&&typeof session.reveal==='function'&&entry.feedback!=='end';
  const state=restore(d,data,per);
  if(!learn&&d?.id===id&&d.order)list.forEach((q,i)=>{
    const order=d.order[i];if(Array.isArray(order)) q.options.sort((a,b)=>order.indexOf(a.key)-order.indexOf(b.key));
  });
  if(!learn&&A.quick===id&&d?.id!==id)state.step=canAsk?'ask':'decide';
  if(!canAsk&&state.step==='ask')state.step='decide';
  if(!learn)A.quick=null;
  const title=learn?data.title:heading(topic);
  const full=data.patientProfile?.text||'';
  const opening=learn?full:pick(entry.opening)||(full.length>170?tt('เปิดแฟ้มเพื่ออ่านข้อมูลของผู้ป่วยรายนี้','Open the chart for the full case history.'):full)||t('play.short');
  const learnedBefore=learn&&(A.myLevel()||store.draft.get());
  const back=ctx.from==='library'?'library':ctx.from==='me'?'progress':'home';
  const subject=store.subject();
  let busy=false,failed=!per&&state.locked.length===total&&state.locked.every(Boolean),saved=true,done=false,reply='',filter='ask';
  if(failed)state.pendingAt=d.pendingAt??d.at;
  const labels={ask:learn?'learn.ask':'ask.'+(entry.speaker||'patient'),measure:'ask.measure',document:'ask.document'};
  const groups=Object.keys(labels).filter(k=>rows.some(r=>r.meta.kind===k));
  filter=groups[0];
  const speaker=()=>learn?art.scout('search'):A.face(id,{cls:'speaker'});
  const learnEnd=()=>{store.prefs.set('tutorialDone',true);go(learnedBefore?'progress':'start');};
  ctx.title(title);
  function save(){
    if(learn||done||!live()||store.subject()!==subject)return;
    saved=store.draft.set({id,...state,ids:list.map(q=>q.id),order:list.map(q=>q.options.map(o=>o.key)),at:Date.now()})!==false;
    const warning=$('[data-save-error]',root);if(warning)warning.hidden=saved;
  }
  function page(html,stepIndex,focus=true){
    const phase=state.step;
    const milestones=['meet',...(canAsk?['ask']:[]),'decide','summary'];
    const active=milestones.indexOf(phase==='result'?'decide':phase);
    root.innerHTML=`<section class="play ${learn?'lesson':''}" data-case="${esc(id)}" data-step="${phase}" data-question="${state.index+1}">
      <header class="play-strip">${phase==='summary'&&!learn?link(icon('home')+say('home.go'),'home','text-btn','data-act="home"'):closeButton(learn)}
        <ol class="steps">${milestones.map((p,i)=>`<li ${i===active?'aria-current="step"':''} class="${i<=active?'reached':''}"><span>${i<active?'✓':i+1}</span>${say('step.'+p)}</li>`).join('')}</ol>
        <span class="play-tier">${learn?say('learn.title'):tt('ระดับของคุณ','Your level')+' '+A.dose(tier)+' '+esc(levelName(tier))}</span>
      </header>${guide(learn,stepIndex)}
      <p data-save-error role="alert" class="alert" ${saved?'hidden':''}>${say('save.fail')}</p>
      ${html}</section>`;
    emphasize(root,learn,stepIndex);
    chartHandlers(root);
    if(focus)focusPage();
    save();
  }
  function meet(){
    const goals=!learn&&window.practiceGoals?.(id,lang()?'en-US':'th-TH');
    page(`<div class="counter welcome">
      <div class="shop">${room({id,scout:learn?'search':null,place:learn?'shop':entry.place,walking:true})}</div>
      <article class="ticket"><h1 class="case-name">${esc(title)}</h1>${learn?'':facts(topic)}
      <p class="speech">${source(opening)}</p>${learn?'':`<details class="role"><summary>${say('play.role')}</summary><p>${source(data.playerRole||t('play.short'))}</p>${goals?`<ul>${goals.map(g=>`<li>${source(g)}</li>`).join('')}</ul>`:''}</details>`}
      ${cost(data,topic,learn,per)}${button(icon(canAsk?'ask':'play')+say(canAsk?'play.start.ask':'play.start.answer'),'begin','btn primary big')}</article></div>`,0);
  }
  function ask(focus=true,typed=false,candidates=null){
    const unseen=rows.map((r,i)=>i).filter(i=>!state.asked.includes(i));
    const target=learn?unseen.length?1+unseen[0]:3:0;
    const first=(entry.first||[]).map(k=>rows.findIndex(r=>r.label===k)).find(i=>unseen.includes(i)&&rows[i]?.meta.kind===filter);
    const preferred=tier===1&&!learn&&!candidates ? (first??-1) : -1;
    const buttons=rows.map((r,i)=>({r,i})).filter(({r,i})=>candidates?candidates.includes(i):r.meta.kind===filter).sort((a,b)=>Number(b.i===preferred)-Number(a.i===preferred)).map(({r,i})=>{
      const seen=state.asked.includes(i);
      return button(`${learn?'':art.prop(r.meta.icon)}<span>${esc(pick(r.meta.ask))}${!learn?`<small>${source(r.label)}</small>`:''}</span>${seen?icon('check'):icon('plus')}`,'ask','query'+(seen?' seen':'')+(i===preferred?' suggested':''),`data-row="${i}" aria-pressed="${seen}"`);
    }).join('');
    const responses=state.asked.map(i=>{
      const r=rows[i],translated=!lang()&&entry.sayTh?.[r.label];
      return `<div class="response"><b>${esc(pick(r.meta.ask))}</b>${translated?`<p>${esc(translated)}</p>`:''}<p>${source(r.value)}</p></div>`;
    }).join('');
    page(`<div class="interview">
      <section class="patient-pane"><div class="profile-pic">${speaker()}<div><h1>${esc(title)}</h1><p>${say('ask.count',{n:state.asked.length,m:rows.length})}</p></div></div>
        <div class="transcript" tabindex="0" aria-label="${say(learn?'learn.chart':'chart.title')}">
          <div class="speech">${source(opening)}</div>${responses}${reply?`<div class="alert">${esc(reply)}</div>`:''}
        </div>${learn?'':button(icon('chart')+say('ask.all'),'show-all','text-btn')}
      </section>
      <section class="interact"><h2>${say(learn?'learn.ask':'ask.title')}</h2>
        ${learn?'':`<form class="searchbar" data-ask-form><input autocomplete="off" maxlength="130" aria-label="${say('ask.type')}" name="q" placeholder="${say('ask.example')}">${button(icon('ask')+say('ask.send'),'ask-send','btn light').replace('type="button"','type="submit"')}</form>
          <small id="ask-needed" class="ask-needed" hidden>${say('ask.need')}</small>
          ${candidates?`<div class="row between"><p role="status">${say('ask.choose',{n:candidates.length})}</p>${button(say('ask.reset'),'all-questions','text-btn')}</div>`:
            `<div class="seg">${groups.map(g=>button(icon(g)+say(labels[g]),'group','segment',`data-group="${g}" aria-pressed="${filter===g}"`)).join('')}</div>
            <p class="quiet">${say(!unseen.length?'ask.complete':preferred>=0?'ask.hint':'ask.optional')}</p>`}`}
        <div class="queries">${buttons}</div>
        ${footer(button(say('ask.go'),'to-decide','btn primary',learn&&unseen.length?'disabled aria-describedby="need-ask"':''),learn&&unseen.length?`<small id="need-ask">${say(state.asked.length?'learn.more':'learn.need')}</small>`:'')}
      </section></div>${chart(data,rows,state.index,learn)}`,target,focus);
    const messages=$('.transcript',root);messages.scrollTop=messages.scrollHeight;
    const input=$('[data-ask-form] input',root);
    if(input)input.oninput=()=>{
      if(!input.value.trim())return;
      $('#ask-needed',root).hidden=true;
      input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby');
    };
    if(!focus&&!typed){
      const targetBtn=$(learn?MCSTutorial.steps[target].target:'[data-act="ask"][data-row="'+state.asked.at(-1)+'"]',root);
      if(targetBtn)targetBtn.focus({preventScroll:true});
    }
  }
  function replyTo(value,more='',typed=false){
    const matched=[...new Set(Array.isArray(value)?value:[value])].filter(i=>Number.isInteger(i)&&rows[i]);
    reply=more;
    if(matched.length){
      state.asked=state.asked.filter(n=>!matched.includes(n)).concat(matched);
      filter=rows[matched.at(-1)].meta.kind;
      A.announce(matched.map(i=>t('sr.reply',{label:pick(rows[i].meta.name),value:rows[i].value})).concat(reply).join(' '));
    }else{
      reply=more||t('ask.none');A.announce(reply);
    }
    ask(false,typed);
    if(!learn){
      const transcript=$('.transcript',root);
      const mobile=matchMedia('(max-width:720px)').matches;
      if(matched.length>1){
        transcript.classList.add('multi-answer');
        const first=Array.from(transcript.querySelectorAll('.response')).at(-matched.length);
        if(first){
          const start=transcript.scrollTop+first.getBoundingClientRect().top-transcript.getBoundingClientRect().top;
          const height=Math.ceil(transcript.scrollHeight-start);
          if(mobile&&height<transcript.clientHeight&&height>=140)transcript.style.maxHeight=height+'px';
          transcript.scrollTop=start;
        }
        const output=$('.profile-pic p',root);
        if(output)output.textContent+=' / '+tt('พบ '+matched.length+' เรื่อง',matched.length+' matches');
      }
      if(typed){
        // On small screens returning focus to the input would reopen the keyboard over the answers.
        (mobile?transcript:$('[name=q]',root))?.focus({preventScroll:true});
      }
      if(transcript.getBoundingClientRect().top<0)transcript.scrollIntoView({block:'start'});
    }
  }
  function decide(){
    const i=state.index,q=list[i],key=state.picks[i],locked=busy||failed||!!state.locked[i];
    const action=per?'decide.ok':i===total-1?'decide.send':'decide.advance';
    const hint=learn?'':`<div class="clue">${button(icon('hint')+say('decide.hint'),'hint','text-btn','aria-expanded="false" aria-controls="clue"')}<div id="clue" class="guide-help" hidden></div></div>`;
    page(`<article class="question sheet">
      <header class="row between"><div class="meter">${number(i+1,total)}</div>${chartButton()}</header>
      ${!learn&&!per&&i===0?`<p class="caption">${icon('info')}${say(topic.source==='remote'?'play.online':'play.end')}</p>`:''}
      ${question(q)}
      ${learn?`<p class="quiet">${say('learn.hint')}</p>`:''}
      ${options(q,key)}
      ${hint}
      ${failed?`<div class="alert" role="alert">${say(navigator.onLine?'decide.fail':'decide.offline')}</div>`:''}
      ${footer(button(say(failed?'decide.again':busy?'decide.sending':action),failed?'send-again':'confirm','btn primary',`data-submit ${!key||busy?'disabled':''} ${key?'':'aria-describedby="need"'}`),`<small id="need" data-need ${key?'hidden':''}>${say('decide.need')}</small>${canAsk&&!locked&&!learn?button(icon('ask')+say('ask.more'),'ask-more','text-btn'):''}`)}
    </article>${chart(data,rows,i,learn)}`,4);
    $('.options',root).disabled=locked;
    if(!locked)onChoice(root,val=>{state.picks[i]=val;$('[data-submit]',root).removeAttribute('aria-describedby');save();});
    // Basic opens the reference, Intermediate shows its cover and Advanced waits for a request.
    if(!learn&&!locked&&tier<=2)toggleHint(true);
  }
  async function toggleHint(preview=false){
    const holder=$('#clue',root),trigger=$('[data-act=hint]',root);
    holder.hidden=!holder.hidden;
    trigger.setAttribute('aria-expanded',String(!holder.hidden));
    trigger.innerHTML=icon('hint')+say(holder.hidden?'decide.hint':'decide.hide');
    if(!holder.hidden&&!holder.firstChild){
      if(!window.MCSGuides){holder.textContent=t('decide.hint.empty');return;}
      await MCSGuides.hint(holder,id,list[state.index].id,{expanded:preview&&tier===1});
      if(!holder.isConnected)return;
    }
    // The reference pack has its own accessible control. Only one disclosure is needed.
    const flip=$('.guide-flip',holder);
    if(!holder.hidden&&flip){
      const returnFocus=document.activeElement===trigger;
      trigger.hidden=true;
      delete trigger.dataset.act;
      flip.dataset.act='hint';
      if(!preview && flip.getAttribute('aria-expanded')==='false')flip.click();
      if(returnFocus)flip.focus({preventScroll:true});
    }
  }
  function result(){
    const i=state.index,q=list[i];
    const key=learn?(lang()?MCSTutorial.keyEn:MCSTutorial.key).questions[0]:session.reveal(i,state.picks[i]);
    const merged={...q,...key,options:q.options.map(o=>({...o,...key.options.find(a=>a.key===o.key)}))};
    const ok=merged.options.some(o=>o.key===state.picks[i]&&o.correct);
    page(`<article class="sheet question result"><div class="row between"><div class="meter">${number(i+1,total)}</div>${chartButton()}</div>
      <h1 class="sr">${say(ok?'result.right':'result.wrong')}</h1>
      ${answer(merged,state.picks[i],i)}
      ${footer(button(say(i+1===total?'result.summary':'decide.next'),'continue','btn primary'))}</article>${chart(data,rows,i,learn)}`,5);
    references(root,[...list.slice(0,i),merged]);
    A.announce(t('sr.result',{n:i+1,result:t(ok?'result.right':'result.wrong'),answer:merged.options.find(o=>o.correct)?.text||''}));
  }
  async function finish(){
    if(done||busy)return;
    if(learn){
      state.step='summary';
      page(`<article class="notice"><div class="notice-art">${art.scout('read')}</div><h1>${say('learn.done')}</h1><p>${tt('ใช้วิธีเดียวกันกับเคสผู้ป่วยได้เลย','You’re ready to try a patient case.')}</p><div class="notice-actions">${button(say(learnedBefore?'learn.return':'learn.next'),'finish')}${button(say('learn.replay'),'replay','btn light')}</div></article>`,6);
      return;
    }
    const retrying=failed && session.recover && topic.source==='remote';
    busy=true; failed=false;
    if(topic.source==='remote')state.pendingAt??=Date.now();
    // The final choice must be immutable while the server is processing the attempt.
    const picks=state.picks.slice(0,total);
    const field=$('.options',root);if(field)field.disabled=true;
    save();
    $$('button',root).forEach(b=>b.disabled=true);
    const submit=$('[data-act=continue],[data-submit]',root);if(submit)submit.textContent=t('decide.sending');
    try{
      if(topic.source==='remote'&&!navigator.onLine)throw Error('offline');
      // A direct case link can open before the first history read. The write may
      // have succeeded even though the confirmation or review failed to arrive.
      if(retrying){
        const history=await A.history(true);
        if(!live()||store.subject()!==subject)return;
        const prior=history.items?.find(item=>item.topic.id===id);
        const outcome=prior&&session.recover(prior,picks,state.pendingAt);
        if(outcome){complete(outcome,picks,true);return;}
      }
      const outcome=await session.finish(picks.slice(),state.pendingAt);
      complete(outcome,picks);
    }catch(error){
      if(!live())return;
      if(done){root.innerHTML=notice({title:t('sum.fail'),actions:link(say('sum.first'),'progress','btn primary')});return;}
      failed=true;busy=false;state.step='decide';decide();
    }
  }
  function complete(outcome,picks,restored=false){
    if(done||store.subject()!==subject)return;
    done=true;busy=false;failed=false;
    const draft=store.draft.get();
    if(draft?.id===id&&draft.locked.every(Boolean)&&draft.picks.every((v,i)=>v===picks[i]))store.draft.clear();
    const earned=outcome.key.questions.map((q,i)=>q.options.some(o=>o.correct&&o.key===picks[i]));
    const at=restored?state.pendingAt:Date.now();
    const kept=store.results.add({id,earned,picks,at,first:outcome.first});
    store.day.addSet(id,at);
    if(!restored)A.forget();
    if(!live())return;
    state.step='summary';
    summary({...outcome,persisted:outcome.persisted!==false&&kept},earned);
  }
  function summary({key,first,levelChange:delta,persisted},earned){
    const n=earned.filter(Boolean).length, m=earned.length;
    const msg=persisted===false?say('save.fail'):delta?.changed?say(delta.to>delta.from?'sum.up':'sum.down',{level:levelName(delta.to)}):delta?.pending?say('sum.almost'):first?say('sum.saved'):say('sum.repeat');
    const cards=key.flashcards?.length?link(icon('card')+say('sum.cards'),'training/flashcards','text-btn','data-cards="'+esc(id)+'"'):'';
    page(`<article class="sheet question summary">
      <div class="receipt"><div><h1>${say('sum.title')}</h1><p>${esc(title)}</p></div><div class="stamp" data-score="${n}" data-total="${m}" aria-label="${say('sum.score',{n,m})}">${n}/${m}</div></div>
      <p class="summary-note">${icon(delta?.changed?'skill':'check')}${msg}</p>
      <div id="suggestion">${link(say('home.take'),'home','btn primary','data-act="next-patient"')}</div>
      <div class="row">${button(icon('refresh')+say('sum.replay'),'replay','text-btn')}${n<m?link(icon('book')+say('sum.missed'),'review','text-btn'):''}${cards}</div>
      ${survey()}${goalPanel(key.learningObjectives)}${answers(key,state.picks,earned)}
    </article>`,6);
    ensureSurvey(root);
    references(root,key.questions);
    A.announce(t('sr.summary',{n,m,title}));
    Promise.all([A.topics(),A.history()]).then(([catalog,h])=>{
      if(!live()||!done)return;
      const items=h.items.some(x=>x.topic.id===id)?h.items:[{topic,clinical:key,earned,at:{toMillis:Date.now}},...h.items];
      const next=A.chosen(catalog,A.planning({...h,items}),A.myLevel(),id);
      const target=catalog.find(x=>x.id===next?.id);
      if(target) $('#suggestion',root).innerHTML=`<div><strong>${esc(heading(target))}</strong><p data-reason="${esc(next.reason.code)}">${esc(A.reasonText(next.reason))}</p></div>${link(say(target.caseType==='integrated'?'home.take':'lib.open'),'training/'+target.id,'btn primary',`data-next-case="${target.id}" data-act="next-patient"`)}`;
    }).catch(()=>{});
  }
  function render(){
    ({meet,ask,decide,result}[state.step]||meet)();
  }
  function advance(){
    if(state.index+1>=total){finish();return;}
    state.index++;state.step='decide';render();
  }
  async function click(e){
    const target=e.target.closest('[data-act]');if(!target||busy||!live())return;
    switch(target.dataset.act){
      case 'skip-tutorial':case 'finish':learnEnd();break;
      case 'exit':
        if(await A.confirm({title:t('exit.title'),text:t(saved?'exit.body':'exit.unsaved'),yes:t('exit.yes'),no:t('exit.no')})&&live())go(back);break;
      case 'begin':state.step=canAsk?'ask':'decide';render();break;
      case 'ask':replyTo(+target.dataset.row);break;
      case 'all-questions':reply='';ask(false,true);$('.queries button',root)?.focus();break;
      case 'group':filter=target.dataset.group;ask(false);$('[data-group="'+filter+'"]',root).focus({preventScroll:true});break;
      case 'ask-more':state.step='ask';render();break;
      case 'to-decide':state.step='decide';render();break;
      case 'hint':if(!target.classList.contains('guide-flip'))toggleHint();break;
      case 'confirm':
        if(!state.picks[state.index]||state.locked[state.index])return;
        state.locked[state.index]=true;
        $('.options',root).disabled=true;
        if(per){state.step='result';render();}else advance();break;
      case 'continue':advance();break;
      case 'send-again':finish();break;
      case 'replay':A.show(true);break;
    }
  }
  function submit(e){
    if(!e.target.matches('[data-ask-form]'))return;
    e.preventDefault();
    const input=e.target.elements.q;
    if(!input.value.trim()){
      $('#ask-needed',root).hidden=false;
      input.setAttribute('aria-invalid','true');input.setAttribute('aria-describedby','ask-needed');
      input.focus();A.announce(t('ask.need'));return;
    }
    // Typed text stays in this form. Persist only indices of disclosed rows, like a button tap.
    if(typeof MCSCaseMap.find==='function'){
      const hit=MCSCaseMap.find(id,data.patientProfile,input.value);
      if(hit.rows.length>3){
        reply='';
        ask(false,true,hit.rows);
        $('.queries button',root)?.focus();
        return;
      }
      const extra=[hit.opening?opening:'',hit.chart?tt('เรื่องนี้อยู่ในประวัติ กดดูข้อมูลทั้งหมดเพื่ออ่านต่อ','This is in the history. Open the full chart to read it.'):'',hit.partial?t('ask.partial'):''].filter(Boolean).join(' ');
      replyTo(hit.rows,extra,true);
    }else{
      const options=match(rows,input.value);
      if(options.length>1){
        reply=t('ask.unclear')+' '+options.map(i=>pick(rows[i].meta.name)).join(', ');
        A.announce(reply);ask(false);
        $('[name=q]',root)?.focus({preventScroll:true});
      }else replyTo(options[0],'',true);
    }
  }
  root.addEventListener('click',click);
  root.addEventListener('submit',submit);
  ctx.onLeave(()=>{root.removeEventListener('click',click);root.removeEventListener('submit',submit);});
  if(failed&&committed){
    const outcome=session.recover(committed,state.picks,state.pendingAt);
    if(outcome){complete(outcome,state.picks.slice(),true);return;}
  }
  render();
}
screens.play=ctx=>loadCase(ctx,false);
screens.learn=ctx=>loadCase(ctx,true);
})();
