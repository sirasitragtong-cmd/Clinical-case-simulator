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
  async function question(id) {
    const {db}=await connect();
    return documentData(db,'mcs3_cases/'+id);
  }
  async function save(steps) {
    const {db,uid}=await connect();
    const profile=db.doc('mcs3_users/'+uid);
    const refs=steps.map(s=>profile.collection('cards').doc(s.id));
    const daily=profile.collection('days').doc(String(day(Date.now())));
    await db.runTransaction(async tx=>{
      const docs=await Promise.all([...refs,daily].map(ref=>tx.get(ref)));
      refs.forEach((ref,i)=>{
        const previous=docs[i].data();
        tx.set(ref,{choice:steps[i].choice,at:stamp(),first:previous?.first??stamp(),firstChoice:previous?.firstChoice??steps[i].choice});
      });
      if (!docs.at(-1).exists) tx.set(daily,{at:stamp(),question:steps[0].id});
    });
  }
  async function review(id) {
    const {db}=await connect();
    return documentData(db,'mcs3_keys/'+id);
  }
  async function openCase(){
    const {db,uid}=await connect();
    const ref=db.doc('integratedRuns5/'+uid);
    const data=await documentData(db,'integrated5/AWS-001');
    return {data, async finish(answers){
      if((await connect()).uid!==uid)throw Error('changed');
      const first=await db.runTransaction(async tx=>{
        const prev=await tx.get(ref);
        if(prev.exists)return false;
        tx.set(ref,{answers,at:stamp()});
        return true;
      });
      return {first,key:await documentData(db,'integrated5/AWS-001-review')};
    }};
  }
  async function history() {
    const {db,uid}=await connect();
    const profile=db.doc('mcs3_users/'+uid);
    const [cards,days,clinical]=await Promise.all([profile.collection('cards').get(server),profile.collection('days').get(server),db.doc('integratedRuns5/'+uid).get(server)]);
    const dates=new Set(days.docs.map(d=>day(d.data().at.toMillis())));
    if(clinical.exists)dates.add(day(clinical.data().at.toMillis()));
    let cursor=day(Date.now()),streak=0;
    if (!dates.has(cursor)) cursor--;
    while (dates.has(cursor--)) streak++;
    const items=await Promise.all(cards.docs.map(async d=>{
      const record=d.data();
      const [q,r]=await Promise.all([question(d.id),review(d.id)]);
      return {question:q,topic:{id:r.topicId || d.id.replace(/-\d+$/, ""),title:q.title},...record,...r};
    }));
    if(clinical.exists){
      const {answers,at}=clinical.data(),key=await documentData(db,'integrated5/AWS-001-review');
      const earned=key.questions.map((q,i)=>q.options.find(o=>o.correct).key===answers[i]);
      items.push({topic:{id:'alcohol-care'},clinical:key,first:at,at,earned});
    }
    items.sort((a,b)=>b.at.toMillis()-a.at.toMillis());
    const outcomes=items.slice().reverse().flatMap(i=>i.earned||[i.firstChoice===i.correct]);
    const xp=outcomes.reduce((n,ok)=>n+(ok?10:2),0);
    let level=1,next=100;
    while(xp>=next){level++;next+=100+50*(level-1)}
    const awards=[];
    if(items.length) awards.push('ชุดแรก');
    if(streak>=7) awards.push('ฝึกต่อเนื่อง 7 วัน');
    if(outcomes.map(Number).join('').includes('1111111111')) awards.push('ถูกติดกัน 10 ข้อ');
    return {items,xp,level,next,streak,awards};
  }
  async function sprint(host) {
    if(!host || !window.MCSOnlineAccountState?.signedIn) return;
    host.innerHTML='<h2>แข่งขันทักษะงานเภสัชกรรม</h2><p>กำลังตรวจสถานะ…</p>';
    const {db,uid}=await connect();
    const ref=db.doc('mcs3_sprint/'+uid);
    const rank=db.doc('mcs3_ranking/'+uid);
    const board=db.collection('mcs3_ranking');
    let clock;
    function action(label,fn) {
      const button=document.createElement('button');
      button.className='btn primary';button.textContent=label;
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
          host.querySelector('output').textContent=left+' วินาที';
        };
        host.insertAdjacentHTML('beforeend','<p>ข้อ '+(data.answers.length+1)+' / 3 · เหลือ <output></output></p>');
        tick();
        if(!host.querySelector('output'))return;
        clock=setInterval(tick,500);
        const q=await documentData(db,'mcs3_rounds/sprint'+data.answers.length);
        if(!host.querySelector('output'))return;
        const p=document.createElement('p');p.textContent=q.prompt;host.append(p);
        q.options.forEach((option,i)=>action(option,()=>ref.update({answers:[...data.answers,i],at:stamp()})));
        return;
      }
      const top=await board.orderBy('score','desc').limit(20).get(server);
      const title=document.createElement('h3');title.textContent='อันดับรอบนี้';host.append(title);
      let place=0,last=-1;
      top.docs.forEach((d,i)=>{
        const score=d.data().score;
        if(last!==score){last=score;place=i+1}
        const p=document.createElement('div');
        p.textContent='#'+place+'  '+(d.id===uid?'คุณ':'ผู้เล่น '+d.id.slice(-4))+' · '+score+' / 3';
        host.append(p);
      });
      if(top.empty)host.insertAdjacentHTML('beforeend','<p>ยังไม่มีผู้ส่งครบชุด</p>');
    }
    try{await render()}catch{retry()}
  }
  async function arena(host) {
    if(!host || !window.MCSOnlineAccountState?.signedIn) return;
    host.innerHTML='<h2>แข่งขัน 3 สนาม · 100 คะแนน</h2><p>กำลังตรวจสถานะ…</p>';
    const {db,uid}=await connect();
    const ref=db.doc('mcs4_arena/'+uid);
    const rank=db.doc('mcs4_ranking/'+uid);
    const board=db.collection('mcs4_ranking');
    let clock;
    function action(label,fn) {
      const button=document.createElement('button');
      button.className='btn primary';button.textContent=label;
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
          host.querySelector('output').textContent=left+' วินาที';
        };
        host.insertAdjacentHTML('beforeend','<p><b>'+['Disease · 25 คะแนน','Skill · 25 คะแนน','Integrated · 50 คะแนน'][data.answers.length]+'</b> · ข้อ '+(data.answers.length+1)+' / 3 · เหลือ <output></output></p>');
        tick();
        if(!host.querySelector('output'))return;
        clock=setInterval(tick,500);
        const q=await documentData(db,'mcs4_rounds/arena'+data.answers.length);
        if(!host.querySelector('output'))return;
        const p=document.createElement('p');p.textContent=q.prompt;host.append(p);
        q.options.forEach((option,i)=>action(option,()=>ref.update({answers:[...data.answers,i],at:stamp()})));
        return;
      }
      const top=await board.orderBy('score','desc').limit(20).get(server);
      const title=document.createElement('h3');title.textContent='อันดับรวม 3 สนาม';host.append(title);
      let place=0,last=-1;
      top.docs.forEach((d,i)=>{
        const score=d.data().score;
        if(last!==score){last=score;place=i+1}
        const p=document.createElement('div');
        p.textContent='#'+place+'  '+(d.id===uid?'คุณ':'ผู้เล่น '+d.id.slice(-4))+' · '+score+' / 100';
        host.append(p);
      });
      if(top.empty)host.insertAdjacentHTML('beforeend','<p>ยังไม่มีผู้ส่งครบชุด</p>');
    }
    try{await render()}catch{retry()}
  }
  window.MCSSpark={openCase,arena,question,review,save,history,sprint};
})();