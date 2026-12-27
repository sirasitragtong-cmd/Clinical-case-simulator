'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.join(__dirname, '..', 'clinical-practice', name), 'utf8');
const script = read('survey.js');
const html = read('index.html');

// Exercise the optional controller without loading Google or writing a practice result.
function page({enabled = true, modal = true, storage = new Map(), session = new Map(), locale = 'th-TH', subject = null} = {}) {
  let Survey, active, frame;
  const entries = [], listeners = {};
  class Entry {
    firstElementChild = null;
    set innerHTML(value) {
      this.content = value;
      this.firstElementChild = {setAttribute() {}};
    }
    get innerHTML() { return this.content; }
    isConnected = true;
    hasAttribute(name) { return name === 'invite' ? !!this.invite : name === 'menu' && this.menu; }
    getAttribute(name) { return this[name]; }
  }
  class Dialog {
    parts = {'.survey-view': {append: child => { frame = child; }}};
    classList = {add() {}, remove() { frame = null; }};
    querySelector(name) { return this.parts[name] ||= {focus() {}, setAttribute() {}, remove() {}}; }
    setAttribute() {}
    removeAttribute() {}
    showModal() { active = this; this.open = true; }
    remove() { active = frame = null; }
    close() { this.open = false; this.onclose(); }
  }
  const store = map => ({
    getItem: key => map.get(key), setItem: (key, value) => map.set(key, value), removeItem: key => map.delete(key)
  });
  const window = {
    McsLocale: {locale}, HTMLDialogElement: modal ? Dialog : undefined,
    MCSOnlineAccountState: {subject}, localStorage: store(storage), sessionStorage: store(session),
    customElements: {define(tag, cls) { assert.equal(tag, 'mcs-survey'); Survey = cls; }},
    addEventListener(name, fn) { listeners[name] = fn; }
  };
  const document = {
    currentScript: {dataset: {survey: enabled ? 'on' : 'off'}},
    querySelector: selector => selector.includes(':not') && frame ? null : active,
    querySelectorAll: () => entries.filter(entry => entry.isConnected), body: {append() {}},
    createElement: tag => tag === 'dialog' ? new Dialog() : {tag}
  };
  const blank = () => '';
  vm.runInNewContext(script, {window, document, customElements: window.customElements,
    HTMLElement: Entry, queueMicrotask, landscape: blank, glyph: blank, scout: blank});
  return {
    get enabled() { return !!Survey; },
    get popup() { return active; },
    get frame() { return frame; },
    changeUser(subject) { listeners['mcs-online-state']({detail: {subject}}); },
    changed(key) { listeners.storage({key}); },
    navigate() { listeners.hashchange(); },
    async mount(invite = true, menu = false) {
      const entry = new Survey();
      entries.push(entry);
      entry.invite = invite;
      entry.menu = menu;
      entry.connectedCallback();
      await Promise.resolve();
      return entry;
    }
  };
}

test('each completed attempt prompts again after later, close, Escape or reload, without loading Google', async () => {
  const storage = new Map();
  const session = new Map([['mcs.survey.invited.v1', '1']]);
  const tab = page({storage, session});
  await tab.mount(false);
  assert.ok(!tab.popup);
  const review = await tab.mount();
  assert.match(tab.popup.innerHTML, /จบภารกิจแล้ว/);
  assert.doesNotMatch(tab.popup.innerHTML, /forms\.gle|docs\.google|<iframe/);
  assert.ok(!tab.frame);
  tab.popup.querySelector('.light').onclick();
  assert.ok(!tab.popup && !tab.frame);
  assert.match(review.firstElementChild.innerHTML, /ทำแบบประเมิน/);
  await tab.mount();
  tab.popup.querySelector('.survey-close').onclick();
  await tab.mount('placement');
  assert.match(tab.popup.innerHTML, /วัดระดับเสร็จแล้ว/);
  tab.popup.close();
  await tab.mount('competition');
  assert.match(tab.popup.innerHTML, /จบการแข่งขันแล้ว/);
  tab.navigate();
  assert.ok(!tab.popup);
  const reload = page({storage, session});
  await reload.mount();
  assert.ok(reload.popup);
  assert.equal(storage.size, 0);
  assert.equal(session.size, 1);
});

test('only the voluntary action opens the intended form, without case or user fields', async () => {
  for (const locale of ['en-US', 'th-TH']) {
    const tab = page({locale});
    const entry = await tab.mount();
    const lang = locale.slice(0, 2);
    if (lang === 'en') assert.match(tab.popup.innerHTML, /short survey in Thai/);
    tab.popup.querySelector('.primary').onclick();
    assert.match(tab.popup.innerHTML, /href="https:\/\/forms\.gle\/3jrhbo5xE8kQY1qr5" target="_blank" rel="noopener noreferrer"/);
    assert.equal(tab.frame.tag, 'iframe');
    assert.equal(tab.frame.referrerPolicy, 'no-referrer');
    const target = new URL(tab.frame.src);
    assert.equal(target.origin, 'https://docs.google.com');
    assert.equal(target.pathname, '/forms/d/e/1FAIpQLSerAaI9IuwURkszWbAYHn3v5xyBu8KhinxRYUdUmkmv3HoLdQ/viewform');
    assert.deepEqual([...target.searchParams], [['embedded','true'],['hl',lang]]);
    for (let n = 0; n < 5; n++) tab.frame.onload();
    tab.popup.querySelector('.survey-close').onclick();
    assert.ok(!tab.popup && !tab.frame);
    await tab.mount();
    assert.ok(tab.popup, 'page loads do not confirm a submission');
    tab.popup.close();
    entry.firstElementChild.onclick();
    assert.equal(tab.frame.src, target.href);
    entry.disconnectedCallback();
    assert.ok(!tab.popup && !tab.frame);
  }
});

test('menu and form confirmation survive reload, silence every exam and can be undone from the menu', async () => {
  const storage = new Map();
  const tab = page({storage});
  const menu = await tab.mount(false, true);
  assert.match(menu.firstElementChild.title, /แบบประเมิน MCS/);
  assert.ok(!tab.popup && !tab.frame);
  menu.firstElementChild.onclick();
  assert.ok(tab.frame);
  tab.popup.querySelector('.survey-receipt button').onclick();
  assert.match(tab.popup.innerHTML, /ปิดการเตือนแล้ว/);
  assert.ok(!tab.frame);
  tab.popup.close();
  assert.deepEqual([...storage.values()], ['1']);
  assert.match(menu.firstElementChild.title, /ปิดการเตือนแล้ว/);
  const reload = page({storage});
  for (const kind of [true, 'placement', 'competition', false]) {
    assert.ok((await reload.mount(kind)).hidden);
    assert.ok(!reload.popup && !reload.frame);
  }
  const link = await reload.mount(false, true);
  link.firstElementChild.onclick();
  assert.match(reload.popup.innerHTML, /เปิดการเตือนอีกครั้ง/);
  reload.popup.querySelector('.survey-status').onclick();
  assert.ok(!reload.popup);
  assert.equal(storage.size, 0);
  await reload.mount();
  assert.ok(reload.popup);
});

test('past respondents can acknowledge without reopening Google, scoped by player and guest', async () => {
  const storage = new Map();
  const tab = page({storage, subject: 'one'});
  const menu = await tab.mount(false, true);
  await tab.mount();
  tab.popup.querySelector('.survey-status').onclick();
  assert.ok(!tab.frame);
  assert.match(tab.popup.innerHTML, /บัญชีนี้/);
  tab.popup.close();
  await tab.mount();
  assert.ok(!tab.popup);
  tab.changeUser('two');
  await tab.mount();
  assert.ok(tab.popup);
  tab.popup.querySelector('.primary').onclick();
  assert.ok(tab.frame);
  tab.changeUser(null);
  assert.ok(!tab.popup && !tab.frame);
  await tab.mount();
  assert.ok(tab.popup);
  tab.changeUser('one');
  assert.ok(!tab.popup);
  await tab.mount();
  assert.ok(!tab.popup && !menu.hidden);
  assert.equal(storage.size, 1);
  assert.match(menu.firstElementChild.title, /ปิดการเตือนแล้ว/);
});

test('other tabs update the matching prompt and menu without discarding in-progress forms', async () => {
  const storage = new Map(), a = page({storage}), b = page({storage});
  const menu = await a.mount(false, true);
  await a.mount();
  await b.mount();
  b.popup.querySelector('.survey-status').onclick();
  const [key] = storage.keys();
  a.changed('another-player');
  assert.ok(a.popup);
  a.changed(key);
  assert.ok(!a.popup);
  assert.match(menu.firstElementChild.title, /ปิดการเตือนแล้ว/);
  b.popup.querySelector('.survey-status').onclick();
  a.changed(key);
  menu.firstElementChild.onclick();
  assert.ok(a.frame);
  await b.mount();
  b.popup.querySelector('.survey-status').onclick();
  a.changed(key);
  assert.ok(a.frame && a.popup);
  a.popup.close();
  await a.mount();
  assert.ok(!a.popup);
});

test('controller can be disabled and degrades to a link without modal support', async () => {
  assert.equal(page({enabled: false}).enabled, false);
  const fallback = page({modal: false});
  const link = await fallback.mount();
  assert.match(link.innerHTML, /<a href="https:\/\/forms\.gle\//);
  assert.ok(!fallback.popup && !fallback.frame);
});

test('blocked storage falls back to a tab or the page, never treating dismissal as acknowledgement', async () => {
  for (const session of [new Map(), null]) {
    const blocked = page({storage: null, session});
    await blocked.mount();
    blocked.popup.close();
    await blocked.mount();
    assert.ok(blocked.popup);
    blocked.popup.querySelector('.survey-status').onclick();
    assert.match(blocked.popup.innerHTML, session ? /เฉพาะแท็บนี้/ : /โหลดหน้าใหม่/);
    blocked.popup.close();
    await blocked.mount();
    assert.ok(!blocked.popup);
    const reload = page({storage: null, session});
    await reload.mount();
    assert.equal(!!reload.popup, !session);
  }
});

test('daily flashcard invitation appears once, on the fifth distinct reviewed card', () => {
  const study=read('study.js'), player=read('play.js');
  const source=study.slice(study.indexOf('function registerStudy('),study.indexOf('screens.flashcards='));
  const storage = new Map(), inserts=[];
  const vmPage={localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}};
  vmPage.window=vmPage;
  vm.runInNewContext(read('store.js'),vmPage);
  const A={localOnly:()=>false};
  A.survey=vm.runInNewContext(player.slice(player.indexOf('const survey='),player.indexOf('function ensureSurvey'))+'\nsurvey',{A});
  const register=vm.runInNewContext(source+'\nregisterStudy',{A,store:vmPage.MCSStore});
  function review(id) { const invite=register(id); if(invite)inserts.push(invite); }
  ['1', '2', '2', '3', '4'].forEach(review);
  assert.equal(inserts.length, 0);
  review('5');
  assert.equal(inserts.length,1);
  assert.match(inserts[0],/<mcs-survey invite="practice"><\/mcs-survey>/);
  review('5');
  review('6');
  assert.equal(inserts.length, 1);
});

test('timed events prompt once after play, never between rounds or on a visit to a closed event', () => {
  const competition = read('competition.js');
  const code = competition.slice(competition.indexOf('function inviteAfterEvent('), competition.indexOf('function verified('));
  const arenas = ['D', 'S', 'I'], schedule = arenas.map(id => ({id})), blank = () => '';
  const issued = [];
  const fixture = {
    arenas, schedule, live: true, played: false, survey: null, root: {isConnected: true},
    document: {createElement: tag => ({tag, setAttribute(k, v) { this[k] = v; }})},
    main: {append: element => issued.push(element)}, event: {}, reserve: 100, confirmation: '',
    note: blank, lanes: blank, render: blank, actions: blank, limitNote: blank, timer: blank, hhmm: blank,
    button: blank, canRefresh: blank, clearDeadline: blank, canRank: blank, canReview: blank, extra: blank
  };
  const hooks = vm.runInNewContext(code + '\n({waiting,closed})', fixture);
  hooks.closed();
  assert.equal(issued.length, 0);
  fixture.played = true;
  hooks.waiting(schedule[0]);
  hooks.waiting(schedule[1]);
  assert.equal(issued.length, 0);
  hooks.waiting(schedule[2]);
  assert.equal(issued.length, 1);
  assert.equal(issued[0].tag, 'mcs-survey');
  assert.equal(issued[0].invite, 'competition');
  hooks.waiting(schedule[2]);
  hooks.closed();
  hooks.closed();
  assert.equal(issued.length, 1);
  fixture.survey = null;
  hooks.closed(); // Time ran out while this participant was answering.
  assert.equal(issued.length, 2);
});
