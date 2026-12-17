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
function page({enabled = true, modal = true, storage = new Map(), locale = 'th-TH'} = {}) {
  let Survey, active, frame;
  class Entry {
    firstElementChild = {};
    isConnected = true;
    hasAttribute(name) { return name === 'invite' && this.invite; }
  }
  class Dialog {
    parts = {'.survey-view': {append: child => { frame = child; }}};
    classList = {add() {}};
    querySelector(name) { return this.parts[name] ||= {focus() {}, setAttribute() {}}; }
    setAttribute() {}
    removeAttribute() {}
    showModal() { active = this; this.open = true; }
    remove() { active = frame = null; }
    close() { this.open = false; this.onclose(); }
  }
  const window = {
    McsLocale: {locale}, HTMLDialogElement: modal ? Dialog : undefined,
    customElements: {define(tag, cls) { assert.equal(tag, 'mcs-survey'); Survey = cls; }},
    addEventListener() {}
  };
  const document = {
    currentScript: {dataset: {survey: enabled ? 'on' : 'off'}},
    querySelector: () => active, body: {append() {}},
    createElement: tag => tag === 'dialog' ? new Dialog() : {tag}
  };
  const sessionStorage = {
    getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value)
  };
  const blank = () => '';
  vm.runInNewContext(script, {window, document, customElements: window.customElements,
    sessionStorage, HTMLElement: Entry, queueMicrotask, landscape: blank, glyph: blank, scout: blank});
  return {
    get enabled() { return !!Survey; },
    get popup() { return active; },
    get frame() { return frame; },
    async mount(invite = true) {
      const entry = new Survey();
      entry.invite = invite;
      entry.connectedCallback();
      await Promise.resolve();
      return entry;
    }
  };
}

test('declining leaves the form unloaded and suppresses repeat prompts, even after reload', async () => {
  const storage = new Map();
  const tab = page({storage});
  await tab.mount(false);
  assert.ok(!tab.popup);
  const review = await tab.mount();
  assert.match(tab.popup.innerHTML, /จบภารกิจแล้ว/);
  assert.doesNotMatch(tab.popup.innerHTML, /forms\.gle|docs\.google|<iframe/);
  assert.ok(!tab.frame);
  tab.popup.querySelector('.light').onclick();
  assert.ok(!tab.popup && !tab.frame);
  assert.match(review.innerHTML, /ทำแบบประเมิน/);
  const reload = page({storage});
  await reload.mount();
  assert.ok(!reload.popup);
  assert.deepEqual([...storage.values()], ['1']);
  const other = page();
  await other.mount();
  assert.ok(other.popup);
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
    tab.popup.querySelector('.survey-close').onclick();
    assert.ok(!tab.popup && !tab.frame);
    entry.firstElementChild.onclick();
    assert.equal(tab.frame.src, target.href);
    entry.disconnectedCallback();
    assert.ok(!tab.popup && !tab.frame);
  }
});

test('controller can be disabled, degrades to a link and handles blocked session storage', async () => {
  assert.equal(page({enabled: false}).enabled, false);
  const fallback = page({modal: false});
  const link = await fallback.mount();
  assert.match(link.innerHTML, /<a href="https:\/\/forms\.gle\//);
  assert.ok(!fallback.popup && !fallback.frame);
  const blocked = page({storage: null});
  await blocked.mount();
  blocked.popup.close();
  await blocked.mount();
  assert.ok(!blocked.popup);
});

test('daily flashcard invitation appears once, on the fifth distinct reviewed card', () => {
  const source = html.slice(html.indexOf('function registerStudy('), html.indexOf("main.addEventListener('click',registerStudy)"));
  const day = {cards: []}, inserts = [];
  const register = vm.runInNewContext(source + '\nregisterStudy', {
    journal(fn) { fn(day); return day; }, glyph() {}, announce() {},
    main: {querySelector: () => inserts.length}
  });
  function review(id) {
    const button = {
      dataset: {studied: id}, getAttribute() {}, setAttribute() {},
      closest: () => ({insertAdjacentHTML(where, markup) { inserts.push(markup); }})
    };
    register({target: {closest: () => button}});
  }
  ['1', '2', '2', '3', '4'].forEach(review);
  assert.equal(inserts.length, 0);
  review('5');
  assert.deepEqual(inserts, ['<mcs-survey invite></mcs-survey>']);
  review('6');
  assert.equal(inserts.length, 1);
});
