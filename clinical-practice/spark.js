/* MCS • Firestore training and single-entry skills sprint */
(() => {
  'use strict';
  const server = {source:'server'};
  const stamp = () => firebase.firestore.FieldValue.serverTimestamp();
  const day = ms => Math.floor((ms+25200000)/86400000);
  let guest;
  async function connect() {
    const app = await window.mcsDatabaseReady();
    const member = app.auth().currentUser;
    if (member) return {db:app.firestore(), uid:member.uid, member:true};
    if (!guest) {
      guest = (async () => {
        const demo = firebase.apps.find(a=>a.name==='mcs-guest') || firebase.initializeApp(app.options,'mcs-guest');
        await demo.auth().setPersistence(firebase.auth.Auth.Persistence.SESSION);
        const user = demo.auth().currentUser || (await demo.auth().signInAnonymously()).user;
        return {db:demo.firestore(),uid:user.uid,member:false};
      })().catch(error=>{guest=null;throw error});
    }
    return guest;
  }
  async function documentData(db,path) {
    const snap = await db.doc(path).get(server);
    if (!snap.exists) throw Error('ไม่มีข้อมูล');
    return JSON.parse(snap.data().body);
  }
  async function catalog(){
    const {db}=await connect();
    const rows=await db.collection('catalog6').get(server);
    return rows.docs.map(d=>JSON.parse(d.data().body)).sort((a,b)=>a.order-b.order);
  }
  const reviewPath=id=>id==='AWS-001'?'integrated5/AWS-001-review':'reviews6/'+id;
  async function openCase(id){
    const {db,uid}=await connect();
    const aws=id==='AWS-001';
    const ref=db.doc(aws?'integratedRuns5/'+uid:'results6/'+uid+'/completed/'+id);
    const data=await documentData(db,aws?'integrated5/AWS-001':'cases6/'+id);
    if(data.id!==id)throw Error('case mismatch');
    for(const q of data.questions){
      for(let i=q.options.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [q.options[i],q.options[j]]=[q.options[j],q.options[i]];
      }
    }
    return {data, async finish(answers){
      if((await connect()).uid!==uid)throw Error('changed');
      const first=await db.runTransaction(async tx=>{
        const prev=await tx.get(ref);
        if(prev.exists)return false;
        tx.set(ref,{answers,at:stamp()});
        return true;
      });
      return {first,key:await documentData(db,reviewPath(id))};
    }};
  }
  async function history(list) {
    const {db,uid}=await connect();
    const [aws,rest]=await Promise.all([db.doc('integratedRuns5/'+uid).get(server),db.collection('results6/'+uid+'/completed').get(server)]);
    const docs=new Map(rest.docs.map(d=>[d.id,d]));
    if(aws.exists)docs.set('AWS-001',aws);
    const items=await Promise.all(list.filter(t=>docs.has(t.id)).map(async topic=>{
      const {answers,at}=docs.get(topic.id).data();
      const clinical=await documentData(db,reviewPath(topic.id));
      const earned=clinical.questions.map((q,i)=>q.options.find(o=>o.correct).key===answers[i]);
      // Compare a pending draft to this user's result without another database read.
      const matches=picks=>Array.isArray(picks)&&picks.length===answers.length&&picks.every((v,i)=>v===answers[i]);
      return {topic,clinical,earned,at,first:at,matches};
    }));
    const dates=new Set(items.map(i=>day(i.at.toMillis())));
    let cursor=day(Date.now()),streak=0;
    if(!dates.has(cursor))cursor--;
    while(dates.has(cursor--))streak++;
    items.sort((a,b)=>b.at.toMillis()-a.at.toMillis());
    const outcomes=items.slice().reverse().flatMap(i=>i.earned);
    const xp=outcomes.reduce((n,ok)=>n+(ok?10:2),0);
    let level=1,next=100;
    while(xp>=next){level++;next+=100+50*(level-1)}
    const awards=[];
    if(items.length) awards.push('ชุดแรก');
    if(streak>=7) awards.push('ฝึกต่อเนื่อง 7 วัน');
    if(outcomes.map(Number).join('').includes('1111111111')) awards.push('ถูกติดกัน 10 ข้อ');
    return {items,xp,level,next,streak,awards};
  }
  function original(node,text) {
    node.setAttribute('translate','no');
    node.lang=/[ก-๛]/.test(text)?'th-TH':'en-US';
  }
  async function sprint(host) {
    if(!host || !window.MCSOnlineAccountState?.signedIn) return;
    window.McsLocale?.load('status');
    host.innerHTML='<h2>แข่งขันทักษะงานเภสัชกรรม</h2><p>กำลังตรวจสถานะ…</p>';
    const {db,uid}=await connect();
    const ref=db.doc('mcs3_sprint/'+uid);
    const rank=db.doc('mcs3_ranking/'+uid);
    const board=db.collection('mcs3_ranking');
    let clock;
    function action(label,fn,clinical=false) {
      const button=document.createElement('button');
      button.className='btn primary';button.textContent=label;
      if(clinical)original(button,label);
      button.onclick=async()=>{
        host.querySelectorAll('button').forEach(b=>b.disabled=true);
        try{await fn();await render()}catch{retry()}
      };
      host.append(button);
    }
    function retry(){
      clearInterval(clock);
      host.innerHTML='<p>ตรวจสถานะรอบอีกครั้งเพื่อทำต่อ หากหมดเวลาจะส่งเพิ่มไม่ได้</p>';
      action('โหลดสถานะอีกครั้ง',async()=>{});
    }
    async function render(){
      clearInterval(clock);
      const data=(await ref.get(server)).data();
      host.innerHTML='<h2>แข่งขันทักษะงานเภสัชกรรม</h2>';
      if(!data){
        host.insertAdjacentHTML('beforeend','<p>3 ข้อ • 180 วินาที • หนึ่งครั้งต่อบัญชี<br>กดตัวเลือกเพื่อส่งทันที ย้อนกลับไม่ได้ คะแนนเท่ากันได้อันดับร่วม ต้องส่งครบก่อนหมดเวลา</p>');
        action('เริ่มจับเวลา',()=>ref.set({start:stamp(),answers:[],at:stamp()}));
      }else if(data.answers.length===3){
        let row=(await rank.get(server)).data();
        if(!row){
          // The three choices are already immutable. Only the exact total can be created.
          for(let score=0;score<=3;score++){
            try{await rank.set({score,at:data.at});break}
            catch(error){if(error.code!=='permission-denied')throw error}
          }
          row=(await rank.get(server)).data();
          if(!row)throw Error('score');
        }
        const higher=await board.where('score','>',row.score).get(server);
        host.insertAdjacentHTML('beforeend','<p>คุณได้ <b>'+row.score+' / 3</b> · อันดับร่วมที่ '+(higher.size+1)+'</p>');
      }else{
        const end=data.start.toMillis()+180000;
        const tick=()=>{
          if(!host.isConnected){clearInterval(clock);return}
          const left=Math.ceil((end-Date.now())/1000);
          if(left<=0){clearInterval(clock);host.innerHTML='<h2>หมดเวลา</h2><p>ส่งไม่ครบ 3 ข้อ จึงไม่มีอันดับในรอบนี้</p>';return}
          host.querySelector('output').textContent='เหลือ '+left+' วินาที';
        };
        host.insertAdjacentHTML('beforeend','<p>ข้อ '+(data.answers.length+1)+' / 3 · <output aria-live="off"></output></p>');
        tick();
        if(!host.querySelector('output'))return;
        clock=setInterval(tick,500);
        const q=await documentData(db,'mcs3_rounds/sprint'+data.answers.length);
        if(!host.querySelector('output'))return;
        const p=document.createElement('p');p.textContent=q.prompt;original(p,q.prompt);host.append(p);
        q.options.forEach((option,i)=>action(option,()=>ref.update({answers:[...data.answers,i],at:stamp()}),true));
        return;
      }
      const top=await board.orderBy('score','desc').limit(20).get(server);
      const title=document.createElement('h3');title.textContent='อันดับรอบนี้';host.append(title);
      let place=0,last=-1;
      top.docs.forEach((d,i)=>{
        const score=d.data().score;
        if(last!==score){last=score;place=i+1}
        const p=document.createElement('div');
        p.append('#'+place+'  ',d.id===uid?'คุณ':'ผู้เล่น ');
        if(d.id!==uid){
          const tag=document.createElement('span');
          tag.textContent=d.id.slice(-4);original(tag,tag.textContent);p.append(tag);
        }
        p.append(' · '+score+' / 3');
        host.append(p);
      });
      if(top.empty)host.insertAdjacentHTML('beforeend','<p>ยังไม่มีผู้ส่งครบชุด</p>');
    }
    try{await render()}catch{retry()}
  }
  async function arena(host) {
    if(!host || !window.MCSOnlineAccountState?.signedIn) return;
    window.McsLocale?.load('status');
    host.innerHTML='<h2>แข่งขัน 3 สนาม · 100 คะแนน</h2><p>กำลังตรวจสถานะ…</p>';
    const {db,uid}=await connect();
    const ref=db.doc('mcs4_arena/'+uid);
    const rank=db.doc('mcs4_ranking/'+uid);
    const board=db.collection('mcs4_ranking');
    let clock;
    function action(label,fn,clinical=false) {
      const button=document.createElement('button');
      button.className='btn primary';button.textContent=label;
      if(clinical)original(button,label);
      button.onclick=async()=>{
        host.querySelectorAll('button').forEach(b=>b.disabled=true);
        try{await fn();await render()}catch{retry()}
      };
      host.append(button);
    }
    function retry(){
      clearInterval(clock);
      host.innerHTML='<p>ตรวจสถานะรอบอีกครั้งเพื่อทำต่อ หากหมดเวลาจะส่งเพิ่มไม่ได้</p>';
      action('โหลดสถานะอีกครั้ง',async()=>{});
    }
    async function render(){
      clearInterval(clock);
      const data=(await ref.get(server)).data();
      host.innerHTML='<h2>แข่งขัน 3 สนาม · 100 คะแนน</h2>';
      if(!data){
        host.insertAdjacentHTML('beforeend','<p>Disease 25% · Skill 25% · Integrated 50%<br>สนามละ 1 ข้อ • 180 วินาที • หนึ่งครั้งต่อบัญชี<br>กดตัวเลือกเพื่อส่งทันที ย้อนกลับไม่ได้ คะแนนเท่ากันได้อันดับร่วม ต้องส่งครบก่อนหมดเวลา</p>');
        action('เริ่มแข่งขัน 3 สนาม',()=>ref.set({start:stamp(),answers:[],at:stamp()}));
      }else if(data.answers.length===3){
        let row=(await rank.get(server)).data();
        if(!row){
          // The three choices are already immutable. Only the exact total can be created.
          for(let score=0;score<=100;score+=25){
            try{await rank.set({score,at:data.at});break}
            catch(error){if(error.code!=='permission-denied')throw error}
          }
          row=(await rank.get(server)).data();
          if(!row)throw Error('score');
        }
        const higher=await board.where('score','>',row.score).get(server);
        host.insertAdjacentHTML('beforeend','<p>คุณได้ <b>'+row.score+' / 100</b> · อันดับร่วมที่ '+(higher.size+1)+'</p>');
      }else{
        const end=data.start.toMillis()+180000;
        const tick=()=>{
          if(!host.isConnected){clearInterval(clock);return}
          const left=Math.ceil((end-Date.now())/1000);
          if(left<=0){clearInterval(clock);host.innerHTML='<h2>หมดเวลา</h2><p>ส่งไม่ครบ 3 ข้อ จึงไม่มีอันดับในรอบนี้</p>';return}
          host.querySelector('output').textContent='เหลือ '+left+' วินาที';
        };
        host.insertAdjacentHTML('beforeend','<p><b>'+['Disease · 25 คะแนน','Skill · 25 คะแนน','Integrated · 50 คะแนน'][data.answers.length]+'</b> · ข้อ '+(data.answers.length+1)+' / 3 · <output aria-live="off"></output></p>');
        tick();
        if(!host.querySelector('output'))return;
        clock=setInterval(tick,500);
        const q=await documentData(db,'mcs4_rounds/arena'+data.answers.length);
        if(!host.querySelector('output'))return;
        const p=document.createElement('p');p.textContent=q.prompt;original(p,q.prompt);host.append(p);
        q.options.forEach((option,i)=>action(option,()=>ref.update({answers:[...data.answers,i],at:stamp()}),true));
        return;
      }
      const top=await board.orderBy('score','desc').limit(20).get(server);
      const title=document.createElement('h3');title.textContent='อันดับรวม 3 สนาม';host.append(title);
      let place=0,last=-1;
      top.docs.forEach((d,i)=>{
        const score=d.data().score;
        if(last!==score){last=score;place=i+1}
        const p=document.createElement('div');
        p.append('#'+place+'  ',d.id===uid?'คุณ':'ผู้เล่น ');
        if(d.id!==uid){
          const tag=document.createElement('span');
          tag.textContent=d.id.slice(-4);original(tag,tag.textContent);p.append(tag);
        }
        p.append(' · '+score+' / 100');
        host.append(p);
      });
      if(top.empty)host.insertAdjacentHTML('beforeend','<p>ยังไม่มีผู้ส่งครบชุด</p>');
    }
    try{await render()}catch{retry()}
  }
  window.MCSSpark={catalog,openCase,arena,history,sprint};
})();
