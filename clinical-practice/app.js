/* MCS practice site: shell, routes and shared helpers.
   Screens (home.js, play.js, learn.js, library.js, study.js, me.js) register a draw function in App.screens. */
(() => {
'use strict';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const main = $('#main'), account = $('#mcs-online-account'), footer = $('#landing-footer');
const tabs = $('#tabs'), login = $('#central-login'), statusLine = $('#status'), box = $('#confirm');
const copy = window.MCSCopy || {}, art = window.MCSArt, store = window.MCSStore;

// ---------- text ----------
const lang = () => window.McsLocale?.locale === 'en-US' ? 1 : 0;
const pick = pair => Array.isArray(pair) ? pair[lang()] || pair[0] || '' : pair || '';
const fill = (text, vars) => vars ? text.replace(/\{(\w+)\}/g, (all, name) => name in vars ? String(vars[name]) : all) : text;
// A missing key stays visible as the key itself, so a gap shows up in review instead of as an empty button.
const t = (key, vars) => fill(copy[key] ? pick(copy[key]) : key, vars);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const say = (key, vars) => esc(t(key, vars));
const speech = value => /[ก-๛]/.test(String(value)) ? 'th-TH' : 'en-US';
// Case text keeps its own language and is never machine-translated.
const source = value => `<bdi translate="no" lang="${speech(value)}">${esc(value)}</bdi>`;
const number = n => new Intl.NumberFormat('th-TH-u-nu-latn').format(n);
const date = (ms, options = {day: 'numeric', month: 'short'}) =>
  new Intl.DateTimeFormat((lang() ? 'en-GB' : 'th-TH') + '-u-ca-gregory-nu-latn', {timeZone: 'Asia/Bangkok', ...options}).format(ms);

// ---------- pictures ----------
const icon = (name, cls = '') => art.icon(name, cls);
const glyphs = {go: 'next', arrow: 'next', chat: 'ask', check: 'check', cross: 'close', time: 'clock', star: 'star', chev: 'chevron',
  book: 'book', stack: 'card', rx: 'rx', calc: 'calc', bolt: 'quick', flame: 'flame', lock: 'lock', warn: 'warn', clip: 'chart', steth: 'cases'};
// Names the kept modules (headings.js, survey.js, guidelines.js) look up on the page.
window.glyph = name => icon(glyphs[name] || name);
window.sourceText = source;
window.scout = mood => art.scout({celebrate: 'celebrate', study: 'read', ready: 'wave'}[mood] || mood || 'wave');
window.landscape = () => art.scene('shop', {time: 'morning', cls: 'hills'});

const bangkok = ms => new Date(ms + 25200000);
const today = (ms = Date.now()) => Math.floor((ms + 25200000) / 86400000);
const daypart = () => { const h = bangkok(Date.now()).getUTCHours(); return h >= 6 && h < 12 ? 'morning' : h >= 12 && h < 18 ? 'afternoon' : 'night'; };

const caseEntry = id => window.MCSCaseMap?.cases?.[id] || {who: 'man-mid', look: 0, mood: 'worried', place: 'shop', speaker: 'patient', opening: null, first: [], sayTh: {}, feedback: 'each'};
const face = (id, {mood, cls = ''} = {}) => { const c = caseEntry(id); return art.patient(c.who, {look: c.look, mood: mood || c.mood, cls}); };
// The counter scene. The drawings are decoration; only the speech bubble is text.
function room({id, place, bubble = '', queue = [], scout, mood, cls = '', walking = false}) {
  const spot = place || (id ? caseEntry(id).place : 'shop');
  return `<div class="room ${cls}">${art.scene(spot, {time: daypart()})}
    ${queue.length ? `<div class="room-queue">${queue.slice(0, 2).map((q, i) => face(q, {mood: 'neutral', cls: 'q' + i})).join('')}</div>` : ''}
    <div class="room-main${walking ? ' is-walking' : ''}">${scout ? art.scout(scout) : id ? face(id, {mood}) : ''}</div>
    ${art.counter()}<div class="room-say">${bubble}</div></div>`;
}
const bubble = (html, attrs = '') => html ? `<p class="bubble" ${attrs}>${html}</p>` : '';

// ---------- small shared pieces ----------
const levelName = n => t('level.' + n);
const dose = n => `<span class="dose" aria-hidden="true">${[1, 2, 3].map(i => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span>`;
const tier = topic => window.MCSLevels?.tierOf(topic) || topic?.tier || 2;
const heading = topic => (!lang() && window.practiceThaiHeading?.(topic.id)) || (window.practiceHeading ? practiceHeading(topic.id, topic.title) : topic.title);
const typeIcons = {integrated: 'user', prescription_review: 'rx', calculation_drill: 'calc', clinical_skills: 'skill', quick_drill: 'quick'};
const questionsText = n => n === 1 ? t('n.one') : t('n.questions', {n});
const facts = topic => `<ul class="facts">
  <li>${dose(tier(topic))}${esc(levelName(tier(topic)))}</li>
  <li>${icon(typeIcons[topic.caseType] || 'cases')}${esc(questionsText(topic.questionCount))}</li>
  ${topic.minutes ? `<li>${icon('clock')}${say('n.minutes', {n: topic.minutes})}</li>` : ''}</ul>`;
const skillName = id => pick(window.MCSCoach.skills.find(skill => skill.id===id)?.name || [id,id]);
function reasonText(reason = {}) {
  const level = levelName(reason.level || myLevel() || 1);
  switch (reason.code) {
    case 'weak-skill': return t('reason.weak', {skill: skillName(reason.skill), n: reason.right, m: reason.total});
    case 'level-fit': return t('reason.level', {level});
    case 'stretch': return t('reason.stretch', {level});
    case 'step-down': return t('reason.down', {level});
    case 'new-topic': return t('reason.new');
    case 'repeat': return t('reason.repeat');
    case 'all-done': return t('reason.all');
    default: return t('reason.first');
  }
}
const button = (label, act, cls = 'btn primary', extra = '') => `<button type="button" class="${cls}" data-act="${act}" ${extra}>${label}</button>`;
const link = (label, route, cls = 'btn light', extra = '') => `<a class="${cls}" href="#${route}" ${extra}>${label}</a>`;
const wait = (text = t('wait')) => `<div class="wait" role="status" aria-busy="true"><span class="wait-dots" aria-hidden="true"><i></i><i></i><i></i></span>${esc(text)}</div>`;
// An empty or failed screen always says what to do next.
const notice = ({pose = 'think', title, text = '', actions = ''}) => `<section class="notice"><div class="notice-art">${art.scout(pose)}</div>
  <h1>${esc(title)}</h1>${text ? `<p>${esc(text)}</p>` : ''}<div class="notice-actions">${actions}</div></section>`;

function announce(text) { statusLine.textContent = ''; setTimeout(() => { statusLine.textContent = text; }, 10); }

let answer = null, cameFrom = null;
function closeBox(value) { const done = answer; answer = null; if (box.open) box.close(); if (cameFrom?.isConnected) cameFrom.focus({preventScroll: true}); done?.(value); }
$('#no').onclick = () => closeBox(false);
$('#yes').onclick = () => closeBox(true);
box.addEventListener('cancel', e => { e.preventDefault(); closeBox(false); });
// Resolves true only for the confirming button; the safe choice has the focus.
function confirm({title, text = '', yes, no, danger = false}) {
  if (answer) closeBox(false);
  cameFrom = document.activeElement;
  $('#modalTitle').textContent = title;
  $('#modalText').textContent = text;
  $('#yes').textContent = yes;
  $('#no').textContent = no;
  $('#yes').classList.toggle('danger', danger);
  box.showModal();
  $('#no').focus();
  return new Promise(done => { answer = done; });
}

// ---------- data ----------
let topicList = null, topicJob = null, historyData = null, historyJob = null, epoch = 0;
const service = () => { if (!window.MCSSpark) throw Error('service'); return window.MCSSpark; };
function topics(force = false) {
  if (force) topicList = null;
  if (topicList) return Promise.resolve(topicList);
  topicJob ||= Promise.resolve().then(() => service().catalog()).then(list => {
    if (!list.length || list.some(x => !/^[-A-Za-z0-9_]+$/.test(x.id) || !Number.isInteger(x.questionCount))) throw Error('catalog');
    return topicList = list.map(x => ({...x, caseType: x.caseType || 'integrated', skillTags: Array.isArray(x.skillTags) ? x.skillTags : []}));
  }).finally(() => { topicJob = null; });
  return topicJob;
}
// First results only, from this device and the online record. Without a connection the device part still counts.
function history(force = false) {
  if (force) historyData = null;
  if (historyData) return Promise.resolve(historyData);
  const mine = epoch;
  historyJob ||= topics().then(list => service().history(list)).catch(() => ({items: [], xp: 0, streak: 0, awards: [], failed: true, remoteFailed: true}))
    .then(data => { if (mine === epoch && !data.failed && !data.remoteFailed) historyData = data; return data; })
    .finally(() => { historyJob = null; });
  return historyJob;
}
const forget = () => { epoch++; historyData = null; historyJob = null; };
const isOnline = list => list.some(x => x.source === 'remote');
function myLevel() { try { return window.MCSLevels?.get()?.level || null; } catch { return null; } }

let identity = {ready: false, signedIn: false, subject: null};
function accountState(data) {
  const next = {ready: Boolean(data?.ready), signedIn: Boolean(data?.signedIn), subject: data?.subject || null};
  const changed = identity.ready && (identity.signedIn !== next.signedIn || identity.subject !== next.subject);
  const settled = next.ready && !identity.ready;
  identity = next;
  paintLogin();
  if (changed) { forget(); topicList = null; App.cardCase=null; App.quick=null; motion(); }
  if ((changed || settled && next.signedIn) && route.screen) { forget(); show(true, {accountChanged: changed}); }
}

// ---------- routes ----------
const catalogRoutes = new Set(['training', 'topics', 'case-library', 'mcs-catalog-entry', 'library']);
function parse(hash) {
  let name;
  try {name = decodeURIComponent(hash.replace(/^#/, '')).replace(/\?.*$/, '');} catch { return {screen:'home'}; }
  if(window.MCSPreview && /^(competition|online-)/.test(name)) return {screen:'me'};
  if (/^online-(login|account|register|reset)$/.test(name)) return {screen: 'account'};
  if (/^competition(\/|$)/.test(name)) return {screen: 'competition'};
  const guide = /^guidelines(?:\/([a-z0-9_-]+)(?:\/([a-z0-9_-]+))?)?$/i.exec(name);
  if (guide) return {screen: 'guides', topic: guide[1], source: guide[2]};
  if (name === 'training/flashcards') return {screen: 'flashcards'};
  const play = /^training\/([a-z0-9_-]+)$/i.exec(name);
  if (play) return {screen: 'play', id: play[1] === 'alcohol-care' ? 'AWS-001' : play[1]};
  if (catalogRoutes.has(name)) return {screen: 'library'};
  if (name === 'voice') return {screen: 'library', type: 'integrated'};
  if (name === 'progress' || name === 'more') return {screen: 'me'};
  const past = /^progress\/([a-z0-9_-]+)$/i.exec(name);
  if (past) return {screen: 'past', id: past[1]};
  if (['start', 'placement', 'learn', 'review'].includes(name)) return {screen: name};
  return {screen: 'home'};
}
const tabOf = {home: 'play', start: 'play', placement: 'play', library: 'cases', guides: 'know', flashcards: 'know', review: 'know', me: 'me', past: 'me', account: 'me', competition: 'me'};
const tabList = [['play', 'home', 'play'], ['cases', 'library', 'cases'], ['know', 'guidelines', 'book'], ['me', 'progress', 'user']];
const titles = {library: 'nav.cases', guides: 'guides.title', flashcards: 'cards.title', review: 'missed.title', me: 'nav.me', past: 'sum.first', placement: 'placement.title',
  learn: 'learn.title', start: 'start.title', competition: 'me.arena', account: 'account.me', play: 'nav.play'};
let route = {}, version = 0, leave = [], shown = '';

function paintLogin() {
  if (window.MCSPreview){login.hidden=true;return;}
  const text = t(identity.signedIn ? 'account.me' : 'account.in');
  login.href = identity.signedIn ? '#online-account' : '#online-login';
  login.innerHTML = `${icon(identity.signedIn ? 'user' : 'login')}<span>${esc(text)}</span>`;
}
function paintShell() {
  $('#account-note').textContent=pick(store.notes.member);
  footer.textContent=pick(['สำหรับฝึกตัดสินใจเท่านั้น เนื้อหาอยู่ระหว่างรอผู้เชี่ยวชาญตรวจทาน','For practice only. Content is awaiting expert review.']);
  if(window.MCSPreview)footer.textContent=pick(['รุ่นทดลอง เก็บผลไว้ในเครื่องนี้เท่านั้น','Offline preview. Results stay on this device.'])+' '+footer.textContent;
  const now = tabOf[route.screen] || '';
  tabs.setAttribute('aria-label', t('nav.main'));
  tabs.innerHTML = tabList.map(([name, href, pic]) => `<a href="#${href}" data-tab="${name}"${name === now ? ' aria-current="page"' : ''}><span class="tab-ico">${icon(pic)}</span><span>${say('nav.' + name)}</span></a>`).join('');
  $('#skip-content').textContent = t('skip');
  paintLogin();
}
function markTab() {
  const now = tabOf[route.screen] || '';
  for (const a of $$('a[data-tab]', tabs)) if (a.dataset.tab === now) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
}
function setTitle(text) { document.title = (text || t(titles[route.screen] || 'nav.play')) + ' | MCS'; }
// Move reading focus to the new heading; the page itself starts at the top.
function focusPage(target = main) {
  const title = $('h1', target);
  if (title) title.tabIndex = -1;
  (title || target).focus({preventScroll: true});
  window.scrollTo({top: 0, behavior: 'instant'});
}
function cleanup() { for (const fn of leave.splice(0)) try { fn(); } catch { /* a screen may already be gone */ } }

async function show(force = false, note = {}) {
  const next = parse(location.hash), key = location.hash || '#home', first = !route.screen;
  if (!force && key === shown && next.screen !== 'competition') return;
  if (answer) closeBox(false);
  cleanup();
  const from = route.screen;
  route = next; shown = key;
  const stamp = ++version, live = () => stamp === version;
  const isAccount = next.screen === 'account';
  document.body.dataset.screen = next.screen;
  const locale = window.McsLocale;
  // These modules render Thai markup that the selected language pack translates.
  const pack = {account:'account', competition:'competition', guides:'guidelines'}[next.screen];
  const translating = pack && lang() && locale?.load && !locale.packs?.includes(pack);
  main.hidden = isAccount && !translating;
  account.hidden = !isAccount || Boolean(translating);
  $('#account-note').hidden=!isAccount || Boolean(window.MCSPreview);
  main.removeAttribute('data-ready');
  markTab(); setTitle();
  if (translating) {
    main.innerHTML = wait();
    if (!first) focusPage();
    // Share the pending request. On failure, keep the Thai form usable with Retry.
    await locale.load(pack);
    if (!live()) return;
  }
  if (isAccount) {
    main.hidden = true;
    account.hidden = false;
    main.replaceChildren(); main.dataset.ready='1'; focusPage(account); return;
  }
  const ctx = {root: main, live, route: next, from, note, first, onLeave: fn => leave.push(fn), title: setTitle};
  try {
    // Case text and controls must be complete in the chosen language before a case opens.
    const ready = window.McsLocale?.ready?.() ?? true;
    if (ready !== true) { main.innerHTML = wait(); if (!(await ready) || !live()) { if (live()) throw Error('language'); return; } }
    const drawn = App.screens[next.screen](ctx);
    if (!first) focusPage();
    await drawn;
    if (!live()) return;
    main.dataset.ready = '1';
    if (!first && (document.activeElement === main || document.activeElement === document.body)) focusPage();
  } catch (error) {
    if (!live()) return;
    console.warn('MCS screen', next.screen, error?.message);
    main.innerHTML = notice({title: t('page.fail'), actions: button(say('retry'), 'reload-screen') + link(say('home.go'), 'home')});
    main.dataset.ready = '1';
    if (!first) focusPage();
  }
}
function go(name) { if (location.hash === '#' + name) show(true); else location.hash = name; }

const screens = {
  competition(ctx) {
    if (!window.MCSCompetition) throw Error('competition');
    const dispose = window.MCSCompetition.mount(main);
    ctx.onLeave(() => dispose?.());
  }
};
main.addEventListener('click', e => { if (e.target.closest('[data-act="reload-screen"]')) { if (!window.MCSSpark || !window.MCSGuides) location.reload(); else show(true); } });
$('#skip-content').addEventListener('click', e => { e.preventDefault(); focusPage(route.screen === 'account' ? account : main); });
// If a slow part replaces the loading text, keep keyboard focus in that view.
const late = new MutationObserver(list => {
  for (const {target} of list) {
    if (target.hidden || document.activeElement !== target) continue;
    const title = $('h1', target);
    if (title) { title.tabIndex = -1; title.focus({preventScroll: true}); }
  }
});
for (const region of [main, account]) late.observe(region, {childList: true});

// ---------- motion ----------
const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
const still = () => lessMotion.matches || document.documentElement.dataset.motion === 'off';
function motion(value) {
  if (value !== undefined) store.prefs.set('motion', value);
  document.documentElement.dataset.motion = store.prefs.get('motion', 'on') === 'off' ? 'off' : 'on';
}

function start() {
  motion();
  paintShell();
  accountState(window.MCSOnlineAccountState);
  window.addEventListener('mcs-online-state', e => accountState(e.detail));
  window.addEventListener('hashchange', () => show());
  window.addEventListener('mcs:locale', () => {
    paintShell();
    // A language change can cancel a loading screen. Never remount a live form.
    if (main.dataset.ready && ['account','competition'].includes(route.screen)) setTitle();
    else show(true, {language: true});
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && route.screen === 'home' && Number(main.dataset.day) !== today()) show(true); });
  window.addEventListener('pageshow', e => { if (e.persisted) show(true); });
  window.addEventListener('pagehide', cleanup);
  show(true);
}

const App = window.MCSApp = {
  $, $$, main, screens, t, say, pick, fill, esc, source, number, date, lang, icon, art, store, room, bubble, face, caseEntry, dose, facts, tier, heading,
  levelName, skillName, reasonText, typeIcons, questionsText, button, link, wait, notice, announce, confirm, topics, history, forget, isOnline, myLevel, service,
  today, daypart, go, show, focusPage, still, motion, start,
  get identity() { return identity; }, get route() { return route; }
};
})();
