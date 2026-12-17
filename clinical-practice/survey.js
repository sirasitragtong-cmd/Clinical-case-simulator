/* Temporary, voluntary post-quest feedback. No survey response is read or stored by MCS. */
(function () {
  'use strict';
  if (document.currentScript?.dataset.survey !== 'on' || !window.customElements) return;

  const share = 'https://forms.gle/3jrhbo5xE8kQY1qr5';
  const form = 'https://docs.google.com/forms/d/e/1FAIpQLSerAaI9IuwURkszWbAYHn3v5xyBu8KhinxRYUdUmkmv3HoLdQ/viewform';
  const seenKey = 'mcs.survey.invited.v1';
  let invited = false;
  try { invited = sessionStorage.getItem(seenKey) === '1'; } catch { /* Memory only. */ }

  const copy = {
    th: {
      done: 'จบภารกิจแล้ว!',
      question: 'ฝึกกับ MCS เป็นยังไงบ้าง?',
      request: 'ช่วยทำแบบประเมินความพึงพอใจให้เราหน่อยนะ',
      detail: '1–2 นาที · ไม่ต้องใส่ชื่อหรืออีเมล',
      start: 'ทำแบบประเมิน', later: 'ไว้ก่อน', close: 'ปิด',
      title: 'แบบประเมิน MCS', external: 'เปิดในแท็บใหม่', loading: 'กำลังเปิดแบบประเมิน…'
    },
    en: {
      done: 'Quest complete!',
      question: 'How was your practice session?',
      request: 'Help us improve MCS with a short survey in Thai.',
      detail: '1–2 minutes · No name or email needed',
      start: 'Take the survey', later: 'Maybe later', close: 'Close',
      title: 'MCS survey (Thai)', external: 'Open in new tab', loading: 'Loading survey…'
    }
  };
  const language = () => window.McsLocale?.locale === 'en-US' ? 'en' : 'th';
  const popups = typeof window.HTMLDialogElement?.prototype.showModal === 'function';
  const external = label => `<a href="${share}" target="_blank" rel="noopener noreferrer">${label} ${glyph('go')}</a>`;

  // An empty custom element leaves the review usable even if this optional script is missing.
  class Survey extends HTMLElement {
    connectedCallback() {
      this.translate = false;
      this.renderLink();
      // Let the result finish rendering and focus its heading before opening a dialog.
      if (this.hasAttribute('invite') && popups) queueMicrotask(() => {
        if (this.isConnected && !invited) this.open(true);
      });
    }

    disconnectedCallback() {
      this.dialog?.remove();
      this.dialog = null;
    }

    renderLink() {
      const text = copy[language()];
      this.innerHTML = popups
        ? `<button type="button" aria-haspopup="dialog">${glyph('chat')} ${text.start}</button>`
        : external(`${text.start} (${text.external})`);
      if (popups) this.firstElementChild.onclick = () => this.open(false);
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
      };
      const lang = language(), text = copy[lang];
      const close = `<button class="survey-close" type="button" aria-label="${text.close}">${glyph('cross')}</button>`;

      // Do not contact Google until the learner asks. No account, case or score is passed.
      const showForm = () => {
        dialog.classList.add('survey-form');
        dialog.removeAttribute('aria-describedby');
        dialog.innerHTML = `<div class="survey-bar"><h2 id="survey-title" tabindex="-1" autofocus>${text.title}</h2>
          ${external(text.external)}${close}</div>
          <div class="survey-view"><span role="status">${text.loading}</span></div>`;
        dialog.querySelector('.survey-close').onclick = () => dialog.close();
        const frame = document.createElement('iframe');
        frame.title = text.title;
        frame.referrerPolicy = 'no-referrer';
        frame.onload = () => dialog.querySelector('[role="status"]')?.remove();
        frame.src = `${form}?embedded=true&hl=${lang}`;
        dialog.querySelector('.survey-view').append(frame);
        if (dialog.open) dialog.querySelector('h2').focus();
      };

      if (prompt) {
        dialog.setAttribute('aria-describedby', 'survey-ask survey-detail');
        dialog.innerHTML = `<div class="survey-sky" aria-hidden="true">${landscape()}${scout('celebrate')}</div>
          <section class="survey-invite">
            <h2 id="survey-title" tabindex="-1" autofocus>${text.done}</h2>
            <p id="survey-ask">${text.question}<br>${text.request}</p>
            <p id="survey-detail">${glyph('time')} ${text.detail}</p>
            <div class="survey-actions">
              <button class="btn primary" type="button">${glyph('chat')} ${text.start}</button>
              <button class="btn light" type="button">${text.later}</button>
            </div>
          </section>${close}`;
        dialog.querySelector('.hills')?.setAttribute('preserveAspectRatio', 'xMidYMid slice');
        dialog.querySelector('.primary').onclick = showForm;
        dialog.querySelector('.light').onclick = dialog.querySelector('.survey-close').onclick = () => dialog.close();
      } else showForm();

      document.body.append(dialog);
      dialog.showModal();
      invited = true;
      try { sessionStorage.setItem(seenKey, '1'); } catch { /* Still suppress repeats on this page. */ }
    }
  }

  customElements.define('mcs-survey', Survey);
  window.addEventListener('mcs:locale', () => {
    document.querySelectorAll('mcs-survey').forEach(entry => entry.renderLink());
  });
})();
