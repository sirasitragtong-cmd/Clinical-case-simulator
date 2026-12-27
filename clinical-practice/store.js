/* MCS • store: what this page keeps in the player's own browser. Nothing here talks to the network or the database.
   Every player has separate keys. Reading never writes. When the browser blocks or runs out of storage, a copy in memory keeps the game going
   and the write returns false, so the page can say that it was not saved.
   Keys and formats are those of the page published on 27 Dec 2026, so what players already have is still read. */
(() => {
  'use strict';
  const DAY = 86400000, THAI = 25200000;
  const page = typeof window === 'undefined' ? globalThis : window;
  const subject = () => page.MCSOnlineAccountState?.subject || null;
  const keyOf = (name, sub = subject()) => 'mcs-' + name + ':' + (sub || 'guest');
  const dayOf = ms => Math.floor((ms + THAI) / DAY);

  // ---------- storage that never throws ----------
  const local = () => { try { return localStorage; } catch { return null; } };
  const session = () => { try { return sessionStorage; } catch { return null; } };
  const memory = new Map(); // key -> text that could not be saved; newer than the copy in storage
  const text = (store, key) => { try { return store.getItem(key); } catch { return null; } };
  const parse = value => { try { return JSON.parse(value); } catch { return null; } };
  const read = key => parse(memory.has(key) ? memory.get(key) : text(local(), key));
  function write(key, value) {
    const body = JSON.stringify(value);
    try { local().setItem(key, body); memory.delete(key); return true; } catch { memory.set(key, body); return false; }
  }
  function drop(store, key) {
    try { store.removeItem(key); return store.getItem(key) === null; } catch { return false; }
  }
  const entries = value => value && typeof value === 'object' && !Array.isArray(value) ? Object.entries(value) : [];
  const isId = id => typeof id === 'string' && /^[-A-Za-z0-9_]{1,64}$/.test(id);

  // ---------- finished cases: the first answers are kept for good, later runs only replace the latest one ----------
  // levels.js writes the first answers of the sets in this browser (mcs-local-results). Those of online cases go to mcs-first-practice.
  // Guests used to have results and today's list in the tab only. levels.js moves the results; until then that copy counts too.
  const copies = name => [read(keyOf(name)), subject() ? null : parse(text(session(), keyOf(name)))];
  const marks = earned => Array.isArray(earned) && earned.length && earned.length <= 100 ? earned.map(ok => ok === true) : null;
  const picksOf = list => list.slice(0, 100).map(pick => typeof pick === 'string' ? pick.slice(0, 40) : null);
  function firsts() { // id -> {answers, at, earned or null}; the earliest one wins
    const all = new Map();
    for (const saved of [...copies('local-results'), read(keyOf('first-practice'))]) {
      for (const [id, r] of entries(saved)) {
        if (isId(id) && Array.isArray(r?.answers) && Number.isFinite(r.at) && !(all.get(id)?.at <= r.at)) all.set(id, {answers: picksOf(r.answers), at: r.at, earned: marks(r.earned)});
      }
    }
    return all;
  }
  function latest() { // id -> {picks, earned, at, first}
    const all = new Map();
    for (const [id, r] of entries(read(keyOf('recent-practice')))) {
      const earned = marks(r?.earned);
      if (isId(id) && earned && Number.isFinite(r.at)) all.set(id, {picks: picksOf(earned.map((_, i) => r.picks?.[i])), earned, at: r.at, first: r.first === true});
    }
    return all;
  }
  const results = Object.freeze({
    // Newest first: {id, first, last}, both {earned, picks, at}. first is null when only a later run is known here,
    // and first.earned is null when only its answers are known (history() has the score then).
    list() {
      const first = firsts(), last = latest();
      return [...new Set([...first.keys(), ...last.keys()])].map(id => {
        const f = first.get(id), l = last.get(id), run = l && {earned: l.earned, picks: l.picks, at: l.at};
        const begin = f ? {earned: f.earned || (l?.first ? l.earned : null), picks: f.answers, at: f.at} : l.first ? run : null;
        return {id, first: begin, last: run || begin};
      }).sort((a, b) => b.last.at - a.last.at);
    },
    get(id) { const r = firsts().get(id); return r ? {id, ...r} : null; }, // the first answers, or null
    latest: () => Object.fromEntries(latest()),
    add(entry) {
      const {id} = entry || {}, at = entry?.at ?? Date.now(), earned = marks(entry?.earned);
      if (!isId(id) || !earned || !Number.isFinite(at)) return false;
      const known = firsts().has(id), last = latest(), first = Boolean(entry.first ?? !(known || last.has(id)));
      const picks = picksOf(earned.map((_, i) => entry.picks?.[i])), name = keyOf('first-practice');
      const kept = !first || known || write(name, {...Object.fromEntries(entries(read(name))), [id]: {answers: picks, at, earned}});
      return write(keyOf('recent-practice'), Object.fromEntries(last.set(id, {picks, earned, at, first}))) && kept;
    }
  });

  // ---------- review rounds: {stage, at} for every question that was answered again; coach.js works out the dates ----------
  const isKey = key => typeof key === 'string' && key.length > 0 && key.length <= 80; // '<case id>#<question, from 0>'
  function readReview() {
    const all = new Map();
    for (const [key, r] of entries(read(keyOf('review')))) if (isKey(key) && Number.isInteger(r?.stage) && r.stage >= 0 && Number.isFinite(r.at)) all.set(key, {stage: r.stage, at: r.at});
    return all;
  }
  const review = Object.freeze({
    all: () => Object.fromEntries(readReview()),
    mark(key, ok, now = Date.now()) {
      if (!isKey(key) || !Number.isFinite(now)) return false;
      const name = keyOf('review'), all = readReview(), old = all.get(key) || {stage: 0, at: now}, days = page.MCSCoach?.schedule || [1, 3, 7];
      // Right again before its day, or already remembered: nothing changes. A date from a clock that was wrong does not count.
      const wait = old.stage > days.length || (old.stage > 0 && dayOf(old.at) <= dayOf(now) + 1 && dayOf(now) < dayOf(old.at) + days[old.stage - 1]);
      if (!(ok && wait)) all.set(key, {stage: ok ? old.stage + 1 : 0, at: now});
      else if (!memory.has(name)) return true;
      return write(name, Object.fromEntries(all));
    }
  });

  // ---------- today's list, same key and shape as before: {day, sets, cards} by Thai date ----------
  function readDay(now = Date.now()) {
    const today = {day: dayOf(now), sets: [], cards: []};
    for (const saved of copies('quest-day')) {
      if (saved?.day !== today.day) continue;
      for (const list of ['sets', 'cards']) {
        for (const id of Array.isArray(saved[list]) ? saved[list] : []) if (typeof id === 'string' && !today[list].includes(id)) today[list].push(id);
      }
    }
    return today;
  }
  function addToday(list, id, now) { // gives today's list, with the new entry also when the browser did not save it
    const today = readDay(now);
    if (typeof id !== 'string' || !id) return today;
    if (!today[list].includes(id)) today[list].push(id);
    write(keyOf('quest-day'), today);
    return today;
  }
  const day = Object.freeze({get: readDay, addSet: (id, now) => addToday('sets', id, now), addCard: (id, now) => addToday('cards', id, now)});

  // ---------- one unfinished case ----------
  const isDraft = d => isId(d?.id) && [d.asked, d.picks, d.locked].every(Array.isArray);
  const draft = Object.freeze({
    get() { const d = read(keyOf('draft')); return isDraft(d) ? d : null; },
    set(value) { return isDraft(value) && write(keyOf('draft'), {...value, at: Number.isFinite(value.at) ? value.at : Date.now()}); },
    clear() { const key = keyOf('draft'); memory.delete(key); return drop(local(), key); }
  });

  // ---------- settings: one flat object, for example {"motion":"off","tutorialDone":true} ----------
  const CARRIED = ['motion']; // chosen before signing in on this device, and about the device more than the player
  const prefs = Object.freeze({
    get(name, fallback) {
      const mine = new Map(entries(read(keyOf('prefs'))));
      if (!mine.has(name) && subject() && CARRIED.includes(name)) return new Map(entries(read(keyOf('prefs', null)))).get(name) ?? fallback;
      return mine.get(name) ?? fallback;
    },
    set(name, value) { return write(keyOf('prefs'), Object.fromEntries(new Map(entries(read(keyOf('prefs')))).set(String(name), value))); }
  });

  // ---------- look at and clear this player's data on this device ----------
  // Exact names only. The sign-in keys and the keys of other pages on this address also contain "mcs", so never match by prefix.
  // A member's mcs-level and mcs-user-sync stay: the level belongs to the account, and notes.clear says so.
  const OWN = ['local-results', 'first-practice', 'recent-practice', 'draft', 'prefs', 'quest-day', 'review', 'card-review'];
  function ownKeys(store) {
    const sub = subject(), names = [...OWN, ...(sub ? [] : ['level'])].map(name => keyOf(name, sub));
    const keys = names.filter(key => text(store, key) !== null || (store === local() && memory.has(key)));
    try {
      for (let i = 0; i < store.length; i++) { // the "already sent" mark of survey.js
        const key = store.key(i);
        if (key.startsWith('mcs.survey.') && (sub ? key.endsWith('.member.' + sub) : key.endsWith('.guest') && !key.includes('.member.'))) keys.push(key);
      }
    } catch { /* storage is blocked */ }
    return keys;
  }
  function size(value) {
    let bytes = 0;
    for (const c of value) { const n = c.codePointAt(0); bytes += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4; }
    return bytes;
  }
  function summary() {
    const all = results.list();
    let bytes = 0;
    for (const store of [local(), session()]) {
      for (const k of ownKeys(store)) bytes += size(k + ((store === local() && memory.get(k)) || text(store, k) || ''));
    }
    return {sets: all.length, answers: all.reduce((n, r) => n + (r.first || r.last).picks.length, 0), bytes, reviews: readReview().size, draft: Boolean(draft.get())};
  }
  function clearDevice() {
    const sub = subject();
    let done = true;
    for (const store of [local(), session()]) {
      if (!store) done = false; // cannot look, so do not claim that it is gone
      for (const key of ownKeys(store)) { memory.delete(key); done = drop(store, key) && done; }
    }
    try { page.MCSLevels?.resetCache?.(); } catch { /* levels.js forgets its own copy in memory */ }
    try { page.dispatchEvent(new CustomEvent('mcs-practice-cleared', {detail: {subject: sub}})); } catch { /* not in a page */ }
    return done;
  }

  // ---------- what the player is told; keep these in step with the code above and with levels.js ----------
  const notes = Object.freeze({
    guest: Object.freeze([
      'ผลฝึกของผู้เยี่ยมชมเก็บไว้ในเบราว์เซอร์นี้ คนที่ใช้เครื่องนี้ต่อจะเห็นได้ ถ้าใช้เครื่องร่วมกัน ให้ล้างข้อมูลก่อนเลิกเล่น',
      'Guest progress is kept in this browser, so the next person on this device can see it. On a shared device, clear it before you leave.'
    ]),
    online: Object.freeze([
      'เคสออนไลน์เก็บคำตอบครั้งแรกไว้ในฐานข้อมูลของ MCS ถาวร แก้หรือลบจากเว็บนี้ไม่ได้ ถ้าเล่นแบบผู้เยี่ยมชม ปิดแท็บแล้วอาจเปิดดูผลนี้ไม่ได้อีก',
      'Online cases keep your first answers in the MCS database for good. They can’t be changed or deleted here. As a guest, you may not be able to see them again after you close this tab.'
    ]),
    // "May": levels.js sends these, but the database takes them only after the owner has published the rule for mcs_users.
    member: Object.freeze([
      'ถ้าเข้าสู่ระบบ ระดับ ผลวัดระดับ และจำนวนข้อที่ตอบถูกอาจถูกเก็บไว้กับบัญชีด้วย และผู้ดูแลโครงการจะดูได้',
      'If you sign in, your level, placement result and number of correct answers may also be kept with your account, where project admins can see them.'
    ]),
    clear: Object.freeze([
      'ล้างผลฝึก รอบทบทวน เคสที่ค้างไว้ การตั้งค่าการเล่น และสถานะแบบประเมินของคุณในเบราว์เซอร์นี้ ผู้เยี่ยมชมจะได้เลือกระดับใหม่ด้วย ส่วนผลออนไลน์และระดับของสมาชิกยังอยู่',
      'This clears your practice results, review rounds, unfinished case, play settings and survey status in this browser. Guests also choose a level again. Online results and a member’s level stay.'
    ])
  });

  const api = Object.freeze({subject, results, review, day, draft, prefs, summary, clearDevice, notes});
  if (typeof window !== 'undefined') window.MCSStore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
