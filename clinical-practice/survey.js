/* Temporary, voluntary feedback. MCS remembers only the learner's own acknowledgement. */
(function () {
  'use strict';
  if (document.currentScript?.dataset.survey !== 'on' || !window.customElements) return;

  const surveyId = '3jrhbo5xE8kQY1qr5';
  const share = 'https://forms.gle/' + surveyId;
  const form = 'https://docs.google.com/forms/d/e/1FAIpQLSerAaI9IuwURkszWbAYHn3v5xyBu8KhinxRYUdUmkmv3HoLdQ/viewform';
  const copy = {
    th: {
      done: 'จบภารกิจแล้ว!', placement: 'วัดระดับเสร็จแล้ว!', competition: 'จบการแข่งขันแล้ว!',
      question: 'ใช้งาน MCS เป็นยังไงบ้าง?',
      request: 'ช่วยทำแบบประเมินความพึงพอใจให้เราหน่อยนะ',
      detail: '1–2 นาที · ไม่ต้องใส่ชื่อหรืออีเมล',
      menu: 'แบบประเมิน MCS', start: 'ทำแบบประเมิน', later: 'ไว้ก่อน', close: 'ปิด',
      title: 'แบบประเมิน MCS', external: 'เปิดในแท็บใหม่', loading: 'กำลังเปิดแบบประเมิน…',
      already: 'เคยส่งแล้ว ไม่ต้องเตือนอีก', confirm: 'ฉันส่งแบบประเมินแล้ว',
      hint: 'เมื่อ Google ยืนยันว่ารับคำตอบแล้ว กดปุ่มนี้เพื่อปิดการเตือน',
      thanks: 'ขอบคุณที่ช่วยพัฒนา MCS', quiet: 'ปิดการเตือนแล้ว',
      member: 'จะไม่เตือนบัญชีนี้อีกเมื่อใช้เบราว์เซอร์นี้',
      guest: 'จะไม่เตือนอีกเมื่อเล่นแบบผู้เยี่ยมชมในเบราว์เซอร์นี้',
      session: 'เบราว์เซอร์จำได้เฉพาะแท็บนี้ จึงอาจเตือนอีกเมื่อเปิดแท็บใหม่',
      page: 'เบราว์เซอร์ไม่ให้บันทึก จึงอาจเตือนอีกเมื่อโหลดหน้าใหม่',
      undo: 'เปิดการเตือนอีกครั้ง', view: 'ดูแบบประเมิน'
    },
    en: {
      done: 'Quest complete!', placement: 'Placement test complete!', competition: 'Event complete!',
      question: 'How was your experience with MCS?',
      request: 'Help us improve MCS with a short survey in Thai.',
      detail: '1–2 minutes · No name or email needed',
      menu: 'MCS survey', start: 'Take the survey', later: 'Maybe later', close: 'Close',
      title: 'MCS survey (Thai)', external: 'Open in new tab', loading: 'Loading survey…',
      already: 'I already submitted it. Stop reminders', confirm: 'I submitted the survey',
      hint: 'Once Google confirms your response, use this button to stop reminders.',
      thanks: 'Thanks for helping improve MCS', quiet: 'Reminders off',
      member: 'You won’t get more reminders for this account in this browser.',
      guest: 'You won’t get more reminders as a guest in this browser.',
      session: 'This browser can only remember your choice in this tab.',
      page: 'Storage is unavailable. Reminders may return when you reload.',
      undo: 'Turn reminders back on', view: 'View survey'
    }
  };
  const language = () => window.McsLocale?.locale === 'en-US' ? 'en' : 'th';
  const popups = typeof window.HTMLDialogElement?.prototype.showModal === 'function';
  const external = label => `<a href="${share}" target="_blank" rel="noopener noreferrer">${label} ${glyph('go')}</a>`;

  // Separate each signed-in player from browser guests. Only '1' is persisted.
  // The old, once-per-tab invitation flag was never evidence of submission.
  const keyFor = account => `mcs.survey.${surveyId}.${account?.subject ? 'member.' + account.subject : 'guest'}`;
  let key = keyFor(window.MCSOnlineAccountState);
  const stores = ['localStorage', 'sessionStorage'];
  const memory = new Map();
  function acknowledgement() {
    if (memory.has(key)) return memory.get(key);
    for (const store of stores) {
      try { if (window[store].getItem(key) === '1') return store; } catch { /* Try the next store. */ }
    }
    return '';
  }
  function refresh() {
    document.querySelectorAll('mcs-survey').forEach(entry => entry.renderLink());
  }
  function remember(done) {
    memory.delete(key);
    let saved = false;
    for (const store of stores) {
      try {
        if (done && !saved) {
          window[store].setItem(key, '1');
          saved = true;
        } else window[store].removeItem(key);
      } catch { /* Restricted browser or quota. */ }
    }
    if (done && !saved) memory.set(key, 'page');
    if (!done && acknowledgement()) memory.set(key, '');
    refresh();
  }

  // The optional element stays empty if the feature is disabled.
  class Survey extends HTMLElement {
    connectedCallback() {
      this.translate = false;
      this.renderLink();
      // A new result is a new opportunity, even after an earlier dismissal.
      if (this.hasAttribute('invite') && this.getAttribute('invite')!=='practice' && popups) queueMicrotask(() => {
        if (this.isConnected && !acknowledgement()) this.open(true);
      });
    }

    disconnectedCallback() {
      this.dialog?.remove();
      this.dialog = null;
    }

    renderLink() {
      const text = copy[language()];
      const menu = this.hasAttribute('menu'), done = !!acknowledgement();
      this.hidden = done && !menu;
      if (this.hidden) return;
      if (!popups) {
        this.innerHTML = external(`${menu ? text.menu : text.start} (${text.external})`);
        if (menu) this.firstElementChild.className = 'nav-link';
        return;
      }
      // Keep the same focus target when a status changes.
      if (!this.firstElementChild) {
        this.innerHTML = '<button type="button" aria-haspopup="dialog"></button>';
        this.firstElementChild.onclick = () => this.open(false);
      }
      const button = this.firstElementChild;
      if (menu) {
        button.className = 'nav-link';
        button.title = text.menu + (done ? ' · ' + text.quiet : '');
        button.setAttribute('aria-label', button.title);
        button.innerHTML = `${glyph('chat')}<span class="nav-label">${text.menu}</span>${done ? `<span class="survey-tick" aria-hidden="true">${glyph('check')}</span>` : ''}`;
      } else {
        button.innerHTML = `${glyph('chat')} ${text.start}`;
        if(this.getAttribute('invite')==='practice'){
          let ack=this.querySelector('[data-act="survey-done"]');
          if(!ack){
            ack=document.createElement('button');ack.type='button';ack.className='text-btn';ack.dataset.act='survey-done';
            ack.onclick=()=>{remember(true);window.MCSApp?.announce(window.MCSApp.t('survey.done'));};
            this.append(ack);
          }
          ack.textContent=window.MCSApp?.t('survey.confirm')||text.confirm;
        }
      }
    }

    open(prompt) {
      if (document.querySelector('dialog[open]')) return;
      const dialog = document.createElement('dialog');
      this.dialog = dialog;
      dialog.className = 'quest-survey';
      dialog.translate = false;
      dialog.setAttribute('aria-labelledby', 'survey-title');
      dialog.onclose = () => {
        dialog.remove();
        if (this.dialog === dialog) this.dialog = null;
        if (this.hidden && this.isConnected && document.activeElement === document.body) {
          document.querySelector('main')?.focus({preventScroll: true});
        }
      };
      const lang = language(), text = copy[lang];
      const close = `<button class="survey-close" type="button" aria-label="${text.close}">${glyph('cross')}</button>`;
      const dismiss = () => dialog.close();
      const acknowledge = () => {
        remember(true);
        showCard(true);
      };

      // Google Forms is cross-origin and multi-page. Loading a page (even a later
      // one) is not a submission receipt. Only a voluntary confirmation counts.
      const showForm = () => {
        dialog.classList.add('survey-form');
        dialog.removeAttribute('aria-describedby');
        dialog.innerHTML = `<div class="survey-bar"><h2 id="survey-title" tabindex="-1" autofocus>${text.title}</h2>
          ${external(text.external)}${close}</div>
          <div class="survey-view"><span role="status">${text.loading}</span></div>
          ${acknowledgement() ? '' : `<div class="survey-receipt">
            <p id="survey-hint">${text.hint}</p>
            <button type="button" class="btn light" aria-describedby="survey-hint">${glyph('check')} ${text.confirm}</button>
          </div>`}`;
        dialog.querySelector('.survey-close').onclick = dismiss;
        const confirm = dialog.querySelector('.survey-receipt button');
        if (confirm) confirm.onclick = acknowledge;
        const frame = document.createElement('iframe');
        frame.title = text.title;
        frame.referrerPolicy = 'no-referrer';
        frame.onload = () => dialog.querySelector('[role="status"]')?.remove();
        frame.src = `${form}?embedded=true&hl=${lang}`;
        dialog.querySelector('.survey-view').append(frame);
        if (dialog.open) dialog.querySelector('h2').focus();
      };

      const showCard = done => {
        const saved = acknowledgement();
        const scope = saved === 'page' ? text.page : saved === 'sessionStorage' ? text.session
          : key.endsWith('.guest') ? text.guest : text.member;
        const kind = this.getAttribute('invite');
        const heading = kind === 'placement' ? text.placement : kind === 'competition' ? text.competition : text.done;
        dialog.classList.remove('survey-form');
        dialog.setAttribute('aria-describedby', 'survey-ask survey-detail');
        dialog.innerHTML = `<div class="survey-sky" aria-hidden="true">${landscape()}${scout('celebrate')}</div>
          <section class="survey-invite">
            <h2 id="survey-title" tabindex="-1" autofocus>${done ? text.thanks : heading}</h2>
            <p id="survey-ask">${done ? scope : `${text.question}<br>${text.request}`}</p>
            <p id="survey-detail">${done ? glyph('check') + text.quiet : glyph('time') + text.detail}</p>
            <div class="survey-actions">
              <button class="btn primary" type="button">${done ? text.close : glyph('chat') + text.start}</button>
              <button class="btn light" type="button">${done ? text.view : text.later}</button>
            </div>
            <button type="button" class="survey-status">${done ? text.undo : text.already}</button>
          </section>${close}`;
        dialog.querySelector('.hills')?.setAttribute('preserveAspectRatio', 'xMidYMid slice');
        dialog.querySelector('.primary').onclick = done ? dismiss : showForm;
        dialog.querySelector('.light').onclick = done ? showForm : dismiss;
        dialog.querySelector('.survey-close').onclick = dismiss;
        dialog.querySelector('.survey-status').onclick = done ? () => { remember(false); dismiss(); } : acknowledge;
        if (dialog.open) dialog.querySelector('h2').focus();
      };

      if (acknowledgement()) showCard(true);
      else if (prompt) showCard(false);
      else showForm();
      document.body.append(dialog);
      dialog.showModal();
    }
  }

  customElements.define('mcs-survey', Survey);
  const closeSurvey = () => document.querySelector('dialog.quest-survey[open]')?.close();
  window.addEventListener('hashchange', closeSurvey);
  window.addEventListener('mcs-practice-cleared', () => remember(false));
  window.addEventListener('mcs:locale', refresh);
  window.addEventListener('mcs-online-state', event => {
    const next = keyFor(event.detail);
    if (next === key) return;
    closeSurvey();
    key = next;
    refresh();
  });
  window.addEventListener('storage', event => {
    if (event.key !== null && event.key !== key) return;
    memory.delete(key);
    // Do not discard an in-progress form if another tab changes the setting.
    document.querySelector('dialog.quest-survey[open]:not(.survey-form)')?.close();
    refresh();
  });
})();
