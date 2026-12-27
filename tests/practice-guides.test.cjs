'use strict';
// Training only. Remote coverage uses the public question IDs, never learner records.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const file = name => fs.readFileSync(path.join(__dirname, '../clinical-practice', name), 'utf8');
const json = name => JSON.parse(file(name + '.json'));
const book = json('data/guideline-library');
const cards = json('data/guide-cards');
const topics = new Map(book.topics.map(t => [t.id,t]));
const docs = new Map(book.sources.map(s => [s.sourceId,s]));
const source = file('guidelines.js');

test('each library topic has distinct HTTPS references in the catalogue and a practice route', () => {
  assert.equal(book.schema,'mcs-guideline-library/2');
  assert.equal(cards.schema,'mcs-practice-guides/1');
  assert.equal(book.version,cards.version);
  assert.equal(topics.size,book.topics.length);
  assert.equal(docs.size,book.sources.length);
  assert.deepEqual([...topics.keys()].sort(),Object.keys(cards.practice).sort());
  assert.deepEqual(new Set(book.topics.flatMap(t=>t.sourceIds)),new Set(docs.keys()));
  const urls = new Set();
  for (const t of book.topics) {
    assert.match(t.id,/^[a-z0-9-]+$/);
    assert.ok(t.topic && t.th && t.sourceIds.length && cards.practice[t.id].length,t.id);
    assert.equal(new Set(t.sourceIds).size,t.sourceIds.length);
    assert.ok(['care','skills'].includes(t.group));
  }
  for (const [id,s] of docs) {
    assert.match(id,/^[a-z0-9_-]+$/i);
    assert.ok(s.title && (s.org || s.journal) && s.links.length,id);
    assert.ok(book.labels.tiers[s.tier]?.th,id);
    for (const {url,kind} of s.links) {
      const link = new URL(url);
      assert.equal(link.protocol,'https:',id);
      assert.ok(!link.username && !link.password && !/\s/.test(url),id);
      assert.ok(book.labels.kinds[kind]?.th && book.labels.kinds[kind]?.en,id);
      assert.ok(!urls.has(link.href),id + ' duplicate link');
      urls.add(link.href);
    }
  }
});

function checkMapping(entry, set) {
  assert.ok(entry?.refs.length,set);
  assert.ok(cards.practice[entry.topic]?.some(s => s.id === set),set);
  assert.equal(new Set(entry.refs).size,entry.refs.length);
  for (const id of entry.refs) assert.ok(topics.get(entry.topic)?.sourceIds.includes(id),set+' '+id);
}
test('every practice question has a bilingual summary without answer keys', () => {
  const expected = json('content/index').sets.flatMap(({id}) => json('content/sets/'+id).questions.map(q=>q.id));
  const remote = (key,nsets,nq) => {
    for(let i=1;i<=nsets;i++) for(let q=1;q<=nq;q++) expected.push(key+'-'+String(i).padStart(3,'0')+'-Q'+q);
  };
  for (const key of 'AWS HTN DM ASTH COPD CELL ADR BIP NEO EPI CALC'.split(' ')) remote(key,1,4);
  remote('RXR',4,2);
  remote('QD',4,5);
  remote('CS',4,3);
  remote('CD',2,3);
  assert.deepEqual(Object.keys(cards.hints).sort(),expected.sort());
  const ids=new Set(expected.map(q=>q.split('-Q')[0]));
  assert.deepEqual(new Set(Object.values(cards.practice).flat().map(p=>p.id)),ids);
  for (const [qid,entry] of Object.entries(cards.hints)) {
    checkMapping(entry,qid.split('-Q')[0]);
    const allowed = new Set(['topic','refs','th','en','rows','sections','where','pdfPage']);
    assert.ok(Object.keys(entry).every(k=>allowed.has(k)),qid);
    assert.deepEqual(Object.keys(entry.rows).sort(),['en','th']);
    assert.equal(entry.rows.en.length,entry.rows.th.length,qid);
    for (const lang of ['th','en']) {
      const rows=entry.rows[lang];
      assert.ok(rows.length>=2 && rows.length<=7,qid);
      const terms=new Set();
      for (const pair of rows) {
        assert.ok(Array.isArray(pair) && pair.length===2,qid);
        assert.ok(pair.every(v=>typeof v==='string' && v && v===v.trim()),qid);
        terms.add(pair[0]);
      }
      assert.equal(terms.size,rows.length,qid+' '+lang+' ambiguous row labels');
      assert.ok(typeof entry[lang]==='string' && entry[lang].trim(),qid);
      const text=[entry[lang],...rows.flat()].join(' ');
      if (lang==='th') assert.match(text,/[ก-๙]/,qid);
      else { assert.match(text,/[a-z]/i,qid); assert.doesNotMatch(text,/[ก-๙]/,qid); }
      assert.doesNotMatch(text,/ตอบข้อ\s*[A-Dกขคง]|ตัวเลือก\s*[A-D]\b|correct (?:answer|option) is|ผู้ป่วยรายนี้|คำตอบคือ|ในเคสนี้|for this patient|in this case\b|<\/?[a-z]+[ >]/i,qid);
      if(entry.where) assert.ok(entry.where[lang],qid);
    }
    if (entry.sections) {
      assert.equal(entry.sections[0].at,0);
      let at=-1;
      for(const group of entry.sections){
        assert.ok(group.th && group.en && Number.isInteger(group.at) && group.at>at && group.at<entry.rows.th.length,qid);
        at=group.at;
      }
    }
    if (entry.pdfPage) {
      assert.equal(docs.get(entry.refs[0]).links[0].kind,'pdf',qid);
      assert.ok(Number.isInteger(entry.pdfPage) && entry.pdfPage>0,qid);
    }
  }
  for (const lang of ['th','en']) {
    const distinct = new Set(Object.values(cards.hints).map(h=>JSON.stringify(h.rows[lang])));
    assert.equal(distinct.size,expected.length,'individual summaries in '+lang);
  }
});
test('each paired row has the same numerical values in both languages',()=>{
  // Words and reference labels may be ordered differently in the two languages.
  // Check each row, including repeated values, rather than comparing whole packs.
  const values = parts => (parts.join(' ').replace(/\btwice\b/gi,'2')
    .replace(/(\d),(?=\d{3})/g,'$1').match(/\d+(?:\.\d+)?/g) || [])
    .map(Number).sort((a,b)=>a-b);
  for(const [id,{rows}] of Object.entries(cards.hints)) {
    rows.th.forEach((pair,i)=>assert.deepEqual(values(pair),values(rows.en[i]),id+' row '+(i+1)));
  }
});

test('in-repo practice summaries do not quote the exercise or a complete choice',()=>{
  const clean = s => s.normalize('NFC').replace(/[\u200b\s.()'‘’"“”,:·–‐‑-]/gu,'').toLowerCase();
  for(const {id} of json('content/index').sets) for(const q of json('content/sets/'+id).questions){
    const hint=cards.hints[q.id];
    for(const lang of ['th','en']){
      const text=clean([hint[lang],...hint.rows[lang].flat()].join(' '));
      for(const phrase of [q.stem,...q.options.map(o=>o.text)]){
        const value=clean(phrase);
        // A single short number or unit can also be a published threshold.
        if(value.length>4) assert.ok(!text.includes(value),q.id+' '+lang);
      }
    }
  }
});

test('safety-sensitive summaries keep home and hospital thresholds in their own contexts',()=>{
  const home=cards.hints['DENG-001-Q3'];
  assert.equal(home.refs[0],'set-cdc-dengue-home');
  assert.match(home.rows.th[0][1],/3 ครั้งใน 24 ชั่วโมง/);
  assert.match(home.rows.en[0][1],/3 times in 24 hours/);
  const dka=cards.hints['DM-001-Q4'];
  for (const lang of ['th','en']) {
    assert.match(dka.rows[lang].at(-1)[1],/<3\.5 mmol\/L.*>3\.5 mmol\/L/);
  }
});

test('practice headings leave classifications and treatment choices to the learner',()=>{
  assert.match(file('index.html'),/src="\.\/headings\.js/);
  const {practiceHeading,practiceTopic}=vm.runInNewContext(
    file('headings.js')+'\n({practiceHeading,practiceTopic})'
  );
  const cases=Object.values(cards.practice).flat();
  const original=cases.map(t=>t.title);
  const names=new Map(cases.map(t=>[t.id,practiceHeading(t.id,t.title)]));
  assert.equal(new Set(names.values()).size,cases.length);
  assert.deepEqual(cases.map(t=>t.title),original);
  assert.match(names.get('AR-001'),/rhinitis/i);
  assert.doesNotMatch(names.get('AR-001'),/persistent|intermittent|mild|moderate|severe|overuse/i);
  assert.doesNotMatch(names.get('ASTH-001'),/uncontrolled|overuse/i);
  assert.doesNotMatch(names.get('COPD-001'),/high risk|hypercapnic|respiratory failure/i);
  assert.doesNotMatch(names.get('PAIN-001'),/duplicate|duplication/i);
  assert.doesNotMatch(names.get('SMK-001'),/highly dependent|varenicline/i);
  assert.doesNotMatch(names.get('HP-001'),/bismuth|quadruple/i);
  assert.doesNotMatch(names.get('CELL-001')+practiceTopic('CELL-001','Cellulitis'),/cellulitis|necrotizing/i);
  assert.doesNotMatch(names.get('NEO-001')+practiceTopic('NEO-001','Neonatal Sepsis'),/sepsis/i);
  assert.equal(practiceHeading('NEW-001','Clinical visit'),'Clinical visit');
  assert.match(file('app.js'),/practiceHeading\(topic\.id, topic\.title\)/);
  assert.match(file('play.js'),/data\.title:heading\(topic\)/);
  assert.match(file('library.js'),/const name=heading\(o\)/);
});

test('previews teach skills in either locale and reserve full objectives for completed reviews',()=>{
  const player=file('play.js');
  const {practiceGoals,goalPanel}=vm.runInNewContext(
    file('headings.js')+'\n({practiceGoals,goalPanel})',
    {glyph:()=>'',sourceText:v=>v.replaceAll('<','&lt;')}
  );
  const cases=Object.values(cards.practice).flat();
  const full=cases.filter(t=>!(/^(QD|CS|CD)-/.test(t.id)));
  assert.equal(full.length,27);
  for(const t of full){
    const th=practiceGoals(t.id,'th-TH'),en=practiceGoals(t.id,'en-US');
    assert.equal(th.length,2,t.id);
    assert.equal(en.length,2,t.id);
    assert.ok(th.every(line=>/[ก-๙]/u.test(line)),t.id);
    assert.ok(en.every(line=>/[A-Za-z]/.test(line)&&!/[ก-๙]/u.test(line)),t.id);
    assert.match(goalPanel(en),/data-practice-goals/);
  }
  assert.equal(practiceGoals('NEW-001','en-US'),null);
  assert.equal(goalPanel([]),'');
  assert.doesNotMatch(goalPanel(['<strong>text']),/<strong>/);
  for(const locale of ['th-TH','en-US']){
    const ar=practiceGoals('AR-001',locale).join(' ');
    assert.doesNotMatch(ar,/persistent|antihistamine|medicamentosa|สเตียรอยด์|ปานกลาง|ต่อเนื่อง/i);
    assert.doesNotMatch(practiceGoals('SMK-001',locale).join(' '),/varenicline|วาเรนิคลีน/i);
    assert.doesNotMatch(practiceGoals('HP-001',locale).join(' '),/bismuth|บิสมัท/i);
  }
  assert.match(player,/practiceGoals\?\.\(id,lang\(\)\?'en-US':'th-TH'\)/);
  assert.match(player,/goals\.map\(g=>/);
  const finish=player.indexOf('await session.finish(');
  assert.ok(finish>0 && player.indexOf('goalPanel(key.learningObjectives)')>finish);
  assert.doesNotMatch(player.slice(0,finish),/\.learningObjectives/);
});

test('ARIA separates symptom frequency and quality of life without assigning a patient category',()=>{
  const {rows,sections,where}=cards.hints['AR-001-Q1'];
  assert.deepEqual(sections.map(g=>g.at),[0,2]);
  assert.equal(rows.th.length,4);
  assert.match(rows.th[0][1],/น้อยกว่า 4 วัน.*หรือ.*น้อยกว่า 4 สัปดาห์/);
  assert.match(rows.th[1][1],/มากกว่า 4 วัน.*และ.*มากกว่า 4 สัปดาห์/);
  assert.match(rows.en[0][1],/fewer than 4 days.*\bor\b.*fewer than 4 consecutive weeks/i);
  assert.match(rows.en[1][1],/more than 4 days.*\band\b.*more than 4 consecutive weeks/i);
  assert.match(rows.th[3][1],/อย่างน้อย 1/);
  assert.match(rows.en[3][1],/at least 1/i);
  assert.match(where.th,/99.*100/);
  for(const lang of ['th','en']){
    const text=rows[lang].flat().join(' ');
    assert.doesNotMatch(text,/8 (?:สัปดาห์|weeks)|(?:intermittent|persistent),\s*(?:mild|moderate)/i);
  }
});

test('weight bands stay complete and unselected in the reference table',()=>{
  const q=cards.hints['TB-001-Q2'];
  for(const lang of ['th','en']){
    const rows=q.rows[lang];
    assert.equal(rows.length,5);
    assert.deepEqual(rows.map(([term])=>Number(term.match(/\d+/)[0])),[25,30,35,50,65]);
    assert.deepEqual(rows.map(([,body])=>Number(body.match(/\d+/)[0])),[2,3,4,4,5]);
    assert.doesNotMatch(JSON.stringify(rows),/52|selected|highlight|\bcorrect\b/);
  }
});

test('placement has review sources by stable id, never a training hint', () => {
  const {questions} = json('content/placement');
  assert.deepEqual(Object.keys(cards.placementReview).sort(),questions.map(q=>q.id).sort());
  for (const q of questions) {
    assert.ok(!cards.hints[q.id]);
    checkMapping(cards.placementReview[q.id],q.set);
    assert.deepEqual(Object.keys(cards.placementReview[q.id]).sort(),['refs','topic']);
  }
});

// A small DOM double for the asynchronous hint controls, with no real network.
function fixture(load) {
  class Element {
    constructor(tag) {
      this.tag=tag; this.children=[]; this.attrs={}; this.isConnected=true;
      this.classList={add(){},contains:c=>this.className===c};
    }
    append(...items) { this.children.push(...items); }
    prepend(item) { this.children=[item,...this.children.filter(x=>x!==item)]; }
    replaceChildren(...items) { this.children=items; }
    setAttribute(name,val) { this.attrs[name]=val; }
    removeAttribute(name) { delete this.attrs[name]; }
    contains(child) { return this===child || this.children.some(x=>x.contains(child)); }
    find(cls) {
      if(this.className===cls)return this;
      for(const el of this.children){const result=el.find(cls);if(result)return result;}
    }
    closest() { return null; }
    getBoundingClientRect() { return {top:150,bottom:200}; }
    click(){return this.onclick();}
    focus(){document.activeElement=this;}
  }
  const document={createElement:tag=>new Element(tag),createElementNS:(_,tag)=>new Element(tag),
    createDocumentFragment:()=>new Element('fragment'),body:new Element('body')};
  const window={McsLocale:{locale:'th-TH'}};
  const requests=[];
  const fetch=async url=>{
    const name=url.split('/').pop().split('.')[0];
    requests.push(name);
    return {ok:true,json:()=>load?load(name):json('data/'+name)};
  };
  vm.runInNewContext(source,{document,window,fetch,AbortController,setTimeout,clearTimeout,URL,innerHeight:700});
  return {api:window.MCSGuides,slot:()=>new Element('div'),window,document,requests};
}
test('the opening brief offers its topic in another tab without selecting an answer',async()=>{
  const f=fixture();
  for (const [topic,sets] of Object.entries(cards.practice)) for (const set of sets) {
    const host=f.slot();
    await f.api.preview(host,set.id);
    const link=host.find('guide-preview');
    assert.equal(link.attrs.href,'#guidelines/'+topic);
    assert.equal(link.target,'_blank');
    assert.ok(!host.find('guide-flip'));
  }
  assert.deepEqual(f.requests,['guide-cards']);
  const old=f.slot();
  old.isConnected=false;
  await f.api.preview(old,'AR-001');
  assert.equal(old.children.length,0);
});
test('a summary is opt-in, language-aware, non-submitting and dismissible with Escape', async () => {
  const f=fixture(),entry=cards.hints['AR-001-Q1'];
  for(const locale of ['th-TH','en-US']){
    f.window.McsLocale.locale=locale;
    const slot=f.slot();
    await f.api.hint(slot,'AR-001','AR-001-Q1');
    const flip=slot.find('guide-flip'), panel=slot.find('guide-clue'), direct=slot.find('guide-read');
    assert.equal(flip.type,'button');
    assert.ok(panel.hidden && !panel.children.length);
    assert.equal(direct.attrs.href,docs.get(entry.refs[0]).links[0].url);
    assert.equal(direct.target,'_blank');
    assert.equal(direct.rel,'noopener noreferrer');
    flip.click();
    assert.equal(flip.attrs['aria-expanded'],'true');
    assert.equal(panel.find('guide-thought-title').children[1].textContent,entry[locale.slice(0,2)]);
    assert.ok(panel.find('guide-rule'));
    assert.equal(flip.children[1].textContent,'เก็บการ์ด');
    assert.equal(panel.find('guide-more').attrs.href,'#guidelines/'+entry.topic+'/'+entry.refs[0]);
    slot.onkeydown({key:'Escape'});
    assert.equal(f.document.activeElement,flip);
    assert.ok(panel.hidden && !panel.children.length);
  }
  assert.equal(f.requests.length,2,'reuses both local resources');
});
test('beginner practice opens the hint without moving focus or scrolling away from the question', async()=>{
  for(const locale of ['th-TH','en-US']){
    const f=fixture(), slot=f.slot(), qid='AR-001-Q1';
    f.window.McsLocale.locale=locale;
    f.document.activeElement=f.document.body;
    f.window.scrollBy=()=>assert.fail('initial expansion must preserve the question position');
    await f.api.hint(slot,'AR-001',qid,{expanded:true});
    const flip=slot.find('guide-flip'), panel=slot.find('guide-clue');
    assert.equal(flip.attrs['aria-expanded'],'true');
    assert.equal(panel.hidden,false);
    assert.equal(panel.find('guide-thought-title').children[1].textContent,cards.hints[qid][locale.slice(0,2)]);
    assert.ok(panel.find('guide-rule'));
    assert.equal(f.document.activeElement,f.document.body);
    flip.click();
    assert.equal(panel.hidden,true);
    assert.equal(flip.attrs['aria-expanded'],'false');
    flip.click();
    assert.equal(panel.hidden,false);
    slot.onkeydown({key:'Escape'});
    assert.equal(panel.hidden,true);
  }
});
test('every card shows its full neutral rule list and the right source in both languages',async()=>{
  const f=fixture();
  for(const [id,entry] of Object.entries(cards.hints)) for (const lang of ['th','en']) {
    const slot=f.slot();
    f.window.McsLocale.locale=lang==='th'?'th-TH':'en-US';
    await f.api.hint(slot,id.split('-Q')[0],id);
    const flip=slot.find('guide-flip'),panel=slot.find('guide-clue');
    assert.ok(flip && panel && panel.hidden && !panel.children.length,id);
    flip.click();
    const list=panel.find('guide-thought').children.filter(el=>el.tag==='dl');
    assert.equal(list.length,entry.sections?.length || 1,id);
    const rows=list.flatMap(el=>el.children);
    assert.equal(rows.length,entry.rows[lang].length,id);
    rows.forEach((row,i)=>{
      assert.equal(row.className,'guide-rule');
      const [label,body]=row.children;
      assert.equal(label.tag,'dt');
      assert.equal(body.tag,'dd');
      const points=body.find('guide-points');
      const text=points?points.children.map(el=>el.textContent).join(' • '):
        body.children.length?body.children.map(el=>el.textContent).join(''):body.textContent;
      assert.equal(text,entry.rows[lang][i][1],id);
      const alt=label.find('guide-alt');
      assert.equal(label.textContent+(alt?' ('+alt.textContent+')':''),entry.rows[lang][i][0],id);
    });
    const doc = new URL(docs.get(entry.refs[0]).links[0].url);
    if(entry.pdfPage)doc.hash='page='+entry.pdfPage;
    assert.equal(slot.find('guide-read').attrs.href,doc.href,id);
    assert.equal(panel.find('guide-cite').attrs.href,doc.href,id);
    const {links}=docs.get(entry.refs[0]);
    const other=links.find(l=>l.kind!==links[0].kind && ['landing','summary','pdf'].includes(l.kind));
    const edition=panel.find('guide-edition');
    assert.equal(edition?.attrs.href,other?.url,id);
    if(other) assert.equal(edition.target,'_blank');
    assert.equal(!!panel.find('guide-review-status'),cards.reviewStatus==='pending');
    const more=panel.find('guide-more');
    assert.equal(more.attrs.href,'#guidelines/'+entry.topic+'/'+entry.refs[0]);
    const bottom=panel.find('guide-fold-summary');
    assert.equal(bottom.type,'button');
    bottom.click();
    assert.ok(panel.hidden && !panel.children.length);
    assert.equal(f.document.activeElement,flip);
    assert.equal(flip.attrs['aria-expanded'],'false');
  }
  assert.deepEqual(f.requests,['guideline-library','guide-cards']);
});

test('a damaged summary cannot display partial clinical rules or hide another question', async()=>{
  const f=fixture(name=>{
    const data=json('data/'+name);
    if(name==='guide-cards')data.hints['AR-001-Q1'].rows.en[0]=['broken'];
    return data;
  });
  const bad=f.slot(),good=f.slot();
  await f.api.hint(bad,'AR-001','AR-001-Q1');
  assert.ok(!bad.find('guide-flip') && bad.find('guide-more'));
  await f.api.hint(good,'AR-001','AR-001-Q2');
  assert.ok(good.find('guide-flip'));
});

test('wrong case and detached slots cannot reveal an unrelated hint', async () => {
  const f=fixture(),wrong=f.slot(),old=f.slot();
  await f.api.hint(wrong,'AR-001','HF-001-Q1');
  assert.ok(wrong.find('guide-more') && !wrong.find('guide-flip'));
  assert.equal(f.requests.length,0);
  const first=f.api.hint(old,'AR-001','AR-001-Q1');
  old.isConnected=false;
  await first;
  assert.ok(!old.find('guide-flip'));
});
test('an incomplete download recovers on retry without a page reload', async () => {
  for(const file of ['guideline-library','guide-cards']){
    let calls=0;
    const f=fixture(name=>{
      const data=json('data/'+name);
      if (name===file && ++calls===1) return {schema:data.schema};
      return data;
    });
    const slot=f.slot();
    await f.api.hint(slot,'AR-001','AR-001-Q1');
    const retry=slot.find('guide-unavailable').children.find(c=>c.tag==='button');
    assert.equal(retry.type,'button');
    await retry.click();
    assert.ok(slot.find('guide-flip'));
    assert.equal(calls,2);
    assert.equal(f.requests.length,3);
  }
});
test('an unavailable resource leaves the public reading link and the review usable',async()=>{
  const f=fixture(()=>{throw Error('offline');});
  const preview=f.slot(), slot=f.slot(), review=f.slot();
  await f.api.preview(preview,'AR-001');
  await f.api.hint(slot,'AR-001','AR-001-Q1');
  await f.api.review({querySelectorAll:()=>[review]},[{id:'AR-001-Q1'}]);
  assert.equal(preview.find('guide-preview').attrs.href,'#guidelines');
  for(const el of [slot,review]){
    assert.equal(el.find('guide-more').attrs.href,'#guidelines');
    assert.equal(el.find('guide-more').target,'_blank');
    assert.ok(!el.find('guide-flip'));
  }
});
test('post-test reading follows the displayed question order, even when shuffled', async () => {
  const f=fixture(),qs=json('content/placement').questions.reverse(),slots=qs.map(()=>f.slot());
  await f.api.review({querySelectorAll:()=>slots},qs,true);
  slots.forEach((el,i)=>{
    const entry=cards.placementReview[qs[i].id];
    assert.equal(el.find('guide-more').attrs.href,'#guidelines/'+entry.topic+'/'+entry.refs[0]);
    assert.equal(el.find('guide-cite').attrs.href,docs.get(entry.refs[0]).links[0].url);
    assert.ok(!el.find('guide-flip'));
  });
});
