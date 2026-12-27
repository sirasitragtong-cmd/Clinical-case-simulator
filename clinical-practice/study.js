(() => {
'use strict';
const A=window.MCSApp;
const {$,screens,art,icon,say,t,tt,pick,esc,source,store,heading,button,link,wait,notice,go,focusPage}=A;
const back=()=>link(icon('back')+say('guides.back'),'guidelines','text-btn');
function studyLink(key,sub,route,pic){
  return `<a class="pick-line" href="#${route}">${icon(pic)}<span><b>${say(key)}</b><small>${sub}</small></span>${icon('chevron')}</a>`;
}
screens.guides=async ctx=>{
  const {root,live,route}=ctx;
  root.innerHTML=`<section class="study"><div class="study-actions">${studyLink('missed.title',say('review.intro'),'review','refresh')}${studyLink('cards.title',tt('พลิกบัตรทวนจากเคสที่จบแล้ว','Recall what you learned in completed cases.'),'training/flashcards','card')}</div>
    <div id="reference-library">${wait(t('guides.loading'))}</div></section>`;
  const host=$('#reference-library',root);
  try{
    const book=await MCSGuides.directory({topicId:route.topic,sourceId:route.source,mascot:art.scout('read',{cls:'scout'}),glyphFor:window.glyph});
    if(!live())return;
    host.replaceChildren(book);
    const reflow=()=>{book.toggleAttribute('data-compact',book.clientWidth<680);};
    reflow();const observer=new ResizeObserver(reflow);observer.observe(book);ctx.onLeave(()=>observer.disconnect());
    if(route.topic)requestAnimationFrame(()=>{if(live())book.querySelector('details[open], [aria-expanded=true]')?.scrollIntoView({block:'center'});});
  }catch{if(live())host.innerHTML=notice({title:t('guides.fail'),actions:button(say('retry'),'reload-screen')});}
};
// Only invite on the transition to five different cards in one practice day.
function registerStudy(id){
  const today=store.day.get();
  const d=store.day.addCard(id);
  return today.cards.length===4 && !today.cards.includes(id) && d.cards.length===5 ? A.survey() : '';
}
screens.flashcards=async ctx=>{
  const {root,live}=ctx;
  root.innerHTML=wait(t('cards.loading'));
  const h=await A.history();
  if(!live())return;
  const filter=A.cardCase;A.cardCase=null;
  const collect=only=>h.items.filter(x=>!only||x.topic.id===only).flatMap(x=>(x.clinical.flashcards||[]).map((f,i)=>({...f,id:x.topic.id+'#'+i,topic:x.topic}))).filter(f=>f.q&&f.a);
  let pile=collect(filter);
  if(!pile.length)pile=collect(null);
  if(!pile.length){
    root.innerHTML=notice({pose:'read',title:t('cards.title'),text:t('cards.empty'),actions:link(say('nav.cases'),'library','btn primary')+back()});return;
  }
  const sourcePile=pile.slice();
  let index=0, flipped=false, again=[];
  function draw(){
    if(index>=pile.length){
      root.innerHTML=`<div class="flash">${notice({pose:'celebrate',title:t('cards.done'),text:again.length?tt(`อยากฝึกเพิ่มอีก ${again.length} ใบ`,`${again.length} cards to practice again`):'',actions:button(again.length?say('cards.no'):say('cards.again'),'again')+back()})}</div>`;
      return;
    }
    const f=pile[index];
    root.innerHTML=`<div class="flash narrow">${back()}<article class="sheet stack">
      <div class="row between"><h1>${say('cards.title')}</h1><span>${say('cards.count',{n:index+1,m:pile.length})}</span></div>
      <p>${say('cards.intro')}</p><button type="button" data-act="flip" class="flashcard" aria-pressed="${flipped}">
        <span class="row between">${esc(heading(f.topic))}${icon('card')}</span>
        ${flipped?`<small>${source(f.q)}</small>`:''}<strong>${source(flipped?f.a:f.q)}</strong>
        <span>${icon('refresh')}${say(flipped?'cards.hide':'cards.flip')}</span></button>
        ${flipped?`<div class="row between">${button(say('cards.no'),'card-no','btn light')}${button(say('cards.ok'),'card-ok')}</div>`:`<p class="quiet">${say('cards.need')}</p>`}
      </article></div>`;
  }
  function handle(e){
    const act=e.target.closest('button')?.dataset.act;
    if(act==='flip'){flipped=!flipped;draw();$('[data-act=flip]',root).focus({preventScroll:true});}
    if(act==='again'){index=0;pile=again.length?[...again]:[...sourcePile];again=[];draw();focusPage();}
    if((act==='card-ok'||act==='card-no')&&flipped){
      const f=pile[index];if(act==='card-no')again.push(f);
      const invitation=registerStudy(f.id);
      flipped=false;index++;draw();
      if(invitation)root.querySelector('.flash').insertAdjacentHTML('beforeend',invitation);
      focusPage();
    }
  }
  root.addEventListener('click',handle);ctx.onLeave(()=>root.removeEventListener('click',handle));draw();
};
screens.review=async ctx=>{
  const {root,live}=ctx;
  root.innerHTML=wait(t('review.loading'));
  const {items}=await A.history();
  if(!live())return;
  let current=null,selected=null;
  function overview(){
    const all=A.reviewQueue(items);
    const due=all.filter(x=>x.dueNow),later=all.filter(x=>!x.dueNow);
    const rows=list=>list.map(x=>{
      const c=items.find(i=>i.topic.id===x.caseId);
      const title=t('sr.review',{title:heading(c.topic),n:x.index+1});
      return `<li><span>${esc(title)}<small>${x.dueNow?say('review.due'):say('review.date',{date:A.date(x.due)})}</small></span>${x.dueNow?button(say('review.again'),'review-again','btn light',`data-key="${esc(x.key)}"`):icon('clock')}</li>`;
    }).join('');
    root.innerHTML=`<div class="narrow">${back()}<section class="sheet stack"><h1>${say('missed.title')}</h1><p>${say('review.intro')}</p>
      ${all.length?`<p class="why">${icon('clock')}${tt('เมื่อตอบถูก ระบบจะนัดทวนอีกครั้งใน 1 วัน จากนั้นเว้น 3 วันและ 7 วัน ถ้าพลาดจะเริ่มรอบใหม่','After you correct a mistake, review it in 1 day, then after 3 and 7 days. A miss restarts the cycle.')}</p>`:''}
      ${due.length?`<h2>${say('missed.due',{n:due.length})}</h2><ul class="log">${rows(due)}</ul>`:`<p>${say(!items.length?'review.new':items.some(x=>x.earned.includes(false))?'review.today':'review.empty')}</p>${link(say('home.go'),'home','btn primary')}`}
      ${later.length?`<h2>${say('review.later')}</h2><ul class="log">${rows(later)}</ul>`:''}</section></div>`;
  }
  function item(key){
    const m=A.reviewQueue(items).find(x=>x.key===key&&x.dueNow);
    if(!m){overview();return;}
    const c=items.find(x=>x.topic.id===m.caseId), q=c.clinical.questions[m.index];
    selected=null;current={m,c,q};
    root.innerHTML=`<div class="question">${button(icon('back')+say('missed.title'),'review-list','text-btn')}
      <article class="sheet stack"><div class="row between"><strong>${esc(heading(c.topic))}</strong>${A.chartButton()}</div>
        ${A.question(q)}${A.options(q)}${A.footer(button(say('review.check'),'review-check','btn primary','data-submit disabled'),`<small data-need>${say('decide.need')}</small>`)}
        ${A.chart(c.clinical,A.annotated(c.clinical),m.index)}</article></div>`;
    A.onChoice(root,k=>selected=k);A.chartHandlers(root);focusPage();
  }
  function grade(){
    if(!selected||!current)return;
    const {m,c,q}=current;
    const correct=!!q.options.find(o=>o.key===selected)?.correct;
    const ok=store.review.mark(m.key,correct);
    const all=A.reviewQueue(items), next=all.find(x=>x.dueNow&&x.key!==m.key);
    const scheduled=all.find(x=>x.key===m.key);
    const note=!ok?say('save.fail'):!correct?say('review.again'):scheduled?say('review.date',{date:A.date(scheduled.due)}):say('review.mastered');
    root.innerHTML=`<article class="sheet question stack">
      <h1>${esc(heading(c.topic))}</h1>${A.answer(q,selected,m.index)}<p class="why">${note}</p>
      ${A.footer(next?button(say('review.next'),'review-next','btn primary',`data-key="${esc(next.key)}"`):button(say('missed.title'),'review-list'))}</article>`;
    A.references(root,c.clinical.questions);focusPage();
    selected=null;
  }
  function handle(e){
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.act==='review-again'||b.dataset.act==='review-next')item(b.dataset.key);
    if(b.dataset.act==='review-list'){overview();focusPage();}
    if(b.dataset.act==='review-check')grade();
  }
  root.addEventListener('click',handle);ctx.onLeave(()=>root.removeEventListener('click',handle));overview();
};
})();
