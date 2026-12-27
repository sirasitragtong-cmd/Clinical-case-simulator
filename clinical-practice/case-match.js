/* Match a question to existing chart rows, never generate a patient answer. */
(() => {
  'use strict';
  const map=typeof window==='undefined'?require('./casemap.js'):window.MCSCaseMap;
  const {labels,cases}=map;
  const list = text => [...new Set(text.split(';').map(word => word.trim()).filter(Boolean))];
  const DUR = 'เป็นมานาน;เป็นมานานแค่ไหน;เป็นมานานเท่าไร;เป็นมากี่วัน;เป็นมากี่เดือน;เป็นมากี่;เป็นมาตั้งแต่;กี่วันแล้ว;นานแค่ไหน;นานหรือยัง;มานานเท่าไร;มากี่ชั่วโมง;มากี่วัน;มากี่สัปดาห์;มากี่อาทิตย์;มากี่เดือน;มากี่ปี;ตั้งแต่เมื่อ;เริ่มเมื่อ;เริ่มตั้งแต่;เริ่มเป็น;เริ่มมีอาการ;how long;since when;when did it start';
  const SYM = 'อาการ;มีอาการ;มีอาการอะไร;อาการเป็นยังไง;อาการเป็นอย่างไร;symptom;symptoms';
  const CHIEF = 'เป็นอะไรมา;มาเรื่องอะไร;มาทำอะไร;มาทำไม;เป็นยังไงบ้าง;เป็นอย่างไรบ้าง;ไม่สบาย;ให้ช่วยอะไร;มีอะไรให้ช่วย;สวัสดี;what brings you;how do you feel;how are you feeling;how are you;how can i help;what happened;hello';
  const FREQ = 'บ่อยแค่ไหน;เป็นบ่อย;บ่อยไหม;กี่วันต่อสัปดาห์;สัปดาห์ละกี่;อาทิตย์ละกี่;ถี่แค่ไหน;how often;how many days a week';
  const LAB = 'ผลเลือด;ผลตรวจเลือด;ผลแล็บ;ผลแลป;ผลแลบ;ค่าแล็บ;blood test;lab result';
  const TOPICS = [
    'ปวดหัว;ไมเกรน;headache;migraine',
    'เวียนหัว;มึนหัว;หน้ามืด;วิงเวียน;บ้านหมุน;ลุกแล้ว;dizzy;dizziness;lightheaded;faint',
    'ไอ;cough',
    'เสมหะ;เสลด;phlegm;sputum',
    'เจ็บคอ;กลืนเจ็บ;กลืนแล้วเจ็บ;sore throat;painful swallowing',
    'น้ำมูก;คัดจมูก;จาม;คันจมูก;คันตา;runny nose;stuffy;blocked nose;sneez;itchy nose;itchy eye',
    'หวีด;wheez',
    'เหนื่อย;หอบ;หายใจไม่อิ่ม;หายใจไม่ทัน;หายใจลำบาก;short of breath;shortness of breath;out of breath;breathless;dyspnea',
    'เจ็บหน้าอก;แน่นหน้าอก;เจ็บอก;แน่นอก;chest pain;chest tight;tight chest',
    'ใจสั่น;ใจเต้นเร็ว;ใจเต้นแรง;palpitation;heart racing;heart pounding',
    'คลื่นไส้;อาเจียน;อ้วก;พะอืดพะอม;nausea;nauseous;vomit',
    'ปวดท้อง;ปวดบิด;แสบท้อง;จุกเสียด;จุกท้อง;แน่นท้อง;ท้องอืด;ท้องน้อย;stomach pain;stomach ache;stomachache;abdominal pain;belly',
    'ท้องเสีย;ท้องร่วง;ถ่ายเหลว;ถ่ายเป็นน้ำ;ถ่ายบ่อย;ถ่ายกี่;diarrhea;loose stool;watery stool',
    'มูกเลือด;ถ่ายเป็นเลือด;ถ่ายดำ;อุจจาระมีเลือด;bloody stool;black stool;blood in your stool',
    'ท้องผูก;constipat',
    'ปัสสาวะแสบ;แสบขัด;ปัสสาวะบ่อย;ปัสสาวะขัด;dysuria;burning when;pass urine;urinate often',
    'ปัสสาวะสีเข้ม;ปัสสาวะสี;dark urine;urine color;~ปัสสาวะสีไม่เข้ม',
    'ปวดหลัง;ปวดสีข้าง;สีข้าง;ปวดเอว;back pain;flank;pain in your side;~pain in my right side',
    'ปวดเข่า;เจ็บเข่า;knee',
    'ปวดข้อ;ข้อบวม;ข้อฝืด;joint',
    'ปวดกล้ามเนื้อ;ปวดเมื่อย;เมื่อย;muscle',
    'อ่อนแรง;แขนขาอ่อน;weakness',
    'อ่อนเพลีย;เพลีย;ไม่มีแรง;fatigue;feel tired;feeling tired;~tired',
    'บวม;swell;swollen;edema;oedema',
    'ผื่น;ลมพิษ;rash;hives;urticaria',
    'คัน;itch',
    'ตัวเหลือง;ตาเหลือง;ดีซ่าน;jaundice',
    'เลือดออก;จ้ำเลือด;เลือดกำเดา;bleed;bruis',
    'หนาวสั่น;chills',
    'มีไข้;เป็นไข้;ไข้ไหม;ไข้สูง;ไข้ขึ้น;ตัวร้อน;fever;~ไข้',
    'เป็นหวัด;ไข้หวัด;หวัด;a cold',
    'ไข้เลือดออก;dengue',
    'เหงื่อ;sweat;diaphoresis',
    'มือสั่น;ตัวสั่น;tremor;shaky;shaking',
    'หิว;hungry;hunger',
    'ตกขาว;vaginal discharge',
    'ดื่มน้ำ;กินน้ำ;จิบน้ำ;ดื่มน้ำได้;drink water;drinking water;keep water down;fluids',
    'ปัสสาวะออก;ปัสสาวะปกติ;ปัสสาวะน้อย;ปัสสาวะไม่ออก;urine output;passing urine',
    'ชัก;seizure;convuls',
    'สับสน;confus',
    'ซึมลง;ซึมไหม;ง่วงซึม;drows;letharg;~ซึม',
    'นอนไม่หลับ;นอนหลับ;นอนไม่สนิท;นอนน้อย;หลับสนิท;insomnia;sleep',
    'เบื่ออาหาร;กินไม่ลง;กินได้น้อย;กินได้ไหม;กินข้าวได้;กินอาหารได้;appetite;eating well;able to eat;~อาหารไม่เพียงพอ;~กินอาหารและยาได้',
    'น้ำหนักลด;ผอมลง;weight loss;lost weight;lose weight;losing weight;lost any weight;~i have lost',
    'น้ำหนักขึ้น;น้ำหนักเพิ่ม;อ้วนขึ้น;weight gain;gained weight;gain weight',
    'น้ำตาลต่ำ;น้ำตาลตก;low blood sugar;low sugar;hypoglyc',
    'กระบอกตา;ปวดตา;behind your eyes;eye pain;~behind my eyes',
    'ตามัว;ตาพร่า;มองไม่ชัด;มองเห็น;ภาพซ้อน;ตากระตุก;blurred;blurry;double vision;vision;diplopia;nystagmus',
    'เดินเซ;ทรงตัว;หกล้ม;เคยล้ม;unsteady;ataxia;~เดินไม่เซ',
    'พูดไม่ชัด;ลิ้นแข็ง;slurred;dysarthria;~พูดชัด',
    'แผลในปาก;แผลในช่องปาก;ปากเป็นแผล;mouth sore;mouth ulcer',
    'หนาวง่าย;ขี้หนาว;feel cold;feeling cold',
    'ผมร่วง;hair loss',
    'แสบร้อนกลางอก;กรดไหลย้อน;heartburn;reflux',
    'คอแห้ง;ปากแห้ง;กระหายน้ำ;thirst;dry mouth',
    'ปวดไหม;ปวดมาก;ปวดตรงไหน;ปวดที่ไหน;เจ็บที่ไหน;ปวดแค่ไหน;ปวดยังไง;เจ็บไหม;เจ็บตรงไหน;any pain;in pain;where does it hurt;~ปวด;~pain;~hurt',
    'แพ้ท้อง;morning sickness',
    'แพ้อาหาร;แพ้กุ้ง;แพ้ถั่ว;แพ้นม;แพ้ไข่;food allerg',
    'แพ้ฝุ่น;แพ้อากาศ;แพ้แมว;แพ้ขนสัตว์;แพ้เกสร;dust allerg;allergic to dust;~ฝุ่น;~ภูมิแพ้',
    'โรคประจำตัว;ประวัติเจ็บป่วย;มีโรคอะไร;เป็นโรคอะไร;medical condition;long-term condition;medical history;underlying',
    'เบาหวาน;เป็นเบาหวาน;โรคเบาหวาน;diabetes;diabetic',
    'โรคความดัน;เป็นความดัน;ความดันสูง;ความดันสูงไหม;hypertension;high blood pressure',
    'โรคไต;ไตเรื้อรัง;ฟอกไต;kidney disease;dialysis',
    'โรคหัวใจ;หัวใจล้มเหลว;หลอดเลือดสมอง;heart disease;heart failure;stroke',
    'โรคตับ;ตับแข็ง;ตับอักเสบ;liver disease;cirrhosis;hepatitis',
    'โรคกระเพาะ;แผลในกระเพาะ;stomach ulcer;peptic ulcer',
    'หืด;asthma',
    'ไขมันในเลือด;ไขมันสูง;high cholesterol',
    'ตั้งครรภ์;ตั้งท้อง;มีครรภ์;อายุครรภ์;ท้องไหม;ท้องอยู่;ท้องหรือ;ท้องกี่;pregnan;~ท้องแรก;~ได้ท้อง',
    'ให้นมลูก;ให้นมบุตร;ให้นมอยู่;breastfeed;breast-feed',
    'ประจำเดือน;เมนส์;menstrua;your period',
    'กินยาครบ;กินยาสม่ำเสมอ;กินยาตรงเวลา;ลืมกินยา;ลืมยา;กินยาไม่ครบ;กินยาไม่ตรง;ขาดยา;หยุดยาเอง;adherence;miss a dose;missed dose;miss any dose;forget your medicine;~สม่ำเสมอ',
    'ก่อนอาหาร;หลังอาหาร;พร้อมอาหาร;before food;after food;with food;before meals;after meals;before breakfast',
    'อาหารเสริม;กินอาหารเสริม;วิตามิน;กินวิตามิน;สมุนไพร;supplement;vitamin;herbal',
    'ผ่าตัด;surgery;operation',
    'วัคซีน;ฉีดวัคซีน;vaccin',
    'บุหรี่;สูบบุหรี่;smoke;smoking;smoked;smoker;cigarette',
    'เหล้า;แอลกอฮอล์;เบียร์;ดื่มเหล้า;ดื่มแอลกอฮอล์;alcohol',
    'กาแฟ;คาเฟอีน;coffee;caffeine',
    'ออกกำลังกาย;exercise',
    'ทำงานอะไร;ทำงานเกี่ยวกับ;ทำงานที่ไหน;เรียนที่ไหน;อาชีพ;occupation;your job;what work;where do you work;where do you study;~ทำงานใน;~พนักงาน',
    'บ้านอยู่;บ้านอยู่ที่ไหน;พักอยู่ที่ไหน;พักอยู่;อาศัยอยู่;อยู่กับใคร;อยู่คนเดียว;where do you live;live alone;live with',
    'ครอบครัว;กรรมพันธุ์;พันธุกรรม;family history',
    'กินนม;ดูดนม;feeding',
    'หยุดหายใจ;apnea;apnoea;stop breathing;stops breathing',
    'กินยาได้;กินยาไม่ได้;กลืนยา;swallow;~กินอาหารและยาได้',
    'มีแผล;บาดแผล;โดนอะไร;อุบัติเหตุ;หกล้ม;ล้มมา;กระแทก;สัตว์กัด;หมากัด;แมวข่วน;แมลงกัด;wound;injury;injured;accident;bite;bitten;~แผลถูกแทง;~รอยแตก',
    'ระดับลิเทียม;ระดับยา;ระดับยาในเลือด;lithium level;drug level',
    'ความดันที่บ้าน;วัดความดันที่บ้าน;วัดที่บ้าน;วัดเองที่บ้าน;home blood pressure;home bp;~วัดความดันโลหิตที่บ้าน',
    'ไอเป็นเลือด;ไอมีเลือด;เสมหะมีเลือด;เสมหะปนเลือด;เสมหะเป็นเลือด;hemoptysis;cough up blood;coughing up blood;coughing blood',
  ];

  // ชื่อยาที่พิมพ์มาตรงๆ เช่น "กิน metformin อยู่ไหม" หรือ "แพ้ penicillin ไหม"
  const DRUGS = list('paracetamol;acetaminophen;ibuprofen;naproxen;diclofenac;aspirin;nsaid;tramadol;amlodipine;diltiazem;losartan;enalapril;lisinopril;furosemide;hydrochlorothiazide;hctz;spironolactone;carvedilol;bisoprolol;warfarin;apixaban;clopidogrel;digoxin;metformin;glipizide;gliclazide;insulin;dapagliflozin;empagliflozin;atorvastatin;simvastatin;rosuvastatin;salbutamol;budesonide;formoterol;prednisolone;steroid;oxymetazoline;loratadine;cetirizine;chlorpheniramine;phenylephrine;omeprazole;clarithromycin;azithromycin;erythromycin;amoxicillin;penicillin;cephalexin;cephalosporin;ciprofloxacin;levofloxacin;metronidazole;doxycycline;sulfonamide;sulfa;co-trimoxazole;nitrofurantoin;fosfomycin;isoniazid;rifampicin;ethambutol;pyrazinamide;posaconazole;fluconazole;lithium;phenytoin;valproate;carbamazepine;diazepam;lorazepam;levothyroxine;methotrexate;folic acid;allopurinol;colchicine;calcium;iron;ferrous;loperamide;ors;nicotine;varenicline;bupropion');

  const SPELLING = [
    [/เเ/g, 'แ'],
    [/\u0e33([\u0e48-\u0e4b])/g, '$1\u0e33'],
    [/\u0e4d([\u0e48-\u0e4b]?)\u0e32/g, '$1\u0e33'],
    [/([\u0e48-\u0e4b])\u0e4d\u0e32/g, '$1\u0e33'],
    [/เท่าไหร่|เท่าไร่|เท่าใด/g, 'เท่าไร'],
    [/เมื่อไหร่|เมื่อไร่|เมื่อใด/g, 'เมื่อไร'],
    [/อย่างไร|ยังงัย/g, 'ยังไง'],
    [/มั้ย|มั๊ย|ม๊าย|ไม๊|ไหมม+/g, 'ไหม'],
    [/(?:หรือ|รึ)(?:เปล่า|ป่าว)/g, 'หรือเปล่า'],
    [/รึยัง/g, 'หรือยัง'],
    [/รับประทาน|ทาน/g, 'กิน'],
    [/ศีรษะ|ศรีษะ/g, 'หัว'],
    [/ฉี่/g, 'ปัสสาวะ'],
    [/หอบหืด/g, 'หืด'],
    [/ตีกับ/g, 'ตีกัน'],
    [/ห?วี[้๊]ด+/g, 'หวีด'],
    [/พาราเซตามอล|พาราเซต|พารา/g, 'paracetamol'],
    [/ไอบูโพรเฟน|ไอบูโปรเฟน|ไอบู/g, 'ibuprofen'],
    [/แอสไพริน|แอสไพลิน/g, 'aspirin'],
    [/เพนนิซิลลิน|เพนิซิลลิน|เพนนิซิลิน|เพนิซิลิน/g, 'penicillin'],
    [/อะม็อกซิซิลลิน|อะมอกซิซิลลิน|อะม็อกซี่|อะม็อกซี/g, 'amoxicillin'],
    [/เมทฟอร์มิน|เมตฟอร์มิน/g, 'metformin'],
    [/ลิเทียม/g, 'lithium'],
    [/ซัลฟา/g, 'sulfa'],
    [/แคลเซียม/g, 'calcium'],
    [/ธาตุเหล็ก|ยาบำรุงเลือด/g, 'ferrous'],
    [/แอมโลดิปีน|แอมโลดิพีน|แอมโล/g, 'amlodipine'],
    [/ลอซาร์แทน|โลซาร์แทน/g, 'losartan'],
    [/อีนาลาพริล|อีนาลาปริล/g, 'enalapril'],
    [/ซิมวาสแตติน|ซิมวาสตาติน|ซิมวา/g, 'simvastatin'],
    [/อะทอร์วาสแตติน|อะทอร์วาสตาติน/g, 'atorvastatin'],
    [/ฟูโรซีไมด์|ฟูโรซีมายด์/g, 'furosemide'],
    [/ซาลบูทามอล|เวนโทลิน|ventolin/g, 'salbutamol'],
    [/คลาริโทรมัยซิน/g, 'clarithromycin'],
    [/เฟนิโทอิน|เฟนิทอยน์/g, 'phenytoin'],
    [/นาพรอกเซน/g, 'naproxen'],
    [/วาร์ฟาริน/g, 'warfarin'],
    [/สเตียรอยด์|สเตอรอยด์/g, 'steroid'],
    [/diarrhoea/g, 'diarrhea'],
    [/tumour/g, 'tumor'],
    [/คุณ(?:ลุง|ป้า|ยาย|พ่อ|แม่|พี่|น้อง|น้า|ตา(?!พร่า|แดง|มัว|เหลือง|บวม|กระตุก|แห้ง))/g, ' '],
  ];
  const spell = text => SPELLING.reduce((all, [from, to]) => all.replace(from, to), String(text).normalize('NFC').toLowerCase().replace(/['’]/g, ''));
  const glue = text => text.replace(/[^a-z0-9\u0e00-\u0e7f]+/g, ' ').trim()
    .replace(/([\u0e00-\u0e7f]) +/g, '$1').replace(/ +(?=[\u0e00-\u0e7f])/g, '');
  const norm = text => glue(spell(text));

  // หนึ่งข้อความอาจมีหลายคำถาม แยกตรงคำลงท้ายคำถามและคำเชื่อม
  const split = text => spell(text)
    .replace(/(ไหม|หรือเปล่า|หรือไม่|หรือยัง)/g, '$1\n')
    .replace(/(อะไร|เท่าไร|เมื่อไร|ยังไง|ที่ไหน|ตรงไหน|แค่ไหน|บ้าง|อยู่)[ \t]+/g, '$1\n')
    .replace(/หรือ(?!เปล่า|ไม่|ยัง)|และ|กับ|แล้วก็|รวมทั้ง|\b(?:and|or)\b|[?？!;,]/g, '\n')
    .split('\n').filter(part => glue(part));

  // คำอังกฤษต้องเริ่มที่ต้นคำ คำสั้นต้องจบคำด้วย ไม่อย่างนั้น age จะไปเจอใน dosage
  // คำไทยต้องไม่ถูกตัดกลางพยางค์ ไม่อย่างนั้น แผนก จะไปเจอใน แผนการรักษา
  const latin = letter => letter !== undefined && /[a-z0-9]/.test(letter);
  const midThai = (before, first, after) => /[\u0e30-\u0e3a\u0e45\u0e47-\u0e4e]/.test(after || '')
    || (/[\u0e01-\u0e2e]/.test(first) && /[\u0e40-\u0e44]/.test(before || ''));
  const locate = (text, phrase) => {
    for (let at = text.indexOf(phrase); at >= 0; at = text.indexOf(phrase, at + 1)) {
      const rest = text.slice(at + phrase.length);
      const starts = !latin(phrase[0]) || !latin(text[at - 1]);
      const ends = !latin(phrase[phrase.length - 1]) || !latin(rest[0]) || /[a-z]{5}$/.test(phrase) || /^e?s(?![a-z0-9])/.test(rest);
      if (starts && ends && !midThai(text[at - 1], phrase[0], rest[0])) return at;
    }
    return -1;
  };

  const ALLERGY = /แพ้(?!ท้อง)|allerg/;

  // สมุดคำค้น สร้างครั้งแรกที่ใช้ tier 0 = เรื่องชัดเจน 1 = ผลแล็บรวมๆ 2 = นานหรือบ่อยแค่ไหน 3 = อาการรวมๆ
  let book;
  const openBook = () => {
    if (book) return book;
    book = new Map();
    const entry = phrase => {
      const key = norm(phrase);
      if (!book.has(key)) book.set(key, { phrase: key, labels: new Set(), topic: null, drug: false, tier: 0, sentence: true });
      return book.get(key);
    };
    Object.keys(labels).forEach(label => {
      const row = labels[label];
      row.ask.forEach(said => entry(said).labels.add(label));
      [label, ...row.name, ...row.words].forEach(word => { entry(word).labels.add(label); entry(word).sentence = false; });
    });
    TOPICS.forEach(line => {
      const words = list(line), topic = words.map(word => norm(word.replace('~', '')));
      words.forEach(word => { if (word[0] !== '~') Object.assign(entry(word), { topic, sentence: false }); });
    });
    DRUGS.forEach(name => Object.assign(entry(name), { drug: true, sentence: false }));
    [LAB, `${DUR};${FREQ}`, `${SYM};${CHIEF}`].forEach((words, i) => list(words).forEach(word => { entry(word).tier = i + 1; }));
    return book;
  };

  const find = (id, profile, text) => {
    const here = cases[id], table = (profile && profile.table) || [], result = { rows: [], opening: false, chart: false };
    if (!here || !table.length) return result;
    const words = openBook(), extra = new Map(), told = new Set((here.openingWords || []).map(norm));
    Object.keys(here.words || {}).forEach(label => here.words[label].forEach(word => {
      const key = norm(word);
      extra.set(key, (extra.get(key) || new Set()).add(label));
    }));
    const entries = [...words.values()];
    [...extra.keys(), ...told].forEach(key => {
      if (!words.has(key)) entries.push({ phrase: key, labels: new Set(), topic: null, drug: false, tier: 0 });
    });

    const pick = test => table.map((row, i) => (test(row) ? i : -1)).filter(i => i >= 0);
    const owned = phrase => {
      const mine = extra.get(phrase) || (words.get(phrase) || { labels: new Set() }).labels;
      return pick(row => mine.has(row.label));
    };
    const line = row => `${(here.sayTh || {})[row.label] || ''} , ${row.value}`;
    const isAsk = row => (labels[row.label] || {}).kind === 'ask';
    const speaks = (said, topic) => { const clean = norm(said); return topic.some(word => locate(clean, word) >= 0); };
    const mention = topic => {
      const rows = pick(row => speaks(line(row), topic));
      const opening = !rows.some(i => isAsk(table[i])) && here.opening.some(said => speaks(said, topic));
      return { rows, opening, chart: !rows.length && !opening && speaks(profile.text || '', topic) };
    };
    const only = (rows, opening) => ({ rows, opening: !!opening, chart: false });

    const look = clean => {
      // ถามเรื่องแพ้ ต้องตอบเรื่องแพ้เท่านั้น ห้ามไปตอบยาที่กินอยู่ (เช่น "แพ้ยาอะไรบ้าง")
      const allergy = ALLERGY.test(clean), hits = [];
      entries.forEach(entry => {
        const at = locate(clean, entry.phrase);
        // ประโยคถามเต็มๆ ใช้ได้เฉพาะเคสที่มีแถวนั้น ไม่อย่างนั้นจะบังคำสั้นที่ตอบได้
        if (at >= 0 && (!entry.sentence || owned(entry.phrase).length) && (!allergy || entry.drug || ALLERGY.test(entry.phrase))) hits.push({ at, end: at + entry.phrase.length, ...entry });
      });
      hits.sort((a, b) => b.phrase.length - a.phrase.length || a.at - b.at);
      const clear = hits.filter(hit => !hit.tier), dropped = [];
      // "ถ่ายเหลวตั้งแต่เมื่อไร" ถามทั้งอาการและเวลา ให้ตอบทั้งสองแถว
      const timed = (hit, got) => {
        const time = hits.find(other => other.tier === 2 && owned(other.phrase).length);
        const symptom = got.opening || got.rows.some(i => labels[table[i].label].icon === 'symptom');
        return { hit, ...got, rows: symptom && time ? [...new Set([...got.rows, ...owned(time.phrase)])] : got.rows };
      };
      for (const hit of clear) {
        // เรื่องที่ชัดกว่าแต่เคสนี้ไม่มี ห้ามเลื่อนไปตอบคำย่อยที่คนละความหมาย (ออกซิเจนที่บ้าน ไม่ใช่ SpO2)
        if (!hit.topic && dropped.some(old => hit.at < old.end && old.at < hit.end)) continue;
        if (hit.drug) {
          const named = pick(row => isAsk(row) && speaks(row.value, [hit.phrase])), taking = [...new Set([...owned(hit.phrase), ...named])];
          if (allergy) return { hit, ...only(owned(norm('แพ้ยา'))) };
          // ยาที่ยังไม่ได้กินแต่ผู้ป่วยพูดถึงในประโยคแรก เช่น กำลังจะซื้อ ให้ทวนประโยคนั้นด้วย
          return { hit, ...only(taking.length ? taking : owned(norm('กินยาอะไร')), !named.length && here.opening.some(said => speaks(said, [hit.phrase]))) };
        }
        const rows = owned(hit.phrase);
        if (rows.length) return timed(hit, only(rows));
        if (told.has(hit.phrase)) return timed(hit, only([], true));
        if (hit.topic) return timed(hit, mention(hit.topic));
        const wider = clear.find(other => other.at === hit.at && other.phrase.length < hit.phrase.length && owned(other.phrase).length);
        if (wider) return { hit, ...only(owned(wider.phrase)) };
        if (/^(?:กิน|ใช้)?ยา|medic/.test(hit.phrase) && owned(norm('กินยาอะไร')).length) return { hit, ...only(owned(norm('กินยาอะไร'))) };
        dropped.push(hit);
      }
      if (clear.length) return { hit: clear[0], ...only([]) };
      // มีคำว่ากินยาหรือใช้ยา แต่ไม่ตรงคำค้นใดเลย ให้บอกยาที่ใช้อยู่ตามที่บันทึกไว้
      if (!hits.length && /กินยา|ใช้ยา|ได้ยา|ยาลดไข้|ยาแก้|ยาชุด/.test(clean)) return only(owned(norm('กินยาอะไร')));
      // คำกว้างๆ ใช้เฉพาะระดับที่ชัดที่สุดที่เจอ ถามผลเลือดแล้วไม่มี ต้องไม่ไปตอบเรื่องอาการแทน
      const level = Math.min(...hits.map(hit => hit.tier));
      for (const hit of hits.filter(item => item.tier === level)) {
        const rows = owned(hit.phrase);
        if (rows.length) return only(rows);
        if (told.has(hit.phrase) || (hit.tier === 3 && here.first.length)) return only([], true);
      }
      return only([]);
    };

    const baby = table.some(row => /^Maternal/.test(row.label));
    const answer = part => {
      const kin = baby ? /ครอบครัว|พ่อ|พี่น้อง|คนในบ้าน|คนใกล้ชิด|คนรอบตัว|พันธุกรรม|กรรมพันธุ์|\b(?:family|household|father|siblings?)\b/ : /ครอบครัว|พ่อ|แม่|พี่น้อง|ญาติ|คนในบ้าน|คนใกล้ชิด|คนรอบตัว|พันธุกรรม|กรรมพันธุ์|\b(?:family|household|parents?|mother|father|siblings?|relatives?)\b/;
      if (kin.test(part)) return [mention(words.get(norm('ครอบครัว')).topic)];
      const whole = look(glue(part));
      if (!whole.hit) return [whole];
      // พิมพ์เป็นคำสั้นๆ เว้นวรรค เช่น "อายุ น้ำหนัก ส่วนสูง" ให้ตอบทุกคำ
      const every = part.split(/[ \t]+/).map(glue).filter(Boolean).map(piece => ({ piece, got: look(piece) }));
      const pieces = every.filter(item => item.got.hit);
      if (!/[\u0e00-\u0e7f]/.test(part) && pieces.length < every.length) return [whole];
      return pieces.length > 1 && pieces.some(item => locate(item.piece, whole.hit.phrase) >= 0) ? pieces.map(item => item.got) : [whole];
    };

    const exact = owned(norm(text));
    const parts=exact.length?[]:split(text).filter(s=>!/^\s*(ครับ|ค่ะ|คะ|นะครับ|นะคะ|please|thanks)\s*$/.test(s));
    const matches=exact.length?[only(exact)]:parts.flatMap(answer);
    if(parts.length>1 && matches.some(m=>!m.rows.length&&!m.opening&&!m.chart) &&
      matches.some(m=>m.rows.length||m.opening||m.chart)) result.partial=true;
    matches.forEach(got => {
      got.rows.forEach(i => { if (!result.rows.includes(i)) result.rows.push(i); });
      result.opening = result.opening || got.opening;
      result.chart = result.chart || got.chart;
    });
    return result;
  };

  map.find = find;
  if(typeof module!=='undefined' && module.exports)module.exports=find;
})();
