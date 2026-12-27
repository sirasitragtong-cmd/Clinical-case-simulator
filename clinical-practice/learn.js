(() => {
'use strict';
const A=window.MCSApp;
const {$,screens,t,say,esc,button,link,icon,wait,go,focusPage}=A;
screens.placement=async ctx=>{
  const {root,live}=ctx;
  root.innerHTML=wait(t('placement.loading'));
  const pack=await MCSLevels.placement();
  if(!live())return;
  const qs=pack.questions, total=qs.length, picks=[];
  let i=0;
  function ask(){
    const q=qs[i];
    root.innerHTML=`<section class="question sheet" data-question="${i+1}">
      <header class="row between"><div class="meter">${A.progressNumber(i+1,total)}</div>${button(icon('close')+say('placement.leave'),'exit','text-btn')}</header>
      ${A.question(q)}${A.options(q,null,true)}
      ${A.footer(button(say(i+1===total?'placement.finish':'decide.next'),'confirm','btn primary','data-submit disabled'),`<small data-need>${say('placement.need')}</small>`)}
    </section>`;
    A.onChoice(root,v=>picks[i]=v);focusPage();
  }
  function finish(){
    const result=MCSLevels.score(qs,picks);
    MCSLevels.set(result.level,'placement',result);
    root.innerHTML=`<article class="sheet question">
      <div class="receipt"><div><p>${say('placement.result')}</p><h1>${esc(A.levelName(result.level))}</h1></div>${A.art.scout('celebrate')}</div>
      ${[1,2,3].map((n,j)=>`<p>${say('placement.breakdown',{level:A.levelName(n),n:result[['b','i','a'][j]],m:qs.filter(q=>q.tier===n).length})}</p>`).join('')}
      <div class="row">${link(say('home.take'),'home','btn primary','data-act="next-patient"')}${link(say('placement.skip'),'progress','text-btn')}</div>
      ${A.survey()}${A.answers(pack,picks)}
    </article>`;
    A.references(root,qs);focusPage();
  }
  root.innerHTML=`<article class="notice"><div class="notice-art">${A.art.scout('think')}</div><h1>${say('placement.title')}</h1>
  <p>${say('start.test.note')}</p><p>${say('placement.body')}</p><p>${say('placement.note')}</p>
  <div class="notice-actions">${button(say('placement.start'),'placement-begin')}${link(say('placement.skip'),'start')}</div></article>`;
  async function handle(e){
    const act=e.target.closest('[data-act]')?.dataset.act;
    if(act==='placement-begin')ask();
    if(act==='confirm'&&picks[i]){i++;if(i===total)finish();else ask();}
    if(act==='exit'&&await A.confirm({title:t('placement.exit'),text:t('placement.lost'),yes:t('placement.leave'),no:t('placement.stay')})&&live())go('start');
  }
  root.addEventListener('click',handle);ctx.onLeave(()=>root.removeEventListener('click',handle));
};
})();