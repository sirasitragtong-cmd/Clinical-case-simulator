(() => {
'use strict';
const A=window.MCSApp;
const {$,$$,screens,art,icon,say,t,tt,esc,store,heading,levelName,skillName,dose,button,link,wait,notice,go}=A;
A.clearLocal=async()=>{
  const counts=store.summary(),who=store.subject();
  const shared=!who&&!A.localOnly()?t('clear.shared'):'';
  if(!await A.confirm({title:t('clear.title'),text:[t('clear.count',counts),t('clear.body'),t(who?'clear.member':'clear.guest'),A.localOnly()?'':t('clear.online'),shared].filter(Boolean).join(' '),yes:t('clear.confirm'),no:t('clear.keep'),danger:true})||store.subject()!==who)return;
  const ok=store.clearDevice();A.forget();A.motion();A.announce(t(ok?'clear.done':'clear.fail'));
  if(!ok){const message=document.createElement('p');message.role='alert';message.className='alert';message.textContent=t('clear.fail');A.main.prepend(message);message.scrollIntoView();return;}
  A.cleared=[t('clear.done'),shared].filter(Boolean).join(' ');
  if(A.route.screen==='home')A.show(true);else go('home');
};
function historyList(h){
  const latest=store.results.latest();
  const log=items=>`<ul class="log">${items.map(item=>{
    const last=latest[item.topic.id],total=item.earned.length,n=item.earned.filter(Boolean).length;
    return `<li><a href="#progress/${esc(item.topic.id)}"><span>${esc(heading(item.topic))}<small>${A.date(item.at.toMillis())} / ${say('sum.first')} ${n}/${total}${last?.first===false&&Array.isArray(last.earned)?` / ${say('me.history.latest')} ${last.earned.filter(Boolean).length}/${total}`:''}</small></span>${icon('chevron')}</a></li>`;
  }).join('')}</ul>`;
  const count=h.items.length-3;
  const rest=count>0?`<details class="past-roll"><summary>${tt('ประวัติอีก '+count+' เคส',count+' more '+(count===1?'case':'cases'))}</summary>${log(h.items.slice(3))}</details>`:'';
  return `<section class="sheet case-log"><h2>${say('me.history')}</h2>${h.items.length?log(h.items.slice(0,3))+rest:
    `<p>${say('me.history.empty')}</p>${link(say('nav.cases'),'library','text-btn')}`}</section>`;
}
function achievements(h){
  const earned=h.awards||[];
  return `<section class="sheet"><h2>${say('me.badges')}</h2><div class="trophies">${['first','streak7','row10'].map((id,i)=>{
    const locked=!earned.includes(['ชุดแรก','ฝึกต่อเนื่อง 7 วัน','ถูกติดกัน 10 ข้อ'][i]);
    return `<div>${art.badge(id,{locked})}<span>${say('badge.'+id)}</span>${locked?`<small>${icon('lock')}${say('badge.locked')}</small>`:''}</div>`;
  }).join('')}</div></section>`;
}
function nextAction(list,h,level) {
  const draft=store.draft.get();
  const open=list.find(c=>c.id===draft?.id);
  const plan=A.planning(h);
  const first=!open&&!level&&!plan.items.length;
  const next=first||open?null:A.chosen(list,plan,level);
  const target=open||list.find(c=>c.id===next?.id);
  const review=A.reviewQueue(h.items);
  const due=review.filter(q=>q.dueNow).length;
  const progress=target&&open?t('home.resume.note',{n:draft.locked.filter(Boolean).length,m:target.questionCount}):'';
  const info=first?tt('ลองเล่นทีละขั้นกับ Medi Scout รอบนี้ไม่คิดคะแนน','Try a guided case with Medi Scout. No score is recorded.'):
    open?progress:target?A.reasonText(next.reason):t('home.empty');
  const title=first?tt('ฝึกเคสแรกกับ Medi Scout','Learn with Medi Scout'):target?heading(target):t('nav.cases');
  const action=first?tt('ลองเล่น 1 นาที','Take a 1-minute tour'):open?say('home.resume'):target?say('lib.open'):say('nav.cases');
  const route=first?'learn':target?'training/'+target.id:'library';
  const badge=first?t('learn.title'):open?t('draft.title'):tt('แนะนำให้ฝึกต่อ','Recommended next');
  const study=due?link(icon('refresh')+say('missed.due',{n:due})+icon('chevron'),'review','study-shortcut is-due'):
    review.length?link(icon('clock')+tt('ทวนครั้งถัดไป ','Next review ')+esc(A.date(review[0].due))+icon('chevron'),'review','study-shortcut'):
    h.items.length?link(icon('card')+say('cards.title')+icon('chevron'),'training/flashcards','study-shortcut'):
    link(icon('book')+say('nav.cases')+icon('chevron'),'library','study-shortcut');
  return `<section class="sheet practice-card">
    <div class="practice-copy">
      <div><p class="kicker">${esc(badge)}</p><h2>${esc(title)}</h2></div>
      <div class="next-portrait">${target?A.face(target.id):art.scout('read')}</div>
    </div><p class="next-note">${esc(info)}</p>
    ${link(icon('play')+action,route,'btn primary','data-profile-play')}${study}
  </section>`;
}
function levelPanel(level,h,list){
  const state=MCSLevels.get(), recent=Array.isArray(state?.recent)?state.recent:[];
  const pending=level&&level<3&&recent.filter(x=>x.tier>=level).at(-1)?.pct>=.8;
  const amount=new Set(h.items.map(x=>x.topic.id)).size;
  const total=list.length;
  const note=!level?tt('เลือกเองหรือทำแบบวัดระดับ 12 ข้อ','Choose a level or take the 12-question placement test.'):
    level===3?say('level.top'):pending?say('sum.almost'):say('level.'+['basic','mid','high'][level-1]+'.help');
  return `<section class="sheet profile-level">
    <div class="row between"><div><p>${say('level.title')}</p><h2>${level?dose(level)+' '+esc(levelName(level)):say('level.none')}</h2></div>${art.scout('wave')}</div>
    <p class="level-caption">${note}</p>
    ${total?`<div class="course-total"><div class="row between"><b>${tt('เคสที่เล่นจบ','Cases completed')}</b><span>${amount} / ${total}</span></div>
      <progress aria-label="${say('lib.done',{n:amount,m:total})}" value="${amount}" max="${total}"></progress></div>`:''}
    <details class="how-level"><summary>${tt('ระบบปรับระดับอย่างไร','How levels change')}</summary>
      <p>${say('level.first')}</p><p>${say('level.hint')}</p><p>${say('level.lower')}</p></details>
    <div class="row level-tools">${button(say(level?'me.change':'level.pick'),'level-pick','btn light','aria-controls="level-choices" aria-expanded="false"')}${link(say(level?'me.measure':'start.test'),'placement','text-btn','data-act="start-placement"')}</div>
    <div class="choices" id="level-choices" hidden>${[1,2,3].map(n=>button(`${dose(n)}<span><b>${esc(levelName(n))}</b><small>${say('level.'+['basic','mid','high'][n-1]+'.help')}</small></span>`,'set-level','pick-line',`data-level="${n}"`)).join('')}</div>
  </section>`;
}
function skills(h,list,level){
  const plan=A.planning(h),p=MCSCoach.profile(plan.items), draftId=store.draft.get()?.id;
  const rows=p.skills.filter(s=>s.total>0).sort((a,b)=>Number(b.id===p.weakest)-Number(a.id===p.weakest));
  const unit=s=>{
    const focus=MCSCoach.forSkill({skill:s.id,...plan,catalog:list,level:level||1,draftId});
    const topic=focus&&list.find(x=>x.id===focus.id);
    const score=say('me.skill',{n:s.right,m:s.total})+(s.pct!==null?` (${s.pct}%)`:'');
    const skill=esc(skillName(s.id));
    const text=`<span class="skill-row"><strong>${skill}</strong><span>${score}</span></span>`;
    const meter=s.pct===null?'':`<progress aria-label="${say('sr.score',{skill:skillName(s.id),n:s.right,m:s.total})}" value="${s.right}" max="${s.total}"></progress>`;
    if(!topic)return `<div class="skill">${text}${meter}</div>`;
    const active=s.id===p.weakest;
    const label=focus.resume?say('home.resume'):focus.replay?say('sum.replay'):tt('ฝึกทักษะนี้','Practise this skill');
    const count=tt(`มี ${focus.count} ข้อในทักษะนี้`,`${focus.count} ${focus.count===1?'question':'questions'} for this skill`);
    return `<details class="skill" name="skill-practice" data-skill="${s.id}" ${active?'open':''}>
      <summary>${text}${meter}</summary>
      <div class="skill-pick">${active?`<span>${icon('hint')}${tt('แนะนำให้ฝึกเพิ่ม','Suggested focus')}</span>`:''}
        <b>${esc(heading(topic))}</b><small>${esc(levelName(A.tier(topic)))} / ${count}</small>
        ${link(label+icon('chevron'),'training/'+topic.id,'text-btn',`data-practise="${s.id}" aria-label="${label} (${skill})"`)}
      </div></details>`;
  };
  return `<section class="sheet skill-sheet"><h2>${say('me.skills')}</h2>${rows.length?
    `<p class="quiet">${tt('แตะชื่อทักษะเพื่อดูเคสที่ฝึกได้','Select a skill to find a case to practise.')}</p>`+rows.map(unit).join('')+
    (rows.some(s=>s.pct===null)?`<p class="quiet">${say('me.few')}</p>`:''):`<p>${say('me.skills.empty')}</p>`}</section>`;
}
function settings(){
  const off=store.prefs.get('motion','on')==='off';
  const guestNote=store.draft.get()||store.summary().sets?t('guest.shared'):tt('เคสในเครื่องจะบันทึกผลไว้ในเบราว์เซอร์นี้ ใครที่ใช้เครื่องเดียวกันอาจเห็นได้','Practice results for local cases stay in this browser. Other people using it may see them.');
  return `<section class="sheet settings"><h2>${icon('gear')}${say('me.settings')}</h2>
    <div class="row between"><b>${say('settings.motion')}</b><div class="seg">${button(say('settings.system'),'motion-on','segment',`aria-pressed="${!off}"`)}${button(say('settings.off'),'motion-off','segment',`aria-pressed="${off}"`)}</div></div>
    ${matchMedia('(prefers-reduced-motion: reduce)').matches?`<p class="quiet">${say('settings.reduced')}</p>`:''}
    ${link(icon('play')+say('me.learn'),'learn','text-btn','data-act="start-tutorial"')}
    ${A.localOnly()?'':`${link(icon('user')+say(A.identity.signedIn?'account.me':'account.in'),A.identity.signedIn?'online-account':'online-login','text-btn')}${link(icon('trophy')+say('me.arena'),'competition','text-btn')}<mcs-survey menu></mcs-survey>`}
    <p class="quiet">${A.localOnly()?tt('บันทึกผลทดลองในเบราว์เซอร์นี้เท่านั้น','Preview results are stored in this browser only.'):esc(A.identity.signedIn?t('clear.online'):guestNote)}</p>
    ${!A.localOnly()&&A.identity.signedIn?`<p class="quiet">${esc(A.pick(store.notes.member))}</p>`:''}
    ${button(icon('trash')+say('me.clear'),'clear','text-btn danger-text')}</section>`;
}
screens.me=async ctx=>{
  const {root,live}=ctx;
  root.innerHTML=wait(t('me.history.loading'));
  const [list,h]=await Promise.all([A.topics(),A.history()]);
  if(!live())return;
  const level=A.myLevel();

  root.innerHTML=`<section class="profile">
    <div class="row between profile-head"><h1>${tt('การฝึกของฉัน','My practice')}</h1>
      <div class="row practice-stats"><b>${icon('star')} ${h.xp||0} XP</b><b>${icon('flame')} ${h.streak||0} ${tt('วัน',h.streak===1?'day':'days')}</b></div>
    </div>${A.offline(list,h.remoteFailed)}
    <div class="coach-board">${nextAction(list,h,level)}${levelPanel(level,h,list)}</div>
    <div class="me-grid"><div class="stack">${skills(h,list,level)}${achievements(h)}</div>
      <div class="stack">${historyList(h)}${settings()}</div></div></section>`;

  $('.profile',root).onclick=e=>{
    const b=e.target.closest('[data-act]');if(!b)return;
    switch(b.dataset.act){
      case 'level-pick':{
        const holder=$('.choices',root);holder.hidden=!holder.hidden;b.setAttribute('aria-expanded',String(!holder.hidden));if(!holder.hidden)$('button',holder).focus();break;
      }
      case 'set-level':MCSLevels.set(+b.dataset.level,'manual');A.announce(t('level.saved',{level:levelName(+b.dataset.level)}));A.show(true);break;
      case 'clear':A.clearLocal();break;
      case 'motion-on':case 'motion-off':{
        A.motion(b.dataset.act==='motion-off'?'off':'on');
        $$('.settings .segment',root).forEach(x=>x.setAttribute('aria-pressed',String(b===x)));A.announce(t('settings.saved'));break;
      }
    }
  };
};
screens.past=async ctx=>{
  const {root,live}=ctx;
  root.innerHTML=wait();
  const h=await A.history();
  if(!live())return;
  const item=h.items.find(i=>i.topic.id===ctx.route.id);
  if(!item){root.innerHTML=notice({title:t('me.history.empty'),actions:link(say('nav.me'),'progress')});return;}
  const picks=store.results.get(item.topic.id)?.answers||[];
  root.innerHTML=`<section class="sheet question">${link(icon('back')+say('nav.me'),'progress','text-btn')}<h1>${esc(heading(item.topic))}</h1><div class="row"><h2>${say('sum.first')}</h2><span>${say('sum.score',{n:item.earned.filter(Boolean).length,m:item.earned.length})}</span></div>
    ${link(say('sum.replay'),'training/'+item.topic.id,'btn light')}${A.answers(item.clinical,picks,item.earned)}</section>`;
  A.references(root,item.clinical.questions);
};
})();
