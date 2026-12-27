/* MCS • local practice content, placement test and adaptive difficulty.
   Wraps window.MCSSpark without changing spark.js. Local sets live in ./content/ (practice only, never competition). */
(() => {
  'use strict';
  const base = window.MCSSpark;
  if (!base) return;
  const VERSION = 'g4';
  const names = Object.freeze({1: 'พื้นฐาน', 2: 'ปานกลาง', 3: 'ขั้นสูง'});
  const day = ms => Math.floor((ms + 25200000) / 86400000);
  const subject = () => window.MCSOnlineAccountState?.subject || null;
  const resultsKey = sub => 'mcs-local-results:' + (sub || 'guest');
  const levelKey = sub => 'mcs-level:' + (sub || 'guest');
  // Levels and local results stay on this device, for guests too. The page says so and offers MCSStore.clearDevice().
  const levelStore = () => { try { return localStorage; } catch { return null; } };
  // Before 27 Dec 2026 guests kept results for one tab only. readResults moves that copy.
  const tabStore = () => { try { return sessionStorage; } catch { return null; } };
  // What the browser refuses to keep (storage full or blocked) still works until the page closes.
  const unsaved = new Map();

  function readStored(store, key) {
    try { const raw = store && store.getItem(key); return raw ? JSON.parse(raw) : null; } catch { return null; }
  }
  const readUnsaved = key => (unsaved.has(key) ? JSON.parse(unsaved.get(key)) : null);
  const readJSON = (store, key) => (unsaved.has(key) ? readUnsaved(key) : readStored(store, key));
  function writeJSON(store, key, value) {
    const raw = JSON.stringify(value);
    try { store.setItem(key, raw); unsaved.delete(key); return true; } catch { unsaved.set(key, raw); return false; }
  }

  // The database may answer late or never. After the limit the page goes on with what this device has.
  function limited(request, ms = 5200) {
    if (typeof setTimeout !== 'function') return request; // the site's own tests run without timers
    let timer;
    return Promise.race([request, new Promise((_, reject) => { timer = setTimeout(() => reject(Error('offline')), ms); })]).finally(() => clearTimeout(timer));
  }

  function tierOf(t) {
    if (t && [1, 2, 3].includes(t.tier)) return t.tier;
    const level = String(t?.level || '').toLowerCase();
    if (level.includes('advanced') || level.includes('ขั้นสูง')) return 3;
    if (/^(basic|easy|พื้นฐาน)/.test(level)) return 1;
    if (level.includes('medium') || level.includes('intermediate') || level.includes('ปานกลาง')) return 2;
    return 2;
  }

  // ---------- local content pack ----------
  let localIndex = null, lastList = null, remoteSets = null, remoteMissing = false, notDone = null;
  const sets = new Map(), sent = new Map(), tried = new Set();
  function getJSON(path) {
    return fetch('./content/' + path + (path.includes('?') ? '&' : '?') + 'v=' + VERSION).then(r => {
      if (!r.ok) throw Error('content ' + r.status);
      return r.json();
    });
  }
  function localCatalog() {
    if (!localIndex) {
      localIndex = getJSON('index.json').then(j => {
        if (!j || !Array.isArray(j.sets)) throw Error('index');
        return j.sets.filter(t => /^[-A-Za-z0-9_]+$/.test(t.id) && Number.isInteger(t.questionCount));
      }).catch(error => { localIndex = null; throw error; });
    }
    return localIndex;
  }
  async function localIds() {
    try { return new Set((await localCatalog()).map(t => t.id)); } catch { return new Set(); }
  }
  // A set is read once and stays in memory, so an open case can be finished after the connection drops.
  function loadSet(id) {
    if (!/^[-A-Za-z0-9_]+$/.test(id)) return Promise.reject(Error('id'));
    if (!sets.has(id)) {
      sets.set(id, getJSON('sets/' + id + '.json').then(key => {
        if (!key || key.id !== id || !Array.isArray(key.questions)) throw Error('case mismatch');
        return JSON.stringify(key);
      }).catch(error => { sets.delete(id); throw error; }));
    }
    return sets.get(id);
  }
  const fetchSet = id => loadSet(id).then(raw => JSON.parse(raw)); // every caller gets its own copy
  // Reads every local set ahead (static files, not the database), so all of them can be played after the connection drops.
  const localReady = () => localCatalog().then(list => Promise.allSettled(list.map(({id}) => loadSet(id))));
  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }
  // The player only receives question text; correctness and rationale stay in the key until finish, or reveal() in a local set.
  function playable(key) {
    const {flashcards, learningObjectives, reviewStatus, ...rest} = key;
    return {
      ...rest,
      questions: key.questions.map(q => ({
        id: q.id, domain: q.domain, stem: q.stem, newInfo: q.newInfo,
        options: shuffle(q.options.map(o => ({key: o.key, text: o.text})))
      }))
    };
  }
  const correctCount = (key, answers) => key.questions.filter((q, i) => q.options.find(o => o.correct)?.key === answers[i]).length;

  // The online list is kept once it arrives, even after the limit, so trying again does not read the database twice.
  const remoteCatalog = () => (remoteSets ? Promise.resolve(remoteSets) : limited(base.catalog().then(rows => (remoteSets = rows))));
  async function catalog() {
    localReady().catch(() => {});
    const [remote, local] = await Promise.allSettled([remoteCatalog(), localCatalog()]);
    remoteMissing = remote.status === 'rejected';
    if (remoteMissing && local.status === 'rejected') throw remote.reason;
    const seen = new Set(), list = [];
    for (const t of remote.status === 'fulfilled' ? remote.value : []) { seen.add(t.id); list.push({...t, tier: tierOf(t), source: 'remote'}); }
    for (const t of local.status === 'fulfilled' ? local.value : []) if (!seen.has(t.id)) list.push({...t, tier: tierOf(t), source: 'local'});
    list.sort((a, b) => a.order - b.order);
    lastList = list;
    return list;
  }

  // All copies of a player's local results together: stored, not saved yet, and the old guest copy of this tab, which moves to this device.
  // The earliest attempt wins. A damaged record counts as not played, so the case can be played again.
  function readResults(sub) {
    const name = resultsKey(sub), results = {}, old = sub ? null : readStored(tabStore(), name);
    for (const copy of [readStored(levelStore(), name), readUnsaved(name), old]) {
      if (!copy || typeof copy !== 'object') continue;
      for (const [id, r] of Object.entries(copy)) {
        if (r && Array.isArray(r.answers) && Number.isFinite(r.at) && !(results[id]?.at <= r.at)) results[id] = r;
      }
    }
    if (old && writeJSON(levelStore(), name, results)) try { tabStore().removeItem(name); } catch { /* moved again next time; the earliest attempt still wins */ }
    return results;
  }

  // Is this surely the first time? A complete history() knows it. For a guest this browser knows it too: the account of a guest begins in this tab.
  function firstTime(id, sub) {
    if (notDone?.sub === sub) return notDone.ids.delete(id);
    const known = window.MCSStore?.results, isNew = !tried.has(id);
    tried.add(id);
    return isNew && !sub && window.MCSOnlineAccountState?.ready !== false && Boolean(known) && !known.get(id) && !known.latest()[id];
  }

  // The database can save the answers although its reply comes late or never. Sending the same answers again is still the first attempt,
  // and it counts once. When nobody can tell whether the case was done before, the database decides, as before.
  async function finishOnline(id, finish, answers, check, started) {
    const sub = subject(), body = sub + '|' + answers, before = sent.get(id), again = before?.body === body;
    const isNew = firstTime(id, sub), attempt = again ? before : {body};
    if (isNew) sent.set(id, attempt); else if (!again) sent.delete(id);
    const result = await limited(finish(answers).then(reply => {
      check();
      if(subject() !== sub) throw Error('changed');
      const first = reply.first || again;
      attempt.outcome ??= {first, levelChange: record(id, reply.key, answers, first, started)};
      return {...reply, ...attempt.outcome};
    }), 16000);
    if(sent.get(id)===attempt)sent.delete(id); // a later attempt may already be in flight
    return result;
  }

  async function openCase(id) {
    // The sign-in can change while a case is open. Then the answers belong to nobody here, so nothing is sent or saved.
    // Opened before the sign-in state is known: the result belongs to whoever it turns out to be.
    const owner = subject(), known = window.MCSOnlineAccountState?.ready !== false;
    const check = () => { if (known && subject() !== owner) throw Error('changed'); };
    if (!(await localIds()).has(id)) {
      const session = await limited(base.openCase(id), 12000);
      check();
      return {
        data: session.data,
        finish: async (answers, started) => { check(); return finishOnline(id, session.finish, answers, check, started); },
        // A reload between the server commit and its reply leaves a fully locked draft.
        // A prior result supplies its review key. Never submit a second transaction to view it.
        recover(item, answers, started) {
          check();
          const key=item?.clinical, list=session.data.questions;
          if(item?.topic?.id!==id || !key?.questions || key.questions.length!==list.length ||
            !key.questions.every((q,i)=>q.id===list[i].id && q.options.some(o=>o.key===answers[i])))return null;
          const known=window.MCSStore?.results;
          const first=Boolean(Number.isFinite(started) && item.at?.toMillis?.()>=started-5000 &&
            item.matches?.(answers) && !known?.get(id) && !known?.latest()[id]);
          const pending=sent.get(id);
          const outcome={first,levelChange:record(id,key,answers,first,started)};
          if(pending?.body===subject()+'|'+answers){
            pending.outcome ??= outcome;
            sent.delete(id);
          }
          return {key,...outcome};
        }
      };
    }
    const set = await fetchSet(id), locked = new Map();
    return {
      data: playable(set),
      // Explains one answered question. The first pick is locked: asking again or finishing with another answer cannot change it.
      reveal(index, pickedKey) {
        const q = set.questions[index];
        if (!q || !q.options.some(o => o.key === pickedKey)) throw Error('pick');
        if (!locked.has(index)) locked.set(index, pickedKey);
        const picked = q.options.find(o => o.key === locked.get(index));
        return {
          correct: Boolean(picked.correct), critical: Boolean(picked.critical), bestKey: q.options.find(o => o.correct).key,
          options: q.options.map(o => ({key: o.key, rationale: o.rationale, correct: Boolean(o.correct), critical: Boolean(o.critical)})),
          explanation: q.explanation, references: [...(q.references || [])]
        };
      },
      async finish(answers) {
        const key = await fetchSet(id), sub = subject();
        check();
        const final = key.questions.map((q, i) => locked.get(i) ?? answers[i] ?? null);
        const results = readResults(sub), first = !results[id];
        if (first) results[id] = {answers: final, at: Date.now()};
        const persisted = first || unsaved.has(resultsKey(sub)) ? writeJSON(levelStore(), resultsKey(sub), results) : true;
        return {first, persisted, key, levelChange: record(id, key, final, first)};
      }
    };
  }

  async function history(list) {
    const sub = subject(), check = () => { if (subject() !== sub) throw Error('changed'); };
    const ids = await localIds();
    const remoteList = list.filter(t => !ids.has(t.id));
    const localList = list.filter(t => ids.has(t.id));
    // null = the online results cannot be read now. What this device has must still show.
    const remote = remoteList.length ? await limited(base.history(remoteList)).catch(() => null) : remoteMissing ? null : {items: []};
    check();
    if (remote && remoteList.length) notDone = {sub, ids: new Set(remoteList.map(t => t.id).filter(id => !remote.items.some(i => i.topic.id === id)))};
    const results = readResults(sub);
    const localItems = (await Promise.all(localList.filter(t => results[t.id]).map(async topic => {
      const {answers, at} = results[topic.id];
      try {
        const clinical = await fetchSet(topic.id);
        const earned = clinical.questions.map((q, i) => q.options.find(o => o.correct).key === answers[i]);
        const stamp = {toMillis: () => at};
        return {topic, clinical, earned, at: stamp, first: stamp};
      } catch { return null; }
    }))).filter(Boolean);
    check();
    // Same scoring as spark.js history(), recomputed over remote and local items together.
    const items = [...(remote ? remote.items : []), ...localItems];
    const dates = new Set(items.map(i => day(i.at.toMillis())));
    let cursor = day(Date.now()), streak = 0;
    if (!dates.has(cursor)) cursor--;
    while (dates.has(cursor--)) streak++;
    items.sort((a, b) => b.at.toMillis() - a.at.toMillis());
    const outcomes = items.slice().reverse().flatMap(i => i.earned);
    const xp = outcomes.reduce((n, ok) => n + (ok ? 10 : 2), 0);
    let level = 1, next = 100;
    while (xp >= next) { level++; next += 100 + 50 * (level - 1); }
    const awards = [];
    if (items.length) awards.push('ชุดแรก');
    if (streak >= 7) awards.push('ฝึกต่อเนื่อง 7 วัน');
    if (outcomes.map(Number).join('').includes('1111111111')) awards.push('ถูกติดกัน 10 ข้อ');
    if (remote && remoteList.length && localList.length) noteStats(items); // half a picture must not become the account's totals
    return {items, xp, level, next, streak, awards, remoteFailed: !remote};
  }

  // ---------- difficulty level ----------
  const valid = s => Boolean(s && s.v === 1 && [1, 2, 3].includes(s.level));
  function get() {
    const mine = readJSON(levelStore(), levelKey(subject()));
    return valid(mine) ? mine : null;
  }
  function save(state) {
    writeJSON(levelStore(), levelKey(subject()), state);
    scheduleSync();
    window.dispatchEvent(new CustomEvent('mcs-level-change', {detail: {level: state ? state.level : null}}));
    return state;
  }
  function set(level, source = 'manual', placement = null) {
    if (![1, 2, 3].includes(level)) throw Error('level');
    const old = get();
    return save({v: 1, level, source, placement: placement || old?.placement || null, placedAt: placement ? Date.now() : (old?.placedAt || null), at: Date.now(), recent: []});
  }
  function score(questions, answers) {
    const got = {1: 0, 2: 0, 3: 0};
    questions.forEach((q, i) => { if (q.options.find(o => o.correct)?.key === answers[i]) got[q.tier]++; });
    const b = got[1], m = got[2], a = got[3];
    const level = m >= 3 && a >= 3 ? 3 : m >= 3 || (b >= 3 && m >= 2) ? 2 : 1;
    return {b, i: m, a, level};
  }
  async function placement() {
    const pack = await getJSON('placement.json');
    if (!pack || pack.v !== 1 || !Array.isArray(pack.questions)) throw Error('placement');
    return pack;
  }
  // Two first attempts in a row at your level or harder with 80%+ move you up; two at your level or easier under 50% move you down.
  function record(id, key, answers, first, started) {
    const state = get();
    if (!state || !first || !key || !Array.isArray(key.questions) || !key.questions.length) return null;
    // An acknowledgement that arrived after timeout may have applied the level already.
    const receipt=Number.isFinite(started)?id+'@'+started:null;
    if(receipt && state.receipt===receipt)return null;
    const topic = lastList?.find(t => t.id === id);
    const tier = topic ? topic.tier : tierOf(key);
    const pct = correctCount(key, answers) / key.questions.length;
    const recent = [...(Array.isArray(state.recent) ? state.recent : []), {id, tier, pct}].slice(-6);
    const from = state.level;
    const harder = recent.filter(r => r.tier >= from).slice(-2);
    const easier = recent.filter(r => r.tier <= from).slice(-2);
    let to = from;
    if (from < 3 && harder.length === 2 && harder.every(r => r.pct >= 0.8)) to = from + 1;
    else if (from > 1 && easier.length === 2 && easier.every(r => r.pct < 0.5)) to = from - 1;
    const pending = to === from && from < 3 && tier >= from && pct >= 0.8;
    save({...state, ...(receipt ? {receipt} : {}), level: to, source: to === from ? state.source : 'adaptive', at: Date.now(), recent: to === from ? recent : []});
    return {from, to, changed: to !== from, pct, pending};
  }
  function recommend(list, done = new Set()) {
    const state = get();
    const level = state ? state.level : 1;
    const open = list.filter(t => t.caseType === undefined || t.caseType === 'integrated').filter(t => !done.has(t.id));
    const order = [level, level + 1, level - 1, level + 2, level - 2].filter(n => n >= 1 && n <= 3);
    for (const tier of order) {
      const picks = open.filter(t => tierOf(t) === tier);
      if (picks.length) return picks;
    }
    return [];
  }

  // ---------- account sync (best effort; needs the mcs_users rule published by the owner) ----------
  let syncTimer = null, lastStats = null, asking = null; // asking: the member whose account has not answered yet
  function noteStats(items) {
    lastStats = {
      sets: items.length,
      answered: items.reduce((n, i) => n + i.earned.length, 0),
      correct: items.reduce((n, i) => n + i.earned.filter(Boolean).length, 0)
    };
    scheduleSync();
  }
  function scheduleSync() {
    if (!subject()) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(syncUp, 1500);
  }
  async function syncUp() {
    const sub = subject();
    if (!sub || !window.mcsDatabaseReady || !window.firebase) return;
    const state = get();
    if (!state || asking === sub) return; // never put less over the level in the account
    const body = {
      v: 1,
      level: state.level,
      levelSource: String(state.source || ''),
      placement: state.placement ? {b: state.placement.b, i: state.placement.i, a: state.placement.a} : null,
      placedAt: state.placedAt || null
    };
    if (lastStats) Object.assign(body, lastStats);
    const fingerprint = JSON.stringify(body);
    const memo = 'mcs-user-sync:' + sub;
    try { if (sessionStorage.getItem(memo) === fingerprint) return; } catch {}
    try {
      const app = await window.mcsDatabaseReady();
      const user = app.auth().currentUser;
      if (!user || user.uid !== sub || user.isAnonymous) return;
      await app.firestore().doc('mcs_users/' + sub).set({...body, updatedAt: window.firebase.firestore.FieldValue.serverTimestamp()}, {merge: true});
      try { sessionStorage.setItem(memo, fingerprint); } catch {}
    } catch { /* permission-denied until the owner publishes the mcs_users rule; local level still works */ }
  }
  // A member without a level on this device: ask the account once. Until it answers, nothing is sent to it.
  async function syncDown() {
    const sub = subject(), name = levelKey(sub);
    if (!sub || valid(readJSON(levelStore(), name)) || !window.mcsDatabaseReady) return;
    asking = sub;
    let data = null;
    try {
      const app = await window.mcsDatabaseReady();
      const snap = await app.firestore().doc('mcs_users/' + sub).get({source: 'server'});
      data = snap.exists ? snap.data() : null;
    } catch (error) {
      if (error?.code !== 'permission-denied') return; // refused = the rule is not published, so the account has no level
    }
    if (subject() !== sub || asking !== sub) return;
    asking = null;
    // Without a level in the account, a placement test taken as a guest on this device carries over. A level that was only picked does not.
    const stored = [1, 2, 3].includes(data?.level), guest = readJSON(levelStore(), levelKey(null));
    const known = stored ? data : valid(guest) && guest.placement ? guest : null;
    // A level picked while waiting gives way to it. Finished cases and a new placement test do not.
    const mine = readJSON(levelStore(), name), keep = valid(mine) && (mine.source !== 'manual' || Boolean(mine.recent?.length));
    if (known && !keep) {
      writeJSON(levelStore(), name, {v: 1, level: known.level, source: stored ? 'account' : 'placement', placement: known.placement || null, placedAt: known.placedAt || null, at: Date.now(), recent: []});
      window.dispatchEvent(new CustomEvent('mcs-level-change', {detail: {level: known.level, fromAccount: true}}));
    }
    if (!stored || keep || lastStats) scheduleSync();
  }
  window.addEventListener('mcs-online-state', () => {
    clearTimeout(syncTimer); lastStats = null; asking = null;
    if (subject()) syncDown();
  });
  // MCSStore.clearDevice() has emptied the storage: forget what was only in memory too. A member's level belongs to the account.
  function resetCache() {
    sent.clear(); tried.clear(); notDone=null;
    unsaved.delete(resultsKey(subject()));
    if (!subject()) unsaved.delete(levelKey(null));
    clearTimeout(syncTimer); lastStats = null;
  }

  window.MCSSpark = Object.freeze({...base, catalog, openCase, history});
  window.MCSLevels = Object.freeze({get, set, resetCache, localReady, clear: () => save(null) && null, tierOf, names, placement, score, recommend});
})();
