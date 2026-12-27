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
  const resultStore = () => { try { return localStorage; } catch { return null; } };
  const temporary = new Map();
  const resetCache = () => {
    temporary.delete(levelKey(subject()));temporary.delete(resultsKey(subject()));
    clearTimeout(syncTimer); lastStats=null;
  };
  const levelStore = () => { try { return localStorage; } catch { return null; } };

  function readJSON(store, key) {
    if (temporary.has(key)) return temporary.get(key);
    try { const raw = store && store.getItem(key); return raw ? JSON.parse(raw) : null; } catch { return null; }
  }
  function writeJSON(store, key, value) {
    try {
      if(store){ store.setItem(key, JSON.stringify(value)); temporary.delete(key); return true; }
    } catch {}
    temporary.set(key,value);
    return false;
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
  let localIndex = null, lastList = null;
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
  const packs = new Map();
  async function fetchSet(id) {
    if (!/^[-A-Za-z0-9_]+$/.test(id)) throw Error('id');
    if(!packs.has(id)){
      const job=getJSON('sets/' + id + '.json').then(key=>{
        if (!key || key.id !== id || !Array.isArray(key.questions)) throw Error('case mismatch');
        return key;
      }).catch(error=>{packs.delete(id);throw error;});
      packs.set(id,job);
    }
    return packs.get(id);
  }
  // Keep the small public practice packs available for the rest of this visit.
  // This never preloads an online session, learner record or remote answer key.
  const localReady = () => localCatalog().then(rows => Promise.allSettled(rows.map(({id}) => fetchSet(id))));
  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }
  // The player only receives question text; correctness and rationale stay in the key until finish.
  function playable(key) {
    const {flashcards, reviewStatus, learningObjectives, ...rest} = key;
    return {
      ...rest,
      questions: key.questions.map(q => ({
        id: q.id, domain: q.domain, stem: q.stem, newInfo: q.newInfo,
        options: shuffle(q.options.map(o => ({key: o.key, text: o.text})))
      }))
    };
  }
  const correctCount = (key, answers) => key.questions.filter((q, i) => q.options.find(o => o.correct)?.key === answers[i]).length;

  async function catalog() {
    localReady().catch(()=>{});
    const [remote, local] = await Promise.allSettled([limit(base.catalog()), localCatalog()]);
    if (remote.status === 'rejected' && local.status === 'rejected') throw remote.reason;
    const seen = new Set(), list = [];
    for (const t of remote.status === 'fulfilled' ? remote.value : []) { seen.add(t.id); list.push({...t, tier: tierOf(t), source: 'remote'}); }
    for (const t of local.status === 'fulfilled' ? local.value : []) if (!seen.has(t.id)) list.push({...t, tier: tierOf(t), source: 'local'});
    list.sort((a, b) => a.order - b.order);
    lastList = list;
    return list;
  }

  function limit(promise,timeout=5200) {
    if(typeof setTimeout!=='function')return promise;
    let timer;
    return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('offline')),timeout);})])
      .finally(()=>clearTimeout(timer));
  }
  function readResults(sub) {
    const key=resultsKey(sub);
    let r=readJSON(resultStore(sub),key);
    if(!r||typeof r!=='object'||Array.isArray(r))r={};
    if(!sub)try{
      const old=JSON.parse(sessionStorage.getItem(key));
      if(old&&typeof old==='object'&&!Array.isArray(old)){
        // An older tab and this device may both hold a first attempt. Preserve the earliest valid one.
        const valid=x=>Array.isArray(x?.answers)&&Number.isFinite(x.at);
        r={...r};
        for(const [id,item] of Object.entries(old)){
          if(!/^[a-zA-Z0-9_-]+$/.test(id)||id==='__proto__'||!valid(item))continue;
          if(!valid(r[id])||item.at<r[id].at)r[id]=item;
        }
        if(writeJSON(resultStore(sub),key,r))sessionStorage.removeItem(key);
      }
    }catch{}
    return r;
  }

  async function openCase(id) {
    if (!(await localIds()).has(id)) {
      const owner=subject();
      const session = await limit(base.openCase(id),12000);
      if(owner!==subject()) throw Error('changed');
      const finish = session.finish;
      return {data: session.data, async finish(answers) {
        if(owner!==subject()) throw Error('changed');
        const result = await limit(finish(answers),16000);
        if(owner!==subject()) throw Error('changed');
        return {...result, levelChange: record(id, result.key, answers, result.first)};
      }};
    }
    const owner = subject();
    const pack=await fetchSet(id), data=playable(pack);
    return {data, reveal(index, pickedKey){
      const q=pack.questions[index], o=q?.options.find(a=>a.key===pickedKey);
      if(!o) throw Error('choice');
      return {correct:!!o.correct,critical:!!o.critical,bestKey:q.options.find(a=>a.correct)?.key,
        options:q.options.map(({key,rationale,correct,critical})=>({key,rationale,correct,critical})),
        explanation:q.explanation,references:q.references};
    }, async finish(answers) {
      if (subject() !== owner) throw Error('changed');
      const key = await fetchSet(id);
      const results = readResults(owner);
      let first = false, persisted = true;
      if (!Array.isArray(results[id]?.answers) || !Number.isFinite(results[id].at)) {
        results[id] = {answers: answers.slice(0, key.questions.length), at: Date.now()};
        first = true;
        persisted = writeJSON(resultStore(owner), resultsKey(owner), results);
      }
      return {first, key, persisted, levelChange: record(id, key, answers, first)};
    }};
  }

  async function history(list) {
    const owner=subject();
    const ids = await localIds();
    const remoteList = list.filter(t => !ids.has(t.id));
    const localList = list.filter(t => ids.has(t.id));
    const remote = remoteList.length ? await limit(base.history(remoteList)).catch(()=>({items:[],remoteFailed:true})) : {items:[]};
    if(subject()!==owner) throw Error('changed');
    const results = readResults(owner);
    const localItems = (await Promise.all(localList.filter(t => results[t.id]).map(async topic => {
      const {answers, at} = results[topic.id];
      if (!Array.isArray(answers) || !Number.isFinite(at)) return null;
      try {
        const clinical = await fetchSet(topic.id);
        const earned = clinical.questions.map((q, i) => q.options.find(o => o.correct).key === answers[i]);
        const stamp = {toMillis: () => at};
        return {topic, clinical, earned, at: stamp, first: stamp};
      } catch { return null; }
    }))).filter(Boolean);
    // Same scoring as spark.js history(), recomputed over remote and local items together.
    const items = [...remote.items, ...localItems];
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
    if(subject()!==owner) throw Error('changed');
    if(!remote.remoteFailed && remoteList.length && localList.length) noteStats(items);
    return {items, xp, level, next, streak, awards, remoteFailed:!!remote.remoteFailed};
  }

  // ---------- difficulty level ----------
  const valid = s => Boolean(s && s.v === 1 && [1, 2, 3].includes(s.level));
  function get() {
    const store = levelStore(), sub = subject();
    const mine = readJSON(store, levelKey(sub));
    if (valid(mine)) return mine;
    return null;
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
  function record(id, key, answers, first) {
    const state = get();
    if (!state || !first || !key || !Array.isArray(key.questions) || !key.questions.length) return null;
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
    save({...state, level: to, source: to === from ? state.source : 'adaptive', at: Date.now(), recent: to === from ? recent : []});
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
  let syncTimer = null, lastStats = null;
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
    if (!state) return; // Don't replace an account level with null if the read is pending or offline.
    const body = {
      v: 1,
      level: state ? state.level : null,
      levelSource: state ? String(state.source || '') : null,
      placement: state && state.placement ? {b: state.placement.b, i: state.placement.i, a: state.placement.a} : null,
      placedAt: state && state.placedAt ? state.placedAt : null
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
  async function syncDown() {
    const sub = subject();
    if (!sub || valid(readJSON(levelStore(), levelKey(sub))) || !window.mcsDatabaseReady) return;
    try {
      const app = await window.mcsDatabaseReady();
      const snap = await app.firestore().doc('mcs_users/' + sub).get({source: 'server'});
      const data = snap.exists ? snap.data() : null;
      if (subject() !== sub || valid(readJSON(levelStore(), levelKey(sub)))) return;
      // Only carry a placement over if the account has no saved level. Never copy guest attempts.
      const guest = readJSON(levelStore(),levelKey(null));
      const stored = [1, 2, 3].includes(data?.level);
      if (!stored && (!valid(guest) || !guest.placement)) return;
      const info = stored ? data : guest;
      writeJSON(levelStore(), levelKey(sub), {v: 1, level: info.level, source: stored?'account':'placement', placement: info.placement || null, placedAt: info.placedAt || null, at: Date.now(), recent: []});
      if (!stored) scheduleSync();
      window.dispatchEvent(new CustomEvent('mcs-level-change', {detail: {level: info.level, fromAccount:true}}));
    } catch { /* not readable yet */ }
  }
  window.addEventListener('mcs-online-state', () => {
    clearTimeout(syncTimer);lastStats=null;
    if (subject()) syncDown();
  });

  window.MCSSpark = Object.freeze({...base, catalog, openCase, history});
  window.MCSLevels = Object.freeze({get, set, resetCache, localReady, clear: () => save(null) && null, tierOf, names, placement, score, recommend});
})();
