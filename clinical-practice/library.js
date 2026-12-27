(() => {
'use strict';
const A=window.MCSApp;
const {$,$$,screens,art,button,link,say,esc,t,tt,icon,heading,levelName,tier,facts,store,wait}=A;
const blank=()=>({type:'',tier:'',todo:'',search:'',local:false});
let filters=blank(), voiceFilter=false;
const opt=(value,label)=>`<option value="${esc(value)}">${esc(label)}</option>`;
function selector(name,key,options){
  return `<label><span>${say(key)}</span><select data-filter="${name}">${opt('',t('lib.all'))+options.join('')}</select></label>`;
}
screens.library=async ctx=>{
  const {root,live}=ctx;
  root.innerHTML=wait(t('lib.loading'));
  const [list,h]=await Promise.all([A.topics(),A.history()]);
  if(!live())return;
  const done=new Set(h.items.map(i=>i.topic.id)), paused=store.draft.get()?.id;
  if(voiceFilter&&!ctx.route.type || ctx.note.accountChanged)filters=blank();
  voiceFilter=!!ctx.route.type;
  if(A.localFilter){filters={...blank(),local:true};A.localFilter=false;}
  else if(ctx.route.type) filters={...blank(),type:ctx.route.type};
  const types=[...new Set(list.map(x=>x.caseType))];
  const searchData=new Map(list.map(o=>[o.id,[heading(o),o.title,o.topic,o.id,...o.skillTags,o.summary].join(' ').toLowerCase()]));
  root.innerHTML=`<section class="catalog"><header class="row between"><h1>${say('nav.cases')}</h1>
    <span class="progress-line">${icon('check')}${say('lib.done',{n:done.size,m:list.length})}</span></header>
    ${A.offline(list,h.remoteFailed)}
    <form class="filters" aria-label="${say('sr.filters')}">
      <label class="search-field"><span>${say('lib.search')}</span><div>${icon('search')}<input type="search" autocomplete="off" data-library-search placeholder="${say('lib.example')}" value="${esc(filters.search)}"></div></label>
      ${types.length>1?selector('type','lib.type',types.map(type=>opt(type,t('type.'+type)))):''}
      ${selector('tier','lib.tier',[1,2,3].map(n=>opt(n,levelName(n))))}
      ${selector('todo','lib.status',[opt('todo',t('lib.todo')),opt('done',t('lib.finished')),opt('paused',t('lib.paused'))])}
      ${button(icon('refresh')+say('lib.clear'),'reset','text-btn')}
    </form>
    <div class="row between"><h2 data-library-count aria-live="polite"></h2>${A.isOnline(list)?`<label class="check"><input type="checkbox" data-only-local ${filters.local?'checked':''}>${say('lib.local')}</label>`:''}</div>
    <div class="drawers"></div></section>`;
  const area=$('.drawers',root), search=$('[data-library-search]',root);
  function draw(){
    const matches=list.filter(x=>(!filters.local||x.source==='local')&&(!filters.type||x.caseType===filters.type)&&(!filters.tier||tier(x)===+filters.tier)&&
      (!filters.todo||(filters.todo==='paused'?x.id===paused:(filters.todo==='done')===done.has(x.id)))&&
      filters.search.toLowerCase().trim().split(/\s+/).every(q=>searchData.get(x.id).includes(q)));
    const level=A.myLevel()||1;
    matches.sort((a,b)=>(b.id===paused)-(a.id===paused)||Number(tier(b)===level)-Number(tier(a)===level)||tier(a)-tier(b)||a.order-b.order);
    $('[data-library-count]',root).textContent=t('lib.count',{n:matches.length});
    area.innerHTML=matches.map(o=>{
      const state=paused===o.id?'paused':done.has(o.id)?'finished':'';
      const name=heading(o);
      return `<a class="drawer" data-case-link="${o.id}" href="#training/${o.id}" data-tier="${tier(o)}">
        <div class="drawer-body"><div class="avatar">${A.face(o.id,{mood:'neutral'})}</div>
        <div class="drawer-title"><small>${say('type.'+o.caseType)}${A.isOnline(list)?' / '+say(o.source==='local'?'lib.local':'lib.online'):''}</small><h3>${esc(name)}</h3></div></div>
        ${facts(o)}<div class="drawer-foot"><span>${state?icon(state==='paused'?'clock':'check')+say('lib.'+state):''}</span><b>${say(state==='paused'?'home.resume':'lib.open')}${icon('chevron')}</b></div>
      </a>`;
    }).join('')||`<section class="notice"><p>${say('lib.empty')}</p>${button(say('lib.reset'),'reset','text-btn')}</section>`;
  }
  function sync(){
    search.value=filters.search;
    $$('select',root).forEach(el=>{el.value=filters[el.dataset.filter];if(!el.value)filters[el.dataset.filter]='';});
    const local=$('[data-only-local]',root);if(local)local.checked=filters.local;
    draw();
  }
  const form=$('form',root);form.onsubmit=e=>e.preventDefault();
  search.oninput=()=>{filters.search=search.value;draw();};
  $$('select',root).forEach(el=>el.onchange=()=>{filters[el.dataset.filter]=el.value;draw();});
  if($('[data-only-local]',root))$('[data-only-local]',root).onchange=e=>{filters.local=e.target.checked;draw();};
  $('.catalog',root).onclick=e=>{if(e.target.closest('[data-act=reset]')){filters=blank();sync();search.focus();}};
  sync();
};
})();
