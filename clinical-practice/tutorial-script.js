/* A self-contained practice case. Keep it out of the catalogue and all save paths.
   The public case uses plain strings. The key is for the result screen only. */
(() => {
  'use strict';
  const id = 'LEARN-GLASSES';
  const qid = id + '-Q1';

  const title = ['แว่นของน้อง Medi Scout หายไปไหน', 'Where are Medi Scout’s glasses?'];
  const opening = ['พี่ครับ ผมจะอ่านหนังสือต่อ แต่หาแว่นไม่เจอ ช่วยผมหน่อยได้ไหม', 'I want to get back to my book, but I can’t find my glasses. Can you help?'];
  const role = ['ช่วยน้อง Medi Scout หาแว่น', 'Help Medi Scout find the missing glasses.'];
  const rows = [
    {
      label: ['เมื่อกี้อ่านหนังสือเล่มไหน', 'Which book were you reading?'],
      value: ['เล่มที่มีรูปดาวบนปกครับ', 'The one with a star on the cover.']
    },
    {
      label: ['ใช้อะไรคั่นหน้าไว้', 'What did you use as a bookmark?'],
      value: ['ผมหาที่คั่นไม่เจอ เลยใช้แว่นคั่นไว้ครับ', 'I couldn’t find a bookmark, so I used my glasses.']
    }
  ];
  const stem = ['น่าจะเจอแว่นของน้องที่ไหน', 'Where are you most likely to find the glasses?'];
  const options = [
    {
      key: 'A',
      text: ['ในหนังสือปกรูปแมว', 'In the book with a cat on the cover'],
      rationale: ['ถูกแล้วที่ลองหาในหนังสือ แต่น้องอ่านเล่มปกรูปดาว', 'A book is the right idea, but Medi Scout was reading the one with a star.']
    },
    {
      key: 'B',
      text: ['ในลิ้นชัก', 'In the drawer'],
      rationale: ['น้องบอกว่าใช้แว่นคั่นหน้า ลองนึกถึงหนังสือที่อ่านอยู่', 'Medi Scout used the glasses as a bookmark. Think of the book you heard about.']
    },
    {
      key: 'C',
      text: ['ในหนังสือปกรูปดาว', 'In the book with a star on the cover'],
      rationale: ['น้องใช้แว่นคั่นหน้าเล่มที่มีรูปดาวบนปก', 'The glasses marked a page in the book with a star on the cover.']
    },
    {
      key: 'D',
      text: ['ในกระเป๋าเสื้อ', 'In a shirt pocket'],
      rationale: ['น้องใช้แว่นคั่นหนังสือ ไม่มีเบาะแสว่าเก็บเข้ากระเป๋าเสื้อ', 'The glasses were a bookmark. Nothing suggests they went into a shirt pocket.']
    }
  ];
  const bestKey = 'C';
  const explanation = [
    'ถามก่อน แล้วค่อยตัดสินใจ น้องอ่านเล่มปกรูปดาวและใช้แว่นคั่นหน้า แว่นเลยอยู่ในเล่มนั้น',
    'Ask first, then decide. Medi Scout was reading the book with a star and used the glasses as a bookmark. That puts them inside that book.'
  ];

  // Wait for the real control, never for a timer. The player may skip at any step.
  const steps = [
    {
      id: 'meet', screen: 'meet', target: '[data-act="begin"]', wait: 'click',
      text: ['ลองกด “เริ่มซักถาม” รอบนี้ไม่คิดคะแนน', 'Select “Start asking”. This round doesn’t count towards your score.']
    },
    {
      id: 'book', screen: 'ask', target: '[data-act="ask"][data-row="0"]', wait: 'click',
      text: ['ถามน้องก่อนว่าอ่านเล่มไหน', 'Ask which book Medi Scout was reading.']
    },
    {
      id: 'bookmark', screen: 'ask', target: '[data-act="ask"][data-row="1"]', wait: 'click',
      text: ['ลองถามต่อว่าใช้อะไรคั่นหน้า', 'Now ask what Medi Scout used as a bookmark.']
    },
    {
      id: 'ready', screen: 'ask', target: '[data-act="to-decide"]', wait: 'click',
      text: ['ได้สองเบาะแสแล้ว กด “ไปตัดสินใจ”', 'You have both clues. Select “Make a decision”.']
    },
    {
      id: 'decide', screen: 'decide', target: '[data-act="confirm"]', wait: 'click',
      text: ['แว่นอยู่ไหน เลือกแล้วกด “ยืนยันคำตอบ”', 'Choose where to look, then select “Confirm answer”.']
    },
    {
      id: 'result', screen: 'result', target: '[data-act="continue"]', wait: 'click',
      text: ['ดูผลกับเหตุผล แล้วกด “ดูสรุปเคส”', 'Read the result and the reason, then select “See case summary”.']
    },
    {
      id: 'summary', screen: 'summary', target: '[data-act="finish"]', wait: 'click',
      text: ['เจอแล้วครับ! คราวหน้าผมจะใช้ที่คั่นจริง ๆ ขอบคุณนะครับ', 'Found them! I’ll use a real bookmark next time. Thank you!']
    }
  ];

  // Same ids and choice keys in either language. No answer flags in the playable copy.
  function build(lang) {
    const profile = {
      text: opening[lang],
      table: rows.map(row => ({label: row.label[lang], value: row.value[lang]}))
    };
    const data = {
      id, title: title[lang], caseType: 'integrated', estimatedMinutes: 1,
      playerRole: role[lang], patientProfile: profile,
      questions: [{
        id: qid, stem: stem[lang],
        options: options.map(o => ({key: o.key, text: o.text[lang]}))
      }]
    };
    const solution = {
      id: qid, stem: stem[lang], bestKey, explanation: explanation[lang], references: [],
      options: options.map(o => ({
        key: o.key, text: o.text[lang], correct: o.key === bestKey,
        critical: false, rationale: o.rationale[lang]
      }))
    };
    const key = {id, title: title[lang], questions: [solution], flashcards: []};
    return {case: data, key};
  }

  const th = build(0);
  const en = build(1);
  const tutorial = {
    case: th.case, key: th.key, caseEn: en.case, keyEn: en.key, steps
  };
  if (typeof window !== 'undefined') window.MCSTutorial = tutorial;
  if (typeof module !== 'undefined' && module.exports) module.exports = tutorial;
})();
