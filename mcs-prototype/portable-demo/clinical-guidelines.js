(function () {
  'use strict';

  function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
  }

  function readingLinks(item) {
    const references = new Map();
    for (const form of [item, ...(item.variants || [])]) {
      for (const ref of form.refs || []) {
        let url;
        try { url = new URL(ref.url); } catch { continue; }
        if (url.protocol !== 'https:' || url.username || url.password) continue;
        const label = ref.label || ref.title || url.hostname;
        const key = url.href + '\n' + (ref.locator || '');
        if (!references.has(key)) references.set(key, { url: url.href, label, locator: ref.locator });
      }
    }
    return [...references.values()];
  }

  function topicSection(item) {
    const section = element('details', 'panel');
    const summary = element('summary', '', item.title);
    section.append(summary);
    const list = element('ul', 'clinical-sources');
    for (const ref of readingLinks(item)) {
      const li = element('li');
      const link = element('a', '', ref.label);
      link.href = ref.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      li.append(link);
      if (ref.locator) li.append(document.createTextNode(' · ' + ref.locator));
      list.append(li);
    }
    if (list.childElementCount) section.append(list);
    return section;
  }

  async function render(main, loadCases) {
    const section = element('section', 'guidelines-page');
    const heading = element('div', 'page-head');
    const intro = element('div');
    intro.append(element('h1', '', 'คลังแนวทาง'), element('p', '', 'เลือกหัวข้อเพื่อเปิดแนวทางเวชปฏิบัติและเอกสารกำกับยาที่ใช้ในข้อสอบ'));
    heading.append(intro);
    const status = element('p', 'lede', 'กำลังโหลดแนวทางประกอบเคส…');
    status.setAttribute('role', 'status');
    section.append(heading, status);
    main.replaceChildren(section);
    try {
      const cases = await loadCases();
      if (!section.isConnected) return;
      const topics = cases.filter(item => readingLinks(item).length);
      if (!topics.length) { status.textContent = 'ยังไม่มีแนวทางที่ผูกกับเคสในชุดนี้'; return; }
      const list = element('div', 'tile-list');
      for (const topic of topics) list.append(topicSection(topic));
      status.replaceWith(list);
    } catch {
      if (!section.isConnected) return;
      status.textContent = 'ยังโหลดแนวทางไม่ได้ ';
      const retry = element('button', 'btn light', 'ลองอีกครั้ง');
      retry.type = 'button';
      retry.addEventListener('click', () => render(main, loadCases), { once: true });
      status.append(retry);
    }
  }

  window.MCSGuidelines = Object.freeze({ render });
})();
