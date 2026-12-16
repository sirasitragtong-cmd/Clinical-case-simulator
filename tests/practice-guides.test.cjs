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
test('every practice question has an individual Thai and English prompt without answer keys', () => {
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
    assert.deepEqual(Object.keys(entry).sort(),['en','refs','th','topic']);
    assert.match(entry.th,/[ก-๙]/);
    assert.match(entry.en,/[a-z]/i);
    assert.doesNotMatch(entry.en,/[ก-๙]/);
    assert.doesNotMatch(entry.th+' '+entry.en,/ตอบข้อ\s*[A-Dกขคง]|ตัวเลือก\s*[A-D]\b|correct (?:answer|option) is/i);
  }
  for (const lang of ['th','en']) assert.equal(new Set(Object.values(cards.hints).map(h=>h[lang])).size,expected.length);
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
test('a hint is opt-in, language-aware, non-submitting and dismissible with Escape', async () => {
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
    assert.equal(panel.find('guide-thought').children[1].textContent,entry[locale.slice(0,2)]);
    assert.equal(panel.find('guide-more').attrs.href,'#guidelines/'+entry.topic+'/'+entry.refs[0]);
    slot.onkeydown({key:'Escape'});
    assert.equal(f.document.activeElement,flip);
    assert.ok(panel.hidden && !panel.children.length);
  }
  assert.equal(f.requests.length,2,'reuses both local resources');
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
