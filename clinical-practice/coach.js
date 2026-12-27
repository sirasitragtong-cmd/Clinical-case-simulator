/* MCS • coach: which case comes next, skill totals, and the 1-3-7 day review rounds.
   Pure functions: no storage, network, page or randomness. The same input always gives the same answer. */
(() => {
  'use strict';
  const DAY = 86400000, THAI = 25200000;
  const ENOUGH = 4;            // answers in one skill before a percentage is fair
  const GOOD = 80, POOR = 50;  // the same 80% and 50% as the level rules in levels.js
  // Days to wait: after a mistake was corrected, then after each right answer on time. The one after the last wait means it is remembered.
  const schedule = Object.freeze([1, 3, 7]);

  // ---------- skills ----------
  const skills = Object.freeze([
    ['assess', 'การประเมินผู้ป่วย', 'Patient assessment'],
    ['problem', 'การหาปัญหาจากยา', 'Finding drug problems'],
    ['decide', 'การเลือกแนวทางดูแล', 'Choosing treatment'],
    ['calc', 'การคำนวณยา', 'Drug calculations'],
    ['monitor', 'การติดตามและความปลอดภัย', 'Monitoring and safety'],
    ['counsel', 'การให้คำแนะนำและการสื่อสาร', 'Counseling and communication'],
    ['knowledge', 'ความรู้ด้านยา', 'Drug knowledge']
  ].map(([id, th, en]) => Object.freeze({id, name: Object.freeze([th, en])})));

  // The 47 domain names used today, grouped after reading every question.
  const DOMAINS = {
    assess: ['Clinical Assessment', 'OTC'],
    problem: ['Problem Identification and Risk Assessment', 'Problem Identification and Drug Interaction Risk Assessment',
      'Problem Identification and Pharmacokinetic Drug Interaction', 'Prescription and Dispensing Verification', 'Medication Reconciliation',
      'Drug Interaction', 'DDI', 'DRP', 'Adverse Drug Reaction', 'ADR Assessment', 'Herbal Medicine', 'Risk Assessment'],
    decide: ['Therapeutic Decision', 'Therapeutic Decision and Lithium Toxicity Management', 'Therapeutic Decision and Reproductive Medication Safety',
      'Problem Identification and Empirical Antibiotic Selection', 'Problem Identification and Renal Dose Adjustment', 'Special Population',
      'Medication Safety in Lactation', 'Pharmacogenomics and Adverse Drug Reaction Prevention', 'Antimicrobial Stewardship', 'Referral'],
    calc: ['Calculation', 'Therapeutic Decision and Pharmaceutical Calculation', 'Clinical Assessment and Creatinine Clearance Calculation',
      'Therapeutic Decision, Intravenous Dilution and Infusion Rate Calculation', 'Clinical Assessment and Therapeutic Drug Monitoring',
      'Monitoring, Patient Safety and Emergency Pharmaceutical Calculation', 'Basic Pharmacokinetics'],
    monitor: ['Monitoring and Patient Safety', 'ADR Reporting', 'ADR'],
    counsel: ['Counseling', 'Patient Counseling and Medication Administration', 'Medication Error Management and Patient Counseling',
      'Medication Error Management and Prescriber Communication', 'Drug Interaction Management and Prescriber Communication', 'Administration'],
    knowledge: ['Pharmacology', 'Pharmaceutics', 'Pharmaceutics and Drug Storage', 'Herbal Medicine and Pregnancy Safety', 'Drug Information', 'Storage', 'Toxicology']
  };
  // For a domain name added later. First match wins.
  const GUESS = [
    ['calc', /calculat|pharmacokinetic|infusion rate|คำนวณ/], ['counsel', /counsel|communicat|administration|คำแนะนำ|สื่อสาร/],
    ['monitor', /monitor|reporting|ติดตาม/], ['decide', /therap|decision|selection|referral|pregnan|lactation|เลือกยา|ส่งต่อ/],
    ['problem', /problem|interaction|risk|adverse|verification|reconcil|ปัญหา/], ['assess', /assess|triage|ประเมิน/], ['knowledge', /(?:)/]
  ];
  const plain = text => String(text ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
  const byDomain = new Map(Object.entries(DOMAINS).flatMap(([id, names]) => names.map(name => [plain(name), id])));
  const skillOf = domain => byDomain.get(plain(domain)) || GUESS.find(([, words]) => words.test(plain(domain)))[0];

  // ---------- the 37 sets known today: level, then one letter per question in order ----------
  const LETTER = {a: 'assess', p: 'problem', d: 'decide', c: 'calc', m: 'monitor', s: 'counsel', k: 'knowledge'};
  const ONLINE = {
    'HTN-001': '3apdm', 'DM-001': '3apdm', 'ASTH-001': '3apdm', 'COPD-001': '3apdm', 'CELL-001': '3apcm', 'ADR-001': '3apcm', 'BIP-001': '3cpdm',
    'NEO-001': '3adcm', 'EPI-001': '3cpdc', 'CALC-001': '3cdcm', 'AWS-001': '3apdm', 'RXR-001': '3ps', 'RXR-002': '2ps', 'RXR-003': '3ps', 'RXR-004': '3ps',
    'QD-001': '1kksdc', 'QD-002': '3dpkkp', 'QD-003': '2kmpdk', 'QD-004': '2pdkas', 'CD-001': '1ccc', 'CD-002': '2ccc',
    'CS-001': '2ppp', 'CS-002': '2sss', 'CS-003': '2ppp', 'CS-004': '2mkd'
  };
  const LOCAL = {
    'DIAR-001': '1adsms', 'AR-001': '1apdsd', 'DENG-001': '1damss', 'PAIN-001': '1cpdds', 'UTI-001': '1adspm', 'SMK-001': '1adsmp',
    'GOUT-001': '2dpdmp', 'PREG-001': '2pdsdd', 'HP-001': '2dpsmm', 'TB-001': '3dcpmm', 'AF-001': '3cddps', 'HF-001': '3pdpms'
  };
  // Short sets that share one topic. Every other set is a full patient case with its own topic.
  const GROUP = {RXR: 'prescription review', QD: 'quick drill', CD: 'calculation drill', CS: 'clinical skills'};
  const SETS = new Map([ONLINE, LOCAL].flatMap(list => Object.entries(list).map(([id, code]) =>
    [id, {id, tier: Number(code[0]), asks: [...code.slice(1)].map(c => LETTER[c]), local: list === LOCAL}])));

  function mix(caseId) {
    const out = {};
    for (const skill of SETS.get(caseId)?.asks || []) out[skill] = (out[skill] || 0) + 1;
    return out;
  }
  function describe(entry) {
    const set = SETS.get(entry.id), group = GROUP[String(entry.id).split('-')[0]];
    return {
      id: entry.id,
      tier: [1, 2, 3].includes(entry.tier) ? entry.tier : set ? set.tier : 2,
      local: entry.source ? entry.source === 'local' : Boolean(set && set.local),
      whole: entry.caseType ? entry.caseType === 'integrated' : !group,
      topic: group || plain(entry.topic) || (set ? entry.id : plain(entry.title) || entry.id),
      mix: mix(entry.id)
    };
  }

  // ---------- results and skill totals ----------
  function millis(t) {
    const ms = typeof t === 'number' ? t : typeof t?.toMillis === 'function' ? t.toMillis() : t instanceof Date ? t.getTime() : Number(t?.seconds) * 1000;
    return Number.isFinite(ms) ? ms : 0;
  }
  // One row per case, newest first. Only the first attempt counts, so a second copy of a case never changes the totals.
  function results(items) {
    const rows = new Map();
    for (const item of Array.isArray(items) ? items : []) {
      const id = item?.topic?.id || item?.clinical?.id;
      if (!id || !Array.isArray(item.earned) || !item.earned.length) continue;
      const at = millis(item.first ?? item.at);
      if (rows.has(id) && rows.get(id).at <= at) continue;
      const asked = item.clinical?.questions, set = SETS.get(id);
      const right = item.earned.filter(Boolean).length;
      rows.set(id, {id, at, right, total: item.earned.length, earned: item.earned.map(Boolean), topic: item.topic || {id}, asked: asked || [],
        asks: item.earned.map((_, i) => asked?.[i]?.domain ? skillOf(asked[i].domain) : set?.asks[i] || null)});
    }
    return [...rows.values()].sort((a, b) => b.at - a.at);
  }
  // Joins history() with what this browser remembers (MCSStore.results.list()). A guest is new to the database in every tab, and a member can be offline,
  // but the first result of a case still counts. Results that only the browser has come without question text, so there is nothing to review.
  function merge(items, saved) {
    const firsts = new Map((Array.isArray(saved) ? saved : []).filter(s => s?.id && Array.isArray(s.first?.earned)).map(s => [s.id, s.first]));
    const from = ({earned, at}) => ({earned, at: {toMillis: () => at}, first: {toMillis: () => at}});
    const list = (Array.isArray(items) ? items : []).map(item => {
      const id = item?.topic?.id, mine = firsts.get(id);
      firsts.delete(id);
      return mine && mine.at < millis(item.first ?? item.at) && String(mine.earned) !== String(item.earned) ? {...item, ...from(mine)} : item;
    });
    return [...list, ...[...firsts].map(([id, first]) => ({topic: {id}, clinical: null, ...from(first)}))];
  }
  const under = (r, pct) => r.right * 100 < pct * r.total;
  const share = r => r.right / r.total;

  function tally(rows) {
    const list = skills.map(({id}) => ({id, right: 0, total: 0, pct: null}));
    const byId = new Map(list.map(s => [s.id, s]));
    for (const row of rows) row.earned.forEach((ok, i) => { const s = byId.get(row.asks[i]); if (s) { s.total++; if (ok) s.right++; } });
    for (const s of list) if (s.total >= ENOUGH) s.pct = Math.round(100 * share(s));
    return list;
  }
  // Skills under 80%, weakest first. With the same percentage, the one with more answers goes first.
  const weakOf = list => list.filter(s => s.pct !== null && under(s, GOOD)).sort((a, b) => share(a) - share(b) || b.total - a.total);

  function profile(items) {
    const rows = results(items), list = tally(rows), weak = weakOf(list)[0] || null;
    const strong = list.filter(s => s.pct !== null && !under(s, POOR) && (!weak || share(s) > share(weak))).sort((a, b) => share(b) - share(a) || b.total - a.total)[0];
    return {answered: rows.reduce((n, r) => n + r.total, 0), skills: list, weakest: weak && weak.id, strongest: strong ? strong.id : null};
  }

  // ---------- next case ----------
  const idOf = value => typeof value === 'string' ? value : value?.id || value?.topic?.id || null;
  // Full patient cases first, then sets on this device (answers after every question), then the order of the case list.
  const usual = (a, b) => (b.whole - a.whole) || (b.local - a.local) || (a.order - b.order);

  // Takes the most common topic early enough that it never has to appear twice in a row later.
  function spread(list, rest) {
    const count = new Map();
    for (const c of rest) count.set(c.topic, (count.get(c.topic) || 0) + 1);
    const crowded = list.filter(c => count.get(c.topic) > 1 && count.get(c.topic) * 2 >= rest.length);
    return (crowded.length ? crowded : list).slice().sort(usual)[0];
  }

  function next({catalog, items, level, skip = [], last = null} = {}) {
    const cards = [];
    for (const entry of Array.isArray(catalog) ? catalog : []) {
      if (entry?.id && !cards.some(c => c.id === entry.id)) cards.push({...describe(entry), order: cards.length});
    }
    if (!cards.length) return null;
    const here = [1, 2, 3].includes(level) ? level : 1;
    const rows = results(items), done = new Set(rows.map(r => r.id));
    const card = id => cards.find(c => c.id === id);
    // When one source did not load (offline), its sets still count as waiting, so "all done" is never said too early.
    const all = typeof window !== 'undefined' && window.MCSPreview ? [] : [...SETS.values()]; // the offline preview has the local sets only
    const missing = all.filter(s => !card(s.id) && !cards.some(c => c.local === s.local));
    const waiting = tier => [...cards, ...missing].some(c => !done.has(c.id) && (!tier || c.tier === tier));

    const lastId = idOf(last) || rows[0]?.id || null;
    const lastTopic = lastId && (card(lastId) || describe(rows.find(r => r.id === lastId)?.topic || {id: lastId})).topic;
    const open = cards.filter(c => !done.has(c.id));
    // Cases that were swapped away. Once all of them were, a new round starts, without the one that was refused just now.
    const skipped = new Set(), offer = open.length ? open : cards.filter(c => c.id !== lastId);
    for (const id of [...(skip || [])].map(idOf).filter(Boolean)) {
      if (offer.every(c => c.id === id || skipped.has(c.id))) skipped.clear();
      skipped.add(id);
    }

    if (!open.length) {
      // Every set in the list is done: walk through all of them, lowest first score first, so a replay never sticks to one case.
      const score = new Map(rows.map(r => [r.id, r]));
      const left = cards.slice().sort((a, b) => share(score.get(a.id)) - share(score.get(b.id)) || score.get(a.id).at - score.get(b.id).at || a.order - b.order);
      const tour = [];
      while (left.length) {
        const count = topic => left.filter(c => c.topic === topic).length, before = tour[tour.length - 1]?.topic;
        const fits = left.filter(c => c.topic !== before), crowded = fits.find(c => count(c.topic) > 1 && count(c.topic) * 2 >= left.length);
        tour.push(...left.splice(left.indexOf(crowded || fits[0] || left[0]), 1));
      }
      // The walk is a circle, so its two ends should not share a topic either.
      const tail = tour[tour.length - 1], gap = tail.topic === tour[0].topic ? tour.findIndex((c, i) => i && c.topic !== tail.topic && tour[i - 1].topic !== tail.topic) : 0;
      if (gap > 0) tour.splice(gap, 0, tour.pop());
      const from = tour.findIndex(c => c.id === lastId) + 1;
      const queue = [...tour.slice(from), ...tour.slice(0, from)];
      const fresh = queue.filter(c => c.id !== lastId && !skipped.has(c.id));
      const best = fresh.find(c => c.topic !== lastTopic) || fresh[0] || queue[0];
      return {
        id: best.id, reason: {code: waiting() ? 'repeat' : 'all-done'},
        alternatives: fresh.filter(c => c !== best).slice(0, 3).map(c => ({id: c.id, reason: {code: 'repeat'}}))
      };
    }

    const weak = weakOf(tally(rows)), poor = r => Boolean(r) && under(r, POOR);
    const tierOf = r => card(r.id)?.tier || r.topic.tier || SETS.get(r.id)?.tier || here;
    const [newest, second] = rows;
    // The level above yours where you just had a hard time, or 0.
    const hard = !poor(newest) ? 0 : tierOf(newest) > here ? tierOf(newest) : poor(second) && tierOf(second) > here ? tierOf(second) : 0;

    function pick(free, avoid, trained) {
      const pools = [free.filter(c => !avoid.has(c.topic)), free.filter(c => c.topic !== lastTopic), free];
      const pool = pools.find(p => p.length), at = tier => pool.filter(c => c.tier === tier);
      const usualPick = tier => spread(at(tier), free.filter(c => c.tier === tier));
      const training = tier => {
        for (const s of weak) {
          if (trained.has(s.id)) continue;
          const fit = at(tier).filter(c => c.mix[s.id]).sort((a, b) => b.mix[s.id] - a.mix[s.id] || usual(a, b))[0];
          if (fit) return [fit, {code: 'weak-skill', skill: s.id, right: s.right, total: s.total}];
        }
        return null;
      };
      const mine = at(here), patient = mine.filter(c => c.whole).sort(usual)[0];
      if (mine.length) {
        if (!rows.length) return patient ? [patient, {code: 'first', level: here}] : [usualPick(here), {code: 'level-fit', level: here}];
        if (hard && waiting(hard)) return [usualPick(here), {code: 'step-down', level: hard}];
        if (patient && !rows.some(r => tierOf(r) === here)) return [patient, {code: 'level-fit', level: here}];
        return training(here) || [usualPick(here), {code: 'level-fit', level: here}];
      }
      // Nothing left to offer at this level. Only say it is finished when every set of the level is really done.
      const finished = !waiting(here), up = [1, 2, 3].filter(t => t > here), down = [2, 1].filter(t => t < here);
      const ready = newest ? !under(newest, finished ? POOR : GOOD) : true;
      const tier = [...(ready ? [up, down] : [down, up])].flat().find(t => at(t).length);
      if (tier > here && finished) return [usualPick(tier), {code: 'stretch', level: here}];
      return (tier < here && training(tier)) || [usualPick(tier), {code: 'new-topic'}];
    }

    const free = [open.filter(c => !skipped.has(c.id)), open].find(list => list.length);
    const avoid = new Set([lastTopic]), trained = new Set();
    const [best, reason] = pick(free, avoid, trained);
    // Other choices come from the same rules, with another topic and another weak skill each time.
    const alternatives = [];
    let rest = free.filter(c => c !== best), prior = [best, reason];
    while (rest.length && alternatives.length < 3) {
      avoid.add(prior[0].topic);
      if (prior[1].skill) trained.add(prior[1].skill);
      prior = pick(rest, avoid, trained);
      alternatives.push({id: prior[0].id, reason: prior[1]});
      rest = rest.filter(c => c !== prior[0]);
    }
    return {id: best.id, reason, alternatives};
  }

  // ---------- review rounds ----------
  const dayOf = ms => Math.floor((ms + THAI) / DAY);
  // A missed question can be corrected at once. Each right answer on time then gives it a rest of 1, 3 and 7 Thai days,
  // and the next one takes it off the list. A new miss starts over. review = MCSStore.review.all().
  function missed(items, {review = null, now = Date.now()} = {}) {
    const today = dayOf(now), out = [];
    for (const row of results(items)) row.earned.forEach((ok, index) => {
      if (ok || !row.asked[index]) return; // only questions whose text is here, so every entry can be shown
      const key = row.id + '#' + index, saved = review?.[key];
      const stage = Number.isInteger(saved?.stage) && saved.stage > 0 && Number.isFinite(saved.at) ? saved.stage : 0;
      if (stage > schedule.length) return;
      // A date from a clock that was wrong does not hold the question back.
      const due = !stage ? Math.min(row.at, now) : (dayOf(saved.at) > today + 1 ? today : dayOf(saved.at) + schedule[stage - 1]) * DAY - THAI;
      out.push({key, caseId: row.id, index, due, dueNow: due <= now, stage, inDays: Math.max(0, dayOf(due) - today)});
    });
    return out.sort((a, b) => a.due - b.due);
  }

  // ---------- a case for one skill that the player picked ----------
  // The unfinished one first, then one that was not done yet, as near to the level as possible.
  function forSkill({skill, catalog, items, level, last = null, draftId = null, online = true} = {}) {
    if (!skills.some(s => s.id === skill)) return null;
    const here = [1, 2, 3].includes(level) ? level : 1, done = new Set((Array.isArray(items) ? items : []).map(item => item?.topic?.id));
    const fits = (Array.isArray(catalog) ? catalog : []).filter(c => c?.id && (online || c.source === 'local') && mix(c.id)[skill]);
    if (!fits.length) return null;
    const open = fits.find(c => c.id === draftId), fresh = fits.filter(c => !done.has(c.id)), list = fresh.length ? fresh : fits;
    const far = c => Math.abs(describe(c).tier - here), least = Math.min(...list.map(far));
    const id = open ? open.id : next({catalog: list.filter(c => far(c) === least), items, level: here, last}).id;
    return {id, count: mix(id)[skill], resume: Boolean(open), replay: !open && done.has(id)};
  }

  const api = Object.freeze({skills, skillOf, mix, merge, profile, next, missed, forSkill, schedule});
  if (typeof window !== 'undefined') window.MCSCoach = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
