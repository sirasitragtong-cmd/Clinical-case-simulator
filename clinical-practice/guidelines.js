// Clinical Quest • Public references and optional reading aids for practice.
// Practice IDs live outside the public bibliography. No scoring or database calls here.
(() => {
  'use strict';
  const VERSION = 'g4';
  const pending = new Map();
  function validResource(data, schema) {
    if (data?.schema !== schema) return false;
    const record = value => value && typeof value === 'object' && !Array.isArray(value);
    if (schema === 'mcs-practice-guides/1') {
      return record(data.hints) && Object.keys(data.hints).length > 0 &&
        record(data.placementReview) && record(data.practice);
    }
    const labels = data.labels;
    return labels?.sourceField?.th && Array.isArray(data.sources) && data.sources.length > 0 &&
      data.sources.every(s => s?.sourceId && s.title && labels.tiers?.[s.tier]?.th &&
        Array.isArray(s.links) && s.links.length && s.links.every(link => labels.kinds?.[link?.kind]?.th)) &&
      Array.isArray(data.topics) && data.topics.length > 0 &&
      data.topics.every(topic => topic?.id && topic.topic && Array.isArray(topic.sourceIds));
  }
  function resource(file, schema) {
    if (!pending.has(file)) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 12000);
      const task = fetch('./data/' + file + '.json?v=' + VERSION, {signal:controller.signal})
        .then(response => {
          if (!response.ok) throw Error('Reading unavailable');
          return response.json();
        })
        .then(data => {
          // Evict incomplete responses too, so retry can fetch a fresh copy.
          if (!validResource(data, schema)) throw Error('Unknown reading format');
          return data;
        })
        .catch(error => { pending.delete(file); throw error; })
        .finally(() => clearTimeout(timer));
      pending.set(file, task);
    }
    return pending.get(file);
  }
  async function library() {
    const data = await resource('guideline-library', 'mcs-guideline-library/2');
    if (!data.index) data.index = new Map(data.sources.map(s => [s.sourceId, s]));
    return data;
  }
  const cards = () => resource('guide-cards', 'mcs-practice-guides/1');
  const read = () => Promise.all([library(), cards()]);

  function node(parent, tag, text, cls) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    parent.append(el);
    return el;
  }
  function original(parent, tag, value, cls) {
    const el = node(parent, tag, value, cls);
    el.setAttribute('translate','no');
    el.lang = /[ก-๛]/.test(value) ? 'th-TH' : 'en-US';
    return el;
  }
  function icon(parent, name) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.classList.add('ico');
    const use = document.createElementNS(ns, 'use');
    use.setAttribute('href', '#i-' + name);
    svg.append(use);
    parent.append(svg);
    return svg;
  }
  function button(parent, label, cls) {
    const el = node(parent, 'button', label, cls);
    el.type = 'button';
    return el;
  }
  function safe(value) {
    try {
      if (typeof value !== 'string' || !/^https:\/\/[^\s\\]+$/i.test(value)) return null;
      const url = new URL(value);
      return url.protocol === 'https:' && !url.username && !url.password ? url : null;
    } catch { return null; }
  }
  function newTab(parent, href, label, cls, aria) {
    const a = node(parent, 'a', label, cls);
    a.setAttribute('href', href);
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.setAttribute('aria-label', aria || label + ' (เปิดในแท็บใหม่)');
    icon(a, 'go');
    return a;
  }
  function external(parent, url, label, title) {
    if (!safe(url)) return false;
    const a = newTab(parent, url, title ? label : '', 'guide-link',
      title ? label + ': ' + title + ' (เปิดในแท็บใหม่)' : 'เปิดลิงก์ ' + label + ' ในแท็บใหม่');
    if (!title) a.prepend(original(a, 'span', label));
    return true;
  }
  const types = {
    guideline:'แนวทางเวชปฏิบัติ',consensus:'ฉันทามติ',news:'ข่าว',standard:'มาตรฐาน',
    guidance:'คำแนะนำ',article:'บทความ',dosing:'ขนาดยา',label:'เอกสารกำกับยา',
    summary:'บทสรุป',statement:'แถลงการณ์',manual:'คู่มือ',book:'ตำรา'
  };
  function source(parent, s, labels) {
    const article = node(parent, 'article', null, 'guide-source tier-' + s.tier);
    article.dataset.sourceId = s.sourceId;
    const meta = node(article, 'div', null, 'guide-meta');
    node(meta, 'span', types[s.type] || s.type);
    original(meta, 'small', safe(s.links[0]?.url)?.hostname || '');
    original(article, 'h3', s.title);
    const publisher = node(article, 'p');
    node(publisher, 'span', labels.sourceField.th);
    original(publisher, 'span', ' · ' + [s.org, s.journal].filter(Boolean).join(' · '));
    if (s.edition || s.updated) {
      const edition = node(article, 'p');
      if (s.edition) original(edition, 'span', s.edition);
      if (s.updated) {
        if (s.edition) edition.append(' · ');
        node(edition, 'span', 'ปรับปรุงล่าสุด');
        original(edition, 'span', ' ' + s.updated);
      }
    }
    const links = node(article, 'div', null, 'guide-actions');
    for (const {kind,url} of s.links) external(links, url, labels.kinds[kind].th, s.title);
    return article;
  }

  // Original shelf illustration around the same Medi Scout used in the rest of the app.
  function studyScene(parent, mascot) {
    const scene = node(parent, 'div', null, 'guide-scene');
    scene.setAttribute('aria-hidden','true');
    scene.innerHTML = '<svg viewBox="0 0 380 180" fill="none" class="guide-shelf" focusable="false">' +
      '<circle cx="190" cy="100" r="89" fill="#fff3b9"/>' +
      '<g stroke="#193b53" stroke-linecap="round" stroke-linejoin="round" stroke-width="3">' +
      '<path d="M8 160H375" stroke="#1c7979"/>' +
      '<g transform="translate(20 80)"><rect x="0" y="12" width="19" height="68" rx="3" fill="#9e9af6"/>' +
      '<rect x="19" y="0" width="23" height="80" rx="3" fill="#3fc9ad"/>' +
      '<path d="M42 20l18-6 22 59-19 7z" fill="#ffad89"/>' +
      '<path d="M6 22h7M6 28h7m12-16h11m-11 55h11m16-40 7-2m4 34 8-3" stroke="#fff"/>' +
      '<path d="M26 37h9m-4-4v8" stroke="#164956"/></g>' +
      '<path d="M264 142h78a8 8 0 0 1 0 17h-78z" fill="#8d8df0"/>' +
      '<path d="M278 125h62v17h-62a8 8 0 0 1 0-17z" fill="#ffca54"/>' +
      '<path d="M273 150h64m-56-17h51" stroke="white" stroke-width="5"/>' +
      '<path d="M292 148v18l6-5 6 5v-18z" fill="#ff916b"/>' +
      '<path d="M319 102q-18-6-18-28 16 2 18 28zm1-2q-1-20 20-28-4 25-20 28zm-2-17q-15-28 4-35 12 17-4 35z" fill="#3fc9ad"/>' +
      '<path d="M305 100h31l-5 24h-22z" fill="#ff9e80"/>' +
      '<path class="guide-glint" d="M88 28l4 13 12 4-12 4-4 13-4-13-12-4 12-4zm206 -6 3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#f5b942" stroke-width="2"/>' +
      '</g></svg>' + mascot;
  }

  function practiceLinks(host, sets) {
    if (!sets?.length) return;
    const group = sets.length > 1 ? node(host, 'details', null, 'guide-sets') : host;
    if (group !== host) {
      const summary = node(group, 'summary', 'เลือกชุดฝึก');
      icon(summary, 'chev');
    }
    for (const set of sets) {
      if (!/^[A-Z0-9]+-\d{3}$/.test(set.id)) continue;
      const link = node(group, 'a', null, 'guide-play');
      link.href = '#training/' + set.id;
      icon(link, 'play');
      if (group === host) node(link, 'span', 'ฝึกเคสนี้');
      else original(link, 'span', set.title);
    }
  }
  const normalize = value => String(value).normalize('NFKC').toLowerCase().replace(/[-_.\/]/g,' ').trim();

  async function directory({topicId, sourceId, mascot, glyphFor}) {
    const {sources, topics, labels, index} = await library();
    const room = document.createElement('div');
    room.className = 'guide-room';
    const hero = node(room, 'header', null, 'guide-hero');
    const intro = node(hero, 'div', null, 'guide-intro');
    node(intro, 'h1', 'คลังแนวทางตามหัวข้อ');
    const count = sources.reduce((n,s) => n + s.links.length, 0);
    node(intro, 'p', 'ทั้งหมด ' + topics.length + ' หัวข้อ · ' + index.size + ' แหล่ง · ' + count + ' ลิงก์');
    const search = node(intro, 'div', null, 'guide-search');
    search.insertAdjacentHTML('afterbegin', glyphFor('search'));
    const input = node(search, 'input');
    input.id = 'guide-search';
    input.type = 'search';
    input.autocomplete = 'off';
    input.placeholder = 'ค้นโรค ยา หรือเอกสาร';
    input.setAttribute('aria-label', 'ค้นหาโรค ยา หรือชื่อเอกสาร');
    const clear = button(search, '', 'guide-clear');
    clear.setAttribute('aria-label', 'ล้างคำค้น');
    clear.hidden = true;
    clear.textContent = '×';
    studyScene(hero, mascot);
    const bar = node(room, 'div', null, 'guide-toolbar');
    const filters = node(bar, 'div', null, 'guide-filters');
    filters.setAttribute('role','group');
    filters.setAttribute('aria-label', 'เลือกหมวดแนวทาง');
    for (const [id, label] of [['all','ทั้งหมด'],['care','โรคและการรักษา'],['skills','ทักษะเภสัชกรรม']]) {
      const b = button(filters, label);
      b.dataset.guideFilter = id;
      b.setAttribute('aria-pressed', String(id === 'all'));
    }
    const notice = node(bar, 'div', null, 'guide-notice');
    icon(notice, 'go');
    node(notice, 'span', 'ลิงก์เอกสารเปิดในแท็บใหม่');
    const status = node(room, 'p', '', 'guide-status');
    status.setAttribute('role', 'status');
    const empty = node(room, 'section', null, 'guide-empty');
    icon(empty,'book');
    node(empty,'h2','ไม่พบแนวทางที่ตรงกัน');
    const reset = button(empty, 'แสดงทุกหัวข้อ', 'btn light');
    const body = node(room, 'div', null, 'guide-desk');
    const picker = node(body, 'div', null, 'guide-index');
    picker.setAttribute('aria-label','หัวข้อในคลัง');
    const pane = node(body, 'section', null, 'guide-paper');
    pane.id = 'guide-paper';
    const entries = topics.map(t => {
      const row = button(picker, null, 'guide-topic-pick');
      row.id = 'guide-pick-' + t.id;
      row.dataset.topicId = t.id;
      const badge = node(row, 'span', null, 'guide-index-icon');
      badge.dataset.color = t.tone;
      badge.innerHTML = glyphFor(t.icon);
      const copy = node(row,'span',null,'guide-name');
      original(copy, 'strong', t.topic);
      if (t.th) original(copy, 'small', t.th, 'guide-th');
      const amount = node(row, 'span', null, 'guide-amount');
      node(amount, 'span', 'แหล่งข้อมูล ' + t.sourceIds.length, 'sr');
      node(amount, 'span', t.sourceIds.length).setAttribute('aria-hidden','true');
      icon(row, 'chev');
      const docs = t.sourceIds.map(id => index.get(id)).filter(Boolean);
      const mainText = normalize([t.topic,t.th,t.aliases].flat().join(' '));
      const records = docs.map(s => ({s, text: normalize([s.title,s.org,s.journal,s.edition,s.updated].join(' '))}));
      const keywords = new Set(mainText.split(/\s+/));
      const entry = {t,row,records,mainText,keywords,show:docs};
      row.onclick = () => select(entry, true);
      return entry;
    });

    let group = 'all', selected = entries.find(e => e.t.id === topicId);
    let compact = document.getElementById('main').clientWidth < 760;
    function showPage(entry, pin) {
      pane.replaceChildren();
      const head = node(pane, 'header', null, 'guide-page-top');
      const title = node(head,'div',null,'guide-page-title');
      original(title,'h2', entry.t.topic);
      if (entry.t.th) original(title,'p', entry.t.th,'guide-th');
      const marked = entry.show.find(s => s.sourceId === pin);
      if (marked) {
        node(head,'span','กลับไปทำข้อต่อได้ที่แท็บเดิม','guide-return');
        node(pane,'h3','เอกสารจากหน้าฝึก','guide-section-label');
        source(pane, marked, labels).classList.add('from-practice');
      } else {
        // A missing practice pack must never stop access to the bibliography.
        cards().then(pack => practiceLinks(head, pack.practice?.[entry.t.id])).catch(() => {});
      }
      for (const tier of ['primary','further','archive']) {
        const docs = entry.show.filter(s => s.tier === tier && s !== marked);
        if (!docs.length) continue;
        if (tier !== 'primary' || marked) node(pane, 'h3', labels.tiers[tier].th, 'guide-section-label');
        for (const s of docs) source(pane, s, labels);
      }
      node(pane,'p','บางเว็บไซต์อาจขอให้ยืนยันว่าเป็นผู้ใช้จริงก่อนเปิดเอกสาร','guide-access');
      if (compact) {
        const close = button(pane,'กลับไปเลือกหัวข้อ','guide-fold');
        icon(close,'chev');
        close.onclick = () => {
          select(entry, true);
          entry.row.focus();
          entry.row.scrollIntoView({block:'nearest'});
        };
      }
    }
    function select(entry, user = false, pin = null) {
      selected = compact && user && entry === selected ? null : entry;
      for (const item of entries) {
        const active = item === selected;
        item.row.toggleAttribute('data-active',active);
        item.row.setAttribute(compact ? 'aria-expanded' : 'aria-selected', String(active));
        item.row.tabIndex = compact || active ? 0 : -1;
        if (active) item.row.setAttribute('aria-controls', pane.id);
        else item.row.removeAttribute('aria-controls');
      }
      pane.hidden = !selected;
      if (!selected) { pane.replaceChildren(); return; }
      if (compact) selected.row.after(pane);
      else if (pane.parentElement !== body) body.append(pane);
      pane.setAttribute('aria-labelledby',selected.row.id);
      showPage(selected, pin);
      if (user && room.isConnected) {
        const target = compact ? selected.row : pane;
        const rect = target.getBoundingClientRect();
        if (rect.top < 75 || (compact && rect.top > innerHeight * .42)) target.scrollIntoView({block:'start'});
      }
    }
    function refresh(pin) {
      const words = normalize(input.value).split(/\s+/).filter(Boolean);
      // A known abbreviation such as AF should not match the middle of "safety".
      const exact = words.filter(w => /^[a-z][a-z0-9]{1,3}$/.test(w) &&
        entries.some(e => (group === 'all' || group === e.t.group) && e.keywords.has(w)));
      clear.hidden = !input.value;
      const visible = [];
      for (const entry of entries) {
        const terms = words.filter(w => !entry.mainText.includes(w));
        entry.show = entry.records.filter(doc => terms.every(w => doc.text.includes(w))).map(doc => doc.s);
        entry.row.hidden = !entry.show.length || (group !== 'all' && group !== entry.t.group) ||
          exact.some(w => !entry.keywords.has(w));
        if (!entry.row.hidden) visible.push(entry);
        const amount = entry.row.querySelector('.guide-amount');
        amount.firstElementChild.textContent = 'แหล่งข้อมูล ' + entry.show.length;
        amount.lastElementChild.textContent = entry.show.length;
      }
      status.textContent = words.length || group !== 'all' ? 'พบ ' + visible.length + ' หัวข้อ' : '';
      empty.hidden = visible.length > 0;
      body.hidden = !visible.length;
      const keep = visible.includes(selected) && (!compact || pin || !words.length);
      select(keep ? selected : (!compact || (words.length && visible.length === 1) ? visible[0] : null), false, pin);
      if (!compact && selected) {
        const picked = selected;
        requestAnimationFrame(() => {
          if (!picker.isConnected || picked !== selected) return;
          const rect = picked.row.getBoundingClientRect(), view = picker.getBoundingClientRect();
          if (rect.top < view.top || rect.bottom > view.bottom) picker.scrollTop += rect.top - view.top - 6;
        });
      }
    }
    function layout() {
      room.toggleAttribute('data-compact', compact);
      picker.setAttribute('role', compact ? 'group' : 'tablist');
      if (compact) picker.removeAttribute('aria-orientation');
      else picker.setAttribute('aria-orientation','vertical');
      pane.setAttribute('role',compact ? 'region' : 'tabpanel');
      for (const {row} of entries) {
        row.removeAttribute(compact ? 'aria-selected' : 'aria-expanded');
        if (compact) row.removeAttribute('role');
        else row.setAttribute('role','tab');
      }
    }
    function setGroup(next) {
      group = next;
      for (const b of filters.children) b.setAttribute('aria-pressed', String(b.dataset.guideFilter === next));
      refresh();
    }
    filters.onclick = e => {
      const b = e.target.closest('[data-guide-filter]');
      if (b) setGroup(b.dataset.guideFilter);
    };
    input.oninput = () => refresh();
    clear.onclick = () => { input.value = ''; refresh(); input.focus(); };
    reset.onclick = () => { input.value = ''; setGroup('all'); input.focus(); };
    picker.onkeydown = e => {
      if (compact || !['ArrowUp','ArrowDown','Home','End'].includes(e.key)) return;
      const visible = entries.filter(item => !item.row.hidden);
      if (!visible.length) return;
      e.preventDefault();
      const i = visible.indexOf(selected), n = visible.length;
      const entry = visible[({Home:0,End:n-1,ArrowDown:(i+1)%n,ArrowUp:(i+n-1)%n})[e.key]];
      select(entry, true);
      entry.row.focus({preventScroll:true});
      entry.row.scrollIntoView({block:'nearest'});
    };
    layout();
    refresh(sourceId);
    if (compact && selected && topicId) {
      const start = selected;
      requestAnimationFrame(() => {
        if (start === selected && start.row.isConnected) start.row.scrollIntoView({block:'start'});
      });
    }
    if (window.ResizeObserver) {
      const observer = new ResizeObserver(([event]) => {
        if (!room.isConnected) { observer.disconnect(); return; }
        const narrow = event.contentRect.width < 760;
        if (narrow === compact) return;
        compact = narrow;
        layout();
        refresh(pane.querySelector('.from-practice')?.dataset.sourceId);
      });
      observer.observe(room);
    }
    return room;
  }

  function topicHref(topic, id) {
    return '#guidelines/' + encodeURIComponent(topic) + (id ? '/' + encodeURIComponent(id) : '');
  }
  async function preview(host, caseId) {
    if (!host) return;
    let topic;
    try {
      const pack = await cards();
      topic = Object.keys(pack.practice).find(key => pack.practice[key].some(s => s.id === caseId));
    } catch { /* The complete library can still be opened without the card data. */ }
    if (!host.isConnected) return;
    const a = newTab(host, topic ? topicHref(topic) : '#guidelines',
      topic ? 'แนวทางของชุดนี้' : 'เปิดคลังแนวทาง', 'guide-preview');
    a.prepend(icon(a,'book'));
  }
  const language = () => window.McsLocale?.locale === 'en-US' ? 'en' : 'th';

  // Keep the original document URL in the library. A specific exercise can
  // open a different page of the same PDF without creating a duplicate source.
  function reading(entry, lib) {
    if (!entry || !Array.isArray(entry.refs)) return [];
    const topic = lib.topics.find(t => t.id === entry.topic);
    if (!topic) return [];
    return entry.refs.flatMap((id, i) => {
      const s = lib.index.get(id);
      if (!s || !topic.sourceIds.includes(id)) return [];
      let link = s.links.find(l => safe(l.url));
      if (!link) return [];
      if (i === 0 && link.kind === 'pdf' && Number.isInteger(entry.pdfPage) && entry.pdfPage > 0) {
        const doc = new URL(link.url);
        doc.hash = 'page=' + entry.pdfPage;
        link = {...link, url:doc.href};
      }
      return [{s, link}];
    });
  }
  function related(parent, entry, docs, reviewStatus) {
    const area = node(parent,'div',null,'guide-related');
    const card = parent.classList.contains('guide-clue');
    const location = card && entry.where?.[language()];
    if (location) {
      const detail = node(area,'div',null,'guide-locator');
      icon(detail,'clip');
      original(detail,'span',location);
    }
    for (const {s, link} of docs) {
      const a = newTab(area, link.url, '', 'guide-cite');
      const by = [s.org || s.journal,s.edition].filter(Boolean).join(' · ');
      const concise = card && s.title.length > 55 && by && by.length < s.title.length &&
        !docs.some(d => d.s !== s && d.s.org === s.org);
      const label = concise ? by : s.title;
      a.prepend(original(a, 'span', label));
      if (label !== s.title) {
        a.title = s.title;
        original(a, 'span', ' · ' + s.title, 'sr');
      }
      a.removeAttribute('aria-label');
      node(a,'span','เปิดในแท็บใหม่','sr');
      // Show a second official way to reach the main source when available.
      // A PDF stays optional for devices that only display web pages well.
      if (card && s === docs[0].s) {
        const other = s.links.find(l => l.kind !== link.kind &&
          ['landing','summary','pdf'].includes(l.kind) && safe(l.url));
        if (other) {
          const label = other.kind === 'pdf' ? 'เปิดไฟล์ PDF' : 'หน้าผู้เผยแพร่';
          const alt = newTab(area,other.url,label,'guide-edition');
          alt.removeAttribute('aria-label');
          node(alt,'span','เปิดในแท็บใหม่','sr');
        }
      }
    }
    if (card && reviewStatus === 'pending') {
      node(area,'small','สรุปเพื่อการฝึก · รอผู้เชี่ยวชาญตรวจทาน','guide-review-status');
    }
    const foot = card ? node(area,'div',null,'guide-foot') : area;
    const more = newTab(foot, topicHref(entry.topic, docs[0].s.sourceId), 'ดูหัวข้อนี้ในคลัง', 'guide-more');
    more.prepend(icon(more, 'book'));
    return foot;
  }
  function fallback(slot, retry) {
    slot.replaceChildren();
    const row = node(slot,'div',null,'guide-unavailable');
    if (retry) {
      node(row,'small','โหลดแนวทางไม่ได้ ยังตอบต่อได้');
      button(row,'ลองอีกครั้ง').onclick = retry;
    }
    newTab(row,'#guidelines','เปิดคลังแนวทาง','guide-more');
  }

  function hasRows(entry, lang) {
    const rows = entry?.rows?.[lang];
    return typeof entry?.[lang] === 'string' && entry[lang].trim() &&
      Array.isArray(rows) && rows.length >= 2 && rows.every(pair =>
        Array.isArray(pair) && pair.length === 2 && pair.every(v => typeof v === 'string' && v.trim()));
  }

  // Short series of bands stay in one piece when lines wrap. Explicit logical
  // operators keep the same emphasis in each row, independent of the case.
  function ruleText(row, definition) {
    const points = definition.split(' • ');
    if (points.length > 1) {
      const body = node(row,'dd');
      const list = node(body,'ul',null,'guide-points');
      if (points.every(t => t.length <= 20)) list.setAttribute('data-compact','');
      for (const point of points) original(list,'li',point);
      return;
    }
    const parts = definition.split(/ (และ|หรือ|AND|OR) /);
    if (parts.length === 3) {
      const body = node(row,'dd');
      original(body,'span',parts[0] + ' ');
      original(body,'strong',parts[1],'guide-operator');
      original(body,'span',' ' + parts[2]);
      return;
    }
    original(row,'dd',definition);
  }

  // Static reference content only. The renderer has neither the patient's
  // measurements nor the answer options and never marks a matching row.
  function summary(panel, entry, lang) {
    const clue = node(panel,'div',null,'guide-thought');
    const line = node(clue,'h2',null,'guide-thought-title');
    icon(line,'bolt');
    original(line,'span',entry[lang]);
    const sections = Array.isArray(entry.sections) ? entry.sections : [];
    const short = entry.rows[lang].every(([key, value]) => key.length <= 16 && value.length <= 20);
    let list;
    entry.rows[lang].forEach(([term, definition], i) => {
      const section = sections.find(s => s?.at === i && s[lang]);
      if (section) {
        const heading = node(clue,'h3',null,'guide-section');
        const number = node(heading,'span',String(sections.indexOf(section) + 1),'guide-section-number');
        number.setAttribute('aria-hidden','true');
        original(heading,'span',section[lang]);
        list = null;
      }
      if (!list) {
        list = node(clue,'dl',null,'guide-rules');
        if (short) list.setAttribute('data-short','');
      }
      const row = node(list,'div',null,'guide-rule');
      // Preserve both terms for learners matching Thai labels to English
      // medical terminology. Other parentheses, like units, stay inline.
      const alt = entry.rows.en[i]?.[0];
      const bilingual = lang === 'th' && alt && term.endsWith(' (' + alt + ')');
      const label = original(row,'dt',bilingual ? term.slice(0,-alt.length-3) : term);
      if (bilingual) original(label,'span',alt,'guide-alt');
      ruleText(row,definition);
    });
  }

  // Beginner practice starts with the summary visible. Other callers opt in.
  async function hint(slot, caseId, qid, {expanded = false} = {}) {
    if (!slot) return;
    if (typeof qid !== 'string' || !qid.startsWith(caseId + '-Q')) {
      fallback(slot);
      return;
    }
    slot.setAttribute('aria-busy', 'true');
    const keepFocus = slot.contains(document.activeElement);
    slot.replaceChildren();
    node(slot, 'small', 'กำลังเปิดแหล่งแนวทาง…','guide-loading');
    try {
      const [lib,pack] = await read();
      if (!slot.isConnected) return;
      const entry = pack.hints[qid];
      const docs = reading(entry,lib);
      const lang = language();
      if (!docs.length || !hasRows(entry,'th') || !hasRows(entry,'en') ||
          entry.rows.th.length !== entry.rows.en.length) { fallback(slot); return; }
      const controls = document.createDocumentFragment();
      const row = node(controls,'div',null,'guide-buttons');
      const toggle = button(row, null, 'guide-flip');
      toggle.setAttribute('aria-expanded','false');
      toggle.setAttribute('aria-controls','guide-clue');
      const deck = node(toggle,'span',null,'guide-deck');
      deck.setAttribute('aria-hidden','true');
      icon(deck, 'bolt');
      const caption = node(toggle, 'span', 'เปิดการ์ดสรุป');
      const direct = newTab(row,docs[0].link.url,'อ่านต้นฉบับ','guide-read');
      direct.prepend(icon(direct,'book'));
      const panel = node(controls,'div',null,'guide-clue');
      panel.id = 'guide-clue';
      panel.hidden = true;
      panel.setAttribute('role','region');
      panel.setAttribute('aria-label','สรุปจากแนวทาง');
      const close = () => {
        panel.hidden = true;
        panel.replaceChildren();
        toggle.setAttribute('aria-expanded','false');
        caption.textContent = 'เปิดการ์ดสรุป';
        if (toggle.getBoundingClientRect().top < 76) row.scrollIntoView({block:'start'});
        toggle.focus({preventScroll:true});
      };
      const expand = (scroll) => {
        toggle.setAttribute('aria-expanded','true');
        caption.textContent = 'เก็บการ์ด';
        summary(panel,entry,lang);
        const foot = related(panel,entry,docs,pack.reviewStatus);
        const fold = button(foot,'เก็บการ์ด','guide-fold-summary');
        fold.setAttribute('aria-controls', panel.id);
        icon(fold,'chev');
        fold.onclick = close;
        panel.hidden = false;
        // Opening a hint with the question must not scroll past its stem.
        if (!scroll) return;
        // Keep the sticky confirmation bar clear. For long summaries leave
        // the controls visible and let the whole page scroll normally.
        const work = slot.closest('.q-work');
        const submit = work?.querySelector('.q-submit');
        const limit = Math.min(innerHeight, submit?.getBoundingClientRect().top ?? innerHeight);
        const rect = row.getBoundingClientRect();
        const overflow = rect.bottom + 14 + panel.offsetHeight + 8 - limit;
        // Keep short questions readable above the expanded summary. Long
        // vignettes retain their last few lines without pushing the card away.
        const prompt = work?.querySelector('legend')?.getBoundingClientRect();
        const reserve = Math.max(84, Math.min(limit * .35, rect.top - (prompt?.top ?? rect.top) + 12));
        const available = rect.top - reserve;
        if (overflow > 0 && available > 0) window.scrollBy(0, Math.min(overflow, available));
      };
      toggle.onclick = () => panel.hidden ? expand(true) : close();
      slot.onkeydown = event => {
        if (event.key === 'Escape' && !panel.hidden) close();
      };
      slot.replaceChildren(controls);
      if (expanded && !slot.hidden) expand(false);
      if (keepFocus && document.activeElement === document.body) toggle.focus({preventScroll:true});
    } catch {
      if (slot.isConnected) fallback(slot, () => hint(slot, caseId, qid, {expanded}));
    } finally {
      slot.removeAttribute('aria-busy');
    }
  }
  async function review(host, questions, placement = false) {
    const slots = host.querySelectorAll('[data-guide-review]');
    try {
      const [lib,pack] = await read();
      const mapping = placement ? pack.placementReview : pack.hints;
      slots.forEach((slot,i) => {
        if (!slot.isConnected) return;
        const entry = mapping[questions[i]?.id];
        const docs = reading(entry, lib);
        if (docs.length) related(slot,entry,docs);
        else fallback(slot);
      });
    } catch {
      // The existing citation and feedback always remain available.
      for (const slot of slots) if (slot.isConnected) fallback(slot);
    }
  }

  function references(list,items){
    for(const item of items||[]){
      const li=node(list,'li');
      const value=String(item).replace(/\\&/g,'&');
      const raw=text=>{if(text)original(li,'span',text)};
      let start=0;
      for(const m of value.matchAll(/\[([^\]\n]+)\]\((https:\/\/(?:[^\s()]|\([^\s()]*\))+)\)|https:\/\/[^\s<>"\]]+/gi)){
        raw(value.slice(start,m.index));
        let url=m[2]||m[0].replace(/[.,;:!?]+$/,'');
        if(!m[2])while(url.endsWith(')') && url.split(')').length>url.split('(').length)url=url.slice(0,-1);
        if(!external(li,url,m[1]||url))raw(m[0]);
        else if(!m[2])raw(m[0].slice(url.length));
        start=m.index+m[0].length;
      }
      raw(value.slice(start));
    }
  }
  window.MCSGuides = Object.freeze({directory, references, preview, hint, review});
})();
