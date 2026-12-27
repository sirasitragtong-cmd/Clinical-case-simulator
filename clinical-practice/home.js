(() => {
'use strict';
const A=window.MCSApp;
const {screens, $, art, icon, pick, say, esc, t, button, link, store, room, facts, heading, levelName, myLevel, today, date, go, daypart, wait}=A;
const tt=(th,en)=>pick([th,en]);
const open=(id,quick=false)=>{ A.quick=quick?id:null; go('training/'+id); };
const localOnly=()=>window.MCSPreview===true;
// Cached rows can guide practice even when the matching online chart is unavailable.
// Keep them separate from screens that need the full question or the official score.
const planning = h => {
  const saved=store.results.list(), recent=h.items[0];
  const last=saved.length && (!recent || saved[0].last.at>=recent.at.toMillis()) ? saved[0].id : recent?.topic.id;
  return {items:MCSCoach.merge(h.items,saved),last,online:navigator.onLine&&!h.remoteFailed&&!h.failed};
};
const chosen = (list, plan, level, last=plan.last) => {
  const available=list.filter(x=>plan.online || x.source==='local');
  return MCSCoach.next({catalog:available,items:plan.items,level:level||1,last,now:Date.now()});
};
const reviewQueue = items=>MCSCoach.missed(items,{review:store.review.all(),now:Date.now()});
const offline = (list,failed=false)=>localOnly() ? '' : !A.isOnline(list) || failed ?
  `<aside role="status" class="alert">${icon('info')}<span>${failed && A.isOnline(list)?say('me.history.partial'):say('home.offline',{n:list.length})}</span>${button(say('reconnect'),'reconnect','text-btn')}</aside>`:'';
Object.assign(A,{tt,open,planning,chosen,reviewQueue,localOnly,offline});
A.main.addEventListener('click',event=>{
  if(event.target.closest('[data-act=reconnect]')){A.forget();A.topics(true).then(()=>A.show(true),()=>A.show(true));}
});
function daily(items) {
  const now=Date.now(), d=store.day.get(now), due=reviewQueue(items).filter(x=>x.dueNow).length;
  const sets = new Set([...(d?.sets||[]),...items.filter(i=>today(i.at.toMillis())===today()).map(i=>i.topic.id)]);
  const count=sets.size;
  return `<div class="daily"><section class="rx-label">
    <div class="row between"><h2>${icon('rx')}${say('today.title')}</h2><span class="quiet">${date(now,{weekday:'short',day:'numeric',month:'short'})}</span></div>
    <div class="row between dosage"><div><strong>${say(count>=3?'today.done':'today.sig')}</strong><p>${count>3?tt(`วันนี้จบแล้ว ${count} เคส`,`${count} cases today`):say('today.count',{n:count,m:3})}</p></div>
    <div class="ticks" aria-hidden="true">${[1,2,3].map(n=>`<span class="${count>=n?'filled':''}">${count>=n?icon('check'):n}</span>`).join('')}</div></div>
  </section><a class="refresh-card" href="#${due?'review':items.length?'training/flashcards':'guidelines'}">
    ${art.scout(due?'think':'read')}<div><h2>${due?say('missed.due',{n:due}):items.length?say('cards.title'):tt('มุมทบทวน','Study corner')}</h2><p>${due?say('missed.go'):items.length?tt('ทบทวนจากเคสที่จบแล้ว','Revisit completed cases'):tt('เปิดอ่านแนวทางการรักษา','Browse treatment guidelines')}</p></div>${icon('chevron')}</a></div>`;
}
screens.home=async ctx=>{
  const root=ctx.root;
  root.innerHTML=wait();
  root.dataset.day=today();
  const [list,hist]=await Promise.all([A.topics(),A.history()]);
  if(!ctx.live())return;
  const d=store.draft.get(), items=hist.items, lvl=myLevel();
  const draft=list.find(t=>t.id===d?.id);
  const plan=planning(hist);
  const first=!draft && !lvl && !plan.items.length;
  const next=chosen(list,plan,lvl);
  const cleared=A.cleared;
  A.cleared=null;
  const queue=[next,...(next?.alternatives||[])].filter(Boolean);
  let pos=0;
  function draw(){
    const part=daypart(), suggestion=queue[pos];
    const topic=draft||list.find(x=>x.id===suggestion?.id);
    if(!topic) {root.innerHTML=A.notice({title:t('home.empty'),actions:link(say('home.pick'),'library')})+offline(list,hist.remoteFailed);return;}
    const line=draft?say('home.resume.note',{n:d.locked?.filter?.(Boolean)?.length??d.picks?.filter(Boolean).length??0,m:topic.questionCount}):esc(A.reasonText(suggestion.reason));
    const intro=first?`<h1>${tt('เข้าเวรร้านยา','Pharmacy shift')}</h1><p class="intro">${say('first.body')}</p>
      ${button(icon('play')+say('first.start'),'start-tutorial','btn primary big')}
      <div class="row sub"><span>${tt('สอนเล่น 1 นาที ไม่คิดคะแนน','1-minute walkthrough, unscored')}</span>${link(say('first.skip'),'start','text-btn','data-act="skip-tutorial"')}</div>`:
      `<p class="kicker">${draft?say('draft.title'):topic.caseType==='integrated'?say('home.next'):say('type.'+topic.caseType)}</p>
      <h1 class="case-name">${esc(heading(topic))}</h1>${facts(topic)}<p class="why" data-reason="${draft?'resume':esc(suggestion.reason.code)}">${icon('hint')}${line}</p>
      ${button(icon('play')+(draft?say('home.resume'):topic.caseType==='integrated'?say('home.take'):say('lib.open')),draft?'resume':'next-patient','btn primary big')}
      <div class="row sub">${!draft&&queue.length>1?button(icon('refresh')+say('home.swap'),'swap-patient','text-btn'):''}${link(say('home.pick'),'library','text-btn')}</div>`;
    const others=queue.filter(q=>q.id!==topic.id).map(q=>q.id);
    const shift=`<span class="shift">${icon({morning:'sun',afternoon:'noon',night:'moon'}[part])}${say('shift.'+part)}</span>`;
    root.innerHTML=`<div class="lobby">${cleared?`<aside role="status" class="alert" data-cleared>${esc(cleared)}</aside>`:''}<section class="counter" data-next-case="${esc(topic.id)}">
      <div class="shop">${room({id:topic.id,queue:others,place:first?'shop':undefined,mood:first?'happy':undefined,walking:pos>0})}${shift}</div>
      <div class="ticket">${intro}</div></section>${offline(list,hist.remoteFailed)}
      ${!localOnly()&&!A.identity.signedIn&&(!navigator.onLine||!A.isOnline(list))?`<p class="quiet">${say('guest.disconnected')}</p>`:''}
      ${daily(items)}
      <div class="row footlinks">${lvl?link(A.dose(lvl)+esc(levelName(lvl)),'progress','text-btn'):''}
        ${!first?link(icon('book')+say('learn.title'),'learn','text-btn'):''}
        ${!localOnly()?link(icon('trophy')+say('me.arena'),'competition','text-btn'):''}
        ${!first&&!A.identity.signedIn?button(say('guest.reset'),'reset-guest','text-btn'):''}</div></div>`;
    if(pos || document.activeElement===document.body&&!ctx.first)A.focusPage();
  }
  draw();
  function click(e) {
    const c=e.target.closest('[data-act]');if(!c)return;
    switch(c.dataset.act){
      case 'start-tutorial': go('learn');break;
      case 'resume': open(draft.id);break;
      case 'next-patient':open(queue[pos].id);break;
      case 'reset-guest':A.clearLocal();break;
      case 'swap-patient': pos=(pos+1)%queue.length;draw();$('[data-act=swap-patient]',root)?.focus({preventScroll:true});A.announce(t('sr.suggest',{title:$('h1',root).textContent}));break;
    }
  }
  root.addEventListener('click',click);ctx.onLeave(()=>root.removeEventListener('click',click));
};
screens.start=ctx=>{
  const choices=[['easy','start-easy','person'],['mid','start-mid','history'],['test','start-placement','score']];
  ctx.root.innerHTML=`<section class="choose narrow"><h1>${say('start.title')}</h1><p>${say('start.note')}</p><div class="choices">${choices.map(([name,act,pic])=>button(`${art.prop(pic)}<span><b>${say('start.'+name)}</b><small>${say('start.'+name+'.note')}</small></span>${icon('chevron')}`,act,'pick-line')).join('')}</div>${link(say('home.go'),'home','text-btn')}</section>`;
  $('.choices',ctx.root).onclick=async e=>{
    const btn=e.target.closest('button');if(!btn)return;
    if(btn.dataset.act==='start-placement'){go('placement');return;}
    const level=btn.dataset.act==='start-easy'?1:2;
    btn.disabled=true;
    try{
      const [list,h]=await Promise.all([A.topics(),A.history()]);
      if(!ctx.live())return;
      MCSLevels.set(level,'manual');
      const existing=store.draft.get();
      if(existing){go('home');return;}
      const local=list.filter(x=>x.source==='local');
      const plan=planning(h);
      const target=chosen(!plan.items.length&&local.some(x=>A.tier(x)===level)?local:list,plan,level);
      if(target) open(target.id,true);else go('library');
    }catch{if(ctx.live())ctx.root.innerHTML=A.notice({title:t('home.fail'),actions:button(say('retry'),'reload-screen')});}
  };
};
})();
